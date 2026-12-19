import http from 'node:http';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import fs from 'node:fs/promises';
import {createReadStream} from 'node:fs';
import {spawn} from 'node:child_process';
import {randomUUID} from 'node:crypto';
import {mixAudio,SAMPLE_RATE,SOUND_TYPES} from './public/sound.js';

const root=path.dirname(fileURLToPath(import.meta.url)),pub=path.join(root,'public'),exportsDir=path.join(root,'exports'),port=Number(process.env.PORT||4317),host='127.0.0.1';
await fs.mkdir(exportsDir,{recursive:true});
const jobs=new Map(),types={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.mov':'video/quicktime','.mp4':'video/mp4','.webm':'video/webm','.png':'image/png'};
const json=(res,status,data)=>{if(res.headersSent||res.destroyed)return;res.writeHead(status,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store'});res.end(JSON.stringify(data))};
const safeName=s=>String(s||'animation').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-zA-Z0-9_-]+/g,'-').replace(/^-+|-+$/g,'').slice(0,90)||'animation';
async function body(req,limit){let length=0,chunks=[];for await(const chunk of req){length+=chunk.length;if(length>limit)throw Error('Requête trop volumineuse.');chunks.push(chunk)}return Buffer.concat(chunks)}
const readJSON=async req=>JSON.parse((await body(req,2e6)).toString('utf8'));
function wav(samples){const b=Buffer.alloc(44+samples.length*2);b.write('RIFF',0);b.writeUInt32LE(b.length-8,4);b.write('WAVEfmt ',8);b.writeUInt32LE(16,16);b.writeUInt16LE(1,20);b.writeUInt16LE(1,22);b.writeUInt32LE(SAMPLE_RATE,24);b.writeUInt32LE(SAMPLE_RATE*2,28);b.writeUInt16LE(2,32);b.writeUInt16LE(16,34);b.write('data',36);b.writeUInt32LE(samples.length*2,40);for(let i=0;i<samples.length;i++)b.writeInt16LE(Math.round(Math.min(1,Math.max(-1,samples[i]))*32767),44+i*2);return b}
const cleanup=async job=>{await Promise.all([fs.rm(job.audioPath,{force:true}),fs.rm(job.partial,{force:true})]).catch(()=>{});jobs.delete(job.id)};
async function start(d){
  if(jobs.size>=1)throw Error('Un rendu est déjà en cours.');
  const {format,width,height,fps,frames}=d;
  if(!['mov','mp4','webm'].includes(format)||![1280,1920,3840].includes(width)||height!==width*9/16||![24,25,30,50,60].includes(fps)||!Number.isInteger(frames)||frames<1||frames>18000)throw Error('Paramètres de rendu invalides.');
  const id=randomUUID(),stem=safeName(d.name),stamp=new Date().toISOString().replace(/[:.]/g,'-').replace('T','_').slice(0,19),filename=stem+'_'+stamp+'_'+id.slice(0,5)+'.'+format,final=path.join(exportsDir,filename),partial=path.join(exportsDir,'.'+id+'.partial.'+format),audioPath=path.join(exportsDir,'.'+id+'.wav');
  const events=Array.isArray(d.events)?d.events.slice(0,500).filter(e=>Number.isFinite(e.time)&&e.time>=0&&e.time<frames/fps&&SOUND_TYPES.includes(e.type)&&Number.isFinite(e.volume)).map(e=>({...e,volume:Math.min(1,Math.max(0,e.volume))})):[];
  if(events.length)await fs.writeFile(audioPath,wav(mixAudio(events,frames/fps)));
  const args=['-hide_banner','-loglevel','error','-y','-f','image2pipe','-framerate',String(fps),'-vcodec','png','-i','pipe:0'];
  if(events.length)args.push('-i',audioPath);
  args.push('-map','0:v:0');if(events.length)args.push('-map','1:a:0');
  if(format==='mov')args.push('-c:v','prores_ks','-profile:v','4','-pix_fmt','yuva444p10le','-alpha_bits','16','-vendor','apl0','-c:a','pcm_s16le');
  else if(format==='mp4')args.push('-c:v','libx264','-preset','fast','-crf','17','-pix_fmt','yuv420p','-c:a','aac','-b:a','192k','-movflags','+faststart');
  else args.push('-c:v','libvpx-vp9','-pix_fmt','yuva420p','-auto-alt-ref','0','-crf','18','-b:v','0','-deadline','good','-cpu-used','4','-c:a','libopus');
  if(!events.length)args.push('-an');args.push('-frames:v',String(frames),partial);
  const ff=spawn('ffmpeg',args,{stdio:['pipe','ignore','pipe'],windowsHide:true});
  const job={id,ff,filename,final,partial,audioPath,frames,count:0,err:'',closed:false,cancelled:false,receiving:false};
  jobs.set(id,job);
  ff.stderr.on('data',c=>{job.err=(job.err+c.toString()).slice(-8000)});
  ff.stdin.on('error',e=>{job.err+='\n'+e.message});
  job.done=new Promise(resolve=>{
    ff.once('error',e=>{job.err+='\n'+e.message;job.closed=true;resolve(-1)});
    ff.once('close',code=>{job.closed=true;resolve(code)});
  });
  return{id};
}
async function cancel(job){if(!job)return;job.cancelled=true;if(!job.closed){job.ff.stdin.destroy();job.ff.kill();await job.done}await cleanup(job)}
function findJob(id){const j=jobs.get(id);if(!j)throw Error('Rendu introuvable.');return j}
const server=http.createServer(async(req,res)=>{
  try{
    const url=new URL(req.url,'http://127.0.0.1:'+port);if(!['127.0.0.1:'+port,'localhost:'+port].includes(req.headers.host)||req.headers.origin&&!['http://127.0.0.1:'+port,'http://localhost:'+port].includes(req.headers.origin)){json(res,403,{error:'Accès local uniquement'});return}
    if(req.method==='POST'&&url.pathname==='/api/start'){json(res,200,await start(await readJSON(req)));return}
    if(req.method==='POST'&&url.pathname==='/api/still'){
      const png=await body(req,70*1024*1024);
      if(png.length<33||png.readUInt32BE(0)!==0x89504e47||png.readUInt32BE(4)!==0x0d0a1a0a||png.toString('ascii',12,16)!=='IHDR')throw Error('Image PNG invalide.');
      const width=png.readUInt32BE(16),height=png.readUInt32BE(20);
      if(![1280,1920,3840].includes(width)||height!==width*9/16)throw Error('Résolution non autorisée.');
      const filename=safeName(url.searchParams.get('name'))+'_'+randomUUID().slice(0,8)+'.png',final=path.join(exportsDir,filename);
      await fs.writeFile(final,png,{flag:'wx'});json(res,200,{filename,path:final,bytes:png.length,url:'/exports/'+encodeURIComponent(filename)});return;
    }
    if(req.method==='POST'&&url.pathname==='/api/frame'){
      const job=findJob(url.searchParams.get('id')),i=Number(url.searchParams.get('index'));
      if(job.closed||job.cancelled)throw Error(job.err||'FFmpeg a arrêté le rendu. Vérifie son installation.');
      if(job.receiving||i!==job.count||i>=job.frames)throw Error('Ordre des images invalide.');
      job.receiving=true;
      try{const png=await body(req,70*1024*1024);if(png.length<24||png.readUInt32BE(0)!==0x89504e47||png.readUInt32BE(4)!==0x0d0a1a0a)throw Error('Image PNG invalide.');
        await new Promise((ok,no)=>job.ff.stdin.write(png,e=>e?no(e):ok()));job.count++;json(res,200,{received:job.count})
      }finally{job.receiving=false}return
    }
    if(req.method==='POST'&&url.pathname==='/api/finish'){
      const job=findJob((await readJSON(req)).id);if(job.count!==job.frames)throw Error('Le rendu ne contient pas toutes les images.');
      job.ff.stdin.end();const code=await job.done;if(code!==0||job.cancelled){const err=job.err||'FFmpeg a interrompu le rendu.';await cleanup(job);throw Error(err)}
      await fs.rename(job.partial,job.final);await cleanup(job);const stat=await fs.stat(job.final);
      json(res,200,{filename:job.filename,path:job.final,bytes:stat.size,url:'/exports/'+encodeURIComponent(job.filename)});return
    }
    if(req.method==='POST'&&url.pathname==='/api/cancel'){const d=await readJSON(req);await cancel(jobs.get(d.id));json(res,200,{ok:true});return}
    if(req.method==='GET'){
      let file;
      if(url.pathname.startsWith('/exports/')){const name=decodeURIComponent(url.pathname.slice(9));if(path.basename(name)!==name||name.startsWith('.')||!['.mov','.mp4','.webm','.png'].includes(path.extname(name)))throw Error('Fichier invalide.');file=path.join(exportsDir,name)}
      else{const name=url.pathname==='/'?'index.html':decodeURIComponent(url.pathname.slice(1));if(!['index.html','styles.css','app.js','animations.js','sound.js','google-logo.png'].includes(name)){json(res,404,{error:'Introuvable'});return}file=path.join(pub,name)}
      try{const stat=await fs.stat(file);res.writeHead(200,{'Content-Type':types[path.extname(file)]||'application/octet-stream','Content-Length':stat.size,'Cache-Control':'no-store',...(url.pathname.startsWith('/exports/')?{'Content-Disposition':'attachment; filename="'+path.basename(file)+'"'}:{})});createReadStream(file).pipe(res)}catch{json(res,404,{error:'Fichier introuvable'})}return
    }
    json(res,404,{error:'Route introuvable'})
  }catch(e){if(!res.headersSent)json(res,400,{error:String(e.message||e)});else res.end()}
});
server.on('error',e=>{console.error(e.message);process.exitCode=1});
server.listen(port,host,()=>{console.log('Pingouin Motion Studio : http://'+host+':'+port);if(process.argv.includes('--open')&&process.platform==='win32')spawn('explorer.exe',['http://'+host+':'+port],{windowsHide:true,detached:true,stdio:'ignore'}).unref()});
process.on('SIGINT',async()=>{await Promise.all([...jobs.values()].map(cancel));server.close(()=>process.exit())});
