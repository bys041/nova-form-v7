const products=[['כיסא משרדי',480,'כיסא כסא כיסאות כסאות כיסאות משרדיים ארגונומי'],['שולחן ישיבות',2100,'שולחן שולחנות ישיבות דיונים'],['מסך תצוגה',1750,'מסך מסכים טלוויזיה תצוגה'],['מצלמת ועידה',920,'מצלמה מצלמות מצלמת ועידה וידאו'],['רמקול',380,'רמקול רמקולים'],['מיקרופון',260,'מיקרופון מיקרופונים'],['לוח מחיק',350,'לוח לוחות מחיק מחיקים'],['ארונית אחסון',690,'ארונית ארוניות ארון ארונות אחסון'],['עמדת עבודה',1450,'עמדה עמדת עמדות שולחן עבודה'],['מקרן',2400,'מקרן מקרנים'],['זרוע למסך',215,'זרוע זרועות למסך למסכים'],['תחנת עגינה',580,'תחנת תחנות עגינה דוק']];
const nums='אפס אחד שניים שלוש ארבע חמש שש שבע שמונה תשע עשר'.split(' ').concat(['אחת','שני','שתי','שתיים','שלושה','ארבעה','חמישה','שישה','שבעה','תשעה','עשרה']);
function number(w){let i=nums.indexOf(w);return i<0?Number(w):i<11?i:[1,2,2,2,3,4,5,6,7,9,10][i-11]}
const dict=products.map(x=>x[2].split(' ')),vocab=new Set(dict.flat());
function infer(t){
 let words=t.match(/[א-ת]+/g)||[],features=words.filter(x=>vocab.has(x));
 let scores=dict.map(d=>features.reduce((a,x)=>a+Math.log((1+d.filter(y=>y===x).length)/(vocab.size+d.length)),0));
 let best=Math.max(...scores),i=scores.indexOf(best);
 let counts=(t.match(/[א-ת]+|[0-9]+/g)||[]).map(number).filter(Number.isFinite);
 let n=counts.length===1&&counts[0]<=999&&counts[0]>0&&!/[%.\-\/]/.test(t)?counts[0]:0;
 if(!features.length||scores.filter(x=>best-x<.28).length>1||/בלי|ללא|לא |במקום|הנחה|ביטול|אל ת/.test(t))i=-1;
 return {t,i,n}
}
function parseHebrew(text){
 return text.replace(/\s+ו(?=[א-ת0-9])/g,(m,pos,s)=>/^\s+ו(עידה|ידאו|ילון)/.test(s.slice(pos))?m:'|').split(/[|;\n!?،]|[.,](?!\d)/).map(x=>x.trim()).filter(Boolean).map(infer)
}
function total(rs){return rs.length&&rs.every(({i,n})=>Number.isInteger(i)&&products[i]&&Number.isInteger(n)&&n>=1&&n<=999)?rs.reduce((a,r)=>a+r.n*products[r.i][1],0):null}

const names=['Office chair','Conference table','Display screen','Conference camera','Speaker','Microphone','Whiteboard','Storage cabinet','Workstation','Projector','Monitor arm','Docking station'];
const patterns=[/chairs?/,/tables?/,/monitors?|displays?|screens?|tvs?/,/cameras?|webcams?/,/speakers?/,/microphones?|mics?/,/whiteboards?/,/cabinets?|lockers?/,/workstations?|desks?/,/projectors?/,/monitor arms?|screen arms?/,/docks?|docking stations?/].map(r=>new RegExp('\\b(?:'+r.source+')\\b','i'));
function parseOrder(raw){
 const numbers='zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen twenty'.split(' ');
 return raw.split(/[;\n!?،]|[.,](?!\d)|\band\b/i).flatMap(part=>{
  let t=part.trim();if(!t)return [];
  if(/[א-ת]/.test(t)&&!patterns.some(r=>r.test(t)))return parseHebrew(t);
  let matches=patterns.map((r,i)=>r.test(t)?i:-1).filter(i=>i>=0);
  if(matches.includes(10)&&!/displays?|screens?\s+and/i.test(t))matches=matches.filter(i=>i!==2);
  let i=matches.length===1&&!/\b(no|not|without|cancel|except|remove|instead|discount|don't|skip)\b/i.test(t)?matches[0]:-1;
  let values=(t.toLowerCase().match(/[a-z]+|\d+/g)||[]).map(x=>/^\d+$/.test(x)?Number(x):numbers.indexOf(x)).filter(x=>x>=0);
  let n=values.length===1?values[0]:0;
  return [{t,i,n:n<=999&&!/[%.\-\/,]/.test(t)?n:0}];
 })
}
const examples=['For our training room we need eight office chairs, one conference table, two displays and one conference camera. Please include microphones too.','לחדר ההדרכה נצטרך שמונה כיסאות משרדיים ושולחן ישיבות אחד. נוסיף שני מסכים, מצלמת ועידה אחת וגם מיקרופונים.'];

