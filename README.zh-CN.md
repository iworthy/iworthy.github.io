# worthy-blog

网站使用 [vuepress](https://vuepress.vuejs.org/) 和 [vuepress-theme-plume](https://github.com/pengzhanbo/vuepress-theme-plume) 构建生成。

## Install

```sh
pnpm i
```

## Usage

```sh
# 启动开发服务
pnpm docs:dev
# 构建生产包
pnpm docs:build
# 本地预览生产服务
pnpm docs:preview
# 更新 vuepress 和主题
pnpm vp-update
```

## 部署说明

- **主发布链路（Cloudflare Pages）**：推送代码到 `main` 分支后，由 Cloudflare Pages 自动拉取并执行 `pnpm docs:build`，将 `docs/.vuepress/dist` 发布到 `https://worthy.cc`。
- **手动回滚通道（GitHub Pages）**：[.github/workflows/deploy.yml](.github/workflows/deploy.yml) 仅保留为 `workflow_dispatch` 手动触发的备用回滚工作流（使用 `secrets.ACCESS_TOKEN` 发布到 `gh-pages` 分支）。

## 文档

- [vuepress](https://vuepress.vuejs.org/)
- [vuepress-theme-plume](https://theme-plume.vuejs.press/)
