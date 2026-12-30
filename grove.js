// Moonlit river and paper margins. Draw in CSS pixels at a capped frame rate.
(()=>{
 const section=document.body.dataset.page,home=section==='index'
 const hero=document.getElementById('evening'), page=document.getElementById('grove')
 const toggle=document.getElementById('breeze'), reduce=matchMedia('(prefers-reduced-motion: reduce)')
 const river=hero.getContext('2d'), paper=page.getContext('2d')
 if(!river||!paper)return
 toggle.hidden=false
 let paused=reduce.matches,time=0,last=0,frame=0,showRiver=true,showGrove=false
 const {sin,cos,PI}=Math
 const seed=i=>Math.abs(sin(i*52.28+1.13)*4398)%1
 function resize(c){
   const scale=c===page?1:Math.min(devicePixelRatio,1.5)
   c.width=c.clientWidth*scale;c.height=c.clientHeight*scale
   c.getContext('2d').setTransform(scale,0,0,scale,0,0)
 }
 function leaf(c,x,y,a,s,fill){
   c.save();c.translate(x,y);c.rotate(a);c.scale(s,s)
   c.fillStyle=fill;c.beginPath();c.moveTo(0,0)
   c.bezierCurveTo(5,-8,12,-5,20,-1);c.bezierCurveTo(13,0,7,10,0,0);c.fill()
   c.strokeStyle='#fff0b666';c.lineWidth=.62;c.beginPath();c.moveTo(0,0);c.lineTo(16,-1);c.stroke();c.restore()
 }
 function limb(c,x,y,len,angle,depth,k,night){
   const a=angle+sin(time*.82+k)*.055
   const X=x+len*cos(a),Y=y+len*sin(a)
   c.lineCap='round';c.lineWidth=depth*depth*.54+.6;c.strokeStyle=night?'#634029':'#745434'
   c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+len*.56*cos(a+.28),y+len*.56*sin(a+.28),X,Y);c.stroke()
   if(depth){
     limb(c,X,Y,len*.76,a-.43-seed(k)*.3,depth-1,k*2,night)
     limb(c,X,Y,len*.8,a+.28+seed(k+1)*.43,depth-1,k*2+1,night)
   }
   if(depth<2)for(let j=0;j<5;j++){
     const b=k*6+j,f=seed(b)
     leaf(c,x+(X-x)*f,y+(Y-y)*f,a+(j%2?1:-1)*(.5+seed(b+9))+.22*sin(time*1.4+b),.4+seed(b+8)*.68,
       night?['#b46128','#ce873d','#803f20','#ebac51'][j%4]:'#896535')
   }
 }
 function drawPaper(){
   const w=page.clientWidth,h=page.clientHeight,edge=Math.max(w*.05,(w-1120)/2)
   paper.clearRect(0,0,w,h)
   for(let side=0;side<2;side++){
     paper.save();paper.translate(side?w:0,side?h*.33:h*.91);paper.scale(side?-1:1,side?1:-1)
     paper.globalAlpha=home?.19:.13;limb(paper,-26,0,Math.min(135,edge*.42+18),.98,5,side+5,false)
     paper.restore()
   }
   for(let i=0;i<(home?24:9);i++){
     const y=(seed(i)*h+time*(9+i%7))%(h+60)-30
     const x=(.04+seed(i+12)*.91)*edge+12*sin(y*.013+i)
     paper.globalAlpha=.25;leaf(paper,i%2?x:w-x,y,i+time*.46,.45+seed(i)*.5,'#ab6c29')
   }
 }
 function drawRiver(){
   const w=hero.clientWidth,h=hero.clientHeight,mobile=innerWidth<=840
   river.clearRect(0,0,w,h)
   const width=Math.max(w,h*3),height=width/3
   const moonX=.72*width-(width-w)*(mobile?.92:.6),moonY=h*.5-height*.25
   const glow=river.createRadialGradient(moonX,moonY,0,moonX,moonY,height*.31)
   glow.addColorStop(0,'#ffcc73');glow.addColorStop(1,'#ffaa4400')
   river.globalAlpha=.24+.09*sin(time*.92);river.fillStyle=glow;river.fillRect(0,0,w,h)
   river.globalAlpha=mobile?.76:.92
   const margin=Math.max(w*.055,(w-1120)/2)
   const span=mobile?w*.06:Math.min(114,margin*.265)
   limb(river,-18,mobile?24:0,span,.68,span<48?4:5,3,true)
   for(let i=0;i<58;i++){
     const f=seed(i),x=moonX+(seed(i+8)-.5)*height*(.24+f*.28)+6*sin(time+i)
     river.fillStyle='#ffe5a2';river.globalAlpha=.16+.15*sin(time*2.3+i)
     river.fillRect(x,h*.5+height*(.16+.32*f),height*.054*(.55+.45*sin(time+i)),1.3)
   }
   for(let i=0;i<6;i++){
     const x=((time*18+180)%(w*.61+180))-90+w*.32-i*19,y=h*.36+sin(time*.48+i)*6+Math.abs(i-2)*10
     const lift=sin(time*4+i)*6
     river.globalAlpha=.86;river.strokeStyle='#131921';river.lineWidth=1.7;river.beginPath()
     river.moveTo(x-10,y-lift);river.quadraticCurveTo(x-3,y-5,x,y)
     river.quadraticCurveTo(x+4,y-5,x+10,y-lift);river.stroke()
   }
   for(let i=0;i<40;i++){
     let x=w*seed(i)+13*sin(i+time*.53),y=h*seed(i+49)+20*cos(i+time*.64)
     if(!mobile&&x>w*.09&&x<w*.49)continue
     river.globalAlpha=.46+.4*sin(i+time*1.5);river.fillStyle='#ffdf85'
     river.shadowColor='#ffa832';river.shadowBlur=8;river.beginPath();river.arc(x,y,.8+seed(i+7)*1.5,0,2*PI);river.fill()
   }
   river.shadowBlur=0
   for(let i=0;i<16;i++){
     const f=(seed(i)+time*(.038+seed(i+8)*.036))%1
     let x=w*(.58+.44*seed(i+25)-.18*f)+28*sin(i+f*8)
     if(i<4)x=margin*.68*seed(i)+10*sin(i+f*9)
     river.globalAlpha=.89*sin(PI*f)
     leaf(river,x,h*f,time*.85+i,.34+.48*seed(i+7),i%2?'#f3a449':'#dc792c')
   }
   river.globalAlpha=1
 }
 // Match the canvas coordinates to the responsive crop of each illustration.
 let crop,heading
 function measure(){
   if(home)return
   const w=hero.clientWidth,h=hero.clientHeight
   const css=getComputedStyle(hero.parentElement,'::before')
   const span=parseFloat(css.width)||w
   const aspect=section==='saved'?1254/620:section==='poet'?3:1254/303
   const W=Math.max(span,h*aspect),H=W/aspect
   const ratio=s=>(parseFloat(s.split(',').pop())||0)/100
   crop={x:w-span-(parseFloat(css.right)||0)+(span-W)*ratio(css.backgroundPositionX),
     y:(h-H)*ratio(css.backgroundPositionY),W,H}
   const title=hero.parentElement.querySelector('h1')
   if(title){
     const r=title.getBoundingClientRect(),box=hero.getBoundingClientRect()
     heading={x:r.left-box.left,y:r.bottom-box.top}
   }
 }
 function vignette(){
   const c=river,t=time,w=hero.clientWidth,h=hero.clientHeight
   if(!crop)return
   const {x,y,W,H}=crop
   c.clearRect(0,0,w,h);c.save()
   function glow(X,Y,r,color,alpha){
     const g=c.createRadialGradient(X,Y,0,X,Y,r)
     g.addColorStop(0,color);g.addColorStop(1,color+'00')
     c.globalAlpha=alpha;c.fillStyle=g;c.fillRect(X-r,Y-r,2*r,2*r)
   }
   function line(points,color,alpha,size){
     c.globalAlpha=alpha;c.lineWidth=size;c.strokeStyle=color;c.beginPath()
     points.forEach(([a,b],i)=>i?c.lineTo(a,b):c.moveTo(a,b));c.stroke()
   }
   function specks(cx,cy,sx,sy,n){
     for(let i=0;i<n;i++){
       const p=(seed(i)+t*(.035+seed(i+4)*.06))%1
       const X=cx+sx*(seed(i+12)-.5)+8*sin(t+i),Y=cy+sy*(.5-p)
       const a=sin(PI*p)*(.5+.4*cos(t*1.6+i))
       glow(X,Y,6,'#ffc367',a*.62)
       c.globalAlpha=a;c.fillStyle='#fff0b6';c.beginPath();c.arc(X,Y,.5+seed(i+7)*1.25,0,2*PI);c.fill()
     }
   }
   if(section==='contact'){
     for(let i=0;i<5;i++){
       const p=(seed(i+1)+t*.06)%1
       c.globalAlpha=.8*sin(PI*p)
       leaf(c,w*(.22*seed(i+3)+.11*p),p*h,i+sin(t+i),.75,'#b0411b')
     }
     const u=Math.min(1,(t%10)/6)
     line(Array.from({length:100},(_,j)=>{
       const f=u*j/99
       return [w*(.36+.32*f),h*(.86-.09*f+.027*sin(PI*2*f))]
     }),'#45271b',Math.min(1,10-t%10),1.6)
   }
   if(section==='poetry'||section==='books'){
     const boat=section==='poetry',X=x+W*(boat?.737:.73),Y=y+H*(boat?.568:.514)
     const flicker=.65+.12*sin(t*4)+.06*sin(t*9.2)
     glow(X,Y,H*.38,'#ffab33',flicker*.72)
     glow(X+2*sin(t*4),Y,H*.072,'#fff3a4',flicker)
     specks(X,Y-H*.12,W*.25,H*.56,22)
     if(boat)for(let i=0;i<44;i++){
       const f=seed(i+5),a=X+(seed(i)-.5)*H*(.35+f*.7)+7*sin(i+1.7*t)
       const b=y+H*(.78+.215*f)+2*sin(i+t)
       line([[a,b],[a+H*(.04+.035*cos(t*1.8+i)),b]],'#ffce78',.4+.34*sin(t*2.1+i),1.3)
     }
   }
   if(section==='listen'){
     const X=x+W*.72,Y=y+H*.30
     glow(X,Y+H*.31,H*.55,'#ffd98e',.14+.09*sin(.92*t))
     specks(X-28,Y+H*.18,W*.205,H*.84,62)
     for(let i=0;i<3;i++){
       const p=(t*.3+i/3)%1
       c.globalAlpha=.46*sin(PI*p);c.lineWidth=1.25;c.strokeStyle='#ffbd70'
       c.beginPath();c.arc(X,Y,12+p*H*.43,PI*.81,PI*1.19);c.stroke()
     }
   }
   if(section==='instagram'){
     // A lagging wave along the tail follows the kite's roll.
     const X=x+.62*W+sin(t*.55)*W*.032,Y=h*.29+sin(t*.82)*h*.068
     const s=Math.min(w/420,h/165)
     line([[X,Y],[X+w*.12,h*.76]],'#46221b',.6,.7)
     c.translate(X,Y);c.rotate(-.35+.15*sin(t*.75));c.scale(s,s)
     line(Array.from({length:41},(_,i)=>{
       const u=i/40
       return [u*(sin(t*2-u*6)*9-26),14+u*44]
     }),'#842c21',.95,1.55)
     for(const d of [-1,1]){
       c.fillStyle=d<0?'#a92617':'#f3b453';c.globalAlpha=1
       c.beginPath();c.moveTo(0,-11);c.lineTo(10*d,-2);c.lineTo(0,15);c.fill()
       line([[0,-11],[10*d,-2],[0,15]],'#502219',1,.85)
     }
   }
   if(section==='saved'){
     const X=x+.78*W,Y=y+.33*H
     for(let i=0;i<75;i++){
       const a=seed(i)*PI*2+t*.018,r=(.04+seed(i+7)*.52)*H
       const A=X+cos(a)*r,B=Y+sin(a)*r*.48-cos(a)*r*.35
       c.fillStyle='#ffe2ac';c.globalAlpha=.53+.43*sin(i+t*1.3);c.fillRect(A,B,1.6,1.6)
     }
     for(let i=0;i<saved.size;i++){
       const a=i*2.4+t*.025,r=h*(.18+.05*i)
       const X1=X+r*cos(a),Y1=Y+r*.37*sin(a)
       glow(X1,Y1,12,'#ffc667',.85)
       for(const k of [-1,1])line([[X1-3,Y1-3*k],[X1+3,Y1+3*k]],'#fff8df',.98,1.6)
     }
   }
   if(section==='notebook'&&heading){
     const f=Math.min(1,(t%13)/3.4)
     line(Array.from({length:75},(_,j)=>{
       const u=j*f/74
       return [heading.x+Math.min(190,w*.38)*u,heading.y+7+2*sin(u*7)]
     }),'#f2be81',.9*Math.min(1,13-t%13),1.7)
     specks(w*.79,h*.45,w*.27,h*.86,15)
   }
   if(section==='poet'){
     specks(x+W*.72,h*.52,W*.24,h*.67,16)
     for(let i=0;i<12;i++){
       const p=(seed(i)+t*(.047+.052*seed(i+4)))%1
       c.globalAlpha=sin(p*PI)
       leaf(c,x+W*(.66+.31*seed(i+2)-.15*p)+15*sin(i+p*9),p*h,i+t*.74,.68,'#f49949')
     }
   }
   c.restore()
 }

 let lastPaper=-1
 function paint(force=true){
   if(showRiver){if(home)drawRiver();else vignette()}
   if(showGrove && (force || time-lastPaper>=.095)){drawPaper();lastPaper=time}
 }
 function tick(now){
   if(now-last>=(showRiver?(home?40:50):100)){time+=Math.min(150,now-last)/1000;last=now;paint(false)}
   frame=requestAnimationFrame(tick)
 }
 function sync(){
   cancelAnimationFrame(frame)
   toggle.textContent=paused?'▷':'Ⅱ'
   toggle.setAttribute('aria-label',paused?'Play scenery':'Pause scenery')
   paint()
   if(!paused&&!document.hidden)frame=requestAnimationFrame(tick)
 }
 toggle.onclick=()=>{paused=!paused;sync()}
 reduce.onchange=()=>{paused=reduce.matches;sync()}
 document.addEventListener('visibilitychange',sync)
 new ResizeObserver(()=>{resize(hero);resize(page);measure();paint()}).observe(hero)
 new IntersectionObserver(([entry])=>{showRiver=entry.isIntersecting;paint()}).observe(hero)
 const check=()=>{showGrove=hero.getBoundingClientRect().bottom<innerHeight;if(showGrove&&paused)drawPaper()}
 addEventListener('scroll',check,{passive:true})
 addEventListener('resize',()=>{resize(page);measure();check();paint()})
 if(!home){
   document.fonts.ready.then(()=>{measure();paint()})
   if(section==='saved')new MutationObserver(()=>paint()).observe(document.getElementById('grid'),{childList:true})
 }
 check();sync()
})()
