# Contract Generator (oscc47)

A web app to generate legal documents (3 Cereri, Contestație, Recurs) from templates with a friendly, step-by-step (quiz) interface. Built with React + Vite + Tailwind, Supabase auth, and client-side DOCX templating.

## Features

- 3 Cereri, Contestație, Recurs generation from `.docx` templates
- Quiz-style forms with validation for required fields
- Automatic calculations (e.g., PV_Count = UC × 50)
- One-click ZIP for multiple cereri and single-file downloads for others
- Authentication (email/password, Google optional)
- Role/Email-based admin gate for `/admin`
- Bilingual (Română/Rusă) with quick language switch
- Animated first-visit splash screen with logo

## Tech Stack

- React (Vite)
- Tailwind CSS
- Supabase (auth + data)
- docx templating utilities (client-side) and `file-saver`

## Getting Started

1) Install dependencies
```
npm install
```

2) Environment variables (create `.env.local`)
```
VITE_SUPABASE_URL=your_supabase_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
# Optional: allow admin access by email
VITE_ADMIN_EMAILS=you@example.com,other@domain.com
```

3) Run
```
npm run dev
```

4) Build
```
npm run build
npm run preview
```

## App Structure (high level)

- `src/app/CereriPage.jsx` – 6-step quiz for 3 Cereri
- `src/app/ContestatiePage.jsx` – 5-step quiz, renders `contestatie471.docx`
- `src/app/RecursPage.jsx` – 5-step quiz, handles Simplu/Tardiv
- `src/components/AppLayout.jsx` – header, language switcher, footer
- `src/components/auth/*` – auth provider, login, protected routes
- `src/hooks/useI18n.jsx` – RU/RO dictionaries and provider
- `src/utils/docx.js` – templating utilities for DOCX rendering/zip
- `public/templates/*` – `.docx` templates used for generation

## Using the Quizzes

- Each step validates inputs; you can proceed only when current step is complete.
- Cereri: Personal → Judecătoria → MAI → Case → Finance (UC → PV_Count) → Hearing
- Recurs: Personal → Courts/Type → MAI → Case/Numbers/Dates → Tardiv Finance (if applicable)
- Contestație: Court → MAI → Client → Finance → Submit/Download

## Internationalization (i18n)

- Language switcher in the header (Română/Rusă)
- Texts managed via `useI18n.jsx` dictionaries

## Templates

- Place `.docx` templates under `public/templates/`
- Current templates include: `cerere1.docx`, `cerere2.docx`, `cerere3.docx`, `contestatie471.docx`, `Recurs1.docx`, `Recurs2.docx`

## License

Proprietary – internal project.
