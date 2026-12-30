// Moonlit river and paper margins. Draw in CSS pixels at a capped frame rate.
(()=>{
 const hero=document.getElementById('evening'), page=document.getElementById('grove')
 const toggle=document.getElementById('breeze'), reduce=matchMedia('(prefers-reduced-motion: reduce)')
 const river=hero.getContext('2d'), paper=page.getContext('2d')
 if(!river||!paper)return
 let paused=reduce.matches,time=0,last=0,frame=0,showRiver=true,showGrove=false
 const {sin,cos,PI}=Math
 const seed=i=>Math.abs(sin(i*52.28+1.13)*4398)%1
 function resize(c){
   const scale=Math.min(devicePixelRatio,1.5)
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
     paper.globalAlpha=.19;limb(paper,-26,0,Math.min(135,edge*.42+18),.98,5,side+5,false)
     paper.restore()
   }
   for(let i=0;i<24;i++){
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
 function paint(){if(showRiver)drawRiver();if(showGrove)drawPaper()}
 function tick(now){
   if(now-last>=40){time+=Math.min(80,now-last)/1000;last=now;paint()}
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
 new ResizeObserver(()=>{resize(hero);resize(page);paint()}).observe(hero)
 new IntersectionObserver(([entry])=>{showRiver=entry.isIntersecting;paint()}).observe(hero)
 const check=()=>{showGrove=hero.getBoundingClientRect().bottom<innerHeight;if(showGrove&&paused)drawPaper()}
 addEventListener('scroll',check,{passive:true})
 addEventListener('resize',()=>{resize(page);check();paint()})
 check();sync()
})()
