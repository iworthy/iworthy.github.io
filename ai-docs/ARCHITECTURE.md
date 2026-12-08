# ARCHITECTURE

## 1. 技术栈与精确版本

项目为基于 VuePress 2 的纯静态站点生成器（SSG）博客，无后端服务或数据库，运行与构建依赖均定义于 `package.json` 与 `pnpm-lock.yaml`。

| 层级 / 组件 | 声明版本 (`package.json`) | 锁定版本 (`pnpm-lock.yaml`) | 作用与依据文件 |
| --- | --- | --- | --- |
| 运行时 Node.js | `^20.19.0 \|\| >=22.0.0` | CI 固定 `22` | 执行构建与本地预览 (`package.json`, `.github/workflows/deploy.yml`) |
| 包管理器 | `pnpm@10.27.0` | `lockfileVersion: '9.0'` | 依赖安装、补丁与脚本调度 (`package.json`, `pnpm-lock.yaml`) |
| 核心框架 | `vuepress`: `2.0.0-rc.30` | `2.0.0-rc.30` | 静态站点生成与路由编译 (`package.json`, `pnpm-lock.yaml`) |
| 构建器 | `@vuepress/bundler-vite`: `2.0.0-rc.30` | `2.0.0-rc.30`（含 `vite@8.0.16`, `esbuild@0.28.1`） | Vite 开发服务与生产打包 (`docs/.vuepress/config.ts`, `pnpm-lock.yaml`) |
| 主题框架 | `vuepress-theme-plume`: `1.0.0-rc.203` | `1.0.0-rc.203`（含 `markdown-it@14.2.0`） | 主题布局、集合系统、自动 Frontmatter、搜索、Sitemap (`docs/.vuepress/config.ts`, `pnpm-lock.yaml`) |
| 前端视图库 | `vue`: `^3.5.38` | `3.5.38` | 自定义组件渲染 (`package.json`, `docs/.vuepress/theme/components/HomeArchives.vue`) |
| 类型语言 | `typescript`: `^5.9.3` | `5.9.3` | 配置文件与组件 `<script setup lang="ts">` (`package.json`, `docs/.vuepress/config.ts`) |
| 预览服务 | `http-server`: `^14.1.1` | `14.1.1` | 本地静态预览 `docs/.vuepress/dist` (`package.json`) |
| 依赖覆写与补丁 | `gray-matter>js-yaml`: `4.2.0` + `gray-matter@4.0.3` 补丁 | `js-yaml@4.2.0` | 将 `gray-matter` 内部调用由 `yaml.safeLoad`/`safeDump` 替换为 `yaml.load`/`dump` (`package.json`, `patches/gray-matter@4.0.3.patch`) |

### 主题内置与实际激活的客户端插件链路

从构建临时产物 `docs/.vuepress/.temp/internal/clientConfigs.js` 与 `docs/.vuepress/config.ts` 可确认，当前生效的插件包括：
- `@vuepress-plume/plugin-fonts`：主题字体加载 (`docs/.vuepress/.temp/internal/clientConfigs.js`)
- `@vuepress/plugin-copy-code`：代码块复制按钮 (`docs/.vuepress/.temp/internal/clientConfigs.js`)
- Shiki（`codeHighlighter`）：代码高亮、空格/Tab 高亮与行号显示 (`docs/.vuepress/config.ts`)
- `md-power` / `markdown-math`：Plume 内置 Markdown 增强容器与数学能力基础设施 (`docs/.vuepress/.temp/internal/clientConfigs.js`)
- `@vuepress/plugin-nprogress`：路由切换进度条 (`docs/.vuepress/.temp/internal/clientConfigs.js`)
- `@vuepress/plugin-photo-swipe`：图片灯箱预览 (`docs/.vuepress/.temp/internal/clientConfigs.js`)
- `@vuepress-plume/plugin-search`（`search: { provider: 'local' }`）：基于 `minisearchIndex` 的本地全文索引搜索 (`docs/.vuepress/config.ts`, `docs/.vuepress/.temp/internal/clientConfigs.js`)
- `@vuepress/plugin-git`：读取 Git 历史生成页面 `lastmod` 等信息（对应 CI 中 `fetch-depth: 0`）(`.github/workflows/deploy.yml`, `docs/.vuepress/.temp/internal/clientConfigs.js`)

## 2. 模块划分

1. **构建与依赖控制层**
   - `package.json`、`pnpm-lock.yaml`、`.npmrc`、`patches/gray-matter@4.0.3.patch`：定义脚本、`shamefully-hoist=true`、`shell-emulator=true` 及 `gray-matter` 补丁。
2. **站点与主题配置层（`docs/.vuepress/`）**
   - `docs/.vuepress/config.ts`：VuePress 入口配置（`base: '/'`、`lang: 'zh-CN'`、`title: 'WORTHY BLOG'`、`viteBundler()`、`shouldPrefetch: false` 及 `plumeTheme` 核心参数）。
   - `docs/.vuepress/plume.config.ts`：主题运行时热更新配置（站点 `logo`、暗黑模式开关 `appearance: true`、`profile` 信息），并引入 `navbar.ts` 与 `collections.ts`。
   - `docs/.vuepress/collections.ts`：定义唯一内容集合 `blog`（`type: 'post'`、`dir: 'blog'`、`link: '/blog/'`，并显式禁用默认列表/标签/归档/分类聚合页）。
   - `docs/.vuepress/navbar.ts`：顶部导航栏数组（当前为 `[]`）。
