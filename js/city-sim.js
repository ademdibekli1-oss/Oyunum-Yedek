(function(root){
  'use strict';
  const clamp=(n,min,max)=>Math.max(min,Math.min(max,n));
  const level=(r,key)=>Math.max(0,Number(r&&r.b&&r.b[key])||0);
  function metrics(region,population){
    const r=region||{},idx=r.idx||{},dev=clamp(Number(r.dev)||0,0,10),pop=Math.max(0,Number(population)||0);
    const health=clamp(Math.round((Number(idx.h)||0)*10+level(r,'hospital')*12),0,100);
    const education=clamp(Math.round((Number(idx.e)||0)*10+level(r,'school')*12),0,100);
    const housingCapacity=Math.max(1000,Math.round(4500+(Number(idx.d)||0)*1800+dev*3500+level(r,'house')*6000));
    const housingRatio=pop/housingCapacity;
    const housingUsed=Math.min(pop,housingCapacity);
    const housingLabel=housingRatio>1?'Konut açığı':housingRatio>.85?'Kapasite doluluğu yüksek':'Konut kapasitesi yeterli';
    const jobsCapacity=Math.min(pop,Math.max(0,Math.round(pop*(.2+clamp(Number(idx.e)||0,0,10)*.012+dev*.008)+level(r,'house')*220)));
    const employment=clamp(Math.round(48+education*.24+dev*1.2-(housingRatio>1?8:0)),0,100);
    const economy=clamp(Math.round(25+(Number(idx.d)||0)*6+dev*3+level(r,'power')*5+level(r,'port')*3),0,100);
    const happiness=clamp(Math.round(35+health*.2+education*.13+Math.max(-12,Math.min(8,(1-housingRatio)*12))+dev*.8),0,100);
    return {population:pop,housingCapacity,housingUsed,housingRatio,housingLabel,health,education,jobsCapacity,employment,economy,happiness};
  }
  const api=Object.freeze({metrics});
  if(typeof module!=='undefined'&&module.exports) module.exports=api;
  if(root) root.BiladCitySim=api;
})(typeof window!=='undefined'?window:globalThis);
