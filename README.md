# Booker - Personal Bookkeeping App

A modern personal finance management web application for budget tracking, spending analysis, and AI-powered financial insights.

## Features

- 📊 **Dashboard** - Interactive visualizations of your financial data
- 📁 **Bank Statement Upload** - Support for CSV format
- 🤖 **AI Categorization** - Automatic transaction categorization using GPT-4
- 💰 **Budget Tracking** - Create and monitor budgets across categories
- 🌍 **Multi-Currency** - Support for multiple bank accounts in different countries
- 💡 **AI Insights** - Personalized financial recommendations and insights
- 📱 **Mobile Responsive** - Works seamlessly on all devices

## Tech Stack

- **Frontend:** Next.js 16, React 19, TypeScript
- **Styling:** TailwindCSS 4, shadcn/ui, v0 templates
- **Backend:** Next.js API routes + Server Actions
- **Database:** Supabase (PostgreSQL)
- **AI:** OpenAI GPT-4
- **Charts:** Recharts
- **File Parsing:** Papa Parse (CSV)

## Getting Started

### Prerequisites

- Node.js 20+ (recommended)
- npm or yarn
- Supabase account
- OpenAI API key

### Installation

1. Clone the repository
2. Install dependencies:

```bash
npm install
```

3. Set up environment variables:

Copy `.env.example` to `.env.local` and fill in your credentials:

```bash
cp .env.example .env.local
```

Required environment variables:
- `NEXT_PUBLIC_SUPABASE_URL` - Your Supabase project URL
- `NEXT_PUBLIC_SUPABASE_ANON_KEY` - Your Supabase anon key
- `OPENAI_API_KEY` - Your OpenAI API key

### Database Setup

1. Create a new Supabase project
2. Run the database migrations (coming soon)
3. Update your `.env.local` with Supabase credentials

### Development

Run the development server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to see the app.

## Project Structure

```
booker/
├── app/              # Next.js App Router pages
├── components/       # Reusable UI components
├── lib/             # Utility functions and configurations
├── types/           # TypeScript type definitions
├── hooks/           # Custom React hooks
├── services/        # Business logic and external services
└── public/          # Static assets
```

## Deployment

Deploy to Vercel:

```bash
npm run build
```

Make sure to set up environment variables in your Vercel project settings.

## License

Personal project - All rights reserved
