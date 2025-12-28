import express, { type Express, type Request, type Response } from "express";
import { createServer, type Server } from "http";
import { WebSocketServer, WebSocket } from "ws";
import { storage } from "./storage";
import {
  insertUserSchema,
  insertHubSchema,
  insertNodeSchema,
  insertPulseSchema,
  type PulseWithAuthor,
} from "@shared/schema";
import multer from "multer";
import path from "path";
import fs from "fs";

// File upload configuration
const uploadDir = path.join(process.cwd(), "uploads");
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const upload = multer({
  storage: multer.diskStorage({
    destination: uploadDir,
    filename: (req, file, cb) => {
      const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
      cb(null, uniqueSuffix + path.extname(file.originalname));
    },
  }),
  limits: {
    fileSize: 500 * 1024 * 1024, // 500MB limit
  },
});

// WebSocket client tracking
interface WSClient {
  ws: WebSocket;
  nodeId: string | null;
  userId: string | null;
}

const clients = new Set<WSClient>();

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // WebSocket server on /ws path
  const wss = new WebSocketServer({ server: httpServer, path: "/ws" });

  wss.on("connection", (ws) => {
    const client: WSClient = { ws, nodeId: null, userId: null };
    clients.add(client);

    ws.on("message", async (data) => {
      try {
        const message = JSON.parse(data.toString());

        switch (message.type) {
          case "join":
            client.nodeId = message.nodeId;
            break;

          case "leave":
            if (client.nodeId === message.nodeId) {
              client.nodeId = null;
            }
            break;

          case "pulse":
            if (message.nodeId && message.authorId && message.content) {
              // Create pulse in database
              const pulse = await storage.createPulse({
                nodeId: message.nodeId,
                authorId: message.authorId,
                content: message.content,
                attachmentUrl: message.attachmentUrl,
                attachmentType: message.attachmentType,
              });

              // Get author info
              const author = await storage.getUser(message.authorId);
              if (author) {
                const pulseWithAuthor: PulseWithAuthor = {
                  ...pulse,
                  author,
                };

                // Broadcast to all clients in the same node
                const broadcastData = JSON.stringify({
                  type: "pulse",
                  pulse: pulseWithAuthor,
                });

                clients.forEach((c) => {
                  if (c.nodeId === message.nodeId && c.ws.readyState === WebSocket.OPEN) {
                    c.ws.send(broadcastData);
                  }
                });
              }
            }
            break;
        }
      } catch (err) {
        console.error("WebSocket message error:", err);
      }
    });

    ws.on("close", () => {
      clients.delete(client);
    });
  });

  // Serve uploaded files
  app.use("/uploads", (req, res, next) => {
    res.setHeader("Access-Control-Allow-Origin", "*");
    next();
  });
  app.use("/uploads", express.static(uploadDir));

  // File upload endpoint
  app.post("/api/upload", upload.single("file"), (req: Request, res: Response) => {
    if (!req.file) {
      return res.status(400).json({ error: "No file uploaded" });
    }
    const url = `/uploads/${req.file.filename}`;
    res.json({ url, filename: req.file.filename });
  });

  // ============ User Routes ============
  
  // Get current user (session-based, using cookie for simplicity)
  app.get("/api/users/me", async (req: Request, res: Response) => {
    const userId = req.cookies?.userId;
    if (!userId) {
      return res.status(404).json({ error: "No user session" });
    }
    const user = await storage.getUser(userId);
    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }
    res.json(user);
  });

  // Create user
  app.post("/api/users", async (req: Request, res: Response) => {
    try {
      const parsed = insertUserSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ error: parsed.error.message });
      }

      // Check if username exists
      const existing = await storage.getUserByUsername(parsed.data.username);
      if (existing) {
        return res.status(409).json({ error: "Username already taken" });
      }

      const user = await storage.createUser(parsed.data);
      
      // Set user cookie
      res.cookie("userId", user.id, {
        httpOnly: true,
        maxAge: 30 * 24 * 60 * 60 * 1000, // 30 days
        sameSite: "lax",
      });

      res.status(201).json(user);
    } catch (err) {
      console.error("Create user error:", err);
      res.status(500).json({ error: "Failed to create user" });
    }
  });

  // Get user by ID
  app.get("/api/users/:id", async (req: Request, res: Response) => {
    const user = await storage.getUser(req.params.id);
    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }
    res.json(user);
  });

  // Update user
  app.patch("/api/users/:id", async (req: Request, res: Response) => {
    const user = await storage.updateUser(req.params.id, req.body);
    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }
    res.json(user);
  });

  // ============ Hub Routes ============

  // Get all hubs
  app.get("/api/hubs", async (req: Request, res: Response) => {
    const hubsList = await storage.getHubs();
    res.json(hubsList);
  });

  // Get hub by ID
  app.get("/api/hubs/:id", async (req: Request, res: Response) => {
    const hub = await storage.getHub(req.params.id);
    if (!hub) {
      return res.status(404).json({ error: "Hub not found" });
    }
    res.json(hub);
  });

  // Create hub
  app.post("/api/hubs", async (req: Request, res: Response) => {
    try {
      const parsed = insertHubSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ error: parsed.error.message });
      }

      const hub = await storage.createHub(parsed.data);

      // Create default "general" node
      await storage.createNode({
        hubId: hub.id,
        name: "general",
        description: "General discussion",
        type: "text",
        position: 0,
      });

      res.status(201).json(hub);
    } catch (err) {
      console.error("Create hub error:", err);
      res.status(500).json({ error: "Failed to create hub" });
    }
  });

  // Update hub
  app.patch("/api/hubs/:id", async (req: Request, res: Response) => {
    const hub = await storage.updateHub(req.params.id, req.body);
    if (!hub) {
      return res.status(404).json({ error: "Hub not found" });
    }
    res.json(hub);
  });

  // Delete hub
  app.delete("/api/hubs/:id", async (req: Request, res: Response) => {
    const deleted = await storage.deleteHub(req.params.id);
    if (!deleted) {
      return res.status(404).json({ error: "Hub not found" });
    }
    res.status(204).send();
  });

  // Get hub nodes
  app.get("/api/hubs/:id/nodes", async (req: Request, res: Response) => {
    const nodesList = await storage.getNodesByHub(req.params.id);
    res.json(nodesList);
  });

  // Get hub members
  app.get("/api/hubs/:id/members", async (req: Request, res: Response) => {
    const members = await storage.getHubMembers(req.params.id);
    res.json(members);
  });

  // Join hub
  app.post("/api/hubs/:id/join", async (req: Request, res: Response) => {
    const { userId } = req.body;
    if (!userId) {
      return res.status(400).json({ error: "userId required" });
    }

    const existing = await storage.getHubMember(req.params.id, userId);
    if (existing) {
      return res.status(409).json({ error: "Already a member" });
    }

    const member = await storage.addHubMember({
      hubId: req.params.id,
      userId,
      role: "member",
    });
    res.status(201).json(member);
  });

  // Leave hub
  app.post("/api/hubs/:id/leave", async (req: Request, res: Response) => {
    const { userId } = req.body;
    if (!userId) {
      return res.status(400).json({ error: "userId required" });
    }

    const removed = await storage.removeHubMember(req.params.id, userId);
    if (!removed) {
      return res.status(404).json({ error: "Not a member" });
    }
    res.status(204).send();
  });

  // ============ Node Routes ============

  // Get node by ID
  app.get("/api/nodes/:id", async (req: Request, res: Response) => {
    const node = await storage.getNode(req.params.id);
    if (!node) {
      return res.status(404).json({ error: "Node not found" });
    }
    res.json(node);
  });

  // Create node
  app.post("/api/nodes", async (req: Request, res: Response) => {
    try {
      const parsed = insertNodeSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ error: parsed.error.message });
      }

      const node = await storage.createNode(parsed.data);
      res.status(201).json(node);
    } catch (err) {
      console.error("Create node error:", err);
      res.status(500).json({ error: "Failed to create node" });
    }
  });

  // Update node
  app.patch("/api/nodes/:id", async (req: Request, res: Response) => {
    const node = await storage.updateNode(req.params.id, req.body);
    if (!node) {
      return res.status(404).json({ error: "Node not found" });
    }
    res.json(node);
  });

  // Delete node
  app.delete("/api/nodes/:id", async (req: Request, res: Response) => {
    const deleted = await storage.deleteNode(req.params.id);
    if (!deleted) {
      return res.status(404).json({ error: "Node not found" });
    }
    res.status(204).send();
  });

  // Get node pulses
  app.get("/api/nodes/:id/pulses", async (req: Request, res: Response) => {
    const limit = parseInt(req.query.limit as string) || 100;
    const pulsesList = await storage.getPulsesByNode(req.params.id, limit);
    res.json(pulsesList);
  });

  // ============ Pulse Routes ============

  // Create pulse (also via WebSocket)
  app.post("/api/pulses", async (req: Request, res: Response) => {
    try {
      const parsed = insertPulseSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ error: parsed.error.message });
      }

      const pulse = await storage.createPulse(parsed.data);
      res.status(201).json(pulse);
    } catch (err) {
      console.error("Create pulse error:", err);
      res.status(500).json({ error: "Failed to create pulse" });
    }
  });

  // Update pulse
  app.patch("/api/pulses/:id", async (req: Request, res: Response) => {
    const { content } = req.body;
    if (!content) {
      return res.status(400).json({ error: "Content required" });
    }

    const pulse = await storage.updatePulse(req.params.id, content);
    if (!pulse) {
      return res.status(404).json({ error: "Pulse not found" });
    }
    res.json(pulse);
  });

  // Delete pulse
  app.delete("/api/pulses/:id", async (req: Request, res: Response) => {
    const deleted = await storage.deletePulse(req.params.id);
    if (!deleted) {
      return res.status(404).json({ error: "Pulse not found" });
    }
    res.status(204).send();
  });

  return httpServer;
}
