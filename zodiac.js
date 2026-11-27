/* =====================================================================
   MINI GAME: Thông điệp tuần này theo cung hoàng đạo
   Khách chọn ngày + tháng sinh → bốc 1 trong 3 lá bài → nhận thông điệp tuần,
   màu / số / loài hoa may mắn và một bó hoa của tiệm.
   · Mỗi thứ Hai tự đổi thông điệp; trong cùng một tuần, 12 cung luôn nhận 12 thông điệp khác nhau.
   · Ngày sinh và lá bài đã bốc chỉ lưu trên máy khách (localStorage), không gửi đi đâu.
   · Muốn thêm / sửa lời nhắn: sửa các danh sách bên dưới (càng nhiều câu, càng ít lặp lại).
   Dùng các hàm có sẵn trong app.js: $, esc, icon, vnd, cover, S, toast, copy.
   ===================================================================== */
(()=>{
const SIGNS=[   // [tên, biểu tượng, từ ngày/tháng, đến ngày/tháng, nhóm, nét tính cách]
  ["Ma Kết","♑",[22,12],[19,1],"Đất","kiên trì và đáng tin"],
  ["Bảo Bình","♒",[20,1],[18,2],"Khí","độc lập và nhiều ý tưởng"],
  ["Song Ngư","♓",[19,2],[20,3],"Nước","mơ mộng và giàu cảm xúc"],
  ["Bạch Dương","♈",[21,3],[19,4],"Lửa","nhiệt huyết và dám nghĩ dám làm"],
  ["Kim Ngưu","♉",[20,4],[20,5],"Đất","điềm tĩnh và yêu cái đẹp"],
  ["Song Tử","♊",[21,5],[20,6],"Khí","linh hoạt và hoạt ngôn"],
  ["Cự Giải","♋",[21,6],[22,7],"Nước","chu đáo và giàu tình thương"],
  ["Sư Tử","♌",[23,7],[22,8],"Lửa","rạng rỡ và hào phóng"],
  ["Xử Nữ","♍",[23,8],[22,9],"Đất","tỉ mỉ và tinh tế"],
  ["Thiên Bình","♎",[23,9],[22,10],"Khí","hoà nhã và có gu thẩm mỹ"],
  ["Bọ Cạp","♏",[23,10],[21,11],"Nước","sâu sắc và quyết đoán"],
  ["Nhân Mã","♐",[22,11],[21,12],"Lửa","phóng khoáng và lạc quan"]
];
const MESSAGES=[   // thông điệp chính của tuần (24 câu – 12 cung mỗi tuần luôn khác nhau)
  "Tuần này hợp để bắt đầu lại một việc bạn từng bỏ dở. Đi chậm thôi, nhưng đừng dừng.",
  "Một lời hỏi thăm nhỏ từ bạn có thể làm sáng cả ngày của ai đó. Đừng ngại gửi đi.",
  "Bạn đã cố gắng nhiều rồi. Tuần này hãy cho phép mình nghỉ ngơi mà không thấy có lỗi.",
  "Có một tin vui đang trên đường đến. Giữ tâm trạng nhẹ nhàng để đón nó nhé.",
  "Hãy nói “không” với một việc khiến bạn mệt mỏi, để dành chỗ cho điều bạn thật sự yêu thích.",
  "Tuần của những cuộc gặp gỡ. Một người quen cũ có thể mang đến cơ hội mới.",
  "Sắp xếp lại góc nhỏ của mình – bàn làm việc, căn phòng – tinh thần bạn cũng sẽ gọn gàng theo.",
  "Đừng so sánh mình với người khác. Bông hoa nào cũng có mùa nở của riêng nó.",
  "Một quyết định bạn đang phân vân sẽ rõ ràng hơn vào giữa tuần. Hãy tin trực giác.",
  "Dành một buổi tối cho gia đình. Những bữa cơm giản dị là điều quý giá nhất.",
  "Tuần này tài chính ổn định nếu bạn chi tiêu có kế hoạch. Thưởng cho mình một món nhỏ thôi nhé.",
  "Hãy học thêm một điều mới, dù chỉ 15 phút mỗi ngày. Bạn sẽ bất ngờ với chính mình.",
  "Lắng nghe nhiều hơn nói một chút – bạn sẽ hiểu ra điều người thân muốn gửi gắm.",
  "Nụ cười của bạn là bùa may mắn của tuần. Mang nó theo mọi nơi.",
  "Có thể có chút xáo trộn đầu tuần, nhưng mọi thứ sẽ vào nếp trước cuối tuần.",
  "Tuần đẹp để bày tỏ tình cảm. Một bó hoa, một tấm thiệp – đơn giản mà chạm tới tim.",
  "Đừng ôm hết việc một mình. Nhờ giúp đỡ cũng là một cách mạnh mẽ.",
  "Bạn đang đi đúng hướng. Kết quả chưa đến không có nghĩa là nó sẽ không đến.",
  "Hãy ra ngoài, đón chút nắng và gió. Năng lượng của bạn sẽ được nạp đầy.",
  "Tuần này hợp để tha thứ – cho người khác, và cho chính mình.",
  "Một ý tưởng sáng tạo sẽ nảy ra khi bạn thư giãn. Hãy ghi lại ngay kẻo quên.",
  "Giữ lời hứa nhỏ với bản thân: ngủ sớm hơn, uống đủ nước. Cơ thể sẽ cảm ơn bạn.",
  "Người ở cạnh bạn lúc này rất đáng trân trọng. Hãy nói cho họ biết điều đó.",
  "Tuần của sự bình yên. Không cần làm gì lớn lao, chỉ cần sống chậm và đủ đầy."
];
const CARDS=[   // 3 lá bài = 3 chủ đề, mỗi chủ đề 12 lời khuyên ngắn
  { name:"Tình cảm", mark:"💗", tips:[
    "Chủ động nhắn tin trước, đừng chờ đợi.","Một món quà nhỏ bất ngờ sẽ làm ai đó vui cả tuần.",
    "Hẹn một buổi cà phê với người bạn lâu ngày chưa gặp.","Nói lời cảm ơn thật lòng với người bên cạnh.",
    "Bớt một chút tự ái, thêm một chút bao dung.","Cùng nhau làm một việc nhỏ: nấu ăn, đi dạo, cắm hoa.",
    "Lắng nghe trọn vẹn, không vội đưa lời khuyên.","Đừng để hiểu lầm qua đêm – nói chuyện sớm nhé.",
    "Người độc thân: một cuộc trò chuyện thú vị đang chờ bạn.","Viết vài dòng tay tặng người thương.",
    "Dành trọn một buổi tối không điện thoại cho nhau.","Khen một điều bạn quý ở người ấy." ] },
  { name:"Công việc", mark:"🌿", tips:[
    "Làm việc khó nhất vào buổi sáng.","Chia mục tiêu lớn thành ba bước nhỏ.",
    "Một lời góp ý thẳng thắn sẽ giúp bạn tiến xa.","Dọn hộp thư và danh sách việc cần làm.",
    "Hợp tác sẽ hiệu quả hơn tự làm một mình.","Đừng ngại đề xuất ý tưởng mới trong cuộc họp.",
    "Kiểm tra kỹ giấy tờ, con số trước khi gửi.","Nghỉ 5 phút mỗi giờ để giữ đầu óc minh mẫn.",
    "Một cơ hội đến từ người bạn ít ngờ tới.","Hoàn thành việc cũ trước khi nhận việc mới.",
    "Ghi lại thành công nhỏ mỗi ngày để có động lực.","Tuần hợp để học một kỹ năng mới." ] },
  { name:"Bản thân", mark:"✨", tips:[
    "Ngủ sớm hơn 30 phút mỗi tối.","Đặt một bình hoa nhỏ trên bàn – tâm trạng sẽ khác hẳn.",
    "Đi bộ 20 phút, không tai nghe, chỉ có bạn và gió.","Uống đủ nước và ăn thêm rau xanh.",
    "Viết ra ba điều bạn biết ơn mỗi tối.","Mặc bộ đồ bạn thích nhất, dù không đi đâu.",
    "Tắt thông báo mạng xã hội một buổi.","Nghe lại bài hát gắn với kỷ niệm đẹp.",
    "Tự nấu một bữa thật ngon cho mình.","Dọn tủ quần áo, cho đi những gì không dùng.",
    "Đọc vài trang sách trước khi ngủ.","Cho phép mình chậm lại khi thấy mệt." ] }
];
const COLORS=[["Hồng phấn","#f2b8c6"],["Xanh bạc hà","#a8d8c8"],["Vàng nắng","#f6d365"],["Trắng ngà","#f4efe3"],
  ["Tím oải hương","#c3b1e1"],["Cam đào","#f7b89a"],["Xanh lá non","#b5d99c"],["Đỏ rượu vang","#9b2c3b"],
  ["Xanh da trời","#9cc7ea"],["Nâu đất","#a47551"],["Be cát","#e3cfae"],["Xanh rêu","#7c8c58"]];
const FLOWERS=[["Hoa hồng phấn","sự dịu dàng và biết ơn"],["Hoa cúc hoạ mi","sự trong trẻo, khởi đầu mới"],
  ["Hoa tulip","tình yêu chân thành"],["Hoa baby","tình cảm bền lâu"],["Hoa hướng dương","niềm tin và lạc quan"],
  ["Hoa cẩm tú cầu","sự thấu hiểu"],["Hoa mẫu đơn","may mắn và thịnh vượng"],["Hoa oải hương","bình yên, thư thái"],
  ["Hoa cát tường","mọi việc hanh thông"],["Hoa lan","sự thanh lịch, bền bỉ"],["Hoa thược dược","lời cảm ơn chân thành"],
  ["Hoa cẩm chướng","tình thương của gia đình"]];

/* ---------- dates ---------- */
function signOf(d,m){ return SIGNS.findIndex(([, ,a,b])=>(m===a[1]&&d>=a[0])||(m===b[1]&&d<=b[0])); }   // every sign spans two months
function weekStart(now=new Date()){ const d=new Date(now.getFullYear(),now.getMonth(),now.getDate()); d.setDate(d.getDate()-((d.getDay()+6)%7)); return d; }   // Monday
const WEEK=weekStart(), WEEK_N=Math.round(WEEK.getTime()/6048e5);           // number of weeks since 1970: changes every Monday
const WEEK_END=new Date(WEEK); WEEK_END.setDate(WEEK.getDate()+6);
const dm=d=>`${pad2(d.getDate())}/${pad2(d.getMonth()+1)}`;
const pick=(list,a,b)=>list[((a%list.length)+list.length+b)%list.length];

/* ---------- what each sign gets this week ---------- */
function reading(sign,card){
  const w=WEEK_N, s=sign;
  return { message:MESSAGES[(w*5+s*7)%MESSAGES.length],                   // 7 and 24 share no factor → 12 different messages a week
    tip:pick(CARDS[card].tips,w*3,s*5+card), color:pick(COLORS,w*7,s*5), number:1+((w*3+s*7+card)%9), flower:pick(FLOWERS,w*5,s*7) };
}
function luckyBouquet(sign){
  const list=(S.all||[]).filter(p=>p.status==="ok"); if(!list.length) return null;
  return list[(WEEK_N*7+sign*5)%list.length];
}

/* ---------- section ---------- */
const sec=document.createElement("section");
sec.className="wrap zodiac"; sec.id="zodiac"; sec.setAttribute("aria-labelledby","zdTitle");
sec.innerHTML=`<div class="zd-box">
  <div class="zd-intro">
    <span class="zd-eyebrow">Mini game · Tuần ${dm(WEEK)} – ${dm(WEEK_END)}</span>
    <h2 id="zdTitle">Thông điệp tuần này cho cung của bạn</h2>
    <p>Nhập ngày sinh, rồi bốc một lá bài để nhận lời nhắn nhỏ, màu may mắn và bó hoa hợp với bạn trong tuần.</p>
    <form class="zd-form" id="zdForm" novalidate>
      <label class="sr-only" for="zdDay">Ngày sinh</label>
      <select id="zdDay" required><option value="">Ngày</option>${Array.from({length:31},(_,i)=>`<option>${i+1}</option>`).join("")}</select>
      <label class="sr-only" for="zdMonth">Tháng sinh</label>
      <select id="zdMonth" required><option value="">Tháng</option>${Array.from({length:12},(_,i)=>`<option value="${i+1}">Tháng ${i+1}</option>`).join("")}</select>
      <button class="btn btn-primary" type="submit">Xem thông điệp</button>
    </form>
    <p class="zd-err" id="zdErr" role="alert"></p>
    <p class="zd-note">Chỉ để giải trí 🌸 · Ngày sinh chỉ lưu trên máy của bạn.</p>
  </div>
  <div class="zd-play" id="zdPlay" hidden></div>
</div>`;
const anchor=$("moments")||$("shop")?.nextElementSibling; anchor?anchor.before(sec):document.querySelector("main").appendChild(sec);

const Z={ ...store.get("oomai_zodiac",{}) };            // { d, m, week, card }
if(Z.d&&Z.m){ $("zdDay").value=Z.d; $("zdMonth").value=Z.m; }

function show(focus){
  const sign=signOf(Z.d,Z.m), [name,sym,from,to,elem,trait]=SIGNS[sign], chosen=Z.week===WEEK_N?Z.card:null;
  $("zdPlay").hidden=false;
  $("zdPlay").innerHTML=`
    <div class="zd-sign"><span class="zd-sym" aria-hidden="true">${sym}︎</span>
      <div><b>${name}</b><small>${pad2(from[0])}/${pad2(from[1])} – ${pad2(to[0])}/${pad2(to[1])} · nhóm ${elem} · ${trait}</small></div>
      <button type="button" class="zd-change" id="zdChange">Đổi ngày sinh</button></div>
    <p class="zd-ask" id="zdAsk">${chosen==null?"Hít một hơi thật sâu, rồi chọn một lá bài 👇":"Lá bài tuần này của bạn:"}</p>
    <div class="zd-cards" role="group" aria-label="Ba lá bài">${CARDS.map((c,i)=>{ const r=reading(sign,i), open=chosen===i||(chosen!=null&&Z.peek?.includes(i)); return `
      <button type="button" class="zd-card${open?" open":""}${chosen===i?" chosen":""}" data-card="${i}" aria-pressed="${open}" aria-label="${open?`Lá ${c.name}: ${esc(r.tip)}`:`Lá bài ${i+1}, chưa lật`}">
        <span class="zd-inner"><span class="zd-back" aria-hidden="true"><svg class="icon"><use href="#i-ornament"/></svg><i>oomaichua</i></span>
        <span class="zd-front"><em>${c.mark}</em><b>${c.name}</b><span>${esc(r.tip)}</span></span></span>
      </button>`; }).join("")}</div>
    <div class="zd-result" id="zdResult" aria-live="polite">${chosen==null?"":result(sign,chosen)}</div>`;
  const bq=$("zdResult").querySelector("img[data-zd]"); if(bq) cover(bq,luckyBouquet(sign),0,400);
  if(focus) $(focus)?.focus({preventScroll:true});
}
function result(sign,card){
  const r=reading(sign,card), p=luckyBouquet(sign);
  return `<h3 tabindex="-1" id="zdResultTitle">Thông điệp tuần này</h3>
    <p class="zd-msg">${esc(r.message)}</p>
    <ul class="zd-lucky">
      <li><small>Màu may mắn</small><span><i class="zd-dot" style="background:${r.color[1]}"></i>${r.color[0]}</span></li>
      <li><small>Con số may mắn</small><span>${r.number}</span></li>
      <li><small>Loài hoa may mắn</small><span>${r.flower[0]}</span><em>${r.flower[1]}</em></li>
    </ul>
    ${p?`<div class="zd-bouquet"><a href="#hoa/${esc(p.id)}" class="zd-bq-pic" aria-label="Xem ${esc(p.name)}"><img alt="" data-zd></a>
      <div><small>Bó hoa may mắn tuần này</small><b>${esc(p.name)}</b><span class="price">${vnd(p.price)}</span>
        <div class="zd-bq-act"><a class="btn btn-outline" href="#hoa/${esc(p.id)}">Xem chi tiết</a><button type="button" class="btn btn-primary" data-add="${esc(p.id)}">${icon("bag")}Thêm vào giỏ</button></div></div></div>`:""}
    <div class="zd-more"><button type="button" class="btn btn-outline" id="zdPeek">Lật hai lá còn lại</button><button type="button" class="btn btn-outline" id="zdShare">${icon("share")}Chia sẻ</button></div>`;
}

$("zdForm").addEventListener("submit",e=>{
  e.preventDefault();
  const d=+$("zdDay").value, m=+$("zdMonth").value, max=[31,29,31,30,31,30,31,31,30,31,30,31][m-1];
  if(!d||!m){ $("zdErr").textContent="Bạn chọn đủ ngày và tháng sinh nhé."; return; }
  if(d>max){ $("zdErr").textContent=`Tháng ${m} chỉ có ${max} ngày, bạn kiểm tra lại nhé.`; return; }
  $("zdErr").textContent="";
  if(Z.d!==d||Z.m!==m){ Z.week=null; Z.card=null; Z.peek=[]; }
  Object.assign(Z,{d,m}); store.set("oomai_zodiac",Z);
  show(); $("zdPlay").scrollIntoView({behavior:reduceMotion?"auto":"smooth",block:"nearest"});
});
$("zdPlay").addEventListener("click",e=>{
  const c=e.target.closest("[data-card]");
  if(c){
    const i=+c.dataset.card;
    if(Z.week!==WEEK_N||Z.card==null){ Z.week=WEEK_N; Z.card=i; Z.peek=[]; store.set("oomai_zodiac",Z);
      c.classList.add("open","chosen");                           // flip first, then fill in the reading
      setTimeout(()=>show("zdResultTitle"),reduceMotion?0:650); }
    return;
  }
  if(e.target.closest("#zdChange")){ $("zdPlay").hidden=true; $("zdDay").focus(); return; }
  if(e.target.closest("#zdPeek")){ Z.peek=[0,1,2]; store.set("oomai_zodiac",Z); $("zdPlay").querySelectorAll(".zd-card").forEach(x=>x.classList.add("open")); e.target.closest("#zdPeek").remove(); return; }
  if(e.target.closest("#zdShare")){
    const sign=signOf(Z.d,Z.m), r=reading(sign,Z.card), text=`Thông điệp tuần ${dm(WEEK)} – ${dm(WEEK_END)} cho ${SIGNS[sign][0]}: “${r.message}” – bốc bài tại tiệm hoa ${SHOP_NAME}`;
    const url=/^https?:$/.test(location.protocol)?new URL("#zodiac",document.baseURI).href:location.href;
    if(navigator.share) navigator.share({ title:`Thông điệp tuần này · ${SHOP_NAME}`, text, url }).catch(()=>{});
    else copy(`${text}\n${url}`).then(ok=>toast(ok?"Đã sao chép thông điệp – dán vào đâu cũng được":"Chưa sao chép được"));
  }
});
// a card already drawn this week shows again at once; its lucky bouquet appears when the bouquets have loaded
if(Z.d&&Z.m&&Z.week===WEEK_N){ show(); const t=setInterval(()=>{ if(S.all&&S.all.length){ clearInterval(t); show(); } },400); setTimeout(()=>clearInterval(t),20000); }
})();
