import {
  users, hubs, hubMembers, nodes, pulses,
  type User, type InsertUser,
  type Hub, type InsertHub,
  type HubMember, type InsertHubMember,
  type Node, type InsertNode,
  type Pulse, type InsertPulse,
  type PulseWithAuthor,
} from "@shared/schema";
import { db } from "./db";
import { eq, and, desc } from "drizzle-orm";

export interface IStorage {
  // Users
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUser(id: string, data: Partial<InsertUser>): Promise<User | undefined>;

  // Hubs
  getHub(id: string): Promise<Hub | undefined>;
  getHubs(): Promise<Hub[]>;
  getHubsByUser(userId: string): Promise<Hub[]>;
  createHub(hub: InsertHub): Promise<Hub>;
  updateHub(id: string, data: Partial<InsertHub>): Promise<Hub | undefined>;
  deleteHub(id: string): Promise<boolean>;

  // Hub Members
  getHubMember(hubId: string, userId: string): Promise<HubMember | undefined>;
  getHubMembers(hubId: string): Promise<HubMember[]>;
  addHubMember(member: InsertHubMember): Promise<HubMember>;
  updateHubMemberRole(hubId: string, userId: string, role: string): Promise<HubMember | undefined>;
  removeHubMember(hubId: string, userId: string): Promise<boolean>;

  // Nodes
  getNode(id: string): Promise<Node | undefined>;
  getNodesByHub(hubId: string): Promise<Node[]>;
  createNode(node: InsertNode): Promise<Node>;
  updateNode(id: string, data: Partial<InsertNode>): Promise<Node | undefined>;
  deleteNode(id: string): Promise<boolean>;

  // Pulses
  getPulse(id: string): Promise<Pulse | undefined>;
  getPulsesByNode(nodeId: string, limit?: number): Promise<PulseWithAuthor[]>;
  createPulse(pulse: InsertPulse): Promise<Pulse>;
  updatePulse(id: string, content: string): Promise<Pulse | undefined>;
  deletePulse(id: string): Promise<boolean>;
}

export class DatabaseStorage implements IStorage {
  // Users
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user || undefined;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user || undefined;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db.insert(users).values(insertUser).returning();
    return user;
  }

  async updateUser(id: string, data: Partial<InsertUser>): Promise<User | undefined> {
    const [user] = await db.update(users).set(data).where(eq(users.id, id)).returning();
    return user || undefined;
  }

  // Hubs
  async getHub(id: string): Promise<Hub | undefined> {
    const [hub] = await db.select().from(hubs).where(eq(hubs.id, id));
    return hub || undefined;
  }

  async getHubs(): Promise<Hub[]> {
    return db.select().from(hubs).orderBy(desc(hubs.createdAt));
  }

  async getHubsByUser(userId: string): Promise<Hub[]> {
    const memberHubs = await db
      .select({ hub: hubs })
      .from(hubMembers)
      .innerJoin(hubs, eq(hubMembers.hubId, hubs.id))
      .where(eq(hubMembers.userId, userId));
    return memberHubs.map((m) => m.hub);
  }

  async createHub(hub: InsertHub): Promise<Hub> {
    const [newHub] = await db.insert(hubs).values(hub).returning();
    // Auto-add owner as admin member
    await db.insert(hubMembers).values({
      hubId: newHub.id,
      userId: hub.ownerId,
      role: "admin",
    });
    return newHub;
  }

  async updateHub(id: string, data: Partial<InsertHub>): Promise<Hub | undefined> {
    const [hub] = await db.update(hubs).set(data).where(eq(hubs.id, id)).returning();
    return hub || undefined;
  }

  async deleteHub(id: string): Promise<boolean> {
    const result = await db.delete(hubs).where(eq(hubs.id, id)).returning();
    return result.length > 0;
  }

  // Hub Members
  async getHubMember(hubId: string, userId: string): Promise<HubMember | undefined> {
    const [member] = await db
      .select()
      .from(hubMembers)
      .where(and(eq(hubMembers.hubId, hubId), eq(hubMembers.userId, userId)));
    return member || undefined;
  }

  async getHubMembers(hubId: string): Promise<HubMember[]> {
    return db.select().from(hubMembers).where(eq(hubMembers.hubId, hubId));
  }

  async addHubMember(member: InsertHubMember): Promise<HubMember> {
    const [newMember] = await db.insert(hubMembers).values(member).returning();
    return newMember;
  }

  async updateHubMemberRole(hubId: string, userId: string, role: string): Promise<HubMember | undefined> {
    const [member] = await db
      .update(hubMembers)
      .set({ role })
      .where(and(eq(hubMembers.hubId, hubId), eq(hubMembers.userId, userId)))
      .returning();
    return member || undefined;
  }

  async removeHubMember(hubId: string, userId: string): Promise<boolean> {
    const result = await db
      .delete(hubMembers)
      .where(and(eq(hubMembers.hubId, hubId), eq(hubMembers.userId, userId)))
      .returning();
    return result.length > 0;
  }

  // Nodes
  async getNode(id: string): Promise<Node | undefined> {
    const [node] = await db.select().from(nodes).where(eq(nodes.id, id));
    return node || undefined;
  }

  async getNodesByHub(hubId: string): Promise<Node[]> {
    return db
      .select()
      .from(nodes)
      .where(eq(nodes.hubId, hubId))
      .orderBy(nodes.position);
  }

  async createNode(node: InsertNode): Promise<Node> {
    const [newNode] = await db.insert(nodes).values(node).returning();
    return newNode;
  }

  async updateNode(id: string, data: Partial<InsertNode>): Promise<Node | undefined> {
    const [node] = await db.update(nodes).set(data).where(eq(nodes.id, id)).returning();
    return node || undefined;
  }

  async deleteNode(id: string): Promise<boolean> {
    const result = await db.delete(nodes).where(eq(nodes.id, id)).returning();
    return result.length > 0;
  }

  // Pulses
  async getPulse(id: string): Promise<Pulse | undefined> {
    const [pulse] = await db.select().from(pulses).where(eq(pulses.id, id));
    return pulse || undefined;
  }

  async getPulsesByNode(nodeId: string, limit = 100): Promise<PulseWithAuthor[]> {
    const result = await db
      .select({
        pulse: pulses,
        author: users,
      })
      .from(pulses)
      .innerJoin(users, eq(pulses.authorId, users.id))
      .where(eq(pulses.nodeId, nodeId))
      .orderBy(pulses.createdAt)
      .limit(limit);

    return result.map(({ pulse, author }) => ({
      ...pulse,
      author,
    }));
  }

  async createPulse(pulse: InsertPulse): Promise<Pulse> {
    const [newPulse] = await db.insert(pulses).values(pulse).returning();
    return newPulse;
  }

  async updatePulse(id: string, content: string): Promise<Pulse | undefined> {
    const [pulse] = await db
      .update(pulses)
      .set({ content, editedAt: new Date() })
      .where(eq(pulses.id, id))
      .returning();
    return pulse || undefined;
  }

  async deletePulse(id: string): Promise<boolean> {
    const result = await db.delete(pulses).where(eq(pulses.id, id)).returning();
    return result.length > 0;
  }
}

export const storage = new DatabaseStorage();
