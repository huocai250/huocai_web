// 工具速查数据：命令 + 说明，一键复制。仅用于授权目标与自有靶场。
const CHEATS=[
['🔍 Nmap 端口扫描',[
['nmap -sn 192.168.1.0/24','存活探测：只 ping 扫描网段，不扫端口'],
['nmap -sV -sC target','服务版本识别 + 默认脚本，最常用组合'],
['nmap -p- --min-rate 1000 target','全端口快速扫描（1-65535）'],
['nmap --top-ports 100 target','只扫最常见 100 个端口，快速摸底'],
['nmap -sU --top-ports 50 target','UDP 常见端口扫描（DNS/SNMP 等）'],
['nmap -A -oA scan_result target','全面扫描并以三种格式保存结果'],
['nmap --script vuln target','跑漏洞类 NSE 脚本（授权范围内）'],
]],
['🕷️ Burp Suite',[
['Proxy → Intercept is on','开启拦截，逐个改包放行'],
['右键 → Send to Repeater (Ctrl+R)','把请求发到重放器反复改参验证'],
['右键 → Send to Intruder (Ctrl+I)','发到爆破模块做参数枚举（授权范围）'],
['Target → Scope → Add','把授权域名加入范围，过滤无关流量'],
['Proxy → HTTP history → Filter','按域名/状态码过滤历史流量找接口'],
['Decoder / Comparer','编码解码与两段响应差异对比'],
]],
['💉 SQLMap（授权目标）',[
['sqlmap -u "http://target/item?id=1" --batch','自动检测注入点，非交互模式'],
['sqlmap -u "URL" --dbs','枚举数据库名（确认注入后）'],
['sqlmap -u "URL" -D dbname --tables','枚举指定库的表'],
['sqlmap -r request.txt --batch','从 Burp 保存的请求文件注入测试'],
['sqlmap -u "URL" --level=3 --risk=2','加深测试等级（更慢更全）'],
]],
['📂 目录与参数发现',[
['gobuster dir -u http://target -w wordlist.txt','目录爆破，字典决定上限'],
['ffuf -u http://target/FUZZ -w wordlist.txt','高速模糊测试，FUZZ 为占位符'],
['ffuf -u "http://target/?FUZZ=1" -w params.txt','参数名发现'],
['dirsearch -u http://target -e php,html,txt','按扩展名扫目录与备份文件'],
['curl -s https://crt.sh/?q=%25.target.com | grep -oE "[a-z0-9.-]+\\.target\\.com" | sort -u','证书透明日志查子域名'],
]],
['🌐 curl 常用',[
['curl -i http://target','看响应头 + 正文，判断服务与跳转'],
['curl -s -o /dev/null -w "%{http_code}\\n" http://target','只取状态码，批量探测用'],
['curl -H "User-Agent: Mozilla/5.0" http://target','伪装 UA 对比响应差异'],
['curl -X POST -d "a=1&b=2" http://target/api','POST 表单请求'],
['curl -k https://target','忽略证书错误（自签证书靶场）'],
['curl -L --max-redirs 5 http://target','跟随重定向看最终落点'],
]],
['🐧 Linux 排查',[
['ss -tlnp','看本机监听端口与进程'],
['ps aux | grep -v grep | head -30','看运行进程'],
['find / -perm -4000 -type f 2>/dev/null','找 SUID 文件（提权面排查）'],
['grep -RIn "password" /var/www 2>/dev/null | head','代码目录搜硬编码口令（自有系统）'],
['tail -f /var/log/auth.log','实时看登录日志'],
['history | tail -50','看命令历史找线索'],
]],
['🔑 口令与哈希（自有/授权）',[
['hashcat -m 0 hash.txt rockyou.txt','MD5 哈希破解（自有哈希）'],
['hashcat -m 1000 hash.txt rockyou.txt','NTLM 哈希破解'],
['john --wordlist=rockyou.txt hash.txt','John 字典破解'],
['hydra -l admin -P pass.txt ssh://target','SSH 弱口令检测（仅授权目标）'],
]],
['🪟 Windows 排查',[
['netstat -ano | findstr LISTENING','看监听端口与 PID'],
['whoami /priv','看当前权限与特权'],
['systeminfo | findstr /B /C:"OS"','看系统版本打补丁情况'],
['net user','列本地用户查异常账号'],
['wevtutil qe Security /c:20 /f:text','看最近安全事件日志'],
]],
];
const root=document.querySelector('#cheat-root');
function render(q){
  q=(q||'').trim().toLowerCase();
  root.innerHTML=CHEATS.map(([group,items])=>{
    const hit=items.filter(([cmd,desc])=>!q||(group+cmd+desc).toLowerCase().includes(q));
    if(!hit.length)return'';
    return`<section class="cheat-group"><h3>${group}</h3><div class="cheat-list">${hit.map(([cmd,desc])=>
`<div class="cheat glass"><code>${escapeHtml(cmd)}</code><span>${escapeHtml(desc)}</span>
<button type="button" class="copy-cmd" data-cmd="${escapeHtml(cmd)}">复制</button></div>`).join('')}</div></section>`;
  }).join('')||'<p class="empty">没有匹配的命令，换个关键词试试。</p>';
}
render('');
document.querySelector('#cheat-search').addEventListener('input',e=>render(e.target.value));
root.addEventListener('click',e=>{
  const b=e.target.closest('.copy-cmd');if(!b)return;
  navigator.clipboard.writeText(b.dataset.cmd).then(()=>{b.textContent='已复制 ✓';setTimeout(()=>b.textContent='复制',1500);});
});
