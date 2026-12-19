# DeepSeek 侧车

![DeepSeek 侧车面板](./preview.svg)

**把 DeepSeek 网页版对话变成 DeepSeek Harness 会话——三步完成。**

DeepSeek 网页版禁止被内嵌（`frame-ancestors none`），所以本插件不试图把 Chat 塞进面板。它待在会话旁边：你在真正的 DeepSeek 网页里聊，分享结果，再把你要的那几段导入成 DSH 上下文。

## 工作流程

1. **打开** —— 侧车面板只有一个按钮，在新标签页打开 `https://chat.deepseek.com/`。你现有的登录、历史和模型选择都照常可用。
2. **分享** —— DeepSeek 产出值得保留的内容时，点「分享」并复制链接。
3. **导入** —— 把链接粘进侧车。插件读取整个分享页，剥离 HTML，把对话拆成带角色标签的段落。
4. **挑选并执行** —— 勾选你要的段落，可就地编辑，然后点「转成 DSH 执行」。DSH 会新建会话并注入选中的文本作为上下文。

不用重打一遍，也不用再把三千字的回答手动复制粘贴。

## 面板提供什么

- **逐段勾选** —— 拆分视图按轮次分别显示用户/助手消息，可以只导入某一段回答而不带上整场对话。
- **就地编辑** —— 拆分不准确时，面板退回单个可编辑文本块；执行前删掉不需要的部分即可。
- **提示词模板** —— 保存可复用的前缀（例如「以下是我在 DeepSeek 上得到的设计方案，请在此基础上……」），让每次导入都自带你的框架。
- **历史记录** —— 记住最近 50 条导入链接，并用对话第一条有效行生成可读标题，方便从下拉菜单重新导入更早的线程。

## Host 半边的实现

浏览器无法读取跨域的 DeepSeek 分享页，因此组合包提供两条同源路由：

| 路由 | 用途 |
|---|---|
| `POST /api/dsh-deepseek-sidecar/import` | 通过 `ctx.web` 的 fetch provider 抓取分享页，剥离 HTML 为纯文本，推导标题，返回对话内容（上限 60,000 字符）。 |
| `GET/POST /api/dsh-deepseek-sidecar/history` | 读写本地存储：记住的链接、标题，以及保存的提示词模板。 |

两条路由都使用 WebServer 默认的 `required` 认证规则，DSH 连接层还会额外做来源检查——`Host` 必须是 loopback 或显式受信权威，附带 `Origin` 必须匹配，`sec-fetch-site: cross-site` 一律拒绝。导入路由在任何出站请求之前还会用 `^https://chat.deepseek.com/share/[A-Za-z0-9_-]+$` 校验 URL 形状，因此 fetch provider 不可能被指向任意地址。

## 数据与隐私

- 只持久化分享链接和推导出的标题，存放在 profile 目录下的 `dsh-deepseek-sidecar-history.json`。
- 对话文本在导入期间仅存在于内存，只写入你创建的那个 DSH 会话。
- 插件只联系 `chat.deepseek.com`，不访问其他地址。

## 要求

- DeepSeek Harness `>=0.2.3`
- Client 平台 `web`
- `@deepseek-ai/dsh-client-ui-conversation`（由 DSH 提供）

## 限制

- 导入读取 DeepSeek 渲染后的分享页，该页面标记结构变化可能导致文本提取失效。
- 超长对话会在 60,000 字符处截断，面板会提示发生了截断。
- 按设计只接受 `chat.deepseek.com/share/…` 形式的链接。
