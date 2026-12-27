const OWNER='huocai250',REPO='huocai_web',FILE='posts.json',
apiUrl=`https://api.github.com/repos/${OWNER}/${REPO}/contents/${FILE}`,
form=document.querySelector('#publish-form'),statusLine=document.querySelector('#publish-status'),
contentEl=document.querySelector('#content'),previewEl=document.querySelector('#preview');
const slugify=t=>t.trim().toLowerCase().replace(/[^a-z0-9\u4e00-\u9fff]+/g,'-').replace(/^-+|-+$/g,'').slice(0,60)||`post-${Date.now()}`;
const encode=v=>btoa(unescape(encodeURIComponent(v)));
const decode=v=>decodeURIComponent(escape(atob(v.replace(/\n/g,''))));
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
// 草稿自动保存（不含令牌）
const draftFields=['title','tag','summary','cover','content'];
draftFields.forEach(id=>{const el=document.querySelector('#'+id);const v=localStorage.getItem('huocai-draft-'+id);
  if(v&&!el.value)el.value=v;el.addEventListener('input',()=>localStorage.setItem('huocai-draft-'+id,el.value));});
updatePreview();
form.addEventListener('submit',async event=>{
  event.preventDefault();
  const button=form.querySelector('.publish'),token=document.querySelector('#token').value.trim(),
  title=document.querySelector('#title').value.trim(),summary=document.querySelector('#summary').value.trim(),
  tags=document.querySelector('#tag').value.split(/[,，]/).map(t=>t.trim()).filter(Boolean),
  cover=document.querySelector('#cover').value.trim(),content=contentEl.value.trim();
  button.disabled=true;statusLine.className='publish-status';statusLine.textContent='正在提交到 GitHub…';
  try{
    const headers={Authorization:`Bearer ${token}`,Accept:'application/vnd.github+json'};
    const current=await fetch(apiUrl,{headers});
    if(!current.ok)throw new Error('无法读取文章索引，请检查令牌仓库权限。');
    const data=await current.json(),posts=JSON.parse(decode(data.content));
    const date=new Date().toISOString().slice(0,10),slug=`${date}-${slugify(title)}`;
    if(posts.some(p=>p.slug===slug))throw new Error('同名文章已存在，请改标题。');
    posts.unshift({slug,title,summary,tags:tags.length?tags:['技术记录'],date,...(cover?{cover}:{}),content});
    const update=await fetch(apiUrl,{method:'PUT',headers,body:JSON.stringify({message:`Publish: ${title}`,content:encode(JSON.stringify(posts,null,2)),sha:data.sha})});
    if(!update.ok)throw new Error('发布失败，请检查令牌是否有 Contents: Read and write 权限。');
    document.querySelector('#token').value='';
    draftFields.forEach(id=>localStorage.removeItem('huocai-draft-'+id));
    statusLine.innerHTML=`已提交 ✓ GitHub Pages 部署约一分钟后可见：<a href="article.html?slug=${encodeURIComponent(slug)}">查看文章 →</a>`;
  }catch(error){statusLine.className='publish-status error';statusLine.textContent=error.message;}
  finally{button.disabled=false;}
});
