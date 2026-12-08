# PITFALLS

本文档记录当前代码中实际存在的潜在风险、脆弱耦合及工程保障缺口，所有结论均基于仓库现状代码与配置。

## 1. 高优先级构建与依赖风险

### 1.1 `autoFrontmatter` 默认生成 `/blog/<8位ID>/` 与源文件回写机制
- **事实依据**：`docs/.vuepress/config.ts` 开启了 `autoFrontmatter: { permalink: true, createTime: true, title: true }`。在 `node_modules/vuepress-theme-plume/lib/node/index.js` 中，`generateWithPost` 对缺失 `permalink` 的 `blog` 集合文件会自动调用 `nanoid()` 生成 `/blog/<8位ID>/` 并回写到原 `.md` 文件。
- **风险**：若新增文章时未预先填入标准 Frontmatter（含 `/pages/<6位hex>/`），运行 `pnpm docs:dev` 或 `pnpm docs:build` 会自动写入 `/blog/<8位ID>/`，破坏全站统一的 `/pages/<hex>/` 链接规范。
- **注意**：`docs/` 是 VuePress 扫描根目录（`vuepress build docs`），任何工程类 Markdown 文档均严禁放入 `docs/` 目录（当前 AI 上下文文档已隔离于根目录 `ai-docs/`）。

### 1.2 `gray-matter@4.0.3` 补丁与 `js-yaml` 版本强绑定
- **事实依据**：`package.json` 使用 `pnpm.overrides` 强制将 `gray-matter>js-yaml` 覆盖为 `4.2.0`，同时用 `patches/gray-matter@4.0.3.patch` 将 `safeLoad`/`safeDump` 改为 `load`/`dump`（`js-yaml` v4 已移除 `safeLoad`/`safeDump`）。
- **风险**：如果使用 `npm`/`yarn` 安装（忽略 `pnpm.patchedDependencies`）、升级 `gray-matter` 导致补丁哈希不匹配，或移除 `patches/gray-matter@4.0.3.patch`，构建时解析所有 Markdown Frontmatter 将直接抛错崩溃。

### 1.3 `docs:build` 在低内存环境可能 OOM
- **事实依据**：`.github/workflows/deploy.yml` 显式设置了 `NODE_OPTIONS: --max_old_space_size=8192`。站点当前含 194 篇 Markdown（部分单篇达上万字）及本地 `minisearchIndex` 全文索引，且 `package.json` 的 `docs:build` 每次都会 `--clean-cache --clean-temp`。
- **风险**：在默认堆内存限制的容器或 CI 镜像中执行 `pnpm docs:build` 可能出现内存溢出。此外，Cloudflare Pages 控制台中的环境变量与构建配额配置未体现在仓库代码内，排查线上构建失败时需同步核对 Cloudflare 控制台日志。

## 2. 隐藏逻辑与脆弱耦合

### 2.1 首页过滤 2022 年前文章与全站数量差异（预期行为，谨防误判）
- **事实依据**：`docs/.vuepress/theme/components/HomeArchives.vue` 硬编码 `const firstVisibleYear = 2022`，过滤掉 2017–2021 年共 133 篇文章；但 `docs/.vuepress/collections.ts` 未过滤这些文件，且 `docs/.vuepress/dist/sitemap.xml` 与本地搜索索引（`minisearchIndex`）仍包含全部 194 篇文章。
- **风险提示**：此为有意保留 SEO 与直链访问的预期设计，但后续接手者切勿误以为 `HomeArchives.vue` 的年份计数等于全站文章总数，也不要擅自修改 `firstVisibleYear`。

### 2.2 `HomeArchives.vue` 对集合路径与日期格式的隐式假设
- **事实依据**：`docs/.vuepress/theme/components/HomeArchives.vue`：
  - 硬编码 `postsData.value['/blog/']`（耦合 `docs/.vuepress/collections.ts` 的 `link: '/blog/'`）；
  - 通过 `createTime?.split(/\s|T/)[0]` 与 `slice(year.length + 1).replace(/\//g, '-')` 截取月日；
  - 依赖 `postsData['/blog/']` 的默认排序顺序构造 `Map`，未在组件内部对年份或文章重新排序。
- **风险**：若修改 `collections.ts` 的 `link`、某篇文章 `createTime` 缺失或格式非 `YYYY/MM/DD` / `YYYY-MM-DD`，会导致首页空白、年份归入异常分组（如 `NaN`）或顺序错乱。

### 2.3 `docs/.vuepress/config.ts` 中被注释项仍保留主题默认激活态
- **事实依据**：`docs/.vuepress/config.ts` 注释掉了 `editLink`、`contributors`、`prevPage`、`nextPage` 等配置，但对比编译产物 `docs/.vuepress/.temp/internal/themePlumeData.js` 可知，主题默认值 `editLink: true`、`contributors: true`、`prevPage: true`、`nextPage: true`、`aside: true`、`outline: [2, 3]` 实际仍然生效；由于未配置 `docsRepo`，`editLink` 无法生成有效仓库编辑链接。

## 3. 保留的备用设施与外链说明

- **备用回滚工作流**：`.github/workflows/deploy.yml` 仅保留作手动回滚用途（`workflow_dispatch`），依赖秘密变量 `secrets.ACCESS_TOKEN` 推送至 `gh-pages`。正常发版不触发该工作流。
- **博文外链图片**：策略允许使用外部图床（不要求本地化），`docs/blog/` 中部分早期文章引用了 `s2.loli.net`、`i.imgur.com`、`img.shields.io`、`pandao.github.io` 等外链，其可用性取决于外部服务状态。

## 4. 工程质量保障缺口

- **无自动化校验**：`package.json` 不存在 `test`、`lint`、`format` 或 `typecheck` 脚本，仓库根目录无 `tsconfig.json`。`HomeArchives.vue` 及 `.ts` 配置文件的类型错误只能依赖编辑器或 `vuepress build` 阶段被动暴露。
- **RC 预发布版本锁定**：`vuepress`（`2.0.0-rc.30`）、`@vuepress/bundler-vite`（`2.0.0-rc.30`）与 `vuepress-theme-plume`（`1.0.0-rc.203`）均为 RC 版本；执行 `pnpm vp-update` 升级时内部组件类名（如 `custom.css` 所依赖的 `.vp-breadcrumb`、`.vp-navbar-appearance`、`.vp-navbar-extra`）或 `VPShortPostList` 导入路径可能发生破坏性变更。
