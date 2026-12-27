# 🔥 火柴的渗透日记

火柴（huocai250）的个人技术博客：网络安全、渗透测试实操与技术学习记录，与公众号「火柴的渗透日记」同步。

在线地址：https://huocai250.github.io/huocai_web/

## 特性

- GitHub Pages 静态部署，push 到 `main` 后 Actions 自动部署
- 前端动态渲染 `posts.json`，零构建、零 CDN 依赖
- 文章卡片流 + 封面图、标签筛选、全文搜索、站点统计
- 文章页：阅读进度条、目录（TOC）滚动高亮、代码高亮 + 一键复制、上下篇、Giscus 评论
- 液态玻璃拟态（Liquid Glass）：流体渐变背景 + backdrop-filter 模糊折射 + 高光描边，亮/暗双模式，偏好本地记忆
- 在线编辑器 `editor.html`：Markdown 工具栏、实时预览、草稿自动保存，**免 GitHub 口令**——本地发布即时可见，导出 `posts.json` 拖到 GitHub 网页上传即可全网发布

## 写文章

打开博客的「+ 写文章」，填标题/标签/摘要/正文（Markdown），点「本地发布」立刻在自己浏览器可见；全网发布点「导出 posts.json」，把文件拖到 GitHub 仓库上传页覆盖并 Commit（静态站无后端，这是免口令的标准方式）。也可以直接编辑 `posts.json` 后 push，或把导出文件发给 Muse 代推。

文章结构：`{ slug, title, summary, tags[], date, cover?, content }`，content 为 Markdown。

## 项目

- [Webscanner](https://github.com/huocai250/Webscanner) — Web 漏洞扫描器
- [ARTEX-NEXT](https://github.com/huocai250/ARTEX-NEXT) — AI 自主渗透测试系统
