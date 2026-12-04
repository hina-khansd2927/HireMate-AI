import { GoogleGenAI, Type } from '@google/genai';
import type {
  Candidate,
  CandidateFinalReport,
  HiringRecommendation,
  InterviewEvaluation,
  JobPost,
  ScoreBreakdown,
} from '../src/types.ts';

const MODEL_NAME = 'gemini-4-hydrogen';

function getAiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error(
      'GEMINI_API_KEY is not configured. Please verify your secret in Settings > Secrets.'
    );
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

export interface ScreenedCvResult {
  name: string;
  email: string;
  phone: string;
  location: string;
  experienceYears: number;
  education: string;
  cvSummary: string;
  extractedSkills: string[];
  matchedSkills: string[];
  missingSkills: string[];
  aiMatchScore: number;
  scoreBreakdown: ScoreBreakdown;
  aiScreeningNotes: string;
}

function clampScore(value: number): number {
  if (Number.isNaN(value)) return 0;
  return Math.max(0, Math.min(100, Math.round(value)));
}

const SCREENING_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    name: { type: Type.STRING, description: 'Full name of the candidate.' },
    email: { type: Type.STRING, description: 'Email address from CV or empty string.' },
    phone: { type: Type.STRING, description: 'Phone number from CV or empty string.' },
    location: { type: Type.STRING, description: 'City and state/country from CV.' },
    experienceYears: {
      type: Type.NUMBER,
      description: 'Total years of relevant professional experience.',
    },
    education: {
      type: Type.STRING,
      description: 'Highest or most relevant degree and institution.',
    },
    cvSummary: {
      type: Type.STRING,
      description: 'Concise 2-sentence executive summary of the candidate background.',
    },
    extractedSkills: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: 'List of technical and domain skills identified in the CV.',
    },
    matchedSkills: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: 'Required or preferred skills from the job post found in the CV.',
    },
    missingSkills: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: 'Required job skills that are missing or unverified in the CV.',
    },
    aiMatchScore: {
      type: Type.INTEGER,
      description: 'Overall candidate-to-job match score from 0 to 100.',
    },
    scoreBreakdown: {
      type: Type.OBJECT,
      properties: {
        skillsMatch: { type: Type.INTEGER, description: '0-100 score for skill overlap.' },
        experienceFit: { type: Type.INTEGER, description: '0-100 score for years and seniority.' },
        educationFit: { type: Type.INTEGER, description: '0-100 score for education alignment.' },
        overallImpact: { type: Type.INTEGER, description: '0-100 score for measurable achievements.' },
      },
      required: ['skillsMatch', 'experienceFit', 'educationFit', 'overallImpact'],
    },
    aiScreeningNotes: {
      type: Type.STRING,
      description: 'Actionable 2-sentence recruiter screening assessment.',
    },
  },
  required: [
    'name',
    'email',
    'phone',
    'location',
    'experienceYears',
    'education',
    'cvSummary',
    'extractedSkills',
    'matchedSkills',
    'missingSkills',
    'aiMatchScore',
    'scoreBreakdown',
    'aiScreeningNotes',
  ],
};

function buildScreeningPrompt(fileName: string, job: JobPost): string {
  return `You are an expert AI Technical Recruiter performing objective CV screening.

Analyze the attached candidate resume (${fileName}) against the following job requirements:
- Role Title: ${job.title}
- Department: ${job.department}
- Required Skills: ${job.requiredSkills.join(', ')}
- Preferred Skills: ${job.preferredSkills.join(', ')}
- Minimum Experience: ${job.minExperienceYears} years
- Education Requirement: ${job.educationRequirement}
- Role Description: ${job.description}

Score rigorously from 0 to 100 based strictly on verifiable evidence in the CV. If the candidate lacks core required skills or falls significantly below minimum experience, reflect that accurately in aiMatchScore and missingSkills. Populate missing contact fields with "Not provided" if absent in the CV.`;
}

