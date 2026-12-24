(() => {
 const $=id=>document.getElementById(id);
 const space=$('space'), pet=$('pet'), art=$('art'), still=$('still'), shadow=$('shadow'), pause=$('pause'), bubble=$('bubble');
 const prefs=matchMedia('(prefers-reduced-motion: reduce)'), ctx=art.getContext('2d');
 const base=new Image(), motion=new Image();
 const song=$('song'), music=$('music');
 let playing=false, request=0;
 const beat=.681818181818;
 function syncSong(value){
   playing=value;
   music.setAttribute('aria-pressed',String(value));
   music.title=value?'停止音乐':'听奶蛋唱歌';
   music.setAttribute('aria-label',music.title);
 }
 function stopSong(){
   request++;syncSong(false);song.pause();song.currentTime=0;
   art.style.transform='';bubble.textContent='';
   if(mode==='listen'){mode='idle';began=performance.now();next=began+950;}
 }
 function toggleSong(){
   if(playing){stopSong();return;}
   const id=++request;
   syncSong(true);
   if(ready){act('listen',performance.now());}
   song.play().catch(()=>{
     if(id!==request)return;
     stopSong();
     $('announce').textContent='音乐没有播出来，可以再点一次音符。';
   });
 }
 music.addEventListener('click',toggleSong);
 song.addEventListener('ended',stopSong);
 song.addEventListener('error',()=>{if(playing){stopSong();$('announce').textContent='音乐加载失败。';}});
 const states={idle:[base,0,6,145],wave:[base,1,8,122],jump:[base,2,5,106],listen:[base,3,6,145],winkLeft:[base,4,4,95],winkRight:[base,5,4,95],sleep:[base,6,5,220],coffee:[base,7,6,165],boba:[base,8,6,165],
 walkleft:[motion,0,8,100],walkright:[motion,1,8,100],flylaunch:[motion,2,4,76],fly:[motion,3,8,87],flyland:[motion,4,4,85]};
 const clamp=(v,a,b)=>Math.min(Math.max(v,a),b);
 const mix=(a,b,t)=>a+(b-a)*t;
 const ease=t=>t*t*(3-2*t);
 const pos={x:0,y:0};
 let loaded=0, ready=false, running=!prefs.matches, scenery, last='', face=1, mode='idle', task=null, next=0, began=0, interactive=0, trips=0, raf=0;
 function metrics(){
   const width=space.clientWidth, height=space.clientHeight, pw=pet.offsetWidth, ph=pet.offsetHeight;
   const inset=Math.max(29,pw*.34), top=Math.max(57,ph*.29);
   return {width,height,pw,ph,x0:inset,x1:Math.max(inset,width-inset),y0:top,y1:Math.max(top,height-105-ph*.42)};
 }
 function place(x,y){
   pos.x=x;pos.y=y;
   pet.style.transform='translate3d('+Math.round(x-scenery.pw*.5)+'px,'+Math.round(y-scenery.ph*.5)+'px,0)';
   const gap=Math.max(0,scenery.y1-y);
   shadow.style.transform='translate3d('+Math.round(x)+'px,'+Math.round(scenery.y1+scenery.ph*.36)+'px,0) scale('+(1-gap/Math.max(260,scenery.height)*.55).toFixed(2)+')';
   shadow.style.opacity=(.35*(1-Math.min(.92,gap/Math.max(180,scenery.height*.65)))).toFixed(2);
 }
 function drawListening(seconds){
   const phase=seconds/beat*Math.PI;
   const duration=Number.isFinite(song.duration)?song.duration:33;
   const easeMusic=x=>{x=clamp(x,0,1);return x*x*(3-2*x);};
   const gain=easeMusic(seconds/.22)*easeMusic((duration-seconds)/.37);
   const lean=(Math.cos(phase)+.055*Math.cos(phase*3))*gain;
   const bob=2.8*Math.pow(.5-.5*Math.cos(phase*2),2)*gain;
   ctx.clearRect(0,0,192,208);
   const listenRow=3*208;
   function drawStrip(y,h,x,width){
     const weight=easeMusic((174-y)/133);
     const dx=13.6*lean*weight;
     const py=y+bob*weight;
     const nextY=y+h+bob*easeMusic((174-y-h)/133);
     ctx.drawImage(base,x,listenRow+y,width,h,x+dx,py,width,nextY-py+.12);
   }
   for(let y=0;y<208;y+=2){
     if(y>=80&&y<98){drawStrip(y,2,0,15);drawStrip(y,2,31,161);}
     else drawStrip(y,2,0,192);
   }
   const hits=[0,1,4,5,8,9,12,13,14,16,17,18,20,21,22,24,25,26,27,28,29,32,33,34,35,36,37,38,39,40,41,42,43,44,45,46,47,48,49,50,51,52,53,54,55,56,57,58,59,60,61,62,63,64,65,68,69,72,73,76,77,80,81,82,83,84,88,89,90,91,92];
   ctx.save();
   ctx.font='bold 15px system-ui';
   for(let i=0;i<hits.length;i++){
     const age=seconds-hits[i]*beat*.5;if(age<0||age>=1.04)continue;
     const t=age/1.04, side=i%2===0?-1:1;
     ctx.globalAlpha=Math.min(1,t*12,(1-t)*3)*gain;
     ctx.fillStyle=i%3===0?'#ffe2a1':'#e9d4ff';
     ctx.fillText(i%3===0?'♫':'♪',96+side*(62+t*15)-5,81-t*48+(i%3)*8);
   }
   ctx.restore();
   art.style.transform='';
   last='listening-live';
   pet.dataset.action='listen';
 }

 function frame(name,elapsed){
   const [img,row,count,fps]=states[name];
   let col=Math.floor(elapsed/fps)%count;
   if(name==='idle')col=[0,0,0,0,0,1,2,3,4,5,0,0,0,0,0,0,0,0,0,0,0][Math.floor(elapsed/145)%21];
   if(name==='listen'&&playing&&!prefs.matches){drawListening(song.currentTime);return;}
   const flip=img===motion&&name.startsWith('fly')&&face<0;
   const key=name+col+':'+flip;
   if(key===last)return;
   last=key;
   ctx.clearRect(0,0,192,208);
   ctx.save();
   if(flip){ctx.translate(192,0);ctx.scale(-1,1);}
   ctx.drawImage(img,col*192,row*208,192,208,0,0,192,208);
   ctx.restore();
   pet.dataset.action=name;
 }
 const fit=(x,y)=>({x:clamp(x,scenery.x0,scenery.x1),y:clamp(y,scenery.y0,scenery.y1)});
 function resize(){
   if(!ready)return;
   const before=scenery;
   scenery=metrics();
   const p=before?fit(pos.x/Math.max(1,before.width)*scenery.width,pos.y/Math.max(1,before.height)*scenery.height):fit(scenery.width*.5,scenery.height*.54);
   place(p.x,p.y);task=null;mode='idle';began=performance.now();next=began+(before?1600:1150);frame(mode,0);
 }
 function go(x,y,type,t){
   const end=fit(x,y), d=Math.hypot(end.x-pos.x,end.y-pos.y);
   if(d<14){act('jump',t);return;}
   face=end.x<pos.x?-1:1;
   mode=type==='walk'?(face<0?'walkleft':'walkright'):'flylaunch';
   const duration=type==='walk'?clamp(d/0.15,560,5500):clamp(1120+d*1.9,1500,3450);
   task={type,from:{...pos},end,at:t,duration,lift:Math.min(145,scenery.height*.21)};
   began=t;bubble.textContent='';
 }
 function act(name,t){
   mode=name;task=null;began=t;
   const [,,n,ms]=states[name];
   next=t+n*ms*(name==='listen'||name==='sleep'?2:1)+450;
   bubble.textContent=name==='listen'&&!playing?'♫':'';
   if(!running)frame(name,ms*2);
 }
 function route(t){
   if(mode!=='idle'){mode='idle';began=t;next=t+800;bubble.textContent='';return;}
   const w=scenery.width, h=scenery.height;
   trips++;
   if(trips%4===3){
     const actions=['winkLeft','winkRight','coffee','jump','boba'];
     act(actions[Math.floor(Math.random()*actions.length)],t);
   } else if(trips%4===0&&Math.abs(pos.y-scenery.y1)<10){
     go(w*(pos.x<w*.5?.83:.17),scenery.y1,'walk',t);
   } else {
     const x=pos.x>w*.5?mix(.08,.37,Math.random()):mix(.63,.92,Math.random());
     const y=trips%4===1?Math.max(scenery.y0,h*.36):scenery.y1;
     go(w*x,y,'fly',t);
   }
 }
 function tick(t){
   raf=0;
   if(!running||!ready||document.hidden)return;
   if(playing){
     if(mode!=='listen')act('listen',t);
     frame(mode,t-began);start();return;
   }
   if(task){
     const q=task,u=clamp((t-q.at)/q.duration,0,1);
     if(u>=1){
       place(q.end.x,q.end.y);task=null;
       if(q.type==='fly'){mode='flyland';began=t;next=t+340;}
       else{mode='idle';began=t;next=t+1050;}
     }else{
       const path=q.type==='walk'?u:ease(u);
       const p=fit(mix(q.from.x,q.end.x,path),mix(q.from.y,q.end.y,path)-(q.type==='fly'?Math.sin(Math.PI*u)*q.lift:0));
       place(p.x,p.y);
       if(mode==='flylaunch'&&t-began>304){mode='fly';began=t;}
     }
   }else if(t>next)route(t);
   frame(mode,t-began);
   start();
 }
 function start(){if(running&&ready&&!document.hidden&&!raf)raf=requestAnimationFrame(tick);}
 function syncPause(){
   pause.textContent=running?'Ⅱ':'▶';
   pause.title=running?'暂停奶蛋':'唤醒奶蛋';
   pause.setAttribute('aria-label',pause.title);
   if(!running){cancelAnimationFrame(raf);raf=0;task=null;mode='idle';bubble.textContent='';frame(mode,0);}
   else {mode='idle';began=performance.now();next=began+650;start();}
 }
 const onSheet=()=>{if(++loaded===2&&ctx){ready=true;pause.hidden=false;art.hidden=false;still.hidden=true;resize();start();if(!running)syncPause();}};
 base.onload=onSheet;motion.onload=onSheet;
 base.src='./desktop-idle.webp';motion.src='./desktop-flight.webp';
 pause.addEventListener('click',()=>{if(playing)stopSong();running=!running;syncPause();});
 prefs.addEventListener('change',e=>{if(ready){running=!e.matches;syncPause();}});
 document.addEventListener('visibilitychange',()=>{if(document.hidden){if(playing)stopSong();cancelAnimationFrame(raf);raf=0;task=null;mode='idle';bubble.textContent='';}else if(ready){began=performance.now();next=began+750;start();}});
 window.addEventListener('resize',resize);
 pet.addEventListener('click',()=>{if(!ready||playing)return;const action=['wave','jump','winkLeft','listen'][interactive++%4];if(action==='listen')toggleSong();else act(action,performance.now());});
 space.addEventListener('click',ev=>{if(ready&&running&&!playing&&!pet.contains(ev.target)){const r=space.getBoundingClientRect();go(ev.clientX-r.left,ev.clientY-r.top,'fly',performance.now());}});
 const copy=$('copy'), fallback=$('fallback'), announce=$('announce');
 const prompt='请帮我安装奶蛋桌宠。先判断本机系统。若为 macOS，请告知我 Mac 版尚未开放，敬请期待，不下载或安装预览版。若为 Windows，从 https://dddzzz123-dz.github.io/naidan/ 的 Windows 按钮找到公开 GitHub 发布包。核对仓库 dddzzz123-dz/naidan、版本和 SHA-256（如有），运行前把文件告诉我并等我确认。不需要管理员权限；遇到安全提示就停下说明，不要关闭安全防护或绕过提示。';
 copy.addEventListener('click',async()=>{try{await navigator.clipboard.writeText(prompt);fallback.hidden=true;copy.textContent='已复制';announce.textContent='安装指令已复制';setTimeout(()=>copy.textContent='复制指令给 Agent',1600);}catch{fallback.hidden=false;fallback.value=prompt;fallback.focus();fallback.select();}});
 fetch('https://api.github.com/repos/dddzzz123-dz/naidan/releases/latest',{credentials:'omit'}).then(r=>r.ok?r.json():null).then(r=>{const a=r?.assets?.find(x=>/^Naidan-Setup-v\d+\.\d+\.\d+\.cmd$/i.test(x.name))||r?.assets?.find(x=>/^Naidan-Windows-.*\.exe$/i.test(x.name));if(a?.browser_download_url.startsWith('https://github.com/dddzzz123-dz/naidan/releases/download/')) $('win').href=a.browser_download_url;}).catch(()=>{});
})();