/* korean-food | fullbleed + synchronized scroll | v2 */
(() => {
  'use strict';
  const script = document.currentScript;
  const host = document.getElementById('korean-food');
  if (!host || host.dataset.koreanFoodMounted) return;
  host.dataset.koreanFoodMounted = '1';
  const url = new URL('index.html', script.src);
  url.searchParams.set('v', new URL(script.src).searchParams.get('v') || '29');
  const link = document.createElement('a');
  link.href = url.href; link.target = '_blank'; link.rel = 'noopener';
  link.textContent = '비주얼뉴스 새 창에서 보기';
  host.appendChild(link);
  const stage = document.createElement('div');
  Object.assign(stage.style, {position:'relative',width:'100%',background:'#f5f0e5',overflow:'hidden'});
  const frame = document.createElement('iframe');
  frame.title = '세계가 찾는 한식 문 닫는 한식당';
  frame.setAttribute('scrolling','no');
  Object.assign(frame.style,{display:'block',position:'absolute',top:'0',left:'0',width:'100%',border:'0',margin:'0',background:'#f5f0e5'});
  let ready=false, pending=false, height=0, viewport=0, observer;
  function layout(){
    pending=false;
    if(!ready)return;
    const w=document.documentElement.clientWidth;
    for(let el=host.parentElement;el && el!==document.body && el!==document.documentElement;el=el.parentElement){
      const cs=getComputedStyle(el);
      if(cs.overflowX!=='visible'||cs.overflowY!=='visible') el.style.setProperty('overflow','visible','important');
      if(cs.contain.includes('paint')||cs.contain==='strict'||cs.contain==='content') el.style.setProperty('contain','none','important');
      if(cs.clipPath!=='none') el.style.setProperty('clip-path','none','important');
    }
    const props={width:w+'px','max-width':'none','min-width':'0','box-sizing':'border-box',display:'block',position:'relative',padding:'0',border:'0','margin-left':'0px','margin-right':'0px','flex-shrink':'0',overflow:'visible'};
    for(const [k,v] of Object.entries(props))host.style.setProperty(k,v,'important');
    host.style.setProperty('margin-left',(-host.getBoundingClientRect().left)+'px','important');
    stage.style.setProperty('width','100%','important');
    stage.style.setProperty('max-width','none','important');
    frame.style.setProperty('width','100%','important');
    frame.style.setProperty('max-width','none','important');
    const h=window.innerHeight;
    if(viewport!==h){viewport=h;frame.style.height=h+'px';}
    const d=frame.contentDocument;
    if(!d)return;
    const next=Math.max(h,d.documentElement.scrollHeight,d.body.scrollHeight);
    if(next!==height){height=next;stage.style.height=height+'px';}
    const y=Math.max(0,Math.min(height-h,-stage.getBoundingClientRect().top));
    frame.style.transform='translate3d(0,'+y+'px,0)';
    if(Math.abs(frame.contentWindow.scrollY-y)>0.5)frame.contentWindow.scrollTo({top:y,left:0,behavior:'instant'});
    frame.contentWindow.dispatchEvent(new frame.contentWindow.Event('korean-food-scroll'));
  }
  function schedule(){if(!pending){pending=true;requestAnimationFrame(layout);}}
  function fallback(){ready=false;stage.remove();link.hidden=false;host.style.width='';host.style.marginLeft='';host.style.maxWidth='';}
  fetch(url.href,{mode:'cors',credentials:'omit',cache:'no-store'}).then(r=>{if(!r.ok)throw Error('HTTP '+r.status);return r.text();}).then(html=>{
    const parsed=new DOMParser().parseFromString(html,'text/html');
    const base=parsed.createElement('base');base.href=url.href;parsed.head.prepend(base);
    frame.style.height=window.innerHeight+'px';
    stage.style.height=window.innerHeight+'px';
    frame.addEventListener('load',()=>{
      try{
        const d=frame.contentDocument;if(!d||!d.body||!d.querySelector('.entry-run'))throw Error('Document unavailable');
        const style=d.createElement('style');style.textContent='html,body{scrollbar-width:none!important;scroll-behavior:auto!important}html::-webkit-scrollbar,body::-webkit-scrollbar{display:none!important}';d.head.appendChild(style);
        // Forward wheel/touch scrolling to the article, not the embedded viewport.
        frame.contentWindow.addEventListener('wheel',e=>{if(e.ctrlKey)return;e.preventDefault();window.scrollBy(0,e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?viewport:1));},{passive:false});
        let touch=null;
        d.addEventListener('touchstart',e=>{touch=e.touches.length===1?e.touches[0].clientY:null;},{passive:true});
        d.addEventListener('touchmove',e=>{if(touch===null||e.touches.length!==1)return;const y=e.touches[0].clientY;e.preventDefault();window.scrollBy(0,touch-y);touch=y;},{passive:false});
        d.addEventListener('touchend',()=>{touch=null;},{passive:true});
        d.addEventListener('touchcancel',()=>{touch=null;},{passive:true});
        ready=true;link.hidden=true;layout();
        if('ResizeObserver' in window){observer=new ResizeObserver(schedule);observer.observe(d.body);}
        d.fonts?.ready.then(schedule);window.addEventListener('scroll',schedule,{passive:true});window.addEventListener('resize',schedule);schedule();
      }catch(e){fallback();}
    },{once:true});
    frame.srcdoc='<!doctype html>'+parsed.documentElement.outerHTML;
    stage.appendChild(frame);host.appendChild(stage);
  }).catch(fallback);
})();
