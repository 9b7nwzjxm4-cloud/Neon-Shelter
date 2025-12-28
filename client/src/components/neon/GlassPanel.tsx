import { cn } from "@/lib/utils";

interface GlassPanelProps {
  children: React.ReactNode;
  className?: string;
  variant?: "default" | "dark" | "light";
  glow?: "none" | "blue" | "purple";
  style?: React.CSSProperties;
}

export function GlassPanel({ 
  children, 
  className, 
  variant = "default",
  glow = "none",
  style
}: GlassPanelProps) {
  return (
    <div
      className={cn(
        "rounded-md transition-all duration-300",
        variant === "default" && "glass-panel",
        variant === "dark" && "glass-panel-dark",
        variant === "light" && "bg-glass-light backdrop-blur-xl border border-glass-border",
        glow === "blue" && "shadow-neon-blue",
        glow === "purple" && "shadow-neon-purple",
        className
      )}
      style={style}
    >
      {children}
    </div>
  );
}

interface GlassCardProps {
  children: React.ReactNode;
  className?: string;
  hoverable?: boolean;
}

export function GlassCard({ children, className, hoverable = false }: GlassCardProps) {
  return (
    <div
      className={cn(
        "glass-panel rounded-md p-4",
        hoverable && "hover-elevate cursor-pointer transition-all duration-200",
        className
      )}
    >
      {children}
    </div>
  );
}
