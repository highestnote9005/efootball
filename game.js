'use strict';
/* ===== utilitários ===== */
const $=(s,r=document)=>r.querySelector(s);
const rnd=(a,b)=>a+Math.random()*(b-a);
const ri=(a,b)=>Math.floor(rnd(a,b+1));
const pick=a=>a[Math.floor(Math.random()*a.length)];
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const pois=l=>{const L=Math.exp(-l);let k=0,p=1;do{k++;p*=Math.random();}while(p>L);return k-1;};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const SAVE='carreira-craque-27';

document.documentElement.lang='pt-BR';
/* ===== acessibilidade ===== */
const MOTION=window.matchMedia('(prefers-reduced-motion: reduce)');
const calm=()=>MOTION.matches;
// narração para leitores de tela; a região fica fora de #app para não ser recriada a cada tela
function say(html){
  const box=$('#sr'),t=document.createElement('template');t.innerHTML=html;
  const line=document.createElement('p');line.textContent=t.content.textContent;box.append(line);
  while(box.children.length>12)box.firstChild.remove();
}
// chute com barra de tempo ou automático (padrão automático para quem pede menos animação)
const SHOT='carreira-craque-27-chute';let shotPref=null;
try{shotPref=localStorage.getItem(SHOT);}catch(e){}
const useBar=()=>shotPref?shotPref==='barra':!calm();
function setShot(v){shotPref=v;try{localStorage.setItem(SHOT,v);}catch(e){}}
const shotToggle=()=>`<button class="btn small" id="shotpref" aria-pressed="${useBar()}"><span>Minijogos: ${useBar()?'ligados':'desligados'}</span></button>`;
function bindShot(){const b=$('#shotpref');if(b)b.onclick=()=>{setShot(useBar()?'auto':'barra');b.outerHTML=shotToggle();bindShot();$('#shotpref').focus();say(useBar()?'Minijogos ligados.':'Minijogos desligados. Chutes e botes serão automáticos.');};}
// segurar Enter não deve acionar o botão seguinte
addEventListener('keydown',e=>{if(e.repeat&&(e.key==='Enter'||e.key===' ')&&e.target.closest?.('button'))e.preventDefault();});

/* ===== sons (sintetizados, sem arquivos) ===== */
const SND='carreira-craque-27-som';let soundOn=true,AC=null;
try{soundOn=localStorage.getItem(SND)!=='off';}catch(e){}
function unlockAudio(){
  if(!soundOn)return;
  try{AC=AC||new (window.AudioContext||window.webkitAudioContext)();if(AC.state==='suspended')AC.resume();}catch(e){}
}
addEventListener('pointerdown',unlockAudio);addEventListener('keydown',unlockAudio);
function tone(f,t0,dur,type='square',vol=.06,to){
  const o=AC.createOscillator(),g=AC.createGain(),t=AC.currentTime+t0;
  o.type=type;o.frequency.setValueAtTime(f,t);if(to)o.frequency.exponentialRampToValueAtTime(to,t+dur);
  g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+dur);
  o.connect(g).connect(AC.destination);o.start(t);o.stop(t+dur);
}
function noise(dur,freq,vol,attack=.1,t0=0){
  const n=Math.floor(AC.sampleRate*dur),buf=AC.createBuffer(1,n,AC.sampleRate),d=buf.getChannelData(0);
  for(let i=0;i<n;i++)d[i]=Math.random()*2-1;
  const src=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain(),t=AC.currentTime+t0;
  src.buffer=buf;f.type='bandpass';f.frequency.value=freq;f.Q.value=.7;
  g.gain.setValueAtTime(.001,t);g.gain.exponentialRampToValueAtTime(vol,t+attack);g.gain.exponentialRampToValueAtTime(.001,t+dur);
  src.connect(f).connect(g).connect(AC.destination);src.start(t);
}
const SFX={
  apito:()=>{tone(2300,0,.18);tone(2300,.24,.4);},
  fim:()=>{tone(2300,0,.2);tone(2300,.28,.2);tone(2300,.56,.6);},
  chute:()=>{tone(160,0,.12,'sine',.25,50);noise(.08,900,.1,.005);},
  gol:()=>{noise(2.2,800,.3,.25);[392,523,659,784].forEach((f,i)=>tone(f,i*.12,.25,'square',.05));},
  golRival:()=>noise(1.4,350,.16,.2),
  uh:()=>noise(.9,500,.15,.12),
  torcida:()=>noise(1.6,600,.07,.6),
  moeda:()=>{tone(988,0,.08);tone(1319,.08,.22);}
};
function sfx(n){if(!soundOn||!AC||AC.state!=='running')return;try{SFX[n]();}catch(e){}}
const soundToggle=()=>`<button class="btn small" id="soundpref" aria-pressed="${soundOn}"><span>Som: ${soundOn?'ligado':'desligado'}</span></button>`;
function bindSound(){const b=$('#soundpref');if(b)b.onclick=()=>{soundOn=!soundOn;try{localStorage.setItem(SND,soundOn?'on':'off');}catch(e){}if(soundOn){unlockAudio();setTimeout(()=>sfx('apito'),60);}b.outerHTML=soundToggle();bindSound();$('#soundpref').focus();};}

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
,
['SPT','Sport','BR',66,'#d0001a','#111111',2],['CFC','Coritiba','BR',65,'#f4f4f4','#00542e',2],
['GOI','Goiás','BR',64,'#00753a','#ffffff',2],['CEA','Ceará','BR',66,'#111111','#f4f4f4',2],
['AVA','Avaí','BR',62,'#0057a8','#ffffff',2],['PON','Ponte Preta','BR',60,'#f4f4f4','#111111',2],
['LEE','Leeds','EN',70,'#f4f4f4','#1d428a',2],['LEI','Leicester','EN',70,'#003090','#fdbe11',2],
['SOU','Southampton','EN',68,'#d71920','#ffffff',2],['NOR','Norwich','EN',66,'#fff200','#00a650',2],
['SUN','Sunderland','EN',67,'#eb172b','#ffffff',2],['MID','Middlesbrough','EN',65,'#e11b22','#ffffff',2],
['ZAR','Zaragoza','ES',66,'#f4f4f4','#0064b0',2],['SPG','Sporting Gijón','ES',65,'#e30613','#ffffff',2],
['OVI','Real Oviedo','ES',66,'#1f4ea1','#ffffff',2],['MAL','Málaga','ES',64,'#6cb4e4','#ffffff',2],
['TEN','Tenerife','ES',63,'#f4f4f4','#1c4ea0',2],['ALM','Almería','ES',68,'#d5001c','#ffffff',2]
].map(([id,name,country,ovr,c1,c2,div=1])=>({id,name,country,ovr,c1,c2,div}));
const NT=[['BRA','Brasil',88,'#ffdf00','#009b3a'],['ARG','Argentina',88,'#75aadb','#ffffff'],['FRA','França',89,'#1d2f6f','#ed2939'],
['ENG','Inglaterra',87,'#f4f4f4','#cf081f'],['ESP','Espanha',88,'#c60b1e','#ffc400'],['ALE','Alemanha',85,'#f4f4f4','#111111'],
['POR','Portugal',86,'#c8102e','#046a38'],['HOL','Holanda',84,'#ff6c00','#ffffff'],['ITA','Itália',83,'#0066b3','#ffffff'],
['URU','Uruguai',82,'#6cb4e4','#111111'],['BEL','Bélgica',82,'#e30613','#111111'],['CRO','Croácia',81,'#f4f4f4','#d00000'],
['MAR','Marrocos',82,'#c1272d','#006233'],['JAP','Japão',78,'#1b2a7a','#ffffff'],['EUA','Estados Unidos',77,'#f4f4f4','#3c3b6e'],
['MEX','México',77,'#006847','#ce1126'],['COL','Colômbia',81,'#fcd116','#003893'],['CHI','Chile',75,'#d52b1e','#0039a6'],
['EQU','Equador',77,'#ffdd00','#034ea2'],['PER','Peru',73,'#f4f4f4','#d91023'],['PAR','Paraguai',75,'#d52b1e','#0038a8']
].map(([id,name,ovr,c1,c2])=>({id,name,ovr,c1,c2,national:true}));
const NAT={BR:'BRA',EN:'ENG',ES:'ESP'};
const LEAGUES={BR:'Brasileirão',EN:'Premier League',ES:'La Liga',BR2:'Série B',EN2:'Championship',ES2:'La Liga 2'};
const CM=Object.fromEntries([...CL,...NT].map(c=>[c.id,c]));

/* ===== estádios ===== */
const STAD={
 FLA:['Maracanã','#d6001c','#111111'],PAL:['Allianz Parque','#0b7a3e','#ffffff'],
 SAO:['Morumbis','#e30613','#f4f4f4'],COR:['Neo Química Arena','#111111','#f2f2f2'],
 GRE:['Arena do Grêmio','#1b8ad3','#111111'],SAN:['Vila Belmiro','#111111','#f4f4f4'],
 MCI:['Etihad Stadium','#6cabdd','#1c2b4a'],ARS:['Emirates Stadium','#ef0107','#ffffff'],
 LIV:['Anfield','#c8102e','#f6eb61'],CHE:['Stamford Bridge','#034694','#ffffff'],
 MUN:['Old Trafford','#da291c','#111111'],TOT:['Tottenham Hotspur Stadium','#132257','#f4f4f4'],
 RMA:['Santiago Bernabéu','#febe10','#f4f4f4'],BAR:['Spotify Camp Nou','#a50044','#004d98'],
 ATM:['Cívitas Metropolitano','#cb3524','#272e61'],SEV:['Ramón Sánchez-Pizjuán','#d4021d','#f4f4f4'],
 VAL:['Mestalla','#f28a00','#f4f4f4'],ATH:['San Mamés','#ee2523','#f4f4f4'],
 SPT:['Ilha do Retiro','#d0001a','#111111'],CFC:['Couto Pereira','#00542e','#f4f4f4'],
 GOI:['Serrinha','#00753a','#ffffff'],CEA:['Arena Castelão','#111111','#f4f4f4'],
 AVA:['Ressacada','#0057a8','#ffffff'],PON:['Moisés Lucarelli','#111111','#f4f4f4'],
 LEE:['Elland Road','#1d428a','#f4f4f4'],LEI:['King Power','#003090','#fdbe11'],
 SOU:["St Mary's",'#d71920','#ffffff'],NOR:['Carrow Road','#00a650','#fff200'],
 SUN:['Stadium of Light','#eb172b','#ffffff'],MID:['Riverside Stadium','#e11b22','#ffffff'],
 ZAR:['La Romareda','#0064b0','#f4f4f4'],SPG:['El Molinón','#e30613','#ffffff'],
 OVI:['Carlos Tartiere','#1f4ea1','#ffffff'],MAL:['La Rosaleda','#6cb4e4','#ffffff'],
 TEN:['Heliodoro Rodríguez','#1c4ea0','#f4f4f4'],ALM:['Power Horse Stadium','#d5001c','#ffffff']
};
const stadiumOf=id=>{const s=STAD[id];return s?{n:s[0],c1:s[1],c2:s[2]}:{n:'Estádio Municipal',c1:'#1d4fbf',c2:'#e8b020'};};
const crest=(id,s=34,alone=false)=>{const c=CM[id];return `<span class="crest" ${alone?`role="img" aria-label="${c.name}"`:'aria-hidden="true"'} style="--c1:${c.c1};--c2:${c.c2};--s:${s}px">${id}</span>`;};

const AK=['rit','fin','pas','dri','def','fis'];
const AL={rit:'Ritmo',fin:'Finalização',pas:'Passe',dri:'Drible',def:'Defesa',fis:'Físico'};
const AS={rit:'RIT',fin:'FIN',pas:'PAS',dri:'DRI',def:'DEF',fis:'FIS'};
const POS={
 ATA:{n:'Atacante',w:{rit:.2,fin:.35,pas:.1,dri:.2,def:.05,fis:.1},att:.82},
 PTA:{n:'Ponta',w:{rit:.28,fin:.22,pas:.12,dri:.28,def:.05,fis:.05},att:.78},
 MEI:{n:'Meia',w:{rit:.1,fin:.15,pas:.3,dri:.25,def:.1,fis:.1},att:.66},
 VOL:{n:'Volante',w:{rit:.1,fin:.05,pas:.25,dri:.1,def:.3,fis:.2},att:.4},
 LAT:{n:'Lateral',w:{rit:.25,fin:.05,pas:.2,dri:.15,def:.2,fis:.15},att:.42},
 ZAG:{n:'Zagueiro',w:{rit:.15,fin:.05,pas:.1,dri:.05,def:.4,fis:.25},att:.18}
};
const ovrOf=(a,pos)=>Math.round(AK.reduce((s,k)=>s+a[k]*POS[pos].w[k],0));
const FN=['Lucas','Mateo','Rafael','Diego','Hugo','Leo','Kai','Andre','Bruno','Marco','Jonas','Theo','Ivan','Nico','Caio','Felipe','Adrian','Tomas'];
const LN=['Silva','Rocha','Duarte','Moreau','Costa','Navarro','Becker','Almeida','Ferreira','Vidal','Romero','Hughes','Santos','Mendes','Ortega','Lima','Cardoso','Bennett'];
const npcName=()=>pick(FN)+' '+pick(LN);

/* ===== estado ===== */
let G=null;
const save=()=>{G.at=Date.now();try{localStorage.setItem(SAVE,JSON.stringify(G));}catch(e){}cloudPush(G);};
const load=()=>{try{const s=localStorage.getItem(SAVE);return s?JSON.parse(s):null;}catch(e){return null;}};
const wipe=()=>{try{localStorage.removeItem(SAVE);}catch(e){}cloudPush(null);};
// cópia privada na própria página. Só grava depois que a leitura respondeu, para não passar por cima de um save mais novo.
let CLOUD={state:'loading',doc:null,data:null,next:null,busy:false};
function cloudPush(g){
  if(CLOUD.state!=='ready')return;
  CLOUD.next={at:Date.now(),json:g?JSON.stringify(g):''};
  if(g)CLOUD.next.at=g.at;
  cloudFlush();
}
async function cloudFlush(){
  if(CLOUD.busy)return;CLOUD.busy=true;
  while(CLOUD.next){
    const d=CLOUD.next;CLOUD.next=null;
    try{await CLOUD.doc.set(d);CLOUD.failed=false;}catch(e){CLOUD.failed=true;}
  }
  CLOUD.busy=false;
}
async function cloudInit(){
  const read=async()=>{
    if(!window.claude?.use)return false;
    const [db,user]=await Promise.all([window.claude.use('db'),window.claude.use('user')]);
    const id=db&&user?await user.id():null;if(!id)return false;
    const doc=db.doc('data/users/'+id+'/career'),snap=await doc.get();
    return {doc,data:snap.exists?snap.data():null};
  };
  let r=false;
  try{r=await Promise.race([read(),new Promise(res=>setTimeout(()=>res(false),6000))]);}catch(e){}
  if(r)Object.assign(CLOUD,{state:'ready',doc:r.doc,data:r.data});else CLOUD.state='off';
}
// escolhe o save mais novo entre o navegador e a nuvem
function latest(){
  const local=load(),c=CLOUD.data;
  if(c&&(!local||c.at>(local.at||0))){try{return c.json?clean(JSON.parse(c.json)):null;}catch(e){}}
  return local;
}
// saves vindos de fora entram sem marcação HTML
function clean(g){
  const walk=v=>typeof v==='string'?v.replace(/<[^>]*>/g,'').replace(/[<>"]/g,''):Array.isArray(v)?v.map(walk):v&&typeof v==='object'?Object.fromEntries(Object.entries(v).map(([k,x])=>[k,walk(x)])):v;
  if(g?.live?.m)g.live.m.log='';
  if(g){g.news='';g.natMsg='';}
  const out=walk(g);
  if(!out||!out.p||!CM[out.p.club]||!POS[out.p.pos]||!out.leagues||!out.ss||!AK.every(k=>Number.isFinite(out.p.a?.[k])))throw new Error('save inválido');
  return out;
}
const encodeSave=g=>'CC27.'+btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify(g))));
function decodeSave(t){
  t=t.replace(/\s+/g,'');if(!t.startsWith('CC27.'))throw new Error('código inválido');
  return clean(JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(t.slice(5)),c=>c.charCodeAt(0)))));
}

function newPlayer(name,pos,club){
  const w=POS[pos].w,a={};
  AK.forEach(k=>{a[k]=ri(42,50)+Math.round(w[k]*38*rnd(.85,1.2));});
  let o=ovrOf(a,pos);const need=ri(56,61)-o;AK.forEach(k=>a[k]=clamp(a[k]+need,25,99));
  return {name,pos,club,age:17,a,pot:ri(84,95),pts:2,sal:0};
}
function newGame(name,pos,club,nat='BR'){
  const p=newPlayer(name,pos,club);
  G={p,season:1,year:2026,clubOvr:Object.fromEntries(CL.map(c=>[c.id,c.ovr])),hist:[],trophies:[],awards:[],achievements:{},career:{apps:0,goals:0,assists:0},div:Object.fromEntries(CL.map(c=>[c.id,c.div]))};
  Object.assign(p,freshState(),{nat,money:200,boots:[],boot:null,sel:{caps:0,goals:0},skills:{},assets:{},captain:false,agent:null,loan:null});
  startSeason();save();
}
const ovr=()=>ovrOf(G.p.a,G.p.pos);
const myClub=()=>CM[G.p.club];
const cOvr=id=>G.clubOvr[id]??CM[id].ovr;
const divOf=id=>G.div[id];
const lk=id=>CM[id].country+(divOf(id)===2?'2':'');

