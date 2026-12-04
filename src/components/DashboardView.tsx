import { useState } from 'react';
import { ArrowUpRight, FileText, MessageSquare } from 'lucide-react';
import type { Candidate, DashboardMetrics, JobPost } from '../types';
import { Avatar } from './Avatar';
import { InterviewStatusLabel, StageLabel } from './StatusText';

interface DashboardViewProps {
  jobs: JobPost[];
  candidates: Candidate[];
  metrics: DashboardMetrics;
  onNavigate: (
    tab: 'dashboard' | 'screening' | 'candidates' | 'interviews' | 'jobs' | 'reports',
    candidateId?: string
  ) => void;
}

export function DashboardView({
  jobs,
  candidates,
  metrics,
  onNavigate,
}: DashboardViewProps) {
  const [hoveredBucket, setHoveredBucket] = useState<string | null>(null);

  const jobMap = new Map(jobs.map((j) => [j.id, j]));

  const topCandidates = [...candidates]
    .sort((a, b) => b.aiMatchScore - a.aiMatchScore)
    .slice(0, 6);

  // Score distribution buckets
  const buckets = [
    {
      label: '90–100',
      sublabel: 'Top Tier',
      items: candidates.filter((c) => c.aiMatchScore >= 90),
      color: '#1D4ED8',
    },
    {
      label: '80–89',
      sublabel: 'Strong Fit',
      items: candidates.filter((c) => c.aiMatchScore >= 80 && c.aiMatchScore < 90),
      color: '#2563EB',
    },
    {
      label: '70–79',
      sublabel: 'Moderate',
      items: candidates.filter((c) => c.aiMatchScore >= 70 && c.aiMatchScore < 80),
      color: '#64748B',
    },
    {
      label: '<70',
      sublabel: 'Low Match',
      items: candidates.filter((c) => c.aiMatchScore < 70),
      color: '#94A3B8',
    },
  ];
  const maxBucketCount = Math.max(1, ...buckets.map((b) => b.items.length));

  // Pipeline funnel stages
  const pipelineStages = [
    {
      label: 'Total Applicants',
      count: metrics.totalApplicants,
      color: '#0F172A',
    },
    {
      label: 'AI Screened',
      count: candidates.filter((c) => c.stage !== 'New').length,
      color: '#1D4ED8',
    },
    {
      label: 'Interviewed / Active',
      count: metrics.completedInterviews + metrics.inProgressInterviews,
      color: '#D97706',
    },
    {
      label: 'Shortlisted',
      count: metrics.shortlistedCount,
      color: '#16A34A',
    },
    {
      label: 'Rejected',
      count: metrics.rejectedCount,
      color: '#DC2626',
    },
  ];

  // Interview donut chart math
  const totalForDonut = Math.max(1, metrics.totalApplicants);
  const completedPct = Math.round((metrics.completedInterviews / totalForDonut) * 100);
  const inProgressPct = Math.round((metrics.inProgressInterviews / totalForDonut) * 100);
  const notStartedPct = Math.max(0, 100 - completedPct - inProgressPct);

  const radius = 52;
  const circumference = 2 * Math.PI * radius;
  const completedDash = (metrics.completedInterviews / totalForDonut) * circumference;
  const inProgressDash = (metrics.inProgressInterviews / totalForDonut) * circumference;
  const notStartedDash = Math.max(
    0,
    circumference - completedDash - inProgressDash
  );

  // Per-job breakdown
  const jobStats = jobs.map((job) => {
    const jobCands = candidates.filter((c) => c.jobId === job.id);
    const avg =
      jobCands.length > 0
        ? Math.round(
            jobCands.reduce((sum, c) => sum + c.aiMatchScore, 0) / jobCands.length
          )
        : 0;
    const shortlisted = jobCands.filter((c) => c.stage === 'Shortlisted').length;
    return {
      job,
      count: jobCands.length,
      avgScore: avg,
      shortlisted,
    };
  });

  return (
    <div className="space-y-6">
      {/* Header Summary */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
            Recruitment Overview
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Live candidate pipeline across {metrics.openJobsCount} open roles with automated AI screening and interview scoring.
          </p>
        </div>
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => onNavigate('candidates')}
            className="px-4 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
          >
            View All Candidates
          </button>
          <button
            type="button"
            onClick={() => onNavigate('screening')}
            className="px-4 py-2 text-xs font-medium text-white bg-blue-700 rounded-lg hover:bg-blue-800 transition-colors whitespace-nowrap shrink-0"
          >
            Screen New CVs
          </button>
        </div>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-5 bg-white border border-slate-200 rounded-xl divide-y lg:divide-y-0 lg:divide-x divide-slate-200">
        <div className="p-5">
          <div className="text-xs font-medium text-slate-500">Total Applicants</div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-3xl font-semibold text-slate-900 font-mono tabular-nums">
              {metrics.totalApplicants}
            </span>
            <span className="text-xs text-slate-500 tabular-nums">
              across {jobs.length} roles
            </span>
          </div>
        </div>

        <div className="p-5">
          <div className="text-xs font-medium text-slate-500">Shortlisted</div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-3xl font-semibold text-emerald-700 font-mono tabular-nums">
              {metrics.shortlistedCount}
            </span>
            <span className="text-xs text-slate-500 tabular-nums">
              {metrics.totalApplicants > 0
                ? `${Math.round((metrics.shortlistedCount / metrics.totalApplicants) * 100)}% of pool`
                : '0% of pool'}
            </span>
          </div>
        </div>

        <div className="p-5">
          <div className="text-xs font-medium text-slate-500">Rejected</div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-3xl font-semibold text-red-700 font-mono tabular-nums">
              {metrics.rejectedCount}
            </span>
            <span className="text-xs text-slate-500 tabular-nums">
              filtered out
            </span>
          </div>
        </div>

        <div className="p-5">
          <div className="text-xs font-medium text-slate-500">Interview Progress</div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-3xl font-semibold text-slate-900 font-mono tabular-nums">
              {completedPct}%
            </span>
            <span className="text-xs text-slate-500 tabular-nums">
              {metrics.completedInterviews}/{metrics.totalApplicants} done
            </span>
          </div>
        </div>

        <div className="p-5 col-span-2 lg:col-span-1">
          <div className="text-xs font-medium text-slate-500">Avg. Match Score</div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-3xl font-semibold text-blue-700 font-mono tabular-nums">
              {metrics.averageMatchScore}
            </span>
            <span className="text-xs text-slate-500 font-mono tabular-nums">/ 100</span>
          </div>
        </div>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Pipeline Funnel */}
        <div className="lg:col-span-4 bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-slate-900">
                Pipeline Funnel
              </h2>
              <span className="text-xs text-slate-500 tabular-nums">
                {metrics.totalApplicants} total
              </span>
            </div>
            <p className="mt-1 text-xs text-slate-500">
              Conversion from CV ingestion to hiring shortlist.
            </p>
          </div>

          <div className="mt-5 space-y-3.5">
            {pipelineStages.map((stage) => {
              const pct =
                metrics.totalApplicants > 0
                  ? Math.round((stage.count / metrics.totalApplicants) * 100)
                  : 0;
              return (
                <div key={stage.label} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-slate-700">{stage.label}</span>
                    <span className="font-mono tabular-nums text-slate-600">
                      {stage.count} ({pct}%)
                    </span>
                  </div>
                  <div className="h-2 w-full bg-slate-100 rounded-sm overflow-hidden">
                    <div
                      className="h-full rounded-sm transition-all duration-300"
                      style={{
                        width: `${Math.max(pct, stage.count > 0 ? 4 : 0)}%`,
                        backgroundColor: stage.color,
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* AI Match Score Distribution */}
        <div className="lg:col-span-4 bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-slate-900">
                AI Match Score Distribution
              </h2>
              <span className="text-xs text-slate-500 font-mono tabular-nums">
                Avg {metrics.averageMatchScore}/100
              </span>
            </div>
            <p className="mt-1 text-xs text-slate-500">
              Candidate volume segmented by screening score band.
            </p>
          </div>

          <div className="mt-5">
            <svg
              viewBox="0 0 320 156"
              className="w-full h-40 overflow-visible"
              role="img"
              aria-label="AI match score distribution bar chart"
            >
              {[0, 0.5, 1].map((tick) => {
                const y = 122 - tick * 96;
                return (
                  <line
                    key={tick}
                    x1={0}
                    y1={y}
                    x2={320}
                    y2={y}
                    stroke="#E2E8F0"
                    strokeDasharray={tick === 0 ? undefined : '3 3'}
                  />
                );
              })}
              {buckets.map((bucket, idx) => {
                const barWidth = 48;
                const gap = 32;
                const x = 16 + idx * (barWidth + gap);
                const barHeight = Math.max(
                  bucket.items.length > 0 ? 10 : 2,
                  (bucket.items.length / maxBucketCount) * 96
                );
                const y = 122 - barHeight;
                const isHovered = hoveredBucket === bucket.label;

                return (
                  <g
                    key={bucket.label}
                    onMouseEnter={() => setHoveredBucket(bucket.label)}
                    onMouseLeave={() => setHoveredBucket(null)}
                    className="cursor-pointer"
                  >
                    <rect
                      x={x}
                      y={y}
                      width={barWidth}
                      height={barHeight}
                      rx={4}
                      fill={bucket.color}
                      opacity={hoveredBucket && !isHovered ? 0.45 : 1}
                    />
                    <text
                      x={x + barWidth / 2}
                      y={y - 6}
                      textAnchor="middle"
                      className="fill-slate-900 text-[11px] font-mono font-semibold"
                    >
                      {bucket.items.length}
                    </text>
                    <text
                      x={x + barWidth / 2}
                      y={140}
                      textAnchor="middle"
                      className="fill-slate-700 text-[11px] font-mono"
                    >
                      {bucket.label}
                    </text>
                    <text
                      x={x + barWidth / 2}
                      y={153}
                      textAnchor="middle"
                      className="fill-slate-400 text-[10px]"
                    >
                      {bucket.sublabel}
                    </text>
                  </g>
                );
              })}
            </svg>
            <div className="mt-2 min-h-5 text-xs text-slate-600">
              {hoveredBucket ? (
                <span>
                  <strong className="font-medium text-slate-900">
                    Band {hoveredBucket}:
                  </strong>{' '}
                  {buckets
                    .find((b) => b.label === hoveredBucket)
                    ?.items.map((c) => c.name)
                    .join(', ') || 'No candidates in this band'}
                </span>
              ) : (
                <span className="text-slate-400">
                  Hover a score band to inspect matching candidates.
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Interview Progress Donut */}
        <div className="lg:col-span-4 bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-slate-900">
                Interview Progress
              </h2>
              <span className="text-xs text-slate-500 font-mono tabular-nums">
                Avg Eval {metrics.averageInterviewScore || '—'}/100
              </span>
            </div>
            <p className="mt-1 text-xs text-slate-500">
              Automated AI screening interview completion status.
            </p>
          </div>

          <div className="mt-4 flex items-center gap-6">
            <div className="relative h-32 w-32 shrink-0">
              <svg viewBox="0 0 128 128" className="h-full w-full -rotate-90">
                <circle
                  cx="64"
                  cy="64"
                  r={radius}
                  fill="none"
                  stroke="#E2E8F0"
                  strokeWidth="12"
                />
                {metrics.notStartedInterviews > 0 && (
                  <circle
                    cx="64"
                    cy="64"
                    r={radius}
                    fill="none"
                    stroke="#CBD5E1"
                    strokeWidth="12"
                    strokeDasharray={`${notStartedDash} ${circumference}`}
                    strokeDashoffset={-(completedDash + inProgressDash)}
                  />
                )}
                {metrics.inProgressInterviews > 0 && (
                  <circle
                    cx="64"
                    cy="64"
                    r={radius}
                    fill="none"
                    stroke="#D97706"
                    strokeWidth="12"
                    strokeDasharray={`${inProgressDash} ${circumference}`}
                    strokeDashoffset={-completedDash}
                  />
                )}
                {metrics.completedInterviews > 0 && (
                  <circle
                    cx="64"
                    cy="64"
                    r={radius}
                    fill="none"
                    stroke="#16A34A"
                    strokeWidth="12"
                    strokeDasharray={`${completedDash} ${circumference}`}
                    strokeDashoffset={0}
                  />
                )}
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-xl font-semibold text-slate-900 font-mono tabular-nums">
                  {completedPct}%
                </span>
                <span className="text-[11px] text-slate-500">Completed</span>
              </div>
            </div>

            <div className="flex-1 space-y-2.5 text-xs">
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2 text-slate-700">
                  <span className="h-2.5 w-2.5 rounded-xs bg-emerald-600 shrink-0" />
                  Completed
                </span>
                <span className="font-mono tabular-nums font-medium text-slate-900">
                  {metrics.completedInterviews} ({completedPct}%)
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2 text-slate-700">
                  <span className="h-2.5 w-2.5 rounded-xs bg-amber-600 shrink-0" />
                  In Progress
                </span>
                <span className="font-mono tabular-nums font-medium text-slate-900">
                  {metrics.inProgressInterviews} ({inProgressPct}%)
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2 text-slate-700">
                  <span className="h-2.5 w-2.5 rounded-xs bg-slate-300 shrink-0" />
                  Not Started
                </span>
                <span className="font-mono tabular-nums font-medium text-slate-900">
                  {metrics.notStartedInterviews} ({notStartedPct}%)
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Split: Top Candidates Table + Active Job Roles */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        <div className="xl:col-span-8 bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between gap-4">
            <div>
              <h2 className="text-sm font-semibold text-slate-900">
                Top Ranked Candidates
              </h2>
              <p className="text-xs text-slate-500">
                Automatically ranked by AI CV match score and role requirements.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('candidates')}
              className="text-xs font-medium text-blue-700 hover:text-blue-800 inline-flex items-center gap-1 whitespace-nowrap shrink-0"
            >
              Full Leaderboard
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>

          {topCandidates.length === 0 ? (
            <div className="p-8 text-center">
              <p className="text-sm text-slate-600">No candidates screened yet.</p>
              <button
                type="button"
                onClick={() => onNavigate('screening')}
                className="mt-3 px-4 py-2 text-xs font-medium text-white bg-blue-700 rounded-lg hover:bg-blue-800"
              >
                Upload First CVs
              </button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50/70 text-[11px] font-medium text-slate-500">
                    <th className="py-2.5 pl-5 pr-3">Rank</th>
                    <th className="py-2.5 px-3">Candidate</th>
                    <th className="py-2.5 px-3">Target Role</th>
                    <th className="py-2.5 px-3 text-right">CV Match</th>
                    <th className="py-2.5 px-3">Interview</th>
                    <th className="py-2.5 px-3">Stage</th>
                    <th className="py-2.5 pl-3 pr-5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs">
                  {topCandidates.map((cand, index) => {
                    const job = jobMap.get(cand.jobId);
                    return (
                      <tr
                        key={cand.id}
                        className="hover:bg-slate-50/80 transition-colors"
                      >
                        <td className="py-3 pl-5 pr-3 font-mono tabular-nums font-semibold text-slate-500">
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
                                {cand.experienceYears} yrs · {cand.location}
                              </div>
                            </div>
                          </div>
                        </td>
                        <td className="py-3 px-3 text-slate-700 max-w-[180px] truncate">
                          {job?.title ?? 'Assigned Role'}
                        </td>
                        <td className="py-3 px-3 text-right">
                          <div className="inline-flex items-center justify-end gap-2">
                            <div className="w-14 h-1.5 bg-slate-100 rounded-sm overflow-hidden hidden sm:block">
                              <div
                                className="h-full bg-blue-700"
                                style={{ width: `${cand.aiMatchScore}%` }}
                              />
                            </div>
                            <span className="font-mono tabular-nums font-semibold text-slate-900">
                              {cand.aiMatchScore}/100
                            </span>
                          </div>
                        </td>
                        <td className="py-3 px-3">
                          <InterviewStatusLabel status={cand.interview.status} />
                        </td>
                        <td className="py-3 px-3">
                          <StageLabel stage={cand.stage} />
                        </td>
                        <td className="py-3 pl-3 pr-5 text-right">
                          <div className="inline-flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => onNavigate('interviews', cand.id)}
                              title="Open AI Interview"
                              className="p-1.5 text-slate-500 hover:text-blue-700 hover:bg-blue-50 rounded-md transition-colors"
                            >
                              <MessageSquare className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => onNavigate('reports', cand.id)}
                              title="Open Candidate Report"
                              className="p-1.5 text-slate-500 hover:text-blue-700 hover:bg-blue-50 rounded-md transition-colors"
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

        {/* Open Requisitions Summary */}
        <div className="xl:col-span-4 bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col">
          <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between gap-4">
            <div>
              <h2 className="text-sm font-semibold text-slate-900">
                Active Requisitions
              </h2>
              <p className="text-xs text-slate-500">
                Applicant distribution and average fit per role.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('jobs')}
              className="text-xs font-medium text-blue-700 hover:text-blue-800 whitespace-nowrap shrink-0"
            >
              Manage Jobs
            </button>
          </div>

          <div className="divide-y divide-slate-100 flex-1">
            {jobStats.map(({ job, count, avgScore, shortlisted }) => (
              <div key={job.id} className="p-4 hover:bg-slate-50/70 transition-colors">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="text-sm font-medium text-slate-900 truncate">
                      {job.title}
                    </div>
                    <div className="mt-0.5 text-xs text-slate-500 truncate">
                      {job.department} · {job.location}
                    </div>
                  </div>
                  <span className="font-mono tabular-nums text-xs font-semibold text-blue-700 shrink-0">
                    {avgScore > 0 ? `${avgScore} avg` : '—'}
                  </span>
                </div>
                <div className="mt-2.5 flex items-center gap-3 text-xs text-slate-600 tabular-nums">
                  <span>{count} applicants</span>
                  <span aria-hidden="true">·</span>
                  <span className="text-emerald-700 font-medium">
                    {shortlisted} shortlisted
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{job.minExperienceYears}+ yrs req</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
