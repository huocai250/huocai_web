let ALL=[],activeTag='全部',query='';
const list=document.querySelector('#post-list'),chipsEl=document.querySelector('#chips');
function tagsOf(p){return p.tags||(p.tag?[p.tag]:[]);}
function render(){
  const q=query.trim().toLowerCase();
  const posts=ALL.filter(p=>(activeTag==='全部'||tagsOf(p).includes(activeTag))&&(!q||(p.title+p.summary+tagsOf(p).join(' ')+p.content).toLowerCase().includes(q)));
  if(!posts.length){list.innerHTML='<p class="empty">没有匹配的文章，换个关键词试试。</p>';return;}
  list.innerHTML=posts.map(p=>`<a class="post-card glass" href="article.html?slug=${encodeURIComponent(p.slug)}">
    ${p.cover?`<img class="cover" src="${escapeHtml(p.cover)}" alt="" loading="lazy">`:'<div class="cover-fallback">🔥</div>'}
    <div class="post-body"><span class="post-meta">${p.date} · 约 ${readingMinutes(p.content)} 分钟</span>
    <h3>${escapeHtml(p.title)}</h3><p>${escapeHtml(p.summary)}</p>
    <div class="tags">${p.local?'<span class="tag local">本地</span>':''}${tagsOf(p).map(t=>`<span class="tag"># ${escapeHtml(t)}</span>`).join('')}</div></div></a>`).join('');
}
fetch('posts.json').then(r=>r.json()).then(posts=>{
  try{const local=JSON.parse(localStorage.getItem('huocai-local-posts'))||[];
    const seen=new Set(posts.map(p=>p.slug));
    local.forEach(p=>{if(!seen.has(p.slug))posts.push({...p,local:true});});}catch{}
  ALL=posts.sort((a,b)=>b.date.localeCompare(a.date));
  const tagCount={};ALL.forEach(p=>tagsOf(p).forEach(t=>tagCount[t]=(tagCount[t]||0)+1));
  const words=ALL.reduce((n,p)=>n+p.content.replace(/\s/g,'').length,0);
  document.querySelector('#stats').innerHTML=
    `<div class="stat glass"><b>${ALL.length}</b><span>篇文章</span></div>
     <div class="stat glass"><b>${Object.keys(tagCount).length}</b><span>个标签</span></div>
     <div class="stat glass"><b>${(words/10000).toFixed(1)}万</b><span>总字数</span></div>
     <div class="stat glass"><b>${ALL[0]?.date||'-'}</b><span>最近更新</span></div>`;
  chipsEl.innerHTML=['全部',...Object.keys(tagCount).sort((a,b)=>tagCount[b]-tagCount[a])]
    .map(t=>`<button type="button" class="chip${t==='全部'?' on':''}" data-tag="${escapeHtml(t)}">${escapeHtml(t)}${t==='全部'?'':' '+tagCount[t]}</button>`).join('');
  chipsEl.addEventListener('click',e=>{const b=e.target.closest('.chip');if(!b)return;activeTag=b.dataset.tag;
    chipsEl.querySelectorAll('.chip').forEach(c=>c.classList.toggle('on',c===b));render();});
  render();
}).catch(()=>{list.innerHTML='<p class="empty">文章索引加载失败，请稍后再试。</p>';});
document.querySelector('#search').addEventListener('input',e=>{query=e.target.value;render();});
