// 火柴博客站点层：Ctrl+K 全局搜索、图片 lightbox、访问统计、PWA 注册、专栏/难度元数据
(function(){
window.CATEGORIES={
  cve:{name:'CVE 专栏',icon:'🧬',desc:'漏洞编号、CVSS 评分与影响判断，学会读懂一条 CVE。'},
  tools:{name:'安全工具',icon:'🧰',desc:'Nmap、Burp Suite 等工具实操与命令速查。'},
  range:{name:'靶场实战',icon:'🎯',desc:'DVWA、Pikachu、Vulhub 靶场复盘，练手不越界。'},
  edusrc:{name:'EduSRC 专栏',icon:'🎓',desc:'教育行业漏洞报告平台的选校、验证与报告经验。'},
  roadmap:{name:'学习路线',icon:'🗺️',desc:'从网络基础到 SRC 实战的阶段路线与复盘。'},
  notes:{name:'技术记录',icon:'📝',desc:'建站、部署与日常技术折腾记录。'}
};
window.DIFFICULTIES=['入门','进阶','高级'];
window.catName=c=>(window.CATEGORIES[c]||{}).name||'技术记录';
window.diffBadge=p=>p.difficulty?`<span class="tag diff diff-${p.difficulty}">${p.difficulty}</span>`:'';
window.catBadge=p=>p.category?`<span class="tag cat">${(window.CATEGORIES[p.category]||{}).icon||''} ${window.catName(p.category)}</span>`:'';
window.postCard=p=>`<a class="post-card glass" href="article.html?slug=${encodeURIComponent(p.slug)}">
  ${p.cover?`<img class="cover" src="${escapeHtml(p.cover)}" alt="" loading="lazy">`:'<div class="cover-fallback">🔥</div>'}
  <div class="post-body"><span class="post-meta">${p.date} · 约 ${readingMinutes(p.content)} 分钟</span>
  <h3>${escapeHtml(p.title)}</h3><p>${escapeHtml(p.summary)}</p>
  <div class="tags">${p.local?'<span class="tag local">本地</span>':''}${window.catBadge(p)}${window.diffBadge(p)}${(p.tags||[]).map(t=>`<span class="tag"># ${escapeHtml(t)}</span>`).join('')}</div></div></a>`;
window.loadPosts=async function(){
  const posts=await fetch('posts.json').then(r=>r.json());
  try{const local=JSON.parse(localStorage.getItem('huocai-local-posts'))||[];
    const seen=new Set(posts.map(p=>p.slug));
    local.forEach(p=>{if(!seen.has(p.slug))posts.push({...p,local:true});});}catch{}
  return posts.sort((a,b)=>b.date.localeCompare(a.date));
};

// ---------- Ctrl+K 全局搜索 ----------
let paletteEl=null,palettePosts=null,paletteIdx=0,paletteItems=[];
function buildPalette(){
  paletteEl=document.createElement('div');
  paletteEl.className='palette-mask';paletteEl.hidden=true;
  paletteEl.innerHTML=`<div class="palette glass" role="dialog" aria-label="全局搜索">
    <input id="palette-input" type="search" placeholder="🔍 搜索文章、标签、专栏…（↑↓ 选择，Enter 打开，Esc 关闭）" autocomplete="off">
    <div id="palette-results" class="palette-results"></div>
    <div class="palette-foot">Ctrl / ⌘ + K 唤起 · 火柴的渗透日记</div></div>`;
  document.body.appendChild(paletteEl);
  const input=paletteEl.querySelector('#palette-input');
  input.addEventListener('input',()=>renderPalette(input.value));
  input.addEventListener('keydown',e=>{
    if(e.key==='ArrowDown'){e.preventDefault();paletteIdx=Math.min(paletteIdx+1,paletteItems.length-1);markPalette();}
    else if(e.key==='ArrowUp'){e.preventDefault();paletteIdx=Math.max(paletteIdx-1,0);markPalette();}
    else if(e.key==='Enter'&&paletteItems[paletteIdx])location.href='article.html?slug='+encodeURIComponent(paletteItems[paletteIdx].slug);
  });
  paletteEl.addEventListener('click',e=>{if(e.target===paletteEl)closePalette();});
}
function markPalette(){
  paletteEl.querySelectorAll('.palette-item').forEach((el,i)=>el.classList.toggle('on',i===paletteIdx));
  const on=paletteEl.querySelector('.palette-item.on');if(on)on.scrollIntoView({block:'nearest'});
}
function renderPalette(q){
  q=(q||'').trim().toLowerCase();
  paletteItems=(palettePosts||[]).filter(p=>!q||(p.title+p.summary+(p.tags||[]).join(' ')+window.catName(p.category)+(p.difficulty||'')+p.content).toLowerCase().includes(q)).slice(0,12);
  paletteIdx=0;
  paletteEl.querySelector('#palette-results').innerHTML=paletteItems.length
    ?paletteItems.map((p,i)=>`<a class="palette-item${i===0?' on':''}" href="article.html?slug=${encodeURIComponent(p.slug)}">
        <b>${escapeHtml(p.title)}</b><span>${p.date} · ${window.catName(p.category)}${p.difficulty?' · '+p.difficulty:''}</span></a>`).join('')
    :'<p class="palette-empty">没有匹配的文章，换个关键词试试。</p>';
}
async function openPalette(){
  if(!paletteEl)buildPalette();
  paletteEl.hidden=false;document.body.style.overflow='hidden';
  if(!palettePosts){try{palettePosts=await window.loadPosts();}catch{palettePosts=[];}}
  renderPalette('');
  const input=paletteEl.querySelector('#palette-input');input.value='';input.focus();
}
function closePalette(){if(paletteEl)paletteEl.hidden=true;document.body.style.overflow='';}
window.openPalette=openPalette;
document.addEventListener('keydown',e=>{
  if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();paletteEl&&!paletteEl.hidden?closePalette():openPalette();}
  if(e.key==='Escape'){closePalette();closeLightbox();}
});
document.addEventListener('DOMContentLoaded',()=>{
  document.querySelectorAll('[data-palette]').forEach(b=>b.addEventListener('click',openPalette));
});

// ---------- 图片 lightbox ----------
let lightEl=null;
function closeLightbox(){if(lightEl)lightEl.hidden=true;}
document.addEventListener('click',e=>{
  const img=e.target.closest('.article-body img,.article-cover');
  if(!img||!img.src)return;
  if(!lightEl){
    lightEl=document.createElement('div');lightEl.className='lightbox';lightEl.hidden=true;
    lightEl.innerHTML='<figure><img alt=""><figcaption></figcaption></figure><button type="button" aria-label="关闭">✕</button>';
    lightEl.addEventListener('click',closeLightbox);
    document.body.appendChild(lightEl);
  }
  lightEl.querySelector('img').src=img.src;
  lightEl.querySelector('figcaption').textContent=img.alt||'';
  lightEl.hidden=false;
});

// ---------- 访问统计：不蒜子（站点 PV/UV + 文章 PV），被拦截时保留占位 ----------
document.addEventListener('DOMContentLoaded',()=>{
  if(!document.querySelector('#busuanzi_value_site_pv,#busuanzi_value_page_pv'))return;
  const s=document.createElement('script');
  s.async=true;s.src='https://busuanzi.ibruce.info/busuanzi/2.3/busuanzi.pure.mini.js';
  document.body.appendChild(s);
  // 本机访问次数兜底（写入 title 提示，不冒充全站数据）
  try{
    const n=(+localStorage.getItem('huocai-visits')||0)+1;
    localStorage.setItem('huocai-visits',n);
    document.querySelectorAll('.visit-stats').forEach(el=>el.title='本机累计打开 '+n+' 次');
  }catch{}
});

// ---------- PWA：离线缓存 ----------
if('serviceWorker' in navigator&&location.protocol.startsWith('http')){
  addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}));
}
})();
