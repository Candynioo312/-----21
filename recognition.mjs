import {TYPES, isType, newOrder} from './domain.mjs';

function count(value) {
  if (typeof value!=='string') return null;
  const digits={'零':0,'〇':0,'一':1,'二':2,'两':2,'三':3,'四':4,'五':5,'六':6,'七':7,'八':8,'九':9};
  const term=value.trim().normalize('NFKC');
  if (/^\d{1,4}$/.test(term)) return Number(term);
  if (Object.hasOwn(digits,term)) return digits[term];
  if (/^[一二两三四五六七八九]?十[一二三四五六七八九]?$/.test(term)) {
    const [a,b]=term.split('十');
    return (digits[a]??1)*10+(digits[b]??0);
  }
  return null;
}
export function sanitizeExtracted(raw, text) {
  if (!Array.isArray(raw)) throw new Error('识别结果格式错误。');
  return raw.slice(0,20).filter(item=>item && typeof item==='object').map(item=>{
    const type=isType(item.type)?item.type:'';
    const order=newOrder(type);
    const literal=key=>typeof item[key]==='string' && item[key].trim() && text.includes(item[key]) ? item[key].trim() : null;
    order.customer=literal('customer') || '';
    order.notes=literal('notes') || '';
    for (const [key,,kind] of TYPES[type]?.fields||[]) {
      let value=literal(key);
      if (kind==='number' || kind==='floor') {
        value=count(value);
        if (kind==='number' && value===0) value=null;
      }
      if (kind==='bool' && value!==null) {
        if (/无需|不需要|不用|不要/.test(value)) value=false;
        else if (/帮忙|协助|搭把手/.test(value)) value=true;
        else value=null;
      }
      if (value!==null) order.fields[key]=value;
    }
    return order;
  });
}
export function localExtract(text) {
  const raw=[];
  const clean=line=>line.replace(/^\d{1,2}:\d{2}\s+/, '').trim();
  const lines=text.split(/\r?\n|(?<=[。！？])(?=[^，。！？：:\n]{1,18}[：:])/).map(clean).filter(Boolean);
  const countToken='([0-9０-９]{1,4}|[零〇一二两三四五六七八九十]{1,3})';
  for (const line of lines) {
    const match=(pattern)=>line.match(pattern)?.[1]?.trim() || null;
    const customer=match(/^([^：:\s，。]{1,24})[：:](?=\s*\D)/);
    const content=customer?line.slice(customer.length+1).trim():line;
    const parcel=/(?:取|拿|代领).{0,13}(?:快递|包裹|中通|圆通|申通|韵达|极兔|顺丰|京东|邮政|百世|德邦)|取件码/.test(content);
    const luggage=/(?:搬|运|提).{0,14}(?:行李|箱子|宿舍)|行李搬运/.test(content);
    const food=/(?:取|拿|代领|帮带).{0,9}(?:餐|饭|奶茶|外卖)|取餐号/.test(content);
    const other=/(?:帮|麻烦|求|代).{0,6}(?:买|送|取|带|排队|打印|跑腿)/.test(content);
    if (!(parcel||luggage||food||other) || /^(?:好的|收到|我接|已经|不用了|取消了)/.test(content)) continue;
    const type=luggage?'luggage':parcel?'parcel':food?'food':'other';
    const unit=type==='parcel'?'件|个':type==='luggage'?'个|件|箱':type==='food'?'份|杯|单':'份|个|件|盒|瓶';
    const origin=match(/(?:起点|取件地点|取餐地点)[：:]?\s*([^，。；\n]+)/)
      || match(/从\s*([^，。；\n]+?)(?=\s*(?:搬到|送到|拿到|到|去))/)
      || match(/((?:菜鸟驿站|[^，。；\s]{0,12}(?:食堂|餐厅|驿站|快递站|服务站)))(?=[，。；\s]|$)/);
    raw.push({
      type, customer,
      company:match(/(中通|圆通|申通|韵达|极兔|顺丰|京东|邮政|百世|德邦)/),
      code:match(/(?:取件码|取餐号(?:码)?)[：:]?\s*([A-Za-z0-9]+(?:[-－—][A-Za-z0-9]+)*)/),
      quantity:match(new RegExp(countToken+String.raw`\s*(?:`+unit+')')),
      size:match(/(超大件|大件|中件|小件)/), origin,
      destination:content.match(/(?:送到|搬到|送至|搬至|送往|配送地址[：:]?|服务终点[：:]?|到)\s*([^，。；\n]+)/)?.[1]?.trim()||null,
      itemType:match(/(行李箱|纸箱|收纳箱|编织袋|背包)/),
      floors:match(new RegExp(String.raw`(?:搬上|搬下|爬|上|下)\s*`+countToken+String.raw`\s*层`)),
      assistance:match(/((?:需要|不用|无需|不需要)?(?:帮忙抬|额外协助|搭把手))/),
      special:match(/(轻拿轻放|有易碎品|内有易碎品)/),
      restaurant:type==='food' && /食堂|餐厅/.test(origin||'')?origin:null,
      service:type==='other'?content:null,
      shopping:match(/(?:购买清单|清单)[：:]?\s*([^。；\n]+)/),
      notes:match(/(?:备注|要求)[：:]?\s*([^。；\n]+)/),
    });
  }
  return sanitizeExtracted(raw,text);
}
