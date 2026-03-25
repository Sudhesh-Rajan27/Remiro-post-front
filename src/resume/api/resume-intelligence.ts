import { demoResume } from "@/resume/demo/resume";
import type { ResumeData } from "@/resume/vendor/schema";

import { getBackendUrl } from "@/remiro/lib/api";

const debugLog = (
  hypothesisId: string,
  location: string,
  message: string,
  data: Record<string, unknown>,
  runId = "initial",
) => {
  // #region agent log
  fetch("http://127.0.0.1:7408/ingest/c8058803-fdab-4b61-af63-934f6c43b489", {
    method: "POST",
    headers: { "Content-Type": "application/json", "X-Debug-Session-Id": "23aaaa" },
    body: JSON.stringify({
      sessionId: "23aaaa",
      runId,
      hypothesisId,
      location,
      message,
      data,
      timestamp: Date.now(),
    }),
  }).catch(() => {});
  // #endregion
};

const getResumeIntelligenceUrl = () => {
  const explicit = import.meta.env.VITE_RESUME_INTELLIGENCE_URL;
  if (explicit) return explicit;

  if (import.meta.env.DEV) {
    // Dedicated Python service for resume intelligence in local development.
    return "http://127.0.0.1:8000";
  }

  return getBackendUrl();
};

export type BackendScoreBreakdown = {
  role_targeting: number;
  industry_alignment: number;
  ats_compatibility: number;
  skill_coverage: number;
  achievement_strength: number;
};

export type BackendResumeScore = {
  overall: number;
  breakdown: BackendScoreBreakdown;
};

export type BackendResumeSections = {
  personal_info: {
    full_name?: string;
    email?: string;
    phone?: string;
    location?: string;
    linkedin?: string;
  };
  professional_summary: string;
  work_experience: string[];
  education: string[];
  skills: string[];
  projects: string[];
  certifications: string[];
  languages: string[];
  publications: string[];
  awards: string[];
};

export type BackendResumeRecord = {
  resume_id: string;
  user_id: string;
  template_id?: string;
  sections: BackendResumeSections;
  score?: BackendResumeScore;
  updated_at: string;
};

export type BackendResumeResponse = {
  resume: BackendResumeRecord;
};

type OptimizePreviewResponse = {
  preview: unknown;
  user_id?: string;
  resume_id?: string;
  extracted_skills?: string[];
  inferred_skills?: string[];
  skills_bank?: string[];
};

const getAuthToken = () => {
  try {
    return window.localStorage.getItem("remiro_token");
  } catch {
    return null;
  }
};

export const getBuilderUserId = () => {
  try {
    const userRaw = window.localStorage.getItem("remiro_user");
    if (!userRaw) return "demo-user";
    const parsed = JSON.parse(userRaw) as { id?: string; email?: string };
    return parsed.id ?? parsed.email ?? "demo-user";
  } catch {
    return "demo-user";
  }
};

const withAuthHeaders = (headers?: HeadersInit): Headers => {
  const result = new Headers(headers);
  const token = getAuthToken();
  if (token) {
    result.set("Authorization", `Bearer ${token}`);
  }
  return result;
};

const requestJson = async <T>(path: string, init?: RequestInit): Promise<T> => {
  const backendUrl = getResumeIntelligenceUrl();
  debugLog("H1", "resume-intelligence.ts:requestJson:beforeFetch", "resume api request", {
    backendUrl,
    path,
    method: init?.method ?? "GET",
  });
  const response = await fetch(`${backendUrl}${path}`, {
    ...init,
    headers: withAuthHeaders(init?.headers),
  });

  if (!response.ok) {
    debugLog("H1", "resume-intelligence.ts:requestJson:nonOk", "resume api non-ok", {
      path,
      status: response.status,
      statusText: response.statusText,
    });
    let detail = response.statusText;
    try {
      const body = (await response.json()) as { detail?: string; error?: string };
      detail = body.detail ?? body.error ?? detail;
    } catch {
      // keep status text
    }
    throw new Error(detail);
  }

  debugLog("H1", "resume-intelligence.ts:requestJson:ok", "resume api ok", {
    path,
    status: response.status,
  });

  return (await response.json()) as T;
};

const toText = (value: unknown): string => (typeof value === "string" ? value : "");
const stripHtml = (value: string) => value.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();

