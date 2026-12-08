# CONTEXT_INDEX

> 说明：本项目为 VuePress 静态博客（SSG），**不存在后端服务类（Service/Controller）与关系型数据库/数据表**。下表中的“核心模块/组件”对应前端配置、Vue 组件及 `vuepress-theme-plume` 编译期管线，“关联数据源/产物”对应 Markdown Frontmatter、编译期生成的内部 JS 数据集与静态文件。

## 按业务功能索引

| 业务功能域 | 入口文件 | 核心模块 / 组件 | 关联数据源 / 输出产物 |
| --- | --- | --- | --- |
| **站点首页与年份归档** | `docs/README.md` | `docs/.vuepress/client.ts`（注册全局组件）<br>`docs/.vuepress/theme/components/HomeArchives.vue`（年份分组与 `>= 2022` 过滤逻辑）<br>`vuepress-theme-plume/components/Posts/VPShortPostList.vue`（列表渲染） | `docs/.vuepress/.temp/internal/postsData.js`（键名 `'/blog/'`）<br>`docs/.vuepress/dist/index.html` |
| **博客文章内容与分类目录** | `docs/blog/**/*.md` | `docs/.vuepress/collections.ts`（`defineCollection({ dir: 'blog', link: '/blog/' })`） | `docs/blog/01.笔记/*.md`（134 篇）<br>`docs/blog/02.生活/*.md`（53 篇）<br>`docs/blog/03.抄录/*.md`（7 篇）<br>产物：`docs/.vuepress/dist/pages/<hex>/` |
| **自动 Frontmatter 与 YAML 解析** | `docs/.vuepress/config.ts` | `plumeTheme.autoFrontmatter`（`permalink`、`createTime`、`title`）<br>`patches/gray-matter@4.0.3.patch`（`gray-matter` 补丁） | 各 `.md` 文件头部 YAML Frontmatter<br>`package.json`（`pnpm.overrides` 锁定 `js-yaml: 4.2.0`） |
| **顶部导航与个人简介** | `docs/.vuepress/plume.config.ts` | `docs/.vuepress/navbar.ts`（当前返回 `[]`）<br>`docs/.vuepress/plume.config.ts`（`profile`、`logo`、`appearance`） | `docs/.vuepress/.temp/internal/themePlumeData.js`<br>`docs/.vuepress/public/img/logo.svg` |
| **外观主题、暗黑模式与样式覆盖** | `docs/.vuepress/client.ts` | `docs/.vuepress/theme/styles/custom.css`（CSS 变量、暗黑模式 `[data-theme="dark"]`、隐藏 `.vp-breadcrumb`、桌面端强制显示 `.vp-navbar-appearance`） | 构建后内联/提取至 `docs/.vuepress/dist/assets/` |
| **站内全文搜索** | `docs/.vuepress/config.ts` | `plumeTheme.search`（`{ provider: 'local' }`）<br>`@vuepress-plume/plugin-search` | `docs/.vuepress/.temp/internal/minisearchIndex/`<br>构建产物中的本地搜索索引文件 |
| **代码高亮与 Markdown 渲染** | `docs/.vuepress/config.ts` | `plumeTheme.codeHighlighter`（`whitespace: true`, `lineNumbers: true`）<br>`@vuepress/plugin-copy-code`、`@vuepress/plugin-photo-swipe` | `docs/.vuepress/.temp/shiki/`<br>各文章页 HTML 中的高亮代码块 |
| **SEO / Sitemap / Git 更新时间** | `docs/.vuepress/config.ts` | `plumeTheme.hostname`（`'https://worthy.cc'`）<br>`@vuepress/plugin-git` | `docs/.vuepress/dist/sitemap.xml`<br>`docs/.vuepress/dist/sitemap.xsl`<br>`docs/.vuepress/dist/robots.txt` |
| **站点图标与静态图床资源** | `docs/.vuepress/config.ts` (`head`)<br>`docs/.vuepress/plume.config.ts` (`logo`) | Vite 静态资源直拷机制（`docs/.vuepress/public/`） | `docs/.vuepress/public/CNAME`<br>`docs/.vuepress/public/img/{favicon,logo}.svg`<br>`docs/.vuepress/public/images/{2018..2024}/` |
| **构建、预览与回滚发布** | `package.json`<br>`.github/workflows/deploy.yml` | `vuepress build docs --clean-cache --clean-temp`<br>`http-server docs/.vuepress/dist`<br>`crazy-max/ghaction-github-pages@v4`（手动回滚） | `docs/.vuepress/dist/`<br>远端 `gh-pages` 分支（仅手动触发时） |

## 核心数据结构定义

### 1. 编译期 `postsData['/blog/']` 元素结构
实际消费于 `docs/.vuepress/theme/components/HomeArchives.vue`，生成于 `docs/.vuepress/.temp/internal/postsData.js`：
- `path: string`（统一为 `"/pages/<6位hex>/"`）
- `title: string`
- `tags: string[] | null`
- `createTime: string`（格式如 `"2026/11/19 09:08:00"`，少量历史迁移文章为 `"2024-03-24T22:35:19.000Z"`）
- `lang: string`（`"zh-CN"`）
- `excerpt: string`
- `readingTime: { minutes: number, words: number }`

### 2. `HomeArchives.vue` 内部视图模型
定义于 `docs/.vuepress/theme/components/HomeArchives.vue`：
- `ShortPost`: `{ title: string; path: string; createTime: string }`（此处 `createTime` 已被截断并格式化为 `MM-DD`）
- `Archive`: `{ title: string; total: number; list: ShortPost[] }`（`title` 为 4 位年份字符串）