function makeRounds(ids){
  let arr=ids.slice();const n=arr.length,R=[];
  for(let r=0;r<n-1;r++){
    const m=[];for(let i=0;i<n/2;i++){let h=arr[i],a=arr[n-1-i];if((r+i)%2)[h,a]=[a,h];m.push([h,a]);}
    R.push(m);arr=[arr[0],arr[n-1],...arr.slice(1,n-1)];
  }
  return R.concat(R.map(r=>r.map(([h,a])=>[a,h])));
}
function startSeason(sal){
  G.end=null;G.event=null;G.live=null;G.nat=null;G.natMsg='';G.leagues={};
  Object.keys(LEAGUES).forEach(k=>{G.leagues[k]=newLeague(k);});
  G.round=0;G.phase='league';G.cup=null;G.lastRound=[];
  G.ss={apps:0,goals:0,assists:0,rsum:0,cupApps:0,leagueRank:0,cupRes:'Não disputou',leagueTitle:false,cupTitle:false,natTitle:'',ncupTitle:false,ncupRes:'Não disputou'};
  G.p.trainer=false;G.p.physio=false;G.p.fit=100;G.p.inj=0;G.p.treated=false;
  G.p.sal=sal??Math.round(4+Math.pow(Math.max(0,ovr()-50),1.75)*.55);
  G.objs=makeObjectives();G.ncup=newNationalCup();
  if(!G.rivals)G.rivals=newRivals();
}
const lam=(a,b,home)=>clamp(1.25*Math.exp((cOvr(a)-cOvr(b))/17)*(home?1.1:1),.2,4.6);
function simGoals(a,b,neutral){return [pois(lam(a,b,!neutral)),pois(lam(b,a,false))];}
function applyLeague(country,h,a,hg,ag){
  const t=G.leagues[country].table,H=t[h],A=t[a];
  H.pj++;A.pj++;H.gp+=hg;H.gc+=ag;A.gp+=ag;A.gc+=hg;
  if(hg>ag){H.v++;A.d++;H.pts+=3;}else if(hg<ag){A.v++;H.d++;A.pts+=3;}else{H.e++;A.e++;H.pts++;A.pts++;}
}
const sorted=c=>Object.entries(G.leagues[c].table).sort((x,y)=>y[1].pts-x[1].pts||(y[1].gp-y[1].gc)-(x[1].gp-x[1].gc)||y[1].gp-x[1].gp||cOvr(y[0])-cOvr(x[0]));
function penWin(a,b){return Math.random()<.5+(cOvr(a)-cOvr(b))/200?a:b;}

function startCup(){
  const q=[];Object.keys(COUNTRIES).forEach(c=>sorted(c).slice(0,2).forEach(e=>q.push(e[0])));
  const seeds=q.sort((a,b)=>cOvr(b)-cOvr(a));
  G.cup={seeds,stage:0,names:['Quartas de final','Semifinais','Final'],matches:[[seeds[2],seeds[5]],[seeds[3],seeds[4]]],res:[],alive:seeds.includes(G.p.club),champ:null};
  if(!G.cup.alive){simRestCup();finishClubs();}else G.phase='cup';
}
function cupAdvance(winners){
  const c=G.cup,s=c.seeds;
  if(c.stage===0){c.stage=1;c.matches=[[s[0],winners[1]],[s[1],winners[0]]];}
  else if(c.stage===1){c.stage=2;c.matches=[[winners[0],winners[1]]];}
  else{c.champ=winners[0];c.matches=[];}
}
function simRestCup(){
  const c=G.cup;
  while(!c.champ){
    const w=c.matches.map(([a,b])=>{const [x,y]=simGoals(a,b,true);const win=x>y?a:y>x?b:penWin(a,b);c.res.push({st:c.names[c.stage],a,b,x,y,w:win});return win;});
    cupAdvance(w);
  }
  G.ss.cupTitle=c.champ===G.p.club;
  if(!c.alive&&!G.ss.cupApps)G.ss.cupRes='Não classificado';
}

