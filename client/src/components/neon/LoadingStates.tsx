import { cn } from "@/lib/utils";
import { GlitchText } from "./GlitchText";
import { HexagonIcon } from "./HexagonIcon";
import { Terminal, AlertTriangle, WifiOff, RefreshCw } from "lucide-react";
import { NeonButton } from "./NeonButton";

interface LoadingScreenProps {
  message?: string;
  className?: string;
}

export function LoadingScreen({ message = "Initializing...", className }: LoadingScreenProps) {
  return (
    <div className={cn("flex flex-col items-center justify-center min-h-screen bg-cyber-black", className)}>
      <div className="relative mb-8">
        {/* Spinning hexagon border */}
        <div className="absolute inset-[-4px] hexagon bg-gradient-to-br from-neon-blue to-neon-purple animate-spin" style={{ animationDuration: "3s" }} />
        <HexagonIcon size="xl" active>
          <Terminal className="w-10 h-10 animate-pulse" />
        </HexagonIcon>
      </div>
      
      <GlitchText variant="blue" as="h2" className="text-xl mb-4">
        NEON_SHELTER
      </GlitchText>
      
      <div className="flex items-center gap-2 text-muted-foreground font-mono text-sm">
        <span className="animate-pulse">{message}</span>
        <span className="animate-blink">_</span>
      </div>

      {/* Loading bar */}
      <div className="mt-8 w-64 h-1 bg-cyber-gray rounded-full overflow-hidden">
        <div className="h-full bg-gradient-to-r from-neon-blue to-neon-purple animate-pulse" style={{ width: "60%" }} />
      </div>
    </div>
  );
}

interface LoadingSpinnerProps {
  size?: "sm" | "md" | "lg";
  className?: string;
}

const spinnerSizes = {
  sm: "w-4 h-4 border-2",
  md: "w-6 h-6 border-2",
  lg: "w-10 h-10 border-3",
};

export function LoadingSpinner({ size = "md", className }: LoadingSpinnerProps) {
  return (
    <div
      className={cn(
        "rounded-full border-neon-blue border-t-transparent animate-spin",
        spinnerSizes[size],
        className
      )}
    />
  );
}

interface ErrorScreenProps {
  title?: string;
  message?: string;
  onRetry?: () => void;
  className?: string;
}

export function ErrorScreen({
  title = "CONNECTION FAILED",
  message = "Unable to establish connection with the network",
  onRetry,
  className,
}: ErrorScreenProps) {
  return (
    <div className={cn("flex flex-col items-center justify-center min-h-screen bg-cyber-black p-4", className)}>
      <div className="relative mb-8">
        <HexagonIcon size="xl">
          <AlertTriangle className="w-10 h-10 text-neon-red" />
        </HexagonIcon>
      </div>
      
      <GlitchText variant="default" as="h2" className="text-xl mb-2 text-neon-red">
        {title}
      </GlitchText>
      
      <p className="text-muted-foreground font-mono text-sm text-center max-w-md mb-8">
        {message}
      </p>

      {onRetry && (
        <NeonButton variant="outline" onClick={onRetry}>
          <RefreshCw className="w-4 h-4 mr-2" />
          Retry Connection
        </NeonButton>
      )}
    </div>
  );
}

interface EmptyStateProps {
  icon?: React.ElementType;
  title: string;
  description?: string;
  action?: {
    label: string;
    onClick: () => void;
  };
  className?: string;
}

export function EmptyState({
  icon: Icon = WifiOff,
  title,
  description,
  action,
  className,
}: EmptyStateProps) {
  return (
    <div className={cn("flex flex-col items-center justify-center p-8 text-center", className)}>
      <div className="w-16 h-16 rounded-md bg-glass flex items-center justify-center mb-4">
        <Icon className="w-8 h-8 text-muted-foreground" />
      </div>
      
      <GlitchText variant="default" as="h3" className="text-lg mb-2">
        {title}
      </GlitchText>
      
      {description && (
        <p className="text-muted-foreground font-mono text-sm max-w-sm mb-6">
          {description}
        </p>
      )}

      {action && (
        <NeonButton variant="outline" onClick={action.onClick}>
          {action.label}
        </NeonButton>
      )}
    </div>
  );
}

interface SkeletonProps {
  className?: string;
}

export function Skeleton({ className }: SkeletonProps) {
  return (
    <div
      className={cn(
        "bg-gradient-to-r from-cyber-gray via-cyber-dark to-cyber-gray bg-[length:200%_100%] animate-pulse rounded-md",
        className
      )}
    />
  );
}

export function HubSkeleton() {
  return (
    <div className="flex flex-col items-center gap-3 p-2">
      {[1, 2, 3].map((i) => (
        <div key={i} className="w-14 h-14 hexagon bg-cyber-gray animate-pulse" />
      ))}
    </div>
  );
}

export function NodeListSkeleton() {
  return (
    <div className="p-4 space-y-4">
      <Skeleton className="h-12 w-full" />
      <div className="space-y-2">
        {[1, 2, 3, 4, 5].map((i) => (
          <Skeleton key={i} className="h-8 w-full" />
        ))}
      </div>
    </div>
  );
}

export function PulseSkeleton() {
  return (
    <div className="flex gap-3 p-2">
      <div className="w-10 h-10 hexagon bg-cyber-gray animate-pulse shrink-0" />
      <div className="flex-1 space-y-2">
        <Skeleton className="h-4 w-32" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-2/3" />
      </div>
    </div>
  );
}
