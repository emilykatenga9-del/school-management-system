import { useEffect, useRef } from 'react';
const EID=['2026-03-20','2026-05-27','2027-03-10','2027-05-17','2028-02-28','2028-05-06','2029-02-17','2029-04-25','2030-02-06','2030-04-14'];
function season(){
  const n=new Date(), m=n.getMonth()+1, d=n.getDate();
  if((m===12&&d>=29)||(m===1&&d===1)) return ['fireworks','🎆 Happy New Year!'];
  if(m===12&&d>=20&&d<=26) return ['snow','🎄 Merry Christmas!'];
  const near=EID.some(s=>Math.abs(new Date(s+'T00:00:00')-new Date(n.toDateString()))<=86400000);
  if(near) return ['stars','🌙 Eid Mubarak!'];
  return null;
}
export default function SeasonFX(){
  const ref=useRef(null); const s=season();
  useEffect(()=>{
    if(!s) return;
    const cv=ref.current, ctx=cv.getContext('2d');
    let W,H,raf; const resize=()=>{W=cv.width=innerWidth;H=cv.height=innerHeight;};
    resize(); addEventListener('resize',resize);
    const colors=['#c9a227','#f43f5e','#38bdf8','#a78bfa','#34d399','#fbbf24','#fff'];
    let rockets=[],parts=[],flakes=[],stars=[];
    if(s[0]==='snow') flakes=Array.from({length:140},()=>({x:Math.random()*W,y:Math.random()*H,r:1+Math.random()*3,v:.5+Math.random()*1.4,ph:Math.random()*6}));
    if(s[0]==='stars') stars=Array.from({length:160},()=>({x:Math.random()*W,y:Math.random()*H*.8,r:Math.random()*1.8+.4,ph:Math.random()*6}));
    let last=0;
    const boom=(x,y)=>{const c=colors[Math.floor(Math.random()*colors.length)];
      for(let i=0;i<90;i++){const a=Math.random()*Math.PI*2,sp=1+Math.random()*5.5;
        parts.push({x,y,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,life:1,c,r:1.5+Math.random()*2});}};
    const tick=(t)=>{
      ctx.clearRect(0,0,W,H);
      if(s[0]==='fireworks'){
        if(t-last>450){last=t;rockets.push({x:W*.1+Math.random()*W*.8,y:H,vy:-(9+Math.random()*4),ty:H*.15+Math.random()*H*.35});}
        rockets=rockets.filter(r=>{r.y+=r.vy;ctx.fillStyle='#fde68a';ctx.beginPath();ctx.arc(r.x,r.y,2.4,0,7);ctx.fill();
          if(r.y<=r.ty){boom(r.x,r.y);return false;} return true;});
        parts=parts.filter(p=>{p.x+=p.vx;p.y+=p.vy;p.vy+=.045;p.vx*=.985;p.life-=.011;
          ctx.globalAlpha=Math.max(p.life,0);ctx.fillStyle=p.c;ctx.beginPath();ctx.arc(p.x,p.y,p.r,0,7);ctx.fill();ctx.globalAlpha=1;
          return p.life>0;});
      } else if(s[0]==='snow'){
        ctx.fillStyle='#fff';
        flakes.forEach(f=>{f.y+=f.v;f.x+=Math.sin(t/900+f.ph)*.6;if(f.y>H){f.y=-5;f.x=Math.random()*W;}
          ctx.globalAlpha=.85;ctx.beginPath();ctx.arc(f.x,f.y,f.r,0,7);ctx.fill();ctx.globalAlpha=1;});
      } else {
        stars.forEach(st=>{ctx.globalAlpha=.35+.65*Math.abs(Math.sin(t/700+st.ph));ctx.fillStyle='#fde68a';
          ctx.beginPath();ctx.arc(st.x,st.y,st.r,0,7);ctx.fill();ctx.globalAlpha=1;});
        ctx.font='54px serif';ctx.fillText('🌙',W-90,80);
      }
      raf=requestAnimationFrame(tick);
    };
    raf=requestAnimationFrame(tick);
    return ()=>{cancelAnimationFrame(raf);removeEventListener('resize',resize);};
  },[]);
  if(!s) return null;
  return (<><canvas ref={ref} className="season-fx"/><div className="season-tag">{s[1]}</div></>);
}













