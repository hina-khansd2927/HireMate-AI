import { useMemo, useState } from 'react';
import {
  FileText,
  MessageSquare,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import {
  deleteCandidateApi,
  updateCandidateStageApi,
} from '../api/client';
import type {
  AppStateResponse,
  Candidate,
  CandidateStage,
  JobPost,
} from '../types';
import { Avatar } from './Avatar';
import {
  InterviewStatusLabel,
  RecommendationLabel,
  StageLabel,
} from './StatusText';

interface CandidatesViewProps {
  jobs: JobPost[];
  candidates: Candidate[];
  initialSelectedId?: string;
  onStateUpdate: (state: AppStateResponse) => void;
  onNavigate: (
    tab: 'interviews' | 'reports' | 'screening',
    candidateId?: string
  ) => void;
}

const STAGE_FILTERS: Array<'All' | CandidateStage> = [
  'All',
  'Shortlisted',
  'Interviewing',
  'Screened',
  'Rejected',
];

export function CandidatesView({
  jobs,
  candidates,
  initialSelectedId,
  onStateUpdate,
  onNavigate,
}: CandidatesViewProps) {
  const [search, setSearch] = useState('');
  const [stageFilter, setStageFilter] = useState<'All' | CandidateStage>('All');
  const [jobFilter, setJobFilter] = useState<string>('all');
  const [sortBy, setSortBy] = useState<'match' | 'interview' | 'experience'>('match');
  const [selectedId, setSelectedId] = useState<string | null>(
    initialSelectedId ?? candidates[0]?.id ?? null
  );
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const jobMap = useMemo(() => new Map(jobs.map((j) => [j.id, j])), [jobs]);

  const filteredCandidates = useMemo(() => {
    const query = search.trim().toLowerCase();
    return [...candidates]
      .filter((c) => {
        if (stageFilter !== 'All' && c.stage !== stageFilter) return false;
        if (jobFilter !== 'all' && c.jobId !== jobFilter) return false;
        if (!query) return true;
        return (
          c.name.toLowerCase().includes(query) ||
          c.email.toLowerCase().includes(query) ||
          c.location.toLowerCase().includes(query) ||
          c.extractedSkills.some((s) => s.toLowerCase().includes(query))
        );
      })
      .sort((a, b) => {
        if (sortBy === 'interview') {
          return (
            (b.interview.evaluation?.overallScore ?? -1) -
            (a.interview.evaluation?.overallScore ?? -1)
          );
        }
        if (sortBy === 'experience') {
          return b.experienceYears - a.experienceYears;
        }
        return b.aiMatchScore - a.aiMatchScore;
      });
  }, [candidates, search, stageFilter, jobFilter, sortBy]);

  const selectedCandidate = useMemo(
    () => candidates.find((c) => c.id === selectedId) ?? null,
    [candidates, selectedId]
  );

  async function handleStageChange(candidateId: string, stage: CandidateStage) {
    setBusyId(candidateId);
    setError(null);
    try {
      const { state } = await updateCandidateStageApi(candidateId, stage);
      onStateUpdate(state);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update stage.');
    } finally {
      setBusyId(null);
    }
  }

  async function handleDelete(candidateId: string) {
    setBusyId(candidateId);
    setError(null);
    try {
      const { state } = await deleteCandidateApi(candidateId);
      if (selectedId === candidateId) setSelectedId(null);
      onStateUpdate(state);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to remove candidate.');
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
            Ranked Candidates
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Compare AI screening match scores, verified skills, and interview progress across all applicants.
          </p>
        </div>
        <button
          type="button"
          onClick={() => onNavigate('screening')}
          className="px-4 py-2 text-xs font-medium text-white bg-blue-700 rounded-lg hover:bg-blue-800 transition-colors whitespace-nowrap shrink-0"
        >
          Upload More CVs
        </button>
      </div>

      {/* Filters Toolbar */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg">
          {STAGE_FILTERS.map((stage) => (
            <button
              key={stage}
              type="button"
              onClick={() => setStageFilter(stage)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                stageFilter === stage
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {stage}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="relative flex-1 sm:w-56">
            <Search
              className="h-3.5 w-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2"
              aria-hidden="true"
            />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search name or skill..."
              className="w-full h-9 pl-8 pr-3 text-xs border border-slate-200 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-700/20 focus:border-blue-700"
            />
          </div>

          <select
            aria-label="Filter by job role"
            value={jobFilter}
            onChange={(e) => setJobFilter(e.target.value)}
            className="h-9 px-3 text-xs border border-slate-200 rounded-lg bg-white text-slate-700 focus:outline-none focus:border-blue-700"
          >
            <option value="all">All Roles</option>
            {jobs.map((job) => (
              <option key={job.id} value={job.id}>
                {job.title}
              </option>
            ))}
          </select>

          <select
            aria-label="Sort candidates"
            value={sortBy}
            onChange={(e) =>
              setSortBy(e.target.value as 'match' | 'interview' | 'experience')
            }
            className="h-9 px-3 text-xs border border-slate-200 rounded-lg bg-white text-slate-700 focus:outline-none focus:border-blue-700"
          >
            <option value="match">Sort: AI Match Score</option>
            <option value="interview">Sort: Interview Score</option>
            <option value="experience">Sort: Years Experience</option>
          </select>
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="p-3 rounded-lg border border-red-200 bg-red-50 text-xs text-red-800"
        >
          {error}
        </div>
      )}

      {/* Main Split: Ranked Grid + Candidate Inspector */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <div
          className={`${
            selectedCandidate ? 'xl:col-span-8' : 'xl:col-span-12'
          } bg-white border border-slate-200 rounded-xl overflow-hidden`}
        >
          {filteredCandidates.length === 0 ? (
            <div className="p-10 text-center">
              <p className="text-sm font-medium text-slate-700">
                No candidates match your current filters.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearch('');
                  setStageFilter('All');
                  setJobFilter('all');
                }}
                className="mt-3 px-3.5 py-2 text-xs font-medium text-slate-700 bg-slate-100 rounded-lg hover:bg-slate-200"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50/80 text-[11px] font-medium text-slate-500">
                    <th className="py-2.5 pl-4 pr-2">Rank</th>
                    <th className="py-2.5 px-3">Candidate</th>
                    <th className="py-2.5 px-3">Role</th>
                    <th className="py-2.5 px-3 text-right">CV Score</th>
                    <th className="py-2.5 px-3 text-right">Interview</th>
                    <th className="py-2.5 px-3">Stage</th>
                    <th className="py-2.5 pl-3 pr-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs">
                  {filteredCandidates.map((cand, index) => {
                    const job = jobMap.get(cand.jobId);
                    const isSelected = cand.id === selectedId;
                    return (
                      <tr
                        key={cand.id}
                        onClick={() => setSelectedId(cand.id)}
                        className={`cursor-pointer transition-colors ${
                          isSelected ? 'bg-blue-50/60' : 'hover:bg-slate-50'
                        }`}
                      >
                        <td className="py-3 pl-4 pr-2 font-mono tabular-nums font-semibold text-slate-500">
                          #{index + 1}
                        </td>
                        <td className="py-3 px-3">
                          <div className="flex items-center gap-2.5">
                            <Avatar
                              name={cand.name}
                              src={cand.avatarUrl}
                              size="sm"
                            />
                            <div className="min-w-0">
                              <div className="font-medium text-slate-900 truncate">
                                {cand.name}
                              </div>
                              <div className="text-[11px] text-slate-500 truncate">
                                {cand.experienceYears} yrs · {cand.matchedSkills.length} matched skills
                              </div>
                            </div>
                          </div>
                        </td>
                        <td className="py-3 px-3 text-slate-700 max-w-[160px] truncate">
                          {job?.title ?? '—'}
                        </td>
                        <td className="py-3 px-3 text-right font-mono tabular-nums font-semibold text-slate-900">
                          {cand.aiMatchScore}
                        </td>
                        <td className="py-3 px-3 text-right font-mono tabular-nums text-slate-700">
                          {cand.interview.evaluation
                            ? `${cand.interview.evaluation.overallScore}/100`
                            : cand.interview.status === 'In Progress'
                              ? 'Active'
                              : '—'}
                        </td>
                        <td className="py-3 px-3">
                          <StageLabel stage={cand.stage} />
                        </td>
                        <td
                          className="py-3 pl-3 pr-4 text-right"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => onNavigate('interviews', cand.id)}
                              title="AI Interview"
                              className="p-1.5 text-slate-500 hover:text-blue-700 hover:bg-blue-50 rounded-md"
                            >
                              <MessageSquare className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => onNavigate('reports', cand.id)}
                              title="Candidate Report"
                              className="p-1.5 text-slate-500 hover:text-blue-700 hover:bg-blue-50 rounded-md"
                            >
                              <FileText className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Inspector Panel */}
        {selectedCandidate && (
          <div className="xl:col-span-4 bg-white border border-slate-200 rounded-xl p-5 space-y-5">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <Avatar
                  name={selectedCandidate.name}
                  src={selectedCandidate.avatarUrl}
                  size="lg"
                />
                <div className="min-w-0">
                  <h2 className="text-base font-semibold text-slate-900 truncate">
                    {selectedCandidate.name}
                  </h2>
                  <p className="text-xs text-slate-500 truncate">
                    {jobMap.get(selectedCandidate.jobId)?.title}
                  </p>
                  <p className="mt-0.5 text-[11px] text-slate-500 truncate">
                    {selectedCandidate.email} · {selectedCandidate.location}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedId(null)}
                className="p-1 text-slate-400 hover:text-slate-700 rounded-md"
                aria-label="Close candidate details"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Stage Selector */}
            <div className="pt-3 border-t border-slate-100">
              <div className="text-xs font-medium text-slate-700 mb-2">
                Hiring Stage
              </div>
              <div className="grid grid-cols-3 gap-1.5">
                {(['Shortlisted', 'Interviewing', 'Rejected'] as CandidateStage[]).map(
                  (stage) => (
                    <button
                      key={stage}
                      type="button"
                      disabled={busyId === selectedCandidate.id}
                      onClick={() => handleStageChange(selectedCandidate.id, stage)}
                      className={`py-1.5 px-2 text-xs font-medium rounded-md border transition-colors ${
                        selectedCandidate.stage === stage
                          ? stage === 'Shortlisted'
                            ? 'border-emerald-600 bg-emerald-50 text-emerald-800'
                            : stage === 'Rejected'
                              ? 'border-red-600 bg-red-50 text-red-800'
                              : 'border-amber-600 bg-amber-50 text-amber-800'
                          : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      {stage}
                    </button>
                  )
                )}
              </div>
            </div>

            {/* Score Breakdown */}
            <div className="pt-3 border-t border-slate-100 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-slate-700">
                  AI Match Breakdown
                </span>
                <span className="text-sm font-semibold font-mono tabular-nums text-blue-700">
                  {selectedCandidate.aiMatchScore}/100
                </span>
              </div>
              {[
                { label: 'Skills Match', val: selectedCandidate.scoreBreakdown.skillsMatch },
                { label: 'Experience Fit', val: selectedCandidate.scoreBreakdown.experienceFit },
                { label: 'Education Fit', val: selectedCandidate.scoreBreakdown.educationFit },
                { label: 'Impact & Scope', val: selectedCandidate.scoreBreakdown.overallImpact },
              ].map((item) => (
                <div key={item.label} className="space-y-1">
                  <div className="flex items-center justify-between text-[11px] text-slate-600">
                    <span>{item.label}</span>
                    <span className="font-mono tabular-nums font-medium">
                      {item.val}%
                    </span>
                  </div>
                  <div className="h-1.5 bg-slate-100 rounded-sm overflow-hidden">
                    <div
                      className="h-full bg-blue-700"
                      style={{ width: `${item.val}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>

            {/* Summary & Skills */}
            <div className="pt-3 border-t border-slate-100 space-y-3 text-xs">
              <div>
                <div className="font-medium text-slate-700 mb-1">CV Summary</div>
                <p className="text-slate-600 leading-relaxed">
                  {selectedCandidate.cvSummary}
                </p>
              </div>
              <div>
                <div className="font-medium text-slate-700 mb-1">
                  AI Screening Assessment
                </div>
                <p className="text-slate-600 leading-relaxed">
                  {selectedCandidate.aiScreeningNotes}
                </p>
              </div>
              <div>
                <div className="font-medium text-slate-700 mb-1">
                  Matched Skills
                </div>
                <p className="text-emerald-700">
                  {selectedCandidate.matchedSkills.join(' · ') || 'None verified'}
                </p>
              </div>
              {selectedCandidate.missingSkills.length > 0 && (
                <div>
                  <div className="font-medium text-slate-700 mb-1">
                    Missing / Unverified
                  </div>
                  <p className="text-red-700">
                    {selectedCandidate.missingSkills.join(' · ')}
                  </p>
                </div>
              )}
              <div>
                <div className="font-medium text-slate-700 mb-1">
                  Interview Status
                </div>
                <div className="flex items-center justify-between">
                  <InterviewStatusLabel status={selectedCandidate.interview.status} />
                  {selectedCandidate.interview.evaluation && (
                    <RecommendationLabel
                      recommendation={
                        selectedCandidate.interview.evaluation.recommendation
                      }
                    />
                  )}
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="pt-3 border-t border-slate-100 flex items-center gap-2">
              <button
                type="button"
                onClick={() => onNavigate('interviews', selectedCandidate.id)}
                className="flex-1 py-2 px-3 text-xs font-medium text-white bg-blue-700 rounded-lg hover:bg-blue-800 whitespace-nowrap"
              >
                {selectedCandidate.interview.status === 'Not Started'
                  ? 'Start AI Interview'
                  : 'Open Interview'}
              </button>
              <button
                type="button"
                onClick={() => onNavigate('reports', selectedCandidate.id)}
                className="flex-1 py-2 px-3 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 whitespace-nowrap"
              >
                Full Report
              </button>
              <button
                type="button"
                disabled={busyId === selectedCandidate.id}
                onClick={() => handleDelete(selectedCandidate.id)}
                title="Remove Candidate"
                className="p-2 text-slate-400 hover:text-red-600 border border-slate-200 rounded-lg"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
