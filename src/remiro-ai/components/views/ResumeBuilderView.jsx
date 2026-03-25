import { demoResume } from "@/resume/demo/resume";
import {
  createResume,
  loadBackendResumeId,
  storeBackendResumeId,
  uploadResume,
} from "@/resume/api/resume-intelligence";
import { useRef, useState } from "react";

const STORAGE_KEY = "rr:demo-resume";
const debugLog = (hypothesisId, location, message, data, runId = "initial") => {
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

export default function ResumeBuilderView() {
  const fileInputRef = useRef(null);
  const [status, setStatus] = useState("");

  const handleCreateNewResume = async () => {
    // Ensure builder has a valid editable resume payload before navigation.
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(demoResume));
    debugLog("H2", "ResumeBuilderView.jsx:handleCreateNewResume:start", "create new resume clicked", {
      hasDemoResume: !!window.localStorage.getItem(STORAGE_KEY),
    });

    try {
      const existing = loadBackendResumeId();
      debugLog("H2", "ResumeBuilderView.jsx:handleCreateNewResume:existingId", "existing backend resume id", {
        existing,
      });
      if (!existing) {
        const created = await createResume(demoResume.data);
        storeBackendResumeId(created.resume.resume_id);
        debugLog("H2", "ResumeBuilderView.jsx:handleCreateNewResume:created", "created backend resume", {
          createdId: created.resume.resume_id,
        });
      }
      window.location.assign("/builder");
    } catch (error) {
      debugLog("H1", "ResumeBuilderView.jsx:handleCreateNewResume:error", "create flow failed", {
        error: error instanceof Error ? error.message : "unknown",
      });
      setStatus(error instanceof Error ? error.message : "Failed to create backend draft.");
      window.location.assign("/builder");
    }
  };

  const handleImportJson = () => {
    fileInputRef.current?.click();
  };

  const handleImportFile = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    try {
      const uploaded = await uploadResume(file);
      storeBackendResumeId(uploaded.resume.resume_id);
      setStatus(`Imported ${file.name} successfully.`);
      window.location.assign("/builder");
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "Import failed.");
    } finally {
      event.target.value = "";
    }
  };

  return (
    <div className="view-section active px-4 sm:px-8 md:px-12 pt-8" style={{ display: "block" }}>
      <div className="mx-auto max-w-7xl">
        <h2 className="font-heading text-5xl font-bold text-text-prim mb-2">Dashboard</h2>
        <p className="text-text-sec font-light text-lg mb-8">Manage your career documents.</p>

        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
          <button
            type="button"
            onClick={handleCreateNewResume}
            className="glass-card min-h-[420px] border-2 border-dashed border-white/70 hover:border-phoenix/40 transition-colors flex items-center justify-center"
          >
            <div className="flex flex-col items-center gap-6">
              <div className="w-14 h-14 rounded-full bg-white/60 flex items-center justify-center text-phoenix text-4xl leading-none">
                +
              </div>
              <span className="text-3xl font-heading font-semibold text-text-prim">Create New Resume</span>
            </div>
          </button>

          <button
            type="button"
            onClick={handleImportJson}
            className="glass-card min-h-[420px] border-2 border-dashed border-white/70 hover:border-dawn/50 transition-colors flex items-center justify-center"
          >
            <div className="flex flex-col items-center gap-6">
              <div className="w-14 h-14 rounded-full bg-white/60 flex items-center justify-center text-dawn text-3xl">
                ⇪
              </div>
              <span className="text-3xl font-heading font-semibold text-text-prim">Import JSON</span>
            </div>
          </button>

          <article className="glass-card overflow-hidden min-h-[420px]">
            <div className="h-44 border-b border-white/60 bg-white/20 flex items-center justify-center">
              <div className="w-16 h-16 rounded-2xl border-2 border-white/70 flex items-center justify-center text-4xl text-phoenix">
                📄
              </div>
            </div>

            <div className="p-7">
              <h3 className="font-heading text-4xl font-bold text-text-prim">My Resume</h3>
              <p className="mt-2 text-text-sec font-light">Autosaved recently</p>
              <span className="inline-flex items-center mt-5 rounded-md bg-white/50 border border-white/70 px-3 py-1 text-sm font-bold text-text-sec">
                PhoenixTheme
              </span>
            </div>
          </article>
        </div>
        <input
          ref={fileInputRef}
          type="file"
          accept=".pdf,.txt,.doc,.docx,.json"
          className="hidden"
          onChange={handleImportFile}
        />
        {status ? <p className="mt-4 text-sm text-text-sec">{status}</p> : null}
      </div>
    </div>
  );
}

