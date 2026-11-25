'use strict';
const SAVE_V=4;
const RM=typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches;
const fmt=v=>v>=1000?(v/1000).toFixed(1)+' mi':Math.round(v)+' mil';
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
/* RNG: use ?seed=123 na URL para partidas reproduzíveis (útil para depurar e balancear) */
const seedParam=new URLSearchParams(location.search).get('seed');
const mulberry=a=>()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};
const R01=seedParam!==null?mulberry(Number(seedParam)||1):Math.random.bind(Math);
/* ===== utilitários ===== */
const $=(s,r=document)=>r.querySelector(s);
const rnd=(a,b)=>a+R01()*(b-a);
const ri=(a,b)=>Math.floor(rnd(a,b+1));
const pick=a=>a[Math.floor(R01()*a.length)];
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const pois=l=>{const L=Math.exp(-l);let k=0,p=1;do{k++;p*=R01();}while(p>L);return k-1;};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const SAVE='carreira-craque-27';

/* ===== dados ===== */
const COUNTRIES={BR:{n:'Brasil',l:'Brasileirão'},EN:{n:'Inglaterra',l:'Premier League'},ES:{n:'Espanha',l:'La Liga'}};
const CL=[
['FLA','Flamengo','BR',80,'#d6001c','#111111'],['PAL','Palmeiras','BR',79,'#0b7a3e','#ffffff'],
['SAO','São Paulo','BR',75,'#f4f4f4','#e30613'],['COR','Corinthians','BR',74,'#f2f2f2','#111111'],
['GRE','Grêmio','BR',72,'#1b8ad3','#111111'],['SAN','Santos','BR',70,'#f4f4f4','#111111'],
['MCI','Man. City','EN',90,'#6cabdd','#ffffff'],['ARS','Arsenal','EN',88,'#ef0107','#ffffff'],
['LIV','Liverpool','EN',87,'#c8102e','#f6eb61'],['CHE','Chelsea','EN',83,'#034694','#ffffff'],
['MUN','Man. United','EN',82,'#da291c','#111111'],['TOT','Tottenham','EN',81,'#f4f4f4','#132257'],
['RMA','Real Madrid','ES',91,'#f4f4f4','#febe10'],['BAR','Barcelona','ES',89,'#a50044','#004d98'],
['ATM','Atlético Madrid','ES',85,'#cb3524','#272e61'],['SEV','Sevilla','ES',78,'#f4f4f4','#d4021d'],
['VAL','Valencia','ES',77,'#f4f4f4','#f28a00'],['ATH','Athletic Club','ES',76,'#ee2523','#f4f4f4']
].map(([id,name,country,ovr,c1,c2])=>({id,name,country,ovr,c1,c2}));
const CM=Object.fromEntries(CL.map(c=>[c.id,c]));
const PATS=[(a,b)=>`linear-gradient(135deg,${a} 0 50%,${b} 50%)`,(a,b)=>`linear-gradient(90deg,${a} 0 34%,${b} 34% 66%,${a} 66%)`,(a,b)=>`linear-gradient(180deg,${a} 0 34%,${b} 34% 66%,${a} 66%)`,(a,b)=>`linear-gradient(90deg,${a} 0 50%,${b} 50%)`,(a,b)=>`linear-gradient(135deg,${a} 0 33%,${b} 33% 67%,${a} 67%)`];
const CREST_IMG=true,CREST_DIR='crests/',CREST_EXT='png'; /* coloque crests/FLA.png, crests/PAL.png... para usar escudos próprios */
const crest=(id,s=34)=>{const c=CM[id],k=[...id].reduce((x,ch)=>x+ch.charCodeAt(0),0)%PATS.length;return `<span class="crest" style="--c1:${c.c1};--c2:${c.c2};--s:${s}px;background:${PATS[k](c.c1,c.c2)}">${id}${CREST_IMG?`<img class="cimg" alt="" src="${CREST_DIR}${id}.${CREST_EXT}" onload="this.parentNode.classList.add('has-img')" onerror="this.remove()">`:''}</span>`;};

const AK=['rit','fin','pas','dri','def','fis'];
const AL={rit:'Ritmo',fin:'Finalização',pas:'Passe',dri:'Drible',def:'Defesa',fis:'Físico'};
const AS={rit:'RIT',fin:'FIN',pas:'PAS',dri:'DRI',def:'DEF',fis:'FIS'};
const POS={
 ATA:{n:'Atacante',w:{rit:.2,fin:.35,pas:.1,dri:.2,def:.05,fis:.1},att:.82},
 MEI:{n:'Meia',w:{rit:.1,fin:.15,pas:.3,dri:.25,def:.1,fis:.1},att:.66},
 VOL:{n:'Volante',w:{rit:.1,fin:.05,pas:.25,dri:.1,def:.3,fis:.2},att:.4},
 ZAG:{n:'Zagueiro',w:{rit:.15,fin:.05,pas:.1,dri:.05,def:.4,fis:.25},att:.18}
};
const ovrOf=(a,pos)=>Math.round(AK.reduce((s,k)=>s+a[k]*POS[pos].w[k],0));
const FN=['Lucas','Mateo','Rafael','Diego','Hugo','Leo','Kai','Andre','Bruno','Marco','Jonas','Theo','Ivan','Nico','Caio','Felipe','Adrian','Tomas'];
const LN=['Silva','Rocha','Duarte','Moreau','Costa','Navarro','Becker','Almeida','Ferreira','Vidal','Romero','Hughes','Santos','Mendes','Ortega','Lima','Cardoso','Bennett'];
const npcName=()=>pick(FN)+' '+pick(LN);

/* ===== estado ===== */
let G=null;
const save=()=>{try{localStorage.setItem(SAVE,JSON.stringify(G));}catch(e){}};
const valid=s=>{try{return !!(s&&typeof s==='object'&&s.p&&typeof s.p.name==='string'&&POS[s.p.pos]&&CM[s.p.club]&&s.p.a&&AK.every(k=>Number.isFinite(s.p.a[k]))
  &&Number.isFinite(s.p.age)&&Number.isFinite(s.p.pts)&&Number.isInteger(s.round)&&s.ss&&s.clubOvr&&CL.every(c=>Number.isFinite(s.clubOvr[c.id]))
  &&Array.isArray(s.hist)&&Array.isArray(s.trophies)&&Array.isArray(s.awards)&&s.career
  &&Object.keys(COUNTRIES).every(c=>s.leagues&&s.leagues[c]&&Array.isArray(s.leagues[c].rounds)&&s.leagues[c].table));}catch(e){return false;}};
const migrate=s=>{if(!('endData' in s))s.endData=null;const p=s.p;if(!Number.isFinite(p.cash))p.cash=0;if(!Number.isFinite(p.yrs))p.yrs=2;if(!('inj' in p))p.inj=null;if(!('win' in s))s.win=false;if(!s.cups){if(s.phase==='cup')s.phase='end';s.cup=null;s.cups=null;s.cupKey=null;}s.v=SAVE_V;return s;};
const load=()=>{try{const raw=localStorage.getItem(SAVE);if(!raw)return null;const d=JSON.parse(raw);return valid(d)?migrate(d):null;}catch(e){return null;}};
const wipe=()=>{try{localStorage.removeItem(SAVE);}catch(e){}};

function newPlayer(name,pos,club){
  const w=POS[pos].w,a={};
  AK.forEach(k=>{a[k]=ri(42,50)+Math.round(w[k]*38*rnd(.85,1.2));});
  let o=ovrOf(a,pos);const need=ri(56,61)-o;AK.forEach(k=>a[k]=clamp(a[k]+need,25,99));
  return {name,pos,club,age:17,a,pot:ri(84,95),pts:2,sal:0,yrs:ri(2,3),cash:0,inj:null};
}
function newGame(name,pos,club){
  const p=newPlayer(name,pos,club);
  G={v:SAVE_V,endData:null,p,season:1,year:2026,clubOvr:Object.fromEntries(CL.map(c=>[c.id,c.ovr])),hist:[],trophies:[],awards:[],career:{apps:0,goals:0,assists:0}};
  startSeason();save();
}
const ovr=()=>ovrOf(G.p.a,G.p.pos);
const myClub=()=>CM[G.p.club];
const cOvr=id=>G.clubOvr[id];

function makeRounds(ids){
  let arr=ids.slice();const n=arr.length,R=[];
  for(let r=0;r<n-1;r++){
    const m=[];for(let i=0;i<n/2;i++){let h=arr[i],a=arr[n-1-i];if((r+i)%2)[h,a]=[a,h];m.push([h,a]);}
    R.push(m);arr=[arr[0],arr[n-1],...arr.slice(1,n-1)];
  }
  return R.concat(R.map(r=>r.map(([h,a])=>[a,h])));
}
function startSeason(){
  G.leagues={};
  Object.keys(COUNTRIES).forEach(c=>{
    const ids=CL.filter(x=>x.country===c).map(x=>x.id);
    G.leagues[c]={rounds:makeRounds(ids),table:Object.fromEntries(ids.map(id=>[id,{pj:0,v:0,e:0,d:0,gp:0,gc:0,pts:0,f:[]}]))};
  });
  G.endData=null;G.win=false;G.winOffers=null;G.round=0;G.phase='league';G.cup=null;G.cups=null;G.cupKey=null;G.lastRound=[];
  G.ss={apps:0,goals:0,assists:0,rsum:0,cupApps:0,leagueRank:0,cupRes:'Não disputou',leagueTitle:false,cupTitle:false};
  G.p.sal=Math.round(4+Math.pow(Math.max(0,ovr()-50),1.75)*.55);
}
const lam=(a,b,home)=>clamp(1.25*Math.exp((cOvr(a)-cOvr(b))/17)*(home?1.1:1),.2,4.6);
function simGoals(a,b,neutral){return [pois(lam(a,b,!neutral)),pois(lam(b,a,false))];}
function applyLeague(country,h,a,hg,ag){
  const t=G.leagues[country].table,H=t[h],A=t[a];
  H.pj++;A.pj++;H.gp+=hg;H.gc+=ag;A.gp+=ag;A.gc+=hg;
  const ff=(t,x)=>{t.f=t.f||[];t.f.push(x);if(t.f.length>5)t.f.shift();};
  if(hg>ag){H.v++;A.d++;H.pts+=3;ff(H,'V');ff(A,'D');}else if(hg<ag){A.v++;H.d++;A.pts+=3;ff(A,'V');ff(H,'D');}else{H.e++;A.e++;H.pts++;A.pts++;ff(H,'E');ff(A,'E');}
}
const sorted=c=>Object.entries(G.leagues[c].table).sort((x,y)=>y[1].pts-x[1].pts||(y[1].gp-y[1].gc)-(x[1].gp-x[1].gc)||y[1].gp-x[1].gp||cOvr(y[0])-cOvr(x[0]));
function penWin(a,b){return R01()<.5+(cOvr(a)-cOvr(b))/200?a:b;}

