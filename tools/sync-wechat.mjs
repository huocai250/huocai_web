#!/usr/bin/env node
// 公众号文章同步到博客：扫描公众号稿件目录的 Markdown，合并进 posts.json 并重新生成 RSS/sitemap。
// 用法：
//   node tools/sync-wechat.mjs --src ~/workspace/goals/goal/hidden_files/articles
//   node tools/sync-wechat.mjs --src <目录> --dry-run     只看会同步什么，不写文件
// 稿件命名约定：YYYY-MM-DD-HHMM-english-slug.md，封面 cover-YYYY-MM-DD-HHMM.jpg（可选，<80KB 时内嵌）。
// 已存在的文章（同 slug 或同标题）跳过，不覆盖博客上已编辑的版本。
import {readFileSync,writeFileSync,readdirSync,existsSync,statSync} from 'node:fs';
import {dirname,join,basename} from 'node:path';
import {fileURLToPath} from 'node:url';
import {execFileSync} from 'node:child_process';

const root=join(dirname(fileURLToPath(import.meta.url)),'..');
const args=process.argv.slice(2);
const srcIdx=args.indexOf('--src');
const src=(srcIdx>=0?args[srcIdx+1]:process.env.WECHAT_ARTICLES_DIR||'').replace(/^~/,process.env.HOME);
const dry=args.includes('--dry-run');
if(!src||!existsSync(src)){
  console.error('请用 --src 指定公众号稿件目录，或设置 WECHAT_ARTICLES_DIR。');
  process.exit(1);
}

const CATEGORY_RULES=[
 [/edusrc/i,'edusrc',['EduSRC','漏洞挖掘']],
 [/dvwa|pikachu|vulhub|靶场/i,'range',['靶场实战']],
 [/cve-\d{4}/i,'cve',['CVE','漏洞分析']],
 [/nmap|burp|sqlmap|工具|扫描/i,'tools',['安全工具']],
 [/路线|学习|入门指南/i,'roadmap',['学习路线']],
];
function classify(title,content){
  for(const [re,cat,tags] of CATEGORY_RULES)if(re.test(title+content.slice(0,500)))return{category:cat,tags};
  return{category:'notes',tags:['技术记录']};
}
function difficultyOf(content){
  if(/内网|横向|提权|免杀|绕过.*waf/i.test(content))return'进阶';
  return'入门';
}

const posts=JSON.parse(readFileSync(join(root,'posts.json'),'utf8'));
const bySlug=new Set(posts.map(p=>p.slug)),byTitle=new Set(posts.map(p=>p.title));
let added=0,skipped=0;
for(const file of readdirSync(src).filter(f=>/^\d{4}-\d{2}-\d{2}-\d{4}-.+\.md$/.test(f)).sort()){
  const m=file.match(/^(\d{4}-\d{2}-\d{2})-(\d{4})-(.+)\.md$/);
  const [,date,time,slugPart]=m;
  const slug=`${date}-${slugPart}`;
  const raw=readFileSync(join(src,file),'utf8');
  const title=(raw.match(/^#\s+(.+)/m)||[])[1]?.trim();
  if(!title){console.log('跳过（无标题）:',file);skipped++;continue;}
  if(bySlug.has(slug)||byTitle.has(title)){console.log('跳过（已存在）:',title);skipped++;continue;}
  const content=raw.replace(/^#\s+.+\n/,'').trim();
  const firstPara=content.split(/\n\s*\n/).find(p=>p.trim()&&!p.startsWith('#'))||'';
  const summary=firstPara.replace(/\s+/g,' ').slice(0,110);
  const {category,tags}=classify(title,content);
  const post={slug,title,summary,tags,category,difficulty:difficultyOf(content),date,source:'wechat',content};
  const cover=join(src,`cover-${date}-${time}.jpg`);
  if(existsSync(cover)&&statSync(cover).size<80*1024)
    post.cover='data:image/jpeg;base64,'+readFileSync(cover).toString('base64');
  else if(existsSync(cover))console.log('封面过大未内嵌（>80KB）:',basename(cover));
  posts.push(post);bySlug.add(slug);byTitle.add(title);added++;
  console.log(`${dry?'[dry-run] 将同步':'同步'}: ${date} 《${title}》→ ${category}`);
}
console.log(`完成：新增 ${added} 篇，跳过 ${skipped} 篇，博客共 ${posts.length} 篇。`);
if(!dry&&added){
  posts.sort((a,b)=>b.date.localeCompare(a.date));
  writeFileSync(join(root,'posts.json'),JSON.stringify(posts,null,2));
  execFileSync('node',[join(root,'tools/generate.mjs')],{stdio:'inherit'});
  console.log('posts.json 已更新，记得 push 到 main 发布。');
}
