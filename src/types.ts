export type JobStatus = 'Open' | 'Paused' | 'Closed';

export type CandidateStage =
  | 'New'
  | 'Screened'
  | 'Interviewing'
  | 'Shortlisted'
  | 'Rejected';

export type InterviewStatus = 'Not Started' | 'In Progress' | 'Completed';

export type HiringRecommendation =
  | 'Strong Hire'
  | 'Hire'
  | 'Hold'
  | 'No Hire';

export interface JobPost {
  id: string;
  title: string;
  department: string;
  location: string;
  employmentType: string;
  salaryRange: string;
  status: JobStatus;
  description: string;
  requiredSkills: string[];
  preferredSkills: string[];
  minExperienceYears: number;
  educationRequirement: string;
  createdAt: string;
}

export interface ScoreBreakdown {
  skillsMatch: number;
  experienceFit: number;
  educationFit: number;
  overallImpact: number;
}

export interface InterviewMessage {
  role: 'ai' | 'candidate';
  text: string;
  timestamp: string;
  questionIndex?: number;
}

export interface InterviewEvaluation {
  overallScore: number;
  technicalDepth: number;
  communicationClarity: number;
  problemSolving: number;
  cultureFit: number;
  strengths: string[];
  weaknesses: string[];
  verifiedSkills: string[];
  recommendation: HiringRecommendation;
  summary: string;
  evaluatedAt: string;
}

export interface CandidateInterview {
  status: InterviewStatus;
  currentQuestionIndex: number;
  questions: string[];
  messages: InterviewMessage[];
  evaluation?: InterviewEvaluation;
}

export interface CandidateFinalReport {
  executiveSummary: string;
  hiringDecision: HiringRecommendation;
  keyHighlights: string[];
  riskFactors: string[];
  onboardingFocus: string[];
  compensationFitNote: string;
  generatedAt: string;
}

export interface Candidate {
  id: string;
  jobId: string;
  name: string;
  email: string;
  phone: string;
  location: string;
  avatarUrl?: string;
  appliedAt: string;
  stage: CandidateStage;
  cvFileName: string;
  cvSummary: string;
  experienceYears: number;
  education: string;
  extractedSkills: string[];
  matchedSkills: string[];
  missingSkills: string[];
  aiMatchScore: number;
  scoreBreakdown: ScoreBreakdown;
  aiScreeningNotes: string;
  interview: CandidateInterview;
  finalReport?: CandidateFinalReport;
}

export interface DashboardMetrics {
  totalApplicants: number;
  shortlistedCount: number;
  rejectedCount: number;
  interviewingCount: number;
  screenedCount: number;
  completedInterviews: number;
  inProgressInterviews: number;
  notStartedInterviews: number;
  averageMatchScore: number;
  averageInterviewScore: number;
  openJobsCount: number;
}

export interface AppStateResponse {
  jobs: JobPost[];
  candidates: Candidate[];
  metrics: DashboardMetrics;
}
