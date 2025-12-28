import { cn } from "@/lib/utils";
import { HexagonIcon } from "./HexagonIcon";
import { GlassPanel } from "./GlassPanel";
import { Plus, Settings, Home } from "lucide-react";
import type { Hub } from "@shared/schema";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";

interface HubSelectorProps {
  hubs: Hub[];
  activeHubId: string | null;
  onSelectHub: (hubId: string) => void;
  onCreateHub: () => void;
  onSettings: () => void;
  className?: string;
}

export function HubSelector({
  hubs,
  activeHubId,
  onSelectHub,
  onCreateHub,
  onSettings,
  className,
}: HubSelectorProps) {
  return (
    <div
      className={cn(
        "flex flex-col items-center py-4 px-2 gap-3 h-full bg-cyber-black border-r border-border/50",
        className
      )}
      data-testid="hub-selector"
    >
      {/* Home button */}
      <Tooltip>
        <TooltipTrigger asChild>
          <div data-testid="button-home-hub">
            <HexagonIcon
              size="lg"
              active={activeHubId === null}
              onClick={() => onSelectHub("")}
            >
              <Home className="w-5 h-5" />
            </HexagonIcon>
          </div>
        </TooltipTrigger>
        <TooltipContent side="right" className="glass-panel border-neon-blue/30">
          <p className="font-mono text-sm">Home Base</p>
        </TooltipContent>
      </Tooltip>

      {/* Divider */}
      <div className="w-8 h-px bg-gradient-to-r from-transparent via-neon-blue/50 to-transparent" />

      {/* Hub list */}
      <div className="flex-1 overflow-y-auto flex flex-col gap-3 scrollbar-thin" data-testid="hub-list">
        {hubs.map((hub, index) => (
          <Tooltip key={hub.id}>
            <TooltipTrigger asChild>
              <div
                className="animate-fade-in"
                style={{ animationDelay: `${index * 50}ms` }}
                data-testid={`button-hub-${hub.id}`}
              >
                <HexagonIcon
                  size="lg"
                  active={activeHubId === hub.id}
                  onClick={() => onSelectHub(hub.id)}
                >
                  {hub.iconUrl ? (
                    <img
                      src={hub.iconUrl}
                      alt={hub.name}
                      className="w-8 h-8 object-cover hexagon"
                    />
                  ) : (
                    <span className="font-display font-bold text-lg">
                      {hub.name.charAt(0).toUpperCase()}
                    </span>
                  )}
                </HexagonIcon>
              </div>
            </TooltipTrigger>
            <TooltipContent side="right" className="glass-panel border-neon-blue/30">
              <p className="font-mono text-sm text-neon-blue">{hub.name}</p>
              {hub.description && (
                <p className="font-mono text-xs text-muted-foreground mt-1">
                  {hub.description}
                </p>
              )}
            </TooltipContent>
          </Tooltip>
        ))}
      </div>

      {/* Divider */}
      <div className="w-8 h-px bg-gradient-to-r from-transparent via-neon-purple/50 to-transparent" />

      {/* Create hub button */}
      <Tooltip>
        <TooltipTrigger asChild>
          <div data-testid="button-create-hub">
            <HexagonIcon size="lg" onClick={onCreateHub}>
              <Plus className="w-5 h-5" />
            </HexagonIcon>
          </div>
        </TooltipTrigger>
        <TooltipContent side="right" className="glass-panel border-neon-purple/30">
          <p className="font-mono text-sm">Create New Hub</p>
        </TooltipContent>
      </Tooltip>

      {/* Settings button */}
      <Tooltip>
        <TooltipTrigger asChild>
          <div data-testid="button-settings">
            <HexagonIcon size="md" onClick={onSettings}>
              <Settings className="w-4 h-4" />
            </HexagonIcon>
          </div>
        </TooltipTrigger>
        <TooltipContent side="right" className="glass-panel border-neon-blue/30">
          <p className="font-mono text-sm">Settings</p>
        </TooltipContent>
      </Tooltip>
    </div>
  );
}
