# AVIIG - Agentic Video Intelligence Insights Generator

## Overview

AVIIG is an enterprise-grade web application that analyzes video content and brand briefs to generate actionable marketing insights. The system uses AI (OpenAI GPT-4o and Whisper) to process video creatives and provide audience targeting recommendations with algorithmic relevance scoring.

## Features

- **AI-Powered Video Analysis**: Uses OpenAI Whisper for transcription and GPT-4o for content analysis
- **Premium Rating System**: Dual-metric scoring with Premium Rating and Resonance Score
- **IAB 3.1 Content Taxonomy**: Standardized content categorization
- **Real-time Progress Tracking**: WebSocket-based progress updates during analysis
- **CSV Export**: Export audience segments and content recommendations
- **Responsive Design**: Mobile-first approach with shadcn/ui components

## Technology Stack

### Frontend
- React 18 with TypeScript
- Wouter for client-side routing
- shadcn/ui component library with Radix UI primitives
- TailwindCSS with CSS variables for theming
- TanStack Query for server state management
- Vite for build tooling

### Backend
- Node.js with Express.js REST API
- Drizzle ORM with PostgreSQL
- OpenAI SDK for AI integration
- WebSocket server for real-time updates
- Multer for file uploads

### Database
- Neon serverless PostgreSQL
- Schema includes campaigns, creative assets, insights, and users

## Getting Started

### Prerequisites
- Node.js 20+
- PostgreSQL database
- OpenAI API key

### Installation

1. Clone the repository:
```bash
git clone https://github.com/yourusername/aviig.git
cd aviig
```

2. Install dependencies:
```bash
npm install
```

3. Set up environment variables:
```bash
DATABASE_URL=your_postgresql_connection_string
OPENAI_API_KEY=your_openai_api_key
NODE_ENV=development
```

4. Run database migrations:
```bash
npm run db:push
```

5. Start the development server:
```bash
npm run dev
```

## Usage

1. **Planning Phase**: Create a campaign with brand brief and upload video assets
2. **Analysis Phase**: AI processes videos and generates insights
3. **Insights Phase**: Review audience segments and content recommendations with Premium Rating and Resonance Scores

## API Endpoints

- `POST /api/campaigns` - Create new campaign
- `GET /api/campaigns/:id` - Get campaign details
- `GET /api/campaigns/:id/insights` - Get campaign insights
- `GET /api/campaigns/:id/export/audiences` - Export audience data as CSV
- `GET /api/campaigns/:id/export/content` - Export content recommendations as CSV
- `POST /api/campaigns/:id/videos` - Upload video assets

## Scoring System

### Resonance Score (Primary Metric)
- **High**: ≥85 (Primary targeting metric)
- **Medium**: 70-84
- **Low**: <70

### Premium Rating (Supporting Metric)
- **High**: ≥75
- **Medium**: 50-74
- **Low**: <50

## Content Categories

Uses IAB Content Taxonomy 3.1 Tier 1 categories including:
- Automotive
- Business and Finance
- Entertainment
- Healthy Living
- And 12 other standardized categories

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

This project is proprietary software. All rights reserved.

## Support

For support and questions, please contact the development team.