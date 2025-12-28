import { cn } from "@/lib/utils";
import { GlassPanel } from "./GlassPanel";
import { GlitchText, NeonBadge } from "./GlitchText";
import { HexagonAvatar } from "./HexagonIcon";
import { Hash, Volume2, Image, ChevronDown, Plus, Settings, Users } from "lucide-react";
import type { Node, Hub, User } from "@shared/schema";
import { NeonButton } from "./NeonButton";
import { useState } from "react";

interface NodeListProps {
  hub: Hub | null;
  nodes: Node[];
  activeNodeId: string | null;
  onSelectNode: (nodeId: string) => void;
  onCreateNode: () => void;
  onHubSettings: () => void;
  currentUser: User | null;
  memberCount?: number;
  className?: string;
}

const nodeTypeIcons = {
  text: Hash,
  voice: Volume2,
  media: Image,
};

export function NodeList({
  hub,
  nodes,
  activeNodeId,
  onSelectNode,
  onCreateNode,
  onHubSettings,
  currentUser,
  memberCount = 0,
  className,
}: NodeListProps) {
  const [isCollapsed, setIsCollapsed] = useState(false);

  if (!hub) {
    return (
      <div className={cn("flex flex-col h-full bg-sidebar border-r border-border/50 p-4", className)}>
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <GlitchText variant="blue" as="h3" className="text-lg mb-2">
              NEON_SHELTER
            </GlitchText>
            <p className="text-muted-foreground text-sm font-mono">
              Select a Hub to begin
            </p>
          </div>
        </div>
      </div>
    );
  }

  // Group nodes by type
  const textNodes = nodes.filter((n) => n.type === "text");
  const voiceNodes = nodes.filter((n) => n.type === "voice");
  const mediaNodes = nodes.filter((n) => n.type === "media");

  return (
    <div
      className={cn("flex flex-col h-full bg-sidebar border-r border-border/50", className)}
      data-testid="node-list"
    >
      {/* Hub header */}
      <div
        className="p-4 border-b border-border/50 cursor-pointer hover-elevate"
        onClick={onHubSettings}
        data-testid="hub-header"
      >
        <div className="flex items-center justify-between gap-2">
          <div className="flex-1 min-w-0">
            <GlitchText variant="blue" as="h2" className="text-base truncate">
              {hub.name}
            </GlitchText>
            {hub.description && (
              <p className="text-xs text-muted-foreground truncate mt-0.5">
                {hub.description}
              </p>
            )}
          </div>
          <ChevronDown className="w-4 h-4 text-muted-foreground shrink-0" />
        </div>
        <div className="flex items-center gap-2 mt-2">
          <NeonBadge variant="blue" size="sm">
            <Users className="w-3 h-3 mr-1" />
            {memberCount}
          </NeonBadge>
        </div>
      </div>

      {/* Nodes list */}
      <div className="flex-1 overflow-y-auto p-2">
        {/* Text Nodes */}
        {textNodes.length > 0 && (
          <NodeCategory
            title="Text Nodes"
            nodes={textNodes}
            activeNodeId={activeNodeId}
            onSelectNode={onSelectNode}
            onCreateNode={onCreateNode}
            isCollapsed={isCollapsed}
            onToggleCollapse={() => setIsCollapsed(!isCollapsed)}
          />
        )}

        {/* Voice Nodes */}
        {voiceNodes.length > 0 && (
          <NodeCategory
            title="Voice Nodes"
            nodes={voiceNodes}
            activeNodeId={activeNodeId}
            onSelectNode={onSelectNode}
            type="voice"
          />
        )}

        {/* Media Nodes */}
        {mediaNodes.length > 0 && (
          <NodeCategory
            title="Media Nodes"
            nodes={mediaNodes}
            activeNodeId={activeNodeId}
            onSelectNode={onSelectNode}
            type="media"
          />
        )}

        {/* Empty state */}
        {nodes.length === 0 && (
          <div className="flex flex-col items-center justify-center py-8">
            <p className="text-muted-foreground text-sm font-mono mb-3">
              No nodes yet
            </p>
            <NeonButton variant="outline" size="sm" onClick={onCreateNode}>
              <Plus className="w-4 h-4 mr-1" />
              Create Node
            </NeonButton>
          </div>
        )}
      </div>

      {/* User panel */}
      {currentUser && (
        <div className="p-3 border-t border-border/50 glass-panel-dark">
          <div className="flex items-center gap-3">
            <HexagonAvatar
              src={currentUser.avatarUrl}
              fallback={currentUser.displayName}
              size="md"
              status={currentUser.status as "online" | "away" | "busy" | "offline"}
            />
            <div className="flex-1 min-w-0">
              <p className="font-mono text-sm text-neon-blue truncate">
                {currentUser.displayName}
              </p>
              <p className="text-xs text-muted-foreground truncate">
                @{currentUser.username}
              </p>
            </div>
            <NeonButton
              variant="ghost"
              size="icon"
              onClick={() => {}}
              data-testid="button-user-settings"
            >
              <Settings className="w-4 h-4" />
            </NeonButton>
          </div>
        </div>
      )}
    </div>
  );
}

