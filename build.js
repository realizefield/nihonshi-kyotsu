/* node build.js で app.html ＋ data.js ＋ units/*.js から index.html を作る */
const fs=require('fs');
const ud=fs.readdirSync(__dirname+"/units").filter(f=>f.endsWith(".js")).sort().map(f=>fs.readFileSync(__dirname+"/units/"+f,"utf8")).join("\n");
const d=fs.readFileSync(__dirname+"/data.js","utf8")+"\n"+ud+"\nUNITS.sort((a,b)=>a.no-b.no);\n",a=fs.readFileSync(__dirname+"/app.html","utf8");
const au=fs.existsSync(__dirname+"/audio/manifest.json")?"const AUDIO="+JSON.stringify(Object.keys(JSON.parse(fs.readFileSync(__dirname+"/audio/manifest.json","utf8"))))+";\n":"";
fs.writeFileSync(__dirname+"/index.html",a.replace('/*__DATA__*/',()=>au+d));
/* チェック：説明のない語句、選択肢の重複、図解の名前 */
eval(d.replace(/^const /gm,'var ')+';global.T=TERMS;global.U=UNITS;global.S=SIMS');
const strip=s=>s.replace(/\{([^:{}]+):[^{}]+\}/g,"$1");
const miss=new Set(),strs=[];(function w(o){if(typeof o==="string")strs.push(o);else if(o&&typeof o==="object")Object.values(o).forEach(w)})(U);
(strs.join("\n").match(/\[\[(.+?)\]\]|\(\((.+?)\)\)/g)||[]).forEach(m=>{const x=m.slice(2,-2).split("=");const k=x[1]||strip(x[0]);if(!T[k])miss.add(k)});
console.log('missing',[...miss]);
U.forEach(u=>u.quiz.forEach(q=>{if(new Set(q.c).size!==4)console.log('dup',u.id,q.q)}));
U.forEach(u=>u.flow.forEach(s=>{if(s.sim&&!S[s.sim])console.log('no sim',s.sim)}));
console.log(U.map(u=>u.id+":"+u.quiz.length).join(" "), 'terms', Object.keys(T).length, 'sims', Object.keys(S).length);
