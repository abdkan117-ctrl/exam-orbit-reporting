<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Project rules

- Scoring, ranking and analysis rules live only in `src/lib/scoring.ts` (pure, tested); `src/lib/reports.ts` maps results to PDF/analysis rows. Pages and PDFs must call these instead of re-implementing math, so every view ranks identically.
- PDFs are built in the browser (`src/lib/pdf.ts`, jsPDF with bundled Noto Sans for Turkish letters) and imported dynamically from click handlers, because jsPDF is browser-only.
- Course managers see only their course through database row rules; pages read with the browser client and rely on those rules rather than client-side filtering.
- Sheet texts and error snapshots are shared through `src/lib/sheet.ts`; retain saved deductions when editing old results so settings cannot silently rewrite historical scores.
- The exam detail route delegates result writes to SheetPhotoImport and keeps PDF exports separate, so photo review is the single entry path without duplicate draft state.
- Keep primary mobile navigation and the secondary-page sheet in AppShell, using shared Button controls; every existing section stays reachable without crowding the bottom bar.
