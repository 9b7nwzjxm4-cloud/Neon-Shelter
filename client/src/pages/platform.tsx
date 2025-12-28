import { useState, useEffect, useCallback } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { wsClient } from "@/lib/websocket";
import {
  HubSelector,
  NodeList,
  PulseChat,
  CreateHubModal,
  CreateNodeModal,
  WelcomeScreen,
  LoadingScreen,
  ErrorScreen,
  LoadingSpinner,
} from "@/components/neon";
import type { Hub, Node, User, PulseWithAuthor } from "@shared/schema";
import { useToast } from "@/hooks/use-toast";

export default function Platform() {
  const { toast } = useToast();
  const [activeHubId, setActiveHubId] = useState<string | null>(null);
  const [activeNodeId, setActiveNodeId] = useState<string | null>(null);
  const [showCreateHub, setShowCreateHub] = useState(false);
  const [showCreateNode, setShowCreateNode] = useState(false);
  const [realtimePulses, setRealtimePulses] = useState<PulseWithAuthor[]>([]);
  const [isWsConnected, setIsWsConnected] = useState(false);

  // Fetch current user - handle 404 as null (not authenticated)
  const { data: currentUser, isLoading: isLoadingUser } = useQuery<User | null>({
    queryKey: ["/api/users/me"],
    retry: false,
    queryFn: async () => {
      const res = await fetch("/api/users/me", { credentials: "include" });
      if (res.status === 404) {
        return null; // No user session - show welcome screen
      }
      if (!res.ok) {
        throw new Error("Failed to fetch user");
      }
      return res.json();
    },
  });

  // Fetch hubs
  const { data: hubs = [], isLoading: isLoadingHubs } = useQuery<Hub[]>({
    queryKey: ["/api/hubs"],
    enabled: !!currentUser,
    queryFn: async () => {
      const res = await fetch("/api/hubs", { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch hubs");
      return res.json();
    },
  });

  // Fetch nodes for active hub
  const { data: nodes = [], isLoading: isLoadingNodes } = useQuery<Node[]>({
    queryKey: ["/api/hubs", activeHubId, "nodes"],
    enabled: !!activeHubId,
    queryFn: async () => {
      const res = await fetch(`/api/hubs/${activeHubId}/nodes`, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch nodes");
      return res.json();
    },
  });

  // Fetch pulses for active node
  const { data: fetchedPulses = [], isLoading: isLoadingPulses } = useQuery<PulseWithAuthor[]>({
    queryKey: ["/api/nodes", activeNodeId, "pulses"],
    enabled: !!activeNodeId,
    queryFn: async () => {
      const res = await fetch(`/api/nodes/${activeNodeId}/pulses`, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch pulses");
      return res.json();
    },
  });

  // Merge fetched pulses with realtime pulses (avoid infinite loops)
  const displayPulses = [...fetchedPulses, ...realtimePulses];

  // WebSocket connection
  useEffect(() => {
    wsClient.connect();
    
    const unsubConnection = wsClient.onConnectionChange((connected) => {
      setIsWsConnected(connected);
    });

    const unsubMessage = wsClient.onMessage((pulse) => {
      setRealtimePulses((prev) => [...prev, pulse]);
    });

    return () => {
      unsubConnection();
      unsubMessage();
      wsClient.disconnect();
    };
  }, []);

  // Join/leave nodes via WebSocket
  useEffect(() => {
    if (activeNodeId) {
      wsClient.joinNode(activeNodeId);
      setRealtimePulses([]); // Clear realtime pulses when switching nodes
    }
    return () => {
      if (activeNodeId) {
        wsClient.leaveNode(activeNodeId);
      }
    };
  }, [activeNodeId]);

  // Create operator mutation
  const createOperatorMutation = useMutation({
    mutationFn: async (data: { username: string; displayName: string }) => {
      const res = await apiRequest("POST", "/api/users", data);
      return res.json();
    },
    onSuccess: (user: User) => {
      queryClient.invalidateQueries({ queryKey: ["/api/users/me"] });
      toast({
        title: "Welcome, Operator",
        description: `Identity ${user.username} initialized successfully`,
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Initialization Failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  // Create hub mutation
  const createHubMutation = useMutation({
    mutationFn: async (data: { name: string; description: string; isPublic: boolean }) => {
      const res = await apiRequest("POST", "/api/hubs", {
        ...data,
        ownerId: currentUser!.id,
      });
      return res.json();
    },
    onSuccess: (hub: Hub) => {
      queryClient.invalidateQueries({ queryKey: ["/api/hubs"] });
      setShowCreateHub(false);
      setActiveHubId(hub.id);
      toast({
        title: "Hub Created",
        description: `${hub.name} is now online`,
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Creation Failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  // Create node mutation
  const createNodeMutation = useMutation({
    mutationFn: async (data: { name: string; description: string; type: string }) => {
      const res = await apiRequest("POST", "/api/nodes", {
        ...data,
        hubId: activeHubId!,
      });
      return res.json();
    },
    onSuccess: (node: Node) => {
      queryClient.invalidateQueries({ queryKey: ["/api/hubs", activeHubId, "nodes"] });
      setShowCreateNode(false);
      setActiveNodeId(node.id);
      toast({
        title: "Node Created",
        description: `#${node.name} is ready`,
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Creation Failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  // Send pulse handler
  const handleSendPulse = useCallback(
    async (content: string, attachment?: File) => {
      if (!currentUser || !activeNodeId) return;

      let attachmentUrl: string | undefined;
      let attachmentType: string | undefined;

      // Upload attachment if present
      if (attachment) {
        const formData = new FormData();
        formData.append("file", attachment);
        
        try {
          const res = await fetch("/api/upload", {
            method: "POST",
            body: formData,
          });
          if (res.ok) {
            const data = await res.json();
            attachmentUrl = data.url;
            attachmentType = attachment.type.startsWith("image/") ? "image" : "file";
          }
        } catch (err) {
          console.error("Failed to upload attachment:", err);
        }
      }

      // Send via WebSocket
      wsClient.sendPulse(activeNodeId, currentUser.id, content, attachmentUrl, attachmentType);
    },
    [currentUser, activeNodeId]
  );

  // Active hub and node objects
  const activeHub = hubs.find((h) => h.id === activeHubId) || null;
  const activeNode = nodes.find((n) => n.id === activeNodeId) || null;

  // Loading state
  if (isLoadingUser) {
    return <LoadingScreen message="Establishing secure connection..." />;
  }

  // Welcome screen for new users
  if (!currentUser) {
    return (
      <WelcomeScreen
        onCreateOperator={(username, displayName) => {
          createOperatorMutation.mutate({ username, displayName });
        }}
        isLoading={createOperatorMutation.isPending}
      />
    );
  }

  return (
    <div className="flex h-screen w-full bg-cyber-black overflow-hidden" data-testid="platform-container">
      {/* Hub selector - vertical hexagonal tabs */}
      <HubSelector
        hubs={hubs}
        activeHubId={activeHubId}
        onSelectHub={(hubId) => {
          setActiveHubId(hubId || null);
          setActiveNodeId(null);
        }}
        onCreateHub={() => setShowCreateHub(true)}
        onSettings={() => {}}
        className="w-[72px] shrink-0"
      />

      {/* Node list */}
      <NodeList
        hub={activeHub}
        nodes={nodes}
        activeNodeId={activeNodeId}
        onSelectNode={setActiveNodeId}
        onCreateNode={() => setShowCreateNode(true)}
        onHubSettings={() => {}}
        currentUser={currentUser}
        memberCount={1}
        className="w-[260px] shrink-0"
      />

      {/* Main chat area */}
      <PulseChat
        node={activeNode}
        pulses={displayPulses}
        currentUserId={currentUser.id}
        onSendPulse={handleSendPulse}
        isLoading={isLoadingPulses}
        className="flex-1"
      />

      {/* Create Hub Modal */}
      <CreateHubModal
        open={showCreateHub}
        onOpenChange={setShowCreateHub}
        onCreateHub={(data) => createHubMutation.mutate(data)}
        isLoading={createHubMutation.isPending}
      />

      {/* Create Node Modal */}
      <CreateNodeModal
        open={showCreateNode}
        onOpenChange={setShowCreateNode}
        onCreateNode={(data) => createNodeMutation.mutate(data)}
        isLoading={createNodeMutation.isPending}
      />

      {/* Connection status indicator */}
      {!isWsConnected && (
        <div className="fixed bottom-4 right-4 flex items-center gap-2 px-3 py-2 glass-panel rounded-md border-neon-red/50 animate-fade-in">
          <LoadingSpinner size="sm" />
          <span className="font-mono text-xs text-neon-red">Reconnecting...</span>
        </div>
      )}
    </div>
  );
}
