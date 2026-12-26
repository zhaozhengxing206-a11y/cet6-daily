
const $=id=>document.getElementById(id);
const seeds=`
reduce costs|降低成本|cut expenses|The factory switched to solar power to reduce costs.
save time|节省时间|spend less time on a task|Students can save time by planning their essays.
make progress|取得进步|move closer to a goal|Short daily sessions helped me make progress.
solve a problem|解决问题|find a solution to a problem|A team can often solve a problem faster than one person.
provide support|提供帮助|offer help|Local volunteers provide support for new parents.
take action|采取行动|do something about a situation|The city must take action to protect its rivers.
improve access to|让人更容易获得或使用|make it easier to obtain or use|Mobile clinics improve access to medical care.
meet the needs of|满足……的需求|provide what someone needs|The library extended its hours to meet the needs of students.
play a role in|在……中发挥作用|have a part in|Sleep may play a role in memory formation.
make use of|利用|use|Students can make use of the free study rooms.
put off a meeting|推迟会议|postpone a meeting|We had to put off a meeting because our manager was ill.
turn down an offer|拒绝提议或邀请|reject an offer|It was hard to turn down an offer from my dream company.
sign up for|报名参加|register for|You can sign up for the course online.
run out of|用完|use up all of|We might run out of paper before lunch.
catch up on|补做之前落下的事|get up to date with|I spent the weekend trying to catch up on my reading.
bring up an issue|提出一个问题|raise a matter for discussion|May I bring up an issue about the work schedule?
figure out|弄明白|work out|I couldn't figure out why the printer kept stopping.
look into|调查|investigate|The airline promised to look into the complaint.
cut down on|减少用量或次数|reduce the amount or frequency of|I'm trying to cut down on coffee.
rule out|排除……的可能性|exclude as a possibility|The police could not rule out human error.
be aware of|意识到|know about|Drivers need to be aware of the risks of fatigue.
have difficulty with|在……方面有困难|struggle with|Some students have difficulty with unfamiliar accents.
be responsible for|负责|be in charge of|A new team will be responsible for staff training.
lead to|导致|result in|Poor planning can lead to unnecessary delays.
result from|由……引起|be caused by|These errors often result from a lack of sleep.
depend on|取决于|be determined by|The final price will depend on the size of the order.
benefit from|从……中受益|gain an advantage from|Small businesses could benefit from lower rents.
prevent delays|防止延误|keep delays from happening|Regular safety checks can help prevent delays.
a rise in|……的增长|an increase in|The town saw a rise in tourism last year.
in the long run|从长远来看|over a long period of time|Better insulation will save money in the long run.
in contrast to|与……形成对比|unlike|The south stayed dry in contrast to the rainy north.
on average|平均而言|as a mean value|The buses arrive ten minutes late on average.
at the expense of|以牺牲……为代价|at the cost of|Speed should never come at the expense of safety.
make up the majority of|占……的大多数|form more than half of|Local residents make up the majority of visitors.
account for|占……的比例|represent a share of|Housing costs account for a third of my monthly spending.
be linked to|与……有关|be associated with|The decline in sales may be linked to higher prices.
contribute to|促成，是……的原因之一|be one factor behind|Several factors contribute to the shortage of nurses.
be exposed to|接触到|come into contact with|Workers may be exposed to harmful chemicals.
take into account|将……考虑在内|consider|What factors should we take into account when choosing a school?
weigh the benefits against the risks|权衡好处与风险|compare the potential gains with the risks|Investors should weigh the benefits against the risks.
pose a threat to|对……构成威胁|endanger|Rising temperatures pose a threat to coral reefs.
raise concerns about|引发对……的担忧|cause people to worry about|The findings raise concerns about water quality.
tackle the root cause of|着手解决……的根本原因|address the underlying cause of|The new policy aims to tackle the root cause of food waste.
bridge the gap between|缩小……之间的差距|narrow the difference between|Internships can bridge the gap between theory and practice.
keep pace with|跟上……的变化或发展|keep up with|Training programs must keep pace with changes in technology.
place a strain on|给……造成压力|put pressure on|Rapid population growth can place a strain on public services.
shed light on|有助于解释或理解|help explain|The study may shed light on how children learn languages.
cast doubt on|使人对……产生怀疑|call into question|The new figures cast doubt on the earlier estimate.
be attributed to|被归因于|be explained as the result of|Part of the decline can be attributed to rising rents.
outweigh the benefits|弊大于利，超过带来的好处|be greater than the advantages|For some commuters, the costs of driving outweigh the benefits.`.trim().split('\n').map(s=>s.split('|'));
const lang='看到短语，先说出意思，再核对。先复习到期卡，有余力再学新搭配，每天起步 10 个。';
const word=(n,only=false)=>[n,only?'复习到期词':'词卡自测',only?'只测旧词，先回想再核对。优先看最近答错的词。':lang];
const wr=[30,'写一篇作文','按真题要求完成。3 分钟列提纲，22 分钟写，5 分钟检查主谓、时态和拼写。'];
const tr=[30,'完成一段翻译','先找每句的主语和动作，拆开长句。不会的词换成能表达同一意思的简单说法，最后检查漏译。'];
const li=[30,'整套听力','用没听过的录音，按原速连续做 25 题。只放一遍，先不查词、不看原文。'];
const re=[40,'整套阅读','先做仔细阅读 20 分钟，再做段落匹配 15 分钟，最后选词填空 5 分钟。记录每部分正确数和用时。'];
const lc='挑 2 道错题或猜对的题。先重听关键句，再看原文查词。合上原文重听，用中文说清谁做了什么。';
const rc='给错题找原文证据，圈出选项如何换了一种说法。写出一个错误选项错在何处。';
const fixw='对照题目和范文，找出观点不清、例子不贴题或语法有误的地方。选两句合上范文重写。';
const fixt='对照原文查漏译、错译，再看参考译文。挑两句盖住答案重译，意思准确即可。';
const judge='看原文也不懂，查影响理解的搭配。原文能懂却听不出，重听对应片段。词都认识却读不懂，找主干、转折和指代。';
const adjust='只比较同类新题。若连续两次同一项明显落后，下周专项日从强项移 5 分钟给弱项。';
const guess='听力 __/25，仔细阅读 __/10，用时 __ 分钟。主要错因是……';
function plan(d){
 const w=Math.floor((d-1)/7)+1, k=(d-1)%7;
 const phase=d<=7?'摸底':d<=28?'恢复基础':d<=56?'限时训练':'分段模拟';
 const item=(title,steps,topic,tip,ph='答对 __/__，用时 __ 分钟。今天最值得重做的一题是……')=>({title,steps,topic,tip,ph,phase});
 if(d===1)return item('测一测现在的听读水平',[li,[20,'两篇仔细阅读','用同一套新卷，独立做完 10 题。到点就停，把猜的题圈出来。'],[10,'核对听读','只查看听力和仔细阅读答案。记下对题数，挑一个错题，试着判断原因。']],'先留出 5 套新卷','准备真题、音频、原文和解析。另选一套做今天的摸底。'+judge,guess);
 if(d===2)return item('补齐阅读，试做翻译',[[15,'段落匹配','继续昨天的卷子。先找题干中的人名、数字、主题词，再回段落核对同义表达。'],[5,'选词填空','先判断空格词性，再看搭配。到点停笔。'],tr,[10,'对答案并记录','记录两组客观题正确数，标出翻译中卡住的表达。']],'记录真实用时','不会的题做好标记。先做完再查词，保留空题和超时信息。','匹配 __/10，填空 __/10，翻译完成情况……');
 if(d===3)return item('检查写作与翻译',[wr,[15,'修改作文',fixw],[15,'重译难句',fixt]],'找出最常犯的错','先看是否写完、切题、意思完整，再看语法。明天复习时重新写出其中一句。','作文是否完成？翻译遗漏了什么？最容易重复的错误是……');
 if(d===4)return item('找出听力失分原因',[[25,'回到错题',lc],[15,'做一小组词卡','挑出真题里反复出现或影响答案的短语，加入词卡。复习昨天改过的一句。'],[20,'换一段新对话','先听一遍做题，再核对原文，挑一句跟读，最后关掉原文听懂它。']],'分清词义与辨音',judge);
 if(d===5)return item('找到阅读中的证据',[word(20),[20,'重做摸底阅读',rc],[20,'试一篇新阅读','先限时 10 分钟答题，再用 10 分钟核对。给最难的一句划出主语、谓语和转折词。']],'把生词放回句子','只查妨碍判断的词。试着用中文说出这一句的意思，再回原文看哪一处支持答案。');
 if(d===6)return item('把词义和声音连起来',[word(20),[20,'听一篇短文',lc],[20,'做一组段落匹配','15 分钟做题，5 分钟核对。圈出一组题干与段落中的同义替换。']],'做一次换说法练习','例句 The factory aims to reduce costs. 如果选项写 The factory wants to cut expenses，意思一致。');
 if(d===7)return item('定下周的训练重点',[word(15,true),[20,'重听并重读','不用原文听本周最难的两句，再重做两道阅读错题。说出答案依据。'],[15,'写译重做','不看参考答案，重写本周改过的一段作文和两句翻译。'],[10,'选出主要短板','回顾记录，统计词义、辨音、句意和定位各造成几道错题。']],'下一周只改一件事',judge,'主要错因……下周我会多做……');
 if(d<=56){
  if(k<4){
   const type=['长对话','听力篇章','讲话或报道','讲座'][k],target=['说话人的目的和最终决定','转折之后的重点','原因和结果','观点与例子之间的关系'][k];
   const read=k===1?'段落匹配':k===3?'选词填空与错题':'仔细阅读';
   const detail=k===1?'15 分钟限时做题，剩下时间核对。给难题标出题干和原文的同义表达。':k===3?'5 分钟做一组选词填空，5 分钟核对词性和搭配。余下时间重做本周最难的阅读错题。':'用一篇新题，'+(d<=28?'12':'10')+' 分钟完成，剩下时间复盘。'+rc;
   return item(type+'与'+read,[word(d<=28?20:15),[20,'听一段'+type,'先连续听一遍做题，留意'+target+'。'+lc],[d<=28?20:25,read,detail]],'第 '+w+' 周 · 专项练习',d<=28?judge:'先计时再查词。'+adjust);
  }
  if(k===4)return (w%2===0)?item('听力限时检测',[word(10,true),li,[20,'核对听力',lc]],'记录初听结果','将前 15 题和后 10 题分开记录，看看较长的材料是否最容易丢分。','前 15 题 __/15，后 10 题 __/10。主要失分点……'):item('阅读限时检测',[word(10,true),re,[10,'定位错题',rc]],'保留完整阅读时间',adjust,'仔细阅读 __/10，匹配 __/10，填空 __/10。超时位置……');
  if(k===5)return item('限时作文',[word(15,true),wr,[15,'修改并重写',fixw]],'用上两个学过的搭配','从这周的词卡里挑两个贴题的短语，用简单句把观点、理由和例子说清楚。','写完了吗？最需要重写的一句……');
  return item('翻译与周复盘',[[15,'抽测旧词','从至少一周前学过的词中抽 20 个，盖住释义自测，不足 20 个就测已有的。'],tr,[15,'修改与下周安排',fixt+' 记下下周重点。']],'用记忆效果调整新词量','抽测 20 个答对不到 16 个，下周每天新词减到 5 个。'+adjust,'旧词 __/20，翻译完成情况……下周调整……');
 }
 const prefix='第 '+(w-8)+' 套 · ';
 const topic='本套使用未做过的真题',tip='同一套卷分 3 天完成。只核对已经做过的部分，避免提前看到下一天的答案。';
 if(k===0)return item(prefix+'作文和听力',[wr,li],topic,tip,'记下试卷编号，作文是否完成。明天再核对听力。');
 if(k===1)return item(prefix+'阅读',[re,[10,'核对两天的客观题','记录听力和阅读各部分答对数，标记猜对的题。'],word(10,true)],topic,tip,guess+' 匹配 __/10，填空 __/10。');
 if(k===2)return item(prefix+'翻译与修改',[tr,[20,'检查写译','各用 10 分钟核对作文和翻译。圈出跑题、漏译或结构错误，各重写一句。'],word(10,true)],'确认能按时写完','写译分别记下是否完成、是否切题或完整、最需要改进的一处。','写译完成情况……最想改好的一句……');
 if(k===3)return item(prefix+'听力复盘',[word(15,true),[30,'听力错题',lc+' 再选一道长材料题，找出原文和选项的对应关系。'],[15,'用新材料验证','换一段同类材料，一遍作答并核对。']],'答对也要能说明理由',judge);
 if(k===4)return item(prefix+'阅读复盘',[word(15,true),[25,'仔细阅读',rc],[20,'匹配和填空','重做薄弱题，归纳两组替换表达和一个固定搭配。']],'分清词汇问题和推理问题',judge);
 if(d===90)return item('比较起点和最近两套',[[15,'抽查旧词','抽取 20 个一周前学的短语，分别尝试英译中和中译英。'],[25,'重做高频错题','重听最难的一段，重做一道阅读，再重写两个写译难句。'],[20,'总结变化','对照第 1 天和最后两套的听力、仔细阅读、用时与写译完成情况。确定下一步优先项。']],'怎样判断进步','比较多套新卷的稳定表现。分段模拟不能验证整场耐力，答对题数也不能直接换算成六级成绩。','起点……最近两套……最稳定的进步……下一步……');
 if(k===5)return item('用新题检验薄弱项',[word(15,true),[30,'专项复测','选一个最常出错的题型，换新材料限时完成并核对答案。'],[15,'写译改写','不看答案重写本套卷中最不满意的几句，检查本周重复的错误。']],'避免背住答案',adjust);
 return item('检查这一周的变化',[[15,'抽测 20 个旧词','选一周前学过的词，听或看英文，说出含义。'],[25,'重做错题','重听两段关键句，重读两处证据，说明当时为什么选错。'],[20,'整理复盘记录','比较最近的两次结果。把最常错的表达放进两句新的英文中。']],'只跟自己的新题成绩比',adjust,'本周错因……本套与上次的变化……');
}