/* ===== copas continentais: Champions League (clubes de EN e ES) e Libertadores (clubes de BR) ===== */
const CUPS={
 EU:{n:'Champions League',cs:['EN','ES'],names:['Quartas de final','Semifinais','Final']},
 SA:{n:'Copa Libertadores',cs:['BR'],names:['Semifinais','Final']}
};
const cupKeyOf=club=>CM[club].country==='BR'?'SA':'EU';
const myCup=()=>G.cups&&G.cupKey?G.cups[G.cupKey]:null;
function startCup(){
  G.cups={};G.cupKey=cupKeyOf(G.p.club);
  Object.keys(CUPS).forEach(k=>{
    const C=CUPS[k],q=[];C.cs.forEach(c=>sorted(c).slice(0,4).forEach(e=>q.push(e[0])));
    const t=q.sort((a,b)=>cOvr(b)-cOvr(a));
    const m=t.length>=8?[[t[0],t[7]],[t[3],t[4]],[t[1],t[6]],[t[2],t[5]]]:[[t[0],t[3]],[t[1],t[2]]];
    G.cups[k]={key:k,n:C.n,seeds:t,stage:0,names:C.names,matches:m,res:[],alive:t.includes(G.p.club),champ:null};
  });
  Object.keys(G.cups).forEach(k=>{if(k!==G.cupKey)simRestCup(G.cups[k]);});
  const c=myCup();
  if(!c.alive){simRestCup(c);G.phase='end';}else G.phase='cup';
}
function cupAdvance(c,w){
  if(w.length===1){c.champ=w[0];c.matches=[];return;}
  c.stage++;c.matches=[];for(let i=0;i<w.length;i+=2)c.matches.push([w[i],w[i+1]]);
}
function simRestCup(c){
  while(!c.champ){
    const w=c.matches.map(([a,b])=>{const [x,y]=simGoals(a,b,true);const win=x>y?a:y>x?b:penWin(a,b);c.res.push({st:c.names[c.stage],a,b,x,y,w:win});return win;});
    cupAdvance(c,w);
  }
  if(c.key===G.cupKey){G.ss.cupTitle=c.champ===G.p.club;if(!c.alive&&!G.ss.cupApps)G.ss.cupRes='Não classificado';}
}

/* ===== evolução ===== */
const trainCost=v=>v<70?1:v<85?2:3;
function weightedKey(wt){
  const t=AK.reduce((s,k)=>s+wt[k],0);
  let r=R01()*t;
  for(const k of AK){r-=wt[k];
    if(r<=0)return k;}
    return 'fin';
}
function seasonProgress(avg){
  const p=G.p,age=p.age,before=Object.assign({},p.a),ob=ovr();
  let n=age<=18?ri(5,8):age<=21?ri(3,6):age<=24?ri(2,4):age<=27?ri(0,2):age<=30?ri(-1,1):age<=33?ri(-3,-1):ri(-5,-2);
  if(n>0&&avg>=7.5)n+=1;
  if(n>0&&avg<6.3)n-=1;
  n=Math.round(n*3);
  const up=n>=0,wt=up?Object.fromEntries(AK.map(k=>[k,POS[p.pos].w[k]+.05])):{rit:3,fis:3,dri:1.5,fin:1,pas:.5,def:.5};
  for(let i=0;i<Math.abs(n);i++){
    if(up&&ovr()>=p.pot)break;
    const k=weightedKey(wt);p.a[k]=clamp(p.a[k]+(up?1:-1),25,99);
  }
  p.a=Object.fromEntries(AK.map(k=>[k,p.a[k]]));
  const d={};AK.forEach(k=>d[k]=p.a[k]-before[k]);
  return {d,from:ob,to:ovr()};
}
function clubDrift(boost=0){CL.forEach(c=>{const b=c.id===G.p.club?boost:0;G.clubOvr[c.id]=clamp(Math.round(G.clubOvr[c.id]+(c.ovr-G.clubOvr[c.id])*.3+rnd(-1.6,1.6)+b),62,95);});}

