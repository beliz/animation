// Every model is a deterministic function of parameters and time (in seconds).
// New models can be added here without changing the recorder or timeline.
export const COLORS = [
  {name:'Bleu #1',hex:'#00BED0'},{name:'Orange #1',hex:'#F18C16'},{name:'Rouge #1',hex:'#DF0404'},
  {name:'Vert #1',hex:'#8BD608'},{name:'Violet #1',hex:'#4834D4'},{name:'Rose #1',hex:'#E056FD'},
  {name:'Jaune #1',hex:'#F9CA24'},{name:'Bleu #2',hex:'#2E86DE'},{name:'Vert #2',hex:'#10AC84'}
];
export const THEME_DEFAULT = {palette:COLORS.map(c=>c.hex),font:'handwriting',fontData:null,fontName:''};
export const W=1920,H=1080;
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v));
export const ease=t=>1-Math.pow(1-clamp(t),3);
const smooth=t=>{t=clamp(t);return t*t*(3-2*t)};
const back=t=>{t=clamp(t)-1;return 1+2.35*t*t*t+1.35*t*t};
const lerp=(a,b,t)=>a+(b-a)*t;
const color=(p,theme)=>theme.palette[p.color]||theme.palette[0];
const base=(extra={})=>({x:960,y:540,scale:1,rotation:0,color:0,ink:'#F1FAFF',background:'transparent',backgroundColor:'#101820',duration:8,entry:0.6,exit:0.35,sound:true,soundType:'auto',soundVolume:0.45,...extra});
const dataExamples=[{label:'Réseau',value:0.25},{label:'Solaire',value:0.08},{label:'Solaire + batterie',value:0.15}];
export const MODELS=[
  {id:'chart',name:'Graphique',category:'Données',description:'Barres, courbes et anneau',defaults:base({title:'Coût du kWh',subtitle:'',chartType:'bars',unit:'€',data:dataExamples,multiColor:true,showValues:true,showGrid:true,stagger:0.38,decimals:2}),bounds:p=>({w:1420,h:850}),sound:'tick'},
  {id:'comments',name:'Commentaires YouTube',category:'Réseaux sociaux',description:'Apparitions dispersées',defaults:base({comments:[{author:'@Marie',text:'Merci pour cette explication, je comprends enfin !',avatar:'',image:''},{author:'@Tom',text:'Est-ce que ça vaut encore le coup avec une batterie ?',avatar:'',image:''},{author:'@Alex',text:'Super intéressant, surtout les chiffres !',avatar:'',image:''}],seed:47,spacing:0.9,cardWidth:640,layout:'scatter',cardStyle:'dark',showAuthor:true,duration:7,entry:0.43}),bounds:p=>({w:1680,h:860}),sound:'pop'},
  {id:'circle',name:'Entourage',category:'Annotations',description:'Ellipse ou rectangle dessiné',defaults:base({width:570,height:325,thickness:10,shape:'ellipse',roughness:0.45,duration:3,entry:0.65}),bounds:p=>({w:p.width+60,h:p.height+60}),sound:'marker'},
  {id:'arrow',name:'Flèche',category:'Annotations',description:'Droite ou courbe manuscrite',defaults:base({width:540,height:130,thickness:10,curvature:0.55,duration:3,entry:0.6}),bounds:p=>({w:p.width+95,h:Math.max(p.height+125,200)}),sound:'whoosh'},
  {id:'underline',name:'Souligné',category:'Annotations',description:'Trait ou double trait',defaults:base({width:590,height:32,thickness:10,roughness:0.5,double:false,duration:3,entry:0.52}),bounds:p=>({w:p.width+60,h:140}),sound:'marker'},
  {id:'chapters',name:'Sommaire animé',category:'Habillage',description:'Cartes et progression par chapitre',defaults:base({title:'Au programme',showTitle:true,chapters:['Les panneaux','L’onduleur','La batterie','Les résultats'],chapterDuration:3.2,chapterStyle:'list',chapterLayout:'cards',showNumbers:true,showCheck:true,chapterActiveColor:'#F18C16',chapterDoneColor:'#00BED0',chapterPendingColor:'#9AADB9',chapterCardColor:'#F5F8FA',chapterTextColor:'#172F3A',chapterCardOpacity:1,chapterPanel:false,chapterPanelColor:'#122530',chapterPanelOpacity:.88,chapterShadow:true,chapterTypography:'modern',chapterWidth:1270,chapterRowHeight:116,entry:0.5,exit:0.25}),bounds:p=>chapterGeometry(p).bounds,sound:'tick'},
  {id:'player',name:'Lecteur vidéo',category:'Habillage',description:'Mockup player · zone transparente',defaults:base({title:'Comment fonctionne le solaire ?',channel:'Comme un pingouin dans le désert',duration:8,videoImage:'',playerProgress:32,animateProgress:false,progressEnd:56,videoTime:'04:12 / 13:06',showControls:true,showTitle:true,frameColor:'#17242D',frameWidth:1450,frameHeight:810,entry:0.5}),bounds:p=>({w:p.frameWidth+36,h:p.frameHeight+110}),sound:'whoosh'},
  {id:'browser',name:'Cadre de navigateur',category:'Habillage',description:'Fenêtre transparente · PNG ou vidéo',defaults:base({address:'www.comme-un-pingouin-dans-le-desert.fr',frameWidth:1580,frameHeight:875,chromeHeight:64,frameColor:'#17242D',addressColor:'#263946',strokeColor:'#53717E',insideMode:'transparent',insideColor:'#00FF00',insideOpacity:1,frameOpacity:1,showAddress:true,showNav:true,cornerRadius:18,strokeWidth:3,entry:0,exit:0,duration:12,sound:false}),bounds:p=>({w:p.frameWidth+12,h:p.frameHeight+12}),sound:'whoosh'},
  {id:'search',name:'Recherche Google',category:'Web',description:'Saisie progressive et clic optionnel',defaults:base({query:'Est-ce rentable d’installer des panneaux solaires ?',address:'google.com',frameWidth:1560,frameHeight:855,chromeHeight:64,frameColor:'#17242D',addressColor:'#263946',strokeColor:'#53717E',pageColor:'#F7F9FA',searchInk:'#19242D',showBrowser:true,showAddress:true,showNav:true,cornerRadius:18,strokeWidth:3,frameOpacity:1,typingSpeed:16,typingDelay:.45,clickSearch:true,clickDelay:.48,typingSound:true,buttonLabel:'Rechercher',duration:7,entry:.45,exit:.3}),bounds:p=>({w:p.frameWidth+12,h:p.frameHeight+12}),sound:'click'},
];
export const clone=p=>JSON.parse(JSON.stringify(p));
export const getModel=id=>MODELS.find(m=>m.id===id)||MODELS[0];
export function normalizeParams(id,saved={}){
  const p={...clone(getModel(id).defaults),...clone(saved)};
  if(id==='browser'||id==='search'){
    delete p.showTab;delete p.title;
    p.chromeHeight=compactChromeHeight(p);
  }
  return p;
}
function compactChromeHeight(p){
  const h=Number(p.chromeHeight);
  return Number.isFinite(h)&&h<=86?clamp(h,52,86):64;
}
export const getDuration=(id,p)=>{
  const requested=Math.max(0.2,Number(p.duration)||3);
  if(id==='chapters')return Math.max(1,p.chapters.length)*Math.max(0.5,Number(p.chapterDuration)||3.2);
  if(id==='comments')return Math.max(requested,(p.comments.length-1)*p.spacing+p.entry+1.6+p.exit);
  if(id==='chart')return Math.max(requested,(p.data.length-1)*p.stagger+p.entry+1.1+p.exit);
  if(id==='search'){const timing=searchTiming(p);return Math.max(requested,(p.clickSearch?timing.click:timing.end)+.85+p.exit)}
  return requested;
};
export function searchTiming(p){
  const chars=Array.from(String(p.query||'')),speed=Math.max(1,Number(p.typingSpeed)||16),start=Math.max(0,Number(p.entry)||0)+Math.max(0,Number(p.typingDelay)||0),times=[];
  let at=start;
  for(let i=0;i<chars.length;i++){at+=(.75+.50*((i*17+3)%11)/10)/speed;times.push(at)}
  const end=times.at(-1)??start;
  return {chars,times,start,end,click:end+Math.max(.15,Number(p.clickDelay)||.48)}
}
export function fontFamily(theme,role='title'){
  if(role==='body')return '"Segoe UI", Arial, sans-serif';
  return theme.font==='custom'&&theme.fontData?'"PingouinCustom", "Segoe Print", cursive':
    theme.font==='modern'?'"Segoe UI", Arial, sans-serif':
    theme.font==='technical'?'"Consolas", monospace':'"Segoe Print", "Comic Sans MS", cursive';
}
const font=(ctx,theme,size,weight=500,role='title')=>{ctx.font=weight+' '+size+'px '+fontFamily(theme,role);ctx.textBaseline='middle'};
function line(ctx,x1,y1,x2,y2,stroke,width=2){ctx.strokeStyle=stroke;ctx.lineWidth=width;ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.stroke()}
function round(ctx,x,y,w,h,r=12,fill=null,stroke=null,sw=1){ctx.beginPath();ctx.roundRect(x,y,w,h,r);if(fill){ctx.fillStyle=fill;ctx.fill()}if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=sw;ctx.stroke()}}
function txt(ctx,s,x,y,theme,size,fill,weight=500,align='left',role='title',max){font(ctx,theme,size,weight,role);ctx.textAlign=align;ctx.fillStyle=fill;if(max)ctx.fillText(String(s),x,y,max);else ctx.fillText(String(s),x,y)}
function wrap(ctx,s,max,limit=5){let lines=[],cur='';for(const word of String(s).split(/\s+/)){const n=cur?cur+' '+word:word;if(ctx.measureText(n).width>max&&cur){lines.push(cur);cur=word}else cur=n}if(cur)lines.push(cur);if(lines.length>limit){lines=lines.slice(0,limit);lines[limit-1]=lines[limit-1].replace(/\s*$/,'')+'…'}return lines}
function fitText(ctx,s,x,y,theme,size,fill,weight,align,max,role='title'){font(ctx,theme,size,weight,role);while(ctx.measureText(String(s)).width>max&&size>17){size-=1;font(ctx,theme,size,weight,role)}txt(ctx,s,x,y,theme,size,fill,weight,align,role,max)}
function withAlpha(ctx,a,fn){ctx.save();ctx.globalAlpha*=clamp(a);fn();ctx.restore()}
function rand(seed){let s=seed|0;return ()=>{s=(Math.imul(s,1664525)+1013904223)|0;return (s>>>0)/4294967296}}
function pathPartial(ctx,points,p,stroke,width){p=clamp(p);if(p<=0||points.length<2)return;const lens=[],total=points.slice(1).reduce((a,v,i)=>{const l=Math.hypot(v[0]-points[i][0],v[1]-points[i][1]);lens.push(l);return a+l},0);let remaining=total*p;ctx.beginPath();ctx.moveTo(...points[0]);for(let i=1;i<points.length;i++){if(remaining>=lens[i-1]){ctx.lineTo(...points[i]);remaining-=lens[i-1]}else{const r=lens[i-1]?remaining/lens[i-1]:0;ctx.lineTo(lerp(points[i-1][0],points[i][0],r),lerp(points[i-1][1],points[i][1],r));break}}ctx.lineCap='round';ctx.lineJoin='round';ctx.strokeStyle=stroke;ctx.lineWidth=width;ctx.stroke()}
function blueprint(ctx){ctx.fillStyle='#174B68';ctx.fillRect(0,0,W,H);for(let x=0;x<=W;x+=40)line(ctx,x,0,x,H,x%200===0?'#73B5D533':'#73B5D512',x%200===0?2:1);for(let y=0;y<=H;y+=40)line(ctx,0,y,W,y,y%200===0?'#73B5D533':'#73B5D512',y%200===0?2:1);ctx.strokeStyle='#B9DDE460';ctx.lineWidth=2;ctx.strokeRect(54,48,W-108,H-96);for(const x of [65,W-65])for(const y of [59,H-59]){line(ctx,x-16,y,x+16,y,'#b9dde4aa',2);line(ctx,x,y-16,x,y+16,'#b9dde4aa',2)}}
function envelope(t,d,p){return Math.min(p.entry>0?ease(t/Math.min(.4,Math.max(.05,p.entry))):1,p.exit>0?smooth((d-t)/p.exit):1)}
function chart(ctx,p,theme,t,d){
  const rows=p.data.filter(r=>r.label.trim()!==''&&Number.isFinite(Number(r.value))).slice(0,20);if(!rows.length)return;
  const colors=rows.map((r,i)=>p.multiColor?theme.palette[(p.color+i)%theme.palette.length]:color(p,theme)),ink=p.ink;
  const a=ease(t/Math.max(.06,p.entry)),left=-630,right=650,top=-210,bottom=260;const labelY=314,titleY=-348;
  const values=rows.map(r=>Number(r.value)),n=rows.length,format=v=>Number(v).toLocaleString('fr-FR',{minimumFractionDigits:p.decimals,maximumFractionDigits:p.decimals})+(p.unit?' '+p.unit:'');
  withAlpha(ctx,a,()=>{fitText(ctx,p.title,-630,titleY,theme,59,ink,700,'left',1280);if(p.subtitle)txt(ctx,p.subtitle,-625,-281,theme,27,ink,400,'left','body',1280)});
  if(p.chartType==='donut'){
    const total=values.reduce((s,v)=>s+Math.max(0,v),0)||1;let angle=-Math.PI/2;const radius=218,cx=-270,cy=65;
    for(let i=0;i<n;i++){const share=Math.max(0,values[i])/total,arc=share*2*Math.PI,q=ease((t-i*p.stagger)/p.entry);if(arc&&q){ctx.beginPath();ctx.arc(cx,cy,radius,angle,angle+arc*q);ctx.strokeStyle=colors[i];ctx.lineWidth=89;ctx.lineCap='butt';ctx.stroke()}angle+=arc;withAlpha(ctx,q,()=>{round(ctx,92,-168+i*72,15,37,5,colors[i]);fitText(ctx,rows[i].label,126,-148+i*72,theme,28,ink,550,'left',320,'body');if(p.showValues)txt(ctx,format(values[i]),645,-148+i*72,theme,31,ink,650,'right','body')})}
    withAlpha(ctx,a,()=>{txt(ctx,'TOTAL',cx,cy-26,theme,22,ink,400,'center','body');txt(ctx,format(total),cx,cy+21,theme,43,ink,700,'center','body')});return;
  }
  const lo=Math.min(0,...values),hi=Math.max(0,...values),span=hi-lo||1;
  const raw=span/4,ex=Math.pow(10,Math.floor(Math.log10(raw))),nice=[1,2,2.5,5,10].find(v=>v*ex>=raw)||10;
  const step=nice*ex,min=Math.floor(lo/step)*step,max=Math.ceil((hi===lo?hi+1:hi)/step)*step;
  const y=v=>bottom-(v-min)/(max-min)*(bottom-top),baseY=y(0);
  withAlpha(ctx,a,()=>{for(let v=min,iterations=0;v<=max+step/100&&iterations<10;v+=step,iterations++){const yy=y(v);if(p.showGrid)line(ctx,left,yy,right,yy,ink+'30',2);txt(ctx,Number(v.toFixed(5)).toLocaleString('fr-FR'),left-25,yy,theme,25,ink,450,'right','body')}line(ctx,left,top,left,bottom,ink+'c0',3);line(ctx,left,baseY,right,baseY,ink+'c0',3)});
  const gap=(right-left)/n,barW=Math.min(225,gap*.59);
  if(p.chartType==='line'){
    const points=rows.map((r,i)=>[left+gap*(i+.5),y(values[i])]);pathPartial(ctx,points,ease((t-p.entry*.4)/Math.max(.15,p.entry+(n-1)*p.stagger)),color(p,theme),9);
    for(let i=0;i<n;i++){const q=ease((t-i*p.stagger)/Math.max(.2,p.entry));withAlpha(ctx,q,()=>{const [xx,yy]=points[i];ctx.fillStyle=colors[i];ctx.beginPath();ctx.arc(xx,yy,9,0,Math.PI*2);ctx.fill();if(p.showValues)txt(ctx,format(values[i]),xx,yy-39,theme,31,ink,650,'center','body');fitText(ctx,rows[i].label,xx,labelY,theme,28,ink,500,'center',Math.max(40,gap-14),'body')})}return;
  }
  for(let i=0;i<n;i++){
    const q=ease((t-i*p.stagger)/Math.max(.1,p.entry)),xx=left+gap*(i+.5),yy=lerp(baseY,y(values[i]),q),hh=Math.abs(yy-baseY);
    if(hh>1)round(ctx,xx-barW/2,Math.min(baseY,yy),barW,hh,Math.min(10,hh/2),colors[i]);
    withAlpha(ctx,q,()=>{if(p.showValues)txt(ctx,format(values[i]*q),xx,yy+(values[i]>=0?-38:38),theme,34,ink,700,'center','body');fitText(ctx,rows[i].label,xx,labelY,theme,29,ink,550,'center',Math.max(45,gap-8),'body')});
  }
}
const cachedImages=new Map();
export function registerImage(url){if(!url)return Promise.resolve(null);if(cachedImages.has(url))return cachedImages.get(url).promise;const image=new Image();const promise=new Promise(resolve=>{image.onload=()=>resolve(image);image.onerror=()=>resolve(null)});cachedImages.set(url,{image,promise});image.src=url;return promise}
function imageOf(url){const i=cachedImages.get(url)?.image;return i?.complete&&i.naturalWidth?i:null}
function drawContain(ctx,img,x,y,w,h){const s=Math.min(w/img.naturalWidth,h/img.naturalHeight);ctx.drawImage(img,x+(w-img.naturalWidth*s)/2,y+(h-img.naturalHeight*s)/2,img.naturalWidth*s,img.naturalHeight*s)}
const GOOGLE_LOGO='/google-logo.png';
export async function preload(p){await Promise.all([registerImage(GOOGLE_LOGO),registerImage(p.videoImage),...(p.comments||[]).flatMap(c=>[registerImage(c.avatar),registerImage(c.image)])])}
function commentPositions(p,n){
  const r=rand(Number(p.seed)||1),maxW=Math.min(p.cardWidth,995),cols=2,used=[];let grid=[[-1,-1],[1,.3],[-.65,1],[1,-.8],[.45,1],[-1,.1]];
  // Shuffle fixed lanes to create natural scattered placement without changing between frames.
  for(let i=grid.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[grid[i],grid[j]]=[grid[j],grid[i]]}
  return Array.from({length:n},(_,i)=>{if(p.layout==='stack')return {x:0,y:clamp((i%4-1.5)*196,-310,310),rot:0};const g=grid[i%grid.length];return{x:g[0]*(840-maxW/2-30),y:g[1]*310+(r()-.5)*36,rot:(r()-.5)*0.07}})
}
function comments(ctx,p,theme,t,d){
  const cs=p.comments.slice(0,30),positions=commentPositions(p,cs.length),w=Number(p.cardWidth),ink=p.cardStyle==='light'?'#17232B':'#F3F7FA',bg=p.cardStyle==='light'?'#FCFDFF':'#18252D',border=p.cardStyle==='light'?'#D8E5E8':'#3A6674';
  cs.forEach((c,i)=>{let time=t-i*p.spacing;if(time<0)return;const q=back(time/Math.max(.12,p.entry)),pos=positions[i];ctx.save();ctx.globalAlpha*=ease(time/.16);ctx.translate(pos.x,pos.y+24*(1-clamp(q)));ctx.rotate(pos.rot);ctx.scale(q,q);
    const shot=imageOf(c.image);if(shot){const h=Math.min(295,w*shot.naturalHeight/shot.naturalWidth);ctx.shadowBlur=22;ctx.shadowColor='#08162180';round(ctx,-w/2,-h/2,w,h,12,bg);ctx.shadowBlur=0;ctx.save();ctx.beginPath();ctx.roundRect(-w/2,-h/2,w,h,12);ctx.clip();drawContain(ctx,shot,-w/2,-h/2,w,h);ctx.restore();ctx.restore();return}
    font(ctx,theme,28,400,'body');const lines=wrap(ctx,c.text,w-124,4),h=Math.max(146,92+lines.length*36);ctx.shadowColor='#09152099';ctx.shadowBlur=26;ctx.shadowOffsetY=8;round(ctx,-w/2,-h/2,w,h,14,bg,border,2);ctx.shadowBlur=0;ctx.shadowOffsetY=0;
    const ax=-w/2+45,ay=-h/2+44,av=imageOf(c.avatar);ctx.fillStyle=theme.palette[(i+p.color)%theme.palette.length];ctx.beginPath();ctx.arc(ax,ay,26,0,Math.PI*2);ctx.fill();if(av){ctx.save();ctx.beginPath();ctx.arc(ax,ay,26,0,Math.PI*2);ctx.clip();ctx.drawImage(av,ax-26,ay-26,52,52);ctx.restore()}else txt(ctx,(c.author||'?').replace(/^@/,'').slice(0,1).toUpperCase(),ax,ay,theme,26,'#10252E',700,'center','body');
    let yy=-h/2+36;if(p.showAuthor){fitText(ctx,c.author||'Commentaire',-w/2+86,yy,theme,23,p.cardStyle==='light'?'#526878':'#86D7E0',650,'left',w-130,'body');yy+=38}
    lines.forEach((line,i)=>txt(ctx,line,-w/2+86,yy+i*36,theme,28,ink,400,'left','body',w-112));round(ctx,w/2-44,-h/2+16,27,17,5,'#DF0404');ctx.fillStyle='#fff';ctx.beginPath();ctx.moveTo(w/2-34,-h/2+20);ctx.lineTo(w/2-34,-h/2+29);ctx.lineTo(w/2-26,-h/2+24.5);ctx.closePath();ctx.fill();ctx.restore()
  })
}
function circle(ctx,p,theme,t){const q=ease(t/Math.max(.08,p.entry)),points=[],n=145,rough=p.roughness*8;for(let i=0;i<=n;i++){const a=i/n*Math.PI*2;if(p.shape==='rectangle'){const co=Math.cos(a),si=Math.sin(a),s=Math.max(Math.abs(co),Math.abs(si)),x=co/s*p.width/2,y=si/s*p.height/2;points.push([x+rough*Math.sin(i*.22),y+rough*Math.cos(i*.32)])}else{points.push([Math.cos(a-Math.PI/2)*(p.width/2+rough*Math.sin(a*7)),Math.sin(a-Math.PI/2)*(p.height/2+rough*Math.cos(a*5))])}}pathPartial(ctx,points,q,color(p,theme),p.thickness)}
function arrow(ctx,p,theme,t){const q=ease(t/Math.max(.08,p.entry)),points=[];for(let i=0;i<=100;i++){const u=i/100;points.push([lerp(-p.width/2,p.width/2,u),lerp(p.height/2,-p.height/2,u)-Math.sin(u*Math.PI)*p.curvature*100])}const main=clamp(q/.8);pathPartial(ctx,points,main,color(p,theme),p.thickness);if(q>.8){const a=points.at(-1),b=points.at(-2),angle=Math.atan2(a[1]-b[1],a[0]-b[0]),length=Math.max(40,p.thickness*4.5),z=clamp((q-.8)/.2);for(const s of [-1,1])pathPartial(ctx,[a,[a[0]-length*Math.cos(angle+s*.54),a[1]-length*Math.sin(angle+s*.54)]],z,color(p,theme),p.thickness)}}
function underline(ctx,p,theme,t){const q=ease(t/Math.max(.08,p.entry)),points=[];for(let i=0;i<=75;i++){const u=i/75;points.push([lerp(-p.width/2,p.width/2,u),Math.sin(u*11)*p.roughness*6+Math.sin(u*Math.PI)*p.height*.4])}pathPartial(ctx,points,p.double?clamp(q*1.5):q,color(p,theme),p.thickness);if(p.double&&q>.66)pathPartial(ctx,points.map(([x,y])=>[x*.99,y+22]),(q-.66)/.34,color(p,theme),p.thickness*.74)}
export function chapterGeometry(p){
  const n=Math.max(1,p.chapters.length),focus=p.chapterStyle==='focus',showTitle=p.showTitle!==false&&Boolean(String(p.title??'').trim()),w=clamp(Number(p.chapterWidth)||1270,700,1600),count=focus?1:n,gap=count>=9?9:count>=6?12:18,titleH=showTitle?94:0;
  const rowH=focus?Math.max(134,Number(p.chapterRowHeight)||116):Math.min(Number(p.chapterRowHeight)||116,(850-titleH-(count-1)*gap)/count);
  const rowsH=rowH*count+(count-1)*gap,height=titleH+rowsH,top=-height/2;
  return {w,n,focus,showTitle,gap,rowH,titleH,rowsH,height,top,firstY:top+titleH+rowH/2,bounds:{w:w+84,h:height+84}};
}
function badgeInk(hex){
  const h=hex.replace('#','');if(h.length!==6)return '#FFFFFF';
  const [r,g,b]=[0,2,4].map(i=>parseInt(h.slice(i,i+2),16)/255);
  return .2126*r+.7152*g+.0722*b>.56?'#142A35':'#FFFFFF';
}
function chapterCard(ctx,p,theme,{x,y,w,h,active,done,i,checkProgress,entryProgress,total}){
  const layout=p.chapterLayout||'cards',accent=active?p.chapterActiveColor:done?p.chapterDoneColor:p.chapterPendingColor,ink=p.chapterTextColor,badgeColor=badgeInk(accent),badgeSize=Math.min(h*.70,76),rad=layout==='minimal'?h/2:Math.min(20,h*.20),pad=Math.min(20,h*.18),bx=x+pad,cy=y+h/2;
  const showBadge=p.showNumbers||p.showCheck;
  ctx.save();
  // Shadow belongs to the individual card, not the transparent outer canvas.
  if(p.chapterShadow&&layout!=='minimal'){ctx.shadowColor='#0816213B';ctx.shadowBlur=18;ctx.shadowOffsetY=7}
  withAlpha(ctx,p.chapterCardOpacity,()=>round(ctx,x,y,w,h,rad,p.chapterCardColor));
  ctx.shadowBlur=0;ctx.shadowOffsetY=0;
  // Active state has a crisp accent border and a small animated right-side marker.
  if(active)round(ctx,x,y,w,h,rad,null,accent,3.5);
  if(layout==='ribbon'&&showBadge){
    const tagW=Math.min(126,h*1.14);
    ctx.save();ctx.beginPath();ctx.roundRect(x,y,w,h,rad);ctx.clip();
    ctx.fillStyle=accent;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+tagW,y);ctx.lineTo(x+tagW+21,cy);ctx.lineTo(x+tagW,y+h);ctx.lineTo(x,y+h);ctx.closePath();ctx.fill();
    ctx.restore();
    if(done&&p.showCheck)pathPartial(ctx,[[x+tagW*.33,cy],[x+tagW*.46,cy+h*.12],[x+tagW*.73,cy-h*.16]],checkProgress,badgeColor,Math.max(3,h*.055));
    else if(p.showNumbers)txt(ctx,String(i+1).padStart(2,'0'),x+tagW*.52,cy,theme,Math.min(44,h*.40),badgeColor,750,'center','body');
    else {ctx.fillStyle=badgeColor;ctx.beginPath();ctx.arc(x+tagW*.52,cy,Math.max(3,h*.06),0,Math.PI*2);ctx.fill()}
    const tx=x+tagW+46;fitText(ctx,p.chapters[i]||'Chapitre',tx,cy,theme,Math.min(51,h*.44),ink,active?700:550,'left',w-(tx-x)-64,p.chapterTypography==='handwriting'?'title':'body');
  }else{
    if(layout==='cards'){
      const markerDistance=Math.min(14,h*.12);
      round(ctx,x+markerDistance,y+markerDistance,Math.max(5,h*.055),h-2*markerDistance,3,accent);
    }
    let tx=x+Math.min(35,h*.32);
    if(showBadge){
      const left=layout==='minimal'?x+(h-badgeSize)/2:bx+Math.min(20,h*.15),badgeY=cy-badgeSize/2;
      round(ctx,left,badgeY,badgeSize,badgeSize,layout==='minimal'?badgeSize/2:Math.min(16,badgeSize*.24),accent);
      if(done&&p.showCheck)pathPartial(ctx,[[left+badgeSize*.25,cy],[left+badgeSize*.44,cy+badgeSize*.18],[left+badgeSize*.76,cy-badgeSize*.19]],checkProgress,badgeColor,Math.max(3,badgeSize*.074));
      else if(p.showNumbers)txt(ctx,String(i+1).padStart(2,'0'),left+badgeSize/2,cy,theme,Math.min(42,badgeSize*.53),badgeColor,750,'center','body');
      else {ctx.fillStyle=badgeColor;ctx.beginPath();ctx.arc(left+badgeSize/2,cy,Math.max(3,badgeSize*.08),0,Math.PI*2);ctx.fill()}
      tx=left+badgeSize+Math.min(30,h*.23);
    }
    fitText(ctx,p.chapters[i]||'Chapitre',tx,cy,theme,Math.min(54,h*.46),ink,active?700:550,'left',w-(tx-x)-Math.min(80,h*.64),p.chapterTypography==='handwriting'?'title':'body');
  }
  if(active){
    const a=clamp(entryProgress),dotR=Math.max(3,Math.min(8,h*.07)),end=x+w-Math.min(32,h*.27);
    withAlpha(ctx,a,()=>{ctx.fillStyle=accent;ctx.beginPath();ctx.arc(end,cy,dotR,0,Math.PI*2);ctx.fill()});
  }
  ctx.restore();
}
function chapters(ctx,p,theme,t,d){
  const g=chapterGeometry(p),{w,n,focus,showTitle,gap,rowH,top,titleH,firstY,height}=g,cd=Math.max(.5,Number(p.chapterDuration)||3.2),current=Math.min(n-1,Math.floor(t/cd)),local=t-current*cd,q=ease(local/Math.max(.1,p.entry)),x=-w/2;
  if(p.chapterPanel){withAlpha(ctx,p.chapterPanelOpacity,()=>round(ctx,x-31,top-29,w+62,height+58,30,p.chapterPanelColor))}
  if(showTitle){
    const titleY=top+27;
    fitText(ctx,p.title,x+6,titleY,theme,52,p.ink,700,'left',w-12,p.chapterTypography==='handwriting'?'title':'body');
    round(ctx,x+6,top+65,70,6,3,p.chapterActiveColor);
  }
  if(focus){
    const cy=firstY;
    withAlpha(ctx,.25+.75*q,()=>chapterCard(ctx,p,theme,{x:x+(1-q)*18,y:cy-rowH/2,w,h:rowH,active:true,done:false,i:current,checkProgress:1,entryProgress:q,total:n}));
    return;
  }
  for(let i=0;i<n;i++){
    const active=i===current,done=i<current,cy=firstY+i*(rowH+gap),offset=active?(1-q)*14:0,checkProgress=done&&i===current-1?q:1;
    chapterCard(ctx,p,theme,{x:x+offset,y:cy-rowH/2,w,h:rowH,active,done,i,checkProgress,entryProgress:q,total:n});
  }
}
function player(ctx,p,theme,t,d){
  const w=p.frameWidth,h=p.frameHeight,x=-w/2,y=-h/2,ink=p.ink,barH=p.showControls?74:0,head=p.showTitle?86:0,base=p.frameColor,a=color(p,theme),q=ease(t/p.entry);
  ctx.save();ctx.translate(0,(1-q)*22);ctx.scale(.97+.03*q,.97+.03*q);
  // An original branded player frame, with an alpha cutout for footage.
  const vie={x:x+12,y:y+head+12,w:w-24,h:h-head-barH-24};
  ctx.save();ctx.beginPath();ctx.roundRect(x,y,w,h,24);ctx.rect(vie.x,vie.y,vie.w,vie.h);ctx.fillStyle=base;ctx.fill('evenodd');ctx.restore();
  round(ctx,x,y,w,h,24,null,'#8DB1BA',3);
  const pic=imageOf(p.videoImage);if(pic){ctx.save();ctx.beginPath();ctx.rect(vie.x,vie.y,vie.w,vie.h);ctx.clip();drawContain(ctx,pic,vie.x,vie.y,vie.w,vie.h);ctx.restore()}
  if(p.showTitle){
    round(ctx,x+25,y+21,43,43,10,'#DF0404');ctx.fillStyle='white';ctx.beginPath();ctx.moveTo(x+41,y+31);ctx.lineTo(x+41,y+54);ctx.lineTo(x+56,y+42.5);ctx.closePath();ctx.fill();fitText(ctx,p.title,x+83,y+30,theme,27,ink,650,'left',w-170,'body');fitText(ctx,p.channel,x+83,y+60,theme,18,'#AEC6D0',400,'left',w-170,'body');txt(ctx,'⋯',x+w-32,y+42,theme,34,ink,700,'right','body')
  }
  if(p.showControls){const by=y+h-barH+10,px=x+28,pw=w-56,f=clamp((p.animateProgress?lerp(p.playerProgress,p.progressEnd,clamp(t/d)):p.playerProgress)/100);line(ctx,px,by,px+pw,by,'#627683',5);line(ctx,px,by,px+pw*f,by,a,5);ctx.fillStyle=a;ctx.beginPath();ctx.arc(px+pw*f,by,7,0,Math.PI*2);ctx.fill();ctx.fillStyle=ink;ctx.beginPath();ctx.moveTo(px+2,by+19);ctx.lineTo(px+2,by+43);ctx.lineTo(px+18,by+31);ctx.closePath();ctx.fill();txt(ctx,'♪',px+62,by+31,theme,27,ink,500,'center','body');txt(ctx,p.videoTime,px+103,by+31,theme,21,ink,400,'left','body');txt(ctx,'CC   ⛶',x+w-32,by+31,theme,25,ink,500,'right','body')}
  ctx.restore()
}
// Shared compact, single-row browser mockup. The same curved aperture is used
// for the frame cutout, alpha punch, color fills and search page clipping.
export function browserAperture(p){
  const w=p.frameWidth,h=p.frameHeight,sh=compactChromeHeight(p),inset=Math.max(3,p.strokeWidth),r=Math.max(0,Math.min(p.cornerRadius,40)-inset);
  return {x:-w/2+inset,y:-h/2+sh,w:w-inset*2,h:h-sh-inset,radii:[0,0,r,r]};
}
function aperturePath(ctx,ap){ctx.roundRect(ap.x,ap.y,ap.w,ap.h,ap.radii||0)}
function browserChrome(ctx,p,theme){
  const w=p.frameWidth,h=p.frameHeight,x=-w/2,y=-h/2,sh=compactChromeHeight(p),r=p.cornerRadius,ap=browserAperture(p);
  ctx.save();ctx.globalAlpha*=p.frameOpacity;
  ctx.save();ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.clip();
  ctx.beginPath();ctx.roundRect(x,y,w,h,r);aperturePath(ctx,ap);
  ctx.fillStyle=p.frameColor;ctx.fill('evenodd');
  ctx.restore();
  if(p.strokeWidth>0)round(ctx,x,y,w,h,r,null,p.strokeColor,p.strokeWidth);
  const midY=y+sh/2,barH=sh-18,barY=midY-barH/2;
  for(const [i,c] of ['#f46b68','#f5be5a','#62c78b'].entries()){ctx.fillStyle=c;ctx.beginPath();ctx.arc(x+25+i*19,midY,5.5,0,Math.PI*2);ctx.fill()}
  if(p.showNav){txt(ctx,'‹',x+108,midY,theme,30,p.ink,450,'center','body');txt(ctx,'›',x+143,midY,theme,30,p.ink,450,'center','body');txt(ctx,'↻',x+180,midY,theme,23,p.ink,400,'center','body')}
  if(p.showAddress){const bx=x+(p.showNav?211:94),bw=x+w-18-bx;round(ctx,bx,barY,bw,barH,Math.min(14,barH/2),p.addressColor);round(ctx,bx+14,midY-1,13,10,2,null,p.ink,1.5);ctx.strokeStyle=p.ink;ctx.lineWidth=1.5;ctx.beginPath();ctx.arc(bx+20.5,midY-1,4,Math.PI,0);ctx.stroke();txt(ctx,p.address,bx+38,midY,theme,22,p.ink,400,'left','body',bw-57)}
  ctx.restore();return ap;
}
function browser(ctx,p,theme,t,d){
  const ap=browserAperture(p);
  // Punch the aperture through any exported outer background too, not just the frame.
  ctx.save();ctx.beginPath();aperturePath(ctx,ap);
  ctx.globalCompositeOperation='destination-out';ctx.fillStyle='#fff';ctx.fill();ctx.restore();
  browserChrome(ctx,p,theme);
  if(p.insideMode==='color')withAlpha(ctx,p.insideOpacity,()=>{ctx.beginPath();aperturePath(ctx,ap);ctx.fillStyle=p.insideColor;ctx.fill()})
}
function mousePointer(ctx,x,y,s=1){
  ctx.save();ctx.translate(x,y);ctx.scale(s,s);ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(0,38);ctx.lineTo(9,28);ctx.lineTo(16,42);ctx.lineTo(23,38);ctx.lineTo(16,24);ctx.lineTo(30,24);ctx.closePath();ctx.fillStyle='#FFFFFF';ctx.strokeStyle='#18252D';ctx.lineWidth=2.8;ctx.lineJoin='round';ctx.fill();ctx.stroke();ctx.restore()
}
function magnifier(ctx,x,y,stroke,scale=1){ctx.save();ctx.translate(x,y);ctx.scale(scale,scale);ctx.strokeStyle=stroke;ctx.lineWidth=3.3;ctx.lineCap='round';ctx.beginPath();ctx.arc(-3,-3,10,0,Math.PI*2);ctx.stroke();line(ctx,5,5,15,15,stroke,3.3);ctx.restore()}
function search(ctx,p,theme,t,d){
  const ap=p.showBrowser?browserChrome(ctx,p,theme):{x:-p.frameWidth/2,y:-p.frameHeight/2,w:p.frameWidth,h:p.frameHeight},cy=ap.y+ap.h*.44,cx=ap.x+ap.w/2;
  ctx.save();ctx.beginPath();aperturePath(ctx,ap);ctx.clip();ctx.fillStyle=p.pageColor;ctx.fillRect(ap.x,ap.y,ap.w,ap.h);
  const timing=searchTiming(p),n=timing.times.reduce((a,v)=>a+(t>=v?1:0),0),typed=timing.chars.slice(0,n).join('');
  const accent=color(p,theme),ink=p.searchInk,fw=Math.min(ap.w*.78,1050),fh=80,fy=cy-8,fx=cx-fw/2,bw=Math.min(260,fw*.39),bh=57,bx=cx-bw/2,by=fy+fh+26;
  const logo=imageOf(GOOGLE_LOGO);
  if(logo)drawContain(ctx,logo,cx-156,cy-180,312,110);
  else txt(ctx,'Google',cx,cy-125,theme,70,'#4285F4',600,'center','body',ap.w*.75);
  ctx.shadowColor='#17242D26';ctx.shadowBlur=15;ctx.shadowOffsetY=6;round(ctx,fx,fy,fw,fh,18,'#FFFFFF','#CCD8DE',2);ctx.shadowBlur=0;ctx.shadowOffsetY=0;
  magnifier(ctx,fx+36,fy+fh/2,'#80949F',.9);
  const tx=fx+69,max=fw-104,size=35;font(ctx,theme,size,500,'body');
  let visible=typed;while(visible&&ctx.measureText(visible).width>max-15)visible=Array.from(visible).slice(1).join('');
  txt(ctx,visible,tx,fy+fh/2,theme,size,ink,500,'left','body',max);
  if(t<timing.click||!p.clickSearch){font(ctx,theme,size,500,'body');const endX=tx+ctx.measureText(visible).width;if(Math.floor(t*2.7)%2===0||n<timing.chars.length)line(ctx,endX+3,fy+18,endX+3,fy+fh-18,accent,3)}
  const pressed=p.clickSearch&&t>=timing.click&&t<timing.click+.14,done=p.clickSearch&&t>=timing.click+.14;
  round(ctx,bx,by,bw,bh,10,pressed?'#15939E':accent,pressed?'#167d89':accent,1);txt(ctx,p.buttonLabel||'Rechercher',cx,by+bh/2,theme,24,'#082932',650,'center','body',bw-22);
  if(p.clickSearch&&t>=timing.end-.2){
    const move=ease((t-(timing.end-.2))/Math.max(.12,timing.click-(timing.end-.2))),mx=lerp(cx+bw*.72,cx+21,move),my=lerp(by+145,by+bh*.58,move),fade=1-smooth((t-timing.click-.52)/.38);
    if(t>=timing.click&&t<timing.click+.48){const f=(t-timing.click)/.48;withAlpha(ctx,1-f,()=>{ctx.strokeStyle=accent;ctx.lineWidth=3;ctx.beginPath();ctx.arc(cx+21,by+bh*.58,9+37*ease(f),0,Math.PI*2);ctx.stroke()})}
    withAlpha(ctx,fade,()=>mousePointer(ctx,mx,my,pressed?.9:1));
  }
  if(done)withAlpha(ctx,ease((t-timing.click-.14)/.25),()=>line(ctx,fx+16,fy+fh+5,fx+fw-16,fy+fh+5,accent,3));
  ctx.restore()
}
const DRAW={chart,comments,circle,arrow,underline,chapters,player,browser,search};
export function render(ctx,id,p,theme,t,width,height,options={}){
  const d=getDuration(id,p);ctx.save();ctx.resetTransform();ctx.clearRect(0,0,width,height);ctx.scale(width/W,height/H);
  if(p.background==='blueprint')blueprint(ctx);else if(p.background==='white'){ctx.fillStyle='#fff';ctx.fillRect(0,0,W,H)}else if(p.background==='color'){ctx.fillStyle=p.backgroundColor||'#101820';ctx.fillRect(0,0,W,H)}else if(p.background==='black'||options.opaque) {ctx.fillStyle='#101820';ctx.fillRect(0,0,W,H)}
  ctx.translate(Number(p.x),Number(p.y));ctx.rotate(Number(p.rotation)*Math.PI/180);ctx.scale(Number(p.scale),Number(p.scale));
  const fade= p.exit>0?smooth((d-t)/p.exit):1;ctx.globalAlpha=fade*(id==='chart'||id==='comments'||['circle','arrow','underline'].includes(id)?1:envelope(t,d,p));
  DRAW[id](ctx,p,theme,t,d);ctx.restore();
}
export function soundEvents(id,p){if(!p.sound)return[];let times;
  if(id==='search'){
    const timing=searchTiming(p),auto=p.soundType==='auto',events=[];
    if(p.typingSound)timing.times.forEach(time=>events.push({time,type:auto?'key':p.soundType,volume:p.soundVolume*.68}));
    if(p.clickSearch)events.push({time:timing.click,type:auto?'click':p.soundType,volume:p.soundVolume});
    return events.filter(e=>e.time<getDuration(id,p));
  }
  switch(id){case'comments':times=p.comments.map((_,i)=>i*p.spacing);break;case'chart':times=p.data.map((_,i)=>i*p.stagger);break;case'chapters':times=p.chapters.map((_,i)=>i*p.chapterDuration);break;default:times=[0]}
  return times.filter(v=>v<getDuration(id,p)).map(t=>({time:t,type:p.soundType==='auto'?getModel(id).sound:p.soundType,volume:p.soundVolume}))
}
