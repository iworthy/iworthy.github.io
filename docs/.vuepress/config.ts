/**
 * 查看以下文档了解主题配置
 * - @see https://theme-plume.vuejs.press/config/intro/ 配置说明
 * - @see https://theme-plume.vuejs.press/config/theme/ 主题配置项
 *
 * 请注意，对此文件的修改都会重启 vuepress 服务。
 * 部分配置项的更新没有必要重启 vuepress 服务，建议请在 `.vuepress/config.ts` 文件中配置
 *
 * 特别的，请不要在两个配置文件中重复配置相同的项，当前文件的配置项会被覆盖
 */

import { viteBundler } from '@vuepress/bundler-vite'
import { feedPlugin } from '@vuepress/plugin-feed'
import { defineUserConfig } from 'vuepress'
import { plumeTheme } from 'vuepress-theme-plume'

function parsePostDate(value: unknown, fallbackMs?: number): Date | null {
  if (value instanceof Date && !Number.isNaN(value.getTime()))
    return value
  if (typeof value === 'string' && value.trim()) {
    const normalized = value.trim().replace(/\//g, '-')
    const isoLike = normalized.includes('T')
      ? normalized
      : normalized.replace(/\s+/, 'T')
    const withTz = /(?:Z|[+-]\d{2}:?\d{2})$/.test(isoLike)
      ? isoLike
      : isoLike.includes('T')
        ? `${isoLike}+08:00`
        : `${isoLike}T00:00:00+08:00`
    const parsed = new Date(withTz)
    if (!Number.isNaN(parsed.getTime()))
      return parsed
  }
  return typeof fallbackMs === 'number' ? new Date(fallbackMs) : null
}

export default defineUserConfig({
  base: '/',
  lang: 'zh-CN',
  title: 'WORTHY BLOG',
  description: '',

  head: [
    // 配置站点图标
    ['link', { rel: 'icon', type: 'image/svg+xml', href: '/img/favicon.svg?v=2' }],
  ],

  bundler: viteBundler(),
  shouldPrefetch: false, // 站点较大，页面数量较多时，不建议启用

  theme: plumeTheme({
    /* 添加您的部署域名, 有助于 SEO, 生成 sitemap */
    hostname: 'https://worthy.cc',

    /* 文档仓库配置，用于 editLink */
    // docsRepo: '',
    // docsDir: 'docs',
    // docsBranch: '',

    /* 页内信息 */
    // editLink: true,
    // lastUpdated: true,
    // contributors: true,
    // changelog: false,

    /**
     * 编译缓存，加快编译速度
     * @see https://theme-plume.vuejs.press/config/theme/#cache
     */
    cache: 'filesystem',

    /**
     * 为 markdown 文件自动添加 frontmatter 配置
     * @see https://theme-plume.vuejs.press/config/theme/#autofrontmatter
     */
    autoFrontmatter: {
      permalink: true,  // 是否生成永久链接
      createTime: true, // 是否生成创建时间
      title: true,      // 是否生成标题
    },

    /* 本地搜索, 默认启用 */
    search: { provider: 'local' },

    /**
     * Algolia DocSearch
     * 启用此搜索需要将 本地搜索 search 设置为 false
     * @see https://theme-plume.vuejs.press/config/plugins/search/#algolia-docsearch
     */
    // search: {
    //   provider: 'algolia',
    //   appId: '',
    //   apiKey: '',
    //   indices: [''],
    // },

    /**
     * Shiki 代码高亮
     * @see https://theme-plume.vuejs.press/config/plugins/code-highlight/
     */
    codeHighlighter: {
      // twoslash: true, // 启用 twoslash
      whitespace: true, // 启用 空格/Tab 高亮
      lineNumbers: true, // 启用行号
    },

    /* 文章字数统计、阅读时间，设置为 false 则禁用 */
    // readingTime: true,

    /**
     * markdown
     * @see https://theme-plume.vuejs.press/config/markdown/
     */
    // markdown: {
    //   abbr: true,         // 启用 abbr 语法  *[label]: content
    //   annotation: true,   // 启用 annotation 语法  [+label]: content
    //   pdf: true,          // 启用 PDF 嵌入 @[pdf](/xxx.pdf)
    //   caniuse: true,      // 启用 caniuse 语法  @[caniuse](feature_name)
    //   plot: true,         // 启用隐秘文本语法 !!xxxx!!
    //   bilibili: true,     // 启用嵌入 bilibili视频 语法 @[bilibili](bid)
    //   youtube: true,      // 启用嵌入 youtube视频 语法 @[youtube](video_id)
    //   artPlayer: true,    // 启用嵌入 artPlayer 本地视频 语法 @[artPlayer](url)
    //   audioReader: true,  // 启用嵌入音频朗读功能 语法 @[audioReader](url)
    //   icon: { provider: 'iconify' },        // 启用内置图标语法  ::icon-name::
    //   table: true,        // 启用表格增强容器语法 ::: table
    //   codepen: true,      // 启用嵌入 codepen 语法 @[codepen](user/slash)
    //   replit: true,       // 启用嵌入 replit 语法 @[replit](user/repl-name)
    //   codeSandbox: true,  // 启用嵌入 codeSandbox 语法 @[codeSandbox](id)
    //   jsfiddle: true,     // 启用嵌入 jsfiddle 语法 @[jsfiddle](user/id)
    //   npmTo: true,        // 启用 npm-to 容器  ::: npm-to
    //   demo: true,         // 启用 demo 容器  ::: demo
    //   collapse: true,     // 启用折叠容器  ::: collapse
    //   repl: {             // 启用 代码演示容器
    //     go: true,         // ::: go-repl
    //     rust: true,       // ::: rust-repl
    //     kotlin: true,     // ::: kotlin-repl
    //     python: true,     // ::: python-repl
    //   },
    //   math: {             // 启用数学公式
    //     type: 'katex',
    //   },
    //   chartjs: true,      // 启用 chart.js
    //   echarts: true,      // 启用 ECharts
    //   mermaid: true,      // 启用 mermaid
    //   flowchart: true,    // 启用 flowchart
    //   image: {
    //     figure: true,     // 启用 figure
    //     lazyload: true,   // 启用图片懒加载
    //     mark: true,       // 启用图片标记
    //     size: true,       // 启用图片大小
    //   },
    //   include: true,      // 在 Markdown 文件中导入其他 markdown 文件内容
    //   imageSize: 'local', // 启用 自动填充 图片宽高属性，避免页面抖动
    // },

    /**
     * 水印
     * @see https://theme-plume.vuejs.press/guide/features/watermark/
     */
    // watermark: true,

    /**
     * 评论 comments
     * @see https://theme-plume.vuejs.press/guide/features/comments/
     */
    // comment: {
    //   provider: '', // "Artalk" | "Giscus" | "Twikoo" | "Waline"
    //   comment: true,
    //   repo: '',
    //   repoId: '',
    //   category: '',
    //   categoryId: '',
    //   mapping: 'pathname',
    //   reactionsEnabled: true,
    //   inputPosition: 'top',
    // },

    /**
     * 资源链接替换
     * @see https://theme-plume.vuejs.press/guide/features/replace-assets/
     */
    // replaceAssets: 'https://cdn.example.com',

    /**
     * 加密功能
     * @see https://theme-plume.vuejs.press/guide/features/encryption/
     */
    // encrypt: {},

    /**
     * 启用 llmstxt 插件，用于为大语言模型提供更友好的内容
     * @see https://theme-plume.vuejs.press/guide/features/llmstxt/
     */
    // llmstxt: {
    //   locale: '/',    // 默认仅为主语言生成 llms 友好内容
    // }
  }),

  plugins: [
    feedPlugin({
      hostname: 'https://worthy.cc',
      rss: true,
      atom: true,
      icon: '/img/favicon.svg?v=2',
      image: '/img/logo.svg?v=2',
      channel: {
        title: 'WORTHY BLOG',
        description: '技术与生活的长期记录',
        author: {
          name: 'worthy',
          email: 'admin@worthy.cc',
          url: 'https://worthy.cc',
        },
      },
      filter: page => Boolean(
        page.filePathRelative
        && page.filePathRelative.startsWith('blog/')
        && page.frontmatter.article !== false
        && page.frontmatter.feed !== false,
      ),
      sorter: (pageA, pageB) => {
        const timeA = parsePostDate(
          pageA.frontmatter.createTime ?? pageA.frontmatter.date,
          (pageA.data as { git?: { createdTime?: number } }).git?.createdTime,
        )?.getTime() ?? 0
        const timeB = parsePostDate(
          pageB.frontmatter.createTime ?? pageB.frontmatter.date,
          (pageB.data as { git?: { createdTime?: number } }).git?.createdTime,
        )?.getTime() ?? 0
        return timeB - timeA
      },
      getter: {
        publishDate: page => parsePostDate(
          page.frontmatter.createTime ?? page.frontmatter.date,
          (page.data as { git?: { createdTime?: number } }).git?.createdTime,
        ),
        lastUpdateDate: (page) => {
          const updatedTime = (page.data as { git?: { updatedTime?: number } }).git?.updatedTime
          if (typeof updatedTime === 'number')
            return new Date(updatedTime)
          return parsePostDate(page.frontmatter.createTime ?? page.frontmatter.date) ?? new Date()
        },
        author: (page) => {
          const fmAuthor = page.frontmatter.author
          if (fmAuthor && typeof fmAuthor === 'object' && !Array.isArray(fmAuthor) && typeof fmAuthor.name === 'string') {
            return [{
              name: fmAuthor.name,
              email: 'email' in fmAuthor && typeof fmAuthor.email === 'string' ? fmAuthor.email : 'admin@worthy.cc',
              url: 'url' in fmAuthor && typeof fmAuthor.url === 'string' ? fmAuthor.url : 'https://worthy.cc',
            }]
          }
          return [{ name: 'worthy', email: 'admin@worthy.cc', url: 'https://worthy.cc' }]
        },
      },
    }),
  ],
})
