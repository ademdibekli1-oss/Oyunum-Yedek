(function(root){
  'use strict';
  const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
  const round=n=>Math.max(0,Math.round(Number(n)||0));
  const level=(r,k)=>Math.max(0,Number(r&&r.b&&r.b[k])||0);
  function simulate(region,population,hour,city){
    const r=region||{},c=city||{},pop=round(population),h=clamp(Math.floor(Number(hour)||0),0,23);
    const education=clamp(Number(c.education)||0,0,100),employment=clamp(Number(c.employment)||0,0,100);
    const children=round(pop*.17),students=round(pop*(.07+education/1000));
    const workingAge=Math.max(0,pop-children-students),labourForce=round(workingAge*.78);
    const employed=Math.min(labourForce,round(labourForce*employment/100));
    const unemployed=Math.max(0,labourForce-employed),dependents=Math.max(0,pop-children-students-labourForce);
    const capacity=Math.max(0,round(c.jobsCapacity||0)),health=level(r,'hospital'),school=level(r,'school');
    const sectorDemand={
      healthcare:round(pop*.018+health*110),
      education:round(pop*(.012+education/5000)+school*90),
      industry:round(pop*.035+level(r,'power')*120+level(r,'port')*75),
      public:round(pop*.025+level(r,'airport')*35),
      services:0
    };
    const fixed=Object.keys(sectorDemand).reduce((a,k)=>a+sectorDemand[k],0);
    sectorDemand.services=Math.max(0,capacity-fixed);
    let remaining=employed;
    const jobs={};
    ['healthcare','education','industry','public','services'].forEach(k=>{
      jobs[k]=Math.min(remaining,sectorDemand[k]);remaining-=jobs[k];
    });
    const shift=h>=6&&h<14?'Sabah vardiyası':h>=14&&h<22?'Akşam vardiyası':'Gece vardiyası';
    const schedule=h<5?{sleep:72,work:2,study:1,commute:0,leisure:25}
      :h<7?{sleep:32,work:8,study:4,commute:20,leisure:36}
      :h<9?{sleep:8,work:24,study:12,commute:28,leisure:28}
      :h<14?{sleep:2,work:58,study:16,commute:3,leisure:21}
      :h<16?{sleep:3,work:42,study:12,commute:18,leisure:25}
      :h<18?{sleep:4,work:28,study:9,commute:24,leisure:35}
      :h<22?{sleep:7,work:12,study:12,commute:2,leisure:67}
      :{sleep:42,work:3,study:3,commute:0,leisure:52};
    const activity={},keys=Object.keys(schedule);let used=0;
    keys.forEach((k,i)=>{activity[k]=i===keys.length-1?Math.max(0,pop-used):round(pop*schedule[k]/100);used+=activity[k];});
    const housing=clamp(Number(c.housingRatio)||0,0,3);
    const needs={
      housing:clamp(Math.round(housing*65),0,100),
      healthcare:clamp(100-(Number(c.health)||0),0,100),
      education:clamp(100-education,0,100),
      employment:clamp(100-employment,0,100),
      leisure:clamp(Math.round(35+level(r,'library')*8+level(r,'port')*3),0,100)
    };
    const needPressure=Math.round(Object.values(needs).reduce((a,b)=>a+b,0)/Object.keys(needs).length);
    return {population:pop,hour:h,shift,children,students,workingAge,labourForce,employed,unemployed,dependents,sectorDemand,jobs,activity,needs,needPressure};
  }
  const api=Object.freeze({simulate});
  if(typeof module!=='undefined'&&module.exports)module.exports=api;
  if(root)root.BiladNpcLife=api;
})(typeof window!=='undefined'?window:globalThis);
