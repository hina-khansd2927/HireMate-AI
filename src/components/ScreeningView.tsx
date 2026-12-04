import { useRef, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  FileUp,
  Loader2,
  Trash2,
  Upload,
} from 'lucide-react';
import { screenPdfCvs, screenTextResume } from '../api/client';
import type { AppStateResponse, Candidate, JobPost } from '../types';
import { Avatar } from './Avatar';
import { StageLabel } from './StatusText';

interface ScreeningViewProps {
  jobs: JobPost[];
  onStateUpdate: (state: AppStateResponse) => void;
  onOpenCandidate: (
    tab: 'interviews' | 'reports' | 'candidates',
    candidateId: string
  ) => void;
}

const SAMPLE_RESUME_TEXT = `SOPHIA CHEN
San Francisco, CA | sophia.chen@example.com | (415) 892-4410

SUMMARY
Senior Full-Stack Software Engineer with 6+ years architecting scalable SaaS web applications using TypeScript, React, Node.js, and PostgreSQL. Delivered microservices handling 40M+ daily API requests with sub-50ms p95 latency.

EXPERIENCE
Senior Software Engineer — StrataCloud Systems (2022 – Present)
- Architected React 19 + TypeScript analytics workbench and REST/GraphQL APIs in Node.js.
- Redesigned PostgreSQL indexing and Redis caching layer, cutting query latency by 55%.
- Built containerized CI/CD workflows on AWS ECS and mentored 4 engineers.

Software Engineer — PulseMetrics (2020 – 2022)
- Developed core customer onboarding dashboards in React and Node.js.
- Maintained PostgreSQL schemas, automated integration test suites, and REST APIs.

EDUCATION
B.S. in Computer Science, University of California, San Diego`;

