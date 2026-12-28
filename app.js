/* 介面與造課包。內容全部來自 data.json。 */
(async function(){
const $=s=>document.querySelector(s),E=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])),store={get(k){try{return localStorage.getItem(k);}catch{return null;}},set(k,v){try{localStorage.setItem(k,v);}catch{}}};
const ic={people:'M9 11a3.5 3.5 0 1 0-.01 0M2.5 20c0-4 3-6 6.500-6s6.500 2 6.500 6M16 4.500a3.500 3.500 0 0 1 0 6.500M18 14.500c2.500.8 3.500 2.800 3.500 5.500',map:'M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2zM9 4v14M15 6v14',list:'M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01',pen:'M4 20l1-4L16 5l3 3L8 19zM14 7l3 3',help:'M9 9a3 3 0 1 1 4 3c-1 .5-1 1-1 2M12 18h.01M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20',left:'M15 5l-7 7 7 7',right:'M9 5l7 7-7 7',walk:'M12 4a1.6 1.6 0 1 0 .01 0M12 9l-3 3M12 9l3 3h2M12 9v5l3 6M12 14l-3 6',moon:'M20 14A8 8 0 1 1 10 4a7 7 0 0 0 10 10',sun:'M12 8a4 4 0 1 0 .01 0M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.4 1.4M17.6 17.6L19 19M5 19l1.4-1.4M17.6 6.4L19 5'};
const svg=n=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${ic[n]}"/></svg>`;
document.querySelectorAll('[data-i]').forEach(i=>i.outerHTML=svg(i.dataset.i));
let D;try{const r=await fetch('data.json');if(!r.ok)throw 0;D=await r.json();}catch{document.body.classList.remove('opening');$('#intro').innerHTML='<div><h2>內容沒有載入</h2><p>請用網站方式開啟（例如 GitHub Pages），直接點兩下檔案會讀不到 data.json。</p></div>';return;}
const CM=D.community,caseOf=id=>D.cases.find(c=>c.id===id),promptOf=id=>D.prompts.find(p=>p.id===id),strat=id=>D.strategies.find(s=>s.id===id);
$('#title').textContent=$('#iTitle').textContent=D.site.title;$('#sub').textContent=D.site.sub;
let mode=D.modes[0],view=null,touring=false,texts=[],level='';
const toast=t=>{const e=$('#toast');e.textContent=t;e.style.opacity=1;clearTimeout(toast.t);toast.t=setTimeout(()=>e.style.opacity=0,1800);};
async function copy(t){try{await navigator.clipboard.writeText(t);toast('已複製');}catch{const a=document.createElement('textarea');a.value=t;(($('#dlg').open&&$('#dlg'))||document.body).append(a);a.select();const ok=document.execCommand('copy');a.remove();toast(ok?'已複製':'無法自動複製，請選取文字後複製');}}
const cpy=(t,label='複製')=>{texts.push(t);return `<button class="btn" data-copy="${texts.length-1}">${label}</button>`;};
/* 內容區塊 */
const row=(act,title,small,tag,n)=>`<button class="row" ${act?`data-go="${act}"`:'disabled'}>${n?`<em>${n}</em>`:''}<span>${E(title)}${small?`<small>${E(small)}</small>`:''}</span>${tag?`<u>${E(tag)}</u>`:''}</button>`;
const caseRow=c=>row('case:'+c.id,c.title,`${c.school}・${c.area}・${c.grade}`,c.state==='完整課例'?'':c.state);
const pcard=p=>`<div class="pcard" id="p-${p.id}"><h4>${E(p.title)}</h4><p class="soft">${E(p.who)}・${E(p.when)}</p><pre>${E(p.text)}</pre>${cpy(p.text,'複製指令')}<div class="soft" style="margin-top:9px">建議：${E(p.good)}<br>避免：${E(p.bad)}<br>出處：${E(p.from)}</div></div>`;
const blocks={p:b=>`<p>${E(b.v)}</p>`,list:b=>(b.h?`<h3>${E(b.h)}</h3>`:'')+`<ul>${b.v.map(v=>`<li>${E(v)}</li>`).join('')}</ul>`,
 table:b=>`<table>${b.head.some(Boolean)?`<tr>${b.head.map(h=>`<th>${E(h)}</th>`).join('')}</tr>`:''}${b.rows.map(r=>`<tr>${r.map(c=>`<td>${E(c)}</td>`).join('')}</tr>`).join('')}</table>`,
 cases:b=>{const l=D.cases.filter(c=>c.level===b.level),full=l.filter(c=>c.state!=='簡介'),st=l.filter(c=>c.state==='簡介');let h=full.map(caseRow).join('');if(st.length)h+='<h3>已有簡介，內容整理中</h3>'+st.map(caseRow).join('');
  if(b.level==='大學')h+=`<h3>各校課程位置</h3><p class="soft">115 年共 28 門。收到課例後會填進來。</p>`+row('hub:',D.center.name,`${D.center.courses} 門課，已有 ${D.center.known.length} 門`)+D.unis.map((u,i)=>row('uni:'+i,u.name,u.courses?`${u.courses} 門課，已有 ${u.known.length} 門`:u.coursenote)).join('');
  else h+=`<h3>其他學校</h3>`+D.pds.filter(p=>!p[5]).map(p=>row('',p[2],`${p[3]}${p[4]?'・'+p[4]:''}`,'整理中')).join('');return h;},
 strategies:()=>D.strategies.map(s=>{const ex=D.cases.filter(c=>c.strategy===s.id);return `<div class="pcard"><h4>${E(s.name)}</h4><p><b>適合：</b>${E(s.when)}</p><p><b>做法：</b>${E(s.how)}</p><p><b>留意：</b>${E(s.watch)}</p>${ex.slice(0,3).map(c=>row('case:'+c.id,c.title,c.level)).join('')}</div>`;}).join('')+'<p class="soft">五種策略整理自 115/12/09 成果簡報。未在簡報中分類的課例，由本站依教學流程歸類。</p>',
 prompts:b=>{const l=D.prompts.filter(p=>p.tier===b.tier&&(!level||p.who===level||p.who==='共用'));return seg()+l.map(pcard).join('');},
 skills:()=>D.skills.map(s=>`<div class="pcard"><h4>${E(s.title)}</h4><p>${E(s.text)}</p><button class="btn" data-skill="${E(s.file)}">複製整份 Skill</button></div>`).join(''),
 sheets:()=>seg()+D.sheets.filter(s=>!level||s.who===level||s.who==='共用').map(s=>`<div class="pcard" id="s-${s.id}"><h4>${E(s.title)}</h4><p class="soft">${E(s.who)}</p><pre>${E(s.text)}</pre>${cpy(s.text,'複製學習單')}</div>`).join(''),
 resources:()=>D.resources.map(r=>r.url?`<a class="row" href="${E(r.url)}" target="_blank" rel="noopener" style="text-decoration:none;color:inherit"><span>${E(r.title)}<small>${E(r.kind)}</small></span><u>開啟</u></a>`:row('',r.title,r.kind,r.state)).join(''),
 comm:()=>row('comm:',CM.name,CM.groups.map(g=>g.name).join('、'),'前往'),
 copy:b=>`<div class="pcard"><h4>${E(b.title)}</h4><pre>${E(b.text)}</pre>${cpy(b.text)}</div>`,
 pds:()=>D.pds.map(p=>row(p[5]?'case:'+p[5]:'',`${p[2]}`,`${p[1]}・${p[3]}${p[4]?'・'+p[4]:''}`,p[5]?'看課例':'整理中',+p[0])).join('')};
