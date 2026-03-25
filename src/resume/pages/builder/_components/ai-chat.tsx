import { useMemo, useRef, useState } from "react";
import { useResumeStore } from "@/resume/stores/resume";

import { Button, Input, ScrollArea } from "@/resume/vendor/ui";
import { cn } from "@/resume/vendor/utils";
import {
  applyJobOptimization,
  confirmSkills,
  discoverSkills,
  enhanceSection,
  loadBackendResumeId,
  mergeBackendSectionsIntoResumeData,
  optimizeForJob,
  optimizeWithProfile,
  previewJobOptimization,
  scoreResume,
} from "@/resume/api/resume-intelligence";

type ChatMsg = { role: "user" | "assistant"; content: string };

export const AiChatPanel = () => {
  const resume = useResumeStore((state) => state.resume);
  const [messages, setMessages] = useState<ChatMsg[]>([
    {
      role: "assistant",
      content:
        "Hi! Use commands: /skills <jd>, /enhance <summary|experience|skills|projects|education>, /score [jd], /optimize-profile, /optimize-job <jd>",
    },
  ]);
  const [text, setText] = useState("");

  const bottomRef = useRef<HTMLDivElement | null>(null);

  const canSend = text.trim().length > 0;

  const pushAssistant = (content: string) =>
    setMessages((prev) => [...prev, { role: "assistant", content }]);

  const applyBackendSections = (sections: Parameters<typeof mergeBackendSectionsIntoResumeData>[1]) => {
    const merged = mergeBackendSectionsIntoResumeData(useResumeStore.getState().resume.data, sections);
    useResumeStore.setState({
      resume: { ...useResumeStore.getState().resume, data: merged },
    });
  };

  const runCommand = async (content: string) => {
    const resumeId = loadBackendResumeId() ?? resume.id;
    if (!resumeId) {
      pushAssistant("No backend resume id is available yet. Create a draft first.");
      return;
    }

    if (content.startsWith("/skills ")) {
      const jd = content.replace("/skills ", "").trim();
      if (!jd) return;
      const { suggested_skills } = await discoverSkills(resumeId, [jd]);
      if (suggested_skills.length === 0) {
        pushAssistant("No missing skills found for this JD.");
        return;
      }
      const confirmed = await confirmSkills(resumeId, suggested_skills);
      applyBackendSections(confirmed.resume.sections);
      pushAssistant(`Added ${suggested_skills.length} suggested skills to your resume.`);
      return;
    }

    if (content.startsWith("/enhance ")) {
      const section = content.replace("/enhance ", "").trim();
      const sectionMap: Record<string, string> = {
        summary: "professional_summary",
        experience: "work_experience",
        skills: "skills",
        projects: "projects",
        education: "education",
      };
      const backendSection = sectionMap[section];
      if (!backendSection) {
        pushAssistant("Valid sections: summary, experience, skills, projects, education.");
        return;
      }
      const result = await enhanceSection(resumeId, backendSection);
      applyBackendSections(result.resume.sections);
      pushAssistant(`Enhanced ${section} successfully.`);
      return;
    }

    if (content.startsWith("/score")) {
      const jd = content.replace("/score", "").trim();
      const scored = await scoreResume(resumeId, jd || undefined);
      const overall = scored.resume.score?.overall ?? 0;
      pushAssistant(`Resume score: ${overall.toFixed(1)} / 100`);
      return;
    }

    if (content.startsWith("/optimize-profile")) {
      const optimized = await optimizeWithProfile(resumeId);
      applyBackendSections(optimized.optimized_resume);
      pushAssistant(
        optimized.suggestions.length
          ? `Profile optimization applied: ${optimized.suggestions.join("; ")}`
          : "Profile optimization applied.",
      );
      return;
    }

    if (content.startsWith("/optimize-job ")) {
      const jd = content.replace("/optimize-job ", "").trim();
      if (!jd) return;
      const preview = await previewJobOptimization(resumeId, jd);
      const previewId =
        ((preview.preview as { preview_id?: string })?.preview_id as string | undefined) ??
        "preview";
      const optimized = await optimizeForJob(resumeId, jd);
      applyBackendSections(optimized.optimized_resume);
      await applyJobOptimization(resumeId, previewId, true, []);
      pushAssistant(
        `${optimized.warning ? `${optimized.warning} ` : ""}Job optimization applied.`,
      );
      return;
    }

    pushAssistant("Unknown command. Try /skills, /enhance, /score, /optimize-profile, /optimize-job.");
  };

  const send = () => {
    const content = text.trim();
    if (!content) return;

    setText("");
    setMessages((prev) => [
      ...prev,
      { role: "user", content },
    ]);
    void runCommand(content).catch((error: unknown) => {
      pushAssistant(error instanceof Error ? error.message : "AI action failed.");
    });

    requestAnimationFrame(() => bottomRef.current?.scrollIntoView({ behavior: "smooth" }));
  };

  const header = useMemo(
    () => (
      <div className="flex items-center justify-between px-6 py-4 liquid-glass">
        <h2 className="text-lg font-bold text-foreground">AI Chat</h2>
        <Button
          variant="ghost"
          size="sm"
          className="font-semibold text-foreground hover:bg-white/20"
          onClick={() => setMessages([{ role: "assistant", content: "Cleared. Ask me anything." }])}
        >
          Clear
        </Button>
      </div>
    ),
    [],
  );

  return (
    <div className="flex h-screen flex-col pt-16">
      <div className="sticky top-0 z-20 bg-secondary-accent/25 p-4">
        {header}
      </div>

      <ScrollArea className="min-h-0 flex-1 px-4 py-4">
        <div className="flex flex-col gap-3">
          {messages.map((m, i) => (
            <div
              key={i}
              style={m.role === "assistant" ? { backgroundColor: "#cb5454" } : undefined}
              className={cn(
                "max-w-[90%] rounded-2xl px-4 py-3 text-sm leading-relaxed shadow-md",
                m.role === "user" ? "ml-auto bg-primary text-white" : "mr-auto text-white",
              )}
            >
              {m.content}
            </div>
          ))}
          <div ref={bottomRef} />
        </div>
      </ScrollArea>

      <div className="border-t border-border bg-secondary-accent/25 p-3">
        <div className="flex items-center gap-2">
          <Input
            value={text}
            placeholder="Ask AI to rewrite, summarize, or improve..."
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") send();
            }}
          />
          <Button
            disabled={!canSend}
            onClick={send}
            style={{ backgroundColor: canSend ? "#cb5454" : undefined }}
            className="text-white hover:opacity-90"
          >
            Send
          </Button>
        </div>
      </div>
    </div>
  );
};



