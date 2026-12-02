export const TYPES = {
  parcel: { label: '快递代取', icon: 'package', color: 'mint', fields: [['company','快递公司'],['code','取件码'],['quantity','快递数量','number'],['size','快递规格'],['origin','取件地点'],['destination','配送地址']], needed: ['code','quantity','origin','destination'] },
  luggage: { label: '行李搬运', icon: 'luggage', color: 'violet', fields: [['quantity','行李数量','number'],['itemType','行李类型'],['origin','搬运起点'],['destination','搬运终点'],['floors','需搬楼层数','floor'],['assistance','额外协助','bool'],['special','特殊搬运要求']], needed: ['quantity','origin','destination'] },
  food: { label: '餐食代取', icon: 'food', color: 'orange', fields: [['restaurant','餐厅名称'],['code','取餐号码'],['quantity','餐品数量','number'],['origin','取餐地点'],['destination','配送地址']], needed: ['quantity','origin','destination'] },
  other: { label: '其他跑腿', icon: 'shapes', color: 'blue', fields: [['service','服务内容'],['shopping','购买清单'],['origin','服务起点'],['destination','服务终点'],['quantity','数量','number']], needed: ['service','destination'] },
};
export const STATUS = ['待处理','进行中','已完成','已取消','异常订单'];
export const PAYMENT = ['待收款','已收款','已退款'];
export const LABELS = { customer:'客户昵称', ...Object.fromEntries(Object.values(TYPES).flatMap(t=>t.fields.map(([key,label])=>[key,label]))) };
export const demo = '小林：帮取2件中通小件，菜鸟驿站，取件码 3-2-1057，送到明德楼 302。\n阿遥：帮取1份饭，西门食堂，取餐号 A-16，送到桂苑 2 栋。\n可可：搬2个行李箱，从东门到竹苑 5 栋，需要搬上3层楼。';
export const isType = value => Object.hasOwn(TYPES, value);
export const uid = () => globalThis.crypto.randomUUID?.() || Array.from(globalThis.crypto.getRandomValues(new Uint8Array(16)), n=>n.toString(16).padStart(2,'0')).join('');
export const blank = () => ({orders:[], drafts:[], rules:[], profile:{name:''}});
export const newOrder = (type='') => ({id:uid(), type, customer:'', fields:{}, notes:'', amount:null, manual:false, priceLines:[], status:STATUS[0], payment:PAYMENT[0], createdAt:new Date().toISOString(), completedAt:null, paidAt:null, ruleId:''});
export const empty = value => value === null || value === undefined || value === '';
export const cents = value => empty(value) || !/^\d{1,7}(?:\.\d{1,2})?$/.test(String(value)) ? null : Math.round(Number(value) * 100);
export const money = value => empty(value) ? '待定' : '¥' + (value/100).toLocaleString('zh-CN',{minimumFractionDigits:2,maximumFractionDigits:2});
export const missing = entry => ['customer',...(TYPES[entry.type]?.needed || [])].filter(key=>empty(key==='customer'?entry.customer:entry.fields[key])).map(key=>TYPES[entry.type]?.fields.find(f=>f[0]===key)?.[1] || LABELS[key]);
export function pricing(entry, rules) {
  const {type, fields, ruleId} = entry;
  const options = rules.filter(rule=>rule.type===type);
  const choice = type==='parcel'
    ? options.find(rule=>rule.match && rule.match.trim()===String(fields.size||'').trim()) || options.find(rule=>!rule.match)
    : options.find(rule=>rule.id===ruleId) || (type!=='other'?options[0]:null);
  if (!choice) return {amount:null, priceLines:[]};
  const isFixed = type==='other' && choice.fixed;
  const quantity = isFixed ? 1 : fields.quantity;
  if (!Number.isInteger(quantity) || quantity<1) return {amount:null, priceLines:[]};
  const first = type==='luggage' ? choice.base*quantity : choice.base;
  const priceLines = [[type==='luggage' ? '行李 × '+quantity : choice.name,first]];
  if (!isFixed && type!=='luggage' && quantity>1) priceLines.push(['续件 × '+(quantity-1),choice.extra*(quantity-1)]);
  if (type==='luggage' && fields.floors>0 && choice.floor) priceLines.push(['楼层 × '+fields.floors,choice.floor*fields.floors]);
  if (type==='luggage' && fields.assistance===true && choice.assist) priceLines.push(['额外协助',choice.assist]);
  return {amount:priceLines.reduce((sum,line)=>sum+line[1],0),priceLines};
}
export const applyPrice = (order,rules) => order.manual ? order : {...order,...pricing(order,rules)};
export function duplicates(entry, records) {
  const norm = value => String(value ?? '').toLowerCase().replace(/[\s\-—]/g,'');
  const code=norm(entry.fields.code);
  const name=norm(entry.customer);
  const destination=norm(entry.fields.destination);
  return records.filter(record=>record.id!==entry.id && record.type===entry.type && entry.type && (
    (code && code===norm(record.fields.code) && (!entry.fields.origin || !record.fields.origin || norm(entry.fields.origin)===norm(record.fields.origin) || (name && name===norm(record.customer)))) ||
    (name && destination && name===norm(record.customer) && destination===norm(record.fields.destination))
  ));
}
export function makeOfficial(entry, when=new Date().toISOString()) {
  return {...entry, createdAt:when, completedAt:entry.status===STATUS[2]?when:null, paidAt:entry.payment===PAYMENT[1]?when:null};
}
export function updateOrder(before,after,when=new Date().toISOString()) {
  return {...after, createdAt:before.createdAt,
    completedAt: after.status===STATUS[2] ? before.completedAt || when : null,
    paidAt: after.payment===PAYMENT[1] ? (before.payment===PAYMENT[1]?before.paidAt||when:when) : null};
}
export function dayKey(value=new Date()) {
  const time = new Date(value);
  return [time.getFullYear(),time.getMonth()+1,time.getDate()].map(part=>String(part).padStart(2,'0')).join('-');
}
export function statistics(orders, now=new Date()) {
  const today=dayKey(now);
  const paid=orders.filter(o=>o.payment===PAYMENT[1]);
  const sum=items=>items.reduce((a,b)=>a+b.amount,0);
  const days=Array.from({length:7},(_,i)=>{
    const day=new Date(now);
    day.setDate(day.getDate()-6+i);
    return {label:(day.getMonth()+1)+'/'+day.getDate(),count:orders.filter(o=>dayKey(o.createdAt)===dayKey(day)).length};
  });
  return {count:orders.filter(o=>dayKey(o.createdAt)===today).length,
    completed:orders.filter(o=>o.completedAt && dayKey(o.completedAt)===today).length,
    income:sum(paid.filter(o=>o.paidAt && dayKey(o.paidAt)===today)),
    due:sum(orders.filter(o=>o.status!==STATUS[3] && o.payment===PAYMENT[0])),
    total:sum(paid), days, byType:Object.keys(TYPES).map(type=>[type,sum(paid.filter(o=>o.type===type))])};
}
const validString=(value,limit=16000)=>typeof value==='string' && value.length<=limit;
const validAmount=value=>Number.isSafeInteger(value) && value>=0 && value<=99_999_999_999_999;
const validDate=value=>validString(value,50) && Number.isFinite(Date.parse(value));
function validEntry(e, isDraft) {
  return e && validString(e.id,80) && e.id.length>0 && (isType(e.type) || (isDraft && e.type==='')) &&
    validString(e.customer) && validString(e.notes) && e.fields && typeof e.fields==='object' && !Array.isArray(e.fields) &&
    Object.entries(e.fields).every(([key,value])=>{
      const def=TYPES[e.type]?.fields.find(field=>field[0]===key);
      return def && (value===null || (def[2]==='bool' ? typeof value==='boolean' : ['floor','number'].includes(def[2]) ?
        Number.isInteger(value) && value>=(def[2]==='number'?1:0) && value<=9999 : validString(value)));
    }) && ((isDraft && e.amount===null)||validAmount(e.amount)) && typeof e.manual==='boolean' &&
    Array.isArray(e.priceLines) && e.priceLines.every(line=>Array.isArray(line) && line.length===2 && validString(line[0]) && validAmount(line[1])) &&
    STATUS.includes(e.status) && PAYMENT.includes(e.payment) && validDate(e.createdAt) &&
    (e.completedAt===null||validDate(e.completedAt)) && (e.paidAt===null||validDate(e.paidAt)) && validString(e.ruleId,80);
}
function validRule(r) {
  return r && isType(r.type) && validString(r.id,80) && r.id.length>0 && validString(r.name,100) && r.name.trim() &&
    validString(r.match,100) && typeof r.fixed==='boolean' && [r.base,r.extra,r.floor,r.assist].every(validAmount);
}
export function readBackup(value) {
  const s=value?.data;
  if (value?.format!=='shunda-ai' || value.version!==1 || !s || !Array.isArray(s.orders) || !Array.isArray(s.drafts) || !Array.isArray(s.rules) ||
      !s.orders.every(o=>validEntry(o,false)) || !s.drafts.every(o=>validEntry(o,true)) || !s.rules.every(validRule) ||
      !validString(s.profile?.name,80)) throw new Error('备份文件格式或内容有误。');
  const ids=[...s.orders,...s.drafts,...s.rules].map(item=>item.id);
  if (new Set(ids).size!==ids.length) throw new Error('备份中有重复的记录编号。');
  return {orders:s.orders, drafts:s.drafts, rules:s.rules, profile:{name:s.profile.name}};
}
export const backup = data => ({format:'shunda-ai',version:1,data});
function csvCell(value) {
  let text=String(value ?? '');
  if (/^[\s\uFEFF]*[=+\-@]|^[\t\r\n]/.test(text)) text="'"+text;
  return '"'+text.replaceAll('"','""')+'"';
}
export function ordersCsv(orders) {
  const fieldNames=[...new Set(Object.values(TYPES).flatMap(type=>type.fields.map(field=>field[1])))];
  const header=['客户昵称','服务类型',...fieldNames,'备注','订单金额','订单状态','收款状态','创建时间','完成时间','收款时间'];
  const rows=orders.map(o=>{
    const type=TYPES[o.type];
    const details=new Map(type.fields.map(([key,label])=>[label,typeof o.fields[key]==='boolean'?(o.fields[key]?'是':'否'):o.fields[key]]));
    return [o.customer,type.label,...fieldNames.map(label=>details.get(label)),o.notes,(o.amount/100).toFixed(2),o.status,o.payment,o.createdAt,o.completedAt,o.paidAt];
  });
  return '\uFEFF'+[header,...rows].map(row=>row.map(csvCell).join(',')).join('\r\n');
}
