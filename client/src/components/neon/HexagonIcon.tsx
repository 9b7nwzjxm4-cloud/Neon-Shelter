import { cn } from "@/lib/utils";

interface HexagonIconProps {
  children: React.ReactNode;
  size?: "sm" | "md" | "lg" | "xl";
  active?: boolean;
  className?: string;
  onClick?: () => void;
}

const sizeClasses = {
  sm: "w-10 h-10",
  md: "w-14 h-14",
  lg: "w-16 h-16",
  xl: "w-20 h-20",
};

export function HexagonIcon({
  children,
  size = "md",
  active = false,
  className,
  onClick,
}: HexagonIconProps) {
  return (
    <div
      onClick={onClick}
      className={cn(
        "relative flex items-center justify-center cursor-pointer transition-all duration-300 group",
        sizeClasses[size],
        className
      )}
      data-testid="hexagon-icon"
    >
      {/* Background hexagon */}
      <div
        className={cn(
          "absolute inset-0 hexagon transition-all duration-300",
          active
            ? "bg-gradient-to-br from-neon-blue/30 to-neon-purple/30"
            : "bg-cyber-dark group-hover:bg-cyber-gray"
        )}
      />
      
      {/* Border glow effect */}
      <div
        className={cn(
          "absolute inset-[-2px] hexagon transition-all duration-300 -z-10",
          active
            ? "bg-gradient-to-br from-neon-blue to-neon-purple opacity-100"
            : "bg-gradient-to-br from-neon-blue/30 to-neon-purple/30 opacity-0 group-hover:opacity-100"
        )}
      />

      {/* Inner glow on active */}
      {active && (
        <div className="absolute inset-0 hexagon bg-neon-blue/10 animate-pulse-glow" />
      )}

      {/* Content */}
      <div
        className={cn(
          "relative z-10 flex items-center justify-center text-foreground transition-all duration-200",
          active && "text-neon-blue text-glow-blue",
          !active && "group-hover:text-neon-blue group-hover:scale-105"
        )}
      >
        {children}
      </div>
    </div>
  );
}

interface HexagonAvatarProps {
  src?: string | null;
  alt?: string;
  fallback?: string;
  size?: "sm" | "md" | "lg" | "xl";
  status?: "online" | "away" | "busy" | "offline";
  className?: string;
}

const avatarSizes = {
  sm: "w-8 h-8",
  md: "w-10 h-10",
  lg: "w-12 h-12",
  xl: "w-16 h-16",
};

const statusSizes = {
  sm: "w-2 h-2",
  md: "w-2.5 h-2.5",
  lg: "w-3 h-3",
  xl: "w-4 h-4",
};

export function HexagonAvatar({
  src,
  alt = "Avatar",
  fallback = "?",
  size = "md",
  status,
  className,
}: HexagonAvatarProps) {
  return (
    <div className={cn("relative", avatarSizes[size], className)} data-testid="hexagon-avatar">
      {/* Hexagon container */}
      <div className="absolute inset-0 hexagon overflow-hidden bg-cyber-gray">
        {src ? (
          <img
            src={src}
            alt={alt}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-neon-blue font-display font-bold text-sm">
            {fallback.charAt(0).toUpperCase()}
          </div>
        )}
      </div>

      {/* Hexagon border */}
      <div className="absolute inset-[-1px] hexagon bg-gradient-to-br from-neon-blue/40 to-neon-purple/40 -z-10" />

      {/* Status indicator */}
      {status && (
        <div
          className={cn(
            "absolute -bottom-0.5 -right-0.5 rounded-full border-2 border-cyber-black",
            statusSizes[size],
            status === "online" && "bg-status-online shadow-neon-green",
            status === "away" && "bg-status-away",
            status === "busy" && "bg-status-busy",
            status === "offline" && "bg-status-offline"
          )}
          data-testid={`status-${status}`}
        />
      )}
    </div>
  );
}
