import { PaletteIcon, PencilSimpleIcon } from "@phosphor-icons/react";
import { useBreakpoint } from "@/resume/vendor/hooks";
import {
  Panel,
  PanelGroup,
  PanelResizeHandle,
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  ToggleGroup,
  ToggleGroupItem,
  VisuallyHidden,
} from "@/resume/vendor/ui";
import { cn } from "@/resume/vendor/utils";
import { useRef } from "react";
import { Outlet } from "react-router";

import { useBuilderStore } from "@/resume/stores/builder";

import { BuilderHeader } from "./_components/header";
import { BuilderToolbar } from "./_components/toolbar";
import { AiChatPanel } from "./_components/ai-chat";
import { LeftSidebarContent } from "./sidebars/left";
import { RightSidebar } from "./sidebars/right";

const onOpenAutoFocus = (event: Event) => {
  event.preventDefault();
};

const OutletSlot = () => (
  <>
    <BuilderHeader />

    <div className="absolute inset-0">
      <Outlet />
    </div>

    <BuilderToolbar />
  </>
);

export const BuilderLayout = () => {
  const { isDesktop } = useBreakpoint();

  const sheet = useBuilderStore((state) => state.sheet);
  const editorMode = useBuilderStore((state) => state.editor.mode);
  const setEditorMode = useBuilderStore((state) => state.editor.setMode);

  const leftSetSize = useBuilderStore((state) => state.panel.left.setSize);
  const rightSetSize = useBuilderStore((state) => state.panel.right.setSize);

  const leftHandle = useBuilderStore((state) => state.panel.left.handle);
  const rightHandle = useBuilderStore((state) => state.panel.right.handle);

  const rightContentRef = useRef<HTMLDivElement | null>(null);

  if (isDesktop) {
    return (
      <div className="rr-gradient relative isolate size-full overflow-hidden">
        <PanelGroup direction="horizontal">
          {/* Left: AI chat panel (same size constraints as right panel) */}
          <Panel
            minSize={25}
            maxSize={45}
            defaultSize={30}
            className={cn(
              "relative z-10 border-r border-white/10",
              !leftHandle.isDragging && "transition-[flex]",
            )}
            style={{
              background:
                "linear-gradient(145deg, rgba(253, 248, 240, 0.95) 0%, rgba(250, 176, 115, 0.25) 40%, rgba(245, 195, 105, 0.2) 100%)",
              borderTop: "1px solid rgba(255, 255, 255, 0.8)",
              borderLeft: "1px solid rgba(255, 255, 255, 0.6)",
              borderRight: "1px solid rgba(255, 255, 255, 0.15)",
              borderBottom: "1px solid rgba(255, 255, 255, 0.15)",
              boxShadow: "0 16px 40px rgba(0, 0, 0, 0.25)",
              backdropFilter: "blur(32px) saturate(140%)",
              WebkitBackdropFilter: "blur(32px) saturate(140%)",
            }}
            onResize={leftSetSize}
          >
            <div className="bg-secondary-accent/25">
              <AiChatPanel />
            </div>
          </Panel>

          <PanelResizeHandle isDragging={leftHandle.isDragging} onDragging={leftHandle.setDragging} />

          <Panel>
            <OutletSlot />
          </Panel>
          <PanelResizeHandle
            isDragging={rightHandle.isDragging}
            onDragging={rightHandle.setDragging}
          />
          <Panel
            minSize={25}
            maxSize={45}
            defaultSize={30}
            className={cn(
              "relative z-10 border-l border-white/10",
              !rightHandle.isDragging && "transition-[flex]",
            )}
            style={{
              background:
                "linear-gradient(215deg, rgba(253, 248, 240, 0.95) 0%, rgba(250, 176, 115, 0.25) 40%, rgba(245, 195, 105, 0.2) 100%)",
              borderTop: "1px solid rgba(255, 255, 255, 0.8)",
              borderRight: "1px solid rgba(255, 255, 255, 0.6)",
              borderLeft: "1px solid rgba(255, 255, 255, 0.15)",
              borderBottom: "1px solid rgba(255, 255, 255, 0.15)",
              boxShadow: "0 16px 40px rgba(0, 0, 0, 0.25)",
              backdropFilter: "blur(32px) saturate(140%)",
              WebkitBackdropFilter: "blur(32px) saturate(140%)",
            }}
            onResize={rightSetSize}
          >
            {/* Right panel: offset content under the fixed app header (h-16) */}
            <div className="flex h-screen flex-col bg-secondary-accent/25 pt-16">
              {/* Toggle moved to the right sidebar (no left rail at all) */}
              <div className="sticky top-0 z-20 border-b border-white/10 bg-secondary-accent/25 px-4 py-3">
                <ToggleGroup
                  type="single"
                  value={editorMode}
                  onValueChange={(value) => {
                    if (value === "content" || value === "format") setEditorMode(value);
                  }}
                  className="mx-auto flex w-fit flex-row gap-2 rounded-full border-2 border-white/10 bg-white/5 p-2 shadow-lg backdrop-blur-sm"
                >
                  <ToggleGroupItem
                    value="content"
                    className="flex h-auto w-auto items-center gap-2 whitespace-nowrap !rounded-full border-2 border-white/20 bg-white/10 px-4 py-2.5 text-sm font-medium leading-none shadow-md transition-all hover:bg-white/20 data-[state=on]:border-white/60 data-[state=on]:bg-white/40 data-[state=on]:shadow-xl data-[state=on]:ring-2 data-[state=on]:ring-white/30"
                  >
                    <PencilSimpleIcon size={16} weight="duotone" />
                    Edit Content
                  </ToggleGroupItem>
                  <ToggleGroupItem
                    value="format"
                    className="flex h-auto w-auto items-center gap-2 whitespace-nowrap !rounded-full border-2 border-white/20 bg-white/10 px-4 py-2.5 text-sm font-medium leading-none shadow-md transition-all hover:bg-white/20 data-[state=on]:border-white/60 data-[state=on]:bg-white/40 data-[state=on]:shadow-xl data-[state=on]:ring-2 data-[state=on]:ring-white/30"
                  >
                    <PaletteIcon size={16} weight="duotone" />
                    Edit Format
                  </ToggleGroupItem>
                </ToggleGroup>
              </div>

              <div className="min-h-0 flex-1">
                {editorMode === "content" ? (
                  <LeftSidebarContent containterRef={rightContentRef} scrollAreaClassName="h-full" />
                ) : (
                  <RightSidebar scrollAreaClassName="h-full" />
                )}
              </div>
            </div>
          </Panel>
        </PanelGroup>
      </div>
    );
  }

  return (
    <div className="rr-gradient relative isolate">
      <Sheet open={sheet.left.open} onOpenChange={sheet.left.setOpen}>
        <VisuallyHidden>
          <SheetHeader>
            <SheetTitle />
            <SheetDescription />
          </SheetHeader>
        </VisuallyHidden>

        <SheetContent
          side="left"
          showClose={false}
          className="top-16 p-0 sm:max-w-xl"
          onOpenAutoFocus={onOpenAutoFocus}
        >
          {/* Mobile: keep existing content editor on left sheet */}
          <div className="flex bg-secondary-accent/25">
            <LeftSidebarContent containterRef={rightContentRef} scrollAreaClassName="h-full" />
          </div>
        </SheetContent>
      </Sheet>

      <OutletSlot />

      <Sheet open={sheet.right.open} onOpenChange={sheet.right.setOpen}>
        <SheetContent
          side="right"
          showClose={false}
          className="top-16 p-0 sm:max-w-xl"
          onOpenAutoFocus={onOpenAutoFocus}
        >
          <VisuallyHidden>
            <SheetHeader>
              <SheetTitle />
              <SheetDescription />
            </SheetHeader>
          </VisuallyHidden>

          <RightSidebar scrollAreaClassName="h-full" />
        </SheetContent>
      </Sheet>
    </div>
  );
};