/* ===== evolução ===== */
const trainCost=v=>v<70?1:v<85?2:3;
function weightedKey(wt){const t=AK.reduce((s,k)=>s+wt[k],0);let r=Math.random()*t;for(const k of AK){r-=wt[k];if(r<=0)return k;}return 'fin';}
function seasonProgress(avg){
  const p=G.p,age=p.age,before=Object.assign({},p.a),ob=ovr();
  let n=age<=18?ri(5,8):age<=21?ri(3,6):age<=24?ri(2,4):age<=27?ri(0,2):age<=30?ri(-1,1):age<=33?ri(-3,-1):ri(-5,-2);
  if(n>0&&avg>=7.5)n+=1;if(n>0&&avg<6.3)n-=1;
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
function clubDrift(){CL.forEach(c=>{G.clubOvr[c.id]=clamp(Math.round(G.clubOvr[c.id]+(c.ovr-G.clubOvr[c.id])*.3+rnd(-1.6,1.6)),55,95);});}

/* ===== prêmios ===== */
function awardsFor(){
  const s=G.ss,p=G.p,apps=s.apps,avg=apps?s.rsum/apps:0,g=s.goals,a=s.assists,out=[];
  const elig=apps>=5,top1=divOf(p.club)===1;
  const mine=Math.round((avg-6)*20+g*2.2+a*1.4+(s.leagueTitle?8:0)+(s.cupTitle?14:0)+(s.ncupTitle?8:0)+(s.natTitle==='Copa do Mundo'?22:s.natTitle?10:0));
  const star=best(G.rivals,rivalScore),mark=rivalScore(star),bola=elig&&top1&&mine>mark&&mine>=55;
  if(!bola)star.bolas++;
  out.push({k:'bola',t:'Bola de Ouro',won:bola,d:elig?`Sua pontuação ${Math.max(0,mine)} contra ${mark} de ${star.n}`:`Precisa de 5 jogos. Vencedor: ${star.n}`});
  const gun=best(G.rivals,r=>r.g);
  out.push({k:'chuteira',t:'Chuteira de Ouro',won:top1&&g>gun.g&&g>=7,d:`Você marcou ${g}; ${gun.n} fez ${gun.g}`});
  const mvp=Math.round((avg-6)*20+(g+a)*1.5+(s.leagueTitle?6:0)),npcM=Math.round(52+rnd(-8,10));
  out.push({k:'mvp',t:'Craque do Campeonato',won:elig&&mvp>npcM,d:`Pontos ${Math.max(0,mvp)} contra ${npcM}`});
  const maker=best(G.rivals,r=>r.a);
  out.push({k:'garcom',t:'Garçom de Ouro',won:a>maker.a&&a>=5,d:`Você deu ${a}; ${maker.n} deu ${maker.a}`});
  if(p.age<=21){const y=Math.round((avg-6)*18+(g+a)*1.2),n=Math.round(38+rnd(-6,8));out.push({k:'revel',t:'Revelação do Ano',won:elig&&y>n,d:`Pontos ${Math.max(0,y)} contra ${n}`});}
  out.push({k:'time',t:'Seleção do Ano',won:elig&&avg>=7.3,d:`Nota média ${avg.toFixed(2)}`});
  return out;
}
function makeOffers(){
  const o=ovr(),p=G.p,ag=agentOf(),boost=ag.boost||0;
  let pool=CL.filter(c=>c.id!==p.club&&cOvr(c.id)<=o+8+boost&&cOvr(c.id)>=o-12);
  if(!pool.length)pool=CL.filter(c=>c.id!==p.club).sort((a,b)=>Math.abs(cOvr(a.id)-o)-Math.abs(cOvr(b.id)-o)).slice(0,4);
  // agente ambicioso prioriza clubes maiores
  pool=pool.sort((a,b)=>{
    const score=c=>(cOvr(c.id)-o)+(ag.boost>5?cOvr(c.id)*.05:0)+Math.random();
    return score(b)-score(a);
  }).slice(0,3);
  const mk=c=>{
    const base=Math.round(4+Math.pow(Math.max(0,o-50),1.75)*.55*(1+(cOvr(c.id)-o)/80)*(1+boost*.01));
    const sal=Math.max(2,Math.round(base*(1-ag.com))); // líquido após comissão
    return {club:c.id,sal,gross:base,role:roleFor(o,cOvr(c.id)),com:ag.com};
  };
  const stay=mk(CM[p.club]);
  stay.stay=true;
  return [stay,...pool.map(mk)];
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
  const stad=stadiumOf(homeClub.id||homeClub), sc1=stad.c1, sc2=stad.c2;
  const cc=[sc1,sc2,'#e8e8e8',sc1,'#2a2a2a',sc2,'#bbbbbb'];
  for(let y=4;y<36;y+=2)for(let x=(y/2%2)*1;x<W;x+=2){b.globalAlpha=.35+y/60;b.fillStyle=cc[(Math.random()*cc.length)|0];b.fillRect(x,y,1,1);}
  b.globalAlpha=1;
  for(let x=0;x<W;x+=24){b.fillStyle=x%48?sc1:sc2;b.fillRect(x,36,24,6);b.fillStyle='rgba(255,255,255,.55)';b.fillRect(x+3,38,12,2);}
  // nome do estádio
  b.fillStyle='rgba(255,255,255,.85)';b.font='bold 8px sans-serif';b.textAlign='center';
  b.fillText(stad.n,W/2,14);
  // gramado
  for(let i=0;i<Math.ceil(PW/19);i++){b.fillStyle=i%2?'#2c8a34':'#287c2f';b.fillRect(PX+i*19,PY,19,PH);}
  b.fillStyle='#287c2f';b.fillRect(0,PY,PX,PH);b.fillRect(PX+PW,PY,W-PX-PW,PH);
  for(let i=0;i<900;i++){b.fillStyle=Math.random()<.5?'rgba(255,255,255,.07)':'rgba(0,0,0,.09)';b.fillRect(Math.random()*W|0,PY+Math.random()*PH|0,1,1);}
  const pg=b.createLinearGradient(0,PY,0,PY+PH);pg.addColorStop(0,'rgba(0,0,0,.28)');pg.addColorStop(.45,'rgba(0,0,0,0)');pg.addColorStop(1,'rgba(255,255,255,.06)');b.fillStyle=pg;b.fillRect(0,PY,W,PH);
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
  const kit=[homeClub,awayClub];
  const st={ball:{x:PX+PW/2,y:PY+PH/2,z:0},anim:null,t:0,cel:0,celTeam:0,dead:false,quick:false};
  const pos=(team,i)=>{
    const [bx,by]=base[team][i],bl=st.ball,t=calm()?0:st.t/520;
    let x=PX+bx*PW+Math.sin(t+i*1.7+team*3)*2.6,y=PY+by*PH+Math.cos(t*.9+i*2.3)*1.8;
    if(i>0){x+=(bl.x-x)*.1;y+=(bl.y-y)*.07;}
    if(!calm()&&st.cel>performance.now()&&st.celTeam===team)y-=Math.abs(Math.sin(st.t/90+i))*4;
    return [Math.round(x),Math.round(y)];
  };
  function sprite(x,y,c1,c2,me,gk){
    ctx.fillStyle='rgba(0,0,0,.38)';ctx.fillRect(x-3,y+3,7,1);
    ctx.fillStyle='#efcfaa';ctx.fillRect(x-1,y+1,1,2);ctx.fillRect(x+1,y+1,1,2);
    ctx.fillStyle=gk?'#222':c2;ctx.fillRect(x-1,y,3,1);
    ctx.fillStyle=gk?'#7ad04a':c1;ctx.fillRect(x-2,y-4,5,4);
    ctx.fillStyle=gk?'#4a9a2a':c2;ctx.fillRect(x,y-4,1,4);
    ctx.fillStyle='#e3b087';ctx.fillRect(x-1,y-7,3,3);ctx.fillStyle='#2a1a10';ctx.fillRect(x-1,y-7,3,1);
    if(me){ctx.fillStyle='#ffd21a';ctx.fillRect(x-2,y-12,5,1);ctx.fillRect(x-1,y-11,3,1);ctx.fillRect(x,y-10,1,1);}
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
    if(!calm()&&st.cel>now){for(let i=0;i<70;i++){ctx.fillStyle=cc[(Math.random()*cc.length)|0];ctx.fillRect(Math.random()*W|0,4+Math.random()*30|0,2,2);}}
    const all=[];
    for(let tm=0;tm<2;tm++)for(let i=0;i<11;i++){const [x,y]=pos(tm,i);all.push({x,y,tm,i});}
    all.sort((m,n)=>m.y-n.y);
    for(const o of all)sprite(o.x,o.y,kit[o.tm].c1,kit[o.tm].c2,o.tm===ownTeam&&o.i===meIdx,o.i===0);
    const bl=st.ball,by=Math.round(bl.y),bx=Math.round(bl.x);
    ctx.fillStyle='rgba(0,0,0,.4)';ctx.fillRect(bx-1,by+1,3,1);
    ctx.fillStyle='#fff';ctx.fillRect(bx-1,by-1-Math.round(bl.z),3,3);ctx.fillStyle='#111';ctx.fillRect(bx,by-Math.round(bl.z),1,1);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
  return {PX,PY,PW,PH,pos,st,
    kick(x,y,ms,arc=7){if(!st.quick)sfx('chute');if(calm()){st.anim=null;Object.assign(st.ball,{x,y,z:0});return sleep(st.quick?30:350);}return new Promise(res=>{st.anim={x0:st.ball.x,y0:st.ball.y,x1:x,y1:y,t0:performance.now(),ms:st.quick?30:ms,arc,res};});},
    celebrate(team,ms=1600){st.cel=performance.now()+ms;st.celTeam=team;},
    goalY(){return PY+PH/2+rnd(-8,8);}};
}

/* ===== partida interativa ===== */
const ATK_Q=['A bola sobra na entrada da área!','Contra-ataque! Você está livre pela direita!','Cruzamento rasteiro vem na sua direção!','Você recebe de frente para o gol!','Tabela rápida e a bola chega nos seus pés!'];
const DEF_Q=['Ataque rival em velocidade! O atacante vem na sua direção!','Escanteio contra: a bola sobra na pequena área!','Bola longa nas suas costas!','O camisa 9 rival ganha a posição e domina!'];
const risk=p=>p>=.55?'Risco baixo':p>=.3?'Risco médio':'Risco alto';

async function playMatch(h,a,neutral,label,mine){
  const p=G.p,ownHome=h===mine,ownTeam=ownHome?0:1,opp=ownHome?a:h;
  const co=cOvr(mine),oo=cOvr(opp),dir=ownHome?1:-1;
  // tudo que é sorteado fica em G.live.m, para recarregar a página não refazer a partida
  if(!G.live.m){
    const starter=Math.random()<startOdds(mine);
    const enters=starter?0:(Math.random()<.7?ri(55,75):-1);
    const nMom=starter?5:(enters>0?2:0);
    const ev=[];
    const ob=pois(lam(mine,opp,ownHome&&!neutral)*.8),pb=pois(lam(opp,mine,!ownHome&&!neutral));
    for(let i=0;i<ob;i++)ev.push({m:ri(1,90),k:'og'});
    for(let i=0;i<pb;i++)ev.push({m:ri(1,90),k:'pg'});
    if(enters>0)ev.push({m:enters,k:'in'});
    const lo=Math.max(3,enters>0?enters+1:3);
    for(let i=0;i<nMom;i++)ev.push({m:ri(lo,88),k:'mo'});
    ev.sort((x,y)=>x.m-y.m);
    G.live.m={starter,enters,ev,i:0,cur:0,os:0,ps:0,R:{rating:6,goals:0,assists:0},played:starter,log:'',started:false,pending:null,res:null,A:matchAttrs(),pw:ovr(),fit:p.fit,sk:{...p.skills}};
    save();
  }
  const M=G.live.m,{starter,enters,ev,pw}=M,S=M.sk||{};
  const meIdx={ATA:9,PTA:10,MEI:6,VOL:7,LAT:1,ZAG:2}[p.pos]??6;
  $('#app').innerHTML=`<div class="sb"><div class="tm">${crest(h,38)}<span>${CM[h].name}</span></div><div class="sc" role="img" aria-label="Placar" id="score"><span id="sH">0</span> – <span id="sA">0</span></div><div class="tm"><span>${CM[a].name}</span>${crest(a,38)}</div><div class="clk" id="clk">0'</div></div>
  <div class="tv" aria-hidden="true"><canvas id="cv" width="320" height="180"></canvas><div class="banner" id="bn"></div></div>
  <div class="panel ctrl" id="ctrl"></div>
  <div class="panel flat"><ul class="log" id="log"></ul></div>`;
  const pitch=createPitch($('#cv'),CM[h],CM[a],ownTeam,meIdx);
  const {PX,PW}=pitch;
  const atkX=dir>0?PX+PW:PX,defX=dir>0?PX:PX+PW;
  let os=M.os,ps=M.ps,sk=false;
  const W=ms=>sk?Promise.resolve():sleep(ms);
  const log=(m,t,c='')=>{say(`${t} minutos. ${m}`);$('#log').insertAdjacentHTML('beforeend',`<li class="${c}"><b>${t}'</b>${m}</li>`);};
  const upd=()=>{const x=ownHome?os:ps,y=ownHome?ps:os;$('#sH').textContent=x;$('#sA').textContent=y;$('#score').setAttribute('aria-label',`Placar: ${CM[h].name} ${x}, ${CM[a].name} ${y}`);};
  const banner=(txt,clubId)=>{
    const e=$('#bn');
    const crestHtml=clubId?`<div class="bn-crest">${crest(clubId,44,true)}</div>`:'';
    e.innerHTML=`${crestHtml}<div class="bn-txt">${txt}</div>`;
    e.classList.remove('on');void e.offsetWidth;e.classList.add('on');
    clearTimeout(e.t);e.t=setTimeout(()=>e.classList.remove('on'),1600);
    sfx(txt==='GOL DO RIVAL'?'golRival':'gol');
    screenFlash();
  };
  const R={...M.R};
  $('#log').innerHTML=M.log;upd();$('#clk').textContent=M.cur+"'";
  const ctrl=html=>{$('#ctrl').innerHTML=html;};
  // leva o foco ao texto da pergunta: o leitor de tela lê e o Tab segue para as opções
  const focusQ=()=>{const q=$('#ctrl .q');if(q){q.tabIndex=-1;q.focus({preventScroll:true});}};
  const click=sel=>new Promise(res=>{$('#ctrl').querySelectorAll(sel).forEach(el=>el.onclick=()=>res(el.dataset.i));});

  ctrl(`<div class="moment"><div class="q">${label}</div><div>${CM[h].name} x ${CM[a].name}${neutral?' · campo neutro':ownHome?' · em casa':' · fora de casa'} · ${stadiumOf(h).n}</div>
   <div class="row">${isDerby(h,a)?'<span class="tag" style="color:var(--gold)">Clássico</span>':''}<span class="tag">${starter?'Você é titular':enters>0?`Banco · entra aos ${enters}'`:'Fora da lista de relacionados'}</span><span class="tag">Seu overall ${pw}</span><span class="tag">Adversário ${oo}</span></div>
   <div><button class="btn big" data-i="go"><span>${M.started?'Retomar partida':'Apito inicial'}</span></button></div></div>`);
  focusQ();say(`${label}. ${isDerby(h,a)?'Clássico! ':''}${CM[h].name} contra ${CM[a].name}. ${starter?'Você é titular.':enters>0?`Você começa no banco e entra aos ${enters} minutos.`:'Você não foi relacionado.'}`);
  await click('[data-i]');
  M.started=true;save();sfx('apito');sfx('torcida');screenFlash();say(`Bola rolando. ${CM[h].name} ${ownHome?os:ps}, ${CM[a].name} ${ownHome?ps:os}.`);

  const skipBtn=()=>`<div><button class="btn small" id="skipb"><span>Simular o restante</span></button></div>`;
  const wait=(extra='')=>{ctrl(`<div class="moment"><div class="q">Bola rolando…</div>${extra}${skipBtn()}</div>`);const b=$('#skipb');if(b)b.onclick=()=>{sk=true;pitch.st.quick=true;};};
  const tick=async to=>{for(let m=cur;m<=to;m++){$('#clk').textContent=m+"'";if(!sk)await sleep(22);}cur=to;};
  let cur=M.cur,played=M.played;
  const commit=()=>{Object.assign(M,{i:M.i+1,cur,os,ps,R:{...R},played,log:$('#log').innerHTML,pending:null});save();};
  const goalAnim=async(own)=>{
    const tm=own?ownTeam:1-ownTeam,gx=own?atkX:defX;
    await pitch.kick(gx,pitch.goalY(),420,9);pitch.celebrate(tm);banner(own?'GOOOL!':'GOL DO RIVAL',own?mine:opp);
  };
  const sc=()=>ownHome?`${os}–${ps}`:`${ps}–${os}`;
  const own=(t,m)=>{os++;upd();log(`GOL: ${CM[mine].name}! ${sc()}`,m,'g');};
  const concede=(m)=>{ps++;upd();log(`Gol do ${CM[opp].name}. ${sc()}`,m,'r');};
  wait();
  while(M.i<ev.length){
    const e=ev[M.i];
    await tick(e.m);
    if(e.k==='in'){played=true;log('Você entra em campo!',e.m);pitch.st.ball.x=pitch.PX+pitch.PW/2;commit();continue;}
    if(e.k==='og'){wait();await goalAnim(true);own(0,e.m);commit();await W(900);continue;}
    if(e.k==='pg'){wait();await goalAnim(false);concede(e.m);commit();await W(900);continue;}
    // momento do jogador
    if(e.att===undefined){
      e.pen=(p.pos==='ATA'||p.pos==='PTA'||p.pos==='MEI')&&Math.random()<.07;
      e.att=e.pen||Math.random()<POS[p.pos].att;
      e.q=e.pen?'PÊNALTI A FAVOR! Você pega a bola!':pick(e.att?ATK_Q:DEF_Q);
      save();
    }
    const {pen,att}=e;
    const A=M.A,o9=oo*.85;
    const me=pitch.pos(ownTeam,meIdx);
    await pitch.kick(me[0],me[1],300,3);
    let opts;
    if(pen){
      opts=[{l:'Bater o pênalti',s:'FIN',bar:true,p:clamp(.7+(A.fin-oo)/150+(S.frio?.08:0),.5,.95),run:async ok=>{
        const mid=pitch.PY+pitch.PH/2;
        if(ok)await pitch.kick(atkX,mid+(Math.random()<.5?-8:8),380,5);else await pitch.kick(atkX-dir*8,mid+rnd(-3,3),380,3);
        if(ok){R.goals++;R.rating+=.9;pitch.celebrate(ownTeam);banner('GOOOL!',mine);own(0,e.m);log('Pênalti convertido por você!',e.m,'g');}
        else{R.rating-=.6;sfx('uh');log('O goleiro defendeu o pênalti!',e.m);}}}];
    } else if(att){
      opts=[
       {l:'Chutar',s:'FIN',bar:true,p:clamp(.12+(A.fin-o9)/120+((p.pos==='ATA'||p.pos==='PTA')?0.04:0)+(S.faro?.06:0),.04,.62),run:async ok=>{
          if(ok){await goalAnim(true);R.goals++;R.rating+=1.1;own(0,e.m);log('Você chutou e marcou!',e.m,'g');}
          else{const miss=Math.random()<.5;await pitch.kick(atkX-dir*(miss?-8:10),pitch.goalY()+(miss?40*(Math.random()<.5?1:-1):0),380,8);R.rating-=.1;sfx('uh');log(miss?'Chute para fora.':'Defesaça do goleiro!',e.m);await pitch.kick(pitch.PX+pitch.PW/2,pitch.PY+65,450,12);}}},
       {l:'Passar',s:'PAS',p:clamp(.5+(A.pas-oo*.8)/100,.2,.9),run:async(ok,r)=>{
          if(!ok){await pitch.kick(pitch.PX+pitch.PW/2+dir*30,pitch.PY+25,350,6);R.rating-=.3;log('Passe interceptado.',e.m);return;}
          const t=pitch.pos(ownTeam,9+(Math.random()<.5?1:0));await pitch.kick(t[0],t[1],380,6);
          if(r<clamp(.35+(co-oo)/150+(S.garcom?.1:0),.15,.7)){await goalAnim(true);R.assists++;R.rating+=.8;own(0,e.m);log('Assistência sua! Gol do companheiro.',e.m,'g');}
          else{R.rating+=.3;log('Ótimo passe, mas o companheiro desperdiçou.',e.m);await pitch.kick(atkX-dir*20,pitch.goalY()+30,350,8);}}},
       {l:'Driblar',s:'DRI',p:clamp(.35+(A.dri-o9)/110,.1,.8),run:async(ok,r)=>{
          if(!ok){R.rating-=.35;log('Você perdeu a bola no drible.',e.m);await pitch.kick(me[0]-dir*14,me[1]+8,300,3);return;}
          await pitch.kick(me[0]+dir*28,me[1]+4,320,3);
          if(r<clamp(.3+(A.fin-o9)/150,.12,.6)){await goalAnim(true);R.goals++;R.rating+=1.1;own(0,e.m);log('Drible desconcertante e gol!',e.m,'g');}
          else{R.rating+=.3;log('Você driblou, mas o chute saiu errado.',e.m);await pitch.kick(atkX-dir*8,pitch.goalY()+36,350,8);}}}
      ];
    } else {
      const m2=(A.fis+A.def)/2,m3=(A.pas+A.def)/2;
      const fail=async(m)=>{await pitch.kick(defX,pitch.goalY(),420,8);pitch.celebrate(1-ownTeam);banner('GOL DO RIVAL',opp);concede(m);R.rating-=.5;};
      opts=[
       {l:'Desarmar',s:'DEF',def:A.def,p:clamp(.4+(A.def-o9)/100+(S.muralha?.08:0),.1,.9),run:async(ok,r)=>{
          if(ok){R.rating+=.6;log('Desarme perfeito!',e.m);await pitch.kick(pitch.PX+pitch.PW/2,pitch.PY+60,420,10);}
          else if(r<.4)await fail(e.m);else{R.rating-=.2;log('Você errou o bote, mas o perigo passou.',e.m);}}},
       {l:'Marcar firme',s:'FIS',def:m2,p:clamp(.45+(m2-o9)/100+(S.muralha?.08:0),.1,.9),run:async(ok,r)=>{
          if(ok){R.rating+=.5;log('Você segurou o atacante no corpo.',e.m);await pitch.kick(pitch.PX+pitch.PW/2,pitch.PY+60,420,10);}
          else if(r<.4)await fail(e.m);else{R.rating-=.2;log('Ele passou, mas a finalização saiu fraca.',e.m);}}},
       {l:'Interceptar',s:'PAS',def:m3,p:clamp(.42+(m3-o9)/100+(S.muralha?.08:0),.1,.9),run:async(ok,r)=>{
          if(ok){R.rating+=.5;log('Bola cortada na antecipação!',e.m);await pitch.kick(pitch.PX+pitch.PW/2+dir*40,pitch.PY+60,420,10);}
          else if(r<.4)await fail(e.m);else{R.rating-=.25;log('Passe errado e a bola ficou com o rival.',e.m);}}}
      ];
    }
    if(!M.pending){
      ctrl(`<div class="moment"><div class="q">${e.m}' · ${e.q}</div><div class="opts">${opts.map((o,i)=>`<button class="btn" data-i="${i}"><span>${o.l}</span><span class="risk">${o.s} · ${risk(o.p)}</span></button>`).join('')}</div>${skipBtn()}</div>`);
      if(!sk)focusQ();
      let ch;
      $('#skipb').onclick=()=>{sk=true;pitch.st.quick=true;ch=-1;$('#ctrl').querySelector('.opts .btn').click();};
      const i=sk?0:await click('.opts .btn');
      let idx=Number(i);if(sk||ch===-1)idx=opts.map((o,k)=>[o.p,k]).sort((x,y)=>y[0]-x[0])[0][1];
      M.pending={idx,ok:null,r:Math.random()};
      save();
    }
    if(M.pending.ok===null){
      const o=opts[M.pending.idx];let prob=o.p;
      if(o.bar&&!sk&&useBar()){
        const q=await powerBar(A.fin,o9,M.fit);
        if(q===null){sk=true;pitch.st.quick=true;}
        else if(q!=='auto'){prob=q.kind===2?Math.min(.92,o.p*1.9+.2):q.kind===1?Math.min(.8,o.p*1.35+.08):o.p*.3;log(q.kind===2?'Chute no tempo perfeito!':q.kind===1?'Bom tempo de bola no chute.':'Pegou mal na bola.',e.m);}
      }
      if(o.def!==undefined&&!sk&&useBar()){
        const q=await tackle(o.def,o9,M.fit,o.l);
        if(q===null){sk=true;pitch.st.quick=true;}
        else if(q!=='auto'){prob=q.kind===2?Math.min(.95,o.p*1.3+.2):q.kind===1?Math.min(.88,o.p*1.1+.1):o.p*.45;log(q.kind===2?'Bote no momento exato!':q.kind===1?'Chegou bem na bola.':q.early?'Deu o bote cedo demais.':'Chegou atrasado no lance.',e.m);}
      }
      M.pending.ok=Math.random()<prob;save();
    }
    const {idx,ok,r}=M.pending;
    wait();
    await opts[idx].run(ok,r);
    commit();
    await W(700);
  }
  await tick(90);
  sfx('fim');
  await W(500);
  // ===== fim =====
  if(!M.res){
    const res={os,ps,played,dnp:!played,starter,goals:R.goals,assists:R.assists,rating:0,winner:null};
    if(played){
      let v=R.rating+(os>ps?.35:os<ps?-.25:0);
      if(p.pos==='ZAG'||p.pos==='VOL'||p.pos==='LAT'){v-=Math.min(.6,ps*.2);if(ps===0)v+=.5;}
      res.rating=Math.round(clamp(v+rnd(-.15,.15),3,10)*10)/10;
    }
    if(neutral&&os===ps&&!(G.phase==='nat'&&!G.nat.ko)){res.winner=penWin(mine,opp);}
    res.pts=played?Math.min(8,1+Math.round(Math.max(0,res.rating-5.5)*1.3)+res.goals+res.assists):1;
    M.res=res;save();
  }
  const res=M.res,pts=res.pts;
  const result=os>ps?'VITÓRIA':os<ps?'DERROTA':'EMPATE';
  ctrl(`<div class="moment"><div class="q">Fim de jogo · ${ownHome?os+' x '+ps:ps+' x '+os} · ${result}${res.winner?(res.winner===mine?' (você venceu nos pênaltis)':' (derrota nos pênaltis)'):''}</div>
   ${played?`<div class="row"><span class="tag">Nota ${res.rating.toFixed(1)}</span><span class="tag">${res.goals} gol(s)</span><span class="tag">${res.assists} assistência(s)</span><span class="tag">+${pts} pontos de treino</span></div>`:`<div class="dim">Você não saiu do banco. Sem nota, mas ganhou 1 ponto de treino.</div>`}
   <div><button class="btn big" data-i="ok"><span>Continuar</span></button></div></div>`);
  focusQ();say(`${$('#ctrl .q').textContent}. ${CM[h].name} ${ownHome?os:ps}, ${CM[a].name} ${ownHome?ps:os}. ${played?`Sua nota: ${res.rating.toFixed(1)}. ${res.goals} gols, ${res.assists} assistências.`:'Você não saiu do banco.'}`);
  await click('[data-i]');
  p.pts+=pts;
  if(played){G.ss.apps++;G.ss.goals+=res.goals;G.ss.assists+=res.assists;G.ss.rsum+=res.rating;G.career.apps++;G.career.goals+=res.goals;G.career.assists+=res.assists;}
  pitch.st.dead=true;
  return res;
}
/* ===== condição do jogador ===== */
const freshState=()=>({fit:100,mor:70,trust:50,inj:0,treated:false,trainer:false,physio:false});
function newLeague(k){
  const c=k.slice(0,2),d=k.length>2?2:1,ids=CL.filter(x=>x.country===c&&divOf(x.id)===d).map(x=>x.id);
  return {rounds:makeRounds(ids),table:Object.fromEntries(ids.map(id=>[id,{pj:0,v:0,e:0,d:0,gp:0,gc:0,pts:0}]))};
}
function startOdds(team){
  const p=G.p;if(p.inj>0)return 0;
  let v=startChance(ovr(),cOvr(team))+(p.trust-50)/160;
  if(p.fit<60)v-=(60-p.fit)/100;
  return clamp(v,.05,1);
}
const BOOTS={
  leve:{n:'Chuteira Leve',c:500,b:{rit:4},d:'+4 de ritmo nas partidas'},
  matador:{n:'Chuteira Matadora',c:900,b:{fin:4},d:'+4 de finalização, zona de chute maior'},
  maestro:{n:'Chuteira Maestro',c:1800,b:{pas:4,dri:4},d:'+4 de passe e drible'}
};
// atributos usados nos lances: chuteira soma, cansaço e moral pesam
function matchAttrs(){
  const p=G.p,tired=p.fit<70?(70-p.fit)*.2:0,mood=(p.mor-60)/10,b=BOOTS[p.boot]?.b||{};
  return Object.fromEntries(AK.map(k=>[k,Math.round(clamp(p.a[k]+(b[k]||0)-tired+mood,20,99))]));
}
function afterMatch(m,f,{rest,injured}){
  const p=G.p,res=m?.res,club=!CM[f.mine].national;
  if(club)p.money+=p.sal*4;
  let cost=0;
  if(res?.played)cost=Math.round((res.starter?30:14)*(has('motor')?.65:1));
  const before=p.fit-cost;
  p.fit=clamp(before+18+(p.physio?8:0)+(rest?18:0)+(owns('casa')?5:0),0,100);
  if(res){
    const won=m.w===f.mine,lost=m.w&&!won;
    const big=isDerby(f.h,f.a)?2.5:1;
    p.mor=clamp(Math.round(p.mor+(won?4*big:lost?-5*big*(has('lider')?.5:1):0)+(res.played?res.goals*4+res.assists*2:-4)+(owns('carro')?1:0)),0,100);
    if(big>1&&res.played){p.trust=clamp(p.trust+res.goals*5+res.assists*3,0,100);if(res.goals&&won)G.news=`Você decidiu o clássico. A torcida não vai esquecer.`;}
    if(res.played){
      p.trust=clamp(p.trust+Math.round((res.rating-6.3)*5+(has('lider')?1:0)),0,100);
      p.trust=Math.round(p.trust+(60-p.trust)*.18);
      if(p.trainer)p.pts+=1;
      const risk=(.015+Math.max(0,75-before)*.004)*(p.physio?.5:1);
      if(Math.random()<risk){p.inj=Math.random()<.85?ri(1,2):ri(3,5);p.treated=false;p.mor=clamp(p.mor-10,0,100);G.news=`<b class="down">Lesão!</b> Você fica fora por ${p.inj} jogo(s).`;}
    }
  }
  if(rest){p.trust=clamp(p.trust-3,0,100);G.news='Você ficou de fora e recuperou energia.';}
  p.mor=Math.max(p.mor,owns('instituto')?70:owns('apto')?55:0);
  if(p.captain)p.trust=Math.max(p.trust,50);
  if(injured){p.inj=Math.max(0,p.inj-1);if(!p.inj)G.news='Você está recuperado da lesão.';}
}

/* ===== status legível (lesão / banco) ===== */
function statusExplain(){
  const p=G.p,club=cOvr(p.club),o=ovr(),odds=startOdds(p.club);
  const reasons=[];
  if(p.inj>0){
    reasons.push(`Lesionado: ainda falta${p.inj>1?'m':''} ${p.inj} jogo${p.inj>1?'s':''} de afastamento.`);
    if(!p.treated) reasons.push('Você pode pagar tratamento intensivo na Loja para voltar 1 jogo antes.');
    if(!p.physio) reasons.push('Um fisioterapeuta reduz o risco de novas lesões e acelera a recuperação de energia.');
  } else {
    if(o+8<club) reasons.push(`Seu overall (${o}) está bem abaixo do elenco (${club}). Poucas chances de titularidade.`);
    else if(o+3<club) reasons.push(`Overall ${o} vs elenco ${club}: você disputa vaga, mas não é prioridade.`);
    if(p.trust<40) reasons.push(`Confiança baixa (${Math.round(p.trust)}). O técnico hesita em escalar você.`);
    if(p.fit<55) reasons.push(`Energia baixa (${Math.round(p.fit)}). Risco de lesão alto e menos minutos.`);
    if(p.fit>=55&&p.trust>=40&&o+3>=club&&odds<.45) reasons.push('O técnico prefere outros nomes nesta rodada. Jogue bem quando entrar para subir a confiança.');
    if(odds>=.8) reasons.push('Você é a primeira opção na posição.');
    else if(odds>=.45) reasons.push('Disputa a titularidade jogo a jogo.');
  }
  if(p.loan) reasons.push(`Empréstimo: você está no ${CM[p.loan.club].name} até o fim da temporada (clube dono: ${CM[p.loan.from].name}).`);
  return reasons;
}
function statusHTML(){
  const rs=statusExplain();
  if(!rs.length) return '';
  return `<div class="panel flat"><h3>Situação no elenco</h3>${rs.map(r=>`<p style="margin:4px 0">${r}</p>`).join('')}</div>`;
}
const meter=(l,v)=>`<div class="stat"><span>${l}</span><div class="bar ${v<40?'bad':v<65?'lo':''}"><i style="width:${v}%"></i></div><b>${Math.round(v)}</b></div>`;

/* ===== barra de chute ===== */
function powerBar(fin,def,fit){
  return new Promise(res=>{
    const half=clamp(.11+(fin-def)/400+(G.p.boot==='matador'?.03:0)+(has('frio')?.03:0),.06,.22),perfect=half*.32;
    const center=rnd(.3,.7),period=clamp(1500-Math.max(0,70-fit)*8-Math.max(0,def-60)*6,800,1500);
    $('#ctrl').innerHTML=`<div class="moment"><div class="q">Acerte o tempo do chute!</div><div class="meter" aria-hidden="true"><i class="z" style="left:${(center-half)*100}%;width:${half*200}%"></i><i class="pf" style="left:${(center-perfect)*100}%;width:${perfect*200}%"></i><i class="cur" id="cur"></i></div><button class="btn big shoot" id="shoot"><span>Chutar!</span></button><div class="dim">Toque quando a linha branca estiver na zona verde. No amarelo é quase gol. Espaço ou Enter também chutam.</div><div class="row"><button class="btn small" id="autoshot"><span>Chute automático</span></button><button class="btn small" id="skipb"><span>Simular o restante</span></button></div></div>`;
    say('Hora do chute. Pressione Enter no botão Chutar quando a linha estiver na zona verde, ou use Chute automático.');
    const t0=performance.now(),btn=$('#shoot'),cur=$('#cur');let x=0,done=false;
    const end=v=>{if(done)return;done=true;res(v);};
    const tick=now=>{if(done||!cur.isConnected)return;const k=((now-t0)/period)%2;x=k<1?k:2-k;cur.style.left=x*100+'%';requestAnimationFrame(tick);};
    requestAnimationFrame(tick);
    const hit=ev=>{ev.preventDefault();const d=Math.abs(x-center);end({kind:d<=perfect?2:d<=half?1:0});};
    btn.onpointerdown=hit;btn.onclick=hit;btn.focus({preventScroll:true});
    $('#skipb').onclick=()=>end(null);
    $('#autoshot').onclick=()=>end('auto');
  });
}

/* ===== habilidades e patrimônio ===== */
const SKILLS={
  frio:{n:'Frio na hora H',c:25,d:'Zona de chute maior e pênaltis mais certeiros'},
  faro:{n:'Faro de gol',c:35,d:'Mais chance de marcar ao chutar'},
  garcom:{n:'Visão de jogo',c:25,d:'Seus passes viram gol com mais frequência'},
  muralha:{n:'Muralha',c:30,d:'Mais chance em todos os lances de defesa'},
  motor:{n:'Motor incansável',c:30,d:'Cansa bem menos por partida'},
  lider:{n:'Liderança',c:25,d:'A moral cai menos e o técnico confia mais'}
};
const ASSETS={
  apto:{n:'Apartamento próprio',c:3000,d:'Sua moral não cai abaixo de 55'},
  carro:{n:'Carro esportivo',c:7000,d:'+1 de moral a cada partida'},
  casa:{n:'Casa com academia',c:14000,d:'Recupera +5 de energia entre os jogos'},
  instituto:{n:'Instituto social',c:28000,d:'Sua moral não cai abaixo de 70. Vira troféu na carreira'},
  dono:{n:'Clube no seu bairro',c:60000,d:'Seu legado. Vira troféu na carreira'}
};
const has=k=>!!G.p.skills?.[k];
const owns=k=>!!G.p.assets?.[k];

/* ===== agentes ========== */
const AGENTS={
  fiel:{n:'Agente fiel',com:.04,boost:0,d:'Comissão baixa (4%). Propostas honestas, sem milagre.'},
  ambicioso:{n:'Agente ambicioso',com:.12,boost:8,d:'Comissão alta (12%). Abre portas em clubes maiores.'},
  popular:{n:'Agente popular',com:.08,boost:4,d:'Comissão média (8%). Bom equilíbrio entre salário e nível.'}
};
const agentOf=()=>AGENTS[G.p.agent]||AGENTS.fiel;
function learn(k){const p=G.p;if(SKILLS[k]&&!p.skills[k]&&p.pts>=SKILLS[k].c){p.pts-=SKILLS[k].c;p.skills[k]=true;sfx('moeda');}}
function invest(k){
  const p=G.p,a=ASSETS[k];if(!a||p.assets[k]||p.money<a.c)return;
  p.money-=a.c;p.assets[k]=true;sfx('moeda');
  if(k==='instituto'||k==='dono')G.trophies.push({y:G.year,t:a.n,club:p.club});
  p.mor=clamp(p.mor+10,0,100);
}
const skillsHTML=()=>`<div class="panel"><h2>Habilidades especiais</h2><p class="dim">Permanentes, compradas com pontos de treino. Úteis mesmo depois do potencial máximo.</p>${Object.entries(SKILLS).map(([k,x])=>`<div class="item"><div><b>${x.n}</b><br><span class="dim">${x.d}</span></div><button class="btn small" data-skill="${k}" aria-label="${x.n}: ${has(k)?'aprendida':'aprender por '+x.c+' pontos'}" ${has(k)||G.p.pts<x.c?'disabled':''}><span>${has(k)?'Aprendida':x.c+' pts'}</span></button></div>`).join('')}</div>`;
const assetsHTML=()=>`<div class="panel"><h2>Patrimônio</h2>${Object.entries(ASSETS).map(([k,x])=>`<div class="item"><div><b>${x.n}</b><br><span class="dim">${x.d}</span></div><button class="btn small" data-asset="${k}" aria-label="${x.n}: ${owns(k)?'comprado':'comprar por '+money(x.c)}" ${owns(k)||G.p.money<x.c?'disabled':''}><span>${owns(k)?'Seu':money(x.c)}</span></button></div>`).join('')}</div>`;


/* ===== empréstimos ===== */
function loanEligible(){
  const p=G.p; if(p.loan||p.inj>0||G.phase!=='league') return false;
  const gap=cOvr(p.club)-ovr();
  return gap>=8 && G.round>=3 && G.round<=7 && (G.ss.apps<=2 || startOdds(p.club)<.35);
}
function loanCandidates(){
  const p=G.p,o=ovr();
  let pool=CL.filter(c=>c.id!==p.club && divOf(c.id)===divOf(p.club) && cOvr(c.id)<=o+6 && cOvr(c.id)>=o-10);
  if(pool.length<2) pool=CL.filter(c=>c.id!==p.club && cOvr(c.id)<=o+4).sort((a,b)=>Math.abs(cOvr(a.id)-o)-Math.abs(cOvr(b.id)-o));
  return pool.sort(()=>Math.random()-.5).slice(0,2).map(c=>({
    club:c.id,
    sal:Math.round(4+Math.pow(Math.max(0,o-50),1.75)*.45),
    role:roleFor(o,cOvr(c.id))
  }));
}

function loanOfferHTML(){
  if(!G.loanOffer||!G.loanOffer.length) return '';
  return `<div class="panel event"><h3>Proposta de empréstimo</h3>
  <p>Seu overall está baixo para o elenco. Um empréstimo curto pode garantir minutos até o fim da temporada. Você volta ao clube dono depois.</p>
  <div class="grid2">${G.loanOffer.map((o,i)=>`<button class="btn" data-loan="${i}" style="transform:none;text-align:left"><span style="transform:none;display:flex;gap:10px;align-items:center">${crest(o.club,36)}<span>${CM[o.club].name}<br><small>Elenco ${cOvr(o.club)} · ${o.role} · ${o.sal} mil/sem</small></span></span></button>`).join('')}</div>
  <p style="margin-top:10px"><button class="btn small" id="loanno"><span>Recusar empréstimo</span></button></p></div>`;
}
function offerLoanUI(){
  const cands=loanCandidates();
  if(!cands.length){G.loanOffer=null;return;}
  G.loanOffer=cands;
  G.news='';
}
function acceptLoan(i){
  const p=G.p,o=G.loanOffer[i];
  p.loan={from:p.club,club:o.club,fromSal:p.sal};
  p.club=o.club; p.sal=o.sal; p.trust=62; p.mor=clamp(p.mor+8,0,100); p.captain=false;
  G.loanOffer=null;
  G.news=`<b class="up">Empréstimo aceito.</b> Você joga o restante da temporada no ${CM[o.club].name}. No fim, volta ao ${CM[p.loan.from].name}.`;
  save(); hub('inicio');
}
function declineLoan(){
  G.loanOffer=null;
  G.news='Você recusou o empréstimo e segue no elenco atual.';
  save(); hub('inicio');
}
function endLoanIfNeeded(){
  const p=G.p; if(!p.loan) return;
  const from=p.loan.from, sal=p.loan.fromSal;
  p.club=from; p.sal=sal??p.sal; p.loan=null; p.trust=48;
  G.news=(G.news?G.news+' ':'')+`Fim do empréstimo: você voltou ao ${CM[from].name}.`; unlockAch('emprestimo');
}
/* ===== clássicos ===== */
const DERBIES=['PAL-COR','SAO-COR','SAN-COR','SAO-PAL','FLA-PAL','SAN-SAO','SPT-CEA','MCI-MUN','LIV-MUN','ARS-TOT','ARS-CHE','CHE-TOT','LEE-MUN','SUN-MID','RMA-BAR','RMA-ATM','BAR-ATM','SPG-OVI','MAL-ALM','ARG-BRA','ENG-ALE','ESP-POR'];
const isDerby=(a,b)=>DERBIES.includes(a+'-'+b)||DERBIES.includes(b+'-'+a);

/* ===== Copa nacional ===== */
const NCUP={BR:'Copa do Brasil',EN:'FA Cup',ES:'Copa del Rey'};
const NCUP_ST=['Primeira fase','Quartas de final','Semifinais','Final'];
const NCUP_DUE=[2,4,6,8];
function newNationalCup(){
  const c=CM[G.p.club].country,seeds=CL.filter(x=>x.country===c).map(x=>x.id).sort((a,b)=>cOvr(b)-cOvr(a));
  const byes=seeds.slice(0,4),rest=seeds.slice(4).map(id=>[Math.random(),id]).sort().map(x=>x[1]);
  const matches=[0,1,2,3].map(i=>[rest[i*2],rest[i*2+1]]);
  return {c,name:NCUP[c],byes,stage:0,matches,res:[],champ:null,alive:true};
}
const ncupDue=()=>G.phase==='league'&&G.ncup&&!G.ncup.champ&&G.ncup.alive&&G.round>=NCUP_DUE[G.ncup.stage];
function ncupSim(a,b){const [x,y]=simGoals(a,b,true);return {a,b,x,y,w:x>y?a:y>x?b:penWin(a,b)};}
function ncupApply(results){
  const c=G.ncup,st=NCUP_ST[c.stage];
  results.forEach(r=>c.res.push({st,...r}));
  const w=c.matches.map(([a,b])=>results.find(r=>r.a===a&&r.b===b).w);
  if(c.stage===3){c.champ=w[0];c.matches=[];return;}
  c.matches=c.stage===0?c.byes.map((id,i)=>[id,w[3-i]]):c.stage===1?[[w[0],w[3]],[w[1],w[2]]]:[[w[0],w[1]]];
  c.stage++;
}
function ncupFinish(){
  const c=G.ncup,mine=G.p.club;
  while(!c.champ)ncupApply(c.matches.map(([a,b])=>ncupSim(a,b)));
  if(c.champ===mine){G.ss.ncupTitle=true;G.ss.ncupRes='Campeão';G.trophies.push({y:G.year,t:'Campeão: '+c.name,club:mine});G.news=`<b style="color:var(--gold)">Campeão da ${c.name}!</b>`;G.p.mor=100;}
}
const ncupHTML=()=>{
  const c=G.ncup;
  if(!c)return '<div class="panel"><h2>Copa nacional</h2><p class="dim">Começa na próxima temporada.</p></div>';
  return `<div class="panel"><h2>${c.name}</h2><p class="dim">Mata-mata com os 12 clubes do país, jogado entre as rodadas da liga.</p>${c.res.map(r=>`<div style="padding:4px 0;border-bottom:1px dashed rgba(127,180,255,.25)"><span class="dim">${r.st}</span> · ${CM[r.a].name} ${r.x} x ${r.y} ${CM[r.b].name}${r.x===r.y?` <span class="dim">(pên. ${CM[r.w].name})</span>`:''}</div>`).join('')}<p>${c.champ?`<b style="color:var(--gold)">Campeão: ${CM[c.champ].name}</b>`:`Próxima fase: ${NCUP_ST[c.stage]}, depois da rodada ${NCUP_DUE[c.stage]}.`}</p></div>`;
};

/* ===== histórias entre os jogos ===== */
// e: efeitos aplicados; chance: resultado incerto com efeito alternativo
const EVENTS=[
 {id:'entrevista',t:'Um repórter pergunta se você é o melhor do time.',o:[{l:'"O grupo vem primeiro"',r:'O técnico gostou da resposta.',e:{trust:6}},{l:'"Sou, e vou provar"',r:'A torcida adorou. O vestiário nem tanto.',e:{mor:10,trust:-6}}]},
 {id:'treino',t:'O técnico oferece um treino extra na sua folga.',o:[{l:'Treinar',r:'Você evoluiu e saiu cansado.',e:{pts:3,fit:-12,trust:4}},{l:'Descansar',r:'Você recuperou as pernas.',e:{fit:10}}]},
 {id:'festa',t:'Os companheiros chamam para uma festa na véspera do jogo.',o:[{l:'Ir',r:'Noite divertida.',e:{mor:10,fit:-14},chance:.3,alt:{r:'As fotos vazaram. O técnico ficou furioso.',e:{trust:-15,fit:-14}}},{l:'Recusar',r:'Você dormiu cedo.',e:{fit:6,trust:3,mor:-3}}]},
 {id:'comercial',t:'Uma marca quer você em um comercial.',o:[{l:'Gravar',r:'Dinheiro no bolso, dia puxado.',e:{money:8,fit:-10}},{l:'Focar no campo',r:'O técnico notou o foco.',e:{trust:5}}]},
 {id:'briga',t:'Um companheiro reclama que você não passa a bola.',o:[{l:'Conversar com calma',r:'Vocês se acertaram.',e:{trust:4,mor:3}},{l:'Rebater na hora',r:'Você se impôs.',e:{mor:6,trust:-4},chance:.4,alt:{r:'A discussão virou crise no vestiário.',e:{mor:-10,trust:-8}}}]},
 {id:'capitao',t:'O técnico quer que você seja o capitão.',cond:p=>!p.captain&&p.trust>=72&&p.age>=20,o:[{l:'Aceitar a braçadeira',r:'Você é o novo capitão.',e:{trust:8,mor:10,captain:true}},{l:'Ainda não',r:'O técnico respeitou a decisão.',e:{}}]},
 {id:'sondagem',t:'Um empresário diz que um clube grande está de olho em você.',cond:p=>ovr()>=68,o:[{l:'Jurar amor ao clube',r:'A torcida e o técnico vibraram.',e:{trust:8,mor:4}},{l:'Deixar a porta aberta',r:'A notícia vazou e mexeu com o grupo.',e:{mor:8,trust:-7,money:3}}]},
 {id:'visita',t:'Um hospital infantil convida você para uma visita.',o:[{l:'Visitar',r:'As crianças renovaram sua energia.',e:{mor:12,fit:-4}},{l:'Mandar camisas autografadas',r:'O gesto foi bem recebido.',e:{mor:3}}]},
 {id:'dor',t:'Você sente um incômodo na coxa.',cond:p=>p.fit<80,o:[{l:'Avisar o departamento médico',r:'Tratamento preventivo feito.',e:{fit:14,trust:-2}},{l:'Esconder e seguir',r:'Passou sozinho.',e:{trust:2},chance:.35,alt:{r:'A dor era lesão.',e:{inj:2,mor:-8}}}]},
 {id:'base',t:'Um garoto da base pede conselhos depois do treino.',cond:p=>p.age>=23,o:[{l:'Ficar e ajudar',r:'O técnico viu um líder em você.',e:{trust:7,fit:-5}},{l:'Deixar para outro dia',r:'Você foi para casa descansar.',e:{fit:5}}]},
 {id:'critica',t:'Um comentarista diz que você está acima do seu nível.',o:[{l:'Responder nas redes',r:'Você virou assunto da semana.',e:{mor:5,trust:-5}},{l:'Responder em campo',r:'Você transformou a crítica em treino.',e:{pts:2,mor:-4}}]}
];
function applyEffects(e){
  const p=G.p;
  if(e.trust)p.trust=clamp(p.trust+e.trust,0,100);
  if(e.mor)p.mor=clamp(p.mor+e.mor,0,100);
  if(e.fit)p.fit=clamp(p.fit+e.fit,0,100);
  if(e.pts)p.pts+=e.pts;
  if(e.money)p.money+=p.sal*e.money;
  if(e.captain)p.captain=true;
  if(e.inj&&!p.inj){p.inj=e.inj;p.treated=false;}
}
function rollEvent(){
  const p=G.p;if(G.event||p.inj||Math.random()>.28)return;
  G.seen=G.seen||[];
  const pool=EVENTS.filter(x=>!G.seen.includes(x.id)&&(!x.cond||x.cond(p)));if(!pool.length)return;
  const ev=pick(pool);G.event=ev.id;G.seen=[...G.seen,ev.id].slice(-5);
}
function chooseEvent(i){
  const ev=EVENTS.find(x=>x.id===G.event);if(!ev)return;
  const o=ev.o[i],res=o.chance&&Math.random()<o.chance?o.alt:o;
  applyEffects(res.e);G.event=null;G.news=res.r;save();hub('inicio');say(res.r);
}
const eventHTML=()=>{const ev=EVENTS.find(x=>x.id===G.event);return ev?`<div class="panel event"><h3>Antes do próximo jogo</h3><p>${ev.t}</p><div class="row">${ev.o.map((o,i)=>`<button class="btn small" data-ev="${i}"><span>${o.l}</span></button>`).join('')}</div></div>`:'';};

/* ===== bote: o atacante vem na sua direção, toque quando ele entrar no alcance ===== */
function tackle(attr,att,fit,label){
  return new Promise(res=>{
    const reach=clamp(.2+(attr-att)/300+(has('muralha')?.04:0),.14,.3),perfect=reach*.4;
    const end0=.94,zone=end0-reach,mid=zone+reach*.55;
    const dur=clamp(1900-Math.max(0,att-60)*9-Math.max(0,70-fit)*8,1100,1900),wait=rnd(250,900),feint=Math.random()<.6?rnd(.25,.45):-1;
    $('#ctrl').innerHTML=`<div class="moment"><div class="q">Espere a hora do bote!</div><div class="meter" aria-hidden="true"><i class="z" style="left:${zone*100}%;width:${reach*100}%"></i><i class="pf" style="left:${(mid-perfect/2)*100}%;width:${perfect*100}%"></i><i class="me"></i><i class="foe" id="foe" style="left:0"></i></div><button class="btn big shoot" id="tk"><span>${label}!</span></button><div class="dim">O atacante (vermelho) vem na sua direção e pode gingar. Toque quando ele entrar na zona verde.</div><div class="row"><button class="btn small" id="autoshot"><span>Bote automático</span></button><button class="btn small" id="skipb"><span>Simular o restante</span></button></div></div>`;
    say('Hora do bote. Pressione Enter quando o atacante entrar na zona verde, ou use Bote automático.');
    const t0=performance.now()+wait,btn=$('#tk'),foe=$('#foe');let x=0,done=false;
    const end=v=>{if(done)return;done=true;res(v);};
    const tick=now=>{
      if(done||!foe.isConnected)return;
      let k=Math.max(0,(now-t0)/dur);
      // ginga: recua um pouco antes de arrancar
      if(feint>0&&k>feint&&k<feint+.22)k=feint-(k-feint)*.5;else if(feint>0&&k>=feint+.22)k=feint-.11+(k-feint-.22)*1.35;
      x=Math.min(1,k);foe.style.left=x*100+'%';
      if(k>=1){end({kind:0,early:false});return;}
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
    const hit=ev=>{ev.preventDefault();const inZone=x>=zone&&x<=end0;end({kind:Math.abs(x-mid)<=perfect/2?2:inZone?1:0,early:x<zone});};
    btn.onpointerdown=hit;btn.onclick=hit;btn.focus({preventScroll:true});
    $('#skipb').onclick=()=>end(null);$('#autoshot').onclick=()=>end('auto');
  });
}

/* ===== rivais ===== */
const RIVALS0=[
 ['Davi Moreno','FLA',68,17,'ATA','BRA',93],['Théo Lacroix','MCI',88,22,'ATA','FRA',94],['Enzo Valdívia','RMA',87,25,'ATA','ARG',91],
 ['Iker Montoya','BAR',84,19,'MEI','ESP',93],['Marcus Hale','ARS',86,27,'ATA','ENG',88],['Luan Ferraz','PAL',80,23,'MEI','BRA',86],['Nils Brandt','LIV',85,28,'MEI','ALE',87]
];
const rival=(n,club,ovr,age,pos,nat,pot)=>({n,club,ovr,age,pos,nat,pot,g:0,a:0,rs:0,rn:0,bolas:0,cg:0});
const newRivals=()=>RIVALS0.map(r=>rival(...r));
function rivalsRound(chance=1){
  G.rivals.forEach(r=>{
    if(Math.random()>chance)return;
    const q=r.ovr-80,rate=clamp((r.pos==='ATA'?.62:.3)+q*.03,.08,1),ast=clamp((r.pos==='MEI'?.5:.22)+q*.02,.05,.8);
    const g=pois(rate),a=pois(ast);
    r.g+=g;r.a+=a;r.cg+=g;r.rn++;r.rs+=clamp(6.5+q*.04+g*.6+a*.35+rnd(-.5,.5),4,10);
  });
}
const rivalAvg=r=>r.rn?r.rs/r.rn:0;
function rivalScore(r){
  const champ=sorted(lk(r.club))[0][0]===r.club&&divOf(r.club)===1,euro=G.cup?.champ===r.club;
  const nat=G.nat?.champ&&CM[G.nat.champ].name===CM[r.nat]?.name;
  return Math.round((rivalAvg(r)-6)*20+r.g*2.2+r.a*1.4+(champ?8:0)+(euro?14:0)+(nat?15:0));
}
const best=(list,f)=>list.reduce((m,r)=>f(r)>f(m)?r:m,list[0]);
// uma vez por temporada: evoluem, envelhecem, trocam de clube e se aposentam
function rivalsNewSeason(){
  G.rivals=G.rivals.map(r=>{
    r.age++;
    if(r.age>=34&&Math.random()<(r.age-33)*.35){
      const nat=pick(['BRA','ARG','FRA','ENG','ESP','ALE','POR']),club=pick(CL.filter(c=>c.div===1&&c.ovr>=75)).id;
      const x=rival(npcName(),club,ri(72,77),18,pick(['ATA','ATA','PTA','MEI','LAT']),nat,ri(88,95));
      G.news=`${r.n} se aposentou. Surge uma nova promessa: ${x.n}.`;return x;
    }
    const d=r.age<=21?ri(3,6):r.age<=25?ri(1,3):r.age<=29?ri(-1,1):ri(-3,-1);
    r.ovr=clamp(r.ovr+d,60,Math.max(r.pot,r.ovr));
    if(Math.random()<.18){const pool=CL.filter(c=>c.id!==r.club&&divOf(c.id)===1&&Math.abs(cOvr(c.id)-r.ovr)<=6);if(pool.length)r.club=pick(pool).id;}
    r.g=r.a=r.rs=r.rn=0;return r;
  });
}
const rivalIn=(h,a)=>G.rivals.filter(r=>r.club===h||r.club===a).sort((x,y)=>y.ovr-x.ovr)[0];
const duelTag=(f)=>{const r=!f.bye&&rivalIn(f.h,f.a);return r?`<span class="tag" style="color:var(--gold)">${r.club===f.mine?'Ao seu lado':'Duelo'}: ${r.n} · ${r.g} gols</span>`:'';};
function rivalsHTML(){
  const p=G.p,s=G.ss,mine=G.awards.filter(a=>a.t==='Bola de Ouro').length;
  const rows=[...G.rivals.map(r=>({...r,avg:rivalAvg(r)})),{n:p.name,club:p.club,ovr:ovr(),age:p.age,g:s.goals,a:s.assists,avg:s.apps?s.rsum/s.apps:0,bolas:mine,me:true}].sort((x,y)=>y.g-x.g||y.a-x.a);
  return `<div class="panel scroll"><h2>Artilharia da temporada</h2><table><tr><th>#</th><th>Jogador</th><th>G</th><th>A</th><th>Nota</th></tr>${rows.map((r,i)=>`<tr class="${r.me?'me':''}"><td>${i+1}</td><td>${crest(r.club,20,true)} ${r.n}</td><td><b>${r.g}</b></td><td>${r.a}</td><td>${r.avg?r.avg.toFixed(1):'–'}</td></tr>`).join('')}</table></div>
  <div class="panel scroll"><h2>Quem são</h2><table><tr><th>OVR</th><th>Jogador</th><th>Idade</th><th>Bolas de Ouro</th></tr>${rows.slice().sort((x,y)=>y.ovr-x.ovr).map(r=>`<tr class="${r.me?'me':''}"><td><b>${r.ovr}</b></td><td>${r.n}<br><span class="dim">${CM[r.club].name}</span></td><td>${r.age}</td><td>${r.bolas}</td></tr>`).join('')}</table></div>`;
}


/* ===== conquistas ===== */
const ACH=[
 {id:'primeiro_gol',n:'Primeiro gol',d:'Marque seu primeiro gol na carreira',ico:'chuteira'},
 {id:'primeira_assist',n:'Garçom estreante',d:'Dê sua primeira assistência',ico:'bola'},
 {id:'hattrick',n:'Hat-trick',d:'Marque 3 gols em uma única partida',ico:'chuteira'},
 {id:'nota10',n:'Nota máxima',d:'Termine uma partida com nota 9,5 ou mais',ico:'bola'},
 {id:'capitao',n:'Braçadeira',d:'Vire capitão do time',ico:'troféu'},
 {id:'titulos3',n:'Tricampeão',d:'Conquiste 3 títulos coletivos',ico:'troféu'},
 {id:'bola_ouro',n:'Dourado',d:'Vença a Bola de Ouro',ico:'bola'},
 {id:'chuteira_ouro',n:'Artilheiro',d:'Vença a Chuteira de Ouro',ico:'chuteira'},
 {id:'mundial',n:'Campeão do mundo',d:'Vença a Copa do Mundo',ico:'troféu'},
 {id:'ovr80',n:'Elite',d:'Alcance overall 80',ico:'bola'},
 {id:'ovr90',n:'Lenda viva',d:'Alcance overall 90',ico:'bola'},
 {id:'carreira50',n:'Cinquentão',d:'Jogue 50 partidas na carreira',ico:'bola'},
 {id:'carreira100g',n:'Centurião',d:'Marque 100 gols na carreira',ico:'chuteira'},
 {id:'emprestimo',n:'Mochileiro',d:'Complete um empréstimo',ico:'bola'},
 {id:'classico',n:'Herói do clássico',d:'Decida um clássico com gol',ico:'chuteira'},
 {id:'ponta_gol',n:'Ponta de lança',d:'Como ponta, marque 10 gols em uma temporada',ico:'chuteira'},
 {id:'lateral_assist',n:'Lateral ofensivo',d:'Como lateral, dê 8 assistências em uma temporada',ico:'bola'},
 {id:'invicto_def',n:'Muralha humana',d:'Como zagueiro/volante/lateral, termine a temporada com média ≥7,5 e 8+ jogos',ico:'troféu'}
];
function unlockAch(id){
  if(!G.achievements)G.achievements={};
  if(G.achievements[id])return false;
  G.achievements[id]=G.year||2026;
  const a=ACH.find(x=>x.id===id);
  if(a)G.news=(G.news?G.news+' ':'')+`<b style="color:var(--gold)">Conquista: ${a.n}</b> — ${a.d}`;
  return true;
}
function checkAchievements(matchRes){
  const p=G.p,s=G.ss,c=G.career;
  if(c.goals>=1)unlockAch('primeiro_gol');
  if(c.assists>=1)unlockAch('primeira_assist');
  if(c.apps>=50)unlockAch('carreira50');
  if(c.goals>=100)unlockAch('carreira100g');
  if(ovr()>=80)unlockAch('ovr80');
  if(ovr()>=90)unlockAch('ovr90');
  if(p.captain)unlockAch('capitao');
  if(G.trophies&&G.trophies.length>=3)unlockAch('titulos3');
  if(matchRes){
    if(matchRes.goals>=3)unlockAch('hattrick');
    if(matchRes.rating>=9.5)unlockAch('nota10');
  }
  if(s.goals>=10&&p.pos==='PTA')unlockAch('ponta_gol');
  if(s.assists>=8&&p.pos==='LAT')unlockAch('lateral_assist');
  if((p.pos==='ZAG'||p.pos==='VOL'||p.pos==='LAT')&&s.apps>=8&&s.apps&&s.rsum/s.apps>=7.5)unlockAch('invicto_def');
}
function achievementsHTML(){
  if(!G.achievements)G.achievements={};
  const got=Object.keys(G.achievements).length;
  return `<div class="panel"><h2>Conquistas <span class="ach-progress" title="${got} de ${ACH.length}">${got}/${ACH.length}</span></h2>
  <div class="ach-grid">${ACH.map(a=>{
    const y=G.achievements[a.id];
    return `<div class="ach-card ${y?'won':'lost'}">${iconFor(a.ico==='bola'?'bola':a.ico==='chuteira'?'chuteira':'')}
    <div class="t">${a.n}</div>
    <div class="s">${a.d}</div>
    ${y?`<div class="y">${y}</div>`:''}</div>`;
  }).join('')}</div></div>`;
}
/* ===== metas ===== */
function makeObjectives(){
  const p=G.p,k=lk(p.club),ids=Object.keys(G.leagues[k].table).sort((a,b)=>cOvr(b)-cOvr(a));
  const exp=ids.indexOf(p.club)+1,target=k.length>2?Math.max(1,exp-1):exp<=2?2:Math.min(5,exp);
  const main=p.pos==='ATA'?{k:'goals',n:6,t:'Marcar 6 gols'}:p.pos==='PTA'?{k:'goals',n:5,t:'Marcar 5 gols'}:p.pos==='MEI'?{k:'assists',n:4,t:'Dar 4 assistências'}:p.pos==='LAT'?{k:'assists',n:3,t:'Dar 3 assistências'}:{k:'apps',n:8,t:'Disputar 8 jogos'};
  return [main,{k:'rating',n:6.8,t:'Terminar com nota média 6,8'},{k:'pos',n:target,t:target===1?'Ser campeão da liga':`Ficar entre os ${target} primeiros da liga`}];
}
function objValue(o){
  const s=G.ss;
  if(o.k==='rating')return s.apps?s.rsum/s.apps:0;
  if(o.k==='pos')return s.leagueRank||(G.round?sorted(lk(G.p.club)).findIndex(e=>e[0]===G.p.club)+1:0);
  return s[o.k];
}
// a posição só conta quando a liga termina
const objDone=o=>o.k==='pos'?G.ss.leagueRank>0&&G.ss.leagueRank<=o.n:o.k==='rating'?G.ss.apps>=5&&objValue(o)>=o.n:objValue(o)>=o.n;
const objNow=o=>o.k==='pos'?(objValue(o)?objValue(o)+'º':'–'):o.k==='rating'?(G.ss.apps?objValue(o).toFixed(2):'–'):`${objValue(o)}/${o.n}`;

/* ===== loja ===== */
const money=v=>v>=1000?(v/1000).toLocaleString('pt-BR',{maximumFractionDigits:1})+' mi':Math.round(v)+' mil';
const PRICE={trainer:600,physio:600,treat:350};
function buy(id){
  const p=G.p,pay=c=>{if(p.money<c)return false;p.money-=c;return true;};
  if(BOOTS[id]){if(p.boots.includes(id))p.boot=id;else if(pay(BOOTS[id].c)){p.boots.push(id);p.boot=id;}}
  else if(id==='trainer'&&!p.trainer&&pay(PRICE.trainer))p.trainer=true;
  else if(id==='physio'&&!p.physio&&pay(PRICE.physio))p.physio=true;
  else if(id==='treat'&&p.inj&&!p.treated&&pay(PRICE.treat)){p.inj--;p.treated=true;}
}
function shopHTML(){
  const p=G.p;
  const item=(id,n,d,c,owned,label,off)=>`<div class="item"><div><b>${n}</b><br><span class="dim">${d}</span></div><button class="btn small" data-buy="${id}" aria-label="${n}: ${label||'Comprar por '+money(c)}" ${off||(!owned&&p.money<c)?'disabled':''}><span>${label||'Comprar · '+money(c)}</span></button></div>`;
  return `<div class="panel"><h2>Loja</h2><p class="dim">Saldo <b style="color:var(--gold)">${money(p.money)}</b>. Você recebe quatro semanas de salário a cada jogo do clube.</p>
  <h3>Chuteiras</h3>${Object.entries(BOOTS).map(([id,b])=>{const has=p.boots.includes(id),on=p.boot===id;return item(id,b.n,b.d,b.c,has,on?'Em uso':has?'Usar':'',on);}).join('')}
  <h3 style="margin-top:14px">Equipe pessoal (vale até o fim da temporada)</h3>
  ${item('trainer','Personal trainer','+1 ponto de treino por partida jogada',PRICE.trainer,p.trainer,p.trainer?'Contratado':'',p.trainer)}
  ${item('physio','Fisioterapeuta','Recupera mais energia e corta o risco de lesão pela metade',PRICE.physio,p.physio,p.physio?'Contratado':'',p.physio)}
  ${p.inj?item('treat','Tratamento intensivo','Volta um jogo antes. Uma vez por lesão.',PRICE.treat,false,p.treated?'Já feito':'',p.treated):''}</div>`;
}

/* ===== seleção ===== */
const tourney=()=>{const y=G.year+1;return y%4===2?'Copa do Mundo':y%4===0?(G.p.nat==='BR'?'Copa América':'Eurocopa'):null;};
const callBar=()=>cOvr(NAT[G.p.nat])-12;
function finishClubs(){
  G.phase='end';
  const name=tourney();if(!name)return;
  const p=G.p,me=NAT[p.nat],wc=name==='Copa do Mundo';
  const need=callBar(),o=ovr();
  let late=false;
  if(p.inj>2){G.natMsg=`Você não foi convocado para a ${name}. A lesão pesou.`;return;}
  if(o<need){
    // chamado de última hora: overall perto do corte e boa temporada
    const near=o>=need-3, form=G.ss.apps>=5&&(G.ss.rsum/G.ss.apps)>=7.0;
    if(near&&form&&Math.random()<(.35+(o-(need-3))*.15)){
      late=true;
    } else {
      G.natMsg=`Você não foi convocado para a ${name}. O técnico pede overall ${need} (você tem ${o}).`;
      G.lateCallPending={name,need}; // se evoluir no futuro, não se aplica nesta edição
      return;
    }
  }
  let pool=wc?NT.slice(0,16).map(t=>t.id):name==='Eurocopa'?['FRA','ENG','ESP','ALE','POR','HOL','ITA','BEL']:['BRA','ARG','URU','COL','CHI','EQU','PER','PAR'];
  if(!pool.includes(me))pool[pool.length-1]=me;
  pool=pool.map(id=>[Math.random(),id]).sort().map(x=>x[1]);
  const groups=[];for(let i=0;i<pool.length;i+=4)groups.push(pool.slice(i,i+4));
  G.nat={name,mine:me,groups,round:0,ko:null,res:[],champ:null,tables:Object.fromEntries(pool.map(id=>[id,{pts:0,sg:0,gp:0}])),late};
  p.inj=0;p.fit=100;G.phase='nat';
  G.natMsg=late
    ?`<b style="color:var(--gold)">Chamado de última hora!</b> Uma desfalque abriu vaga: você vai disputar a ${name}.`
    :`<b style="color:var(--gold)">Convocado!</b> Você vai disputar a ${name}.`;
}
const natMatches=()=>{const n=G.nat;return n.ko?n.ko:n.groups.flatMap(g=>makeRounds(g)[n.round]);};
const natStage=()=>{const n=G.nat;return !n.ko?`Fase de grupos ${n.round+1}/3`:n.ko.length===4?'Quartas de final':n.ko.length===2?'Semifinal':'Final';};
function natSim(a,b){const [x,y]=simGoals(a,b,true);return {a,b,x,y,w:x>y?a:y>x?b:G.nat.ko?penWin(a,b):null};}
const groupRank=g=>g.slice().sort((a,b)=>{const t=G.nat.tables;return t[b].pts-t[a].pts||t[b].sg-t[a].sg||t[b].gp-t[a].gp||cOvr(b)-cOvr(a);});
function natStep(results){
  const n=G.nat,st=natStage();
  results.forEach(r=>{n.res.push({st,...r});if(!n.ko){const A=n.tables[r.a],B=n.tables[r.b];A.gp+=r.x;B.gp+=r.y;A.sg+=r.x-r.y;B.sg+=r.y-r.x;if(r.x>r.y)A.pts+=3;else if(r.y>r.x)B.pts+=3;else{A.pts++;B.pts++;}}});
  if(!n.ko){
    if(++n.round<3)return;
    const q=n.groups.map(groupRank);
    n.ko=q.length===4?[[q[0][0],q[1][1]],[q[2][0],q[3][1]],[q[1][0],q[0][1]],[q[3][0],q[2][1]]]:[[q[0][0],q[1][1]],[q[1][0],q[0][1]]];
  } else {
    const order=n.ko.map(([a,b])=>results.find(r=>r.a===a&&r.b===b).w);
    if(order.length===1){n.champ=order[0];n.ko=[];return;}
    n.ko=[];for(let i=0;i<order.length;i+=2)n.ko.push([order[i],order[i+1]]);
  }
}
function natApply(results){
  const n=G.nat;natStep(results);
  if(!n.champ&&!natMatches().some(m=>m.includes(n.mine))){
    G.natMsg=`Fim da linha para ${CM[n.mine].name} na ${n.name}.`;
    while(!n.champ)natStep(natMatches().map(([a,b])=>natSim(a,b)));
  }
  if(!n.champ)return;
  G.phase='end';
  if(n.champ===n.mine){
    G.ss.natTitle=n.name;G.trophies.push({y:G.year,t:'Campeão: '+n.name,club:n.mine});G.p.mor=100;
    G.natMsg=`<b style="color:var(--gold)">${CM[n.mine].name} é campeão da ${n.name}!</b>`;
  } else if(!G.natMsg)G.natMsg=`${CM[n.champ].name} venceu a ${n.name}.`;
}
function natHTML(){
  const p=G.p,n=G.nat,me=NAT[p.nat];
  let next='';for(let y=G.year+(G.phase==='end'?1:0);!next;y++){const v=(y+1)%4;if(v===2)next=`Copa do Mundo de ${y+1}`;else if(v===0)next=`${p.nat==='BR'?'Copa América':'Eurocopa'} de ${y+1}`;}
  let h=`<div class="panel"><h2>Seleção</h2><div class="row">${crest(me,44)}<b>${CM[me].name}</b><span class="tag">${p.sel.caps} jogos</span><span class="tag">${p.sel.goals} gols</span></div><p>Próximo torneio: ${next}. Convocação exige overall ${callBar()}; o seu é ${ovr()}.</p></div>`;
  if(n){
    h+=`<div class="panel"><h2>${n.name}</h2>${n.champ?`<p><b style="color:var(--gold)">Campeão: ${CM[n.champ].name}</b></p>`:''}<div class="grid2">${n.groups.map((g,i)=>{
      const ranked=groupRank(g);
      const mineHere=g.includes(n.mine);
      return `<div class="scroll"${mineHere?' style="outline:2px solid var(--gold);outline-offset:2px;border-radius:4px"':''}><table><tr><th>#</th><th>Grupo ${'ABCD'[i]}${mineHere?' · o seu':''}</th><th>J</th><th>SG</th><th>Pts</th><th></th></tr>${ranked.map((id,j)=>{
        const t=n.tables[id];
        const pj=t.pts||t.gp?Math.round((t.pts||0)/1):0; // approx - better count from res
        const games=n.res.filter(r=>r.st.startsWith('Fase')&&(r.a===id||r.b===id)).length;
        const tag=!n.ko&&j<2?'<span class="tag" style="color:var(--good)">Classifica</span>':(!n.ko?'<span class="dim">—</span>':'');
        return `<tr class="${id===n.mine?'me':''}"><td>${j+1}</td><td>${crest(id,20)} ${CM[id].name}</td><td>${games}</td><td>${t.sg}</td><td><b>${t.pts}</b></td><td>${tag}</td></tr>`;
      }).join('')}</table></div>`;
    }).join('')}</div>${n.res.map(r=>`<div style="padding:4px 0"><span class="dim">${r.st}</span> · ${CM[r.a].name} ${r.x} x ${r.y} ${CM[r.b].name}${r.x===r.y?` <span class="dim">(pên. ${CM[r.w].name})</span>`:''}</div>`).join('')}</div>`;
  }
  return h;
}

