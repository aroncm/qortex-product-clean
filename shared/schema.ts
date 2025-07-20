import { pgTable, text, serial, timestamp, decimal, json, varchar, boolean, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";
import { relations } from "drizzle-orm";

export const campaigns = pgTable("campaigns", {
  id: text("id").primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  advertiser: varchar("advertiser", { length: 255 }).notNull(),
  objective: varchar("objective", { length: 100 }).notNull(),
  flightStart: timestamp("flight_start", { withTimezone: true }).notNull(),
  flightEnd: timestamp("flight_end", { withTimezone: true }).notNull(),
  budget: decimal("budget", { precision: 12, scale: 2 }),
  brandBrief: text("brand_brief").notNull(),
  userId: varchar("user_id", { length: 255 }).notNull().default("default"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});

export const creativeAssets = pgTable("creative_assets", {
  id: text("id").primaryKey(),
  url: text("url").notNull(),
  fileName: varchar("file_name", { length: 255 }).notNull(),
  fileSize: decimal("file_size", { precision: 12, scale: 0 }).notNull(),
  duration: decimal("duration", { precision: 8, scale: 2 }),
  resolution: varchar("resolution", { length: 50 }),
  transcript: text("transcript"),
  summary: text("summary"),
  campaignId: text("campaign_id").notNull().references(() => campaigns.id),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const insights = pgTable("insights", {
  id: text("id").primaryKey(),
  audiences: json("audiences").notNull(),
  content: json("content").notNull(),
  campaignId: text("campaign_id").notNull().references(() => campaigns.id),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const campaignRelations = relations(campaigns, ({ many, one }) => ({
  videos: many(creativeAssets),
  insights: one(insights),
  user: one(users, {
    fields: [campaigns.userId],
    references: [users.id],
  }),
}));

export const creativeAssetRelations = relations(creativeAssets, ({ one }) => ({
  campaign: one(campaigns, {
    fields: [creativeAssets.campaignId],
    references: [campaigns.id],
  }),
}));

export const insightRelations = relations(insights, ({ one }) => ({
  campaign: one(campaigns, {
    fields: [insights.campaignId],
    references: [campaigns.id],
  }),
}));

export const insertCampaignSchema = createInsertSchema(campaigns).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
  userId: true,
}).extend({
  flightStart: z.string().optional().transform((val) => val ? new Date(val) : new Date()),
  flightEnd: z.string().optional().transform((val) => val ? new Date(val) : new Date()),
  budget: z.union([z.string(), z.number()]).nullable().optional().transform((val) => val ? val.toString() : null),
});

export const insertCreativeAssetSchema = createInsertSchema(creativeAssets).omit({
  id: true,
  createdAt: true,
});

export const insertInsightSchema = createInsertSchema(insights).omit({
  id: true,
  createdAt: true,
});

export type Campaign = typeof campaigns.$inferSelect;
export type InsertCampaign = z.infer<typeof insertCampaignSchema>;
export type CreativeAsset = typeof creativeAssets.$inferSelect;
export type InsertCreativeAsset = z.infer<typeof insertCreativeAssetSchema>;
export type Insight = typeof insights.$inferSelect;
export type InsertInsight = z.infer<typeof insertInsightSchema>;

// Enhanced users table with secure authentication
export const users = pgTable("users", {
  id: text("id").primaryKey().$defaultFn(() => `user_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`),
  name: varchar("name", { length: 255 }),
  email: varchar("email", { length: 255 }).notNull().unique(),
  emailVerified: timestamp("email_verified", { withTimezone: true }),
  image: text("image"),
  hashedPassword: text("hashed_password"),
  role: varchar("role", { length: 50 }).notNull().default("USER"),
  companyName: varchar("company_name", { length: 255 }),
  jobRole: varchar("job_role", { length: 255 }),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});

export const sessions = pgTable("sessions", {
  id: text("id").primaryKey().$defaultFn(() => `sess_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`),
  sessionToken: text("session_token").notNull().unique(),
  userId: text("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  expires: timestamp("expires", { withTimezone: true }).notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const accounts = pgTable("accounts", {
  id: text("id").primaryKey().$defaultFn(() => `acc_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`),
  userId: text("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  type: varchar("type", { length: 255 }).notNull(),
  provider: varchar("provider", { length: 255 }).notNull(),
  providerAccountId: text("provider_account_id").notNull(),
  refreshToken: text("refresh_token"),
  accessToken: text("access_token"),
  expiresAt: integer("expires_at"),
  tokenType: varchar("token_type", { length: 255 }),
  scope: text("scope"),
  idToken: text("id_token"),
  sessionState: text("session_state"),
});

export const verificationTokens = pgTable("verification_tokens", {
  identifier: varchar("identifier", { length: 255 }).notNull(),
  token: text("token").notNull().unique(),
  expires: timestamp("expires", { withTimezone: true }).notNull(),
});

// Relations
export const userRelations = relations(users, ({ many }) => ({
  campaigns: many(campaigns),
  sessions: many(sessions),
  accounts: many(accounts),
}));

export const sessionRelations = relations(sessions, ({ one }) => ({
  user: one(users, {
    fields: [sessions.userId],
    references: [users.id],
  }),
}));

export const accountRelations = relations(accounts, ({ one }) => ({
  user: one(users, {
    fields: [accounts.userId],
    references: [users.id],
  }),
}));

// Types and schemas
export type User = typeof users.$inferSelect;
export type Session = typeof sessions.$inferSelect;
export type Account = typeof accounts.$inferSelect;

export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
  emailVerified: true,
}).extend({
  email: z.string().email(),
  password: z.string().min(8, "Password must be at least 8 characters"),
  name: z.string().optional(),
  companyName: z.string().optional(),
  jobRole: z.string().optional(),
  role: z.enum(["USER", "ADMIN"]).default("USER"),
});

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string(),
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type LoginData = z.infer<typeof loginSchema>;
