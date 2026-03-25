import type { SectionKey } from "@/resume/vendor/schema";
import { isEmptyString } from "@/resume/vendor/utils";
import { sanitize } from "@/resume/vendor/utils";
import { Fragment } from "react";

import { Picture } from "../components/picture";
import { useArtboardStore } from "../store";
import type { TemplateProps } from "./types";

const Header = () => {
  const basics = useArtboardStore((state) => state.resume?.basics);

  if (!basics) return null;

  return (
    <div className="flex items-center gap-x-6 border-b border-primary/60 pb-5">
      <Picture className="shrink-0" />

      <div className="min-w-0">
        <div className="truncate text-2xl font-bold">{basics.name}</div>
        {!isEmptyString(basics.headline) && <div className="truncate text-base">{basics.headline}</div>}

        <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm opacity-90">
          {!isEmptyString(basics.email) && (
            <div className="flex items-center gap-x-1.5">
              <i className="ph ph-bold ph-at text-primary" />
              <span>{basics.email}</span>
            </div>
          )}
          {!isEmptyString(basics.phone) && (
            <div className="flex items-center gap-x-1.5">
              <i className="ph ph-bold ph-phone text-primary" />
              <span>{basics.phone}</span>
            </div>
          )}
          {!isEmptyString(basics.location) && (
            <div className="flex items-center gap-x-1.5">
              <i className="ph ph-bold ph-map-pin text-primary" />
              <span>{basics.location}</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

const Summary = () => {
  const section = useArtboardStore((state) => state.resume?.sections.summary);

  if (!section?.visible || isEmptyString(section.content)) return null;

  return (
    <section id={section.id} className="space-y-2">
      <h4 className="font-bold text-primary">{section.name}</h4>
      <div
        dangerouslySetInnerHTML={{ __html: sanitize(section.content) }}
        style={{ columns: section.columns }}
        className="wysiwyg"
      />
    </section>
  );
};

const mapSectionToComponent = (section: SectionKey) => {
  switch (section) {
    case "summary": {
      return <Summary />;
    }
    default: {
      return null;
    }
  }
};

export const DefaultTemplate = ({ columns, isFirstPage = false }: TemplateProps) => {
  const layout = columns.flat();

  return (
    <div className="space-y-5 p-custom">
      {isFirstPage && <Header />}

      {layout.map((section) => (
        <Fragment key={section}>{mapSectionToComponent(section)}</Fragment>
      ))}
    </div>
  );
};


