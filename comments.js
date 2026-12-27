// 免登录评论 + 本地账号体系（静态站无后端版）
// 说明：GitHub Pages 是静态托管，没有服务器。评论与账号先存在浏览器 localStorage，
// 同一设备可见、可导出/导入 JSON 备份。跨设备同步需接后端服务（Supabase / Waline / 自建 API），
// 接口已预留：把 blog-config.js 里 commentApi 填上后端地址后，评论会改为走远程接口。
(function(){
const USERS_KEY='huocai-users',SESSION_KEY='huocai-session',COMMENTS_KEY='huocai-comments';
const api=()=>window.BLOG_CONFIG?.commentApi||'';
const load=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}};
const save=(k,v)=>localStorage.setItem(k,JSON.stringify(v));
async function hashPw(pw,salt){
  const buf=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(salt+':'+pw));
  return[...new Uint8Array(buf)].map(b=>b.toString(16).padStart(2,'0')).join('');
}
const slug=new URLSearchParams(location.search).get('slug')||'';
const root=document.querySelector('#comments');if(!root)return;

function currentUser(){
  const email=localStorage.getItem(SESSION_KEY);if(!email)return null;
  return load(USERS_KEY,[]).find(u=>u.email===email)||null;
}
function allComments(){return load(COMMENTS_KEY,{});}
function postComments(){return allComments()[slug]||[];}

async function fetchRemote(){
  if(!api())return null;
  try{const r=await fetch(api()+'/comments?slug='+encodeURIComponent(slug));if(r.ok)return await r.json();}catch{}
  return null;
}

function render(list){
  const user=currentUser();
  root.innerHTML=`
  <div class="comment-head">
    <b>💬 评论 ${list.length} 条</b>
    ${user?`<span class="comment-user">已登录：${escapeHtml(user.nickname)}（${escapeHtml(user.email)}）
      <button type="button" class="mini-btn" id="c-logout">退出</button></span>`
    :`<span class="comment-user">游客模式，填昵称即可评论 ·
      <button type="button" class="mini-btn" id="c-show-auth">邮箱注册 / 登录</button></span>`}
  </div>
  <div class="auth-box glass" id="auth-box" hidden>
    <p class="auth-note">本地账号：注册信息只存在你这台设备的浏览器里（密码加盐哈希存储），
    换设备不会同步。静态站没有后端服务器，跨设备账号与评论同步需接 Supabase / Waline 等后端服务，接口已预留。</p>
    <div class="auth-row">
      <input id="auth-nick" placeholder="昵称（注册时填）" autocomplete="nickname">
      <input id="auth-email" type="email" placeholder="邮箱" autocomplete="email">
      <input id="auth-pw" type="password" placeholder="密码" autocomplete="current-password">
    </div>
    <div class="auth-actions">
      <button type="button" class="btn primary" id="c-register">注册并登录</button>
      <button type="button" class="btn" id="c-login">登录</button>
      <span id="auth-status" class="auth-status"></span>
    </div>
  </div>
  <form id="comment-form" class="comment-form">
    ${user?'':`<div class="auth-row">
      <input id="c-nick" placeholder="昵称 *" required maxlength="24">
      <input id="c-email" type="email" placeholder="邮箱（可选，不公开显示）">
    </div>`}
    <textarea id="c-text" placeholder="说点什么…支持换行，文明讨论，技术交流。" required maxlength="2000"></textarea>
    <div class="auth-actions">
      <button type="submit" class="btn primary">发表评论</button>
      <button type="button" class="btn" id="c-export">⬇ 导出评论 JSON</button>
      <button type="button" class="btn" id="c-import-btn">📥 导入评论</button>
      <input type="file" id="c-import" accept=".json,application/json" hidden>
      <span id="c-status" class="auth-status"></span>
    </div>
    <p class="auth-note">免登录评论存在本机浏览器；导出 JSON 可备份或发给站长合并。${api()?'已配置后端接口，评论将同步到服务器。':'当前为本地模式，跨设备同步需后端服务（Supabase / Waline），接口已预留。'}</p>
  </form>
  <div class="comment-list">
    ${list.length?list.slice().reverse().map(c=>`
      <div class="comment glass">
        <div class="comment-avatar">${escapeHtml((c.nickname||'?').slice(0,1).toUpperCase())}</div>
        <div class="comment-main">
          <div class="comment-meta"><b>${escapeHtml(c.nickname)}</b>
            ${c.registered?'<span class="tag diff-入门">注册用户</span>':'<span class="tag">游客</span>'}
            <time>${escapeHtml(c.time)}</time>
            ${(user&&c.email===user.email)||(!user&&c.mine)?`<button type="button" class="mini-btn" data-del="${c.id}">删除</button>`:''}
          </div>
          <p>${escapeHtml(c.text).replace(/\n/g,'<br>')}</p>
        </div>
      </div>`).join(''):'<p class="palette-empty">还没有评论，来抢沙发 🔥</p>'}
  </div>`;
  bind(list);
}

