/* oomaichua – seasonal effects (Christmas, Lunar New Year, New Year).
   Kept light on purpose: decoration sits on the top banner only, the page keeps its own colours,
   and a few flakes / petals fall slowly. The countdown ribbon stays (it is information, not decoration).
   Loaded by app.js only while a season is on (see loadSeason); uses the helpers defined in app.js. */
function startNoel(){
  const root=document.documentElement, still=reduceMotion;
  if(root.classList.contains("season-noel")) return;
  root.classList.add("season-noel");
  const make=html=>{ const t=document.createElement("template"); t.innerHTML=html.trim(); return t.content.firstElementChild; };

  /* santa hat */

  /* pine branches on the corners */
  [["#bnView","l"],["#bnView","r"]].forEach(([s,side])=>document.querySelector(s)?.appendChild(make(`<div class="noel-branch ${side}" aria-hidden="true"></div>`)));

  /* snow caps and trees */
  ["#bnView"].forEach(s=>document.querySelector(s)?.appendChild(make('<div class="noel-cap" aria-hidden="true"></div>')));

  /* falling snow, in two layers:
     · inside the banner: a fuller fall, white with a soft shadow so it reads on any photo
     · over the page: only a few flakes, each with a thin blue-grey edge so it shows on the cream background */
  function layer(cv,host,count,r,v,paint){
    const g=cv.getContext("2d"); let flakes=[], W=0, H=0;
    const flake=anyY=>({ x:Math.random()*W, y:anyY?Math.random()*H:-10, r:r[0]+Math.random()*Math.random()*r[1], v:v[0]+Math.random()*v[1], p:Math.random()*6.3, a:Math.random()*6.3 });
    return {
      size(){ const d=Math.min(2,devicePixelRatio||1), box=host?.getBoundingClientRect(); W=box?box.width:innerWidth; H=box?box.height:innerHeight;
        cv.width=W*d; cv.height=H*d; cv.style.width=W+"px"; cv.style.height=H+"px"; g.setTransform(d,0,0,d,0,0);
        flakes=Array.from({length:Math.round(count(W))},()=>flake(true)); },
      draw(dt){ g.clearRect(0,0,W,H); flakes.forEach((f,i)=>{ f.y+=f.v*dt; f.p+=dt; f.x+=Math.sin(f.p)*12*dt; f.a+=dt*.6; if(f.y>H+10) flakes[i]=flake(false); paint(g,f); }); }
    };
  }
  const dot=(g,f)=>{ g.beginPath(); g.arc(f.x,f.y,f.r,0,6.3); };
  const inBanner=(g,f)=>{
    g.shadowColor="rgba(30,40,60,.35)"; g.shadowBlur=3;
    if(f.r>3.2){ g.save(); g.translate(f.x,f.y); g.rotate(f.a); g.strokeStyle="#fff"; g.lineWidth=1.4; g.beginPath(); for(let k=0;k<3;k++){ g.moveTo(-f.r,0); g.lineTo(f.r,0); g.rotate(Math.PI/3); } g.stroke(); g.restore(); }
    else { g.fillStyle="rgba(255,255,255,.95)"; dot(g,f); g.fill(); }
  };
  const onPage=(g,f)=>{ g.fillStyle="rgba(255,255,255,.95)"; g.strokeStyle="rgba(104,134,170,.55)"; g.lineWidth=.9; dot(g,f); g.fill(); g.stroke(); };
  const layers=[];
  const bn=document.querySelector("#bnView");
  if(bn){ const cv=make('<canvas class="noel-bnsnow" aria-hidden="true"></canvas>'); bn.appendChild(cv);
    layers.push(layer(cv,bn,W=>Math.min(60,Math.max(18,W/18)),[1.2,3.4],[16,24],inBanner)); }
  const pageCv=make('<canvas class="noel-snow" aria-hidden="true"></canvas>'); document.body.appendChild(pageCv);
  layers.push(layer(pageCv,null,W=>Math.min(12,Math.max(5,W/120)),[1.8,2],[12,16],onPage));
  let raf=0, last=0;
  const tick=t=>{ const dt=Math.min(.05,(t-last)/1000||.016); last=t; layers.forEach(l=>l.draw(dt)); raf=requestAnimationFrame(tick); };
  const snow=()=>{ cancelAnimationFrame(raf); if(document.hidden) return; if(still){ layers.forEach(l=>l.draw(0)); return; } last=performance.now(); raf=requestAnimationFrame(tick); };
  const resize=()=>{ layers.forEach(l=>l.size()); snow(); };
  resize(); addEventListener("resize",resize); document.addEventListener("visibilitychange",snow);

  /* burst when something is added to the cart */
  const SHAPES=['<path d="M7 0v14M1 3.5l12 7M13 3.5l-12 7" stroke="#8fbbe6" stroke-width="1.8" stroke-linecap="round"/>','<path d="M7 0l2 5 5 .4-4 3.4 1.3 5.2L7 11l-4.3 3 1.3-5.2-4-3.4L5 5Z" fill="#e8b949"/>','<circle cx="7" cy="7" r="5" fill="#c0262c"/>','<path d="M7 0l5 8H9.5l3.5 5H1l3.5-5H2Z" fill="#2f6b45"/>'];
  document.addEventListener("click",e=>{
    if(still) return;
    const b=e.target.closest("[data-add],#dAdd"); if(!b) return;
    const r=b.getBoundingClientRect(), x=r.left+r.width/2, y=r.top+r.height/2;
    for(let i=0;i<16;i++){
      const s=make(`<svg class="noel-bit" viewBox="0 0 14 14" aria-hidden="true">${SHAPES[i%SHAPES.length]}</svg>`); s.style.left=(x-7)+"px"; s.style.top=(y-7)+"px"; document.body.appendChild(s);
      const a=Math.PI*2*i/16+Math.random()*.4, d=45+Math.random()*55;
      s.animate([{transform:"translate(0,0) scale(.4)",opacity:1},{transform:`translate(${Math.cos(a)*d}px,${Math.sin(a)*d-20}px) scale(1.15) rotate(180deg)`,opacity:1,offset:.6},{transform:`translate(${Math.cos(a)*d*1.2}px,${Math.sin(a)*d+30}px) scale(.6) rotate(300deg)`,opacity:0}],{duration:950,easing:"cubic-bezier(.2,.7,.3,1)"}).onfinish=()=>s.remove();
    }
  },true);
}

