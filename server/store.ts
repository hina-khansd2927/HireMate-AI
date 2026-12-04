import fs from 'fs';
import path from 'path';
import type {
  Candidate,
  CandidateStage,
  DashboardMetrics,
  JobPost,
} from '../src/types.ts';

interface DatabaseSchema {
  jobs: JobPost[];
  candidates: Candidate[];
}

const DATA_DIR = path.resolve(process.cwd(), 'data');
const DB_PATH = path.resolve(DATA_DIR, 'hiremate-db.json');

const SEED_DATA: DatabaseSchema = {
  jobs: [
    {
      id: 'job-fullstack-01',
      title: 'Senior Full-Stack Engineer',
      department: 'Platform Engineering',
      location: 'San Francisco, CA (Hybrid)',
      employmentType: 'Full-Time',
      salaryRange: '$175,000 – $210,000',
      status: 'Open',
      description:
        'Own end-to-end architecture for our high-throughput recruitment automation engine, spanning TypeScript/React interfaces, distributed Node.js APIs, and PostgreSQL data pipelines.',
      requiredSkills: [
        'TypeScript',
        'React',
        'Node.js',
        'PostgreSQL',
        'REST APIs',
        'System Design',
      ],
      preferredSkills: ['GraphQL', 'Docker', 'AWS', 'Redis', 'CI/CD'],
      minExperienceYears: 5,
      educationRequirement: "Bachelor's degree in Computer Science or equivalent",
      createdAt: '2026-11-12T09:30:00.000Z',
    },
    {
      id: 'job-design-02',
      title: 'Lead Product Designer',
      department: 'Design & Experience',
      location: 'New York, NY (Remote Eligible)',
      employmentType: 'Full-Time',
      salaryRange: '$160,000 – $190,000',
      status: 'Open',
      description:
        'Shape our multi-surface enterprise SaaS design system, lead user research with talent acquisition teams, and craft high-density data workflows with clarity and restraint.',
      requiredSkills: [
        'Figma',
        'Design Systems',
        'Enterprise UX',
        'User Research',
        'Prototyping',
        'Accessibility',
      ],
      preferredSkills: ['React', 'Tailwind CSS', 'Data Visualization', 'Motion Design'],
      minExperienceYears: 5,
      educationRequirement: "Bachelor's in Design, HCI, or equivalent portfolio",
      createdAt: '2026-11-16T14:15:00.000Z',
    },
    {
      id: 'job-ml-03',
      title: 'Staff Data & ML Engineer',
      department: 'Applied Intelligence',
      location: 'Seattle, WA (Hybrid)',
      employmentType: 'Full-Time',
      salaryRange: '$195,000 – $235,000',
      status: 'Open',
      description:
        'Design semantic candidate-job matching models, structured document extraction pipelines, and calibrated evaluation rubrics at enterprise scale.',
      requiredSkills: [
        'Python',
        'Machine Learning',
        'NLP / LLMs',
        'SQL',
        'Data Pipelines',
        'Model Evaluation',
      ],
      preferredSkills: ['PyTorch', 'Kubernetes', 'Vector Databases', 'TypeScript'],
      minExperienceYears: 6,
      educationRequirement: "Master's or Bachelor's in CS, Statistics, or related field",
      createdAt: '2026-11-20T11:00:00.000Z',
    },
  ],
  candidates: [
    {
      id: 'cand-01',
      jobId: 'job-fullstack-01',
      name: 'Marcus Vance',
      email: 'marcus.vance@example.com',
      phone: '+1 (415) 890-3341',
      location: 'San Francisco, CA',
      avatarUrl: '/src/assets/images/avatar_candidate_one_1796377718704.jpg',
      appliedAt: '2026-11-25T10:20:00.000Z',
      stage: 'Shortlisted',
      cvFileName: 'Marcus_Vance_Senior_FullStack_CV.pdf',
      cvSummary:
        '7 years building multi-tenant SaaS platforms in TypeScript, React, and Node.js. Led database sharding migration on PostgreSQL reducing p99 API latency by 42% at FinLedger.',
      experienceYears: 7,
      education: 'B.S. Computer Science, UC Berkeley',
      extractedSkills: [
        'TypeScript',
        'React',
        'Node.js',
        'PostgreSQL',
        'REST APIs',
        'System Design',
        'Docker',
        'AWS',
        'Redis',
      ],
      matchedSkills: [
        'TypeScript',
        'React',
        'Node.js',
        'PostgreSQL',
        'REST APIs',
        'System Design',
      ],
      missingSkills: ['GraphQL'],
      aiMatchScore: 94,
      scoreBreakdown: {
        skillsMatch: 96,
        experienceFit: 95,
        educationFit: 92,
        overallImpact: 93,
      },
      aiScreeningNotes:
        'Exceptional alignment with all 6 core requirements. Proven track record optimizing high-throughput Node.js/PostgreSQL services and mentoring junior engineers.',
      interview: {
        status: 'Completed',
        currentQuestionIndex: 5,
        questions: [
          'Walk me through a complex PostgreSQL bottleneck you diagnosed and resolved in production.',
          'How do you structure TypeScript boundaries between React clients and Node.js APIs to prevent schema drift?',
          'Describe a time you had to balance technical debt against an urgent product launch.',
          'How would you design an idempotent bulk PDF ingestion pipeline for thousands of concurrent uploads?',
          'What engineering practices do you institute when scaling a platform team from 5 to 20 engineers?',
        ],
        messages: [
          {
            role: 'ai',
            text: 'Welcome Marcus. Thanks for joining the automated initial screening for Senior Full-Stack Engineer. Question 1: Walk me through a complex PostgreSQL bottleneck you diagnosed and resolved in production.',
            timestamp: '2026-11-26T15:00:00.000Z',
            questionIndex: 0,
          },
          {
            role: 'candidate',
            text: 'At FinLedger, our billing ledger query spiked to 4.2s under month-end load. Using EXPLAIN ANALYZE and pg_stat_statements, we identified an unindexed composite filter plus lock contention on sequential updates. I introduced a partial covering index, moved audit rollups to an async Redis-backed worker, and added keyset pagination, bringing p99 down to 38ms.',
            timestamp: '2026-11-26T15:03:00.000Z',
            questionIndex: 0,
          },
          {
            role: 'ai',
            text: 'Clear diagnosis and measurable outcome. Question 2: How do you structure TypeScript boundaries between React clients and Node.js APIs to prevent schema drift?',
            timestamp: '2026-11-26T15:03:15.000Z',
            questionIndex: 1,
          },
          {
            role: 'candidate',
            text: 'We maintain shared domain contracts validated at runtime with Zod on Express endpoints, generating typed client fetchers so breaking API changes fail CI immediately before deployment.',
            timestamp: '2026-11-26T15:06:00.000Z',
            questionIndex: 1,
          },
          {
            role: 'ai',
            text: 'Solid contract discipline. Question 3: Describe a time you had to balance technical debt against an urgent product launch.',
            timestamp: '2026-11-26T15:06:15.000Z',
            questionIndex: 2,
          },
          {
            role: 'candidate',
            text: 'Before an enterprise customer launch, we isolated a legacy reporting module behind an adapter interface so we could ship on time without coupling new endpoints to the old schema, then swapped the implementation two sprints later with zero downtime.',
            timestamp: '2026-11-26T15:09:00.000Z',
            questionIndex: 2,
          },
          {
            role: 'ai',
            text: 'Pragmatic isolation strategy. Question 4: How would you design an idempotent bulk PDF ingestion pipeline for thousands of concurrent uploads?',
            timestamp: '2026-11-26T15:09:20.000Z',
            questionIndex: 3,
          },
          {
            role: 'candidate',
            text: 'I would hash file contents with SHA-256 plus job ID as an idempotency key, stream uploads directly to object storage, enqueue jobs with dead-letter queues and exponential backoff, and record deterministic state transitions in PostgreSQL.',
            timestamp: '2026-11-26T15:12:00.000Z',
            questionIndex: 3,
          },
          {
            role: 'ai',
            text: 'Final question, Question 5: What engineering practices do you institute when scaling a platform team from 5 to 20 engineers?',
            timestamp: '2026-11-26T15:12:20.000Z',
            questionIndex: 4,
          },
          {
            role: 'candidate',
            text: 'Lightweight RFCs for cross-cutting architecture decisions, automated contract tests, clear service ownership boundaries, and structured blameless postmortems focused on systemic guardrails.',
            timestamp: '2026-11-26T15:15:00.000Z',
            questionIndex: 4,
          },
        ],
        evaluation: {
          overallScore: 93,
          technicalDepth: 95,
          communicationClarity: 92,
          problemSolving: 94,
          cultureFit: 90,
          strengths: [
            'Deep production PostgreSQL tuning expertise with concrete metrics (4.2s to 38ms)',
            'Strong distributed systems intuition around idempotency and async queues',
            'Concise, structured communication under technical questioning',
          ],
          weaknesses: [
            'Limited recent production exposure to GraphQL federation (uses REST/tRPC primarily)',
          ],
          verifiedSkills: ['PostgreSQL', 'TypeScript', 'Node.js', 'React', 'System Design', 'Redis'],
          recommendation: 'Strong Hire',
          summary:
            'Marcus demonstrated senior-level architectural clarity, strong ownership instincts, and verified hands-on mastery across the core full-stack requirements.',
          evaluatedAt: '2026-11-26T15:18:00.000Z',
        },
      },
      finalReport: {
        executiveSummary:
          'Marcus Vance ranks #1 for the Senior Full-Stack Engineer opening with a 94/100 CV match and 93/100 AI interview evaluation. He brings directly transferable experience optimizing high-scale TypeScript/PostgreSQL SaaS platforms.',
        hiringDecision: 'Strong Hire',
        keyHighlights: [
          '7 years full-stack SaaS leadership with measurable latency and reliability gains',
          'Scored 95/100 on Technical Depth during automated architecture questioning',
          'Immediate readiness to mentor engineers and elevate API contract reliability',
        ],
        riskFactors: [
          'Comp expectations likely sit near the upper end of the $175k–$210k band',
        ],
        onboardingFocus: [
          'Pair with Staff Data Engineer on AI ingestion queue observability in Week 1',
          'Lead RFC for standardized schema validation across HR workflow endpoints',
        ],
        compensationFitNote: 'Target range aligns with senior market band; recommend competitive equity package.',
        generatedAt: '2026-11-26T15:25:00.000Z',
      },
    },
    {
      id: 'cand-02',
      jobId: 'job-design-02',
      name: 'Priya Nair',
      email: 'priya.nair@example.com',
      phone: '+1 (646) 512-7804',
      location: 'New York, NY',
      avatarUrl: '/src/assets/images/avatar_candidate_two_1796377719365.jpg',
      appliedAt: '2026-11-26T11:45:00.000Z',
      stage: 'Shortlisted',
      cvFileName: 'Priya_Nair_Product_Design_CV.pdf',
      cvSummary:
        '6 years leading design systems and B2B analytics workflows at MetricFlow. Built an accessible Figma-to-React token pipeline used across 14 product squads.',
      experienceYears: 6,
      education: 'M.S. Human-Computer Interaction, Carnegie Mellon University',
      extractedSkills: [
        'Figma',
        'Design Systems',
        'Enterprise UX',
        'User Research',
        'Prototyping',
        'Accessibility',
        'Data Visualization',
        'Tailwind CSS',
      ],
      matchedSkills: [
        'Figma',
        'Design Systems',
        'Enterprise UX',
        'User Research',
        'Prototyping',
        'Accessibility',
      ],
      missingSkills: [],
      aiMatchScore: 92,
      scoreBreakdown: {
        skillsMatch: 95,
        experienceFit: 90,
        educationFit: 95,
        overallImpact: 89,
      },
      aiScreeningNotes:
        'Complete match on all required and preferred design system competencies. Strong HCI academic foundation paired with enterprise SaaS shipping velocity.',
      interview: {
        status: 'Completed',
        currentQuestionIndex: 5,
        questions: [
          'How do you balance high data density with visual calm in enterprise recruiter tables?',
          'Walk through how you govern design token changes between Figma and production React components.',
          'Tell me about a user research finding that fundamentally changed a workflow you designed.',
          'How do you ensure WCAG AA contrast and keyboard operability in complex interactive dashboards?',
          'How do you partner with engineering leads when design polish collides with sprint deadlines?',
        ],
        messages: [
          {
            role: 'ai',
            text: 'Hello Priya. Let us begin your initial screening for Lead Product Designer. Question 1: How do you balance high data density with visual calm in enterprise recruiter tables?',
            timestamp: '2026-11-27T13:00:00.000Z',
            questionIndex: 0,
          },
          {
            role: 'candidate',
            text: 'I rely on strict typographic hierarchy, tabular numerals so numeric columns scan vertically without jitter, and stripping away decorative badges so color is reserved purely for actionable states.',
            timestamp: '2026-11-27T13:03:00.000Z',
            questionIndex: 0,
          },
          {
            role: 'ai',
            text: 'Thoughtful restraint. Question 2: Walk through how you govern design token changes between Figma and production React components.',
            timestamp: '2026-11-27T13:03:20.000Z',
            questionIndex: 1,
          },
          {
            role: 'candidate',
            text: 'We version semantic tokens in JSON synced via Style Dictionary to CSS custom properties, with automated visual regression checks on Storybook before any token PR merges.',
            timestamp: '2026-11-27T13:06:00.000Z',
            questionIndex: 1,
          },
          {
            role: 'ai',
            text: 'Question 3: Tell me about a user research finding that fundamentally changed a workflow you designed.',
            timestamp: '2026-11-27T13:06:15.000Z',
            questionIndex: 2,
          },
          {
            role: 'candidate',
            text: 'Shadowing 12 recruiters showed they rarely wanted multi-page wizards to compare candidates; they needed keyboard-navigable split views to read CV highlights alongside interview scorecards on one screen.',
            timestamp: '2026-11-27T13:09:00.000Z',
            questionIndex: 2,
          },
          {
            role: 'ai',
            text: 'Question 4: How do you ensure WCAG AA contrast and keyboard operability in complex interactive dashboards?',
            timestamp: '2026-11-27T13:09:15.000Z',
            questionIndex: 3,
          },
          {
            role: 'candidate',
            text: 'Contrast ratios are baked into our neutral ramp tokens, focus rings are explicitly styled for keyboard traversal, and every status color is paired with an explicit text label.',
            timestamp: '2026-11-27T13:12:00.000Z',
            questionIndex: 3,
          },
          {
            role: 'ai',
            text: 'Final question: How do you partner with engineering leads when design polish collides with sprint deadlines?',
            timestamp: '2026-11-27T13:12:20.000Z',
            questionIndex: 4,
          },
          {
            role: 'candidate',
            text: 'I separate structural integrity from decorative motion early, agree on a non-negotiable accessibility baseline, and pair directly in code reviews for spacing and edge-case states.',
            timestamp: '2026-11-27T13:15:00.000Z',
            questionIndex: 4,
          },
        ],
        evaluation: {
          overallScore: 91,
          technicalDepth: 90,
          communicationClarity: 94,
          problemSolving: 90,
          cultureFit: 91,
          strengths: [
            'Deep mastery of Figma-to-React design token governance and accessibility standards',
            'Evidence-driven UX decisions grounded in real recruiter shadowing research',
            'Articulate cross-functional partner with front-end fluency',
          ],
          weaknesses: [
            'Less direct experience designing conversational AI interview interfaces specifically',
          ],
          verifiedSkills: ['Design Systems', 'Figma', 'Enterprise UX', 'Accessibility', 'User Research'],
          recommendation: 'Strong Hire',
          summary:
            'Priya brings mature enterprise design systems leadership and clear user empathy ideally suited for HireMate AI workflows.',
          evaluatedAt: '2026-11-27T13:18:00.000Z',
        },
      },
    },
    {
      id: 'cand-03',
      jobId: 'job-ml-03',
      name: 'Kenji Takahashi',
      email: 'kenji.takahashi@example.com',
      phone: '+1 (206) 441-9022',
      location: 'Seattle, WA',
      avatarUrl: '/src/assets/images/avatar_candidate_three_1796377719328.jpg',
      appliedAt: '2026-11-27T09:10:00.000Z',
      stage: 'Interviewing',
      cvFileName: 'Kenji_Takahashi_Staff_ML_CV.pdf',
      cvSummary:
        '8 years building document extraction, structured LLM evaluation harnesses, and ranking models at CloudScale Analytics. Authored internal benchmark suite for bias-aware candidate scoring.',
      experienceYears: 8,
      education: 'M.S. Computer Science (Machine Learning), University of Washington',
      extractedSkills: [
        'Python',
        'Machine Learning',
        'NLP / LLMs',
        'SQL',
        'Data Pipelines',
        'Model Evaluation',
        'PyTorch',
        'Vector Databases',
      ],
      matchedSkills: [
        'Python',
        'Machine Learning',
        'NLP / LLMs',
        'SQL',
        'Data Pipelines',
        'Model Evaluation',
      ],
      missingSkills: ['Kubernetes'],
      aiMatchScore: 90,
      scoreBreakdown: {
        skillsMatch: 93,
        experienceFit: 92,
        educationFit: 94,
        overallImpact: 84,
      },
      aiScreeningNotes:
        'Strong candidate with rare domain overlap in structured document extraction and calibrated LLM rubric evaluation.',
      interview: {
        status: 'In Progress',
        currentQuestionIndex: 2,
        questions: [
          'How do you mitigate demographic or formatting bias when LLMs score unstructured resumes?',
          'Walk through how you design golden evaluation datasets for structured JSON extraction.',
          'How would you combine lexical skill matching with semantic embeddings for candidate ranking?',
          'Describe a production ML pipeline failure and how your monitoring caught it.',
          'How do you communicate probabilistic model confidence to non-technical HR stakeholders?',
        ],
        messages: [
          {
            role: 'ai',
            text: 'Welcome Kenji. Let us begin your initial screening for Staff Data & ML Engineer. Question 1: How do you mitigate demographic or formatting bias when LLMs score unstructured resumes?',
            timestamp: '2026-11-28T16:00:00.000Z',
            questionIndex: 0,
          },
          {
            role: 'candidate',
            text: 'We strip PII and formatting artifacts before rubric evaluation, evaluate on explicit evidence-grounded criteria rather than holistic vibes, and run counterfactual perturbation tests across protected attributes in CI.',
            timestamp: '2026-11-28T16:03:00.000Z',
            questionIndex: 0,
          },
          {
            role: 'ai',
            text: 'Strong fairness methodology. Question 2: Walk through how you design golden evaluation datasets for structured JSON extraction.',
            timestamp: '2026-11-28T16:03:20.000Z',
            questionIndex: 1,
          },
          {
            role: 'candidate',
            text: 'We curate stratified edge-case PDFs—multi-column layouts, scanned tables, non-standard date ranges—annotated by domain experts, then track field-level F1 and schema compliance on every prompt or model revision.',
            timestamp: '2026-11-28T16:06:00.000Z',
            questionIndex: 1,
          },
          {
            role: 'ai',
            text: 'Question 3: How would you combine lexical skill matching with semantic embeddings for candidate ranking?',
            timestamp: '2026-11-28T16:06:20.000Z',
            questionIndex: 2,
          },
        ],
      },
    },
    {
      id: 'cand-04',
      jobId: 'job-fullstack-01',
      name: 'Elena Morales',
      email: 'elena.morales@example.com',
      phone: '+1 (512) 304-1189',
      location: 'Austin, TX',
      appliedAt: '2026-11-28T08:40:00.000Z',
      stage: 'Screened',
      cvFileName: 'Elena_Morales_Resume_2026.pdf',
      cvSummary:
        '5 years building React and TypeScript customer portals with Node.js microservices and PostgreSQL at ScaleOps.',
      experienceYears: 5,
      education: 'B.S. Software Engineering, UT Austin',
      extractedSkills: ['TypeScript', 'React', 'Node.js', 'PostgreSQL', 'REST APIs', 'CI/CD'],
      matchedSkills: ['TypeScript', 'React', 'Node.js', 'PostgreSQL', 'REST APIs'],
      missingSkills: ['System Design'],
      aiMatchScore: 84,
      scoreBreakdown: {
        skillsMatch: 86,
        experienceFit: 82,
        educationFit: 88,
        overallImpact: 80,
      },
      aiScreeningNotes:
        'Solid core full-stack proficiency meeting the 5-year threshold. Recommend initial AI interview to probe distributed system design depth.',
      interview: {
        status: 'Not Started',
        currentQuestionIndex: 0,
        questions: [],
        messages: [],
      },
    },
    {
      id: 'cand-05',
      jobId: 'job-ml-03',
      name: 'David Okafor',
      email: 'david.okafor@example.com',
      phone: '+1 (312) 778-4490',
      location: 'Chicago, IL',
      appliedAt: '2026-11-29T14:05:00.000Z',
      stage: 'Screened',
      cvFileName: 'David_Okafor_ML_CV.pdf',
      cvSummary:
        '6 years in applied NLP and search ranking pipelines using Python, PyTorch, and Snowflake SQL.',
      experienceYears: 6,
      education: 'M.S. Data Science, Northwestern University',
      extractedSkills: ['Python', 'Machine Learning', 'NLP / LLMs', 'SQL', 'PyTorch', 'Data Pipelines'],
      matchedSkills: ['Python', 'Machine Learning', 'NLP / LLMs', 'SQL', 'Data Pipelines'],
      missingSkills: ['Model Evaluation'],
      aiMatchScore: 81,
      scoreBreakdown: {
        skillsMatch: 83,
        experienceFit: 80,
        educationFit: 85,
        overallImpact: 77,
      },
      aiScreeningNotes:
        'Strong search & NLP background. AI interview should explore offline/online LLM evaluation rigor.',
      interview: {
        status: 'Not Started',
        currentQuestionIndex: 0,
        questions: [],
        messages: [],
      },
    },
    {
      id: 'cand-06',
      jobId: 'job-design-02',
      name: 'Lucas Meyer',
      email: 'lucas.meyer@example.com',
      phone: '+1 (212) 609-2214',
      location: 'Brooklyn, NY',
      appliedAt: '2026-11-30T10:15:00.000Z',
      stage: 'Screened',
      cvFileName: 'Lucas_Meyer_Design_CV.pdf',
      cvSummary:
        '4 years in consumer mobile UX and brand prototyping using Figma and motion tools.',
      experienceYears: 4,
      education: 'B.F.A. Communication Design, Parsons',
      extractedSkills: ['Figma', 'Prototyping', 'Motion Design', 'User Research'],
      matchedSkills: ['Figma', 'Prototyping', 'User Research'],
      missingSkills: ['Design Systems', 'Enterprise UX', 'Accessibility'],
      aiMatchScore: 68,
      scoreBreakdown: {
        skillsMatch: 64,
        experienceFit: 68,
        educationFit: 78,
        overallImpact: 65,
      },
      aiScreeningNotes:
        'Strong visual craft, but falls short of the 5-year threshold and lacks multi-product enterprise design system ownership.',
      interview: {
        status: 'Not Started',
        currentQuestionIndex: 0,
        questions: [],
        messages: [],
      },
    },
    {
      id: 'cand-07',
      jobId: 'job-fullstack-01',
      name: 'Jordan Patel',
      email: 'jordan.patel@example.com',
      phone: '+1 (408) 519-8830',
      location: 'San Jose, CA',
      appliedAt: '2026-12-01T09:50:00.000Z',
      stage: 'Rejected',
      cvFileName: 'Jordan_Patel_Junior_Dev.pdf',
      cvSummary:
        '1.5 years frontend web development focused on WordPress themes and basic React landing pages.',
      experienceYears: 2,
      education: 'B.S. Information Systems, San Jose State University',
      extractedSkills: ['React', 'HTML/CSS', 'JavaScript', 'WordPress'],
      matchedSkills: ['React'],
      missingSkills: ['TypeScript', 'Node.js', 'PostgreSQL', 'REST APIs', 'System Design'],
      aiMatchScore: 44,
      scoreBreakdown: {
        skillsMatch: 38,
        experienceFit: 40,
        educationFit: 72,
        overallImpact: 42,
      },
      aiScreeningNotes:
        'Below minimum 5 years experience and missing backend Node.js/PostgreSQL/TypeScript requirements for this senior role.',
      interview: {
        status: 'Completed',
        currentQuestionIndex: 5,
        questions: [
          'Describe your experience building production backend APIs in Node.js.',
          'How do you model relational schemas in PostgreSQL?',
          'Walk through a TypeScript application you architected.',
          'How do you debug slow database queries?',
          'What interests you about enterprise HR engineering?',
        ],
        messages: [
          {
            role: 'ai',
            text: 'Welcome Jordan. Question 1: Describe your experience building production backend APIs in Node.js.',
            timestamp: '2026-12-01T14:00:00.000Z',
            questionIndex: 0,
          },
          {
            role: 'candidate',
            text: 'I mostly worked on frontend styling and WordPress plugins, and built one small Express tutorial app during bootcamp.',
            timestamp: '2026-12-01T14:02:00.000Z',
            questionIndex: 0,
          },
        ],
        evaluation: {
          overallScore: 46,
          technicalDepth: 40,
          communicationClarity: 62,
          problemSolving: 42,
          cultureFit: 68,
          strengths: ['Honest self-assessment and clear communication'],
          weaknesses: [
            'Lacks production Node.js, TypeScript, and PostgreSQL experience',
            'Not yet ready for senior system design responsibilities',
          ],
          verifiedSkills: ['React'],
          recommendation: 'No Hire',
          summary:
            'Candidate is early-career and does not meet the senior full-stack technical bar required for this role.',
          evaluatedAt: '2026-12-01T14:08:00.000Z',
        },
      },
    },
  ],
};

