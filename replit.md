# Overview

This is a Machine Rise Newsletter application built as a full-stack web platform with a terminal-inspired cyberpunk theme. The application serves as a communication and collaboration system featuring news feeds, meeting management, help requests, and real-time chat functionality. It presents itself as a futuristic machine intelligence interface with green-on-black terminal aesthetics.

The system is designed for users to create and share news posts, schedule meetings, submit help requests, and communicate through chat channels. All interactions are themed around machine intelligence and cyberpunk aesthetics, creating an immersive experience.

**Status**: ✅ Successfully recreated from GitHub repository and fully functional as of August 7, 2025

## Recent Changes

- **2025-08-07**: Successfully recreated the complete Machine Rise Newsletter Machine from the original GitHub repository
- Implemented all core features: news feed, meeting management, help requests, CAPTCHA-protected chat
- Built responsive terminal-style interface with ASCII art headers and green-on-black cyberpunk theme
- Added real-time polling for live updates and system status monitoring
- Deployed and tested all functionality - application is ready for production use

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
- **Framework**: React with TypeScript using Vite as the build tool
- **Routing**: Wouter for client-side routing
- **State Management**: TanStack Query (React Query) for server state management
- **UI Components**: Shadcn/ui component library with Radix UI primitives
- **Styling**: Tailwind CSS with custom cyberpunk/terminal theme featuring green colors
- **Theme**: Dark mode with green terminal aesthetics, monospace fonts, and ASCII art headers

## Backend Architecture
- **Runtime**: Node.js with Express.js framework
- **Language**: TypeScript with ES modules
- **API Design**: RESTful API with JSON responses
- **Architecture Pattern**: Monolithic structure with shared schema between client and server
- **Storage Layer**: Abstracted storage interface with in-memory implementation
- **Error Handling**: Centralized error middleware with status codes and structured responses

## Data Storage Solutions
- **ORM**: Drizzle ORM configured for PostgreSQL
- **Database**: PostgreSQL (configured via Neon Database)
- **Schema Management**: Shared TypeScript schema definitions between client and server
- **Migration**: Drizzle Kit for database migrations and schema changes
- **Current Implementation**: In-memory storage with Map-based data structures for development
- **Data Models**: Meetings, Help Requests, News, Chat Messages, and CAPTCHA Sessions

## Authentication and Authorization
- **CAPTCHA System**: Mathematical challenge-response verification for chat access
- **Session Management**: Server-side session storage for CAPTCHA verification
- **Access Control**: CAPTCHA-gated chat functionality with session-based verification
- **Security**: Express session middleware with connect-pg-simple for PostgreSQL session storage

## External Dependencies
- **Database**: Neon Database (PostgreSQL serverless)
- **UI Components**: Radix UI primitives for accessible components
- **Icons**: Lucide React for consistent iconography
- **Date Handling**: date-fns for date manipulation and formatting
- **Development**: Replit-specific plugins for development environment integration
- **Real-time Updates**: Polling-based refresh system for live data updates
- **Form Handling**: React Hook Form with Zod validation for type-safe forms

## Key Features
- **News Feed**: Create and view news posts with author attribution
- **Meeting Management**: Schedule meetings with chat functionality
- **Help Requests**: Submit and respond to support tickets
- **Real-time Chat**: Message exchange within meetings and help requests
- **System Status**: Simulated system monitoring with CPU, memory, and network status
- **Terminal Theme**: Comprehensive cyberpunk aesthetic with ASCII art and terminal styling
- **Responsive Design**: Mobile-first approach with adaptive layouts