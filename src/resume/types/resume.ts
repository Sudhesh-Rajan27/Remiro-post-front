import type { ResumeData } from "@/resume/vendor/schema";

export type ResumeVisibility = "private" | "public";

// Minimal resume shape used by the standalone builder (no backend).
export type ResumeDto = {
  id: string;
  title: string;
  slug: string;
  data: ResumeData;
  visibility: ResumeVisibility;
  locked: boolean;
  userId: string;
  createdAt: string | Date;
  updatedAt: string | Date;
};


