/* アーティファクト用に、単元ごとの音声を1ファイル（packs/audio/NHxx.pack.json）にまとめる。
   アーティファクトはファイル数に上限があるため。GitHub（gamba_seito など）では使わない。
   使い方: node tools/pack-audio.js */
const fs=require("fs"),path=require("path");
const src=path.join(__dirname,"..","audio"),out=path.join(__dirname,"..","packs","audio");
fs.mkdirSync(out,{recursive:true});
const by={};
for(const f of fs.readdirSync(src).filter(f=>f.endsWith(".mp3"))){const id=f.split("_")[0];(by[id]=by[id]||{})[f]=fs.readFileSync(path.join(src,f)).toString("base64")}
for(const id in by){fs.writeFileSync(path.join(out,id+".pack.json"),JSON.stringify(by[id]));console.log(id,Object.keys(by[id]).length)}
