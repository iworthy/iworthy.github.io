# AGENTS.md

## 1. 项目概述

- **项目名称**：`worthy-blog`（个人静态博客，生产域名 `https://worthy.cc`）(`package.json`, `docs/.vuepress/config.ts`, `docs/.vuepress/public/CNAME`)
- **技术形态**：基于 VuePress 2（Vite Bundler）与 `vuepress-theme-plume` 的纯前端静态站点生成器（SSG），无后端服务与数据库 (`package.json`, `docs/.vuepress/config.ts`)
- **发布架构**：主干 `main` 由 Cloudflare Pages 自动构建并托管（控制台侧环境变量未记录在仓库中）；`.github/workflows/deploy.yml` 仅保留手动 `workflow_dispatch` 回滚到 `gh-pages` (`README.md`, `.github/workflows/deploy.yml`)

## 2. 构建 / 启动 / 测试命令

> 运行环境要求 Node.js `^20.19.0 || >=22.0.0`（CI 使用 Node 22）、`pnpm@10.27.0` (`package.json`, `.github/workflows/deploy.yml`)。

| 用途 | 精确命令 | 说明与源码依据 |
| --- | --- | --- |
| 安装依赖 | `pnpm install --frozen-lockfile` | 锁文件 `pnpm-lock.yaml`，含 `gray-matter@4.0.3` 补丁 (`.github/workflows/deploy.yml`, `package.json`) |
| 本地开发 | `pnpm docs:dev` | 启动 VuePress Vite 开发服务器 (`package.json`) |
| 清缓存开发 | `pnpm docs:dev-clean` | 清理 `.cache` 与 `.temp` 后启动 (`package.json`) |
| 生产构建 | `pnpm docs:build` | 输出静态产物到 `docs/.vuepress/dist`；大站点可加 `NODE_OPTIONS=--max_old_space_size=8192` (`package.json`, `.github/workflows/deploy.yml`) |
| 本地预览 | `pnpm docs:preview` | 使用 `http-server` 预览 `docs/.vuepress/dist` (`package.json`) |
| 主题升级 | `pnpm vp-update` | 执行 `pnpm dlx vp-update` (`package.json`) |
| 自动化测试 / Lint | **无** | `package.json` 未配置 `test`、`lint`、`typecheck` 脚本，仓库无 `tsconfig.json` 与测试目录 |

## 3. 目录规范

```text
.
├── .github/workflows/deploy.yml   # GitHub Pages 手动回滚工作流（workflow_dispatch）
├── .npmrc                         # pnpm 配置：shamefully-hoist=true, shell-emulator=true
├── ai-docs/                       # AI 工程上下文文档目录（置于 docs/ 外，不被 VuePress 打包）
├── patches/gray-matter@4.0.3.patch# 适配 js-yaml 4.2.0 的补丁
├── package.json / pnpm-lock.yaml  # 依赖与构建脚本定义
├── docs/                          # VuePress 文档根目录（仅放站点页面与博文）
│   ├── README.md                  # 站点首页（pageLayout: HomeArchives）
│   ├── blog/                      # 博文 Markdown 源文件（01.笔记 / 02.生活 / 03.抄录）
│   └── .vuepress/
│       ├── config.ts              # 站点主配置（bundler、plumeTheme、autoFrontmatter、搜索、Shiki）
│       ├── plume.config.ts        # 主题外观配置（logo、profile、引入 navbar/collections）
│       ├── collections.ts         # 博客集合定义（dir: blog, link: /blog/，关闭列表/标签/归档/分类页）
│       ├── navbar.ts              # 顶部导航栏配置（当前为空数组 []）
│       ├── client.ts              # 客户端入口：注册 HomeArchives 组件与 custom.css
│       ├── public/                # 静态资源（CNAME、img/、images/）
│       └── theme/                 # 自定义组件（HomeArchives.vue）与样式（custom.css）
└── docs/.vuepress/{.temp,.cache,dist} # 构建/缓存产物（已在 .gitignore 中忽略）
```

## 4. 修改代码的硬性规则

1. **先计划后改动**：修改任何代码、配置或文章结构前，**必须先向用户输出修改计划与涉及文件清单**（含变更目的、影响页面/路由及回滚点），未确认前不直接批量改动业务或配置。
2. **禁止破坏路由与数据契约**：
   - `docs/.vuepress/collections.ts` 中的 `link: '/blog/'` 与 `HomeArchives.vue` 中的 `postsData.value['/blog/']` 强绑定；`firstVisibleYear = 2022` 为精简首页、保留历史文章 SEO/直链的预期设计，不可擅改。
   - 已有博文的 `permalink`（统一为 `/pages/<6位hex>/`）不可随意变更；新增文章须按 `ai-docs/DOMAIN_RULES.md` 中的固定 Frontmatter 模板填写，外链图片无需强制本地化。
3. **禁止将非站点文档放入 `docs/`**：`docs/.vuepress/config.ts` 未设置排除规则，内部工程文档必须放在根目录 `ai-docs/`，避免被 `autoFrontmatter` 改写并公开发布。
4. **保持补丁一致性**：`package.json` 通过 `pnpm.overrides` 锁定 `gray-matter>js-yaml: 4.2.0` 并应用 `patches/gray-matter@4.0.3.patch`，升级依赖时禁止跳过补丁或删改 `.npmrc` 中的提升配置。
5. **变更验证底线**：任何配置、组件、文章元信息或样式改动后，必须执行 `pnpm docs:build` 验证构建退出码为 0，并确认 `docs/.vuepress/dist/index.html` 与目标文章页生成正常。

## 5. `ai-docs/` 上下文文档索引

- [`ai-docs/ARCHITECTURE.md`](ai-docs/ARCHITECTURE.md)：技术栈精确版本、模块划分、构建/渲染/搜索调用链路、定时任务与外部依赖说明
- [`ai-docs/CONTEXT_INDEX.md`](ai-docs/CONTEXT_INDEX.md)：按业务功能索引入口文件、主题/组件模块与数据源（Frontmatter / `postsData` / 静态资源）
- [`ai-docs/DOMAIN_RULES.md`](ai-docs/DOMAIN_RULES.md)：硬编码规则、固定 Frontmatter 模板、页面与集合生成规则
- [`ai-docs/PITFALLS.md`](ai-docs/PITFALLS.md)：潜在风险、脆弱耦合、构建注意事项与质量保障缺口