interface NodeCategoryProps {
  title: string;
  nodes: Node[];
  activeNodeId: string | null;
  onSelectNode: (nodeId: string) => void;
  onCreateNode?: () => void;
  type?: "text" | "voice" | "media";
  isCollapsed?: boolean;
  onToggleCollapse?: () => void;
}

function NodeCategory({
  title,
  nodes,
  activeNodeId,
  onSelectNode,
  onCreateNode,
  type = "text",
  isCollapsed = false,
  onToggleCollapse,
}: NodeCategoryProps) {
  const Icon = nodeTypeIcons[type];

  return (
    <div className="mb-4" data-testid={`node-category-${type}`}>
      <div
        className="flex items-center justify-between px-2 py-1 cursor-pointer group"
        onClick={onToggleCollapse}
      >
        <span className="text-xs font-mono uppercase tracking-wider text-muted-foreground group-hover:text-foreground transition-colors">
          {title}
        </span>
        <div className="flex items-center gap-1">
          {onCreateNode && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                onCreateNode();
              }}
              className="opacity-0 group-hover:opacity-100 text-muted-foreground hover:text-neon-blue transition-all"
              data-testid="button-create-node"
            >
              <Plus className="w-4 h-4" />
            </button>
          )}
          <ChevronDown
            className={cn(
              "w-3 h-3 text-muted-foreground transition-transform",
              isCollapsed && "-rotate-90"
            )}
          />
        </div>
      </div>

      {!isCollapsed && (
        <div className="mt-1 space-y-0.5">
          {nodes.map((node, index) => (
            <NodeItem
              key={node.id}
              node={node}
              isActive={activeNodeId === node.id}
              onClick={() => onSelectNode(node.id)}
              index={index}
            />
          ))}
        </div>
      )}
    </div>
  );
}

interface NodeItemProps {
  node: Node;
  isActive: boolean;
  onClick: () => void;
  index: number;
}

function NodeItem({ node, isActive, onClick, index }: NodeItemProps) {
  const Icon = nodeTypeIcons[node.type as keyof typeof nodeTypeIcons] || Hash;

  return (
    <button
      onClick={onClick}
      className={cn(
        "w-full flex items-center gap-2 px-2 py-1.5 rounded-md text-left transition-all duration-200 font-mono text-sm group animate-slide-in-left",
        isActive
          ? "bg-neon-blue/15 text-neon-blue border-l-2 border-neon-blue"
          : "text-muted-foreground hover:text-foreground hover:bg-glass-light"
      )}
      style={{ animationDelay: `${index * 30}ms` }}
      data-testid={`node-item-${node.id}`}
    >
      <Icon className={cn("w-4 h-4 shrink-0", isActive && "text-neon-blue")} />
      <span className="truncate">{node.name}</span>
    </button>
  );
}