/* ===== prêmios ===== */
function awardsFor(){
  const s=G.ss,p=G.p,apps=s.apps,avg=apps?s.rsum/apps:0,g=s.goals,a=s.assists,out=[];
  const elig=apps>=5;
  const top=Math.round(95+rnd(-8,8)),other=npcName();
  const mine=Math.round((avg-6)*20+g*2.2+a*1.4+(s.leagueTitle?8:0)+(s.cupTitle?14:0));
  out.push({k:'bola',t:'Bola de Ouro',won:elig&&mine>top*.82,d:elig?`Sua pontuação ${Math.max(0,mine)} contra ${Math.round(top*.82)} de ${other}`:'Precisa de 5 jogos na temporada'});
  const npcG=ri(10,15);
  out.push({k:'chuteira',t:'Chuteira de Ouro',won:g>npcG,d:`Você marcou ${g}; o artilheiro rival fez ${npcG}`});
  const mvp=Math.round((avg-6)*20+(g+a)*1.5+(s.leagueTitle?6:0)),npcM=Math.round(52+rnd(-8,10));
  out.push({k:'mvp',t:'Craque do Campeonato',won:elig&&mvp>npcM,d:`Pontos ${Math.max(0,mvp)} contra ${npcM}`});
  out.push({k:'garcom',t:'Garçom de Ouro',won:a>ri(5,8),d:`${a} assistências na temporada`});
  if(p.age<=21){const y=Math.round((avg-6)*18+(g+a)*1.2),n=Math.round(38+rnd(-6,8));out.push({k:'revel',t:'Revelação do Ano',won:elig&&y>n,d:`Pontos ${Math.max(0,y)} contra ${n}`});}
  out.push({k:'time',t:'Seleção do Ano',won:elig&&avg>=7.3,d:`Nota média ${avg.toFixed(2)}`});
  return out;
}
function makeOffers(){
  const o=ovr(),p=G.p;
  let pool=CL.filter(c=>c.id!==p.club&&cOvr(c.id)<=o+8&&cOvr(c.id)>=o-12);
  if(!pool.length)pool=CL.filter(c=>c.id!==p.club).sort((a,b)=>Math.abs(cOvr(a.id)-o)-Math.abs(cOvr(b.id)-o)).slice(0,3);
  pool=pool.sort(()=>R01()-.5).slice(0,3);
  const mk=c=>({club:c.id,sal:Math.round(4+Math.pow(Math.max(0,o-50),1.75)*.55*(1+(cOvr(c.id)-o)/80)),role:roleFor(o,cOvr(c.id))});
  const left=Math.max(0,p.yrs),fee=left>0?Math.round(left*p.sal*38*.5):0;
  const stay={...mk(CM[p.club]),stay:true,yrs:left>0?left:ri(2,4)};if(left>0)stay.sal=p.sal;
  return [stay,...pool.map(c=>({...mk(c),yrs:ri(1,5),fee}))];
}
function startChance(o,c){return clamp(.55+(o-c+10)/16,.08,1);}
function roleFor(o,c){const s=startChance(o,c);return s>=.8?'Titular':s>=.45?'Disputa vaga':'Reserva';}
/* ===== campo em pixel art (320x180, estilo PS2) ===== */
function createPitch(cv,homeClub,awayClub,ownTeam,meIdx){
  const ctx=cv.getContext('2d');ctx.imageSmoothingEnabled=false;
  const W=320,H=180,PX=8,PY=44,PW=304,PH=130;
  const bg=document.createElement('canvas');bg.width=W;bg.height=H;const b=bg.getContext('2d');
  // arquibancada
  const sg=b.createLinearGradient(0,0,0,42);sg.addColorStop(0,'#0a0f24');sg.addColorStop(1,'#26304e');b.fillStyle=sg;b.fillRect(0,0,W,42);
  const cc=['#c0392b','#e8e8e8','#2f6fd0','#f1c40f','#2e9b4a','#bbbbbb','#8e44ad',homeClub.c1,homeClub.c1,homeClub.c2];
  for(let y=4;y<36;y+=2)for(let x=(y/2%2)*1;x<W;x+=2){b.globalAlpha=.35+y/60;b.fillStyle=cc[(R01()*cc.length)|0];b.fillRect(x,y,1,1);}
  b.globalAlpha=1;
  for(let x=0;x<W;x+=24){b.fillStyle=x%48?'#0f3d2a':'#ffb81c';b.fillRect(x,36,24,6);b.fillStyle='rgba(255,255,255,.55)';b.fillRect(x+3,38,12,2);}
  // gramado
  const hv=[...homeClub.id].reduce((s,ch)=>s+ch.charCodeAt(0),0),SW=hv%2?19:13,night=hv%3===0;
  for(let i=0;i<Math.ceil(PW/SW);i++){b.fillStyle=i%2?'#2c8a34':'#287c2f';b.fillRect(PX+i*SW,PY,SW,PH);}
  b.fillStyle='#287c2f';b.fillRect(0,PY,PX,PH);b.fillRect(PX+PW,PY,W-PX-PW,PH);
  for(let i=0;i<900;i++){b.fillStyle=R01()<.5?'rgba(255,255,255,.07)':'rgba(0,0,0,.09)';b.fillRect(R01()*W|0,PY+R01()*PH|0,1,1);}
  const pg=b.createLinearGradient(0,PY,0,PY+PH);pg.addColorStop(0,'rgba(0,0,0,.28)');pg.addColorStop(.45,'rgba(0,0,0,0)');pg.addColorStop(1,'rgba(255,255,255,.06)');b.fillStyle=pg;b.fillRect(0,PY,W,PH);
  if(night){b.fillStyle='rgba(8,14,50,.3)';b.fillRect(0,0,W,H);for(let x=30;x<W;x+=60){b.fillStyle='rgba(255,255,220,.55)';b.fillRect(x,6,3,1);}}
  // linhas
  b.fillStyle='rgba(255,255,255,.88)';
  const L=(x,y,w,h)=>b.fillRect(Math.round(x),Math.round(y),w,h);
  L(PX,PY,PW,1);L(PX,PY+PH-1,PW,1);L(PX,PY,1,PH);L(PX+PW-1,PY,1,PH);L(PX+PW/2,PY,1,PH);
  for(let a=0;a<64;a++){const t=a/64*Math.PI*2;L(PX+PW/2+Math.cos(t)*17,PY+PH/2+Math.sin(t)*17,1,1);}
  [[PX,1],[PX+PW,-1]].forEach(([x,d])=>{
    const bw=44,bh=74,y0=PY+PH/2-bh/2;L(d>0?x:x-bw,y0,bw,1);L(d>0?x:x-bw,y0+bh,bw,1);L(d>0?x+bw:x-bw,y0,1,bh);
    const sw=16,sh=34,y1=PY+PH/2-sh/2;L(d>0?x:x-sw,y1,sw,1);L(d>0?x:x-sw,y1+sh,sw,1);L(d>0?x+sw:x-sw,y1,1,sh);
    b.fillStyle='rgba(255,255,255,.35)';for(let yy=PY+PH/2-9;yy<=PY+PH/2+9;yy+=2)L(d>0?x-6:x+1,yy,5,1);
    b.fillStyle='rgba(255,255,255,.9)';L(d>0?x-6:x+PW*0+1,PY+PH/2-10,5,1);L(d>0?x-6:x+1,PY+PH/2+10,5,1);L(d>0?x-6:x+5,PY+PH/2-10,1,21);
    b.fillStyle='rgba(255,255,255,.88)';
  });
  // posições base
  const F=[[.04,.5],[.2,.14],[.2,.38],[.2,.62],[.2,.86],[.42,.12],[.42,.37],[.42,.63],[.42,.88],[.62,.38],[.62,.62]];
  const base=[F.map(([x,y])=>[x*.92,y]),F.map(([x,y])=>[1-x*.92,y])];
  const st={ball:{x:PX+PW/2,y:PY+PH/2,z:0},anim:null,t:0,cel:0,celTeam:0,dead:false,quick:false,tr:[],pulse:false,net:0,netSide:1};
  /* ---- jogadores em pixel art: 7x12, corrida em 4 quadros, camisas com listras, goleiro, árbitro ---- */
  const hx=q=>{let h=2166136261;for(let i=0;i<q.length;i++){h^=q.charCodeAt(i);h=Math.imul(h,16777619);}return h>>>0;};
  const rgb=h=>{const n=parseInt(h.slice(1),16);return [n>>16,n>>8&255,n&255];};
  const hex=c=>'#'+c.map(v=>Math.max(0,Math.min(255,Math.round(v))).toString(16).padStart(2,'0')).join('');
  const shade=(h,f)=>hex(rgb(h).map(v=>v*f));
  const dist=(a,b)=>{const x=rgb(a),y=rgb(b);return Math.hypot(x[0]-y[0],x[1]-y[1],x[2]-y[2]);};
  const PAT={FLA:'hoops',BAR:'stripes',GRE:'stripes',ARS:'sleeves'};
  const hk={sh:homeClub.c1,sk:homeClub.c2,pat:PAT[homeClub.id]||'solid'};
  let a1=awayClub.c1,a2=awayClub.c2,ap=PAT[awayClub.id]||'solid';
  if(dist(a1,hk.sh)<110){if(dist(a2,hk.sh)>=110){[a1,a2]=[a2,a1];ap='solid';}else{a1=dist('#f4f4f4',hk.sh)>=110?'#f4f4f4':'#1b1b1b';ap='solid';}}
  const ak={sh:a1,sk:a2,pat:ap};
  const kits=[hk,ak].map(k=>({...k,sock:k.sh}));
  const GKC=['#7ad04a','#ffd21a','#ff8a1a','#2cb7ff','#e24fe0'];
  const gkPick=(avoid,n)=>GKC.filter(c=>dist(c,hk.sh)>=110&&dist(c,ak.sh)>=110&&!avoid.includes(c))[n]||GKC[n];
  const gk0=gkPick([],0),gk1=gkPick([gk0],0);
  const gkKits=[gk0,gk1].map(c=>({sh:c,sk:'#1d1d1d',pat:'solid',sock:'#1d1d1d'}));
  const refKit={sh:'#171717',sk:'#0c0c0c',pat:'solid',sock:'#171717',trim:'#f2d12a'};
  const SKIN=['#f1c9a0','#d9a273','#a8704a','#6b4430'],HAIR=['#17110a','#4a2c14','#c9a24a','#b4411c','#0d0d0d'];
  const look=[0,1].map(tm=>Array.from({length:11},(_,i)=>{const h=hx(homeClub.id+awayClub.id+tm+':'+i);return {skin:SKIN[h%4],hair:HAIR[(h>>>4)%5]};}));
  const refLook={skin:SKIN[1],hair:HAIR[0]};
  const ps=[0,1,2].map(tm=>Array.from({length:tm===2?1:11},()=>({x:null,y:null,sp:0,fc:tm===1?-1:1})));
  const ref={x:PX+PW/2,y:PY+PH/2+14};
  const posf=(team,i)=>{
    const [bx,by]=base[team][i],bl=st.ball,t=RM?0:st.t/520;
    let x=PX+bx*PW+Math.sin(t+i*1.7+team*3)*2.6,y=PY+by*PH+Math.cos(t*.9+i*2.3)*1.8;
    if(i>0){x+=(bl.x-x)*.1;y+=(bl.y-y)*.07;}
    if(!RM&&st.cel>performance.now()&&st.celTeam===team)y-=Math.abs(Math.sin(st.t/90+i))*4;
    return [x,y];
  };
  const pos=(team,i)=>{const [x,y]=posf(team,i);return [Math.round(x),Math.round(y)];};
  function drawP(x,y,k,o){
    const f=o.fc,B=y+2;
    const sc=(px,py,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(x+px,B+py,w,h);};
    const dark=shade(k.sh,.74);
    ctx.fillStyle='rgba(0,0,0,.34)';ctx.fillRect(x-3,B+1,7,1);ctx.fillRect(x-2,B+2,5,1);
    if(o.me){ctx.fillStyle=st.pulse?'rgba(255,210,26,.85)':'rgba(255,210,26,.45)';ctx.fillRect(x-4,B+1,9,1);ctx.fillRect(x-3,B+2,7,1);}
    const fr=o.run?o.fr:0,r1=fr===1?1:0,r2=fr===3?1:0;
    const leg=(lx,r)=>{sc(lx,-2-r,1,2,k.sock);sc(lx,-r,1,1,'#101010');sc(lx+f,-r,1,1,'#101010');};
    leg(-1,r1);leg(1,r2);
    sc(-2,-4,5,2,k.sk);sc(-2*f,-4,1,2,shade(k.sk,.78));
    sc(-2,-8,5,4,k.sh);sc(-2*f,-8,1,4,dark);
    if(k.pat==='stripes'){sc(-1,-8,1,4,k.sk);sc(1,-8,1,4,k.sk);}
    else if(k.pat==='hoops'){sc(-2,-7,5,1,k.sk);sc(-2,-5,5,1,k.sk);}
    if(k.trim)sc(-2,-8,5,1,k.trim);
    const armC=k.pat==='sleeves'?k.sk:k.sh,hand=o.gk?(o.glove||'#ffffff'):o.skin;
    const sw=fr===1?[-1,1]:fr===3?[1,-1]:[0,0];
    if(o.up){[-3,3].forEach(ax=>{sc(ax,-8,1,2,armC);sc(ax,-12,1,4,o.skin);if(o.gk)sc(ax,-13,1,1,hand);});}
    else{sc(-3,-8+sw[0],1,2,armC);sc(-3,-6+sw[0],1,1,hand);sc(3,-8+sw[1],1,2,armC);sc(3,-6+sw[1],1,1,hand);}
    sc(-1,-11,3,3,o.skin);sc(-1,-11,3,1,o.hair);sc(-f,-10,1,1,o.hair);sc(f,-10,1,1,'#1a120a');
    if(o.me){const bob=RM?0:((st.t/220)|0)%2;ctx.fillStyle='#ffd21a';ctx.fillRect(x-2,B-16-bob,5,1);ctx.fillRect(x-1,B-15-bob,3,1);ctx.fillRect(x,B-14-bob,1,1);}
  }
  function frame(now){
    if(st.dead||!cv.isConnected){st.dead=true;return;}
    st.t=now;
    const a=st.anim;
    if(a){
      const p=clamp((now-a.t0)/a.ms,0,1);
      st.ball.x=a.x0+(a.x1-a.x0)*p;st.ball.y=a.y0+(a.y1-a.y0)*p;st.ball.z=a.arc*4*p*(1-p);
      if(p>=1){st.anim=null;st.ball.z=0;a.res();}
    }
    ctx.drawImage(bg,0,0);
    if(st.cel>now){for(let i=0;i<70;i++){ctx.fillStyle=cc[(Math.random()*cc.length)|0];ctx.fillRect(Math.random()*W|0,4+Math.random()*30|0,2,2);}}
    const dt=Math.max(1,now-(st.lt||now));st.lt=now;
    const all=[];
    const track=(tm,i,fx,fy)=>{const q=ps[tm][i];const spd=q.x===null?0:Math.hypot(fx-q.x,fy-q.y)/dt*1000;q.sp=q.sp*.85+spd*.15;if(q.x!==null&&q.sp>9&&Math.abs(fx-q.x)>.01)q.fc=fx>q.x?1:-1;q.x=fx;q.y=fy;return q;};
    for(let tm=0;tm<2;tm++)for(let i=0;i<11;i++){const [fx,fy]=posf(tm,i);all.push({x:Math.round(fx),y:Math.round(fy),tm,i,q:track(tm,i,fx,fy)});}
    {const bl2=st.ball;ref.x+=(clamp(bl2.x-16,PX+6,PX+PW-6)-ref.x)*.02;ref.y+=(clamp(bl2.y+17,PY+12,PY+PH-4)-ref.y)*.02;all.push({x:Math.round(ref.x),y:Math.round(ref.y),tm:2,i:0,q:track(2,0,ref.x,ref.y)});}
    all.sort((m,n)=>m.y-n.y);
    for(const o of all){
      const ref2=o.tm===2,k=ref2?refKit:o.i===0?gkKits[o.tm]:kits[o.tm],lk=ref2?refLook:look[o.tm][o.i];
      drawP(o.x,o.y,k,{fc:o.q.fc,run:!RM&&o.q.sp>9,fr:((now/120+o.i+o.tm*3)|0)%4,gk:!ref2&&o.i===0,glove:'#ffffff',skin:lk.skin,hair:lk.hair,me:!ref2&&o.tm===ownTeam&&o.i===meIdx,up:!RM&&!ref2&&st.cel>now&&st.celTeam===o.tm});
    }
    if(!RM){if(a)st.tr.push([st.ball.x,st.ball.y,st.ball.z]);if(st.tr.length>5||(!a&&st.tr.length))st.tr.shift();st.tr.forEach(([x,y,z],k)=>{ctx.fillStyle=`rgba(255,255,255,${.1+k*.07})`;ctx.fillRect(Math.round(x),Math.round(y-z),2,2);});}
    if(st.net>now&&!RM){ctx.fillStyle='rgba(255,255,255,.55)';const x0=st.netSide>0?PX+PW-1:PX-5;for(let yy=PY+PH/2-10;yy<=PY+PH/2+10;yy+=2)ctx.fillRect(x0+((yy/2+(now/60|0))%2),yy,5,1);}
    const bl=st.ball,by=Math.round(bl.y),bx=Math.round(bl.x);
    ctx.fillStyle='rgba(0,0,0,.4)';ctx.fillRect(bx-1,by+1,3,1);
    ctx.fillStyle='#fff';ctx.fillRect(bx-1,by-1-Math.round(bl.z),3,3);ctx.fillStyle='#111';ctx.fillRect(bx,by-Math.round(bl.z),1,1);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
  return {PX,PY,PW,PH,pos,st,
    kick(x,y,ms,arc=7){return new Promise(res=>{st.anim={x0:st.ball.x,y0:st.ball.y,x1:x,y1:y,t0:performance.now(),ms:st.quick?30:ms,arc,res};});},
    celebrate(team,ms=1600){st.cel=performance.now()+ms;st.celTeam=team;},
    goalY(){return PY+PH/2+rnd(-12,12);}};
}

/* ===== partida interativa ===== */
const ATK_Q=['A bola sobra na entrada da área!','Contra-ataque! Você está livre pela direita!','Cruzamento rasteiro vem na sua direção!','Você recebe de frente para o gol!','Tabela rápida e a bola chega nos seus pés!'];
const DEF_Q=['Ataque rival em velocidade! O atacante vem na sua direção!','Escanteio contra: a bola sobra na pequena área!','Bola longa nas suas costas!','O camisa 9 rival ganha a posição e domina!'];
const risk=p=>p>=.55?'Risco baixo':p>=.3?'Risco médio':'Risco alto';

async function playMatch(h,a,neutral,label){
  const p=G.p,mine=p.club,ownHome=h===mine,ownTeam=ownHome?0:1,opp=ownHome?a:h;
  const co=cOvr(mine),oo=cOvr(opp),pw=ovr(),dir=ownHome?1:-1;
  const hurt=!!(p.inj&&p.inj.n>0);
  const starter=!hurt&&R01()<startChance(pw,co);
  const enters=starter?0:hurt?-1:(R01()<.7?ri(55,75):-1);
  const nMom=starter?5:(enters>0?2:0);
  const meIdx={ATA:9,MEI:6,VOL:7,ZAG:2}[p.pos];
  $('#app').innerHTML=`<div class="sb"><div class="tm">${crest(h,34)}<span>${CM[h].name}</span></div><div class="sc"><span id="sH">0</span> - <span id="sA">0</span></div><div class="tm"><span>${CM[a].name}</span>${crest(a,34)}</div><div class="clk" id="clk">0'</div></div>
  <div class="tv"><canvas id="cv" width="320" height="180" role="img" aria-label="Campo de futebol da partida"></canvas><div class="banner" id="bn"></div></div>
  <div class="tl" id="tl" aria-hidden="true"><i id="tlf"></i></div>
  <div class="panel ctrl" id="ctrl"></div>
  <div class="panel flat"><ul class="log" id="log" aria-live="polite"></ul></div>`;
  const pitch=createPitch($('#cv'),CM[h],CM[a],ownTeam,meIdx);
  const {PX,PW}=pitch;
  const netFx=x=>{pitch.st.net=performance.now()+700;pitch.st.netSide=x>PX+PW/2?1:-1;};
  const atkX=dir>0?PX+PW:PX,defX=dir>0?PX:PX+PW;
  let os=0,ps=0,sk=false;
  const W=ms=>sk?Promise.resolve():sleep(ms);
  const log=(m,t,c='')=>{$('#log').insertAdjacentHTML('beforeend',`<li class="${c}"><b>${t}'</b>${m}</li>`);};
  const mark=(m,c)=>{const t=$('#tl');if(t)t.insertAdjacentHTML('beforeend',`<b class="mk ${c}" style="left:${Math.min(100,m/90*100)}%"></b>`);};
  const upd=()=>{$('#sH').textContent=ownHome?os:ps;$('#sA').textContent=ownHome?ps:os;};
  const banner=txt=>{const e=$('#bn');e.textContent=txt;e.classList.remove('on');void e.offsetWidth;e.classList.add('on');const tv=document.querySelector('.tv');if(tv){tv.classList.remove('shake');void tv.offsetWidth;tv.classList.add('shake');}};
  const R={rating:6,goals:0,assists:0};
  const ctrl=html=>{$('#ctrl').innerHTML=html;};
  const click=sel=>new Promise(res=>{
    const els=[...$('#ctrl').querySelectorAll(sel)];
    const kd=e=>{if(e.ctrlKey||e.metaKey||e.altKey)return;const n=Number(e.key);if(n>=1&&n<=els.length){e.preventDefault();els[n-1].click();}};
    document.addEventListener('keydown',kd);
    els.forEach(el=>el.onclick=()=>{document.removeEventListener('keydown',kd);res(el.dataset.i);});
    if(els[0])els[0].focus({preventScroll:true});
  });

  ctrl(`<div class="moment"><div class="q">${label}</div><div>${CM[h].name} x ${CM[a].name}${neutral?' · campo neutro':ownHome?' · em casa':' · fora de casa'}</div>
   <div class="row"><span class="tag">${starter?'Você é titular':enters>0?`Banco · entra aos ${enters}'`:hurt?'Lesionado: no departamento médico':'Fora da lista de relacionados'}</span><span class="tag">Seu overall ${pw}</span><span class="tag">Rival ${oo}</span></div>
   <div><button class="btn big" data-i="go"><span>Apito inicial</span></button></div></div>`);
  await click('[data-i]');

  const ev=[];
  const ob=pois(lam(mine,opp,ownHome&&!neutral)*.8),pb=pois(lam(opp,mine,!ownHome&&!neutral));
  for(let i=0;i<ob;i++)ev.push({m:ri(1,90),k:'og'});
  for(let i=0;i<pb;i++)ev.push({m:ri(1,90),k:'pg'});
  if(enters>0)ev.push({m:enters,k:'in'});
  const lo=Math.max(3,enters>0?enters+1:3);
  for(let i=0;i<nMom;i++)ev.push({m:ri(lo,88),k:'mo'});
  ev.sort((x,y)=>x.m-y.m);
  ev.filter(e=>e.k==='mo').forEach(e=>mark(e.m,'mo'));

  const skipBtn=()=>`<div><button class="btn small" id="skipb"><span>Simular o restante</span></button></div>`;
  const wait=(extra='')=>{ctrl(`<div class="moment"><div class="q">Bola rolando…</div>${extra}${skipBtn()}</div>`);const b=$('#skipb');if(b)b.onclick=()=>{sk=true;pitch.st.quick=true;};};
  const tick=async to=>{for(let m=cur;m<=to;m++){$('#clk').textContent=m+"'";const tf=$('#tlf');if(tf&&tf.style)tf.style.width=(m/90*100)+'%';if(!sk)await sleep(22);}cur=to;};
  let cur=0,played=starter;
  const goalAnim=async(own)=>{
    const tm=own?ownTeam:1-ownTeam,gx=own?atkX:defX;
    await pitch.kick(gx,pitch.goalY(),420,9);netFx(gx);pitch.celebrate(tm);banner('GOOOL!');
  };
  const sc=()=>ownHome?`${os}–${ps}`:`${ps}–${os}`;
  const own=m=>{os++;upd();mark(m,'g');log(`GOL do ${myClub().name}! ${sc()}`,m,'g');};
  const concede=(m)=>{ps++;upd();mark(m,'r');log(`Gol do ${CM[opp].name}. ${sc()}`,m,'r');};
  wait();
  for(const e of ev){
    await tick(e.m);
    if(e.k==='in'){played=true;log('Você entra em campo!',e.m);pitch.st.ball.x=pitch.PX+pitch.PW/2;continue;}
    if(e.k==='og'){wait();await goalAnim(true);own(e.m);await W(900);continue;}
    if(e.k==='pg'){wait();await goalAnim(false);concede(e.m);await W(900);continue;}
    // momento do jogador
    const pen=(p.pos==='ATA'||p.pos==='MEI')&&R01()<.07;
    const att=pen||R01()<POS[p.pos].att;
    const A=p.a,o9=oo*.85;
    const me=pitch.pos(ownTeam,meIdx);
    await pitch.kick(me[0],me[1],300,3);pitch.st.pulse=true;
    let opts;
    if(pen){
      opts=[{l:'Bater o pênalti',s:'FIN',g:'Gol quase certo',p:clamp(.7+(A.fin-oo)/150,.5,.9),run:async ok=>{
        await pitch.kick(atkX,pitch.goalY()+(ok?14:0),380,5);
        if(ok){R.goals++;R.rating+=.9;netFx(atkX);pitch.celebrate(ownTeam);banner('GOOOL!');own(e.m);log('Pênalti convertido por você!',e.m,'g');}
        else{R.rating-=.6;log('O goleiro defendeu o pênalti!',e.m);}}}];
    } else if(att){
      opts=[
       {l:'Chutar',s:'FIN',g:'Gol direto',p:clamp(.09+(A.fin-o9)/120+(p.pos==='ATA'?.04:0),.04,.6),run:async ok=>{
          if(ok){await goalAnim(true);R.goals++;R.rating+=1.1;own(e.m);log('Você chutou e marcou!',e.m,'g');}
          else{const miss=R01()<.5;await pitch.kick(atkX-dir*(miss?-8:10),pitch.goalY()+(miss?40*(R01()<.5?1:-1):0),380,8);R.rating-=.1;log(miss?'Chute para fora.':'Defesaça do goleiro!',e.m);await pitch.kick(pitch.PX+pitch.PW/2,pitch.PY+65,450,12);}}},
       {l:'Passar',s:'PAS',g:'Assistência',p:clamp(.5+(A.pas-oo*.8)/100,.2,.9),run:async ok=>{
          if(!ok){await pitch.kick(pitch.PX+pitch.PW/2+dir*30,pitch.PY+25,350,6);R.rating-=.3;log('Passe interceptado.',e.m);return;}
          const t=pitch.pos(ownTeam,9+(R01()<.5?1:0));await pitch.kick(t[0],t[1],380,6);
          if(R01()<clamp(.4+(co-oo)/150,.18,.65)){await goalAnim(true);R.assists++;R.rating+=.8;own(e.m);log('Assistência sua! Gol do companheiro.',e.m,'g');}
          else{R.rating+=.3;log('Ótimo passe, mas o companheiro desperdiçou.',e.m);await pitch.kick(atkX-dir*20,pitch.goalY()+30,350,8);}}},
       {l:'Driblar',s:'DRI',g:'Chance de gol',p:clamp(.35+(A.dri-o9)/110,.1,.8),run:async ok=>{
          if(!ok){R.rating-=.25;log('Você perdeu a bola no drible.',e.m);await pitch.kick(me[0]-dir*14,me[1]+8,300,3);return;}
          await pitch.kick(me[0]+dir*28,me[1]+4,320,3);
          if(R01()<clamp(.4+(A.fin-o9)/150,.15,.7)){await goalAnim(true);R.goals++;R.rating+=1.1;own(e.m);log('Drible desconcertante e gol!',e.m,'g');}
          else{R.rating+=.3;log('Você driblou, mas o chute saiu errado.',e.m);await pitch.kick(atkX-dir*8,pitch.goalY()+36,350,8);}}}
      ];
    } else {
      const m2=(A.fis+A.def)/2,m3=(A.pas+A.def)/2;
      const fail=async(m)=>{await pitch.kick(defX,pitch.goalY(),420,8);netFx(defX);pitch.celebrate(1-ownTeam);banner('GOL DO RIVAL');concede(m);R.rating-=.5;};
      opts=[
       {l:'Desarmar',s:'DEF',g:'Corta o perigo',p:clamp(.4+(A.def-o9)/100,.1,.85),run:async ok=>{
          if(ok){R.rating+=.6;log('Desarme perfeito!',e.m);await pitch.kick(pitch.PX+pitch.PW/2,pitch.PY+60,420,10);}
          else if(R01()<.4)await fail(e.m);else{R.rating-=.2;log('Você errou o bote, mas o perigo passou.',e.m);}}},
       {l:'Marcar firme',s:'FIS',g:'Segura o lance',p:clamp(.45+(m2-o9)/100,.1,.85),run:async ok=>{
          if(ok){R.rating+=.5;log('Você segurou o atacante no corpo.',e.m);await pitch.kick(pitch.PX+pitch.PW/2,pitch.PY+60,420,10);}
          else if(R01()<.4)await fail(e.m);else{R.rating-=.2;log('Ele passou, mas a finalização saiu fraca.',e.m);}}},
       {l:'Interceptar',s:'PAS',g:'Retoma a bola',p:clamp(.42+(m3-o9)/100,.1,.85),run:async ok=>{
          if(ok){R.rating+=.6;log('Bola cortada na antecipação!',e.m);await pitch.kick(pitch.PX+pitch.PW/2+dir*40,pitch.PY+60,420,10);}
          else if(R01()<.4)await fail(e.m);else{R.rating-=.25;log('Passe errado e a bola ficou com o rival.',e.m);}}}
      ];
    }
    const q=pen?'PÊNALTI A FAVOR! Você pega a bola!':pick(att?ATK_Q:DEF_Q);
    ctrl(`<div class="moment"><div class="q">${e.m}' · ${q}</div><div class="opts">${opts.map((o,i)=>`<button class="btn opt" data-i="${i}"><span class="ol">${ICO[o.l]||''}${i+1}. ${o.l}</span><span class="risk">${o.s} · ${risk(o.p)} · ${o.g}</span><span class="meter ${o.p>=.55?'lo':o.p>=.3?'md':'hi'}" role="img" aria-label="Chance de sucesso ${Math.round(o.p*100)}%"><i style="width:${Math.round(o.p*100)}%"></i></span></button>`).join('')}</div>${skipBtn()}</div>`);
    let ch;
    $('#skipb').onclick=()=>{sk=true;pitch.st.quick=true;ch=-1;$('#ctrl').querySelector('.opts .btn').click();};
    const i=sk?0:await click('.opts .btn');
    let idx=Number(i);if(sk||ch===-1)idx=opts.map((o,k)=>[o.p,k]).sort((x,y)=>y[0]-x[0])[0][1];
    const o=opts[idx];pitch.st.pulse=false;
    wait();
    await o.run(R01()<o.p);
    await W(700);
  }
  await tick(90);
  await W(500);
  // ===== fim =====
  const res={os,ps,played,dnp:!played,starter,goals:R.goals,assists:R.assists,rating:0,winner:null};
  if(played){
    let r=R.rating+(os>ps?.35:os<ps?-.25:0);
    if(p.pos==='ZAG'||p.pos==='VOL'){r-=Math.min(.6,ps*.2);if(ps===0)r+=.5;}
    res.rating=Math.round(clamp(r+rnd(-.15,.15),3,10)*10)/10;
  }
  if(neutral&&os===ps){res.winner=penWin(mine,opp);}
  const pts=played?Math.min(8,1+Math.round(Math.max(0,res.rating-5.5)*1.3)+res.goals+res.assists):1;
  p.pts+=pts;res.pts=pts;
  if(hurt){p.inj.n--;if(p.inj.n<=0){p.inj=null;res.healed=true;}}
  else if(played&&R01()<.045+Math.max(0,65-p.a.fis)*.001+Math.max(0,p.age-29)*.004){
    const r=R01(),n=r<.65?ri(1,2):r<.92?ri(3,5):ri(6,10);
    p.inj={n,t:n<=2?'Estiramento':n<=5?'Entorsão':'Ligamento'};res.injury=`${p.inj.t}, ${n} jogo(s)`;
    if(n>=6){const k=pick(['rit','fis']);p.a[k]=clamp(p.a[k]-ri(1,2),25,99);}
  }
  if(played){G.ss.apps++;G.ss.goals+=res.goals;G.ss.assists+=res.assists;G.ss.rsum+=res.rating;G.career.apps++;G.career.goals+=res.goals;G.career.assists+=res.assists;}
  const result=os>ps?'VITÓRIA':os<ps?'DERROTA':'EMPATE';
  ctrl(`<div class="moment"><div class="q">Fim de jogo · ${ownHome?os+' x '+ps:ps+' x '+os} · ${result}${res.winner?(res.winner===mine?' (você venceu nos pênaltis)':' (derrota nos pênaltis)'):''}</div>
   ${played?`<div class="row"><span class="tag">Nota ${res.rating.toFixed(1)}</span><span class="tag">${res.goals} gol(s)</span><span class="tag">${res.assists} assistência(s)</span><span class="tag">+${pts} pontos de treino</span>${res.injury?`<span class="tag down">Lesão: ${res.injury}</span>`:''}</div>`:`<div class="dim">${hurt?(res.healed?'Você se recuperou e volta na próxima rodada. ':'Você segue lesionado. '):'Você não saiu do banco. '}Sem nota, mas ganhou 1 ponto de treino.</div>`}
   <div><button class="btn big" data-i="ok"><span>Continuar</span></button></div></div>`);
  await click('[data-i]');
  pitch.st.dead=true;
  return res;
}
/* ===== telas ===== */
const body=()=>document.body||{style:{setProperty(){}},classList:{add(){},remove(){}}};
const themeOf=c=>{const lum=h=>{const n=parseInt(h.slice(1),16);return(.299*(n>>16)+.587*(n>>8&255)+.114*(n&255))/255;};return [c.c1,c.c2].find(h=>lum(h)>.18&&lum(h)<.85)||'#2fa866';};
const setTheme=(on=true)=>body().style.setProperty('--club',on&&G?themeOf(myClub()):'');
const render=(h,keep=false)=>{const y=window.scrollY;body().classList.remove('on-title');const a=$('#app');a.innerHTML=h;window.scrollTo(0,keep?y:0);if(!keep){a.classList.remove('enter');void a.offsetWidth;a.classList.add('enter');}};
/* gráficos SVG */
const rpts=a=>AK.map((k,i)=>{const r=44*a[k]/100,t=-Math.PI/2+i*Math.PI/3;return(50+Math.cos(t)*r).toFixed(1)+','+(50+Math.sin(t)*r).toFixed(1);}).join(' ');
const radar=(a,cls='')=>{const ring=f=>AK.map((k,i)=>{const t=-Math.PI/2+i*Math.PI/3;return(50+Math.cos(t)*44*f).toFixed(1)+','+(50+Math.sin(t)*44*f).toFixed(1);}).join(' ');
  const lab=AK.map((k,i)=>{const t=-Math.PI/2+i*Math.PI/3;return `<text x="${(50+Math.cos(t)*53).toFixed(1)}" y="${(52+Math.sin(t)*53).toFixed(1)}" text-anchor="middle">${AS[k]}</text>`;}).join('');
  return `<svg class="radar ${cls}" viewBox="-6 -4 112 108" role="img" aria-label="Gráfico dos atributos"><polygon class="rg" points="${ring(1)}"/><polygon class="rg" points="${ring(.6)}"/><polygon class="rv" points="${rpts(a)}"/>${lab}</svg>`;};
const spark=v=>{const w=260,h=56,mn=Math.min(...v)-2,mx=Math.max(...v)+2,pt=v.map((y,i)=>[i/(v.length-1)*(w-12)+6,h-6-(y-mn)/(mx-mn)*(h-12)]);
  return `<svg class="spark" viewBox="0 0 ${w} ${h}" role="img" aria-label="Overall por temporada: ${v.join(', ')}"><polyline points="${pt.map(q=>q[0].toFixed(1)+','+q[1].toFixed(1)).join(' ')}"/>${pt.map((q,i)=>`<circle cx="${q[0].toFixed(1)}" cy="${q[1].toFixed(1)}" r="3"><title>${v[i]}</title></circle>`).join('')}</svg>`;};
const ic=p=>`<svg class="ic" viewBox="0 0 16 16" aria-hidden="true">${p}</svg>`;
const I_BALL=ic('<circle cx="8" cy="8" r="6" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M8 5l2.5 1.8-1 3H6.5l-1-3z" fill="currentColor"/>'),I_PASS=ic('<path d="M2 8h10M8 4l4 4-4 4" fill="none" stroke="currentColor" stroke-width="1.8"/>'),
 I_DRI=ic('<path d="M2 12l4-8 4 8 4-8" fill="none" stroke="currentColor" stroke-width="1.8"/>'),I_DEF=ic('<path d="M8 2l5 2v4c0 3-2.2 5-5 6-2.8-1-5-3-5-6V4z" fill="none" stroke="currentColor" stroke-width="1.6"/>'),
 I_INT=ic('<path d="M3 13L13 3M8 3h5v5" fill="none" stroke="currentColor" stroke-width="1.8"/>');
const ICO={'Chutar':I_BALL,'Bater o pênalti':I_BALL,'Passar':I_PASS,'Driblar':I_DRI,'Desarmar':I_DEF,'Marcar firme':I_DEF,'Interceptar':I_INT};
const SLOTS=['Bola de Ouro','Chuteira de Ouro','Craque do Campeonato','Garçom de Ouro','Revelação do Ano','Seleção do Ano'];
function confetti(delay=0){if(RM)return;setTimeout(()=>{if(!document.body)return;const w=document.createElement('div');w.className='confetti';w.setAttribute('aria-hidden','true');
  w.innerHTML=Array.from({length:46},(_,i)=>`<i style="left:${i*37%100}%;background:${['#ffc928','#52f2a4','#ff5a5a','#7dff7a','#fff'][i%5]};animation-delay:${i%9*.12}s;animation-duration:${2.2+i%5*.35}s"></i>`).join('');
  document.body.appendChild(w);setTimeout(()=>w.remove(),5000);},delay);}
function playFx(){const f=FX;FX=null;if(!f)return;
  const bar=document.querySelector(`.bar[data-k="${f.k}"]>i`);
  if(bar){bar.style.width=f.a[f.k]+'%';void bar.offsetWidth;bar.style.width=G.p.a[f.k]+'%';const row=bar.closest('.attr');if(row){row.classList.add('pulse');row.insertAdjacentHTML('beforeend','<span class="plus" aria-hidden="true">+1</span>');}}
  const rv=document.querySelector('.radar.big .rv');
  if(rv&&!RM){const t0=performance.now(),to=G.p.a;const step=n=>{const q=Math.min(1,(n-t0)/350);rv.setAttribute('points',rpts(Object.fromEntries(AK.map(k=>[k,f.a[k]+(to[k]-f.a[k])*q]))));if(q<1)requestAnimationFrame(step);};requestAnimationFrame(step);}}
const ICON={
 bola:'<svg viewBox="0 0 48 48"><circle cx="24" cy="24" r="18" fill="#ffd21a" stroke="#7a4a00" stroke-width="2"/><path d="M24 14l9 6-3 10H18l-3-10z" fill="#b87800" stroke="#7a4a00" stroke-width="1.5"/></svg>',
 chuteira:'<svg viewBox="0 0 48 48"><path d="M8 10h12v12c4 2 8 3 14 5 6 2 8 5 8 9v3H8z" fill="#ffd21a" stroke="#7a4a00" stroke-width="2" stroke-linejoin="round"/><path d="M8 42h34" stroke="#7a4a00" stroke-width="3"/></svg>',
 troféu:'<svg viewBox="0 0 48 48"><path d="M14 6h20v12c0 6-4 11-10 11S14 24 14 18z" fill="#ffd21a" stroke="#7a4a00" stroke-width="2"/><path d="M14 9H7c0 7 3 11 8 12M34 9h7c0 7-3 11-8 12" fill="none" stroke="#7a4a00" stroke-width="2"/><rect x="21" y="29" width="6" height="7" fill="#e0a800" stroke="#7a4a00" stroke-width="2"/><rect x="14" y="36" width="20" height="6" rx="1" fill="#b87800" stroke="#7a4a00" stroke-width="2"/></svg>'
};
const iconFor=k=>k==='bola'?ICON.bola:k==='chuteira'?ICON.chuteira:ICON.troféu;
const fx=n=>Number(n).toFixed(2);
let TAB='inicio',TABLE_C=null,FX=null;

function title(){
  const s=load();
  render(`<div class="title"><div class="logo">Carreira Craque 27<small>MODO CARREIRA</small></div></div>
  <div class="menu">${s?`<button class="btn big" id="cont"><span>Continuar carreira</span></button>`:''}<button class="btn big" id="new"><span>Nova carreira</span></button></div>
  <div class="row" style="justify-content:center">${s?`<button class="btn small" id="exp"><span>Exportar save</span></button>`:''}<button class="btn small" id="imp"><span>Importar save</span></button><input type="file" id="impf" accept="application/json,.json" hidden></div>
  <div class="grid2"><div class="panel"><h3>Como funciona</h3><p>Você controla um jogador, não o time inteiro. Nos lances decisivos de cada partida, escolha entre chutar, passar, driblar ou defender. Cada escolha usa um atributo seu.</p><p class="dim">Ganhe pontos de treino jogando bem, evolua seus atributos, dispute o título nacional e a Champions League (ou a Libertadores, no Brasil), e persiga a Bola de Ouro e a Chuteira de Ouro.</p></div>
  <div class="panel"><h3>Três países, 18 clubes</h3>${Object.keys(COUNTRIES).map(c=>`<p style="margin:6px 0"><b>${COUNTRIES[c].n}</b> <span class="dim">${COUNTRIES[c].l}</span><br><span class="row" style="gap:6px">${CL.filter(x=>x.country===c).map(x=>crest(x.id,30)).join('')}</span></p>`).join('')}</div></div>`);
  body().classList.add('on-title');setTheme(false);
  if(s)$('#cont').onclick=()=>{G=s;hub('inicio');};
  $('#new').onclick=create;
  const ex=$('#exp');
  if(ex)ex.onclick=()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(s)],{type:'application/json'}));a.download='carreira-craque-save.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);};
  $('#imp').onclick=()=>$('#impf').click();
  $('#impf').onchange=async e=>{const f=e.target.files[0];if(!f)return;try{const d=JSON.parse(await f.text());if(!valid(d))throw 0;G=migrate(d);save();hub('inicio');}catch(_){alert('Arquivo de save inválido.');}};
}

