import { cn } from "@/lib/utils";
import { GlassPanel } from "./GlassPanel";
import { GlitchText, NeonBadge } from "./GlitchText";
import { HexagonAvatar } from "./HexagonIcon";
import { NeonButton } from "./NeonButton";
import { Hash, Paperclip, Send, Smile, MoreVertical, Image as ImageIcon, X } from "lucide-react";
import type { Node, PulseWithAuthor } from "@shared/schema";
import { useState, useRef, useEffect } from "react";
import { format } from "date-fns";

interface PulseChatProps {
  node: Node | null;
  pulses: PulseWithAuthor[];
  currentUserId: string | null;
  onSendPulse: (content: string, attachment?: File) => void;
  onLoadMore?: () => void;
  isLoading?: boolean;
  className?: string;
}

export function PulseChat({
  node,
  pulses,
  currentUserId,
  onSendPulse,
  onLoadMore,
  isLoading = false,
  className,
}: PulseChatProps) {
  const [message, setMessage] = useState("");
  const [attachment, setAttachment] = useState<File | null>(null);
  const [attachmentPreview, setAttachmentPreview] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [pulses]);

  const handleSend = () => {
    if (!message.trim() && !attachment) return;
    onSendPulse(message.trim(), attachment || undefined);
    setMessage("");
    setAttachment(null);
    setAttachmentPreview(null);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setAttachment(file);
      if (file.type.startsWith("image/")) {
        const reader = new FileReader();
        reader.onloadend = () => {
          setAttachmentPreview(reader.result as string);
        };
        reader.readAsDataURL(file);
      } else {
        setAttachmentPreview(null);
      }
    }
  };

  const removeAttachment = () => {
    setAttachment(null);
    setAttachmentPreview(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  if (!node) {
    return (
      <div className={cn("flex-1 flex items-center justify-center bg-background", className)}>
        <div className="text-center animate-fade-in">
          <div className="w-24 h-24 mx-auto mb-6 relative">
            <div className="absolute inset-0 hexagon bg-gradient-to-br from-neon-blue/20 to-neon-purple/20 animate-pulse-glow" />
            <div className="absolute inset-2 hexagon bg-cyber-dark flex items-center justify-center">
              <Hash className="w-10 h-10 text-neon-blue" />
            </div>
          </div>
          <GlitchText variant="blue" as="h2" className="text-2xl mb-2">
            SELECT A NODE
          </GlitchText>
          <p className="text-muted-foreground font-mono text-sm">
            Choose a node from the sidebar to start communicating
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className={cn("flex flex-col h-full bg-background", className)} data-testid="pulse-chat">
      {/* Node header */}
      <div className="flex items-center justify-between gap-4 px-4 py-3 border-b border-border/50 glass-panel-dark">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-md bg-neon-blue/10 flex items-center justify-center">
            <Hash className="w-4 h-4 text-neon-blue" />
          </div>
          <div>
            <GlitchText variant="blue" as="h3" className="text-base">
              {node.name}
            </GlitchText>
            {node.description && (
              <p className="text-xs text-muted-foreground">{node.description}</p>
            )}
          </div>
        </div>
        <div className="flex items-center gap-2">
          <NeonBadge variant="blue" size="sm">
            {pulses.length} pulses
          </NeonBadge>
        </div>
      </div>

      {/* Messages area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {isLoading && (
          <div className="flex justify-center py-4">
            <div className="w-6 h-6 border-2 border-neon-blue border-t-transparent rounded-full animate-spin" />
          </div>
        )}

        {pulses.length === 0 && !isLoading && (
          <div className="flex flex-col items-center justify-center h-full animate-fade-in">
            <div className="text-center">
              <GlitchText variant="purple" as="h3" className="text-lg mb-2">
                NO PULSES YET
              </GlitchText>
              <p className="text-muted-foreground font-mono text-sm">
                Be the first to transmit a pulse
              </p>
            </div>
          </div>
        )}

        {pulses.map((pulse, index) => (
          <PulseMessage
            key={pulse.id}
            pulse={pulse}
            isOwn={pulse.authorId === currentUserId}
            index={index}
          />
        ))}
        <div ref={messagesEndRef} />
      </div>

      {/* Input area */}
      <div className="p-4 border-t border-border/50">
        {/* Attachment preview */}
        {attachment && (
          <div className="mb-3 p-2 glass-panel rounded-md flex items-center gap-3">
            {attachmentPreview ? (
              <img
                src={attachmentPreview}
                alt="Attachment preview"
                className="w-16 h-16 object-cover rounded-md"
              />
            ) : (
              <div className="w-16 h-16 bg-neon-purple/10 rounded-md flex items-center justify-center">
                <ImageIcon className="w-6 h-6 text-neon-purple" />
              </div>
            )}
            <div className="flex-1 min-w-0">
              <p className="font-mono text-sm truncate">{attachment.name}</p>
              <p className="text-xs text-muted-foreground">
                {(attachment.size / 1024 / 1024).toFixed(2)} MB
              </p>
            </div>
            <NeonButton variant="ghost" size="icon" onClick={removeAttachment}>
              <X className="w-4 h-4" />
            </NeonButton>
          </div>
        )}

        <div className="flex items-end gap-3">
          <GlassPanel className="flex-1 flex items-end p-1">
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileSelect}
              className="hidden"
              accept="image/*,video/*,.pdf,.doc,.docx,.txt"
            />
            <NeonButton
              variant="ghost"
              size="icon"
              onClick={() => fileInputRef.current?.click()}
              data-testid="button-attach-file"
            >
              <Paperclip className="w-4 h-4" />
            </NeonButton>
            <textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder={`> Transmit pulse to #${node.name}...`}
              className="flex-1 bg-transparent border-none outline-none resize-none font-mono text-sm px-2 py-2 min-h-[36px] max-h-[120px] text-foreground placeholder:text-muted-foreground"
              rows={1}
              data-testid="input-pulse-message"
            />
            <NeonButton
              variant="ghost"
              size="icon"
              data-testid="button-emoji"
            >
              <Smile className="w-4 h-4" />
            </NeonButton>
          </GlassPanel>
          <NeonButton
            variant="primary"
            size="icon"
            glow
            onClick={handleSend}
            disabled={!message.trim() && !attachment}
            data-testid="button-send-pulse"
          >
            <Send className="w-4 h-4" />
          </NeonButton>
        </div>
      </div>
    </div>
  );
}

interface PulseMessageProps {
  pulse: PulseWithAuthor;
  isOwn: boolean;
  index: number;
}

function PulseMessage({ pulse, isOwn, index }: PulseMessageProps) {
  const [showMenu, setShowMenu] = useState(false);

  return (
    <div
      className={cn(
        "group flex gap-3 animate-fade-in hover:bg-glass-light/30 p-2 -mx-2 rounded-md transition-colors"
      )}
      style={{ animationDelay: `${index * 20}ms` }}
      data-testid={`pulse-message-${pulse.id}`}
    >
      <HexagonAvatar
        src={pulse.author.avatarUrl}
        fallback={pulse.author.displayName}
        size="md"
        status={pulse.author.status as "online" | "away" | "busy" | "offline"}
      />
      <div className="flex-1 min-w-0">
        <div className="flex items-baseline gap-2 flex-wrap">
          <span className={cn("font-mono text-sm font-medium", isOwn ? "text-neon-purple" : "text-neon-blue")}>
            {pulse.author.displayName}
          </span>
          <span className="text-xs text-muted-foreground">
            {format(new Date(pulse.createdAt), "HH:mm")}
          </span>
          {pulse.editedAt && (
            <span className="text-xs text-muted-foreground">(edited)</span>
          )}
        </div>
        <div className="mt-1">
          <p className="font-mono text-sm text-foreground whitespace-pre-wrap break-words">
            {pulse.content}
          </p>
          {pulse.attachmentUrl && (
            <div className="mt-2">
              {pulse.attachmentType === "image" ? (
                <img
                  src={pulse.attachmentUrl}
                  alt="Attachment"
                  className="max-w-md rounded-md border border-border/50"
                />
              ) : (
                <a
                  href={pulse.attachmentUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-3 py-2 glass-panel rounded-md text-neon-blue hover:text-neon-blue/80 transition-colors"
                >
                  <ImageIcon className="w-4 h-4" />
                  <span className="font-mono text-sm">View Attachment</span>
                </a>
              )}
            </div>
          )}
        </div>
      </div>
      <button
        className="opacity-0 group-hover:opacity-100 transition-opacity text-muted-foreground hover:text-foreground"
        onClick={() => setShowMenu(!showMenu)}
        data-testid="button-pulse-menu"
      >
        <MoreVertical className="w-4 h-4" />
      </button>
    </div>
  );
}
