(() => {
"use strict";
const canvas=document.getElementById("game"),ctx=canvas.getContext("2d");
const W=960,H=600,field={x:65,y:48,w:830,h:504};
const $=id=>document.getElementById(id);
const keys=new Set(),pressed=new Set();
let state="menu",mode="cpu",time=90,score=[0,0],last=0,goalPause=0,goalText="",stuckTimer=0;
const ball={x:W/2,y:H/2,vx:0,vy:0,r:11};
const players=[];
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const norm=(x,y)=>{const d=Math.hypot(x,y)||1;return [x/d,y/d]};
function makePlayer(x,y,team,num,human){
 return {x,y,vx:0,vy:0,r:20,team,num,human,face:team===0?0:Math.PI,kickCooldown:0};
}
function resetPositions(){
 players.length=0;
 players.push(
  makePlayer(260,300,0,7,true),
  makePlayer(180,190,0,10,false),
  makePlayer(180,410,0,9,false),
  makePlayer(700,300,1,8,mode==="two"),
  makePlayer(780,190,1,11,false),
  makePlayer(780,410,1,6,false)
 );
 ball.x=W/2;ball.y=H/2;ball.vx=ball.vy=0;stuckTimer=0;
}
function setOverlay(title,eyebrow,message,buttons){
 const overlay=$("overlay");overlay.style.display="grid";
 overlay.innerHTML=`<div class="panel"><div class="eyebrow">${eyebrow}</div><h2>${title}</h2><p>${message}</p><div class="actions">${buttons}</div></div>`;
}
function start(m){
 mode=m;score=[0,0];time=90;state="playing";resetPositions();
 $("homeScore").textContent="0";$("awayScore").textContent="0";$("clock").textContent="90";
 $("overlay").style.display="none";last=performance.now();keys.clear();pressed.clear();
}
$("startBtn").onclick=()=>start("cpu");
$("twoBtn").onclick=()=>start("two");
$("pauseBtn").onclick=()=>{
 if(state==="playing"){state="paused";setOverlay("PAUSED","Take a breather","The match is paused.",'<button id="resumeBtn">RESUME</button><button class="secondary" id="pauseRestart">RESTART</button><button class="secondary" id="pauseMenu">MAIN MENU</button>');$("resumeBtn").onclick=resume;$("pauseRestart").onclick=()=>start(mode);$("pauseMenu").onclick=mainMenu;}
 else if(state==="paused")resume();
};
$("restartBtn").onclick=()=>{if(mode)start(mode);};
function resume(){state="playing";$("overlay").style.display="none";last=performance.now();}
function mainMenu(){state="menu";$("overlay").style.display="grid";$("overlay").innerHTML='<div class="panel"><div class="eyebrow">Welcome to the pitch</div><h2>POCKET<br>PITCH</h2><p>A fast little football showdown. Outsmart the keeper, find your angle, and put it in the net.</p><div class="actions"><button id="startBtn">PLAY vs CPU</button><button class="secondary" id="twoBtn">2 PLAYERS</button></div><p style="font-size:11px;margin:18px 0 0">P1: WASD + SPACE · P2: ARROWS + ENTER</p></div>';$("startBtn").onclick=()=>start("cpu");$("twoBtn").onclick=()=>start("two");}
function inputFor(p){
 let x=0,y=0,shoot=false,sprint=false;
 if(p.human&&p.team===0){x=(keys.has("d")?1:0)-(keys.has("a")?1:0);y=(keys.has("s")?1:0)-(keys.has("w")?1:0);shoot=pressed.has(" ");sprint=keys.has("shift");}
 else if(p.human&&p.team===1){x=(keys.has("arrowright")?1:0)-(keys.has("arrowleft")?1:0);y=(keys.has("arrowdown")?1:0)-(keys.has("arrowup")?1:0);shoot=pressed.has("enter");}
 return {x,y,shoot,sprint};
}
function goal(txt){
 $("homeScore").textContent=score[0];$("awayScore").textContent=score[1];
 state="goal";goalPause=1.25;goalText=txt;ball.vx=ball.vy=0;
}
function kick(p,dx,dy){
 const [nx,ny]=norm(dx,dy);
 // Aim slightly toward the opponent's goal while retaining the player's contact angle.
 const aimX=nx*0.78+(p.team===0?0.62:-0.62);
 const aimY=ny*0.78;
 const [kx,ky]=norm(aimX,aimY);
 ball.vx+=kx*570+p.vx*0.28;
 ball.vy+=ky*570+p.vy*0.28;
 p.kickCooldown=0.32;
}
function update(dt){
 if(state!=="playing")return;
 time=Math.max(0,time-dt);$("clock").textContent=String(Math.ceil(time));
 if(time<=0){finish();return;}
 // Move players. Only the central player on each team is keyboard-controlled;
 // the other players are teammates controlled by the CPU.
 for(const p of players){
  p.kickCooldown=Math.max(0,p.kickCooldown-dt);
  let {x,y,shoot,sprint}=inputFor(p),speed= p.human?235:190;
  if(!p.human){
   let dx=ball.x-p.x,dy=ball.y-p.y;
   const [nx,ny]=norm(dx,dy);
   const lane=p.num===11?-75:p.num===6?75:p.num===10?-95:p.num===9?95:0;
   x=nx+(p.team===0?-.08:.08);y=ny+lane/190;
   [x,y]=norm(x,y);
   speed=p.num===8?205:185;
   shoot=Math.hypot(dx,dy)<48;
  }
  if(sprint)speed*=1.22;
  let [ix,iy]=norm(x,y);if(!x&&!y){ix=0;iy=0;}
  p.vx+=(ix*speed-p.vx)*Math.min(1,dt*9);
  p.vy+=(iy*speed-p.vy)*Math.min(1,dt*9);
  p.x=clamp(p.x+p.vx*dt,field.x+p.r,field.x+field.w-p.r);
  p.y=clamp(p.y+p.vy*dt,field.y+p.r,field.y+field.h-p.r);
  if(Math.hypot(p.vx,p.vy)>8)p.face=Math.atan2(p.vy,p.vx);
  const dx=ball.x-p.x,dy=ball.y-p.y,d=Math.hypot(dx,dy);
  if(d<p.r+ball.r+8 && shoot && p.kickCooldown<=0)kick(p,dx,dy);
 }
 // Substep ball movement so a fast ball cannot tunnel through a player's body.
 const speed=Math.hypot(ball.vx,ball.vy);
 const steps=Math.max(1,Math.ceil(speed*dt/5));
 const step=dt/steps;
 const left=field.x,right=field.x+field.w,top=field.y,bottom=field.y+field.h;
 const mouth=160,gy=H/2-mouth/2,gy2=H/2+mouth/2;
 for(let s=0;s<steps;s++){
  ball.x+=ball.vx*step;ball.y+=ball.vy*step;
  for(const p of players){
   let dx=ball.x-p.x,dy=ball.y-p.y,d=Math.hypot(dx,dy),min=p.r+ball.r;
   if(d<min){
    const [nx,ny]=norm(dx,dy);
    ball.x=p.x+nx*(min+0.5);ball.y=p.y+ny*(min+0.5);
    const toward=ball.vx*nx+ball.vy*ny;
    if(toward<0){ball.vx-=1.65*toward*nx;ball.vy-=1.65*toward*ny;}
    ball.vx+=p.vx*0.035;ball.vy+=p.vy*0.035;
   }
  }
  if(ball.y-ball.r<top){ball.y=top+ball.r;ball.vy=Math.abs(ball.vy)*0.78;}
  if(ball.y+ball.r>bottom){ball.y=bottom-ball.r;ball.vy=-Math.abs(ball.vy)*0.78;}
  if(ball.x-ball.r<left){
   if(ball.y>gy&&ball.y<gy2){score[1]++;goal("EMBER SCORES!");return;}
   ball.x=left+ball.r;ball.vx=Math.abs(ball.vx)*0.78;
  }
  if(ball.x+ball.r>right){
   if(ball.y>gy&&ball.y<gy2){score[0]++;goal("MINT SCORES!");return;}
   ball.x=right-ball.r;ball.vx=-Math.abs(ball.vx)*0.78;
  }
 }
 const drag=Math.pow(0.992,dt*60);ball.vx*=drag;ball.vy*=drag;
 // Keepers guard their own goal line.
 const keeperLeft=players[1],keeperRight=players[4];
 keeperLeft.x=field.x+24;keeperRight.x=field.x+field.w-24;
 keeperLeft.y+=(clamp(ball.y,gy+14,gy2-14)-keeperLeft.y)*Math.min(1,dt*3);
 keeperRight.y+=(clamp(ball.y,gy+14,gy2-14)-keeperRight.y)*Math.min(1,dt*3);
 // Recover a ball that remains motionless in a corner/edge for too long.
 const nearCorner=(ball.x<field.x+35||ball.x>field.x+field.w-35)&&(ball.y<field.y+35||ball.y>field.y+field.h-35);
 if(nearCorner&&Math.hypot(ball.vx,ball.vy)<13)stuckTimer+=dt;else stuckTimer=0;
 if(stuckTimer>2.2){ball.x=W/2;ball.y=H/2;ball.vx=ball.vy=0;stuckTimer=0;}
}
function finish(){
 state="over";
 const result=score[0]===score[1]?"IT’S A DRAW":score[0]>score[1]?"MINT TAKES THE WIN":"EMBER TAKES THE WIN";
 setOverlay(result,"FULL TIME",`Final score: ${score[0]} — ${score[1]}. Fancy one more match?`,'<button id="again">REMATCH</button><button class="secondary" id="toMenu">MAIN MENU</button>');
 $("again").onclick=()=>start(mode);$("toMenu").onclick=mainMenu;
}
function drawPitch(){
 ctx.fillStyle="#267047";ctx.fillRect(0,0,W,H);
 for(let i=0;i<10;i++){ctx.fillStyle=i%2?"#2b774b":"#2e7d50";ctx.fillRect(field.x+i*field.w/10,field.y,field.w/10,field.h);}
 ctx.strokeStyle="#c7e8c9";ctx.lineWidth=3;ctx.strokeRect(field.x,field.y,field.w,field.h);
 ctx.beginPath();ctx.moveTo(W/2,field.y);ctx.lineTo(W/2,field.y+field.h);ctx.stroke();
 ctx.beginPath();ctx.arc(W/2,H/2,72,0,Math.PI*2);ctx.stroke();
 ctx.fillStyle="#c7e8c9";ctx.beginPath();ctx.arc(W/2,H/2,4,0,Math.PI*2);ctx.fill();
 for(let side=0;side<2;side++){let x=side===0?field.x:field.x+field.w-115;ctx.strokeRect(x,H/2-135,115,270);let sx=side===0?field.x:field.x+field.w-42;ctx.strokeRect(sx,H/2-75,42,150);}
 ctx.fillStyle="#dcebd8";ctx.fillRect(field.x-12,H/2-80,12,160);ctx.fillRect(field.x+field.w,H/2-80,12,160);
}
function drawPlayer(p){
 ctx.save();ctx.translate(p.x,p.y);
 ctx.fillStyle="#0b241a55";ctx.beginPath();ctx.ellipse(3,12,21,10,0,0,Math.PI*2);ctx.fill();
 ctx.rotate(p.face);ctx.fillStyle=p.team===0?"#8ed8ff":"#ffad83";ctx.beginPath();ctx.arc(0,0,p.r,0,Math.PI*2);ctx.fill();
 ctx.fillStyle=p.team===0?"#2679a3":"#b94d35";ctx.beginPath();ctx.arc(0,0,p.r-5,0,Math.PI*2);ctx.fill();
 ctx.fillStyle="#f4d4ae";ctx.beginPath();ctx.arc(7,-2,9,0,Math.PI*2);ctx.fill();
 ctx.fillStyle="#183126";ctx.font="900 12px system-ui";ctx.textAlign="center";ctx.textBaseline="middle";ctx.fillText(p.num,-4,1);ctx.restore();
}
function drawBall(){
 ctx.fillStyle="#10251f55";ctx.beginPath();ctx.ellipse(ball.x+3,ball.y+8,12,6,0,0,Math.PI*2);ctx.fill();
 ctx.fillStyle="#fff7df";ctx.beginPath();ctx.arc(ball.x,ball.y,ball.r,0,Math.PI*2);ctx.fill();
 ctx.strokeStyle="#24392c";ctx.lineWidth=2;ctx.stroke();ctx.fillStyle="#24392c";ctx.beginPath();ctx.arc(ball.x,ball.y,4,0,Math.PI*2);ctx.fill();
 ctx.beginPath();ctx.arc(ball.x-6,ball.y-4,2,0,Math.PI*2);ctx.arc(ball.x+6,ball.y+4,2,0,Math.PI*2);ctx.fill();
}
function render(){
 drawPitch();players.forEach(drawPlayer);drawBall();
 if(state==="goal"){ctx.fillStyle="#0a1a12aa";ctx.fillRect(0,0,W,H);ctx.fillStyle="#d6f68c";ctx.font="1000 48px system-ui";ctx.textAlign="center";ctx.fillText(goalText,W/2,H/2);}
}
function frame(now){
 const dt=Math.min(0.025,(now-last)/1000||0);last=now;
 if(state==="playing")update(dt);
 else if(state==="goal"){goalPause-=dt;if(goalPause<=0){state="playing";resetPositions();}}
 render();pressed.clear();requestAnimationFrame(frame);
}
window.addEventListener("keydown",e=>{
 const k=e.key.toLowerCase();
 if([" ","arrowup","arrowdown","arrowleft","arrowright"].includes(k))e.preventDefault();
 if(!keys.has(k))pressed.add(k);keys.add(k);
});
window.addEventListener("keyup",e=>keys.delete(e.key.toLowerCase()));
window.addEventListener("blur",()=>{keys.clear();pressed.clear();});
document.querySelectorAll("[data-key]").forEach(btn=>{
 const k=btn.dataset.key;
 const down=e=>{e.preventDefault();if(!keys.has(k))pressed.add(k);keys.add(k);};
 const up=e=>{e.preventDefault();keys.delete(k);};
 btn.addEventListener("pointerdown",down);btn.addEventListener("pointerup",up);
 btn.addEventListener("pointercancel",up);btn.addEventListener("pointerleave",up);
});
resetPositions();requestAnimationFrame(now=>{last=now;frame(now);});
})();