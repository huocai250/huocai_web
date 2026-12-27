// 专栏页：hub 列表 + ?c= 分类过滤；CVE 专栏额外按编号检索全文
(async()=>{
const posts=await loadPosts().catch(()=>[]);
const counts={};posts.forEach(p=>counts[p.category]=(counts[p.category]||0)+1);
document.querySelector('#column-grid').innerHTML=Object.entries(CATEGORIES).map(([key,c])=>
`<a class="column-card glass" href="columns.html?c=${key}"><div class="icon">${c.icon}</div>
<h3>${c.name}</h3><p>${c.desc}</p><p class="count" style="margin-top:10px">${counts[key]||0} 篇文章 →</p></a>`).join('');
const c=new URLSearchParams(location.search).get('c');
if(!c||!CATEGORIES[c])return;
document.title=CATEGORIES[c].name+' / 火柴的渗透日记';
document.querySelector('#col-title').textContent=CATEGORIES[c].icon+' '+CATEGORIES[c].name;
document.querySelector('#col-desc').textContent=CATEGORIES[c].desc;
document.querySelector('#col-posts').hidden=false;
document.querySelector('#col-posts-title').textContent=CATEGORIES[c].name+' · 文章';
const listEl=document.querySelector('#col-list');
const inCat=posts.filter(p=>p.category===c);
function show(list){listEl.innerHTML=list.length?list.map(postCard).join('')
  :'<p class="empty">这个专栏还没有文章，敬请期待。也可以去<a href="editor.html" style="color:var(--cyan)">写一篇</a>。</p>';}
show(inCat);
if(c==='cve'){
  // CVE 编号索引：扫描全部文章正文提取 CVE-YYYY-NNNN
  document.querySelector('#cve-search').hidden=false;
  const found=new Map();
  posts.forEach(p=>{(p.content.match(/CVE-\d{4}-\d{4,7}/gi)||[]).forEach(id=>{
    id=id.toUpperCase();if(!found.has(id))found.set(id,[]);found.get(id).push(p);});});
  const idx=document.querySelector('#cve-index');
  idx.innerHTML=found.size?[...found.keys()].sort().reverse().map(id=>
    `<button type="button" class="chip" data-cve="${id}">${id} · ${found.get(id).length} 篇</button>`).join('')
    :'<span class="lede" style="font-size:14px">正文中暂未提及具体 CVE 编号，先看专栏文章学怎么读 CVE。</span>';
  idx.addEventListener('click',e=>{const b=e.target.closest('[data-cve]');if(!b)return;
    document.querySelector('#cve-input').value=b.dataset.cve;search(b.dataset.cve);});
  function search(q){
    q=q.trim().toLowerCase();
    if(!q)return show(inCat);
    show(posts.filter(p=>(p.title+p.summary+p.content).toLowerCase().includes(q)));
  }
  document.querySelector('#cve-input').addEventListener('input',e=>search(e.target.value));
}
})();
