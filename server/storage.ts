import { campaigns, creativeAssets, insights, users, type Campaign, type InsertCampaign, type CreativeAsset, type InsertCreativeAsset, type Insight, type InsertInsight, type User, type InsertUser } from "@shared/schema";
import { db } from "./db";
import { eq } from "drizzle-orm";

export interface IStorage {
  // User methods
  getUserById(id: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: Omit<InsertUser, "password"> & { hashedPassword: string }): Promise<User>;
  
  // Campaign methods
  getCampaign(id: string): Promise<Campaign | undefined>;
  getCampaignWithAssets(id: string): Promise<(Campaign & { videos: CreativeAsset[] }) | undefined>;
  createCampaign(campaign: InsertCampaign): Promise<Campaign>;
  updateCampaign(id: string, campaign: Partial<InsertCampaign>): Promise<Campaign>;
  getCampaignsByUser(userId: string): Promise<Campaign[]>;
  deleteCampaign(id: string): Promise<void>;
  
  // Creative Asset methods
  getCreativeAsset(id: string): Promise<CreativeAsset | undefined>;
  getCreativeAssetsByCampaign(campaignId: string): Promise<CreativeAsset[]>;
  createCreativeAsset(asset: InsertCreativeAsset): Promise<CreativeAsset>;
  updateCreativeAsset(id: string, asset: Partial<InsertCreativeAsset>): Promise<CreativeAsset>;
  deleteCreativeAsset(id: string): Promise<void>;
  
  // Insight methods
  getInsight(campaignId: string): Promise<Insight | undefined>;
  createInsight(insight: InsertInsight): Promise<Insight>;
  updateInsight(campaignId: string, insight: Partial<InsertInsight>): Promise<Insight>;
  deleteInsight(campaignId: string): Promise<void>;
  
  // User management methods
  getAllUsers(): Promise<User[]>;
  updateUserRole(userId: string, role: string): Promise<User | null>;
  deleteUser(userId: string): Promise<void>;
  getUserStats(userId: string): Promise<{
    totalCampaigns: number;
    analyzedCampaigns: number;
    totalVideos: number;
  }>;
  updateUser(userId: string, data: Partial<User>): Promise<User | null>;
  updateUserPassword(userId: string, hashedPassword: string): Promise<boolean>;
}

