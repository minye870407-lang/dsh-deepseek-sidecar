window.__ModuleLoader__.load({
  id: '@minye870407-lang/dsh-deepseek-sidecar',
  factory(require) {
    const React = require('react');
    const h = React.createElement;

    const PANEL_ID = 'deepseek-sidecar';
    const CHAT_URL = 'https://chat.deepseek.com/';
    // Document-relative on purpose: the GUI serves with `<base href="./">`, so a
    // leading slash would escape the entry directory and 404 (see skill-explorer).
    const IMPORT_ROUTE = 'api/dsh-deepseek-sidecar/import';
    const HISTORY_ROUTE = 'api/dsh-deepseek-sidecar/history';

    // NOTE: 这些常量必须在 apply() 之前声明。apply() 由宿主在工厂函数返回后立刻调用，
    // 若 const 留在工厂末尾，apply 执行时它们仍处于暂时性死区（TDZ），
    // 会抛 `ReferenceError: Cannot access 'CSS_TEXT' before initialization`，
    // 表现为前端 `web boot: 1 entry did not activate`。
    const NS = 'dsh-deepseek-sidecar';
    const CSS_TEXT = `
.dsc-panel{display:flex;flex-direction:column;height:100%;min-height:0;gap:10px;padding:14px 16px 16px;background:var(--dsw-alias-bg-base);color:var(--dsw-alias-label-primary);font-family:var(--dsw-font-family);box-sizing:border-box}
.dsc-toolbar{display:flex;align-items:center;gap:10px;flex:none}
.dsc-title{font-size:16px;font-weight:700;margin:0}
.dsc-row{display:flex;gap:8px;flex:none;align-items:center}
.dsc-field{display:flex;flex-direction:column;gap:4px;flex:none}
.dsc-fieldLabel{font-size:11px;color:var(--dsw-alias-label-tertiary)}
.dsc-select{color:var(--dsw-alias-label-primary);background:var(--dsw-specific-input-major);border:1px solid var(--dsw-alias-border-l2);border-radius:8px;padding:6px 8px;font-size:13px;max-width:220px}
.dsc-btn{color:var(--dsw-alias-label-primary);background:var(--dsw-specific-input-major);border:1px solid var(--dsw-alias-border-l2);border-radius:8px;padding:6px 12px;font-size:13px;cursor:pointer}
.dsc-btn:hover{background:var(--dsw-alias-interactive-bg-hover)}
.dsc-btn:disabled{opacity:.5;cursor:not-allowed}
.dsc-btn-primary{background:var(--dsw-alias-state-business-primary);border-color:transparent;color:#fff}
.dsc-import{display:flex;gap:8px;flex:none;align-items:center}
.dsc-input{flex:1;min-width:0;color:var(--dsw-alias-label-primary);background:var(--dsw-specific-input-major);border:1px solid var(--dsw-alias-border-l2);border-radius:8px;outline:none;padding:6px 10px;font-size:13px}
.dsc-input::placeholder{color:var(--dsw-alias-label-tertiary)}
.dsc-hint{margin:0;flex:none;font-size:12px;color:var(--dsw-alias-label-tertiary)}
.dsc-status{margin:0;flex:none;font-size:12px}
.dsc-status-ok{color:var(--dsw-alias-state-success,#2a9d5c)}
.dsc-status-error{color:#d64545}
.dsc-open{display:flex;flex-direction:column;gap:8px;flex:none;padding:12px 14px;border:1px solid var(--dsw-alias-border-l1);border-radius:10px;background:var(--dsw-specific-input-minor,var(--dsw-alias-bg-overlay,transparent))}
.dsc-openHint{margin:0;font-size:12px;line-height:1.5;color:var(--dsw-alias-label-tertiary)}
.dsc-fill{flex:1;min-height:0}
.dsc-preview{flex:1;min-height:0;display:flex;flex-direction:column;gap:8px;border:1px solid var(--dsw-alias-border-l1);border-radius:10px;padding:12px;overflow:hidden}
.dsc-previewHead{display:flex;align-items:center;gap:10px;flex:none}
.dsc-previewTitle{font-size:13px;font-weight:600;margin:0}
.dsc-segList{flex:1;min-height:0;overflow:auto;display:flex;flex-direction:column;gap:6px}
.dsc-seg{display:flex;gap:8px;align-items:flex-start;padding:8px;border:1px solid var(--dsw-alias-border-l1);border-radius:8px;background:var(--dsw-specific-input-major)}
.dsc-segCheck{margin-top:2px;flex:none}
.dsc-segBody{flex:1;min-width:0}
.dsc-segRole{font-size:11px;font-weight:600;color:var(--dsw-alias-label-tertiary);margin-bottom:3px}
.dsc-segRole-assistant{color:var(--dsw-alias-state-business-primary)}
.dsc-segText{font-size:12px;line-height:1.55;white-space:pre-wrap;word-break:break-word;max-height:160px;overflow:auto}
.dsc-segTextarea{width:100%;min-height:120px;font-size:12px;line-height:1.55;color:var(--dsw-alias-label-primary);background:var(--dsw-specific-input-major);border:1px solid var(--dsw-alias-border-l2);border-radius:8px;padding:8px;resize:vertical;font-family:var(--dsw-font-family)}
.dsc-empty{flex:1;display:flex;align-items:center;justify-content:center;color:var(--dsw-alias-label-tertiary);font-size:13px;border:1px dashed var(--dsw-alias-border-l2);border-radius:10px}
.dsc-mini{padding:4px 10px;font-size:12px;border-radius:6px}
.dsc-tplBar{display:flex;flex:none;justify-content:flex-end}
.dsc-tplBox{flex:none;display:flex;flex-direction:column;gap:6px;padding:10px;border:1px solid var(--dsw-alias-border-l1);border-radius:10px}
.dsc-tplText{min-height:150px}
.dsc-tplFoot{display:flex;gap:8px;align-items:center}
`;
    const zh = {
      'meta.title': 'DeepSeek 侧车',
      'meta.description': '把网页版 DeepSeek Chat 接到会话旁，挑选分享对话后导入为 DSH 会话上下文。',
      'entry.label': 'DeepSeek',
      'panel.title': 'DeepSeek Chat',
      'panel.open': '打开 DeepSeek Chat',
      'panel.openHint': 'DeepSeek 官方禁止其网页被内嵌（frame-ancestors none），所以这里改为在新标签页打开。聊出方案后点“分享”复制链接，回到这里读取、挑选要导入的段落。',
      'mode.label': 'DSH 模式',
      'ws.label': '工作区',
      'import.placeholder': '粘贴 DeepSeek 分享链接 …',
      'import.read': '读取内容',
      'import.execute': '转成 DSH 执行',
      'import.hint': '粘贴分享链接 → 读取 → 勾选要的段落 → 转成 DSH 执行。',
      'import.fetching': '正在读取分享内容…',
      'import.splitting': '正在拆分对话…',
      'import.creating': '正在创建会话并注入上下文…',
      'import.done': '已导入，正在打开新会话。',
      'import.failed': '导入失败：{error}',
      'import.readFailed': '读取失败：{error}',
      'import.promptFailed': '注入上下文失败',
      'import.noSelection': '请至少勾选一段内容。',
      'import.manualMode': '自动拆分失败，已切换到整段编辑：可手动删掉不需要的部分。',
      'preview.title': '选择要导入的段落',
      'preview.count': '已选 {n} / {total} 段',
      'preview.selectAll': '全选',
      'preview.none': '暂无内容。粘贴链接后点“读取内容”。',
      'preview.role.user': '用户',
      'preview.role.assistant': 'DeepSeek',
      'preview.role.segment': '段落',
      'preview.manual': '整段编辑',
      'preview.auto': '分段选择',
      'history.label': '历史链接',
      'history.placeholder': '选择最近导入过的分享链接',
      'history.loadFailed': '读取历史链接失败',
      'history.empty': '暂无历史',
      'history.delete': '删除',
      'history.deleted': '已删除该条历史。',
      'history.deleteFailed': '删除失败：{error}',
      'template.show': '提示词模板',
      'template.hide': '收起模板',
      'template.hint': '用 {{content}} 代表勾选的对话内容，其余文字原样注入；改完自动保存。',
      'template.reset': '恢复默认',
      'template.saved': '模板已保存。',
      'template.saveFailed': '模板保存失败：{error}',
      'template.default': [
        '下面是我和网页版 DeepSeek 讨论出的内容。请先把它整理成一份可直接执行的方案，再按方案执行：',
        '1) 目标与交付物',
        '2) 关键约束与已知条件',
        '3) 分步执行计划（每步做什么、产出什么）',
        '4) 仍不明确、需要我确认的点',
        '',
        '整理完直接开始执行；信息确实不足时，先问我最少必要的问题再动手。',
        '',
        '--- 原始对话 ---',
        '{{content}}',
      ].join('\n'),
    };
    const en = {
      'meta.title': 'DeepSeek sidecar',
      'meta.description': 'Bring web DeepSeek Chat next to the session and import selected share segments as DSH context.',
      'entry.label': 'DeepSeek',
      'panel.title': 'DeepSeek Chat',
      'panel.open': 'Open DeepSeek Chat',
      'panel.openHint': 'DeepSeek forbids embedding its web app (frame-ancestors none), so this opens it in a new tab. Chat a plan, press Share to copy the link, then read and pick segments here.',
      'mode.label': 'DSH mode',
      'ws.label': 'Workspace',
      'import.placeholder': 'Paste a DeepSeek share link …',
      'import.read': 'Read',
      'import.execute': 'Convert to DSH',
      'import.hint': 'Paste a share link → Read → tick segments → Convert to DSH.',
      'import.fetching': 'Reading the shared conversation…',
      'import.splitting': 'Splitting the conversation…',
      'import.creating': 'Creating a session and injecting context…',
      'import.done': 'Imported. Opening the new session.',
      'import.failed': 'Import failed: {error}',
      'import.readFailed': 'Read failed: {error}',
      'import.promptFailed': 'Failed to inject context',
      'import.noSelection': 'Select at least one segment.',
      'import.manualMode': 'Auto-split failed; switched to whole-text editing. Delete what you do not need.',
      'preview.title': 'Pick segments to import',
      'preview.count': '{n} / {total} selected',
      'preview.selectAll': 'Select all',
      'preview.none': 'Nothing yet. Paste a link and press Read.',
      'preview.role.user': 'User',
      'preview.role.assistant': 'DeepSeek',
      'preview.role.segment': 'Segment',
      'preview.manual': 'Edit whole text',
      'preview.auto': 'Pick segments',
      'history.label': 'Recent links',
      'history.placeholder': 'Pick a recently imported share link',
      'history.loadFailed': 'Failed to load recent links',
      'history.empty': 'No history yet',
      'history.delete': 'Delete',
      'history.deleted': 'Removed from recent links.',
      'history.deleteFailed': 'Could not delete: {error}',
      'template.show': 'Prompt template',
      'template.hide': 'Hide template',
      'template.hint': '{{content}} stands for the segments you ticked; everything else is injected verbatim. Saves automatically.',
      'template.reset': 'Reset to default',
      'template.saved': 'Template saved.',
      'template.saveFailed': 'Could not save the template: {error}',
      'template.default': [
        'The text below is what I worked out with web DeepSeek Chat. First turn it into an executable plan, then carry that plan out:',
        '1) Goal and deliverables',
        '2) Key constraints and known facts',
        '3) Step-by-step plan (what each step does, what it produces)',
        '4) Points that are still unclear and need my confirmation',
        '',
        'Start executing once the plan is written; if something is genuinely missing, ask the fewest necessary questions first.',
        '',
        '--- Original conversation ---',
        '{{content}}',
      ].join('\n'),
    };

    /** The four DSH agent presets, offered as modes. Default is standard. */
    const FALLBACK_PRESETS = [
      { id: 'standard', name: '标准 Standard' },
      { id: 'minimal', name: '极简 Minimal' },
      { id: 'ptc', name: 'PTC' },
      { id: 'cordis', name: 'Cordis' },
    ];
    const DEFAULT_PRESET = 'standard';

    /** Sidebar icon: a chat bubble with a side arrow. */
    function SidecarIcon() {
      return h('svg', {
        viewBox: '0 0 24 24', width: 20, height: 20, 'aria-hidden': true,
        fill: 'none', stroke: 'currentColor', strokeWidth: 1.6,
        strokeLinecap: 'round', strokeLinejoin: 'round',
      }, [
        h('path', { d: 'M4 5.5A2.5 2.5 0 0 1 6.5 3h11A2.5 2.5 0 0 1 20 5.5v8a2.5 2.5 0 0 1-2.5 2.5H12l-5 4v-4H6.5A2.5 2.5 0 0 1 4 13.5v-8z' }),
        h('path', { d: 'M13 8l3 2.5L13 13', strokeWidth: 1.4 }),
      ]);
    }

    /**
     * Split a fetched DeepSeek share transcript into message segments.
     * Heuristic: DeepSeek answers are preceded by a "已思考（用时 X 秒）" /
     * "Thought for X seconds" block, so those boundaries alternate roles.
     * Returns [{ text, role }] where role is 'user' | 'assistant', or null when
     * the transcript has no such boundary and cannot be split reliably.
     */
    function splitTranscript(text) {
      const raw = String(text || '');
      if (!raw.trim()) return [];
      // Normalise line endings and trim each line's trailing spaces.
      const norm = raw.replace(/\r\n/g, '\n').replace(/[ \t]+\n/g, '\n').trim();
      // Drop the fixed share-page boilerplate so it never becomes a fake turn.
      // The renderer can duplicate these lines, so strip every occurrence.
      const stripped = norm
        .replace(/^\s*来自分享的对话\s*$/gim, '')
        .replace(/^\s*该对话来自分享，由 AI 生成，请仔细甄别。\s*$/gim, '')
        .replace(/\n{3,}/g, '\n\n')
        .trim();
      const thinkRe = /(?:^|\n)\s*(?:已思考[^\n]*|Thought(?:\s+for)?[^\n]*)\s*\n?/g;
      const marks = [];
      let m;
      while ((m = thinkRe.exec(stripped)) !== null) marks.push(m.index);
      if (marks.length === 0) return null; // signal: could not auto-split
      const segments = [];
      // Each thinking mark starts an assistant answer and ends the previous
      // user turn. So cut at BOTH edges of every mark:
      //   [prev mark's answer end .. this mark] = user's next question
      //   [this mark .. answer body]            = DeepSeek's answer
      if (marks[0] > 0) {
        const head = stripped.slice(0, marks[0]).trim();
        if (head) segments.push({ text: head, role: 'user' });
      }
      for (let i = 0; i < marks.length; i++) {
        const markStart = marks[i];
        const markText = (stripped.slice(markStart).match(/^[^\n]*/) || [''])[0];
        const bodyStart = markStart + markText.length;
        const bodyEnd = i + 1 < marks.length ? marks[i + 1] : stripped.length;
        const answer = stripped.slice(bodyStart, bodyEnd).trim();
        if (answer) segments.push({ text: answer, role: 'assistant' });
      }
      // A transcript should have at least one user turn; if we only got
      // assistant blocks, that means the split was unreliable.
      if (!segments.some((s) => s.role === 'user')) return null;
      return segments;
    }

    /** Whole-text fallback: split into coarse paragraphs the user can delete. */
    function splitParagraphs(text) {
      const norm = String(text || '').replace(/\r\n/g, '\n').trim();
      if (!norm) return [];
      return norm.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean)
        .map((p) => ({ text: p, role: 'segment' }));
    }

    /**
     * Normalize stored history rows to `{ url, title }`. Older hosts returned
     * bare URL strings, and a row without a title falls back to its URL.
     */
    function normalizeHistory(items) {
      if (!Array.isArray(items)) return [];
      const rows = [];
      for (const item of items) {
        if (typeof item === 'string') {
          if (item) rows.push({ url: item, title: '' });
          continue;
        }
        if (item && typeof item.url === 'string' && item.url) {
          rows.push({ url: item.url, title: typeof item.title === 'string' ? item.title : '' });
        }
      }
      return rows;
    }

    /** Move a link to the front, keeping the newest non-empty title. */
    function upsertHistory(prev, url, title) {
      const prior = (prev ?? []).find((row) => row.url === url);
      const next = { url, title: title || prior?.title || '' };
      return [next, ...(prev ?? []).filter((row) => row.url !== url)].slice(0, 50);
    }

    function SidecarPanel({ t, sessions, workspaces, loadPresets }) {
      const [link, setLink] = React.useState('');
      const [presetId, setPresetId] = React.useState(DEFAULT_PRESET);
      const [presets, setPresets] = React.useState(FALLBACK_PRESETS);
      const [workspaceId, setWorkspaceId] = React.useState('');
      const [segments, setSegments] = React.useState(null); // null = not read yet
      const [selected, setSelected] = React.useState({}); // index -> bool
      const [manual, setManual] = React.useState(false); // fallback editing mode
      const [manualText, setManualText] = React.useState('');
      const [busy, setBusy] = React.useState(false);
      const [reading, setReading] = React.useState(false);
      const [status, setStatus] = React.useState(null);
      const [history, setHistory] = React.useState([]);
      const [histPick, setHistPick] = React.useState(''); // currently chosen history entry
      const [template, setTemplate] = React.useState('');
      const [showTpl, setShowTpl] = React.useState(false);
      const savedTpl = React.useRef(''); // last value known to be stored on the host

      // Fill in the real preset roster after mount (async), keeping the
      // synchronous fallback so the selector is never empty on first paint.
      React.useEffect(() => {
        let alive = true;
        loadPresets().then((rows) => { if (alive && rows.length > 0) setPresets(rows); }).catch(() => {});
        return () => { alive = false; };
      }, [loadPresets]);

      const workspaceList = workspaces?.list?.getSnapshot?.()?.items ?? [];
      React.useEffect(() => {
        if (!workspaceId && workspaceList.length > 0) {
          setWorkspaceId(workspaceList[0].workspaceId);
        }
      }, [workspaceList, workspaceId]);

      // Load the remembered share links and the saved prompt template. Both live
      // in the host's data file, so they follow the user across browsers.
      React.useEffect(() => {
        let alive = true;
        fetch(HISTORY_ROUTE).then((r) => r.json()).then((data) => {
          if (!alive) return;
          if (Array.isArray(data?.items)) setHistory(normalizeHistory(data.items));
          const nextTpl = typeof data?.template === 'string' && data.template ? data.template : t('template.default');
          setTemplate(nextTpl);
          savedTpl.current = nextTpl;
        }).catch((e) => {
          console.warn('[dsc] history load failed', e);
          if (!alive) return;
          const dflt = t('template.default');
          setTemplate((cur) => cur || dflt);
          savedTpl.current = savedTpl.current || dflt;
        });
        return () => { alive = false; };
      }, []);

      /** Persist the prompt template after an edit. */
      const persistTemplate = async (text) => {
        if (text === savedTpl.current) return;
        savedTpl.current = text;
        try {
          const resp = await fetch(HISTORY_ROUTE, {
            method: 'POST',
            headers: { 'content-type': 'application/json' },
            body: JSON.stringify({ template: text }),
          });
          if (!resp.ok) {
            const data = await resp.json().catch(() => ({}));
            throw new Error(data?.error || `HTTP ${resp.status}`);
          }
          setStatus({ kind: 'ok', text: t('template.saved') });
        } catch (err) {
          console.error('[dsc] template save failed', err);
          setStatus({ kind: 'error', text: t('template.saveFailed', { error: err instanceof Error ? err.message : String(err) }) });
        }
      };

      /** Compose the injected text: the template with `{{content}}` replaced. */
      const composePrompt = (body) => {
        const tpl = template.trim() ? template : t('template.default');
        if (tpl.includes('{{content}}')) return tpl.replaceAll('{{content}}', body);
        return `${tpl}\n\n${body}`;
      };

      /** Fetch a share link and split it into selectable segments. */
      const loadFrom = async (url) => {
        setHistPick(url);
        setReading(true);
        setStatus({ kind: 'info', text: t('import.fetching') });
        try {
          const resp = await fetch(IMPORT_ROUTE, {
            method: 'POST',
            headers: { 'content-type': 'application/json' },
            body: JSON.stringify({ url }),
          });
          const data = await resp.json().catch(() => ({}));
          if (!resp.ok) throw new Error(data?.error || `HTTP ${resp.status}`);
          setHistory((prev) => upsertHistory(prev, url, data.title));
          let segs = splitTranscript(data.text);
          if (segs === null) {
            segs = splitParagraphs(data.text);
            setManual(true);
            setStatus({ kind: 'info', text: t('import.manualMode') });
          } else {
            setManual(false);
            setStatus(null);
          }
          setSegments(segs);
          const all = {};
          segs.forEach((_, i) => { all[i] = true; });
          setSelected(all);
          setManualText(data.text);
        } catch (err) {
          console.error('[dsc] read failed', err);
          setStatus({ kind: 'error', text: t('import.readFailed', { error: err instanceof Error ? err.message : String(err) }) });
        } finally {
          setReading(false);
        }
      };

      const readContent = () => {
        const url = link.trim();
        if (url) loadFrom(url);
      };

      /** Pick a recently used link and read it right away. */
      const useHistory = (url) => {
        setLink(url);
        loadFrom(url);
      };

      /** Remove one entry from the remembered list, on the host and locally. */
      const deleteHistory = async (url) => {
        if (!url) return;
        try {
          const resp = await fetch(HISTORY_ROUTE, {
            method: 'POST',
            headers: { 'content-type': 'application/json' },
            body: JSON.stringify({ remove: url }),
          });
          const data = await resp.json().catch(() => ({}));
          if (!resp.ok) throw new Error(data?.error || `HTTP ${resp.status}`);
          setHistory(normalizeHistory(data?.items));
          setHistPick((cur) => (cur === url ? '' : cur));
          setStatus({ kind: 'ok', text: t('history.deleted') });
        } catch (err) {
          console.error('[dsc] delete history failed', err);
          setStatus({ kind: 'error', text: t('history.deleteFailed', { error: err instanceof Error ? err.message : String(err) }) });
        }
      };

      const toggle = (i) => setSelected((prev) => ({ ...prev, [i]: !prev[i] }));
      const selectAll = (on) => {
        const all = {};
        (segments ?? []).forEach((_, i) => { all[i] = on; });
        setSelected(all);
      };

      const convertToDsh = async () => {
        const picked = manual
          ? [manualText].filter((s) => s.trim())
          : (segments ?? []).map((s, i) => (selected[i] ? s.text : null)).filter(Boolean);
        if (picked.length === 0) {
          setStatus({ kind: 'error', text: t('import.noSelection') });
          return;
        }
        setBusy(true);
        setStatus({ kind: 'info', text: t('import.creating') });
        try {
          const contextText = composePrompt(picked.join('\n\n'));

          const createOpts = { agentPreset: presetId };
          if (workspaceId) createOpts.workspaceId = workspaceId;
          const sessionId = await sessions.create(createOpts);
          console.log('[dsc] created session', sessionId, 'preset', presetId, 'ws', workspaceId);

          const result = await sessions.prompt(sessionId, [
            { type: 'text', text: contextText },
          ], 'queue');
          if (result && result.error) throw new Error(result.error.message || t('import.promptFailed'));

          setStatus({ kind: 'ok', text: t('import.done') });
          try { sessions.openMain(sessionId); } catch (e) { console.warn('[dsc] navigate failed', e); }
        } catch (err) {
          console.error('[dsc] convert failed', err);
          setStatus({ kind: 'error', text: t('import.failed', { error: err instanceof Error ? err.message : String(err) }) });
        } finally {
          setBusy(false);
        }
      };

      const segs = segments ?? [];
      const chosenCount = manual
        ? (manualText.trim() ? 1 : 0)
        : segs.reduce((n, _s, i) => n + (selected[i] ? 1 : 0), 0);

      return h('div', { className: 'dsc-panel' }, [
        h('div', { className: 'dsc-toolbar' }, [
          h('span', { className: 'dsc-title' }, t('panel.title')),
        ]),
        h('div', { className: 'dsc-open' }, [
          h('p', { className: 'dsc-openHint' }, t('panel.openHint')),
          h('button', {
            type: 'button', className: 'dsc-btn dsc-openBtn',
            onClick: () => window.open(CHAT_URL, '_blank', 'noopener,noreferrer'),
          }, t('panel.open')),
        ]),
        h('div', { className: 'dsc-row' }, [
          h('div', { className: 'dsc-field' }, [
            h('label', { className: 'dsc-fieldLabel' }, t('mode.label')),
            h('select', {
              className: 'dsc-select', value: presetId,
              onChange: (e) => setPresetId(e.target.value), disabled: busy || reading,
            }, presets.map((p) => h('option', { key: p.id, value: p.id }, p.name || p.id))),
          ]),
          h('div', { className: 'dsc-field' }, [
            h('label', { className: 'dsc-fieldLabel' }, t('ws.label')),
            h('select', {
              className: 'dsc-select', value: workspaceId,
              onChange: (e) => setWorkspaceId(e.target.value), disabled: busy || reading,
            }, workspaceList.length === 0
              ? h('option', { value: '' }, '—')
              : workspaceList.map((w) => h('option', { key: w.workspaceId, value: w.workspaceId }, w.title || w.path))),
          ]),
        ]),
        h('div', { className: 'dsc-import' }, [
          h('input', {
            className: 'dsc-input', type: 'text', value: link,
            placeholder: t('import.placeholder'), disabled: busy || reading,
            onChange: (e) => setLink(e.target.value), spellCheck: false,
          }),
          h('button', {
            type: 'button', className: 'dsc-btn dsc-btn-primary',
            disabled: busy || reading || !link.trim(), onClick: readContent,
          }, t('import.read')),
        ]),
        history.length > 0 && h('div', { className: 'dsc-row' }, [
          h('div', { className: 'dsc-field', style: { flex: '1', minWidth: '0' } }, [
            h('label', { className: 'dsc-fieldLabel' }, t('history.label')),
            h('select', {
              className: 'dsc-select', value: histPick, style: { maxWidth: 'none', width: '100%' },
              disabled: busy || reading,
              onChange: (e) => { const u = e.target.value; if (u) useHistory(u); },
            }, [
              h('option', { value: '' }, t('history.placeholder')),
              history.map((row) => h('option', {
                key: row.url, value: row.url, title: row.url,
              }, row.title || row.url)),
            ]),
          ]),
          h('button', {
            type: 'button', className: 'dsc-btn dsc-mini', style: { marginTop: '18px' },
            disabled: busy || reading || !histPick, title: histPick || undefined,
            onClick: () => deleteHistory(histPick),
          }, t('history.delete')),
        ]),
        h('div', { className: 'dsc-tplBar' }, [
          h('button', {
            type: 'button', className: 'dsc-btn dsc-mini',
            onClick: () => setShowTpl((v) => !v),
          }, t(showTpl ? 'template.hide' : 'template.show')),
        ]),
        showTpl && h('div', { className: 'dsc-tplBox' }, [
          h('textarea', {
            className: 'dsc-segTextarea dsc-tplText',
            value: template, spellCheck: false,
            disabled: busy || reading,
            onChange: (e) => setTemplate(e.target.value),
            onBlur: () => persistTemplate(template),
          }),
          h('div', { className: 'dsc-tplFoot' }, [
            h('p', { className: 'dsc-hint', style: { flex: '1', minWidth: '0' } }, t('template.hint')),
            h('button', {
              type: 'button', className: 'dsc-btn dsc-mini', disabled: busy || reading,
              onClick: () => { const dflt = t('template.default'); setTemplate(dflt); persistTemplate(dflt); },
            }, t('template.reset')),
          ]),
        ]),
        h('p', { className: 'dsc-hint' }, t('import.hint')),
        status && h('p', { className: `dsc-status dsc-status-${status.kind}` }, status.text),
        segments === null
          ? h('div', { className: 'dsc-empty' }, t('preview.none'))
          : h('div', { className: 'dsc-preview' }, [
            h('div', { className: 'dsc-previewHead' }, [
              h('span', { className: 'dsc-previewTitle' }, t('preview.title')),
              h('span', { className: 'dsc-hint' }, t('preview.count', { n: chosenCount, total: manual ? 1 : segs.length })),
              !manual && h('button', { type: 'button', className: 'dsc-btn', disabled: busy, onClick: () => selectAll(true) }, t('preview.selectAll')),
            ]),
            manual
              ? h('textarea', { className: 'dsc-segTextarea', value: manualText, onChange: (e) => setManualText(e.target.value), disabled: busy })
              : h('div', { className: 'dsc-segList' }, segs.map((s, i) => h('div', { className: 'dsc-seg', key: i }, [
                h('input', { className: 'dsc-segCheck', type: 'checkbox', checked: !!selected[i], onChange: () => toggle(i), disabled: busy }),
                h('div', { className: 'dsc-segBody' }, [
                  h('div', { className: `dsc-segRole dsc-segRole-${s.role}` }, t(s.role === 'assistant' ? 'preview.role.assistant' : s.role === 'user' ? 'preview.role.user' : 'preview.role.segment')),
                  h('div', { className: 'dsc-segText' }, s.text),
                ]),
              ]))),
            h('div', { className: 'dsc-row' }, [
              h('button', { type: 'button', className: 'dsc-btn dsc-btn-primary', disabled: busy || reading || chosenCount === 0, onClick: convertToDsh }, t('import.execute')),
            ]),
          ]),
        h('div', { className: 'dsc-fill' }),
      ]);
    }

    return {
      // `remote.session` / `remote.agentPresets` must be declared explicitly:
      // accessing ctx.get('remote').session without this throws "without inject".
      inject: ['slots', 'locale', 'layout', 'sessions', 'remote', 'remote.session', 'uiWorkspace', 'workspaces'],
      apply(ctx) {
        const disposeCss = ctx.effect(() => {
          const tag = document.createElement('style');
          tag.textContent = CSS_TEXT;
          document.head.appendChild(tag);
          return () => tag.remove();
        }, 'dsc: css');

        const localeDispose = ctx.effect(() => {
          try { return ctx.locale.register(NS, { zh, en }); } catch { return () => {}; }
        }, 'dsc: locale');
        const t = (key, values) => {
          let text = ctx.locale.bind(NS)(key);
          if (values) for (const [k, v] of Object.entries(values)) text = text.replaceAll(`{${k}}`, String(v));
          return text;
        };

        // Merge fetched presets with the known four so the selector always has them.
        // The roster comes back as { presets: AgentPresetRow[] } (not a bare array).
        const loadPresets = async () => {
          const base = FALLBACK_PRESETS.map((p) => ({ ...p }));
          try {
            const remote = ctx.get('remote');
            const res = await remote?.agentPresets?.list?.();
            const roster = res && res.ok !== undefined ? res.value : res;
            const rows = Array.isArray(roster?.presets) ? roster.presets : (Array.isArray(roster) ? roster : []);
            for (const row of rows) {
              if (!row || typeof row.id !== 'string') continue;
              const found = base.find((p) => p.id === row.id);
              const label = row.name || row.id;
              if (found) found.name = label;
              else base.push({ id: row.id, name: label });
            }
          } catch (e) {
            console.warn('[dsc] preset list unavailable, using fallback', e);
          }
          return base;
        };

        // Session domain adapter: create + prompt + navigate the main view.
        const sessions = {
          create: async (opts) => {
            const svc = ctx.get('sessions');
            if (!svc?.create) throw new Error('Session service unavailable');
            return svc.create(opts);
          },
          prompt: async (sessionId, content, mode) => {
            const remote = ctx.get('remote');
            if (!remote?.session?.prompt) throw new Error('Remote session API unavailable');
            return remote.session.prompt({ sessionId, content, mode, requestId: crypto.randomUUID() });
          },
          openMain: (sessionId) => {
            const workspace = ctx.get('uiWorkspace');
            if (workspace?.openSession) {
              workspace.openSession(sessionId);
            } else {
              ctx.get('layout')?.selectPanel?.('conversation');
            }
          },
        };

        const workspaces = ctx.get('workspaces');

        const disposers = [];
        disposers.push(ctx.slots.inject('sidebar.panellist', () => ctx.slots.register({
          name: 'sidebar.panellist', id: PANEL_ID, order: 15, label: () => t('entry.label'),
        }, SidecarIcon)));
        disposers.push(ctx.slots.inject('main', () => ctx.slots.register({
          name: 'main', key: PANEL_ID,
          // Synchronous on purpose: an async inject throws and leaves the
          // main occupant `active: false`, so the panel never opens.
          inject: () => ({ t, sessions, workspaces, loadPresets }),
        }, SidecarPanel)));

        return () => { for (const d of disposers.splice(0)) d(); };
      },
    };
  },
});