const seg=()=>`<div class="seg" role="group" aria-label="學段">${[['','全部'],['大學','大學'],['國小','國小']].map(([v,t])=>`<button data-level="${v}" aria-pressed="${level===v}">${t}</button>`).join('')}</div>`;
const render=b=>blocks[b.t](b);
/* 說明面板 */
const views={
 island(i){const s=D.islands[i];return `<p class="tag">第 ${+i+1} 站・${E(s.item)}</p><h2>${E(s.name)}</h2><p>${E(s.lead)}</p>`+s.topics.map((t,k)=>row(`topic:${i}:${k}`,t.name,'','',k+1)).join('')+(+i===1?'<p style="margin-top:16px"><button class="btn" data-make>開始造課</button></p>':'');},
 topic(i,k){const s=D.islands[i];return `<button class="back" data-go="island:${i}">‹ ${E(s.name)}</button><h2>${E(s.topics[k].name)}</h2>`+s.topics[k].blocks.map(render).join('');},
 case(id){const c=caseOf(id),s=strat(c.strategy),j=c.level==='大學'?0:1;return `<button class="back" data-go="topic:0:${j}">‹ ${E(D.islands[0].topics[j].name)}</button><p class="tag">${E(c.level)}・${E(c.area)}・${E(c.grade)}</p><h2>${E(c.title)}</h2><p class="soft">${E(c.school)}${c.state==='完整課例'?'':'・'+E(c.state)}</p><p>${E(c.summary)}</p>`+
  (c.problem?`<div class="box"><p><b>想解決的困難</b></p><p>${E(c.problem)}</p></div>`:'')+(c.flow.length?`<h3>教學流程</h3><p class="soft">橘色圓點是 AI 出現的步驟。</p><ol class="flow">${c.flow.map(f=>`<li class="${f[2]?'ai':''}"><b>${E(f[0])}${f[2]?`<span>${E(f[2])}</span>`:''}</b>${E(f[1])}</li>`).join('')}</ol>`:'<div class="box"><p>完整流程、提示詞與教材正在整理。</p></div>')+
  `<h3>導入策略</h3><p><b>${E(s.name)}：</b>${E(s.how)}。</p>`+(c.keep?`<h3>老師守住的事</h3><p>${E(c.keep)}</p>`:'')+(c.prompts.length?'<h3>可以帶走的指令</h3>'+c.prompts.map(p=>pcard(promptOf(p))).join(''):'')+
  (c.materials.length?'<h3>搭配的學習單</h3>'+c.materials.map(m=>{const x=D.sheets.find(s=>s.id===m);return `<div class="pcard"><h4>${E(x.title)}</h4><pre>${E(x.text)}</pre>${cpy(x.text,'複製學習單')}</div>`;}).join(''):'')+
  (c.flow.length?`<p><button class="btn" data-make="${c.id}">用這份課例造課</button></p>`:'')+`<p class="soft">資料來源：${E(c.source)}</p>`;},
 uni(i){const u=D.unis[i];return `<p class="tag">合作大學</p><h2>${E(u.name)}</h2><p>${E(u.note)}</p>`+slots(u)+(u.shop?`<h3>增能工作坊</h3><p>${E(u.shop)}</p>`:'')+pdsOf(u.key);},
 comm(k){if(!k)return `<p class="tag">${E(CM.item)}</p><h2>${E(CM.name)}</h2><p>${E(CM.lead)}</p>`+CM.groups.map((g,i)=>`<button class="row grp" data-go="comm:${i}" style="--g:${E(g.color)}"><i></i><span>${E(g.name)}<small>${E(g.lead)}</small></span></button>`).join('')+`<h3>社群怎麼運作</h3><ol>${CM.how.map(h=>`<li>${E(h)}</li>`).join('')}</ol><p class="soft">科技、社會、健體等領域的課例仍在課例島，有夥伴時可以再成立新的社群。</p>`;
  const g=CM.groups[k],cs=g.cases.map(caseOf),ps=g.prompts.map(promptOf),ss=g.sheets.map(id=>D.sheets.find(s=>s.id===id)),pk=`# ${g.name}社群共同參考包\n\n## 一起討論\n${g.ask.map((q,i)=>`${i+1}. ${q}`).join('\n')}\n\n## 共用指令\n${ps.map(p=>`### ${p.title}\n使用時機：${p.when}\n${p.text}`).join('\n\n')}\n\n## 共用學習單\n${ss.map(s=>`### ${s.title}\n${s.text}`).join('\n\n')}\n\n## 試教後帶回社群\n${CM.post}`;
  return `<button class="back" data-go="comm:">‹ ${E(CM.name)}</button><div class="seg" role="group" aria-label="切換社群">${CM.groups.map((x,i)=>`<button data-go="comm:${i}" aria-pressed="${i==k}">${E(x.name)}</button>`).join('')}</div><h2>${E(g.name)}社群</h2><p>${E(g.lead)}</p>`+
  (/^https:\/\//.test(g.padlet)?`<p><a class="btn" href="${E(g.padlet)}" target="_blank" rel="noopener">到 Padlet 交流</a></p>`:`<div class="box"><p><b>Padlet 交流區準備中</b></p><p>可以先用最下面的格式，記下想分享的教案與問題。</p></div>`)+
  `<h3>一起討論</h3><ol>${g.ask.map(q=>`<li>${E(q)}</li>`).join('')}</ol>`+
  `<h3>共同參考</h3>${g.borrow?`<p class="soft">${E(g.borrow)}</p>`:''}<p>${cpy(pk,'複製共同參考包')}</p><p class="soft">一次帶走討論題、${ps.length} 則指令、${ss.length} 張學習單與分享格式。</p>`+
  cs.map(caseRow).join('')+ps.map(p=>row(`topic:2:${p.tier-1}:p-${p.id}`,p.title,p.when,'指令')).join('')+ss.map(s=>row(`topic:3:0:s-${s.id}`,s.title,'','學習單')).join('')+
  `<h3>夥伴學校</h3>`+(g.pds.length?g.pds.map(n=>D.pds.find(p=>p[0]===n)).map(p=>row(p[5]?'case:'+p[5]:'',p[2],`${p[1]}${p[4]?'・'+p[4]:''}`,p[5]?'看課例':'整理中')).join(''):row('','夥伴位置已預留','歡迎開設相關課程的老師加入','招募中'))+
  `<h3>換成自己的單元</h3><p>帶著社群的設計進入造課工坊，改好後再分享回來。</p><p><button class="btn" data-cmake="${k}">開始造課</button></p><h3>分享格式</h3><pre>${E(CM.post)}</pre>${cpy(CM.post,'複製分享格式')}`;},
 hub(){const c=D.center;return `<p class="tag">中央燈塔・工作項目八</p><h2>${E(D.lighthouse.name)}</h2><p>${E(D.lighthouse.sub)}。選好對象、單元與策略，就能得到流程表、提示詞和倫理檢核。</p><p><button class="btn" data-make>開始造課</button></p><h3>回饋研討會</h3><p>${E(D.lighthouse.review)}</p><h3>計畫推動概況</h3><div class="nums">${D.numbers.map(n=>`<div><b>${E(n[0])}</b><span>${E(n[1])}</span></div>`).join('')}</div><h3>中心大學：${E(c.name)}</h3>`+slots(c)+`<h3>增能工作坊</h3><p>${E(c.shop)}</p>`+pdsOf('中教大')+`<p class="soft">${E(D.site.stat)}</p>`;},
 boat(i){return `<p class="tag">參與大學</p><h2>${E(D.boats[i])}</h2><p>115 年參加共學社群與增能工作坊，116 年開始正式導入課程，所以小船正在航向群島。</p>`+D.boats.map((b,k)=>row('boat:'+k,b,'',+k===+i?'目前':'')).join('');},
 list(q=''){return `<h2>全部內容</h2><input type="search" id="q" placeholder="搜尋，例如：自然、提示詞" aria-label="搜尋內容" value="${E(q)}"><div id="found">${find(q)}</div>`;},
 help(){return `<h2>怎麼逛這座群島</h2><ol><li>點一座島，看這一站可以帶走什麼。</li><li>點島上的編號，打開課例、指令或學習單。</li><li>按「造課」，選幾個條件，帶走一套課程設計。</li><li>按「導覽」，跟著小人從第一站走到社群島。</li><li>按「社群」，找到同領域的課例、討論題與夥伴學校。</li></ol><p>滑鼠拖曳可以旋轉，滾輪或兩指可以縮放。上方的情境按鈕會亮起適合你的島。</p><h3>關於內容</h3><p>${E(D.site.org)}整理。${E(D.site.stat)}</p><p>標示「整理中」的位置，會在收到課例並確認授權後補上。</p><p><button class="btn alt" id="replay">重看開場</button></p>`;}};
function slots(u){const n=u.courses||0,rest=n-u.known.length;return `<h3>AI 導入課程${n?`（${n} 門）`:''}</h3>`+(u.coursenote?`<p class="soft">${E(u.coursenote)}</p>`:'')+u.known.map(k=>caseRow(caseOf(k))).join('')+(rest>0?row('',`還有 ${rest} 門課的位置`,'收到課例後補上','整理中'):!n?row('','課例位置已預留','收到課例後補上','整理中'):'');}
function pdsOf(k){return '<h3>合作小學</h3>'+D.pds.filter(p=>p[1]===k).map(p=>row(p[5]?'case:'+p[5]:'',p[2],`${p[3]}${p[4]?'・'+p[4]:''}`,p[5]?'看課例':'整理中')).join('');}
function find(q){q=q.trim().toLowerCase();const hit=s=>!q||s.toLowerCase().includes(q),o=[];
 const is=D.islands.map((s,i)=>s.topics.filter(t=>hit(s.name+s.sub+t.name)).length?`<h3>${i+1}. ${E(s.name)}</h3>`+s.topics.map((t,k)=>hit(s.name+s.sub+t.name)?row(`topic:${i}:${k}`,t.name):'').join(''):'').join('');
 const cs=D.cases.filter(c=>hit([c.title,c.school,c.area,c.grade,c.summary,c.level].join()));const ps=q?D.prompts.filter(p=>hit(p.title+p.when+p.text)):[];
 const gs=CM.groups.map((g,i)=>hit(CM.name+g.name+g.lead+'社群')?row('comm:'+i,g.name+'社群',g.lead):'').join('');
 const us=D.unis.map((u,i)=>hit(u.name+u.short)?row('uni:'+i,u.name):'').join('');
 return (gs?`<h3>${E(CM.name)}</h3>`+gs:'')+(q?'':is)+(cs.length?'<h3>課例</h3>'+cs.map(caseRow).join(''):'')+(ps.length?'<h3>指令</h3>'+ps.map(p=>row(`topic:2:${p.tier-1}:p-${p.id}`,p.title,p.when)).join(''):'')+(q?is:'')+(us?'<h3>合作大學</h3>'+us:'')||'<p>找不到相符的內容，換個詞試試。</p>';}
let W3=null;
function show(v,opt={}){const[k,...a]=v.split(':');view=v;texts=[];$('#pBody').innerHTML=views[k](...a);$('#panel').hidden=false;$('#panel').scrollTop=0;document.body.classList.add('reading');
 if(a[2]){const t=document.getElementById(a[2]);t&&t.scrollIntoView();}
 if(!opt.still&&W3){if(k==='island'||k==='topic')W3.island(+a[0]);else if(k==='case')W3.island(0);else if(k==='uni')W3.uni(+a[0]);else if(k==='hub')W3.hub();else if(k==='comm')a[0]?W3.comm(+a[0]):W3.island(5);}labels();}
function close(){view=null;$('#panel').hidden=true;document.body.classList.remove('reading');W3&&W3.home();labels();}
$('#pClose').onclick=()=>{stop();close();};
document.addEventListener('click',e=>{const t=e.target.closest('button');if(!t)return;if(t.dataset.go){stop();show(t.dataset.go);}else if(t.dataset.copy)copy(texts[+t.dataset.copy]);else if('cmake'in t.dataset){const g=CM.groups[+t.dataset.cmake];F.subject=g.subject;F.level=g.level;F.tool=TOOLS[g.level][0];if(!g.make){F.strategy='think';delete F.from;}make(g.make||null);}else if('make'in t.dataset)make(t.dataset.make);else if('level'in t.dataset){level=t.dataset.level;const y=$('#panel').scrollTop;show(view,{still:true});$('#panel').scrollTop=y;}
 else if(t.dataset.skill)fetch(t.dataset.skill).then(r=>r.ok?r.text():Promise.reject()).then(copy).catch(()=>toast('Skill 沒有載入，請重新整理後再試'));else if(t.id==='replay'){close();W3&&W3.replay();opening();}});
document.addEventListener('input',e=>{if(e.target.id==='q')$('#found').innerHTML=find(e.target.value);});
/* 情境 */
$('#modes').innerHTML=D.modes.map(m=>`<button data-mode="${m.id}" aria-pressed="false">${E(m.name)}</button>`).join('');
function setMode(id){mode=D.modes.find(m=>m.id===id);level=mode.level||'';document.querySelectorAll('[data-mode]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.mode===id));$('#say').textContent=mode.say;view=null;$('#panel').hidden=true;document.body.classList.remove('reading');W3&&W3.setMode(mode);labels();}
$('#modes').onclick=e=>{const b=e.target.closest('[data-mode]');if(b){stop();setMode(b.dataset.mode);}};
/* 標籤 */
const box=$('#labels'),mk=(c,h,go)=>{const b=document.createElement('button');b.className=c;b.innerHTML=h;b.dataset.go=go;box.append(b);return b;};
const LI=D.islands.map((s,i)=>mk('isl',`<b>${i+1}</b>${E(s.name)}`,'island:'+i)),LU=D.unis.map((u,i)=>mk('uni',E(u.short),'uni:'+i)),LH=mk('hub',E(D.lighthouse.name),'hub:'),LP=[0,1,2,3].map(k=>mk('pin',k+1,'')),LC=mk('comm',svg('people')+E(CM.name),'comm:'),LG=CM.groups.map((g,i)=>{const b=mk('grp',`<i></i>${E(g.name)}`,'comm:'+i);b.style.setProperty('--g',g.color);b.setAttribute('aria-label',g.name+'社群');return b;});
let cur=-1;function labels(){const[k,i]=(view||'').split(':'),hl=k==='comm'&&i?CM.groups[+i].to:null;cur=k==='island'||k==='topic'?+i:k==='case'?0:-1;LI.forEach((b,j)=>{b.classList.toggle('on',j===cur);b.classList.toggle('off',hl?!hl.includes('isle'+j):!mode.lit.includes(j)&&j!==cur);});LH.classList.toggle('off',!!hl&&!hl.includes('hub'));LG.forEach((b,j)=>{b.classList.toggle('on',!!hl&&+i===j);b.classList.toggle('off',!!hl&&+i!==j);});LU.forEach((b,j)=>b.classList.toggle('off',hl?!hl.includes('uni'+j):!mode.outer&&!(k==='uni'&&+i===j)));LP.forEach((b,j)=>{b.dataset.go=`topic:${cur}:${j}`;b.setAttribute('aria-label',cur>=0?D.islands[cur].topics[j].name:'');});}
let sayT=0,sayS='';
const put=(b,p,ok,ax=.5,ay=0,edge)=>{if(edge&&p.x>-30&&p.x<innerWidth+30)p.x=Math.min(innerWidth-34,Math.max(34,p.x));const vis=ok&&p.ok&&p.x>-80&&p.x<innerWidth+80&&p.y>0&&p.y<innerHeight;b.style.visibility=vis?'':'hidden';if(vis)b.style.transform=`translate(${p.x.toFixed(1)}px,${p.y.toFixed(1)}px) translate(${-ax*100}%,${-ay*100}%)`;};
function frame(f){const V=W3?W3.V3:THREE.Vector3,far=!f.focus,small=innerWidth<=760;LI.forEach((b,i)=>put(b,f.project(new V(f.pos[i].x,-.4,f.pos[i].z+4.6)),far&&!(small&&mode.id==='partner')));LU.forEach((b,i)=>put(b,f.project(f.unis[i].position.clone().add(new V(0,-.4,2.4))),(far&&(!small||mode.id==='partner'||!!f.hl)),.5,0,1));put(LC,f.project(new V(f.pos[5].x,-.4,f.pos[5].z+5.6)),far&&!(small&&mode.id==='partner'));const cv=view==='comm:';LG.forEach((b,i)=>put(b,f.project(new V(f.pos[5].x+f.huts[i][0],3.35,f.pos[5].z+f.huts[i][1])),cv||(far&&!small&&!!f.hl)||(far&&!small&&innerWidth>1000),.5,.5));put(LH,f.project(new V(0,-.2,3)),far);LP.forEach((b,i)=>put(b,cur>=0?f.project(new V(f.pos[cur].x+f.spots[i][0],2.35,f.pos[cur].z+f.spots[i][1])):{},cur>=0&&!!f.focus));
 const u=$('#bubble');if(sayT>0){sayT-=1/60;const p=f.project(f.hero.position.clone().add(new V(0,2,0)));u.textContent=sayS;u.style.opacity=p.ok?1:0;u.style.transform=`translate(${Math.min(innerWidth-120,Math.max(120,p.x)).toFixed(1)}px,${p.y.toFixed(1)}px) translate(-50%,-100%)`;}else u.style.opacity=0;}
/* 導覽 */
let next=0;const station=()=>{const k=(view||'').split(':')[0];return k==='comm'?5:k==='island'||k==='topic'?+view.split(':')[1]:-1;};
const list=()=>mode.lit.length?mode.lit:[0,1,2,3,4,5],stop5=i=>i===5?'comm:':'island:'+i;
function hop(d){const l=list(),c=station(),j=l.indexOf(c);show(stop5(l[j<0?(d>0?0:l.length-1):(j+d+l.length)%l.length]));}
function stop(){if(!touring)return;touring=false;clearTimeout(next);$('#bTour').classList.remove('on');$('#bTour span').textContent='導覽';}
function tour(n){const l=list();if(n>=l.length){stop();show('hub:');return;}show(stop5(l[n]));next=setTimeout(()=>touring&&tour(n+1),11000);}
$('#bPrev').onclick=()=>{stop();hop(-1);};$('#bNext').onclick=()=>{stop();hop(1);};$('#bTour').onclick=()=>{if(touring){stop();return;}touring=true;$('#bTour').classList.add('on');$('#bTour span').textContent='停止';tour(0);};
$('#bHome').onclick=()=>{stop();close();};$('#bList').onclick=()=>{stop();show('list:',{still:true});};$('#bComm').onclick=()=>{stop();show('comm:');};$('#bHelp').onclick=()=>{stop();show('help:',{still:true});};$('#bMake').onclick=()=>make();
let night=false;function setNight(v){night=v;document.body.classList.toggle('night',v);const b=$('#bNight');b.innerHTML=svg(v?'sun':'moon')+`<span>${v?'白天':'夜晚'}</span>`;W3&&W3.setNight(v);store.set('isle-night',v?1:0);}$('#bNight').onclick=()=>setNight(!night);
addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('#dlg').open){stop();close();}if(/INPUT|TEXTAREA/.test(e.target.tagName)||$('#dlg').open)return;if(e.key==='ArrowRight'){stop();hop(1);}if(e.key==='ArrowLeft'){stop();hop(-1);}});
/* 造課工坊 */
const F0={level:'國小',subject:'',unit:'',time:'',goal:'',hard:'',strategy:'embed',roles:['組內共學'],tool:'因材網 e 度'};let F={...F0};try{F={...F0,...JSON.parse(store.get('isle-course')||'{}')};}catch{}
const ROLES=['學生自學','組內共學','組間互學','教師導學'],TOOLS={大學:['AITE／歐姆學園','自選生成式 AI'],國小:['因材網 e 度','教師操作、學生不直接使用']};
const chips=(n,o,v,multi)=>`<div class="seg" role="group">${o.map(([k,t])=>`<button type="button" data-f="${n}" data-v="${E(k)}" ${multi?'data-multi':''} aria-pressed="${multi?v.includes(k):v===k}">${E(t)}</button>`).join('')}</div>`;
function form(){const s=strat(F.strategy);$('#dBody').innerHTML=`<h2>造課工坊</h2><p>選好條件，就能得到一份課程設計文字，貼到自己慣用的 AI 繼續完成。</p>
<fieldset><legend>1. 你教的是？</legend>${chips('level',[['大學','大學／師培課程'],['國小','國小']],F.level)}</fieldset>
<div class="two"><div><label for="f-subject">2. 科目或課程</label><input type="text" id="f-subject" value="${E(F.subject)}" placeholder="${F.level==='國小'?'例如：六年級自然':'例如：教學原理'}"></div><div><label for="f-unit">單元名稱</label><input type="text" id="f-unit" value="${E(F.unit)}" placeholder="${F.level==='國小'?'例如：礦物的硬度':'例如：提問技巧'}"></div></div>
<label for="f-time">時間</label><input type="text" id="f-time" value="${E(F.time)}" placeholder="${F.level==='國小'?'例如：1 節 40 分鐘':'例如：2 週，每週 2 節'}">
<label for="f-goal">沒有 AI 時，學生也要能做到什麼？</label><textarea id="f-goal" placeholder="例如：能用刻劃紀錄說明礦物的硬度順序">${E(F.goal)}</textarea>
<label for="f-hard">3. 學生最容易卡在哪裡？</label><textarea id="f-hard" placeholder="例如：把看到的和猜測的混在一起">${E(F.hard)}</textarea>
<fieldset><legend>4. 導入策略</legend>${chips('strategy',D.strategies.map(s=>[s.id,s.name]),F.strategy)}<p class="box">適合：${E(s.when)}。${E(s.watch)}。</p></fieldset>
<fieldset><legend>5. AI 出現在哪些活動？（可複選）</legend>${chips('roles',ROLES.map(r=>[r,r]),F.roles,true)}</fieldset>
<fieldset><legend>使用工具</legend>${chips('tool',TOOLS[F.level].map(r=>[r,r]),F.tool)}</fieldset>
<p style="margin-top:22px"><button class="btn" id="build">產生造課包</button><button class="btn alt" id="clear">清空重填</button></p>`;}
function make(id){const c=id&&caseOf(id);if(c){F.level=c.level;F.strategy=c.strategy;F.from=c.id;if(!TOOLS[c.level].includes(F.tool))F.tool=TOOLS[c.level][0];}else if(!id)delete F.from;if(!c&&mode.level&&!F.subject){F.level=mode.level;F.tool=TOOLS[F.level][0];}form();const d=$('#dlg');if(!d.open)d.showModal();d.scrollTop=0;}
$('#dClose').onclick=()=>$('#dlg').close();
$('#dBody').addEventListener('input',e=>{const m=/^f-(.+)/.exec(e.target.id);if(m){F[m[1]]=e.target.value;store.set('isle-course',JSON.stringify(F));}});
$('#dBody').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.f){const n=b.dataset.f,v=b.dataset.v;if('multi'in b.dataset)F[n]=F[n].includes(v)?F[n].filter(x=>x!==v):[...F[n],v];else F[n]=v;if(n==='level')F.tool=TOOLS[v][0];store.set('isle-course',JSON.stringify(F));const y=$('#dlg').scrollTop;form();$('#dlg').scrollTop=y;const same=[...document.querySelectorAll('#dBody [data-f]')].find(x=>x.dataset.f===n&&x.dataset.v===v);same&&same.focus({preventScroll:true});}
 else if(b.id==='clear'){F={...F0,level:F.level,tool:TOOLS[F.level][0]};store.set('isle-course',JSON.stringify(F));form();$('#dlg').scrollTop=0;}else if(b.id==='build'){const t=pack();texts=[];$('#dBody').innerHTML=`<button class="back" id="edit">‹ 回去修改條件</button><h2>你的造課包</h2><p>複製整份文字，貼到慣用的 AI，它會接著陪你完成細節。</p><p>${cpy(t,'複製造課包')}</p><pre id="out">${E(t)}</pre>`;$('#dlg').scrollTop=0;}else if(b.id==='edit'){form();$('#dlg').scrollTop=0;}});
