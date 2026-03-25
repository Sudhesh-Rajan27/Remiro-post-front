import { t } from "@lingui/macro";
import { useEffect, useState } from "react";

import { loadBackendResumeId, scoreResume } from "@/resume/api/resume-intelligence";
import { useResumeStore } from "@/resume/stores/resume";
import { Card, CardContent, CardTitle } from "@/resume/vendor/ui";

import { SectionIcon } from "../shared/section-icon";

type ScoreState = {
  overall: number;
  breakdown: {
    role_targeting: number;
    industry_alignment: number;
    ats_compatibility: number;
    skill_coverage: number;
    achievement_strength: number;
  } | null;
};

export const ScoreSection = () => {
  const [score, setScore] = useState<ScoreState>({ overall: 0, breakdown: null });
  const resumeId = useResumeStore((state) => state.resume.id);

  useEffect(() => {
    const id = loadBackendResumeId() ?? resumeId;
    if (!id) return;

    const run = async () => {
      try {
        const result = await scoreResume(id);
        setScore({
          overall: result.resume.score?.overall ?? 0,
          breakdown: result.resume.score?.breakdown ?? null,
        });
      } catch {
        setScore({ overall: 0, breakdown: null });
      }
    };

    void run();
  }, [resumeId]);

  return (
    <section id="score" className="grid gap-y-4">
      <header className="flex items-center gap-x-4">
        <SectionIcon id="score" size={18} name={t`Score`} />
        <h2 className="line-clamp-1 text-2xl font-bold text-foreground lg:text-3xl">{t`Score`}</h2>
      </header>

      <Card>
        <CardContent className="space-y-3 pt-6">
          <CardTitle className="text-xl">{t`Resume Intelligence`}: {score.overall.toFixed(1)}/100</CardTitle>
          {score.breakdown ? (
            <div className="grid grid-cols-1 gap-2 text-sm">
              <p>{t`Role Targeting`}: {score.breakdown.role_targeting.toFixed(1)}</p>
              <p>{t`Industry Alignment`}: {score.breakdown.industry_alignment.toFixed(1)}</p>
              <p>{t`ATS Compatibility`}: {score.breakdown.ats_compatibility.toFixed(1)}</p>
              <p>{t`Skill Coverage`}: {score.breakdown.skill_coverage.toFixed(1)}</p>
              <p>{t`Achievement Strength`}: {score.breakdown.achievement_strength.toFixed(1)}</p>
            </div>
          ) : (
            <p className="text-sm opacity-70">{t`Score unavailable. Save/sync resume first.`}</p>
          )}
        </CardContent>
      </Card>
    </section>
  );
};