let s=Diary.load({done:{},notes:{},cards:seeds.map(fields=>({fields})),cap:10});
function save(){ Diary.save(s); }
const all=Array.from({length:90},(_,i)=>i+1);
let day=all.find(i=>!s.done[i])||90;
function show(n){
 day=+n;const t=plan(day);
 $('jump').value=day;$('prev').disabled=day===1;$('next').disabled=day===90;
 $('headline').textContent=t.title;$('phase').textContent=t.phase;
 $('steps').innerHTML=t.steps.map(([mins,title,desc])=>'<div class="step"><b>'+mins+'<small>分</small></b><div><h3>'+title+'</h3><p>'+desc+'</p></div></div>').join('');
 $('focus').textContent=t.topic;$('guide').textContent=t.tip;$('note').value=s.notes[day]||'';$('note').placeholder=t.ph;
 $('done').textContent=s.done[day]?'已完成 · 点击撤销':'标记本日完成';
 const count=all.filter(i=>s.done[i]).length;
 $('meter').value=count;$('progress').textContent='已完成 '+count+' / 90 天';
}
all.forEach(i=>$('jump').add(new Option('第 '+i+' 天',i)));
$('jump').onchange=e=>show(e.target.value);
$('prev').onclick=()=>show(day-1);$('next').onclick=()=>show(day+1);
$('resume').onclick=()=>show(all.find(i=>!s.done[i])||90);
$('done').onclick=()=>{s.done[day]=!s.done[day];save();show(day)};
$('note').oninput=e=>{s.notes[day]=e.target.value;save()};
function log(){
 const box=$('history');box.replaceChildren();
 for(const i of all.filter(i=>s.notes[i]||s.done[i]).reverse()){
  const row=document.createElement('article'),btn=document.createElement('button'),txt=document.createElement('p');
  btn.textContent='第 '+i+' 天 · '+plan(i).title+(s.done[i]?'  ✓':'');btn.onclick=()=>{show(i);panel('plan')};
  txt.textContent=s.notes[i]||'已完成，暂无笔记。';row.append(btn,txt);box.append(row);
 }
 if(!box.childElementCount)box.textContent='还没有记录。请在每日计划中写下今天的结果。';
}
function panel(id){
 document.querySelectorAll('[data-panel]').forEach(b=>{if(b.dataset.panel===id)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current')});
 Diary.page(id);
 stopAudio();['plan','cards','log','assess','learn','notebook'].forEach(name=>$(name).hidden=name!==id);
 document.querySelectorAll('[data-panel]').forEach(b=>b.classList.toggle('active',b.dataset.panel===id));
 if(id==='notebook')drawBook();if(id==='assess')drawTest();if(id==='learn')lesson();if(id==='cards')render();if(id==='log')log();window.scrollTo(0,0)
}
document.querySelectorAll('[data-panel],[data-open]').forEach(b=>b.onclick=()=>panel(b.dataset.panel||b.dataset.open));
function today(){const now=new Date();return Date.UTC(now.getFullYear(),now.getMonth(),now.getDate())/86400000}
let cur,repeat,quiz=null,right=0,wrong=[],total=0;
function sample(t){
 const pool=s.cards.filter(c=>c.first<=t-7);
 for(let i=pool.length-1;i>0;i--){
  const j=Math.floor(Math.random()*(i+1));[pool[i],pool[j]]=[pool[j],pool[i]];
 }
 return pool.slice(0,20)
}
$('quiz').onclick=()=>{
 if(quiz){quiz=null;$('result').textContent='已退出抽测，复习进度保持不变。';render();return}
 const pick=sample(today());
 if(!pick.length){$('result').textContent='还没有学满 7 天的词。学完第一张卡满 7 天后再来。';return}
 quiz=pick;total=pick.length;right=0;wrong=[];
 $('result').textContent='请先作答再翻面，眼熟或靠猜的都算没想起。';render()
};
function queue(t){
 const due=s.cards.filter(c=>c.due<=t).sort((a,b)=>a.due-b.due);
 const fresh=s.cards.filter(c=>c.first===undefined);
 const used=s.cards.filter(c=>c.first===t).length;
 const again=s.cards.filter(c=>c.again===t);
 const waiting=due.concat(fresh.slice(0,Math.max(0,s.cap-used)));
 return {used,again,waiting,due,fresh};
}
function render(){stopAudio();$('sayMsg').textContent="";
 const t=today(),{used,again,waiting,due,fresh}=queue(t);
 repeat=!!again.length&&(!waiting.length||again[0].after<=(s.counter||0));cur=repeat?again[0]:waiting[0];
 const rev=$('mode').value==='zh';
 $('count').textContent='到期 '+due.length+' · 重试 '+again.length+' · 今日新学 '+used;
 $('stats').textContent='词库 '+s.cards.length+' 张　已学 '+(s.cards.length-fresh.length)+' 张　待学 '+fresh.length+' 张';
 $('back').hidden=true;$('flip').hidden=!cur;
 $('state').textContent=repeat?'再试一次':!cur?'本轮结束':cur.due?'到期复习':'新搭配';
 $('quiz').textContent=quiz?'退出本次抽测':'抽测一周前学过的词';
 $('mode').disabled=!!quiz;$('add').disabled=!!quiz;$('cap').disabled=!!quiz;
 if(quiz){cur=quiz[0];$('count').textContent='抽测进度 '+(total-quiz.length+1)+' / '+total;$('state').textContent='一周抽测';$('flip').hidden=false}
 $('phrase').textContent=cur?cur.fields[rev?1:0]:'今天的词卡练完了';
 $('cue').textContent=cur?(rev?'先试着说出英文搭配。':'先说出中文意思，想得到的话再说一个英文近义表达。'):(fresh.length?'明天再来复习。':'可以加入今天读到或听到的新搭配。');
 $('say').hidden=!cur||rev;if(cur){$('meaning').textContent=cur.fields[rev?0:1];$('alt').textContent=cur.fields[2]||'';$('example').textContent=cur.fields[3]||''}
}
function score(c,ok,t,retry){
 s.counter=(s.counter||0)+1;
 if(c.first===undefined)c.first=t;
 if(!ok){c.level=0;c.due=t+1;c.again=retry?null:t;c.after=s.counter+3}
 else{c.due=t+([1,2,4,7,16][c.level||0]||30);c.level=(c.level||0)+1;c.again=null}
}
function grade(ok){
 if(!cur||$('back').hidden)return;
 if(quiz){
  if(ok)right++;else wrong.push(cur.fields[0]);
  quiz.shift();
  if(!quiz.length){
   quiz=null;
   $('result').textContent='本次答对 '+right+' / '+total+'。'+(total<20?'样本不足 20 个，先积累词卡。':right<16?'下周建议每天新学 5 个。':'下周可继续每天新学 10 个。')+(wrong.length?' 建议复习 '+wrong.join('、')+'。':'')+'请将成绩记在每日计划中。';
  }
 }else{score(cur,ok,today(),repeat);save()}
 render()
}
$('flip').onclick=()=>{$('flip').hidden=true;$('cue').textContent='';$('say').hidden=false;$('back').hidden=false};
$('miss').onclick=()=>grade(false);$('hit').onclick=()=>grade(true);
$('mode').onchange=render;$('cap').value=s.cap;
$('cap').onchange=e=>{s.cap=+e.target.value;save();render()};
$('add').onclick=()=>{
 const existing=new Set(s.cards.map(c=>c.fields[0].toLowerCase()));let rows=[],bad=[];
 for(const line of $('custom').value.trim().split('\n')){
  if(!line.trim())continue;
  const f=line.split(/[|｜]/).map(x=>x.trim());
  if(!f[0]||!f[1]||f.length>4||existing.has(f[0].toLowerCase())){bad.push(line);continue}
  existing.add(f[0].toLowerCase());rows.push({fields:f})
 }
 s.cards.unshift(...rows);$('custom').value=bad.join('\n');$('added').textContent='已加入 '+rows.length+' 张。'+(bad.length?'保留的行重复或格式有误。':'');save();render()
};
