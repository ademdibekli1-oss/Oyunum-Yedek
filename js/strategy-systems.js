(function(root){
'use strict';
const num=(v,d=0)=>Number.isFinite(Number(v))?Number(v):d;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const round=v=>Math.round(v*100)/100;
const RESOURCES=Object.freeze({
 grain:{name:'Tahıl',base:8,category:'food'}, timber:{name:'Kereste',base:14,category:'material'},
 iron:{name:'Demir',base:24,category:'material'}, coal:{name:'Kömür',base:18,category:'energy'},
 tools:{name:'Alet',base:42,category:'industrial'}, goods:{name:'Tüketim Malları',base:55,category:'consumer'},
 oil:{name:'Petrol',base:68,category:'energy'}, stone:{name:'Taş',base:11,category:'material'}
});
const CHAINS=Object.freeze({
 farm:{name:'Çiftlik',inputs:{},outputs:{grain:4},workers:40,upkeep:12},
 sawmill:{name:'Kereste Atölyesi',inputs:{},outputs:{timber:2.5},workers:28,upkeep:16},
 mine:{name:'Maden',inputs:{},outputs:{iron:1.5,coal:1.2},workers:55,upkeep:24},
 workshop:{name:'Alet Fabrikası',inputs:{iron:1,coal:.5},outputs:{tools:1.4},workers:65,upkeep:35},
 factory:{name:'Tüketim Fabrikası',inputs:{timber:.4,iron:.3,coal:.4},outputs:{goods:1.1},workers:90,upkeep:48}
});
function runProduction(input){
 const s=input||{},chain=CHAINS[s.type]; if(!chain)return {ok:false,error:'Bilinmeyen üretim tesisi.'};
 const hours=clamp(num(s.hours),0,24),level=clamp(Math.floor(num(s.level,1)),1,20),workforceFactor=clamp(num(s.workforceFactor,1),0,1),efficiencyFactor=clamp(num(s.efficiencyFactor,1),1,1.2);
 if(workforceFactor<=0||hours<=0)return {ok:false,error:'Üretim için yeterli iş gücü veya çalışma süresi yok.'};
 const stocks={...(s.stock||{})},costFactor=hours/8*level*workforceFactor,outputFactor=costFactor*efficiencyFactor;
 const required={}; for(const [k,v] of Object.entries(chain.inputs))required[k]=round(v*costFactor);
 for(const [k,v] of Object.entries(required))if(num(stocks[k])<v)return {ok:false,error:'Yetersiz girdi: '+(RESOURCES[k]?.name||k),required};
 const outputs={};for(const [k,v] of Object.entries(chain.outputs))outputs[k]=round(v*outputFactor);
 for(const [k,v] of Object.entries(required))stocks[k]=round(num(stocks[k])-v);
 for(const [k,v] of Object.entries(outputs))stocks[k]=round(num(stocks[k])+v);
 return {ok:true,stock:stocks,required,outputs,workers:Math.ceil(chain.workers*costFactor),workforceFactor,efficiencyFactor,upkeep:round(chain.upkeep*costFactor)};
}
function advanceFacilities(input){
 const s=input||{},stock={...(s.stock||{})},clock={...(s.clock||{})};
 let treasury=Math.max(0,num(s.treasury)),elapsed=Math.max(0,num(s.elapsedHours)),cycles=0;
 const events=[],blocked=[],facilities=['farm','sawmill','mine','workshop','factory'];
 for(const region of (s.regions||[])){
  if(!region||region.state!=='A')continue;
  for(const type of facilities){
   const level=clamp(Math.floor(num(region.b&&region.b[type])),0,20),key=String(region.id)+':'+type;
   if(!level){delete clock[key];continue;}
   clock[key]=Math.max(0,num(clock[key]))+elapsed;
   while(clock[key]>=8&&cycles<500){
    const workforceFactor=clamp(num(region.workforceFactor,1),0,1);
    if(workforceFactor<=0){clock[key]=8;blocked.push({region:region.n||String(region.id),regionId:region.id,type,reason:'Yeterli iş gücü bulunmuyor.'});break;}
    const result=runProduction({type,hours:8,level,stock,workforceFactor,efficiencyFactor:num(region.industrialEfficiency,1)});
    if(!result.ok){clock[key]=8;blocked.push({region:region.n||String(region.id),regionId:region.id,type,reason:result.error});break;}
    if(treasury<result.upkeep){clock[key]=8;blocked.push({region:region.n||String(region.id),regionId:region.id,type,reason:'Devlet bütçesi vardiya giderini karşılamıyor.'});break;}
    Object.assign(stock,result.stock);treasury=round(treasury-result.upkeep);clock[key]=round(clock[key]-8);cycles++;
    events.push({region:region.n||String(region.id),regionId:region.id,type,level,outputs:result.outputs,upkeep:result.upkeep});
   }
  }
 }
 return {stock,clock,treasury,events,blocked,cycles};
}
function calculateIntercityTrade(input){
 const s=input||{},distance=clamp(num(s.distance),0,20000),quantity=round(Math.max(0,num(s.quantity))),stock=Math.max(0,num(s.stock)),unitPrice=Math.max(0,num(s.unitPrice)),capacity=clamp(num(s.capacity,500),0,5000),treasury=Math.max(0,num(s.treasury)),bonus=clamp(num(s.logisticsBonus),0,.5);
 const lossRate=clamp(distance/20000,0,.08),loss=round(quantity*lossRate),delivered=round(quantity-loss);
 const transportCost=round(quantity*unitPrice*(.01+distance/10000)*(1-bonus));
 let error='';
 if(!(quantity>0))error='Sevk miktarı sıfırdan büyük olmalı.';
 else if(quantity>capacity)error='Sevk miktarı rota kapasitesini aşıyor (azami '+capacity+' birim).';
 else if(stock<quantity)error='Kaynak depoda yeterli kaynak yok.';
 else if(treasury<transportCost)error='Lojistik gideri için devlet bütçesi yetersiz.';
 return {ok:!error,error,distance,quantity,loss,lossRate,delivered,transportCost,capacity,logisticsBonus:bonus};
}
function calculatePolicy(input){
 const s=input||{},tax=clamp(num(s.taxRate,.15),0,.6),health=clamp(num(s.healthBudget,10),0,100);
 const education=clamp(num(s.educationBudget,10),0,100),welfare=clamp(num(s.welfareBudget,5),0,100);
 const military=clamp(num(s.militaryBudget,10),0,100),infrastructure=clamp(num(s.infrastructureBudget,10),0,100);
 const population=Math.max(0,num(s.population)),income=Math.max(0,num(s.taxableIncome));
 const revenue=round(income*tax),spending=round(population*(health+education+welfare+military+infrastructure)/1000);
 const service=key=>clamp(Math.round(25+({health,education,welfare,military,infrastructure}[key])*.65),0,100);
 return {taxRate:tax,revenue,spending,balance:round(revenue-spending),services:{health:service('health'),education:service('education'),welfare:service('welfare'),military:service('military'),infrastructure:service('infrastructure')},approval:clamp(Math.round(50+(service('health')+service('education')+service('welfare')-3*tax*100)/12),0,100)};
}
function researchStatus(input){
 const s=input||{},nodes=s.nodes||{},id=s.id,tree=s.tree||{};
 const node=tree[id];if(!node)return {ok:false,error:'Araştırma bulunamadı.'};
 if(nodes[id]?.done)return {ok:false,error:'Bu araştırma zaten tamamlandı.'};
 const missing=(node.requires||[]).filter(x=>!nodes[x]?.done);
 if(missing.length)return {ok:false,error:'Ön koşullar tamamlanmadı.',missing};
 const cost=Math.max(0,num(node.cost)),points=Math.max(0,num(s.points));
 if(points<cost)return {ok:false,error:'Yetersiz araştırma puanı.',cost};
 return {ok:true,remaining:round(points-cost),completed:id,effects:node.effects||{}};
}
function resolveDiplomacy(input){
 const s=input||{},relation=clamp(num(s.relation),-100,100),trust=clamp(num(s.trust,50),0,100);
 const action=s.action;
 const delta={trade:8,aid:12,alliance:18,insult:-15,sanction:-25,war:-60}[action];
 if(delta===undefined)return {ok:false,error:'Geçersiz diplomatik eylem.'};
 const next=clamp(relation+delta+(trust-50)*.08,-100,100);
 return {ok:true,relation:round(next),trust:clamp(trust+(delta>0?2:-4),0,100),canAlliance:next>=45,atWar:action==='war'};
}
function calculateLogistics(input){
 const s=input||{},distance=Math.max(0,num(s.distance)),troops=Math.max(0,num(s.troops)),supply=Math.max(0,num(s.supply));
 const dailyNeed=round(troops*.02*(1+distance/500)),days=dailyNeed?round(supply/dailyNeed):0;
 const readiness=clamp(Math.round((dailyNeed?Math.min(1,supply/dailyNeed):1)*100),0,100);
 return {dailyNeed,supplyDays:days,readiness,attrition:readiness<35?round((35-readiness)*.08):0,canMarch:readiness>=35};
}
const api=Object.freeze({RESOURCES,CHAINS,runProduction,advanceFacilities,calculatePolicy,researchStatus,resolveDiplomacy,calculateLogistics,calculateIntercityTrade});
if(typeof module!=='undefined'&&module.exports)module.exports=api;
if(root)root.BiladSystems=api;
})(typeof window!=='undefined'?window:globalThis);

