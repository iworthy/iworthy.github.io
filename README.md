# worthy-blog

The Site is generated using [vuepress](https://vuepress.vuejs.org/) and [vuepress-theme-plume](https://github.com/pengzhanbo/vuepress-theme-plume)

## Install

```sh
pnpm i
```

## Usage

```sh
# start dev server
pnpm docs:dev
# build for production
pnpm docs:build
# preview production build in local
pnpm docs:preview
# update vuepress and theme
pnpm vp-update
```

## Deploy

- **Primary (Cloudflare Pages)**: Pushing to `main` automatically triggers Cloudflare Pages to run `pnpm docs:build` and publish `docs/.vuepress/dist` to `https://worthy.cc`.
- **Manual Rollback (GitHub Pages)**: [.github/workflows/deploy.yml](.github/workflows/deploy.yml) is retained for manual `workflow_dispatch` fallback only (deploys `docs/.vuepress/dist` to `gh-pages` using `secrets.ACCESS_TOKEN`).

## Documents

- [vuepress](https://vuepress.vuejs.org/)
- [vuepress-theme-plume](https://theme-plume.vuejs.press/)
