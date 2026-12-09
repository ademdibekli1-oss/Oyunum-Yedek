(function(root){
  'use strict';
  const clamp=(n,min,max)=>Math.max(min,Math.min(max,n));
  const round=n=>Math.max(0,Math.round(n));
  function simulate(region,population,hour,city){
    const pop=round(population),h=clamp(Math.floor(Number(hour)||0),0,23),c=city||{};
    const education=clamp(Number(c.education)||0,0,100);
    const employmentRate=clamp(Number(c.employment)||0,0,100)/100;
    const children=round(pop*.17),students=round(pop*(.07+education/1000));
    const workingAge=Math.max(0,pop-children-students);
    const labourForce=round(workingAge*.78);
    const employed=Math.min(labourForce,round(labourForce*employmentRate));
    const unemployed=Math.max(0,labourForce-employed);
    const dependents=Math.max(0,pop-children-students-labourForce);
    let activity;
    if(h>=0&&h<6)activity={sleep:68,work:0,study:0,commute:0,leisure:32};
    else if(h<8)activity={sleep:18,work:5,study:4,commute:28,leisure:45};
    else if(h<9)activity={sleep:5,work:15,study:12,commute:30,leisure:38};
    else if(h<16)activity={sleep:2,work:55,study:18,commute:3,leisure:22};
    else if(h<18)activity={sleep:3,work:24,study:8,commute:28,leisure:37};
    else if(h<22)activity={sleep:5,work:8,study:10,commute:2,leisure:75};
    else activity={sleep:38,work:1,study:3,commute:0,leisure:58};
    const counts={},keys=Object.keys(activity);
    let used=0;
    keys.forEach((k,i)=>{counts[k]=i===keys.length-1?Math.max(0,pop-used):round(pop*activity[k]/100);used+=counts[k];});
    return {population:pop,hour:h,children,students,workingAge,labourForce,employed,unemployed,dependents,activity:counts};
  }
  const api=Object.freeze({simulate});
  if(typeof module!=='undefined'&&module.exports)module.exports=api;
  if(root)root.BiladNpcLife=api;
})(typeof window!=='undefined'?window:globalThis);
