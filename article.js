const slug=new URLSearchParams(location.search).get('slug');
function loadGiscus(){
  const c=window.BLOG_CONFIG?.giscus,el=document.querySelector('#giscus');
  if(!c?.repoId||!c?.categoryId){el.innerHTML='<p>评论区正在配置中。</p>';return;}
  const s=document.createElement('script');s.src='https://giscus.app/client.js';s.async=true;s.crossOrigin='anonymous';
  s.setAttribute('data-repo',c.repo);s.setAttribute('data-repo-id',c.repoId);
  s.setAttribute('data-category',c.category);s.setAttribute('data-category-id',c.categoryId);
  s.setAttribute('data-mapping','pathname');s.setAttribute('data-reactions-enabled','1');
  s.setAttribute('data-theme',document.documentElement.dataset.theme==='light'?'light':'dark_dimmed');
  s.setAttribute('data-lang','zh-CN');el.innerHTML='';el.appendChild(s);
}
fetch('posts.json').then(r=>r.json()).then(posts=>{
  try{const local=JSON.parse(localStorage.getItem('huocai-local-posts'))||[];
    const seen=new Set(posts.map(p=>p.slug));
    local.forEach(p=>{if(!seen.has(p.slug))posts.push({...p,local:true});});}catch{}
  posts.sort((a,b)=>b.date.localeCompare(a.date));
  const idx=posts.findIndex(p=>p.slug===slug),post=posts[idx];
  if(!post){document.querySelector('#title').textContent='文章不存在';document.querySelector('#meta').textContent='404';return;}
  document.title=post.title+' / 火柴的渗透日记';
  document.querySelector('#title').textContent=post.title;
  document.querySelector('#meta').textContent=`${post.date} · 火柴 · 约 ${readingMinutes(post.content)} 分钟 · ${post.content.replace(/\s/g,'').length} 字`;
  document.querySelector('#tags').innerHTML=(post.local?'<span class="tag local">本地文章 · 仅本设备可见</span>':'')+(post.tags||[]).map(t=>`<span class="tag"># ${escapeHtml(t)}</span>`).join('');
  if(post.cover){const img=document.querySelector('#cover');img.src=post.cover;img.hidden=false;}
  const{html,toc}=renderMarkdown(post.content);
  document.querySelector('#body').innerHTML=html;
  if(toc.length>1){
    const tocEl=document.querySelector('#toc');tocEl.hidden=false;
    document.querySelector('#toc-list').innerHTML=toc.map(t=>`<a class="lv${t.lv}" href="#${t.id}">${escapeHtml(t.text)}</a>`).join('');
    const links=[...document.querySelectorAll('#toc-list a')];
    const obs=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting)links.forEach(a=>a.classList.toggle('active',a.hash==='#'+e.target.id));}),{rootMargin:'-20% 0px -70% 0px'});
    toc.forEach(t=>{const el=document.getElementById(t.id);if(el)obs.observe(el);});
  }
  const prev=posts[idx+1],next=posts[idx-1];
  document.querySelector('#prevnext').innerHTML=
    (prev?`<a class="glass" href="article.html?slug=${encodeURIComponent(prev.slug)}"><span>← 上一篇</span><b>${escapeHtml(prev.title)}</b></a>`:'<span></span>')+
    (next?`<a class="glass" href="article.html?slug=${encodeURIComponent(next.slug)}" style="text-align:right"><span>下一篇 →</span><b>${escapeHtml(next.title)}</b></a>`:'<span></span>');
  loadGiscus();
}).catch(()=>{document.querySelector('#title').textContent='加载失败，请稍后再试';});
document.querySelector('#share').onclick=async()=>{try{await navigator.share({title:document.title,url:location.href});}catch{}};
document.querySelector('#copy-link').onclick=e=>{navigator.clipboard.writeText(location.href);e.target.textContent='已复制 ✓';setTimeout(()=>e.target.textContent='🔗 复制链接',1500);};
addEventListener('scroll',()=>{
  const h=document.documentElement,max=h.scrollHeight-h.clientHeight;
  document.querySelector('#progress').style.width=(max>0?h.scrollTop/max*100:0)+'%';
  document.querySelector('#backtop').classList.toggle('show',h.scrollTop>600);
},{passive:true});
document.querySelector('#backtop').onclick=()=>scrollTo({top:0,behavior:'smooth'});
