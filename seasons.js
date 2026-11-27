/* oomaichua – seasonal effects (Christmas, Lunar New Year, New Year).
   Loaded by app.js only while a season is on (see loadSeason); uses the helpers defined in app.js. */
function startNoel(){
  const root=document.documentElement, still=reduceMotion;
  if(root.classList.contains("season-noel")) return;
  root.classList.add("season-noel");
  const make=html=>{ const t=document.createElement("template"); t.innerHTML=html.trim(); return t.content.firstElementChild; };

  /* santa hat */
  document.querySelector(".brand .mark").appendChild(make(`<svg class="noel-hat" viewBox="0 0 48 40" aria-hidden="true"><path d="M7 31C9 16 18 5 29 5c8 0 12 5 13 13l-5-3c2 5 3 10 3 16Z" fill="#c0262c"/><path d="M12 28c2-10 8-17 15-19" stroke="#e5595c" stroke-width="2.5" fill="none" stroke-linecap="round"/><rect x="4" y="28" width="39" height="9" rx="4.5" fill="#fff" stroke="#e3dcd0"/><circle cx="42" cy="19" r="5" fill="#fff" stroke="#e3dcd0"/></svg>`));

  /* baubles hanging at both sides of the header */
  const header=document.querySelector(".top"), box=make('<div class="noel-baubles" aria-hidden="true"></div>'); header.appendChild(box);
  function baubles(){
    const w=innerWidth, xs=w<600?[18,w-18]:[26,66,w-66,w-26], col=["#c0262c","#2f6b45","#d99a1e","#c0262c"];
    box.innerHTML=`<svg width="${w}" height="82" viewBox="0 0 ${w} 82">${xs.map((x,i)=>{ const y=i%2?34:16; return `<g class="noel-swing"><path d="M${x} 0V${y}" stroke="#8a6a1e" stroke-width="1.4"/><rect x="${x-6}" y="${y}" width="12" height="7" rx="2" fill="#e0a82e"/><circle cx="${x}" cy="${y+22}" r="16" fill="${col[i%4]}"/><path d="M${x-15} ${y+18}q15 9 30 0M${x-15} ${y+27}q15 9 30 0" fill="none" stroke="#ffe3a3" stroke-width="1.6" opacity=".9"/><ellipse cx="${x-6}" cy="${y+15}" rx="4" ry="6" fill="#fff" opacity=".55" transform="rotate(35 ${x-6} ${y+15})"/></g>`; }).join("")}</svg>`;
  }
  baubles(); addEventListener("resize",baubles);
  /* pine branches on the corners */
  [["#bnView","l"],["#bnView","r"],["#featStage","l"]].forEach(([s,side])=>document.querySelector(s)?.appendChild(make(`<div class="noel-branch ${side}" aria-hidden="true"></div>`)));

  /* snow caps and trees */
  ["#bnView","#featStage"].forEach(s=>document.querySelector(s)?.appendChild(make('<div class="noel-cap" aria-hidden="true"></div>')));
  const footer=document.querySelector("footer"); footer.parentNode.insertBefore(make('<div class="noel-trees" aria-hidden="true"></div>'),footer);

  /* falling snow */
  const cv=make('<canvas class="noel-snow" aria-hidden="true"></canvas>'); document.body.appendChild(cv);
  const g=cv.getContext("2d"); let flakes=[], raf=0, last=0, W=0, H=0;
  const newFlake=(anyY)=>({ x:Math.random()*W, y:anyY?Math.random()*H:-12, r:1.4+Math.random()*Math.random()*4.6, v:18+Math.random()*34, p:Math.random()*6.3, a:Math.random()*6.3 });
  function size(){ const d=Math.min(2,devicePixelRatio||1); W=innerWidth; H=innerHeight; cv.width=W*d; cv.height=H*d; cv.style.width=W+"px"; cv.style.height=H+"px"; g.setTransform(d,0,0,d,0,0);
    flakes=Array.from({length:Math.round(Math.min(110,Math.max(36,W/12)))},()=>newFlake(true)); }
  function draw(dt){
    g.clearRect(0,0,W,H);
    g.shadowColor="rgba(90,130,185,.75)"; g.shadowBlur=3;
    flakes.forEach((f,i)=>{
      f.y+=f.v*dt; f.p+=dt; f.x+=Math.sin(f.p)*14*dt; f.a+=dt*.6;
      if(f.y>H+12) flakes[i]=newFlake(false);
      if(f.r>4){ g.save(); g.translate(f.x,f.y); g.rotate(f.a); g.strokeStyle="#cfe3f7"; g.lineWidth=1.3; g.beginPath(); for(let k=0;k<3;k++){ g.moveTo(-f.r,0); g.lineTo(f.r,0); g.rotate(Math.PI/3); } g.stroke(); g.restore(); }
      else { g.fillStyle="rgba(255,255,255,.95)"; g.beginPath(); g.arc(f.x,f.y,f.r,0,6.3); g.fill(); }
    });
  }
  function tick(t){ const dt=Math.min(.05,(t-last)/1000||.016); last=t; draw(dt); raf=requestAnimationFrame(tick); }
  function snow(){ cancelAnimationFrame(raf); if(document.hidden) return; if(still){ draw(0); return; } last=performance.now(); raf=requestAnimationFrame(tick); }
  size(); snow(); addEventListener("resize",()=>{ size(); snow(); }); document.addEventListener("visibilitychange",snow);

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
  document.querySelector(".brand .mark").appendChild(make(`<svg class="tet-xuan" viewBox="0 0 44 52" aria-hidden="true"><path d="M22 0v8" stroke="#8a5a00" stroke-width="2"/><path d="M22 6 40 24 22 42 4 24Z" fill="#c0161f" stroke="#ffd24a" stroke-width="2.5"/><text x="22" y="28.5" text-anchor="middle" font-family="serif" font-size="11.5" font-weight="700" fill="#ffd24a">Xuân</text><path d="M18 42v9M22 42v10M26 42v9" stroke="#e0a82e" stroke-width="1.8"/></svg>`));
  // pink peach blossom (hoa đào) on the left, yellow apricot blossom (hoa mai) on the right
  [["#bnView","l"],["#featStage","l"]].forEach(([s,side])=>document.querySelector(s)?.appendChild(make(`<div class="tet-branch ${side}" aria-hidden="true"></div>`)));
  ["#bnView","#featStage"].forEach(s=>document.querySelector(s)?.appendChild(make(maiBranch())));
  ["#bnView","#featStage"].forEach(s=>document.querySelector(s)?.appendChild(make('<div class="tet-cap" aria-hidden="true"></div>')));
  const footer=document.querySelector("footer"); footer.parentNode.insertBefore(make('<div class="tet-foot" aria-hidden="true"></div>'),footer);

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

  /* red lanterns at both sides of the header */
  const box=make('<div class="tet-lanterns" aria-hidden="true"></div>'); document.querySelector(".top").appendChild(box);
  const lanterns=()=>{
    const w=innerWidth, xs=w<600?[18,w-18]:[28,70,w-70,w-28];
    box.innerHTML=`<svg width="${w}" height="74" viewBox="0 0 ${w} 74">${xs.map((x,i)=>{ const y=i%2?18:6; return `<g class="tet-swing"><path d="M${x} 0V${y}" stroke="#8a5a00" stroke-width="1.5"/><rect x="${x-8}" y="${y}" width="16" height="5" rx="1.5" fill="#e0a82e"/><ellipse cx="${x}" cy="${y+19}" rx="15" ry="15" fill="#d0161f"/><path d="M${x-8} ${y+8}Q${x-13} ${y+19} ${x-8} ${y+30}M${x+8} ${y+8}Q${x+13} ${y+19} ${x+8} ${y+30}M${x} ${y+5}V${y+33}" fill="none" stroke="#ffd24a" stroke-width="1.1" opacity=".85"/><rect x="${x-8}" y="${y+32}" width="16" height="5" rx="1.5" fill="#e0a82e"/><path d="M${x-5} ${y+37}v11M${x} ${y+37}v14M${x+5} ${y+37}v11" stroke="#e0a82e" stroke-width="1.6"/></g>`; }).join("")}</svg>`;
  };
  lanterns(); addEventListener("resize",lanterns);

  /* falling peach and apricot blossoms */
  const cv=make('<canvas class="tet-canvas" aria-hidden="true"></canvas>'); document.body.appendChild(cv);
  const g=cv.getContext("2d"); let W=0,H=0,fall=[],raf=0,last=0;
  const petal=anyY=>({ x:Math.random()*W, y:anyY?Math.random()*H:-16, s:rnd(4,9), v:rnd(26,60), p:rnd(0,6.3), a:rnd(0,6.3), spin:rnd(-2.2,2.2), c:pickOne(["#f58aa2","#ffaabc","#ffcf33","#ffcd2e"]), flower:Math.random()<.14 });   // falling petals: half peach pink, half apricot yellow
  const size=()=>{ const d=Math.min(2,devicePixelRatio||1); W=innerWidth; H=innerHeight; cv.width=W*d; cv.height=H*d; cv.style.width=W+"px"; cv.style.height=H+"px"; g.setTransform(d,0,0,d,0,0);
    fall=Array.from({length:Math.round(Math.min(46,Math.max(18,W/30)))},()=>petal(true)); };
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
  document.querySelector(".brand .mark").appendChild(make(`<svg class="ny-hat" viewBox="0 0 40 46" aria-hidden="true"><path d="M20 6 36 40H4Z" fill="#23376e"/><path d="M14 19 27 21M9 29l22 3" stroke="#e8b949" stroke-width="4"/><circle cx="20" cy="7" r="6" fill="#e0486b"/><ellipse cx="20" cy="40" rx="16" ry="3.5" fill="#e8b949"/></svg>`));
  ["#bnView","#featStage"].forEach(s=>document.querySelector(s)?.appendChild(make('<div class="ny-cap" aria-hidden="true"></div>')));
  const footer=document.querySelector("footer"); footer.parentNode.insertBefore(make('<div class="ny-foot" aria-hidden="true"></div>'),footer);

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
    fall=Array.from({length:Math.round(Math.min(60,Math.max(18,W/24)))},()=>piece(true)); };
  const explode=(x,y,c)=>{ const n=W<600?30:46, sp=rnd(70,150); for(let i=0;i<n;i++){ const a=Math.PI*2*i/n+rnd(-.08,.08), v=sp*rnd(.55,1.05); sparks.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,life:rnd(.9,1.5),age:0,c}); } };
  const draw=dt=>{ g.clearRect(0,0,W,H);
    next-=dt; if(next<=0){ next=rnd(.7,1.5); rockets.push({x:rnd(W*.08,W*.92),y:H,ty:rnd(H*.12,H*.5),c:pickOne(COL)}); }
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
