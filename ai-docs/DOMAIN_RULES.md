# DOMAIN_RULES

本文档梳理当前仓库中由代码、配置、构建脚本及业务确认沉淀的显式规则与约束。

## 1. 硬编码业务与展示规则

1. **首页归档年份截断规则（预期行为：`firstVisibleYear = 2022`）**
   - `docs/.vuepress/theme/components/HomeArchives.vue` 中硬编码 `const firstVisibleYear = 2022`，通过 `Number.parseInt(post.createTime?.slice(0, 4) || '', 10) >= firstVisibleYear` 过滤首页展示列表。
   - **业务口径（已确认）**：这是“**保留历史文章的 SEO 与直链访问、仅精简首页视觉密度**”的预期设计。2017–2021 年的 133 篇博文不在首页归档展示，但仍完整编译生成 HTML、纳入站内搜索与 `sitemap.xml`；首页仅展示 2022 年及之后的 61 篇文章。

2. **集合键名强耦合规则（`'/blog/'`）**
   - `docs/.vuepress/collections.ts` 定义集合 `link: '/blog/'`、`dir: 'blog'`、`type: 'post'`。
   - `docs/.vuepress/theme/components/HomeArchives.vue` 硬编码读取 `postsData.value['/blog/'] || []`。若 `collections.ts` 修改 `link` 或 `linkPrefix`，首页将直接回退为空态文案 `"文章正在整理中。"`。

3. **聚合页全面关闭规则**
   - `docs/.vuepress/collections.ts` 显式关闭主题默认的集合聚合页：`postList: false`、`tags: false`、`archives: false`、`categories: false`。
   - 站点仅通过首页 `/`（`docs/README.md` 指定 `pageLayout: HomeArchives`）作为统一文章索引入口，不生成 `/blog/`、`/blog/archives/`、`/blog/categories/`、`/blog/tags/` 聚合页。

4. **导航栏与页面元素隐藏规则**
   - `docs/.vuepress/navbar.ts` 导出空数组 `[]`，不展示顶部导航链接。
   - `docs/.vuepress/theme/styles/custom.css` 硬编码隐藏文章正文页的面包屑（`.vp-breadcrumb { display: none; }`），并在 `@media (min-width: 768px)` 下强制显示 `.vp-navbar .vp-navbar-appearance` 且隐藏右上角三点扩展菜单 `.vp-navbar .vp-navbar-extra`。

5. **静态资源版本查询参数约定**
   - `docs/.vuepress/config.ts` 中 favicon 固定为 `/img/favicon.svg?v=2`；`docs/.vuepress/plume.config.ts` 中 `logo` 与 `profile.avatar` 固定为 `/img/logo.svg?v=2`，用于浏览器缓存刷新。

## 2. Frontmatter、路由与图片规范

1. **标准固定 Frontmatter 模板（新增文章强制遵循）**
   结合现有文章（如 `docs/blog/01.笔记/20261119.Linux配置文件原子发布实战.md`）与业务确认，新增博文必须使用以下固定 YAML 模板，避免依赖 `autoFrontmatter` 生成不一致字段或 `/blog/<8位ID>/` 路径：
   ```yaml
   ---
   title: <文章标题>
   date: YYYY/MM/DD HH:mm:ss
   tags: null
   permalink: /pages/<6位十六进制>/
   sidebar: true
   comment: false
   editLink: false
   article: true
   author:
     name: worthy
   createTime: YYYY/MM/DD HH:mm:ss
   ---
   ```

2. **统一 Permalink 规范（`/pages/<6位十六进制>/`）**
   - 全站 194 篇博文的 `permalink` 已全部统一为 `/pages/<6位十六进制>/` 格式，构建产物统一输出在 `docs/.vuepress/dist/pages/<hex>/`。
   - 已有博文的 `permalink` 不可随意更改，以免破坏已收录链接与 `sitemap.xml`。

3. **图片托管策略（不强制本地化）**
   - 允许在博文中直接使用外部图床链接（如历史文章中的 `s2.loli.net`、`i.imgur.com` 等），不强制所有图片必须下载到 `docs/.vuepress/public/images/`。

4. **文章日期解析假设**
   - `docs/.vuepress/theme/components/HomeArchives.vue` 对 `post.createTime` 执行 `post.createTime?.split(/\s|T/)[0] || ''`，再取前 4 位为年份、`slice(year.length + 1).replace(/\//g, '-')` 展示 `MM-DD`。
   - 要求每篇文章必须有以 `YYYY/` 或 `YYYY-` 开头的 `createTime`，且依赖 `postsData['/blog/']` 在编译期已按时间倒序排列。

5. **站点首页覆盖规则**
   - `docs/README.md` 设置 `pageLayout: HomeArchives` 与 `pageClass: home-archives-page`，绕过 Plume 默认 `home` 布局，使 `/` 直接渲染归档视图。

## 3. 构建、缓存与依赖规则

1. **编译缓存与构建设置**
   - `docs/.vuepress/config.ts` 开启 `cache: 'filesystem'` 与 `shouldPrefetch: false`（禁用预取以降低多页面站点首屏开销）。
   - `package.json` 的 `docs:build` 与 `docs:dev-clean` 均附加 `--clean-cache --clean-temp`；GitHub Actions 回滚流程（`.github/workflows/deploy.yml`）额外设置 `NODE_OPTIONS: --max_old_space_size=8192`。

2. **Git 历史全量拉取规则**
   - `.github/workflows/deploy.yml` 中 `actions/checkout@v4` 设置 `fetch-depth: 0`，以确保 `@vuepress/plugin-git` 能提取完整提交时间并写入 `sitemap.xml` 的 `<lastmod>`。

3. **依赖覆写与补丁规则**
   - `.npmrc` 强制启用 `shamefully-hoist=true` 与 `shell-emulator=true`。
   - `package.json` 通过 `pnpm.overrides` 将 `gray-matter>js-yaml` 强制升级为 `4.2.0`，并通过 `pnpm.patchedDependencies` 应用 `patches/gray-matter@4.0.3.patch`，将 `gray-matter/lib/engines.js` 的 `safeLoad`/`safeDump` 替换为 `load`/`dump`。

4. **换行符与二进制文件规则**
   - `.gitattributes` 规定文本文件统一使用 `lf`（仅 `*.txt` 使用 `crlf`），并声明常见图片、字体、PDF 为 `binary`。
