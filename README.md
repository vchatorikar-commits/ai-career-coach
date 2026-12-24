# Pathway AI

An Expo + React Native mobile MVP for an AI career coach and personalized learning product.

## Included in this build

- Guided learner profile and goal assessment
- Personalized career recommendations
- An 8-week learning roadmap
- Contextual, profession-based lesson screen
- Practical assignment submission and rubric-style feedback
- Skill-development and milestone progress views

Accounts, plans, lesson answers and progress are saved in Supabase. OpenAI suggests roles and writes the 8-week plan, each lesson, coach replies and practice feedback. If OpenAI is unavailable, learners see standard lessons.

## Run on a phone

1. Install **Expo Go** on an Android or iPhone.
2. From this folder, run `npm start`.
3. Scan the QR code with Expo Go.

## Verify locally

```bash
npm run typecheck
npm test
npx expo export --platform android
```

## Deploy the web app with Vercel

This repository is ready to deploy as an Expo web app. In Vercel:

1. Import `vchatorikar-commits/ai-career-coach` from GitHub.
2. Set **Root Directory** to `ai-career-coach`.
3. Leave the build settings to the included `vercel.json`:
   - Build Command: `npm run build:web`
   - Output Directory: `dist`
4. Add the production environment variables from `.env.example` using the real
   Supabase project values. Do not enter them in the repository.
5. Deploy. Set the branch you want public releases from (normally `main`).

Every push to the selected production branch deploys to the production URL.
Pushes to other connected branches create a Vercel preview deployment.

For a phone shortcut, open the production URL in the mobile browser and use
the browser's **Add to Home Screen** action. The web version is not yet an
offline-capable PWA; it will still open as a convenient home-screen shortcut.

## AI and backend

The OpenAI-powered career planner lives in `supabase/functions/generate-career-plan` so API keys never reach the mobile app.

### Deploy the secure AI function

The project expects `OPENAI_API_KEY` to be set as a Supabase Edge Function secret. It must never be named with `EXPO_PUBLIC_`, added to `.env`, committed, or placed in Vercel. The default model is `gpt-6-luna`; set the optional `OPENAI_MODEL` secret to use another.

After logging in to the Supabase CLI and linking the right project, deploy only the function:

```bash
supabase functions deploy generate-career-plan
```

The app calls this function using the signed-in learner's Supabase session. The function verifies that session before calling OpenAI, applies Pathway's curriculum rules, and checks every result before returning it. Deploy it again whenever a file in its folder changes.
