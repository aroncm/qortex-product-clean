import type { Express } from "express";
import express from "express";
import { createServer, type Server } from "http";
import { WebSocketServer, WebSocket } from "ws";
import { storage } from "./storage";
import { insertCampaignSchema, insertCreativeAssetSchema } from "@shared/schema";
import { transcribeVideo, summarizeCreative, generateInsights } from "./openai";
import { authenticate, canAccessCampaign, requireAdmin, comparePassword, hashPassword, type AuthRequest } from "./auth";
import { registerAuthRoutes } from "./authRoutes";
import multer from "multer";
import path from "path";
import fs from "fs";
import { exec } from "child_process";
import { promisify } from "util";

const execAsync = promisify(exec);

const upload = multer({ 
  dest: 'uploads/',
  limits: { fileSize: 500 * 1024 * 1024 } // 500MB limit
});

export async function registerRoutes(app: Express): Promise<Server> {
  const httpServer = createServer(app);
  
  // Register authentication routes
  registerAuthRoutes(app);
  
  // Serve uploaded files with proper content-type handling
  app.use('/uploads', (req, res, next) => {
    const filePath = path.join('uploads', req.path.slice(1));
    
    // Check if file exists
    if (fs.existsSync(filePath)) {
      // Set content-type based on original filename or assume video/mp4 for extensionless files
      const ext = path.extname(filePath).toLowerCase();
      if (!ext || ext === '') {
        // For files without extension, assume they are videos
        res.setHeader('Content-Type', 'video/mp4');
      } else if (ext === '.mp4') {
        res.setHeader('Content-Type', 'video/mp4');
      } else if (ext === '.mov') {
        res.setHeader('Content-Type', 'video/quicktime');
      } else if (ext === '.avi') {
        res.setHeader('Content-Type', 'video/x-msvideo');
      }
      
      // Serve the file
      res.sendFile(path.resolve(filePath));
    } else {
      next();
    }
  });
  
  // WebSocket server for real-time progress updates
  const wss = new WebSocketServer({ server: httpServer, path: '/ws' });
  const wsClients = new Map<string, WebSocket>();
  
  wss.on('connection', (ws, req) => {
    const campaignId = new URL(req.url!, `http://${req.headers.host}`).searchParams.get('campaignId');
    if (campaignId) {
      wsClients.set(campaignId, ws);
      ws.on('close', () => wsClients.delete(campaignId));
    }
  });

  function broadcastProgress(campaignId: string, progress: any) {
    const client = wsClients.get(campaignId);
    if (client && client.readyState === WebSocket.OPEN) {
      client.send(JSON.stringify(progress));
    }
  }

  // Helper function to extract video duration using ffprobe
  async function getVideoDuration(filePath: string): Promise<number> {
    try {
      // First try ffprobe
      try {
        const { stdout } = await execAsync(`ffprobe -v quiet -show_entries format=duration -of csv=p=0 "${filePath}"`);
        const duration = parseFloat(stdout.trim());
        if (!isNaN(duration) && duration > 0) {
          console.log(`Extracted duration: ${duration}s for ${filePath}`);
          return duration;
        }
      } catch (ffprobeError) {
        console.warn('ffprobe failed, trying ffmpeg:', ffprobeError.message);
      }
      
      // Fallback to ffmpeg if ffprobe fails
      try {
        const { stdout } = await execAsync(`ffmpeg -i "${filePath}" 2>&1 | grep "Duration" | cut -d ' ' -f 4 | sed s/,//`);
        const timeStr = stdout.trim();
        if (timeStr) {
          // Convert HH:MM:SS.ms to seconds
          const parts = timeStr.split(':');
          if (parts.length === 3) {
            const hours = parseFloat(parts[0]) || 0;
            const minutes = parseFloat(parts[1]) || 0;
            const seconds = parseFloat(parts[2]) || 0;
            const totalSeconds = hours * 3600 + minutes * 60 + seconds;
            if (totalSeconds > 0) {
              console.log(`Extracted duration via ffmpeg: ${totalSeconds}s for ${filePath}`);
              return totalSeconds;
            }
          }
        }
      } catch (ffmpegError) {
        console.warn('ffmpeg duration extraction failed:', ffmpegError.message);
      }
      
      // Default fallback
      console.warn(`Using fallback duration of 30s for ${filePath}`);
      return 30;
    } catch (error) {
      console.warn('Failed to extract video duration:', error);
      return 30; // fallback duration
    }
  }

  // Campaign routes
  app.get("/api/campaigns/:id", authenticate, async (req: AuthRequest, res) => {
    try {
      const campaign = await storage.getCampaignWithAssets(req.params.id);
      if (!campaign) {
        return res.status(404).json({ message: "Campaign not found" });
      }
      
      // Check access permissions
      const hasAccess = await canAccessCampaign(req.user!.id, campaign.id);
      if (!hasAccess) {
        return res.status(403).json({ message: "Access denied" });
      }
      
      res.json(campaign);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch campaign" });
    }
  });

  app.post("/api/campaigns", authenticate, async (req: AuthRequest, res) => {
    try {
      const campaignData = insertCampaignSchema.parse(req.body);
      const campaign = await storage.createCampaign({
        ...campaignData,
        userId: req.user!.id,
      });
      res.json(campaign);
    } catch (error) {
      console.error("Campaign creation error:", error);
      res.status(400).json({ message: "Invalid campaign data", error: error.message });
    }
  });

  app.patch("/api/campaigns/:id", authenticate, async (req: AuthRequest, res) => {
    try {
      // Check access permissions
      const hasAccess = await canAccessCampaign(req.user!.id, req.params.id);
      if (!hasAccess) {
        return res.status(403).json({ message: "Access denied" });
      }
      
      // Convert string dates to Date objects for timestamp fields
      const updateData = { ...req.body };
      if (updateData.flightStart && typeof updateData.flightStart === 'string') {
        updateData.flightStart = new Date(updateData.flightStart);
      }
      if (updateData.flightEnd && typeof updateData.flightEnd === 'string') {
        updateData.flightEnd = new Date(updateData.flightEnd);
      }
      
      const campaign = await storage.updateCampaign(req.params.id, updateData);
      res.json(campaign);
    } catch (error) {
      console.error("Campaign update error:", error);
      res.status(400).json({ message: "Failed to update campaign", error: error.message });
    }
  });

  // Get user's campaigns
  app.get("/api/campaigns", authenticate, async (req: AuthRequest, res) => {
    try {
      let userCampaigns = await storage.getCampaignsByUser(req.user!.id);
      
      // For demo account, limit to most recent 10 campaigns
      if (req.user!.email === 'demo@aviig.com') {
        // Sort by updatedAt descending (most recent first) and take top 10
        userCampaigns = userCampaigns
          .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
          .slice(0, 10);
      }
      
      // Include insights relationship and videos to check completion status
      const campaignsWithInsights = await Promise.all(
        userCampaigns.map(async (campaign) => {
          const insights = await storage.getInsight(campaign.id);
          const videos = await storage.getCreativeAssetsByCampaign(campaign.id);
          return {
            ...campaign,
            insights: insights ? { id: insights.id } : null,
            videos: videos || []
          };
        })
      );
      res.json(campaignsWithInsights);
    } catch (error) {
      console.error("Failed to fetch campaigns:", error);
      res.status(500).json({ message: "Failed to fetch campaigns" });
    }
  });

  // Duplicate campaign
  app.post("/api/campaigns/:id/duplicate", authenticate, async (req: AuthRequest, res) => {
    try {
      const campaignId = req.params.id;
      
      // Check access permissions
      const hasAccess = await canAccessCampaign(req.user!.id, campaignId);
      if (!hasAccess) {
        return res.status(403).json({ message: "Access denied" });
      }

      // Get original campaign
      const original = await storage.getCampaign(campaignId);
      if (!original) {
        return res.status(404).json({ message: "Campaign not found" });
      }

      // Create duplicate
      const duplicate = await storage.createCampaign({
        ...original,
        name: `${original.name} (copy)`,
        userId: req.user!.id,
      });

      res.json({ id: duplicate.id });
    } catch (error) {
      console.error("Failed to duplicate campaign:", error);
      res.status(500).json({ message: "Failed to duplicate campaign" });
    }
  });

  // Delete campaign
  app.delete("/api/campaigns/:id", authenticate, async (req: AuthRequest, res) => {
    try {
      const campaignId = req.params.id;
      
      // Check access permissions
      const hasAccess = await canAccessCampaign(req.user!.id, campaignId);
      if (!hasAccess) {
        return res.status(403).json({ message: "Access denied" });
      }

      // Delete associated data first
      await storage.deleteInsight(campaignId);
      const campaign = await storage.getCampaignWithAssets(campaignId);
      if (campaign?.videos) {
        for (const video of campaign.videos) {
          await storage.deleteCreativeAsset(video.id);
        }
      }

      // Delete campaign
      await storage.deleteCampaign(campaignId);
      
      res.status(204).end();
    } catch (error) {
      console.error("Failed to delete campaign:", error);
      res.status(500).json({ message: "Failed to delete campaign" });
    }
  });

  // Admin routes
  // Get all users
  app.get("/api/admin/users", authenticate, requireAdmin, async (req: AuthRequest, res) => {
    try {
      const users = await storage.getAllUsers();
      
      // Get stats for each user
      const usersWithStats = await Promise.all(users.map(async (user) => {
        const stats = await storage.getUserStats(user.id);
        return {
          ...user,
          hashedPassword: undefined, // Remove sensitive data
          ...stats
        };
      }));
      
      res.json(usersWithStats);
    } catch (error) {
      console.error("Failed to get users:", error);
      res.status(500).json({ message: "Failed to get users" });
    }
  });

  // Update user role
  app.patch("/api/admin/users/:id/role", authenticate, requireAdmin, async (req: AuthRequest, res) => {
    try {
      const { role } = req.body;
      
      if (!["USER", "ADMIN"].includes(role)) {
        return res.status(400).json({ message: "Invalid role" });
      }
      
      // Prevent admin from changing their own role
      if (req.user!.id === req.params.id) {
        return res.status(400).json({ message: "Cannot change your own role" });
      }
      
      const updatedUser = await storage.updateUserRole(req.params.id, role);
      if (!updatedUser) {
        return res.status(404).json({ message: "User not found" });
      }
      
      res.json({ ...updatedUser, hashedPassword: undefined });
    } catch (error) {
      console.error("Failed to update user role:", error);
      res.status(500).json({ message: "Failed to update user role" });
    }
  });

  // Delete user
  app.delete("/api/admin/users/:id", authenticate, requireAdmin, async (req: AuthRequest, res) => {
    try {
      // Prevent admin from deleting themselves
      if (req.user!.id === req.params.id) {
        return res.status(400).json({ message: "Cannot delete your own account" });
      }
      
      // Check if user exists
      const user = await storage.getUserById(req.params.id);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }
      
      // Delete all user's campaigns first
      const userCampaigns = await storage.getCampaignsByUser(req.params.id);
      for (const campaign of userCampaigns) {
        await storage.deleteInsight(campaign.id);
        const campaignWithAssets = await storage.getCampaignWithAssets(campaign.id);
        if (campaignWithAssets?.videos) {
          for (const video of campaignWithAssets.videos) {
            await storage.deleteCreativeAsset(video.id);
          }
        }
        await storage.deleteCampaign(campaign.id);
      }
      
      // Delete user
      await storage.deleteUser(req.params.id);
      
      res.status(204).end();
    } catch (error) {
      console.error("Failed to delete user:", error);
      res.status(500).json({ message: "Failed to delete user" });
    }
  });

  // User profile routes
  // Get user profile with stats
  app.get("/api/users/profile", authenticate, async (req: AuthRequest, res) => {
    try {
      const user = req.user!;
      const stats = await storage.getUserStats(user.id);
      
      res.json({
        ...user,
        hashedPassword: undefined,
        ...stats
      });
    } catch (error) {
      console.error("Failed to get user profile:", error);
      res.status(500).json({ message: "Failed to get user profile" });
    }
  });

  // Update user profile
  app.patch("/api/users/profile", authenticate, async (req: AuthRequest, res) => {
    try {
      const { name } = req.body;
      
      const updatedUser = await storage.updateUser(req.user!.id, { name });
      if (!updatedUser) {
        return res.status(404).json({ message: "User not found" });
      }
      
      res.json({ ...updatedUser, hashedPassword: undefined });
    } catch (error) {
      console.error("Failed to update user profile:", error);
      res.status(500).json({ message: "Failed to update user profile" });
    }
  });

  // Change password
  app.post("/api/users/change-password", authenticate, async (req: AuthRequest, res) => {
    try {
      const { currentPassword, newPassword } = req.body;
      
      if (!currentPassword || !newPassword) {
        return res.status(400).json({ message: "Current and new passwords are required" });
      }
      
      if (newPassword.length < 6) {
        return res.status(400).json({ message: "New password must be at least 6 characters" });
      }
      
      // Verify current password
      const user = await storage.getUserById(req.user!.id);
      if (!user || !user.hashedPassword) {
        return res.status(400).json({ message: "Invalid user" });
      }
      
      const isValidPassword = await comparePassword(currentPassword, user.hashedPassword);
      if (!isValidPassword) {
        return res.status(400).json({ message: "Current password is incorrect" });
      }
      
      // Hash and update new password
      const newHashedPassword = await hashPassword(newPassword);
      const updated = await storage.updateUserPassword(req.user!.id, newHashedPassword);
      
      if (!updated) {
        return res.status(500).json({ message: "Failed to update password" });
      }
      
      res.json({ message: "Password updated successfully" });
    } catch (error) {
      console.error("Failed to change password:", error);
      res.status(500).json({ message: "Failed to change password" });
    }
  });

  // File upload route
  app.post("/api/campaigns/:id/videos", authenticate, upload.single('video'), async (req: AuthRequest, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ message: "No video file uploaded" });
      }

      const campaignId = req.params.id;
      const campaign = await storage.getCampaign(campaignId);
      if (!campaign) {
        return res.status(404).json({ message: "Campaign not found" });
      }

      // Extract actual video duration using ffprobe with error handling
      let actualDuration = 30; // Default fallback duration
      try {
        actualDuration = await getVideoDuration(req.file.path);
        console.log(`Video duration extracted: ${actualDuration}s for ${req.file.originalname}`);
      } catch (durationError) {
        console.error(`Failed to extract video duration for ${req.file.originalname}:`, durationError);
        // Use a reasonable default duration (30 seconds) if extraction fails
        actualDuration = 30;
      }
      
      const assetData = {
        url: `/uploads/${path.basename(req.file.path)}`, // Use web-accessible URL
        fileName: req.file.originalname,
        fileSize: req.file.size.toString(),
        duration: actualDuration.toString(),
        campaignId,
      };

      const asset = await storage.createCreativeAsset(assetData);
      res.json(asset);
    } catch (error) {
      console.error('Video upload error:', error);
      res.status(500).json({ message: "Failed to upload video" });
    }
  });

  app.delete("/api/assets/:id", async (req, res) => {
    try {
      const asset = await storage.getCreativeAsset(req.params.id);
      if (!asset) {
        return res.status(404).json({ message: "Asset not found" });
      }

      // Delete file from disk
      const filePath = asset.url.startsWith('/uploads/') ? 
        path.join(process.cwd(), asset.url.substring(1)) : asset.url;
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }

      await storage.deleteCreativeAsset(req.params.id);
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ message: "Failed to delete asset" });
    }
  });

  // Update video durations for existing videos
  app.post("/api/campaigns/:id/update-durations", authenticate, async (req: AuthRequest, res) => {
    try {
      const campaignId = req.params.id;
      const campaign = await storage.getCampaignWithAssets(campaignId);
      
      if (!campaign) {
        return res.status(404).json({ message: "Campaign not found" });
      }

      // Check access permissions
      const hasAccess = await canAccessCampaign(req.user!.id, campaign.id);
      if (!hasAccess) {
        return res.status(403).json({ message: "Access denied" });
      }

      if (!campaign.videos || campaign.videos.length === 0) {
        return res.status(400).json({ message: "No videos to update" });
      }

      const updates = [];
      for (const video of campaign.videos) {
        const filePath = video.url.startsWith('/uploads/') 
          ? path.join(process.cwd(), video.url.substring(1))
          : video.url;
          
        if (fs.existsSync(filePath)) {
          const duration = await getVideoDuration(filePath);
          await storage.updateCreativeAsset(video.id, {
            duration: duration.toString()
          });
          updates.push({ id: video.id, fileName: video.fileName, duration });
        }
      }

      res.json({ message: "Durations updated", updates });
    } catch (error) {
      console.error('Duration update error:', error);
      res.status(500).json({ message: "Failed to update durations" });
    }
  });

  // Regenerate insights route
  app.post("/api/campaigns/:id/regenerate-insights", async (req, res) => {
    try {
      const campaignId = req.params.id;
      console.log(`Starting insights regeneration for campaign: ${campaignId}`);
      
      const campaign = await storage.getCampaignWithAssets(campaignId);
      if (!campaign) {
        return res.status(404).json({ message: "Campaign not found" });
      }

      if (!campaign.videos || campaign.videos.length === 0) {
        return res.status(400).json({ message: "No videos to analyze" });
      }

      res.json({ message: "Regeneration started", campaignId });

      // Background processing with error handling
      processInsights(campaignId, campaign, broadcastProgress).catch((error) => {
        console.error('Insights regeneration error:', error);
        broadcastProgress(campaignId, {
          step: "error",
          progress: 0,
          message: `Regeneration failed: ${error.message}`
        });
      });
    } catch (error) {
      console.error("Regeneration error:", error);
      res.status(500).json({ message: "Failed to start regeneration" });
    }
  });

  // Generate insights route
  app.post("/api/campaigns/:id/generate-insights", authenticate, async (req: AuthRequest, res) => {
    try {
      const campaignId = req.params.id;
      console.log(`Starting insights generation for campaign: ${campaignId}`);
      
      const campaign = await storage.getCampaignWithAssets(campaignId);
      console.log(`Campaign fetched:`, campaign ? `Found with ${campaign.videos?.length || 0} videos` : 'Not found');
      
      if (!campaign) {
        return res.status(404).json({ message: "Campaign not found" });
      }
      
      // Check access permissions
      const hasAccess = await canAccessCampaign(req.user!.id, campaign.id);
      if (!hasAccess) {
        return res.status(403).json({ message: "Access denied" });
      }

      // Handle demo campaign
      if (campaignId === 'demo_campaign_2025') {
        // Return demo insights immediately
        const demoInsights = {
          audiences: [
            {
              name: "Tech-Savvy Professionals",
              rationale: "High engagement with productivity tools and efficiency content",
              demographics: "Ages 25-45, Urban professionals, Tech industry",
              matchLevel: "High Match",
              icon: "💼"
            },
            {
              name: "Remote Team Leaders",
              rationale: "Strong interest in team collaboration and remote work solutions",
              demographics: "Management roles, 30-50 years old, Leading distributed teams",
              matchLevel: "High Match",
              icon: "🏠"
            },
            {
              name: "Startup Founders",
              rationale: "Need scalable solutions for growing teams",
              demographics: "25-40 years old, Entrepreneurial mindset, Growth-focused",
              matchLevel: "Medium Match",
              icon: "🚀"
            },
            {
              name: "Digital Nomads",
              rationale: "Require flexible tools for location-independent work",
              demographics: "25-35 years old, Travel-oriented, Technology adopters",
              matchLevel: "Medium Match",
              icon: "✈️"
            }
          ],
          content: [
            {
              name: "Efficiency Focus",
              description: "Content emphasizing time-saving and productivity benefits",
              score: 92,
              category: "Value Proposition",
              rationale: "Strong resonance with productivity-focused messaging"
            },
            {
              name: "Team Collaboration",
              description: "Messaging about seamless teamwork and communication",
              score: 88,
              category: "Features",
              rationale: "High engagement with collaboration-focused content"
            },
            {
              name: "Modern Interface",
              description: "Visual content showcasing sleek, intuitive design",
              score: 85,
              category: "Visual Appeal",
              rationale: "Appeals to design-conscious professionals"
            },
            {
              name: "Integration Capabilities",
              description: "Content highlighting compatibility with existing tools",
              score: 82,
              category: "Technical Features",
              rationale: "Important for enterprise adoption decisions"
            }
          ]
        };
        
        // Create insight record
        await storage.createInsight({
          audiences: demoInsights.audiences,
          content: demoInsights.content,
          campaignId
        });
        
        return res.json({ message: "Demo insights generated", campaignId });
      }

      if (!campaign.videos || campaign.videos.length === 0) {
        return res.status(400).json({ message: "No videos to analyze" });
      }

      // Check if any video has already been analyzed across ALL user campaigns
      const allUserCampaigns = await storage.getCampaignsByUser(req.user!.id);
      const videoFileNames = campaign.videos.map(v => v.fileName);
      
      for (const userCampaign of allUserCampaigns) {
        const existingVideos = await storage.getCreativeAssetsByCampaign(userCampaign.id);
        for (const existingVideo of existingVideos) {
          // Check if same filename exists and has been analyzed (has transcript)
          if (videoFileNames.includes(existingVideo.fileName) && existingVideo.transcript) {
            return res.status(409).json({ 
              message: "A video you are attempting to analyze has already been analyzed. The insights are available in your campaign dashboard.",
              alreadyAnalyzed: true
            });
          }
        }
      }

      res.json({ message: "Analysis started", campaignId });

      // Background processing with error handling
      processInsights(campaignId, campaign, broadcastProgress).catch((error) => {
        console.error('Insights generation error:', error);
        broadcastProgress(campaignId, {
          step: "error",
          progress: 0,
          message: `Analysis failed: ${error.message}`
        });
      });
    } catch (error) {
      console.error('Generate insights error:', error);
      res.status(500).json({ message: "Failed to start analysis", error: error.message });
    }
  });

  // Get insights
  app.get("/api/campaigns/:id/insights", async (req, res) => {
    try {
      const campaignId = req.params.id;
      let insight = await storage.getInsight(campaignId);
      
      // Handle demo campaign - create insights if they don't exist
      if (!insight && campaignId === 'demo_campaign_2025') {
        const demoInsights = {
          audiences: [
            {
              name: "Tech-Savvy Professionals",
              rationale: "High engagement with productivity tools and efficiency content",
              demographics: "Ages 25-45, Urban professionals, Tech industry",
              matchLevel: "High Match",
              icon: "💼"
            },
            {
              name: "Remote Team Leaders",
              rationale: "Strong interest in team collaboration and remote work solutions",
              demographics: "Management roles, 30-50 years old, Leading distributed teams",
              matchLevel: "High Match",
              icon: "🏠"
            },
            {
              name: "Startup Founders",
              rationale: "Need scalable solutions for growing teams",
              demographics: "25-40 years old, Entrepreneurial mindset, Growth-focused",
              matchLevel: "Medium Match",
              icon: "🚀"
            },
            {
              name: "Digital Nomads",
              rationale: "Require flexible tools for location-independent work",
              demographics: "25-35 years old, Travel-oriented, Technology adopters",
              matchLevel: "Medium Match",
              icon: "✈️"
            }
          ],
          content: [
            {
              name: "Efficiency Focus",
              description: "Content emphasizing time-saving and productivity benefits",
              score: 92,
              category: "Value Proposition",
              rationale: "Strong resonance with productivity-focused messaging"
            },
            {
              name: "Team Collaboration",
              description: "Messaging about seamless teamwork and communication",
              score: 88,
              category: "Features",
              rationale: "High engagement with collaboration-focused content"
            },
            {
              name: "Modern Interface",
              description: "Visual content showcasing sleek, intuitive design",
              score: 85,
              category: "Visual Appeal",
              rationale: "Appeals to design-conscious professionals"
            },
            {
              name: "Integration Capabilities",
              description: "Content highlighting compatibility with existing tools",
              score: 82,
              category: "Technical Features",
              rationale: "Important for enterprise adoption decisions"
            }
          ]
        };
        
        // Create insight record
        insight = await storage.createInsight({
          audiences: demoInsights.audiences,
          content: demoInsights.content,
          campaignId
        });
      }
      
      if (!insight) {
        return res.status(404).json({ message: "Insights not found" });
      }
      
      // Enhance demo data with content pieces if it's demo campaign
      if (campaignId === 'demo_campaign_2025' && insight.content) {
        insight.content = insight.content.map((item: any, index: number) => ({
          ...item,
          contentPieces: index === 0 ? [
            "YouTube: https://youtube.com/c/ProductivityGame - Time Management for Professionals (Pre-roll video ads)",
            "Website: https://hbr.org/topic/productivity - Harvard Business Review Productivity Section (Banner video ads)",
            "TV: CNBC's Squawk Box morning business segments (30-second commercial spots)",
            "Podcast: https://tim.blog/ - The Tim Ferriss Show productivity episodes (Host-read video ads)",
            "Website: https://linkedin.com/learning - LinkedIn Learning productivity courses (In-stream video ads)",
            "Blog: https://zapier.com/blog/productivity - Zapier Productivity Blog (Video content integration)",
            "YouTube: https://youtube.com/@ThomasFrank - Thomas Frank Study Tips & Productivity (Mid-roll video ads)",
            "Website: https://todoist.com/productivity-methods - Todoist Productivity Methods (Video case studies)",
            "Podcast: https://relay.fm/focused - Focused Podcast on Productivity (Video companion content)",
            "Website: https://asana.com/resources/articles/productivity - Asana Productivity Articles (Demo video ads)",
            "Blog: https://blog.rescuetime.com/ - RescueTime Productivity Blog (Tutorial video placements)",
            "YouTube: https://youtube.com/@MattDAvella - Matt D'Avella Productivity Videos (Sponsored video segments)",
            "Website: https://www.notion.so/templates - Notion Productivity Templates (Interactive video demos)",
            "Podcast: https://cortexfm.relay.fm/ - Cortex Podcast on Working (Video ad placements)",
            "Website: https://blog.trello.com/productivity - Trello Productivity Blog (Feature showcase videos)"
          ] : index === 1 ? [
            "YouTube: https://youtube.com/@slack - Slack's official channel collaboration videos (TrueView video ads)",
            "Website: https://atlassian.com/team-playbook - Atlassian Team Collaboration Guides (Video testimonials)", 
            "TV: Bloomberg Technology remote work segments (Connected TV advertising)",
            "Podcast: https://mastersofscale.com/ - Masters of Scale team building episodes (Video sponsor segments)",
            "Website: https://medium.com/tag/remote-work - Medium Remote Work Articles (Inline video content)",
            "Platform: https://microsoft.com/teams - Microsoft Teams Resources (Product demo videos)",
            "YouTube: https://youtube.com/@zoom - Zoom Official Channel (Partnership video content)",
            "Website: https://buffer.com/resources/remote-work - Buffer Remote Work Resources (Educational video ads)",
            "Podcast: https://distributed.fm/ - Distributed Podcast on Remote Work (Video interview segments)",
            "Website: https://monday.com/blog/productivity/team-collaboration - Monday Team Collaboration (Feature videos)",
            "Blog: https://blog.hubspot.com/service/what-is-team-collaboration - HubSpot Team Collaboration (How-to videos)",
            "YouTube: https://youtube.com/@asana - Asana Team Management Videos (Pre-roll advertising)",
            "Website: https://clickup.com/blog/team-collaboration - ClickUp Team Collaboration (Video case studies)",
            "Platform: https://discord.com/safety/360043651191-how-to-use-discord-for-your-classroom-or-other-communities - Discord for Teams (Video tutorials)",
            "Website: https://basecamp.com/guides - Basecamp Team Guides (Success story videos)",
            "Podcast: https://changelog.com/founderstalk - Founders Talk on Team Building (Video podcast clips)"
          ] : index === 2 ? [
            "YouTube: https://youtube.com/@AJSmart - AJ&Smart UI/UX Design Channel (Video ad partnerships)",
            "Website: https://dribbble.com/shots - Dribbble Design Inspiration (Video portfolio showcases)",
            "TV: Apple Keynote design presentations (Product reveal video segments)",
            "Instagram: https://instagram.com/ui.gradient - @ui.gradient design inspiration (Instagram video ads)",
            "Website: https://behance.net/galleries/ui-ux - Behance Product Design Showcases (Design process videos)",
            "Platform: https://figma.com/community - Figma Community Resources (Tutorial video integrations)",
            "YouTube: https://youtube.com/@TheDesignSquiggle - The Design Squiggle (Sponsored design videos)",
            "Website: https://uxplanet.org/ - UX Planet Design Articles (Case study videos)",
            "Podcast: https://designbetter.co/podcast - Design Better Podcast (Video interview segments)",
            "Website: https://www.awwwards.com/ - Awwwards Design Excellence (Winner showcase videos)",
            "Instagram: https://instagram.com/designsystems_ - @designsystems_ inspiration (Story video ads)",
            "YouTube: https://youtube.com/@CharliMarieTV - CharliMarieTV Design Content (Creator collaboration videos)",
            "Website: https://material.io/design - Google Material Design Guidelines (Implementation videos)",
            "Platform: https://www.sketch.com/blog/ - Sketch Design Blog (Feature announcement videos)",
            "Website: https://designspiration.com/ - Designspiration Gallery (Creative process videos)",
            "Podcast: https://spec.fm/podcasts/design-details - Design Details Podcast (Video companion content)"
          ] : [
            "YouTube: https://youtube.com/@zapier - Zapier automation tutorials (Integration demo videos)",
            "Website: https://techcrunch.com/category/apps/ - TechCrunch App Integration News (Tech announcement videos)",
            "TV: CNET tech review segments (Product comparison videos)",
            "Podcast: https://softwareengineeringdaily.com/ - Software Engineering Daily API episodes (Technical video content)",
            "Platform: https://github.com/integrations - GitHub Integration Documentation (Developer tutorial videos)",
            "Website: https://zapier.com/apps - Zapier App Directory (Setup walkthrough videos)",
            "YouTube: https://youtube.com/@mulesoft - MuleSoft Integration Videos (Enterprise solution videos)",
            "Website: https://developers.google.com/workspace/guides/create-credentials - Google Workspace API Docs (Implementation videos)",
            "Podcast: https://changelog.com/gotime - Go Time Developer Podcast (Coding session videos)",
            "Website: https://developers.salesforce.com/docs/apis - Salesforce API Documentation (Platform demo videos)",
            "Blog: https://blog.postman.com/ - Postman API Testing Blog (Testing tutorial videos)",
            "YouTube: https://youtube.com/@mongodb - MongoDB Database Videos (Database tutorial ads)",
            "Website: https://docs.microsoft.com/en-us/graph/ - Microsoft Graph API (Integration showcase videos)",
            "Platform: https://platform.openai.com/docs - OpenAI API Documentation (AI implementation videos)",
            "Website: https://stripe.com/docs/api - Stripe Payment API Docs (Payment flow videos)",
            "Podcast: https://talkpython.fm/ - Talk Python Developer Podcast (Python tutorial videos)"
          ]
        }));
      }
      
      res.json(insight);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch insights" });
    }
  });

  // Export routes
  app.get("/api/campaigns/:id/export/audiences", async (req, res) => {
    try {
      const insight = await storage.getInsight(req.params.id);
      if (!insight) {
        return res.status(404).json({ message: "Insights not found" });
      }



      const csv = convertAudiencesToCSV(insight.audiences as any[]);
      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', 'attachment; filename=audiences.csv');
      res.send(csv);
    } catch (error) {
      console.error("Export audiences error:", error);
      res.status(500).json({ message: "Failed to export audiences" });
    }
  });

  app.get("/api/campaigns/:id/export/content", async (req, res) => {
    try {
      const insight = await storage.getInsight(req.params.id);
      if (!insight) {
        return res.status(404).json({ message: "Insights not found" });
      }

      // Check if we have new format content recommendations with resonance scores
      const contentData = insight.content as any[];
      const isNewFormat = contentData.some((item: any) => item.resonanceScore !== undefined);
      
      const csv = isNewFormat 
        ? convertContentRecommendationsToCSV(contentData)
        : convertContentToCSV(contentData);
      
      const filename = isNewFormat ? 'content-recommendations.csv' : 'content-profiles.csv';
      
      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', `attachment; filename=${filename}`);
      res.send(csv);
    } catch (error) {
      console.error("Export content error:", error);
      res.status(500).json({ message: "Failed to export content data" });
    }
  });

  return httpServer;
}

