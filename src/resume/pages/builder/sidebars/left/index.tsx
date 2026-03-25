import { t } from "@lingui/macro";
import { PlusCircleIcon, PlusIcon } from "@phosphor-icons/react";
import type {
  Award,
  Certification,
  CustomSection,
  Education,
  Experience,
  Interest,
  Language,
  Profile,
  Project,
  Publication,
  Reference,
  Skill,
  Volunteer,
} from "@/resume/vendor/schema";
import {
  Avatar,
  AvatarFallback,
  Button,
  ScrollArea,
  Separator,
  ToggleGroup,
  ToggleGroupItem,
} from "@/resume/vendor/ui";
import { cn } from "@/resume/vendor/utils";
import { Fragment, useRef } from "react";

import { useBuilderStore } from "@/resume/stores/builder";
import { useResumeStore } from "@/resume/stores/resume";

import { BasicsSection } from "./sections/basics";
import { SectionBase } from "./sections/shared/section-base";
import { SectionIcon } from "./sections/shared/section-icon";
import { SummarySection } from "./sections/summary";

export const LeftSidebarRail = ({ containterRef }: { containterRef: React.RefObject<HTMLDivElement | null> }) => {
  const addSection = useResumeStore((state) => state.addSection);
  const name = useResumeStore((state) => state.resume.data.basics.name);

  const mode = useBuilderStore((state) => state.editor.mode);
  const setMode = useBuilderStore((state) => state.editor.setMode);

  const scrollIntoView = (selector: string) => {
    const section = containterRef.current?.querySelector(selector);
    section?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <div className="hidden basis-12 flex-col items-center justify-between bg-secondary-accent/30 py-4 sm:flex">
      <Avatar className="size-8 bg-secondary">
        <AvatarFallback className="text-xs font-bold">
          {(name?.trim()?.[0] ?? "R").toUpperCase()}
        </AvatarFallback>
      </Avatar>

      <div className="flex flex-col items-center justify-center gap-y-2">
        <SectionIcon
          id="basics"
          name={t({
            message: "Basics",
            context:
              "The basics section of a resume consists of User's Picture, Full Name, Location etc.",
          })}
          onClick={() => scrollIntoView("#basics")}
        />
        <SectionIcon id="summary" onClick={() => scrollIntoView("#summary")} />
        <SectionIcon id="profiles" onClick={() => scrollIntoView("#profiles")} />
        <SectionIcon id="experience" onClick={() => scrollIntoView("#experience")} />
        <SectionIcon id="education" onClick={() => scrollIntoView("#education")} />
        <SectionIcon id="skills" onClick={() => scrollIntoView("#skills")} />
        <SectionIcon id="languages" onClick={() => scrollIntoView("#languages")} />
        <SectionIcon id="awards" onClick={() => scrollIntoView("#awards")} />
        <SectionIcon id="certifications" onClick={() => scrollIntoView("#certifications")} />
        <SectionIcon id="interests" onClick={() => scrollIntoView("#interests")} />
        <SectionIcon id="projects" onClick={() => scrollIntoView("#projects")} />
        <SectionIcon id="publications" onClick={() => scrollIntoView("#publications")} />
        <SectionIcon id="volunteer" onClick={() => scrollIntoView("#volunteer")} />
        <SectionIcon id="references" onClick={() => scrollIntoView("#references")} />

        <SectionIcon
          id="custom"
          variant="outline"
          name={t`Add a new section`}
          icon={<PlusIcon size={14} />}
          onClick={() => {
            addSection();
          }}
        />
      </div>

      {/* Toggle (no icons): Edit Content / Edit Format */}
      <div className="px-2">
        <ToggleGroup
          type="single"
          value={mode}
          onValueChange={(value) => {
            if (value === "content" || value === "format") setMode(value);
          }}
          className="rounded-full bg-secondary/60 p-1"
        >
          <ToggleGroupItem value="content" className="rounded-full px-3 text-xs">
            {t`Edit Content`}
          </ToggleGroupItem>
          <ToggleGroupItem value="format" className="rounded-full px-3 text-xs">
            {t`Edit Format`}
          </ToggleGroupItem>
        </ToggleGroup>
      </div>
    </div>
  );
};