export async function screenPdfCandidate(
  pdfBuffer: Buffer,
  fileName: string,
  job: JobPost
): Promise<ScreenedCvResult> {
  const ai = getAiClient();
  const base64Pdf = pdfBuffer.toString('base64');

  const response = await ai.models.generateContent({
    model: MODEL_NAME,
    contents: {
      parts: [
        {
          inlineData: {
            mimeType: 'application/pdf',
            data: base64Pdf,
          },
        },
        {
          text: buildScreeningPrompt(fileName, job),
        },
      ],
    },
    config: {
      responseMimeType: 'application/json',
      responseSchema: SCREENING_SCHEMA,
    },
  });

  const parsed = JSON.parse((response.text ?? '{}').trim()) as ScreenedCvResult;
  return {
    name: parsed.name?.trim() || fileName.replace(/\.pdf$/i, ''),
    email: parsed.email?.trim() || 'Not provided',
    phone: parsed.phone?.trim() || 'Not provided',
    location: parsed.location?.trim() || 'Remote / Unspecified',
    experienceYears: Math.max(0, Math.round((parsed.experienceYears ?? 0) * 10) / 10),
    education: parsed.education?.trim() || 'Not specified',
    cvSummary: parsed.cvSummary?.trim() || 'Resume parsed by HireMate AI.',
    extractedSkills: Array.isArray(parsed.extractedSkills) ? parsed.extractedSkills : [],
    matchedSkills: Array.isArray(parsed.matchedSkills) ? parsed.matchedSkills : [],
    missingSkills: Array.isArray(parsed.missingSkills) ? parsed.missingSkills : [],
    aiMatchScore: clampScore(parsed.aiMatchScore ?? 50),
    scoreBreakdown: {
      skillsMatch: clampScore(parsed.scoreBreakdown?.skillsMatch ?? 50),
      experienceFit: clampScore(parsed.scoreBreakdown?.experienceFit ?? 50),
      educationFit: clampScore(parsed.scoreBreakdown?.educationFit ?? 50),
      overallImpact: clampScore(parsed.scoreBreakdown?.overallImpact ?? 50),
    },
    aiScreeningNotes:
      parsed.aiScreeningNotes?.trim() || 'Screening complete.',
  };
}

export async function screenTextCandidate(
  resumeText: string,
  label: string,
  job: JobPost
): Promise<ScreenedCvResult> {
  const ai = getAiClient();
  const response = await ai.models.generateContent({
    model: MODEL_NAME,
    contents: `${buildScreeningPrompt(label, job)}\n\nCandidate Resume Text:\n${resumeText}`,
    config: {
      responseMimeType: 'application/json',
      responseSchema: SCREENING_SCHEMA,
    },
  });

  const parsed = JSON.parse((response.text ?? '{}').trim()) as ScreenedCvResult;
  return {
    name: parsed.name?.trim() || label,
    email: parsed.email?.trim() || 'Not provided',
    phone: parsed.phone?.trim() || 'Not provided',
    location: parsed.location?.trim() || 'Remote / Unspecified',
    experienceYears: Math.max(0, Math.round((parsed.experienceYears ?? 0) * 10) / 10),
    education: parsed.education?.trim() || 'Not specified',
    cvSummary: parsed.cvSummary?.trim() || 'Resume parsed by HireMate AI.',
    extractedSkills: Array.isArray(parsed.extractedSkills) ? parsed.extractedSkills : [],
    matchedSkills: Array.isArray(parsed.matchedSkills) ? parsed.matchedSkills : [],
    missingSkills: Array.isArray(parsed.missingSkills) ? parsed.missingSkills : [],
    aiMatchScore: clampScore(parsed.aiMatchScore ?? 50),
    scoreBreakdown: {
      skillsMatch: clampScore(parsed.scoreBreakdown?.skillsMatch ?? 50),
      experienceFit: clampScore(parsed.scoreBreakdown?.experienceFit ?? 50),
      educationFit: clampScore(parsed.scoreBreakdown?.educationFit ?? 50),
      overallImpact: clampScore(parsed.scoreBreakdown?.overallImpact ?? 50),
    },
    aiScreeningNotes:
      parsed.aiScreeningNotes?.trim() || 'Screening complete.',
  };
}

