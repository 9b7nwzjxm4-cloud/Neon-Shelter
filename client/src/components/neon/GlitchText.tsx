import { cn } from "@/lib/utils";

interface GlitchTextProps {
  children: React.ReactNode;
  className?: string;
  variant?: "blue" | "purple" | "default";
  as?: "h1" | "h2" | "h3" | "h4" | "p" | "span";
  glitchOnHover?: boolean;
}

export function GlitchText({
  children,
  className,
  variant = "blue",
  as: Component = "span",
  glitchOnHover = true,
}: GlitchTextProps) {
  return (
    <Component
      className={cn(
        "font-display tracking-wider transition-all duration-200",
        variant === "blue" && "text-neon-blue text-glow-blue",
        variant === "purple" && "text-neon-purple text-glow-purple",
        variant === "default" && "text-foreground",
        glitchOnHover && "glitch-text-hover",
        className
      )}
      data-testid="glitch-text"
    >
      {children}
    </Component>
  );
}

interface TerminalTextProps {
  children: React.ReactNode;
  className?: string;
  prefix?: string;
  typing?: boolean;
}

export function TerminalText({
  children,
  className,
  prefix = ">",
  typing = false,
}: TerminalTextProps) {
  return (
    <div className={cn("font-terminal text-sm flex items-center gap-2", className)} data-testid="terminal-text">
      <span className="text-neon-blue">{prefix}</span>
      <span className={cn(typing && "animate-typing overflow-hidden whitespace-nowrap")}>
        {children}
      </span>
      {typing && <span className="animate-blink text-neon-blue">_</span>}
    </div>
  );
}

interface NeonBadgeProps {
  children: React.ReactNode;
  variant?: "blue" | "purple" | "green" | "red" | "amber";
  size?: "sm" | "md";
  className?: string;
}

const badgeColors = {
  blue: "bg-neon-blue/20 text-neon-blue border-neon-blue/30",
  purple: "bg-neon-purple/20 text-neon-purple border-neon-purple/30",
  green: "bg-neon-green/20 text-neon-green border-neon-green/30",
  red: "bg-neon-red/20 text-neon-red border-neon-red/30",
  amber: "bg-neon-amber/20 text-neon-amber border-neon-amber/30",
};

export function NeonBadge({
  children,
  variant = "blue",
  size = "sm",
  className,
}: NeonBadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-sm border font-mono",
        size === "sm" && "px-1.5 py-0.5 text-xs",
        size === "md" && "px-2 py-1 text-sm",
        badgeColors[variant],
        className
      )}
      data-testid="neon-badge"
    >
      {children}
    </span>
  );
}
