import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { forwardRef } from "react";

interface NeonButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "ghost" | "outline" | "danger";
  size?: "sm" | "md" | "lg" | "icon";
  glow?: boolean;
  children: React.ReactNode;
}

const variantClasses = {
  primary: "bg-neon-blue text-cyber-black hover:bg-neon-blue/90 border-neon-blue",
  secondary: "bg-neon-purple text-white hover:bg-neon-purple/90 border-neon-purple",
  ghost: "bg-transparent hover:bg-glass-light text-foreground border-transparent",
  outline: "bg-transparent border-neon-blue/50 text-neon-blue hover:bg-neon-blue/10",
  danger: "bg-neon-red text-white hover:bg-neon-red/90 border-neon-red",
};

const sizeClasses = {
  sm: "h-8 px-3 text-xs",
  md: "h-9 px-4 text-sm",
  lg: "h-10 px-6 text-base",
  icon: "h-9 w-9 p-0",
};

export const NeonButton = forwardRef<HTMLButtonElement, NeonButtonProps>(
  ({ variant = "primary", size = "md", glow = false, className, children, ...props }, ref) => {
    return (
      <button
        ref={ref}
        className={cn(
          "inline-flex items-center justify-center gap-2 rounded-md font-mono font-medium transition-all duration-200 border",
          "focus:outline-none focus:ring-2 focus:ring-neon-blue focus:ring-offset-2 focus:ring-offset-cyber-black",
          "disabled:opacity-50 disabled:cursor-not-allowed",
          "glitch-hover",
          variantClasses[variant],
          sizeClasses[size],
          glow && variant === "primary" && "shadow-neon-blue",
          glow && variant === "secondary" && "shadow-neon-purple",
          className
        )}
        data-testid="neon-button"
        {...props}
      >
        {children}
      </button>
    );
  }
);

NeonButton.displayName = "NeonButton";

interface HexButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  children: React.ReactNode;
  active?: boolean;
}

export const HexButton = forwardRef<HTMLButtonElement, HexButtonProps>(
  ({ children, active = false, className, ...props }, ref) => {
    return (
      <button
        ref={ref}
        className={cn(
          "relative px-4 py-2 font-mono text-sm transition-all duration-300",
          "before:absolute before:inset-0 before:hexagon before:transition-all before:duration-300",
          active
            ? "before:bg-gradient-to-br before:from-neon-blue/30 before:to-neon-purple/30 text-neon-blue"
            : "before:bg-cyber-dark hover:before:bg-cyber-gray text-foreground hover:text-neon-blue",
          "focus:outline-none",
          className
        )}
        data-testid="hex-button"
        {...props}
      >
        <span className="relative z-10">{children}</span>
      </button>
    );
  }
);

HexButton.displayName = "HexButton";