function create(){
  let pos='ATA',club='SAN';
  const draw=keep=>{
    render(`<div class="panel"><h2>Crie seu jogador</h2>
    <div class="grid2" style="margin-top:12px"><div><label for="nm">Nome</label><input type="text" id="nm" maxlength="22" value="${esc(create.nm||'')}" placeholder="Seu nome de craque"></div>
    <div><label>Posição</label><div class="choices">${Object.keys(POS).map(k=>`<button class="btn small ${k===pos?'sel':''}" aria-pressed="${k===pos}" data-pos="${k}"><span>${POS[k].n}</span></button>`).join('')}</div></div></div>
    <hr class="hr"><label>Clube onde você começa (aos 17 anos)</label>
    <p class="dim" style="margin:0 0 8px">Clubes mais fortes têm menos espaço para um garoto. Comece onde você consiga jogar e suba depois.</p>
    ${Object.keys(COUNTRIES).map(c=>`<h3 style="margin:10px 0 6px">${COUNTRIES[c].n}</h3><div class="clubpick">${CL.filter(x=>x.country===c).map(x=>`<button class="btn ${x.id===club?'sel':''}" aria-pressed="${x.id===club}" data-club="${x.id}"><span>${crest(x.id,28)}<span>${x.name}<br><small>Elenco ${x.ovr}</small></span></span></button>`).join('')}</div>`).join('')}
    <div class="row" style="margin-top:16px"><button class="btn big" id="go"><span>Começar a carreira</span></button><button class="btn" id="back"><span>Voltar</span></button></div></div>`,keep);
    $('#nm').oninput=e=>{create.nm=e.target.value;};
    document.querySelectorAll('[data-pos]').forEach(b=>b.onclick=()=>{pos=b.dataset.pos;draw(true);const f=document.querySelector(`[data-pos="${pos}"]`);if(f)f.focus({preventScroll:true});});
    document.querySelectorAll('[data-club]').forEach(b=>b.onclick=()=>{club=b.dataset.club;draw(true);const f=document.querySelector(`[data-club="${club}"]`);if(f)f.focus({preventScroll:true});});
    $('#back').onclick=title;
    $('#go').onclick=()=>{const n=($('#nm').value||'').trim()||'Jogador Novo';newGame(n,pos,club);TAB='inicio';hub('inicio');};
  };
  draw();
}