function pack(){const s=strat(F.strategy),el=F.level==='國小',on=r=>F.roles.includes(r),teacher=F.strategy==='front'||F.tool.startsWith('教師操作'),stu=el?'學生':'師資生';
 const ai={學生自學:'AI 家教提問與提示，不給完整答案',組內共學:'提供另一種想法，讓小組比較與檢核',組間互學:'協助整理各組提問與差異',教師導學:'整理學生常見困難，供教師統整參考'};
 const base={multi:[['教師導學','說明任務，示範一次好的提問'],['學生自學','寫下目標與初步想法'],['組內共學','完成第一版，記錄修正理由'],['組間互學','分享成果，互相提問'],['教師導學','統整重點，回顧每個階段的改變']],
  ground:[['教師導學','建立必要概念與判斷標準'],['學生自學','用自己的話說出判斷標準'],['組內共學','用判斷標準檢查想法並修改'],['組間互學','展示成果，說明採用與不採用的理由'],['教師導學','統整概念，做一題新的情境題']],
  think:[['教師導學','提出核心問題，說明 AI 使用規範'],['學生自學','不使用 AI，寫下第一版判斷或作品'],['組內共學','請 AI 提問或挑戰，討論後修正'],['組間互學','互評修正前後的版本'],['教師導學','統整判斷依據，學生說明最後決定']],
  embed:[['教師導學','說明任務，講清楚何時打開與關上 AI'],['學生自學','先觀察、預測或嘗試'],['組內共學','動手完成任務，並處理最困難的一步'],['組間互學','展示證據，互相提問'],['教師導學','關上 AI，統整並完成離堂任務']],
  front:[['教師導學','使用查核過的教材引起動機、說明概念'],['學生自學','閱讀教材，寫下問題'],['組內共學','用學習單合作完成任務'],['組間互學','分享作法與理由'],['教師導學','依學習單結果統整與補救']]}[F.strategy];
 const v=x=>x&&x.trim()||'（請補充）';let own=false;
 const flow=base.map(([r,d],i)=>{let a='不使用 AI';if(F.strategy==='think'&&r==='學生自學')a='不使用 AI，保留初稿';else if(on(r)&&!teacher&&!(r==='教師導學'&&i===0))a=ai[r];else if(teacher&&r==='教師導學'&&i===0)a='教師課前用 AI 備課，內容查核後使用';if(a==='不使用 AI')own=true;return `${i+1}. 【${r}】${d}\n   AI：${a==='不使用 AI'?'不使用':a}`;}).join('\n');
 const src=F.from&&caseOf(F.from),ids=teacher?['grader','wizard']:src&&src.prompts.length?src.prompts:el?(F.strategy==='think'?['checkproblem','poemcoach']:F.strategy==='multi'?['nextstep']:['onequestion','askverify']):F.strategy==='think'?['judge','challenge']:F.strategy==='ground'?['udl']:['assistant'];
 return `# AI 課程設計：${F.unit.trim()||'（單元名稱）'}

## 一、基本資料
- 對象：${F.level==='國小'?'國小學生':'大學／師資生'}
- 科目或課程：${v(F.subject)}
- 時間：${v(F.time)}
- 使用工具：${F.tool}${src?`\n- 參考課例：${src.title}（${src.school}）`:''}

## 二、設計核心
- 沒有 AI 時，${stu}也要能做到：${v(F.goal)}
- ${stu}最容易卡住的地方：${v(F.hard)}
- 導入策略：${s.name}。${s.how}。
- 設計提醒：${s.watch}。

## 三、課程流程
${flow}

## 四、可以使用的指令
${ids.map(promptOf).map(p=>`### ${p.title}\n使用時機：${p.when}\n${p.text.split('\n').map(l=>'> '+l).join('\n')}`).join('\n\n')}

## 五、學習證據
- 使用 AI 之前的初稿或紀錄
- 採納或不採納 AI 建議的理由
- 至少一項在沒有 AI 協助下完成的任務

## 六、AI 倫理檢核
- [ ] 不輸入姓名、學號、照片或其他個人資料
- [ ] ${el?'已確認工具適用年齡，並依學校規定通知家長或取得同意':'已說明 AI 使用規範與標示方式'}
- [ ] AI 的說法會回到課本、原文、紀錄或可靠網站查證
- [ ] 準備了沒有網路或載具時的備案

---
## 給 AI 的任務
你是熟悉${F.level}課程的共備夥伴，請使用臺灣繁體中文，根據上面的設計陪我完成細節：
1. 先指出最需要補充的一項資料，一次只問我一個問題。
2. 資料足夠後，把課程流程寫成含時間、師生活動、AI 使用與評量的表格。
3. 為每個使用 AI 的步驟修改一則指令，讓它符合我的單元。
4. 草擬一張學習單，留下${stu}使用 AI 前後的想法。
5. 課綱條目、教材內容與數據如果不確定，請標示【請老師查證】，不要編造。`;}
/* 啟動 */
function opening(){const i=$('#intro');i.style.display='';i.style.opacity=1;document.body.classList.add('opening');}
function opened(){if(!document.body.classList.contains('opening'))return;document.body.classList.remove('opening');$('#intro').style.opacity=0;setTimeout(()=>$('#intro').style.display='none',800);sayS='歡迎！點一座島，或跟著我走一圈。';sayT=6;}
opening();$('#bSkip').onclick=()=>{W3&&W3.skip();opened();};
try{W3=World.start(D,$('#sea'),{arrive(i){sayS=(i===5?CM:D.islands[i]).say;sayT=5;},frame(f){frame(f);if(f.open>=1)opened();},pick(h){if(!h)return;stop();if(h.kind==='comm')show('comm:'+(h.spot>=0?h.spot:''));else if(h.kind==='island')show(h.spot>=0&&cur===h.i?`topic:${h.i}:${h.spot}`:'island:'+h.i);else show(h.kind+':'+(h.i??''));}});}
catch(e){console.error(e);document.body.classList.remove('opening');$('#intro').style.display='none';$('#sea').style.display='none';box.style.display='none';}
setMode('all');setNight(store.get('isle-night')==='1');if(!W3)show('list:');
window.isle={w:W3,show,close,setMode,setNight,make,pack,opened};
})();
