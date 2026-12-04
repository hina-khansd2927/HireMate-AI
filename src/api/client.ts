import type {
  AppStateResponse,
  Candidate,
  CandidateStage,
  JobPost,
} from '../types';

async function handleResponse<T>(res: Response): Promise<T> {
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(
      (data as { error?: string }).error || `Request failed (${res.status})`
    );
  }
  return data as T;
}

export async function fetchAppState(): Promise<AppStateResponse> {
  const res = await fetch('/api/state');
  return handleResponse<AppStateResponse>(res);
}

export async function createJobPost(
  payload: Omit<JobPost, 'id' | 'createdAt'>
): Promise<{ job: JobPost; state: AppStateResponse }> {
  const res = await fetch('/api/jobs', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  return handleResponse(res);
}

export async function updateJobPost(
  jobId: string,
  patch: Partial<Omit<JobPost, 'id' | 'createdAt'>>
): Promise<{ job: JobPost; state: AppStateResponse }> {
  const res = await fetch(`/api/jobs/${encodeURIComponent(jobId)}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(patch),
  });
  return handleResponse(res);
}

export async function deleteJobPost(
  jobId: string
): Promise<{ state: AppStateResponse }> {
  const res = await fetch(`/api/jobs/${encodeURIComponent(jobId)}`, {
    method: 'DELETE',
  });
  return handleResponse(res);
}

export async function screenPdfCvs(
  jobId: string,
  files: File[]
): Promise<{ screened: Candidate[]; state: AppStateResponse }> {
  const formData = new FormData();
  formData.append('jobId', jobId);
  for (const file of files) {
    formData.append('files', file);
  }
  const res = await fetch('/api/candidates/screen', {
    method: 'POST',
    body: formData,
  });
  return handleResponse(res);
}

export async function screenTextResume(
  jobId: string,
  resumeText: string,
  fileName: string
): Promise<{ screened: Candidate[]; state: AppStateResponse }> {
  const res = await fetch('/api/candidates/screen-text', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ jobId, resumeText, fileName }),
  });
  return handleResponse(res);
}

export async function updateCandidateStageApi(
  candidateId: string,
  stage: CandidateStage
): Promise<{ candidate: Candidate; state: AppStateResponse }> {
  const res = await fetch(
    `/api/candidates/${encodeURIComponent(candidateId)}/stage`,
    {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ stage }),
    }
  );
  return handleResponse(res);
}

export async function deleteCandidateApi(
  candidateId: string
): Promise<{ state: AppStateResponse }> {
  const res = await fetch(`/api/candidates/${encodeURIComponent(candidateId)}`, {
    method: 'DELETE',
  });
  return handleResponse(res);
}

export async function startAiInterviewApi(
  candidateId: string
): Promise<{ candidate: Candidate; state: AppStateResponse }> {
  const res = await fetch(
    `/api/candidates/${encodeURIComponent(candidateId)}/interview/start`,
    { method: 'POST' }
  );
  return handleResponse(res);
}

export async function submitInterviewAnswerApi(
  candidateId: string,
  answer: string
): Promise<{ candidate: Candidate; state: AppStateResponse }> {
  const res = await fetch(
    `/api/candidates/${encodeURIComponent(candidateId)}/interview/answer`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ answer }),
    }
  );
  return handleResponse(res);
}

export async function evaluateInterviewApi(
  candidateId: string
): Promise<{ candidate: Candidate; state: AppStateResponse }> {
  const res = await fetch(
    `/api/candidates/${encodeURIComponent(candidateId)}/interview/evaluate`,
    { method: 'POST' }
  );
  return handleResponse(res);
}

export async function generateReportApi(
  candidateId: string
): Promise<{ candidate: Candidate; state: AppStateResponse }> {
  const res = await fetch(
    `/api/candidates/${encodeURIComponent(candidateId)}/report`,
    { method: 'POST' }
  );
  return handleResponse(res);
}