/* ===== acesso, rebaixamento e saves antigos ===== */
function promoteRelegate(){
  const mine=G.p.club;let msg='';
  Object.keys(COUNTRIES).forEach(c=>{
    const down=sorted(c).at(-1)[0],up=sorted(c+'2')[0][0];
    G.div[down]=2;G.div[up]=1;
    if(mine===up)msg='<b class="up">Acesso!</b> Seu clube sobe para a primeira divisão.';
    if(mine===down)msg='<b class="down">Rebaixamento.</b> Seu clube vai jogar a segunda divisão.';
  });
  return msg;
}
function migrate(g){
  // saves sem rivais ganham o grupo inicial, já com as rodadas disputadas
  const addRivals=()=>{if(!g.rivals){G=g;g.rivals=newRivals();for(let i=0;i<(g.round||0);i++)rivalsRound();}};
  if(!g.p.skills){
    G=g;Object.assign(g.p,{skills:{},assets:{},captain:false,agent:g.p.agent||null,loan:g.p.loan||null});g.event=null;g.achievements=g.achievements||{};
    g.ss.ncupTitle=false;g.ss.ncupRes='Não disputou';
    g.ncup=g.div&&g.phase==='league'&&g.round<=NCUP_DUE[0]?newNationalCup():null;
  }
  if(g.div){addRivals();return g;}
  G=g;
  g.div=Object.fromEntries(CL.map(c=>[c.id,c.div]));
  CL.forEach(c=>{g.clubOvr[c.id]??=c.ovr;});
  Object.assign(g.p,freshState(),{nat:'BR',money:200,boots:[],boot:null,sel:{caps:0,goals:0},agent:null,loan:null});
  ['BR2','EN2','ES2'].forEach(k=>{
    g.leagues[k]=newLeague(k);
    g.leagues[k].rounds.slice(0,g.round).forEach(r=>r.forEach(([h,a])=>{const [x,y]=simGoals(h,a,false);applyLeague(k,h,a,x,y);}));
  });
  g.ss.natTitle='';g.objs=makeObjectives();g.ncup=g.round<=NCUP_DUE[0]?newNationalCup():null;g.nat=null;g.natMsg='';g.news='';
  addRivals();
  // uma partida salva no formato anterior continua com os atributos atuais
  if(g.live?.m)Object.assign(g.live.m,{A:{...g.p.a},pw:ovr(),fit:100});
  return g;
}

