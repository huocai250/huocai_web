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

// ---------- 真液态玻璃折射：SVG feDisplacementMap 位移图 ----------
// 参考 Clinamen liquid glass：按元素尺寸生成位移图（中心中性灰、边缘向外弯），
// feImage 载入后 feDisplacementMap 弯折 backdrop，导航/Hero 再叠 RGB 三通道色散。
// 仅 Chromium 支持 backdrop-filter:url()；不支持时元素停留在 .liquid 清晰玻璃档。
(function(){
  var TARGETS='.topbar,.hero,.page-hero,.post-card,.column-card,.project,.link-card,footer.glass';
  var supported=false;
  try{supported=CSS.supports('backdrop-filter','url("#lg-probe") blur(2px)');}catch(e){}
  // 即使不支持折射也给目标元素上 .liquid（更透+镜面边），正文 .article/.panel 不动
  function markLiquid(root){
    (root||document).querySelectorAll(TARGETS).forEach(function(el){el.classList.add('liquid');});
  }
  if(!supported){
    if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',function(){markLiquid();});
    else markLiquid();
    new MutationObserver(function(){markLiquid();}).observe(document.documentElement,{childList:true,subtree:true});
    return;
  }
  document.documentElement.classList.add('lg-refract');

  var NS='http://www.w3.org/2000/svg';
  var svg=document.createElementNS(NS,'svg');
  svg.setAttribute('aria-hidden','true');
  svg.style.cssText='position:absolute;width:0;height:0;overflow:hidden';
  var defs=document.createElementNS(NS,'defs');svg.appendChild(defs);
  document.documentElement.appendChild(svg);

  var seq=0, filters=new WeakMap();

  // 位移图：R=水平偏移，G=垂直偏移；128 为中性，边缘带内向外渐增（凸透镜边缘）
  function displacementMap(w,h){
    var s=Math.min(1,384/Math.max(w,h));
    var cw=Math.max(8,Math.round(w*s)), ch=Math.max(8,Math.round(h*s));
    var rim=Math.max(10,Math.min(56,Math.min(w,h)*0.42))*s; // 折射边缘带宽（画布像素）
    var c=document.createElement('canvas');c.width=cw;c.height=ch;
    var ctx=c.getContext('2d'), img=ctx.createImageData(cw,ch), d=img.data;
    function fall(t){return t>=1?0:(1-t)*(1-t)*(1+0.6*t);} // 边缘最强、向内平滑衰减
    for(var y=0;y<ch;y++){
      var ny=0;
      if(y<rim)ny=-fall(y/rim); else if(y>ch-1-rim)ny=fall((ch-1-y)/rim);
      for(var x=0;x<cw;x++){
        var nx=0;
        if(x<rim)nx=-fall(x/rim); else if(x>cw-1-rim)nx=fall((cw-1-x)/rim);
        var i=(y*cw+x)*4;
        d[i]=Math.round(128+127*nx);
        d[i+1]=Math.round(128+127*ny);
        d[i+2]=128; d[i+3]=255;
      }
    }
    ctx.putImageData(img,0,0);
    return c.toDataURL('image/png');
  }

  function buildFilter(el,w,h,scale,chromatic){
    var id='lg-'+(++seq);
    var f=document.createElementNS(NS,'filter');
    f.setAttribute('id',id);
    f.setAttribute('x','0%');f.setAttribute('y','0%');
    f.setAttribute('width','100%');f.setAttribute('height','100%');
    f.setAttribute('color-interpolation-filters','sRGB');
    var fe=document.createElementNS(NS,'feImage');
    fe.setAttribute('href',displacementMap(w,h));
    fe.setAttribute('x','0');fe.setAttribute('y','0');
    fe.setAttribute('width','100%');fe.setAttribute('height','100%');
    fe.setAttribute('preserveAspectRatio','none');
    fe.setAttribute('result','map');
    f.appendChild(fe);
    function disp(sc,result){
      var m=document.createElementNS(NS,'feDisplacementMap');
      m.setAttribute('in','SourceGraphic');m.setAttribute('in2','map');
      m.setAttribute('scale',sc.toFixed(1));
      m.setAttribute('xChannelSelector','R');m.setAttribute('yChannelSelector','G');
      if(result)m.setAttribute('result',result);
      f.appendChild(m);return m;
    }
    if(chromatic){
      // RGB 三通道不同位移量叠加 = 边缘色散（色差镶边）
      var chans=[['r',scale*1.15,'1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0'],
                 ['g',scale,     '0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0'],
                 ['b',scale*0.85,'0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0']];
      chans.forEach(function(ch){
        disp(ch[1],'d'+ch[0]);
        var cm=document.createElementNS(NS,'feColorMatrix');
        cm.setAttribute('in','d'+ch[0]);cm.setAttribute('type','matrix');
        cm.setAttribute('values',ch[2]);cm.setAttribute('result','c'+ch[0]);
        f.appendChild(cm);
      });
      [['cr','cg','rg'],['rg','cb',null]].forEach(function(b){
        var bl=document.createElementNS(NS,'feBlend');
        bl.setAttribute('in',b[0]);bl.setAttribute('in2',b[1]);
        bl.setAttribute('mode','screen');
        if(b[2])bl.setAttribute('result',b[2]);
        f.appendChild(bl);
      });
    }else{
      disp(scale,null);
    }
    defs.appendChild(f);
    return {id:id,node:f,w:w,h:h};
  }

  function paramsFor(el){
    if(el.classList.contains('topbar'))return{scale:66,blur:3.5,chromatic:true};
    if(el.classList.contains('hero')||el.classList.contains('page-hero'))return{scale:88,blur:2.5,chromatic:true};
    if(el.tagName==='FOOTER')return{scale:54,blur:3.5,chromatic:false};
    return{scale:58,blur:2,chromatic:false}; // 卡片
  }

  function apply(el){
    var r=el.getBoundingClientRect();
    if(r.width<40||r.height<24)return;
    var prev=filters.get(el);
    if(prev&&Math.abs(prev.w-r.width)<24&&Math.abs(prev.h-r.height)<24)return;
    if(prev)prev.node.remove();
    var p=paramsFor(el);
    var built=buildFilter(el,r.width,r.height,p.scale,p.chromatic);
    filters.set(el,built);
    el.classList.add('liquid');
    el.style.backdropFilter='url("#'+built.id+'") blur('+p.blur+'px) saturate(150%) brightness(1.06)';
    el.style.webkitBackdropFilter=el.style.backdropFilter;
  }

  function scan(root){
    (root||document).querySelectorAll(TARGETS).forEach(apply);
  }
  var scanTimer=null;
  function scanSoon(){
    clearTimeout(scanTimer);
    scanTimer=setTimeout(function(){scan();},60);
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',scanSoon);
  else scanSoon();
  // 文章/专栏卡片是 fetch 后动态渲染的，监听新增节点补上折射
  new MutationObserver(scanSoon).observe(document.documentElement,{childList:true,subtree:true});
  // 尺寸变化（窗口缩放/导航换行）时位移图按新尺寸重建
  var rzTimer=null;
  addEventListener('resize',function(){
    clearTimeout(rzTimer);
    rzTimer=setTimeout(function(){
      document.querySelectorAll(TARGETS).forEach(function(el){
        var prev=filters.get(el);
        if(prev&&(Math.abs(prev.w-el.offsetWidth)>=24||Math.abs(prev.h-el.offsetHeight)>=24))apply(el);
      });
    },180);
  });
})();