/* Hoa mai branch for the top-right corner: drawn as inline SVG so every blossom can open one after another,
   and the whole branch sways gently (see .tet-mai in seasons.css). Drawn attached at the top-left, then mirrored. */
function maiBranch(){
  const twigs=[   // [path, stroke width]
    ["M0 10C50 18 95 40 150 52S205 70 218 92",6],
    ["M60 26C78 50 88 72 112 96",3.2],
    ["M120 46C140 30 160 24 190 18",2.6],
    ["M150 52C160 80 170 100 168 124",2.2]
  ];
  const flowers=[[34,14,9],[70,30,11],[86,60,9],[108,92,10],[132,38,8],[160,26,10],[190,16,8],[150,54,11],[178,70,9],[206,84,8],[164,102,9],[168,126,7]];
  const buds=[[52,22],[96,80],[146,40],[200,92],[174,24],[160,116]];
  const leaves=[[122,50,-30],[176,22,20],[100,84,40],[210,74,-10]];   // young reddish leaves (lộc)
  const flower=([x,y,r],i)=>{
    let petals="", stamens="";
    for(let k=0;k<5;k++) petals+=`<ellipse cx="0" cy="${-r*.52}" rx="${r*.5}" ry="${r*.6}" transform="rotate(${k*72})"/>`;
    for(let k=0;k<7;k++){ const a=k/7*Math.PI*2, d=r*.5; stamens+=`<path d="M0 0L${(Math.cos(a)*d).toFixed(1)} ${(Math.sin(a)*d).toFixed(1)}"/><circle cx="${(Math.cos(a)*d).toFixed(1)}" cy="${(Math.sin(a)*d).toFixed(1)}" r=".9"/>`; }
    return `<g transform="translate(${x} ${y}) rotate(${(i*47)%72})"><g class="mai-f" style="animation-delay:${(0.25+i*0.14).toFixed(2)}s">
      <g fill="#ffcd2e" stroke="#e8a200" stroke-width=".7">${petals}</g>
      <circle r="${r*.3}" fill="#f29100"/><g stroke="#b85400" stroke-width=".7" fill="#b85400">${stamens}</g></g></g>`;
  };
  return `<svg class="tet-mai" viewBox="0 0 220 140" aria-hidden="true"><g transform="translate(220 0) scale(-1 1)">
    <g fill="none" stroke="#5b3b26" stroke-linecap="round">${twigs.map(([d,w])=>`<path d="${d}" stroke-width="${w}"/>`).join("")}</g>
    <g fill="#9c3a1e">${leaves.map(([x,y,a])=>`<ellipse cx="${x}" cy="${y}" rx="6" ry="2.6" transform="rotate(${a} ${x} ${y})"/>`).join("")}</g>
    <g fill="#c9a227">${buds.map(([x,y])=>`<circle cx="${x}" cy="${y}" r="3.2"/>`).join("")}</g>
    ${flowers.map(flower).join("")}
  </g></svg>`;
}
function startTet({date}){
  const root=document.documentElement, still=reduceMotion;
  if(root.classList.contains("season-tet")) return;
  root.classList.add("season-tet");
  const make=html=>{ const t=document.createElement("template"); t.innerHTML=html.trim(); return t.content.firstElementChild; };
  const rnd=(a,b)=>a+Math.random()*(b-a), pickOne=a=>a[Math.floor(Math.random()*a.length)];

  /* "Xuân" charm on the logo, red trims, blossom branches, golden clouds */
  // pink peach blossom (hoa đào) on the left, yellow apricot blossom (hoa mai) on the right
  [["#bnView","l"]].forEach(([s,side])=>document.querySelector(s)?.appendChild(make(`<div class="tet-branch ${side}" aria-hidden="true"></div>`)));
  ["#bnView"].forEach(s=>document.querySelector(s)?.appendChild(make(maiBranch())));
  ["#bnView"].forEach(s=>document.querySelector(s)?.appendChild(make('<div class="tet-cap" aria-hidden="true"></div>')));

  /* greeting with a live countdown */
  if(date){
    const y=date.getFullYear(), can=["Canh","Tân","Nhâm","Quý","Giáp","Ất","Bính","Đinh","Mậu","Kỷ"][y%10], chi=["Thân","Dậu","Tuất","Hợi","Tý","Sửu","Dần","Mão","Thìn","Tỵ","Ngọ","Mùi"][y%12];
    const ribbon=make(`<div class="tet-ribbon" role="note"><b>Xuân ${can} ${chi} ${y}</b><span></span></div>`); document.querySelector("main").prepend(ribbon);
    const out=ribbon.querySelector("span");
    const count=()=>{ let s=Math.floor((date-Date.now())/1000);
      if(s<=0){ out.textContent="Chúc mừng năm mới – An khang thịnh vượng!"; return; }
      const d=Math.floor(s/86400), h=Math.floor(s%86400/3600), m=Math.floor(s%3600/60); s%=60;
      out.textContent=`Còn ${d} ngày ${h} giờ ${m} phút ${s} giây đến Tết`; };
    count(); setInterval(count,1000);
  }


  /* falling peach and apricot blossoms */
  const cv=make('<canvas class="tet-canvas" aria-hidden="true"></canvas>'); document.body.appendChild(cv);
  const g=cv.getContext("2d"); let W=0,H=0,fall=[],raf=0,last=0;
  const petal=anyY=>({ x:Math.random()*W, y:anyY?Math.random()*H:-16, s:rnd(4,9), v:rnd(26,60), p:rnd(0,6.3), a:rnd(0,6.3), spin:rnd(-2.2,2.2), c:pickOne(["#f58aa2","#ffaabc","#ffcf33","#ffcd2e"]), flower:Math.random()<.14 });   // falling petals: half peach pink, half apricot yellow
  const size=()=>{ const d=Math.min(2,devicePixelRatio||1); W=innerWidth; H=innerHeight; cv.width=W*d; cv.height=H*d; cv.style.width=W+"px"; cv.style.height=H+"px"; g.setTransform(d,0,0,d,0,0);
    fall=Array.from({length:Math.round(Math.min(18,Math.max(6,W/70)))},()=>petal(true)); };
  const draw=dt=>{ g.clearRect(0,0,W,H); fall.forEach((f,i)=>{
    f.y+=f.v*dt; f.p+=dt*1.4; f.x+=Math.sin(f.p)*22*dt; f.a+=f.spin*dt; if(f.y>H+16) fall[i]=petal(false);
    g.save(); g.translate(f.x,f.y); g.rotate(f.a); g.fillStyle=f.c;
    if(f.flower){ for(let k=0;k<5;k++){ g.beginPath(); g.ellipse(0,-f.s*.55,f.s*.42,f.s*.55,0,0,6.3); g.fill(); g.rotate(Math.PI*2/5); } g.fillStyle="#d9541f"; g.beginPath(); g.arc(0,0,f.s*.22,0,6.3); g.fill(); }
    else { g.scale(1,Math.abs(Math.cos(f.p))*.7+.3); g.beginPath(); g.moveTo(0,-f.s*.8); g.bezierCurveTo(f.s*.85,-f.s*.5,f.s*.6,f.s*.7,0,f.s*.8); g.bezierCurveTo(-f.s*.6,f.s*.7,-f.s*.85,-f.s*.5,0,-f.s*.8); g.fill(); }
    g.restore(); }); };
  const tick=t=>{ const dt=Math.min(.05,(t-last)/1000||.016); last=t; draw(dt); raf=requestAnimationFrame(tick); };
  const run=()=>{ cancelAnimationFrame(raf); if(document.hidden) return; if(still){ draw(0); return; } last=performance.now(); raf=requestAnimationFrame(tick); };
  size(); run(); addEventListener("resize",()=>{ size(); run(); }); document.addEventListener("visibilitychange",run);

  /* lucky envelopes and coins when something is added to the cart */
  const SHAPES=['<rect x="3" y="1" width="12" height="16" rx="1.5" fill="#d0161f"/><path d="M3 5q6 5 12 0" fill="none" stroke="#ffd24a" stroke-width="1.4"/><circle cx="9" cy="11" r="2.6" fill="#ffd24a"/>','<circle cx="9" cy="9" r="7.5" fill="#ffcf33" stroke="#b8780a" stroke-width="1.5"/><rect x="6.6" y="6.6" width="4.8" height="4.8" fill="#b8780a"/>','<g fill="#f58aa2"><circle cx="9" cy="4" r="3.6"/><circle cx="14" cy="8" r="3.6"/><circle cx="12" cy="14" r="3.6"/><circle cx="6" cy="14" r="3.6"/><circle cx="4" cy="8" r="3.6"/></g><circle cx="9" cy="9.5" r="2.4" fill="#c0263f"/>'];
  document.addEventListener("click",e=>{
    if(still) return; const b=e.target.closest("[data-add],#dAdd"); if(!b) return;
    const r=b.getBoundingClientRect(), x=r.left+r.width/2, y=r.top+r.height/2;
    for(let i=0;i<16;i++){ const s=make(`<svg class="tet-bit" viewBox="0 0 18 18" aria-hidden="true">${SHAPES[i%SHAPES.length]}</svg>`); s.style.left=(x-9)+"px"; s.style.top=(y-9)+"px"; document.body.appendChild(s);
      const a=Math.PI*2*i/16+Math.random()*.4, d=50+Math.random()*60;
      s.animate([{transform:"translate(0,0) scale(.4)",opacity:1},{transform:`translate(${Math.cos(a)*d}px,${Math.sin(a)*d-24}px) scale(1.15) rotate(${rnd(-90,180)}deg)`,opacity:1,offset:.6},{transform:`translate(${Math.cos(a)*d*1.2}px,${Math.sin(a)*d+36}px) scale(.6) rotate(${rnd(-180,300)}deg)`,opacity:0}],{duration:1000,easing:"cubic-bezier(.2,.7,.3,1)"}).onfinish=()=>s.remove(); }
  },true);
}