3. **客户端定制与 UI 表现层（`docs/.vuepress/client.ts` & `docs/.vuepress/theme/`）**
   - `docs/.vuepress/client.ts`：通过 `defineClientConfig` 注册全局页面布局组件 `HomeArchives`，并加载 `docs/.vuepress/theme/styles/custom.css`。
   - `docs/.vuepress/theme/components/HomeArchives.vue`：首页按年份分组的归档列表组件。
   - `docs/.vuepress/theme/styles/custom.css`：定制浅色/深色 CSS 变量、隐藏文章面包屑（`.vp-breadcrumb`）、在桌面端直接展示外观开关并隐藏三点菜单（`.vp-navbar-extra`）。
   - `docs/.vuepress/theme/shim.d.ts`：`*.vue` 模块 TypeScript 类型声明。
4. **内容与静态资源层（`docs/`）**
   - `docs/README.md`：站点根路由 `/` 页面定义，绑定 `pageLayout: HomeArchives`。
   - `docs/blog/`：按 `01.笔记`（134 篇）、`02.生活`（53 篇）、`03.抄录`（7 篇）组织，共 194 篇 Markdown 博文。
   - `docs/.vuepress/public/`：原样拷贝至构建产物根目录的静态文件，包含 `CNAME`（`worthy.cc`）、`img/`（`favicon.svg`、`logo.svg`）与 `images/`（按年份存放的博文本地图片）。
5. **工程上下文与发布层（`ai-docs/`, `.github/workflows/`）**
   - `ai-docs/`：置于 `docs/` 目录之外的工程上下文文档，不会被 VuePress 扫描打包。
   - `.github/workflows/deploy.yml`：保留用于人工回滚到 `gh-pages` 分支的 GitHub Actions 工作流（`workflow_dispatch`）。

## 3. 核心调用链路

### 3.1 静态站点构建与数据流（Build-time）

```text
pnpm docs:build (package.json)
  └─> vuepress build docs --clean-cache --clean-temp
        ├─> 读取 docs/.vuepress/config.ts
        │     ├─> viteBundler() 初始化 Vite 8 构建管线
        │     └─> plumeTheme() 加载 docs/.vuepress/plume.config.ts
        │           ├─> collections.ts: 扫描 docs/blog/**/*.md 生成集合元数据 (/blog/)
        │           ├─> autoFrontmatter: 校验/补全缺失的 title / createTime / permalink
        │           │     (经 gray-matter@4.0.3 + patches/gray-matter@4.0.3.patch 解析 YAML)
        │           └─> 生成临时数据模块至 docs/.vuepress/.temp/internal/
        │                 ├─> collectionsData.js
        │                 ├─> postsData.js（供客户端 usePostsData() 消费）
        │                 ├─> routes.js（路由映射 / 与 /pages/*）
        │                 ├─> minisearchIndex/（本地搜索索引）
        │                 └─> themePlumeData.js
        ├─> 读取 docs/.vuepress/client.ts，注册 HomeArchives 与 custom.css
        ├─> 渲染 docs/README.md (pageLayout: HomeArchives) 及 194 篇博文 HTML
        └─> 输出至 docs/.vuepress/dist/（含 index.html, 404.html, CNAME, robots.txt, sitemap.xml, pages/, images/, img/）
```

### 3.2 首页渲染链路（Runtime）

```text
访问 https://worthy.cc/ (docs/README.md)
  └─> frontmatter 指定 pageLayout: HomeArchives, pageClass: home-archives-page
        └─> 挂载全局组件 HomeArchives (docs/.vuepress/client.ts -> HomeArchives.vue)
              ├─> usePostsData() 读取 postsData.value['/blog/']
              ├─> 过滤 createTime 年份 >= 2022 (firstVisibleYear = 2022)
              ├─> 按年份分组并截取 MM-DD 格式日期
              └─> 传入 theme 内置 <VPShortPostList :post-list="archive.list" /> 渲染文章标题与链接
```

### 3.3 发布部署链路

- **主链路（Cloudflare Pages）**：推送至 GitHub `main` 分支后，由 Cloudflare Pages 控制台托管的 CI 自动构建并发布至 `worthy.cc`（依据 `.github/workflows/deploy.yml` 注释及博文 `docs/blog/01.笔记/20260617.从 GitHub Pages 迁移到 Cloudflare Pages：一次博客发布链路整理.md`；仓库内不含 Cloudflare 构建配置文件）。
- **备用回滚链路（GitHub Pages）**：在 GitHub Actions 页面手动触发 `.github/workflows/deploy.yml`（`workflow_dispatch`），拉取全量历史（`fetch-depth: 0`）后构建并推送 `docs/.vuepress/dist` 至 `gh-pages` 分支。

## 4. 定时任务与外部依赖

- **定时任务（Cron / Scheduler）**：**无**。当前仓库为纯静态站点，无任何后端定时任务、`schedule` 触发的 GitHub Actions 或本地后台轮询进程（`.github/workflows/deploy.yml` 仅包含 `workflow_dispatch`）。
- **外部系统与资源依赖**：
  - **托管与 CDN**：Cloudflare Pages 与 DNS（主站构建与托管，控制台侧具体环境变量未记录在仓库中）；GitHub 仓库与 GitHub Actions（源码托管及手动回滚流水线，`.github/workflows/deploy.yml`）。
  - **第三方 npm Registry**：`pnpm install` 与 `pnpm vp-update` 依赖公共 npm 仓库（`package.json`, `pnpm-lock.yaml`）。
  - **博文外链图片**：策略上允许使用外部图床（非强制本地化），`docs/blog/` 中部分文章引用 `s2.loli.net`、`i.imgur.com`、`img.shields.io`、`pandao.github.io` 等外链资源。
