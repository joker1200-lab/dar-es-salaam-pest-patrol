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
  which are enabled; `get_connector_setup_url` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.

<!-- LOVABLE:END -->

## Website architecture

- Keep the main marketing sections on the home route and fixed journal articles under `/journal/$slug`; the four-article collection is intentionally bounded.
- Validate booking input using the shared Zod schema on both client and server; write requests only through the server handler to keep personal data private.
- Owner notifications follow successful booking storage and use the request ID for email idempotency; notification failure must not lose the request.
- Keep calculator rates explicitly illustrative until the owner supplies approved prices; cover calculation and input boundaries with tests.
- Use semantic color tokens, reduced-motion support, and CSS 3D-style chat controls to keep the animated site lightweight.
- V uses a single visit-only conversation; AI calls stay server-side, and live voice uses the shared relay and stable hook to preserve microphone cleanup and usage finalization.
