const Diary=(()=>{
  const {clean,same,importInto,cardKey}=StudyModel;
  const key='cet6-daily:progress-v1';
  const id=name=>document.getElementById(name);
  const tabs=['assess','learn','plan','cards','log','notebook'];
  let pageName='assess',baseCards,view,apply,archive;
  let blocked=false,warning=false;
  function load(blank){
    baseCards=new Map([...blank.cards,...bank.warm.map(fields=>({fields:fields.slice(0,4)}))].map(c=>[cardKey(c),c]));
    try{
      const previous=localStorage.getItem(key);
      if(!previous)return blank;
      const data=JSON.parse(previous);
      if(!validProgress(data.progress))throw Error('Invalid local save');
      if(tabs.includes(data.page))pageName=data.page;
      return {...data.progress,theme:data.theme==='light'?'light':'dark',voiceRate:[.65,.8,1,1.15].includes(data.voiceRate)?data.voiceRate:1};
    }catch{
      blocked=true;id('fail').hidden=false;
      return blank;
    }
  }
  function page(name){if(tabs.includes(name))pageName=name;if(view)save()}
  function notice(){
    id('cloud').dataset.warning=warning?'yes':'no';id('fail').hidden=!warning;
    id('stateLabel').textContent=warning?'尚未保存，请先备份':'已保存到本机';
    if(warning)id('syncDetail').textContent='当前浏览器无法写入本机记录。请复制进度码或导出文件，离开后可能丢失进度。';
    else id('syncDetail').textContent='只有这个浏览器能看到这些记录。微信和系统浏览器各自保存，换设备或清理缓存前请先备份。';
  }
  function save(){
    if(!view)return;
    const data=view();
    try{
      if(blocked)throw Error('Storage unavailable');
      localStorage.setItem(key,JSON.stringify({page:pageName,theme:data.theme,voiceRate:data.voiceRate,progress:clean(data)}));
      warning=false;
    }catch{warning=true}
    notice();
  }
  function count(data,compact=false){
    const days=Object.values(data.done||{}).filter(Boolean).length;
    const answers=Object.values(data.diag||{}).reduce((v,entry)=>v+Object.keys(entry.a||{}).length,0);
    return days+' 天完成 · '+answers+' 道已答 · '+(data.notebook||[]).length+' 个生词'+(compact?'':' · '+data.cards.length+' 张词卡');
  }
  function bundle(){return {format:'cet6-90-v1',time:Date.now(),progress:clean(view())}}
  // Leave unchanged built-in cards out of clipboard transfers. Their original order is restored from the receiving device.
  function compact(){
    const doc=bundle(),p=doc.progress;
    if(!p.counter)delete p.counter;
    p.cards=p.cards.filter(c=>!same(c,baseCards.get(cardKey(c))));
    for(const k of Object.keys(p.diag||{}))if(!p.diag[k].finished&&!p.diag[k].initial&&!p.diag[k].p&&!Object.keys(p.diag[k].a).length)delete p.diag[k];
    return 'CET6.1.'+btoa(unescape(encodeURIComponent(JSON.stringify(p)))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
  }
  function unpack(raw){
    const input=raw.trim();
    if(input.length>7500000)throw Error('Size');
    if(input.startsWith('{')){
      const parsed=JSON.parse(input);
      if(parsed?.format!=='cet6-90-v1')throw Error('Format');
      return parsed.progress;
    }
    const code=input.replace(/\s/g,'');
    if(!code.startsWith('CET6.1.'))throw Error('Format');
    const txt=atob(code.slice(7).replace(/-/g,'+').replace(/_/g,'/'));
    return JSON.parse(decodeURIComponent(escape(txt)));
  }
  function revealCode(code){
    id('codeResult').hidden=false;id('codeResult').open=true;
    id('copyArea').value=code;
    id('copyArea').focus();id('copyArea').select();id('copyArea').setSelectionRange(0,code.length);
    id('shareTip').textContent='如果微信未自动复制，长按下方进度码，选择全选并复制。';
  }
  async function copyCode(){
    const code=compact();id('codeResult').hidden=false;id('codeResult').open=false;id('copyArea').value=code;
    try{await navigator.clipboard.writeText(code);id('shareTip').textContent='已复制。请把进度码妥善保存，或在另一台设备的「备份」面板中粘贴。'}
    catch{revealCode(code)}
  }
  function download(){
    const file=new Blob([JSON.stringify(bundle())],{type:'application/json'});
    const url=URL.createObjectURL(file),a=document.createElement('a');
    a.href=url;a.download='六级日课-'+new Date().toISOString().slice(0,10)+'.json';
    document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),60000);
    id('shareTip').textContent='若微信无法保存文件，请改用「复制进度码」。';
  }
  function resetImport(){archive=null;id('backupFile').value='';id('importInfo').textContent='';id('importChoice').hidden=true}
  function preview(raw){
    resetImport();
    try{
      const chosen=unpack(raw);
      if(!validProgress(chosen))throw Error('Check');
      const next=importInto(view(),chosen);
      if(!validProgress(next))throw Error('Check');
      archive=chosen;
      id('importInfo').textContent='合并后将有 '+count(next)+'。已有作答优先，不同笔记会合并，学过的词卡保留复习进度。';
      id('importChoice').hidden=false;
    }catch{
      id('importInfo').textContent='无法识别。请重新粘贴完整的进度码，或选择练习册导出的 JSON 文件。原有记录未更改。';
    }
    id('importInfo').scrollIntoView({block:'nearest'});
  }
  function previewFile(file){
    resetImport();if(!file)return;
    if(file.size>6000000){id('importInfo').textContent='文件过大。请选择练习册导出的备份。';return}
    const reader=new FileReader();
    reader.onload=()=>preview(String(reader.result));
    reader.onerror=()=>{id('importInfo').textContent='无法读取所选文件。请试试进度码。'};
    reader.readAsText(file,'utf-8');
  }
  function confirm(){
    if(!archive)return;
    const next=importInto(view(),archive);
    if(!validProgress(next)){resetImport();id('importInfo').textContent='合并后的记录过大，原有记录未改动。';return}
    apply(next,pageName);save();resetImport();id('incoming').value='';
    id('syncNumbers').textContent=count(view());
    id('importInfo').textContent=warning?'已合并，当前浏览器无法保存。请复制最新进度码。':'已合并并保存到本机。'+count(view())+'。';
    id('importInfo').scrollIntoView({block:'nearest'});
  }
  function start(read,replace){
    view=read;apply=replace;
    const box=id('account');
    id('cloud').onclick=()=>{id('syncNumbers').textContent=count(view());box.showModal();box.scrollTop=0};
    id('closeAccount').onclick=()=>box.close();
    box.onclick=e=>{if(e.target===box)box.close()};
    box.addEventListener('close',()=>{resetImport();id('incoming').value='';id('copyArea').value='';id('codeResult').hidden=true;id('shareTip').textContent=''});
    id('copyCode').onclick=copyCode;
    id('exportData').onclick=download;
    id('checkCode').onclick=()=>preview(id('incoming').value);
    id('incoming').oninput=resetImport;
    id('importData').onclick=()=>id('backupFile').click();
    id('backupFile').onchange=e=>previewFile(e.target.files?.[0]);
    id('confirmImport').onclick=confirm;id('cancelImport').onclick=resetImport;
    save();
  }
  return {load,save,page,start,initialPage:()=>pageName};
})();
