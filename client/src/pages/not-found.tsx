import { Link } from "wouter";
import { GlitchText, NeonButton, HexagonIcon } from "@/components/neon";
import { AlertTriangle, Home } from "lucide-react";

export default function NotFound() {
  return (
    <div className="min-h-screen bg-cyber-black flex items-center justify-center p-4 relative overflow-hidden">
      {/* Background effects */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-neon-red/5 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-neon-purple/5 rounded-full blur-3xl" />
      </div>

      <div className="text-center relative z-10 animate-fade-in">
        <div className="mb-8">
          <HexagonIcon size="xl">
            <AlertTriangle className="w-10 h-10 text-neon-red" />
          </HexagonIcon>
        </div>

        <GlitchText variant="default" as="h1" className="text-6xl font-display font-bold mb-4 text-neon-red">
          404
        </GlitchText>

        <GlitchText variant="blue" as="h2" className="text-2xl mb-4">
          SECTOR NOT FOUND
        </GlitchText>

        <p className="text-muted-foreground font-mono text-sm mb-8 max-w-md">
          The requested network sector does not exist or has been decommissioned.
          Return to the main hub to continue operations.
        </p>

        <Link href="/">
          <NeonButton variant="primary" glow>
            <Home className="w-4 h-4 mr-2" />
            Return to Hub
          </NeonButton>
        </Link>
      </div>
    </div>
  );
}
