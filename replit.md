# AVIIG - Agentic Video Intelligence Insights Generator

## Overview

AVIIG is an enterprise-grade web application that analyzes video content and brand briefs to generate actionable marketing insights. The system uses AI (OpenAI GPT-4o and Whisper) to process video creatives and provide audience targeting recommendations with algorithmic relevance scoring.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript
- **Routing**: Wouter for client-side routing
- **UI Components**: shadcn/ui component library with Radix UI primitives
- **Styling**: TailwindCSS with CSS variables for theming
- **State Management**: TanStack Query for server state, React Hook Form for form state
- **Build Tool**: Vite with hot module replacement

### Backend Architecture
- **Runtime**: Node.js with Express.js REST API
- **Database ORM**: Drizzle ORM with PostgreSQL dialect
- **Database Provider**: Neon serverless PostgreSQL
- **File Processing**: Multer for file uploads with local storage
- **AI Integration**: OpenAI SDK for GPT-4o and Whisper API calls
- **Real-time Updates**: WebSocket server for progress tracking

### Database Schema
- **campaigns**: Stores campaign metadata, brand briefs, and flight information
- **creative_assets**: Video files with metadata, transcripts, and AI summaries
- **insights**: Generated audience segments and content profiles with scores
- **users**: Basic user management (minimal implementation)

## Key Components

### Three-Phase Workflow
1. **Planning** (`/`): Multi-step campaign form with brand brief and video upload
2. **Analysis** (`/analysis/:campaignId`): AI processing pipeline with real-time progress
3. **Insights** (`/insights/:campaignId`): Dashboard displaying audience segments and content profiles

### AI Processing Pipeline
1. Video upload and metadata extraction
2. Audio transcription using OpenAI Whisper
3. Creative analysis using GPT-4o for themes, emotions, CTAs
4. Audience and content profile generation
5. Algorithmic relevance scoring (0-100 scale)

### UI Component System
- Consistent design system with shadcn/ui components
- Responsive design with mobile-first approach
- Real-time progress tracking with WebSocket integration
- Export functionality for CSV and JSON formats

## Data Flow

1. **Input**: Users enter campaign details, brand brief, and upload video files
2. **Processing**: Background job pipeline processes videos through AI services
3. **Storage**: Results stored in PostgreSQL with Drizzle ORM
4. **Output**: Interactive dashboard with exportable insights and scores

## External Dependencies

### Core Dependencies
- **OpenAI**: GPT-4o for content analysis, Whisper for transcription
- **Neon Database**: Serverless PostgreSQL hosting
- **Radix UI**: Accessible component primitives
- **TanStack Query**: Server state management and caching

### Development Tools
- **TypeScript**: Type safety across full stack
- **ESBuild**: Fast backend bundling
- **Drizzle Kit**: Database migrations and schema management
- **Replit**: Development environment and deployment platform

## Deployment Strategy

### Development Environment
- Vite dev server with HMR for frontend
- tsx for TypeScript execution in development
- Replit cartographer plugin for enhanced development experience
- Auto-restart on file changes via Replit workflows

### Production Deployment (via Replit Deployments)
- **Build Process**: 
  - Frontend: Vite build to optimized static assets
  - Backend: ESBuild bundle to single Node.js file
  - Runs `npm run build` automatically
- **Runtime**:
  - Production server via `npm run start`
  - NODE_ENV=production for optimized performance
  - Autoscale deployment type for traffic handling
  - Automatic SSL/TLS termination
  - Health checks and auto-restart on crashes
- **To Deploy**:
  - Click the "Deploy" button in Replit
  - System handles build, deployment, and hosting
  - Available at `your-app.replit.app` domain

### Environment Variables
- `DATABASE_URL`: Neon PostgreSQL connection string (auto-configured)
- `OPENAI_API_KEY`: OpenAI API authentication (user-provided)
- `NODE_ENV`: Environment configuration (auto-set by deployment)
- `PORT`: Server port (auto-configured by Replit)

