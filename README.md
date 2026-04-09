# AI UI Builder

A hackathon project — an AI-powered UI builder chat app built with Next.js and Google Gemini. Describe the UI you want in plain English and the app generates interactive React components in real time.

## Features

- Conversational chat interface for generating UI components
- Powered by Google Gemini AI
- Live preview of generated components
- Persistent chat sessions
- Built with Next.js, Tailwind CSS, and shadcn/ui

## Getting Started

### 1. Install dependencies

```bash
npm install
```

### 2. Configure the Gemini API key

Copy the example env file and add your key:

```bash
cp .env.example .env.local
```

Then open `.env.local` and replace the placeholder with your actual Gemini API key:

```env
GEMINI_API_KEY=your_gemini_api_key_here
```

You can obtain a Gemini API key from [Google AI Studio](https://aistudio.google.com/app/apikey).

### 3. Run the development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Tech Stack

- [Next.js](https://nextjs.org) — React framework
- [Google Gemini](https://ai.google.dev/) — AI model
- [Tailwind CSS](https://tailwindcss.com) — Styling
- [shadcn/ui](https://ui.shadcn.com) — UI components
- [TypeScript](https://www.typescriptlang.org) — Type safety