export function ScreeningView({
  jobs,
  onStateUpdate,
  onOpenCandidate,
}: ScreeningViewProps) {
  const openJobs = jobs.filter((j) => j.status === 'Open');
  const [selectedJobId, setSelectedJobId] = useState<string>(
    openJobs[0]?.id ?? jobs[0]?.id ?? ''
  );
  const [mode, setMode] = useState<'pdf' | 'text'>('pdf');
  const [files, setFiles] = useState<File[]>([]);
  const [resumeText, setResumeText] = useState('');
  const [candidateFileLabel, setCandidateFileLabel] = useState('Sophia_Chen_CV.txt');
  const [isDragging, setIsDragging] = useState(false);
  const [isScreening, setIsScreening] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [screenedResults, setScreenedResults] = useState<Candidate[]>([]);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const selectedJob = jobs.find((j) => j.id === selectedJobId) ?? jobs[0];

  function addPdfFiles(incoming: FileList | null) {
    if (!incoming) return;
    setError(null);
    const next: File[] = [];
    const rejected: string[] = [];

    Array.from(incoming).forEach((f) => {
      const isPdf =
        f.type === 'application/pdf' || f.name.toLowerCase().endsWith('.pdf');
      if (!isPdf) {
        rejected.push(f.name);
      } else if (
        !files.some(
          (existing) => existing.name === f.name && existing.size === f.size
        )
      ) {
        next.push(f);
      }
    });

    if (rejected.length > 0) {
      setError(`Only PDF files are supported. Skipped: ${rejected.join(', ')}`);
    }
    if (next.length > 0) {
      setFiles((prev) => [...prev, ...next].slice(0, 10));
    }
  }

  function removeFile(index: number) {
    setFiles((prev) => prev.filter((_, i) => i !== index));
  }

  async function handleRunPdfScreening() {
    if (!selectedJob) {
      setError('Create or select a job post before screening CVs.');
      return;
    }
    if (files.length === 0) {
      setError('Please select at least one PDF CV to analyze.');
      return;
    }

    setError(null);
    setIsScreening(true);
    try {
      const { screened, state } = await screenPdfCvs(selectedJob.id, files);
      setScreenedResults(
        [...screened].sort((a, b) => b.aiMatchScore - a.aiMatchScore)
      );
      setFiles([]);
      onStateUpdate(state);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Failed to screen uploaded CVs.'
      );
    } finally {
      setIsScreening(false);
    }
  }

  async function handleRunTextScreening() {
    if (!selectedJob) {
      setError('Create or select a job post before screening.');
      return;
    }
    if (resumeText.trim().length < 40) {
      setError('Please paste complete resume text (minimum 40 characters).');
      return;
    }

    setError(null);
    setIsScreening(true);
    try {
      const { screened, state } = await screenTextResume(
        selectedJob.id,
        resumeText,
        candidateFileLabel
      );
      setScreenedResults(screened);
      setResumeText('');
      onStateUpdate(state);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Failed to analyze resume text.'
      );
    } finally {
      setIsScreening(false);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
          AI CV Screening
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Upload multiple candidate CVs in PDF format. HireMate AI extracts skills, experience, and education, scores candidates out of 100, and ranks them against the selected job post.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Target Job & Upload Zone */}
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6 space-y-5">
          <div>
            <label
              htmlFor="target-job-select"
              className="block text-xs font-medium text-slate-700 mb-1.5"
            >
              Target Job Requisition
            </label>
            <select
              id="target-job-select"
              value={selectedJobId}
              onChange={(e) => setSelectedJobId(e.target.value)}
              className="w-full h-10 px-3 text-sm bg-white border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-700/20 focus:border-blue-700"
            >
              {jobs.map((job) => (
                <option key={job.id} value={job.id}>
                  {job.title} — {job.department} ({job.status})
                </option>
              ))}
            </select>
          </div>

          {/* Mode Tabs */}
          <div className="flex items-center justify-between gap-4 border-b border-slate-200 pb-3">
            <div className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
              <button
                type="button"
                onClick={() => {
                  setMode('pdf');
                  setError(null);
                }}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  mode === 'pdf'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Upload PDF CVs
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode('text');
                  setError(null);
                }}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  mode === 'text'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Paste Resume Text
              </button>
            </div>
            <span className="text-xs text-slate-500 tabular-nums">
              Up to 10 PDFs per batch
            </span>
          </div>

          {mode === 'pdf' ? (
            <>
              {/* Dropzone */}
              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDragging(true);
                }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setIsDragging(false);
                  addPdfFiles(e.dataTransfer.files);
                }}
                className={`border border-dashed rounded-xl p-8 text-center transition-colors ${
                  isDragging
                    ? 'border-blue-700 bg-blue-50/50'
                    : 'border-slate-300 bg-slate-50/60 hover:border-slate-400'
                }`}
              >
                <FileUp
                  className="h-8 w-8 mx-auto text-slate-400"
                  aria-hidden="true"
                />
                <p className="mt-3 text-sm font-medium text-slate-900">
                  Drag and drop candidate PDF resumes here
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  PDF files up to 10 MB each. Multi-file selection supported.
                </p>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".pdf,application/pdf"
                  multiple
                  className="hidden"
                  onChange={(e) => {
                    addPdfFiles(e.target.files);
                    e.target.value = '';
                  }}
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="mt-4 inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors"
                >
                  <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                  Select PDF Files
                </button>
              </div>

              {files.length > 0 && (
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs text-slate-600">
                    <span className="font-medium">
                      Queued CVs ({files.length})
                    </span>
                    <button
                      type="button"
                      onClick={() => setFiles([])}
                      className="text-slate-500 hover:text-slate-800"
                    >
                      Clear all
                    </button>
                  </div>
                  <ul className="divide-y divide-slate-200 border border-slate-200 rounded-lg overflow-hidden">
                    {files.map((file, idx) => (
                      <li
                        key={`${file.name}-${idx}`}
                        className="px-3.5 py-2.5 flex items-center justify-between gap-3 bg-white text-xs"
                      >
                        <div className="min-w-0">
                          <div className="font-medium text-slate-900 truncate">
                            {file.name}
                          </div>
                          <div className="text-[11px] text-slate-500 font-mono tabular-nums">
                            {(file.size / 1024).toFixed(1)} KB · PDF
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => removeFile(idx)}
                          className="p-1.5 text-slate-400 hover:text-red-600 rounded-md"
                          aria-label={`Remove ${file.name}`}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="flex items-center justify-end pt-1">
                <button
                  type="button"
                  disabled={isScreening || files.length === 0 || !selectedJob}
                  onClick={handleRunPdfScreening}
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-medium text-white bg-blue-700 rounded-lg hover:bg-blue-800 disabled:opacity-50 disabled:cursor-not-allowed transition-colors whitespace-nowrap"
                >
                  {isScreening && (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                  )}
                  {isScreening
                    ? `Analyzing ${files.length} CV${files.length > 1 ? 's' : ''} with AI...`
                    : `Analyze & Rank ${files.length || ''} PDF${files.length === 1 ? '' : 's'}`}
                </button>
              </div>
            </>
          ) : (
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-3">
                <label
                  htmlFor="resume-label-input"
                  className="text-xs font-medium text-slate-700"
                >
                  Candidate Resume Text
                </label>
                <button
                  type="button"
                  onClick={() => {
                    setResumeText(SAMPLE_RESUME_TEXT);
                    setCandidateFileLabel('Sophia_Chen_FullStack_CV.txt');
                  }}
                  className="text-xs font-medium text-blue-700 hover:text-blue-800"
                >
                  Load Sample CV Text
                </button>
              </div>
              <input
                id="resume-label-input"
                type="text"
                value={candidateFileLabel}
                onChange={(e) => setCandidateFileLabel(e.target.value)}
                placeholder="File or reference label"
                className="w-full h-9 px-3 text-xs border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-700/20 focus:border-blue-700"
              />
              <textarea
                rows={9}
                value={resumeText}
                onChange={(e) => setResumeText(e.target.value)}
                placeholder="Paste full candidate CV / resume content here..."
                className="w-full p-3 text-xs leading-relaxed border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-700/20 focus:border-blue-700"
              />
              <div className="flex items-center justify-end">
                <button
                  type="button"
                  disabled={isScreening || !resumeText.trim() || !selectedJob}
                  onClick={handleRunTextScreening}
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-medium text-white bg-blue-700 rounded-lg hover:bg-blue-800 disabled:opacity-50 disabled:cursor-not-allowed transition-colors whitespace-nowrap"
                >
                  {isScreening && (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                  )}
                  {isScreening ? 'Analyzing Resume...' : 'Analyze & Rank Candidate'}
                </button>
              </div>
            </div>
          )}

          {error && (
            <div
              role="alert"
              className="p-3.5 rounded-lg border border-red-200 bg-red-50 flex items-start gap-2.5 text-xs text-red-800"
            >
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}
        </div>

        {/* Right: Job Requirements Reference */}
        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-sm font-semibold text-slate-900">
              Screening Rubric & Role Criteria
            </h2>
            <span className="text-xs font-mono text-slate-500">
              {selectedJob ? `${selectedJob.minExperienceYears}+ yrs` : ''}
            </span>
          </div>

          {selectedJob ? (
            <div className="space-y-4 text-xs">
              <div>
                <div className="font-semibold text-slate-900 text-sm">
                  {selectedJob.title}
                </div>
                <div className="mt-0.5 text-slate-500">
                  {selectedJob.department} · {selectedJob.location} · {selectedJob.salaryRange}
                </div>
              </div>

              <p className="text-slate-600 leading-relaxed">
                {selectedJob.description}
              </p>

              <div className="pt-2 border-t border-slate-100 space-y-2">
                <div className="font-medium text-slate-700">Required Skills</div>
                <div className="text-slate-700 leading-relaxed">
                  {selectedJob.requiredSkills.join(' · ')}
                </div>
              </div>

              {selectedJob.preferredSkills.length > 0 && (
                <div className="pt-2 border-t border-slate-100 space-y-2">
                  <div className="font-medium text-slate-700">Preferred Skills</div>
                  <div className="text-slate-600 leading-relaxed">
                    {selectedJob.preferredSkills.join(' · ')}
                  </div>
                </div>
              )}

              <div className="pt-2 border-t border-slate-100 space-y-1">
                <div className="font-medium text-slate-700">
                  Education Baseline
                </div>
                <div className="text-slate-600">
                  {selectedJob.educationRequirement}
                </div>
              </div>
            </div>
          ) : (
            <p className="text-xs text-slate-500">
              No job posts available. Create a job requisition first.
            </p>
          )}
        </div>
      </div>

      {/* Latest Screening Results */}
      {screenedResults.length > 0 && (
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-emerald-600" aria-hidden="true" />
              <h2 className="text-sm font-semibold text-slate-900">
                Latest Batch Results ({screenedResults.length} Screened & Ranked)
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onOpenCandidate('candidates', screenedResults[0].id)}
              className="text-xs font-medium text-blue-700 hover:text-blue-800"
            >
              View All in Candidates
            </button>
          </div>

          <div className="divide-y divide-slate-200">
            {screenedResults.map((cand, idx) => (
              <div key={cand.id} className="p-5 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <span className="font-mono tabular-nums text-xs font-semibold text-slate-500 w-6">
                      #{idx + 1}
                    </span>
                    <Avatar name={cand.name} src={cand.avatarUrl} size="md" />
                    <div>
                      <div className="flex items-center gap-3">
                        <span className="text-sm font-semibold text-slate-900">
                          {cand.name}
                        </span>
                        <StageLabel stage={cand.stage} />
                      </div>
                      <div className="mt-0.5 text-xs text-slate-500">
                        {cand.experienceYears} yrs exp · {cand.education} · {cand.cvFileName}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-4 shrink-0">
                    <div className="text-right">
                      <div className="text-[11px] text-slate-500">AI Match Score</div>
                      <div className="text-xl font-semibold font-mono tabular-nums text-blue-700">
                        {cand.aiMatchScore}
                        <span className="text-xs font-normal text-slate-400">/100</span>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => onOpenCandidate('interviews', cand.id)}
                      className="px-3.5 py-2 text-xs font-medium text-white bg-blue-700 rounded-lg hover:bg-blue-800 whitespace-nowrap"
                    >
                      Start AI Interview
                    </button>
                  </div>
                </div>

                <p className="text-xs text-slate-700 leading-relaxed">
                  {cand.cvSummary}
                </p>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2 border-t border-slate-100 text-xs">
                  <div>
                    <div className="font-medium text-slate-700 mb-1">
                      Matched Skills
                    </div>
                    <div className="text-emerald-700">
                      {cand.matchedSkills.join(' · ') || 'None verified'}
                    </div>
                  </div>
                  <div>
                    <div className="font-medium text-slate-700 mb-1">
                      Missing Requirements
                    </div>
                    <div className="text-red-700">
                      {cand.missingSkills.join(' · ') || 'None'}
                    </div>
                  </div>
                  <div>
                    <div className="font-medium text-slate-700 mb-1">
                      Score Breakdown
                    </div>
                    <div className="font-mono tabular-nums text-slate-600">
                      Skills {cand.scoreBreakdown.skillsMatch} · Exp {cand.scoreBreakdown.experienceFit} · Edu {cand.scoreBreakdown.educationFit}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