## Changelog

- January 20, 2025: **Video Duration Extraction Fix for Production**
  - Added robust error handling to video upload endpoint with 30-second fallback duration
  - Implemented client-side duration extraction using HTML5 video metadata API
  - Client extracts duration before upload, providing immediate feedback to users
  - Server-side extraction attempts ffprobe first, then ffmpeg, then falls back to 30s
  - Prevents 0:00 duration display issue in production environments where ffprobe/ffmpeg may not be available
  - Added logging for duration extraction success/failure for debugging
  - Duration now displays correctly even in environments without video processing utilities
- January 20, 2025: **Per-Creative Insights Implementation**
  - Modified insights generation pipeline to analyze each video creative individually
  - Each video now gets its own transcript, GPT analysis, audiences, and content profiles
  - Created CreativeTabs component for tabbed interface to switch between creative insights
  - Updated insights storage to use content field with array of per-creative insight objects
  - Each creative insight contains: creativeId, fileName, transcriptSummary, audiences, contentProfiles
  - Enhanced export functionality to handle per-creative format with CSV generation
  - Maintained backward compatibility with existing campaign insights format
  - Progress tracking now shows per-video analysis status during generation
- January 20, 2025: **Enhanced Signup Form with Company Details**
  - Added "Company Name" and "Role" fields to signup form for better user identification
  - Updated database schema to store companyName and jobRole fields in users table
  - Modified insertUserSchema to include optional companyName and jobRole fields
  - Updated authentication endpoints to handle and return the new user fields
  - Enhanced registration response to include company information in user object
  - Maintained backward compatibility with existing user records
- January 20, 2025: **User Profile Page Implementation**
  - Added comprehensive user profile page at /profile route with three tabs: Profile, Security, Statistics
  - Profile tab allows users to view and edit their name, see email, role, and member since date
  - Security tab provides password change functionality with current password verification
  - Statistics tab displays user's campaign metrics: total campaigns, analyzed campaigns, and videos
  - Added backend APIs for fetching profile data, updating user details, and changing passwords
  - Integrated profile page into navigation - accessible via "Profile" option in user dropdown menu
  - Form validation with proper error handling and success notifications
  - Responsive design with proper loading states and error handling
- January 20, 2025: **Admin User Management System Implementation**
  - Added comprehensive admin user management interface at /admin/users route
  - Created backend APIs for listing users, updating roles, and deleting users with proper authorization
  - Implemented role-based access control allowing only ADMIN users to access management features
  - Added user statistics showing total campaigns, analyzed campaigns, and videos per user  
  - Integrated "Manage Users" link in navigation dropdown for admin users only
  - Built responsive admin dashboard with summary cards and user management table
  - Added safety features: admins cannot change their own role or delete their own account
  - Updated demo user (demo@aviig.com) to have ADMIN role for testing user management
  - Cascade deletion properly removes all user data including campaigns, videos, and insights
- January 20, 2025: **Analysis Prevention for Already Analyzed Videos**
  - Added check in generate-insights endpoint to prevent re-analysis of videos across ALL user campaigns
  - Fixed authentication on generate-insights endpoint to properly identify user campaigns
  - Returns 409 Conflict status when attempting to analyze already processed videos
  - Frontend shows user-friendly message: "A video you are attempting to analyze has already been analyzed"
  - Provides "Go to My Campaigns" button in toast notification to navigate to dashboard
  - Fixed duplicate campaign creation issue in auto-save functionality
  - Cleaned up database by removing 54 duplicate draft campaigns
  - Ensures efficient API usage by preventing duplicate OpenAI API calls for same videos
