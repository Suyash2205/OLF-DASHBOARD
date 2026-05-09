# OLF Dashboard — admission & fees portal

Staff-only [Next.js](https://nextjs.org) app that reads and writes your **Google Sheets** (fees workbook first), with optional **Apps Script** webhooks so edits in Sheets refresh the site quickly. Deploy on **Vercel**; keep code on **GitHub**.

## Local development

1. Copy [`.env.example`](.env.example) to `.env.local` and fill values.
2. `npm install` then `npm run dev`.
3. Open [http://localhost:3000](http://localhost:3000), sign in with Google, open **Dashboard → Fees**.

### Google Cloud

1. Create a project → **APIs & Services** → enable **Google Sheets API**.
2. **OAuth consent screen** (Internal or External + test users).
3. **Credentials** → OAuth **Web client**:
   - Authorized JavaScript origins: `http://localhost:3000`, your Vercel production URL, preview URLs if staff will test there.
   - Authorized redirect URIs: `http://localhost:3000/api/auth/callback/google`, `https://<production>/api/auth/callback/google`, and preview callbacks as needed.
4. Set `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` in `.env.local`.

### Auth secret

Generate `AUTH_SECRET` (e.g. `openssl rand -base64 32`) and set `AUTH_URL` to your current origin (`http://localhost:3000` locally).

### Sheet tab name

If the fees table is **not** on `Sheet1`, set `SPREADSHEET_FEES_TAB` to the exact tab name (e.g. `Fee details`). Finance summary range: override `FINANCE_SUMMARY_RANGE` if your Summary block differs.

## GitHub

```bash
git add -A
git commit -m "Initial OLF portal"
git branch -M main
git remote add origin https://github.com/<your-org>/OLF-DASHBOARD.git
git push -u origin main
```

Do **not** commit `.env.local`. `.env.example` is safe to commit.

## Vercel

1. **New Project** → import the GitHub repo → Framework: Next.js.
2. Environment variables (Production and Preview): paste everything from `.env.example` with real values (`AUTH_URL` must match each deployment host, or use the production URL only and skip preview sign-in).
3. Redeploy after changing env vars.
4. Add the same redirect URIs in Google Cloud for your `*.vercel.app` host if you use previews.

## Sheet → site refresh

See [docs/GOOGLE_APPS_SCRIPT.md](docs/GOOGLE_APPS_SCRIPT.md) for the `onEdit` webhook that calls `/api/webhooks/google-sheets` with `SHEETS_WEBHOOK_SECRET`.

## API (authenticated)

- `GET /api/sheets/[spreadsheetId]/values?range=...` — read A1 range (must be an allowed spreadsheet id).
- `PATCH /api/sheets/[spreadsheetId]/values` — fees row update (`mode: "row"`, `sheetRow`, `fields`).

## License

Private / internal use for OLF High School.
