import { cn } from "@/lib/utils";
import { GlassPanel } from "./GlassPanel";
import { GlitchText, TerminalText, NeonBadge } from "./GlitchText";
import { NeonButton } from "./NeonButton";
import { HexagonIcon } from "./HexagonIcon";
import { Zap, Shield, Globe, Users, ArrowRight, Terminal } from "lucide-react";
import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface WelcomeScreenProps {
  onCreateOperator: (username: string, displayName: string) => void;
  isLoading?: boolean;
}

export function WelcomeScreen({ onCreateOperator, isLoading = false }: WelcomeScreenProps) {
  const [step, setStep] = useState<"intro" | "register">("intro");
  const [username, setUsername] = useState("");
  const [displayName, setDisplayName] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (username.trim() && displayName.trim()) {
      onCreateOperator(username.trim().toLowerCase(), displayName.trim());
    }
  };

  if (step === "register") {
    return (
      <div className="min-h-screen bg-cyber-black flex items-center justify-center p-4 relative overflow-hidden">
        {/* Background effects */}
        <div className="absolute inset-0">
          <div className="absolute top-0 left-1/4 w-96 h-96 bg-neon-blue/5 rounded-full blur-3xl" />
          <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-neon-purple/5 rounded-full blur-3xl" />
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_0%,#0a0a0b_70%)]" />
        </div>

        <GlassPanel className="relative w-full max-w-md p-8 animate-fade-in" glow="blue">
          <div className="text-center mb-8">
            <GlitchText variant="blue" as="h1" className="text-3xl mb-2">
              OPERATOR REGISTRATION
            </GlitchText>
            <p className="text-muted-foreground font-mono text-sm">
              Initialize your digital identity
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="username" className="font-mono text-sm text-neon-blue">
                OPERATOR_ID
              </Label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-neon-blue font-mono">@</span>
                <Input
                  id="username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value.replace(/[^a-zA-Z0-9_]/g, ""))}
                  placeholder="username"
                  className="pl-8 glass-panel border-neon-blue/30 font-mono focus:border-neon-blue"
                  maxLength={20}
                  required
                  data-testid="input-register-username"
                />
              </div>
              <p className="text-xs text-muted-foreground font-mono">
                Alphanumeric and underscores only
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="displayName" className="font-mono text-sm text-neon-purple">
                DISPLAY_NAME
              </Label>
              <Input
                id="displayName"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                placeholder="Your display name"
                className="glass-panel border-neon-purple/30 font-mono focus:border-neon-purple"
                maxLength={30}
                required
                data-testid="input-register-displayname"
              />
            </div>

            <div className="pt-4 space-y-3">
              <NeonButton
                type="submit"
                variant="primary"
                glow
                className="w-full"
                disabled={!username.trim() || !displayName.trim() || isLoading}
                data-testid="button-register-submit"
              >
                {isLoading ? "Initializing..." : "INITIALIZE OPERATOR"}
                <ArrowRight className="w-4 h-4 ml-2" />
              </NeonButton>
              <NeonButton
                type="button"
                variant="ghost"
                className="w-full"
                onClick={() => setStep("intro")}
              >
                Back
              </NeonButton>
            </div>
          </form>
        </GlassPanel>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-cyber-black flex flex-col relative overflow-hidden">
      {/* Background effects */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-0 left-1/4 w-[600px] h-[600px] bg-neon-blue/5 rounded-full blur-3xl" />
        <div className="absolute bottom-0 right-1/4 w-[600px] h-[600px] bg-neon-purple/5 rounded-full blur-3xl" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-gradient-to-r from-neon-blue/3 to-neon-purple/3 rounded-full blur-3xl" />
        
        {/* Grid overlay */}
        <div
          className="absolute inset-0 opacity-10"
          style={{
            backgroundImage: `linear-gradient(rgba(0,217,255,0.1) 1px, transparent 1px),
                             linear-gradient(90deg, rgba(0,217,255,0.1) 1px, transparent 1px)`,
            backgroundSize: "50px 50px",
          }}
        />
        
        {/* Scan line effect */}
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute inset-x-0 h-px bg-gradient-to-r from-transparent via-neon-blue/50 to-transparent animate-scan-line" />
        </div>
      </div>

      {/* Main content */}
      <div className="flex-1 flex items-center justify-center p-4 relative z-10">
        <div className="text-center max-w-4xl mx-auto">
          {/* Logo */}
          <div className="mb-12 animate-fade-in">
            <div className="inline-flex items-center justify-center mb-6">
              <HexagonIcon size="xl" active>
                <Terminal className="w-10 h-10" />
              </HexagonIcon>
            </div>
            <GlitchText
              variant="blue"
              as="h1"
              className="text-5xl md:text-7xl font-display font-bold tracking-wider mb-4"
            >
              NEON_SHELTER
            </GlitchText>
            <TerminalText className="text-lg text-muted-foreground justify-center" prefix="$">
              Next-generation cyberpunk communication platform
            </TerminalText>
          </div>

          {/* Features */}
          <div className="grid md:grid-cols-4 gap-4 mb-12">
            {[
              { icon: Zap, title: "Real-time Pulses", desc: "Instant message transmission", color: "blue" },
              { icon: Shield, title: "Secure Hubs", desc: "Encrypted communication sectors", color: "purple" },
              { icon: Globe, title: "Global Network", desc: "Connect worldwide operators", color: "blue" },
              { icon: Users, title: "Team Nodes", desc: "Organized channel structure", color: "purple" },
            ].map((feature, index) => (
              <GlassPanel
                key={feature.title}
                className="p-4 animate-fade-in"
                style={{ animationDelay: `${index * 100}ms` } as React.CSSProperties}
              >
                <div className={cn(
                  "w-10 h-10 rounded-md flex items-center justify-center mb-3 mx-auto",
                  feature.color === "blue" ? "bg-neon-blue/10" : "bg-neon-purple/10"
                )}>
                  <feature.icon className={cn(
                    "w-5 h-5",
                    feature.color === "blue" ? "text-neon-blue" : "text-neon-purple"
                  )} />
                </div>
                <h3 className="font-mono text-sm font-medium mb-1">{feature.title}</h3>
                <p className="text-xs text-muted-foreground">{feature.desc}</p>
              </GlassPanel>
            ))}
          </div>

          {/* CTA */}
          <div className="animate-fade-in" style={{ animationDelay: "400ms" }}>
            <NeonButton
              variant="primary"
              size="lg"
              glow
              onClick={() => setStep("register")}
              className="px-8"
              data-testid="button-get-started"
            >
              INITIALIZE CONNECTION
              <ArrowRight className="w-5 h-5 ml-2" />
            </NeonButton>
            <p className="mt-4 text-xs text-muted-foreground font-mono">
              No credit card required. Full access. Forever free.
            </p>
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="relative z-10 py-4 border-t border-border/30">
        <div className="flex items-center justify-center gap-4">
          <NeonBadge variant="green" size="sm">v1.0.0</NeonBadge>
          <span className="text-xs text-muted-foreground font-mono">
            NEON_SHELTER | Secure Communication Protocol
          </span>
        </div>
      </footer>
    </div>
  );
}