function startNewYear(date=newYearDay()){
  const root=document.documentElement, still=reduceMotion;
  if(root.classList.contains("season-newyear")) return;
  root.classList.add("season-newyear");
  const make=html=>{ const t=document.createElement("template"); t.innerHTML=html.trim(); return t.content.firstElementChild; };
  const rnd=(a,b)=>a+Math.random()*(b-a), pickOne=a=>a[Math.floor(Math.random()*a.length)];
  const COL=["#e0486b","#e8b949","#3a6fd8","#2aa876","#9b59d0"];

  /* party hat, golden trims, city skyline */
  ["#bnView"].forEach(s=>document.querySelector(s)?.appendChild(make('<div class="ny-cap" aria-hidden="true"></div>')));

  /* countdown */
  const year=date.getFullYear(), ribbon=make(`<div class="ny-ribbon" role="note"><b>Chào năm mới ${year}</b><span></span></div>`); document.querySelector("main").prepend(ribbon);
  const out=ribbon.querySelector("span");
  const count=()=>{ let s=Math.floor((date-Date.now())/1000);
    if(s<=0){ out.textContent=`Chúc mừng năm mới ${year}!`; return; }
    const d=Math.floor(s/86400), h=Math.floor(s%86400/3600), m=Math.floor(s%3600/60); s%=60;
    out.textContent=`Còn ${d} ngày ${h} giờ ${m} phút ${s} giây đến giao thừa`; };
  count(); setInterval(count,1000);

  /* fireworks and falling confetti */
  const cv=make('<canvas class="ny-canvas" aria-hidden="true"></canvas>'); document.body.appendChild(cv);
  const g=cv.getContext("2d"); let W=0,H=0,fall=[],rockets=[],sparks=[],next=0,raf=0,last=0;
  const piece=anyY=>({ x:Math.random()*W, y:anyY?Math.random()*H:-16, s:rnd(4,8), v:rnd(26,60), p:rnd(0,6.3), a:rnd(0,6.3), spin:rnd(-2.2,2.2), c:pickOne(COL) });
  const size=()=>{ const d=Math.min(2,devicePixelRatio||1); W=innerWidth; H=innerHeight; cv.width=W*d; cv.height=H*d; cv.style.width=W+"px"; cv.style.height=H+"px"; g.setTransform(d,0,0,d,0,0);
    fall=Array.from({length:Math.round(Math.min(18,Math.max(6,W/70)))},()=>piece(true)); };
  const explode=(x,y,c)=>{ const n=W<600?30:46, sp=rnd(70,150); for(let i=0;i<n;i++){ const a=Math.PI*2*i/n+rnd(-.08,.08), v=sp*rnd(.55,1.05); sparks.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,life:rnd(.9,1.5),age:0,c}); } };
  const draw=dt=>{ g.clearRect(0,0,W,H);
    next-=dt; if(next<=0){ next=rnd(2.8,4.6); rockets.push({x:rnd(W*.08,W*.92),y:H,ty:rnd(H*.12,H*.5),c:pickOne(COL)}); }
    rockets=rockets.filter(r=>{ r.y-=520*dt; g.strokeStyle=r.c; g.lineWidth=2.2; g.beginPath(); g.moveTo(r.x,r.y); g.lineTo(r.x,r.y+16); g.stroke(); if(r.y<=r.ty){ explode(r.x,r.y,r.c); return false; } return true; });
    sparks=sparks.filter(p=>{ p.age+=dt; if(p.age>p.life) return false; p.vy+=70*dt; p.vx*=1-1.5*dt; p.vy*=1-1.5*dt; p.x+=p.vx*dt; p.y+=p.vy*dt;
      g.globalAlpha=1-p.age/p.life; g.strokeStyle=p.c; g.lineWidth=2.4; g.lineCap="round"; g.beginPath(); g.moveTo(p.x,p.y); g.lineTo(p.x-p.vx*.07,p.y-p.vy*.07); g.stroke(); g.globalAlpha=1; return true; });
    fall.forEach((f,i)=>{ f.y+=f.v*dt; f.p+=dt*1.4; f.x+=Math.sin(f.p)*22*dt; f.a+=f.spin*dt; if(f.y>H+16) fall[i]=piece(false);
      g.save(); g.translate(f.x,f.y); g.rotate(f.a); g.fillStyle=f.c; g.scale(1,Math.abs(Math.cos(f.p*1.7))+.15); g.fillRect(-f.s/2,-f.s/3,f.s,f.s*.62); g.restore(); });
  };
  const tick=t=>{ const dt=Math.min(.05,(t-last)/1000||.016); last=t; draw(dt); raf=requestAnimationFrame(tick); };
  const run=()=>{ cancelAnimationFrame(raf); if(document.hidden) return; if(still){ draw(0); return; } last=performance.now(); raf=requestAnimationFrame(tick); };
  size(); run(); addEventListener("resize",()=>{ size(); run(); }); document.addEventListener("visibilitychange",run);

  /* party poppers when something is added to the cart */
  const SHAPES=COL.map((c,i)=>i%2?`<rect x="5" y="2" width="8" height="14" rx="1.5" fill="${c}"/>`:`<path d="M9 1l2.3 5.4L17 7l-4.3 3.8L14 17l-5-3.3L4 17l1.3-6.2L1 7l5.7-.6Z" fill="${c}"/>`);
  document.addEventListener("click",e=>{
    if(still) return; const b=e.target.closest("[data-add],#dAdd"); if(!b) return;
    const r=b.getBoundingClientRect(), x=r.left+r.width/2, y=r.top+r.height/2;
    for(let i=0;i<16;i++){ const s=make(`<svg class="ny-bit" viewBox="0 0 18 18" aria-hidden="true">${SHAPES[i%SHAPES.length]}</svg>`); s.style.left=(x-9)+"px"; s.style.top=(y-9)+"px"; document.body.appendChild(s);
      const a=Math.PI*2*i/16+Math.random()*.4, d=50+Math.random()*60;
      s.animate([{transform:"translate(0,0) scale(.4)",opacity:1},{transform:`translate(${Math.cos(a)*d}px,${Math.sin(a)*d-24}px) scale(1.15) rotate(${rnd(-90,180)}deg)`,opacity:1,offset:.6},{transform:`translate(${Math.cos(a)*d*1.2}px,${Math.sin(a)*d+36}px) scale(.6) rotate(${rnd(-180,300)}deg)`,opacity:0}],{duration:1000,easing:"cubic-bezier(.2,.7,.3,1)"}).onfinish=()=>s.remove(); }
  },true);
}
