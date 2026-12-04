import { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  FileText,
  Loader2,
  Play,
  Send,
} from 'lucide-react';
import {
  evaluateInterviewApi,
  startAiInterviewApi,
  submitInterviewAnswerApi,
} from '../api/client';
import type { AppStateResponse, Candidate, JobPost } from '../types';
import { Avatar } from './Avatar';
import {
  InterviewStatusLabel,
  RecommendationLabel,
  StageLabel,
} from './StatusText';

interface InterviewsViewProps {
  jobs: JobPost[];
  candidates: Candidate[];
  initialSelectedId?: string;
  onStateUpdate: (state: AppStateResponse) => void;
  onOpenReport: (candidateId: string) => void;
}

export function InterviewsView({
  jobs,
  candidates,
  initialSelectedId,
  onStateUpdate,
  onOpenReport,
}: InterviewsViewProps) {
  const [selectedId, setSelectedId] = useState<string>(
    initialSelectedId ?? candidates[0]?.id ?? ''
  );
  const [answerText, setAnswerText] = useState('');
  const [isStarting, setIsStarting] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [isEvaluating, setIsEvaluating] = useState(false);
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

  async function handleStartInterview() {
    if (!selectedCandidate) return;
    setError(null);
    setIsStarting(true);
    try {
      const { state } = await startAiInterviewApi(selectedCandidate.id);
      onStateUpdate(state);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Failed to initialize AI interview.'
      );
    } finally {
      setIsStarting(false);
    }
  }

  async function handleSubmitAnswer(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedCandidate || !answerText.trim()) return;
    setError(null);
    setIsSending(true);
    try {
      const { state } = await submitInterviewAnswerApi(
        selectedCandidate.id,
        answerText.trim()
      );
      setAnswerText('');
      onStateUpdate(state);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Failed to submit interview response.'
      );
    } finally {
      setIsSending(false);
    }
  }

  async function handleEvaluate() {
    if (!selectedCandidate) return;
    setError(null);
    setIsEvaluating(true);
    try {
      const { state } = await evaluateInterviewApi(selectedCandidate.id);
      onStateUpdate(state);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Failed to evaluate interview.'
      );
    } finally {
      setIsEvaluating(false);
    }
  }

  function handleInsertSampleAnswer() {
    if (!selectedCandidate) return;
    const qIdx = selectedCandidate.interview.currentQuestionIndex;
    const question = selectedCandidate.interview.questions[qIdx] ?? '';
    setAnswerText(
      `In my previous role addressing ${selectedJob?.title ?? 'this domain'}, I approached "${question.slice(0, 60)}..." by first establishing clear metrics and baselines, collaborating across engineering and product stakeholders, and shipping an incremental solution that reduced latency and improved reliability by over 35%.`
    );
  }

  const hasCandidateResponses =
    selectedCandidate?.interview.messages.some((m) => m.role === 'candidate') ??
    false;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
          AI Initial Interviews & Evaluation
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Conduct automated role-specific interviews, collect candidate responses, and generate calibrated AI evaluations with strengths, weaknesses, and hiring recommendations.
        </p>
      </div>

      {candidates.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-10 text-center text-sm text-slate-600">
          No candidates available yet. Screen CVs first to begin automated AI interviews.
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Queue */}
          <div className="lg:col-span-4 bg-white border border-slate-200 rounded-xl overflow-hidden">
            <div className="px-4 py-3.5 border-b border-slate-200 flex items-center justify-between">
              <h2 className="text-xs font-semibold text-slate-900">
                Interview Queue ({candidates.length})
              </h2>
              <span className="text-[11px] text-slate-500 font-mono tabular-nums">
                {candidates.filter((c) => c.interview.status === 'Completed').length} done
              </span>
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
                    className={`w-full text-left p-4 transition-colors flex items-start justify-between gap-3 ${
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
                        <div className="mt-1">
                          <InterviewStatusLabel status={cand.interview.status} />
                        </div>
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <div className="text-xs font-mono tabular-nums font-semibold text-slate-900">
                        {cand.interview.evaluation
                          ? `${cand.interview.evaluation.overallScore}`
                          : `${cand.aiMatchScore}`}
                      </div>
                      <div className="text-[10px] text-slate-400">
                        {cand.interview.evaluation ? 'Eval' : 'CV'}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right: Interview Console & Evaluation */}
          {selectedCandidate && (
            <div className="lg:col-span-8 space-y-6">
              <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
                {/* Candidate Header */}
                <div className="px-6 py-4 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-center gap-3 min-w-0">
                    <Avatar
                      name={selectedCandidate.name}
                      src={selectedCandidate.avatarUrl}
                      size="md"
                    />
                    <div className="min-w-0">
                      <div className="flex items-center gap-3">
                        <h2 className="text-base font-semibold text-slate-900 truncate">
                          {selectedCandidate.name}
                        </h2>
                        <StageLabel stage={selectedCandidate.stage} />
                      </div>
                      <p className="text-xs text-slate-500 truncate">
                        {selectedJob?.title} · CV Match{' '}
                        <span className="font-mono tabular-nums font-medium text-slate-700">
                          {selectedCandidate.aiMatchScore}/100
                        </span>
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    {selectedCandidate.interview.status === 'Not Started' && (
                      <button
                        type="button"
                        disabled={isStarting}
                        onClick={handleStartInterview}
                        className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-white bg-blue-700 rounded-lg hover:bg-blue-800 disabled:opacity-50 whitespace-nowrap"
                      >
                        {isStarting ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : (
                          <Play className="h-3.5 w-3.5" />
                        )}
                        {isStarting ? 'Preparing Questions...' : 'Start AI Interview'}
                      </button>
                    )}

                    {hasCandidateResponses && (
                      <button
                        type="button"
                        disabled={isEvaluating}
                        onClick={handleEvaluate}
                        className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-white bg-slate-900 rounded-lg hover:bg-slate-800 disabled:opacity-50 whitespace-nowrap"
                      >
                        {isEvaluating && (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        )}
                        {isEvaluating
                          ? 'Evaluating Answers...'
                          : selectedCandidate.interview.evaluation
                            ? 'Re-Evaluate Interview'
                            : 'Evaluate Interview with AI'}
                      </button>
                    )}
                  </div>
                </div>

                {error && (
                  <div
                    role="alert"
                    className="mx-6 mt-4 p-3 rounded-lg border border-red-200 bg-red-50 flex items-start gap-2 text-xs text-red-800"
                  >
                    <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                    <span>{error}</span>
                  </div>
                )}

                {/* Transcript / Empty State */}
                {selectedCandidate.interview.status === 'Not Started' ? (
                  <div className="p-10 text-center space-y-3">
                    <p className="text-sm font-medium text-slate-900">
                      Automated Initial Interview Ready
                    </p>
                    <p className="text-xs text-slate-600 max-w-md mx-auto leading-relaxed">
                      HireMate AI will generate 5 tailored screening questions based on{' '}
                      <strong>{selectedJob?.title}</strong> requirements and{' '}
                      <strong>{selectedCandidate.name}&apos;s</strong> CV profile, including missing-skill verification ({selectedCandidate.missingSkills.join(', ') || 'full coverage'}).
                    </p>
                    <button
                      type="button"
                      disabled={isStarting}
                      onClick={handleStartInterview}
                      className="mt-2 inline-flex items-center gap-2 px-5 py-2.5 text-xs font-medium text-white bg-blue-700 rounded-lg hover:bg-blue-800 disabled:opacity-50"
                    >
                      {isStarting ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <Play className="h-3.5 w-3.5" />
                      )}
                      {isStarting ? 'Generating Questions...' : 'Begin AI Interview Session'}
                    </button>
                  </div>
                ) : (
                  <div className="p-6 space-y-5">
                    {/* Question Progress Bar */}
                    <div className="flex items-center justify-between gap-4 text-xs">
                      <span className="font-medium text-slate-700">
                        Interview Transcript
                      </span>
                      <span className="font-mono tabular-nums text-slate-500">
                        Question{' '}
                        {Math.min(
                          selectedCandidate.interview.currentQuestionIndex + 1,
                          selectedCandidate.interview.questions.length
                        )}{' '}
                        of {selectedCandidate.interview.questions.length}
                      </span>
                    </div>

                    {/* Messages */}
                    <div className="space-y-4 max-h-[380px] overflow-y-auto pr-1">
                      {selectedCandidate.interview.messages.map((msg, idx) => (
                        <div
                          key={idx}
                          className={`flex flex-col ${
                            msg.role === 'candidate' ? 'items-end' : 'items-start'
                          }`}
                        >
                          <div className="text-[11px] text-slate-500 mb-1">
                            {msg.role === 'ai'
                              ? 'HireMate AI Interviewer'
                              : selectedCandidate.name}
                          </div>
                          <div
                            className={`max-w-[85%] rounded-xl px-4 py-3 text-xs leading-relaxed border ${
                              msg.role === 'ai'
                                ? 'bg-slate-50 border-slate-200 text-slate-800'
                                : 'bg-blue-700 border-blue-700 text-white'
                            }`}
                          >
                            {msg.text}
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Answer Input if In Progress */}
                    {selectedCandidate.interview.status === 'In Progress' && (
                      <form
                        onSubmit={handleSubmitAnswer}
                        className="pt-4 border-t border-slate-200 space-y-3"
                      >
                        <div className="flex items-center justify-between gap-3">
                          <label
                            htmlFor="candidate-answer-input"
                            className="text-xs font-medium text-slate-700"
                          >
                            Candidate Response (Question{' '}
                            {selectedCandidate.interview.currentQuestionIndex + 1} of{' '}
                            {selectedCandidate.interview.questions.length})
                          </label>
                          <button
                            type="button"
                            onClick={handleInsertSampleAnswer}
                            className="text-xs font-medium text-blue-700 hover:text-blue-800"
                          >
                            Fill Sample Candidate Answer
                          </button>
                        </div>
                        <textarea
                          id="candidate-answer-input"
                          rows={3}
                          value={answerText}
                          onChange={(e) => setAnswerText(e.target.value)}
                          placeholder="Enter or paste the candidate's response..."
                          className="w-full p-3 text-xs leading-relaxed border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-700/20 focus:border-blue-700"
                        />
                        <div className="flex items-center justify-end gap-3">
                          <button
                            type="submit"
                            disabled={isSending || !answerText.trim()}
                            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-white bg-blue-700 rounded-lg hover:bg-blue-800 disabled:opacity-50"
                          >
                            {isSending ? (
                              <Loader2 className="h-3.5 w-3.5 animate-spin" />
                            ) : (
                              <Send className="h-3.5 w-3.5" />
                            )}
                            {isSending ? 'Recording & Asking Next...' : 'Submit Answer'}
                          </button>
                        </div>
                      </form>
                    )}

                    {selectedCandidate.interview.status === 'Completed' &&
                      !selectedCandidate.interview.evaluation && (
                        <div className="p-4 rounded-lg bg-slate-50 border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                          <div className="text-xs text-slate-700">
                            All interview questions are complete. Run AI Evaluation to generate competency scores, strengths, weaknesses, and a hiring recommendation.
                          </div>
                          <button
                            type="button"
                            disabled={isEvaluating}
                            onClick={handleEvaluate}
                            className="px-4 py-2 text-xs font-medium text-white bg-blue-700 rounded-lg hover:bg-blue-800 whitespace-nowrap shrink-0"
                          >
                            {isEvaluating ? 'Evaluating...' : 'Generate AI Evaluation'}
                          </button>
                        </div>
                      )}
                  </div>
                )}
              </div>

              {/* Interview Evaluation Scorecard */}
              {selectedCandidate.interview.evaluation && (
                <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
                    <div className="flex items-center gap-2.5">
                      <CheckCircle2
                        className="h-4 w-4 text-emerald-600"
                        aria-hidden="true"
                      />
                      <div>
                        <h3 className="text-sm font-semibold text-slate-900">
                          AI Interview Evaluation Report
                        </h3>
                        <p className="text-xs text-slate-500">
                          Calibrated assessment across technical depth, communication, problem solving, and role fit.
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-4 shrink-0">
                      <RecommendationLabel
                        recommendation={
                          selectedCandidate.interview.evaluation.recommendation
                        }
                      />
                      <div className="text-right">
                        <span className="text-2xl font-semibold font-mono tabular-nums text-slate-900">
                          {selectedCandidate.interview.evaluation.overallScore}
                        </span>
                        <span className="text-xs text-slate-400 font-mono">/100</span>
                      </div>
                    </div>
                  </div>

                  {/* 4 Competency Bars */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                    {[
                      {
                        label: 'Technical Depth',
                        val: selectedCandidate.interview.evaluation.technicalDepth,
                      },
                      {
                        label: 'Communication',
                        val: selectedCandidate.interview.evaluation.communicationClarity,
                      },
                      {
                        label: 'Problem Solving',
                        val: selectedCandidate.interview.evaluation.problemSolving,
                      },
                      {
                        label: 'Culture & Role Fit',
                        val: selectedCandidate.interview.evaluation.cultureFit,
                      },
                    ].map((metric) => (
                      <div key={metric.label} className="space-y-1.5">
                        <div className="flex items-center justify-between text-xs">
                          <span className="text-slate-600">{metric.label}</span>
                          <span className="font-mono tabular-nums font-semibold text-slate-900">
                            {metric.val}
                          </span>
                        </div>
                        <div className="h-1.5 bg-slate-100 rounded-sm overflow-hidden">
                          <div
                            className="h-full bg-blue-700"
                            style={{ width: `${metric.val}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>

                  <p className="text-xs text-slate-700 leading-relaxed">
                    {selectedCandidate.interview.evaluation.summary}
                  </p>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-3 border-t border-slate-100 text-xs">
                    <div>
                      <div className="font-semibold text-emerald-800 mb-2">
                        Observed Strengths
                      </div>
                      <ul className="space-y-1.5 text-slate-700 list-disc pl-4">
                        {selectedCandidate.interview.evaluation.strengths.map(
                          (item, i) => (
                            <li key={i}>{item}</li>
                          )
                        )}
                      </ul>
                    </div>

                    <div>
                      <div className="font-semibold text-amber-800 mb-2">
                        Gaps & Follow-Up Areas
                      </div>
                      <ul className="space-y-1.5 text-slate-700 list-disc pl-4">
                        {selectedCandidate.interview.evaluation.weaknesses.map(
                          (item, i) => (
                            <li key={i}>{item}</li>
                          )
                        )}
                      </ul>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                    <div>
                      <span className="font-medium text-slate-700">
                        Verified Skills:{' '}
                      </span>
                      <span className="text-slate-600">
                        {selectedCandidate.interview.evaluation.verifiedSkills.join(
                          ' · '
                        ) || 'None noted'}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => onOpenReport(selectedCandidate.id)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-blue-700 bg-blue-50 rounded-lg hover:bg-blue-100 whitespace-nowrap shrink-0"
                    >
                      <FileText className="h-3.5 w-3.5" />
                      Open Full Candidate Report
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
