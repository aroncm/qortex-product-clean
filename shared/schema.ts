import { pgTable, text, serial, timestamp, decimal, json, varchar, boolean } from "drizzle-orm/pg-core";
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
  videoInsights: json("video_insights"), // Store per-video insights for multi-creative campaigns
  campaignId: text("campaign_id").notNull().references(() => campaigns.id),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const campaignRelations = relations(campaigns, ({ many, one }) => ({
  videos: many(creativeAssets),
  insights: one(insights),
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
  budget: z.union([z.string(), z.number()]).nullable().transform((val) => val ? val.toString() : null),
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

// Keep existing users table for compatibility
export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});