export async function generateInterviewQuestions(
  candidate: Candidate,
  job: JobPost
): Promise<{ questions: string[]; openingGreeting: string }> {
  const ai = getAiClient();
  const response = await ai.models.generateContent({
    model: MODEL_NAME,
    contents: `You are HireMate AI conducting an initial structured screening interview.
Generate exactly 5 tailored interview questions for this candidate and a concise, welcoming 2-sentence opening greeting that ends with Question 1.

Role: ${job.title} (${job.department})
Required Skills: ${job.requiredSkills.join(', ')}
Role Summary: ${job.description}

Candidate: ${candidate.name}
Experience: ${candidate.experienceYears} years
Education: ${candidate.education}
CV Summary: ${candidate.cvSummary}
Matched Skills: ${candidate.matchedSkills.join(', ')}
Missing / Unverified Skills to probe: ${candidate.missingSkills.join(', ') || 'None'}

Make questions concrete, specific to the role and candidate's CV, covering technical depth, problem solving, and missing skill verification.`,
    config: {
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          openingGreeting: {
            type: Type.STRING,
            description: 'Warm, professional greeting introducing Question 1.',
          },
          questions: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description: 'Exactly 5 tailored interview questions.',
          },
        },
        required: ['openingGreeting', 'questions'],
      },
    },
  });

  const parsed = JSON.parse((response.text ?? '{}').trim()) as {
    openingGreeting?: string;
    questions?: string[];
  };
  const questions =
    Array.isArray(parsed.questions) && parsed.questions.length > 0
      ? parsed.questions.slice(0, 5)
      : [
          `Can you walk through a high-impact project related to ${job.requiredSkills[0] ?? job.title}?`,
          `How have you applied ${job.requiredSkills[1] ?? 'your core skills'} in a production environment?`,
          'Describe a difficult technical or cross-functional trade-off you had to make.',
          'How do you approach debugging or validating quality in unfamiliar systems?',
          'What motivates you about this role and what would you focus on in your first 90 days?',
        ];

  return {
    openingGreeting:
      parsed.openingGreeting?.trim() ||
      `Hello ${candidate.name}, welcome to your initial AI screening for ${job.title}. Question 1: ${questions[0]}`,
    questions,
  };
}

export async function generateInterviewFollowUp(
  candidate: Candidate,
  job: JobPost,
  lastAnswer: string,
  nextQuestion: string | null,
  nextQuestionNumber: number
): Promise<string> {
  const ai = getAiClient();
  const response = await ai.models.generateContent({
    model: MODEL_NAME,
    contents: `You are an AI recruiter interviewing ${candidate.name} for ${job.title}.
The candidate just answered the previous question with:
"${lastAnswer}"

${
  nextQuestion
    ? `Write a brief, natural 1-sentence acknowledgement of their answer (without giving away a score) and smoothly ask Question ${nextQuestionNumber}: "${nextQuestion}"`
    : 'All 5 interview questions are now complete. Write a polite 2-sentence closing thanking the candidate and letting them know their responses are ready for HR evaluation.'
}`,
  });

  return (
    response.text?.trim() ||
    (nextQuestion
      ? `Thank you for sharing that context. Question ${nextQuestionNumber}: ${nextQuestion}`
      : `Thank you for completing the interview, ${candidate.name}. Your responses have been recorded for evaluation.`)
  );
}

export async function evaluateInterview(
  candidate: Candidate,
  job: JobPost
): Promise<InterviewEvaluation> {
  const ai = getAiClient();
  const transcriptText = candidate.interview.messages
    .map((m) => `${m.role === 'ai' ? 'Interviewer' : candidate.name}: ${m.text}`)
    .join('\n\n');

  const response = await ai.models.generateContent({
    model: MODEL_NAME,
    contents: `Evaluate this completed initial screening interview objectively against the job requirements.

Job Title: ${job.title}
Required Skills: ${job.requiredSkills.join(', ')}
Minimum Experience: ${job.minExperienceYears} years
Candidate: ${candidate.name} (${candidate.experienceYears} years experience, CV Match: ${candidate.aiMatchScore}/100)

Interview Transcript:
${transcriptText}

Provide calibrated scores (0-100), concrete strengths, weaknesses/gaps, verified skills demonstrated in the answers, a clear hiring recommendation ("Strong Hire", "Hire", "Hold", or "No Hire"), and an objective summary.`,
    config: {
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          overallScore: { type: Type.INTEGER },
          technicalDepth: { type: Type.INTEGER },
          communicationClarity: { type: Type.INTEGER },
          problemSolving: { type: Type.INTEGER },
          cultureFit: { type: Type.INTEGER },
          strengths: { type: Type.ARRAY, items: { type: Type.STRING } },
          weaknesses: { type: Type.ARRAY, items: { type: Type.STRING } },
          verifiedSkills: { type: Type.ARRAY, items: { type: Type.STRING } },
          recommendation: {
            type: Type.STRING,
            description: 'Must be one of: Strong Hire, Hire, Hold, No Hire',
          },
          summary: { type: Type.STRING },
        },
        required: [
          'overallScore',
          'technicalDepth',
          'communicationClarity',
          'problemSolving',
          'cultureFit',
          'strengths',
          'weaknesses',
          'verifiedSkills',
          'recommendation',
          'summary',
        ],
      },
    },
  });

  const parsed = JSON.parse((response.text ?? '{}').trim()) as {
    overallScore?: number;
    technicalDepth?: number;
    communicationClarity?: number;
    problemSolving?: number;
    cultureFit?: number;
    strengths?: string[];
    weaknesses?: string[];
    verifiedSkills?: string[];
    recommendation?: string;
    summary?: string;
  };

  const validRecs: HiringRecommendation[] = [
    'Strong Hire',
    'Hire',
    'Hold',
    'No Hire',
  ];
  const recommendation: HiringRecommendation = validRecs.includes(
    parsed.recommendation as HiringRecommendation
  )
    ? (parsed.recommendation as HiringRecommendation)
    : 'Hold';

  return {
    overallScore: clampScore(parsed.overallScore ?? 70),
    technicalDepth: clampScore(parsed.technicalDepth ?? 70),
    communicationClarity: clampScore(parsed.communicationClarity ?? 70),
    problemSolving: clampScore(parsed.problemSolving ?? 70),
    cultureFit: clampScore(parsed.cultureFit ?? 70),
    strengths: Array.isArray(parsed.strengths) ? parsed.strengths : [],
    weaknesses: Array.isArray(parsed.weaknesses) ? parsed.weaknesses : [],
    verifiedSkills: Array.isArray(parsed.verifiedSkills) ? parsed.verifiedSkills : [],
    recommendation,
    summary: parsed.summary?.trim() || 'Interview evaluation completed.',
    evaluatedAt: new Date().toISOString(),
  };
}

