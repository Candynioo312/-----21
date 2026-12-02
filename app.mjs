import {TYPES, STATUS, PAYMENT, demo, isType, uid, blank, newOrder, empty, cents, money, missing, pricing,
  applyPrice, duplicates, makeOfficial, updateOrder, dayKey, statistics, readBackup, backup, ordersCsv} from './domain.mjs';
import {localExtract} from './recognition.mjs';

const paths={
  grid:'<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
  list:'<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4V3h6v1M9 10h6M9 14h6M9 17h4"/>',
  calc:'<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8 7h8M8 11h1m6 0h1m-8 4h1m6 0h1m-8 3h1m6 0h1"/>',
  user:'<circle cx="12" cy="8" r="3.4"/><path d="M5 20v-1a6 6 0 0 1 6-6h2a6 6 0 0 1 6 6v1"/>',
  spark:'<path d="M10 2 8 8 2 10l6 2 2 6 2-6 6-2-6-2-2-6Zm8 12 1.2 3.8L23 19l-3.8 1.2L18 24l-1.2-3.8L13 19l3.8-1.2L18 14Z"/>',
  plus:'<path d="M12 5v14M5 12h14"/>',
  package:'<path d="m12 3 8 4.5v9L12 21l-8-4.5v-9L12 3Zm0 9 8-4.5M12 12l-8-4.5M12 12v9M8.5 5l8 4.5"/>',
  luggage:'<rect x="5" y="6" width="14" height="14" rx="3"/><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2M9 10v6m6-6v6M8 20v1m8-1v1"/>',
  food:'<path d="M3 12h18a8 8 0 0 1-8 8h-2a8 8 0 0 1-8-8Zm4-2c-2-3 2-3 0-6m5 6c-2-3 2-3 0-6m5 6c-2-3 2-3 0-6M8 21h8"/>',
  shapes:'<rect x="3" y="3" width="7" height="7" rx="1"/><circle cx="17.5" cy="6.5" r="3.5"/><path d="M3 20h8l-4-7-4 7Z"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
  check:'<circle cx="12" cy="12" r="9"/><path d="m8 12 2.5 2.5L16 9"/>',
  wallet:'<path d="M20 8V6a2 2 0 0 0-2-2H6a3 3 0 0 0 0 6h14a1 1 0 0 1 1 1v7a2 2 0 0 1-2 2H6a3 3 0 0 1-3-3V7"/><path d="M21 13h-4a1.5 1.5 0 0 0 0 3h4"/>',
  clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  file:'<path d="M13 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V10Zm0 0v7h7M8 14h8m-8 3h6"/>',
  pin:'<path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.4"/>',
  photo:'<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="8" cy="9" r="1.5"/><path d="m4 17 5-4 4 3 4-5 4 5"/>',
  edit:'<path d="m14 6 4 4M4 20l4-1 12-12-4-4L4 15l-1 5Z"/>',
  x:'<path d="m6 6 12 12M18 6 6 18"/>',
  calendar:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4m10-4v4M3 10h18"/>',
  download:'<path d="M12 3v12m-4-4 4 4 4-4M4 15v5h16v-5"/>',
  tray:'<path d="M3 13l4-8h10l4 8v6H3Zm0 0h5l2 3h4l2-3h5"/>',
  lock:'<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3m-4 4v3"/>',
  chart:'<path d="M3 3v18h18M8 16v-4m5 4V8m5 8V5"/>',
};
const icon=(name,extra='')=>`<svg class="ico ${extra}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[name] || paths.file}</svg>`;
const esc=(value='')=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const button=(label,action,style='neutral',glyph='',data='')=>`<button type="button" class="btn ${style}" data-action="${action}" ${data}>${glyph?icon(glyph):''}${label}</button>`;
const link=(label,route,style='neutral',glyph='')=>`<a class="btn ${style}" href="#${route}">${glyph?icon(glyph):''}${label}</a>`;
const bubble=(glyph,color='mint')=>`<span class="bubble ${color}">${icon(glyph)}</span>`;
const option=(value,label,selected)=>`<option value="${esc(value)}"${selected===value?' selected':''}>${esc(label)}</option>`;
const select=(name,list,selected)=>`<select name="${name}">${list.map(item=>Array.isArray(item)?option(...item,selected):option(item,item,selected)).join('')}</select>`;
const input=(name,value='',attrs='')=>`<input name="${name}" value="${esc(value)}" ${attrs}>`;
const field=(label,markup,full=false)=>`<label class="field${full?' full':''}">${label}${markup}</label>`;
const typesList=label=>[['',label],...Object.entries(TYPES).map(([key,t])=>[key,t.label])];
const hint=(text,kind='')=>text?`<p class="hint ${kind}">${esc(text)}</p>`:'';
const showDate=(value)=>value?new Intl.DateTimeFormat('zh-CN',{month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit',hour12:false}).format(new Date(value)):'';
const today=()=>new Intl.DateTimeFormat('zh-CN',{month:'long',day:'numeric',weekday:'long'}).format(new Date());
const panel=(title,content,action='')=>`<section class="card"><div class="between panel-title"><h2>${title}</h2>${action}</div>${content}</section>`;
const intro=(title,subtitle,action='')=>`<div class="intro"><div><h1>${title}</h1><p>${subtitle}</p></div>${action}</div>`;
const emptyView=(title,detail,glyph='tray',action='')=>`<div class="empty">${bubble(glyph)}<strong>${title}</strong><small>${detail}</small>${action}</div>`;
const dataId=id=>`data-id="${esc(id)}"`;
const app=document.querySelector('#app');
const dialog=document.querySelector('#dialog');
const storageKey='shunda-ai.v1';
let db=blank(), storageFailed=false, toastTimer;
try {const raw=localStorage.getItem(storageKey); if(raw) db=readBackup(JSON.parse(raw));}
catch {storageFailed=true;}
function commit(change,{replace=false}={}) {
  if (storageFailed && !replace) { notify('无法读取本地数据，请先通过「我的」恢复备份。'); return false; }
  try {
    const existing=replace?blank():(localStorage.getItem(storageKey)?readBackup(JSON.parse(localStorage.getItem(storageKey))):db);
    const next=change(existing);
    localStorage.setItem(storageKey,JSON.stringify(backup(next)));
    db=next;
    storageFailed=false;
    return true;
  } catch { notify('保存失败。请检查浏览器存储空间或权限。'); return false; }
}
function notify(text) {
  const display=document.querySelector('#toast');
  display.textContent=text;
  clearTimeout(toastTimer);
  toastTimer=setTimeout(()=>display.textContent='',4000);
}
const mainNav=[['home','首页','grid'],['orders','订单','list'],['pricing','计价','calc'],['me','我的','user']];
const pageLabels={home:'经营工作台',orders:'订单管理',pricing:'个人收费设置',me:'个人设置',import:'AI 智能导单',drafts:'草稿箱',stats:'经营统计'};
const filters={search:'',type:'',status:'',payment:''};
let quote=newOrder('parcel');
let config={online:false,requiresCode:false,hosted:false};
let trialCode='';
let importMode='text', importText='', files=[], current=[], active=false, busy='', progress='', importError='', parsed=false, selected=new Set(), ocrScript;
window.addEventListener('storage',event=>{
  if(event.key===storageKey) {
    try { db=event.newValue?readBackup(JSON.parse(event.newValue)):blank(); storageFailed=false; render(); }
    catch { storageFailed=true; notify('浏览器存储中的数据无法读取。'); }
  }
});
const route=()=>Object.hasOwn(pageLabels,location.hash.slice(1))?location.hash.slice(1):'home';
function navigate(name) { if(route()===name) render(); else location.hash=name; }
window.addEventListener('hashchange',()=>{ if(dialog.open) dialog.close(); render(); window.scrollTo(0,0); });
function nav(active) {
  return `<nav class="nav" aria-label="主要导航">${mainNav.map(([key,label,glyph])=>`<a href="#${key}" ${active===key?'class="current" aria-current="page"':''}>${icon(glyph)}<span>${label}</span></a>`).join('')}</nav>`;
}
function render() {
  const page=route();
  const activePage=page==='drafts'?'me':['import','stats'].includes(page)?'home':page;
  const logo='<img class="mark" src="./mark.svg" alt="">';
  const pages={home,orders,pricing:pricingPage,me,import:importPage,drafts:draftsPage,stats:statsPage};
  const navigation=nav(activePage);
  document.title='顺搭 AI · '+pageLabels[page];
  app.innerHTML=`<aside class="sidebar"><a class="brand" href="#home">${logo}<span><strong>顺搭 AI</strong><span>跑腿订单工作台</span></span></a>${navigation}<div class="side-bottom"><strong class="small"><span class="device-dot"></span>个人工作台</strong><p>订单保存在当前浏览器</p></div></aside>
  <div class="shell"><header class="topbar"><span class="topbar-label">${pageLabels[page]}</span><a class="mobile-brand" href="#home">${logo} 顺搭 AI</a><div class="topbar-meta">${icon('calendar')}<time datetime="${dayKey()}">${today()}</time><a href="#me" class="avatar" aria-label="个人设置">${db.profile.name?esc(Array.from(db.profile.name)[0]):icon('user')}</a></div></header>
  <main class="main" id="main">${storageFailed?hint('本地保存数据读取失败。可在「我的」恢复备份。','bad'):''}${pages[page]()}</main></div><footer class="nav-mobile">${navigation}</footer>`;
}
function shortcut(label,detail,glyph,routeName,color='mint') {
  return `<a class="shortcut" href="#${routeName}">${bubble(glyph,color)}<span><strong>${label}</strong><small>${detail}</small></span></a>`;
}
function kpi(label,value,detail,glyph,color) {
  return `<article class="card kpi"><div class="between"><span class="kpi-label">${label}</span>${bubble(glyph,color)}</div><strong>${value}</strong><span class="small">${detail}</span></article>`;
}
const recentFirst=(a,b)=>Date.parse(b.createdAt)-Date.parse(a.createdAt);
function home() {
  const stats=statistics(db.orders);
  const pendingCount=db.orders.filter(o=>o.status===STATUS[0]).length;
  const recent=[...current,...db.drafts].sort(recentFirst).slice(0,3);
  const hero=`<section class="hero"><div class="hero-content"><span class="hero-flag">${icon('spark')} 智能导单</span><h2>把群聊变成订单</h2><p>粘贴微信群消息或上传截图，识别后检查草稿并确认接单。</p><div class="row">${link('开始 AI 导单','import','primary','spark')}${button('手动录单','new','secondary','plus')}</div></div><div class="hero-art" aria-hidden="true"><span class="art-tile">${icon('package')}</span>${icon('spark','art-spark')}${icon('spark','art-spark two')}<span class="art-note first">${icon('check')} 提取订单字段</span><span class="art-note second">${icon('file')} 待确认草稿</span></div></section>`;
  const cards=`<div class="kpis">${kpi('今日订单',stats.count,'今日新建','list','mint')}${kpi('今日完成',stats.completed,'今日标记完成','check','blue')}${kpi('今日收入',money(stats.income),'今日实收','wallet','violet')}${kpi('待收款',money(stats.due),'当前待结算','clock','orange')}</div>`;
  const recentItems=recent.length?recent.map(o=>shortcut(esc(o.customer||'客户待补充'),esc((TYPES[o.type]?.label||'服务待选')+' · '+money(applyPrice(o,db.rules).amount)),TYPES[o.type]?.icon||'file',current.some(x=>x.id===o.id)?'import':'drafts',TYPES[o.type]?.color)).join(''):emptyView('还没有识别草稿','导入群聊后，待确认的订单会出现在这里。','tray');
  const shortcuts=`<button type="button" class="shortcut" data-action="pending">${bubble('clock','orange')}<span><strong>待处理订单</strong><small>${pendingCount} 笔订单待开始</small></span></button>${shortcut('收费设置','管理四类服务的计价规则','calc','pricing','blue')}${shortcut('经营统计','查看近七日订单量和收入','chart','stats','violet')}`;
  return intro('经营工作台',db.profile.name?'你好，'+esc(db.profile.name)+'。':'整理群聊需求、跟进配送和收款。')+hero+cards+`<div class="panel-grid">${panel('最近识别',recentItems,link('草稿箱','drafts','text'))}${panel('常用操作',shortcuts)}</div>`;
}
function statsPage() {
  const stats=statistics(db.orders);
  const highest=Math.max(1,...stats.days.map(day=>day.count));
  const chart=`<div class="chart">${stats.days.map(day=>`<div><span>${day.count}</span><div class="track" aria-hidden="true"><div class="fill" style="height:${day.count/highest*100}%"></div></div><span>${day.label}</span></div>`).join('')}</div>`;
  const types=`<div class="by-type">${stats.byType.map(([key,sum])=>`<div class="between"><div class="row">${bubble(TYPES[key].icon,TYPES[key].color)}<strong>${TYPES[key].label}</strong></div><span>${money(sum)}</span></div>`).join('')}</div>`;
  return intro('经营统计','按正式订单汇总最近七天和历史实收。',link('历史订单','orders'))+`<div class="kpis">${kpi('今日订单',stats.count,'按创建时间','list','mint')}${kpi('今日完成',stats.completed,'按完成时间','check','blue')}${kpi('今日收入',money(stats.income),'按收款时间','wallet','violet')}${kpi('已收款总额',money(stats.total),'当前实际收入','wallet','orange')}</div><div class="panel-grid">${panel('近七日订单',chart)}${panel('各服务实收',types)}</div>`;
}
function pill(text) {
  const classes={'已完成':'ok','已收款':'ok','待处理':'warn','待收款':'warn','已取消':'bad','异常订单':'bad'};
  return `<span class="pill ${classes[text]||''}">${text}</span>`;
}
function priceDetail(order) {
  if(order.manual) return '手动报价';
  if(!order.priceLines.length) return '暂无报价';
  return `<ul class="quote-lines">${order.priceLines.map(([label,amount])=>`<li><span>${esc(label)}</span><strong>${money(amount)}</strong></li>`).join('')}</ul>`;
}
function cardFor(entry,kind='order') {
  const t=TYPES[entry.type];
  const isDraft=kind!=='order';
  const o=isDraft?applyPrice(entry,db.rules):entry;
  const f=o.fields;
  const main=f.company||f.restaurant||f.service||f.itemType||'';
  const info=[
    main?`<span>${esc(main)}</span>`:'',
    f.code?`<span>${o.type==='food'?'取餐号':'取件码'} <b>${esc(f.code)}</b></span>`:'',
    f.quantity?`<span>数量 <b>${f.quantity}</b></span>`:'',
    f.destination?`<span>${icon('pin')}${esc(f.destination)}</span>`:'',
  ].filter(Boolean).join('');
  const needs=missing(o);
  const matches=isDraft?duplicates(o,[...db.orders,...db.drafts,...current]):[];
  const id=dataId(o.id)+' data-kind="'+kind+'"';
  const dupDetails=matches.length?`<details class="inline-details"><summary>疑似重复 · ${matches.length} 笔</summary>${matches.slice(0,5).map(x=>`<p class="small muted">${esc(x.customer||'客户待补充')} · ${esc(TYPES[x.type]?.label||'待分类')}${x.fields.code?' · '+esc(x.fields.code):''}${x.fields.destination?' · '+esc(x.fields.destination):''} · ${showDate(x.createdAt)}</p>`).join('')}</details>`:'';
  return `<article class="card order"><div class="order-head">${isDraft?`<input type="checkbox" data-pick="${esc(o.id)}" aria-label="选择${esc(o.customer||'该草稿')}" ${selected.has(o.id)?'checked':''}>`:''}${bubble(t?.icon||'file',t?.color)}<div><h3>${esc(o.customer||'客户待补充')}</h3><span class="small muted">${t?.label||'服务待选'} · ${showDate(o.createdAt)}</span></div><div class="money">${money(o.amount)}</div></div>
  ${info?`<div class="order-info">${info}</div>`:''}${needs.length?hint('待补充 · '+needs.join('、'),'warn'):''}${dupDetails}
  ${isDraft?`<details class="inline-details" style="margin-top:8px"><summary>预计费用明细</summary>${priceDetail(o)}</details>`:`<div class="row" style="margin-top:10px">${pill(o.status)}${pill(o.payment)}</div>`}
  <div class="order-actions">${button(isDraft?'编辑草稿':'编辑','edit','neutral','edit',id)}${isDraft?button('确认成单','confirm-one','primary','check',id):button('详情','details','neutral','file',id)}${button('删除','delete','text','',id)}</div></article>`;
}
function orderResult() {
  const needle=filters.search.trim().toLowerCase();
  const matches=db.orders.filter(o=>(!filters.type||o.type===filters.type)&&(!filters.status||o.status===filters.status)&&(!filters.payment||o.payment===filters.payment)&&
    (!needle||[o.customer,o.notes,TYPES[o.type].label,...Object.values(o.fields)].join(' ').toLowerCase().includes(needle))).sort(recentFirst);
  return matches.length?`<p class="small muted">共 ${matches.length} 笔订单</p>${matches.map(o=>cardFor(o)).join('')}`:
    emptyView(db.orders.length?'没有匹配的订单':'还没有正式订单',db.orders.length?'试试其他关键词或清除筛选。':'确认草稿或手动新增，订单会出现在这里。','list',db.orders.length?button('清除筛选','clear-filters','text'):link('AI 导单','import','text','spark'));
}
function orders() {
  return intro('订单管理','搜索和筛选订单，跟进配送与收款。',button('新增订单','new','primary','plus'))+`<form id="filters" class="card filters" role="search">${field('搜索订单',input('search',filters.search,'type="search" placeholder="昵称、取件码或地址"'))}
  ${field('服务类型',select('type',typesList('全部服务'),filters.type))}${field('订单状态',select('status',[['','全部状态'],...STATUS],filters.status))}${field('收款状态',select('payment',[['','全部状态'],...PAYMENT],filters.payment))}</form><div id="order-result" class="list">${orderResult()}</div>`;
}

function serviceFields(order,forQuote=false) {
  const defs=TYPES[order.type]?.fields||[];
  const visible=forQuote?defs.filter(([key])=>['quantity','size','floors','assistance'].includes(key)):defs;
  const fields=visible.map(([key,label,kind])=>{
    const value=order.fields[key];
    if(kind==='bool') return field(label,select('f_'+key,[['','待补充'],['yes','需要'],['no','不需要']],value===true?'yes':value===false?'no':''));
    if(kind==='number'||kind==='floor') return field(label,input('f_'+key,value,`type="number" min="${kind==='floor'?0:1}" max="9999" step="1" placeholder="待补充"`));
    return field(label,input('f_'+key,value,key==='size'?'list="sizes" maxlength="100" placeholder="例如小件"':'maxlength="300" placeholder="待补充"'));
  }).join('');
  const candidates=db.rules.filter(r=>r.type===order.type);
  const canChoose=order.type==='other'||(['food','luggage'].includes(order.type)&&(candidates.length>1||order.ruleId));
  const archived=order.ruleId&&!candidates.some(r=>r.id===order.ruleId)?[[order.ruleId,'原规则已删除']]:[];
  const options=canChoose?field('收费规则',select('ruleId',[['',order.type==='other'?'手动报价':'使用默认规则'],...candidates.map(r=>[r.id,r.name]),...archived],order.ruleId)):'';
  const sizeList=order.type==='parcel'?`<datalist id="sizes">${[...new Set([...db.rules.filter(r=>r.type==='parcel' && r.match).map(r=>r.match),'小件','中件','大件'])].map(value=>option(value,value)).join('')}</datalist>`:'';
  return fields+options+sizeList;
}
function fromFields(form,order) {
  const values=new FormData(form);
  const type=String(values.get('type')||'');
  const fields={};
  for(const [key,,kind] of TYPES[type]?.fields||[]) {
    const value=values.get('f_'+key)?.trim();
    if(empty(value)) continue;
    if(kind==='bool') fields[key]=value==='yes';
    else if(kind==='number'||kind==='floor') {
      const number=Number(value);
      if(Number.isInteger(number)&&number>=(kind==='floor'?0:1)&&number<=9999) fields[key]=number;
    } else fields[key]=value;
  }
  return {...order,type,fields,ruleId:String(values.get('ruleId')||''),
    customer:String(values.get('customer')??order.customer).trim(),
    notes:String(values.get('notes')??order.notes).trim(),
    status:String(values.get('status')??order.status), payment:String(values.get('payment')??order.payment)};
}
function quoteResult(item) {
  const {amount,priceLines}=pricing(item,db.rules);
  return `<p class="large-price">${money(amount)}</p>${amount===null?hint('补充计价所需字段并设置对应规则后即可试算。'):priceDetail({...item,manual:false,priceLines})}`;
}
function ruleDescription(r) {
  if(r.type==='luggage') return '每件 '+money(r.base)+' · 每层 '+money(r.floor)+' · 协助 '+money(r.assist);
  if(r.type==='other'&&r.fixed) return '每单 '+money(r.base);
  return ((r.type==='parcel' && r.match)?r.match+' · ':'')+'首件 '+money(r.base)+' · 续件 '+money(r.extra);
}
function pricingPage() {
  const serviceCards=Object.entries(TYPES).map(([key,t])=>{
    const rules=db.rules.filter(r=>r.type===key);
    const list=rules.map(r=>`<div class="rule between wrap"><div><strong>${esc(r.name)}</strong><p class="small muted">${esc(ruleDescription(r))}</p></div><div class="row">${button('编辑','edit-rule','text','edit',dataId(r.id))}${button('删除','del-rule','text','',dataId(r.id))}</div></div>`).join('');
    return panel(`<span class="row">${bubble(t.icon,t.color)}${t.label}</span>`,list||'<p class="small muted">尚未设置收费规则。</p>',button('新增规则','add-rule','text','plus','data-type="'+key+'"'));
  }).join('');
  const test=`<form id="quote" class="stack"><div class="form-grid">${field('服务类型',select('type',Object.entries(TYPES).map(([key,t])=>[key,t.label]),quote.type),true)}${serviceFields(quote,true)}</div><div id="quote-result" class="stack" aria-live="polite">${quoteResult(quote)}</div></form>`;
  return intro('个人收费设置','设置你的收费标准，导单时自动生成预计金额。')+`<div class="rule-board"><div class="rule-list">${serviceCards}</div>${panel('计价试算',test)}</div>`;
}
function me() {
  return intro('个人设置','管理个人资料、草稿和本地数据。')+`<div class="profile-grid">
    ${panel('个人资料',`<form id="profile" class="stack">${field('称呼',input('name',db.profile.name,'maxlength="80" placeholder="例如小林"'))}<div><button class="btn primary">保存资料</button></div></form>`)}
    ${panel('工作设置',shortcut('草稿箱',db.drafts.length+' 笔已暂存','tray','drafts')+shortcut('个人收费设置','管理收费和试算','calc','pricing','blue'))}
    ${panel('备份与导出',`<p class="small muted">完整备份包含订单、草稿、收费规则和个人资料。CSV 适合用表格打开正式订单。</p><div class="row setting-actions">${button('下载备份','backup','primary','download')}${button('导出 CSV','csv','neutral','download')}${button('恢复备份','restore','neutral','file')}<input type="file" id="restore-file" accept=".json,application/json" hidden></div>`)}
    ${panel('隐私与识别设置',`<p class="small muted">订单、草稿和收费规则保存在当前浏览器。截图在浏览器内识别。只有你主动提交的文字会发给 OpenAI 进行识别。</p><div class="row setting-actions">${pill(config.online?'在线 AI 可用':'在线 AI 未配置')}${link('导单设置','import','text','spark')}</div>`)}</div>`;
}
function review(items,kind) {
  const picked=items.filter(o=>selected.has(o.id)).length;
  const all=items.length>0 && picked===items.length;
  if(!items.length) return emptyView(kind==='session'?'这批识别已处理':'草稿箱是空的',kind==='session'?'可以继续导入，或查看正式订单。':'导单时选择保存为草稿，就可以在这里继续处理。','tray',kind==='session'?link('查看订单','orders','text'):link('开始导单','import','text','spark'));
  return `<div class="stack"><div class="between wrap"><label class="check"><input type="checkbox" id="pick-all" data-kind="${kind}" ${all?'checked':''}>全选本页</label><span class="small muted" id="pick-count">共 ${items.length} 笔 · 已选 ${picked} 笔</span></div><div class="list">${items.map(o=>cardFor(o,kind)).join('')}</div>
  <div class="card review-actions row">${kind==='session'?button('保存为草稿','stash','neutral','tray'):''}${button('批量确认保存','confirm-many','primary','check','data-kind="'+kind+'"')}${kind==='session'?button('取消本次导入','cancel-import','text'):''}</div></div>`;
}
function draftsPage() {
  return intro('草稿箱','检查并确认暂存的订单。草稿金额只用于预估。',link('继续导单','import','neutral','plus'))+review(db.drafts.slice().sort(recentFirst),'saved');
}
function importPage() {
  const photo=importMode==='photo';
  const upload=photo?`<div class="drop">${bubble('photo')}<strong>选择微信群聊天截图</strong><span class="small muted">最多 8 张，每张不超过 12 MB，支持 PNG、JPEG 和 WebP。</span><input aria-label="选择聊天截图" type="file" id="photos" accept="image/png,image/jpeg,image/webp" multiple ${busy?'disabled':''}>${files.length?`<small>${files.map(file=>esc(file.name)).join('、')}</small>`:''}${button('识别截图文字','ocr','neutral','photo',busy?'disabled':'')}</div>`:'';
  const credential=config.requiresCode?field('在线 AI 访问码',input('trial-code',trialCode,'id="trial-code" type="password" autocomplete="off" placeholder="'+(config.hosted?'输入部署时设置的访问码':'查看启动窗口')+'"'),true):'';
  const actions=`<div class="row">${button('发送文字并用 AI 识别','extract','primary','spark',busy||!config.online?'disabled':'')}${button('本地文字整理','local-extract','neutral','file',busy?'disabled':'')}${button('填入示例','example','text','',busy?'disabled':'')}</div>`;
  const inputBox=`<div class="stack"><div class="tabs" style="margin-bottom:0">${button('粘贴文字','import-text',photo?'':'current','file',busy?'disabled':'')}${button('上传截图','import-photo',photo?'current':'','photo',busy?'disabled':'')}</div>${upload}
  <label class="field">${photo?'截图识别文字，可检查和修改':'微信群聊文字'}<textarea id="chat-text" maxlength="12000" placeholder="例如 小林：帮取2件中通小件，取件码 3-2-1057，送到明德楼 302。" ${busy?'disabled':''}>${esc(importText)}</textarea></label>
  ${credential}<p class="small muted">${config.online?'点击 AI 识别会发送上方文字给 OpenAI。本地文字整理只处理常见表达。':'当前可使用本地文字整理，在线 AI 的启用方法见使用说明。'} 每批最多生成 20 笔草稿。</p>${actions}
  <div aria-live="polite"><p id="import-progress" class="hint ${busy?'':importError?'bad':''}">${esc(busy?progress:importError)}</p></div></div>`;
  const steps=`<ol class="steps"><li>${bubble('file')}<div><strong>导入群聊</strong>使用聊天文字或多张截图。</div></li><li>${bubble('edit','blue')}<div><strong>检查识别结果</strong>补信息、查重复、核价格。</div></li><li>${bubble('check')}<div><strong>确认保存</strong>正式订单才进入工作台。</div></li></ol>`;
  const results=active?`<section class="stack" id="results"><div class="between"><h2>${parsed?'识别结果':'本次导入'} · ${current.length} 笔</h2>${link('打开草稿箱','drafts','text')}</div>${review(current,'session')}</section>`:'';
  return intro('AI 智能导单','先生成草稿，检查无误后再确认成单。')+`<div class="stack"><div class="import-layout">${panel('导入群聊消息',inputBox)}${panel('导单流程',steps)}</div>${results}</div>`;
}

function openDialog(title,content) {
  const wasOpen=dialog.open;
  dialog.setAttribute('aria-labelledby','dialog-title');
  dialog.innerHTML=`<div class="dialog-content"><header class="between dialog-head"><h2 id="dialog-title">${title}</h2><button type="button" class="dialog-close" data-action="close" aria-label="关闭">${icon('x')}</button></header>${content}</div>`;
  if(!wasOpen) dialog.showModal();
}
let decision;
function confirmDialog(title,message,label,action,{danger=false,html=''}={}) {
  decision=action;
  openDialog(title,`<div class="stack"><p>${esc(message)}</p>${html}<div class="dialog-foot row">${button('返回','close','neutral')}${button(label,'perform',danger?'danger':'primary')}</div></div>`);
}
let editor=null;
const findOrder=(id,kind)=> (kind==='session'?current:kind==='saved'?db.drafts:db.orders).find(o=>o.id===id);
function beginEditor(o,kind) {
  editor={original:o,item:o||newOrder(),kind};
  showEditor();
}
function editorPrice(item,original) {
  if(item.manual) return {amount:item.amount,priceLines:[]};
  const signature=o=>JSON.stringify([o.type,o.ruleId,...['quantity','size','floors','assistance'].map(key=>o.fields[key]??null)]);
  if(original && editor.kind==='order' && !original.manual && signature(item)===signature(original)) return {amount:original.amount,priceLines:original.priceLines};
  return pricing(item,db.rules);
}
function orderFromEditor(form) {
  const item=fromFields(form,editor.item);
  item.manual=form.elements.manual.checked;
  item.amount=cents(form.elements.amount.value.trim());
  return {...item,...editorPrice(item,editor.original)};
}
function refreshEditor(form) {
  const item=orderFromEditor(form);
  form.elements.amount.disabled=!item.manual;
  const state=missing(item);
  dialog.querySelector('#editor-price').innerHTML=`<div class="between"><strong>${item.manual?'手动报价':'自动报价'}</strong><strong>${money(item.amount)}</strong></div>${item.amount===null&&!item.manual?hint('暂无匹配报价。请核对计价字段或勾选手动报价。'):priceDetail(item)}${state.length?hint('待补充 · '+state.join('、'),'warn'):''}`;
}
function showEditor() {
  const {item,original,kind}=editor;
  const isDraft=kind!=='order';
  const quote=editorPrice(item,original);
  const amount=(item.amount??quote.amount);
  const markup=`<form id="editor" class="stack"><div class="form-grid">
    ${field('客户昵称',input('customer',item.customer,'maxlength="100" placeholder="待补充"'))}
    ${field('服务类型',select('type',typesList('请选择服务'),item.type))}
    ${serviceFields(item)}
    ${field('备注',`<textarea name="notes" maxlength="3000" style="min-height:63px">${esc(item.notes)}</textarea>`,true)}
    ${isDraft?'':field('订单状态',select('status',STATUS,item.status))+field('收款状态',select('payment',PAYMENT,item.payment))}
    <label class="check"><input type="checkbox" name="manual" ${item.manual?'checked':''}>使用手动报价</label>
    ${field('手动金额（元）',input('amount',amount===null?'':(amount/100).toFixed(2),'inputmode="decimal" placeholder="例如 5.00"'))}</div>
    <div id="editor-price" class="stack" style="gap:8px" aria-live="polite"></div><p id="editor-error" class="hint bad" role="alert"></p><div class="dialog-foot row">${button('返回','close')}<button class="btn primary">${isDraft?'保存草稿修改':'保存订单'}</button></div></form>`;
  openDialog(isDraft?'编辑草稿':original?'编辑订单':'新增订单',markup);
  refreshEditor(dialog.querySelector('#editor'));
}
function saveEditor(form) {
  const {original,kind}=editor;
  const item=orderFromEditor(form);
  const isDraft=kind!=='order';
  const error=dialog.querySelector('#editor-error');
  if(!isDraft && !isType(item.type)) { error.textContent='请选择服务类型。'; return; }
  if((!isDraft||item.manual) && item.amount===null) { error.textContent='请填写有效金额。金额最多两位小数，也可填 0。'; return; }
  if(kind==='session') current=current.map(o=>o.id===item.id?item:o);
  else if(!commit(state=>{
    if(kind==='saved') return {...state,drafts:state.drafts.map(o=>o.id===item.id?item:o)};
    if(original) return {...state,orders:state.orders.map(o=>o.id===item.id?updateOrder(o,item):o)};
    if(state.orders.some(o=>o.id===item.id)) return state;
    return {...state,orders:[makeOfficial(item),...state.orders]};
  })) return;
  dialog.close();
  if(!original) { navigate('orders'); notify('订单已保存。'); }
  else { render(); notify(isDraft?'草稿已更新。':'订单已更新。'); }
}
function details(o) {
  const t=TYPES[o.type];
  const values=[['客户昵称',o.customer],['服务类型',t.label],...t.fields.map(([key,label])=>[label,o.fields[key]]),
    ['备注',o.notes],['创建时间',showDate(o.createdAt)],['完成时间',showDate(o.completedAt)],['收款时间',showDate(o.paidAt)]];
  const entries=values.map(([name,value])=>`<div><dt>${name}</dt><dd>${empty(value)?'待补充':value===true?'需要':value===false?'不需要':esc(value)}</dd></div>`).join('');
  openDialog('订单详情',`<div class="stack"><div class="between wrap"><div class="row">${pill(o.status)}${pill(o.payment)}</div><strong class="large-price">${money(o.amount)}</strong></div><dl class="details-grid">${entries}</dl><div class="card stack" style="gap:8px"><h3>计价明细</h3>${priceDetail(o)}</div><div class="row">${button('编辑订单','edit','primary','edit',dataId(o.id)+' data-kind="order"')}</div></div>`);
}
function remove(o,kind) {
  confirmDialog(kind==='order'?'删除订单？':'删除草稿？','将删除「'+(o.customer||TYPES[o.type]?.label||'该草稿')+'」这条记录。','确认删除',()=>{
    if(kind==='session') current=current.filter(item=>item.id!==o.id);
    else if(!commit(state=>({...state,[kind==='order'?'orders':'drafts']:(kind==='order'?state.orders:state.drafts).filter(item=>item.id!==o.id)}))) return false;
    selected.delete(o.id);
    render();
    notify('记录已删除。');
  },{danger:true});
}
function confirmOrders(orders,kind) {
  if(!orders.length) {notify('请先选择要确认的草稿。'); return;}
  const items=orders.map(o=>applyPrice(o,db.rules));
  const invalid=items.filter(o=>!isType(o.type)||o.amount===null);
  if(invalid.length) {
    openDialog('还有草稿需要检查',`<div class="stack"><p>以下草稿需要选定服务类型或填写金额后才能确认。</p>
    ${invalid.map(o=>`<div class="between"><strong>${esc(o.customer||'客户待补充')}</strong>${button('编辑草稿','edit','neutral','edit',dataId(o.id)+' data-kind="'+kind+'"')}</div>`).join('')}</div>`);
    return;
  }
  const records=[...db.orders,...db.drafts,...current];
  const flagged=items.filter(o=>duplicates(o,records).length).length;
  const gaps=items.filter(o=>missing(o).length).length;
  const message='将保存 '+items.length+' 笔正式订单，合计 '+money(items.reduce((sum,item)=>sum+item.amount,0))+'。';
  const html=`<div class="stack" style="gap:8px">${hint(gaps?gaps+' 笔订单有待补充信息，可在成单后补齐。':'','warn')}${hint(flagged?flagged+' 笔订单可能重复，请核对后再确认。':'','warn')}<ul class="quote-lines">${items.map(o=>`<li><span>${esc(o.customer||'客户待补充')} · ${TYPES[o.type].label}</span><strong>${money(o.amount)}</strong></li>`).join('')}</ul></div>`;
  confirmDialog('确认保存订单？',message,'确认保存',()=>{
    const ids=new Set(items.map(o=>o.id));
    let added=0;
    if(!commit(state=>{
      const existing=new Set(state.orders.map(o=>o.id));
      const savedIds=new Set(state.drafts.map(o=>o.id));
      const fresh=items.filter(o=>!existing.has(o.id) && (kind!=='saved'||savedIds.has(o.id)));
      added=fresh.length;
      return {...state,orders:[...fresh.map(o=>makeOfficial(o)),...state.orders],drafts:state.drafts.filter(o=>!ids.has(o.id))};
    })) return false;
    current=current.filter(o=>!ids.has(o.id));
    for(const id of ids) selected.delete(id);
    render();
    notify(added?'已保存 '+added+' 笔正式订单。':'这些记录已处理。');
  },{html});
}
function ruleEditor(type,id) {
  const existing=db.rules.find(rule=>rule.id===id);
  const r=existing||{id:uid(),type,name:'',match:'',fixed:false,base:0,extra:0,floor:0,assist:0};
  const part=(key,label)=>field(label,input(key,(r[key]/100).toFixed(2),'inputmode="decimal" required'));
  const typeFields=r.type==='luggage'?part('floor','每层附加（元）')+part('assist','每单协助附加（元）'):
    part('extra','续件（元）');
  openDialog((existing?'编辑':'新增')+TYPES[r.type].label+'规则',`<form id="rule-editor" class="stack" ${dataId(r.id)} data-type="${r.type}"><div class="form-grid">
    ${field('规则名称',input('name',r.name,'required maxlength="100" placeholder="例如日常收费"'),true)}
    ${r.type==='parcel'?field('对应规格',input('match',r.match,'maxlength="100" placeholder="例如小件，留空为通用"'),true):''}
    ${r.type==='other'?field('收费方式',select('fixed',[['no','按数量'],['yes','按整单']],r.fixed?'yes':'no'),true):''}
    ${part('base',r.type==='luggage'?'每件（元）':'首件或整单（元）')}${typeFields}</div>
    <p class="hint bad" id="rule-error" role="alert"></p><div class="dialog-foot row">${button('返回','close')}<button class="btn primary">保存规则</button></div></form>`);
}
function saveRule(form) {
  const values=new FormData(form);
  const type=form.dataset.type;
  const fixed=values.get('fixed')==='yes';
  const id=form.dataset.id;
  const r={id,type,name:String(values.get('name')||'').trim(),match:String(values.get('match')||'').trim(),fixed};
  for(const key of ['base','extra','floor','assist']) r[key]=(key==='extra'&&fixed)||!values.has(key)?0:cents(String(values.get(key)).trim());
  const error=form.querySelector('#rule-error');
  if(!r.name||[r.base,r.extra,r.floor,r.assist].includes(null)) {error.textContent='请输入规则名称及有效的金额。';return;}
  if(type==='parcel'&&db.rules.some(x=>x.id!==id&&x.type===type&&x.match===r.match)) {error.textContent='同一规格只需要一条快递规则。请编辑已有规则。';return;}
  if(!commit(state=>({...state,rules:state.rules.some(x=>x.id===id)?state.rules.map(x=>x.id===id?r:x):[...state.rules,r]}))) return;
  dialog.close();
  render();
  notify('收费规则已保存。');
}

function download(name,value,mime) {
  const url=URL.createObjectURL(new Blob([value],{type:mime}));
  const a=document.createElement('a');
  a.href=url; a.download=name;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(()=>URL.revokeObjectURL(url),30000);
}
async function restoreFile(file) {
  if(!file) return;
  try {
    if(file.size>15_000_000) throw new Error('备份文件超过 15 MB。');
    const restored=readBackup(JSON.parse(await file.text()));
    const describe=s=>s.orders.length+' 笔订单、'+s.drafts.length+' 笔草稿、'+s.rules.length+' 条收费规则';
    confirmDialog('替换本地数据？','当前有 '+describe(db)+'。备份中有 '+describe(restored)+'。确认后将使用备份里的数据。','确认恢复',()=>{
      if(!commit(()=>restored,{replace:true})) return false;
      selected.clear();
      current=[]; active=false; parsed=false; importText=''; files=[]; importError='';
      render();
      notify('数据已恢复。');
    },{danger:true});
  } catch(error) { notify(error instanceof SyntaxError?'无法读取该 JSON 文件。':error.message); }
}
function loadOCR() {
  if(globalThis.Tesseract) return Promise.resolve(globalThis.Tesseract);
  if(!ocrScript) {
    ocrScript=new Promise((resolve,reject)=>{
      const script=document.createElement('script');
      script.src='./ocr/tesseract.min.js';
      const fail=()=>{
        clearTimeout(timer);
        script.remove();
        ocrScript=null;
        reject(new Error('无法加载截图识别组件，请检查顺搭 AI 启动窗口后重试。'));
      };
      const timer=setTimeout(fail,20000);
      script.onload=()=>{
        if(!globalThis.Tesseract) {fail();return;}
        clearTimeout(timer);
        resolve(globalThis.Tesseract);
      };
      script.onerror=fail;
      document.head.append(script);
    });
  }
  return ocrScript;
}
function setProgress(message) {
  progress=message;
  const slot=document.querySelector('#import-progress');
  if(slot) slot.textContent=message;
}
async function recognizePhotos() {
  if(busy) return;
  if(!files.length) {notify('请先选择截图。'); return;}
  const batch=files.slice();
  busy='ocr'; progress='正在加载中文截图识别组件…'; importError=''; render();
  let worker;
  let timer;
  const texts=[];
  const failed=[];
  let index=0;
  try {
    const Tesseract=await loadOCR();
    const work=(async()=>{
      const instance=await Tesseract.createWorker(['chi_sim','eng'],1,{
        workerPath:new URL('./ocr/worker.min.js',location.href).href,
        corePath:new URL('./ocr',location.href).href,
        langPath:new URL('./ocr',location.href).href,
        errorHandler:()=>{},
        logger:data=>{
          if(data.status==='recognizing text') setProgress('正在识别 '+(index+1)+' / '+batch.length+' 张 · '+Math.round(data.progress*100)+'%');
        },
      });
      if (busy!=='ocr'||index===-1) {await instance.terminate();return;}
      worker=instance;
      for(index=0;index<batch.length;index++) {
        if(index<0) break;
        const file=batch[index];
        setProgress('正在识别 '+(index+1)+' / '+batch.length+' 张…');
        try {
          const result=await worker.recognize(file);
          if(result.data.text.trim()) texts.push(result.data.text.trim());
          else failed.push(file.name);
        } catch {failed.push(file.name);}
        if(index===-1) break;
      }
    })();
    await Promise.race([work,new Promise((_,reject)=>{
      timer=setTimeout(()=>reject(new Error('截图识别超时，请减少上传张数后重试。')),150_000);
    })]);
    if(!texts.length) throw new Error('没有识别出文字。请尝试清晰截图或手动粘贴。');
    const combined=[importText,...texts].filter(Boolean).join('\n\n');
    importText=combined.slice(0,12000);
    if(failed.length) importError='以下图片未识别出文字：'+failed.join('、');
    if(combined.length>12000) importError+=' 内容超过 12000 字，已保留前 12000 字。';
  } catch(error) {
    if(texts.length) importText=[importText,...texts].filter(Boolean).join('\n\n').slice(0,12000);
    importError=error.message||'截图识别失败，请检查图片和网络。';
  } finally {
    index=-1;
    clearTimeout(timer);
    if(worker) worker.terminate().catch(()=>{});
    busy=''; progress='';
    if(route()==='import') render();
  }
}
async function extract(useOnline) {
  if(busy) return;
  const source=importText.trim();
  if(!source) {notify('请先粘贴文字，或识别截图。');return;}
  if(useOnline&&config.requiresCode&&!trialCode.trim()) {notify('请输入在线 AI 访问码。');return;}
  busy='extract'; progress=useOnline?'正在识别群聊消息…':'正在整理文字…'; importError=''; render();
  try {
    let result;
    if(useOnline) {
      const response=await fetch('./api/extract',{method:'POST',headers:{'Content-Type':'application/json','x-shunda-code':trialCode.trim()},
        body:JSON.stringify({text:source}),signal:AbortSignal.timeout(72_000)});
      const data=await response.json();
      if(!response.ok) throw new Error(data.error||'在线识别失败，请重试。');
      if(!Array.isArray(data.orders)) throw new Error('未收到可用的识别结果。');
      result=data.orders;
    } else result=localExtract(source);
    if(result.length) {
      current.push(...result);
      for(const order of result) selected.add(order.id);
      active=true; parsed=true;
      notify('已新增 '+result.length+' 笔待确认草稿。'+(result.length===20?'如有更多订单，请分批整理。':''));
    } else importError='没有找到明确的跑腿需求。请调整文字，或手动录单。';
  } catch(error) {importError=error.name==='TimeoutError'?'在线识别超时，请重试。':error.message||'识别失败，请重试。';}
  finally {
    busy=''; progress='';
    if(route()==='import') {
      render();
      if(!importError) document.querySelector('#results')?.scrollIntoView({block:'start'});
    }
  }
}
function stashDrafts() {
  if(!current.length) return;
  const items=current.slice();
  if(!commit(state=>{
    const ids=new Set([...state.orders,...state.drafts].map(o=>o.id));
    return {...state,drafts:[...items.filter(o=>!ids.has(o.id)),...state.drafts]};
  })) return;
  current=[];
  navigate('drafts');
  notify('已暂存 '+items.length+' 笔草稿。');
}
function resetImport() {
  for(const item of current) selected.delete(item.id);
  current=[]; files=[]; importText=''; importError=''; active=false; parsed=false;
  render();
}
const actions={
  new:()=>beginEditor(null,'order'),
  edit:el=>{const o=findOrder(el.dataset.id,el.dataset.kind);if(o) beginEditor(o,el.dataset.kind);},
  details:el=>{const o=findOrder(el.dataset.id,'order');if(o) details(o);},
  delete:el=>{const o=findOrder(el.dataset.id,el.dataset.kind);if(o) remove(o,el.dataset.kind);},
  pending:()=>{Object.assign(filters,{search:'',type:'',status:STATUS[0],payment:''});navigate('orders');},
  'clear-filters':()=>{Object.assign(filters,{search:'',type:'',status:'',payment:''});render();},
  'add-rule':el=>ruleEditor(el.dataset.type),
  'edit-rule':el=>{if(db.rules.some(r=>r.id===el.dataset.id)) ruleEditor('',el.dataset.id);},
  'del-rule':el=>{
    const r=db.rules.find(r=>r.id===el.dataset.id);
    if(!r) return;
    confirmDialog('删除收费规则？','将删除「'+r.name+'」。','确认删除',()=>{
      if(!commit(state=>({...state,rules:state.rules.filter(rule=>rule.id!==r.id)}))) return false;
      render();notify('收费规则已删除。');
    },{danger:true});
  },
  'import-text':()=>{importMode='text';render();},
  'import-photo':()=>{importMode='photo';render();},
  example:()=>{
    if(importText && importText!==demo) {
      confirmDialog('替换输入文字？','示例会替换当前输入框里的文字。现有草稿仍会保留。','填入示例',()=>{importText=demo;importError='';render();});
      return;
    }
    importText=demo;importError='';render();
  },
  ocr:recognizePhotos,
  extract:()=>extract(true),
  'local-extract':()=>extract(false),
  'confirm-one':el=>{const o=findOrder(el.dataset.id,el.dataset.kind);if(o) confirmOrders([o],el.dataset.kind);},
  'confirm-many':el=>confirmOrders((el.dataset.kind==='saved'?db.drafts:current).filter(o=>selected.has(o.id)),el.dataset.kind),
  stash:stashDrafts,
  'cancel-import':()=>{if(!busy) confirmDialog('取消本次导入？','本次尚未暂存或确认的内容会被清除。','取消导入',resetImport,{danger:true});},
  csv:()=>{download('顺搭AI-正式订单-'+dayKey()+'.csv',ordersCsv(db.orders),'text/csv;charset=utf-8');notify('已请求下载订单。');},
  backup:()=>{
    if(storageFailed) {notify('现有数据无法读取，请通过备份恢复。');return;}
    download('顺搭AI-备份-'+dayKey()+'.json',JSON.stringify(backup(db),null,2),'application/json;charset=utf-8');
    notify('已请求下载备份。');
  },
  restore:()=>document.querySelector('#restore-file').click(),
  close:()=>dialog.close(),
  perform:()=>{const act=decision; if(act&&act()!==false&&dialog.open) dialog.close();},
};
document.addEventListener('click',event=>{
  const el=event.target.closest('button[data-action]');
  if(el&&!el.disabled) actions[el.dataset.action]?.(el);
});
function syncReview(kind) {
  const items=kind==='saved'?db.drafts:current;
  const picked=items.filter(o=>selected.has(o.id)).length;
  const all=document.querySelector('#pick-all');
  if(all) {
    all.checked=items.length>0&&picked===items.length;
    all.indeterminate=picked>0&&picked<items.length;
  }
  const count=document.querySelector('#pick-count');
  if(count) count.textContent='共 '+items.length+' 笔 · 已选 '+picked+' 笔';
}
document.addEventListener('input',event=>{
  const el=event.target;
  if(el.id==='chat-text') importText=el.value;
  if(el.id==='trial-code') trialCode=el.value;
  if(el.form?.id==='filters') {
    filters[el.name]=el.value;
    document.querySelector('#order-result').innerHTML=orderResult();
  }
  if(el.form?.id==='quote'&&el.name!=='type') {
    quote=fromFields(el.form,quote);
    document.querySelector('#quote-result').innerHTML=quoteResult(quote);
  }
  if(el.form?.id==='editor'&&el.name!=='type') {
    if(el.name==='manual'&&el.checked&&!el.form.elements.amount.value) {
      const auto=editorPrice({...fromFields(el.form,editor.item),manual:false},editor.original);
      if(auto.amount!==null) el.form.elements.amount.value=(auto.amount/100).toFixed(2);
    }
    refreshEditor(el.form);
  }
});
document.addEventListener('change',event=>{
  const el=event.target;
  if(el.id==='photos') {
    const chosen=Array.from(el.files);
    if(chosen.length>8||chosen.some(f=>!['image/png','image/jpeg','image/webp'].includes(f.type)||f.size>12_000_000)) {
      importError='请选择最多 8 张 PNG、JPEG 或 WebP 截图，每张不超过 12 MB。';
    } else {files=chosen;importError='';}
    render();
  }
  if(el.id==='restore-file') {const file=el.files[0];el.value='';restoreFile(file);}
  if(el.dataset.pick) {
    if(el.checked) selected.add(el.dataset.pick);
    else selected.delete(el.dataset.pick);
    syncReview(route()==='drafts'?'saved':'session');
  }
  if(el.id==='pick-all') {
    const items=el.dataset.kind==='saved'?db.drafts:current;
    for(const item of items) {
      if(el.checked) selected.add(item.id);
      else selected.delete(item.id);
    }
    for(const input of document.querySelectorAll('[data-pick]')) input.checked=el.checked;
    syncReview(el.dataset.kind);
  }
  if(el.form?.id==='quote'&&el.name==='type') {
    quote={...quote,type:el.value,fields:{},ruleId:''};
    render();
    document.querySelector('#quote [name=type]').focus();
  }
  if(el.form?.id==='editor'&&el.name==='type') {
    editor.item={...orderFromEditor(el.form),fields:{},ruleId:''};
    showEditor();
    dialog.querySelector('[name=type]').focus();
  }
  if(el.form?.id==='rule-editor'&&el.name==='fixed') el.form.elements.extra.disabled=el.value==='yes';
});
document.addEventListener('submit',event=>{
  event.preventDefault();
  const form=event.target;
  if(form.id==='editor') saveEditor(form);
  if(form.id==='rule-editor') saveRule(form);
  if(form.id==='profile') {
    const name=String(new FormData(form).get('name')||'').trim();
    if(commit(state=>({...state,profile:{name}}))) {render();notify('个人资料已保存。');}
  }
});
render();
fetch('./api/config').then(r=>r.ok?r.json():{}).then(data=>{
  config={online:data.online===true,requiresCode:data.requiresCode===true,hosted:data.hosted===true};
  if(['import','me'].includes(route())) render();
}).catch(()=>{});
