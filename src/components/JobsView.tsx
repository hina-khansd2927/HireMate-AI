import { useState } from 'react';
import { Plus, Trash2, X } from 'lucide-react';
import {
  createJobPost,
  deleteJobPost,
  updateJobPost,
} from '../api/client';
import type {
  AppStateResponse,
  Candidate,
  JobPost,
  JobStatus,
} from '../types';
import { JobStatusLabel } from './StatusText';

interface JobsViewProps {
  jobs: JobPost[];
  candidates: Candidate[];
  showCreateModal: boolean;
  onToggleCreateModal: (open: boolean) => void;
  onStateUpdate: (state: AppStateResponse) => void;
  onScreenForJob: () => void;
}

export function JobsView({
  jobs,
  candidates,
  showCreateModal,
  onToggleCreateModal,
  onStateUpdate,
  onScreenForJob,
}: JobsViewProps) {
  const [title, setTitle] = useState('');
  const [department, setDepartment] = useState('Engineering');
  const [location, setLocation] = useState('San Francisco, CA (Hybrid)');
  const [employmentType, setEmploymentType] = useState('Full-Time');
  const [salaryRange, setSalaryRange] = useState('$140,000 – $175,000');
  const [minExperienceYears, setMinExperienceYears] = useState(4);
  const [educationRequirement, setEducationRequirement] = useState(
    "Bachelor's degree in related field or equivalent"
  );
  const [requiredSkillsText, setRequiredSkillsText] = useState(
    'TypeScript, React, Node.js, PostgreSQL'
  );
  const [preferredSkillsText, setPreferredSkillsText] = useState(
    'AWS, Docker, System Design'
  );
  const [description, setDescription] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleCreateJob(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    const requiredSkills = requiredSkillsText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    const preferredSkills = preferredSkillsText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    if (!title.trim()) {
      setError('Job title is required.');
      return;
    }
    if (requiredSkills.length === 0) {
      setError('Specify at least one required skill.');
      return;
    }

    setIsSubmitting(true);
    try {
      const { state } = await createJobPost({
        title: title.trim(),
        department: department.trim(),
        location: location.trim(),
        employmentType: employmentType.trim(),
        salaryRange: salaryRange.trim(),
        status: 'Open',
        description:
          description.trim() ||
          `Lead key initiatives in ${department.trim()} requiring ${requiredSkills.join(', ')}.`,
        requiredSkills,
        preferredSkills,
        minExperienceYears: Number(minExperienceYears) || 0,
        educationRequirement: educationRequirement.trim(),
      });
      onStateUpdate(state);
      setTitle('');
      setDescription('');
      onToggleCreateModal(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create job post.');
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleStatusChange(jobId: string, status: JobStatus) {
    try {
      const { state } = await updateJobPost(jobId, { status });
      onStateUpdate(state);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update job status.');
    }
  }

  async function handleDeleteJob(jobId: string) {
    try {
      const { state } = await deleteJobPost(jobId);
      onStateUpdate(state);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete job post.');
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
            Job Requisitions
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Define required skills, experience thresholds, and qualifications used by HireMate AI to score and rank applicants.
          </p>
        </div>
        <button
          type="button"
          onClick={() => onToggleCreateModal(!showCreateModal)}
          className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-white bg-blue-700 rounded-lg hover:bg-blue-800 transition-colors whitespace-nowrap shrink-0"
        >
          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
          New Job Post
        </button>
      </div>

      {error && (
        <div
          role="alert"
          className="p-3 rounded-lg border border-red-200 bg-red-50 text-xs text-red-800"
        >
          {error}
        </div>
      )}

      {/* Create Job Form */}
      {showCreateModal && (
        <form
          onSubmit={handleCreateJob}
          className="bg-white border border-slate-200 rounded-xl p-6 space-y-5"
        >
          <div className="flex items-center justify-between border-b border-slate-200 pb-3">
            <h2 className="text-sm font-semibold text-slate-900">
              Create New Job Post
            </h2>
            <button
              type="button"
              onClick={() => onToggleCreateModal(false)}
              className="p-1 text-slate-400 hover:text-slate-700"
              aria-label="Close job creation form"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
            <div>
              <label className="block font-medium text-slate-700 mb-1">
                Job Title
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Principal Backend Engineer"
                className="w-full h-9 px-3 border border-slate-200 rounded-lg focus:outline-none focus:border-blue-700"
              />
            </div>

            <div>
              <label className="block font-medium text-slate-700 mb-1">
                Department
              </label>
              <input
                type="text"
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                className="w-full h-9 px-3 border border-slate-200 rounded-lg focus:outline-none focus:border-blue-700"
              />
            </div>

            <div>
              <label className="block font-medium text-slate-700 mb-1">
                Location
              </label>
              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="w-full h-9 px-3 border border-slate-200 rounded-lg focus:outline-none focus:border-blue-700"
              />
            </div>

            <div>
              <label className="block font-medium text-slate-700 mb-1">
                Employment Type
              </label>
              <select
                value={employmentType}
                onChange={(e) => setEmploymentType(e.target.value)}
                className="w-full h-9 px-3 border border-slate-200 rounded-lg bg-white focus:outline-none focus:border-blue-700"
              >
                <option value="Full-Time">Full-Time</option>
                <option value="Contract">Contract</option>
                <option value="Part-Time">Part-Time</option>
              </select>
            </div>

            <div>
              <label className="block font-medium text-slate-700 mb-1">
                Salary Range
              </label>
              <input
                type="text"
                value={salaryRange}
                onChange={(e) => setSalaryRange(e.target.value)}
                className="w-full h-9 px-3 border border-slate-200 rounded-lg focus:outline-none focus:border-blue-700"
              />
            </div>

            <div>
              <label className="block font-medium text-slate-700 mb-1">
                Min Experience (Years)
              </label>
              <input
                type="number"
                min={0}
                max={30}
                value={minExperienceYears}
                onChange={(e) => setMinExperienceYears(Number(e.target.value))}
                className="w-full h-9 px-3 border border-slate-200 rounded-lg font-mono tabular-nums focus:outline-none focus:border-blue-700"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            <div>
              <label className="block font-medium text-slate-700 mb-1">
                Required Skills (comma-separated)
              </label>
              <input
                type="text"
                required
                value={requiredSkillsText}
                onChange={(e) => setRequiredSkillsText(e.target.value)}
                className="w-full h-9 px-3 border border-slate-200 rounded-lg focus:outline-none focus:border-blue-700"
              />
            </div>

            <div>
              <label className="block font-medium text-slate-700 mb-1">
                Preferred Skills (comma-separated)
              </label>
              <input
                type="text"
                value={preferredSkillsText}
                onChange={(e) => setPreferredSkillsText(e.target.value)}
                className="w-full h-9 px-3 border border-slate-200 rounded-lg focus:outline-none focus:border-blue-700"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            <div>
              <label className="block font-medium text-slate-700 mb-1">
                Education Qualification
              </label>
              <input
                type="text"
                value={educationRequirement}
                onChange={(e) => setEducationRequirement(e.target.value)}
                className="w-full h-9 px-3 border border-slate-200 rounded-lg focus:outline-none focus:border-blue-700"
              />
            </div>

            <div>
              <label className="block font-medium text-slate-700 mb-1">
                Role Description
              </label>
              <input
                type="text"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Key responsibilities and scope..."
                className="w-full h-9 px-3 border border-slate-200 rounded-lg focus:outline-none focus:border-blue-700"
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => onToggleCreateModal(false)}
              className="px-4 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-4 py-2 text-xs font-medium text-white bg-blue-700 rounded-lg hover:bg-blue-800 disabled:opacity-50"
            >
              {isSubmitting ? 'Publishing...' : 'Publish Job Post'}
            </button>
          </div>
        </form>
      )}

      {/* Jobs Grid */}
      {jobs.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-10 text-center">
          <p className="text-sm text-slate-600">No job posts created yet.</p>
          <button
            type="button"
            onClick={() => onToggleCreateModal(true)}
            className="mt-3 px-4 py-2 text-xs font-medium text-white bg-blue-700 rounded-lg"
          >
            Create First Job Post
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {jobs.map((job) => {
            const jobCands = candidates.filter((c) => c.jobId === job.id);
            const shortlisted = jobCands.filter(
              (c) => c.stage === 'Shortlisted'
            ).length;
            return (
              <div
                key={job.id}
                className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between space-y-4"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="text-base font-semibold text-slate-900">
                        {job.title}
                      </h3>
                      <div className="mt-0.5 text-xs text-slate-500">
                        {job.department} · {job.location} · {job.employmentType}
                      </div>
                    </div>
                    <JobStatusLabel status={job.status} />
                  </div>

                  <p className="text-xs text-slate-600 leading-relaxed">
                    {job.description}
                  </p>

                  <div className="pt-2 border-t border-slate-100 space-y-2 text-xs">
                    <div>
                      <span className="font-medium text-slate-700">
                        Required Skills:{' '}
                      </span>
                      <span className="text-slate-700">
                        {job.requiredSkills.join(' · ')}
                      </span>
                    </div>
                    {job.preferredSkills.length > 0 && (
                      <div>
                        <span className="font-medium text-slate-700">
                          Preferred:{' '}
                        </span>
                        <span className="text-slate-500">
                          {job.preferredSkills.join(' · ')}
                        </span>
                      </div>
                    )}
                    <div className="text-slate-500">
                      {job.minExperienceYears}+ yrs exp · {job.educationRequirement} ·{' '}
                      <span className="font-mono tabular-nums text-slate-700">
                        {job.salaryRange}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3 text-xs">
                  <div className="text-slate-600 font-mono tabular-nums">
                    {jobCands.length} applicants · {shortlisted} shortlisted
                  </div>
                  <div className="flex items-center gap-2">
                    <select
                      aria-label={`Status for ${job.title}`}
                      value={job.status}
                      onChange={(e) =>
                        handleStatusChange(job.id, e.target.value as JobStatus)
                      }
                      className="h-8 px-2.5 text-xs border border-slate-200 rounded-md bg-white text-slate-700"
                    >
                      <option value="Open">Open</option>
                      <option value="Paused">Paused</option>
                      <option value="Closed">Closed</option>
                    </select>
                    <button
                      type="button"
                      onClick={onScreenForJob}
                      className="px-3 py-1.5 text-xs font-medium text-blue-700 bg-blue-50 rounded-md hover:bg-blue-100 whitespace-nowrap"
                    >
                      Screen CVs
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteJob(job.id)}
                      title="Delete Job Post"
                      className="p-1.5 text-slate-400 hover:text-red-600 rounded-md"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
