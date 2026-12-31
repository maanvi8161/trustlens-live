## Report

[Download our report] ## Report

[Download our report](Trust_Lens_Contribution.pdf)
# TRUSTLENS

An intelligent platform designed to help users identify potentially misleading messages, suspicious links and questionable online information.

## Live Website
[Open TRUSTLENS](https://trustlens-live.vercel.app/)

## Presentation
TO VIEW PRESENTATION(CLICK VIEW RAW)
[View Project Presentation](./TrustLens_Final.pptx)

## Technology Stack
- Next.js
- TypeScript
- React
- CSS

## Features
- Message analysis
- Risk assessment
- Indicators and explanations
- Safety recommendations

## Run Locally
1. Clone this repository.
2. Run `npm install`.
3. Run `npm run dev`.
4. Open http://localhost:3000.

## Team
TRUSTLENS Hackathon Team
This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.

## TrustLens: install and run

Requires Node.js 20.9 or newer (tested on 22).

```bash
npm install
npm run dev        # copies OCR files, then serves http://localhost:3000
npm test           # automated tests
npm run build && npm start
```

Optional link reputation (non-commercial use only): copy `.env.example` to `.env.local`, set `SAFE_BROWSING_API_KEY`, and restart. Without it, link results are labelled as basic structural analysis.

Start with `npm run dev` or `npm run build` (not `npx next ...`) so the OCR files get copied into `public/ocr`. See `MEMBER3_TEST_REPORT.md` for results and limitations.

### Optional Google Gemini AI

Add `GEMINI_API_KEY=your_key` to `.env.local` and restart. All four tabs then get an AI review on top of the rules.

- The AI can raise the risk level, never lower it. Claims stay "NOT VERIFIED".
- Without a key the app behaves as before. If Gemini fails, the rules result is shown with a note.
- Some private data is redacted first, but not all. Use made-up samples on the free tier.
- Screenshot images stay on the device; the extracted text is sent to Gemini.
- There is no rate limiting, so add it before public deployment.
