# Thumbnail A/B Tester 🎨

A simple tool to A/B test YouTube thumbnails before publishing.

## Features

- **Side-by-side comparison**: View thumbnail variants next to each other
- **Simulated YouTube feed**: See how thumbnails look in a realistic YouTube layout
- **Vote tracking**: Get feedback from others on which thumbnail performs best
- **CTR prediction**: Analyze visual elements (contrast, text readability, face detection)
- **Export results**: Save comparison data for future reference

## How It Works

1. Upload 2-4 thumbnail variants for a video
2. Share the comparison link with your audience/team
3. Collect votes and see which thumbnail wins
4. Use the simulated feed view to see thumbnails in context

## Tech Stack

- Next.js 15
- React 19
- No database needed - uses local storage + shareable URLs

## Getting Started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

## Use Cases

- **Content creators**: Test thumbnails before publishing
- **YouTube agencies**: Compare options with clients
- **A/B testing**: Run informal tests with your community
