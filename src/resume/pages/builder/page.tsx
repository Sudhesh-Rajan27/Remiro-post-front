import { t } from "@lingui/macro";
import { useCallback, useEffect, useRef, useState } from "react";
import { Helmet } from "react-helmet-async";

import { demoResume } from "@/resume/demo/resume";
import {
  createResume,
  listResumes,
  loadBackendResumeId,
  mapResumeDataToBackendSections,
  mergeBackendSectionsIntoResumeData,
  scoreResume,
  storeBackendResumeId,
  syncBuilderState,
  updateResume,
} from "@/resume/api/resume-intelligence";
import { useBuilderStore } from "@/resume/stores/builder";
import { useResumeStore } from "@/resume/stores/resume";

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

export const BuilderPage = () => {
  const [syncError, setSyncError] = useState<string | null>(null);
  const frameRef = useBuilderStore((state) => state.frame.ref);
  const setFrameRef = useBuilderStore((state) => state.frame.setRef);

  const resume = useResumeStore((state) => state.resume);
  const title = useResumeStore((state) => state.resume.title);
  const autosaveTimeoutRef = useRef<number | null>(null);
  const didHydrateRef = useRef(false);

  // Initialize local resume and hydrate from backend when available.
  useEffect(() => {
    const init = async () => {
      const current = useResumeStore.getState().resume;
      if (!current.id) {
        useResumeStore.setState({ resume: demoResume });
        useResumeStore.temporal.getState().clear();
      }

      try {
        const directResumeId = loadBackendResumeId();
        debugLog("H2", "builder/page.tsx:init:directResumeId", "init started", {
          directResumeId,
          currentResumeId: current.id,
        });
        if (directResumeId) {
          didHydrateRef.current = true;
          return;
        }

        const { resumes } = await listResumes();
        debugLog("H1", "builder/page.tsx:init:listResumes", "list resumes response", {
          count: resumes.length,
        });
        if (resumes.length > 0) {
          const latest = [...resumes].sort((a, b) =>
            b.updated_at.localeCompare(a.updated_at),
          )[0];
          const mergedData = mergeBackendSectionsIntoResumeData(demoResume.data, latest.sections);
          const nextResume = { ...demoResume, id: latest.resume_id, data: mergedData };
          useResumeStore.setState({ resume: nextResume });
          useResumeStore.temporal.getState().clear();
          storeBackendResumeId(latest.resume_id);
          didHydrateRef.current = true;
          debugLog("H2", "builder/page.tsx:init:hydratedLatest", "hydrated latest resume", {
            latestResumeId: latest.resume_id,
          });
          return;
        }

        const created = await createResume(useResumeStore.getState().resume.data);
        const createdId = created.resume.resume_id;
        const nextResume = { ...useResumeStore.getState().resume, id: createdId };
        useResumeStore.setState({ resume: nextResume });
        storeBackendResumeId(createdId);
        didHydrateRef.current = true;
        debugLog("H2", "builder/page.tsx:init:createdDraft", "created draft from builder init", {
          createdId,
        });
      } catch (error) {
        debugLog("H1", "builder/page.tsx:init:error", "builder init failed", {
          error: error instanceof Error ? error.message : "unknown",
        });
        setSyncError(error instanceof Error ? error.message : "Failed to initialize backend draft.");
      }
    };

    void init();
  }, []);

  // Debounced backend sync.
  useEffect(() => {
    if (!didHydrateRef.current) return;
    const resumeId = resume.id || loadBackendResumeId();
    if (!resumeId) return;

    if (autosaveTimeoutRef.current) {
      window.clearTimeout(autosaveTimeoutRef.current);
    }

    autosaveTimeoutRef.current = window.setTimeout(async () => {
      try {
        await updateResume(resumeId, resume.data, resume.data.metadata.template);
        await syncBuilderState(mapResumeDataToBackendSections(resume.data) as unknown as Record<string, unknown>);
        storeBackendResumeId(resumeId);
        setSyncError(null);
      } catch (error) {
        setSyncError(error instanceof Error ? error.message : "Autosave failed.");
      }
    }, 800);

    return () => {
      if (autosaveTimeoutRef.current) {
        window.clearTimeout(autosaveTimeoutRef.current);
      }
    };
  }, [resume.data, resume.id]);

  // Keep score current in the background after edits settle.
  useEffect(() => {
    if (!didHydrateRef.current) return;
    const resumeId = resume.id || loadBackendResumeId();
    if (!resumeId) return;

    const timer = window.setTimeout(async () => {
      try {
        await scoreResume(resumeId);
      } catch {
        // Non-blocking score refresh.
      }
    }, 1400);

    return () => {
      window.clearTimeout(timer);
    };
  }, [resume.data, resume.id]);

  const syncResumeToArtboard = useCallback(() => {
    setTimeout(() => {
      if (!frameRef?.contentWindow) return;
      const message = { type: "SET_RESUME", payload: resume.data };
      debugLog("H3", "builder/page.tsx:syncResumeToArtboard", "posting resume to iframe", {
        hasFrame: !!frameRef,
        basicsName: resume.data.basics.name,
      });
      frameRef.contentWindow.postMessage(message, "*");
    }, 0);
  }, [frameRef, resume.data]);

  // Send resume data to iframe on initial load
  useEffect(() => {
    if (!frameRef) return;

    frameRef.addEventListener("load", syncResumeToArtboard);

    return () => {
      frameRef.removeEventListener("load", syncResumeToArtboard);
    };
  }, [frameRef]);

  // Persistently check if iframe has loaded using setInterval
  useEffect(() => {
    const interval = setInterval(() => {
      if (frameRef?.contentWindow?.document.readyState === "complete") {
        syncResumeToArtboard();
        clearInterval(interval);
      }
    }, 100);

    return () => {
      clearInterval(interval);
    };
  }, [frameRef]);

  // Send resume data to iframe on change of resume data
  useEffect(syncResumeToArtboard, [resume.data]);

  return (
    <>
      <Helmet>
        <title>{`${title} - ${t`Reactive Resume`}`}</title>
      </Helmet>

      <iframe
        ref={setFrameRef}
        title={resume.id}
        src="/artboard/builder"
        className="mt-16 w-full bg-transparent"
        style={{ height: `calc(100vh - 64px)`, backgroundColor: "transparent" }}
      />
      {syncError ? (
        <div className="fixed bottom-3 left-1/2 z-[90] -translate-x-1/2 rounded-md bg-red-600/90 px-3 py-2 text-xs text-white shadow-md">
          {syncError}
        </div>
      ) : null}
    </>
  );
};