/* ===== código de save ===== */
const saveHTML=()=>`<h3 style="margin-top:14px">Seu save</h3><p class="dim">${CLOUD.state==='ready'?(CLOUD.failed?'O último envio para a nuvem falhou. Guarde o código abaixo por segurança.':'A carreira também é guardada na sua conta, em uma cópia que só você vê.'):'A carreira está guardada só neste navegador. Copie o código para não perder.'}</p><div class="row"><button class="btn small" id="export"><span>Gerar código do save</span></button></div><div id="exportbox" hidden><label for="code">Código do save</label><textarea id="code" readonly></textarea><button class="btn small" id="copy"><span>Copiar</span></button> <span class="dim" id="copied" role="status"></span></div>`;
function bindSave(){
  const b=$('#export');if(!b)return;
  b.onclick=()=>{$('#exportbox').hidden=false;const t=$('#code');t.value=encodeSave(G);t.focus();t.select();};
  $('#copy').onclick=()=>{const t=$('#code');t.select();const fail=()=>{$('#copied').textContent='Texto selecionado. Copie manualmente.';};
    try{navigator.clipboard.writeText(t.value).then(()=>{$('#copied').textContent='Copiado.';},fail);}catch(e){fail();}};
}
function restoreForm(current){
  $('.menu').innerHTML=`<div class="panel" style="width:100%;max-width:520px"><h3>Restaurar carreira</h3><label for="code">Cole o código do save</label><textarea id="code"></textarea><p class="down" id="err" role="alert"></p><p class="dim">${current?'A carreira atual será substituída.':''}</p><div class="row"><button class="btn" id="doit"><span>Restaurar</span></button><button class="btn" id="keep"><span>Voltar</span></button></div></div>`;
  $('#keep').onclick=title;$('#code').focus();
  $('#doit').onclick=()=>{try{const g=decodeSave($('#code').value);G=migrate(g);save();hub('inicio');}catch(e){$('#err').textContent='Esse código não é válido. Confira se copiou tudo.';}};
}