export const LeftSidebarContent = ({
  containterRef,
  scrollAreaClassName,
}: {
  containterRef: React.RefObject<HTMLDivElement | null>;
  scrollAreaClassName?: string;
}) => {
  const addSection = useResumeStore((state) => state.addSection);
  const customSections = useResumeStore((state) => state.resume.data.sections.custom);

  const expandAllSections = useResumeStore((state) => state.expandAllSections);
  const collapseAllSections = useResumeStore((state) => state.collapseAllSections);

  return (
    <ScrollArea
      orientation="vertical"
      className={cn("flex-1 pb-16 lg:pb-0", scrollAreaClassName ?? "h-screen")}
    >
      <div
        ref={containterRef}
        className="grid gap-y-10 p-6 @container/left"
      >
        <BasicsSection />
        <Separator />
        <SummarySection />
        <Separator />
        <SectionBase<Profile> id="profiles" title={(item) => item.network} description={(item) => item.username} />
        <Separator />
        <SectionBase<Experience> id="experience" title={(item) => item.company} description={(item) => item.position} />
        <Separator />
        <SectionBase<Education> id="education" title={(item) => item.institution} description={(item) => item.area} />
        <Separator />
        <SectionBase<Skill>
          id="skills"
          title={(item) => item.name}
          description={(item) => {
            if (item.description) return item.description;
            if (item.keywords.length > 0) return `${item.keywords.length} keywords`;
          }}
        />
        <Separator />
        <SectionBase<Language> id="languages" title={(item) => item.name} description={(item) => item.description} />
        <Separator />
        <SectionBase<Award> id="awards" title={(item) => item.title} description={(item) => item.awarder} />
        <Separator />
        <SectionBase<Certification>
          id="certifications"
          title={(item) => item.name}
          description={(item) => item.issuer}
        />
        <Separator />
        <SectionBase<Interest>
          id="interests"
          title={(item) => item.name}
          description={(item) => {
            if (item.keywords.length > 0) return `${item.keywords.length} keywords`;
          }}
        />
        <Separator />
        <SectionBase<Project> id="projects" title={(item) => item.name} description={(item) => item.description} />
        <Separator />
        <SectionBase<Publication>
          id="publications"
          title={(item) => item.name}
          description={(item) => item.publisher}
        />
        <Separator />
        <SectionBase<Volunteer>
          id="volunteer"
          title={(item) => item.organization}
          description={(item) => item.position}
        />
        <Separator />
        <SectionBase<Reference> id="references" title={(item) => item.name} description={(item) => item.description} />

        {/* Custom Sections */}
        {Object.values(customSections).map((section) => (
          <Fragment key={section.id}>
            <Separator />
            <SectionBase<CustomSection>
              id={`custom.${section.id}`}
              title={(item) => item.name}
              description={(item) => item.description}
            />
          </Fragment>
        ))}

        <Separator />

        <div className="flex flex-col gap-4">
          <Button size="lg" variant="outline" onClick={addSection}>
            <PlusCircleIcon />
            <span className="ml-2">{t`Add a new section`}</span>
          </Button>

          <div className="grid gap-4 md:grid-cols-2">
            <Button variant="outline" onClick={expandAllSections}>
              {t`Expand All`}
            </Button>
            <Button variant="outline" onClick={collapseAllSections}>
              {t`Collapse All`}
            </Button>
          </div>
        </div>
      </div>
    </ScrollArea>
  );
};

export const LeftSidebar = () => {
  const containterRef = useRef<HTMLDivElement | null>(null);

  return (
    <div className="flex bg-secondary-accent/30">
      <LeftSidebarRail containterRef={containterRef} />
      <LeftSidebarContent containterRef={containterRef} />
    </div>
  );
};