function cardHTML(){
  const p=G.p;
  return `<div class="card ${ovr()>=90?'special':ovr()>=80?'gold':ovr()>=65?'silver':'bronze'}"><div class="row" style="justify-content:space-between;align-items:flex-start;flex-wrap:nowrap"><div><div class="ovr">${ovr()}</div><div class="pos">${p.pos}</div></div>${crest(p.club,50)}</div><div class="nm">${esc(p.name)}</div><div class="stats">${AK.map(k=>`<div><b>${p.a[k]}</b>${AS[k]}</div>`).join('')}</div>${radar(p.a,'card')}</div>`;
}
function nextFixture(){
  const mine=G.p.club;
  if(G.phase==='league'){const f=G.leagues[myClub().country].rounds[G.round].find(m=>m.includes(mine));return {h:f[0],a:f[1],lab:`${COUNTRIES[myClub().country].l} · Rodada ${G.round+1}/10`};}
  if(G.phase==='cup'){const c=myCup(),f=c.matches.find(m=>m.includes(mine));return f?{h:f[0],a:f[1],lab:`${c.n} · ${c.names[c.stage]}`,neutral:true}:{bye:true,lab:`${c.n} · ${c.names[c.stage]}`};}
  return null;
}
function hub(tab,keep){
  TAB=tab||TAB;const p=G.p,s=G.ss,avg=s.apps?s.rsum/s.apps:0;
  const tabs=[['inicio','Início'],['treino','Treino'],['tabela','Tabelas'],['copa','Copas'],['trofeus','Troféus e carreira']];
  const head=`<div class="panel"><div class="row" style="justify-content:space-between"><div class="row">${crest(p.club,46)}<div><h2 style="font-size:1.2rem">${esc(p.name)}</h2><div class="dim">${myClub().name} · ${COUNTRIES[myClub().country].n} · ${p.age} anos · Temporada ${G.season} (${G.year}/${String(G.year+1).slice(2)})</div></div></div><div class="row"><span class="tag">Pontos de treino ${p.pts}</span><span class="tag">Salário ${fmt(p.sal)}/sem</span><span class="tag">Contrato ${p.yrs} ano(s)</span><span class="tag">Caixa ${fmt(p.cash)}</span>${p.inj?`<span class="tag down">Lesão: ${p.inj.t} (${p.inj.n} jogo(s))</span>`:''}</div></div></div><div class="tabs">${tabs.map(([k,l])=>`<button class="btn small ${k===TAB?'sel':''}" aria-current="${k===TAB?'page':'false'}" data-tab="${k}"><span>${l}</span></button>`).join('')}</div>`;
  let body='';
  if(TAB==='inicio'){
    const f=nextFixture();
    const role=roleFor(ovr(),cOvr(p.club));
    let nm='';
    if(f&&!f.bye){const opp=f.h===p.club?f.a:f.h;nm=`<div class="row" style="margin:10px 0">${crest(f.h,44)}<b style="font-family:var(--display)">${CM[f.h].name} x ${CM[f.a].name}</b>${crest(f.a,44)}</div><div class="row"><span class="tag">${f.neutral?'Campo neutro':f.h===p.club?'Em casa':'Fora de casa'}</span><span class="tag">Rival ${cOvr(opp)}</span><span class="tag">${p.inj?`Lesionado (${p.inj.n} jogo(s))`:`Papel provável: ${role}`}</span></div><p style="margin-bottom:0"><button class="btn big" id="play"><span>Ir para a partida</span></button></p>`;}
    else if(f&&f.bye)nm=`<p>Seu clube tem folga nesta fase. As outras equipes jogam e você entra na próxima.</p><button class="btn big" id="play"><span>Avançar a fase</span></button>`;
    else nm=`<p>A temporada acabou. Hora de ver prêmios, evolução e propostas.</p><button class="btn big" id="play"><span>${G.phase==='offers'?'Ver propostas':'Encerrar a temporada'}</span></button>`;
    const rr=G.lastRound.length?`<div class="panel flat"><h3>Última rodada</h3>${G.lastRound.map(r=>`<div class="row" style="gap:8px;padding:3px 0;${r.mine?'color:var(--gold)':''}">${crest(r.h,22)}<span style="flex:1;min-width:0">${CM[r.h].name} ${r.x} x ${r.y} ${CM[r.a].name}</span>${crest(r.a,22)}</div>`).join('')}</div>`:'';
    let win='';
    if(G.phase==='league'&&G.round===5&&!G.win){
      if(!G.winOffers){const fee=p.yrs>1?Math.round((p.yrs-1)*p.sal*38*.5):0;G.winOffers=makeOffers().slice(1).map(o=>({...o,fee}));save();}
      win=`<div class="panel"><h2>Janela de transferências</h2><p class="dim">Meio da temporada: chegaram propostas. Troque de clube agora ou fique. Multa rescisória sai do seu caixa (${fmt(p.cash)}).</p><div class="grid2">${G.winOffers.map((o,i)=>`<button class="btn" data-w="${i}" ${o.fee>p.cash?'disabled':''} style="transform:none;text-align:left"><span style="transform:none;display:flex;gap:10px;align-items:center">${crest(o.club,40)}<span>${CM[o.club].name}<br><small>${COUNTRIES[CM[o.club].country].n} · Elenco ${cOvr(o.club)} · ${o.role} · ${fmt(o.sal)}/sem · ${o.yrs} ano(s)${o.fee?` · multa ${fmt(o.fee)}`:''}</small></span></span></button>`).join('')}</div><p style="margin-bottom:0"><button class="btn small" id="wstay"><span>Ficar no clube</span></button></p></div>`;
    }
    body=`${win}<div class="grid2"><div style="display:flex;justify-content:center">${cardHTML()}</div><div style="display:flex;flex-direction:column;gap:14px"><div class="panel"><h3>${f?f.lab:'Fim de temporada'}</h3>${nm}</div>
    <div class="panel flat"><h3>Sua temporada</h3><div class="row"><span class="tag">${s.apps} jogos</span><span class="tag">${s.goals} gols</span><span class="tag">${s.assists} assist.</span><span class="tag">Nota média ${s.apps?avg.toFixed(2):'–'}</span></div></div>${rr}</div></div>`;
  }
  if(TAB==='treino'){
    const capped=ovr()>=p.pot;
    body=`<div class="panel"><h2>Treino</h2><div class="radwrap">${radar(p.a,'big')}</div><p class="dim">Você tem <b style="color:var(--gold)">${p.pts}</b> pontos. Atributos mais altos custam mais. Seu teto de overall estimado é ${p.pot}. Jogue bem para ganhar mais pontos e fique de olho no físico quando passar dos 30 anos.</p>${capped?'<p class="up">Você chegou ao seu potencial máximo. Só dá para manter o nível.</p>':''}
    ${AK.map(k=>{const v=p.a[k],c=trainCost(v),w=POS[p.pos].w[k];return `<div class="attr"><span>${AL[k]}${w>=.25?' <span class="tag">chave</span>':''}</span><b>${v}</b><div class="bar ${v<60?'lo':''}" data-k="${k}"><i style="width:${v}%"></i></div><button class="btn small" data-tr="${k}" ${p.pts<c||v>=99||capped?'disabled':''}><span>+1 · ${c} pt</span></button></div>`;}).join('')}
    <p style="margin-bottom:0">Overall atual: <b style="color:var(--gold);font-size:1.3rem">${ovr()}</b></p></div>`;
  }
  if(TAB==='tabela'){
    const c=TABLE_C||myClub().country;
    body=`<div class="tabs">${Object.keys(COUNTRIES).map(k=>`<button class="btn small ${k===c?'sel':''}" aria-pressed="${k===c}" data-tc="${k}"><span>${COUNTRIES[k].l}</span></button>`).join('')}</div>
    <div class="panel scroll"><h2>${COUNTRIES[c].l}</h2><table><tr><th>#</th><th>Clube</th><th>J</th><th>V</th><th>E</th><th>D</th><th>SG</th><th>Pts</th><th>Forma</th></tr>${sorted(c).map(([id,t],i)=>`<tr class="${id===p.club?'me':''}${i===3?' cut':''}"><td>${i+1}${(()=>{const d=G.rk&&G.rk[c]?G.rk[c][id]-(i+1):0;return d>0?'<span class="up" title="subiu">▲</span>':d<0?'<span class="down" title="caiu">▼</span>':'';})()}</td><td>${crest(id,20)} ${CM[id].name}</td><td>${t.pj}</td><td>${t.v}</td><td>${t.e}</td><td>${t.d}</td><td>${t.gp-t.gc}</td><td><b>${t.pts}</b></td><td class="form">${(t.f||[]).map(x=>`<i class="fd ${x}" title="${x}"></i>`).join('')}</td></tr>`).join('')}</table><p class="dim" style="margin-bottom:0">Os quatro primeiros vão para a Champions League (Inglaterra e Espanha) ou para a Libertadores (Brasil).</p></div>`;
  }
  if(TAB==='copa'){
    const cupHTML=c=>`<div class="panel cup-${c.key.toLowerCase()}"><h2>${c.n}</h2><p>Classificados: ${c.seeds.map(id=>`<span class="tag" style="margin:2px">${id===G.p.club?'★ ':''}${CM[id].name}</span>`).join(' ')}</p><h3>Resultados</h3>${c.res.length?c.res.map(r=>`<div style="padding:4px 0;border-bottom:1px dashed rgba(217,230,214,.25)"><span class="dim">${r.st}</span> · ${CM[r.a].name} ${r.x} x ${r.y} ${CM[r.b].name}${r.x===r.y?` <span class="dim">(pên. ${CM[r.w].name})</span>`:''}</div>`).join(''):'<p class="dim">Nenhuma partida disputada.</p>'}${c.champ?`<p><b style="color:var(--gold)">Campeão: ${CM[c.champ].name}</b></p>`:`<p class="dim">Fase atual: ${c.names[c.stage]}</p>`}</div>`;
    body=G.cups?[myCup(),...Object.values(G.cups).filter(c=>c!==myCup())].map(cupHTML).join(''):`<div class="panel"><h2>Copas continentais</h2><p>Começam quando a fase de liga terminar (rodada 10). Os quatro primeiros de cada país se classificam. Clubes ingleses e espanhóis disputam a <b>Champions League</b> e os brasileiros disputam a <b>Copa Libertadores</b>.</p></div>`;
  }
  if(TAB==='trofeus'){
    const aw={};G.awards.forEach(a=>aw[a.t]=(aw[a.t]||0)+1);
    body=`<div class="grid2"><div class="panel"><h2>Troféus</h2>${G.trophies.length?G.trophies.slice().reverse().map(t=>`<div class="award won" style="margin:6px 0">${ICON.troféu}<div><div class="t">${t.t}</div><div class="s">${t.y}/${String(t.y+1).slice(2)} · ${CM[t.club].name}</div></div></div>`).join(''):'<p class="dim">Ainda sem títulos coletivos.</p>'}</div>
    <div class="panel"><h2>Prêmios individuais</h2>${Object.keys(aw).length?Object.entries(aw).map(([t,n])=>`<div class="award won" style="margin:6px 0">${iconFor(t==='Bola de Ouro'?'bola':t==='Chuteira de Ouro'?'chuteira':'')}<div><div class="t">${t}</div><div class="s">${n}x</div></div></div>`).join(''):'<p class="dim">Nenhum prêmio ainda. A Bola de Ouro exige nota alta, gols e títulos.</p>'}</div></div>
    <div class="panel"><h2>Sala de troféus</h2><div class="grid2">${(()=>{const has=w=>G.trophies.filter(t=>t.t.includes(w)).length,CH=has('Champions'),LI=has('Libertadores')+has('Copa dos'),L=G.trophies.length-CH-LI;return [...SLOTS.map(t=>[t,aw[t]||0,t==='Bola de Ouro'?'bola':t==='Chuteira de Ouro'?'chuteira':'']),['Campeão da liga',L,''],['Champions League',CH,''],['Libertadores',LI,'']].map(([t,n,k])=>`<div class="award ${n?'won':'lost'}">${iconFor(k)}<div><div class="t">${t}</div><div class="s">${n?n+'x':'Ainda não conquistado'}</div></div></div>`).join('');})()}</div></div>
    <div class="panel scroll"><h2>Histórico</h2><p class="dim">Carreira: ${G.career.apps} jogos, ${G.career.goals} gols, ${G.career.assists} assistências.</p>${G.hist.length>1?spark(G.hist.map(h=>h.ovr)):''}${G.hist.length?`<table><tr><th>Ano</th><th>Clube</th><th>J</th><th>G</th><th>A</th><th>Nota</th><th>OVR</th><th>Liga</th></tr>${G.hist.map(h=>`<tr><td>${h.y}</td><td>${crest(h.club,20)} ${CM[h.club].name}</td><td>${h.apps}</td><td>${h.goals}</td><td>${h.assists}</td><td>${h.apps?fx(h.avg):'–'}</td><td>${h.ovr}</td><td>${h.rank}º</td></tr>`).join('')}</table>`:'<p class="dim">A primeira temporada ainda está em andamento.</p>'}<p style="margin-bottom:0"><button class="btn small" id="quit"><span>Voltar ao menu</span></button></p></div>`;
  }
  render(head+body,keep);setTheme();playFx();
  document.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>{hub(b.dataset.tab);const f=document.querySelector(`[data-tab="${b.dataset.tab}"]`);if(f)f.focus({preventScroll:true});});
  document.querySelectorAll('[data-tc]').forEach(b=>b.onclick=()=>{TABLE_C=b.dataset.tc;hub('tabela',true);const f=document.querySelector(`[data-tc="${TABLE_C}"]`);if(f)f.focus({preventScroll:true});});
  document.querySelectorAll('[data-tr]').forEach(b=>b.onclick=()=>{const k=b.dataset.tr,c=trainCost(G.p.a[k]);if(G.p.pts>=c){FX={k,a:{...G.p.a}};G.p.pts-=c;G.p.a[k]++;save();hub('treino',true);const f=document.querySelector(`[data-tr="${k}"]:not([disabled])`)||document.querySelector('[data-tab="treino"]');if(f)f.focus({preventScroll:true});}});
  const pl=$('#play');if(pl)pl.onclick=playNext;
  const q=$('#quit');if(q)q.onclick=title;
  document.querySelectorAll('[data-w]').forEach(b=>b.onclick=()=>{const o=G.winOffers[Number(b.dataset.w)],P=G.p;if(o.fee>P.cash)return;P.cash-=o.fee;P.club=o.club;P.yrs=o.yrs;P.sal=o.sal;G.win=true;save();hub('inicio');});
  const ws=$('#wstay');if(ws)ws.onclick=()=>{G.win=true;save();hub('inicio');};
}