const mapItemsToStrings = (items: unknown[], mapper: (item: Record<string, unknown>) => string) =>
  items
    .map((item) => mapper((item as Record<string, unknown>) ?? {}))
    .filter((value) => value.length > 0);

export const mapResumeDataToBackendSections = (data: ResumeData): BackendResumeSections => {
  const personal_info = {
    full_name: data.basics.name,
    email: data.basics.email,
    phone: data.basics.phone,
    location: data.basics.location,
    linkedin: data.basics.url.href,
  };

  const work_experience = mapItemsToStrings(data.sections.experience.items, (item) =>
    [toText(item.position), toText(item.company), stripHtml(toText(item.summary))]
      .filter(Boolean)
      .join(" - "),
  );
  const education = mapItemsToStrings(data.sections.education.items, (item) =>
    [toText(item.studyType), toText(item.institution), stripHtml(toText(item.summary))]
      .filter(Boolean)
      .join(" - "),
  );
  const skills = data.sections.skills.items.flatMap((item) => {
    const name = toText(item.name);
    const keywords = Array.isArray(item.keywords)
      ? item.keywords.map((x) => toText(x)).filter(Boolean)
      : [];
    return [name, ...keywords].filter(Boolean);
  });
  const projects = mapItemsToStrings(data.sections.projects.items, (item) =>
    [toText(item.name), stripHtml(toText(item.summary))]
      .filter(Boolean)
      .join(" - "),
  );
  const certifications = mapItemsToStrings(data.sections.certifications.items, (item) =>
    [toText(item.name), toText(item.issuer), toText(item.date)]
      .filter(Boolean)
      .join(" - "),
  );
  const languages = data.sections.languages.items.map((item) => toText(item.name)).filter(Boolean);
  const publications = mapItemsToStrings(data.sections.publications.items, (item) =>
    [toText(item.name), toText(item.publisher), toText(item.date), stripHtml(toText(item.summary))]
      .filter(Boolean)
      .join(" - "),
  );
  const awards = mapItemsToStrings(data.sections.awards.items, (item) =>
    [toText(item.title), toText(item.awarder), toText(item.date), stripHtml(toText(item.summary))]
      .filter(Boolean)
      .join(" - "),
  );

  return {
    personal_info,
    professional_summary: stripHtml(data.sections.summary.content),
    work_experience,
    education,
    skills: [...new Set(skills)],
    projects,
    certifications,
    languages,
    publications,
    awards,
  };
};

export const mergeBackendSectionsIntoResumeData = (
  base: ResumeData,
  sections: BackendResumeSections,
): ResumeData => {
  const next: ResumeData = JSON.parse(JSON.stringify(base)) as ResumeData;

  next.basics.name = sections.personal_info.full_name ?? next.basics.name;
  next.basics.email = sections.personal_info.email ?? next.basics.email;
  next.basics.phone = sections.personal_info.phone ?? next.basics.phone;
  next.basics.location = sections.personal_info.location ?? next.basics.location;
  if (sections.personal_info.linkedin) {
    next.basics.url.href = sections.personal_info.linkedin;
  }

  next.sections.summary.content =
    sections.professional_summary || next.sections.summary.content;

  next.sections.skills.items = sections.skills.slice(0, 12).map((skill, index) => ({
    id: `skill-${index + 1}`,
    visible: true,
    name: skill,
    description: "",
    level: 0,
    keywords: [],
  }));

  return next;
};

