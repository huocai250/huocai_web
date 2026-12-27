let ALL=[],activeTag='全部',query='',activeDiff='';
const list=document.querySelector('#post-list'),chipsEl=document.querySelector('#chips');
function tagsOf(p){return p.tags||(p.tag?[p.tag]:[]);}
function render(){
  const q=query.trim().toLowerCase();
  const posts=ALL.filter(p=>(activeTag==='全部'||tagsOf(p).includes(activeTag))
    &&(!activeDiff||p.difficulty===activeDiff)
    &&(!q||(p.title+p.summary+tagsOf(p).join(' ')+catName(p.category)+p.content).toLowerCase().includes(q)));
  list.innerHTML=posts.length?posts.map(postCard).join('')
    :'<p class="empty">没有匹配的文章，换个关键词试试。</p>';
}
loadPosts().then(posts=>{
  ALL=posts;
  const tagCount={};ALL.forEach(p=>tagsOf(p).forEach(t=>tagCount[t]=(tagCount[t]||0)+1));
  const words=ALL.reduce((n,p)=>n+p.content.replace(/\s/g,'').length,0);
  document.querySelector('#stats').innerHTML=
    `<div class="stat glass"><b>${ALL.length}</b><span>篇文章</span></div>
     <div class="stat glass"><b>${Object.keys(tagCount).length}</b><span>个标签</span></div>
     <div class="stat glass"><b>${(words/10000).toFixed(1)}万</b><span>总字数</span></div>
     <div class="stat glass"><b>${ALL[0]?.date||'-'}</b><span>最近更新</span></div>`;
  const counts={};ALL.forEach(p=>counts[p.category]=(counts[p.category]||0)+1);
  document.querySelector('#column-grid').innerHTML=Object.entries(CATEGORIES).map(([key,c])=>
    `<a class="column-card glass" href="columns.html?c=${key}"><div class="icon">${c.icon}</div>
     <h3>${c.name}</h3><p>${c.desc}</p><p class="count" style="margin-top:10px">${counts[key]||0} 篇文章 →</p></a>`).join('');
  const wantTag=new URLSearchParams(location.search).get('tag');
  if(wantTag&&tagCount[wantTag])activeTag=wantTag;
  chipsEl.innerHTML=['全部',...Object.keys(tagCount).sort((a,b)=>tagCount[b]-tagCount[a])]
    .map(t=>`<button type="button" class="chip${t===activeTag?' on':''}" data-tag="${escapeHtml(t)}">${escapeHtml(t)}${t==='全部'?'':' '+tagCount[t]}</button>`).join('');
  chipsEl.addEventListener('click',e=>{const b=e.target.closest('.chip');if(!b)return;activeTag=b.dataset.tag;
    chipsEl.querySelectorAll('.chip').forEach(c=>c.classList.toggle('on',c===b));render();});
  render();
}).catch(()=>{list.innerHTML='<p class="empty">文章索引加载失败，请稍后再试。</p>';});
document.querySelector('#search').addEventListener('input',e=>{query=e.target.value;render();});
document.querySelector('#diff-filter').addEventListener('change',e=>{activeDiff=e.target.value;render();});