/* ===== calendário ===== */
async function playNext(){
  const mine=G.p.club,country=myClub().country;
  if(G.phase==='league'){
    const r=G.round;let my=null;const others=[];
    G.rk=Object.fromEntries(Object.keys(COUNTRIES).map(c=>[c,Object.fromEntries(sorted(c).map(([id],i)=>[id,i+1]))]));
    Object.keys(COUNTRIES).forEach(c=>G.leagues[c].rounds[r].forEach(([h,a])=>{
      if(h===mine||a===mine){my=[h,a,c];return;}
      const [x,y]=simGoals(h,a,false);applyLeague(c,h,a,x,y);if(c===country)others.push({h,a,x,y});
    }));
    const [h,a,c]=my;
    const res=await playMatch(h,a,false,`${COUNTRIES[c].l} · Rodada ${r+1}/10`);
    const hg=h===mine?res.os:res.ps,ag=h===mine?res.ps:res.os;
    applyLeague(c,h,a,hg,ag);
    G.lastRound=[{h,a,x:hg,y:ag,mine:true},...others];
    G.round++;
    if(G.round>=10){
      const rank=sorted(country).findIndex(e=>e[0]===mine)+1;
      G.ss.leagueRank=rank;G.ss.leagueTitle=rank===1;startCup();
    }
  } else if(G.phase==='cup'){
    const cup=myCup(),n=cup.matches.length,winners=new Array(n);let mi=-1;
    cup.matches.forEach(([a,b],i)=>{
      if(a===mine||b===mine){mi=i;return;}
      const [x,y]=simGoals(a,b,true),w=x>y?a:y>x?b:penWin(a,b);
      cup.res.push({st:cup.names[cup.stage],a,b,x,y,w});winners[i]=w;
    });
    const last=cup.stage===cup.names.length-1;
    if(mi>=0){
      const [a,b]=cup.matches[mi];
      const res=await playMatch(a,b,true,`${cup.n} · ${cup.names[cup.stage]}`);
      const x=a===mine?res.os:res.ps,y=a===mine?res.ps:res.os;
      const w=res.os>res.ps?mine:res.os<res.ps?(a===mine?b:a):res.winner;
      cup.res.push({st:cup.names[cup.stage],a,b,x,y,w});winners[mi]=w;
      G.ss.cupApps++;G.ss.cupRes=w===mine?(last?'Campeão':'Avançou: '+cup.names[cup.stage]):'Eliminado: '+cup.names[cup.stage];
      if(w!==mine)cup.alive=false;
    }
    cupAdvance(cup,winners);
    if(cup.champ){G.ss.cupTitle=cup.champ===mine;if(G.ss.cupTitle)G.ss.cupRes='Campeão';G.phase='end';}
    else if(!cup.alive){simRestCup(cup);G.phase='end';}
  } else if(G.phase==='end'||G.phase==='offers'){endSeason();return;}
  save();hub('inicio');
}

