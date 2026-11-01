# Lead Hub

# PRODUCT SPECIFICATION: OASIS Lead Intelligence & Automation Engine

## 1. Context & Purpose

I am building a high-performance B2B Revenue Operations (RevOps) and Lead Intelligence dashboard named "OASIS". 

The primary objective is to ingest inbound leads from multiple marketing funnels, score them using a hybrid model (Firmographic Rules + AI Intent Analysis), and visually route them into priority action tiers (Tier 1 Hot, Tier 2 Warm, Tier 3 Low Intent) to optimize speed-to-lead.

## 2. Aesthetic & Visual Direction

- **Style:** Dark mode, high-contrast, modern developer/SaaS aesthetic (linear/Vercel inspired).

- **Color Palette:** Deep background slate/zinc (#020617 / #0f172a), glowing accent highlights.

  - **Tier 1 (Hot):** Emerald Green (#10b981)

  - **Tier 2 (Warm):** Amber/Gold (#f59e0b)

  - **Tier 3 (Low Intent):** Muted Slate (#64748b)

- **Typography:** Inter or System Sans-serif, sharp geometric layout.

- **Components:** Shadcn/UI primitives, Lucide React icons, high-density data tables, sliding drawer modals, metric cards with telemetry indicators.

## 3. Technology Stack & Integrations

- **Frontend Framework:** Next.js (App Router), Tailwind CSS, TypeScript.

- **UI Libraries:** Shadcn UI, Radix UI Primitives, Lucide-react.

- **Data Visualizations:** Tremor UI / Recharts for telemetry cards.

- **Database & Backend Realtime:** Supabase Postgres & Realtime Subscriptions.

## 4. Core Features & Layout Architecture

### Screen 1: Executive Telemetry & Header

- Top App Header displaying: "OASIS Engine" logo, live system badge ("n8n Pipeline Active" in emerald green), and refresh button.

- 3 Top Aggregate KPI Cards:

  1. Total Ingested Leads (e.g., 1,284)

  2. Tier 1 Conversion Rate (e.g., 34.2%)

  3. Avg. Speed-to-Lead (e.g., 1.8s)

### Screen 2: Real-time Live Lead Stream Table

Build a real-time responsive data table with the following columns:

- **Lead / Company:** Contact Name + Subtext of Company Name.

- **Budget:** Text pill showing declared budget range (e.g., "$25,000+").

- **Firmo / AI Score:** Fractional score breakdown (e.g., "45 / 48").

- **Total Score:** Bold score out of 100 (e.g., "93 / 100").

- **Tier Status Badge:** Visual badge using semantic colors (`Hot - Tier 1`, `Warm - Tier 2`, `Low - Tier 3`).

- **Action Column:** "Inspect" button opening the Slide-over Inspection Drawer.

### Screen 3: Lead Intelligence Slide-Over Drawer (Modal)

When a user clicks "Inspect" on any lead row, trigger a right-aligned sliding drawer (`Sheet` component) displaying:

- **Header:** Lead Full Name, Title, and Company.

- **Score Breakdown:** Large metric showing Total Combined Score.

- **AI Scoring Reasoning Box:** A highlighted slate container showing the AI's generated reasoning text explaining why the lead received its score.

- **Raw Payload View:** Collapsible accordion showing full incoming JSON payload.

- **Action Bar:** Primary button for "Manual Override / Re-trigger Automation".

## 5. Mock Data Setup

Provide initial mock state data containing at least 3 diverse leads representing Tier 1 (Hot), Tier 2 (Warm), and Tier 3 (Low Intent) so all UI states, colors, and drawer triggers render immediately.

Please construct the complete application layout using modern components, responsive breakpoints, and polished micro-interactions.

use this reference and give me a greate result

https://planner.tremor.so/quotes/overview


make sure you select the best component and also I don't want any fansy generic component or UI, no generic icon or css style

This project was built with [Lovable](https://lovable.dev).

**Live app**: https://knltech-engine.lovable.app

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/7853ebc8-6213-46e6-93ef-674010e6e3b3).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