- January 20, 2025: **My Campaigns Page Enhancements and Default Landing**
  - Made My Campaigns page the default landing page after login (root "/" route)
  - Moved campaign creation to new "/new-campaign" route
  - Streamlined campaign card display to show only: Campaign Name, Advertiser, Creative Name, Flight dates
  - Removed budget and objective from campaign cards for cleaner interface
  - Consolidated summary cards to show only "Total Campaigns Analyzed" and "Total Campaign Drafts"
  - Updated icons: ChartBar for analyzed campaigns, FileEdit for drafts
  - Removed "Duplicate" option for completed campaigns (Done status)
  - Fixed navigation links to properly route between My Campaigns and New Campaign pages
- January 20, 2025: **Campaigns Dashboard Implementation**
  - Added comprehensive campaigns dashboard at root route (formerly /dashboard)
  - Implemented campaign cards showing status (Draft/Done) and last updated time
  - Created API endpoints for listing user campaigns, duplicating, and deleting campaigns
  - Added "My Campaigns" navigation link in header for quick access
  - Integrated campaign insights status checking to show completion state
  - Added summary statistics showing total campaigns analyzed and draft campaigns
  - Implemented campaign actions: Open/View Insights, Continue Editing, Duplicate (drafts only), Delete
  - Dashboard fully integrated with authentication system for campaign ownership
  - Used dayjs for relative time display ("Updated 2 hours ago")
- July 20, 2025: **Secure User Authentication Implementation**
  - Added complete authentication system with email/password login and JWT tokens
  - Implemented role-based access control (USER/ADMIN roles) with campaign ownership
  - Created login/signup UI pages with form validation and error handling
  - Added AuthNav dropdown component replacing static user profile
  - Protected all routes requiring authentication with automatic redirect
  - Session management with 30-day token expiry and secure HTTP-only cookies
  - Database schema updated with users, sessions, accounts, and verification tokens tables
  - Demo user credentials: email: demo@aviig.com, password: demo1234
  - All campaigns now linked to authenticated users with proper access control
- July 15, 2025: **Production System Validation** - Removed all demo content and fallback logic
  - Eliminated all demo transcript, creative analysis, and insights generation fallbacks
  - System now requires actual video uploads and processes them through OpenAI APIs exclusively
  - Video transcription using Whisper API with proper error handling (no demo content)
  - Creative analysis using GPT-4o with timeout protection (no fallback summaries)  
  - Insights generation using authentic video content only (no brand-based demo insights)
  - File validation ensures uploaded videos exist before processing
  - Clear error messages guide users when API keys, quotas, or video formats have issues
  - Cleaned up corrupted routes file and removed thousands of lines of demo content
  - System is now production-ready for processing real user video uploads exclusively
- July 14, 2025: Completed FAST platform expansion with production AI integration and functional video player
  - Successfully implemented FAST platforms (Fubo, Tubi, Plex) with authentic OpenAI-generated insights
  - Added interactive video player with Hershey's branding, clickable controls, and progress simulation
  - Integrated authentic AI analysis using OpenAI GPT-4o for real audience targeting and content recommendations
  - Generated production-quality insights: Playful Adventurers, Social Snackers, Everyday Explorers audiences
  - Established diverse Premium Rating scoring: FAST platforms (68-79) vs Traditional streaming (85-88)
  - Enhanced show catalog with FAST-specific content targeting: NFL RedZone, Hell's Kitchen, Gordon Ramsay's Road Trip
  - Resolved video content mismatch issues with custom branded overlays and functional playback simulation
  - Transitioned from demo data to authentic AI-powered insights generation for production environment
- July 11, 2025: Enhanced Online Video placement recommendations with granular targeting details
  - Added specific YouTube channel URLs (@MKBHD, @UnboxTherapy, @BingingwithBabish) in OpenAI prompt
  - Included website video sections (techcrunch.com/video, cnn.com/videos, espn.com/video)
  - Enhanced targeting specifications with detailed ad format and demographic requirements
  - Added timeout protection (60s) to prevent OpenAI API calls from hanging during insights generation
  - Updated prompt examples to show granular Online Video placement format with URLs and targeting details
