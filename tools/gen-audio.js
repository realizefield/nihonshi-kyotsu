/* VOICEVOX（四国めたん ノーマル id=2）で各カードの読み上げ音声を作る。
   使い方：VOICEVOXエンジンを localhost:50021 で起動して `node tools/gen-audio.js`
   すでにある音声で、文が変わっていないものは作り直さない（audio/manifest.json で管理）。
   読み方の直し（〜→から など）は data.js の VOICE.say にまとめてあり、ページと共通。 */
const fs=require('fs'),path=require('path'),{execFileSync}=require('child_process');
const root=path.join(__dirname,'..');
const ud=fs.readdirSync(root+'/units').filter(f=>f.endsWith('.js')).sort().map(f=>fs.readFileSync(root+'/units/'+f,'utf8')).join('\n');
eval((fs.readFileSync(root+'/data.js','utf8')+'\n'+ud).replace(/^const /gm,'var ')+';global.T=TERMS;global.U=UNITS;global.V=VOICE');
const SPK=2, API='http://localhost:50021';
const mfPath=root+'/audio/manifest.json';fs.mkdirSync(root+'/audio',{recursive:true});
const old=fs.existsSync(mfPath)?JSON.parse(fs.readFileSync(mfPath,'utf8')):{};
const mf={};const jobs=[];
U.forEach(u=>u.flow.forEach((s,si)=>{V.sentences(s).forEach((x,i)=>{const txt=(x.label?x.label+"。":"")+V.say(x.t);const f=`${u.id}_${si}_${i}.mp3`;mf[f]=txt;if(old[f]!==txt||!fs.existsSync(root+'/audio/'+f))jobs.push([f,txt])})}));
if(process.argv[2]==='--dry'){console.log(Object.values(mf).join('\n'));process.exit(0)}
(async()=>{let n=0;const N=jobs.length;console.log('jobs',N);
  const work=async()=>{while(jobs.length){const [f,txt]=jobs.shift();
    const q=await (await fetch(`${API}/audio_query?speaker=${SPK}&text=${encodeURIComponent(txt)}`,{method:'POST'})).json();
    q.speedScale=1.0;q.prePhonemeLength=0.05;q.postPhonemeLength=0.1;
    const w=Buffer.from(await (await fetch(`${API}/synthesis?speaker=${SPK}`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(q)})).arrayBuffer());
    const tmp=`/tmp/vv_${process.pid}_${f}.wav`;fs.writeFileSync(tmp,w);
    execFileSync('ffmpeg',['-y','-loglevel','error','-i',tmp,'-ac','1','-ar','24000','-b:a','40k',root+'/audio/'+f]);fs.unlinkSync(tmp);
    if(++n%25===0)console.log(n,'/',N)}};
  await Promise.all([work(),work(),work()]);
  for(const f of fs.readdirSync(root+'/audio'))if(f.endsWith('.mp3')&&!mf[f])fs.unlinkSync(root+'/audio/'+f);
  fs.writeFileSync(mfPath,JSON.stringify(mf,null,0));console.log('done',Object.keys(mf).length);
})();
