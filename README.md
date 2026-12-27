# 🔥 火柴的渗透日记

火柴（huocai250）的个人技术博客：网络安全、渗透测试实操与技术学习记录，与公众号「火柴的渗透日记」同步。

在线地址：https://huocai250.github.io/huocai_web/

## 特性

- GitHub Pages 静态部署，push 到 `main` 后 Actions 自动部署；零构建、零 CDN 依赖（访问统计用不蒜子）
- 液态玻璃拟态（Liquid Glass）：流体渐变背景 + backdrop-filter 模糊折射 + 高光描边，**深色默认**，亮/暗双模式本地记忆
- 专栏体系：🧬 CVE 专栏（按编号检索全文）/ 🧰 安全工具 / 🎯 靶场实战 / 🎓 EduSRC 专栏 / 🗺️ 学习路线 / 📝 技术记录
- 工具速查页：Nmap / Burp / SQLMap / 目录发现 / curl / Linux / Windows 命令一键复制，可搜索
- 学习路线页：7 阶段勾选进度（localStorage），技能树在关于页
- 文章难度标记（入门/进阶/高级）+ 首页难度筛选；归档页（年月分组 + 标签云）
- Ctrl+K 全局搜索面板（↑↓ 选择、Enter 打开）；图片点击 lightbox 放大
- 文章页：阅读进度、目录滚动高亮、代码行号、命令/输出区块区分样式、代码复制、相关文章、上下篇
- **免登录评论**：昵称+邮箱填写即评论；**邮箱注册/登录**为本地账号体系（localStorage，密码加盐哈希），评论带注册身份，可导出/导入 JSON
- PWA：manifest + Service Worker 离线缓存，可加到主屏幕，断网可读已缓存文章
- RSS `feed.xml` + `sitemap.xml` + `robots.txt` 由 `tools/generate.mjs` 生成
- 访问统计：不蒜子站点 PV/UV + 文章阅读量（被拦截时显示 --，本机次数在页脚 title 提示）

## 评论与账号说明（静态站限制）

GitHub Pages 没有后端服务器，评论和账号先存在浏览器 localStorage：同一设备可见、可导出备份，**换设备不同步**。
跨设备同步需接后端服务（Supabase / Waline / 自建 API），接口已预留：
在 `blog-config.js` 填 `commentApi` 后端地址后，`comments.js` 会改走 `GET/POST {commentApi}/comments`。

## 公众号同步

公众号新文章同步到博客一条命令（自动分类专栏/难度、封面内嵌、去重、重生成 RSS/sitemap）：

```bash
node tools/sync-wechat.mjs --src ~/workspace/goals/goal/hidden_files/articles
node tools/sync-wechat.mjs --src <稿件目录> --dry-run   # 只预览
```

稿件命名约定：`YYYY-MM-DD-HHMM-english-slug.md`，封面 `cover-YYYY-MM-DD-HHMM.jpg`（<80KB 内嵌）。
同步后 push 到 `main` 即发布。手动改了 posts.json 后跑 `node tools/generate.mjs` 更新 RSS/sitemap。

## 写文章

打开博客「+ 写文章」，填标题/标签/专栏/难度/摘要/正文（Markdown），编辑器带**敏感信息脱敏提示**
（真实 IP/邮箱/手机号/密钥检测）。点「本地发布」立刻在自己浏览器可见；
全网发布点「导出 posts.json」，拖到 GitHub 仓库上传页覆盖并 Commit（免 GitHub 口令）。
也可以直接编辑 `posts.json` 后 push，或把导出文件发给 Muse 代推。

文章结构：`{ slug, title, summary, tags[], category, difficulty, date, cover?, source?, content }`，content 为 Markdown。
代码块用 ` ```bash ` 显示为命令样式，` ```output ` 显示为输出样式。

## 项目

- [Webscanner](https://github.com/huocai250/Webscanner) — Web 漏洞扫描器（90 模块 / 8595 PoC）
- [ARTEX-NEXT](https://github.com/huocai250/ARTEX-NEXT) — AI 自主渗透测试系统
