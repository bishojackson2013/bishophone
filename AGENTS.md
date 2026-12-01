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
- Orders are created only via the `place_order` SQL function (prices/stock read from DB, stock reserved atomically); never insert orders from the client. Why: clients can't tamper with prices.
- Admin access = `has_role(uid,'admin')` in RLS; first signed-up account becomes admin via trigger. Why: owner-only dashboard without a separate setup step.
- Product images live in a private storage bucket and are stored as long-lived signed URLs. Why: workspace blocks public buckets.
- Paymob card payments are marked paid only by the HMAC-verified webhook at /api/public/paymob/webhook. Why: no client-side payment confirmation.

- Product recommendations come from an AI server function that returns only ids of active products, falling back to same-category picks. Why: AI output is never trusted to invent products or prices.
- Customer accounts live at /account; orders get `user_id` via column default `auth.uid()` and customers read them only through `my_orders()`. Why: no client-side order writes and no customer access to the orders table.
- Visual style is iOS-like glass via `glass`/`glass-strong` utilities in styles.css, plus a mobile bottom tab bar. Why: one consistent look.