async function processInsights(campaignId: string, campaign: any, broadcastProgress: Function) {
  try {
    broadcastProgress(campaignId, { 
      step: "starting", 
      progress: 0, 
      message: "Starting analysis..." 
    });

    const creativeInsights: any[] = [];
    const totalVideos = campaign.videos.length;
    
    // Process each video individually to generate per-creative insights
    for (let i = 0; i < totalVideos; i++) {
      const video = campaign.videos[i];
      const videoProgress = (i / totalVideos);
      
      broadcastProgress(campaignId, {
        step: "transcribing",
        progress: Math.floor(videoProgress * 80), // 0-80% for processing all videos
        message: `Transcribing video ${i + 1} of ${totalVideos}: ${video.fileName}...`
      });

      // Transcribe audio - convert web URL back to file path
      const filePath = video.url.startsWith('/uploads/') 
        ? `uploads/${path.basename(video.url)}`
        : video.url;
      
      console.log(`Attempting to transcribe: ${filePath}`);
      
      // Verify file exists before attempting transcription
      if (!fs.existsSync(filePath)) {
        throw new Error(`Video file not found at path: ${filePath}. Please ensure the video was uploaded correctly.`);
      }
      
      let transcription;
      try {
        transcription = await transcribeVideo(filePath);
        console.log(`Transcription successful for ${video.fileName}:`, transcription.text.substring(0, 100) + '...');
      } catch (transcribeError) {
        console.error(`Transcription failed for ${video.fileName}:`, transcribeError);
        throw new Error(`Video transcription failed for ${video.fileName}. Please ensure: 1) The video file is valid and not corrupted, 2) OpenAI API key is properly configured, 3) The video format is supported (MP4, MOV, AVI). Error: ${transcribeError.message}`);
      }

      // Update asset with transcript
      await storage.updateCreativeAsset(video.id, {
        transcript: transcription.text,
        duration: transcription.duration?.toString()
      });

      broadcastProgress(campaignId, {
        step: "analyzing",
        progress: Math.floor(videoProgress * 80 + 10), // Progress within the 80%
        message: `Analyzing creative themes for ${video.fileName}...`
      });

      // Summarize creative with timeout protection
      console.log(`Starting creative analysis for ${video.fileName}...`);
      let summary;
      try {
        const timeoutPromise = new Promise((_, reject) => 
          setTimeout(() => reject(new Error('Creative analysis timeout')), 15000)
        );
        
        summary = await Promise.race([
          summarizeCreative(transcription.text, campaign.brandBrief),
          timeoutPromise
        ]);
        
        console.log(`Creative analysis completed for ${video.fileName}`);
      } catch (timeoutError) {
        console.error(`Creative analysis timed out for ${video.fileName}: ${timeoutError.message}`);
        throw new Error(`Creative analysis failed for ${video.fileName}. The OpenAI API request timed out. Please try again or check your API quota and connectivity.`);
      }

      await storage.updateCreativeAsset(video.id, {
        summary
      });

      broadcastProgress(campaignId, {
        step: "generating",
        progress: Math.floor(videoProgress * 80 + 20), // Progress within the 80%
        message: `Generating insights for ${video.fileName}...`
      });

      // Generate insights for this specific video
      let insights;
      try {
        const timeoutPromise = new Promise((_, reject) => 
          setTimeout(() => reject(new Error('Insights generation timeout')), 120000)
        );
        
        insights = await Promise.race([
          generateInsights(campaign.brandBrief, summary),
          timeoutPromise
        ]);
        
        console.log(`Insights generation completed for ${video.fileName}`);
      } catch (timeoutError) {
        console.error(`Insights generation failed for ${video.fileName}:`, timeoutError.message);
        throw new Error(`Insights generation failed for ${video.fileName}. The OpenAI API request timed out or failed. Please ensure: 1) Your OpenAI API key is valid and has available quota, 2) You have a stable internet connection, 3) The OpenAI service is operational. Error: ${timeoutError.message}`);
      }

      // Filter content recommendations by resonance score threshold (70 or above)
      const RESONANCE_THRESHOLD = 70;
      const filteredContent = insights.content.filter((item: any) => 
        item.resonanceScore && item.resonanceScore >= RESONANCE_THRESHOLD
      );

      console.log(`Video ${video.fileName}: Applied resonance threshold of ${RESONANCE_THRESHOLD}: ${insights.content.length} -> ${filteredContent.length} content recommendations`);

      // Store per-creative insights
      creativeInsights.push({
        creativeId: video.id,
        fileName: video.fileName,
        transcriptSummary: summary,
        audiences: insights.audiences,
        contentProfiles: filteredContent
      });
    }

    broadcastProgress(campaignId, {
      step: "saving",
      progress: 90,
      message: "Saving insights for all creatives..."
    });

    // Save insights with per-creative data
    try {
      console.log('Attempting to save per-creative insights:');
      console.log('- Total creatives:', creativeInsights.length);
      console.log('- First creative sample:', JSON.stringify(creativeInsights[0], null, 2).substring(0, 500) + '...');
      
      const insightData = {
        campaignId,
        audiences: [], // Empty as we're storing per-creative audiences in content
        content: creativeInsights // Array of per-creative insights
      };
      
      console.log('Creating insight with campaignId:', campaignId);
      await storage.createInsight(insightData);
      
      console.log('Per-creative insights saved successfully');
    } catch (saveError) {
      console.error('Failed to save per-creative insights:', saveError);
      console.error('Error type:', saveError.constructor.name);
      console.error('Error message:', saveError.message);
      console.error('Error stack:', saveError.stack);
      throw saveError;
    }

    broadcastProgress(campaignId, {
      step: "complete",
      progress: 100,
      message: "Analysis complete!"
    });

  } catch (error) {
    broadcastProgress(campaignId, {
      step: "error",
      progress: 0,
      message: "Analysis failed: " + (error as Error).message
    });
  }
}

