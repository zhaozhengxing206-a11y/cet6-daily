// Import merges local learning records without overwriting existing answers.
const StudyModel = (() => {
  const plain=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
  const copy=x=>x===undefined?undefined:JSON.parse(JSON.stringify(x));
  const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
  const cardKey=c=>c.fields[0].trim().toLowerCase().replace(/’/g,"'");
  const wordKey=n=>n.key.trim().toLowerCase().replace(/’/g,"'");
  function clean(s){
    const obj={};
    for (const k of ['done','notes','cards','cap','counter','diag','unit','lessons','draft','notebook','warmV1'])
      if (s[k]!==undefined) obj[k]=s[k];
    return copy(obj);
  }
  function combinedText(a,b) {
    if (!a) return b;
    if (!b || a===b || a.includes('\n\n'+b) || a.startsWith(b+'\n\n')) return a;
    if (b.includes('\n\n'+a)||b.startsWith(a+'\n\n')) return b;
    return a+'\n\n'+b;
  }
  // A manual import adds records. It must not undo newer answers or reset a review schedule.
  function importInto(current,backup){
    const merged=clean(current), saved=clean(backup);
    const index=new Map(merged.cards.map(c=>[cardKey(c),c]));
    const added=[];
    for(const card of saved.cards){
      const old=index.get(cardKey(card));
      if(!old){index.set(cardKey(card),card);added.push(card)}
      else if(old.first==null && card.first!=null)Object.assign(old,card);
    }
    merged.cards.unshift(...added);
    const seen=new Set(merged.notebook.map(wordKey));
    merged.notebook.unshift(...(saved.notebook||[]).filter(w=>{const k=wordKey(w);if(seen.has(k))return false;seen.add(k);return true}));
    for(const [k,v] of Object.entries(saved.done))if(v)merged.done[k]=true;
    for(const [k,v] of Object.entries(saved.notes))merged.notes[k]=combinedText(merged.notes[k],v);
    for(const [k,entry] of Object.entries(saved.diag||{})){
      const old=merged.diag[k];
      if(!old||!Object.keys(old.a).length){merged.diag[k]=entry;continue}
      if(old.finished)continue;
      const progress={...entry,...old,p:Math.max(entry.p,old.p),a:{...entry.a,...old.a}};
      if(entry.finished){progress.finished=true;progress.when=entry.when;progress.initial??=entry.initial}
      merged.diag[k]=progress;
    }
    for(const [k,entry] of Object.entries(saved.lessons||{})){
      const old=merged.lessons[k]||{a:{}};
      merged.lessons[k]={...entry,...old,a:{...entry.a,...old.a},complete:!!(entry.complete||old.complete),
        text:combinedText(old.text,entry.text)};
    }
    merged.counter=Math.max(merged.counter||0,saved.counter||0);
    merged.draft=combinedText(merged.draft,saved.draft);
    if (!current.counter && saved.cap!=null)merged.cap=saved.cap;
    if(!Object.keys(current.lessons).length && saved.unit!=null)merged.unit=saved.unit;
    return copy(merged);
  }
  return {clean,copy,same,importInto,cardKey};
})();
