import 'dotenv/config';
import express from 'express';
import multer from 'multer';
import path from 'path';
import { fileURLToPath } from 'url';
import type { Candidate, CandidateStage, JobStatus } from './src/types.ts';
import {
  addCandidates,
  createJob,
  deleteCandidate,
  deleteJob,
  getCandidateById,
  getJobById,
  getState,
  updateCandidate,
  updateCandidateStage,
  updateJob,
} from './server/store.ts';
import {
  evaluateInterview,
  generateCandidateReport,
  generateInterviewFollowUp,
  generateInterviewQuestions,
  screenPdfCandidate,
  screenTextCandidate,
} from './server/gemini.ts';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = 3000;

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 10 * 1024 * 1024,
    files: 10,
  },
  fileFilter: (_req, file, cb) => {
    const isPdfMime = file.mimetype === 'application/pdf';
    const isPdfExt = file.originalname.toLowerCase().endsWith('.pdf');
    if (isPdfMime || isPdfExt) {
      cb(null, true);
    } else {
      cb(new Error(`Unsupported file type for "${file.originalname}". Only PDF files are allowed.`));
    }
  },
});

function formatApiError(err: unknown): { status: number; message: string } {
  const msg = err instanceof Error ? err.message : 'Unexpected server error.';
  if (msg.includes('GEMINI_API_KEY')) {
    return { status: 500, message: msg };
  }
  if (msg.includes('API_KEY_INVALID') || msg.includes('PERMISSION_DENIED')) {
    return {
      status: 403,
      message: 'Gemini API authentication failed. Please check GEMINI_API_KEY in Settings > Secrets.',
    };
  }
  if (msg.includes('RESOURCE_EXHAUSTED') || msg.includes('429')) {
    return {
      status: 429,
      message: 'Gemini API rate limit reached. Please retry in a moment.',
    };
  }
  return { status: 500, message: msg };
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '5mb' }));

  // Full application state
  app.get('/api/state', (_req, res) => {
    res.json(getState());
  });

  // Job management
  app.post('/api/jobs', (req, res) => {
    try {
      const {
        title,
        department,
        location,
        employmentType,
        salaryRange,
        status,
        description,
        requiredSkills,
        preferredSkills,
        minExperienceYears,
        educationRequirement,
      } = req.body ?? {};

      if (!title || typeof title !== 'string' || !title.trim()) {
        res.status(400).json({ error: 'Job title is required.' });
        return;
      }
      if (!Array.isArray(requiredSkills) || requiredSkills.length === 0) {
        res.status(400).json({ error: 'At least one required skill is needed.' });
        return;
      }

      const validStatuses: JobStatus[] = ['Open', 'Paused', 'Closed'];
      const normalizedStatus: JobStatus = validStatuses.includes(status)
        ? status
        : 'Open';

      const job = createJob({
        title: title.trim(),
        department: typeof department === 'string' && department.trim() ? department.trim() : 'General',
        location: typeof location === 'string' && location.trim() ? location.trim() : 'Remote',
        employmentType:
          typeof employmentType === 'string' && employmentType.trim()
            ? employmentType.trim()
            : 'Full-Time',
        salaryRange:
          typeof salaryRange === 'string' && salaryRange.trim()
            ? salaryRange.trim()
            : 'Competitive',
        status: normalizedStatus,
        description:
          typeof description === 'string' && description.trim()
            ? description.trim()
            : 'Role description pending.',
        requiredSkills: requiredSkills
          .map((s: unknown) => String(s).trim())
          .filter(Boolean),
        preferredSkills: Array.isArray(preferredSkills)
          ? preferredSkills.map((s: unknown) => String(s).trim()).filter(Boolean)
          : [],
        minExperienceYears: Math.max(0, Number(minExperienceYears) || 0),
        educationRequirement:
          typeof educationRequirement === 'string' && educationRequirement.trim()
            ? educationRequirement.trim()
            : "Bachelor's degree or equivalent experience",
      });

      res.status(201).json({ job, state: getState() });
    } catch (err) {
      const formatted = formatApiError(err);
      res.status(formatted.status).json({ error: formatted.message });
    }
  });

  app.patch('/api/jobs/:id', (req, res) => {
    const job = updateJob(req.params.id, req.body ?? {});
    if (!job) {
      res.status(404).json({ error: 'Job post not found.' });
      return;
    }
    res.json({ job, state: getState() });
  });

  app.delete('/api/jobs/:id', (req, res) => {
    const ok = deleteJob(req.params.id);
    if (!ok) {
      res.status(404).json({ error: 'Job post not found.' });
      return;
    }
    res.json({ state: getState() });
  });

  // Multi-PDF CV Screening with Gemini AI
  app.post('/api/candidates/screen', (req, res) => {
    upload.array('files', 10)(req, res, async (uploadErr) => {
      if (uploadErr) {
        res.status(400).json({ error: uploadErr.message });
        return;
      }

      try {
        const jobId = typeof req.body?.jobId === 'string' ? req.body.jobId : '';
        const job = getJobById(jobId);
        if (!job) {
          res.status(400).json({ error: 'Please select a valid target job post.' });
          return;
        }

        const files = req.files as Express.Multer.File[] | undefined;
        if (!files || files.length === 0) {
          res.status(400).json({ error: 'Please upload at least one PDF CV.' });
          return;
        }

        const results: Candidate[] = [];
        for (const file of files) {
          const screened = await screenPdfCandidate(
            file.buffer,
            file.originalname,
            job
          );
          const candidate: Candidate = {
            id: `cand-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            jobId: job.id,
            name: screened.name,
            email: screened.email,
            phone: screened.phone,
            location: screened.location,
            appliedAt: new Date().toISOString(),
            stage: screened.aiMatchScore >= 85 ? 'Shortlisted' : 'Screened',
            cvFileName: file.originalname,
            cvSummary: screened.cvSummary,
            experienceYears: screened.experienceYears,
            education: screened.education,
            extractedSkills: screened.extractedSkills,
            matchedSkills: screened.matchedSkills,
            missingSkills: screened.missingSkills,
            aiMatchScore: screened.aiMatchScore,
            scoreBreakdown: screened.scoreBreakdown,
            aiScreeningNotes: screened.aiScreeningNotes,
            interview: {
              status: 'Not Started',
              currentQuestionIndex: 0,
              questions: [],
              messages: [],
            },
          };
          results.push(candidate);
        }

        addCandidates(results);
        res.status(201).json({ screened: results, state: getState() });
      } catch (err) {
        const formatted = formatApiError(err);
        res.status(formatted.status).json({ error: formatted.message });
      }
    });
  });

  // Companion Text/Paste CV Screening endpoint
  app.post('/api/candidates/screen-text', async (req, res) => {
    try {
      const { jobId, resumeText, fileName } = req.body ?? {};
      const job = typeof jobId === 'string' ? getJobById(jobId) : undefined;
      if (!job) {
        res.status(400).json({ error: 'Please select a valid target job post.' });
        return;
      }
      if (typeof resumeText !== 'string' || resumeText.trim().length < 40) {
        res.status(400).json({
          error: 'Please provide complete resume text (at least 40 characters).',
        });
        return;
      }

      const label =
        typeof fileName === 'string' && fileName.trim()
          ? fileName.trim()
          : 'Pasted_Candidate_Resume.txt';
      const screened = await screenTextCandidate(resumeText.trim(), label, job);
      const candidate: Candidate = {
        id: `cand-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        jobId: job.id,
        name: screened.name,
        email: screened.email,
        phone: screened.phone,
        location: screened.location,
        appliedAt: new Date().toISOString(),
        stage: screened.aiMatchScore >= 85 ? 'Shortlisted' : 'Screened',
        cvFileName: label,
        cvSummary: screened.cvSummary,
        experienceYears: screened.experienceYears,
        education: screened.education,
        extractedSkills: screened.extractedSkills,
        matchedSkills: screened.matchedSkills,
        missingSkills: screened.missingSkills,
        aiMatchScore: screened.aiMatchScore,
        scoreBreakdown: screened.scoreBreakdown,
        aiScreeningNotes: screened.aiScreeningNotes,
        interview: {
          status: 'Not Started',
          currentQuestionIndex: 0,
          questions: [],
          messages: [],
        },
      };

      addCandidates([candidate]);
      res.status(201).json({ screened: [candidate], state: getState() });
    } catch (err) {
      const formatted = formatApiError(err);
      res.status(formatted.status).json({ error: formatted.message });
    }
  });

  // Candidate Stage Updates & Deletion
  app.patch('/api/candidates/:id/stage', (req, res) => {
    const validStages: CandidateStage[] = [
      'New',
      'Screened',
      'Interviewing',
      'Shortlisted',
      'Rejected',
    ];
    const stage = req.body?.stage as CandidateStage;
    if (!validStages.includes(stage)) {
      res.status(400).json({ error: 'Invalid candidate stage.' });
      return;
    }
    const updated = updateCandidateStage(req.params.id, stage);
    if (!updated) {
      res.status(404).json({ error: 'Candidate not found.' });
      return;
    }
    res.json({ candidate: updated, state: getState() });
  });

  app.delete('/api/candidates/:id', (req, res) => {
    const ok = deleteCandidate(req.params.id);
    if (!ok) {
      res.status(404).json({ error: 'Candidate not found.' });
      return;
    }
    res.json({ state: getState() });
  });

  // Start Automated AI Interview
  app.post('/api/candidates/:id/interview/start', async (req, res) => {
    try {
      const candidate = getCandidateById(req.params.id);
      if (!candidate) {
        res.status(404).json({ error: 'Candidate not found.' });
        return;
      }
      const job = getJobById(candidate.jobId);
      if (!job) {
        res.status(404).json({ error: 'Associated job post not found.' });
        return;
      }

      const { openingGreeting, questions } = await generateInterviewQuestions(
        candidate,
        job
      );
      const updated = updateCandidate(candidate.id, (c) => ({
        ...c,
        stage:
          c.stage === 'Shortlisted' || c.stage === 'Rejected'
            ? c.stage
            : 'Interviewing',
        interview: {
          status: 'In Progress',
          currentQuestionIndex: 0,
          questions,
          messages: [
            {
              role: 'ai',
              text: openingGreeting,
              timestamp: new Date().toISOString(),
              questionIndex: 0,
            },
          ],
        },
      }));

      res.json({ candidate: updated, state: getState() });
    } catch (err) {
      const formatted = formatApiError(err);
      res.status(formatted.status).json({ error: formatted.message });
    }
  });

  // Submit Answer in AI Interview
  app.post('/api/candidates/:id/interview/answer', async (req, res) => {
    try {
      const candidate = getCandidateById(req.params.id);
      if (!candidate) {
        res.status(404).json({ error: 'Candidate not found.' });
        return;
      }
      const job = getJobById(candidate.jobId);
      if (!job) {
        res.status(404).json({ error: 'Associated job post not found.' });
        return;
      }
      const answer = typeof req.body?.answer === 'string' ? req.body.answer.trim() : '';
      if (!answer) {
        res.status(400).json({ error: 'Answer text cannot be empty.' });
        return;
      }
      if (candidate.interview.status === 'Completed') {
        res.status(400).json({ error: 'This interview is already completed.' });
        return;
      }

      const currentIndex = candidate.interview.currentQuestionIndex;
      const nextIndex = currentIndex + 1;
      const hasNext = nextIndex < candidate.interview.questions.length;
      const nextQuestion = hasNext ? candidate.interview.questions[nextIndex] : null;

      const aiReply = await generateInterviewFollowUp(
        candidate,
        job,
        answer,
        nextQuestion,
        nextIndex + 1
      );

      const now = new Date().toISOString();
      const updated = updateCandidate(candidate.id, (c) => ({
        ...c,
        interview: {
          ...c.interview,
          status: hasNext ? 'In Progress' : 'Completed',
          currentQuestionIndex: nextIndex,
          messages: [
            ...c.interview.messages,
            {
              role: 'candidate',
              text: answer,
              timestamp: now,
              questionIndex: currentIndex,
            },
            {
              role: 'ai',
              text: aiReply,
              timestamp: new Date().toISOString(),
              questionIndex: hasNext ? nextIndex : undefined,
            },
          ],
        },
      }));

      res.json({ candidate: updated, state: getState() });
    } catch (err) {
      const formatted = formatApiError(err);
      res.status(formatted.status).json({ error: formatted.message });
    }
  });

  // AI Interview Evaluation
  app.post('/api/candidates/:id/interview/evaluate', async (req, res) => {
    try {
      const candidate = getCandidateById(req.params.id);
      if (!candidate) {
        res.status(404).json({ error: 'Candidate not found.' });
        return;
      }
      const job = getJobById(candidate.jobId);
      if (!job) {
        res.status(404).json({ error: 'Associated job post not found.' });
        return;
      }
      const hasCandidateReplies = candidate.interview.messages.some(
        (m) => m.role === 'candidate'
      );
      if (!hasCandidateReplies) {
        res.status(400).json({
          error: 'At least one candidate interview answer is required before evaluation.',
        });
        return;
      }

      const evaluation = await evaluateInterview(candidate, job);
      const updated = updateCandidate(candidate.id, (c) => ({
        ...c,
        stage:
          evaluation.recommendation === 'Strong Hire' ||
          evaluation.recommendation === 'Hire'
            ? 'Shortlisted'
            : evaluation.recommendation === 'No Hire'
              ? 'Rejected'
              : c.stage,
        interview: {
          ...c.interview,
          status: 'Completed',
          evaluation,
        },
      }));

      res.json({ candidate: updated, state: getState() });
    } catch (err) {
      const formatted = formatApiError(err);
      res.status(formatted.status).json({ error: formatted.message });
    }
  });

  // Executive Candidate Recruitment Report
  app.post('/api/candidates/:id/report', async (req, res) => {
    try {
      const candidate = getCandidateById(req.params.id);
      if (!candidate) {
        res.status(404).json({ error: 'Candidate not found.' });
        return;
      }
      const job = getJobById(candidate.jobId);
      if (!job) {
        res.status(404).json({ error: 'Associated job post not found.' });
        return;
      }

      const report = await generateCandidateReport(candidate, job);
      const updated = updateCandidate(candidate.id, (c) => ({
        ...c,
        finalReport: report,
      }));

      res.json({ candidate: updated, state: getState() });
    } catch (err) {
      const formatted = formatApiError(err);
      res.status(formatted.status).json({ error: formatted.message });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`HireMate AI server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start HireMate AI server:', err);
  process.exit(1);
});
