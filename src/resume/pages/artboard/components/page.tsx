import { Trans } from "@lingui/macro";
import { useTheme } from "@/resume/vendor/hooks";
import { cn, pageSizeMap } from "@/resume/vendor/utils";
import type { CSSProperties } from "react";
import { useMemo } from "react";

import { useArtboardStore } from "../store";

type Props = {
  mode?: "preview" | "builder";
  pageNumber: number;
  children: React.ReactNode;
};

export const MM_TO_PX = 3.78;

const hexToHslTriplet = (hex: string): string | null => {
  // Converts "#rrggbb" -> "h s% l%" (space-separated) for Tailwind HSL variables.
  if (!hex || typeof hex !== "string") return null;
  const normalized = hex.trim();
  if (!/^#([0-9a-fA-F]{6})$/.test(normalized)) return null;

  const r = Number.parseInt(normalized.slice(1, 3), 16) / 255;
  const g = Number.parseInt(normalized.slice(3, 5), 16) / 255;
  const b = Number.parseInt(normalized.slice(5, 7), 16) / 255;

  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const delta = max - min;

  let h = 0;
  if (delta !== 0) {
    if (max === r) h = ((g - b) / delta) % 6;
    else if (max === g) h = (b - r) / delta + 2;
    else h = (r - g) / delta + 4;
    h *= 60;
    if (h < 0) h += 360;
  }

  const l = (max + min) / 2;
  const s = delta === 0 ? 0 : delta / (1 - Math.abs(2 * l - 1));

  const hRounded = Math.round(h * 10) / 10;
  const sPct = Math.round(s * 1000) / 10;
  const lPct = Math.round(l * 1000) / 10;

  return `${hRounded} ${sPct}% ${lPct}%`;
};

export const Page = ({ mode = "preview", pageNumber, children }: Props) => {
  const { isDarkMode } = useTheme();

  const page = useArtboardStore((state) => state.resume?.metadata.page);
  const fontFamily = useArtboardStore((state) => state.resume?.metadata.typography.font.family);
  const theme = useArtboardStore((state) => state.resume?.metadata.theme);

  if (!page) return null;

  // Map resume theme colors (hex) to Tailwind theme tokens used by templates (`bg-background`, `text-foreground`, `text-primary`).
  const paperThemeVars = useMemo(() => {
    if (!theme) return undefined;
    const bg = hexToHslTriplet(theme.background);
    const fg = hexToHslTriplet(theme.text);
    const primary = hexToHslTriplet(theme.primary);

    return {
      ...(bg ? ({ ["--background"]: bg } as CSSProperties) : {}),
      ...(fg ? ({ ["--foreground"]: fg } as CSSProperties) : {}),
      ...(primary ? ({ ["--primary"]: primary } as CSSProperties) : {}),
    } as CSSProperties;
  }, [theme?.background, theme?.text, theme?.primary]);

  return (
    <div
      data-page={pageNumber}
      className={cn("relative bg-background text-foreground", mode === "builder" && "shadow-2xl")}
      style={{
        ...(paperThemeVars ?? {}),
        fontFamily,
        width: `${pageSizeMap[page.format].width * MM_TO_PX}px`,
        minHeight: `${pageSizeMap[page.format].height * MM_TO_PX}px`,
      }}
    >
      {children}

      {page.options.breakLine && (
        <div
          className="absolute inset-x-0 border-b border-dashed"
          style={{
            top: `${pageSizeMap[page.format].height * MM_TO_PX}px`,
          }}
        />
      )}
    </div>
  );
};


