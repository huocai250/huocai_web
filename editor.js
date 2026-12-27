// 免口令编辑器：本地发布（localStorage）+ 导出 posts.json / Markdown
const form=document.querySelector('#publish-form'),statusLine=document.querySelector('#publish-status'),
contentEl=document.querySelector('#content'),previewEl=document.querySelector('#preview');
const LOCAL_KEY='huocai-local-posts';
const slugify=t=>t.trim().toLowerCase().replace(/[^a-z0-9\u4e00-\u9fff]+/g,'-').replace(/^-+|-+$/g,'').slice(0,60)||`post-${Date.now()}`;
const loadLocal=()=>{try{return JSON.parse(localStorage.getItem(LOCAL_KEY))||[]}catch{return[]}};
const saveLocal=p=>localStorage.setItem(LOCAL_KEY,JSON.stringify(p));
function say(msg,err){statusLine.className='publish-status'+(err?' error':'');statusLine.innerHTML=msg;}
function currentPost(){
  const title=document.querySelector('#title').value.trim(),summary=document.querySelector('#summary').value.trim(),
  tags=document.querySelector('#tag').value.split(/[,，]/).map(t=>t.trim()).filter(Boolean),
  cover=document.querySelector('#cover').value.trim(),content=contentEl.value.trim(),
  category=document.querySelector('#category').value,difficulty=document.querySelector('#difficulty').value;
  if(!title||!summary||!content)throw new Error('标题、摘要、正文都要填。');
  const date=new Date().toISOString().slice(0,10);
  return{slug:`${date}-${slugify(title)}`,title,summary,tags:tags.length?tags:['技术记录'],category,difficulty,date,...(cover?{cover}:{}),content};
}
function download(name,text,type='application/json'){
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text],{type}));
  a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000);
}
document.querySelectorAll('.toolbar button').forEach(b=>b.addEventListener('click',()=>{
  const s=contentEl.selectionStart,e=contentEl.selectionEnd,sel=contentEl.value.slice(s,e);
  if(b.dataset.wrap)contentEl.setRangeText(`${b.dataset.wrap}${sel||'文字'}${b.dataset.wrap}`,s,e,'end');
  else contentEl.setRangeText(b.dataset.insert||b.dataset.template,s,e,'end');
  contentEl.focus();updatePreview();
}));
let timer;function updatePreview(){clearTimeout(timer);timer=setTimeout(()=>{
  previewEl.innerHTML=contentEl.value.trim()?renderMarkdown(contentEl.value).html:'<p style="color:var(--muted)">开始输入后这里实时渲染…</p>';
},200);}
contentEl.addEventListener('input',updatePreview);
// 草稿自动保存
const draftFields=['title','tag','summary','cover','content','category','difficulty'];
draftFields.forEach(id=>{const el=document.querySelector('#'+id);const v=localStorage.getItem('huocai-draft-'+id);
  if(v&&!el.value)el.value=v;el.addEventListener('input',()=>localStorage.setItem('huocai-draft-'+id,el.value));});
updatePreview();
function renderLocal(){
  const posts=loadLocal(),sec=document.querySelector('#local-section'),list=document.querySelector('#local-list');
  sec.hidden=!posts.length;
  list.innerHTML=posts.map(p=>`<div class="local-item glass"><div><b>${escapeHtml(p.title)}</b><span>${p.date} · ${(p.tags||[]).join(' / ')}</span></div>
    <div class="row"><a class="btn" href="article.html?slug=${encodeURIComponent(p.slug)}">查看</a>
    <button class="btn" type="button" data-del="${escapeHtml(p.slug)}">删除</button></div></div>`).join('');
  list.querySelectorAll('[data-del]').forEach(b=>b.onclick=()=>{saveLocal(loadLocal().filter(p=>p.slug!==b.dataset.del));renderLocal();say('已删除本地文章。');});
}

