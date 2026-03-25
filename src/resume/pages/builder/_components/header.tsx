import { t } from "@lingui/macro";
import { HouseSimpleIcon, LockIcon, SidebarSimpleIcon } from "@phosphor-icons/react";
import { useEffect, useState } from "react";
import { Button, Tooltip } from "@/resume/vendor/ui";
import { cn } from "@/resume/vendor/utils";
import { Link } from "react-router";

import {
  downloadResume,
  listResumes,
  loadBackendResumeId,
  mergeBackendSectionsIntoResumeData,
  saveResumeVersion,
  storeBackendResumeId,
} from "@/resume/api/resume-intelligence";
import { useBuilderStore } from "@/resume/stores/builder";
import { useResumeStore } from "@/resume/stores/resume";

export const BuilderHeader = () => {
  const [resumeOptions, setResumeOptions] = useState<Array<{ id: string; name: string }>>([]);
  const title = useResumeStore((state) => state.resume.title);
  const locked = useResumeStore((state) => state.resume.locked);
  const resume = useResumeStore((state) => state.resume);

  const toggle = useBuilderStore((state) => state.toggle);
  const isDragging = useBuilderStore(
    (state) => state.panel.left.handle.isDragging || state.panel.right.handle.isDragging,
  );
  const leftPanelSize = useBuilderStore((state) => state.panel.left.size);
  const rightPanelSize = useBuilderStore((state) => state.panel.right.size);

  const onToggle = (side: "left" | "right") => {
    toggle(side);
  };

  useEffect(() => {
    const loadLibrary = async () => {
      try {
        const { resumes } = await listResumes();
        setResumeOptions(
          resumes.map((item) => ({
            id: item.resume_id,
            name: item.sections.personal_info.full_name || item.resume_id,
          })),
        );
      } catch {
        setResumeOptions([]);
      }
    };
    void loadLibrary();
  }, []);

  const onSaveVersion = async () => {
    const resumeId = loadBackendResumeId() ?? resume.id;
    if (!resumeId) return;
    await saveResumeVersion(resumeId, `Version ${new Date().toLocaleString()}`);
  };

  const onDownload = async () => {
    const resumeId = loadBackendResumeId() ?? resume.id;
    if (!resumeId) return;
    const { filename, content } = await downloadResume(resumeId);
    const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = filename;
    anchor.click();
    URL.revokeObjectURL(url);
  };

  const onSelectLibraryResume = async (resumeId: string) => {
    const { resumes } = await listResumes();
    const selected = resumes.find((item) => item.resume_id === resumeId);
    if (!selected) return;
    const mergedData = mergeBackendSectionsIntoResumeData(useResumeStore.getState().resume.data, selected.sections);
    useResumeStore.setState({ resume: { ...useResumeStore.getState().resume, id: resumeId, data: mergedData } });
    storeBackendResumeId(resumeId);
  };

  return (
    <div
      style={{ left: `${leftPanelSize}%`, right: `${rightPanelSize}%` }}
      className={cn(
        "fixed inset-x-0 top-0 z-[60] flex h-16 items-center justify-between px-6 lg:z-20",
        !isDragging && "transition-[left,right]",
      )}
    >
        <Button
          size="icon"
          variant="ghost"
          className="flex lg:hidden"
          onClick={() => {
            onToggle("left");
          }}
        >
          <SidebarSimpleIcon />
        </Button>

        <div className="flex items-center justify-center gap-x-1 lg:mx-auto">
          <Button asChild size="icon" variant="ghost">
            <Link to="/">
              <HouseSimpleIcon />
            </Link>
          </Button>

          <span className="mr-2 text-xs opacity-40">{"/"}</span>

          <h1 className="font-medium">{title}</h1>

          {locked && (
            <Tooltip content={t`This resume is locked, please unlock to make further changes.`}>
              <LockIcon size={14} className="ml-2 opacity-75" />
            </Tooltip>
          )}
        </div>

        <div className="hidden items-center gap-2 lg:flex">
          <select
            className="h-9 rounded-md border border-border bg-background px-2 text-xs"
            value={loadBackendResumeId() ?? resume.id}
            onChange={(event) => {
              void onSelectLibraryResume(event.target.value);
            }}
          >
            <option value={loadBackendResumeId() ?? resume.id}>{t`Resume Library`}</option>
            {resumeOptions.map((option) => (
              <option key={option.id} value={option.id}>
                {option.name}
              </option>
            ))}
          </select>
          <Button size="sm" variant="outline" onClick={() => void onSaveVersion()}>
            {t`Save Version`}
          </Button>
          <Button size="sm" onClick={() => void onDownload()}>
            {t`Download`}
          </Button>
        </div>

        <Button
          size="icon"
          variant="ghost"
          className="flex lg:hidden"
          onClick={() => {
            onToggle("right");
          }}
        >
          <SidebarSimpleIcon className="-scale-x-100" />
        </Button>
    </div>
  );
};