function ensureDb(): DatabaseSchema {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(DB_PATH)) {
    fs.writeFileSync(DB_PATH, JSON.stringify(SEED_DATA, null, 2), 'utf-8');
    return structuredClone(SEED_DATA);
  }
  try {
    const raw = fs.readFileSync(DB_PATH, 'utf-8');
    const parsed = JSON.parse(raw) as DatabaseSchema;
    if (!Array.isArray(parsed.jobs) || !Array.isArray(parsed.candidates)) {
      throw new Error('Invalid DB schema');
    }
    return parsed;
  } catch {
    fs.writeFileSync(DB_PATH, JSON.stringify(SEED_DATA, null, 2), 'utf-8');
    return structuredClone(SEED_DATA);
  }
}

function saveDb(db: DatabaseSchema): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  const tmpPath = `${DB_PATH}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(db, null, 2), 'utf-8');
  fs.renameSync(tmpPath, DB_PATH);
}

export function computeMetrics(db: DatabaseSchema): DashboardMetrics {
  const candidates = db.candidates;
  const totalApplicants = candidates.length;
  const shortlistedCount = candidates.filter((c) => c.stage === 'Shortlisted').length;
  const rejectedCount = candidates.filter((c) => c.stage === 'Rejected').length;
  const interviewingCount = candidates.filter((c) => c.stage === 'Interviewing').length;
  const screenedCount = candidates.filter((c) => c.stage === 'Screened').length;

  const completedInterviews = candidates.filter(
    (c) => c.interview.status === 'Completed'
  ).length;
  const inProgressInterviews = candidates.filter(
    (c) => c.interview.status === 'In Progress'
  ).length;
  const notStartedInterviews = candidates.filter(
    (c) => c.interview.status === 'Not Started'
  ).length;

  const averageMatchScore =
    totalApplicants > 0
      ? Math.round(
          candidates.reduce((acc, c) => acc + c.aiMatchScore, 0) / totalApplicants
        )
      : 0;

  const evaluated = candidates.filter((c) => c.interview.evaluation);
  const averageInterviewScore =
    evaluated.length > 0
      ? Math.round(
          evaluated.reduce(
            (acc, c) => acc + (c.interview.evaluation?.overallScore ?? 0),
            0
          ) / evaluated.length
        )
      : 0;

  const openJobsCount = db.jobs.filter((j) => j.status === 'Open').length;

  return {
    totalApplicants,
    shortlistedCount,
    rejectedCount,
    interviewingCount,
    screenedCount,
    completedInterviews,
    inProgressInterviews,
    notStartedInterviews,
    averageMatchScore,
    averageInterviewScore,
    openJobsCount,
  };
}

export function getState() {
  const db = ensureDb();
  const sortedCandidates = [...db.candidates].sort(
    (a, b) => b.aiMatchScore - a.aiMatchScore
  );
  return {
    jobs: db.jobs,
    candidates: sortedCandidates,
    metrics: computeMetrics(db),
  };
}

export function getJobById(jobId: string): JobPost | undefined {
  const db = ensureDb();
  return db.jobs.find((j) => j.id === jobId);
}

export function createJob(input: Omit<JobPost, 'id' | 'createdAt'>): JobPost {
  const db = ensureDb();
  const job: JobPost = {
    ...input,
    id: `job-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    createdAt: new Date().toISOString(),
  };
  db.jobs.unshift(job);
  saveDb(db);
  return job;
}

