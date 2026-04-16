"use client";

import type { ConnectorState } from "./CreateEventForm";

interface ServiceConnectorProps {
  state: ConnectorState;
}

function dotClasses(state: ConnectorState) {
  if (state === "sending") return "h-1.5 w-1.5 rounded-full bg-primary animate-bounce";
  if (state === "success") return "h-1.5 w-1.5 rounded-full bg-status-live transition-colors duration-300";
  return "h-1 w-1 rounded-full bg-border transition-colors duration-300";
}

function labelClasses(state: ConnectorState) {
  if (state === "sending") return "text-[10px] tracking-widest transition-colors duration-300 text-primary font-medium";
  if (state === "success") return "text-[10px] tracking-widest transition-colors duration-300 text-status-live font-medium";
  return "text-[10px] tracking-widest transition-colors duration-300 text-muted-foreground/50";
}

function Dots({ state, direction }: { state: ConnectorState; direction: "vertical" | "horizontal" }) {
  const containerClass = direction === "vertical"
    ? "flex flex-col items-center gap-1"
    : "flex items-center gap-1";

  return (
    <div className={containerClass}>
      {[0, 1, 2].map((i) => (
        <div
          key={i}
          className={dotClasses(state)}
          style={
            state === "sending"
              ? { animationDelay: `${i * 150}ms`, animationDuration: "600ms" }
              : undefined
          }
        />
      ))}
    </div>
  );
}

export function ServiceConnector({ state }: ServiceConnectorProps) {
  return (
    <>
      {/* Desktop: vertical connector */}
      <div className="hidden lg:flex flex-col items-center justify-center gap-1.5 px-3">
        <Dots state={state} direction="vertical" />
        <span
          className={labelClasses(state)}
          style={{ writingMode: "vertical-rl", textOrientation: "mixed" }}
        >
          event-log-service
        </span>
        <Dots state={state} direction="vertical" />
      </div>

      {/* Mobile: horizontal connector */}
      <div className="flex lg:hidden items-center justify-center gap-2 py-2">
        <Dots state={state} direction="horizontal" />
        <span className={labelClasses(state)}>
          event-log-service
        </span>
        <Dots state={state} direction="horizontal" />
      </div>
    </>
  );
}