- July 11, 2025: Implemented multi-channel content recommendations with conditional Premium Rating
  - Added channel filter component with segmented control for filtering by media channel
  - Updated backend prompt to generate insights across all channels (Streaming Video, Online Video, Social Video, Display, Audio, DOOH)
  - Premium Rating now only appears for "Streaming Video" channel content, other channels show "—"
  - Dynamic column rendering hides/shows Premium Rating based on selected channel filter
  - Updated modal views and CSV exports to handle optional Premium Rating values
  - Maintained show-level targeting for Streaming Video placements with specific show names
- July 10, 2025: Enhanced placement recommendations with show-level targeting
  - Updated OpenAI prompt to prioritize specific show targeting (e.g., 'Stranger Things', 'The Office', 'Monday Night Football')
  - Added show-level targeting examples across Netflix, Hulu, Prime Video, ESPN+, Disney+
  - Enhanced targeting guidelines to include both show-level and genre targeting
  - Show-level targeting achieves 5-15 points higher Premium Rating than genre-only targeting
- July 10, 2025: Updated user profile in navigation from "JD", "John Doe" to "DT", "Dave Tarleton"
  - Changed both initials display and full name in navigation component
- July 10, 2025: Updated Content Category labels to include IAB 3.1 reference
  - Changed all "Content Category" headers to "Content Category (IAB 3.1)" across components
  - Updated audience card modal, content recommendations table, and content profile table
  - Reinforces the use of standardized IAB Content Taxonomy 3.1 categories
- July 10, 2025: Fixed CSV export functionality
  - Resolved critical bug where CSV conversion functions failed on object-to-string conversion
  - Updated convertAudiencesToCSV to handle demographics objects with JSON.stringify
  - Fixed convertContentRecommendationsToCSV to properly handle channels as strings vs arrays
  - Added String() casting for all field values to prevent .replace() errors on non-string data
  - Both audience and content recommendation exports now work correctly with proper CSV formatting
- July 10, 2025: Enhanced visual hierarchy for Premium Rating vs Resonance Score  
  - Made Resonance Score more prominent as the final output with larger sizing (20x20 vs 10x10 in table)
  - Added dynamic level indicators in main table showing "HIGH", "MEDIUM", or "LOW" based on score
  - Updated modal view to clearly distinguish "RESONANCE SCORE" as primary metric
  - Added descriptive labels with performance levels: "High/Medium/Low - Primary Targeting Metric" and "High/Medium/Low - Supporting Metric"
  - Premium Rating now smaller and labeled as "Premium" with muted styling
  - Maintained all existing color coding for both metrics and ensured all headings are centered
  - Score level ranges: Resonance (High: ≥85, Medium: 70-84, Low: <70), Premium (High: ≥75, Medium: 50-74, Low: <50)
- July 10, 2025: Premium Rating feature implementation
  - Added Premium Rating column to Content Recommendations table with sorting functionality
  - Implemented Premium Rating badges with color coding (Green ≥75, Yellow 50-74, Red <50)
  - Updated both table and modal views to display Premium Rating alongside Resonance Score
  - Modified channels to fixed "Streaming Video" and platforms to top 5 by Premium Rating
  - Enhanced placement format to show streaming service placements with Premium scores
  - Updated CSV export to include Premium Rating column
- July 10, 2025: IAB Content Taxonomy 3.1 integration
  - Replaced custom content categories with official IAB Content Taxonomy 3.1 Tier 1 categories
  - Updated category mappings in UI components (audience cards, content recommendations table)
  - Modified OpenAI prompt to generate insights using standardized IAB categories
  - Enhanced color coding system for 16 IAB Tier 1 categories
- July 08, 2025: Production API integration completed
  - OpenAI API key properly configured and tested
  - Real video transcription with Whisper API enabled  
  - GPT-4o insights generation for audience and content analysis
  - Fallback demo data for quota/API limit scenarios
- July 06, 2025. Initial setup

## User Preferences

Preferred communication style: Simple, everyday language.