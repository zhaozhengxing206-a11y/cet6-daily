function focusTerm(line,target){
 const at=line.toLowerCase().indexOf(target.toLowerCase());
 return at<0?esc(line):esc(line.slice(0,at))+'<mark>'+esc(line.slice(at,at+target.length))+'</mark>'+esc(line.slice(at+target.length))
}
function duo(en,zh,focus=''){
 return '<div class="duo"><div lang="en">'+(focus?focusTerm(en,focus):esc(en))+'</div><div>'+esc(zh)+'</div></div>'
}
function noteRow(label,what,cls=''){
 return '<div class="teach-row '+cls+'"><strong>'+label+'</strong><div>'+what+'</div></div>'
}
function phraseRow(t){
 const sentence=t.en+'  '+t.zh,definition=t.def.split('。')[0];
 return '<div class="gloss"><div class="row"><b lang="en">'+esc(t.phrase)+'</b>'+button('＋ 加入词卡','keep',JSON.stringify([t.phrase,definition,t.def.slice(definition.length+1),sentence]),'mini')+'</div><div>'+esc(t.def)+'</div></div>'
}
function passage(part,audioNo=null){
 return '<details class="studytext"><summary>'+esc(part.title)+(audioNo!==null?' · 重听与':' · ')+'逐句精读（'+part.segments.length+' 句）</summary>'+
 (audioNo!==null?'<div class="audio"><audio playsinline webkit-playsinline controls data-replay="exam'+audioNo+'" aria-label="重听第 '+(audioNo+1)+' 段"></audio></div>':'')+
 '<div class="row"><small>点开句子下方的讲解，查看搭配和结构。</small>'+button('隐藏中文','hidecn','','mini')+'</div>'+
 part.segments.map(t=>'<article class="aligned"><span class="lineno">'+String(t.n).padStart(2,'0')+'</span><div>'+duo(t.en,t.zh)+'<details><summary>词组与语法</summary>'+phraseRow(t)+noteRow('句子结构',esc(t.syntax))+'</details></div></article>').join('')+'</details>'
}
function detailed(q,sel,idx,part,open=false){
 const correct=q.answer,ok=sel===correct,letters='ABCD',v=!!q.ex,info=q.teach,z=q.guide;
 const answer=letters[correct]+'　'+q.options[correct];
 const prompt=v?q.ex:info?info.en:q.q;
 const summary='<span class="statusLine"><span class="'+(ok?'accent':'wrong')+'">第 '+(idx+1)+' 题 · '+(ok?'答对':sel===4?'不确定':'答错')+'</span><span class="ans">答案 '+esc(answer)+'</span></span>'+
 '<span class="miniQ" lang="en">'+focusTerm(prompt,v?q.q:info?q.options[correct]:'')+'</span>';
 let body='<div class="transline">'+esc((info||z).zh)+'</div>';
 if(!ok&&sel!==4)body+='<p class="wrong">你的选择　'+letters[sel]+'　'+esc(q.options[sel])+(z?' · '+esc(z.opts[sel]):'')+'</p>';
 if(info){
  if(v)body+='<div class="row gap"><b class="accent">'+esc(q.q)+'　'+esc(q.options[correct])+'</b>'+button('听发音','say',q.q,'mini')+'</div>';
  else body+=noteRow('选项判断',esc(q.why));
  body+=noteRow('重点词语',esc(info.word))+phraseRow(info)+noteRow(v?'句子结构':'语法与排除',esc(info.syntax))+
    '<div class="extend"><b>换句练习</b><div lang="en">'+esc(info.ex)+'</div><details><summary>先试着翻译，再看译文</summary><p>'+esc(info.cn)+'</p></details></div>'
 }else{
  body+=noteRow('正确选项',esc(z.opts[correct]))+noteRow('题干与用法',esc(z.usage))+
   '<div class="choicesGuide"><details><summary>对照四个选项的中英文</summary>'+z.opts.map((cx,j)=>'<div class="optline"><b class="'+(j===correct?'accent':j===sel?'wrong':'')+'">'+letters[j]+(j===correct?' ✓':j===sel?' ×':'')+'</b><div>'+esc(q.options[j])+'<br>'+esc(cx)+'</div></div>').join('')+'</details></div>'+
   noteRow('答案依据',esc(q.why))+
   z.indices.map(number=>{const t=part.segments[number-1];return '<div class="proof"><b class="accent">原文第 '+number+' 句</b>'+duo(t.en,t.zh)+phraseRow(t)+noteRow('句子结构',esc(t.syntax))+'</div>'}).join('')+noteRow('易错点',esc(z.trap),'pitfall')
 }
 return '<details class="analysisItem" '+(ok?'data-ok ':'')+(open?'open':'')+'><summary>'+summary+'</summary><div class="analysisBody">'+body+'</div></details>'
}
function testRows(k){
 const d=record(k),x=tally(k),onlyWrong=x.correct>0&&x.correct<x.n;
 let rows='',pos=0,first=true;
 for(const [j,part] of T[k].entries()){
 if(part.segments)rows+=passage(part,k==='l'?j:null);
 for(const q of part.items){
   const i=pos++,sel=d.a[i],hide=onlyWrong&&sel===q.answer;
   rows+='<div class="resultPart" '+(hide?'hidden':'')+'>'+detailed(q,sel,i,part,first&&!hide)+'</div>';
   if(!hide)first=false
 }}
 return '<div class="row group"><h3>逐题精讲　'+(x.n-x.correct)+' 题待复习</h3><div class="actions">'+(onlyWrong?button('显示全部题目','all','','mini'):'')+button(x.n-x.correct===1?'全部收起':'全部展开','expand','','mini')+'</div></div><p class="hint">点击题目可展开或收起讲解。'+(k==='l'||k==='r'?'展开逐句精读可查看全文，单题下方可对照选项和原文依据。':'高亮处是本题考点，译文紧跟在英文下面。')+'</p>'+rows
}
function toggleRows(b){
 const rows=Array.from($('assess').querySelectorAll('.resultPart')).filter(x=>x.querySelector('[data-ok]'));
 if(!rows.length)return;
 const hide=!rows[0].hidden;rows.forEach(x=>x.hidden=hide);
 b.textContent=hide?'显示全部题目':'只看错题'
}
function expandRows(b){
 const items=Array.from($('assess').querySelectorAll('.resultPart:not([hidden]) .analysisItem'));
 const open=items.some(x=>!x.open);items.forEach(x=>x.open=open);b.textContent=open?'全部收起':'全部展开'
}
function setExpand(){
 const b=$('assess').querySelector('[data-act="expand"]');
 if(b)b.textContent=$('assess').querySelector('.resultPart:not([hidden]) .analysisItem:not([open])')?'全部展开':'全部收起'
}
document.addEventListener('toggle',e=>{if(e.target.matches?.('.analysisItem'))setExpand()},true);
document.addEventListener('click',e=>{
 const b=e.target.closest('button[data-act]');if(!b)return;
 if(b.dataset.act==='keep'){b.textContent=addRows([JSON.parse(b.dataset.arg)])?'已加入词卡':'词卡中已有';b.disabled=true}
 if(b.dataset.act==='expand')expandRows(b);
 if(b.dataset.act==='hidecn'){const hide=b.closest('.studytext').classList.toggle('maskCN');b.textContent=hide?'显示中文':'隐藏中文'}
});