/* UI polish: keep the classic tab-and-panel layout; improve hierarchy without
   changing game mechanics or replacing existing controls. */
(function installBiladUiPolish(root){
 'use strict';
 if(!root||!root.document||root.document.getElementById('bilad-ui-polish'))return;
 var css=`
 :root{
  --ui-shadow:0 8px 22px rgba(0,0,0,.16);
  --ui-radius:11px;
 }
 main{box-shadow:0 8px 26px rgba(0,0,0,.10)}
 .panel{min-width:0}
 .panel h2{display:flex;align-items:center;gap:8px;line-height:1.35}
 .panel h2:before{content:"";display:inline-block;width:3px;height:15px;border-radius:4px;background:var(--gold);flex:none}
 .card{transition:border-color .16s ease,box-shadow .16s ease,transform .16s ease}
 .grid>.card{min-width:0}
 .card h3{line-height:1.35}
 .card p{overflow-wrap:anywhere}
 button.act,nav button,.city-back{transition:filter .16s ease,border-color .16s ease,background-color .16s ease,transform .16s ease}
 button.act:active,nav button:active,.city-back:active{transform:translateY(1px)}
 button.act:focus-visible,nav button:focus-visible,.city-back:focus-visible{outline:2px solid var(--gold2);outline-offset:2px}
 nav button{border-color:color-mix(in srgb,var(--line) 82%,transparent)}
 nav button.active{box-shadow:0 2px 10px rgba(0,0,0,.18)}
 .stats span{white-space:nowrap}
 .city-hero{box-shadow:var(--ui-shadow),inset 0 1px 0 rgba(255,255,255,.07)}
 .city-overview .card{box-shadow:0 3px 10px rgba(0,0,0,.10)}
 .city-screen>.card{box-shadow:0 4px 14px rgba(0,0,0,.10)}
 .log{scrollbar-width:thin;scrollbar-color:var(--line2) transparent}
 .log::-webkit-scrollbar{width:6px}
 .log::-webkit-scrollbar-thumb{background:var(--line2);border-radius:8px}
 table tr:hover td{background:color-mix(in srgb,var(--bg3) 45%,transparent)}
 @media(hover:hover){
  .grid>.card:hover,.city-overview .card:hover{border-color:var(--line2);box-shadow:var(--ui-shadow);transform:translateY(-1px)}
  nav button:not(.active):hover{border-color:var(--gold);filter:brightness(1.08)}
 }
 @media(max-width:600px){
  .app{padding:7px}
  header{padding:9px 10px}
  main{padding:11px;min-height:380px}
  .panel{margin-bottom:12px}
  .grid{grid-template-columns:repeat(auto-fill,minmax(min(100%,138px),1fr));gap:7px}
  .card{padding:10px}
  .stats{gap:4px}
  .stats span{padding:3px 7px;font-size:11px}
  .log{max-height:42vh}
 }
 @media(prefers-reduced-motion:reduce){
  *,*:before,*:after{scroll-behavior:auto!important;transition:none!important;animation:none!important}
 }
 `;
 var style=root.document.createElement('style');
 style.id='bilad-ui-polish';
 style.textContent=css;
 root.document.head.appendChild(style);
})(typeof window!=='undefined'?window:null);

