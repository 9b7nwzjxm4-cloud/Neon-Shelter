import type { Pulse, PulseWithAuthor } from "@shared/schema";

type MessageHandler = (pulse: PulseWithAuthor) => void;
type ConnectionHandler = (connected: boolean) => void;

class WebSocketClient {
  private socket: WebSocket | null = null;
  private messageHandlers: Set<MessageHandler> = new Set();
  private connectionHandlers: Set<ConnectionHandler> = new Set();
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 5;
  private reconnectDelay = 1000;
  private currentNodeId: string | null = null;

  connect() {
    if (this.socket?.readyState === WebSocket.OPEN) return;

    const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
    const wsUrl = `${protocol}//${window.location.host}/ws`;
    
    this.socket = new WebSocket(wsUrl);

    this.socket.onopen = () => {
      console.log("[NEON_SHELTER] WebSocket connected");
      this.reconnectAttempts = 0;
      this.connectionHandlers.forEach((handler) => handler(true));
      
      // Rejoin node if we were in one
      if (this.currentNodeId) {
        this.joinNode(this.currentNodeId);
      }
    };

    this.socket.onclose = () => {
      console.log("[NEON_SHELTER] WebSocket disconnected");
      this.connectionHandlers.forEach((handler) => handler(false));
      this.attemptReconnect();
    };

    this.socket.onerror = (error) => {
      console.error("[NEON_SHELTER] WebSocket error:", error);
    };

    this.socket.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        if (data.type === "pulse" && data.pulse) {
          this.messageHandlers.forEach((handler) => handler(data.pulse));
        }
      } catch (err) {
        console.error("[NEON_SHELTER] Failed to parse message:", err);
      }
    };
  }

  private attemptReconnect() {
    if (this.reconnectAttempts >= this.maxReconnectAttempts) {
      console.log("[NEON_SHELTER] Max reconnection attempts reached");
      return;
    }

    this.reconnectAttempts++;
    const delay = this.reconnectDelay * Math.pow(2, this.reconnectAttempts - 1);
    
    console.log(`[NEON_SHELTER] Reconnecting in ${delay}ms (attempt ${this.reconnectAttempts})`);
    
    setTimeout(() => {
      this.connect();
    }, delay);
  }

  disconnect() {
    if (this.socket) {
      this.socket.close();
      this.socket = null;
    }
  }

  joinNode(nodeId: string) {
    this.currentNodeId = nodeId;
    if (this.socket?.readyState === WebSocket.OPEN) {
      this.socket.send(JSON.stringify({ type: "join", nodeId }));
    }
  }

  leaveNode(nodeId: string) {
    if (this.currentNodeId === nodeId) {
      this.currentNodeId = null;
    }
    if (this.socket?.readyState === WebSocket.OPEN) {
      this.socket.send(JSON.stringify({ type: "leave", nodeId }));
    }
  }

  sendPulse(nodeId: string, authorId: string, content: string, attachmentUrl?: string, attachmentType?: string) {
    if (this.socket?.readyState === WebSocket.OPEN) {
      this.socket.send(JSON.stringify({
        type: "pulse",
        nodeId,
        authorId,
        content,
        attachmentUrl,
        attachmentType,
      }));
    }
  }

  onMessage(handler: MessageHandler) {
    this.messageHandlers.add(handler);
    return () => {
      this.messageHandlers.delete(handler);
    };
  }

  onConnectionChange(handler: ConnectionHandler) {
    this.connectionHandlers.add(handler);
    return () => {
      this.connectionHandlers.delete(handler);
    };
  }

  isConnected(): boolean {
    return this.socket?.readyState === WebSocket.OPEN;
  }
}

export const wsClient = new WebSocketClient();