const byId=$, list=Object.keys(bank.tests), T=bank.tests;
const label={v:'词汇量',g:'语法',r:'阅读',l:'听力'};
const spec={v:'60 题 · 约 8 分钟',g:'8 题 · 约 3 分钟',r:'2 篇 · 约 10 分钟',l:'3 段 · 约 6 分钟'};
const description={v:'从常见词到进阶词',g:'时态与句子结构',r:'定位信息和观点',l:'细节与隐含信息'};
const notes={v:'看例句中的目标词，选出此处的意思。没把握请选“不认识”，尽量别猜。',g:'选择最适合填入空白处的选项。',r:'读完短文后选择答案，可以随时回看原文。',l:'先看题，再播放录音。建议每段只听一遍，必要时可重播。交卷后可以看原文。'};
const pic={v:'<path d="M3 5q5-2 9 1 4-3 9-1v15q-5-2-9 0-4-2-9 0zM12 6v14"/>',g:'<path d="m4 15 12-12 5 5-12 12-6 1zM14 5l5 5M3 21h18"/>',r:'<path d="M5 3h10l4 4v14H5zM14 3v5h5M8 11h8M8 15h8M8 18h5"/>',l:'<path d="M3 14v-2a9 9 0 0 1 18 0v2M3 13h4v7H5a2 2 0 0 1-2-2zM21 13h-4v7h2a2 2 0 0 0 2-2z"/>'};
const colors=['mint','purple','blue','gold'];
const shapes='<svg aria-hidden="true" viewBox="0 0 220 180" fill="none"><circle cx="110" cy="90" r="78" stroke="var(--line)" stroke-dasharray="2 6"/><circle cx="110" cy="90" r="63" stroke="var(--line)"/><circle cx="110" cy="90" r="50" fill="var(--wash)"/><g stroke="var(--mint)" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"><path d="M56 56q28-6 54 11 26-17 54-11v70q-28-6-54 9-26-15-54-9z" fill="var(--card)"/><path d="M110 67v68M71 74q13 0 25 6m-25 9q13 0 25 6m-25 9q13 0 19 3m36-27 20-6m-20 21 20-6m-20 20 10-3"/><path d="M174 30v15m-8-7h16M29 94v12m-6-6h12" stroke="var(--gold)"/></g><circle cx="154" cy="125" r="20" fill="var(--mint)"/><path d="m145 124 6 6 12-12" stroke="var(--on)" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/></svg>';
function esc(x){return String(x??'').replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[m])}
function button(name,act,arg='',cls='',disabled=false){return '<button type="button" class="'+cls+'" data-act="'+act+'" data-arg="'+esc(arg)+'"'+(disabled?' disabled':'')+'>'+name+'</button>'}
function addRows(rows){
 const used=new Set(s.cards.map(c=>c.fields[0].toLowerCase())),added=[];
 for(const f of rows){const a=f[0].toLowerCase();if(!used.has(a)){added.push({fields:f.slice(0,4)});used.add(a)}}
 s.cards.unshift(...added);save();return added.length
}
s.diag??={};s.unit??=0;s.lessons??={};s.theme??='dark';
if(!s.warmV1){s.warmV1=true;addRows(bank.warm)}
function theme(){
 document.documentElement.dataset.theme=s.theme;
 $('theme').textContent=s.theme==='dark'?'☼  浅色':'☾  深色';
 $('theme').setAttribute('aria-label',s.theme==='dark'?'切换到浅色模式':'切换到深色模式')
}
$('theme').onclick=()=>{s.theme=s.theme==='dark'?'light':'dark';theme();save()};
theme();
let audioObj=null,soundURL='';
function stopClips(){if(typeof stopReadout==="function")stopReadout();
 document.querySelectorAll('audio').forEach(a=>{if(!a.paused)a.pause()});
 if(audioObj){audioObj.pause();audioObj=null}
 soundURL=''
 if(window.speechSynthesis?.speaking)window.speechSynthesis.cancel()
}
function stopAudio(){
 stopClips();
 document.querySelectorAll('audio').forEach(a=>{if(a.src.startsWith('blob:'))URL.revokeObjectURL(a.src);a.removeAttribute('src')});
}
function wavURL(id){return './audio/'+clips[id]+'.mp3'}
function player(id,caption){return '<div class="audio"><div class="row"><b>'+esc(caption)+'</b><small>美式合成语音</small></div><audio playsinline webkit-playsinline controls preload="metadata" aria-label="'+esc(caption)+'" data-clip="'+id+'"></audio></div>'}
function prepare(){
 const a=document.querySelector('section:not([hidden]) audio[data-clip]');
 if(a)a.src=wavURL(a.dataset.clip)
}
function pronounce(word,btn){listenNow(word,btn)}
$('say').onclick=()=>{if(cur)pronounce(cur.fields[0],$('say'))};
let active=null;
const questions=k=>T[k].flatMap(x=>x.items);
function record(k){
 return s.diag[k]??={a:{},p:0,finished:false}
}
function tally(k){
 const d=record(k),qs=questions(k);let correct=0,unknown=0,miss=0;
 qs.forEach((q,i)=>{if(d.a[i]===q.answer)correct++;else if(d.a[i]===4)unknown++;else if(d.a[i]!=null)miss++});
 return {correct,unknown,miss,n:qs.length,done:correct+unknown+miss,estimate:Math.round(Math.max(0,correct-miss/3))*100}
}
const vocabNote='<details><summary>怎么理解词汇量估算</summary><p>从 <a href="https://www.wgtn.ac.nz/lals/resources/paul-nations-resources/vocabulary-lists" target="_blank" rel="noopener">Paul Nation 的 BNC/COCA 词族表</a>前六个千词段各取 10 个词，例句和选项为原创。词族把词根相同的相关词形合为一组。只估算这 6,000 个词族中可辨认的部分。有关书面接受性词汇的范围，可参看<a href="https://www.wgtn.ac.nz/lals/resources/paul-nations-resources/vocabulary-tests/the-vocabulary-size-test/Vocabulary-Size-Test-information-and-specifications.pdf" target="_blank" rel="noopener">词汇量测试说明</a>。</p><p>粗估值取（答对数 − 选错数 ÷ 3）× 100，低于零按零计，四舍五入到百位。“不认识”得零，不扣分。此简化算法按四选一随机猜测校正。每组仅 10 题，抽样、语境和猜测都可能让结果相差数百个词族。练习未经标准化校准，分数只用于选择学习起点，不代表全部词汇、口语写作能力、CEFR 等级或六级成绩。</p></details>';
function vocabScore(){
 const a=tally('v');if(a.correct<5||a.estimate===0||a.unknown>40)return '暂不估算词族数';
 return '约 '+a.estimate.toLocaleString('en-US')+' / 6,000 个词族'
}
function bands(){
 const d=record('v'),qs=questions('v');
 return '<div class="unit"><h3>分词频段看表现</h3>'+[1,2,3,4,5,6].map(n=>{
  const pts=qs.filter((q,i)=>q.band===n&&q.answer===d.a[i]).length;
  return '<div class="row mono"><span>第 '+((n-1)*1000+1)+'～'+(n*1000)+' 词族</span><b>'+pts+' / 10</b></div>'
 }).join('')+'<p class="hint">每组只有 10 题。建议先练前两组里没认出的常用词。答对不足 5 题、超过 40 题选了“不认识”或校正后为零时，暂不提供总量估算。</p></div>'
}
function nextStudy(){
 const ready=list.filter(k=>record(k).finished);
 if(!ready.length)return '先从词汇量开始。词义拿不准时，选“不认识”比猜一个更有用。';
 const k=ready.sort((a,b)=>tally(a).correct/tally(a).n-tally(b).correct/tally(b).n)[0];
 const plan={v:'先用 20 分钟复习错词和短语，再各用 20 分钟听、读。',g:'用 15 分钟复习词汇，15 分钟重写错句，听力和阅读各 15 分钟。',r:'用 15 分钟复习词汇，20 分钟听力，25 分钟阅读并标出依据。',l:'用 15 分钟复习词汇，25 分钟听力，20 分钟阅读。'};
 return ready.length<4?'已完成 '+ready.length+' 项。做完其余部分后，再一起看下一周的学习建议。':tally(k).correct/tally(k).n>=.8?'四项正确率都达到八成。下一步用没做过的六级真题练速度，并单独检查写译。':'本次正确率最低的是'+label[k]+'。专项训练日可以先试一周。'+plan[k]+' 各模块难度不同，请用新题复核。'
}
function summary(){
 return list.filter(k=>record(k).finished).map(k=>{const x=tally(k);return label[k]+' '+x.correct+'/'+x.n+(k==='v'?'，不认识 '+x.unknown+'，'+vocabScore():'')}).join('\n')+'\n'+nextStudy()
}
function home(){
 const order=list.filter(k=>!record(k).finished),k=order.find(k=>tally(k).done)||order[0],num=4-order.length;
 let lead=k?(tally(k).done?'继续'+label[k]+'测试':num?'接下来测'+label[k]:'先测你能认出多少词'):'四项摸底已完成';
 return '<div class="box hero">'+shapes+'<div class="heroCopy"><div class="eyebrow">英语摸底　'+num+' / 4 项已完成</div><h2 class="big">'+lead+'</h2><p>'+nextStudy()+'</p><div class="actions">'+(k?button((tally(k).done?'继续':'开始')+label[k]+'测试','test',k,'main'):button('开始听读小课','go','learn','main'))+button('练习常见搭配','warm','','quiet')+'</div></div></div>'+
 '<div class="row group"><h3>分项测试</h3><small>约 27 分钟 · 可分次作答</small></div><div class="tiles">'+list.map((key,j)=>{
  const x=tally(key),end=record(key).finished;
  return '<button class="box tile" data-act="test" data-arg="'+key+'" style="--t:var(--'+colors[j]+')"><span class="row"><span class="chip"><svg viewBox="0 0 24 24" aria-hidden="true">'+pic[key]+'</svg></span><span class="hint">0'+(j+1)+'</span></span><span class="title">'+label[key]+'</span><span class="hint">'+(end&&key==='v'?vocabScore():spec[key])+'</span><span class="action">'+(end?x.correct+' / '+x.n+' · 查看解析':x.done?'继续 · '+x.done+'/'+x.n:description[key])+'</span></button>'}).join('')+'</div>'+
 (num?'<div class="box gap"><div class="row"><h3>我的测评摘要</h3>'+button('复制摘要','copy','','mini')+'</div><textarea readonly id="summary" aria-label="测评摘要" rows="'+(num+2)+'">'+esc(summary())+'</textarea><small id="copyTip">成绩只保存在当前浏览器。点「备份」可把练习进度带到另一台设备。</small></div>':'')+
 '<div class="row box tint gap band"><div><h3>今天的 60 分钟</h3><p>30 分钟摸底，20 分钟跟课，10 分钟复习。今天可以用它替代第 1 天的真题任务。</p></div>'+button('去听读小课 ','go','learn','mini')+'</div>'+vocabNote
}
function choices(q,i,sel,kind){
 const v=kind==='v',course=kind==='u';
 let x=v?'<div class="vterm"><strong>'+q.q+'</strong><p>'+q.ex.replace(new RegExp('\\b'+q.q+'\\b','i'),'<em>$&</em>')+'</p></div>':'<p class="prompt">'+(i+1)+'. '+esc(q.q)+'</p>';
 const line=(text,n,c)=>'<button class="'+c+'" type="button" data-'+(course?'pick':'choice')+'="'+i+'-'+n+'" aria-pressed="'+(sel===n)+'">'+text+'</button>';
 return '<div class="question" id="question'+i+'">'+x+'<div class="options">'+q.options.map((op,n)=>line('<i>'+'ABCD'[n]+'</i><span>'+esc(op)+'</span>',n,'opt')).join('')+'</div>'+(course?'':line(v?'不认识，跳过':'不确定',4,'unknown'))+'</div>'
}
function drawTest(){
 stopAudio();const box=$('assess');
 box.innerHTML=!active?home():record(active).finished?report(active):sheet(active);
 prepare();window.scrollTo(0,0)
}
function start(k){
 active=k;drawTest()
}
function offset(k){return T[k].slice(0,record(k).p).reduce((n,x)=>n+x.items.length,0)}
function sheet(k){
 const d=record(k),p=d.p,unit=T[k][p],a=tally(k),v=k==='v',r=k==='r',last=p===T[k].length-1;
 const markup=unit.items.map((q,i)=>choices(q,offset(k)+i,d.a[offset(k)+i],k)).join('');
 const area=r?'<div class="readgrid gap"><div class="passage"><h3>'+esc(unit.title)+'</h3><p class="prose">'+esc(unit.body)+'</p></div><div>'+markup+'</div></div>':(k==='l'?player('exam'+p,unit.title):'')+markup;
 return '<div class="box '+(r?'':'quizbox')+'"><div class="row">'+button(' 测试首页','home','','plain')+'<small>已答 '+a.done+' / '+a.n+' 题</small></div><div class="bar"><span style="width:'+100*a.done/a.n+'%"></span></div><div class="row"><h2>'+label[k]+'测试</h2><span class="tag">第 '+(p+1)+' / '+T[k].length+(v?' 题':k==='g'?' 组':r?' 篇':' 段')+'</span></div><p class="soft">'+notes[k]+'</p>'+area+
 '<div id="unanswered" class="warn" role="status"></div><div class="row controls">'+button(v?'上一题':'上一组','prev','','',!p)+(v?'<small>选后自动前进</small>':'')+button(last?'提交本项':v?'下一题':'下一组','next','','main')+'</div></div>'
}
function move(delta){
 const d=record(active);
 if(delta>0){
 const miss=T[active][d.p].items.findIndex((q,i)=>d.a[offset(active)+i]==null);
 if(miss>=0){$('unanswered').textContent='请完成本页的每一题。没有把握也可以选择最后一项。';$('question'+(miss+offset(active))).scrollIntoView({block:'center'});return}
 }
 if(d.p+delta===T[active].length){d.finished=true;d.when=new Date().toLocaleDateString();if(d.initial===undefined)d.initial=tally(active).correct}
 else d.p=Math.max(0,d.p+delta);save();drawTest()
}
function misses(){
 const d=record('v');return questions('v').filter((q,i)=>q.answer!==d.a[i]).sort((a,b)=>a.band-b.band).map(q=>[q.q,q.options[q.answer],q.teach.phrase+' · '+q.teach.def,q.ex+'  '+q.teach.zh])
}
function report(k){
 const d=record(k),x=tally(k),v=k==='v',next=list.find(id=>!record(id).finished);
 const scores=v?'<div class="score">'+vocabScore()+'</div><p>在前 6,000 个词族中的书面识别粗估。选对 '+x.correct+'，选错 '+x.miss+'，不认识 '+x.unknown+'。</p><p class="hint">仅供选择练习起点，不等同于完整词汇量。'+(x.correct<5?'有效信息较少，暂时无法可靠估计。':'')+'</p>'+vocabNote:'<div class="score">'+x.correct+' / '+x.n+' 题正确</div><p>'+({g:'先重写错句，再换一个主语或时间词检验自己。',r:'回到短文找证据，分清细节、原因和推断。',l:'打开逐句精读，对照原文重听，再合上文字听一次。'})[k]+'</p>';
 const rows=testRows(k);
 return '<div class="box quizbox"><div class="row">'+button('测试首页','home','','plain')+'<small>'+esc(d.when)+'　首测 '+d.initial+'/'+x.n+'</small></div><h2>'+label[k]+'结果</h2>'+scores+(v?bands():'')+
 '<div class="actions gap">'+(v&&misses().length?button('把 '+misses().length+' 个错词加入词卡','addmiss','','main'):'')+
 (next?button('继续测'+label[next]+' ','test',next,v?'':'main'):button('去听读小课','go','learn','main'))+'</div><p id="status" role="status" class="accent"></p><p class="soft">'+nextStudy()+'</p>'+rows+
 '<details><summary>重新练习这一项</summary><p>会使用同一套题，成绩可能因记住答案而提高。保留首次答对数，覆盖当前作答详情。</p>'+button('确认重新练习','retry',k,'mini')+'</details></div>'
}
function warmPage(){
 return '<div class="box quizbox"><div class="row"><h2>先把这 6 个表达记准</h2><small>热身 · 常见搭配</small></div><p class="soft">先看英文，试着说出每个短语的含义。可以把不熟悉的词加入生词本。</p>'+
 bank.warm.map(f=>'<div class="listword"><div><b class="english">'+esc(f[0])+'</b><p>'+esc(f[1])+'</p><p class="soft">'+esc(f[4])+'</p></div>'+button('听发音','say',f[0],'mini')+'</div>').join('')+
 '<div class="unit"><h3>阅读与造句</h3><p>注意区分时间短语。in the afternoon 指下午，after dinner 指晚饭后。</p><p>翻译试练　我以前很少读英语，但我现在每天读十分钟。</p><textarea id="warmDraft" rows="3" placeholder="先自己用英语写一遍，再对照修改。" aria-label="热身翻译">'+esc(s.draft)+'</textarea><details><summary>看参考答案和用法</summary><p class="english">I hardly ever read in English before, but now I read for ten minutes every day.</p><p>hardly ever 放在实义动词前面，意为“几乎从不”。read in English 表示用英语阅读，read English books 也可以。for ten minutes 表示持续十分钟。every day 是“每天”，everyday 是形容词，如 everyday life。</p><p>也可以写 I rarely used to read in English, but now I read for ten minutes every day.</p></details></div>'+
 '<div class="actions gap">'+button('开始复习词卡','go','cards','main')+button('开始第 1 课','unit','0')+'</div></div>'
}
function lesson(){
 stopAudio();
 const index=s.unit,course=bank.study[index],area=$('learn');
 const bar='<div class="row units gap">'+button('上一课','unit',index-1,'mini',index===-1)+'<select id="which" aria-label="选择听读课"><option value="-1">热身 · 常见搭配</option>'+bank.study.map((x,i)=>'<option value="'+i+'">'+(s.lessons[i]?.complete?'✓ ':'')+'第 '+(i+1)+' 课 · '+esc(x.title)+'</option>').join('')+'</select>'+button('下一课','unit',index+1,'mini',index===6)+'</div>';
 if(index===-1){area.innerHTML=bar+warmPage();$('which').value=index;return}
 const m=s.lessons[index]??={a:{}};
 area.innerHTML=bar+'<div class="layout"><div class="box"><div class="eyebrow">第 '+(index+1)+' 课　/　约 20 分钟</div><h2>'+esc(course.title)+'</h2><p class="soft">先听一遍再答两题。遇到难句可看原文，盖住后再听一次。</p>'+player('study'+index,'01　听短文')+
 '<details id="trans"><summary>展开英文原文</summary><p class="prose">'+esc(course.body)+'</p></details>'+course.items.map((q,i)=>choices(q,i,m.a[i],'u')).join('')+
 button('核对答案','check','','main')+'<div id="feedback" class="gap" role="status"></div></div><aside class="box tint"><h3>02　积累搭配</h3><p>先完成听力，再结合原文复习。</p><details><summary>查看 3 个搭配</summary>'+course.words.map(f=>'<div class="listword"><div><b>'+esc(f[0])+'</b><p>'+esc(f[1])+'</p><p>'+esc(f[3])+'</p></div>'+button('听发音','say',f[0],'mini')+'</div>').join('')+'<div class="gap">'+button('加入间隔词卡','addunit','','mini')+'</div><small id="addtip" role="status"></small></details>'+
 '<hr><h3>03　试着翻译</h3><p>'+esc(course.prompt)+'</p><textarea rows="4" id="translate" aria-label="我的译文" placeholder="用英语写下你的译文，自动保存。">'+esc(m.text)+'</textarea><details><summary>对照参考译文</summary><p class="english">'+esc(course.model)+'</p><p>'+esc(course.note)+'</p></details><hr>'+button(m.complete?'✓ 本课已完成':'标记本课完成','complete','','main w')+
 '<p class="hint">共完成 <span id="studied">'+Object.values(s.lessons).filter(x=>x.complete).length+'</span> / 7 课。完整真题另备。</p></aside></div>';
 $('which').value=index;prepare();if(m.checked)checkLesson()
}
function checkLesson(){
 const m=s.lessons[s.unit],qs=bank.study[s.unit].items,fb=$('feedback');
 if(qs.some((q,i)=>m.a[i]==null)){fb.textContent='请先完成两道题。';return}
 m.checked=true;save();fb.innerHTML=passage(bank.study[s.unit])+qs.map((q,i)=>detailed(q,m.a[i],i,bank.study[s.unit],true)).join('')
}
function unit(n){s.unit=Number(n);save();panel('learn')}
function clickChoice(el,attr){
 const [i,n]=el.dataset[attr].split('-').map(Number);
 if(attr==='choice'){
 const d=record(active);if(d.finished)return;
 d.a[i]=n;save();
 if(active==='v'&&d.p<T.v.length-1){move(1);return}
 $('unanswered').textContent='';const a=tally(active);
 $('assess').querySelector('.bar span').style.width=100*a.done/a.n+'%';
 $('assess').querySelector('.box .row small').textContent='已答 '+a.done+' / '+a.n+' 题';
 }else{
 const m=s.lessons[s.unit];m.a[i]=n;m.checked=false;$('feedback').textContent='';save()
 }
 el.closest('.question').querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',b===el?'true':'false'))
}
document.addEventListener('input',e=>{
 if(e.target.id==='translate'){s.lessons[s.unit].text=e.target.value;save()}
 if(e.target.id==='warmDraft'){s.draft=e.target.value;save()}
});
document.addEventListener('change',e=>{if(e.target.id==='which')unit(e.target.value)});
document.addEventListener('click',async e=>{
 const b=e.target.closest('button');if(!b||b.disabled)return;
 const {act,arg}=b.dataset;
 if(b.dataset.choice){clickChoice(b,'choice');return}
 if(b.dataset.pick){clickChoice(b,'pick');return}
 switch(act){
 case 'test':start(arg);break;
 case 'prev':move(-1);break;
 case 'next':move(1);break;
 case 'go':panel(arg);break;
 case 'home':start(null);break;
 case 'unit':unit(arg);break;
 case 'warm':unit(-1);break;
 case 'check':checkLesson();break;
 case 'addmiss':$('status').textContent='新加入 '+addRows(misses())+' 张词卡，已有的词保持原复习进度。';break;
 case 'addunit':$('addtip').textContent='新增 '+addRows(bank.study[s.unit].words)+' 张，已有的词会自动跳过。';break;
 case 'complete':{let m=s.lessons[s.unit];m.complete=!m.complete;save();b.textContent=m.complete?'✓ 本课已完成':'标记本课完成';$('studied').textContent=Object.values(s.lessons).filter(x=>x.complete).length;break}
 case 'say':pronounce(arg,b);break;
 case 'retry':{const old=record(arg);s.diag[arg]={attempt:Date.now(),p:0,a:{},finished:false,initial:old.initial};save();start(arg);break}
 case 'all':toggleRows(b);setExpand();break;
 case 'copy':{const el=$('summary');try{await navigator.clipboard.writeText(el.value);$('copyTip').textContent='已复制，可以粘贴到对话里。'}catch{el.focus();el.select();$('copyTip').textContent='摘要已选中，请按 Ctrl+C 或使用浏览器复制。'}break}
 }
});
document.addEventListener('toggle',e=>{
 const a=e.target.querySelector?.('audio[data-replay]');if(!a||!e.target.matches('details.studytext'))return;
 if(e.target.open&&!a.src)a.src=wavURL(a.dataset.replay);
 if(!e.target.open)a.pause()
},true);
document.addEventListener('play',e=>{document.querySelectorAll('audio').forEach(a=>{if(a!==e.target)a.pause()})},true);