export class DatabaseStorage implements IStorage {
  // User methods
  async getUserById(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user || undefined;
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.email, email));
    return user || undefined;
  }

  async createUser(userData: Omit<InsertUser, "password"> & { hashedPassword: string }): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(userData)
      .returning();
    return user;
  }

  // Campaign methods
  async getCampaign(id: string): Promise<Campaign | undefined> {
    const [campaign] = await db.select().from(campaigns).where(eq(campaigns.id, id));
    return campaign || undefined;
  }

  async getCampaignWithAssets(id: string): Promise<(Campaign & { videos: CreativeAsset[] }) | undefined> {
    const campaign = await this.getCampaign(id);
    if (!campaign) return undefined;
    
    const videos = await this.getCreativeAssetsByCampaign(id);
    return { ...campaign, videos };
  }

  async createCampaign(campaign: InsertCampaign): Promise<Campaign> {
    const id = `camp_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    const [newCampaign] = await db
      .insert(campaigns)
      .values({ ...campaign, id })
      .returning();
    return newCampaign;
  }

  async updateCampaign(id: string, campaign: Partial<InsertCampaign>): Promise<Campaign> {
    const [updatedCampaign] = await db
      .update(campaigns)
      .set({ ...campaign, updatedAt: new Date() })
      .where(eq(campaigns.id, id))
      .returning();
    return updatedCampaign;
  }

  // Creative Asset methods
  async getCreativeAsset(id: string): Promise<CreativeAsset | undefined> {
    const [asset] = await db.select().from(creativeAssets).where(eq(creativeAssets.id, id));
    return asset || undefined;
  }

  async getCreativeAssetsByCampaign(campaignId: string): Promise<CreativeAsset[]> {
    return await db.select().from(creativeAssets).where(eq(creativeAssets.campaignId, campaignId));
  }

  async createCreativeAsset(asset: InsertCreativeAsset): Promise<CreativeAsset> {
    const id = `asset_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    const [newAsset] = await db
      .insert(creativeAssets)
      .values({ ...asset, id })
      .returning();
    return newAsset;
  }

  async updateCreativeAsset(id: string, asset: Partial<InsertCreativeAsset>): Promise<CreativeAsset> {
    const [updatedAsset] = await db
      .update(creativeAssets)
      .set(asset)
      .where(eq(creativeAssets.id, id))
      .returning();
    return updatedAsset;
  }

  async deleteCreativeAsset(id: string): Promise<void> {
    await db.delete(creativeAssets).where(eq(creativeAssets.id, id));
  }

  // Insight methods
  async getInsight(campaignId: string): Promise<Insight | undefined> {
    const [insight] = await db.select().from(insights).where(eq(insights.campaignId, campaignId));
    return insight || undefined;
  }

  async createInsight(insight: InsertInsight): Promise<Insight> {
    const id = `insight_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    try {
      console.log('Creating insight with:', JSON.stringify({
        id,
        campaignId: insight.campaignId,
        audienceCount: Array.isArray(insight.audiences) ? insight.audiences.length : 0,
        contentCount: Array.isArray(insight.content) ? insight.content.length : 0
      }));
      
      const [newInsight] = await db
        .insert(insights)
        .values({ ...insight, id })
        .returning();
      
      console.log('Insight created successfully:', id);
      return newInsight;
    } catch (error) {
      console.error('Database insert failed:', error);
      console.error('Insight data:', JSON.stringify(insight, null, 2));
      throw error;
    }
  }

  async updateInsight(campaignId: string, insight: Partial<InsertInsight>): Promise<Insight> {
    const [updatedInsight] = await db
      .update(insights)
      .set(insight)
      .where(eq(insights.campaignId, campaignId))
      .returning();
    return updatedInsight;
  }

  async deleteInsight(campaignId: string): Promise<void> {
    await db.delete(insights).where(eq(insights.campaignId, campaignId));
  }

  async getCampaignsByUser(userId: string): Promise<Campaign[]> {
    return await db.select().from(campaigns).where(eq(campaigns.userId, userId));
  }

  async deleteCampaign(id: string): Promise<void> {
    await db.delete(campaigns).where(eq(campaigns.id, id));
  }

  // User management methods
  async getAllUsers(): Promise<User[]> {
    return await db.select().from(users).orderBy(users.createdAt);
  }

  async updateUserRole(userId: string, role: string): Promise<User | null> {
    const [updated] = await db
      .update(users)
      .set({ role, updatedAt: new Date() })
      .where(eq(users.id, userId))
      .returning();
    return updated || null;
  }

  async deleteUser(userId: string): Promise<void> {
    await db.delete(users).where(eq(users.id, userId));
  }

  async getUserStats(userId: string): Promise<{
    totalCampaigns: number;
    analyzedCampaigns: number;
    totalVideos: number;
  }> {
    const userCampaigns = await this.getCampaignsByUser(userId);
    const campaignIds = userCampaigns.map(c => c.id);
    
    let analyzedCount = 0;
    let totalVideos = 0;
    
    for (const campaignId of campaignIds) {
      const insight = await this.getInsight(campaignId);
      if (insight) analyzedCount++;
      
      const videos = await this.getCreativeAssetsByCampaign(campaignId);
      totalVideos += videos.length;
    }
    
    return {
      totalCampaigns: userCampaigns.length,
      analyzedCampaigns: analyzedCount,
      totalVideos
    };
  }

  async updateUser(userId: string, data: Partial<User>): Promise<User | null> {
    const [updated] = await db
      .update(users)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(users.id, userId))
      .returning();
    return updated || null;
  }

  async updateUserPassword(userId: string, hashedPassword: string): Promise<boolean> {
    const result = await db
      .update(users)
      .set({ hashedPassword, updatedAt: new Date() })
      .where(eq(users.id, userId));
    return (result.rowCount ?? 0) > 0;
  }
}

export const storage = new DatabaseStorage();
