// Original sound design, synthesized from short filtered transients.
// Shared by preview and export, without external assets or licensing fees.
export const SAMPLE_RATE=48000;
export const SOUND_OPTIONS=[
  ['auto','Adapté à l’animation'],['pop','Soft pop'],['tick','Micro snap'],
  ['marker','Dry brush'],['whoosh','Air swipe'],['key','Soft key'],
  ['click','Tactile click'],['confirm','Muted impact']
];
export const SOUND_TYPES=SOUND_OPTIONS.slice(1).map(([id])=>id);
const durations={pop:.145,tick:.075,marker:.29,whoosh:.30,key:.055,click:.105,confirm:.21};
const env=(t,a,decay)=>Math.min(1,t/Math.max(a,.0001))*Math.exp(-t/decay);
const sat=x=>Math.tanh(x*1.35)/Math.tanh(1.35);
export function effect(type,volume=.45,rate=SAMPLE_RATE,variation=0){
  const length=Math.floor((durations[type]||.12)*rate),data=new Float32Array(length);
  let r=(9823+Math.imul(Math.round(variation*1000),23143))|0,low=0,mid=0,previous=0,phase=0,peak=0;
  for(let i=0;i<length;i++){
    const t=i/rate,u=i/Math.max(1,length-1);
    r=(Math.imul(r,1664525)+1013904223)|0;
    const n=(r>>>0)/2147483648-1;
    low+=(n-low)*(1-Math.exp(-2*Math.PI*300/rate));
    const cutoff=type==='whoosh'?300+4200*Math.pow(Math.sin(Math.PI*u),1.6):type==='marker'?1700:2700;
    mid+=(n-mid)*(1-Math.exp(-2*Math.PI*cutoff/rate));
    const texture=mid-low,sharp=n-mid;
    let val=0;
    if(type==='pop'){
      phase+=2*Math.PI*(88+62*Math.exp(-t/.027))/rate;
      val=Math.sin(phase)*env(t,.002,.033)*.60+texture*env(t,.0009,.019)*.72+sharp*env(t,.001,.005)*.10;
    }else if(type==='tick'){
      val=texture*env(t,.001,.012)*.92+Math.sin(2*Math.PI*178*t)*env(t,.002,.014)*.19+sharp*env(t,.0008,.004)*.20;
    }else if(type==='key'||type==='click'){
      const down=env(t,.0006,.010),up=t>.026?env(t-.026,.001,.009):0;
      val=texture*(.80*down+.30*up)+sharp*(.22*down+.12*up)+(Math.sin(2*Math.PI*155*t)*.17+low*.30)*down;
      if(type==='click')val+=Math.sin(2*Math.PI*112*t)*env(t,.003,.026)*.25;
    }else if(type==='marker'){
      const e=Math.pow(Math.sin(Math.PI*u),.7);
      val=(texture*.72+sharp*.075)*e*(.82+.18*Math.sin(t*143)**2)+low*.10*e;
    }else if(type==='whoosh'){
      const e=Math.pow(Math.sin(Math.PI*u),2.1);
      val=texture*e*.82+low*e*.35+sharp*e*.055;
    }else{
      phase+=2*Math.PI*(75+34*Math.exp(-t/.025))/rate;
      val=Math.sin(phase)*env(t,.004,.052)*.58+texture*env(t,.001,.024)*.40;
    }
    const hp=val-previous*.035;previous=val;
    data[i]=sat(hp)*Math.min(1,(length-i)/(rate*.004));
    peak=Math.max(peak,Math.abs(data[i]));
  }
  const target={pop:.84,tick:.53,marker:.63,whoosh:.66,key:.48,click:.68,confirm:.84}[type]||.6;
  const gain=(peak>0?target/peak:0)*Math.min(1,Math.max(0,volume));
  for(let i=0;i<length;i++)data[i]*=gain;
  return data;
}
export function mixAudio(events,duration,rate=SAMPLE_RATE){
  const samples=new Float32Array(Math.ceil(duration*rate));
  for(const e of events){
    const data=effect(e.type,e.volume,rate,e.time),at=Math.max(0,Math.round(e.time*rate));
    for(let i=0;i<data.length&&i+at<samples.length;i++)samples[i+at]+=data[i];
  }
  for(let i=0;i<samples.length;i++)if(Math.abs(samples[i])>.88)samples[i]=Math.sign(samples[i])*(.88+.12*Math.tanh((Math.abs(samples[i])-.88)/.12));
  return samples;
}
