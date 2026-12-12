# Pathway AI

An Expo + React Native mobile MVP for an AI career coach and personalized learning product.

## Included in this build

- Guided learner profile and goal assessment
- Personalized career recommendations
- An 8-week learning roadmap
- Contextual, profession-based lesson screen
- Practical assignment submission and rubric-style feedback
- Skill-development and milestone progress views

The initial app deliberately uses seeded curriculum and in-memory learner state. It is a working product flow without requiring any secret keys or backend setup.

## Run on a phone

1. Install **Expo Go** on an Android or iPhone.
2. From this folder, run `npm start`.
3. Scan the QR code with Expo Go.

## Verify locally

```bash
npx tsc --noEmit
npx expo export --platform android
```

## Next production milestone

Connect Supabase for authentication, persisted learner profiles, curriculum tables, submissions, and row-level security. Add a Supabase Edge Function for the OpenAI-powered teacher and evaluator so API keys never reach the mobile app.
