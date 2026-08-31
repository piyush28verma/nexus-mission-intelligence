import { ReactNode } from "react";

type BadgeVariant = "default" | "success" | "warning" | "danger" | "info" | "purple";

const VARIANT_STYLES: Record<BadgeVariant, string> = {
  default: "bg-[#1b2d4a]/50 text-[#7dd3fc]/80 border-[#1b2d4a]/60",
  success: "bg-[#34d399]/8 text-[#34d399] border-[#34d399]/15",
  warning: "bg-[#fbbf24]/8 text-[#fbbf24] border-[#fbbf24]/15",
  danger:  "bg-[#f87171]/8 text-[#f87171] border-[#f87171]/15",
  info:    "bg-[#38bdf8]/8 text-[#38bdf8] border-[#38bdf8]/15",
  purple:  "bg-[#a78bfa]/8 text-[#a78bfa] border-[#a78bfa]/15",
};

interface BadgeProps {
  children: ReactNode;
  variant?: BadgeVariant;
  pulse?: boolean;
  className?: string;
}

export default function Badge({ children, variant = "default", pulse = false, className = "" }: BadgeProps) {
  return (
    <span
      className={`
        inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5
        text-[10px] font-semibold uppercase tracking-wider leading-none
        ${VARIANT_STYLES[variant]}
        ${className}
      `}
    >
      {pulse && (
        <span className="relative flex h-1.5 w-1.5 flex-shrink-0">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-current opacity-40" />
          <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-current" />
        </span>
      )}
      {children}
    </span>
  );
}