/* ===== telas ===== */
const render=h=>{
  const old=document.activeElement,app=$('#app');
  const key=app.contains(old)?(old.id?'#'+old.id:[...old.attributes].filter(a=>a.name.startsWith('data-')).map(a=>`[${a.name}="${a.value}"]`)[0]):null;
  app.classList.remove('fx-in');
  app.innerHTML=h;window.scrollTo(0,0);
  if(!calm()){void app.offsetWidth;app.classList.add('fx-in');}
  app.querySelectorAll('.btn.sel').forEach(b=>b.setAttribute(b.dataset.tab||b.dataset.tc?'aria-current':'aria-pressed','true'));
  let next=key&&app.querySelector(key);
  if(!next||next.disabled){next=app.querySelector('h2,h3,.logo');if(next)next.tabIndex=-1;}
  next?.focus({preventScroll:true});
};
function screenFlash(){
  if(calm())return;
  let el=document.querySelector('.flash');
  if(!el){el=document.createElement('div');el.className='flash';el.setAttribute('aria-hidden','true');document.body.appendChild(el);}
  el.classList.remove('on');void el.offsetWidth;el.classList.add('on');
}
const ICON={
 bola:'<svg viewBox="0 0 48 48" aria-hidden="true" focusable="false"><circle cx="24" cy="24" r="18" fill="#ffd21a" stroke="#7a4a00" stroke-width="2"/><path d="M24 14l9 6-3 10H18l-3-10z" fill="#b87800" stroke="#7a4a00" stroke-width="1.5"/></svg>',
 chuteira:'<svg viewBox="0 0 48 48" aria-hidden="true" focusable="false"><path d="M8 10h12v12c4 2 8 3 14 5 6 2 8 5 8 9v3H8z" fill="#ffd21a" stroke="#7a4a00" stroke-width="2" stroke-linejoin="round"/><path d="M8 42h34" stroke="#7a4a00" stroke-width="3"/></svg>',
 troféu:'<svg viewBox="0 0 48 48" aria-hidden="true" focusable="false"><path d="M14 6h20v12c0 6-4 11-10 11S14 24 14 18z" fill="#ffd21a" stroke="#7a4a00" stroke-width="2"/><path d="M14 9H7c0 7 3 11 8 12M34 9h7c0 7-3 11-8 12" fill="none" stroke="#7a4a00" stroke-width="2"/><rect x="21" y="29" width="6" height="7" fill="#e0a800" stroke="#7a4a00" stroke-width="2"/><rect x="14" y="36" width="20" height="6" rx="1" fill="#b87800" stroke="#7a4a00" stroke-width="2"/></svg>'
};
const iconFor=k=>k==='bola'?ICON.bola:k==='chuteira'?ICON.chuteira:ICON.troféu;
const fx=n=>Number(n).toFixed(2);
let TAB='inicio',TABLE_C=null;

