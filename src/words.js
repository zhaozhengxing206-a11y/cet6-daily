function lexNorm(x){return x.toLowerCase().replace(/[‘’]/g,"'").replace(/\s+/g,' ').trim()}
function lexWords(s){return Array.from(s.matchAll(/[a-zA-Z]+(?:['’][a-zA-Z]+)*(?:-[a-zA-Z]+)*/g))}
function lexKey(line){return lexNorm(line).replace(/^(\d+\. )/,'').replace(/[.?!\s,]+$/,'').replace(/_/g,' ').replace(/\s+/g,' ').trim()}
function phraseMatches(s){return Array.from(s.matchAll(/[a-zA-Z0-9_]+(?:['’\-][a-zA-Z]+)*(?:[ ,\t\d“”‘’…-]+[a-zA-Z0-9_]+(?:['’\-][a-zA-Z]+)*)*[.?!]?/g)).filter(m=>/[a-zA-Z]/.test(m[0]))}


const lexBox=$('definition');
let speaker=null,lit=null,timer=0,lexFocus=null,lexTerm=null,lexOpening=false;
const {dictionary,pairs,examples,gloss,sound}=lexData;
s.notebook??=[];s.voiceRate??=1;
function stopReadout(){
 if(lit){lit.classList.remove('sounding');lit=null}
 if(speaker){if(speaker.pause){speaker.pause();speaker.remove();}else if(window.speechSynthesis)window.speechSynthesis.cancel();speaker=null}
 clearTimeout(timer);
 if($('playerInfo'))$('playerInfo').hidden=true
}
function readerError(){
 stopReadout();const b=lexBox.open?$('dictWarning'):$('playerInfo');if(!b)return;
 b.hidden=false;b.textContent='播放失败，请检查网络或本机英语语音设置。';timer=setTimeout(()=>b.hidden=true,3600)
}
function listenNow(text,b,variant=''){
 const key=variant||lexKey(text);
 if(lit===b&&speaker){stopReadout();return}
 stopClips();
 if(typeof prepare!=='function')return;
 lit=b;lit.classList.add('sounding');
 if(!lexBox.open){$('playerInfo').hidden=false;$('playerInfo').innerHTML='<button type="button" id="halt">■　停止朗读</button>';$('halt').onclick=stopReadout}
 let channel;
 if(Object.hasOwn(sound,key)){
  channel=speaker=mediaButton('./audio/'+sound[key]+'.mp3',s.voiceRate,()=>{if(channel===speaker)stopReadout()},()=>{if(channel===speaker)readerError()});return
 }
 if(window.speechSynthesis?.getVoices){
  const engine=window.speechSynthesis,voice=engine.getVoices().find(v=>v.localService&&/^en[-_]/i.test(v.lang));
  if(voice){
   channel=speaker=new SpeechSynthesisUtterance(text);channel.voice=voice;channel.lang=voice.lang;channel.rate=s.voiceRate;
   channel.onend=()=>{if(channel===speaker)stopReadout()};channel.onerror=()=>{if(channel===speaker)readerError()};engine.speak(channel);return
  }
 }
 readerError()
}
function bindChoiceWord(w,line){
 const key=lexNorm(w),lookup=Object.hasOwn(dictionary,key)?dictionary[key]:null;
 const row=lookup?lookup.slice():['','暂未收录'];
 const text=lexNorm(line);let special='';
 if(key==='read'&&/had never read|finally read|hardly ever read in english before/.test(text)){row[0]='ɹɛd';row[1]='动 · 读过，读了';special='@read-past'}
 if(key==='lead'&&/lead to/.test(text)){row[0]='liːd';special='@lead-verb'}
 if(key==='live'){row[0]='lɪv';special='@live-verb'}
 if(key==='use'&&/make use of/.test(text)){row[0]='juːs';row[1]='名 · 使用，利用';special='@use-noun'}
 if(key==='may'&&w==='May'&&/in may|last may/.test(text)){row[1]='名 · 五月'}
 if(key==='missed'&&text.includes('train'))row[1]='动 · 没赶上，错过';
 if(key==='left'&&text.includes('left time'))row[1]='动 · 留出，预留';
 if(key==='run'&&text.includes('run out'))row[1]='动 · 与 out of 连用，表示用尽';
 if(key==='trips'&&text.includes('path'))row[1]='名 · 通行人次';
 if(key==='used'&&text.includes('used to'))row[0]='juːzd, juːst';
 if(key==='books'&&text.includes('list of books'))row[1]='名 · 书籍';
 let related=examples[key]||examples[row[2]]||[];
 let zh=pairs[lexKey(line)]||'';
 let original=line.trim();
 if(!zh&&related[1]&&lexWords(line).length<=2){original=related[0];zh=related[1]}
 if(!original||lexWords(original).length<=1){original=related[0]||line;zh=related[1]||''}
 let phrase=Object.keys(gloss).filter(p=>p.length>key.length&&p.split(/[^a-z']+/).includes(key)).sort((p,q)=>(text.includes(q)?1000:0)-(text.includes(p)?1000:0)||p.length-q.length)[0];
 if((key.length<=3||/^(with|that|your|this|from|have|will|one|other)$/.test(key))&&phrase&&!text.includes(phrase))phrase=null;
 const usage=row[4]||dictionary[row[2]]?.[4]||'';
 const phraseHelp=phrase?phrase+'　'+gloss[phrase]:'';
 const third=related[0]&&related[1]&&lexKey(related[0])!==lexKey(original)?related:null;
 const note=[usage,phraseHelp].filter(Boolean).join(' ');
 const fixed=Object.hasOwn(gloss,key)&&typeof gloss[key]==='string'?gloss[key]:'';
 const simple=key!=='read'&&fixed&&fixed.length>10?fixed:'';
 return {key,w,row,special,original,zh,third,note,simple,usage,phraseHelp}
}
function isSaved(key){return s.notebook.some(y=>y.key===key)}
function saveWord(){
 const {w,key,row,original,zh,special,note,simple}=lexTerm;
 if(isSaved(key))return;
 if(!row[0]){
  const value=$('myGloss')?.value.trim();if(!value){$('myGloss')?.focus();return}row[1]=value
 }
 const fields=[w,row[1],note||simple||(row[0]?'/'+row[0]+'/':''),original+(zh?'　'+zh:'')];
 s.notebook.unshift({w,key,original,zh,special,meaning:row[1],ipa:row[0],time:Date.now()});
 addRows([fields]);save();
 const btn=$('saveOne');btn.disabled=true;btn.textContent='✓ 已加入生词本';$('lexSaved').textContent='已纳入间隔复习，重复词保留原进度。';
 if(!$('notebook').hidden)listBook()
}
function openWord(w,line,saved=null){
 if(!lexBox.open)lexFocus=document.activeElement;
 stopClips();
 const term=lexTerm=bindChoiceWord(w,line);
 if(saved){term.row[1]=saved.meaning;term.row[0]=saved.ipa;term.original=saved.original;term.zh=saved.zh;term.special=saved.special}
 const {key,row,special,original,zh,usage,phraseHelp,simple,third}=term;
 const already=isSaved(key);
 const label=(t,id)=>'<button id="'+id+'" type="button" class="soundLabel">'+speakerIcon+' '+t+'</button>';
 const title=key==='i'?'I':w;
 const form=row[2]?'<div class="formtag">原形　<b>'+esc(row[2])+'</b>'+(row[3]?'　·　'+esc(row[3]):'')+'</div>':'';
 const context=lexWords(original).length>1?'<div class="lexExample"><div class="row"><b>语境例句</b>'+label('朗读整句','sentenceSound')+'</div><div class="enLine">'+focusTerm(original,w)+'</div>'+(zh?'<p>'+esc(zh)+'</p>':'')+'</div>':'';
 let help=usage||simple;
 if(!help&&!phraseHelp&&lexWords(original).length>1){
  const alt=lexWords(original).map(m=>lexNorm(m[0])).find(t=>dictionary[t]?.[2]===key);
  if(alt)help='例句里的 '+alt+' 是 '+key+' 的'+(dictionary[alt][3]||'变化')+'形式。'
 }
 if(!help&&!phraseHelp&&row[2]&&row[3])help='这里的 '+key+' 是 '+row[2]+' 的'+row[3]+'形式。';
 if(!help&&!phraseHelp)help=relatedTip(key,original)||'读例句时留意这个词在句中的位置和搭配。';
 lexBox.innerHTML='<div class="wordPad"><div class="row"><b class="eyebrow">随手查词</b><button type="button" id="closeWord" aria-label="关闭查词">×</button></div>'+
 '<div class="row wordline"><h2 id="wordTitle">'+esc(title)+'</h2>'+label('听发音','wordSound')+'</div>'+
 (row[0]?'<div class="ipa">美　/'+esc(row[0])+'/</div>':'')+form+
 '<div class="meaningLine">'+esc(row[1])+'</div>'+
 (!row[0]?'<p class="hint">自填词未收录，可以手动补充释义。</p><input id="myGloss" aria-label="中文释义" placeholder="填写中文释义">':'')+
 '<div id="dictWarning" role="status" hidden></div>'+
 '<button class="main w" id="saveOne" '+(already?'disabled':'')+'>'+(already?'✓ 已在生词本':'＋ 加入生词本')+'</button><div class="hint" id="lexSaved" role="status"></div>'+
 (help||phraseHelp?'<div class="usage"><b>用法与搭配</b>'+(help?'<p>'+esc(help)+'</p>':'')+(phraseHelp?'<p>'+esc(phraseHelp)+'</p>':'')+'</div>':'')+context+
 (third?'<details class="lexExtra"><summary>再看一个例句</summary><div class="enLine">'+esc(third[0])+'</div><p>'+esc(third[1])+'</p></details>':'')+'</div>';
 $('closeWord').onclick=()=>lexBox.close();
 $('saveOne').onclick=saveWord;
 $('wordSound').onclick=e=>listenNow(w,e.currentTarget,special);
 $('wordTitle').onclick=()=> $('wordSound').click();
 if($('sentenceSound'))$('sentenceSound').onclick=e=>listenNow(original,e.currentTarget);
 if(!lexBox.open)lexBox.showModal();
 lexBox.scrollTop=0;$('closeWord').focus({preventScroll:true});
 annotate(lexBox)
}
function relatedTip(k,line){
 const tips={
 above:'放在名词后面可以表示“上文提到的”。作介词时放在名词前，表示位置或数值更高。',
 after:'表示时间先后。后面可以接表示时间或事件的名词，也可以接一个有主语和谓语的句子。',
 although:'引出让步从句，意思是“虽然”。主句通常直接写结果，不再加表示“但是”的连词。',
 because:'后面接完整的句子说明原因。若再加 of，后面就接名词、代词或动名词。',
 advice:'“建议”在英语里通常不可数。要说“一条建议”，用表示“一条”的量词来计数。',
 already:'强调动作比预想更早发生，常放在实义动词之前，或助动词与过去分词之间。',
 agree:'后接 on 表示在某件事上达成一致，接 with 可以表示赞同某人的看法，接 to 再加动词原形表示同意做某事。',
 always:'表示动作发生的频率，通常放在实义动词前、系动词 be 后。',
 also:'表示补充信息，通常放在实义动词前、系动词 be 或第一个助动词后。',
 almost:'表示接近某个程度但还没达到。放在 no 前面时，两词合起来表示“几乎没有”。',
 again:'表示动作再发生一次，常放在句末，修饰前面的动作。',
 accept:'常直接接名词作宾语，表示愿意接受某个提议、邀请或条件。',
 assumption:'指推理时当作事实的前提。阅读时可追问，作者默认了什么条件，文中有没有证据？',
 advantage:'表示某事带来的好处时常作可数名词。后接 of 可以说明是哪件事的好处。'
 };
 if(Object.hasOwn(tips,k))return tips[k];
 const parts=lexWords(line).map(m=>lexNorm(m[0]));const i=parts.indexOf(k);
 if(i===-1||parts.length<2)return '';
 const prev=parts[i-1],next=parts[i+1],def=dictionary[k]?.[1]||'';
 if(def.includes('动')&&['can','could','will','would','must','should','may','might','shall'].includes(prev))return '前面的 '+prev+' 是情态动词，后面接动词原形，主语是第三人称单数时也一样。';
 if(def.startsWith('名')&&['a','an'].includes(prev))return '前面的 '+prev+' 表示“一个”。这个词在这里用作单数可数名词。';
 if(def.startsWith('名')&&prev==='the')return '前面的 the 限定了名词的范围。读到这里，先找找上下文具体指的是谁或什么。';
 if(def.startsWith('动')&&['the','a','an','my','your','his','our','their'].includes(next))return '后面的 '+next+' 引出名词短语。把这个动作和它的对象连在一起理解。';
 if(def.startsWith('形')&&dictionary[next]?.[1]?.startsWith('名'))return '这个词放在 '+next+' 前面，描述后面名词的特征。翻译时可先找出名词，再补充特征。';
 if(def.startsWith('副'))return '作副词时，用来补充动作或状态的程度、时间或方式。试着去掉这个词，对比句意的变化。';
 if(def.startsWith('介'))return '作介词时要和后面的成分连起来理解。先找出它后面的名词、代词或动名词。';
 if(def.startsWith('连'))return '读到这个连接词时，先把它连接的两部分分开，再根据词义判断它们的关系。';
 const group=parts.slice(Math.max(0,i-1),i+2).join(' ');
 return '结合原句练习　'+group+'。读完中文后，遮住高亮词，试着按原句的搭配把它补回来。'
}
const speakerIcon='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9h4l5-4v14l-5-4H3zM16 8a6 6 0 0 1 0 8M19 5a10 10 0 0 1 0 14" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/></svg>';
let bookIndex=null,bookFilter='',bookPick=[];
function drawBook(){
 bookIndex=null;
 $('notebook').innerHTML='<div class="box"><div class="row"><h2>我的生词本</h2><button id="practiceSaved" class="main">抽卡自测</button></div><p class="soft gap">点词查释义，点喇叭听原句。收藏的词也会参加「间隔词卡」的每日复习。</p><div class="row"><input type="search" id="searchSaved" aria-label="搜索生词" placeholder="搜英文或中文释义"><span id="bookStats" class="hint"></span></div><div id="bookList"></div></div>';
 $('searchSaved').value=bookFilter;$('searchSaved').oninput=e=>{bookFilter=e.target.value;listBook()};
 $('practiceSaved').onclick=()=>{bookIndex=0;bookReview()};
 listBook()
}
function listBook(){
 if(bookIndex!=null||!$('bookList'))return;
 bookPick=s.notebook.filter(item=>(item.key+' '+item.meaning).includes(lexNorm(bookFilter)));
 $('practiceSaved').disabled=!bookPick.length;$('bookStats').textContent='共 '+s.notebook.length+' 词'+(bookFilter?' · 匹配 '+bookPick.length+' 词':'');
 const box=$('bookList');box.replaceChildren();
 if(!bookPick.length){box.innerHTML='<p class="unit">'+(bookFilter?'没有匹配的词。':'试试点击这个句子里的单词，再点「加入生词本」。')+'</p>'+(bookFilter?'':'<p class="english">The two groups agreed to cooperate.</p>');return}
 bookPick.forEach((item,j)=>{
 const article=document.createElement('article');article.className='savedRow';
 const card=s.cards.find(c=>lexNorm(c.fields[0])===item.key);
 const state=card?.due==null?'待学':card.due<=today()||card.again===today()?'到期复习':'下次复习还剩 '+(card.due-today())+' 天';
 article.innerHTML='<div class="row"><div class="actions"><button class="savedTerm" data-show="'+j+'">'+esc(item.w)+'</button><span class="ipa">'+(item.ipa?'/'+esc(item.ipa)+'/':'')+'</span><button class="soundLabel" aria-label="听单词发音" data-pron="'+j+'">'+speakerIcon+'</button></div><small>'+state+'</small></div><div>'+esc(item.meaning)+'</div>'+
 (item.original&&lexWords(item.original).length>1?'<div class="enLine">'+esc(item.original)+'</div>':'')+
 '<details><summary>复习与管理</summary><p>'+esc(item.zh||'点词可查看用法。')+'</p><button class="mini" data-forget="'+j+'">移出生词本，保留复习卡</button></details>';
 box.append(article)
 })
}
function bookReview(){
 stopReadout();const item=bookPick[bookIndex];
 if(!item||bookIndex===null){drawBook();return}
 $('notebook').innerHTML='<div class="box quizbox center"><div class="row"><button class="plain" id="backBook">返回生词本</button><small>自测 '+(bookIndex+1)+' / '+bookPick.length+'</small></div>'+
 '<div class="vterm"><strong>'+esc(item.w)+'</strong></div><button class="soundLabel" data-pron="'+bookIndex+'">'+speakerIcon+' 听单词发音</button><div class="gap"><button id="peekSaved" class="main">查看释义</button></div>'+
 '<div id="bookAnswer" hidden><p class="ipa">'+(item.ipa?'/'+esc(item.ipa)+'/':'')+'</p><h3>'+esc(item.meaning)+'</h3><p class="enLine">'+esc(item.original)+'</p><p>'+esc(item.zh)+'</p><div class="actions gap" style="justify-content:center"><button id="laterSaved">稍后再练</button><button class="main" id="nextSaved">'+(bookIndex===bookPick.length-1?'完成自测':'下一词')+'</button></div></div><p class="hint">额外自测不改变间隔复习日期。</p></div>';
 $('backBook').onclick=drawBook;$('peekSaved').onclick=()=>{$('peekSaved').hidden=true;$('bookAnswer').hidden=false};
 $('laterSaved').onclick=()=>{bookPick.push(item);bookIndex++;bookReview()};
 $('nextSaved').onclick=()=>{bookIndex++;bookReview()}
}
function tokenize(line,highlight='',reading=true){
 const list=lexWords(line);if(!list.length)return esc(line);
 let pos=0,html='',start=highlight?lexNorm(line).indexOf(lexNorm(highlight)):-1;
 for(const x of list){
  const w=x[0],term=lexNorm(w),i=x.index;
  const hilite=start>=0&&i>=start&&i<start+highlight.length;
  html+=esc(line.slice(pos,i));
  if(i===0&&/^[ABCD]$/.test(w)&&(/^\w　/.test(line)||line.length===1)&&w!=='A')html+=esc(w);
  else html+='<span role="button" tabindex="0" class="lexWord'+(hilite?' isKey':'')+'" data-word="'+esc(w)+'" title="查词 '+esc(w)+'">'+esc(w)+'</span>';
  pos=i+w.length
 }
 html+=esc(line.slice(pos));
 if(reading&&list.length>1)html+='<span role="button" tabindex="0" class="listenLine" aria-label="朗读整句" title="朗读整句">'+speakerIcon+'</span>';
 return '<span class="lexLine" data-line="'+esc(line)+'">'+html+'</span>'
}
function withReaders(raw,highlight='',reading=true){
 let out='',end=0;
 const spans=phraseMatches(raw);
 const ipaParts=Array.from(raw.matchAll(/\/[^\s\/]{1,28}\//g));
 for(const match of spans){
  const p=match[0];
  if(ipaParts.some(ipa=>match.index>ipa.index&&match.index<ipa.index+ipa[0].length))continue;
  if(!p.trim()||p.length===1&&p!=='I'&&p!=='a'&&p!=='A')continue;
  out+=esc(raw.slice(end,match.index))+tokenize(p,highlight,reading);end=match.index+p.length;
 }
 return out+esc(raw.slice(end))
}
function annotate(root){
 if(!root||!root.isConnected)return;
 const skip='input,option,select,textarea,svg,script,style,footer,nav,.lexLine,.ipa,#wordTitle,.ansLetter,.opt i,.optline>b,.statusLine>span:first-child,.savedTerm,.listenLine,#playerInfo,.lexbar,button:not(.opt):not(.answerText)';
 if(root.nodeType===1&&root.closest(skip))return;
 const full='.miniQ,.vterm p,.enLine,.duo [lang=en],.extend [lang=en],.prompt,.prose,.opt>span,.english,#example,#phrase,#alt,.gloss b,.vterm strong';
 const work=[];
 const include=t=>{if(/[a-zA-Z]/.test(t.nodeValue)&&t.parentElement&&!t.parentElement.closest(skip))work.push(t)};
 if(root.nodeType===3)include(root);
 else{const tw=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);let nxt;while((nxt=tw.nextNode()))include(nxt)}
 for(const t of work){
  if(!t.isConnected||!t.parentElement)continue;
  const el=t.parentElement.closest(full);
  let target=t,raw=t.nodeValue,hilite='';
  if(el&&el.querySelector('mark,em')&&!el.querySelector('.lexLine')){
   target=el;raw=el.textContent;hilite=el.querySelector('mark,em').textContent
  }
  if(!raw.trim()||t.parentElement.closest('.lexLine')||/^\s*[A-D]\s*$/.test(raw))continue;
  const fragment=document.createElement('template');
  const reading=!t.parentElement.closest('.lexExample>.enLine,.statusLine,.formtag')&&!(t.parentElement.closest('.usage')&&raw.startsWith('结合原句练习'));
  if(el?.matches('.prose')){
   const split=typeof Intl.Segmenter==='function'?Array.from(new Intl.Segmenter('en',{granularity:'sentence'}).segment(raw),s=>s.segment):raw.replace(/([.!?])(\s+)(?=[A-Z])/g,'$1$2\u0000').split('\u0000');
   fragment.innerHTML=split.map(s=>tokenize(s.trimEnd(),'',reading)+esc(s.slice(s.trimEnd().length))).join('')
  }else if(el&&(/^[a-zA-Z0-9_“'’ .,:!?\-\n\t”]+$/.test(raw))){
   const pre=raw.match(/^\d+\.\s+/)?.[0]||'';
   fragment.innerHTML=esc(pre)+tokenize(raw.slice(pre.length),hilite,reading)
  }else fragment.innerHTML=withReaders(raw,hilite,reading);
  if(!fragment.content.querySelector('.lexLine'))continue;
  if(target.nodeType===1)target.replaceChildren(fragment.content);else target.replaceWith(fragment.content)
 }
}
if(typeof document.createTreeWalker==='function'){
 const main=document.querySelector('main');
 const watcher=new MutationObserver(changes=>{
  const pending=new Set();
  for(const ch of changes)for(let n of ch.addedNodes){
   if(n.nodeType!==1&&n.nodeType!==3||!n.isConnected)continue;
   const el=n.nodeType===1?n:n.parentElement;
   if(!el||el.closest('.lexLine'))continue;
   pending.add(n)
  }
  pending.forEach(annotate)
 });
 watcher.observe(main,{subtree:true,childList:true});
 try{window.speechSynthesis?.getVoices()}catch{}
 $('speed').value=s.voiceRate;
 $('speed').onchange=()=>{s.voiceRate=Number($('speed').value);save();if(speaker&&speaker.pause)speaker.playbackRate=s.voiceRate};
 lexBox.addEventListener('close',()=>{stopReadout();if(lexFocus?.isConnected)lexFocus.focus({preventScroll:true})});
 lexBox.addEventListener('click',e=>{if(e.target===lexBox)lexBox.close()});
 document.addEventListener('play',e=>{if(e.target.matches?.('audio:not(.spoken)'))stopReadout()},true);
 document.addEventListener('keydown',e=>{
  if((e.key===' '||e.key==='Enter')&&e.target.matches('.lexWord,.listenLine')){e.preventDefault();e.target.click()}
  if(e.key==='Escape'&&!lexBox.open)stopReadout()
 },true);
 document.addEventListener('click',e=>{
  const btn=e.target.closest('.lexWord,.listenLine,[data-show],[data-pron],[data-forget]');
  if(!btn)return;
  e.preventDefault();e.stopImmediatePropagation();
  if(btn.classList.contains('lexWord')){
   if(window.getSelection()?.toString().trim()&&!lexBox.open){window.getSelection().removeAllRanges()}
   const line=btn.closest('.lexLine').dataset.line;
   openWord(btn.dataset.word,line)
  }else if(btn.classList.contains('listenLine')){
   listenNow(btn.closest('.lexLine').dataset.line,btn)
  }else if(btn.hasAttribute('data-show')){
   const item=bookPick[btn.dataset.show];openWord(item.w,item.original,item)
  }else if(btn.hasAttribute('data-pron')){
   const item=bookPick[btn.dataset.pron];listenNow(item.w,btn,item.special)
  }else{
   const item=bookPick[btn.dataset.forget];
   s.notebook=s.notebook.filter(v=>v.key!==item.key);save();listBook()
  }
 },true);
 $('say').onclick=e=>{if(cur)listenNow(cur.fields[0],e.currentTarget)};
 annotate(main)
}


