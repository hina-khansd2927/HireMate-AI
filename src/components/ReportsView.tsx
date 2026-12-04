import { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  FileText,
  Loader2,
  Printer,
} from 'lucide-react';
import {
  generateReportApi,
  updateCandidateStageApi,
} from '../api/client';
import type {
  AppStateResponse,
  Candidate,
  CandidateStage,
  JobPost,
} from '../types';
import { Avatar } from './Avatar';
import { RecommendationLabel, StageLabel } from './StatusText';

interface ReportsViewProps {
  jobs: JobPost[];
  candidates: Candidate[];
  initialSelectedId?: string;
  onStateUpdate: (state: AppStateResponse) => void;
}

export function ReportsView({
  jobs,
  candidates,
  initialSelectedId,
  onStateUpdate,
}: ReportsViewProps) {
  const [selectedId, setSelectedId] = useState<string>(
    initialSelectedId ?? candidates[0]?.id ?? ''
  );
  const [isGenerating, setIsGenerating] = useState(false);
  const [isUpdatingStage, setIsUpdatingStage] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (initialSelectedId && candidates.some((c) => c.id === initialSelectedId)) {
      setSelectedId(initialSelectedId);
    }
  }, [initialSelectedId, candidates]);

  const jobMap = useMemo(() => new Map(jobs.map((j) => [j.id, j])), [jobs]);
  const selectedCandidate =
    candidates.find((c) => c.id === selectedId) ?? candidates[0] ?? null;
  const selectedJob = selectedCandidate
    ? jobMap.get(selectedCandidate.jobId)
    : undefined;

  async function handleGenerateReport() {
    if (!selectedCandidate) return;
    setError(null);
    setIsGenerating(true);
    try {
      const { state } = await generateReportApi(selectedCandidate.id);
      onStateUpdate(state);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Failed to generate executive recruitment report.'
      );
    } finally {
      setIsGenerating(false);
    }
  }

  async function handleStageUpdate(stage: CandidateStage) {
    if (!selectedCandidate) return;
    setIsUpdatingStage(true);
    setError(null);
    try {
      const { state } = await updateCandidateStageApi(selectedCandidate.id, stage);
      onStateUpdate(state);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update stage.');
    } finally {
      setIsUpdatingStage(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 no-print">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
            Candidate Recruitment Reports
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Comprehensive AI hiring briefs combining CV screening analysis, interview evaluation, risk assessment, and onboarding guidance.
          </p>
        </div>
        {selectedCandidate && (
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 whitespace-nowrap shrink-0"
          >
            <Printer className="h-3.5 w-3.5" aria-hidden="true" />
            Print / Export PDF
          </button>
        )}
      </div>

      {candidates.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-10 text-center text-sm text-slate-600">
          No candidates available to report on yet.
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Candidate Selector */}
          <div className="lg:col-span-4 bg-white border border-slate-200 rounded-xl overflow-hidden no-print">
            <div className="px-4 py-3.5 border-b border-slate-200 text-xs font-semibold text-slate-900">
              Select Candidate ({candidates.length})
            </div>
            <div className="divide-y divide-slate-100 max-h-[680px] overflow-y-auto">
              {candidates.map((cand) => {
                const isSelected = selectedCandidate?.id === cand.id;
                const job = jobMap.get(cand.jobId);
                return (
                  <button
                    key={cand.id}
                    type="button"
                    onClick={() => {
                      setSelectedId(cand.id);
                      setError(null);
                    }}
                    className={`w-full text-left p-4 transition-colors flex items-center justify-between gap-3 ${
                      isSelected ? 'bg-blue-50/70' : 'hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <Avatar name={cand.name} src={cand.avatarUrl} size="sm" />
                      <div className="min-w-0">
                        <div className="text-xs font-semibold text-slate-900 truncate">
                          {cand.name}
                        </div>
                        <div className="text-[11px] text-slate-500 truncate">
                          {job?.title ?? 'Role'}
                        </div>
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <div className="text-xs font-mono tabular-nums font-semibold text-slate-900">
                        {cand.aiMatchScore}/100
                      </div>
                      <div className="text-[10px] text-slate-500">
                        {cand.finalReport ? 'Report Ready' : 'Draft'}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Executive Report Sheet */}
          {selectedCandidate && (
            <div className="lg:col-span-8 bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-6">
              {/* Top Identity */}
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-6 border-b border-slate-200">
                <div className="flex items-center gap-4">
                  <Avatar
                    name={selectedCandidate.name}
                    src={selectedCandidate.avatarUrl}
                    size="lg"
                  />
                  <div>
                    <div className="flex items-center gap-3 flex-wrap">
                      <h2 className="text-xl font-semibold text-slate-900">
                        {selectedCandidate.name}
                      </h2>
                      <StageLabel stage={selectedCandidate.stage} />
                    </div>
                    <div className="mt-1 text-xs text-slate-600">
                      Candidate for{' '}
                      <strong className="font-medium text-slate-900">
                        {selectedJob?.title ?? 'Open Role'}
                      </strong>{' '}
                      · {selectedJob?.department}
                    </div>
                    <div className="mt-1 text-xs text-slate-500">
                      {selectedCandidate.email} · {selectedCandidate.phone} ·{' '}
                      {selectedCandidate.location}
                    </div>
                  </div>
                </div>

                <div className="flex flex-col items-start sm:items-end gap-2 no-print shrink-0">
                  <button
                    type="button"
                    disabled={isGenerating}
                    onClick={handleGenerateReport}
                    className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-white bg-blue-700 rounded-lg hover:bg-blue-800 disabled:opacity-50 whitespace-nowrap"
                  >
                    {isGenerating ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <FileText className="h-3.5 w-3.5" />
                    )}
                    {isGenerating
                      ? 'Synthesizing Report...'
                      : selectedCandidate.finalReport
                        ? 'Regenerate AI Report'
                        : 'Generate AI Recruitment Report'}
                  </button>
                  <div className="flex items-center gap-1.5">
                    {(['Shortlisted', 'Interviewing', 'Rejected'] as CandidateStage[]).map(
                      (s) => (
                        <button
                          key={s}
                          type="button"
                          disabled={isUpdatingStage}
                          onClick={() => handleStageUpdate(s)}
                          className={`px-2.5 py-1 text-[11px] font-medium rounded border transition-colors ${
                            selectedCandidate.stage === s
                              ? 'border-slate-900 bg-slate-900 text-white'
                              : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                          }`}
                        >
                          {s}
                        </button>
                      )
                    )}
                  </div>
                </div>
              </div>

              {error && (
                <div
                  role="alert"
                  className="p-3 rounded-lg border border-red-200 bg-red-50 flex items-start gap-2 text-xs text-red-800"
                >
                  <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                  <span>{error}</span>
                </div>
              )}

              {/* Composite Scores Strip */}
              <div className="grid grid-cols-1 sm:grid-cols-3 border border-slate-200 rounded-lg divide-y sm:divide-y-0 sm:divide-x divide-slate-200">
                <div className="p-4">
                  <div className="text-[11px] font-medium text-slate-500">
                    CV Screening Match
                  </div>
                  <div className="mt-1 text-2xl font-semibold font-mono tabular-nums text-blue-700">
                    {selectedCandidate.aiMatchScore}
                    <span className="text-xs font-normal text-slate-400">/100</span>
                  </div>
                </div>
                <div className="p-4">
                  <div className="text-[11px] font-medium text-slate-500">
                    AI Interview Score
                  </div>
                  <div className="mt-1 text-2xl font-semibold font-mono tabular-nums text-slate-900">
                    {selectedCandidate.interview.evaluation
                      ? selectedCandidate.interview.evaluation.overallScore
                      : '—'}
                    {selectedCandidate.interview.evaluation && (
                      <span className="text-xs font-normal text-slate-400">
                        /100
                      </span>
                    )}
                  </div>
                </div>
                <div className="p-4">
                  <div className="text-[11px] font-medium text-slate-500">
                    Hiring Recommendation
                  </div>
                  <div className="mt-2">
                    {selectedCandidate.finalReport ? (
                      <RecommendationLabel
                        recommendation={selectedCandidate.finalReport.hiringDecision}
                      />
                    ) : selectedCandidate.interview.evaluation ? (
                      <RecommendationLabel
                        recommendation={
                          selectedCandidate.interview.evaluation.recommendation
                        }
                      />
                    ) : (
                      <span className="text-xs text-slate-500">
                        Pending Evaluation
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {/* AI Executive Brief */}
              {selectedCandidate.finalReport ? (
                <div className="space-y-5">
                  <div className="space-y-2">
                    <div className="flex items-center gap-2 text-xs font-semibold text-slate-900">
                      <CheckCircle2
                        className="h-4 w-4 text-emerald-600"
                        aria-hidden="true"
                      />
                      <span>Executive Hiring Brief</span>
                    </div>
                    <p className="text-sm text-slate-700 leading-relaxed">
                      {selectedCandidate.finalReport.executiveSummary}
                    </p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t border-slate-100 text-xs">
                    <div>
                      <h3 className="font-semibold text-slate-900 mb-2">
                        Key Hiring Highlights
                      </h3>
                      <ul className="space-y-1.5 text-slate-700 list-disc pl-4">
                        {selectedCandidate.finalReport.keyHighlights.map(
                          (h, idx) => (
                            <li key={idx}>{h}</li>
                          )
                        )}
                      </ul>
                    </div>

                    <div>
                      <h3 className="font-semibold text-slate-900 mb-2">
                        Risk Factors & Verification Needs
                      </h3>
                      <ul className="space-y-1.5 text-slate-700 list-disc pl-4">
                        {selectedCandidate.finalReport.riskFactors.map((r, idx) => (
                          <li key={idx}>{r}</li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t border-slate-100 text-xs">
                    <div>
                      <h3 className="font-semibold text-slate-900 mb-2">
                        Recommended 30-Day Onboarding Focus
                      </h3>
                      <ul className="space-y-1.5 text-slate-700 list-disc pl-4">
                        {selectedCandidate.finalReport.onboardingFocus.map(
                          (o, idx) => (
                            <li key={idx}>{o}</li>
                          )
                        )}
                      </ul>
                    </div>

                    <div>
                      <h3 className="font-semibold text-slate-900 mb-2">
                        Compensation & Band Fit
                      </h3>
                      <p className="text-slate-700 leading-relaxed">
                        {selectedCandidate.finalReport.compensationFitNote}
                      </p>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="p-6 rounded-lg bg-slate-50 border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <div className="text-xs font-semibold text-slate-900">
                      Executive Report Not Generated Yet
                    </div>
                    <p className="text-xs text-slate-600">
                      Synthesize {selectedCandidate.name}&apos;s CV screening metrics and interview performance into a structured decision brief.
                    </p>
                  </div>
                  <button
                    type="button"
                    disabled={isGenerating}
                    onClick={handleGenerateReport}
                    className="px-4 py-2 text-xs font-medium text-white bg-blue-700 rounded-lg hover:bg-blue-800 whitespace-nowrap shrink-0 no-print"
                  >
                    {isGenerating ? 'Generating...' : 'Generate AI Report'}
                  </button>
                </div>
              )}

              {/* Underlying CV & Interview Evidence */}
              <div className="pt-5 border-t border-slate-200 space-y-4 text-xs">
                <h3 className="font-semibold text-slate-900 text-sm">
                  Screening & Competency Evidence
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div className="space-y-2">
                    <div className="font-medium text-slate-700">
                      Background & Qualifications
                    </div>
                    <p className="text-slate-600 leading-relaxed">
                      {selectedCandidate.cvSummary}
                    </p>
                    <div className="text-slate-500">
                      Experience: {selectedCandidate.experienceYears} years ·{' '}
                      {selectedCandidate.education}
                    </div>
                  </div>
                  <div className="space-y-2">
                    <div className="font-medium text-slate-700">
                      Skills Alignment
                    </div>
                    <div className="text-emerald-700">
                      Matched:{' '}
                      {selectedCandidate.matchedSkills.join(' · ') || 'None'}
                    </div>
                    <div className="text-red-700">
                      Missing:{' '}
                      {selectedCandidate.missingSkills.join(' · ') || 'None'}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