let ON_TITLE=false;
function title(){
  const s=latest(),wait=CLOUD.state==='loading';
  render(`<div class="title"><div class="logo glow">Carreira Craque 27<small>MODO CARREIRA</small></div></div>
  <div class="menu">${wait?'<p class="dim" role="status">Carregando seu save…</p>':`${s?`<button class="btn big" id="cont"><span>Continuar carreira</span></button>`:''}<button class="btn big" id="new"><span>Nova carreira</span></button><button class="btn small" id="restore"><span>Restaurar com código</span></button>`}<div class="row" style="justify-content:center">${shotToggle()}${soundToggle()}</div></div>
  <div class="grid2"><div class="panel"><h3>Como funciona</h3><p>Você controla um jogador, não o time inteiro. Nos lances decisivos de cada partida, escolha entre chutar, passar, driblar ou defender. Cada escolha usa um atributo seu.</p><p class="dim">Ganhe pontos de treino jogando bem, evolua seus atributos, dispute o acesso, o título nacional, a Copa dos Campeões e a Copa do Mundo, cuide da forma física, e persiga a Bola de Ouro e a Chuteira de Ouro.</p></div>
  <div class="panel"><h3>Três países, 36 clubes</h3>${Object.keys(COUNTRIES).map(c=>`<p style="margin:6px 0"><b>${COUNTRIES[c].n}</b> <span class="dim">${COUNTRIES[c].l}</span><br><span class="row" style="gap:6px">${CL.filter(x=>x.country===c).map(x=>crest(x.id,30,true)).join('')}</span></p>`).join('')}</div></div>`);
  ON_TITLE=true;bindShot();bindSound();
  if(wait)return;
  if(s)$('#cont').onclick=()=>{G=migrate(s);save();hub('inicio');};
  $('#restore').onclick=()=>restoreForm(!!s);
  $('#new').onclick=()=>{
    if(!s){create();return;}
    $('.menu').innerHTML=`<div class="panel" role="alertdialog" aria-labelledby="ask" style="max-width:460px;text-align:center"><h3 id="ask">Apagar a carreira salva?</h3><p>A carreira de <span id="who"></span> será substituída quando você começar a nova.</p><div class="row" style="justify-content:center"><button class="btn" id="keep"><span>Manter carreira</span></button><button class="btn" id="yes"><span>Criar nova</span></button></div></div>`;
    $('#who').textContent=s.p.name;
    $('#keep').onclick=title;$('#yes').onclick=create;$('#keep').focus();
  };
}

