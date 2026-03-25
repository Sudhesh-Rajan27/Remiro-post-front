import { sampleResume } from "@/resume/vendor/schema";

import type { ResumeDto } from "@/resume/types/resume";

export const DEMO_RESUME_ID = "demo";

export const demoResume: ResumeDto = {
  id: DEMO_RESUME_ID,
  // eslint-disable-next-line lingui/no-unlocalized-strings
  title: "Demo Resume",
  slug: "demo",
  data: sampleResume,
  visibility: "private",
  locked: false,
  userId: "demo-user",
  createdAt: new Date().toISOString() as unknown as Date,
  updatedAt: new Date().toISOString() as unknown as Date,
};