function say(msg,err){const el=root.querySelector('#c-status');if(el){el.textContent=msg;el.style.color=err?'#ff6b6b':'var(--green)';}}
function authSay(msg,err){const el=root.querySelector('#auth-status');if(el){el.textContent=msg;el.style.color=err?'#ff6b6b':'var(--green)';}}

function bind(list){
  const user=currentUser();
  const showAuth=root.querySelector('#c-show-auth');
  if(showAuth)showAuth.onclick=()=>{const b=root.querySelector('#auth-box');b.hidden=!b.hidden;};
  const logout=root.querySelector('#c-logout');
  if(logout)logout.onclick=()=>{localStorage.removeItem(SESSION_KEY);render(postComments());};
  const register=root.querySelector('#c-register');
  if(register)register.onclick=async()=>{
    const nick=root.querySelector('#auth-nick').value.trim(),
      email=root.querySelector('#auth-email').value.trim().toLowerCase(),
      pw=root.querySelector('#auth-pw').value;
    if(!nick||!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)||pw.length<6)
      return authSay('昵称必填，邮箱格式要对，密码至少 6 位。',true);
    const users=load(USERS_KEY,[]);
    if(users.some(u=>u.email===email))return authSay('这个邮箱已注册，直接登录。',true);
    const salt=Math.random().toString(36).slice(2)+Date.now().toString(36);
    users.push({nickname:nick,email,salt,hash:await hashPw(pw,salt),created:new Date().toISOString()});
    save(USERS_KEY,users);localStorage.setItem(SESSION_KEY,email);
    render(postComments());
  };
  const login=root.querySelector('#c-login');
  if(login)login.onclick=async()=>{
    const email=root.querySelector('#auth-email').value.trim().toLowerCase(),
      pw=root.querySelector('#auth-pw').value;
    const u=load(USERS_KEY,[]).find(x=>x.email===email);
    if(!u)return authSay('本机没有这个账号，先注册（本地账号不跨设备）。',true);
    if(await hashPw(pw,u.salt)!==u.hash)return authSay('密码不对。',true);
    localStorage.setItem(SESSION_KEY,email);render(postComments());
  };
  root.querySelector('#comment-form').onsubmit=async e=>{
    e.preventDefault();
    const text=root.querySelector('#c-text').value.trim();if(!text)return;
    const nickname=user?user.nickname:root.querySelector('#c-nick').value.trim();
    const email=user?user.email:(root.querySelector('#c-email').value.trim().toLowerCase()||'');
    if(!nickname)return say('昵称必填。',true);
    const comment={id:Date.now().toString(36)+Math.random().toString(36).slice(2,7),
      slug,nickname,email,registered:!!user,mine:true,text,
      time:new Date().toLocaleString('zh-CN',{hour12:false})};
    if(api()){
      try{const r=await fetch(api()+'/comments',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(comment)});
        if(!r.ok)throw new Error(r.status);}catch{return say('后端接口提交失败，请稍后再试。',true);}
    }
    const all=allComments();(all[slug]=all[slug]||[]).push(comment);save(COMMENTS_KEY,all);
    render(postComments());say('评论发表成功 ✓');
  };
  root.querySelectorAll('[data-del]').forEach(b=>b.onclick=()=>{
    const all=allComments();all[slug]=(all[slug]||[]).filter(c=>c.id!==b.dataset.del);
    save(COMMENTS_KEY,all);render(postComments());
  });
  root.querySelector('#c-export').onclick=()=>{
    const data={slug,exported:new Date().toISOString(),comments:postComments().map(({mine,...c})=>c)};
    const a=document.createElement('a');
    a.href=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}));
    a.download='comments-'+slug+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000);
    say('评论 JSON 已导出 ✓');
  };
  const importFile=root.querySelector('#c-import');
  root.querySelector('#c-import-btn').onclick=()=>importFile.click();
  importFile.onchange=async()=>{
    const f=importFile.files[0];if(!f)return;
    try{
      const data=JSON.parse(await f.text());
      const incoming=Array.isArray(data)?data:(data.comments||[]);
      const all=allComments(),cur=all[slug]||[],ids=new Set(cur.map(c=>c.id));
      let added=0;
      incoming.forEach(c=>{if(c&&c.id&&c.text&&!ids.has(c.id)){cur.push(c);added++;}});
      all[slug]=cur;save(COMMENTS_KEY,all);render(postComments());
      say('导入完成，新增 '+added+' 条 ✓');
    }catch{ say('导入失败：文件格式不对。',true); }
    importFile.value='';
  };
}

(async()=>{const remote=await fetchRemote();render(remote||postComments());})();
})();