function create(){
  ON_TITLE=false;
  let pos='ATA',club='SAN',nat='BR';
  const draw=()=>{
    render(`<div class="panel"><h2>Crie seu jogador</h2>
    <div class="grid2" style="margin-top:12px"><div><label for="nm">Nome</label><input type="text" id="nm" maxlength="22" value="${create.nm||''}" placeholder="Seu nome de craque"></div>
    <div><label>Posição</label><div class="choices">${Object.keys(POS).map(k=>`<button class="btn small ${k===pos?'sel':''}" data-pos="${k}"><span>${POS[k].n}</span></button>`).join('')}</div></div></div>
    <hr class="hr"><label>Seleção que você defende</label><div class="choices">${Object.keys(NAT).map(k=>`<button class="btn small ${k===nat?'sel':''}" data-nat="${k}"><span>${CM[NAT[k]].name}</span></button>`).join('')}</div>
    <hr class="hr"><label>Clube onde você começa (aos 17 anos)</label>
    <p class="dim" style="margin:0 0 8px">Clubes mais fortes têm menos espaço para um garoto. Comece onde você consiga jogar e suba depois.</p>
    ${Object.keys(LEAGUES).sort().map(k=>`<h3 style="margin:10px 0 6px">${COUNTRIES[k.slice(0,2)].n} · ${LEAGUES[k]}</h3><div class="clubpick">${CL.filter(x=>x.country===k.slice(0,2)&&x.div===(k.length>2?2:1)).map(x=>`<button class="btn ${x.id===club?'sel':''}" data-club="${x.id}"><span>${crest(x.id,28)}<span>${x.name}<br><small>Elenco ${x.ovr}</small></span></span></button>`).join('')}</div>`).join('')}
    <div class="row" style="margin-top:16px"><button class="btn big" id="go"><span>Começar a carreira</span></button><button class="btn" id="back"><span>Voltar</span></button></div></div>`);
    $('#nm').oninput=e=>{create.nm=e.target.value;};
    document.querySelectorAll('[data-pos]').forEach(b=>b.onclick=()=>{pos=b.dataset.pos;draw();});
    document.querySelectorAll('[data-nat]').forEach(b=>b.onclick=()=>{nat=b.dataset.nat;draw();});
    document.querySelectorAll('[data-club]').forEach(b=>b.onclick=()=>{club=b.dataset.club;draw();});
    $('#back').onclick=title;
    $('#go').onclick=()=>{const n=($('#nm').value||'').replace(/[<>"&]/g,'').trim()||'Jogador Novo';newGame(n,pos,club,nat);TAB='inicio';hub('inicio');};
  };
  draw();
}

function cardHTML(){
  const p=G.p,o=ovr(),pot=p.pot||99,pct=Math.min(100,Math.round(o/pot*100));
  const badges=[];
  if(p.captain)badges.push('Capitão');
  if(p.loan)badges.push('Empréstimo');
  if(p.nat)badges.push(CM[NAT[p.nat]]?.name||p.nat);
  return `<div class="card pos-${p.pos}${p.captain?' captain':''}">
    <div class="row" style="justify-content:space-between;align-items:flex-start;flex-wrap:nowrap">
      <div><div class="ovr">${o}</div><div class="pos-pill">${p.pos} · ${POS[p.pos].n}</div></div>
      ${crest(p.club,50,true)}
    </div>
    <div class="nm">${p.name}</div>
    ${badges.length?`<div class="badges">${badges.map(b=>`<span class="badge">${b}</span>`).join('')}</div>`:''}
    <div class="stats">${AK.map(k=>`<div><b>${p.a[k]}</b>${AS[k]}</div>`).join('')}</div>
    <div class="pot">Potencial ${pot}<div class="bar" aria-hidden="true"><i style="width:${pct}%"></i></div></div>
  </div>`;
}
function matchPosterHTML(f){
  if(!f||f.bye)return '';
  const derby=isDerby(f.h,f.a),stad=f.neutral?'Campo neutro':stadiumOf(f.h).n;
  return `<div class="poster${derby?' derby':''}">
    <div class="lab">${f.lab}</div>
    <div class="vs-row">
      <div class="side">${crest(f.h,52,true)}<span class="nm">${CM[f.h].name}</span></div>
      <div class="vs">×</div>
      <div class="side">${crest(f.a,52,true)}<span class="nm">${CM[f.a].name}</span></div>
    </div>
    <div class="meta">
      <span class="tag">${f.neutral?'Neutro':f.h===f.mine?'Casa':'Fora'}</span>
      <span class="tag">${stad}</span>
      ${derby?'<span class="tag" style="color:var(--gold)">Clássico</span>':''}
      <span class="tag">Adv. ${cOvr(f.h===f.mine?f.a:f.h)}</span>
    </div>
  </div>`;
}
function nextFixture(){
  const mine=G.p.club;
  if(ncupDue()){const c=G.ncup,lab=`${c.name} · ${NCUP_ST[c.stage]}`,f=c.matches.find(m=>m.includes(mine));return f?{h:f[0],a:f[1],mine,lab,neutral:true,ncup:true}:{bye:true,lab,ncup:true};}
  if(G.phase==='league'){const k=lk(mine),f=G.leagues[k].rounds[G.round].find(m=>m.includes(mine));return {h:f[0],a:f[1],mine,lab:`${LEAGUES[k]} · Rodada ${G.round+1}/10`};}
  if(G.phase==='cup'){const lab=`Copa dos Campeões · ${G.cup.names[G.cup.stage]}`,f=G.cup.matches.find(m=>m.includes(mine));return f?{h:f[0],a:f[1],mine,lab,neutral:true}:{bye:true,lab};}
  if(G.phase==='nat'){const n=G.nat,f=natMatches().find(m=>m.includes(n.mine));return {h:f[0],a:f[1],mine:n.mine,lab:`${n.name} · ${natStage()}`,neutral:true,group:!n.ko};}
  return null;
}
function hub(tab){
  ON_TITLE=false;TAB=tab||TAB;const p=G.p,s=G.ss,avg=s.apps?s.rsum/s.apps:0;
  const tabs=[['inicio','Início'],['treino','Treino'],['loja','Loja'],['selecao','Seleção'],['tabela','Tabelas'],['copa','Copas'],['rivais','Rivais'],['trofeus','Troféus e carreira']];
  const head=`<div class="panel"><div class="row" style="justify-content:space-between"><div class="row">${crest(p.club,46)}<div><h2 style="font-size:1.2rem">${p.name}</h2><div class="dim">${myClub().name}${p.loan?' (emp.)':''} · ${COUNTRIES[myClub().country].n} · ${p.age} anos${p.captain?' · Capitão':''}${p.agent?' · '+agentOf().n:''} · Temporada ${G.season} (${G.year}/${String(G.year+1).slice(2)})</div></div></div><div class="row"><span class="tag">Pontos de treino ${p.pts}</span><span class="tag">Salário ${p.sal} mil/sem</span><span class="tag">Saldo ${money(p.money)}</span></div></div><div class="grid2" style="margin-top:10px;gap:6px 18px">${meter('Energia',p.fit)}${meter('Moral',p.mor)}${meter('Confiança',p.trust)}<div class="dim">${p.inj?`Lesionado: fora por ${p.inj} jogo(s)`:`Chance de ser titular: ${Math.round(startOdds(p.club)*100)}%`}</div></div></div><div class="tabs">${tabs.map(([k,l])=>`<button class="btn small ${k===TAB?'sel':''}" data-tab="${k}"><span>${l}</span></button>`).join('')}</div>`;
  let body='';
  if(TAB==='inicio'){
    const f=nextFixture();
    let nm='';
    if(f&&!f.bye){
      const opp=f.h===f.mine?f.a:f.h,started=G.live?.m?.started,odds=startOdds(f.mine);
      nm=`${matchPosterHTML(f)}
      <div class="row" style="margin-top:10px;justify-content:center">${duelTag(f)}${p.inj?'':`<span class="tag">Papel: ${odds>=.8?'Titular':odds>=.45?'Disputa vaga':'Reserva'}</span>`}</div>
      <div class="row" style="margin-top:12px;justify-content:center">${p.inj&&!started?`<button class="btn big" id="rest"><span>Avançar (lesionado)</span></button>`:`<button class="btn big" id="play"><span>${started?'Retomar partida':'Ir para a partida'}</span></button>${started?'':`<button class="btn small" id="rest"><span>Poupar-se deste jogo</span></button>`}`}</div>
      ${p.fit<60&&!p.inj?'<p class="down">Você está cansado. O risco de lesão subiu.</p>':''}`;
    }
    else if(f&&f.bye)nm=`<p>Seu clube tem folga nesta fase. As outras equipes jogam e você entra na próxima.</p><button class="btn big" id="play"><span>Avançar a fase</span></button>`;
    else nm=`<p>A temporada acabou. Hora de ver prêmios, evolução e propostas.</p><button class="btn big" id="play"><span>Encerrar a temporada</span></button>`;
    const news=[G.news,G.natMsg].filter(Boolean).map(t=>`<div class="panel flat" role="status">${t}</div>`).join('');
    const goals=`<div class="panel flat"><h3>Metas da temporada</h3>${G.objs.map(o=>`<div class="goal"><span>${o.t}</span><span class="${objDone(o)?'up':'dim'}">${objNow(o)}</span></div>`).join('')}<div class="dim">Cada meta vale ${money(300)} e 3 pontos de treino.</div></div>`;
    const rr=G.lastRound.length?`<div class="panel flat"><h3>Última rodada</h3>${G.lastRound.map(r=>`<div class="row" style="gap:8px;padding:3px 0;${r.mine?'color:var(--gold)':''}">${crest(r.h,22)}<span style="flex:1;min-width:0">${CM[r.h].name} ${r.x} x ${r.y} ${CM[r.a].name}</span>${crest(r.a,22)}</div>`).join('')}</div>`:'';
    if(G.event)nm='<p class="dim">Responda à situação acima para seguir para o jogo.</p>';
    body=`<div class="grid2"><div style="display:flex;justify-content:center">${cardHTML()}</div><div style="display:flex;flex-direction:column;gap:14px">${news}${statusHTML()}${loanOfferHTML()}${eventHTML()}<div class="panel"><h3>${f?f.lab:'Fim de temporada'}</h3>${nm}</div>${goals}
    <div class="panel flat"><h3>Sua temporada</h3><div class="row"><span class="tag">${s.apps} jogos</span><span class="tag">${s.goals} gols</span><span class="tag">${s.assists} assist.</span><span class="tag">Nota média ${s.apps?avg.toFixed(2):'–'}</span></div></div>${rr}</div></div>`;
  }
  if(TAB==='treino'){
    const capped=ovr()>=p.pot;
    body=`<div class="panel"><h2>Treino</h2><p class="dim">Você tem <b style="color:var(--gold)">${p.pts}</b> pontos. Atributos mais altos custam mais. Seu teto de overall estimado é ${p.pot}. Jogue bem para ganhar mais pontos, e fique de olho no físico quando passar dos 30 anos.</p>${capped?'<p class="up">Você chegou ao seu potencial máximo. Só dá para manter o nível.</p>':''}
    ${AK.map(k=>{const v=p.a[k],c=trainCost(v),w=POS[p.pos].w[k];return `<div class="attr"><span>${AL[k]}${w>=.25?' <span class="tag">chave</span>':''}</span><b>${v}</b><div class="bar ${v<60?'lo':''}"><i style="width:${v}%"></i></div><button class="btn small" data-tr="${k}" aria-label="Treinar ${AL[k]}, custa ${c} ${c>1?'pontos':'ponto'}" ${p.pts<c||v>=99||capped?'disabled':''}><span>+1 · ${c} pt</span></button></div>`;}).join('')}
    <p style="margin-bottom:0">Overall atual: <b style="color:var(--gold);font-size:1.3rem">${ovr()}</b></p></div>${skillsHTML()}`;
  }
  if(TAB==='tabela'){
    const c=TABLE_C||lk(p.club);
    body=`<div class="tabs">${Object.keys(LEAGUES).map(k=>`<button class="btn small ${k===c?'sel':''}" data-tc="${k}"><span>${LEAGUES[k]}</span></button>`).join('')}</div>
    <div class="panel scroll"><h2>${LEAGUES[c]}</h2><table><tr><th>#</th><th>Clube</th><th>J</th><th>V</th><th>E</th><th>D</th><th>SG</th><th>Pts</th></tr>${sorted(c).map(([id,t],i)=>`<tr class="${id===p.club?'me':''}"><td>${i+1}</td><td>${crest(id,20)} ${CM[id].name}</td><td>${t.pj}</td><td>${t.v}</td><td>${t.e}</td><td>${t.d}</td><td>${t.gp-t.gc}</td><td><b>${t.pts}</b></td></tr>`).join('')}</table><p class="dim" style="margin-bottom:0">${c.length>2?'O primeiro sobe para a primeira divisão.':'Os dois primeiros vão para a Copa dos Campeões. O último cai.'}</p></div>`;
  }
  if(TAB==='copa'){
    const c=G.cup;
    body=`<div class="panel"><h2>Copa dos Campeões</h2>${!c?`<p>Começa quando a fase de liga terminar (rodada 10). Os dois primeiros de cada país se classificam, e os dois melhores elencos têm folga nas quartas.</p>`:`<p>Classificados: ${c.seeds.map(id=>`<span class="tag" style="margin:2px">${id===G.p.club?'★ ':''}${CM[id].name}</span>`).join(' ')}</p><h3>Resultados</h3>${c.res.length?c.res.map(r=>`<div style="padding:4px 0;border-bottom:1px dashed rgba(127,180,255,.25)"><span class="dim">${r.st}</span> · ${CM[r.a].name} ${r.x} x ${r.y} ${CM[r.b].name}${r.x===r.y?` <span class="dim">(pên. ${CM[r.w].name})</span>`:''}</div>`).join(''):'<p class="dim">Nenhuma partida disputada.</p>'}${c.champ?`<p><b style="color:var(--gold)">Campeão: ${CM[c.champ].name}</b></p>`:`<p class="dim">Fase atual: ${c.names[c.stage]}</p>`}`}</div>`;
  }
  if(TAB==='trofeus'){
    const aw={};G.awards.forEach(a=>aw[a.t]=(aw[a.t]||0)+1);
    body=`<div class="grid2"><div class="panel"><h2>Troféus</h2>${G.trophies.length?G.trophies.slice().reverse().map(t=>`<div class="award won" style="margin:6px 0">${ICON.troféu}<div><div class="t">${t.t}</div><div class="s">${t.y}/${String(t.y+1).slice(2)} · ${CM[t.club].name}</div></div></div>`).join(''):'<p class="dim">Ainda sem títulos coletivos.</p>'}</div>
    <div class="panel"><h2>Prêmios individuais</h2>${Object.keys(aw).length?Object.entries(aw).map(([t,n])=>`<div class="award won" style="margin:6px 0">${iconFor(t==='Bola de Ouro'?'bola':t==='Chuteira de Ouro'?'chuteira':'')}<div><div class="t">${t}</div><div class="s">${n}x</div></div></div>`).join(''):'<p class="dim">Nenhum prêmio ainda. A Bola de Ouro exige nota alta, gols e títulos.</p>'}</div></div>
    <div class="panel scroll"><h2>Histórico</h2><p class="dim">Carreira: ${G.career.apps} jogos, ${G.career.goals} gols, ${G.career.assists} assistências.</p>${G.hist.length?`<table><tr><th>Ano</th><th>Clube</th><th>J</th><th>G</th><th>A</th><th>Nota</th><th>OVR</th><th>Liga</th></tr>${G.hist.map(h=>`<tr><td>${h.y}</td><td>${crest(h.club,20)} ${CM[h.club].name}</td><td>${h.apps}</td><td>${h.goals}</td><td>${h.assists}</td><td>${h.apps?fx(h.avg):'–'}</td><td>${h.ovr}</td><td>${h.rank}º</td></tr>`).join('')}</table>`:'<p class="dim">A primeira temporada ainda está em andamento.</p>'}<div class="row">${shotToggle()}${soundToggle()}</div>${achievementsHTML()}${saveHTML()}<p style="margin-bottom:0"><button class="btn small" id="quit"><span>Voltar ao menu</span></button></p></div>`;
  }
  if(TAB==='inicio'){const t=[G.news,G.natMsg].filter(Boolean).join(' ');if(t&&t!==hub.said)say(t);hub.said=t;}
  if(TAB==='loja')body=shopHTML()+assetsHTML();
  if(TAB==='copa')body=ncupHTML()+body;
  if(TAB==='selecao')body=natHTML();
  if(TAB==='rivais')body=rivalsHTML();
  render(head+body);
  document.querySelectorAll('[data-buy]').forEach(b=>b.onclick=()=>{buy(b.dataset.buy);sfx('moeda');save();hub('loja');});
  document.querySelectorAll('[data-skill]').forEach(b=>b.onclick=()=>{learn(b.dataset.skill);save();hub('treino');});
  document.querySelectorAll('[data-asset]').forEach(b=>b.onclick=()=>{invest(b.dataset.asset);save();hub('loja');});
  document.querySelectorAll('[data-ev]').forEach(b=>b.onclick=()=>chooseEvent(Number(b.dataset.ev)));
  document.querySelectorAll('[data-loan]').forEach(b=>b.onclick=()=>acceptLoan(Number(b.dataset.loan)));
  const ln=$('#loanno'); if(ln) ln.onclick=declineLoan;
  bindSound();bindSave();
  const rs=$('#rest');if(rs)rs.onclick=()=>playNext(true);
  document.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>hub(b.dataset.tab));
  document.querySelectorAll('[data-tc]').forEach(b=>b.onclick=()=>{TABLE_C=b.dataset.tc;hub('tabela');});
  document.querySelectorAll('[data-tr]').forEach(b=>b.onclick=()=>{const k=b.dataset.tr,c=trainCost(G.p.a[k]);if(G.p.pts>=c){G.p.pts-=c;G.p.a[k]++;save();hub('treino');}});
  const pl=$('#play');if(pl)pl.onclick=()=>playNext(false);
  const q=$('#quit');if(q)q.onclick=title;
  bindShot();
}

/* ===== calendário ===== */
// joga a sua partida, ou simula se você estiver fora dela
async function resolveMine(f,out){
  if(!out){
    const res=await playMatch(f.h,f.a,!!f.neutral,f.lab,f.mine),home=f.h===f.mine;
    return {res,x:home?res.os:res.ps,y:home?res.ps:res.os,w:res.os>res.ps?f.mine:res.os<res.ps?(home?f.a:f.h):res.winner};
  }
  const [x,y]=simGoals(f.h,f.a,!!f.neutral);
  return {res:null,x,y,w:x>y?f.h:y>x?f.a:f.neutral&&!f.group?penWin(f.h,f.a):null};
}
async function playNext(rest){
  const p=G.p,mine=p.club;
  if(G.phase==='end'){endSeason();return;}
  const f=nextFixture(),out=!f.bye&&!G.live?.m?.started&&(rest||p.inj>0),injured=p.inj>0;
  if(G.event)return;
  G.news='';G.natMsg='';
  const clubRound=G.phase==='league'?(f.ncup?.6:1):G.phase==='cup'?.6:0;
  let played=null;
  if(f.ncup){
    const c=G.ncup;
    if(!G.live)G.live={sim:c.matches.filter(m=>!m.includes(mine)).map(([a,b])=>ncupSim(a,b))};
    const all=[...G.live.sim];
    if(!f.bye){
      const m=await resolveMine(f,out);played=m;all.push({a:f.h,b:f.a,x:m.x,y:m.y,w:m.w});
      G.ss.ncupRes=(m.w===mine?'Avançou: ':'Eliminado: ')+NCUP_ST[c.stage];
      if(m.w!==mine)c.alive=false;
    }
    G.live=null;ncupApply(all);
    if(!c.alive||c.champ)ncupFinish();
  } else if(G.phase==='league'){
    const r=G.round,sim=[];
    if(!G.live){
      Object.keys(LEAGUES).forEach(c=>G.leagues[c].rounds[r].forEach(([h,a])=>{if(h===mine||a===mine)return;const [x,y]=simGoals(h,a,false);sim.push({c,h,a,x,y});}));
      G.live={sim};
    }
    const k=lk(mine),m=await resolveMine(f,out);played=m;
    const others=[];
    G.live.sim.forEach(g=>{applyLeague(g.c,g.h,g.a,g.x,g.y);if(g.c===k)others.push({h:g.h,a:g.a,x:g.x,y:g.y});});
    applyLeague(k,f.h,f.a,m.x,m.y);
    G.lastRound=[{h:f.h,a:f.a,x:m.x,y:m.y,mine:true},...others];
    G.live=null;G.round++;
    if(G.round>=10){
      const rank=sorted(k).findIndex(e=>e[0]===mine)+1;
      G.ss.leagueRank=rank;G.ss.leagueTitle=rank===1;startCup();
    }
  } else if(G.phase==='cup'){
    const cup=G.cup,winners=new Array(cup.matches.length);let mi=-1;
    const sim=[];
    cup.matches.forEach(([a,b],i)=>{
      if(a===mine||b===mine){mi=i;return;}
      if(!G.live){const [x,y]=simGoals(a,b,true),w=x>y?a:y>x?b:penWin(a,b);sim.push({i,a,b,x,y,w});}
    });
    G.live=G.live||{sim};
    let m=null;
    if(mi>=0){m=await resolveMine(f,out);played=m;}
    G.live.sim.forEach(({i,a,b,x,y,w})=>{cup.res.push({st:cup.names[cup.stage],a,b,x,y,w});winners[i]=w;});
    if(m){
      cup.res.push({st:cup.names[cup.stage],a:f.h,b:f.a,x:m.x,y:m.y,w:m.w});winners[mi]=m.w;
      G.ss.cupApps++;G.ss.cupRes=m.w===mine?(cup.stage===2?'Campeão':'Avançou: '+cup.names[cup.stage]):'Eliminado: '+cup.names[cup.stage];
      if(m.w!==mine)cup.alive=false;
    }
    G.live=null;
    cupAdvance(winners);
    if(cup.champ){G.ss.cupTitle=cup.champ===mine;if(G.ss.cupTitle)G.ss.cupRes='Campeão';finishClubs();}
    else if(!cup.alive){simRestCup();finishClubs();}
  } else if(G.phase==='nat'){
    if(!G.live)G.live={sim:natMatches().filter(m=>!m.includes(G.nat.mine)).map(([a,b])=>natSim(a,b))};
    const m=await resolveMine(f,out);played=m;
    const all=[...G.live.sim,{a:f.h,b:f.a,x:m.x,y:m.y,w:m.w}];
    if(m.res&&m.res.played){p.sel.caps++;p.sel.goals+=m.res.goals;}
    G.live=null;natApply(all);
  }
  if(clubRound)rivalsRound(clubRound);
  if(!f.bye){
    const r=rivalIn(f.h,f.a);
    if(r&&r.club!==f.mine&&played?.res?.goals&&played.w===f.mine){p.mor=clamp(p.mor+4,0,100);G.news=G.news||`Você levou a melhor no duelo com ${r.n}.`;}
    afterMatch(played,f,{rest:out&&!injured,injured});
    if(played?.res?.played){
      checkAchievements(played.res);
      if(isDerby(f.h,f.a)&&played.res.goals>0&&played.w===f.mine)unlockAch('classico');
    } else checkAchievements();
    if(G.phase!=='end'&&G.phase!=='nat')rollEvent();
    if(!G.event&&!G.loanOffer&&loanEligible()&&Math.random()<.55) offerLoanUI();
  }
  save();hub('inicio');
}

/* ===== fim de temporada ===== */
function closeSeason(){
  const p=G.p,s=G.ss,avg=s.apps?s.rsum/s.apps:0;
  // saves antigos: a temporada já foi contabilizada, só faltava escolher a proposta
  if(G.hist.some(h=>h.y===G.year))return {aw:[],prog:null,offers:makeOffers(),objs:[],moves:''};
  const aw=awardsFor(),prog=seasonProgress(avg),won=aw.filter(x=>x.won);
  won.forEach(x=>{G.awards.push({y:G.year,t:x.t,club:p.club});if(x.t==='Bola de Ouro')unlockAch('bola_ouro');if(x.t==='Chuteira de Ouro')unlockAch('chuteira_ouro');});
  checkAchievements();
  if(s.natTitle&&String(s.natTitle).includes('Mundo'))unlockAch('mundial');
  if(s.leagueTitle)G.trophies.push({y:G.year,t:'Campeão: '+LEAGUES[lk(p.club)],club:p.club});
  if(s.cupTitle)G.trophies.push({y:G.year,t:'Campeão da Copa dos Campeões',club:p.club});
  G.hist.push({y:G.year,club:p.club,apps:s.apps,goals:s.goals,assists:s.assists,avg,ovr:prog.to,rank:s.leagueRank,cup:s.cupRes,div:divOf(p.club)});
  const objs=G.objs.map(o=>({t:o.t,ok:objDone(o)}));
  objs.filter(o=>o.ok).forEach(()=>{p.money+=300;p.pts+=3;p.trust=clamp(p.trust+8,0,100);p.mor=clamp(p.mor+5,0,100);});
  const moves=promoteRelegate();
  return {aw,prog,offers:makeOffers(),objs,moves};
}
function endSeason(){
  const p=G.p,s=G.ss,avg=s.apps?s.rsum/s.apps:0;
  if(!G.end){G.end=closeSeason();save();}
  const {aw,prog,offers,objs=[],moves=''}=G.end;
  const canRetire=p.age>=33;
  // escolha de agente antes da janela, se ainda não tem
  if(!p.agent){
    render(`<div class="panel"><h2>Escolha seu agente</h2><p class="dim">Ele negocia as propostas da janela de transferências. Você pode trocar no futuro só entre temporadas.</p>
    <div class="grid2">${Object.entries(AGENTS).map(([id,a])=>`<button class="btn" data-ag="${id}" style="transform:none;text-align:left"><span style="transform:none"><b>${a.n}</b><br><small>${a.d}</small></span></button>`).join('')}</div></div>`);
    document.querySelectorAll('[data-ag]').forEach(b=>b.onclick=()=>pickAgent(b.dataset.ag));
    return;
  }
  const ag=agentOf();
  render(`<div class="panel"><h2>Fim da temporada ${G.season}</h2><div class="row"><span class="tag">${myClub().name}: ${s.leagueRank}º lugar</span><span class="tag">Copa dos Campeões: ${s.cupRes}</span><span class="tag">Copa nacional: ${s.ncupRes||'–'}</span><span class="tag">${s.apps} jogos</span><span class="tag">${s.goals} gols</span><span class="tag">${s.assists} assist.</span><span class="tag">Nota média ${s.apps?avg.toFixed(2):'–'}</span></div>${moves?`<p style="margin-bottom:0">${moves}</p>`:''}</div>
  ${objs.length?`<div class="panel"><h2>Metas</h2>${objs.map(o=>`<div class="goal"><span>${o.t}</span><span class="${o.ok?'up':'down'}">${o.ok?'Cumprida':'Não cumprida'}</span></div>`).join('')}</div>`:''}
  ${aw.length?`<div class="panel"><h2>Prêmios individuais</h2><div class="grid2" style="margin-top:10px">${aw.map(x=>`<div class="award ${x.won?'won':'lost'}">${iconFor(x.k)}<div><div class="t">${x.t}${x.won?' · VENCEU':''}</div><div class="s">${x.d}</div></div></div>`).join('')}</div></div>`:''}
  ${prog?`<div class="panel"><h2>Evolução</h2><p>Idade ${p.age}. Overall <b>${prog.from}</b> → <b class="${prog.to>=prog.from?'up':'down'}">${prog.to}</b></p><div class="row">${AK.map(k=>`<span class="tag">${AS[k]} ${p.a[k]} <span class="${prog.d[k]>0?'up':prog.d[k]<0?'down':'dim'}">${prog.d[k]>0?'+':''}${prog.d[k]}</span></span>`).join('')}</div></div>`:''}
  <div class="panel"><h2>Janela de transferências</h2>
  <p class="dim">Agente: <b>${ag.n}</b> (comissão ${Math.round(ag.com*100)}%). Salários abaixo já estão líquidos. Escolha uma proposta ou recuse e renove no clube atual.</p>
  <div class="grid2">${offers.map((o,i)=>`<button class="btn" data-o="${i}" style="transform:none;text-align:left"><span style="transform:none;display:flex;gap:10px;align-items:center">${crest(o.club,40)}<span>${CM[o.club].name}${o.stay?' (renovar)':''}<br><small>${LEAGUES[lk(o.club)]} · Elenco ${cOvr(o.club)} · ${o.role} · ${o.sal} mil/sem${o.gross&&o.gross!==o.sal?` · bruto ${o.gross}`:''}</small></span></span></button>`).join('')}</div>
  <p style="margin-top:12px"><button class="btn small" id="refuse"><span>Recusar todas e ficar em ${CM[p.club].name}</span></button></p>
  ${canRetire?`<p><button class="btn small" id="ret"><span>Aposentar-se</span></button></p>`:''}</div>`);
  document.querySelectorAll('[data-o]').forEach(b=>b.onclick=()=>nextSeason(offers[Number(b.dataset.o)]));
  const rf=$('#refuse'); if(rf) rf.onclick=()=>nextSeason({club:p.club,sal:p.sal,stay:true,refuse:true});
  const r=$('#ret');if(r)r.onclick=retire;
}
function nextSeason(o){
  const p=G.p;
  endLoanIfNeeded();
  G.news='';
  if(o.refuse){ /* ficou no clube atual sem mudar contrato formal */ }
  else if(o.club!==p.club){p.trust=45;p.captain=false;p.club=o.club;}
  p.mor=clamp(Math.round((p.mor+70)/2),0,100);
  if(o.sal)p.sal=o.sal;
  p.age++;G.season++;G.year++;clubDrift();p.pts+=2;rivalsNewSeason();
  if(p.age>=38){retire();return;}
  startSeason(o.sal||p.sal);save();hub('inicio');
}
function pickAgent(id){
  G.p.agent=id;sfx('moeda');save();
  if(G.end) endSeason(); else hub('inicio');
}
function retire(){
  const p=G.p,aw={};G.awards.forEach(a=>aw[a.t]=(aw[a.t]||0)+1);
  const best=G.hist.reduce((m,h)=>Math.max(m,h.ovr),0);
  const clubs=[...new Set(G.hist.map(h=>h.club))];
  render(`<div class="title"><div class="logo">Hall da Fama<small>${p.name.toUpperCase()}</small></div></div>
  <div class="panel"><h2>Resumo da carreira</h2><div class="row"><span class="tag">${G.hist.length} temporadas</span><span class="tag">${G.career.apps} jogos</span><span class="tag">${G.career.goals} gols</span><span class="tag">${G.career.assists} assistências</span><span class="tag">Melhor overall ${best}</span><span class="tag">Seleção: ${p.sel.caps} jogos, ${p.sel.goals} gols</span></div><p>Clubes: ${clubs.map(id=>crest(id,26,true)).join(' ')}</p></div>
  <div class="grid2"><div class="panel"><h2>Troféus</h2>${G.trophies.length?G.trophies.map(t=>`<div class="award won" style="margin:6px 0">${ICON.troféu}<div><div class="t">${t.t}</div><div class="s">${t.y}/${String(t.y+1).slice(2)}</div></div></div>`).join(''):'<p class="dim">Sem títulos coletivos.</p>'}</div>
  <div class="panel"><h2>Prêmios individuais</h2>${Object.keys(aw).length?Object.entries(aw).map(([t,n])=>`<div class="award won" style="margin:6px 0">${iconFor(t==='Bola de Ouro'?'bola':t==='Chuteira de Ouro'?'chuteira':'')}<div><div class="t">${t}</div><div class="s">${n}x</div></div></div>`).join(''):'<p class="dim">Sem prêmios individuais.</p>'}</div></div>
  <div class="menu"><button class="btn big" id="again"><span>Nova carreira</span></button></div>`);
  wipe();$('#again').onclick=create;
}
title();
cloudInit().then(()=>{if(ON_TITLE)title();});
