// 戰鬥舞台(canvas)：把規則核心吐出的事件排成時間軸播放。只管畫面，不改規則。
(function(){
const {EL,C,S,T}=D,IM={},FL={};let cv,cx,W=0,H=0,dpr=1,now=0,Q=[],P=[],TX=[],DM=[],U=[],B=null,bg='w1',shake=0,flash=0,noise=0,cut=null,ban=null,song=null,sub=null,zoom=0,zt=[.5,.6],chain=null,snow=null;
const img=k=>{if(!IM[k]){const i=new Image();i.src='art/'+k+'.webp';IM[k]=i}return IM[k]};
const ok=i=>i&&i.complete&&i.naturalWidth;
const has=k=>!window.ART||k in ART;
const F1='YzHead,YzBody,sans-serif';
const COL={hot:['#ffd36b','#ff5a4d'],cool:['#dff4ff','#4aa8ff'],wave:['#f3d9ff','#b46bff'],heal:['#e2ffd9','#3fcf8e']};
function size(){const r=cv.getBoundingClientRect();dpr=Math.min(2,window.devicePixelRatio||1);if(!r.width)return;W=r.width;H=r.height;cv.width=Math.round(W*dpr);cv.height=Math.round(H*dpr);for(const k in FL)delete FL[k];place()}
// 依顯示高度預先縮好的圖(正常/全白)，避免每格縮大圖
function spr(k,h,rv){h=Math.max(8,Math.round(h));const q=k+'|'+h+(rv?'r':'');if(FL[q])return FL[q];const i=img(k);if(!ok(i))return null;const m=(window.ART&&ART[k])||{},s=h/i.naturalHeight,w=Math.round(i.naturalWidth*s),mk=()=>{const c=document.createElement('canvas');c.width=Math.ceil(w*dpr);c.height=Math.ceil(h*dpr);const x=c.getContext('2d');x.imageSmoothingQuality='high';x.scale(dpr,dpr);return[c,x]};
 const[a,x]=mk();if(!!m.flip!==!!rv){x.translate(w,0);x.scale(-1,1)}x.drawImage(i,0,0,w,h);const[b,y]=mk();y.drawImage(a,0,0,w,h);y.globalCompositeOperation='source-in';y.fillStyle='#fff';y.fillRect(0,0,w,h);return FL[q]={a,b,w,h}}
function key(u){return u.img||('c_'+u.id+'_'+(u.s||1))}
function place(){if(!B)return;const phone=W<620;
 for(const row of[0,1]){const L=B.A.filter(u=>(u.row?1:0)===row),n=L.length;L.forEach((u,i)=>{const f=n===1?.5:i/(n-1);u.x=W*(row?.13:.36)+(f-.5)*W*.05+(n>2?(i%2?1:-1)*W*.045:0);u.y=H*(n>2?.5+f*.38:.56+f*.3)+H*(row?-.015:.025);u.h=H*(B.A.length>4?.265:.29)})}
 const E=B.E,big=E.find(u=>u.big&&u.boss),mn=E.filter(u=>u!==big&&u.hp>0||(u!==big&&!u.vd));if(big){big.x=W*(mn.length?.76:.72);big.y=H*.86;big.h=H*.64*(big.big||1)}
 const n=mn.length;mn.forEach((u,i)=>{const f=n===1?.5:i/(n-1);if(big){u.x=W*(i%2?.93:.61);u.y=H*(i%2?.74:.88);u.h=H*.27}else{u.x=W*(.66+(i%2)*.17);u.y=H*(.57+f*.3);u.h=H*(u.elite?.36:.29)}})}
function load(b,w){B=b;bg=w;U=[...b.A,...b.E];Q=[];cut=ban=null;chain=null;song=null;sub=null;for(const u of U){u.vhp=u.mhp;u.dhp=u.mhp;u.ox=u.oy=0;u.an=null;u.fl=0;u.vd=0;u.al=0;u.ph=Math.random()*6;u.vsh=u.sh||0}place();noise=.32;for(const u of U)img(key(u));img('g_'+w)}
const at=(t,f)=>Q.push({t:now+t,f});
function num(u,s,c,z){if(TX.length>40)TX.shift();TX.push({x:u.x+(Math.random()-.5)*u.h*.35,y:u.y-u.h*(.75+Math.random()*.2),s,c,z,t:0})}
function burst(x,y,el,n,pw){const c=COL[el]||COL.hot;for(let i=0;i<n&&P.length<260;i++){const a=Math.random()*6.28,v=(60+Math.random()*200)*pw;P.push({k:0,x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-60*pw,r:2+Math.random()*4*pw,c:c[i&1],t:0,l:.35+Math.random()*.3})}}
function slash(x,y,el,s,dir){P.push({k:1,x,y,s,c:COL[el]||COL.hot,t:0,l:.24,a:(Math.random()-.5)*1.2,dir})}
function ring(x,y,el,s){P.push({k:2,x,y,s,c:COL[el]||COL.hot,t:0,l:.4})}
const DMC=['#fff','#fff','#fff','#ffe066','#7fe3ff','#ff9ecb','#b7ff9e'];
function dan(s,o={}){if(!Stage.dm&&!o.gold)return;const z=o.gold?17:13+Math.random()*4;cx.font='700 '+z+'px '+F1;const w=cx.measureText(s).width,n=H<240?1:W<620?3:4;if(DM.some(d=>d.s===s))return;let best=0,bv=1e9;for(let i=0;i<n;i++){const l=DM.filter(d=>d.l===i).reduce((m,d)=>Math.max(m,d.x+d.w),0);if(l<bv){bv=l;best=i}}if(!o.gold&&bv>W*1.35)return;DM.push({s,w,z,l:best,x:Math.max(W+4,bv+24),v:W*(.13+Math.random()*.05)+30,c:o.gold?'#ffd23f':DMC[Math.floor(Math.random()*DMC.length)],gold:o.gold})}
function play(batch){let t=.02,hi=0;const ev=batch.e;let any=0;const aud=Stage.sfx;
 for(const e of ev){const T0=t;any=1;
  if(e.t==='start'){t+=.25}
  else if(e.t==='round'){at(t,()=>{Stage.onRound&&Stage.onRound(e)});}
  else if(e.t==='skill'){const u=e.u,big=(u.side===0||u.boss)&&Stage.speed<3;at(T0,()=>{if(big)cut={u,n:e.n,t:0,l:.72};else ban={s:e.n,t:0,l:.7,c:EL[u.el].c,small:1};aud('skill');Stage.onSkill&&Stage.onSkill(u,e.n)});t+=big?.62:.18;const m=t;at(m,()=>{u.an={k:'cast',t:0,l:.4};ring(u.x,u.y-u.h*.4,u.el,u.h*.8);aud(u.sk&&u.sk.k==='sup'?'buff':'magic')});u._sk=1;t+=.14;hi=0}
  else if(e.t==='atk'){at(T0,()=>{e.u.an={k:'lunge',t:0,l:.42,tx:e.tg.x,ty:e.tg.y,h:e.tg.h}});t+=.17;hi=0}
  else if(e.t==='pair'){at(T0,()=>{ban={s:e.n,t:0,l:1,c:'#ffd23f',pair:[e.a,e.b]};aud('pair');zoom=.05;Stage.dmk('pair',e.n)});t+=Stage.speed<3?.5:.25;hi=0}
  else if(e.t==='hit'){const m=t+hi*.05;hi++;at(m,()=>hit(e));if(hi===1)t+=.05}
  else if(e.t==='heal'){at(t,()=>{e.u.vhp=e.hp;num(e.u,'+'+fmt(e.v),'#7dff9b',.8);for(let i=0;i<5;i++)P.push({k:3,x:e.u.x+(Math.random()-.5)*e.u.h*.5,y:e.u.y-Math.random()*e.u.h*.5,vx:0,vy:-50,r:5,c:'#7dff9b',t:0,l:.6})})}
  else if(e.t==='st'){at(t,()=>num(e.u,e.s,'#ffe066',.72))}
  else if(e.t==='teamst'){at(t,()=>{for(const u of U)if(u.side===e.side&&!u.vd)num(u,e.s,'#9fe8ff',.7)})}
  else if(e.t==='trait'){at(t,()=>{num(e.u,e.s,'#ffd23f',1);ring(e.u.x,e.u.y-e.u.h*.4,e.u.el,e.u.h)});t+=.12}
  else if(e.t==='skip'){at(t,()=>{num(e.u,e.s,'#ffe066',.85);if(e.s.length>5)Stage.dmk('villain')});t+=.3}
  else if(e.t==='gm'){at(T0,()=>{ban={s:e.s,t:0,l:1,c:e.good?'#7dff9b':'#ff5a4d',who:e.u.n};if(e.axe){flash=.6;shake=1.2;aud('axe');for(const u of B.A)if(!u.vd)u.vhp=u.hp;Stage.dmk('axe')}else aud(e.good?'buff':'warn');if(e.s.includes('搶拍')){noise=.12;Stage.dmk('snatch')}});t+=Stage.speed<3?.42:.22;hi=0}
  else if(e.t==='trope'){at(t,()=>Stage.onTrope&&Stage.onTrope(e.id));t+=.05}
  else if(e.t==='song'){at(T0,()=>{if(e.on){song={id:e.id,t:0};flash=.8;Stage.dmk('song');aud('riser')}else song=null;Stage.onSong&&Stage.onSong(e)});if(e.on)t+=Stage.speed<3?.9:.4}
  else if(e.t==='shbreak'){at(t,()=>{num(e.u,'護盾破碎','#9fe8ff',.9);burst(e.u.x,e.u.y-e.u.h*.5,'cool',14,1);aud('break')})}
  else if(e.t==='revive'){at(t,()=>{e.u.vd=0;e.u.al=0;e.u.vhp=e.hp;num(e.u,'復活！','#ffd23f',1);Stage.dmk('revive')});t+=.2}
  else if(e.t==='join'){at(t,()=>{const u=e.u;U.push(u);u.vhp=u.dhp=u.mhp;u.ox=u.oy=0;u.ph=1;u.al=0;u.fl=0;place()})}
  else if(e.t==='end'){at(t,()=>{Stage.onEnd&&Stage.onEnd(e.win)});t+=.5}}
 if(any&&batch.w>=1)t+=.16;at(Math.max(0,t-.02),()=>{for(const u of U){u.vhp=Math.max(0,u.hp);u.vsh=u.sh||0;if(u.hp<=0&&!u.vd)u.vd=1e-3}Stage.onBeat&&Stage.onBeat()});return t}
function fmt(n){n=Math.round(n);return n<1e4?''+n:n<1e8?(n/1e4).toFixed(n<1e5?1:0)+'萬':n<1e12?(n/1e8).toFixed(1)+'億':(n/1e12).toFixed(1)+'兆'}
function hit(e){const t=e.tg,a=e.a;t.vhp=e.hp;t.fl=.13;t.an={k:'hurt',t:0,l:.22};const cxx=t.x,cy=t.y-t.h*.45;const el=a.el||'hot';
 if(!e.dot){slash(cxx,cy,el,t.h*(e.crit?.75:.5)*(e.skill?1.25:1),a.side?-1:1);burst(cxx,cy,el,e.crit?14:7,e.crit?1.2:.8)}
 if(e.d>0)num(t,fmt(e.d)+(e.crit?'!':''),e.dot?'#ffb27d':a.side?'#ff8a80':e.crit?'#ffe066':'#fff',e.crit?1.35:e.skill?1.1:.95);
 for(const g of e.tags||[]){if(g==='居合'||g==='大掃除')num(t,g,'#ffd23f',.9);if(g==='sakuga')Stage.dmk('sakuga');if(g==='bread')Stage.dmk('bread')}
 if(e.chain>=2){chain={n:e.chain,t:0};zoom=Math.max(zoom,.01*e.chain);zt=[t.x/W,cy/H];if(e.chain===5)Stage.dmk('five')}
 shake=Math.max(shake,e.crit?.7:e.chain>=4?.55:.25);if(e.crit&&Math.random()<.12)Stage.dmk('crit');Stage.sfx(e.crit?'crit':e.skill?'heavy':'hit');
 if(e.dead){t.vd=1e-3;Stage.sfx('dead');if(t.side===0)Stage.dmk('ko');else if(t.boss)Stage.dmk('win')}}
function ell(x,y,rx,ry){cx.beginPath();cx.ellipse(x,y,rx,ry,0,0,6.29);cx.fill()}
function drawU(u,dt){const s=spr(key(u),u.h,u.side&&!!u.char);u.al=Math.min(1,u.al+dt*5);let ox=0,oy=0,rot=0,sx=1,sy=1;
 if(u.an){u.an.t+=dt;const p=Math.min(1,u.an.t/u.an.l),d=u.side?-1:1;
  if(u.an.k==='lunge'){const q=p<.38?Math.pow(p/.38,2):1-Math.pow((p-.38)/.62,.6),gx=u.an.tx-d*u.an.h*.38;ox=(gx-u.x)*q;oy=(u.an.ty-u.y)*q-Math.sin(Math.min(1,p/.38)*3.14)*u.h*.15;rot=d*.18*q;sx=1+.12*q}
  else if(u.an.k==='cast'){sy=1+.12*Math.sin(p*3.14);oy=-u.h*.12*Math.sin(p*3.14)}
  else{ox=-d*u.h*.1*Math.sin(p*3.14);rot=-d*.1*Math.sin(p*3.14);sx=1-.06*Math.sin(p*3.14)}
  if(p>=1)u.an=null}
 let a=u.al;if(u.vd){u.vd+=dt*1.7;a=Math.max(0,1-u.vd)}if(a<=0)return;const x=u.x+ox,y=u.y+oy;
 cx.globalAlpha=a*.35;cx.fillStyle='#101020';ell(u.x+ox,u.y,u.h*.3,u.h*.07);cx.globalAlpha=a;
 if(!s){cx.fillStyle=EL[u.el].c;ell(x,y-u.h*.4,u.h*.2,u.h*.35);cx.globalAlpha=1;return}
 const im=u.fl>0?s.b:s.a;u.fl-=dt;cx.save();cx.translate(x,y);cx.rotate(rot);const br=1+.016*Math.sin(now*2.4+u.ph);cx.scale(sx*(2-br),sy*br);
 const gl=u.vd||((u.elite||u.char)&&Math.sin(now*3+u.ph)>.86);const N=u.vd?26:16,sh=s.a.height/N,dh=s.h/N;
 for(let i=0;i<N;i++){const f=1-i/N;let o=Math.sin(now*1.9+u.ph-f*1.7)*f*f*u.h*.012;if(gl)o+=(Math.random()-.5)*u.h*(u.vd?u.vd*.5:.06);if(u.vd&&Math.random()<u.vd)continue;cx.drawImage(im,0,i*sh,s.a.width,sh,-s.w/2+o,-s.h+i*dh,s.w,dh+.6)}
 cx.restore();cx.globalAlpha=1;
}
function drawB(u,dt){if(u.vd||u.al<=0)return;u.dhp+=(u.vhp-u.dhp)*Math.min(1,dt*7);const bw=u.boss?u.h*.62:Math.max(44,u.h*.5),bx=u.x-bw/2,by=u.y+5;cx.fillStyle='#12121fcc';cx.fillRect(bx-1,by-1,bw+2,7);cx.fillStyle='#ffffff88';cx.fillRect(bx,by,bw*Math.max(0,u.dhp/u.mhp),5);cx.fillStyle=u.side?'#ff5a6e':'#5fe08a';cx.fillRect(bx,by,bw*Math.max(0,Math.min(u.vhp,u.dhp)/u.mhp),5);if(u.vsh>0){cx.fillStyle='#8fe3ff';cx.fillRect(bx,by-3,bw*Math.min(1,u.vsh/u.mhp*3),3)}
 cx.fillStyle=EL[u.el].c;ell(bx-6,by+2.5,4.5,4.5);
 const tg=u.gm&&u.gm.snatch?'搶拍':u.char&&!u.boss?'失控':u.flag?'立旗':u.b&&u.b.some(b=>b.k==='stun')?'定身':'';if(tg){cx.font='800 12px '+F1;cx.textAlign='center';const ty=u.y-u.h*1.02-4;const w=cx.measureText(tg).width+12;cx.fillStyle=tg==='搶拍'?'#e0342b':tg==='失控'?'#7b3ff2':'#e08a00';cx.fillRect(u.x-w/2,ty-13,w,17);cx.fillStyle='#fff';cx.fillText(tg,u.x,ty)}}
function txt(s,x,y,z,c,o='#12121f',lw){cx.font='900 '+z+'px '+F1;cx.lineJoin='round';cx.lineWidth=lw||z*.24;cx.strokeStyle=o;cx.strokeText(s,x,y);cx.fillStyle=c;cx.fillText(s,x,y)}
function mkNoise(){snow=[0,1,2].map(()=>{const c=document.createElement('canvas');c.width=160;c.height=90;const x=c.getContext('2d'),d=x.createImageData(160,90);for(let i=0;i<d.data.length;i+=4){const v=Math.random()*255;d.data[i]=d.data[i+1]=d.data[i+2]=v;d.data[i+3]=255}x.putImageData(d,0,0);return c})}
function frame(dt0){if(!W)return;const dt=dt0*Stage.speed;now+=dt;for(let i=0;i<Q.length;){if(Q[i].t<=now){const f=Q[i].f;Q.splice(i,1);f()}else i++}
 cx.setTransform(dpr,0,0,dpr,0,0);cx.globalAlpha=1;cx.textAlign='center';cx.save();
 shake*=Math.pow(.002,dt0);zoom*=Math.pow(.06,dt0);if(!Stage.calm&&shake>.02)cx.translate((Math.random()-.5)*shake*9,(Math.random()-.5)*shake*9);if(zoom>.002&&!Stage.calm){cx.translate(zt[0]*W,zt[1]*H);cx.scale(1+zoom,1+zoom);cx.translate(-zt[0]*W,-zt[1]*H)}
 const g=img('g_'+bg);if(ok(g)){const k=Math.max(W/g.naturalWidth,H/g.naturalHeight)*1.03,w=g.naturalWidth*k,h=g.naturalHeight*k;cx.drawImage(g,(W-w)/2+Math.sin(now*.15)*W*.01,(H-h)*.75,w,h)}else{cx.fillStyle='#2a2a44';cx.fillRect(0,0,W,H)}
 const gr=cx.createLinearGradient(0,H*.5,0,H);gr.addColorStop(0,'#12121f00');gr.addColorStop(1,'#12121f88');cx.fillStyle=gr;cx.fillRect(0,H*.5,W,H*.5);
 if(song){song.t+=dt0;const c=SC[song.id];cx.globalAlpha=Math.min(.62,song.t*2);cx.fillStyle=c[0];cx.fillRect(0,0,W,H);cx.globalCompositeOperation='lighter';for(let i=0;i<7;i++){const a=-1.57+(i-3)*.3+Math.sin(now*.8+i)*.16;cx.globalAlpha=.13+.05*Math.sin(now*4+i);cx.fillStyle=c[1+i%2];cx.beginPath();cx.moveTo(W/2+(i-3)*W*.1,H*1.05);cx.lineTo(W/2+Math.cos(a-.07)*W*1.2,H+Math.sin(a-.07)*H*1.9);cx.lineTo(W/2+Math.cos(a+.07)*W*1.2,H+Math.sin(a+.07)*H*1.9);cx.fill()}cx.globalCompositeOperation='source-over';cx.globalAlpha=1;if(Math.random()<dt0*26)P.push({k:3,x:Math.random()*W,y:H+5,vx:(Math.random()-.5)*20,vy:-70-Math.random()*90,r:4+Math.random()*5,c:c[1+(Math.random()*2|0)],t:0,l:2.2})}
 if(B){const L=U.slice().sort((a,b)=>(a.an&&a.an.k==='lunge'?1:0)-(b.an&&b.an.k==='lunge'?1:0)||a.y-b.y);for(const u of L)if(u.vd<1)drawU(u,dt);for(const u of L)drawB(u,dt)}
 for(let i=P.length-1;i>=0;i--){const p=P[i];p.t+=dt;const f=p.t/p.l;if(f>=1){P.splice(i,1);continue}cx.globalAlpha=1-f*f;
  if(p.k===0){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=420*dt;cx.fillStyle=p.c;ell(p.x,p.y,p.r*(1-f*.6),p.r*(1-f*.6))}
  else if(p.k===1){cx.save();cx.translate(p.x,p.y);cx.rotate(p.a);cx.scale(p.dir,1);const q=Math.min(1,f*2.2);for(let j=0;j<2;j++){cx.fillStyle=j?'#fff':p.c[1];const w=p.s*(j?.1:.22)*(1-f);cx.beginPath();cx.moveTo(-p.s*.8,-p.s*.3);cx.quadraticCurveTo(0,-w-p.s*.1,-p.s*.8+p.s*1.6*q,p.s*.25*q);cx.quadraticCurveTo(0,w,-p.s*.8,-p.s*.3);cx.fill()}cx.restore()}
  else if(p.k===2){cx.strokeStyle=p.c[1];cx.lineWidth=5*(1-f);cx.beginPath();cx.arc(p.x,p.y,p.s*(.2+f*.6),0,6.29);cx.stroke()}
  else{p.x+=p.vx*dt;p.y+=p.vy*dt;cx.fillStyle=p.c;const r=p.r*(1-f*.5);cx.beginPath();cx.moveTo(p.x,p.y-r);cx.lineTo(p.x+r*.32,p.y-r*.32);cx.lineTo(p.x+r,p.y);cx.lineTo(p.x+r*.32,p.y+r*.32);cx.lineTo(p.x,p.y+r);cx.lineTo(p.x-r*.32,p.y+r*.32);cx.lineTo(p.x-r,p.y);cx.lineTo(p.x-r*.32,p.y-r*.32);cx.fill()}}
 cx.globalAlpha=1;
 for(let i=TX.length-1;i>=0;i--){const t=TX[i];t.t+=dt;if(t.t>.85){TX.splice(i,1);continue}const p=t.t<.1?.5+t.t*7:Math.max(1,1.2-(t.t-.1)*2);cx.globalAlpha=t.t>.6?1-(t.t-.6)*4:1;txt(t.s,Math.max(30,Math.min(W-30,t.x)),t.y-t.t*34,Math.max(11,H*.055*t.z*p),t.c)}
 cx.restore();cx.globalAlpha=1;
 for(let i=DM.length-1;i>=0;i--){const d=DM[i];d.x-=d.v*dt0;if(d.x<-d.w){DM.splice(i,1);continue}cx.textAlign='left';cx.font='700 '+d.z+'px '+F1;d.y=(W<620?60:66)+d.l*21;cx.lineWidth=3;cx.lineJoin='round';cx.strokeStyle='#12121fcc';if(d.gold){cx.fillStyle='#c4204f';cx.fillRect(d.x-8,d.y-d.z,d.w+16,d.z+8)}cx.globalAlpha=ban&&!d.gold?.25:1;cx.strokeText(d.s,d.x,d.y);cx.fillStyle=d.c;cx.fillText(d.s,d.x,d.y);cx.globalAlpha=1;cx.textAlign='center'}
 if(cut){cut.t+=dt;const p=cut.t/cut.l;if(p>=1)cut=null;else drawCut(p)}
 if(ban){ban.t+=dt;const p=ban.t/ban.l;if(p>=1)ban=null;else{const s=p<.12?p/.12:p>.85?(1-p)/.15:1,h=H*(ban.small?.11:.16)*s,y=H*(ban.small?.16:.47);cx.fillStyle='#12121fdd';cx.beginPath();cx.moveTo(0,y-h/2+8);cx.lineTo(W,y-h/2-8);cx.lineTo(W,y+h/2-8);cx.lineTo(0,y+h/2+8);cx.fill();cx.fillStyle=ban.c;cx.fillRect(0,y+h/2,W,3);if(s>.6){const z=H*(ban.small?.055:.085);cx.font='900 '+z+'px '+F1;let zz=z;const mw=cx.measureText(ban.s).width;if(mw>W*.9)zz=z*W*.9/mw;if(ban.pair){txt('同框技',W/2,y-zz*.55,zz*.45,'#fff');txt(ban.s,W/2,y+zz*.6,zz,ban.c)}else if(ban.who){txt(ban.who,W/2,y-zz*.55,zz*.45,'#fff');txt(ban.s,W/2,y+zz*.6,zz,'#fff')}else txt(ban.s,W/2,y+zz*.35,zz,'#fff')}}}
 if(chain){chain.t+=dt;if(chain.t>1)chain=null;else{const p=chain.t<.12?1.6-chain.t*5:1,c=['','','#fff','#ffe066','#ff9b3d','#ff4d6d'][chain.n];cx.globalAlpha=chain.t>.7?(1-chain.t)*3.3:1;cx.save();cx.translate(W*.5,H*.36);cx.rotate(-.06);cx.scale(p,p);txt(chain.n+' 聯動',0,0,H*(.075+chain.n*.012),c);cx.restore();cx.globalAlpha=1}}
 if(song){const L=S[song.id].ly,Z=S[song.id].lt,ts=song.t%Z[4],z=Math.min(H*.06,W*.045);let i=3;while(i&&ts<Z[i])i--;const k=Math.min(1,(ts-Z[i])/(Z[i+1]-Z[i])*1.08);cx.fillStyle='#000';cx.fillRect(0,0,W,H*.035);cx.font='900 '+z+'px '+F1;const w=cx.measureText(L[i][0]).width,y=H*.9;txt(L[i][0],W/2,y,z,'#fff');cx.save();cx.beginPath();cx.rect(W/2-w/2-4,y-z*1.2,(w+8)*k,z*1.7);cx.clip();txt(L[i][0],W/2,y,z,SC[song.id][1]);cx.restore();txt(L[i][1],W/2,y+z*1.05,z*.62,'#fff')}
 else if(sub){sub.t+=dt0;if(sub.t>2.6)sub=null;else{let z=Math.min(H*.052,W*.042);cx.font='900 '+z+'px '+F1;const sw=cx.measureText(sub.s).width;if(sw>W*.94)z*=W*.94/sw;txt(sub.s,W/2,H*.965,z,'#ffef9a','#1a1a1a')}}
 if(flash>0){cx.globalAlpha=Math.min(1,flash)*(Stage.calm?.3:1);cx.fillStyle='#fff';cx.fillRect(0,0,W,H);cx.globalAlpha=1;flash-=dt0*2.6}
 if(noise>0){if(!snow)mkNoise();cx.globalAlpha=Math.min(.8,noise*3);cx.imageSmoothingEnabled=false;cx.drawImage(snow[Math.random()*3|0],0,0,W,H);cx.imageSmoothingEnabled=true;cx.globalAlpha=1;noise-=dt0}}
const SC={s1:['#5a1f2c','#ffb35c','#ff6b5e'],s2:['#3a1f5c','#ff9ecb','#9fe8ff'],s3:['#0f3a66','#fff27a','#7fd0ff'],s4:['#0c2b3a','#5effd0','#ff5edb'],s5:['#40101c','#ffd23f','#ff4d4d']};
function drawCut(p){const u=cut.u,s=p<.16?p/.16:p>.84?(1-p)/.16:1,h=H*.46*s,y=H*.42,c=COL[u.el],sk=W*.05,d=u.side?-1:1;cx.save();cx.fillStyle='#12121f66';cx.fillRect(0,0,W,H);cx.beginPath();cx.moveTo(0,y-h/2+sk);cx.lineTo(W,y-h/2-sk);cx.lineTo(W,y+h/2-sk);cx.lineTo(0,y+h/2+sk);cx.closePath();cx.save();cx.clip();const g=cx.createLinearGradient(0,0,W,0);g.addColorStop(u.side?1:0,c[1]);g.addColorStop(u.side?0:1,'#16162a');cx.fillStyle=g;cx.fillRect(0,0,W,H);
 cx.fillStyle='#ffffff30';for(let i=0;i<16;i++){const yy=y-h/2+((i*37+(cut.t*260|0)*((i%3)+1))%100)/100*h,x=((i*173-cut.t*W*3*d)%W+W)%W;cx.fillRect(x-W*.2,yy,W*.4,1+(i%3))}
 const k=u.side===0?'p_'+u.id+'_'+u.s:u.char?'p_'+u.char+'_1':'q_'+u.id,i=has(k)?img(k):null;if(ok(i)){const f=(ART[k]&&ART[k].f)||[.5,.3,.36],iw=Math.max(H*.7,Math.min(H*1.7,H*.3/f[2])),ih=iw*i.naturalHeight/i.naturalWidth,px=W*(u.side?.76:.24)-iw*f[0]+(p-.5)*W*.04*d,py=y-ih*f[1]+H*.03;cx.drawImage(i,px,py,iw,ih)}cx.restore();
 if(s>.9){const z=Math.min(H*.1,W*.075);cx.font='900 '+z+'px '+F1;const mw=cx.measureText(cut.n).width,zz=mw>W*.54?z*W*.54/mw:z,tx=u.side?W*.3:W*.7;txt(cut.n,tx,y+zz*.5,zz,'#fff');txt(u.n,tx,y-zz*.75,zz*.5,c[0])}cx.restore()}
const LINES={song:['處刑曲來了！！','歌一下就贏了','前方高能','起雞皮疙瘩','這首出單曲了沒','全體起立','音量開大！'],crit:['痛','這幀經費燃燒','截圖截圖','好耶！','暫停看這格'],ko:['不要啊啊啊','編劇出來面對','寄刀片了','她還會回來的吧','我的本命……'],win:['完美','收工','爽','下一集！','神回'],five:['五聯動！！','行雲流水','這分鏡絕了','作畫監督是誰'],pair:['同框了！！','官方發糖','這對我可以','跨作品合作？！'],snatch:['搶拍啦','節奏被打斷了','好煩這隻'],axe:['又砍！','贊助商跑了','不要腰斬啊'],villain:['話太多了','趁現在打他','反派守則第一條'],sakuga:['這臉是誰畫的','崩了崩了','DVD版會修'],bread:['撞到了撞到了','經典轉角'],revive:['我就知道','編劇的愛'],flag:['他立旗了','完了','別說那句話啊'],flashback:['回憶殺來了','哭了','鋼琴聲出來了'],idle:['掛機中，路過','簽到','第二輪了','2026 年還有人在看嗎','求第二季','片頭曲不能跳過','這部當年有追','bgm 是什麼','字幕組辛苦了','今天也來了','深夜看這個好餓','求資源','原作黨路過','聲優是誰','背景好美','泡麵好了','這裡暫停可以看到穿幫','彈幕護體']};
let last={};
const Stage=window.Stage={speed:1,dm:true,calm:false,sfx(){},init(c){cv=c;cx=c.getContext('2d');size();addEventListener('resize',size);c.addEventListener('pointerdown',e=>{const r=c.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;const i=DM.findIndex(d=>d.gold&&x>d.x-18&&x<d.x+d.w+18&&y>d.y-30&&y<d.y+18);if(i>=0){const d=DM.splice(i,1)[0];burst(x,y,'hot',20,1);Stage.onGold&&Stage.onGold(d)}})},
 size,load,play,frame,fmt,img,EV:null,dmk(k,x){const L=LINES[k];if(!L||now-(last[k]||-9)<3)return;last[k]=now;const n=k==='song'?4:1;for(let i=0;i<n;i++)setTimeout(()=>dan(L[Math.floor(Math.random()*L.length)]),i*160)},dan,sub(s){sub={s,t:0}},static(){noise=.35},get busy(){return Q.length},units:()=>U,song:()=>song,clear(){Q=[]}};
})();
