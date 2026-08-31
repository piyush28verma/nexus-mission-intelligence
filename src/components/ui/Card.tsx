import { ReactNode } from "react";

interface CardProps {
  children: ReactNode;
  className?: string;
  hover?: boolean;
  glow?: boolean;
  accent?: string;
}

export default function Card({ children, className = "", hover = true, glow = false, accent }: CardProps) {
  return (
    <div
      className={`
        glass-card p-5 relative overflow-hidden
        transition-all duration-300 ease-out
        ${hover ? "hover:border-[#38bdf8]/25 hover:shadow-[0_0_30px_rgba(56,189,248,0.06)]" : ""}
        ${glow ? "shadow-[0_0_20px_rgba(56,189,248,0.1)] border-[#38bdf8]/15" : ""}
        ${className}
      `}
    >
      {accent && (
        <div
          className="absolute top-0 left-0 right-0 h-[2px] opacity-80"
          style={{ background: `linear-gradient(90deg, transparent, ${accent}, transparent)` }}
        />
      )}
      <div className="relative z-10">{children}</div>
    </div>
  );
}

export function CardHeader({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`flex items-center justify-between mb-4 ${className}`}>{children}</div>;
}

export function CardTitle({ children, icon, className = "" }: { children: ReactNode; icon?: ReactNode; className?: string }) {
  return (
    <h3 className={`flex items-center gap-2 text-sm font-semibold text-[#e0f2fe] ${className}`}>
      {icon && <span className="text-[#38bdf8]">{icon}</span>}
      {children}
    </h3>
  );
}

export function StatValue({ value, label, trend, unit }: { value: string | number; label: string; trend?: "up" | "down" | "flat"; unit?: string }) {
  const trendColor = trend === "up" ? "text-[#f87171]" : trend === "down" ? "text-[#34d399]" : "text-[#475569]";
  const trendIcon = trend === "up" ? "↑" : trend === "down" ? "↓" : "→";
  return (
    <div>
      <div className="flex items-baseline gap-1.5">
        <span className="text-2xl font-bold text-[#e0f2fe] tabular-nums tracking-tight">{value}</span>
        {unit && <span className="text-xs text-[#475569] font-medium">{unit}</span>}
        {trend && <span className={`text-xs ${trendColor} ml-0.5 font-medium`}>{trendIcon}</span>}
      </div>
      <p className="text-xs text-[#475569] mt-1">{label}</p>
    </div>
  );
}
