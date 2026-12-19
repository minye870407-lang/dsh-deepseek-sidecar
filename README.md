# dsh-deepseek-sidecar

English | [中文](README.zh.md)

A DeepSeek Chat sidecar for DeepSeek Harness: open web DeepSeek Chat beside the session, then pick and import a shared conversation as DSH session context.

## Why this exists

DeepSeek's web app refuses to be embedded in an iframe (`frame-ancestors none`), so "put chat.deepseek.com inside a panel" cannot work. This plugin takes a different route:

1. Open DeepSeek Chat in a new tab from the sidecar panel.
2. Hit **Share** in DeepSeek and copy the link.
3. Paste the link back into the sidecar; the plugin reads the whole conversation and splits it into turns.
4. Tick the turns you want and hit **Run as DSH task** — a new session is created with that context injected.

## Install

```sh
dsh plugin --profile web add @minye870407-lang/dsh-deepseek-sidecar
```

Or from a local checkout:

```sh
dsh plugin --profile web add /path/to/dsh-deepseek-sidecar
```

Restart DSH Web (or reload the page); a **DeepSeek** entry appears in the session toolbar.

## Features

| Feature | Description |
|---|---|
| Sidecar entry | Toolbar button that opens the DeepSeek panel |
| Open Chat | Opens `https://chat.deepseek.com/` in a new tab |
| Share-link import | Paste a `https://chat.deepseek.com/share/<id>` link to read it |
| Turn splitting | Splits the conversation into turns you can tick or edit |
| Run as DSH task | Creates a new session with the selected context injected |
| History | Remembers the last 50 imported share links and their titles |
| Prompt template | Saves a reusable prefix template for imports |

## Configuration

No configuration is required. The Host keeps its optional data file at `dsh-deepseek-sidecar-history.json` inside the profile directory.

## Permissions and data

- The plugin fetches share pages through `ctx.web`'s fetch provider and accepts only `https://chat.deepseek.com/share/*` links.
- Fetched conversation text is used locally to create the session; it is not sent to any third-party service.
- History stores only share links and titles, inside the local profile directory.
- The Host routes `api/dsh-deepseek-sidecar/import` and `api/dsh-deepseek-sidecar/history` use WebServer's default `required` authentication rule and pass through DSH's connection source checks (`sec-fetch-site`, `Origin`, `Host`).

## Compatibility

- DSH `>=0.2.3` (`engines.dsh`)
- Client platform: `web`
- Injects: `@deepseek-ai/dsh-client-ui-conversation`

## Development

```sh
node --check index.js
node --check client.js
```

## License

MIT