/* ===== fim de temporada ===== */
function endSeason(){
  const p=G.p,s=G.ss;
  if(!G.endData){
  const avg=s.apps?s.rsum/s.apps:0;
  const aw=awardsFor(),prog=seasonProgress(avg),won=aw.filter(x=>x.won);
  won.forEach(x=>G.awards.push({y:G.year,t:x.t,club:p.club}));
  if(s.leagueTitle)G.trophies.push({y:G.year,t:'Campeão '+COUNTRIES[myClub().country].l,club:p.club});
  if(s.cupTitle)G.trophies.push({y:G.year,t:'Campeão '+(myCup()?myCup().n:'da Copa'),club:p.club});
  G.hist.push({y:G.year,club:p.club,apps:s.apps,goals:s.goals,assists:s.assists,avg,ovr:prog.to,rank:s.leagueRank,cup:s.cupRes});
  clubDrift(s.apps>=5?clamp((avg-6.8)*2,-1.5,2.5):0);
  p.cash+=p.sal*38;p.yrs=Math.max(0,p.yrs-1);
  G.endData={avg,aw,prog,offers:makeOffers()};G.phase='offers';save();
  }
  const {avg,aw,prog,offers}=G.endData;
  const canRetire=p.age>=33;
  render(`<div class="panel"><h2>Fim da temporada ${G.season}</h2><div class="row"><span class="tag">${myClub().name}: ${s.leagueRank}º lugar</span><span class="tag">Copa: ${s.cupRes}</span><span class="tag">${s.apps} jogos</span><span class="tag">${s.goals} gols</span><span class="tag">${s.assists} assist.</span><span class="tag">Nota média ${s.apps?avg.toFixed(2):'–'}</span></div></div>
  <div class="panel"><h2>Prêmios individuais</h2><div class="grid2" style="margin-top:10px">${aw.map((x,i)=>`<div class="award ${x.won?'won':'lost'} reveal" style="--d:${i*.5}s">${iconFor(x.k)}<div><div class="t">${x.t}${x.won?' · VENCEU':''}</div><div class="s">${x.d}</div></div></div>`).join('')}</div></div>
  <div class="panel"><h2>Evolução</h2><p>Idade ${p.age}. Overall <b>${prog.from}</b> → <b class="${prog.to>=prog.from?'up':'down'}">${prog.to}</b></p><div class="row">${AK.map(k=>`<span class="tag">${AS[k]} ${p.a[k]} <span class="${prog.d[k]>0?'up':prog.d[k]<0?'down':'dim'}">${prog.d[k]>0?'+':''}${prog.d[k]}</span></span>`).join('')}</div></div>
  <div class="panel"><h2>Propostas</h2><p class="dim">Escolha onde jogar na próxima temporada. O papel depende do seu overall em relação ao elenco.</p><div class="grid2">${offers.map((o,i)=>`<button class="btn" data-o="${i}" ${o.fee>p.cash?'disabled':''} style="transform:none;text-align:left"><span style="transform:none;display:flex;gap:10px;align-items:center">${crest(o.club,40)}<span>${CM[o.club].name}${o.stay?(p.yrs>0?' (cumprir contrato)':' (renovar)'):''}<br><small>${COUNTRIES[CM[o.club].country].n} · Elenco ${cOvr(o.club)} · ${o.role} · ${fmt(o.sal)}/sem · ${o.yrs} ano(s)${o.fee?` · multa ${fmt(o.fee)}`:''}</small></span></span></button>`).join('')}</div><p class="dim">Multa rescisória sai do seu caixa (${fmt(p.cash)}).</p>${canRetire?`<p><button class="btn small" id="ret"><span>Aposentar-se</span></button></p>`:''}</div>`);
  document.querySelectorAll('[data-o]').forEach(b=>b.onclick=()=>nextSeason(offers[Number(b.dataset.o)]));
  const r=$('#ret');if(r)r.onclick=retire;
  if(aw.some(x=>x.won))confetti(aw.findIndex(x=>x.won)*500+300);
}
function nextSeason(o){
  const p=G.p;
  p.club=o.club;p.age++;G.season++;G.year++;p.pts+=2;if(o.fee)p.cash-=o.fee;p.yrs=o.yrs;p.inj=null;
  if(p.age>=38){retire();return;}
  startSeason();p.sal=o.sal;save();hub('inicio');
}
function retire(){
  const p=G.p,aw={};G.awards.forEach(a=>aw[a.t]=(aw[a.t]||0)+1);
  const best=G.hist.reduce((m,h)=>Math.max(m,h.ovr),0);
  const clubs=[...new Set(G.hist.map(h=>h.club))];
  render(`<div class="title"><div class="logo">Hall da Fama<small>${esc(p.name.toUpperCase())}</small></div></div>
  <div class="panel"><h2>Resumo da carreira</h2><div class="row"><span class="tag">${G.hist.length} temporadas</span><span class="tag">${G.career.apps} jogos</span><span class="tag">${G.career.goals} gols</span><span class="tag">${G.career.assists} assistências</span><span class="tag">Melhor overall ${best}</span></div><p>Clubes: ${clubs.map(id=>crest(id,26)).join(' ')}</p></div>
  <div class="grid2"><div class="panel"><h2>Troféus</h2>${G.trophies.length?G.trophies.map(t=>`<div class="award won" style="margin:6px 0">${ICON.troféu}<div><div class="t">${t.t}</div><div class="s">${t.y}/${String(t.y+1).slice(2)}</div></div></div>`).join(''):'<p class="dim">Sem títulos coletivos.</p>'}</div>
  <div class="panel"><h2>Prêmios individuais</h2>${Object.keys(aw).length?Object.entries(aw).map(([t,n])=>`<div class="award won" style="margin:6px 0">${iconFor(t==='Bola de Ouro'?'bola':t==='Chuteira de Ouro'?'chuteira':'')}<div><div class="t">${t}</div><div class="s">${n}x</div></div></div>`).join(''):'<p class="dim">Sem prêmios individuais.</p>'}</div></div>
  <div class="menu"><button class="btn big" id="again"><span>Nova carreira</span></button></div>`);
  wipe();$('#again').onclick=create;
}
title();
