import { cn } from "@/lib/utils";
import { GlassPanel } from "./GlassPanel";
import { GlitchText } from "./GlitchText";
import { NeonButton } from "./NeonButton";
import { X, Upload, Loader2 } from "lucide-react";
import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";

interface CreateHubModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onCreateHub: (data: { name: string; description: string; isPublic: boolean }) => void;
  isLoading?: boolean;
}

export function CreateHubModal({
  open,
  onOpenChange,
  onCreateHub,
  isLoading = false,
}: CreateHubModalProps) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [isPublic, setIsPublic] = useState(true);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    onCreateHub({ name: name.trim(), description: description.trim(), isPublic });
  };

  const handleClose = () => {
    if (!isLoading) {
      setName("");
      setDescription("");
      setIsPublic(true);
      onOpenChange(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="glass-panel border-neon-blue/30 sm:max-w-[500px] p-0 gap-0 overflow-hidden">
        {/* Header with scan line effect */}
        <div className="relative px-6 pt-6 pb-4 border-b border-border/50">
          <div className="absolute inset-0 scan-lines opacity-20" />
          <DialogHeader className="relative">
            <DialogTitle>
              <GlitchText variant="blue" as="span" className="text-xl">
                CREATE NEW HUB
              </GlitchText>
            </DialogTitle>
            <DialogDescription className="font-mono text-sm text-muted-foreground">
              Initialize a new communication sector
            </DialogDescription>
          </DialogHeader>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {/* Hub name */}
          <div className="space-y-2">
            <Label htmlFor="hub-name" className="font-mono text-sm text-neon-blue">
              HUB_NAME
            </Label>
            <Input
              id="hub-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Enter hub designation..."
              className="glass-panel border-neon-blue/30 font-mono focus:border-neon-blue focus:ring-neon-blue/20"
              maxLength={50}
              required
              data-testid="input-hub-name"
            />
            <p className="text-xs text-muted-foreground font-mono">
              {name.length}/50 characters
            </p>
          </div>

          {/* Hub description */}
          <div className="space-y-2">
            <Label htmlFor="hub-description" className="font-mono text-sm text-neon-purple">
              DESCRIPTION
            </Label>
            <Textarea
              id="hub-description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe the purpose of this hub..."
              className="glass-panel border-neon-purple/30 font-mono resize-none focus:border-neon-purple focus:ring-neon-purple/20"
              rows={3}
              maxLength={200}
              data-testid="input-hub-description"
            />
            <p className="text-xs text-muted-foreground font-mono">
              {description.length}/200 characters
            </p>
          </div>

          {/* Public toggle */}
          <div className="flex items-center justify-between p-3 glass-panel rounded-md">
            <div>
              <Label htmlFor="hub-public" className="font-mono text-sm">
                Public Access
              </Label>
              <p className="text-xs text-muted-foreground font-mono mt-0.5">
                {isPublic ? "Anyone can join this hub" : "Invite only access"}
              </p>
            </div>
            <Switch
              id="hub-public"
              checked={isPublic}
              onCheckedChange={setIsPublic}
              data-testid="switch-hub-public"
            />
          </div>

          {/* Actions */}
          <div className="flex justify-end gap-3 pt-2">
            <NeonButton
              type="button"
              variant="ghost"
              onClick={handleClose}
              disabled={isLoading}
            >
              Cancel
            </NeonButton>
            <NeonButton
              type="submit"
              variant="primary"
              glow
              disabled={!name.trim() || isLoading}
              data-testid="button-create-hub-submit"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin mr-2" />
                  Creating...
                </>
              ) : (
                "Initialize Hub"
              )}
            </NeonButton>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

interface CreateNodeModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onCreateNode: (data: { name: string; description: string; type: string }) => void;
  isLoading?: boolean;
}

export function CreateNodeModal({
  open,
  onOpenChange,
  onCreateNode,
  isLoading = false,
}: CreateNodeModalProps) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [type, setType] = useState("text");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    onCreateNode({ name: name.trim(), description: description.trim(), type });
  };

  const handleClose = () => {
    if (!isLoading) {
      setName("");
      setDescription("");
      setType("text");
      onOpenChange(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="glass-panel border-neon-purple/30 sm:max-w-[500px] p-0 gap-0 overflow-hidden">
        <div className="relative px-6 pt-6 pb-4 border-b border-border/50">
          <div className="absolute inset-0 scan-lines opacity-20" />
          <DialogHeader className="relative">
            <DialogTitle>
              <GlitchText variant="purple" as="span" className="text-xl">
                CREATE NEW NODE
              </GlitchText>
            </DialogTitle>
            <DialogDescription className="font-mono text-sm text-muted-foreground">
              Add a communication channel
            </DialogDescription>
          </DialogHeader>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {/* Node type */}
          <div className="space-y-2">
            <Label className="font-mono text-sm text-neon-blue">NODE_TYPE</Label>
            <div className="grid grid-cols-3 gap-2">
              {["text", "voice", "media"].map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setType(t)}
                  className={cn(
                    "p-3 rounded-md font-mono text-sm uppercase transition-all border",
                    type === t
                      ? "bg-neon-blue/20 border-neon-blue text-neon-blue"
                      : "bg-glass border-border/50 text-muted-foreground hover:text-foreground hover:border-neon-blue/50"
                  )}
                  data-testid={`button-node-type-${t}`}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>

          {/* Node name */}
          <div className="space-y-2">
            <Label htmlFor="node-name" className="font-mono text-sm text-neon-purple">
              NODE_NAME
            </Label>
            <Input
              id="node-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Enter node designation..."
              className="glass-panel border-neon-purple/30 font-mono focus:border-neon-purple focus:ring-neon-purple/20"
              maxLength={30}
              required
              data-testid="input-node-name"
            />
          </div>

          {/* Node description */}
          <div className="space-y-2">
            <Label htmlFor="node-description" className="font-mono text-sm text-muted-foreground">
              DESCRIPTION (Optional)
            </Label>
            <Input
              id="node-description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="What is this node for?"
              className="glass-panel border-border/50 font-mono"
              maxLength={100}
              data-testid="input-node-description"
            />
          </div>

          {/* Actions */}
          <div className="flex justify-end gap-3 pt-2">
            <NeonButton
              type="button"
              variant="ghost"
              onClick={handleClose}
              disabled={isLoading}
            >
              Cancel
            </NeonButton>
            <NeonButton
              type="submit"
              variant="secondary"
              glow
              disabled={!name.trim() || isLoading}
              data-testid="button-create-node-submit"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin mr-2" />
                  Creating...
                </>
              ) : (
                "Create Node"
              )}
            </NeonButton>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
