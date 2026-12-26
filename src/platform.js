// Compatibility for embedded web views. All playback begins inside an explicit tap.
if(!Object.hasOwn)Object.hasOwn=(obj,key)=>Object.prototype.hasOwnProperty.call(obj,key);
if(!String.prototype.matchAll)String.prototype.matchAll=function(re){
  const matches=[];const rx=new RegExp(re.source,re.flags.includes('g')?re.flags:re.flags+'g');
  let m;
  while((m=rx.exec(this))){matches.push(m);if(!m[0])rx.lastIndex++}
  return matches;
};
if(!Array.prototype.flatMap)Array.prototype.flatMap=function(f){return [].concat(...this.map(f))};
if(!Element.prototype.replaceChildren)Element.prototype.replaceChildren=function(...children){this.textContent='';this.append(...children)};
for(const box of document.querySelectorAll('dialog')){
  if(typeof box.showModal==='function')continue;
  box.setAttribute('role','dialog');box.setAttribute('aria-modal','true');
  box.showModal=()=>{
    box.setAttribute('open','');box.open=true;document.body.classList.add('modalOpen');
    const shade=document.createElement('div');shade.className='fallbackShade';box.before(shade);box.shade=shade;
    shade.onclick=()=>box.close();
  };
  box.close=()=>{
    box.removeAttribute('open');box.open=false;box.shade?.remove();document.body.classList.remove('modalOpen');box.dispatchEvent(new Event('close'));
  };
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&box.open)box.close()});
}
function mediaButton(url,rate,done,failure){
  const node=document.createElement('audio');
  node.className='spoken';node.setAttribute('playsinline','');node.setAttribute('webkit-playsinline','');
  node.setAttribute('aria-hidden','true');node.preload='auto';document.body.append(node);
  let settled=false;
  const finish=fn=>{if(settled)return;settled=true;node.remove();fn()};
  node.onended=()=>finish(done);
  node.onerror=()=>finish(failure);
  node.src=url;
  try{
    node.defaultPlaybackRate=rate;node.playbackRate=rate;
  }catch{}
  try{const action=node.play();if(action?.catch)action.catch(()=>finish(failure))}
  catch{setTimeout(()=>finish(failure),0)}
  return node;
}
