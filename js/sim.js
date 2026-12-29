// 規則核心：戰鬥(產生器，逐動作吐事件)、數值、掉落、存檔資料。畫面與模擬共用，不碰 DOM。
(function(root){
const D=root.D||require('./data.js').D,{F,C,T,TM,W,S,GEAR,EL,PAIRS,PERK,ACH}=D;
const cl=(x,a,b)=>Math.max(a,Math.min(b,x)),pick=(a,r)=>a[Math.floor(r()*a.length)];
const g=l=>Math.pow(F.grow,l-1);
// ───── 存檔
function fresh(){return{v:1,gold:0,team:['mc','haru'],ch:{mc:newCh(1),haru:newCh(1)},tp:{},script:[],up:{art:0,bg:0,snd:0,cut:0},bag:[],stage:0,max:0,prog:0,auto:true,autoEq:true,autoSell:true,song:'s1',songs:[],policy:'low',miss:{},pairs:{},done:{},mara:{best:0},stat:{win:0,lose:0,song:0,time:0,maxHit:0,chain5:0},hist:[],t:Date.now(),tut:0,loop:0,ld:{},tk:0,pk:{},ach:{},tips:{}}}
function newCh(lv){return{lv,xp:0,s:1,top:lv,bond:0,press:0,row:-1,br:[0,0],gear:{}}}
const slots=G=>Math.min(6,2+Object.keys(G.done).length);
const pk=(G,k)=>(G.pk&&G.pk[k]||0)*PERK[k][2];
// 續訂季：每季等級上限 +20，敵人從上一季的終點接著變強，每部作品多一條怪規則
const cap=(c,G)=>c.s===1?F.capS1:F.capS2+20*(G&&G.loop||0);
const dn=G=>G.loop?G.ld:G.done,fin=G=>G.stage===35&&!!dn(G).w9;
const MK=['spd','wall','glass','mute','nocrit','long'],loopMod=(G,s)=>G.loop?MK[(Math.floor(s/4)*5+G.loop*7)%6]:'';
const G2=['nuke','counter','shield','eat'],loopGm=(G,s)=>{if(!G.loop||s%4!==3)return'';const a=W[Math.floor(s/4)].gm[3];for(let i=0;;i++){const x=G2[(Math.floor(s/4)+G.loop+i)%4];if(x!==a)return x}};
const eLv=(G,s)=>G.loop?F.enemyLv(35)+(G.loop-1)*F.loopLv+F.loop0+s*F.loopLv/36:F.enemyLv(s),eHard=(G,s)=>F.hard(G.loop?35+(G.loop-1+s/36)*F.loopHard:s);
function mods(G,id){const c=G.ch[id],m={atk:0,hp:0,def:0,crit:.05,cdmg:0,spd:0,skill:0,chain:0,hype:0,heal:0,leech:0,cd:0};
 const ad=o=>{for(const k in o)m[k]+=o[k]};
 C[id].br.forEach((p,i)=>{if(c.lv>=[10,30][i]||c.s>1)ad(p[c.br[i]][2])});
 for(const k in c.gear)if(c.gear[k])ad(c.gear[k].af);
 return m}
function derive(G,id){const b=C[id],c=G.ch[id],m=mods(G,id),k=g(c.lv)*(c.s>1?F.s2mul:1)*(1+c.bond*.04);
 return{id,side:0,n:b.n,el:b.el,w:b.w,row:c.row<0?b.row:c.row,lv:c.lv,s:c.s,press:c.press,m,sk:b.sk,
  mhp:Math.round(b.hp*k*(1+m.hp)*(1+.04*G.up.bg)*(1+pk(G,'hp'))),atk:b.atk*k*(1+m.atk)*(1+.04*G.up.art)*(1+pk(G,'atk')),def:b.def*k*(1+m.def)*(1+.02*G.up.bg),spd:b.spd+m.spd}}
const power=u=>Math.round(Math.sqrt(u.mhp*(1+u.def/60/g(u.lv)))*u.atk*(1+u.m.crit)*.08);
// ───── 敵隊
const stageW=s=>W[Math.floor(s/4)%9],stageE=s=>s%4;
// 第1、3話頭目是失控的角色(第一部的晴一開始就在隊上，改用別人)
const bossChar=s=>{const w=stageW(s),e=stageE(s);if(w.c.length<3||e===1||e===3)return null;return w.id==='w1'?w.c[e?2:1]:w.c[e?2:0]};
function foe(o){return Object.assign({side:1,row:0,press:0,m:{crit:.05,cdmg:0,skill:0,chain:0,heal:0,hype:0,leech:0,atk:0},gm:{},sk:null},o)}
function mob(w,i,lv,k){const p=g(lv);return foe({id:w.m[i],n:w.mn[i],img:'e_'+w.m[i],el:w.me[i],lv,mhp:Math.round(100*p*F.mobHp*(k||1)),atk:20*p*F.mobAtk,def:17*p,spd:w.ms[i]})}
function runaway(id,lv,k){const p=g(lv),b=C[id];return foe({id,n:'失控的'+b.n,char:id,img:'c_'+id+'_1',el:b.el,lv,mhp:Math.round(b.hp*p*(k||2)),atk:b.atk*p*F.mobAtk*1.1,def:b.def*p,spd:b.spd,elite:1,sk:b.sk.k==='sup'?null:b.sk})}
function party(G,s,boss,r){const A=party0(G,s,boss,r),h=eHard(G,s);for(const u of A){u.mhp=Math.round(u.mhp*h);u.atk*=h;u.def*=h}return A}
function party0(G,s,boss,r){const w=stageW(s),e=stageE(s),lv=eLv(G,s),n=G.team.length;
 if(boss){const gm=w.gm[e],p=g(lv),k=F.bossHp*(G.loop?1:s<1?.3:s<2?.45:s<4?.78:1);let b;
  if(e===3)b=foe({id:w.b,n:w.bn,img:'b_'+w.b,big:1,el:w.be,spd:w.bs,mhp:Math.round(100*p*k*1.1),atk:20*p*F.bossAtk*1.08});
  else if(bossChar(s)){const id=bossChar(s);b=runaway(id,lv);b.big=.8;b.mhp=Math.round(100*p*k);b.atk=20*p*F.bossAtk;b.sk=null;b.spd=cl(C[id].spd,86,112)}
  else b=foe({id:w.m[1],n:'巨大化的'+w.mn[1],img:'e_'+w.m[1],big:.95,el:w.me[1],spd:cl(w.ms[1],86,112),mhp:Math.round(100*p*k),atk:20*p*F.bossAtk});
  b.boss=1;b.lv=lv;b.def=18*p;b.gm={[gm]:1};b.g=gm;const g2=loopGm(G,s);if(g2){b.gm[g2]=1;b.mhp=Math.round(b.mhp*.72);b.atk*=.9}if(gm==='swift')b.atk*=.72;
  const A=[b];if(gm==='clone')for(let i=0;i<2;i++)A.push(foe({...b,m:{...b.m},gm:{},g:'none',boss:0,big:.7,n:'分身',mhp:Math.round(b.mhp*.4*.5),atk:b.atk*.45,spd:b.spd-8+i*16}));
  else if(e!==3&&s>1&&gm!=='swift')A.push(mob(w,0,lv,.8));
  return A}
 const cnt=s===0&&!G.loop?2:Math.min(4,Math.max(2,Math.round(n*.62)+(r()<.35?1:0))),A=[];
 const o0=Math.floor(r()*3),o1=r()<.5?1:2;for(let i=0;i<cnt;i++)A.push(mob(w,(o0+i*o1)%3,lv));
 if(s>0&&!A.some(f=>f.spd>105)){const j=w.ms.indexOf(Math.max(...w.ms));A[0]=mob(w,j,lv)}
 if(s>1&&r()<.3){const f=pick(A,r);f.gm.snatch=1;f.g='snatch'}
 const cand=w.c.filter((c,i)=>(e>=[1,1,2][i]||G.done[w.id])&&(!G.ch[c]||G.ch[c].bond<10)&&(c!=='draft'||G.done.w9));
 const intro=s===2&&G.prog===2&&!G.ch.yomi&&G.max===2; // 第一次遇到失控角色固定發生，且必定簽約
 if(cand.length&&(intro||r()<.14)){const nw=cand.filter(c=>!G.ch[c]),id=intro?'yomi':pick(nw.length?nw:cand,r);A[A.length-1]=runaway(id,lv)}
 return A}
function maraParty(G,f,r){const lv=1+f*1.7+10,k=[];const w=W[Math.floor(r()*9)];
 if(f%10===0){const s=W.indexOf(w)*4+3;const A=party(G,s,true,r),q=g(lv)*F.hard(35+f*.5)/g(eLv(G,s))/eHard(G,s);A.forEach(u=>{u.mhp=Math.round(u.mhp*q);u.atk*=q;u.def*=q;u.lv=lv});return A}
 for(let i=0;i<4;i++){const u=mob(W[Math.floor(r()*9)],Math.floor(r()*3),lv),h=F.hard(35+f*.5);u.mhp=Math.round(u.mhp*h);u.atk*=h;u.def*=h;k.push(u)}if(r()<.5){k[1].gm.snatch=1;k[1].g='snatch'}return k}
// ───── 戰鬥
class Battle{
 constructor(o){this.r=o.r||Math.random;this.A=o.allies;this.E=o.foes;this.script=(o.script||[]).map(t=>({...t}));this.song=o.song;this.policy=o.policy||'low';this.hype=o.hype||0;this.boss=!!o.boss;this.mod=o.mod||'';
  this.round=0;this.sing=0;this.sang=0;this.chain=0;this.ct=null;this.last=null;this.ev=[];this.over=0;this.acts=0;this.kills=[];this.goldMul=1;this.skn=0;this.log={chainSum:0,chainN:0,broke:0,brokeBy:{},max:0,maxBy:'',ko:{},dmg:{},songs:0,five:0,best:0};this.once={};this.rh=0;
  [...this.A,...this.E].forEach((u,i)=>{u.uid=i;u.hp=u.mhp;u.sh=0;u.b=[];u.cd=u.sk?Math.max(1,u.sk.cd+(u.m.cd||0)-1):0;u.k=0;u.hits=0;u.first=1;u.n2=0});
  const M=this.mod;if(M==='spd')this.E.forEach(u=>u.spd*=1.2);if(M==='wall')this.E.forEach(u=>u.hp=u.mhp=Math.round(u.mhp*1.3));if(M==='long')this.E.forEach(u=>u.atk*=1.2)}
 tp(id){const t=this.script.find(t=>t.id===id&&!t.torn);return t?t.v:0}
 has(id){return this.A.some(u=>u.id===id&&u.hp>0)}
 live(s){return(s?this.E:this.A).filter(u=>u.hp>0)}
 e(t,o){this.ev.push(Object.assign({t},o))}
 buf(u,k){let v=0;for(const b of u.b)if(b.k===k)v+=b.v;return v}
 add(u,k,v,n){if((k==='slow'||k==='spd+')&&n<9)n++;const o=u.b.find(b=>b.k===k&&b.v===v);if(o)o.n=Math.max(o.n,n);else u.b.push({k,v,n})}
 speed(u){let v=u.spd*(1-F.pressSpd*u.press)*(1+this.buf(u,'spd+')-Math.min(.5,this.buf(u,'slow')));if(u.side&&this.sing&&this.song==='s4')v*=.65;return v}
 gain(v,why){if(this.sing||this.over)return;const c=Math.min(v,F.hypeCap-this.rh);if(c<=0)return;this.rh+=c;let k=1+this.tp('power');for(const u of this.A)if(u.hp>0)k+=u.m.hype;if(this.has('popo'))k+=.15;k+=this.sndUp||0;if(this.mod==='mute')k*=.5;this.hype=Math.min(this.th(),this.hype+c*k)}
 th(){return F.hypeTh[Math.min(2,this.sang)]}
 maybeSing(){if(this.sing||this.over||!this.song||this.hype<this.th())return;this.sing=F.songRounds+(this.sx||0)+(this.song==='s5'?1:0);this.sang++;this.hype=0;this.log.songs++;this.e('song',{on:1,id:this.song})}
 heal(u,v,src){if(u.hp<=0)return;const h=Math.min(u.mhp-u.hp,Math.round(v));if(h>0){u.hp+=h;this.e('heal',{u,v:h,hp:u.hp})}}
 say(s,k){this.e('say',{s,k})}
 dmg(a,t,mul,o={}){ // 回傳傷害
  if(t.hp<=0)return 0;let atk=a.atk*(1+this.buf(a,'atk+')-Math.min(.6,this.buf(a,'atk-')));const M=this;
  let def=t.def*(1-Math.min(.6,this.buf(t,'def-')));let k=mul,cr=a.m.crit+this.buf(a,'crit+'),tags=[];
  const up=EL[a.el].beat===t.el,dn=EL[t.el].beat===a.el;if(up)k*=F.elemUp;if(dn)k*=F.elemDn;
  if(a.side===0){
   if(this.sing)k*=1+F.songAtk+(this.song==='s5'?.2:0);
   if(this.sing&&this.song==='s3')cr+=.35;
   let ad=0;const n=this.chain;
   if(this.round<=2)ad+=this.tp('newop');if(up)ad+=this.tp('narrator');ad+=this.tp('limit')*a.press;
   if(o.last)ad+=this.tp('late');if(o.skill){ad+=a.m.skill+this.tp('twoep')+this.tp('budget')}
   if(this.has('mc'))ad+=.03*new Set(this.A.filter(u=>u.w!=='-').map(u=>u.w)).size;
   if(a.id==='chifude'&&this.speed(t)<this.speed(a))ad+=.2;if(a.id==='aya'&&this.round>=4)ad+=.3;if(a.id==='veil')ad+=.5*(1-a.hp/a.mhp);
   if(a.id==='tsubame'&&n===1)ad+=.3;if(a.id==='ruri')ad+=.09*(o.before||0);if(o.first)ad+=F.first;
   if(o.third)ad+=this.tp('third');if(!this.once.bread&&this.tp('bread')){this.once.bread=1;ad+=this.tp('bread');cr=9;tags.push('bread')}
   k*=1+ad;
   if(a.id==='juuza'&&a.first){k*=2;tags.push('居合')}a.first=0;
   if(n>1){let c=F.chain[Math.min(4,n-1)]+(this.mod==='long'?.2:0);k*=1+(c-1)*(1+a.m.chain+this.buf(a,'chain'))+(a.m.chain+this.buf(a,'chain'))*.35}
   if(a.id==='rei'&&n>=4)cr=9;if(a.row)cr+=this.tp('glasses');
   const sk=this.tp('sakuga');if(sk){const x=this.r();k*=(.3+x*(1.4+2*sk));if(x>.93)tags.push('sakuga')}
  }else{if(this.sing&&this.song==='s4')k*=.8;if(this.round>=F.rageRound)k*=1+F.rageStep*(this.round-F.rageRound+1)}
  if(t.side===0){if(!this.has('chizuru'))k*=1+F.pressHurt*t.press;if(t.id==='iwa')k*=.85;if(t.flag)k*=1.5;if(this.round===1)k*=1-this.tp('transform')}
  k*=1-Math.min(.6,this.buf(t,'def+'));if(this.mod==='glass')k*=1.6;
  const crit=this.mod!=='nocrit'&&this.r()<cr;if(crit)k*=F.critDmg+a.m.cdmg;
  let d=Math.max(1,Math.round(atk*atk/(atk+def)*k*(.94+this.r()*.12))),blocked=0;
  if(t.sh>0){const x=(t.gm&&t.gm.shield&&this.chain>=3&&a.side===0)?3:1;const s=Math.min(t.sh,d*x);t.sh-=s;blocked=Math.round(s);d-=Math.round(s/x);if(t.sh<=0)this.e('shbreak',{u:t})}
  // 女房役 / 主角不會死
  if(t.side===0&&d>=t.hp){const y=this.A.find(u=>u.id==='yuu'&&u.hp>0&&u!==t);
   if(y&&!this.once.yuu){this.once.yuu=1;this.e('trait',{u:y,s:'接殺！'});d=0}
   else if(t.id==='mc'&&this.tp('immortal')&&!this.once.imm){this.once.imm=1;d=t.hp-1;this.add(t,'atk+',this.tp('immortal'),99);this.trope('immortal')}}
  const over=Math.max(0,d-t.hp);const real=Math.min(d,t.hp);t.hp-=real;t.hits++;
  this.e('hit',{a,tg:t,d:d+blocked,crit,up,dn,chain:a.side===0?this.chain:0,skill:o.skill,tags,blocked,dead:t.hp<=0,hp:t.hp});
  if(a.side===0){this.log.dmg[a.id]=(this.log.dmg[a.id]||0)+real;if(d>this.log.max){this.log.max=d;this.log.maxBy=a.id}if(crit)this.gain(3);const lc=a.m.leech+(o.leech||0);if(lc&&real)this.heal(a,real*lc)}else this.gain(1);
  if(t.hp<=0)this.die(t,a,over);
  return d}
 trope(id){this.e('trope',{id});this.log['t_'+id]=(this.log['t_'+id]||0)+1}
 die(t,a,over){t.b=[];if(t.side){this.kills.push(t);if(a.id==='haru'&&a.k<5){a.k++;this.add(a,'atk+',.08+a.k*1e-6,99)}
   if(a.id==='akane'){t.gx=1.5;this.steal=(this.steal||0)+1}
   if(a.id==='kijima'&&over>0){const n=this.live(1)[0];if(n){n.hp-=Math.min(n.hp,over);this.e('hit',{a,tg:n,d:over,chain:0,tags:['大掃除'],dead:n.hp<=0,hp:n.hp});if(n.hp<=0)this.die(n,a,0)}}
   if(t.boss&&t.gm.clone)for(const x of this.live(1)){x.hp=0;this.kills.push(x);this.e('hit',{a,tg:x,d:0,chain:0,tags:['消散'],dead:true,hp:0})}
  }else{if(!this.log.f1)this.log.f1=t.id;this.log.ko[t.id]=1;this.gain(10);
   if(t.flag&&!t.rv){t.flag=0;if(!this.once.flag){this.once.flag=1;this.trope('flag');this.rh=Math.max(0,this.rh-45);this.gain(45);for(const u of this.live(0))this.add(u,'atk+',this.tp('flag'),99)}}
   if(this.tp('flashback')&&!this.once.fb&&!t.rv){this.once.fb=1;this.trope('flashback');for(const u of this.live(0))this.add(u,'atk+',this.tp('flashback'),99)}
  }}
 target(a){const L=this.live(1-a.side);if(!L.length)return null;
  if(a.side===0){if(this.ct){if(this.ct.hp>0)return this.ct;this.chain=Math.max(0,this.chain-1);this.ct=null}
   const low=l=>l.reduce((x,y)=>x.hp+x.sh<=y.hp+y.sh?x:y),P=this.policy;
   if(P==='snatch'){const s=L.filter(u=>u.gm.snatch);if(s.length)return low(s)}
   if(P==='boss'){const s=L.filter(u=>u.boss||u.elite);if(s.length)return low(s)}
   if(P==='elem'){const s=L.filter(u=>EL[a.el].beat===u.el);if(s.length)return low(s)}
   if(P==='fast')return L.reduce((x,y)=>x.spd>=y.spd?x:y);
   return low(L)}
  const w=L.map(u=>(u.row?1:2.6)*(u.id==='iwa'?2:1)*(this.buf(u,'taunt')?4:1));let x=this.r()*w.reduce((p,q)=>p+q,0);for(let i=0;i<L.length;i++)if((x-=w[i])<=0)return L[i];return L[0]}
 fx(a,L,F2,mulS){for(const[k,v0,n,p]of F2){let v=v0*(mulS||1);const al=this.live(a.side);
  if(k==='stun'){for(const t of L)if(t.hp>0&&this.r()<p*(t.boss?.45:1)){if(this.buf(t,'stun'))continue;this.add(t,'stun',1,1);this.e('st',{u:t,s:'定身'})}}
  else if(k==='burn'){for(const t of L)if(t.hp>0){t.burnA=a.atk*v;this.add(t,'burn',1,n)}}
  else if(k==='def-'||k==='atk-'||k==='slow'){for(const t of L)if(t.hp>0){this.add(t,k,v*(t.boss?.6:1),n);this.e('st',{u:t,s:{'def-':'破防','atk-':'攻↓','slow':'變慢'}[k]})}}
  else if(k==='atk+'||k==='def+'||k==='spd+'||k==='chain'){for(const u of al)this.add(u,k,v,n);this.e('teamst',{side:a.side,s:{'atk+':'攻擊↑','def+':'減傷','spd+':'速度↑','chain':'聯動↑'}[k]})}
  else if(k==='heal'){const h=v*(1+a.m.heal);for(const u of al)this.heal(u,u.mhp*h)}
  else if(k==='shield'){for(const u of al){u.sh=Math.max(u.sh,u.mhp*v)}this.e('teamst',{side:a.side,s:'護盾'})}
  else if(k==='taunt')this.add(a,'taunt',1,n);
  else if(k==='hype')this.gain(v);
  else if(k==='cdr')for(const u of al)if(u!==a&&u.cd>0)u.cd-=v0;
  else if(k==='leech'){}
  else if(k==='revive'){const d=this.A.find(u=>u.hp<=0&&!u.rv);if(d&&a.side===0){d.rv=1;d.hp=Math.round(d.mhp*v);d.b=[];d.flag=0;this.e('revive',{u:d,hp:d.hp})}}}}
 *run(){const T0=this.r;this.e('start',{});
  const fl=this.tp('flag');if(fl){const x=this.live(0).reduce((p,q)=>p.mhp<=q.mhp?p:q);x.flag=1;this.e('st',{u:x,s:'立旗'})}
  if(this.has('sakuma'))this.A.forEach(u=>u.cd=Math.max(0,u.cd-1));
  if(this.has('alessa'))this.A.forEach(u=>u.sh=u.mhp*.12);
  if(this.tp('twoep'))this.A.forEach(u=>u.cd++);
  yield this.flush(1);
  while(!this.over&&this.round<40){this.round++;this.chain=0;this.ct=null;this.last=null;this.rh=0;let snatched=0,firstDone=0,before=0;
   const alive=[...this.live(0),...this.live(1)];
   if(this.tp('onsen')&&this.round%4===1){this.trope('onsen');for(const u of this.live(0))if(this.round===1)u.sh=Math.max(u.sh,u.mhp*this.tp('onsen'));else this.heal(u,u.mhp*this.tp('onsen'))}
   if(this.has('elis'))for(const u of this.live(0))this.heal(u,u.mhp*.03);
   if(this.sing&&this.song==='s2')for(const u of this.live(0))this.heal(u,u.mhp*.14);
   const dr=this.A.find(u=>u.id==='draft'&&u.hp>0);if(dr){const x=pick([['atk+',.3],['crit+',.4],['def+',.35]],this.r);this.add(dr,x[0],x[1],1)}
   // 頭目回合開頭
   const B=this.live(1).find(u=>u.boss);
   if(B){const R=this.round;
    if(B.gm.timer&&R===9){this.e('gm',{u:B,s:'時間到，強制收播！'});for(const u of this.live(0)){u.hp=0;this.log.ko[u.id]=1}this.log.timer=1;this.over=-1;yield this.flush(2);break}
    if(B.gm.shield&&R%4===1){B.sh=B.mhp*.11;this.e('gm',{u:B,s:'贊助商護盾張開'})}
    if(B.gm.shift&&R%2===0){const k=['hot','cool','wave','heal'];B.el=k[(k.indexOf(B.el)+1)%4];this.e('gm',{u:B,s:'換人設：'+EL[B.el].n})}
    if(B.gm.nuke&&R%3===2)this.e('gm',{u:B,s:'下回合要放大招了！'});
    if(B.gm.eat&&R%2===0){let n=0;for(const u of this.live(0)){n+=u.b.filter(b=>b.k==='atk+'||b.k==='def+'||b.k==='spd+').length;u.b=u.b.filter(b=>!(b.k==='atk+'||b.k==='def+'||b.k==='spd+'))}if(n){this.add(B,'atk+',Math.min(.4,.05*n)+R*1e-6,99);this.e('gm',{u:B,s:'蹭走了你們的流量'})}}
    if(B.gm.summon&&R%3===0&&this.live(1).length<4){for(let i=0;i<2;i++){const w=W.find(w=>w.b===B.id||w.m.includes(B.id)||w.c.includes(B.id))||W[0],m=mob(w,i,B.lv,1),z=B.mhp*.05/m.mhp;m.mhp=Math.round(m.mhp*z);m.atk=B.atk*.4;m.def=B.def;if(this.mod==='spd')m.spd*=1.2;m.uid=100+this.E.length;m.hp=m.mhp;m.sh=0;m.b=[];m.cd=0;m.k=m.hits=0;m.minor=1;this.E.push(m);this.e('join',{u:m})}this.e('gm',{u:B,s:'臨時演員，上場！'})}
    if(B.gm.axe&&R%3===0){if(this.sing)this.e('gm',{u:B,s:'歌聲擋住了斧頭！',good:1});else{for(const u of this.live(0)){u.hp=Math.max(1,Math.round(u.hp/2))}const c=this.script.filter(t=>!t.torn);let s='腰斬！';if(c.length){const x=pick(c,this.r);x.torn=1;s+='「'+T[x.id].n+'」被撕掉了'}this.e('gm',{u:B,s,axe:1})}}
   }
   const Q=[];for(const u of [...this.live(0),...this.live(1)]){Q.push({u,s:this.speed(u)*(.97+this.r()*.06)});if(u.gm&&u.gm.swift)Q.push({u,s:this.speed(u)*.72*(.97+this.r()*.06)})}
   Q.sort((a,b)=>b.s-a.s);this.e('round',{n:this.round,q:Q.map(x=>x.u)});yield this.flush(.5);
   const lastA=[...Q].reverse().find(x=>x.u.side===0);let foeActed=0;
   for(const q of Q){const u=q.u;if(u.hp<=0||this.over)continue;
    if(this.buf(u,'stun')){u.b=u.b.filter(b=>b.k!=='stun');this.e('skip',{u,s:'定身中'});yield this.flush(.5);continue}
    if(u.side===0){this.actA(u,{last:q===lastA,before,first:!foeActed&&!firstDone});before++;if(this.acted){firstDone=1}
     if(this.check()){yield this.flush(1);break}
     // 搶拍
     if(this.chain>=3&&!snatched&&!(this.sing&&this.song==='s1')){const s=this.live(1).find(x=>x.gm.snatch&&x!==this.ct&&!this.buf(x,'stun'));if(s&&!(this.has('nia')&&this.round<=3)){yield this.flush(1);snatched=1;this.e('gm',{u:s,s:'搶拍！'});this.brk(s);this.actE(s);foeActed=1}}
    }else{foeActed=1;if(u.boss&&this.tp('villain')&&!u.talk&&this.r()<Math.min(.25,this.tp('villain'))){u.talk=1;this.trope('villain');this.e('skip',{u,s:'正在解說自己的能力'});yield this.flush(1);continue}
     u.talk=0;if(!(this.sing&&this.song==='s1'))this.brk(u);this.actE(u)}
    this.maybeSing();const c=this.check();yield this.flush(1);if(c)break}
   if(this.over)break;
   for(const u of [...this.live(0),...this.live(1)]){if(this.buf(u,'burn')){const d=Math.max(1,Math.round(u.burnA*(u.boss?.8:1)));u.hp-=Math.min(u.hp,d);this.e('hit',{a:u,tg:u,d,chain:0,tags:['灼燒'],dead:u.hp<=0,dot:1,hp:u.hp});if(u.hp<=0)this.die(u,{id:'',k:9},0)}u.b=u.b.filter(b=>b.k==='stun'||--b.n>0)}
   if(this.sing&&--this.sing===0)this.e('song',{on:0});
   this.check();yield this.flush(.3)}
  if(!this.over)this.over=-1;this.e('end',{win:this.over>0});yield this.flush(1)}
 brk(u){if(this.chain>=2){this.log.broke++;this.log.brokeBy[u.n]=(this.log.brokeBy[u.n]||0)+1}if(this.chain>0){this.log.chainSum+=this.chain;this.log.chainN++}this.chain=0;this.ct=null;this.last=null}
 check(){if(this.over)return 1;if(!this.live(1).length)this.over=1;else if(!this.live(0).length)this.over=-1;return this.over}
 flush(w){const e=this.ev;this.ev=[];if(w>=1)this.acts++;return{w,e}}
 useSk(u){if(!u.sk)return 0;if(u.cd>0){u.cd--;return 0}
  if(u.sk.k==='sup'){const h=u.sk.fx.some(f=>f[0]==='heal'),o=u.sk.fx.some(f=>!['heal','revive'].includes(f[0]));if(h&&!o&&!this.A.some(x=>x.hp<=0&&!x.rv)&&Math.min(...this.live(u.side).map(x=>x.hp/x.mhp))>.78)return 0;if(h&&o&&Math.min(...this.live(u.side).map(x=>x.hp/x.mhp))>.92&&!u.sk.fx.some(f=>f[0]==='hype'||f[0]==='chain'))return 0}
  u.cd=Math.max(1,u.sk.cd+(u.m.cd||0)+(u.side===0&&this.tp('twoep')?1:0));return 1}
 actA(u,o){this.acted=0;const sk=this.useSk(u),s2=u.s>1,mS=s2?1.35:1;
  if(sk){this.skn++;o.skill=1;o.third=this.skn%3===0;if(o.third&&this.tp('third'))this.trope('third');this.gain(4);
   this.e('skill',{u,n:s2?u.sk.n2:u.sk.n});}
  if(sk&&u.sk.k==='sup'){this.fx(u,this.live(1),u.sk.fx,mS*(u.id==='sara'&&u.row?1.2:1)*(1+(u.m.skill||0)*.5))}
  else{const t=this.target(u);if(!t)return;this.chain=Math.min(5,Math.max(this.chain,this.sing&&this.song==='s1'?1:0)+1);this.ct=t;this.acted=1;const n=this.chain;
   if(n>1)this.gain(3*(n-1));if(n===5)this.log.five++;this.log.best=Math.max(this.log.best,n);
   if(!sk)this.e('atk',{u,tg:t,chain:n});
   const pr=n>1&&this.last&&PAIRS.find(p=>(p[0]===u.id&&p[1]===this.last.id)||(p[1]===u.id&&p[0]===this.last.id));
   if(u.id==='zero'&&n>1&&u.k<8){u.k++;this.add(u,'atk+',.05+u.k*1e-6,99)}
   if(n===4&&this.tp('friend')){this.trope('friend');for(const x of this.live(0))this.heal(x,x.mhp*this.tp('friend'))}
   const m=(sk?u.sk.m*mS:1),lee=sk?(u.sk.fx.find(f=>f[0]==='leech')||[0,0])[1]:0;
   if(sk&&u.sk.k==='aoe'){const L=[t,...this.live(1).filter(x=>x!==t)];for(const x of L){const sv=this.chain;if(x!==t)this.chain=0;this.dmg(u,x,m,{...o,leech:lee});this.chain=sv}this.fx(u,L,u.sk.fx,mS)}
   else{this.dmg(u,t,m,{...o,leech:lee});if(sk)this.fx(u,[t],u.sk.fx,mS)}
   if(t.hp>0){if(u.id==='yomi'&&this.r()<.12*(t.boss?.45:1)&&!this.buf(t,'stun')){this.add(t,'stun',1,1);this.e('st',{u:t,s:'嚇到了'})}if(u.id==='yuki')this.add(t,'slow',.15,1)}
   if(pr&&!this.once['p'+this.round+pr[2]]){this.once['p'+this.round+pr[2]]=1;const l=this.last;this.e('pair',{a:l,b:u,n:pr[2]});const tt=t.hp>0?t:this.live(1)[0];if(tt){const k0=u.atk;u.atk=(u.atk+l.atk)/2;this.dmg(u,tt,pr[3],{});u.atk=k0}this.gain(10);(this.newPairs=this.newPairs||{})[pr[2]]=1}
   this.last=u;
   if(n===4&&t.gm&&t.gm.counter&&t.hp>0&&u.hp>0){this.e('gm',{u:t,s:'看穿了！'});this.dmg(t,u,1.8,{})}}
  if(u.id==='lulu'){const x=this.live(0).reduce((p,q)=>p.hp/p.mhp<=q.hp/q.mhp?p:q);this.heal(x,u.atk*.6*(1+u.m.heal))}}
 actE(u){const nk=u.gm&&u.gm.nuke&&this.round%3===0;
  if(nk){this.e('skill',{u,n:'預告過的大招'});for(const t of this.live(0))this.dmg(u,t,this.nk||1.25,{skill:1});this.riposte(u);return}
  const sk=u.elite&&u.sk&&this.useSk(u);const t=this.target(u);if(!t)return;
  if(sk){this.e('skill',{u,n:u.sk.n});if(u.sk.k==='aoe')for(const x of this.live(0))this.dmg(u,x,u.sk.m*.8,{skill:1});else this.dmg(u,t,u.sk.m*.75,{skill:1})}
  else{this.e('atk',{u,tg:t,chain:0});this.dmg(u,t,1,{})}
  this.riposte(u)}
 riposte(u){const t=this.A.find(x=>x.id==='kai2'&&x.hp>0);if(t&&u.hp>0&&t.hits-(t.rh||0)>=3){t.rh=t.hits;this.e('trait',{u:t,s:'反擊程式'});const c=this.chain;this.chain=0;this.dmg(t,u,1.2,{});this.chain=c}}
}
function mk(G,o={}){const r=o.r||Math.random,boss=!!o.boss,foes=o.mara?maraParty(G,o.mara,r):party(G,G.stage,boss,r);
 const b=new Battle({r,allies:G.team.map(id=>derive(G,id)),foes,script:G.script.filter(id=>G.tp[id]).map(id=>({id,v:tval(G,id)})),song:G.songs.length?G.song:null,policy:G.policy,hype:(boss||o.mara?0:Math.min(F.keep,G.hype||0))+pk(G,'open'),boss,mod:o.mara?o.mod:loopMod(G,G.stage)});b.sx=pk(G,'song');b.nk=G.loop?.95:1.25;
 b.sndUp=.02*G.up.snd;b.stage=G.stage;return b}
const tval=(G,id)=>T[id].v*TM[G.tp[id].r]*G.tp[id].q;
// ───── 獎勵
function giveXp(G,id,x){const c=G.ch[id];let up=0;if(c.lv>=cap(c,G)){c.bank=(c.bank||0)+x*.5;return 0}if(c.lv<c.top)x*=4;c.xp+=x;while(c.lv<cap(c,G)&&c.xp>=F.xpNeed(c.lv)){c.xp-=F.xpNeed(c.lv);c.lv++;up++;if(c.lv>=c.top){c.top=c.lv}}return up}
function unbank(G,id){const c=G.ch[id],b=c.bank||0;c.bank=0;return b?giveXp(G,id,b):0}
function gearScore(it,id){const b=C[id],w=b.sk.k==='sup'?{atk:.5,hp:1.1,def:.8,crit:.4,cdmg:.2,spd:.004,skill:.2,chain:.5,hype:1.1,heal:.9}:b.row===0&&b.hp>=115?{atk:.9,hp:1,def:.8,crit:.8,cdmg:.35,spd:.002,skill:.6,chain:.7,hype:.6,heal:0}:{atk:1.2,hp:.5,def:.35,crit:1.1,cdmg:.5,spd:.002,skill:.7,chain:.9,hype:.6,heal:0};let s=0;for(const k in it.af)s+=it.af[k]*(w[k]||0);return s}
function mkGear(lv,r,min){const k=pick(['w','a','c'],r),x=r();let q=x<.5?0:x<.8?1:x<.94?2:x<.988?3:4;q=Math.max(q,min||0);const p=1+lv/22,af={},put=(a,m)=>{const v=GEAR.af[a][1]*m*(.8+r()*.4);af[a]=(af[a]||0)+(a==='spd'?Math.round(v):+v.toFixed(3))};
 if(k==='w')put('atk',1.3*p*(1+q*.18));else if(k==='a'){put('hp',1.2*p*(1+q*.18));put('def',.8*p)}else put(pick(['crit','hype','chain','skill','heal'],r),1.1+lv/60);
 const ks=Object.keys(GEAR.af);for(let i=0;i<q;i++){const a=pick(ks,r);put(a,['atk','hp','def'].includes(a)?.6*p:.75+lv/90)}
 return{k,i:Math.floor(r()*5),q,lv:Math.round(lv),af,id:Math.floor(r()*1e9)}}
const gearGold=it=>Math.round(F.goldMob(it.lv)*(1+it.q*2)*2);
function autoEquip(G){let n=0;const ids=[...G.team];for(let p=0;p<2;p++)for(const id of ids){const c=G.ch[id];for(const k of['w','a','c']){let bi=-1,bs=c.gear[k]?gearScore(c.gear[k],id):0;G.bag.forEach((it,i)=>{if(it.k===k&&!it.lock){const s=gearScore(it,id);if(s>bs*1.03+1e-9){bs=s;bi=i}}});if(bi>=0){const it=G.bag.splice(bi,1)[0];if(c.gear[k])G.bag.push(c.gear[k]);c.gear[k]=it;n++}}}return n}
function sellBag(G,maxQ){let g0=0;G.bag=G.bag.filter(it=>{if(it.lock||it.q>maxQ)return true;g0+=gearGold(it);return false});G.gold+=g0;return g0}
function addTrope(G,id,rr,r){const q=+(.85+r()*.3).toFixed(3),o=G.tp[id];if(!o){G.tp[id]={r:rr,q,n:[0,0,0,0]};autoSlot(G,id);return'new'}
 if(rr>o.r){o.n[o.r]++;o.r=rr;o.q=Math.max(o.q,q);merge(o,r);return'up'}if(rr===o.r&&q>o.q)o.q=q;o.n[rr]++;return merge(o,r)?'merge':'dup'}
function merge(o,r){let m=0;for(let i=0;i<3;i++)while(o.n[i]>=(o.r===i?2:3)){o.n[i]-=(o.r===i?2:3);m=1;if(o.r===i){o.r++;o.q=+Math.max(o.q,.85+r()*.3).toFixed(3)}else if(o.r===i+1)o.n[i+1]++;else o.n[i+1]++}return m}
function autoSlot(G,id){const c=T[id].cat;if(G.script.length<slots(G)&&G.script.filter(x=>T[x].cat===c).length<2)G.script.push(id)}
function tropePool(G){const w=G.loop?8:Math.floor(G.max/4);return Object.values(T).filter(t=>t.w<=w).map(t=>t.id)}
const tropeR=(s,r)=>{const x=r();return x<.03+s*.0012?2:x<.2+s*.004?1:0};
// 一場勝利的獎勵；回傳摘要
function reward(G,b,r,o={}){const R={gold:0,xp:0,gear:[],trope:[],sign:[],bond:[],lvup:[]},s=b.stage;let g0=0,x0=0;
 for(const k of b.kills){const q=k.minor?.3:k.boss?7:k.elite?2:1;g0+=F.goldMob(k.lv)*q*(k.gx||1);x0+=F.xpMob(k.lv)*q}
 g0*=b.goldMul*(b.tp('budget')?.7:1)*(1+pk(G,'gold'));if(!G.stat.win)g0+=30;x0*=(1+.05*G.up.cut)*(1+pk(G,'xp'));R.gold=Math.round(g0);R.xp=Math.round(x0);G.gold+=R.gold;
 const el=b.kills[0]?b.kills[0].lv:1;for(const id in G.ch){const c=G.ch[id],in_=G.team.includes(id);let x=x0*(in_?1:.6);const ov=(c.s>1?c.lv-10:c.lv)-el-4;if(ov>0)x*=Math.max(.08,1-.13*ov);const u=giveXp(G,id,x);if(u&&in_)R.lvup.push(id)}
 const gd=!G.stat.win?1:b.boss?2+(r()<.5?1:0):(r()<.2?1:0);for(let i=0;i<gd;i++){const it=mkGear(el,r,b.boss?1:0);R.gear.push(it)}
 if(b.steal&&r()<.12*b.steal)R.gear.push(mkGear(el,r,0));
 for(const it of R.gear)G.bag.push(it);const nw=R.gear.filter(it=>it.q<2);if(G.autoEq&&R.gear.length)R.eq=autoEquip(G);if(G.autoSell&&nw.length)for(const it of nw){const i=G.bag.indexOf(it);if(i>=0&&!Object.keys(G.ch).some(id=>{const g=G.ch[id].gear[it.k];return!g||gearScore(it,id)>gearScore(g,id)})){G.bag.splice(i,1);G.gold+=gearGold(it)}}if(G.bag.length>60){G.bag.sort((a,c)=>(c.lock?9:0)+c.q-(a.lock?9:0)-a.q||c.lv-a.lv);while(G.bag.length>50){const it=G.bag.pop();G.gold+=gearGold(it)}}
 if(G.stat.win===3&&!G.loop&&!G.tp.bread){R.trope.push(['bread',0,addTrope(G,'bread',0,r)])}else if(b.boss||r()<.032){const id=pick(tropePool(G),r),rr=Math.max(b.boss&&s>12?1:0,tropeR(s,r));R.trope.push([id,rr,addTrope(G,id,rr,r)])}
 for(const k of b.kills)if(k.char&&!k.boss){const id=k.char,m=G.miss[id]||0;const p=m>=F.pity-1||(id==='yomi'&&!G.ch.yomi)?1:F.signBase+F.signStep*m;if(r()<p){G.miss[id]=0;sign(G,id,R)}else{G.miss[id]=m+1;R.fail=[id,m+1,G.ch[id]?1:0]}}
 if(b.newPairs)for(const n in b.newPairs)if(!G.pairs[n]){G.pairs[n]=1;(R.pair=R.pair||[]).push(n)}
 if(!b.boss)G.hype=Math.min(F.keep,b.hype);G.stat.win++;G.stat.song+=b.log.songs;G.stat.chain5+=b.log.five;if(b.log.max>G.stat.maxHit){G.stat.maxHit=b.log.max;G.stat.maxBy=b.log.maxBy}
 return R}
function sign(G,id,R){if(G.ch[id]){if(G.ch[id].bond<10){G.ch[id].bond++;R.bond.push(id)}return}
 const av=G.team.reduce((a,i)=>a+(G.ch[i].s>1?50:G.ch[i].lv),0)/G.team.length;G.ch[id]=newCh(Math.max(1,Math.min(50,Math.round(av*.95))));if(G.team.length<5)G.team.push(id);R.sign.push(id)}
// 頭目過關；回傳事件
function clearBoss(G,R,r){const s=G.stage,w=stageW(s),e=stageE(s),O={};
 if(s===G.max&&!(s===35&&dn(G).w9)){
  if(G.loop){if(e===3){G.ld[w.id]=1;O.finale=w.id;O.tk=w.id==='w9'?6:2;G.tk+=O.tk;for(const c of w.c)sign(G,c,R);const rr=r()<.5?3:2;R.trope.push([w.tr,rr,addTrope(G,w.tr,rr,r)])}G.max=Math.min(35,s+1);if(G.auto&&s<35)G.stage=s+1;G.prog=0;return O}
  const bc=bossChar(s);if(e===0&&bc&&!G.ch[bc])sign(G,bc,R);
  if(s===0){addTrope(G,'flag',0,r);R.trope.push(['flag',0,'new'])}
  if(s===1){addTrope(G,'flashback',0,r);R.trope.push(['flashback',0,'new']);G.songs.push('s1');O.song='s1'}
  if(e===3){G.done[w.id]=1;O.finale=w.id;if(w.id==='w9')sign(G,'draft',R);else for(const c of w.c)if(!G.ch[c])sign(G,c,R);
   addTrope(G,w.tr,1,r);R.trope.push([w.tr,1,'up']);for(const k in S)if(S[k].w===w.id&&!G.songs.includes(k)){G.songs.push(k);O.song=k;G.song=k}}
  G.max=Math.min(35,s+1)}
 if(G.auto&&s<35)G.stage=s+1;G.prog=0;return O}
const upCost=(G,k)=>Math.round(30*Math.pow(1.21,G.up[k])*(1+G.up[k]*.25));
function season2(G,id){const c=G.ch[id];if(c.s>1||c.lv<F.capS1)return false;c.s=2;c.lv=1;c.xp=0;unbank(G,id);return true}
function newLoop(G){if(!fin(G))return false;G.loop++;G.ld={};G.stage=G.max=G.prog=0;G.wait=G.wipe=G.back=0;G.hist=[];for(const id in G.ch)if(G.ch[id].s>1)unbank(G,id);return true}
const pkCost=(G,k)=>PERK[k][4]+Math.floor((G.pk[k]||0)*PERK[k][5]);
function buyPk(G,k){const c=pkCost(G,k);if(G.tk<c||(G.pk[k]||0)>=PERK[k][3])return false;G.tk-=c;G.pk[k]=(G.pk[k]||0)+1;return true}
function achv(G){const o=[];for(const a of ACH)if(!G.ach[a[0]]&&a[3](G)){G.ach[a[0]]=1;G.tk+=a[4];o.push(a)}return o}
// 下一場要不要打頭目；一場結束後的推進(遊戲、離線、測試共用)
const wantBoss=(G,off)=>G.auto&&G.stage===G.max&&G.prog>=F.need&&(G.wait||0)<=0&&!fin(G)&&!(off&&G.stage%4===3);
function settle(G,b,r,sec){const o={win:b.over>0,boss:b.boss};G.stat.time+=sec;
 if(o.win){o.R=reward(G,b,r);G.wipe=0;
  if(b.boss){const m=G.max;o.O=clearBoss(G,o.R,r);o.first=G.max>m||o.O.finale;G.lose=null;G.hist=[]}
  else{G.prog=Math.min(F.need,G.prog+1);if(G.wait>0)G.wait--;G.hist.push(+sec.toFixed(1));if(G.hist.length>20)G.hist.shift();if(G.auto&&G.stage<G.max&&!(G.wait>0)&&G.back){G.stage=G.max;G.back=0;G.prog=F.need;G.hist=[]}}}
 else{G.stat.lose++;const l=b.log,av=l.chainN?l.chainSum/l.chainN:0,bb=Object.entries(l.brokeBy).sort((x,y)=>y[1]-x[1])[0];
  o.why={boss:b.boss,round:b.round,av:+av.toFixed(1),by:bb,timer:l.timer,left:Math.round(100*b.E.reduce((a,u)=>a+Math.max(0,u.hp),0)/b.E.reduce((a,u)=>a+u.mhp,0)),songs:l.songs};
  if(b.boss){G.wait=F.need;G.lose=o.why}else{G.wipe=(G.wipe||0)+1;if(G.wipe>=3&&G.stage>0&&G.auto){G.stage--;G.back=1;G.wipe=0;G.wait=20;G.hist=[]}}}
 return o}
const speedOf=G=>G.done.w4?3:G.done.w1?2:1;
// 讀檔時補齊缺的欄位(舊存檔、殘缺存檔)
function fix(o){const f=fresh(),G=Object.assign(f,o),b=fresh();G.ld=G.ld||{};G.pk=G.pk||{};G.ach=G.ach||{};G.tips=o.tips||(G.stat.win>60?{cast:1,chain:1,press:1,card:1,lose:1}:{});G.tk=G.tk||0;for(const k of['up','stat','mara'])G[k]=Object.assign(b[k],o[k]||{});for(const id in G.ch){if(!C[id]){delete G.ch[id];continue}const c=G.ch[id]=Object.assign(newCh(1),G.ch[id]);if(!Array.isArray(c.br)||c.br.length<2)c.br=[0,0];c.gear=c.gear||{}}if(!G.ch.mc)G.ch.mc=newCh(1);for(const id in G.tp)if(!T[id])delete G.tp[id];G.team=G.team.filter(i=>G.ch[i]).slice(0,5);if(!G.team.length)G.team=['mc'];G.script=G.script.filter(i=>G.tp[i]);return G}
// 某角色從第幾話(0起)開始以失控狀態出現
const meetEp=id=>{const w=W.find(w=>w.c.includes(id));return w&&w.c.length>1?[1,1,2][w.c.indexOf(id)]:-1};
root.Sim={fix,dn,fin,loopMod,loopGm,eLv,newLoop,unbank,pkCost,buyPk,achv,pk,meetEp,bossChar,wantBoss,settle,speedOf,stageOf:s=>[Math.floor(s/4),s%4],mob,foe,fresh,newCh,derive,power,party,Battle,mk,reward,clearBoss,mkGear,gearScore,gearGold,autoEquip,sellBag,addTrope,autoSlot,slots,cap,tval,upCost,season2,stageW,stageE,sign,giveXp,g,tropePool,mods};
if(typeof module!=='undefined')module.exports=root.Sim;
})(typeof module!=='undefined'?globalThis:window);
