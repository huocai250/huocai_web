#!/usr/bin/env node
// 生成 feed.xml（RSS）+ sitemap.xml + robots.txt。用法：node tools/generate.mjs
import {readFileSync,writeFileSync} from 'node:fs';
import {dirname,join} from 'node:path';
import {fileURLToPath} from 'node:url';
const root=join(dirname(fileURLToPath(import.meta.url)),'..');
const SITE='https://huocai250.github.io/huocai_web';
const posts=JSON.parse(readFileSync(join(root,'posts.json'),'utf8'))
  .sort((a,b)=>b.date.localeCompare(a.date));
const esc=s=>(s||'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
const plain=md=>(md||'').replace(/```[\s\S]*?```/g,'').replace(/[#>*`\-|\[\]()!]/g,'').replace(/\s+/g,' ').trim();
const rfc822=d=>new Date(d+'T08:00:00+08:00').toUTCString();

const items=posts.map(p=>`  <item>
    <title>${esc(p.title)}</title>
    <link>${SITE}/article.html?slug=${encodeURIComponent(p.slug)}</link>
    <guid isPermaLink="false">${esc(p.slug)}</guid>
    <pubDate>${rfc822(p.date)}</pubDate>
    <description>${esc(p.summary||plain(p.content).slice(0,200))}</description>
    ${(p.tags||[]).map(t=>`<category>${esc(t)}</category>`).join('\n    ')}
  </item>`).join('\n');
writeFileSync(join(root,'feed.xml'),`<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
<channel>
  <title>火柴的渗透日记</title>
  <link>${SITE}/</link>
  <atom:link href="${SITE}/feed.xml" rel="self" type="application/rss+xml"/>
  <description>网络安全与渗透测试实操记录：CVE、工具速查、靶场复盘、EduSRC 经验。</description>
  <language>zh-CN</language>
  <lastBuildDate>${rfc822(posts[0]?.date||'2026-12-27')}</lastBuildDate>
${items}
</channel>
</rss>
`);

const pages=['','columns.html','tools.html','roadmap.html','archive.html','about.html','projects.html','links.html','editor.html'];
const urls=[
 ...pages.map(p=>`  <url><loc>${SITE}/${p}</loc><changefreq>weekly</changefreq></url>`),
 ...posts.map(p=>`  <url><loc>${SITE}/article.html?slug=${encodeURIComponent(p.slug)}</loc><lastmod>${p.date}</lastmod></url>`)
].join('\n');
writeFileSync(join(root,'sitemap.xml'),`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls}
</urlset>
`);
writeFileSync(join(root,'robots.txt'),`User-agent: *\nAllow: /\nSitemap: ${SITE}/sitemap.xml\n`);
console.log(`feed.xml / sitemap.xml / robots.txt 已生成（${posts.length} 篇文章）`);
