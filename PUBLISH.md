# 发布清单

本目录是可直接推送到 GitHub 的仓库骨架。下面每一步都需要你自己登录后执行——我没有你的 GitHub / npm 凭据，也不会代你使用。

## 0. 前置：确认包名与仓库地址

包名和仓库地址已在文件中写成 `@minye870407-lang/dsh-deepseek-sidecar` 与 `minye870407-lang/dsh-deepseek-sidecar`。若你的 GitHub 用户名或 npm scope 不同，需要同步修改：

| 文件 | 位置 |
|---|---|
| `package.json` | `name`、`repository.url`、`homepage`、`bugs.url` |
| `cordis.patch.yml` | `name` |
| `client.js` | 第 2 行 `id:` |
| `site/index.json` | `name`、`homepage`、`repository.url` |

改完跑一次 `npm run check` 确认语法。

## 1. 创建 GitHub 仓库并推送

```sh
cd dsh-deepseek-sidecar
git init
git add -A
git commit -m "feat: initial release of dsh-deepseek-sidecar"
git branch -M main
git remote add origin https://github.com/minye870407-lang/dsh-deepseek-sidecar.git
git push -u origin main
```

仓库建好后记得在 GitHub 页面加上 `dsh-plugin` topic，这是 awesome-dsh-plugin 的收录条件之一。

## 2. 发布 npm 包

```sh
npm login                 # 需要你的 npm 账号
npm whoami                # 确认已登录
npm publish --access public
```

`--access public` 对带 scope 的包是必需的，否则默认发成私有包。

## 3. 自建索引（可选，但推荐）

`site/` 目录就是一个可直接托管的静态站点：

```
site/
├── index.json
└── icons/dsh-deepseek-sidecar.svg
```

把它放到任意静态主机（GitHub Pages、GitLab Pages、对象存储 + https）即可。用 GitHub Pages 时，在仓库 Settings → Pages 选择 `site/` 目录或独立分支。

发布后把索引 URL 填进 DSH：**插件 → 发现 → 添加索引源**。

> 索引已通过 DSH 官方校验器 `@deepseek-ai/dsh-plugin-market-index` 验证，安装 spec 解析为 `@minye870407-lang/dsh-deepseek-sidecar@1.0.0`。

## 4. 提交到 awesome-dsh-plugin 主市场

主市场由 `awesome-dsh-plugin/awesome-dsh-plugin` 仓库的 `data/plugins/*.yml` 生成。提交方式：

1. Fork `https://github.com/awesome-dsh-plugin/awesome-dsh-plugin`
2. 在 `data/plugins/` 下新增一个 YAML 文件，例如 `koreeasy-dsh-deepseek-sidecar.yml`
3. 开 PR，标题类似 `Add dsh-deepseek-sidecar`

条目模板见本目录的 `awesome-plugin-entry.yml`。**字段名请以仓库内已有 YAML 为准**——我这边网络无法访问 GitHub API 读取真实样例，模板是依据公开文档和同类条目推断的，提交前请对照一个已收录插件核对。

收录条件（据站点说明）：

- 仓库公开且带 `dsh-plugin` topic
- 包可安装（npm 或 git）
- 静态能力扫描通过

## 5. 验证

装好之后：

```sh
dsh plugin --profile web add @minye870407-lang/dsh-deepseek-sidecar
```

重启 DSH Web，会话工具栏应出现 **DeepSeek** 入口。粘贴一个分享链接，能读出对话并成功新建会话，即通过。
