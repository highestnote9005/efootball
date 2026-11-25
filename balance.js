// Uso: node balance.js [N partidas por configuração] [seed]
const fs=require('fs'),vm=require('vm');
const N=Number(process.argv[2])||200,seed=process.argv[3]||'42';
let policy=0,chosenLog=[];
const ctxP=new Proxy(function(){},{get:()=>ctxP,set:()=>true,apply:()=>ctxP});
const generic=()=>({innerHTML:'',textContent:'',onclick:null,offsetWidth:0,classList:{add(){},remove(){}},insertAdjacentHTML(){},focus(){},querySelectorAll:()=>[],querySelector:()=>null});
const ctrl={_h:'',get innerHTML(){return this._h},set innerHTML(v){this._h=v},
  querySelectorAll(){const ids=[...this._h.matchAll(/data-i="(\w+)"/g)].map(m=>m[1]);if(!ids.length)return[];
    const single=ids.length===1&&isNaN(ids[0]);
    const ch=single?ids[0]:String(policy<0?Math.floor(Math.random()*ids.length):Math.min(policy,ids.length-1));
    return ids.map(i=>({dataset:{i},focus(){},click(){},set onclick(f){if(i===ch)setImmediate(f);}}));},
  querySelector:()=>null};
const els={'#ctrl':ctrl,'#cv':{getContext:()=>ctxP,isConnected:true},'#skipb':{onclick:null}};
const sb={window:{scrollY:0,scrollTo(){}},location:{search:'?seed='+seed},localStorage:{getItem:()=>null,setItem(){},removeItem(){}},
  document:{querySelector:s=>els[s]||(els[s]=generic()),querySelectorAll:()=>[],createElement:()=>({getContext:()=>ctxP,isConnected:true}),addEventListener(){},removeEventListener(){}},
  requestAnimationFrame:f=>setImmediate(()=>f(performance.now()+1e7)),setTimeout,setImmediate,performance,console,URLSearchParams,Math,Promise,Number,Object,JSON,Array,String,isNaN};
sb.globalThis=sb;vm.createContext(sb);
let src=fs.readFileSync('game.js','utf8').replace("const sleep=ms=>new Promise(r=>setTimeout(r,ms));","const sleep=()=>Promise.resolve();");
vm.runInContext(src+"\n;globalThis.T={newGame,playMatch,get G(){return G}};",sb);
const T=sb.T;
async function run(pos,o,opp,pol,n){
  policy=pol;let g=0,a=0,r=0,pl=0,w=0;
  for(let i=0;i<n;i++){
    T.newGame('x',pos,'SAN');const G=T.G;G.p.inj=null;
    Object.keys(G.p.a).forEach(k=>G.p.a[k]=o);G.clubOvr.SAN=o-6;G.clubOvr.PAL=opp;
    const res=await T.playMatch('SAN','PAL',false,'x');
    if(res.played){pl++;g+=res.goals;a+=res.assists;r+=res.rating;}if(res.os>res.ps)w++;
  }
  return {g:g/pl,a:a/pl,r:r/pl,w:w/n};
}
(async()=>{
  const names={ATA:['Chutar','Passar','Driblar'],MEI:['Chutar','Passar','Driblar'],ZAG:['Desarmar','Marcar','Interceptar']};
  console.log('pos ovr  opção        gols/j assist/j  nota  vitória');
  for(const pos of ['ATA','MEI','ZAG'])for(const o of [62,76,90]){
    for(const pol of [0,1,2,-1]){
      const x=await run(pos,o,80,pol,N);
      console.log(`${pos} ${o}  ${(pol<0?'(aleatório)':names[pos][pol]).padEnd(12)} ${x.g.toFixed(2).padStart(5)}  ${x.a.toFixed(2).padStart(6)}  ${x.r.toFixed(2)}  ${(x.w*100).toFixed(0)}%`);
    }
  }
  process.exit(0);
})();
