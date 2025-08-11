# Data Alchemist (Next.js + TypeScript)

An AI-enabled spreadsheet cleaner + rule configurator. Upload **clients**, **workers**, and **tasks** CSV/XLSX; edit inline with validations; build rules and set prioritization weights; export cleaned CSVs + `rules.json`.

## ✨ Features (MVP)
- Upload & parse `.csv`/`.xlsx` for 3 entities
- Editable tables (MUI DataGrid) with **cell highlighting** on validation errors
- **Validation Summary** panel
- **Rule Builder** UI → exports `rules.json`
- **Prioritization** sliders → persisted locally, included in export
- **Export** all: `clients.cleaned.csv`, `workers.cleaned.csv`, `tasks.cleaned.csv`, `rules.json`
- Sample data in `/public/samples`

## 🧭 Project Structure
```
pages/
  index.tsx         # Upload, edit, validate, export
  rules.tsx         # Rule builder UI
  priorities.tsx    # Prioritization sliders
  api/ai-query.ts   # Placeholder for AI/NL features
components/
  FileUploader.tsx
  DataGridEditor.tsx
  ValidationSummary.tsx
  RulesForm.tsx
  PrioritySliders.tsx
utils/
  parser.ts         # CSV/XLSX parsing
  validator.ts      # Core validations (8+)
  export.ts         # CSV + text downloads
public/samples/     # Example CSVs
```

## 🚀 Getting Started
```bash
# 1) Install deps
npm i

# 2) Run dev server
npm run dev

# 3) Open
http://localhost:3000
```

> If you plan to use AI features, copy `.env.example` to `.env.local` and add your keys, then wire your provider in `pages/api/ai-query.ts`.

## ✅ Implemented Validations (examples)
- Missing required columns (clients/workers/tasks)
- Duplicate IDs
- Malformed `AvailableSlots`
- Out-of-range `PriorityLevel`, `Duration`, `MaxConcurrent`, `MaxLoadPerPhase`
- Broken `AttributesJSON` in clients
- Unknown references in `RequestedTaskIDs`
- Skill coverage: every `RequiredSkills` has a matching worker
- Max-concurrency feasibility (simplified): `MaxConcurrent` ≤ qualified workers

> Add more cross-entity checks, e.g., phase-slot saturation, overloaded workers, circular co-run groups, etc. in `utils/validator.ts`.

## 🧠 AI Stretch Hooks
- Natural language search & modifications
- Natural language → rule converter
- AI rule recommendations & error corrections
Hook into `pages/api/ai-query.ts` and front-end controls.

## 📦 Export
Click **Export Cleaned CSVs + rules.json** on the home page. It bundles all 3 entities and the latest rules/priorities.

## 🛠 Notes
- Tables auto-revalidate on edits
- Rules/priorities persist in `localStorage`
- MUI DataGrid used for robust editing UX
- Keep IDs unique: `ClientID`/`WorkerID`/`TaskID`

## 🧪 Samples
Find ready-to-upload CSVs in `/public/samples`.

---

Built for the Digitalyz assessment.