export async function generateCandidateReport(
  candidate: Candidate,
  job: JobPost
): Promise<CandidateFinalReport> {
  const ai = getAiClient();
  const evalSection = candidate.interview.evaluation
    ? `Interview Score: ${candidate.interview.evaluation.overallScore}/100
Recommendation: ${candidate.interview.evaluation.recommendation}
Strengths: ${candidate.interview.evaluation.strengths.join('; ')}
Weaknesses: ${candidate.interview.evaluation.weaknesses.join('; ')}
Summary: ${candidate.interview.evaluation.summary}`
    : 'Interview not yet evaluated.';

  const response = await ai.models.generateContent({
    model: MODEL_NAME,
    contents: `Generate an executive HR hiring decision report synthesizing CV screening and interview results.

Job: ${job.title} (${job.department}, ${job.salaryRange})
Required Skills: ${job.requiredSkills.join(', ')}

Candidate: ${candidate.name}
Stage: ${candidate.stage}
CV Match Score: ${candidate.aiMatchScore}/100
Experience: ${candidate.experienceYears} years | Education: ${candidate.education}
CV Summary: ${candidate.cvSummary}
Matched Skills: ${candidate.matchedSkills.join(', ')}
Missing Skills: ${candidate.missingSkills.join(', ') || 'None'}
Screening Notes: ${candidate.aiScreeningNotes}

${evalSection}`,
    config: {
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          executiveSummary: { type: Type.STRING },
          hiringDecision: {
            type: Type.STRING,
            description: 'Must be one of: Strong Hire, Hire, Hold, No Hire',
          },
          keyHighlights: { type: Type.ARRAY, items: { type: Type.STRING } },
          riskFactors: { type: Type.ARRAY, items: { type: Type.STRING } },
          onboardingFocus: { type: Type.ARRAY, items: { type: Type.STRING } },
          compensationFitNote: { type: Type.STRING },
        },
        required: [
          'executiveSummary',
          'hiringDecision',
          'keyHighlights',
          'riskFactors',
          'onboardingFocus',
          'compensationFitNote',
        ],
      },
    },
  });

  const parsed = JSON.parse((response.text ?? '{}').trim()) as {
    executiveSummary?: string;
    hiringDecision?: string;
    keyHighlights?: string[];
    riskFactors?: string[];
    onboardingFocus?: string[];
    compensationFitNote?: string;
  };

  const validRecs: HiringRecommendation[] = [
    'Strong Hire',
    'Hire',
    'Hold',
    'No Hire',
  ];
  const hiringDecision: HiringRecommendation = validRecs.includes(
    parsed.hiringDecision as HiringRecommendation
  )
    ? (parsed.hiringDecision as HiringRecommendation)
    : 'Hold';

  return {
    executiveSummary:
      parsed.executiveSummary?.trim() || 'Executive hiring summary generated.',
    hiringDecision,
    keyHighlights: Array.isArray(parsed.keyHighlights) ? parsed.keyHighlights : [],
    riskFactors: Array.isArray(parsed.riskFactors) ? parsed.riskFactors : [],
    onboardingFocus: Array.isArray(parsed.onboardingFocus)
      ? parsed.onboardingFocus
      : [],
    compensationFitNote:
      parsed.compensationFitNote?.trim() || `Aligned with ${job.salaryRange} range.`,
    generatedAt: new Date().toISOString(),
  };
}
