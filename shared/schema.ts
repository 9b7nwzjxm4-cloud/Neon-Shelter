import { sql } from "drizzle-orm";
import { pgTable, text, varchar, timestamp, boolean, integer } from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Users - Operators in the NEON_SHELTER network
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  displayName: text("display_name").notNull(),
  avatarUrl: text("avatar_url"),
  bannerUrl: text("banner_url"),
  bio: text("bio"),
  status: text("status").default("online"), // online, away, busy, offline
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const usersRelations = relations(users, ({ many }) => ({
  hubMembers: many(hubMembers),
  pulses: many(pulses),
}));

// Hubs - Communication spaces (replaces servers)
export const hubs = pgTable("hubs", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  description: text("description"),
  iconUrl: text("icon_url"),
  bannerUrl: text("banner_url"),
  ownerId: varchar("owner_id").notNull().references(() => users.id),
  isPublic: boolean("is_public").default(true),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const hubsRelations = relations(hubs, ({ one, many }) => ({
  owner: one(users, {
    fields: [hubs.ownerId],
    references: [users.id],
  }),
  nodes: many(nodes),
  members: many(hubMembers),
}));

// Hub Members - Users belonging to Hubs with roles
export const hubMembers = pgTable("hub_members", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  hubId: varchar("hub_id").notNull().references(() => hubs.id, { onDelete: "cascade" }),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  role: text("role").default("member").notNull(), // admin, moderator, member
  joinedAt: timestamp("joined_at").defaultNow().notNull(),
});

export const hubMembersRelations = relations(hubMembers, ({ one }) => ({
  hub: one(hubs, {
    fields: [hubMembers.hubId],
    references: [hubs.id],
  }),
  user: one(users, {
    fields: [hubMembers.userId],
    references: [users.id],
  }),
}));

// Nodes - Communication channels within Hubs
export const nodes = pgTable("nodes", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  hubId: varchar("hub_id").notNull().references(() => hubs.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  description: text("description"),
  type: text("type").default("text").notNull(), // text, voice, media
  position: integer("position").default(0),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const nodesRelations = relations(nodes, ({ one, many }) => ({
  hub: one(hubs, {
    fields: [nodes.hubId],
    references: [hubs.id],
  }),
  pulses: many(pulses),
}));

// Pulses - Messages within Nodes
export const pulses = pgTable("pulses", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  nodeId: varchar("node_id").notNull().references(() => nodes.id, { onDelete: "cascade" }),
  authorId: varchar("author_id").notNull().references(() => users.id),
  content: text("content").notNull(),
  attachmentUrl: text("attachment_url"),
  attachmentType: text("attachment_type"), // image, video, file
  createdAt: timestamp("created_at").defaultNow().notNull(),
  editedAt: timestamp("edited_at"),
});

export const pulsesRelations = relations(pulses, ({ one }) => ({
  node: one(nodes, {
    fields: [pulses.nodeId],
    references: [nodes.id],
  }),
  author: one(users, {
    fields: [pulses.authorId],
    references: [users.id],
  }),
}));

// Insert schemas
export const insertUserSchema = createInsertSchema(users).omit({ id: true, createdAt: true });
export const insertHubSchema = createInsertSchema(hubs).omit({ id: true, createdAt: true });
export const insertHubMemberSchema = createInsertSchema(hubMembers).omit({ id: true, joinedAt: true });
export const insertNodeSchema = createInsertSchema(nodes).omit({ id: true, createdAt: true });
export const insertPulseSchema = createInsertSchema(pulses).omit({ id: true, createdAt: true, editedAt: true });

// Types
export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;

export type InsertHub = z.infer<typeof insertHubSchema>;
export type Hub = typeof hubs.$inferSelect;

export type InsertHubMember = z.infer<typeof insertHubMemberSchema>;
export type HubMember = typeof hubMembers.$inferSelect;

export type InsertNode = z.infer<typeof insertNodeSchema>;
export type Node = typeof nodes.$inferSelect;

export type InsertPulse = z.infer<typeof insertPulseSchema>;
export type Pulse = typeof pulses.$inferSelect;

// Extended types for frontend
export type UserWithStatus = User & { isOnline?: boolean };
export type HubWithMembers = Hub & { members: HubMember[]; nodes: Node[] };
export type NodeWithPulses = Node & { pulses: PulseWithAuthor[] };
export type PulseWithAuthor = Pulse & { author: User };