// ---------- 敏感信息脱敏提示 ----------
const REDACT_RULES=[
 [/\b(?:(?:25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)\.){3}(?:25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)\b/g,'IP 地址',
   v=>!/^(127\.|192\.168\.|10\.|172\.(1[6-9]|2\d|3[01])\.|0\.0\.0\.0|255\.)/.test(v)],
 [/[\w.+-]+@[\w-]+\.[\w.]+/g,'邮箱'],
 [/\b1[3-9]\d{9}\b/g,'手机号'],
 [/(ghp_|github_pat_|sk-|AKIA|xox[baprs]-)[A-Za-z0-9_\-]{8,}/g,'疑似密钥/令牌'],
 [/(password|passwd|pwd|secret|token)\s*[:=]\s*\S+/gi,'疑似口令字段'],
];
function scanRedact(){
  const text=['#title','#summary'].map(q=>document.querySelector(q).value).join('\n')+'\n'+contentEl.value;
  const hits=[];
  for(const [re,label,filter] of REDACT_RULES){
    const found=[...new Set(text.match(re)||[])].filter(v=>!filter||filter(v));
    found.slice(0,5).forEach(v=>hits.push(label+'：'+v.slice(0,4)+'***'+v.slice(-2)));
  }
  const box=document.querySelector('#redact-warn');
  box.hidden=!hits.length;
  if(hits.length)box.innerHTML='<b>⚠️ 脱敏提示</b>：正文里检测到疑似敏感信息，发布前请确认已打码（真实 IP / 邮箱 / 手机号 / 密钥不要直接公开）：<ul>'
    +hits.map(h=>'<li>'+escapeHtml(h)+'</li>').join('')+'</ul>';
  return hits;
}
['title','summary'].forEach(id=>document.querySelector('#'+id).addEventListener('input',scanRedact));
contentEl.addEventListener('input',scanRedact);
function confirmRedact(){
  const hits=scanRedact();
  return !hits.length||confirm('检测到疑似敏感信息（'+hits.length+' 处），确认已脱敏并继续发布？');
}
renderLocal();scanRedact();
// 本地发布：存 localStorage，首页/文章页合并显示
form.addEventListener('submit',event=>{
  event.preventDefault();
  if(!confirmRedact())return;
  try{
    const post=currentPost(),posts=loadLocal().filter(p=>p.slug!==post.slug);
    posts.unshift(post);saveLocal(posts);renderLocal();
    draftFields.forEach(id=>localStorage.removeItem('huocai-draft-'+id));
    say(`本地发布成功 ✓ <a href="article.html?slug=${encodeURIComponent(post.slug)}">查看文章 →</a> 想全网可见，点「导出 posts.json」后拖到 GitHub 上传页覆盖。`);
  }catch(e){say(e.message,true);}
});
// 导出合并 posts.json（线上现有 + 本地全部 + 当前编辑中一篇）
document.querySelector('#export-json').onclick=async()=>{
  if(!confirmRedact())return;
  try{
    const online=await fetch('posts.json').then(r=>r.json());
    const merged=new Map(online.map(p=>[p.slug,p]));
    loadLocal().forEach(p=>merged.set(p.slug,p));
    try{const cur=currentPost();merged.set(cur.slug,cur);}catch{}
    const posts=[...merged.values()].sort((a,b)=>b.date.localeCompare(a.date));
    download('posts.json',JSON.stringify(posts,null,2));
    say(`已导出 posts.json（共 ${posts.length} 篇）✓ 打开 <a href="https://github.com/huocai250/huocai_web/upload/main" target="_blank" rel="noreferrer">GitHub 上传页</a> 把文件拖进去覆盖并 Commit，约一分钟后全网可见。`);
  }catch(e){say('导出失败：'+e.message,true);}
};
document.querySelector('#export-md').onclick=()=>{
  try{const p=currentPost();download(p.slug+'.md',`# ${p.title}\n\n> ${p.summary}\n\n${p.content}\n`,'text/markdown');say('Markdown 已导出 ✓');}
  catch(e){say(e.message,true);}
};
document.querySelector('#copy-json').onclick=async()=>{
  try{await navigator.clipboard.writeText(JSON.stringify(currentPost(),null,2));say('文章 JSON 已复制 ✓ 可粘贴进 posts.json 数组。');}
  catch(e){say(e.message,true);}
};
const importFile=document.querySelector('#import-file');
document.querySelector('#import-btn').onclick=()=>importFile.click();
importFile.onchange=async()=>{
  const f=importFile.files[0];if(!f)return;
  try{
    const data=JSON.parse(await f.text());
    if(!Array.isArray(data))throw new Error('文件不是文章数组。');
    const online=await fetch('posts.json').then(r=>r.json()).catch(()=>[]);
    const onlineSlugs=new Set(online.map(p=>p.slug));
    const extra=data.filter(p=>p&&p.slug&&p.title&&!onlineSlugs.has(p.slug));
    const merged=new Map(loadLocal().map(p=>[p.slug,p]));extra.forEach(p=>merged.set(p.slug,p));
    saveLocal([...merged.values()]);renderLocal();
    say(`导入完成 ✓ 新增 ${extra.length} 篇到本地文章（与线上重复的已跳过）。`);
  }catch(e){say('导入失败：'+e.message,true);}
  importFile.value='';
};
