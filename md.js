// 火柴博客共享层：主题、Markdown 渲染、代码高亮
(function(){
const saved=localStorage.getItem('huocai-theme');
document.documentElement.dataset.theme=saved||'dark'; // 深色默认，安全圈偏好
window.toggleTheme=()=>{const cur=document.documentElement.dataset.theme==='light'?'dark':'light';document.documentElement.dataset.theme=cur;localStorage.setItem('huocai-theme',cur);const b=document.querySelector('#theme-btn');if(b)b.textContent=cur==='light'?'☾ 暗色':'☀ 亮色';};
document.addEventListener('DOMContentLoaded',()=>{const b=document.querySelector('#theme-btn');if(b){b.textContent=document.documentElement.dataset.theme==='light'?'☾ 暗色':'☀ 亮色';b.onclick=window.toggleTheme;}});

const esc=s=>(s||'').replace(/[&<>'"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;',"'":'&#39;','"':'&quot;'}[c]));
window.escapeHtml=esc;
const safeUrl=u=>/^(https?:\/\/|\/|\.|assets\/)/i.test(u)?u:'';

function highlight(code,lang){
  let s=esc(code);
  // strings & comments first via placeholders
  const stash=[];
  s=s.replace(/(&quot;[^&]*?&quot;|'[^'\n]*')/g,m=>{stash.push(`<span class="tok-s">${m}</span>`);return `\u0001${stash.length-1}\u0002`;});
  s=s.replace(/(#[^\n]*|\/\/[^\n]*)/g,m=>{stash.push(`<span class="tok-c">${m}</span>`);return `\u0001${stash.length-1}\u0002`;});
  s=s.replace(/\b(import|from|def|return|if|else|elif|for|while|class|function|const|let|var|new|await|async|try|except|with|as|in|not|and|or|SELECT|FROM|WHERE|UNION|INSERT|UPDATE|DELETE|CREATE|TABLE|sudo|echo|cd|ls|cat|grep|curl|nmap|python3?|pip|git|docker|bash|sh)\b/g,'<span class="tok-k">$1</span>');
  s=s.replace(/\b(\d+(?:\.\d+)?)\b/g,'<span class="tok-n">$1</span>');
  s=s.replace(/(\s--?[a-zA-Z][\w-]*)/g,'<span class="tok-f">$1</span>');
  s=s.replace(/^\$ /gm,'<span class="tok-p">$ </span>');
  s=s.replace(/\u0001(\d+)\u0002/g,(_,i)=>stash[+i]);
  return s;
}

function inline(s){
  s=esc(s);
  s=s.replace(/@\[youtube\]\((https?:\/\/[^)]+)\)/g,(_,u)=>{const id=u.match(/(?:v=|youtu\.be\/)([\w-]+)/)?.[1];return id?`<span class="embed"><iframe src="https://www.youtube-nocookie.com/embed/${id}" allowfullscreen title="YouTube"></iframe></span>`:'';});
  s=s.replace(/@\[video\]\((https?:\/\/[^)]+)\)/g,(_,u)=>`<video controls src="${safeUrl(u)}"></video>`);
  s=s.replace(/!\[([^\]]*)\]\(([^)]+)\)/g,(_,a,u)=>`<img src="${safeUrl(u)}" alt="${a}" loading="lazy">`);
  s=s.replace(/\[([^\]]+)\]\(([^)]+)\)/g,(_,t,u)=>`<a href="${safeUrl(u)}" target="_blank" rel="noreferrer">${t}</a>`);
  s=s.replace(/`([^`]+)`/g,'<code>$1</code>');
  s=s.replace(/\*\*([^*]+)\*\*/g,'<strong>$1</strong>').replace(/\*([^*\n]+)\*/g,'<em>$1</em>');
  return s;
}

window.renderMarkdown=function(text){
  const lines=(text||'').split('\n');let html='',i=0,toc=[];
  const slugify=t=>t.trim().toLowerCase().replace(/[^a-z0-9\u4e00-\u9fff]+/g,'-').replace(/^-+|-+$/g,'');
  while(i<lines.length){
    const line=lines[i];
    if(/^```/.test(line)){const lang=line.slice(3).trim().toLowerCase();let buf=[];i++;while(i<lines.length&&!/^```/.test(lines[i]))buf.push(lines[i++]);i++;
      const isOut=/^(output|out|console|result|输出)$/.test(lang),isCmd=/^(bash|sh|shell|zsh|powershell|ps1|cmd)$/.test(lang);
      const label=isOut?'输出 OUTPUT':isCmd?`命令 ${lang.toUpperCase()}`:(lang||'code');
      const gutter=buf.map((_,n)=>n+1).join('\n');
      html+=`<div class="codeblock${isOut?' is-output':''}${isCmd?' is-cmd':''}"><div class="codebar"><span>${esc(label)}</span><button type="button" class="copy-btn">复制</button></div><div class="code-scroll"><div class="gutter" aria-hidden="true">${gutter}</div><pre><code>${highlight(buf.join('\n'),lang)}</code></pre></div></div>`;continue;}
    const h=line.match(/^(#{1,4})\s+(.+)/);
    if(h){const lv=h[1].length,id=slugify(h[2]);if(lv<=3)toc.push({lv,text:h[2],id});html+=`<h${lv} id="${id}">${inline(h[2])}</h${lv}>`;i++;continue;}
    if(/^\s*([-*_])(\s*\1){2,}\s*$/.test(line)){html+='<hr>';i++;continue;}
    if(/^\|.*\|$/.test(line)&&/^\|[\s:|-]+\|$/.test(lines[i+1]||'')){
      const cells=r=>r.trim().replace(/^\||\|$/g,'').split('|').map(c=>c.trim());
      html+='<div class="tablewrap"><table><thead><tr>'+cells(line).map(c=>`<th>${inline(c)}</th>`).join('')+'</tr></thead><tbody>';i+=2;
      while(i<lines.length&&/^\|.*\|$/.test(lines[i])){html+='<tr>'+cells(lines[i]).map(c=>`<td>${inline(c)}</td>`).join('')+'</tr>';i++;}
      html+='</tbody></table></div>';continue;}
    if(/^>\s?/.test(line)){let buf=[];while(i<lines.length&&/^>\s?/.test(lines[i]))buf.push(lines[i++].replace(/^>\s?/,''));html+=`<blockquote>${window.renderMarkdown(buf.join('\n')).html}</blockquote>`;continue;}
    if(/^\s*[-*]\s+/.test(line)){html+='<ul>';while(i<lines.length&&/^\s*[-*]\s+/.test(lines[i]))html+=`<li>${inline(lines[i++].replace(/^\s*[-*]\s+/,''))}</li>`;html+='</ul>';continue;}
    if(/^\s*\d+[.、]\s+/.test(line)){html+='<ol>';while(i<lines.length&&/^\s*\d+[.、]\s+/.test(lines[i]))html+=`<li>${inline(lines[i++].replace(/^\s*\d+[.、]\s+/,''))}</li>`;html+='</ol>';continue;}
    if(!line.trim()){i++;continue;}
    let buf=[line];i++;while(i<lines.length&&lines[i].trim()&&!/^(#{1,4}\s|```|>\s?|\s*[-*]\s|\s*\d+[.、]\s|\|)/.test(lines[i]))buf.push(lines[i++]);
    html+=`<p>${buf.map(inline).join('<br>')}</p>`;
  }
  return{html,toc};
};
document.addEventListener('click',e=>{const b=e.target.closest('.copy-btn');if(!b)return;const code=b.closest('.codeblock').querySelector('code').innerText;navigator.clipboard.writeText(code).then(()=>{b.textContent='已复制 ✓';setTimeout(()=>b.textContent='复制',1500);});});
window.readingMinutes=t=>Math.max(1,Math.round((t||'').replace(/\s/g,'').length/400));
})();