export const createResume = async (data: ResumeData, userId = getBuilderUserId()) => {
  const payload = {
    user_id: userId,
    sections: mapResumeDataToBackendSections(data),
    template_id: "classic",
  };
  return requestJson<BackendResumeResponse>("/api/v1/resume/create", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
};

export const updateResume = async (resumeId: string, data: ResumeData, templateId?: string) =>
  requestJson<BackendResumeResponse>(`/api/v1/resume/${resumeId}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      sections: mapResumeDataToBackendSections(data),
      template_id: templateId,
    }),
  });

export const uploadResume = async (file: File, userId = getBuilderUserId()) => {
  const form = new FormData();
  form.append("user_id", userId);
  form.append("file", file);
  return requestJson<BackendResumeResponse>("/api/v1/resume/upload", {
    method: "POST",
    body: form,
  });
};

export const getResume = (resumeId: string) =>
  requestJson<BackendResumeResponse>(`/api/v1/resume/${resumeId}`);

export const listResumes = async (userId = getBuilderUserId()) =>
  requestJson<{ resumes: BackendResumeRecord[] }>(`/api/v1/resume/library/${userId}`);

export const discoverSkills = (resumeId: string, jobDescriptions: string[]) =>
  requestJson<{ suggested_skills: string[] }>(`/api/v1/resume/${resumeId}/skills/discover`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ job_descriptions: jobDescriptions }),
  });

export const confirmSkills = (resumeId: string, acceptedSkills: string[]) =>
  requestJson<BackendResumeResponse>(`/api/v1/resume/${resumeId}/skills/confirm`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ accepted_skills: acceptedSkills }),
  });

export const enhanceSection = (resumeId: string, sectionName: string) =>
  requestJson<BackendResumeResponse>(`/api/v1/resume/${resumeId}/enhance`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ section_name: sectionName }),
  });

export const scoreResume = (resumeId: string, targetJobDescription?: string) => {
  const params = new URLSearchParams();
  if (targetJobDescription) {
    params.set("target_job_description", targetJobDescription);
  }
  const query = params.toString();
  return requestJson<BackendResumeResponse>(
    `/api/v1/resume/${resumeId}/score${query ? `?${query}` : ""}`,
    { method: "POST" },
  );
};

export const optimizeWithProfile = (resumeId: string) =>
  requestJson<{ optimized_resume: BackendResumeSections; suggestions: string[] }>(
    `/api/v1/resume/${resumeId}/optimize/profile`,
    { method: "POST" },
  );

export const optimizeForJob = (resumeId: string, jobDescription: string) =>
  requestJson<{ warning?: string; optimized_resume: BackendResumeSections; suggestions: string[] }>(
    `/api/v1/resume/${resumeId}/optimize/job`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ job_description: jobDescription }),
    },
  );

export const previewJobOptimization = (resumeId: string, jobDescription: string) =>
  requestJson<{ preview: unknown }>(`/api/v1/resume/${resumeId}/optimize/job/preview`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ job_description: jobDescription }),
  });

export const applyJobOptimization = (
  resumeId: string,
  previewId: string,
  applyAll = true,
  sectionsToApply: string[] = [],
) =>
  requestJson<{ resume: BackendResumeRecord; applied_changes: string[]; new_score?: BackendResumeScore }>(
    `/api/v1/resume/${resumeId}/optimize/job/apply`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        preview_id: previewId,
        apply_all: applyAll,
        sections_to_apply: sectionsToApply,
      }),
    },
  );

export const optimizeBuilderFromSections = (jobDescription: string, sections: unknown) =>
  requestJson<OptimizePreviewResponse>("/api/v1/resume-builder/optimize", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      job_description: jobDescription,
      sections,
      user_id: getBuilderUserId(),
      resume_id: window.localStorage.getItem("rr:backend-resume-id") ?? undefined,
    }),
  });

export const applyBuilderOptimization = (sections: Record<string, unknown>) =>
  requestJson<{ success: boolean; optimized_sections: Record<string, unknown>; message: string }>(
    "/api/v1/resume-builder/apply-optimization",
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ sections }),
    },
  );

export const syncBuilderState = (sections: Record<string, unknown>) =>
  requestJson<{ status: string; message: string }>("/api/v1/resume-builder/sync", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      user_id: getBuilderUserId(),
      resume_id: window.localStorage.getItem("rr:backend-resume-id"),
      sections,
    }),
  });

export const saveResumeVersion = (resumeId: string, versionName?: string) =>
  requestJson<{ version: { version_id: string; version_name: string; created_at: string } }>(
    `/api/v1/resume/${resumeId}/versions`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ version_name: versionName }),
    },
  );

export const downloadResume = (resumeId: string) =>
  requestJson<{ filename: string; content: string }>(`/api/v1/resume/${resumeId}/download`);

export const storeBackendResumeId = (resumeId: string) => {
  window.localStorage.setItem("rr:backend-resume-id", resumeId);
};

export const loadBackendResumeId = () => window.localStorage.getItem("rr:backend-resume-id");

export const clearBackendResumeId = () => window.localStorage.removeItem("rr:backend-resume-id");

export const resetToDemoResume = () => {
  window.localStorage.setItem("rr:demo-resume", JSON.stringify(demoResume));
  clearBackendResumeId();
};