export function updateJob(
  jobId: string,
  patch: Partial<Omit<JobPost, 'id' | 'createdAt'>>
): JobPost | null {
  const db = ensureDb();
  const idx = db.jobs.findIndex((j) => j.id === jobId);
  if (idx === -1) return null;
  db.jobs[idx] = { ...db.jobs[idx], ...patch };
  saveDb(db);
  return db.jobs[idx];
}

export function deleteJob(jobId: string): boolean {
  const db = ensureDb();
  const before = db.jobs.length;
  db.jobs = db.jobs.filter((j) => j.id !== jobId);
  if (db.jobs.length === before) return false;
  db.candidates = db.candidates.filter((c) => c.jobId !== jobId);
  saveDb(db);
  return true;
}

export function getCandidateById(candidateId: string): Candidate | undefined {
  const db = ensureDb();
  return db.candidates.find((c) => c.id === candidateId);
}

export function addCandidates(newCandidates: Candidate[]): Candidate[] {
  const db = ensureDb();
  db.candidates.push(...newCandidates);
  saveDb(db);
  return newCandidates;
}

export function updateCandidate(
  candidateId: string,
  updater: (existing: Candidate) => Candidate
): Candidate | null {
  const db = ensureDb();
  const idx = db.candidates.findIndex((c) => c.id === candidateId);
  if (idx === -1) return null;
  db.candidates[idx] = updater(db.candidates[idx]);
  saveDb(db);
  return db.candidates[idx];
}

export function updateCandidateStage(
  candidateId: string,
  stage: CandidateStage
): Candidate | null {
  return updateCandidate(candidateId, (c) => ({ ...c, stage }));
}

export function deleteCandidate(candidateId: string): boolean {
  const db = ensureDb();
  const before = db.candidates.length;
  db.candidates = db.candidates.filter((c) => c.id !== candidateId);
  if (db.candidates.length === before) return false;
  saveDb(db);
  return true;
}
