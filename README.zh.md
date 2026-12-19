# dsh-deepseek-sidecar

[English](README.md) | 中文

DeepSeek Chat 侧车：在 DeepSeek Harness 会话旁打开网页版 DeepSeek Chat，并把分享链接中的对话挑选后导入为 DSH 会话上下文。

## 为什么需要它

DeepSeek 网页版禁止被 iframe 内嵌（`frame-ancestors none`），所以任何"把 chat.deepseek.com 塞进面板"的做法都会失败。本插件换个思路：

1. 在侧车面板里一键在新标签页打开 DeepSeek Chat；
2. 聊出满意方案后点"分享"，复制链接；
3. 回到侧车粘贴链接，插件读取整段对话并拆分成段落；
4. 勾选你要的段落，一键"转成 DSH 执行"——自动创建新会话并注入选中的上下文。

## 安装

```sh
dsh plugin --profile web add @minye870407-lang/dsh-deepseek-sidecar
```

或从源码目录安装：

```sh
dsh plugin --profile web add /path/to/dsh-deepseek-sidecar
```

安装后重启 DSH Web（或刷新页面），会话工具栏会多出 **DeepSeek** 入口。

## 功能

| 功能 | 说明 |
|---|---|
| 侧车入口 | 会话工具栏按钮，打开 DeepSeek 面板 |
| 打开 Chat | 新标签页打开 `https://chat.deepseek.com/` |
| 分享链接导入 | 粘贴 `https://chat.deepseek.com/share/<id>` 链接读取对话 |
| 段落拆分 | 按问答轮次拆分，可逐段勾选或整段编辑 |
| 转成 DSH 执行 | 新建会话并注入选中的上下文 |
| 历史记录 | 记住最近 50 条导入过的分享链接与标题 |
| 提示词模板 | 保存常用的导入前缀模板 |

## 配置

插件无必填配置。可选数据文件由 Host 保存在 profile 目录下的 `dsh-deepseek-sidecar-history.json`。

## 权限与数据

- 插件通过 `ctx.web` 的 fetch provider 抓取分享页，只接受 `https://chat.deepseek.com/share/*` 形式链接。
- 抓取到的对话正文只在本地用于创建会话，不上传到第三方服务。
- 历史记录只保存分享链接和标题，存在本地 profile 目录。
- Host 侧路由 `api/dsh-deepseek-sidecar/import` 与 `api/dsh-deepseek-sidecar/history` 使用 WebServer 默认的 `required` 认证规则，并由 DSH 连接层做来源检查（`sec-fetch-site`、`Origin`、`Host`）。

## 兼容性

- DSH `>=0.2.3`（`engines.dsh`）
- Client 平台：`web`
- 依赖注入：`@deepseek-ai/dsh-client-ui-conversation`

## 开发

```sh
node --check index.js
node --check client.js
```

## 许可证

MIT
