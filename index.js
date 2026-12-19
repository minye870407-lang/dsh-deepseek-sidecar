/**
 * Host half of the DeepSeek sidecar bundle.
 *
 * The browser cannot read a cross-origin DeepSeek share page, so the Host
 * exposes one same-origin route that fetches the page through the web fetch
 * provider and returns the conversation text. Session creation and prompt
 * injection stay on the Client half (ctx.sessions), which owns navigation.
 */

import { readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { homedir } from "node:os";

const ROUTE_PATH = "/api/dsh-deepseek-sidecar/import";
const HISTORY_PATH = "/api/dsh-deepseek-sidecar/history";
/** Keep the returned context bounded so a huge share page cannot flood a Session. */
const MAX_CONTEXT_CHARS = 60000;
/** Cap the remembered share links so the stored list cannot grow without bound. */
const MAX_HISTORY = 50;

/**
 * Where recently imported share links are kept. This is the plugin's own data
 * file, not profile configuration: storing it here avoids restarting the plugin
 * (and dropping in-flight requests) every time a link is remembered.
 */
function historyFilePath() {
  const base = process.env.DSH_PROFILE_DIR || join(homedir(), ".dsh");
  return join(base, "dsh-deepseek-sidecar-history.json");
}

/** Strip HTML to a readable, whitespace-normalized text block. */
function htmlToText(html) {
  return String(html)
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/(p|div|li|h[1-6]|tr)>/gi, "\n")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/[ \t]+/g, " ")
    .replace(/\n\s*\n\s*\n+/g, "\n\n")
    .trim();
}

/** Pull the conversation text out of a fetched share page. */
function extractConversation(result) {
  const body = result?.body;
  if (!body || typeof body.content !== "string") return "";
  if (body.kind === "text") return body.content.trim();
  // HTML share pages render the conversation server-side into the markup.
  return htmlToText(body.content);
}

export const inject = ["webServer", "web"];

