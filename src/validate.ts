type Fields = Record<string, unknown>;
function obj(n: unknown): n is Fields { return !!n && typeof n === "object" && !Array.isArray(n); }
const integer = (n: unknown, min: number, max: number) => typeof n === 'number' && Number.isSafeInteger(n) && n>=min && n<=max;
const str = (s: unknown, max=24000) => typeof s==='string' && s.length<=max;
const optional = (s: unknown, max?: number) => s===undefined || str(s,max);
const okBool = (b:unknown) => b===undefined || typeof b==='boolean';
const numbered = (v: unknown, low:number, high:number, valid: (value:unknown)=>boolean) =>
  obj(v) && Object.entries(v).every(([k,e])=>String(Number(k))===k && integer(+k,low,high) && valid(e));
const sections: Record<string, [number,number]> = { v:[60,60], g:[2,8], r:[2,8], l:[3,6] };
const sizeLimit = 1_600_000;
const maxBytes = sizeLimit;

function safeKeys(x:unknown, depth=0): boolean {
  if (depth>8) return false;
  if (x === null || typeof x!=='object') return true;
  return Object.entries(x).every(([k,v])=>!["__proto__","constructor","prototype"].includes(k) && safeKeys(v,depth+1));
}

// Accept both earlier and current backups. Untrusted backup files never become markup.
function validProgress(p:unknown): boolean {
  if (!obj(p)||!safeKeys(p)) return false;
  if (!numbered(p.done,1,90,v=>typeof v==='boolean') || !numbered(p.notes,1,90,v=>str(v,50000))) return false;
  if (!Array.isArray(p.cards)||p.cards.length>18000||!p.cards.every(card=>
    obj(card) && Array.isArray(card.fields) && card.fields.length>=2 && card.fields.length<=5 &&
    card.fields.every(f=>str(f)) && card.fields[0].trim().length &&
    ['first','level','due','again','after'].every(k=>card[k]==null || integer(card[k],0,1e9))
  )) return false;
  if (p.notebook!==undefined && (!Array.isArray(p.notebook)||!p.notebook.every(item=>
    obj(item)&&str(item.w,2000)&&str(item.key,2000)&&str(item.meaning)
    &&str(item.original)&&optional(item.zh)&&optional(item.ipa,2000)&&optional(item.special,200)
    &&(item.time==null||integer(item.time,0,1e15))
  ))) return false;
  if (!integer(p.cap,0,100) || (p.counter!=null&&!integer(p.counter,0,1e9)) ||
      (p.unit!=null&&!integer(p.unit,-1,6))||!optional(p.draft,50000)) return false;
  if (p.diag!==undefined && (!obj(p.diag)||!Object.entries(p.diag).every(([key,d])=>{
    if (!Object.hasOwn(sections,key)||!obj(d)) return false;
    const [pages,questions]=sections[key];
    return integer(d.p,0,pages-1)&&okBool(d.finished)&&optional(d.when,128)&&
      (d.initial==null||integer(d.initial,0,questions))&&(d.attempt==null||integer(d.attempt,0,1e15))&&
      numbered(d.a,0,questions-1,v=>integer(v,0,4));
  }))) return false;
  if (p.lessons!==undefined && !numbered(p.lessons,0,6,m=>obj(m)&&okBool(m.complete)&&
      okBool(m.checked)&&optional(m.text,50000)&&numbered(m.a,0,1,v=>integer(v,0,4)))) return false;
  return true;
}
