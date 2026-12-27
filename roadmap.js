// 学习路线：阶段 + 勾选进度（localStorage）
const STAGES=[
['阶段 0','网络与 Linux 基础','先搞懂数据怎么走、系统怎么用，后面所有工具都是在这之上。',
['TCP/IP、DNS、HTTP 请求响应结构','Linux 常用命令与文件权限','虚拟机装 Kali / Ubuntu 并快照','会用浏览器开发者工具看请求'],
'OWASP 测试指南入门章节；博客「工具速查」Linux 部分。'],
['阶段 1','Web 基础与抓包','理解 Web 应用怎么工作，学会用 Burp 看流量。',
['HTML/JS/PHP 基础，能读懂简单代码','Burp Suite 抓包、改包、重放','Cookie / Session / Token 区别','同源策略与 CORS 概念'],
'博客《Burp Suite 抓包改包实操》。'],
['阶段 2','信息收集与工具','先摸清目标长什么样，再谈漏洞。',
['Nmap 端口与服务识别','子域名与目录发现','指纹识别（CMS/框架/WAF）','Google Hacking 语法'],
'博客《Nmap 实操入门》+ 工具速查页。'],
['阶段 3','靶场打漏洞原理','在 DVWA / Pikachu / Vulhub 里把经典漏洞一个个打透。',
['SQL 注入（联合/盲注/报错）','XSS（反射/存储/DOM）','文件上传与命令执行','越权（水平/垂直）与逻辑漏洞','SSRF / XXE / 反序列化概念'],
'博客《DVWA SQL 注入 Low 实操复盘》；靶场专栏持续更新。'],
['阶段 4','漏洞分析与 CVE','学会读 CVE、看补丁差异、判断影响范围。',
['CVE 编号与 CVSS 评分体系','NVD 详情页怎么读','补丁 diff 分析思路','Vulhub 复现公开 CVE'],
'博客 CVE 专栏《CVE 编号怎么读》。'],
['阶段 5','SRC 实战与报告','把靶场能力搬到授权平台，报告写得专业。',
['EduSRC / 企业 SRC 规则精读','资产梳理与边缘系统挖掘','最小验证原则，不碰真实数据','报告结构：影响/复现/修复建议'],
'博客《EduSRC 新手第一份报告怎么写》。'],
['阶段 6','进阶：内网与工具开发','从单点漏洞走向体系化，并把重复劳动写成工具。',
['内网拓扑与横向移动概念','Python 写自己的扫描/验证脚本','Go 后端与 API 开发','读开源项目源码（Webscanner 等）'],
'项目页 Webscanner / ARTEX-NEXT 源码。'],
];
const KEY='huocai-roadmap-progress';
const done=new Set(JSON.parse(localStorage.getItem(KEY)||'[]'));
const root=document.querySelector('#roadmap');
function render(){
  root.innerHTML=STAGES.map(([phase,title,desc,checks,res],si)=>`
  <section class="stage glass"><span class="phase">${phase}</span><h3>${title}</h3><p>${desc}</p>
  <div class="checks">${checks.map((c,ci)=>{const id=si+'-'+ci;return`
    <label class="${done.has(id)?'done':''}"><input type="checkbox" data-id="${id}" ${done.has(id)?'checked':''}>${c}</label>`;}).join('')}
  </div><p>📚 ${res}</p></section>`).join('');
  const total=STAGES.reduce((n,s)=>n+s[3].length,0);
  const pct=Math.round(done.size/total*100);
  document.querySelector('#road-progress').style.width=pct+'%';
  document.querySelector('#road-progress-text').textContent=`已完成 ${done.size} / ${total} 项（${pct}%）`;
}
root.addEventListener('change',e=>{
  const id=e.target.dataset.id;if(!id)return;
  e.target.checked?done.add(id):done.delete(id);
  localStorage.setItem(KEY,JSON.stringify([...done]));render();
});
render();