export function apply(ctx) {
  const webServer = ctx.webServer;
  const web = ctx.web;
  if (webServer === undefined || web === undefined) return;

  /** Longest derived title; long enough to recognize a conversation, short enough to fit a menu. */
  const MAX_TITLE_CHARS = 40;

  /**
   * Normalize one remembered entry. Older files stored bare URL strings, and a
   * row without a title still has to be selectable, so both shapes map to
   * `{ url, title }` with an empty title meaning "fall back to the URL".
   */
  const normalizeEntry = (value) => {
    if (typeof value === "string") return value.length > 0 ? { url: value, title: "" } : null;
    if (!value || typeof value !== "object") return null;
    const url = typeof value.url === "string" ? value.url : "";
    if (url.length === 0) return null;
    const title = typeof value.title === "string" ? value.title.slice(0, MAX_TITLE_CHARS) : "";
    return { url, title };
  };

  /**
   * Derive a human-readable title from the fetched conversation. DeepSeek share
   * pages lead with the first question, so its first meaningful line names the
   * conversation far better than the opaque share id in the URL.
   */
  const deriveTitle = (text) => {
    const lines = String(text || "")
      .replace(/\r\n?/g, "\n")
      .split("\n")
      .map((line) => line.replace(/\s+/g, " ").trim())
      .filter((line) => line.length > 0)
      .filter((line) => !/^来自分享的对话$/.test(line))
      .filter((line) => !/^该对话来自分享/.test(line))
      .filter((line) => !/^已思考/.test(line) && !/^Thought\b/.test(line));
    const first = lines[0] ?? "";
    if (first.length === 0) return "";
    return first.length > MAX_TITLE_CHARS ? `${first.slice(0, MAX_TITLE_CHARS)}…` : first;
  };

  /**
   * Read the plugin's own data file: remembered share links plus the prompt
   * template the user last saved. A bare array is the older shape and is read
   * as history only, so an existing file keeps working.
   */
  const readStore = async () => {
    try {
      const parsed = JSON.parse(await readFile(historyFilePath(), "utf8"));
      const rows = Array.isArray(parsed) ? parsed : Array.isArray(parsed?.history) ? parsed.history : [];
      return {
        history: rows.map(normalizeEntry).filter(Boolean),
        template: typeof parsed?.template === "string" && !Array.isArray(parsed) ? parsed.template : "",
      };
    } catch {
      // A missing or unreadable file simply means nothing has been stored yet.
    }
    return { history: [], template: "" };
  };

  const writeStore = async (store) => {
    try {
      await writeFile(historyFilePath(), JSON.stringify(store), "utf8");
    } catch (err) {
      console.warn("[dsc] could not persist sidecar data", err);
    }
    return store;
  };

  /**
   * Move a share link to the front of the remembered list, keeping the stored
   * title when a later call does not supply a better one.
   */
  const remember = async (url, title) => {
    const store = await readStore();
    const prior = store.history.find((row) => row.url === url);
    const nextTitle = title || prior?.title || "";
    store.history = [{ url, title: nextTitle }, ...store.history.filter((row) => row.url !== url)]
      .slice(0, MAX_HISTORY);
    return writeStore(store);
  };

  /** Drop one remembered link so the user can prune the history list. */
  const forget = async (url) => {
    const store = await readStore();
    store.history = store.history.filter((row) => row.url !== url);
    return writeStore(store);
  };

  /** Persist the user's prompt template so it survives reloads and other browsers. */
  const saveTemplate = async (template) => {
    const store = await readStore();
    store.template = template;
    return writeStore(store);
  };

  /**
   * Register a route. A duplicate path means another live generation of this
   * plugin already owns it; that is a real fault, so fail loudly instead of
   * silently keeping a handler built from stale code. Returning a no-op
   * disposer here would leak that stale route for the life of the process.
   */
  const registerRoute = (route) => {
    try {
      return webServer.register(route);
    } catch (err) {
      throw new Error(
        `route ${route.path} is already owned by another plugin instance: ${err instanceof Error ? err.message : String(err)}`,
      );
    }
  };

  const readBody = async (req, maxChars) => {
    let data = "";
    await new Promise((resolve, reject) => {
      req.on("data", (chunk) => {
        data += chunk;
        if (data.length > maxChars) reject(new Error("body too large"));
      });
      req.on("end", resolve);
      req.on("error", reject);
    });
    return JSON.parse(data || "{}");
  };

  const disposeImport = registerRoute({
    kind: "exact",
    path: ROUTE_PATH,
    handler: async (req, res) => {
      const send = (status, payload) => {
        res.writeHead(status, { "content-type": "application/json" });
        res.end(JSON.stringify(payload));
      };
      if (req.method !== "POST") {
        send(405, { error: "Method not allowed" });
        return;
      }
      let url = "";
      try {
        const parsed = await readBody(req, 10000);
        url = typeof parsed.url === "string" ? parsed.url.trim() : "";
      } catch {
        send(400, { error: "Invalid request body" });
        return;
      }
      if (!/^https:\/\/chat\.deepseek\.com\/share\/[A-Za-z0-9_-]+$/.test(url)) {
        send(400, { error: "Not a DeepSeek share link" });
        return;
      }
      try {
        const result = await web.fetch({ url });
        const text = extractConversation(result);
        if (text.length === 0) {
          send(502, { error: "Could not read the conversation from that link" });
          return;
        }
        // Persist the link and a readable title for the history dropdown.
        const title = deriveTitle(text);
        await remember(result?.url ?? url, title);
        send(200, {
          url: result?.url ?? url,
          title,
          truncated: Boolean(result?.truncated) || text.length > MAX_CONTEXT_CHARS,
          text: text.slice(0, MAX_CONTEXT_CHARS),
        });
      } catch (err) {
        send(502, { error: err instanceof Error ? err.message : "Fetch failed" });
      }
    },
  });

  const disposeHistory = registerRoute({
    kind: "exact",
    path: HISTORY_PATH,
    handler: async (req, res) => {
      const send = (status, payload) => {
        res.writeHead(status, { "content-type": "application/json" });
        res.end(JSON.stringify(payload));
      };
      if (req.method === "GET") {
        const store = await readStore();
        send(200, { items: store.history, template: store.template });
        return;
      }
      if (req.method === "POST") {
        let body;
        try {
          body = await readBody(req, 200000);
        } catch {
          send(400, { error: "Invalid request body" });
          return;
        }
        const url = typeof body?.url === "string" ? body.url.trim() : "";
        const title = typeof body?.title === "string" ? body.title.trim() : "";
        const remove = typeof body?.remove === "string" ? body.remove.trim() : "";
        const hasTemplate = typeof body?.template === "string";
        if (!url && !hasTemplate && !remove) {
          send(400, { error: "Missing url, template or remove" });
          return;
        }
        if (remove) await forget(remove);
        if (url) await remember(url, title);
        if (hasTemplate) await saveTemplate(body.template);
        const store = await readStore();
        send(200, { items: store.history, template: store.template });
        return;
      }
      send(405, { error: "Method not allowed" });
    },
  });

  return () => {
    disposeImport();
    disposeHistory();
  };
}
