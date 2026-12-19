# DeepSeek sidecar

![DeepSeek sidecar panel](./preview.svg)

**Turn a DeepSeek web conversation into a DeepSeek Harness session — in three clicks.**

DeepSeek's web app forbids embedding (`frame-ancestors none`), so this plugin does not try to put Chat inside a panel. It sits beside the session instead: you chat in the real DeepSeek web app, share the result, and import exactly the turns you want as DSH context.

## The workflow

1. **Open** — the sidecar panel has one button that opens `https://chat.deepseek.com/` in a new tab. Your existing login, history, and model choice all work normally.
2. **Share** — when DeepSeek has produced something worth keeping, press **Share** and copy the link.
3. **Import** — paste the link into the sidecar. The plugin reads the whole share page, strips the HTML, and splits the conversation into turns with role labels.
4. **Pick and run** — tick the turns you want, optionally edit them in place, then press **Run as DSH task**. A new DSH session is created with the selected text as injected context.

Nothing is retyped, and you never copy-paste a 3000-word answer by hand again.

## What the panel gives you

- **Per-turn selection** — the split view shows each user/assistant turn separately, so you can import one answer without dragging the rest of the conversation along.
- **Inline editing** — if the split is wrong, the panel falls back to a single editable text block; delete what you do not want before running.
- **Prompt template** — save a reusable prefix (for example "以下是我在 DeepSeek 上得到的设计方案，请在此基础上……") so every import arrives with your framing already attached.
- **History** — the last 50 imported links are remembered with a readable title derived from the conversation's first meaningful line, so you can re-import an earlier thread from a dropdown.

## How the Host half works

The browser cannot read a cross-origin DeepSeek share page, so the bundle exposes two same-origin routes:

| Route | Purpose |
|---|---|
| `POST /api/dsh-deepseek-sidecar/import` | Fetches one share page through the `ctx.web` fetch provider, strips HTML to text, derives a title, and returns the conversation (capped at 60,000 characters). |
| `GET/POST /api/dsh-deepseek-sidecar/history` | Reads and writes the local store: remembered links, their titles, and the saved prompt template. |

Both routes are registered with WebServer's default `required` authentication rule, and DSH's connection layer additionally enforces source checks — `Host` must be loopback or an explicitly trusted authority, an attached `Origin` must match, and `sec-fetch-site: cross-site` is refused. The import route also validates the URL shape against `^https://chat.deepseek.com/share/[A-Za-z0-9_-]+$` before making any outbound request, so the fetch provider can never be pointed at an arbitrary address.

## Data and privacy

- Only share links and derived titles are persisted, in `dsh-deepseek-sidecar-history.json` inside the profile directory.
- Conversation text is held in memory for the duration of the import and is written only into the DSH session you create.
- The plugin contacts `chat.deepseek.com` and nothing else.

## Requirements

- DeepSeek Harness `>=0.2.3`
- Client platform `web`
- `@deepseek-ai/dsh-client-ui-conversation` (provided by DSH)

## Limitations

- Import reads DeepSeek's rendered share page, so a change to that page's markup can break text extraction.
- Very long conversations are truncated at 60,000 characters; the panel reports when that happened.
- Only `chat.deepseek.com/share/…` links are accepted, by design.