function convertAudiencesToCSV(audiences: any[]): string {
  const headers = ["Name", "Rationale", "Demographics", "Match Level"];
  const rows = audiences.map(a => [
    a.name || "",
    a.rationale || "",
    typeof a.demographics === 'object' ? JSON.stringify(a.demographics) : (a.demographics || ""),
    a.matchLevel || ""
  ]);
  
  return [headers, ...rows].map(row => 
    row.map(field => `"${String(field).replace(/"/g, '""')}"`).join(",")
  ).join("\n");
}

function convertContentToCSV(content: any[]): string {
  const headers = ["Content Profile", "Category", "Platforms", "Rationale"];
  const rows = content.map(c => [
    c.contentProfile || "",
    c.category || "",
    Array.isArray(c.platforms) ? c.platforms.join("; ") : (c.platforms || ""),
    c.rationale || ""
  ]);
  
  return [headers, ...rows].map(row => 
    row.map(field => `"${String(field).replace(/"/g, '""')}"`).join(",")
  ).join("\n");
}

function convertContentRecommendationsToCSV(recommendations: any[]): string {
  const headers = [
    "Audience Name", 
    "Premium Rating",
    "Resonance Score", 
    "Content Profiles", 
    "Content Category (IAB 3.1)", 
    "Channels",
    "Platforms", 
    "Placement Recommendations", 
    "Rationale"
  ];
  
  const rows = recommendations.map(item => [
    item.audienceName || "",
    item.premiumRating?.toString() || "—",
    item.resonanceScore?.toString() || "0",
    (item.contentProfiles || []).join("; "),
    item.category || "",
    Array.isArray(item.channels) ? item.channels.join("; ") : (item.channels || ""),
    Array.isArray(item.platforms) ? item.platforms.join("; ") : (item.platforms || []).join("; "),
    Array.isArray(item.placements) ? item.placements.join("; ") : (item.placements || []).join("; "),
    item.rationale || ""
  ]);
  
  return [headers, ...rows].map(row => 
    row.map(field => `"${String(field).replace(/"/g, '""')}"`).join(",")
  ).join("\n");
}
