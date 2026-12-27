// 归档：年月分组 + 标签云
(async()=>{
const posts=await loadPosts().catch(()=>[]);
document.querySelector('#archive-summary').textContent=
  `共 ${posts.length} 篇文章，${new Set(posts.flatMap(p=>p.tags||[])).size} 个标签。点标签回首页筛选。`;
const tagCount={};posts.forEach(p=>(p.tags||[]).forEach(t=>tagCount[t]=(tagCount[t]||0)+1));
const max=Math.max(1,...Object.values(tagCount));
document.querySelector('#tagcloud').innerHTML=Object.entries(tagCount)
  .sort((a,b)=>b[1]-a[1])
  .map(([t,n])=>`<a href="./?tag=${encodeURIComponent(t)}#posts" style="font-size:${13+n/max*9}px"># ${escapeHtml(t)} · ${n}</a>`).join('')
  ||'<p class="empty">暂无标签。</p>';
const groups={};
posts.forEach(p=>{const ym=p.date.slice(0,7);(groups[ym]=groups[ym]||[]).push(p);});
document.querySelector('#archive-root').innerHTML=Object.keys(groups).sort().reverse().map(ym=>`
<section class="archive-group"><h3>📅 ${ym} <span class="count" style="color:var(--accent2);font-size:14px">${groups[ym].length} 篇</span></h3>
${groups[ym].map(p=>`<a class="archive-item glass" href="article.html?slug=${encodeURIComponent(p.slug)}">
<time>${p.date}</time><b>${escapeHtml(p.title)}</b>${catBadge(p)}${diffBadge(p)}</a>`).join('')}
</section>`).join('');
})();
