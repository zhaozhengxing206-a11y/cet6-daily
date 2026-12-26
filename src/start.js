(()=>{
  const paths={
    assess:['测评','M8 4h-3v17h14V4h-3 M9 2h6v4H9z M8 11h8m-8 5h5'],
    learn:['听读','M3 14v-2a9 9 0 0 1 18 0v2M3 13h4v8H5a2 2 0 0 1-2-2zM17 13h4v6a2 2 0 0 1-2 2h-2z'],
    plan:['计划','M3 5h18v16H3z M3 10h18M7 3v4m10-4v4m-9 8 3 3 5-5'],
    cards:['词卡','M7 4h14v12H7zM3 8v12h14M11 9h6m-6 3h3'],
    log:['复盘','M3 12a9 9 0 1 0 3-6l-3 3m0-5v5h5m4-2v6l4 2'],
    notebook:['生词本','M5 4a2 2 0 0 1 2-2h12v20H7a2 2 0 0 1-2-2zM5 18h14M10 2v10l2.5-2 2.5 2V2']
  };
  for(const btn of document.querySelectorAll('nav [data-panel]')){
    const [label,path]=paths[btn.dataset.panel], name=btn.textContent;
    btn.setAttribute('aria-label',name);
    btn.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+path+'"/></svg><span class="wideTitle">'+name+'</span><span class="compactTitle">'+label+'</span>';
  }
  const nav=document.querySelector('nav');nav.setAttribute('aria-label','学习模块');
  show(day);
  panel(Diary.initialPage());
  Diary.start(()=>s,(next,section)=>{
    const prefs={theme:s.theme,voiceRate:s.voiceRate};
    quiz=null;active=null;bookFilter='';
    s={...next,...prefs};
    $('cap').value=s.cap;
    show(all.find(i=>!s.done[i])||90);
    panel(section);
  });
  // Media errors can occur when the user opens a new recording without a connection.
  document.addEventListener('error',event=>{
    const a=event.target;
    if(a?.tagName!=='AUDIO'||a.classList.contains('spoken')||!a.hasAttribute('src'))return;
    let hint=a.parentElement?.querySelector('.retryAudio');
    if(!hint){
      hint=document.createElement('button');hint.type='button';hint.className='mini retryAudio';
      hint.textContent='未载入录音，联网后重试';
      hint.onclick=()=>{hint.remove();a.load();a.play().catch(()=>{})};
      a.after(hint);
    }
  },true);
})();
