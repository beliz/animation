// Smoke test: renderer calls, PNG streaming, alpha video encoding and synchronized sound.
import {MODELS,THEME_DEFAULT,getDuration,render,soundEvents,searchTiming,normalizeParams,browserAperture,chapterGeometry} from './public/animations.js';
import {effect,SOUND_TYPES} from './public/sound.js';
import {deflateSync} from 'node:zlib';
import {spawnSync} from 'node:child_process';
import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
const fakeCtx=new Proxy({measureText:s=>({width:String(s).length*18})},{get(o,p){return p in o?o[p]:(()=>{})},set(o,p,v){o[p]=v;return true}});
for(const m of MODELS){const p=structuredClone(m.defaults);for(const t of [0,.5,getDuration(m.id,p)/2,getDuration(m.id,p)-.05])render(fakeCtx,m.id,p,THEME_DEFAULT,t,1280,720);if(p.sound)assert.ok(soundEvents(m.id,p).length);console.log('Modèle testé :',m.id)}
const search=structuredClone(MODELS.find(m=>m.id==='search').defaults);
const chapterParams=normalizeParams('chapters',{});
assert.equal(chapterParams.chapterActiveColor,'#F18C16');assert.equal(chapterParams.chapterDoneColor,'#00BED0');
const withTitle=chapterGeometry(chapterParams);
chapterParams.showTitle=false;
assert.ok(chapterGeometry(chapterParams).height<withTitle.height);
for(const layout of ['cards','ribbon','minimal']){
  for(const style of ['list','focus']){
    const p={...chapterParams,chapterLayout:layout,chapterStyle:style,showNumbers:false,chapterPanel:true,chapters:Array.from({length:12},(_,i)=>'Chapitre '+(i+1))};
    assert.ok(chapterGeometry(p).bounds.h<=1080);
    for(const t of [0,p.chapterDuration+.1,getDuration('chapters',p)-.1])render(fakeCtx,'chapters',p,THEME_DEFAULT,t,1280,720);
  }
}
for(const id of ['browser','search']){
  const p=normalizeParams(id,{chromeHeight:105,showTab:true,title:'Ancien onglet',cornerRadius:18,strokeWidth:3});
  assert.equal(p.chromeHeight,64);assert.ok(!('showTab' in p));assert.ok(!('title' in p));
  const ap=browserAperture(p);assert.deepEqual(ap.radii,[0,0,15,15]);assert.equal(ap.y,-p.frameHeight/2+64);assert.equal(ap.h,p.frameHeight-64-3);
}
const timing=searchTiming(search);assert.equal(timing.times.length,Array.from(search.query).length);
assert.ok(timing.click>timing.end);assert.equal(soundEvents('search',search).at(-1).type,'click');
search.clickSearch=false;assert.equal(soundEvents('search',search).length,timing.times.length);
for(const type of SOUND_TYPES){const wave=effect(type,.45);assert.ok(wave.length>0&&wave.every(Number.isFinite));assert.ok(wave.some(v=>Math.abs(v)>.05));assert.ok(wave.every(v=>Math.abs(v)<=1))}
const w=1280,h=720;
function crc(buf){let c=0xffffffff;for(let i=0;i<buf.length;i++){c^=buf[i];for(let j=0;j<8;j++)c=(c>>>1)^((c&1)?0xedb88320:0)}return(c^0xffffffff)>>>0}
function chunk(name,data){const header=Buffer.alloc(8);header.writeUInt32BE(data.length);header.write(name,4);const tail=Buffer.alloc(4);tail.writeUInt32BE(crc(Buffer.concat([header.subarray(4),data])));return Buffer.concat([header,data,tail])}
const header=Buffer.alloc(13);header.writeUInt32BE(w);header.writeUInt32BE(h,4);header[8]=8;header[9]=6;
const raw=Buffer.alloc((w*4+1)*h);for(let y=200;y<520;y++)for(let x=350;x<930;x++){const i=y*(w*4+1)+x*4+1;raw[i]=0;raw[i+1]=190;raw[i+2]=208;raw[i+3]=255}
const png=Buffer.concat([Buffer.from([137,80,78,71,13,10,26,10]),chunk('IHDR',header),chunk('IDAT',deflateSync(raw)),chunk('IEND',Buffer.alloc(0))]);
process.env.PORT='4321';await import('./server.mjs');await new Promise(r=>setTimeout(r,300));
let api=async(endpoint,payload)=>{const r=await fetch('http://127.0.0.1:4321/api/'+endpoint,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)}),j=await r.json();assert.ok(r.ok,j.error);return j};
try{
  const logo=await fetch('http://127.0.0.1:4321/google-logo.png');assert.ok(logo.ok);assert.equal(logo.headers.get('content-type'),'image/png');const logoData=Buffer.from(await logo.arrayBuffer());assert.equal(logoData.readUInt32BE(0),0x89504e47);assert.equal(logoData.readUInt32BE(16),544);assert.equal(logoData.readUInt32BE(20),184);
  const stillResponse=await fetch('http://127.0.0.1:4321/api/still?name=test-alpha',{method:'POST',headers:{'Content-Type':'image/png'},body:png});assert.ok(stillResponse.ok,await stillResponse.clone().text());const still=await stillResponse.json();assert.deepEqual(await fs.readFile(still.path),png);await fs.unlink(still.path);console.log('Export PNG alpha vérifié');
  const {id}=await api('start',{name:'test-alpha',format:'mov',width:w,height:h,fps:25,frames:10,events:[{time:0,type:'key',volume:.45},{time:.1,type:'click',volume:.45}]});
  for(let i=0;i<10;i++){const r=await fetch('http://127.0.0.1:4321/api/frame?id='+id+'&index='+i,{method:'POST',headers:{'Content-Type':'image/png'},body:png});assert.ok(r.ok,await r.text())}
  const result=await api('finish',{id});const probe=spawnSync('ffprobe',['-v','error','-show_entries','stream=codec_name,pix_fmt,nb_frames,r_frame_rate','-of','json',result.path],{encoding:'utf8'});assert.equal(probe.status,0,probe.stderr);
  const streams=JSON.parse(probe.stdout).streams;assert.equal(streams[0].codec_name,'prores');assert.match(streams[0].pix_fmt,/yuva/);assert.equal(streams[0].r_frame_rate,'25/1');assert.equal(Number(streams[0].nb_frames),10);assert.ok(streams[1].codec_name.startsWith('pcm'));
  const alpha=spawnSync('ffmpeg',['-hide_banner','-v','error','-i',result.path,'-vf','alphaextract,format=gray','-frames:v','1','-f','rawvideo','-'],{maxBuffer:10e6});assert.equal(alpha.status,0,alpha.stderr.toString());assert.equal(alpha.stdout[0],0);assert.ok(alpha.stdout[300*w+500]>240);
  console.log('Export réel vérifié :',JSON.stringify(streams));await fs.unlink(result.path);
  process.exit(0);
}catch(e){console.error(e);process.exit(1)}
