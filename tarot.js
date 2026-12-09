/* =====================================================================
   TAROT HOA – mini game trong "Góc nhỏ cho bạn" (tải khi khách mở thẻ Tarot, xem zodiac.js)
   Khách chọn chủ đề → xáo bài → chọn 3 lá trong 6 lá trải ra (rút từ đủ 78 lá)
   → Tình huống · Thử thách · Lời khuyên, mỗi lá xuôi hoặc ngược → tổng kết + bó hoa gợi ý.
   · 22 lá Ẩn chính: nghĩa xuôi / ngược riêng cho từng chủ đề, mỗi lá gắn một loài hoa.
   · 56 lá Ẩn phụ: 4 bộ – Gậy (hoa lay ơn), Cốc (hoa tulip), Kiếm (hoa hồng gai), Tiền (hoa cúc vàng).
   · Hình lá bài vẽ bằng SVG ngay trong trang (không tải ảnh). Không lưu gì, không gửi gì đi.
   Dùng các hàm có sẵn trong app.js: $, esc, icon, vnd, cover, S, toast, copy, reduceMotion, SHOP_NAME.
   ===================================================================== */
(()=>{
const TOPICS=[["tc","💗","Tình cảm"],["sn","💼","Sự nghiệp"],["gd","🏡","Gia đình"],["sk","🌿","Sức khoẻ"]];
const POS=[["Tình huống","điều đang diễn ra"],["Thử thách","điều cần vượt qua"],["Lời khuyên","hướng đi cho bạn"]];
const ROMAN=["0","I","II","III","IV","V","VI","VII","VIII","IX","X","XI","XII","XIII","XIV","XV","XVI","XVII","XVIII","XIX","XX","XXI"];

/* ---------- 22 lá Ẩn chính ----------
   [tên, tên gốc, loài hoa, biểu tượng, màu hoa, số cánh,
    [xuôi: tình cảm, sự nghiệp, gia đình, sức khoẻ], [ngược: …], thử thách, lời khuyên] */
const MAJOR=[
 ["Kẻ Khờ","The Fool","Hoa cúc dại","✦","#f4efe3",8,
  ["Một mối quan hệ mới mẻ, nhẹ nhàng đang mở ra – hãy đến với nó bằng trái tim cởi mở.","Bạn đang đứng trước một khởi đầu: công việc mới, dự án mới, hay một hướng đi chưa ai thử.","Gia đình đang có một thay đổi tươi mới, như chuyển nhà, đón thành viên mới hay một chuyến đi chung.","Cơ thể đang muốn được vận động và thử điều mới – một môn thể thao, một thói quen lành mạnh."],
  ["Bạn có thể đang lao vào chuyện tình cảm hơi vội, chưa kịp hiểu rõ người kia.","Một quyết định công việc đang thiếu chuẩn bị – nhiệt huyết thôi chưa đủ.","Có người trong nhà đang hành động thiếu suy nghĩ, khiến mọi người lo lắng.","Sự chủ quan có thể dẫn đến va chạm, mệt mỏi – cẩn thận khi di chuyển, vận động."],
  "Thử thách là nỗi sợ bước ra khỏi vùng an toàn – hoặc ngược lại, quá liều lĩnh khi chưa nhìn kỹ.",
  "Hãy bắt đầu, dù chưa hoàn hảo. Mang theo sự tò mò và một chút cẩn trọng."],
 ["Nhà Ảo Thuật","The Magician","Hoa diên vĩ","✧","#7d6bc4",6,
  ["Bạn đang có đủ sức hút và sự chủ động để vun đắp mối quan hệ theo ý mình.","Kỹ năng và nguồn lực của bạn đã sẵn sàng – đây là lúc biến ý tưởng thành hiện thực.","Bạn là người kết nối, có thể khéo léo hoá giải những chuyện còn vướng mắc trong nhà.","Bạn có thể chủ động cải thiện sức khoẻ bằng chính thói quen hằng ngày của mình."],
  ["Lời nói ngọt ngào nhưng hành động chưa đi kèm – hãy nhìn vào việc làm hơn lời hứa.","Bạn có tài nhưng đang phân tán, chưa dồn sức vào đúng việc.","Có sự thiếu rõ ràng trong cách trao đổi giữa các thành viên.","Năng lượng bị tiêu hao vào quá nhiều việc cùng lúc, dễ kiệt sức."],
  "Thử thách là sự tập trung: bạn có đủ công cụ, nhưng cần chọn đúng một việc để làm đến nơi.",
  "Dùng những gì bạn đang có. Hãy hành động ngay hôm nay, bằng một bước thật cụ thể."],
 ["Nữ Tư Tế","The High Priestess","Hoa sen","☾","#f2b8c6",8,
  ["Có những cảm xúc chưa được nói ra. Trực giác của bạn đang hiểu đúng người ấy.","Đây là lúc quan sát và lắng nghe hơn là hành động vội – thông tin quan trọng sắp đến.","Có điều gì đó người thân chưa kể. Sự tinh tế của bạn giúp mọi người mở lòng.","Cơ thể đang gửi tín hiệu nhỏ – hãy lắng nghe giấc ngủ, chu kỳ và cảm xúc của mình."],
  ["Bạn đang phớt lờ cảm giác của chính mình, hoặc có điều bị giấu kín trong mối quan hệ.","Thiếu thông tin khiến bạn dễ quyết định sai – hãy hỏi rõ trước khi làm.","Những điều không nói ra đang tạo khoảng cách trong nhà.","Căng thẳng kéo dài đang ảnh hưởng đến giấc ngủ và tâm trạng."],
  "Thử thách là tin vào trực giác khi mọi thứ còn mơ hồ, chưa có câu trả lời rõ ràng.",
  "Hãy im lặng một chút và lắng nghe bên trong. Câu trả lời bạn cần đã có sẵn."],
 ["Hoàng Hậu","The Empress","Hoa mẫu đơn","♀","#e98aa6",10,
  ["Tình cảm đang nảy nở, ấm áp và đầy sự chăm sóc dành cho nhau.","Công sức của bạn bắt đầu cho trái ngọt – một giai đoạn sinh sôi, sáng tạo.","Không khí gia đình ấm cúng, có thể có tin vui hay một dịp sum họp.","Cơ thể khoẻ mạnh nhờ được nuôi dưỡng tốt – ăn ngon, ngủ đủ, gần thiên nhiên."],
  ["Bạn đang cho đi quá nhiều mà quên chăm sóc chính mình trong mối quan hệ.","Sự sáng tạo đang bế tắc, công việc thiếu sức sống.","Bạn ôm hết việc nhà, cảm thấy mệt mà không ai hay.","Cần chú ý dinh dưỡng, nghỉ ngơi nhiều hơn và lắng nghe cơ thể."],
  "Thử thách là cho phép mình được nhận, không chỉ luôn là người cho đi.",
  "Hãy nuôi dưỡng – bản thân, mối quan hệ và ước mơ – bằng sự kiên nhẫn dịu dàng."],
 ["Hoàng Đế","The Emperor","Hoa lan hổ","♔","#d9822b",6,
  ["Mối quan hệ cần sự ổn định và cam kết rõ ràng – một người đáng tin đang ở bên bạn.","Kỷ luật và kế hoạch giúp bạn nắm quyền chủ động, có thể được giao trọng trách.","Một người trong nhà đóng vai trò trụ cột, giữ mọi thứ vững vàng.","Sinh hoạt có nề nếp sẽ giúp sức khoẻ ổn định lâu dài."],
  ["Sự kiểm soát hoặc cứng nhắc đang làm mối quan hệ ngột ngạt.","Bất đồng với cấp trên hoặc cách quản lý quá cứng đang gây áp lực.","Có người quá áp đặt, khiến các thành viên khác ngại chia sẻ.","Ôm việc quá sức – cả cơ thể lẫn đầu óc đều cần được thả lỏng."],
  "Thử thách là cân bằng giữa giữ nguyên tắc và mềm mỏng với người khác.",
  "Hãy lập kế hoạch rõ ràng và giữ lời. Sự vững vàng của bạn là điểm tựa."],
 ["Giáo Hoàng","The Hierophant","Hoa huệ trắng","⚜","#f6f1e6",6,
  ["Mối quan hệ hướng đến sự nghiêm túc, có thể được gia đình hai bên ủng hộ.","Học hỏi từ người đi trước hoặc làm theo cách bài bản sẽ giúp bạn tiến bộ.","Nếp nhà, truyền thống là sợi dây gắn kết mọi người lúc này.","Nghe theo lời khuyên của chuyên gia, bác sĩ sẽ có lợi cho bạn."],
  ["Áp lực từ quan niệm hoặc gia đình khiến bạn khó sống thật với cảm xúc.","Bạn đang thấy gò bó trong khuôn khổ cũ, muốn làm theo cách riêng.","Khác biệt thế hệ đang tạo ra những lần không hiểu nhau.","Đừng tin những lời mách bảo thiếu căn cứ về sức khoẻ."],
  "Thử thách là dung hoà giữa điều mọi người mong đợi và điều bạn thật sự muốn.",
  "Hãy tìm một người đi trước để hỏi. Một lời khuyên đúng lúc rất quý."],
 ["Tình Nhân","The Lovers","Hoa hồng","♥","#d64560",12,
  ["Một kết nối sâu sắc, đồng điệu – bạn và người ấy đang thật sự hiểu nhau.","Một cơ hội hợp tác tốt đến, hoặc bạn tìm thấy công việc mình thật sự yêu.","Sự hoà hợp và yêu thương giúp gia đình thêm gắn bó.","Tinh thần vui vẻ, được yêu thương đang giúp cơ thể khoẻ hơn."],
  ["Có sự lệch nhịp về mong muốn, hoặc bạn đang phân vân giữa hai lựa chọn.","Một lựa chọn quan trọng đang bị trì hoãn vì sợ sai.","Bất đồng về cách sống khiến các thành viên xa nhau một chút.","Cảm xúc bất ổn trong tình cảm đang ảnh hưởng đến giấc ngủ."],
  "Thử thách là lựa chọn bằng trái tim nhưng vẫn tỉnh táo với những giá trị của mình.",
  "Hãy chọn điều khiến bạn được là chính mình. Thành thật là nền móng của mọi gắn kết."],
 ["Cỗ Xe","The Chariot","Hoa thược dược","➶","#c0443f",14,
  ["Bạn chủ động và quyết tâm vun đắp – mối quan hệ đang tiến về phía trước.","Quyết tâm cao giúp bạn vượt qua cạnh tranh, đạt được mục tiêu đã đặt ra.","Cả nhà cùng hướng về một mục tiêu chung, như sửa nhà hay một kế hoạch lớn.","Sức bền tốt – đây là thời điểm hợp để bắt đầu luyện tập nghiêm túc."],
  ["Hai người đang kéo về hai hướng khác nhau, cần ngồi lại cùng nhau.","Bạn mất phương hướng hoặc bị cuốn vào quá nhiều việc, khó kiểm soát.","Mâu thuẫn nhỏ vì mỗi người một ý, chưa ai chịu nhường.","Đi lại nhiều, căng thẳng – cẩn thận khi tham gia giao thông."],
  "Thử thách là giữ hướng đi khi có nhiều lực kéo bạn về các phía khác nhau.",
  "Hãy đặt một mục tiêu rõ ràng và tiến về đó. Sự quyết tâm sẽ mở đường."],
 ["Sức Mạnh","Strength","Hoa ly cam","∞","#f08a3c",6,
  ["Sự dịu dàng và kiên nhẫn của bạn đang cảm hoá được người ấy.","Bạn đủ bản lĩnh để xử lý việc khó mà không cần gay gắt.","Lòng bao dung giúp gia đình vượt qua một giai đoạn căng thẳng.","Sức sống dồi dào, tinh thần vững vàng giúp cơ thể hồi phục tốt."],
  ["Bạn nghi ngờ bản thân, sợ mình không đủ tốt cho mối quan hệ.","Thiếu tự tin khiến bạn bỏ lỡ cơ hội thể hiện mình.","Cảm xúc dồn nén dễ bùng ra thành những lời nói nóng giận.","Mệt mỏi, thiếu năng lượng – cơ thể cần được nghỉ và bồi bổ."],
  "Thử thách là chế ngự cảm xúc nóng vội, dùng sự mềm mỏng thay cho sức ép.",
  "Hãy tin vào sức mạnh dịu dàng bên trong bạn. Kiên nhẫn sẽ thắng."],
 ["Ẩn Sĩ","The Hermit","Hoa thạch thảo","✶","#a98bd6",10,
  ["Bạn cần khoảng lặng để hiểu mình thật sự muốn gì trong tình cảm.","Đây là lúc học sâu, làm việc độc lập và chín chắn.","Bạn cần chút không gian riêng – điều đó không làm tình thân giảm đi.","Nghỉ ngơi, thiền, đi bộ một mình sẽ giúp bạn phục hồi."],
  ["Bạn đang thu mình quá mức, khiến người kia khó lòng tiếp cận.","Làm việc một mình quá lâu khiến bạn bỏ lỡ sự hỗ trợ từ người khác.","Có người trong nhà đang cô đơn, cần được hỏi han.","Sự cô lập đang ảnh hưởng đến tinh thần – hãy gặp gỡ bạn bè."],
  "Thử thách là phân biệt giữa cần ở một mình và đang trốn tránh.",
  "Hãy dành thời gian tĩnh lặng để nghe lòng mình, rồi bước ra với câu trả lời."],
 ["Bánh Xe Số Phận","Wheel of Fortune","Hoa cẩm tú cầu","☸","#8fb2e3",12,
  ["Vận may tình cảm đang xoay chuyển theo hướng tốt – có thể là một cuộc gặp gỡ định mệnh.","Cơ hội bất ngờ xuất hiện, thời thế đang thuận lợi cho bạn.","Một thay đổi trong gia đình mang lại điều tốt đẹp hơn mong đợi.","Sức khoẻ đang bước vào giai đoạn cải thiện rõ rệt."],
  ["Những điều ngoài tầm kiểm soát đang làm mối quan hệ chao đảo.","Một kế hoạch bị trì hoãn hoặc thay đổi bất ngờ.","Chuyện cũ lặp lại như một vòng quẩn chưa được giải quyết.","Thói quen cũ không tốt đang quay lại – cần dừng vòng lặp ấy."],
  "Thử thách là chấp nhận những điều bạn không kiểm soát được và thích nghi với nó.",
  "Hãy thuận theo dòng chảy và nắm lấy cơ hội khi nó đến. Mọi thứ đều có lúc xoay vần."],
 ["Công Lý","Justice","Hoa cát tường","⚖","#b9a0d8",8,
  ["Mối quan hệ cần sự công bằng – cho và nhận cân bằng giữa hai người.","Một quyết định, hợp đồng hay sự đánh giá công bằng đang đến với bạn.","Mọi chuyện trong nhà cần được nói rõ ràng, phân chia hợp lý.","Cân bằng giữa làm và nghỉ sẽ giúp cơ thể ổn định."],
  ["Có sự thiếu công bằng hoặc thiếu trung thực đang làm tổn thương nhau.","Cẩn thận với giấy tờ, hợp đồng hoặc những đánh giá chưa khách quan.","Ai đó thấy mình bị đối xử chưa công bằng trong nhà.","Mất cân bằng trong ăn uống, sinh hoạt đang để lại hệ quả."],
  "Thử thách là nhìn sự việc khách quan, kể cả khi điều đó không có lợi cho mình.",
  "Hãy trung thực và công bằng – với người khác và với chính mình."],
 ["Người Treo Ngược","The Hanged Man","Hoa lan hồ điệp","⟡","#e3a6d8",5,
  ["Mối quan hệ đang tạm dừng để mỗi người nhìn lại – đôi khi chờ đợi là cần thiết.","Công việc chững lại, nhưng đây là lúc nhìn vấn đề từ một góc khác.","Nhường nhịn một chút sẽ giúp gia đình qua được bế tắc.","Cơ thể cần được nghỉ ngơi thật sự, đừng ép mình."],
  ["Bạn đang hy sinh quá nhiều mà không nhận lại được gì.","Trì hoãn quá lâu khiến cơ hội trôi qua.","Ai đó đang chịu đựng một mình, không dám nói ra.","Sự trì trệ, ít vận động đang làm bạn uể oải."],
  "Thử thách là kiên nhẫn chờ đợi khi chưa thể thay đổi được gì ngay.",
  "Hãy thử nhìn từ một góc khác. Buông bỏ một chút, bạn sẽ thấy lối ra."],
 ["Sự Chuyển Hoá","Death","Hoa khô","❀","#c8a27a",8,
  ["Một giai đoạn tình cảm khép lại để mở ra điều mới chín chắn hơn.","Một công việc, một cách làm cũ kết thúc – nhường chỗ cho hướng đi mới.","Gia đình bước sang giai đoạn mới, như con cái trưởng thành, ra ở riêng.","Đây là lúc bỏ hẳn một thói quen không tốt để cơ thể tái tạo."],
  ["Bạn đang níu giữ điều đã không còn phù hợp vì sợ thay đổi.","Nỗi sợ bắt đầu lại khiến bạn mắc kẹt ở vị trí cũ.","Chuyện cũ chưa buông được vẫn làm cả nhà nặng lòng.","Cơ thể cần thay đổi lối sống, đừng chần chừ thêm."],
  "Thử thách là dám để điều cũ ra đi, dù nó từng rất quen thuộc.",
  "Như hoa khô vẫn đẹp theo cách mới, hãy để điều cũ kết thúc thật dịu dàng."],
 ["Tiết Chế","Temperance","Hoa baby","≈","#ffffff",5,
  ["Mối quan hệ hài hoà – hai người biết nhường nhịn và bổ sung cho nhau.","Sự điềm tĩnh, phối hợp tốt giúp công việc tiến triển đều đặn.","Bạn là người hoà giải, giữ cho không khí gia đình êm ấm.","Ăn uống điều độ, sinh hoạt cân bằng đang mang lại hiệu quả tốt."],
  ["Có sự mất cân bằng – một người đang cố gắng nhiều hơn người kia.","Bạn đang làm quá sức hoặc thiếu kiên nhẫn với tiến độ.","Những thái cực trong cách sống khiến mọi người khó hoà hợp.","Ăn uống, ngủ nghỉ thất thường – cơ thể đang lên tiếng."],
  "Thử thách là tìm điểm cân bằng giữa những điều tưởng như trái ngược.",
  "Hãy đi từ từ và vừa phải. Mọi thứ đẹp nhất khi đúng liều lượng."],
 ["Ác Quỷ","The Devil","Hoa anh túc","⛓","#b3141c",4,
  ["Có sự cuốn hút mạnh mẽ, nhưng cũng có thể là ràng buộc khiến bạn khó dứt ra.","Áp lực tiền bạc hoặc công việc khiến bạn thấy mình như bị trói buộc.","Những thói quen hay kỳ vọng cũ đang khiến gia đình mệt mỏi.","Một thói quen khó bỏ – thức khuya, đồ ngọt, điện thoại – đang ảnh hưởng đến bạn."],
  ["Bạn đang dần thoát khỏi một mối quan hệ hay cảm xúc không lành mạnh.","Bạn nhận ra điều trói buộc mình và bắt đầu tìm lối ra.","Gia đình đang cùng nhau vượt qua một áp lực lâu nay.","Bạn đang quyết tâm bỏ một thói quen xấu – rất đáng khen."],
  "Thử thách là nhận ra điều gì đang giữ chân bạn – và hiểu rằng bạn có quyền rời đi.",
  "Hãy gọi tên điều đang ràng buộc mình. Tự do bắt đầu từ việc nhìn thẳng vào nó."],
 ["Toà Tháp","The Tower","Hoa thiên điểu","⚡","#f39a2e",5,
  ["Một sự thật bất ngờ làm mối quan hệ rung chuyển, nhưng giúp mọi thứ rõ ràng hơn.","Thay đổi đột ngột trong công việc – khó khăn trước mắt nhưng mở ra hướng mới.","Một biến cố khiến cả nhà phải thay đổi cách sống, và gắn kết hơn sau đó.","Cơ thể báo động vì làm việc quá sức – cần dừng lại kiểm tra."],
  ["Bạn đang né tránh một cuộc nói chuyện cần thiết vì sợ đổ vỡ.","Bạn cảm nhận được thay đổi sắp đến nhưng chưa dám chuẩn bị.","Căng thẳng âm ỉ cần được giải toả trước khi bùng phát.","Đừng phớt lờ những dấu hiệu nhỏ của cơ thể."],
  "Thử thách là đứng vững khi những điều quen thuộc bị lung lay.",
  "Đừng sợ đổ vỡ – nhiều khi phải dỡ bỏ cái cũ mới xây được cái vững hơn."],
 ["Ngôi Sao","The Star","Hoa cúc hoạ mi","★","#ffffff",14,
  ["Hy vọng trở lại – một tình cảm chữa lành, trong trẻo đang đến.","Bạn tìm lại cảm hứng và niềm tin vào con đường mình chọn.","Sau giai đoạn khó khăn, gia đình đang dần bình yên trở lại.","Cơ thể và tinh thần đang hồi phục tốt – hãy tiếp tục chăm sóc mình."],
  ["Bạn đang mất niềm tin vào tình yêu sau những lần tổn thương.","Cảm giác chán nản, mất động lực đang khiến bạn chững lại.","Ai đó trong nhà đang buồn, cần được tiếp thêm hy vọng.","Tinh thần đi xuống ảnh hưởng đến sức khoẻ – hãy tìm người để chia sẻ."],
  "Thử thách là giữ niềm tin khi kết quả chưa đến ngay.",
  "Hãy tin rằng điều tốt đẹp đang đến. Chăm sóc bản thân như chăm một mầm hoa."],
 ["Mặt Trăng","The Moon","Hoa oải hương","☽","#9d86d1",8,
  ["Có những điều chưa rõ ràng – bạn đang lo lắng hoặc tưởng tượng quá nhiều.","Tình hình công việc còn mơ hồ – đừng vội tin hết những gì nghe được.","Hiểu lầm nhỏ đang làm mọi người khó chịu mà không biết vì sao.","Lo âu, mất ngủ đang ảnh hưởng đến bạn – hãy thư giãn trước khi ngủ."],
  ["Sự thật dần sáng tỏ, những lo lắng trước đó không còn đáng sợ.","Bạn bắt đầu nhìn rõ vấn đề và tìm được hướng giải quyết.","Hiểu lầm được hoá giải sau một lần nói chuyện thẳng thắn.","Giấc ngủ và tinh thần đang cải thiện dần."],
  "Thử thách là bước đi khi chưa thấy rõ đường – tin trực giác nhưng vẫn kiểm chứng sự thật.",
  "Đừng để nỗi sợ dẫn lối. Hỏi rõ, nhìn kỹ, rồi mọi thứ sẽ sáng tỏ."],
 ["Mặt Trời","The Sun","Hoa hướng dương","☀","#f6c23e",16,
  ["Tình cảm rạng rỡ, vui vẻ và đầy tin tưởng – một giai đoạn hạnh phúc.","Thành công và sự công nhận đang đến – công sức của bạn được nhìn thấy.","Gia đình đầm ấm, có thể có tin vui hay một dịp sum vầy.","Năng lượng tràn đầy, sức khoẻ tốt – hãy ra ngoài đón nắng."],
  ["Niềm vui có đó nhưng bị che khuất bởi những lo toan nhỏ.","Thành công đến chậm hơn mong đợi, nhưng vẫn đang trên đường.","Kỳ vọng quá cao khiến niềm vui gia đình bị giảm đi.","Hơi mệt – cần nghỉ ngơi để nạp lại năng lượng."],
  "Thử thách là giữ sự khiêm tốn và chia sẻ niềm vui, thay vì giữ cho riêng mình.",
  "Hãy sống rạng rỡ và lan toả niềm vui. Bạn xứng đáng được hạnh phúc."],
 ["Phán Xét","Judgement","Hoa loa kèn","♪","#fbf6ea",6,
  ["Một cơ hội thứ hai, hoặc bạn nhận ra điều mình thật sự cần trong tình cảm.","Một lời mời, một tiếng gọi đúng lúc giúp bạn bước sang trang mới.","Một mối quan hệ trong nhà đang được hàn gắn – lời tha thứ đang mở ra.","Bạn thức tỉnh về sức khoẻ và quyết tâm thay đổi lối sống."],
  ["Bạn đang tự trách mình quá nhiều về chuyện đã qua.","Sự do dự khiến bạn bỏ lỡ lời mời đang chờ.","Chuyện cũ chưa được tha thứ vẫn tạo khoảng cách.","Bạn biết mình cần thay đổi nhưng còn chần chừ."],
  "Thử thách là tha thứ cho quá khứ để có thể bước tiếp.",
  "Hãy trả lời tiếng gọi bên trong bạn. Một khởi đầu mới đang chờ."],
 ["Thế Giới","The World","Vòng hoa","◯","#9cc7a4",12,
  ["Mối quan hệ trọn vẹn, đủ đầy – có thể tiến tới một cột mốc quan trọng.","Hoàn thành một chặng đường lớn, gặt hái thành quả xứng đáng.","Gia đình viên mãn, mọi người cùng nhau đi qua một chặng đường đẹp.","Cơ thể và tinh thần hài hoà – bạn đang ở trạng thái rất tốt."],
  ["Còn một chút dang dở cần khép lại trước khi tiến xa hơn.","Bạn gần đến đích nhưng còn những việc nhỏ chưa hoàn tất.","Một dự định chung của gia đình còn dang dở.","Đừng bỏ dở việc chăm sóc sức khoẻ khi mới thấy chút tiến bộ."],
  "Thử thách là hoàn thành trọn vẹn chặng cuối, không bỏ ngang.",
  "Hãy ăn mừng những gì bạn đã đạt được, rồi khép lại chương này thật đẹp."]
];

/* ---------- 56 lá Ẩn phụ: [tên lá, xuôi, ngược, lời khuyên] ---------- */
const RANKS=["Át","2","3","4","5","6","7","8","9","10","Thị Đồng","Hiệp Sĩ","Hoàng Hậu","Vua"];
const SUITS=[
 { name:"Gậy", el:"Lửa", flower:"Hoa lay ơn", color:"#e07b3c", topic:[
   "Trong tình cảm, đây là năng lượng của đam mê và sự chủ động.","Với công việc, đây là lúc hành động và theo đuổi dự định.",
   "Trong gia đình, cần một người khởi xướng để mọi việc tiến lên.","Về sức khoẻ, cơ thể đang cần được vận động nhiều hơn."], cards:[
  ["Một nguồn cảm hứng mới bừng lên – một ý tưởng, một đam mê hay một dự định.","Cảm hứng có đó nhưng chưa biết bắt đầu từ đâu, dễ nguội lạnh.","Nắm lấy ý tưởng vừa nảy ra và làm ngay bước đầu tiên."],
  ["Bạn đang lên kế hoạch và nhìn về chân trời xa hơn.","Ngại rời vùng an toàn khiến kế hoạch chỉ nằm trên giấy.","Hãy vạch kế hoạch rõ ràng rồi mạnh dạn bước ra."],
  ["Những nỗ lực đầu tiên bắt đầu có kết quả, cơ hội đang mở rộng.","Kết quả đến chậm hơn mong đợi khiến bạn sốt ruột.","Kiên nhẫn chờ đợi – con thuyền của bạn đang về."],
  ["Niềm vui, sự ổn định và một dịp đáng ăn mừng.","Có chút xáo trộn khiến bạn chưa thấy yên tâm trọn vẹn.","Hãy dành thời gian ăn mừng cùng người thân."],
  ["Cạnh tranh, bất đồng ý kiến khiến mọi thứ hơi hỗn loạn.","Bất đồng đang lắng xuống, mọi người tìm được tiếng nói chung.","Lắng nghe trước khi tranh luận, rồi tìm điểm chung."],
  ["Thành công và sự công nhận từ người xung quanh.","Bạn lo người khác không ghi nhận nỗ lực của mình.","Tự tin nhận lời khen và cảm ơn người đã đồng hành."],
  ["Bạn đang phải giữ vững quan điểm trước nhiều áp lực.","Bạn thấy mệt vì phải chống đỡ quá nhiều thứ một lúc.","Giữ vững điều bạn tin, nhưng chỉ tranh luận khi thật đáng."],
  ["Mọi việc diễn ra nhanh chóng, tin tức đến dồn dập.","Mọi thứ bị chậm lại hoặc rối tung vì quá vội vàng.","Hành động nhanh, nhưng kiểm tra kỹ trước khi gửi đi."],
  ["Bạn đã đi qua nhiều khó khăn và vẫn kiên cường.","Bạn đang kiệt sức và hơi phòng thủ với mọi người.","Gắng thêm một chút nữa, nhưng nhớ nghỉ khi cần."],
  ["Bạn đang gánh quá nhiều trách nhiệm cùng lúc.","Bạn bắt đầu buông bớt gánh nặng và thấy nhẹ nhõm hơn.","Hãy chia bớt việc – bạn không cần mang tất cả một mình."],
  ["Một tin vui, một ý tưởng tươi mới đầy nhiệt huyết.","Hào hứng nhanh nhưng dễ bỏ dở giữa chừng.","Giữ ngọn lửa tò mò và học thêm mỗi ngày."],
  ["Năng lượng dồi dào, sẵn sàng cho một cuộc phiêu lưu mới.","Nóng vội, bốc đồng có thể làm hỏng việc.","Hăng hái nhưng đừng quên nhìn đường."],
  ["Tự tin, ấm áp và cuốn hút – bạn truyền cảm hứng cho người khác.","Bạn đang mất tự tin hoặc so sánh mình với người khác.","Hãy tin vào sức hút tự nhiên của chính mình."],
  ["Tầm nhìn xa và khả năng dẫn dắt giúp bạn làm chủ tình hình.","Áp đặt hoặc kỳ vọng quá cao khiến người khác ngại.","Dẫn dắt bằng tầm nhìn và sự tin tưởng, không bằng mệnh lệnh."] ] },
 { name:"Cốc", el:"Nước", flower:"Hoa tulip", color:"#e27fa0", topic:[
   "Trong tình cảm, cảm xúc đang là tiếng nói quan trọng nhất.","Với công việc, các mối quan hệ đồng nghiệp ảnh hưởng nhiều đến bạn.",
   "Trong gia đình, sự thấu hiểu và yêu thương là chìa khoá.","Về sức khoẻ, tinh thần và cảm xúc đang tác động lên cơ thể."], cards:[
  ["Một tình cảm mới, một niềm vui chân thành tràn đầy.","Cảm xúc bị dồn nén, bạn chưa mở lòng được.","Hãy mở lòng đón nhận yêu thương."],
  ["Sự đồng điệu – một kết nối mà đôi bên cùng trân trọng.","Có sự lệch nhịp nhỏ trong cách hai người thể hiện.","Gặp nhau ở giữa – mỗi người cùng bước một bước."],
  ["Niềm vui bạn bè, những buổi gặp gỡ, ăn mừng.","Có người thứ ba hoặc chuyện ngoài lề gây phiền lòng.","Dành thời gian cho những người bạn thân thiết."],
  ["Bạn thấy chán, thờ ơ với những gì đang có.","Bạn bắt đầu nhận ra những cơ hội đang chờ mình.","Ngẩng lên – có điều tốt đang được trao cho bạn."],
  ["Nỗi buồn, sự tiếc nuối về điều đã mất.","Bạn đang dần vượt qua mất mát và nhìn về phía trước.","Hãy nhìn vào những gì còn lại – vẫn còn nhiều điều quý giá."],
  ["Kỷ niệm đẹp, tình cảm trong sáng, có thể là người xưa trở lại.","Bạn quá đắm chìm vào quá khứ mà quên hiện tại.","Trân trọng kỷ niệm nhưng sống trọn hôm nay."],
  ["Có nhiều lựa chọn, dễ bị những mộng mơ làm phân tâm.","Bạn đang tỉnh táo hơn và biết mình thật sự muốn gì.","Chọn một điều thực tế và theo đuổi nó."],
  ["Bạn sẵn sàng rời bỏ điều không còn làm mình hạnh phúc.","Bạn muốn đi nhưng còn lưỡng lự, sợ hối tiếc.","Hãy đi tìm điều khiến trái tim bạn thật sự đủ đầy."],
  ["Mong ước thành hiện thực, một cảm giác hài lòng.","Bạn có nhiều thứ nhưng vẫn thấy thiếu một điều gì đó.","Hãy biết ơn – điều ước của bạn đang thành hình."],
  ["Hạnh phúc gia đình viên mãn, bình yên.","Có chút rạn nứt trong sự hoà hợp của gia đình.","Vun đắp tổ ấm bằng những điều nhỏ mỗi ngày."],
  ["Một tin nhắn ngọt ngào, một cảm xúc mới chớm nở.","Cảm xúc thất thường, dễ tủi thân.","Hãy thể hiện cảm xúc chân thành, hồn nhiên."],
  ["Một lời mời lãng mạn, một người đến với sự chân thành.","Lời hứa đẹp nhưng thiếu hành động thực tế.","Theo đuổi điều bạn yêu bằng cả trái tim lẫn sự tỉnh táo."],
  ["Thấu hiểu, giàu lòng trắc ẩn – bạn là chỗ dựa tinh thần.","Bạn quá nhạy cảm, dễ bị cảm xúc người khác cuốn theo.","Thương người nhưng giữ cho lòng mình bình yên."],
  ["Điềm tĩnh, chín chắn trong cảm xúc.","Kìm nén cảm xúc quá lâu khiến bạn mệt mỏi.","Giữ bình tĩnh, nhưng đừng ngại bày tỏ lòng mình."] ] },
 { name:"Kiếm", el:"Khí", flower:"Hoa hồng gai", color:"#9b2c3b", topic:[
   "Trong tình cảm, lời nói và suy nghĩ cần được để ý nhiều hơn.","Với công việc, cần sự sáng suốt và những quyết định rõ ràng.",
   "Trong gia đình, một cuộc nói chuyện thẳng thắn đang cần thiết.","Về sức khoẻ, căng thẳng và suy nghĩ nhiều là điều cần chú ý."], cards:[
  ["Một sự thật rõ ràng, một ý tưởng sắc bén giúp bạn đột phá.","Suy nghĩ rối bời, khó đưa ra quyết định.","Nói thẳng, nghĩ rõ – sự minh bạch là sức mạnh."],
  ["Bạn đang đứng giữa hai lựa chọn và né tránh quyết định.","Bạn sắp phải quyết định, không thể né thêm được nữa.","Bỏ tấm khăn che mắt xuống và nhìn thẳng sự thật."],
  ["Một nỗi buồn, một lời nói làm bạn tổn thương.","Vết thương đang lành dần, bạn bắt đầu tha thứ.","Cho phép mình buồn, rồi để nỗi buồn trôi đi."],
  ["Bạn cần nghỉ ngơi, hồi phục sau giai đoạn căng thẳng.","Bạn đang dần lấy lại sức và sẵn sàng trở lại.","Hãy nghỉ ngơi thật sự – đó cũng là một việc quan trọng."],
  ["Tranh cãi hơn thua khiến cả hai đều mệt mỏi.","Bạn muốn làm hoà sau một lần bất đồng.","Đôi khi chọn bình yên quan trọng hơn chọn thắng."],
  ["Bạn đang rời xa khó khăn, hướng đến vùng nước lặng hơn.","Khó dứt ra khỏi tình cảnh cũ, còn nhiều vướng bận.","Cứ đi tiếp, phía trước bình yên hơn."],
  ["Có điều gì đó chưa minh bạch, cần thận trọng.","Sự thật được nói ra, bạn nhẹ lòng hơn.","Giữ sự trung thực và kiểm tra kỹ thông tin."],
  ["Bạn thấy mình bị mắc kẹt, nhưng thật ra lối ra đang ở gần.","Bạn bắt đầu thoát khỏi những suy nghĩ giới hạn mình.","Tháo bỏ nỗi sợ trong đầu – bạn tự do hơn bạn nghĩ."],
  ["Lo âu, suy nghĩ nhiều khiến bạn khó ngủ.","Nỗi lo đang dịu đi, bạn tìm được người để chia sẻ.","Viết nỗi lo ra giấy và kể cho người bạn tin cậy."],
  ["Một kết thúc khó khăn, nhưng điều tệ nhất đã qua.","Bạn đang đứng dậy sau giai đoạn khó khăn nhất.","Bình minh luôn đến sau đêm dài – hãy bắt đầu lại."],
  ["Tò mò, ham học hỏi, nhanh nhạy với tin tức.","Lời nói vội vàng, dễ gây hiểu lầm.","Hỏi nhiều, học nhiều, nhưng nói chậm lại."],
  ["Quyết đoán, hành động nhanh để giải quyết vấn đề.","Nóng nảy – lời nói sắc bén làm tổn thương người khác.","Nhanh nhẹn nhưng đừng quên tế nhị."],
  ["Sáng suốt, độc lập, nhìn rõ sự thật.","Lạnh lùng hoặc quá khắt khe với người khác.","Thẳng thắn nhưng nói bằng sự tử tế."],
  ["Lý trí, công bằng, quyết định dựa trên sự thật.","Cứng nhắc, áp đặt lý lẽ của mình.","Dùng lý trí, nhưng chừa chỗ cho lòng trắc ẩn."] ] },
 { name:"Tiền", el:"Đất", flower:"Hoa cúc vàng", color:"#e0a92b", topic:[
   "Trong tình cảm, sự ổn định và những việc làm thực tế nói lên nhiều điều.","Với công việc, tiền bạc và sự bền bỉ là trọng tâm lúc này.",
   "Trong gia đình, chuyện chi tiêu, nhà cửa đang được quan tâm.","Về sức khoẻ, ăn uống và thói quen hằng ngày là điều quan trọng."], cards:[
  ["Một cơ hội mới về tài chính, công việc hay sức khoẻ đầy hứa hẹn.","Cơ hội có nhưng thiếu kế hoạch để nắm giữ.","Gieo một hạt mầm nhỏ hôm nay – nó sẽ lớn lên."],
  ["Bạn đang khéo léo cân bằng nhiều việc cùng lúc.","Quá nhiều việc khiến bạn chao đảo, mất cân bằng.","Sắp xếp thứ tự ưu tiên và giữ nhịp linh hoạt."],
  ["Làm việc nhóm hiệu quả, tay nghề được ghi nhận.","Phối hợp chưa ăn ý, mỗi người một kiểu.","Hợp tác và học hỏi từ người làm giỏi."],
  ["Giữ gìn, tiết kiệm, mong muốn sự an toàn.","Quá chặt chẽ hoặc quá sợ mất mát khiến bạn khép mình.","Giữ những gì quý giá, nhưng đừng giữ khư khư."],
  ["Khó khăn tạm thời về tiền bạc hoặc sức khoẻ.","Giai đoạn khó khăn đang qua, có người sẵn lòng giúp đỡ.","Đừng ngại nhờ giúp đỡ – bạn không đơn độc."],
  ["Cho và nhận cân bằng, có sự hỗ trợ về tài chính.","Cho đi không đúng chỗ hoặc nợ nần khiến bạn bận lòng.","Hào phóng nhưng có tính toán."],
  ["Công sức bạn bỏ ra đang chờ ngày gặt hái.","Sốt ruột vì kết quả đến chậm.","Kiên nhẫn chăm cây, đến mùa sẽ có hoa."],
  ["Chăm chỉ rèn luyện, tay nghề ngày càng vững.","Làm việc máy móc, thiếu hứng thú.","Tập trung trau dồi một kỹ năng mỗi ngày."],
  ["Tự chủ, đủ đầy nhờ công sức của chính mình.","Chi tiêu quá tay hoặc phụ thuộc vào người khác.","Tận hưởng thành quả, đồng thời giữ sự độc lập."],
  ["Sung túc, ổn định lâu dài, gia đình vững vàng.","Chuyện tài sản, tiền bạc trong nhà cần rõ ràng hơn.","Xây nền móng lâu dài cho bạn và gia đình."],
  ["Bắt đầu học một điều mới, một cơ hội thực tế.","Thiếu tập trung, dễ trì hoãn.","Học từng chút một, đều đặn mỗi ngày."],
  ["Đáng tin, chậm mà chắc, làm việc chăm chỉ.","Trì trệ hoặc quá thận trọng nên bỏ lỡ thời cơ.","Cứ bền bỉ tiến lên, từng bước vững chắc."],
  ["Chu đáo, thực tế, biết chăm lo cho mình và mọi người.","Lo cho người khác mà quên bản thân.","Chăm sóc tổ ấm và chăm sóc chính mình."],
  ["Thành đạt, vững vàng về tài chính, rộng lượng.","Quá coi trọng vật chất hoặc muốn kiểm soát mọi thứ.","Dùng sự thịnh vượng để vun đắp những người bạn yêu."] ] }
];

/* ---------- tổng kết: kể lại câu chuyện của chính 3 lá vừa bốc, mỗi loại câu có nhiều cách nói (chọn ngẫu nhiên) ---------- */
const MAJOR_ESS=["một khởi đầu tự do","sức chủ động của chính bạn","trực giác","sự nuôi dưỡng","sự vững vàng","bài học từ người đi trước",
  "sự gắn kết","lòng quyết tâm","sức mạnh dịu dàng","một khoảng lặng","vòng xoay của vận may","sự công bằng","một góc nhìn mới",
  "sự chuyển hoá","sự cân bằng","những ràng buộc","một biến động bất ngờ","niềm hy vọng","những nỗi lo mơ hồ","niềm vui rạng rỡ",
  "sự thức tỉnh","sự trọn vẹn"];
const RANK_ESS=["một khởi đầu mới","một lựa chọn","sự phát triển","sự ổn định","những va chạm","sự hài hoà","sự kiên nhẫn",
  "những chuyển động nhanh","chặng gần đích","một chu kỳ trọn vẹn","tinh thần học hỏi","sự hăng hái","sự thấu hiểu","khả năng làm chủ"];
const SUIT_AREA=["trong đam mê và hành động","trong cảm xúc","trong suy nghĩ","trong những chuyện thực tế"];
const ARC=[
  (a,b,c)=>`Câu chuyện của bạn bắt đầu từ ${a.e} (${a.n}), vấp phải ${b.e} (${b.n}), và được gỡ nút bằng ${c.e} (${c.n}).`,
  (a,b,c)=>`Hiện tại mang màu sắc của ${a.e}. Điều cần vượt qua là ${b.e}, còn chìa khoá nằm ở ${c.e}.`,
  (a,b,c)=>`${a.n} cho thấy bạn đang ở giai đoạn của ${a.e}; ${b.n} nhắc rằng ${b.e} đang thử thách bạn; còn ${c.n} khuyên bạn dựa vào ${c.e}.`,
  (a,b,c)=>`Từ ${a.e} đến ${c.e} – đó là con đường ba lá bài vẽ ra cho bạn, với ${b.e} là khúc quanh cần đi chậm.`,
  (a,b,c)=>`Ba lá bài như ba bông hoa: ${a.f}, ${b.f} và ${c.f}. Bông hoa cuối cùng là lời nhắn: hãy tìm đến ${c.e}.`,
  (a,b,c)=>`Điều ván bài muốn nói nhất: đừng để ${b.e} che mất ${a.e} – hãy để ${c.e} dẫn đường.`];
const SUM_MAJOR={
  3:["Cả ba lá đều là Ẩn chính – đây là một giai đoạn quan trọng, có ý nghĩa lâu dài với bạn.","Ba lá Ẩn chính cùng xuất hiện – điều hiếm gặp, đáng để bạn lắng nghe thật kỹ.","Toàn lá Ẩn chính: những gì đang diễn ra sẽ để lại dấu ấn lâu dài."],
  2:["Có hai lá Ẩn chính – chuyện này đang chạm đến những bài học lớn của bạn.","Hai lá Ẩn chính cho thấy đây không chỉ là chuyện nhất thời.","Sự xuất hiện của hai lá Ẩn chính nhắc bạn: đây là một ngã rẽ đáng để tâm."],
  1:[n=>`${n} là lá Ẩn chính duy nhất – hãy đặc biệt chú ý đến thông điệp của lá này.`,n=>`Trong ba lá, ${n} mang sức nặng lớn nhất – đó là trọng tâm của câu chuyện.`,n=>`Lá ${n} nổi bật giữa ván bài như một lời nhắc lớn dành riêng cho bạn.`],
  0:["Ba lá đều là Ẩn phụ – mọi thứ nằm trong những việc thường ngày, bạn hoàn toàn chủ động thay đổi được.","Toàn lá Ẩn phụ: không có gì quá lớn lao, chỉ cần những điều chỉnh nhỏ mỗi ngày.","Ba lá Ẩn phụ cho thấy chìa khoá nằm trong tay bạn, ở những việc rất đời thường."] };
const SUM_SUIT=[
  ["Nhiều lá Gậy: năng lượng hành động đang mạnh – điều bạn cần là bắt tay vào làm.","Lửa của bộ Gậy đang cháy: đừng chỉ nghĩ, hãy làm.","Bộ Gậy chiếm ưu thế – đam mê là động lực, nhưng nhớ giữ nhịp."],
  ["Nhiều lá Cốc: cảm xúc đang dẫn dắt câu chuyện này nhiều hơn lý trí.","Bộ Cốc xuất hiện nhiều – hãy lắng nghe trái tim, nhưng đừng để nó chìm trong lo âu.","Nước của bộ Cốc nhắc bạn: các mối quan hệ là trung tâm của chuyện này."],
  ["Nhiều lá Kiếm: suy nghĩ và lời nói là chìa khoá – hãy nói rõ ràng, nghĩ thoáng hơn.","Bộ Kiếm chiếm ưu thế – bạn đang nghĩ nhiều; hãy để đầu óc được nghỉ một chút.","Những lá Kiếm nhắc rằng một cuộc trò chuyện thẳng thắn sẽ gỡ được nút thắt."],
  ["Nhiều lá Tiền: chuyện này gắn với những điều thực tế – tiền bạc, sức khoẻ, sự ổn định.","Bộ Tiền xuất hiện nhiều – từng bước chắc chắn sẽ đưa bạn đi xa.","Đất của bộ Tiền nhắc bạn: chăm lo nền móng trước, mọi thứ khác sẽ đến sau."] ];
const SUM_MIX=["Ba lá đến từ ba bộ khác nhau – chuyện này chạm đến nhiều mặt của cuộc sống, hãy nhìn tổng thể.","Mỗi lá một bộ: bạn đang phải cân bằng nhiều thứ cùng lúc, đừng quên ưu tiên điều quan trọng nhất."];
const SUM_REV=[
  ["Các lá đều xuôi – dòng chảy đang thuận, cứ tự tin bước tiếp.","Không có lá ngược nào – năng lượng đang mở, đây là lúc tốt để hành động.","Ba lá đều xuôi chiều như gió thuận – hãy tận dụng thời điểm này."],
  ["Một lá ngược như lời nhắc nhẹ: có một điều nhỏ cần bạn chú ý thêm.","Chỉ một lá ngược – mọi thứ vẫn ổn, chỉ cần để ý một chi tiết.","Lá ngược duy nhất là chỗ bạn nên đi chậm lại một nhịp."],
  ["Hai lá ngược cho thấy bạn nên chậm lại, xem xét kỹ trước khi quyết định.","Hai lá ngược – chưa phải lúc vội vàng, hãy chuẩn bị thêm.","Có tới hai lá ngược: hãy cho mọi thứ thêm thời gian để rõ ràng."],
  ["Cả ba lá đều ngược – đây là lúc nghỉ ngơi, nhìn lại, chưa cần vội làm gì.","Ba lá ngược như lời mời dừng lại: nghỉ ngơi cũng là một bước tiến.","Toàn lá ngược – hãy chăm sóc bản thân trước, câu trả lời sẽ đến sau."] ];
const SUM_END=[
  ["Hãy để trái tim dẫn lối, và nhớ yêu thương chính mình trước tiên. 💗","Tình yêu đẹp nhất khi cả hai cùng vun đắp – từng chút một. 💗","Một lời nói thật lòng có thể mở ra cả một mùa hoa. 💗","Hãy yêu bằng sự dịu dàng, và để dành cho mình một phần yêu thương. 💗","Người hợp với bạn sẽ ở lại – không cần vội vàng. 💗"],
  ["Mỗi bước nhỏ hôm nay đều đang xây nên thành công ngày mai. 🌿","Kiên trì như cây non – rồi sẽ đến mùa bạn nở hoa. 🌿","Công việc tốt nhất là công việc khiến bạn lớn lên mỗi ngày. 🌿","Đừng quên nghỉ ngơi – người chạy đường dài cần những chặng dừng. 🌿","Tin vào năng lực của mình, cơ hội sẽ tìm đến người sẵn sàng. 🌿"],
  ["Một bữa cơm, một lời hỏi han – những điều giản dị giữ cho tổ ấm luôn ấm. 🏡","Gia đình là nơi để trở về – hãy về thường xuyên hơn nhé. 🏡","Một cái ôm có thể nói thay những điều khó nói. 🏡","Lắng nghe nhau nhiều hơn một chút, nhà sẽ ấm hơn rất nhiều. 🏡","Những người thân yêu luôn cần bạn, như bạn cần họ. 🏡"],
  ["Cơ thể là ngôi nhà của bạn – hãy chăm sóc nó thật dịu dàng. 🌸","Ngủ đủ, ăn lành, vận động nhẹ – ba điều nhỏ cho sức khoẻ lớn. 🌸","Lắng nghe cơ thể: khi mệt, nghỉ ngơi là cách tự thương mình. 🌸","Tinh thần nhẹ nhàng là liều thuốc tốt nhất – hãy cười nhiều hơn nhé. 🌸","Chăm sóc bản thân không phải ích kỷ, đó là điều cần thiết. 🌸"] ];
const one=list=>list[rand(list.length)];
/* ---------- more ways to sum a reading up (28/11) ---------- */
ARC.push(
  (a,b,c)=>`${a.n} mở đầu bằng ${a.e}, ${b.n} chen vào với ${b.e}, và ${c.n} khép lại bằng ${c.e}.`,
  (a,b,c)=>`Nếu ván bài là một bó hoa, ${a.f} là bông chính, ${b.f} là cành gai cần tỉa, còn ${c.f} là sợi ruy băng giữ mọi thứ lại với nhau.`,
  (a,b,c)=>`Bạn đang đứng ở ${a.e}; phía trước có ${b.e}; và thứ giúp bạn đi tiếp chính là ${c.e}.`,
  (a,b,c)=>`Ba lá bài kể một câu chuyện ngắn: có ${a.e}, có ${b.e}, và một lối ra mang tên ${c.e}.`,
  (a,b,c)=>`Điều đang có là ${a.e}, điều đang làm khó là ${b.e}, còn điều nên giữ trong tim là ${c.e}.`,
  (a,b,c)=>`Từ ${a.n} sang ${c.n}, ván bài như một lời nhắn: đi qua ${b.e} rồi bạn sẽ chạm tới ${c.e}.`);
SUM_MAJOR[3].push("Ba lá Ẩn chính như ba cột mốc – những gì xảy ra lúc này sẽ còn được bạn nhớ rất lâu.","Khi cả ba lá đều là Ẩn chính, vũ trụ đang muốn bạn chú tâm hơn bình thường.");
SUM_MAJOR[2].push("Hai lá Ẩn chính gợi ý rằng chuyện này lớn hơn bạn nghĩ – đáng để bạn dành thời gian suy ngẫm.","Với hai lá Ẩn chính, đây là chuyện của cả một giai đoạn chứ không chỉ một tuần.");
SUM_MAJOR[1].push(n=>`Hãy đọc kỹ ${n} – lá bài lớn nhất trong ván này đang nói điều quan trọng nhất.`,n=>`Giữa những lá thường ngày, ${n} xuất hiện như một dấu nhấn cần bạn để ý.`);
SUM_MAJOR[0].push("Toàn lá Ẩn phụ – chuyện này xoay quanh những thói quen và lựa chọn hằng ngày của bạn.","Không có lá Ẩn chính nào – tin vui là mọi thứ đều nằm trong tầm tay bạn điều chỉnh.");
SUM_SUIT[0].push("Bộ Gậy nhiều như những ngọn lửa nhỏ – nhen đúng chỗ sẽ thành ánh sáng, để lan lung tung lại thành mệt.","Năng lượng Gậy đang thôi thúc bạn: chọn một việc và làm cho tới nơi.");
SUM_SUIT[1].push("Nhiều lá Cốc – cảm xúc là la bàn, nhưng nhớ nhìn cả bản đồ thực tế nữa.","Bộ Cốc chiếm ưu thế: chuyện này cần được cảm nhận nhiều hơn là tính toán.");
SUM_SUIT[2].push("Nhiều lá Kiếm – đầu óc bạn đang chạy rất nhanh; viết ra giấy sẽ giúp mọi thứ gọn hơn.","Bộ Kiếm nhắc rằng lời nói có sức nặng – chọn chữ thật kỹ, rồi nói thật lòng.");
SUM_SUIT[3].push("Nhiều lá Tiền – những bước đều đặn, chậm mà chắc sẽ mang lại kết quả bạn cần.","Bộ Tiền chiếm ưu thế: hãy chăm cho những thứ hữu hình – giấc ngủ, ví tiền, ngôi nhà.");
SUM_MIX.push("Ba bộ bài khác nhau như ba màu hoa trong một bình – mỗi mặt cuộc sống đều cần được chăm một chút.","Ván bài trải đều nhiều bộ: đừng dồn hết sức vào một chỗ, hãy chia đều sự quan tâm.","Mỗi lá một màu – chuyện này không đơn giản, nhưng cũng không có gì bạn không xoay xở được.");
SUM_REV[0].push("Ba lá xuôi – như hoa đang hướng về phía mặt trời, cứ thế mà nở.","Không lá nào ngược – điều bạn đang làm đang đi đúng nhịp.");
SUM_REV[1].push("Một lá ngược giống một cánh hoa hơi cong – chỉnh nhẹ là cả bông lại đẹp.","Một lá ngược nhắc bạn đừng bỏ qua một chi tiết nhỏ.");
SUM_REV[2].push("Hai lá ngược – mọi thứ đang hơi lệch nhịp, hãy cho mình thêm chút thời gian.","Với hai lá ngược, bước chậm lúc này sẽ giúp bạn đi xa hơn sau này.");
SUM_REV[3].push("Ba lá đều ngược – như hoa khép cánh khi trời trở gió, hãy để mình nghỉ ngơi một chút.","Toàn lá ngược – không phải điềm xấu, chỉ là lời nhắc hãy quay vào bên trong.");
SUM_END[0].push("Dịu dàng với người mình thương, và dịu dàng với chính mình nữa. 💗","Có những điều chỉ cần nói ra là nhẹ lòng – đừng để dành quá lâu. 💗","Một bó hoa nhỏ đôi khi nói được nhiều hơn cả trăm tin nhắn. 💗");
SUM_END[1].push("Làm hết sức, nghỉ hết mình – công việc nào cũng cần cả hai. 🌿","Thành quả lớn được dựng từ những ngày bình thường – cứ đều đặn là được. 🌿","Bạn không cần nhanh, chỉ cần đừng dừng lại quá lâu. 🌿");
SUM_END[2].push("Nhà không cần hoàn hảo, chỉ cần có người chờ mình về. 🏡","Một cuộc gọi về nhà hôm nay sẽ khiến ai đó vui cả ngày. 🏡","Những điều nhỏ làm cùng nhau là thứ gắn kết lâu nhất. 🏡");
SUM_END[3].push("Hôm nay nhớ uống đủ nước và ra ngoài hít thở một chút nhé. 🌸","Chăm sóc bản thân không phải ích kỷ – đó là cách để đi đường dài. 🌸","Một giấc ngủ ngon là món quà rẻ nhất mà quý nhất. 🌸");

/* ---------- bộ bài ---------- */
const DECK=[...MAJOR.map((_,i)=>({ major:true, i })), ...SUITS.flatMap((_,s)=>RANKS.map((_,r)=>({ major:false, s, r })))];   // 22 + 56 = 78
const cardName=c=>c.major?MAJOR[c.i][0]:`${RANKS[c.r]} ${SUITS[c.s].name}`;
const cardSub=c=>c.major?`${ROMAN[c.i]} · ${MAJOR[c.i][1]}`:`Ẩn phụ · bộ ${SUITS[c.s].name} (${SUITS[c.s].el})`;
const cardFlower=c=>c.major?MAJOR[c.i][2]:SUITS[c.s].flower;
const rand=n=>crypto.getRandomValues(new Uint32Array(1))[0]%n;
function shuffled(){ const a=DECK.map(c=>({ ...c, rev:rand(100)<35 })); for(let i=a.length-1;i>0;i--){ const j=rand(i+1); [a[i],a[j]]=[a[j],a[i]]; } return a; }   // ~1 lá trong 3 ra ngược
const lower=s=>s.charAt(0).toLowerCase()+s.slice(1);

/* what one card says in one position, for one topic */
function meaning(c,pos,t){
  if(c.major){
    const m=MAJOR[c.i];
    if(pos===0) return c.rev?m[7][t]:m[6][t];
    if(pos===1) return c.rev?m[7][t]:m[8];
    return m[9]+(c.rev?" Lá bài ngược nhắc bạn làm điều này chậm rãi và nhẹ nhàng hơn.":"");
  }
  const suit=SUITS[c.s], [up,rev,adv]=suit.cards[c.r];
  if(pos===0) return `${c.rev?rev:up} ${suit.topic[t]}`;
  if(pos===1) return `Điều cần lưu ý: ${lower(rev)}${c.rev?" Lá ngược cho thấy thử thách này đang khá rõ, đừng phớt lờ.":""}`;   // the shadow side of the card
  return adv+(c.rev?" Lá ngược nhắc bạn đi từng bước nhỏ, không vội.":"");
}
function essence(c){ return c.major?MAJOR_ESS[c.i]:`${RANK_ESS[c.r]} ${SUIT_AREA[c.s]}`; }

/* ---------- "Lời của tiệm": one flowing paragraph, the way a reader talks to you (mình – bạn):
   overall feeling → what you are going through (Tình huống) → what lies underneath (Thử thách)
   → a flower image → what to do (Lời khuyên). Each step has several wordings. ---------- */
const MAJOR_TONE=[1,1,0,1,0,0,1,1,1,0,1,0,-1,-1,1,-1,-1,1,-1,1,1,1];      // 1 bright · 0 calm · -1 heavy
const HEAVY_RANKS=[[4,6,8,9],[3,4,7],[2,3,4,6,7,8,9],[4]];                 // Gậy 5,7,9,10 · Cốc 4,5,8 · Kiếm 3,4,5,7–10 · Tiền 5
const tone=c=>c.rev?0:c.major?MAJOR_TONE[c.i]:HEAVY_RANKS[c.s].includes(c.r)?-1:1;   // a reversed card is "in between"
const upToneOf=c=>c.major?MAJOR_TONE[c.i]:HEAVY_RANKS[c.s].includes(c.r)?-1:1, brightCard=c=>c.rev?upToneOf(c)<0:upToneOf(c)>0;   // a reversed heavy card reads as easing
const TOPIC_WORD=["chuyện tình cảm","công việc","chuyện gia đình","chuyện sức khoẻ"];
const OPEN={
  bright:[w=>`Nhìn ba lá bài này, mình thấy ${w} của bạn đang có nhiều tín hiệu tích cực lắm.`,w=>`Mình cảm nhận được một nguồn năng lượng khá sáng sủa quanh ${w} của bạn.`,w=>`Tin vui là ${w} của bạn đang đi đúng hướng, mình thấy vậy.`],
  mixed:[w=>`Mình thấy ${w} của bạn đang ở giai đoạn vừa có điều vui, vừa có chút trăn trở.`,w=>`Ba lá bài cho mình cảm giác ${w} của bạn đang đứng trước một ngã rẽ nhỏ.`,w=>`Với ${w}, mình thấy mọi thứ không quá tệ, nhưng cũng chưa thật sự nhẹ nhõm.`],
  heavy:[w=>`Mình thấy dạo này ${w} khiến bạn khá mệt mỏi và nặng lòng.`,w=>`Nhìn ba lá bài, mình đoán bạn đang đi qua một giai đoạn không mấy dễ dàng với ${w}.`,w=>`Mình cảm nhận được khá nhiều áp lực đang đè lên bạn trong ${w}.`] };
const EMP=["Mình cảm nhận rằng","Có vẻ như","Mình đoán là"];
const ROOT_MAJOR=["Thực chất thì điều khó nhất lúc này là","Mình nghĩ điều khó nhất với bạn lúc này là","Nói cho cùng, thử thách thật sự của bạn là"];
const ADV=["Thế nên","Chính vì vậy","Vì thế"];
const META=[
  "Giống như một bó hoa cắm quá chặt, bông nào cũng thiếu chỗ để nở.",
  "Như cành hoa cần được tỉa bớt lá để bông được nuôi dưỡng tốt hơn.",
  "Như một bông hoa khép cánh qua đêm – không phải héo, chỉ là đang nghỉ để mai lại nở.",
  "Giống như cây non cần thời gian bén rễ, điều tốt đẹp nào cũng cần được chờ đợi.",
  "Như hoa khô vẫn giữ vẻ đẹp theo một cách khác, điều đã qua không mất đi mà chỉ đổi hình dạng.",
  "Như một bình hoa thiếu nước, cảm xúc của bạn cũng cần được chăm sóc mỗi ngày.",
  "Giống như hướng dương luôn tìm về phía mặt trời, bạn cũng có sẵn hướng đi của mình.",
  "Như nụ hoa chưa nở, điều bạn mong đang lớn dần lên từng chút một."];
const META_BY_MOOD={ heavy:[0,2,4,5], mixed:[1,3,7,5], bright:[6,7,3] };
/* Ẩn chính lines are full sentences ("Bạn đang…"); Ẩn phụ lines are short phrases, so they get their own lead-ins */
const EMP_MINOR=["Điều mình thấy rõ nhất lúc này là:","Hình ảnh hiện lên trong ba lá bài là:","Mình nhìn thấy ở bạn lúc này:"];
const ROOT_MINOR=["Thứ đang níu chân bạn là:","Thực chất thì điều cần gỡ là:","Điều nằm sâu bên dưới là:"];
const heavyMinor=c=>HEAVY_RANKS[c.s].includes(c.r);
function empathy(c,t){
  if(c.major) return `${one(EMP)} ${lower(MAJOR[c.i][c.rev?7:6][t])}`;
  return `${one(EMP_MINOR)} ${lower(SUITS[c.s].cards[c.r][c.rev?1:0])}`;
}
/* always the difficult side of the card: for heavy cards that is the upright meaning (their reversed meaning is recovery) */
function underneath(c){
  if(c.major) return `${one(ROOT_MAJOR)} ${MAJOR[c.i][8].replace(/^Thử thách là /,"")}`;
  const [up,rev]=SUITS[c.s].cards[c.r];
  return `${one(ROOT_MINOR)} ${lower(heavyMinor(c)?up:rev)}`;
}
function advice(c){ return c.major?MAJOR[c.i][9]:SUITS[c.s].cards[c.r][2]; }
/* Câu hỏi có/không ("…có thật lòng không?", "Liệu mình có nên…?"): trả lời ngay từ đầu bằng Có / Có, nhưng / Chưa / Không,
   rồi mới giải thích, lật lại một chút ("Dù vậy…", "Đó không phải là dấu chấm hết…") và khép bằng lời khuyên.
   Hỏi về người khác (người ấy, anh ấy, crush…) thì câu trả lời nói về họ. "Không" luôn được nói nhẹ, như một lối rẽ. */
const YN_SKIP=/^(khi nào|bao giờ|tại sao|vì sao|làm (sao|thế nào|gì)|như thế nào|thế nào|ai\s|ở đâu)/;
const YN_ASK=/(?:^|\s)(không|ko|k|hông|chưa)\s*[?.!…]*$|^(liệu|có phải|có nên)\s|được không/;
const ABOUT_THEM=/người ấy|người đó|người kia|anh ấy|cô ấy|bạn ấy|em ấy|crush|người yêu|người cũ|đối phương|(?:^|\s)(ny|ex|họ)(?=\s|\?|$)/;
const isYesNo=q=>{ const s=(q||"").toLowerCase().trim(); return !!s&&!YN_SKIP.test(s)&&YN_ASK.test(s); };
const VERDICT={
  yes:[["Câu trả lời của ba lá bài là có.","Có – và mình thấy điều đó khá rõ qua ba lá bài.","Mình nghiêng hẳn về câu trả lời có, bạn ạ."],
    ["Có. Người ấy dành cho bạn nhiều suy nghĩ hơn bạn tưởng.","Có, và tình cảm của người ấy khá chân thành.","Có – người ấy vẫn đang hướng về bạn."]],
  yesbut:[["Có, nhưng chưa phải ngay lúc này.","Có, chỉ là cần thêm chút thời gian và sự kiên nhẫn của bạn.","Câu trả lời là có, kèm một chữ “nhưng” nho nhỏ."],
    ["Có, nhưng người ấy đang bận lòng với nhiều chuyện riêng.","Có, chỉ là người ấy chưa sẵn sàng nói ra.","Có, nhưng tình cảm ấy vẫn còn dè dặt lắm."]],
  notyet:[["Chưa đâu bạn ạ – mọi thứ vẫn cần thêm thời gian.","Lúc này câu trả lời là chưa, nhưng cánh cửa vẫn chưa khép lại.","Ba lá bài nói “chưa phải lúc”, chứ không hẳn là không."],
    ["Chưa hẳn. Người ấy đang dành năng lượng cho những chuyện khác của mình.","Lúc này thì chưa – người ấy vẫn còn nhiều điều phân vân.","Chưa đâu. Người ấy vẫn đang tự sắp xếp lại lòng mình."]],
  no:[["Không, bạn ạ. Có lẽ đã đến lúc tìm một hướng khác hợp với mình hơn.","Câu trả lời là không – nhưng đó là cách ba lá bài mở ra một lối đi khác cho bạn.","Không. Và mình nghĩ bạn không cần cố thêm nữa đâu."],
    ["Không. Người ấy đang hướng về một chặng đường khác của riêng họ.","Không, có lẽ người ấy đã khép lại câu chuyện này rồi.","Không, bạn ạ – lòng người ấy lúc này không còn đặt ở đây nữa."]] };
const YN_TWIST={ yes:["Dù vậy, vẫn có một điều nhỏ bạn nên để ý.","Chỉ có một điều mình muốn nhắc bạn."],
  yesbut:["Chữ “nhưng” ấy nằm ở đây.","Điều khiến mọi thứ chậm lại một chút là thế này."],
  notyet:["Có một điều cần được gỡ trước đã.","Trước khi câu trả lời chuyển thành “có”, có một chuyện cần được nhìn lại."],
  no:["Không phải vì bạn chưa đủ tốt đâu.","Đây không phải là thất bại, chỉ là một lối rẽ."] };
const YN_MOOD={ yes:"bright", yesbut:"mixed", notyet:"mixed", no:"heavy" };
/* Tình cảm readings speak to both groups of readers, the way monthly love readings do */
const TC_SEG={
  bright:["Nếu bạn đang độc thân, có thể sẽ gặp một người khiến những cuộc trò chuyện trở nên dễ chịu lạ thường; còn nếu đang có đôi, đây là lúc đẹp để có thêm những buổi hẹn gần gũi.",
    "Người độc thân có thể có những chuyến đi chơi, gặp gỡ người mới; người đang yêu thì hợp để cùng nhau đi đâu đó và tạo thêm kỷ niệm."],
  mixed:["Nếu bạn đang độc thân, cứ vui vẻ tìm hiểu nhưng đừng vội tin hết những lời ngọt ngào; còn nếu đang có đôi, hai bạn nên cho nhau chút khoảng thở.",
    "Người độc thân có nhiều lựa chọn quanh mình nhưng chưa thật sự vừa ý; người đang yêu thì thấy mọi thứ hơi bình lặng – không xấu, chỉ là cần thêm chút mới mẻ."],
  heavy:["Nếu bạn đang độc thân, đây là lúc chữa lành những vết thương cũ trước khi bước vào một mối quan hệ mới; còn nếu đang có đôi, một cuộc nói chuyện thẳng thắn sẽ giúp gỡ bớt khúc mắc.",
    "Người độc thân nên dành thời gian cho chính mình trước đã; người đang yêu thì đừng giữ im lặng quá lâu – khoảng cách sẽ lớn dần nếu không ai lên tiếng."] };
/* the answer is phrased for what was asked: does someone miss me, will they come back, do they like me, is this path right, will I pass */
const QTYPE=[["miss",/nhớ/],["back",/quay lại|quay về|hàn gắn|làm lành|tái hợp|nối lại/],["like",/thích|yêu|thật lòng|có tình cảm|để ý|rung động/],
  ["pass",/đỗ|đậu|trúng tuyển|được nhận|thành công|thăng tiến|tăng lương|qua (vòng|phỏng vấn|kỳ)/],["fit",/phù hợp|hợp với|hợp không|đúng hướng|có nên|nên .* không/]];
const VERDICT_BY={
  miss:{ yes:["Có. Người ấy vẫn nghĩ về bạn nhiều hơn bạn tưởng, và còn mong có dịp gặp lại.","Có – nỗi nhớ ấy khá rõ, chỉ là họ chưa tìm được cách nói ra."],
    yesbut:["Có, nhưng đó là nỗi nhớ thoáng qua hơn là day dứt – họ đang bận lo cho chuyện riêng của mình.","Có, dù ít, nhưng người ấy vẫn chưa thật sự quên."],
    notyet:["Chưa hẳn. Người ấy đang dồn tâm trí cho công việc và những chuyện trước mắt.","Lúc này nỗi nhớ chưa đủ lớn để người ấy làm gì đó – họ vẫn đang tự sắp xếp lại mình."],
    no:["Không nhiều đâu bạn ạ – người ấy đã bước sang một chặng khác của riêng họ.","Không. Có lẽ đã đến lúc bạn dành nỗi nhớ ấy cho chính mình."] },
  back:{ yes:["Có. Người ấy muốn mối quan hệ được hàn gắn và đang tìm cách gửi tín hiệu đến bạn.","Có – người ấy đã thay đổi khá nhiều, và vẫn mong một cơ hội để bắt đầu lại."],
    yesbut:["Có thể, nhưng cả hai còn khá dè dặt – ai cũng chờ người kia bước trước.","Có, nhưng cần thêm thời gian để những điều chưa nói được nói ra."],
    notyet:["Chưa phải lúc. Người ấy còn lưỡng lự, và những chuyện cũ vẫn chưa được gỡ hết.","Chưa đâu – hai người vẫn còn né tránh nhau nhiều hơn là tìm về nhau."],
    no:["Không, bạn ạ. Người ấy có lẽ đã khép lại câu chuyện này và đang hướng về điều mới.","Không. Câu chuyện này đã đi hết phần của nó – điều tốt hơn đang chờ bạn ở phía trước."] },
  like:{ yes:["Có. Người ấy dành cho bạn nhiều suy nghĩ hơn bạn tưởng.","Có, và tình cảm ấy khá chân thành."],
    yesbut:["Có, nhưng tình cảm ấy còn dè dặt – người ấy chưa sẵn sàng nói ra.","Có chút rung động, chỉ là người ấy còn nhiều điều phải cân nhắc."],
    notyet:["Chưa rõ ràng lắm. Người ấy quý bạn, nhưng chưa nghĩ xa hơn.","Lúc này thì chưa – người ấy còn đang bận với những chuyện của riêng mình."],
    no:["Không hẳn như bạn mong đâu – người ấy đang nhìn mối quan hệ này theo một cách khác.","Không, bạn ạ. Và bạn xứng đáng với một người nhìn thấy mình rõ ràng hơn."] },
  pass:{ yes:["Có. Kết quả có thể tốt hơn bạn nghĩ – công sức của bạn sẽ được nhìn thấy.","Có – ba lá bài cho thấy một tin vui đang đến gần."],
    yesbut:["Có, nhưng cần thêm một chút nỗ lực ở chặng cuối.","Có khả năng, chỉ là kết quả có thể đến chậm hơn bạn mong."],
    notyet:["Lần này có thể chưa như ý, nhưng đó không phải dấu chấm hết.","Chưa chắc chắn – vẫn còn vài điều nằm ngoài tầm tay bạn."],
    no:["Có lẽ lần này chưa phải của bạn – và điều đó không nói lên giá trị của bạn.","Không, bạn ạ. Nhưng một cánh cửa khác hợp với bạn hơn đang chờ được mở."] },
  fit:{ yes:["Có. Đi theo hướng này, bạn sẽ được là phiên bản thật nhất của mình.","Có – hướng đi này hợp với bạn hơn bạn nghĩ."],
    yesbut:["Có, nhưng hướng này cũng mang theo không ít áp lực – giữ sức và nghỉ ngơi đúng lúc nhé.","Có thể, nếu bạn sẵn sàng kiên nhẫn thêm một thời gian."],
    notyet:["Chưa hẳn. Bạn nên tìm hiểu thêm trước khi đặt hết tâm sức vào đây.","Lúc này còn hơi sớm để chắc chắn – cứ đi từng bước nhỏ đã."],
    no:["Không hẳn, bạn ạ. Có lẽ đã đến lúc tìm một hướng khác khiến bạn hài lòng hơn.","Không. Đừng cố theo một con đường đang khiến mình mệt mỏi."] } };
// is it approved / accepted (a request, a proposal, an application)
QTYPE.unshift(["approve",/duyệt|thông qua|chấp thuận|bị từ chối|hồ sơ|đơn (xin|của)|đề xuất|ký được|chốt được/]);
VERDICT_BY.approve={ yes:["Có. Nó sẽ không bị từ chối – bạn có khá nhiều sự ủng hộ quanh mình.","Có – mọi thứ đang được xem xét theo hướng có lợi cho bạn."],
  yesbut:["Có khả năng, nhưng sẽ cần bàn bạc thêm để đôi bên cùng thấy ổn.","Nó đang được xem xét, và có thể được thông qua sớm thôi – chỉ cần kiên nhẫn chút nữa."],
  notyet:["Vẫn có thể, nhưng có vài trở ngại nhỏ khiến mọi việc chậm lại.","Chưa đâu – có lẽ cần chỉnh sửa thêm vài chỗ trước khi được gật đầu."],
  no:["Lần này có lẽ chưa được, nhưng bạn sẽ nhận được những góp ý quý để làm tốt hơn.","Không, bạn ạ – sẽ không có nhiều yếu tố ủng hộ bạn ở thời điểm này."] };
// one more answer for each kind of question
[["miss",["Có – người ấy vẫn nhớ những buổi hẹn, những niềm vui hai người từng có.","Có, và người ấy đang tìm một cái cớ để nói chuyện lại với bạn.","Chưa rõ lắm – đôi khi người ấy nghĩ đến bạn, nhưng rồi lại thôi.","Không – có lẽ người ấy đang rất bận với cuộc sống mới của mình."]],
 ["back",["Có. Người ấy đã nghĩ về chuyện hai người khá lâu, và muốn được bắt đầu lại.","Có thể – người ấy muốn tiến tới, chỉ là còn ngại vì những tổn thương cũ.","Chưa đâu – cuộc gặp có thể đến bất ngờ, nhưng cả hai vẫn còn phòng thủ.","Không. Người ấy đã quyết định khép lại để mỗi người được nhẹ lòng hơn."]],
 ["like",["Có. Trong mắt người ấy, bạn là người khá cuốn hút.","Có, nhưng người ấy chưa chắc mình muốn nghiêm túc đến đâu.","Lúc này người ấy chỉ xem bạn như một người bạn dễ chịu.","Không, bạn ạ – đừng để những lời ngọt ngào khiến mình hiểu lầm."]],
 ["pass",["Câu trả lời là có. Bạn đang sắp chạm vạch đích rồi.","Có, nhưng có thể không theo đúng cách bạn hình dung.","Chưa chắc – những gì bạn đang làm cần thêm thời gian mới cho kết quả.","Không lần này – nhưng đây chỉ là bước đệm cho một hành trình lớn hơn."]],
 ["fit",["Câu trả lời là có. Bạn sẽ có người thân và người đi trước đồng hành trên con đường này.","Có, chỉ là con đường này lúc đầu sẽ hơi vất vả – rồi bạn sẽ quen thôi.","Chưa hẳn – hướng đi hiện tại vẫn ổn định, nhưng bạn chưa biết bước tiếp theo là gì.","Câu trả lời là không. Hướng này mang rủi ro khá lớn – đổi hướng sớm sẽ đỡ thiệt hơn."]]
].forEach(([k,[a,b,c,d]])=>{ VERDICT_BY[k].yes.push(a); VERDICT_BY[k].yesbut.push(b); VERDICT_BY[k].notyet.push(c); VERDICT_BY[k].no.push(d); });
const qType=q=>(QTYPE.find(([,re])=>re.test(q))||[])[0];
/* ---------- more variety for the lines every Tarot Hoa reading uses (28/11) ---------- */
META.push(
  "Như hoa lụa không cần tưới mà vẫn cần được lau bụi, điều gì bền lâu cũng cần một chút chăm chút.",
  "Giống như cắm hoa, đôi khi bớt đi một cành lại khiến cả bình đẹp hơn.",
  "Như mầm hoa dưới lớp đất mùa đông, nhiều điều đang lớn lên dù bạn chưa nhìn thấy.",
  "Như bó hoa cần một sợi ruy băng để giữ dáng, bạn cũng cần một điểm tựa để không bị rối.",
  "Giống như hoa nở theo mùa, chuyện gì cũng có thời điểm của nó.",
  "Như cánh hoa ép trong trang sách, có những kỷ niệm nên giữ lại để nhớ chứ không phải để quay về.",
  "Như một vườn hoa sau cơn mưa, mọi thứ rồi sẽ tươi lại sau khi được gột rửa.",
  "Giống như người cắm hoa luôn chừa khoảng trống, lòng bạn cũng cần chỗ để thở.",
  "Như hoa dại mọc ven đường, vẻ đẹp không cần ai cho phép mới được nở.",
  "Như một nụ hồng còn gai, điều quý giá đôi khi đi kèm chút thử thách.",
  "Giống như bó hoa được gói cẩn thận, sự chân thành luôn nằm ở những điều nhỏ.",
  "Như hoa hướng về nơi có nắng, bạn cũng xứng đáng ở những nơi khiến mình ấm lòng.");
META_BY_MOOD.heavy.push(10,13,14,17); META_BY_MOOD.mixed.push(8,9,11,15,17); META_BY_MOOD.bright.push(12,16,18,19);
OPEN.bright.push(w=>`Ba lá bài này mang đến cho ${w} của bạn một làn gió khá dễ chịu.`,w=>`Mình mỉm cười khi nhìn ba lá bài này – ${w} của bạn đang có nhiều điều đáng mong chờ.`,w=>`Với ${w}, mọi thứ đang nghiêng về phía thuận lợi, bạn ạ.`);
OPEN.mixed.push(w=>`Với ${w}, mình thấy có cả nắng lẫn mây – không xấu, chỉ là cần bước chậm một chút.`,w=>`Ba lá bài cho thấy ${w} của bạn đang ở khúc giao mùa.`,w=>`Mình đoán ${w} của bạn dạo này hơi lưng chừng, chưa rõ nên tiến hay nên dừng.`);
OPEN.heavy.push(w=>`Mình biết ${w} đang khiến bạn nghĩ nhiều hơn mức bạn muốn.`,w=>`Ba lá bài này hơi trầm, và mình nghĩ ${w} đang làm bạn khá mệt.`,w=>`Nếu dạo này ${w} khiến bạn thấy nặng lòng, ba lá bài này hiểu bạn đấy.`);
EMP.push("Mình thấy","Hình như","Có lẽ");
EMP_MINOR.push("Lá đầu tiên kể về bạn thế này:","Điều đang hiện rõ quanh bạn là:","Mình bắt gặp ở bạn lúc này:");
ROOT_MINOR.push("Điều khiến mọi thứ chậm lại là:","Gốc rễ của chuyện này có lẽ là:","Điều bạn chưa muốn nhìn thẳng là:");
ROOT_MAJOR.push("Bài học lớn nhất của bạn lúc này là","Điều bạn cần vượt qua lúc này là","Nếu nhìn sâu hơn, điều khó nhất là");
ADV.push("Vậy nên","Bởi vậy","Cho nên");
/* Gia đình and Sức khoẻ readings get a line of their own too, like Tình cảm and Sự nghiệp */
const GD_SEG={
  bright:["Có thể sắp có một bữa cơm sum họp, một chuyến về quê hay tin vui từ người thân.","Đây là lúc hợp để cả nhà cùng bàn một kế hoạch chung – sửa nhà, đi chơi hay tiết kiệm."],
  mixed:["Có thể cả nhà đang bận mỗi người một việc, ít thời gian ngồi lại cùng nhau – một cuộc gọi nhỏ cũng đủ ấm lòng.","Chuyện nhà có vài điều chưa thống nhất, nhưng không có gì không nói được với nhau."],
  heavy:["Nếu trong nhà đang có điều khó nói, hãy chọn lúc mọi người bình tĩnh rồi hẵng mở lời.","Có thể bạn đang gánh phần lo cho cả nhà – nhớ rằng bạn cũng được phép mệt và nhờ người khác."] };
const SK_SEG={
  bright:["Cơ thể đang khá nhẹ nhõm – giữ nhịp ngủ, ăn uống đều đặn là đủ để năng lượng ở lại lâu.","Một thói quen tốt bắt đầu lúc này – đi bộ, ngủ sớm, uống đủ nước – sẽ dễ duy trì hơn bạn nghĩ."],
  mixed:["Có thể bạn đang ngủ chưa đủ hoặc ăn uống thất thường vì bận – cơ thể sẽ cảm ơn nếu bạn chậm lại một chút.","Tinh thần ổn nhưng cơ thể hơi mỏi, nhất là vai gáy và mắt – nhớ đứng dậy vươn vai giữa giờ."],
  heavy:["Nếu mệt mỏi kéo dài, đừng cố chịu một mình – nghỉ ngơi thật sự và gặp bác sĩ khi cần nhé.","Căng thẳng trong lòng thường hiện ra ở giấc ngủ – hãy cho mình những buổi tối không màn hình."] };
/* Sự nghiệp readings name the situations people usually face at work */
const SN_SEG={
  bright:["Có thể sắp có tin vui về tăng lương, thăng chức, hoặc bạn được giao phụ trách một dự án quan trọng.","Khối lượng công việc sẽ nhẹ hơn, và bạn sẽ có thêm cảm hứng nhờ những đồng nghiệp hợp ý."],
  mixed:["Công việc đang ổn định, nhưng bạn bắt đầu phân vân không biết bước tiếp theo nên là gì.","Một cơ hội hợp tác có thể mở ra, giúp bạn mở rộng mối quan hệ và học hỏi từ người giỏi hơn – chỉ cần bạn dám nắm lấy."],
  heavy:["Nếu môi trường hiện tại có quá nhiều áp lực, thị phi hay ganh đua, việc cân nhắc đổi sang nơi phù hợp hơn cũng là điều dễ hiểu.","Có thể bạn đang ôm quá nhiều việc chỉ vì luôn là người được gọi tên – hãy học cách từ chối những phần không phải của mình."] };
/* one strength to hold on to, from the suit that shows up first */
const STRENGTH=[
  ["Điểm mạnh của bạn là dám làm và truyền được năng lượng cho người xung quanh.","Bạn có khả năng biến những điều tưởng như không thể thành có thể – đừng quên điều đó."],
  ["Điểm mạnh của bạn là biết khích lệ người khác và khiến họ tự tin hơn về chính mình.","Bạn có trực giác khá tốt về cảm xúc của người khác – đó là món quà quý."],
  ["Điểm mạnh của bạn là cái đầu tỉnh táo và khả năng nhìn ra mấu chốt người khác dễ bỏ qua.","Bạn xử lý khủng hoảng khá tốt – khi bình tĩnh, bạn ra quyết định rất chuẩn."],
  ["Điểm mạnh của bạn là sự độc lập và kiên trì – mọi người quanh bạn đều thấy điều đó, chỉ có bạn chưa tin thôi.","Bạn làm việc gì cũng chỉn chu đến cùng, ít khi để lại rủi ro."]];
const strengthOf=cards=>{ const c=cards.find(x=>!x.major); return c?one(STRENGTH[c.s]):"Điểm mạnh của bạn là sự bền bỉ – bạn đã đi qua nhiều chuyện hơn mình nghĩ."; };
function verdictOf(cards){ const s=cards.reduce((n,c)=>n+tone(c),0); return s>=2?"yes":s===1?"yesbut":s>=-1?"notyet":"no"; }
function yesNoWords(cards,t,q){
  const v=verdictOf(cards), s=q.toLowerCase(), type=qType(s), them=ABOUT_THEM.test(s)||/^(miss|back|like)$/.test(type||"")?1:0;
  const seen=them?empathy(cards[0],t).replace(/(^|[\s:,–])bạn(?!\s?bè)/g,"$1người ấy"):empathy(cards[0],t);   // the card line then describes the other person
  return [`${type?one(VERDICT_BY[type][v]):one(VERDICT[v][them])} ${seen}`,
    [one(YN_TWIST[v]), underneath(cards[1]), META[one(META_BY_MOOD[YN_MOOD[v]])]].join(" "),
    (lead=>`${lead} ${lead.endsWith(":")?lower(advice(cards[2])).replace(/^hãy /,""):lower(advice(cards[2]))}`)(one(YN_ADV[v]))].join("\n");   // "…bạn có thể: hãy …" reads twice, so drop the "hãy"
}
/* answers that wait or come with a condition, and more ways to turn from the answer to the reason */
VERDICT.yesbut[0].push("Câu trả lời đang ở trạng thái nụ – nghiêng về có, chỉ là chưa đến lúc nở.","Nghiêng về có, nếu bạn là người chủ động bước trước.","Có khả năng, miễn là bạn đừng ép nó phải đến ngay.");
VERDICT.yesbut[1].push("Nghiêng về có – người ấy có để ý, nhưng còn chờ một tín hiệu rõ hơn từ bạn.","Có, chỉ là người ấy cần thêm thời gian để chắc chắn với lòng mình.");
VERDICT.notyet[0].push("Có, nhưng không phải tuần này – để mọi thứ chín thêm một chút sẽ ngọt hơn.","Cánh cửa đang khép hờ – đẩy nhẹ thì mở, đẩy mạnh có khi lại đóng.","Chưa rõ ràng lắm – ba lá bài muốn bạn hỏi lại chính mình: mình có thật sự muốn điều này không?");
VERDICT.notyet[1].push("Chưa đâu – người ấy vẫn đang đứng giữa hai lựa chọn của riêng họ.","Lúc này chưa thể nói trước – lòng người ấy còn đang đổi theo từng ngày.");
["Để hiểu vì sao, mình nhìn sâu thêm một chút nhé.","Nhưng ba lá bài còn muốn kể thêm đôi điều.","Điều quan trọng hơn câu trả lời nằm ở phía sau."].forEach(s=>Object.values(YN_TWIST).forEach(l=>l.push(s)));
const YN_ADV={ yes:["Thế nên,","Vì vậy,","Để giữ nhịp thuận này,"],
  yesbut:["Điều sẽ giúp câu trả lời nghiêng hẳn về “có”:","Chìa khoá nằm ở đây:","Điều kiện để mọi thứ thuận hơn:"],
  notyet:["Trong lúc chờ, điều bạn có thể làm:","Để cánh cửa mở dần, hãy thử điều này:","Thay vì sốt ruột, bạn có thể:"],
  no:["Thay vì cố thêm, điều nên làm lúc này:","Điều dịu dàng nhất bạn có thể làm cho mình:","Để bước tiếp nhẹ nhàng hơn:"] };
/* Ẩn phụ meanings are shared by all four topics; this line gives the first card the colour of the chosen topic.
   SUIT_TOPIC[suit][topic] = [easy lines, hard lines] – suit × topic × tone instead of 56 cards × 4 topics × 2 sides */
const SUIT_TOPIC=[
  [[["Trong tình cảm, sự chủ động của bạn đang là điểm cộng – một lời rủ rê đơn giản cũng đủ làm không khí ấm lên.","Chuyện tình cảm đang có lửa – một chút táo bạo lúc này sẽ được đón nhận."],
    ["Trong tình cảm, nhiệt quá dễ thành nóng – thử nói chậm lại một nhịp trước khi phản ứng.","Có thể một trong hai người đang mệt vì luôn phải là người chủ động."]],
   [["Với công việc, đây là lúc đứng ra nhận việc và cho mọi người thấy năng lực của bạn.","Một dự án đang cần người dẫn nhịp – và bạn có đủ năng lượng cho việc đó."],
    ["Ở chỗ làm, bạn có thể đang ôm nhiều hơn sức mình – chọn việc quan trọng nhất để làm trước.","Cạnh tranh ở chỗ làm đang khiến bạn hao sức hơn chính công việc."]],
   [["Trong nhà, bạn có thể là người khởi xướng một kế hoạch vui – một chuyến đi, một buổi dọn nhà cùng nhau.","Năng lượng của bạn đang giúp không khí gia đình rộn ràng hơn."],
    ["Trong nhà, vài cuộc nói chuyện dễ nóng lên vì ai cũng muốn làm theo cách của mình.","Có thể bạn đang gánh phần việc nhà nhiều hơn người khác mà chưa nói ra."]],
   [["Cơ thể đang muốn được vận động – một buổi đi bộ hay vài động tác giãn cơ sẽ giúp bạn khoẻ hẳn.","Năng lượng đang dồi dào, rất hợp để bắt đầu một thói quen tập luyện nhẹ."],
    ["Bạn có thể đang chạy quá nhanh – cơ thể cần những khoảng nghỉ thật sự giữa các việc.","Dấu hiệu quá sức hay đến từ việc làm liên tục không ngơi – đừng đợi kiệt mới dừng."]]],
  [[["Trong tình cảm, những rung động nhỏ đang được đáp lại – cứ để lòng mình mở.","Một tin nhắn quan tâm hay một buổi trò chuyện lâu có thể khiến hai người gần nhau hơn."],
    ["Trong tình cảm, bạn có thể đang buồn vì điều mình mong chưa được đáp lại như ý.","Kỷ niệm cũ có thể quay về khiến lòng chùng xuống – cho mình thời gian, đừng vội trách."]],
   [["Với công việc, cảm hứng đang tốt – những việc cần sự tinh tế hay sáng tạo sẽ trôi chảy.","Không khí với đồng nghiệp dễ chịu, một lời khen có thể khiến cả tuần nhẹ hơn."],
    ["Ở chỗ làm, tâm trạng có thể đang kéo năng suất xuống – đừng tự trách, hãy nghỉ một chút.","Bạn có thể thấy chán việc đang làm và tự hỏi mình còn muốn ở đây không."]],
   [["Trong nhà, những khoảnh khắc ấm áp – một bữa cơm, một câu chuyện cũ – đang chờ bạn.","Gia đình là nơi bạn được là chính mình – tuần này hãy về nhà nhiều hơn một chút."],
    ["Trong nhà có thể có người đang buồn mà không nói – một câu hỏi han sẽ có ý nghĩa lớn.","Những tổn thương cũ trong gia đình có thể khẽ quay lại – nói nhẹ thôi, đừng khơi sâu."]],
   [["Tinh thần nhẹ nhõm đang giúp cơ thể khoẻ theo – giữ lấy những điều khiến bạn vui.","Một buổi thư giãn, ngâm chân hay nghe nhạc sẽ là liều thuốc tốt cho bạn lúc này."],
    ["Cảm xúc dồn nén có thể khiến bạn mệt hơn bình thường – hãy cho phép mình được buồn một chút.","Giấc ngủ có thể chập chờn vì nghĩ nhiều – thử viết ra điều làm bạn bận lòng trước khi ngủ."]]],
  [[["Trong tình cảm, một cuộc nói chuyện thẳng thắn đang giúp hai người hiểu nhau rõ hơn.","Bạn đang tỉnh táo trong chuyện lòng – biết mình cần gì và không cần gì."],
    ["Trong tình cảm, một câu nói vô tình có thể chạm đúng chỗ đau – hãy chọn lời thật dịu.","Hiểu lầm qua tin nhắn dễ xảy ra – nếu được, hãy nói chuyện trực tiếp."]],
   [["Với công việc, đầu óc bạn đang rất sáng – hợp để lên kế hoạch, thương lượng hay xử lý giấy tờ.","Một quyết định khó ở chỗ làm có thể được chốt gọn gàng nhờ sự rõ ràng của bạn."],
    ["Ở chỗ làm, căng thẳng có thể đến từ lời nói hơn là từ công việc – đừng để bụng quá lâu.","Bạn có thể đang nghĩ quá nhiều về một việc – viết ra từng bước sẽ thấy nhẹ hơn."]],
   [["Trong nhà, một cuộc trò chuyện cởi mở có thể gỡ được điều vướng mắc lâu nay.","Bạn đang là người giữ cái đầu lạnh cho cả nhà – mọi người tin bạn hơn bạn nghĩ."],
    ["Trong nhà, vài lời qua lại có thể khiến không khí căng – im lặng một nhịp trước khi đáp lại.","Có thể có chuyện cả nhà đang né không nói – nói ra nhẹ nhàng vẫn tốt hơn để trong lòng."]],
   [["Đầu óc đang được nghỉ ngơi tốt hơn – đây là lúc hợp để xây lại nếp ngủ đều.","Bạn đang nhìn mọi chuyện tỉnh táo, nhờ vậy cũng ít lo vô cớ hơn."],
    ["Lo nghĩ nhiều có thể đang lấy mất giấc ngủ của bạn – thử tắt màn hình sớm hơn một chút.","Căng thẳng tinh thần đang hiện ra ở cơ thể – vai gáy mỏi, đầu nặng – nghỉ ngơi lúc này là cần thiết."]]],
  [[["Trong tình cảm, sự quan tâm qua việc làm cụ thể đang nói thay lời – một bữa ăn, một món quà nhỏ.","Mối quan hệ đang vững dần, đủ để cùng nghĩ về những kế hoạch xa hơn."],
    ["Trong tình cảm, chuyện tiền bạc hay lo toan thường ngày có thể len vào giữa hai người.","Có thể một người đang thấy mình cho đi nhiều hơn nhận lại – nói ra sẽ dễ chịu hơn."]],
   [["Với công việc, sự chăm chỉ đều đặn của bạn đang bắt đầu cho thấy kết quả.","Một cơ hội tăng thu nhập hay học thêm kỹ năng có thể xuất hiện – đáng để nắm lấy."],
    ["Ở chỗ làm, kết quả có thể đến chậm hơn công sức bỏ ra – đừng vội nản.","Chi tiêu tuần này nên chặt hơn một chút, nhất là những khoản chưa thật cần."]],
   [["Trong nhà, những chuyện thực tế – sửa sang, tiết kiệm, lo cho người thân – đang thuận.","Bạn có thể là chỗ dựa vững vàng cho gia đình, và mọi người đang ghi nhận điều đó."],
    ["Trong nhà, lo toan tiền bạc có thể khiến mọi người dễ cáu hơn bình thường.","Có thể bạn đang lo cho cả nhà mà quên mất phần mình – nhớ chia sẻ bớt gánh nặng."]],
   [["Nếp sinh hoạt đều đặn đang giúp cơ thể khoẻ dần – ăn đúng bữa, ngủ đúng giờ là đủ.","Đây là lúc hợp để đầu tư cho sức khoẻ – một đôi giày tập, một bữa ăn lành."],
    ["Bận rộn có thể khiến bạn bỏ bữa hoặc thức khuya – cơ thể đang cần bạn để ý hơn.","Nếu mệt mỏi kéo dài, đừng ngại đi khám – chăm cho mình cũng là một khoản đầu tư."]]]];
const topicTint=(c,t)=>c.major?"":one(SUIT_TOPIC[c.s][t][brightCard(c)?0:1]);
/* "Lời của tiệm" is told in three beats, one per line: what is happening · what lies beneath · the advice */
function shopWords(cards,t,q){
  if(isYesNo(q)) return yesNoWords(cards,t,q);
  const sum=cards.reduce((s,c)=>s+tone(c),0), mood=sum>=2?"bright":sum<=-1?"heavy":"mixed";
  let open=one(OPEN[mood])(TOPIC_WORD[t]); if(q) open=`Với điều bạn đang hỏi, ${lower(open)}`;
  const beat=(...p)=>p.filter(Boolean).join(" ");
  return [beat(open, empathy(cards[0],t), topicTint(cards[0],t)),
    beat(underneath(cards[1]), one([TC_SEG,SN_SEG,GD_SEG,SK_SEG][t][mood]), mood!=="bright"?strengthOf(cards):"", META[one(META_BY_MOOD[mood])]),
    `${one(ADV)}, ${lower(advice(cards[2]))}`].join("\n");
}
function summary(cards,t){
  const [a,b,c]=cards.map(x=>({ n:cardName(x), e:essence(x), f:lower(cardFlower(x)) }));
  const majors=cards.filter(x=>x.major), revs=cards.filter(x=>x.rev).length;
  const count=[0,0,0,0]; cards.forEach(x=>{ if(!x.major) count[x.s]++; });
  const top=count.indexOf(Math.max(...count));
  const ml=one(SUM_MAJOR[majors.length]), insights=[typeof ml==="function"?ml(cardName(majors[0])):ml];
  if(count[top]>=2) insights.push(one(SUM_SUIT[top]));
  else if(count.filter(n=>n===1).length===3) insights.push(one(SUM_MIX));
  const keep=insights.length>1&&rand(2)?insights:[one(insights)];       // one or two of these, so the summary varies in length too
  return [one(ARC)(a,b,c), ...keep, one(SUM_REV[revs]), one(SUM_END[t])];
}

/* ---------- hình lá bài: tranh vẽ sẵn trong tarot-la/la-00.webp … la-77.webp (thứ tự như DECK: 22 Ẩn chính rồi Gậy, Cốc, Kiếm, Tiền),
   đặt trong khung SVG 120×200. Tên lá và số La Mã được vẽ đè lên ô chữ có sẵn trong tranh, để luôn đúng với tên dùng trong game. ---------- */
const VER=new URL(document.currentScript?.src||location.href).search;   // same ?v= as tarot.js, so a new picture set is fetched again
const cardIdx=c=>c.major?c.i:22+c.s*14+c.r;
const cardSrc=c=>`tarot-la/la-${String(cardIdx(c)).padStart(2,"0")}.webp${VER}`;
/* cards redrawn one by one in Gemini (tools/tarot-gemini.py prints this table): their name box and number plaque are empty,
   so the name / numeral is simply written into them. n = name box [x, y, width, height], p = plaque [centre x, centre y, width],
   in the 120×200 frame. Cards not listed come from the first all-in-one picture and get a box drawn over their printed label. */
const ART={"0":{"n":[16.2,169.6,87.6,14.0],"p":[60.0,13.9,23.8]},"1":{"n":[16.2,169.6,87.6,14.0],"p":[60.0,13.9,23.8]},"2":{"n":[16.2,169.6,87.6,14.0],"p":[60.0,13.9,23.8]},"3":{"n":[16.2,169.6,87.6,14.0],"p":[60.0,13.9,23.8]},"4":{"n":[16.2,169.6,87.6,14.0],"p":[60.0,13.9,23.8]},"5":{"n":[16.2,169.6,87.6,14.0],"p":[60.0,13.9,23.8]},"6":{"n":[16.2,169.6,87.6,14.0],"p":[60.0,13.9,23.8]},"7":{"n":[16.2,169.6,87.6,14.0],"p":[60.0,13.9,23.8]},"8":{"n":[16.2,169.6,87.6,14.0],"p":[60.0,13.9,23.8]},"9":{"n":[16.2,169.6,87.6,14.0],"p":[60.0,13.9,23.8]},"10":{"n":[16.2,169.6,87.6,14.0],"p":[60.0,13.9,23.8]},"11":{"n":[16.2,169.6,87.6,14.0],"p":[60.0,13.9,23.8]},"12":{"n":[16.2,169.6,87.6,14.0],"p":[60.0,13.9,23.8]},"13":{"n":[16.2,169.6,87.6,14.0],"p":[60.0,13.9,23.8]},"14":{"n":[16.2,169.6,87.6,14.0],"p":[60.0,13.9,23.8]},"15":{"n":[16.2,169.6,87.6,14.0],"p":[60.0,13.9,23.8]},"16":{"n":[16.2,169.6,87.6,14.0],"p":[60.0,13.9,23.8]},"17":{"n":[16.2,169.6,87.6,14.0],"p":[60.0,13.9,23.8]},"18":{"n":[16.2,169.6,87.6,14.0],"p":[60.0,13.9,23.8]},"19":{"n":[16.2,169.6,87.6,14.0],"p":[60.0,13.9,23.8]},"20":{"n":[16.2,169.6,87.6,14.0],"p":[60.0,13.9,23.8]},"21":{"n":[16.2,169.6,87.6,14.0],"p":[60.0,13.9,23.8]},"22":{"n":[16.2,169.6,87.6,14.0],"p":[60.0,13.9,23.8]},"23":{"n":[16.2,169.6,87.6,14.0],"p":[60.0,13.9,23.8]},"24":{"n":[16.2,169.6,87.6,14.0],"p":[60.0,13.9,23.8]},"25":{"n":[16.2,169.6,87.6,14.0],"p":[60.0,13.9,23.8]},"26":{"n":[16.2,169.6,87.6,14.0],"p":[60.0,13.9,23.8]},"27":{"n":[16.2,169.6,87.6,14.0],"p":[60.0,13.9,23.8]},"28":{"n":[16.2,169.6,87.6,14.0],"p":[60.0,13.9,23.8]},"29":{"n":[16.2,169.6,87.6,14.0],"p":[60.0,13.9,23.8]},"30":{"n":[16.2,169.6,87.6,14.0],"p":[60.0,13.9,23.8]},"31":{"n":[16.2,169.6,87.6,14.0],"p":[60.0,13.9,23.8]},"32":{"n":[16.2,169.6,87.6,14.0],"p":[60.0,13.9,23.8]},"33":{"n":[16.2,169.6,87.6,14.0],"p":[60.0,13.9,23.8]},"34":{"n":[16.2,169.6,87.6,14.0],"p":[60.0,13.9,23.8]},"35":{"n":[16.2,169.6,87.6,14.0],"p":[60.0,13.9,23.8]},"36":{"n":[16.2,169.6,87.6,14.0],"p":[60.0,13.9,23.8]},"37":{"n":[16.2,169.6,87.6,14.0],"p":[60.0,13.9,23.8]},"38":{"n":[16.2,169.6,87.6,14.0],"p":[60.0,13.9,23.8]},"39":{"n":[16.2,169.6,87.6,14.0],"p":[60.0,13.9,23.8]},"40":{"n":[16.2,169.6,87.6,14.0],"p":[60.0,13.9,23.8]},"41":{"n":[16.2,169.6,87.6,14.0],"p":[60.0,13.9,23.8]},"42":{"n":[16.2,169.6,87.6,14.0],"p":[60.0,13.9,23.8]},"43":{"n":[16.2,169.6,87.6,14.0],"p":[60.0,13.9,23.8]},"44":{"n":[16.2,169.6,87.6,14.0],"p":[60.0,13.9,23.8]},"45":{"n":[16.2,169.6,87.6,14.0],"p":[60.0,13.9,23.8]},"46":{"n":[16.2,169.6,87.6,14.0],"p":[60.0,13.9,23.8]},"47":{"n":[16.2,169.6,87.6,14.0],"p":[60.0,13.9,23.8]},"48":{"n":[16.2,169.6,87.6,14.0],"p":[60.0,13.9,23.8]},"49":{"n":[16.2,169.6,87.6,14.0],"p":[60.0,13.9,23.8]},"50":{"n":[16.2,169.6,87.6,14.0],"p":[60.0,13.9,23.8]},"51":{"n":[16.2,169.6,87.6,14.0],"p":[60.0,13.9,23.8]},"52":{"n":[16.2,169.6,87.6,14.0],"p":[60.0,13.9,23.8]},"53":{"n":[16.2,169.6,87.6,14.0],"p":[60.0,13.9,23.8]},"54":{"n":[16.2,169.6,87.6,14.0],"p":[60.0,13.9,23.8]},"55":{"n":[16.2,169.6,87.6,14.0],"p":[60.0,13.9,23.8]},"56":{"n":[16.2,169.6,87.6,14.0],"p":[60.0,13.9,23.8]},"57":{"n":[16.2,169.6,87.6,14.0],"p":[60.0,13.9,23.8]},"58":{"n":[16.2,169.6,87.6,14.0],"p":[60.0,13.9,23.8]},"59":{"n":[16.2,169.6,87.6,14.0],"p":[60.0,13.9,23.8]},"60":{"n":[16.2,169.6,87.6,14.0],"p":[60.0,13.9,23.8]},"61":{"n":[16.2,169.6,87.6,14.0],"p":[60.0,13.9,23.8]},"62":{"n":[16.2,169.6,87.6,14.0],"p":[60.0,13.9,23.8]},"63":{"n":[16.2,169.6,87.6,14.0],"p":[60.0,13.9,23.8]},"64":{"n":[16.2,169.6,87.6,14.0],"p":[60.0,13.9,23.8]},"65":{"n":[16.2,169.6,87.6,14.0],"p":[60.0,13.9,23.8]},"66":{"n":[16.2,169.6,87.6,14.0],"p":[60.0,13.9,23.8]},"67":{"n":[16.2,169.6,87.6,14.0],"p":[60.0,13.9,23.8]},"68":{"n":[16.2,169.6,87.6,14.0],"p":[60.0,13.9,23.8]},"69":{"n":[16.2,169.6,87.6,14.0],"p":[60.0,13.9,23.8]},"70":{"n":[16.2,169.6,87.6,14.0],"p":[60.0,13.9,23.8]},"71":{"n":[16.2,169.6,87.6,14.0],"p":[60.0,13.9,23.8]},"72":{"n":[16.2,169.6,87.6,14.0],"p":[60.0,13.9,23.8]},"73":{"n":[16.2,169.6,87.6,14.0],"p":[60.0,13.9,23.8]},"74":{"n":[16.2,169.6,87.6,14.0],"p":[60.0,13.9,23.8]},"75":{"n":[16.2,169.6,87.6,14.0],"p":[60.0,13.9,23.8]},"76":{"n":[16.2,169.6,87.6,14.0],"p":[60.0,13.9,23.8]},"77":{"n":[16.2,169.6,87.6,14.0],"p":[60.0,13.9,23.8]}};
const SERIF_SVG="Lora,'Noto Serif','Times New Roman',serif";
let svgSeq=0;
function cardSVG(c,href=cardSrc(c)){
  const id=`tc${++svgSeq}`, name=cardName(c), art=ART[cardIdx(c)];
  const num=c.major?ROMAN[c.i]:art?.p&&c.r<10?ROMAN[c.r+1]:"";           // a redrawn minor card with a plaque: Át = I … 10 = X
  const head=`<svg viewBox="0 0 120 200" aria-hidden="true"><defs><clipPath id="${id}"><rect width="120" height="200" rx="5"/></clipPath></defs>
    <image href="${href}" width="120" height="200" preserveAspectRatio="none" clip-path="url(#${id})"/>`;
  if(art){
    const [x,y,w,h]=art.n, fs=Math.min(h*.62,name.length>16?7.4:name.length>12?8.4:9.4);
    let out=head+`<text x="${(x+w/2).toFixed(1)}" y="${(y+h/2+fs*.36).toFixed(1)}" text-anchor="middle" font-size="${fs.toFixed(1)}" font-weight="500" fill="#3b2f28" font-family="${SERIF_SVG}">${esc(name)}</text>`;
    if(num&&art.p){ const [px,py,pw]=art.p, nf=Math.min(8.4,pw/(num.length*.62+.8));
      out+=`<text x="${px}" y="${(py+nf*.36).toFixed(1)}" text-anchor="middle" font-size="${nf.toFixed(1)}" font-weight="600" fill="#4a3426" font-family="${SERIF_SVG}">${num}</text>`; }
    else if(art.p){ const [px,py]=art.p;                                  // court cards have no number: a small gold flower in the plaque
      out+=`<g transform="translate(${px} ${py})" fill="#a8813f">${[0,72,144,216,288].map(a=>`<ellipse cx="0" cy="-2.1" rx="1.25" ry="2" transform="rotate(${a})"/>`).join("")}<circle r="1.05" fill="#6b4a26"/></g>`; }
    return out+"</svg>";
  }
  const fs=name.length>16?7.6:name.length>12?8.6:9.6;
  const ly=c.major?171.2:168.6, lh=c.major?22.6:23.4;                       // the picture's own name box (it sits a little higher on minor cards)
  const nw=num.length>3?38:34;
  return head+`${num?`<rect x="${60-nw/2}" y="4.4" width="${nw}" height="15.6" rx="7.8" fill="#f8f0de" stroke="#a88a55" stroke-width=".8"/>
    <text x="60" y="15.7" text-anchor="middle" font-size="9.6" font-weight="600" fill="#4a3426" font-family="${SERIF_SVG}">${num}</text>`:""}
    <rect x="6.8" y="${ly}" width="106.4" height="${lh}" rx="2.4" fill="#f8f0de" stroke="#a88a55" stroke-width=".7"/>
    <text x="60" y="${(ly+lh/2+fs*.36).toFixed(1)}" text-anchor="middle" font-size="${fs}" font-weight="500" fill="#3b2f28" font-family="${SERIF_SVG}">${esc(name)}</text></svg>`;
}
/* the saved picture draws a card through an SVG <img>, which may not load outside files: put the picture inside it */
const cardData=c=>fetch(cardSrc(c)).then(r=>{ if(!r.ok) throw new Error(r.status); return r.blob(); })
  .then(b=>new Promise((ok,no)=>{ const f=new FileReader(); f.onload=()=>ok(f.result); f.onerror=no; f.readAsDataURL(b); }));
const preload=cards=>cards.forEach(c=>{ new Image().src=cardSrc(c); });

/* ---------- styles (only loaded with this file) ---------- */
document.head.insertAdjacentHTML("beforeend",`<style>
.tr-box{position:relative;border-radius:var(--radius-l);border:1px solid var(--color-blush);background:radial-gradient(circle at 88% 0%,rgba(255,255,255,.7),transparent 55%),var(--panel-tarot);padding:var(--space-6) var(--space-4);display:grid;gap:var(--space-5)}
.tr-intro{display:grid;gap:var(--space-2);justify-items:center;text-align:center;max-width:620px;margin:0 auto}
.tr-intro h3{font-family:var(--font-heading);font-weight:600;font-size:clamp(1.4rem,4.4vw,1.95rem);line-height:1.25}
.tr-intro>p{color:var(--color-muted-fg);font-size:.94rem;max-width:50ch}
.tr-topics{display:flex;flex-wrap:wrap;justify-content:center;gap:var(--space-2);margin-top:var(--space-2)}
.tr-topics button{min-height:44px;padding:0 var(--space-4);border-radius:999px;border:1.5px solid var(--color-border);background:var(--color-surface);font-weight:600;font-size:.92rem}
.tr-topics button[aria-pressed="true"]{border-color:var(--color-primary);background:var(--color-primary);color:#fff}
.tr-topics button.done:not([aria-pressed="true"]){border-color:var(--color-olive);color:var(--color-olive);background:var(--color-olive-soft)}
.tr-left{font-size:.84rem;font-weight:600;color:var(--color-olive)}
.fa-box{background:radial-gradient(circle at 85% 0%,rgba(255,255,255,.65),transparent 55%),var(--panel-fate)}
.fa-card{border:0;padding:0;background:none;cursor:pointer;display:block;border-radius:10px}
.fa-card:not(.open):hover .tr-flip{transform:translateY(-6px)}
.fa-card.open{cursor:zoom-in}
.fa-card.open:focus-visible{outline:2px solid var(--color-primary);outline-offset:4px}
.tr-tap[hidden]{display:none}
.fa-read{display:grid;gap:var(--space-3);width:100%;max-width:720px}
.fa-read:empty{display:none}
.fa-sec{background:var(--color-surface);border:1.5px solid var(--color-blush);border-radius:var(--radius-m);padding:var(--space-4);display:grid;gap:6px;animation:faIn .5s var(--ease-out) both}
.fa-sec b{font-size:.8rem;letter-spacing:1px;text-transform:uppercase;color:var(--color-primary)}
.fa-sec p{font-family:var(--font-heading);font-size:1.02rem;line-height:1.7;text-align:justify}
.fa-sig{justify-self:end;font-style:italic;color:var(--color-muted-fg)}
.fa-tip,.tr-tip{font-style:italic;color:var(--color-primary)!important;border-left:3px solid var(--color-blush);padding:2px 0 2px var(--space-3);text-align:left!important}
.tr-tip::before{content:"❀ ";font-style:normal}
.tr-sum p{position:relative;padding-left:1.4em}
.tr-sum p::before{content:"✦";position:absolute;left:0;top:.1em;font-size:.8em;color:var(--color-primary)}
.tr-sum p:last-child::before{content:"❀";font-style:normal}
@media (max-width:600px){
  .tr-reading .tr-words p,.fa-read .fa-sec p{text-align:left;line-height:1.65}
  .tr-reading .tr-words p{font-size:1.02rem}
}
@media (max-width:420px){ .tr-kw .kw3{display:none} }
@keyframes faIn{from{opacity:0;transform:translateY(8px)}}
.tr-q{width:min(100%,440px);height:46px;border-radius:999px;border:1.5px solid var(--color-border);background:var(--color-surface);padding:0 var(--space-4);font-size:16px;text-align:center;outline:none}
.tr-q:focus{border-color:var(--color-primary)}
.tr-err{min-height:1.2em;font-size:.85rem;color:var(--color-error);font-weight:600}
.tr-stage{display:grid;gap:var(--space-4);justify-items:center}
.tr-stage:empty{display:none}
.tr-hint{font-weight:600;text-align:center}
.tr-hint small{display:block;font-weight:500;color:var(--color-muted-fg);font-size:.82rem}
.tr-back{position:absolute;inset:0;border-radius:9px;background:#1c362b url(tarot-la/lung.webp${VER}) center/100% 100% no-repeat;box-shadow:var(--shadow-soft)}
.tr-deck{position:relative;width:96px;height:160px}
.tr-deck span{position:absolute;inset:0}
.tr-deck.shuffling span:nth-child(odd){animation:trRiffle .45s ease-in-out 3 alternate}
.tr-deck.shuffling span:nth-child(even){animation:trRiffle2 .45s ease-in-out 3 alternate}
@keyframes trRiffle{to{transform:translateX(-46px) rotate(-8deg)}}
@keyframes trRiffle2{to{transform:translateX(46px) rotate(8deg)}}
.tr-spread[hidden]{display:none}
.tr-spread{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:var(--space-2);width:100%;max-width:520px}
.tr-pick{position:relative;aspect-ratio:3/5;border:0;padding:0;background:none;border-radius:10px;transition:transform var(--dur-base) var(--ease-out),opacity var(--dur-base)}
.tr-pick:not(:disabled):hover{transform:translateY(-6px)}
.tr-pick:disabled{opacity:.18;transform:scale(.92)}
.tr-slots{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:var(--space-3);width:100%;max-width:560px}
.tr-slot{display:grid;gap:6px;justify-items:center;text-align:center}
.tr-slot>b{font-size:.8rem;letter-spacing:.6px;text-transform:uppercase;color:var(--color-primary)}
.tr-card{position:relative;width:100%;aspect-ratio:3/5;perspective:900px}
.tr-card.empty{border:2px dashed var(--card-empty);border-radius:10px}
.tr-flip{position:absolute;inset:0;transform-style:preserve-3d;transition:transform .7s var(--ease-out)}
.tr-card.open .tr-flip{transform:rotateY(180deg)}
.tr-flip .tr-back,.tr-face{backface-visibility:hidden;-webkit-backface-visibility:hidden}
.tr-face{position:absolute;inset:0;transform:rotateY(180deg)}
.tr-face svg{width:100%;height:100%;display:block;filter:drop-shadow(0 6px 14px rgba(91,62,40,.18))}
.tr-card.rev .tr-face svg{transform:rotate(180deg)}
.tr-name{font-family:var(--font-heading);font-weight:600;font-size:.95rem;line-height:1.25}
.tr-name small{display:block;font-family:var(--font-body);font-weight:500;font-size:.72rem;color:var(--color-muted-fg)}
.tr-name em{font-style:normal;color:var(--color-error);font-size:.75rem;font-family:var(--font-body)}
.tr-kw{display:block;margin-top:4px;font-family:var(--font-body);font-weight:500;font-size:.7rem;line-height:1.35;color:var(--color-primary)}
.tr-reading{display:grid;gap:var(--space-3);width:100%;max-width:720px}
.tr-reading h4{font-family:var(--font-heading);font-weight:600;font-size:1.2rem;text-align:center;outline:none}
.tr-q-shown{text-align:center;font-style:italic;color:var(--color-muted-fg)}
.tr-part{background:rgba(255,250,242,.88);border-radius:var(--radius-m);padding:var(--space-3) var(--space-4);display:grid;gap:4px}
.tr-part b{font-size:.78rem;letter-spacing:.6px;text-transform:uppercase;color:var(--color-primary)}
.tr-part span{font-size:.95rem;line-height:1.55}
.tr-part small{color:var(--color-olive);font-weight:600;font-size:.78rem}
.tr-sum{background:var(--color-surface);border:1.5px solid var(--color-blush);border-radius:var(--radius-m);padding:var(--space-4);display:grid;gap:var(--space-2)}
.tr-sum p{font-size:.95rem;line-height:1.6}
.tr-sum p:last-child{font-family:var(--font-heading);font-style:italic;color:var(--color-primary)}
.tr-words{position:relative;background:var(--color-surface);border:1.5px solid var(--color-blush);border-radius:var(--radius-m);padding:var(--space-5) var(--space-4) var(--space-4);box-shadow:var(--shadow-soft);display:grid;gap:var(--space-2)}
.tr-words>b{font-size:.78rem;letter-spacing:1.2px;text-transform:uppercase;color:var(--color-primary)}
.tr-words p{font-family:var(--font-heading);font-size:1.06rem;line-height:1.75;color:var(--color-fg);text-align:justify}
.tr-words small{justify-self:end;font-style:italic;color:var(--color-muted-fg)}
.tr-slots.zoomable .tr-card.open{cursor:zoom-in;border-radius:10px;transition:transform var(--dur-base) var(--ease-out)}
.tr-slots.zoomable .tr-card.open:hover{transform:translateY(-4px)}
.tr-slots.zoomable .tr-card.open:focus-visible{outline:2px solid var(--color-primary);outline-offset:4px}
.tr-tap{text-align:center;font-size:.82rem;color:var(--color-muted-fg);margin-top:calc(-1 * var(--space-1))}
.tr-zm{position:fixed;inset:0;z-index:60;display:flex;align-items:center;justify-content:center;padding:var(--space-3);background:rgba(43,32,26,.72)}
.tr-zm[hidden]{display:none}
.tr-zm-box{position:relative;width:100%;max-width:440px;max-height:94vh;max-height:94dvh;overflow:auto;overscroll-behavior:contain;background:var(--color-bg);border-radius:var(--radius-l);padding:var(--space-4) var(--space-4) var(--space-5);display:grid;gap:var(--space-3);justify-items:center;text-align:center;animation:trZm .28s var(--ease-out)}
@keyframes trZm{from{opacity:0}}   /* fade only: a scale-in made some phones draw the card a few px off, then jump */
.tr-zm-card{width:min(62vw,250px);aspect-ratio:3/5;margin:0 auto;border-radius:9px;box-shadow:0 8px 20px rgba(91,62,40,.28)}
.tr-zm-card svg{width:100%;height:100%;display:block}
.tr-zm-card.rev svg{transform:rotate(180deg)}
.tr-zm-box>small{font-size:.78rem;letter-spacing:.6px;text-transform:uppercase;font-weight:600;color:var(--color-primary)}
.tr-zm-box h3{font-family:var(--font-heading);font-weight:600;font-size:1.3rem;line-height:1.25;margin-top:-6px}
.tr-zm-box h3 em{font-style:normal;color:var(--color-error);font-size:.85rem;font-family:var(--font-body)}
.tr-zm-sub{font-size:.82rem;color:var(--color-muted-fg);margin-top:-8px}
.tr-zm-kw{font-size:.84rem;color:var(--color-primary);font-weight:500}
.tr-zm-txt{display:grid;gap:6px;width:100%;box-sizing:border-box;font-size:.97rem;line-height:1.65;text-align:left;background:var(--color-surface);border:1.5px solid var(--color-blush);border-radius:var(--radius-m);padding:var(--space-3) var(--space-4)}
.tr-zm-nav{display:flex;gap:var(--space-2);width:100%}
.tr-zm-nav .btn{flex:1;min-height:44px;font-size:.88rem}
@media (prefers-reduced-motion:reduce){.tr-zm-box{animation:none}}
.tr-actions{display:flex;flex-wrap:wrap;justify-content:center;gap:var(--space-2)}
.tr-actions .btn{min-height:44px;font-size:.9rem}
@media (min-width:600px){ .tr-box{padding:var(--space-7) var(--space-6)} .tr-spread{grid-template-columns:repeat(6,minmax(0,1fr));max-width:640px} .tr-name{font-size:1.02rem} }
/* card fan: the 6 face-down cards open as an arc with a springy entrance; hovering lifts one card and its neighbours make room */
/* 6 face-down cards in one arc, phones included: fewer cards, drawn larger */
.tr-spread.fan{--cw:min(76px,19vw);--step:8deg;--per:6;--ch:calc(var(--cw)*5/3);display:block;position:relative;height:calc(var(--ch)*1.4 + 40px);max-width:none}
.tr-spread.fan .tr-pick{--j:var(--i)}
.tr-spread.fan .tr-pick{position:absolute;left:50%;top:22px;width:var(--cw);height:var(--ch);aspect-ratio:auto;margin-left:calc(var(--cw)/-2);transform-origin:50% 300%;
  transform:rotate(calc((var(--j) - (var(--per) - 1)/2)*var(--step) + var(--push,0deg))) translateY(var(--lift,0px)) scale(var(--s,1));
  transition:transform .55s cubic-bezier(.3,1.45,.55,1),opacity var(--dur-base),filter .3s;animation:trFanIn .8s cubic-bezier(.3,1.5,.5,1) backwards;animation-delay:calc(var(--i)*45ms)}
@keyframes trFanIn{from{transform:rotate(0deg) translateY(40px) scale(.9);opacity:0}}

.tr-spread.fan .tr-pick:not(:disabled):hover,.tr-spread.fan .tr-pick:not(:disabled):focus-visible{--lift:-20px;z-index:20;filter:drop-shadow(0 10px 14px rgba(91,62,40,.25))}
.tr-spread.fan .tr-pick:not(:disabled):hover~.tr-pick{--push:3deg}
.tr-spread.fan .tr-pick:has(~.tr-pick:not(:disabled):hover){--push:-3deg}
.tr-spread.fan .tr-pick:disabled{--s:.9;--lift:10px}
@media (min-width:600px){ .tr-spread.fan{--cw:100px;--step:7deg;height:calc(var(--ch)*1.32 + 44px)} .tr-spread.fan:hover{--step:8deg} }
/* Vận mệnh: the three cards lean into a small fan, spring in one by one and straighten when lifted or turned over */
.fa-box .tr-slot{--t:0deg;--y:0px;--x:0px}
/* the 3 labels can wrap to different heights ("Tình cảm & các mối quan hệ" takes one more line): share one row for them, so the cards line up */
.fa-box .tr-slots{grid-template-rows:auto auto auto}
.fa-box .tr-slot{grid-row:span 3;grid-template-rows:subgrid;row-gap:6px}
.fa-box .tr-slot>b{align-self:end}
@supports not (grid-template-rows:subgrid){ .fa-box .tr-slot>b{min-height:3.5em;display:flex;align-items:flex-end;justify-content:center} }
.fa-box .tr-slot:nth-child(1){--t:-3.5deg;--y:6px}
.fa-box .tr-slot:nth-child(3){--t:3.5deg;--y:6px}
.fa-box .tr-slot>.tr-name{margin-top:16px}
.fa-box .tr-slot:nth-child(1) .fa-card{animation-delay:.18s}.fa-box .tr-slot:nth-child(3) .fa-card{animation-delay:.3s}
.fa-box .fa-card{transform:translate(var(--x),var(--y)) rotate(var(--t));transition:transform .55s cubic-bezier(.3,1.45,.55,1);animation:faFanIn .8s cubic-bezier(.3,1.5,.5,1) backwards}
@keyframes faFanIn{from{transform:translateX(var(--from,0px)) translateY(40px) rotate(0deg) scale(.9);opacity:0}25%{opacity:1}}
.fa-box .tr-slot:nth-child(1) .fa-card{--from:calc(100% + var(--space-3))}.fa-box .tr-slot:nth-child(3) .fa-card{--from:calc(-100% - var(--space-3))}
.fa-box .fa-card:not(.open):hover .tr-flip{transform:none}
.fa-box .fa-card:not(.open):hover,.fa-box .fa-card:not(.open):focus-visible{--y:-8px;--t:0deg;z-index:2}
.fa-box .tr-slots:has(.tr-slot:nth-child(2) .fa-card:not(.open):hover) .tr-slot:nth-child(1){--x:-8px;--t:-5.5deg}
.fa-box .tr-slots:has(.tr-slot:nth-child(2) .fa-card:not(.open):hover) .tr-slot:nth-child(3){--x:8px;--t:5.5deg}
.fa-box .tr-slots:has(.tr-slot:nth-child(1) .fa-card:not(.open):hover) .tr-slot:nth-child(n+2){--x:8px}
.fa-box .tr-slots:has(.tr-slot:nth-child(3) .fa-card:not(.open):hover) .tr-slot:nth-child(-n+2){--x:-8px}
.fa-box .fa-card.open{--t:0deg;--y:0px}
@media (prefers-reduced-motion:reduce){ .tr-spread.fan .tr-pick,.fa-box .fa-card{animation:none;transition:none} }
@media (prefers-reduced-motion:reduce){ .tr-flip,.tr-pick{transition:none} .tr-deck.shuffling span{animation:none} }
</style>`);

/* ---------- game ---------- */
/* ---------- weekly limit: each topic can be drawn once a week (Monday → Sunday) = 4 draws for 4 topics.
   The reading is kept on this device, so coming back to a topic shows the same cards again. ---------- */
function weekStart(){ const d=new Date(); d.setHours(0,0,0,0); d.setDate(d.getDate()-((d.getDay()+6)%7)); return d; }
const WEEK=weekStart(), WEEK_N=Math.round(WEEK.getTime()/6048e5), NEXT=new Date(WEEK); NEXT.setDate(WEEK.getDate()+7);
const ddmm=d=>`${String(d.getDate()).padStart(2,"0")}/${String(d.getMonth()+1).padStart(2,"0")}`;
const enc=c=>c.major?[1,c.i,0,c.rev?1:0]:[0,c.s,c.r,c.rev?1:0];
const dec=([m,a,b,r])=>m?{ major:true, i:a, rev:!!r }:{ major:false, s:a, r:b, rev:!!r };
/* Giới hạn mỗi chủ đề 1 lần / tuần (4 lượt): bật / tắt trong Sheet, tab Cai_Dat, cột Tarot_Hoa (xem gameLimit trong app.js).
   Tắt: khách bốc bao nhiêu lần cũng được */
const weekLimit=()=>typeof gameLimit==="function"?gameLimit("tarot"):false;
function plays(){ if(!weekLimit()) return {}; const d=store.get("oomai_tarot",null); return d&&d.week===WEEK_N&&d.plays?d.plays:{}; }
function savePlay(t,rec){ const p=plays(); p[t]=rec; store.set("oomai_tarot",{ week:WEEK_N, plays:p }); }

/* ---------- game ---------- */
const T={ topic:null, q:"", deck:[], spread:[], picks:[] };
let root;
function mount(el){
  root=el;
  root.innerHTML=`<div class="tr-box">
    <div class="tr-intro" id="trIntro">
      <span class="zd-eyebrow">Tarot Hoa · 78 lá</span>
      <h3>Bạn đang băn khoăn điều gì?</h3>
      <div class="tr-topics" role="group" aria-label="Chủ đề">${TOPICS.map((_,i)=>`<button type="button" data-tr-topic="${i}" aria-pressed="false"></button>`).join("")}</div>
      <p class="tr-left" id="trLeft"></p>
      <label class="sr-only" for="trQ">Câu hỏi của bạn</label>
      <input class="tr-q" id="trQ" maxlength="90" placeholder="Câu hỏi của bạn (không bắt buộc)" autocomplete="off">
      <button class="btn btn-primary" type="button" id="trGo">Xáo bài</button>
      <p class="tr-err" id="trErr" role="alert"></p>
    </div>
    <div class="tr-stage" id="trStage" aria-live="polite"></div>
  </div>`;
  root.addEventListener("click",onClick);
  document.addEventListener("oomai:settings",()=>{ if(root?.isConnected) renderTopics(); });   // the sheet switched the limit on / off
  root.addEventListener("keydown",e=>{ const z=e.target.closest?.(".tr-slots.zoomable [data-tr-zoom]");
    if(z&&(e.key==="Enter"||e.key===" ")){ e.preventDefault(); zmOpen(+z.dataset.trZoom,z); } });
  renderTopics();
}
function renderTopics(){
  const p=plays(), left=4-Object.keys(p).length;
  root.querySelectorAll("[data-tr-topic]").forEach(b=>{ const i=+b.dataset.trTopic, done=!!p[i];
    b.textContent=`${TOPICS[i][1]} ${TOPICS[i][2]}${done?" ✓":""}`; b.classList.toggle("done",done); b.setAttribute("aria-pressed",T.topic===i);
    b.title=done?"Đã bốc tuần này – bấm để xem lại":""; });
  $("trLeft").textContent=left?"":`Bạn đã dùng hết 4 lượt tuần này · hẹn bạn thứ Hai ${ddmm(NEXT)} nhé`;
  const done=T.topic!=null&&!!p[T.topic];
  $("trGo").textContent=done?"Xem lại ván bài":"Xáo bài"; $("trQ").disabled=done;
  if(done) $("trQ").value=p[T.topic].q||"";
}
const back=()=>`<span class="tr-back" aria-hidden="true"></span>`;
/* Từ khoá của từng lá – [xuôi, ngược], ba chữ ngắn để đọc lướt khi vừa lật bài */
const MAJOR_KW=[
  ["khởi đầu · tự do · phiêu lưu","bồng bột · liều lĩnh · do dự"],["chủ động · tài năng · biến ý tưởng thành thật","phân tán · thiếu tự tin · chưa dùng hết sức"],
  ["trực giác · bí mật · lắng nghe","phớt lờ cảm giác · che giấu · rối lòng"],["dồi dào · chăm sóc · sáng tạo","phụ thuộc · bỏ quên bản thân · trì trệ"],
  ["kỷ luật · ổn định · dẫn dắt","cứng nhắc · áp đặt · mất kiểm soát"],["truyền thống · lời khuyên · niềm tin","phá lệ · gò bó · tự tìm lối riêng"],
  ["tình yêu · lựa chọn · hoà hợp","lệch nhịp · phân vân · mất cân bằng"],["quyết tâm · tiến lên · chiến thắng","mất phương hướng · vội vàng · cản trở"],
  ["dịu dàng · bản lĩnh · kiên nhẫn","nghi ngờ bản thân · nóng nảy · yếu lòng"],["chiêm nghiệm · khoảng lặng · tìm câu trả lời","cô lập · thu mình · cô đơn"],
  ["vận may · bước ngoặt · chu kỳ mới","xáo trộn · ngoài dự tính · chống lại thay đổi"],["công bằng · rõ ràng · nhân quả","thiếu minh bạch · thiên lệch · né tránh trách nhiệm"],
  ["chờ đợi · buông bỏ · góc nhìn mới","trì hoãn · bế tắc · hy sinh vô ích"],["kết thúc · chuyển mình · bắt đầu lại","níu kéo · sợ thay đổi · dậm chân"],
  ["cân bằng · vừa phải · hài hoà","quá đà · thất thường · mất nhịp"],["ràng buộc · cám dỗ · ham muốn","thoát ra · tỉnh ngộ · giải phóng"],
  ["biến động · sụp đổ · sự thật lộ ra","né tránh đổ vỡ · căng thẳng âm ỉ · sợ thay đổi"],["hy vọng · chữa lành · cảm hứng","mất niềm tin · chán nản · cạn năng lượng"],
  ["mơ hồ · lo âu · ảo ảnh","sáng tỏ · gỡ hiểu lầm · bớt sợ hãi"],["niềm vui · thành công · rạng rỡ","niềm vui bị che · tạm chững · thiếu nhiệt"],
  ["thức tỉnh · tái sinh · tiếng gọi bên trong","thiếu tự tin · chần chừ · tự trách"],["hoàn thành · trọn vẹn · thành tựu","dang dở · chưa khép lại · thiếu một bước"]];
const SUIT_KW=[
  [["cảm hứng · khởi đầu · tiềm năng","trì trệ · thiếu động lực · nản"],["kế hoạch · khám phá · quyết định","sợ hãi · thiếu kế hoạch · chần chừ"],["tầm nhìn xa · chuẩn bị · mở rộng","chậm trễ · thiếu tầm nhìn · trở ngại"],
   ["ăn mừng · gia đình · hoà hợp","khắc khẩu · chuyển đổi · chưa ổn định"],["cạnh tranh · bất đồng · va chạm","tránh xung đột · tập trung mục tiêu · hạ nhiệt"],["chiến thắng · được công nhận · tự tin","mất uy tín · thiếu tự tin · kiêu ngạo"],
   ["kiên trì · giữ vững · thách thức","quá tải · bỏ cuộc · phòng thủ quá mức"],["tốc độ · chuyển động · tin nhanh","chậm trễ · trì hoãn · thất vọng"],["bền bỉ · phục hồi · can đảm","bất an · phòng thủ · kiệt sức"],
   ["gánh nặng · trách nhiệm · ôm đồm","buông bớt · trốn tránh · quá sức"],["nhiệt tình · khám phá · tin vui","bi quan · thiếu ý tưởng · lạc hướng"],["đam mê · hành động · phiêu lưu","hấp tấp · phân tán · bốc đồng"],
   ["ấm áp · tự tin · cuốn hút","e dè · khắt khe · ghen tị"],["lãnh đạo · tầm nhìn · danh dự","độc đoán · vội vàng · kỳ vọng quá cao"]],
  [["tình yêu mới · sáng tạo · cảm xúc dạt dào","kìm nén · khép lòng · cạn cảm xúc"],["kết nối · đồng điệu · hợp tác","lệch nhịp · rạn nứt · thiếu hoà hợp"],["ăn mừng · tình bạn · gặp gỡ","bất hoà · người thứ ba · tiệc tàn"],
   ["chiêm nghiệm · thờ ơ · tái đánh giá","bỏ lỡ cơ hội · khép kín · chán nản"],["mất mát · tiếc nuối · nhìn về quá khứ","chấp nhận · tha thứ · bước tiếp"],["kỷ niệm · sum họp · hồn nhiên","mắc kẹt quá khứ · thiếu thực tế · níu giữ"],
   ["lựa chọn · mơ mộng · tưởng tượng","ảo tưởng · cám dỗ · rõ dần"],["rời đi · tìm điều sâu sắc hơn · buông","lưỡng lự · sợ rời đi · vô vọng"],["mãn nguyện · ước mong thành thật · hài lòng","bất mãn · tham lam · hụt hẫng"],
   ["hạnh phúc · gia đình · gắn bó","lệch giá trị · rạn nứt · xa cách"],["thông điệp · rung động · sáng tạo","non nớt · tủi thân · tắc cảm hứng"],["lãng mạn · lời mời · quyến rũ","thiếu thực tế · thất thường · ủ rũ"],
   ["thấu cảm · bình yên · trực giác","bất an · phụ thuộc · quá nhạy cảm"],["điềm tĩnh · bao dung · chín chắn","thao túng cảm xúc · cả tin · thất thường"]],
  [["lý trí · đột phá · rõ ràng","lẫn lộn · rối bời · thiếu rõ ràng"],["lưỡng lự · ngừng chiến · né tránh","quá tải thông tin · băn khoăn · phải chọn"],["tổn thương · chia ly · đau lòng","giải toả · tha thứ · lành dần"],
   ["nghỉ ngơi · hồi phục · tĩnh tâm","kiệt sức · không ngừng nghỉ · trì trệ"],["xung đột · thắng thua · căng thẳng","hạ nhiệt · xin lỗi · cởi mở thay đổi"],["rời xa · chuyển tiếp · bình yên hơn","mắc kẹt · gánh nặng · chưa rời đi được"],
   ["lén lút · mưu mẹo · cẩn thận","bị phát hiện · thú nhận · đổi chiến thuật"],["mắc kẹt · tự giới hạn · bất lực","mở lòng · góc nhìn mới · giải thoát"],["lo âu · mất ngủ · suy nghĩ nhiều","nỗi sợ nặng nề · dằn vặt · cần chia sẻ"],
   ["đổ vỡ · chạm đáy · kết thúc","hồi phục · đứng dậy · khép lại"],["tò mò · nhanh nhạy · tin tức","nói suông · vội vàng · hứa chưa làm"],["quyết đoán · nhanh · thẳng thắn","phân tán · nóng vội · coi nhẹ hậu quả"],
   ["sắc sảo · độc lập · rõ ràng","lạnh lùng · cay nghiệt · cáu kỉnh"],["tư duy rõ · công tâm · sự thật","thao túng · chuyên quyền · lạm dụng"]],
  [["cơ hội · tiền mới · thịnh vượng","mất cơ hội · thiếu kế hoạch · chần chừ"],["cân bằng · linh hoạt · xoay xở","hỗn loạn · quá tải · tài chính rối"],["làm việc nhóm · học hỏi · tay nghề","thiếu ăn ý · thiếu kỹ năng · làm qua loa"],
   ["giữ gìn · ổn định · tiết kiệm","bám chặt · keo kiệt · sợ mất"],["thiếu thốn · cô đơn · khó khăn","phục hồi · được giúp đỡ · ấm dần"],["cho đi · sẻ chia · hào phóng","nợ nần · một chiều · cho không đúng chỗ"],
   ["kiên nhẫn · đầu tư · chờ thu hoạch","sốt ruột · thiếu tầm nhìn · thành quả nhỏ"],["chăm chỉ · rèn nghề · chất lượng","cầu toàn · thiếu tập trung · làm cho xong"],["tự chủ · đủ đầy · tận hưởng","phụ thuộc · chi tiêu quá tay · bấp bênh"],
   ["sung túc · gia đình · bền vững","thất thoát · bất hoà gia đình · cô đơn"],["học hỏi · cơ hội mới · thực tế","trì hoãn · thiếu kế hoạch · ngắn hạn"],["đều đặn · đáng tin · có phương pháp","trì trệ · lười biếng · mắc kẹt"],
   ["chu đáo · thực tế · vun vén","mất cân bằng · lo toan quá mức · bỏ quên mình"],["vững vàng · kỷ luật · phong phú","độc đoán · ham vật chất · cứng nhắc"]]];
const cardKw=c=>(c.major?MAJOR_KW[c.i][c.rev?1:0]:SUIT_KW[c.s][c.r][c.rev?1:0]).split(" · ").map(k=>k.charAt(0).toUpperCase()+k.slice(1)).join(" · ");   // "Đổ vỡ · Chạm đáy · Kết thúc"
/* under the 3 cards of a reading: the name only – the rest is in the zoomed card */
const cardTitle=c=>`${esc(cardName(c))}${c.rev?' <em>(ngược)</em>':""}`;
const cardLabel=c=>`${esc(cardName(c))}${c.rev?' <em>(ngược)</em>':""}<small>${esc(cardSub(c))} · ${esc(cardFlower(c))}</small><span class="tr-kw">✦ ${cardKw(c).split(" · ").map((k,i)=>i<2?(i?" · ":"")+esc(k):`<span class="kw3"> · ${esc(k)}</span>`).join("")}</span>`;
function shuffle(){
  T.deck=shuffled(); T.spread=T.deck.slice(0,6); T.picks=[];   // 6 face-down cards (any 6 of a full shuffle: the odds are the same as with 12)
  const st=$("trStage");
  st.innerHTML=`<div class="tr-deck shuffling" aria-hidden="true">${Array.from({length:6},(_,k)=>`<span style="top:${-k*1.5}px;left:${k*1.5}px">${back()}</span>`).join("")}</div><p class="tr-hint">Đang xáo bài…</p>`;
  setTimeout(spread,reduceMotion?0:1400);
  st.scrollIntoView({behavior:reduceMotion?"auto":"smooth",block:"nearest"});
}
function spread(){
  preload(T.spread);                                                       // the 6 faces load while the customer chooses
  $("trStage").innerHTML=`<p class="tr-hint" id="trHint">Hít một hơi thật sâu, nghĩ về điều bạn đang hỏi, rồi chọn 3 lá<small>Đã chọn <span id="trCount">0</span> / 3</small></p>
    <div class="tr-spread fan" role="group" aria-label="6 lá bài úp" style="--n:${T.spread.length}">${T.spread.map((_,i)=>`<button type="button" class="tr-pick" data-tr-pick="${i}" aria-label="Lá bài úp số ${i+1}" style="--i:${i}">${back()}</button>`).join("")}</div>
    <div class="tr-slots">${POS.map(([p,d],i)=>`<div class="tr-slot"><b>${p}</b><div class="tr-card empty" id="trSlot${i}"></div><div class="tr-name" id="trName${i}"><small>${d}</small></div></div>`).join("")}</div>`;
}
function pick(i){
  if(T.picks.length>=3||T.picks.includes(i)) return;
  T.picks.push(i);
  const n=T.picks.length-1, c=T.spread[i];
  $("trStage").querySelector(`[data-tr-pick="${i}"]`).disabled=true;
  $("trCount").textContent=T.picks.length;
  const slot=$(`trSlot${n}`); slot.classList.remove("empty"); slot.classList.toggle("rev",c.rev);
  slot.innerHTML=`<div class="tr-flip">${back()}<div class="tr-face">${cardSVG(c)}</div></div>`;
  if(T.picks.length===3){ $("trStage").querySelectorAll(".tr-pick").forEach(b=>b.disabled=true);
    setTimeout(()=>{ const sp=$("trStage").querySelector(".tr-spread"); if(sp) sp.hidden=true; },reduceMotion?0:350);   // the 6 face-down cards step aside
    reveal(); }
}
function reveal(){
  const cards=T.picks.map(i=>T.spread[i]), gap=reduceMotion?0:650;
  $("trHint").innerHTML="Ba lá bài của bạn";
  cards.forEach((c,n)=>setTimeout(()=>{ $(`trSlot${n}`).classList.add("open"); $(`trName${n}`).innerHTML=cardTitle(c); },300+n*gap));
  setTimeout(()=>result(cards),300+3*gap);
}
/* this week's reading of a topic that was already drawn */
function showSaved(t){
  const rec=plays()[t]; if(!rec) return; const cards=rec.cards.map(dec); T.q=rec.q||"";
  $("trStage").innerHTML=`<p class="tr-hint" id="trHint">Ván bài ${TOPICS[t][2].toLowerCase()} tuần này của bạn</p>
    <div class="tr-slots">${cards.map((c,n)=>`<div class="tr-slot"><b>${POS[n][0]}</b><div class="tr-card open${c.rev?" rev":""}"><div class="tr-flip">${back()}<div class="tr-face">${cardSVG(c)}</div></div></div><div class="tr-name">${cardTitle(c)}</div></div>`).join("")}</div>`;
  result(cards,rec);
}
function bouquet(cards,topic=T.topic){
  const list=(S.all||[]).filter(p=>p.status==="ok"); if(!list.length) return null;
  const love=topic===0?list.filter(p=>p.cats.some(c=>/người yêu/i.test(c))):[];
  const pool=love.length?love:list, seed=cards.reduce((s,c)=>s+(c.major?c.i:22+c.s*14+c.r),0);
  return pool[seed%pool.length];
}
/* a reading saved as "beat\nbeat\nbeat": short paragraphs, the last one (the advice) set apart; older one-line readings stay one paragraph */
const beats=(text,tipClass)=>{ const p=String(text).split("\n").filter(Boolean);
  return p.map((s,i)=>i===p.length-1&&p.length>1?`<p class="${tipClass}">${esc(s)}</p>`:`<p>${esc(s)}</p>`).join(""); };
function result(cards,rec){
  const t=T.topic, p=bouquet(cards);
  const sum=rec?rec.sum:summary(cards,t).slice(1), words=rec?rec.words:shopWords(cards,t,T.q);   // the story itself is told by "Lời của tiệm"
  if(!rec){ savePlay(t,{ cards:cards.map(enc), q:T.q, words, sum }); renderTopics(); }
  const box=document.createElement("div"); box.className="tr-reading";
  box.innerHTML=`<h4 tabindex="-1" id="trTitle">Giải mã 3 lá bài · ${TOPICS[t][1]} ${TOPICS[t][2]}</h4>
    ${T.q?`<p class="tr-q-shown">“${esc(T.q)}”</p>`:""}
    <div class="tr-words"><b>Lời của tiệm</b>${beats(words,"tr-tip")}<small>– oomaichua</small></div>
    <div class="tr-sum"><b class="zd-eyebrow" style="justify-self:start">Ván bài của bạn</b>${sum.map(s=>`<p>${esc(s)}</p>`).join("")}</div>
    ${p?`<div class="zd-bouquet"><a href="#hoa/${esc(p.id)}" class="zd-bq-pic" aria-label="Xem ${esc(p.name)}"><img alt="" data-tr-bq></a>
      <div><small>Bó hoa cho thông điệp của bạn</small><b>${esc(p.name)}</b><span class="price">${vnd(p.price)}</span></div>
        <div class="zd-bq-act"><a class="btn btn-outline" href="#hoa/${esc(p.id)}">Xem chi tiết</a><button type="button" class="btn btn-primary" data-add="${esc(p.id)}">${icon("bag")}Thêm vào giỏ</button></div></div>`:""}
    <div class="tr-actions"><button type="button" class="btn btn-primary" id="trSave">⤓ Lưu ảnh ván bài</button><button type="button" class="btn btn-outline" id="trShare">${icon("share")}Chia sẻ</button><button type="button" class="btn btn-outline" id="trNew">Hỏi chuyện khác</button></div>`;
  $("trStage").appendChild(box);
  const slots=$("trStage").querySelector(".tr-slots");
  if(slots){ slots.classList.add("zoomable");
    slots.querySelectorAll(".tr-card").forEach((el,n)=>{ el.dataset.trZoom=n; el.tabIndex=0; el.setAttribute("role","button");
      el.setAttribute("aria-label",`Xem ý nghĩa lá ${cardName(cards[n])}${cards[n].rev?" (ngược)":""}`); });
    slots.insertAdjacentHTML("afterend",`<p class="tr-tap">Chạm vào từng lá để phóng to và xem ý nghĩa</p>`); }
  const img=box.querySelector("img[data-tr-bq]"); if(img) cover(img,p,0,400);
  T.last={ cards, sum, words, q:T.q, topic:t };
  $("trTitle").focus({preventScroll:true}); box.scrollIntoView({behavior:reduceMotion?"auto":"smooth",block:"start"});
}

/* ---------- "Lưu ảnh ván bài": a 1080×1350 picture (4:5, good for Facebook / Instagram) drawn on a canvas ---------- */
function textLines(g,text,max){ const out=[]; let cur=""; String(text).split(/\s+/).forEach(w=>{ const t=cur?`${cur} ${w}`:w; if(g.measureText(t).width>max&&cur){ out.push(cur); cur=w; } else cur=t; }); if(cur) out.push(cur); return out; }
function svgImage(svg){ return new Promise((res,rej)=>{ const im=new Image(); im.onload=()=>res(im); im.onerror=rej;
  im.src="data:image/svg+xml;charset=utf-8,"+encodeURIComponent(svg.replace("<svg ",'<svg xmlns="http://www.w3.org/2000/svg" width="480" height="800" ')); }); }
/* story=true: 1080×1920 (9:16) for phone stories – the content keeps clear of the top ~250px and bottom ~300px that the story UI covers */
async function readingImage(L,story){
  const W=1080, H=story?1920:1350, cv=document.createElement("canvas"); cv.width=W; cv.height=H; const g=cv.getContext("2d");
  const top=story?300:108;
  if(document.fonts) await Promise.all(["500 30px Lora","italic 500 28px Lora","600 24px Lora","700 22px 'Be Vietnam Pro'","700 56px 'Dancing Script'"].map(f=>document.fonts.load(f).catch(()=>{})));
  const BODY="'Be Vietnam Pro',system-ui,sans-serif", SERIF="Lora,Georgia,serif";
  g.fillStyle="#f5efe4"; g.fillRect(0,0,W,H);
  g.strokeStyle="#9a4f33"; g.lineWidth=3; g.strokeRect(36,36,W-72,H-72);
  g.strokeStyle="#e2c9a8"; g.lineWidth=1.5; g.strokeRect(50,50,W-100,H-100);
  g.textAlign="center"; g.fillStyle="#9a4f33"; g.font=`700 22px ${BODY}`;
  g.fillText(`TAROT HOA · ${TOPICS[L.topic][2].toUpperCase()} · TUẦN ${ddmm(WEEK)}`,W/2,top);
  let y=top+22;
  if(L.q){ g.font=`italic 500 28px ${SERIF}`; g.fillStyle="#6d5d52"; const ql=textLines(g,`“${L.q}”`,860); ql.forEach((l,i)=>g.fillText(l,W/2,top+50+i*38)); y=top+50+ql.length*38-10; }
  const cw=story?276:230, ch=story?460:383, gap=story?24:36, x0=(W-(cw*3+gap*2))/2, cy=y+(story?40:20);
  for(let n=0;n<3;n++){
    const c=L.cards[n], im=await svgImage(cardSVG(c,await cardData(c))), x=x0+n*(cw+gap);
    g.save(); g.shadowColor="rgba(91,62,40,.28)"; g.shadowBlur=20; g.shadowOffsetY=8;
    if(c.rev){ g.translate(x+cw/2,cy+ch/2); g.rotate(Math.PI); g.drawImage(im,-cw/2,-ch/2,cw,ch); } else g.drawImage(im,x,cy,cw,ch);
    g.restore();
    g.fillStyle="#9a4f33"; g.font=`700 19px ${BODY}`; g.fillText(POS[n][0].toUpperCase(),x+cw/2,cy+ch+38);
    g.fillStyle="#3b2f28"; g.font=`600 23px ${SERIF}`; g.fillText(cardName(c)+(c.rev?" (ngược)":""),x+cw/2,cy+ch+68);
  }
  const ty=cy+ch+122; g.fillStyle="#9a4f33"; g.font=`700 19px ${BODY}`; g.fillText("LỜI CỦA TIỆM",W/2,ty);
  const foot=story?H-300:H-108;
  let fs=story?34:30, ls; for(;fs>=19;fs--){ g.font=`500 ${fs}px ${SERIF}`; ls=textLines(g,L.words,860); if(ty+24+ls.length*fs*1.5<=foot-62) break; }   // shrink the text until it fits
  g.fillStyle="#3b2f28"; g.textAlign="left"; ls.forEach((l,i)=>g.fillText(l,(W-860)/2,ty+20+fs*1.15+i*fs*1.5));
  g.textAlign="center"; g.fillStyle="#9a4f33"; g.font="700 56px 'Dancing Script',cursive"; g.fillText("oomaichua",W/2,foot);
  g.fillStyle="#6d5d52"; g.font=`500 20px ${BODY}`; g.fillText(siteName(),W/2,foot+38);
  return new Promise(r=>cv.toBlob(r,"image/png"));
}
const siteName=()=>/^https?:$/.test(location.protocol)?new URL(".",document.baseURI).href.replace(/^https?:\/\//,"").replace(/\/$/,""):"tiemhoanho.github.io/oomaichua";
/* Computers with Chrome / Edge: our own "Save as" box, so `done` shows only after the file is really written
   (Cancel → no message). Elsewhere a plain download: the browser may still be asking where to save, so the
   message only says it has started. */
async function download(blob,name,done,started="Đang tải ảnh về máy"){
  if(window.showSaveFilePicker&&!isPhone()){
    try{
      const h=await showSaveFilePicker({ suggestedName:name, types:[{ description:"Ảnh PNG", accept:{ "image/png":[".png"] } }] });
      const w=await h.createWritable(); await w.write(blob); await w.close(); toast(done); return;
    }catch(e){ if(e.name==="AbortError") return; console.warn(e); }   // blocked (e.g. took too long after the tap): plain download below
  }
  const a=Object.assign(document.createElement("a"),{ href:URL.createObjectURL(blob), download:name });
  document.body.appendChild(a); a.click(); a.remove(); setTimeout(()=>URL.revokeObjectURL(a.href),5000); toast(started);
}

/* ---------- phones: a preview sheet – pick "Bài đăng 4:5" or "Story 9:16", look at the picture, then download it.
   (The old share-sheet route often saved to a place customers couldn't find, or just opened the share menu.)
   iPhone/Safari puts a downloaded file in the Files app, not Photos, so the sheet also says "chạm giữ ảnh → Lưu vào Ảnh",
   which is also the only way that works inside the Zalo / Facebook / Messenger browsers. ---------- */
const PV={ el:null, make:null, name:null, cache:{}, fmt:"post", back:null, url:"" };
const isIOS=/iP(hone|ad|od)/.test(navigator.userAgent)||(navigator.platform==="MacIntel"&&navigator.maxTouchPoints>1);
/* browsers inside Messenger / Facebook / Instagram / Zalo / TikTok ignore <a download> with a blob: link (nothing happens),
   so there the button hands the picture to the phone's share sheet ("Lưu hình ảnh"), or explains "chạm giữ ảnh → Lưu ảnh" */
const inApp=/FBAN|FBAV|FB_IAB|FBIOS|FB4A|Messenger|Orca-Android|Instagram|Zalo|Line\/|musical_ly|Bytedance/i.test(navigator.userAgent);
function pvEl(){
  if(PV.el) return PV.el;
  document.head.insertAdjacentHTML("beforeend",`<style>
.tr-pv{position:fixed;inset:0;z-index:60;display:flex;align-items:flex-end;justify-content:center;background:rgba(43,32,26,.6)}
.tr-pv[hidden]{display:none}
.tr-pv-box{position:relative;width:100%;max-width:460px;max-height:96vh;max-height:96dvh;overflow:hidden;background:var(--color-bg);border-radius:var(--radius-l) var(--radius-l) 0 0;padding:var(--space-4) var(--space-4) calc(var(--space-4) + env(safe-area-inset-bottom));display:flex;flex-direction:column;gap:var(--space-3)}
.tr-pv-box h3{font-family:var(--font-heading);font-size:1.3rem;font-weight:600;padding-right:48px;line-height:1.3}
.tr-pv-seg{display:grid;grid-template-columns:1fr 1fr;gap:4px;padding:4px;border-radius:999px;background:var(--color-sand-soft)}
.tr-pv-seg button{min-height:44px;border:0;border-radius:999px;background:none;font-weight:600;font-size:.88rem;line-height:1.2;color:inherit}
.tr-pv-seg button small{display:block;font-weight:500;font-size:.72rem;opacity:.75}
.tr-pv-seg button[aria-pressed="true"]{background:var(--color-surface);color:var(--color-primary);box-shadow:var(--shadow-soft)}
.tr-pv-pic{position:relative;flex:0 1 62vh;flex:0 1 62dvh;min-height:140px;display:grid;place-items:center;border-radius:var(--radius-m,12px);background:var(--color-sand-soft)}
.tr-pv-pic img{position:absolute;inset:0;margin:auto;max-width:calc(100% - 16px);max-height:calc(100% - 16px);object-fit:contain;border-radius:6px;box-shadow:0 6px 20px rgba(91,62,40,.25);-webkit-touch-callout:default;user-select:auto}
.tr-pv-pic span{font-size:.9rem;color:var(--color-muted-fg)}
.tr-pv-box .btn{min-height:48px;flex:none}
.tr-pv-tip{flex:none;font-size:.86rem;line-height:1.45;text-align:center;color:var(--color-muted-fg)}
.tr-pv-tip[hidden]{display:none}
.tr-pv-tip b{color:var(--color-fg,inherit)}
.tr-pv-box>h3,.tr-pv-seg{flex:none}
@media (min-width:600px){.tr-pv{align-items:center;padding:var(--space-4)}.tr-pv-box{border-radius:var(--radius-l)}}
</style>`);
  const el=document.createElement("div"); el.className="tr-pv"; el.hidden=true;
  el.setAttribute("role","dialog"); el.setAttribute("aria-modal","true"); el.setAttribute("aria-labelledby","trPvT");
  el.innerHTML=`<div class="tr-pv-box">
    <button class="close" type="button" data-pv-close aria-label="Đóng">${icon("x")}</button>
    <h3 id="trPvT">Xem trước ảnh</h3>
    <div class="tr-pv-seg" role="group" aria-label="Kích cỡ ảnh">
      <button type="button" data-pv-fmt="post" aria-pressed="true">Bài đăng 4:5<small>Facebook · Instagram</small></button>
      <button type="button" data-pv-fmt="story" aria-pressed="false">Story 9:16<small>đăng story điện thoại</small></button></div>
    <div class="tr-pv-pic" aria-live="polite"><span>Đang tạo ảnh…</span></div>
    <p class="tr-pv-tip" hidden>Đang mở trong ứng dụng nhắn tin: nếu bấm nút chưa lưu được, bạn <b>chạm và giữ vào ảnh</b> → chọn <b>Lưu ảnh</b>, hoặc bấm <b>⋯</b> góc trên → <b>Mở bằng trình duyệt</b>.</p>
    <button type="button" class="btn btn-primary" data-pv-dl>⤓ Tải ảnh về máy</button></div>`;
  el.addEventListener("click",e=>{
    if(e.target===el||e.target.closest("[data-pv-close]")) return pvClose();
    const f=e.target.closest("[data-pv-fmt]"); if(f) return pvShow(f.dataset.pvFmt);
    if(e.target.closest("[data-pv-dl]")) pvDownload();
  });
  el.addEventListener("keydown",e=>{
    if(e.key==="Escape") pvClose();
    else if(e.key==="Tab"){ const f=[...el.querySelectorAll("button:not([disabled])")], a=f[0], z=f[f.length-1];
      if(e.shiftKey&&document.activeElement===a){ e.preventDefault(); z.focus(); } else if(!e.shiftKey&&document.activeElement===z){ e.preventDefault(); a.focus(); } }
  });
  document.body.appendChild(el); return PV.el=el;
}
function pvBlob(fmt){ return PV.cache[fmt]||(PV.cache[fmt]=PV.make(fmt==="story").catch(e=>{ delete PV.cache[fmt]; throw e; })); }
async function pvShow(fmt){
  const el=pvEl(), pic=el.querySelector(".tr-pv-pic"), dl=el.querySelector("[data-pv-dl]"); PV.fmt=fmt;
  el.querySelectorAll("[data-pv-fmt]").forEach(b=>b.setAttribute("aria-pressed",b.dataset.pvFmt===fmt));
  pic.innerHTML="<span>Đang tạo ảnh…</span>"; dl.disabled=true;
  try{
    const blob=await pvBlob(fmt); if(PV.fmt!==fmt||el.hidden) return;
    // a data: URL (not blob:) so "chạm giữ → Lưu vào Ảnh" also works in in-app browsers
    const src=await new Promise((res,rej)=>{ const r=new FileReader(); r.onload=()=>res(r.result); r.onerror=rej; r.readAsDataURL(blob); });
    if(PV.fmt!==fmt||el.hidden) return;
    pic.innerHTML=""; const im=new Image(); im.src=src; im.alt=`Ảnh xem trước, khổ ${fmt==="story"?"story 9:16":"bài đăng 4:5"}`; pic.appendChild(im); dl.disabled=false;
    if(inApp) el.querySelector(".tr-pv-tip").hidden=false;
  }catch(e){ console.warn(e); if(PV.fmt===fmt) pic.innerHTML="<span>Chưa tạo được ảnh, bạn thử lại nhé</span>"; }
}
function pvOpen(make,name,back){
  const el=pvEl(); Object.assign(PV,{ make, name, back, cache:{} });
  el.hidden=false; document.body.style.overflow="hidden"; if(hasNav()&&topLayer()!=="preview") pushLayer("preview",pvHide);
  pvShow("post"); setTimeout(()=>el.querySelector("[data-pv-close]").focus(),reduceMotion?0:60);
}
/* swipe-back / Back closes the preview (one history step, like the other overlays in app.js) instead of leaving the site */
const hasNav=()=>typeof pushLayer==="function"&&typeof topLayer==="function";
function pvClose(){ if(!PV.el||PV.el.hidden) return; if(hasNav()&&topLayer()==="preview") return history.back(); pvHide(); }
function pvHide(){ if(!PV.el||PV.el.hidden) return; PV.el.hidden=true; PV.el.querySelector(".tr-pv-pic").innerHTML=""; PV.cache={};
  if(!document.querySelector(".sheet.on,.drawer.on,.send.on")) document.body.style.overflow=""; PV.back?.focus?.(); }
async function pvDownload(){
  const fmt=PV.fmt;
  if(inApp){
    const tip=()=>{ PV.el.querySelector(".tr-pv-tip").hidden=false; toast("Chạm và giữ vào ảnh để lưu nhé"); };
    try{
      const blob=await pvBlob(fmt), file=new File([blob],PV.name(fmt==="story"),{ type:"image/png" });
      if(navigator.canShare?.({ files:[file] })){ await navigator.share({ files:[file] }); return; }
    }catch(e){ if(e.name==="AbortError") return; console.warn(e); }
    return tip();
  } const msg=isIOS?"Đang tải ảnh – xem trong ứng dụng Tệp":"Đang tải ảnh về máy"; try{ await download(await pvBlob(fmt),PV.name(fmt==="story"),msg,msg); }
  catch(e){ console.warn(e); toast("Chưa tải được ảnh, bạn thử lại nhé"); }
}
const isPhone=()=>matchMedia("(pointer:coarse)").matches;
async function saveImage(){
  const L=T.last, btn=$("trSave"); if(!L||!btn) return;
  const d=new Date(), name=story=>`tarot-hoa-oomaichua-${d.getFullYear()}${String(d.getMonth()+1).padStart(2,"0")}${String(d.getDate()).padStart(2,"0")}${story?"-story":""}.png`;
  if(isPhone()) return pvOpen(story=>readingImage(L,story),name,btn);   // phones: preview + choose the size first
  const label=btn.textContent; btn.disabled=true; btn.textContent="Đang tạo ảnh…";
  try{ await download(await readingImage(L),name(false),"Đã lưu ảnh ván bài về máy"); }   // computers: a normal download, as before
  catch(e){ console.warn(e); toast("Chưa tạo được ảnh, bạn thử lại nhé"); }
  finally{ btn.disabled=false; btn.textContent=label; }
}
/* tap a revealed card: it opens large, with its place in the spread, keywords and meaning; ‹ › step through the 3 cards */
const ZM={ el:null, n:0, back:null };
function zmEl(){
  if(ZM.el) return ZM.el;
  const el=document.createElement("div"); el.className="tr-zm"; el.hidden=true;
  el.setAttribute("role","dialog"); el.setAttribute("aria-modal","true"); el.setAttribute("aria-labelledby","trZmT");
  el.addEventListener("click",e=>{
    if(e.target===el||e.target.closest("[data-zm-close]")) return zmClose();
    const g=e.target.closest("[data-zm-go]"); if(g) zmShow(ZM.n+ +g.dataset.zmGo,+g.dataset.zmGo);
  });
  el.addEventListener("keydown",e=>{
    if(e.key==="Escape") zmClose();
    else if(e.key==="ArrowRight") zmShow(ZM.n+1,1); else if(e.key==="ArrowLeft") zmShow(ZM.n-1,-1);
    else if(e.key==="Tab"){ const f=[...el.querySelectorAll("button:not([disabled])")], a=f[0], z=f[f.length-1];
      if(e.shiftKey&&document.activeElement===a){ e.preventDefault(); z.focus(); } else if(!e.shiftKey&&document.activeElement===z){ e.preventDefault(); a.focus(); } }
  });
  document.body.appendChild(el); return ZM.el=el;
}
/* what is zoomed: the Tarot Hoa reading, or this week's "Hoa, bài và vận mệnh" (only the cards already turned) */
const zmTarot=()=>{ const L=T.last; return L&&{ cards:L.cards, label:n=>POS[n][0], ok:()=>true, text:n=>`<p>${esc(meaning(L.cards[n],n,L.topic))}</p>` }; };
const zmFate=()=>{ const f=F.cur; return f&&{ cards:f.cards, label:n=>FATE_AREAS[n], ok:n=>F.open[n], text:n=>fateText(f.parts[n]) }; };
function zmShow(n,dir=1){
  const Z=ZM.src?.(); if(!Z) return;
  for(let k=0;k<3;k++){ n=(n+3)%3; if(Z.ok(n)) break; n+=dir; }
  ZM.n=n; const c=Z.cards[n], el=zmEl(), open=[0,1,2].filter(Z.ok);
  const nxt=d=>{ let m=n; do m=(m+d+3)%3; while(!Z.ok(m)); return m; };
  el.innerHTML=`<div class="tr-zm-box">
    <button class="close" type="button" data-zm-close aria-label="Đóng">${icon("x")}</button>
    <div class="tr-zm-card${c.rev?" rev":""}">${cardSVG(c)}</div>
    <small>${Z.label(n)}</small>
    <h3 id="trZmT">${esc(cardName(c))}${c.rev?" <em>(ngược)</em>":""}</h3>
    <p class="tr-zm-sub">${esc(cardSub(c))} · ${esc(/^hoa /i.test(cardFlower(c))?cardFlower(c):"hoa "+cardFlower(c))}</p>
    <p class="tr-zm-kw">✦ ${esc(cardKw(c))}</p>
    <div class="tr-zm-txt">${Z.text(n)}</div>
    ${open.length>1?`<div class="tr-zm-nav">${open.length>2?`<button type="button" class="btn btn-outline" data-zm-go="-1">‹ ${Z.label(nxt(-1))}</button>`:""}<button type="button" class="btn btn-outline" data-zm-go="1">${Z.label(nxt(1))} ›</button></div>`:""}</div>`;
  if(!el.hidden) el.querySelector("[data-zm-close]").focus({preventScroll:true});
}
function zmOpen(n,back,src=zmTarot){
  const el=zmEl(); ZM.back=back; ZM.src=src; zmShow(n);
  el.hidden=false; document.body.style.overflow="hidden"; if(hasNav()&&topLayer()!=="tarot-zoom") pushLayer("tarot-zoom",zmHide);
  el.querySelector(".tr-zm-box").scrollTop=0;
  setTimeout(()=>el.querySelector("[data-zm-close]")?.focus({preventScroll:true}),reduceMotion?0:60);
}
function zmClose(){ if(!ZM.el||ZM.el.hidden) return; if(hasNav()&&topLayer()==="tarot-zoom") return history.back(); zmHide(); }
function zmHide(){ if(!ZM.el||ZM.el.hidden) return; ZM.el.hidden=true;
  if(!document.querySelector(".sheet.on,.drawer.on,.send.on")) document.body.style.overflow=""; ZM.back?.focus?.({preventScroll:true}); }
function onClick(e){
  const zc=e.target.closest(".tr-slots.zoomable [data-tr-zoom]"); if(zc){ zmOpen(+zc.dataset.trZoom,zc); return; }
  const tp=e.target.closest("[data-tr-topic]");
  if(tp){ T.topic=+tp.dataset.trTopic; $("trErr").textContent=""; if(!plays()[T.topic]) $("trQ").value=""; renderTopics(); return; }
  if(e.target.closest("#trGo")){
    if(T.topic==null){ $("trErr").textContent="Bạn chọn một chủ đề trước nhé."; root.querySelector("[data-tr-topic]").focus(); return; }
    if(plays()[T.topic]){ showSaved(T.topic); return; }                   // already drawn this week: show that reading again
    T.q=$("trQ").value.trim(); shuffle(); return;
  }
  const pk=e.target.closest("[data-tr-pick]"); if(pk){ pick(+pk.dataset.trPick); return; }
  if(e.target.closest("#trSave")){ saveImage(); return; }
  if(e.target.closest("#trNew")){ $("trStage").innerHTML=""; T.topic=null; $("trQ").value=""; renderTopics();
    $("trIntro").scrollIntoView({behavior:reduceMotion?"auto":"smooth",block:"nearest"}); root.querySelector("[data-tr-topic]").focus({preventScroll:true}); return; }
  if(e.target.closest("#trShare")&&T.last){
    // share only the note: the advice beat of "Lời của tiệm" (older one-paragraph readings: their last sentence)
    const L=T.last, beats=L.words.split("\n").filter(Boolean);
    const note=beats.length>1?(s=>s.charAt(0).toUpperCase()+s.slice(1))(beats[beats.length-1].replace(/^[^,:]{1,45}[,:]\s+/,""))   // drop the "Cho nên," / "Chìa khoá nằm ở đây:" lead
      :beats[0].split(/(?<=[.!?…])\s+/).pop();
    const text=`✿ Tarot Hoa · ${TOPICS[L.topic][2]}\n“${note}”\n– lời nhắn từ tiệm hoa ${SHOP_NAME}`;
    const url=/^https?:$/.test(location.protocol)?new URL("#tarot",document.baseURI).href:location.href;
    if(navigator.share) navigator.share({ title:`Tarot Hoa · ${SHOP_NAME}`, text, url }).catch(()=>{});
    else copy(`${text}\n${url}`).then(ok=>toast(ok?"Đã sao chép kết quả – dán vào đâu cũng được":"Chưa sao chép được"));
  }
}
/* =====================================================================
   HOA, BÀI VÀ VẬN MỆNH – cung hoàng đạo × Tarot Hoa (thẻ thứ 3 của "Góc nhỏ cho bạn")
   Mỗi tuần, mỗi cung có 3 lá bài riêng – ai cùng cung cũng thấy giống nhau cả tuần, sang thứ Hai đổi lá mới:
   Tổng quan tuần · Tiền bạc & công việc · Tình cảm & các mối quan hệ. Khách lật từng lá để đọc.
   Giọng văn: gọi tên cung (ngôi thứ ba), câu chia nhóm ("Những … đang độc thân…"), lời lẽ nhẹ nhàng.
   ===================================================================== */
const FATE_AREAS=["Tổng quan tuần","Tiền bạc & công việc","Tình cảm & các mối quan hệ"];
const MAJOR_WEEK=[   // tổng quan tuần của 22 lá Ẩn chính: [xuôi, ngược]
  ["Mọi thứ mang màu sắc của sự mới mẻ – một kế hoạch, một chuyến đi hay một ý tưởng bất chợt có thể khiến bạn hào hứng cả tuần.","Có chút bồng bột trong những quyết định đầu tuần; nên dừng lại một nhịp trước khi nói “có”."],
  ["Bạn có trong tay đủ công cụ và sự tự tin để chủ động xoay chuyển tình hình theo ý mình.","Năng lượng dễ bị phân tán vào quá nhiều việc cùng lúc, khiến điều quan trọng nhất bị bỏ lỡ."],
  ["Tuần này hợp để lắng nghe trực giác; những điều chưa nói ra sẽ dần được cảm nhận rõ.","Có xu hướng gạt đi cảm giác của chính mình, dù trong lòng đã thấy có điều chưa ổn."],
  ["Một tuần đủ đầy và dễ chịu – được chăm sóc, và cũng có hứng thú chăm chút cho mọi thứ quanh mình.","Cho đi nhiều đến mức quên mất bản thân; cả cơ thể lẫn cảm xúc đều đang cần được nuôi dưỡng."],
  ["Kỷ luật và kế hoạch rõ ràng giúp mọi việc đi đúng nhịp, vững vàng hơn hẳn.","Áp lực phải kiểm soát mọi thứ khiến tuần này mệt hơn cần thiết."],
  ["Lời khuyên từ người đi trước hoặc những thói quen quen thuộc mang lại cảm giác yên tâm.","Có cảm giác gò bó với những khuôn khổ cũ, muốn thử làm theo cách riêng."],
  ["Những kết nối chân thành và một lựa chọn quan trọng là tâm điểm của tuần.","Có chút phân vân giữa hai hướng đi, khiến khó toàn tâm với điều trước mắt."],
  ["Tốc độ khá nhanh – quyết tâm cao giúp tiến về phía trước dù có vài trở ngại.","Dễ bị kéo về nhiều phía; cần chọn một hướng và giữ vững tay lái."],
  ["Sự kiên nhẫn và mềm mỏng giúp vượt qua những tình huống tưởng chừng căng thẳng.","Có lúc nghi ngờ chính mình – đừng quá khắt khe, bạn mạnh mẽ hơn bạn nghĩ."],
  ["Cần chút khoảng lặng để nhìn lại và nghĩ thấu một vài chuyện.","Thu mình quá lâu dễ thấy cô đơn; một cuộc gặp gỡ nhỏ sẽ giúp tinh thần khá hơn."],
  ["Vận may đang xoay chuyển theo hướng có lợi; một cơ hội bất ngờ có thể xuất hiện.","Vài thay đổi ngoài dự tính khiến kế hoạch bị xáo trộn, cần linh hoạt hơn."],
  ["Mọi việc cần sự rõ ràng, công bằng; những gì đã gieo đang được đền đáp xứng đáng.","Có điều chưa thật sự minh bạch, nên cẩn thận với giấy tờ và những lời hứa."],
  ["Mọi thứ hơi chậm lại, nhưng đó là dịp để nhìn vấn đề từ một góc khác.","Đã chờ đợi quá lâu cho một điều chưa đến – đến lúc tự mình bước tiếp."],
  ["Một giai đoạn đang khép lại để nhường chỗ cho khởi đầu mới chín chắn hơn.","Vẫn còn níu giữ thói quen hay mối bận tâm cũ, khiến mọi thứ khó chuyển động."],
  ["Một tuần hài hoà, nhịp sống cân bằng giữa làm việc và nghỉ ngơi.","Nhịp sinh hoạt hơi thất thường, dễ làm quá sức ở một việc mà bỏ quên việc khác."],
  ["Có những ràng buộc hoặc cám dỗ khó dứt ra – thức khuya, chi tiêu, hay một mối bận tâm.","Đang dần thoát khỏi điều từng làm mình nặng nề, cảm giác nhẹ nhõm hơn hẳn."],
  ["Một thay đổi bất ngờ có thể gây chao đảo lúc đầu, nhưng giúp mọi thứ rõ ràng hơn.","Căng thẳng âm ỉ cần được giải toả sớm, trước khi trở thành chuyện lớn."],
  ["Hy vọng và cảm hứng trở lại, thêm niềm tin vào con đường đang đi.","Tinh thần hơi chùng xuống, cần một lời động viên hay một niềm vui nhỏ."],
  ["Có những điều còn mơ hồ khiến lo nghĩ nhiều hơn mức cần thiết.","Những hiểu lầm dần được gỡ bỏ, mọi chuyện rõ ràng hơn."],
  ["Một tuần rạng rỡ, nhiều niềm vui và năng lượng tích cực.","Niềm vui vẫn ở đó, chỉ là đôi lúc bị che khuất bởi những lo toan nhỏ."],
  ["Một lời mời hay một cơ hội thứ hai có thể đến, mở ra một trang mới.","Hay tự trách mình về chuyện cũ; buông bớt để bước tiếp nhẹ nhàng hơn."],
  ["Một chặng đường sắp hoàn thành, có lý do để tự hào và ăn mừng.","Còn vài việc dang dở cần khép lại trước khi bắt đầu điều mới."]];
const FATE_OPEN=[(S,e)=>`${S} bước vào tuần mới với ${e}.`,(S,e)=>`Tuần này, ${S} mang trong mình ${e}.`,(S,e)=>`Năng lượng chủ đạo của ${S} tuần này là ${e}.`];
const WORK_LEAD=[()=>"Về tiền bạc và công việc, ",()=>"Trong công việc, ",S=>`Chuyện công việc, tiền bạc của ${S} tuần này: `];
const LOVE_LEAD=[()=>"Trong tình cảm và các mối quan hệ, ",S=>`Chuyện tình cảm của ${S} tuần này: `,()=>"Với các mối quan hệ quanh mình, "];
// Ẩn phụ meanings are short phrases, so these lead-ins name the card the way a reader would
const WORK_MINOR=[(S,n)=>`Trong công việc, lá ${n} cho thấy: `,(S,n)=>`Về tiền bạc và công việc, lá ${n} mang đến hình ảnh: `,(S,n)=>`Với chuyện công việc của ${S}, lá ${n} nhắc đến: `];
const LOVE_MINOR=[(S,n)=>`Trong tình cảm, lá ${n} cho thấy: `,(S,n)=>`Chuyện tình cảm của ${S} tuần này hiện lên qua lá ${n}: `,(S,n)=>`Với các mối quan hệ, lá ${n} nhắc đến: `];
const WEEKEND={ good:["Cuối tuần là lúc đẹp để gặp gỡ bạn bè hoặc ăn mừng một niềm vui nhỏ.","Cuối tuần, một buổi hẹn hay một chuyến đi ngắn sẽ khiến tinh thần thêm phấn chấn.","Cuối tuần có thể có một buổi tụ họp, ăn uống hay tin vui từ người thân quen.","Cuối tuần là dịp để tận hưởng thành quả và thưởng cho mình một món nhỏ."],
  mid:["Cuối tuần, mọi chuyện sẽ dần sáng tỏ hơn.","Cuối tuần hợp để sắp xếp lại góc nhỏ của mình và nghỉ ngơi.","Cuối tuần là lúc hợp để nhìn lại cả tuần và chọn ra một việc thật sự quan trọng cho tuần sau.","Cuối tuần, một cuộc gọi hay một lời hỏi thăm có thể khiến tâm trạng nhẹ hơn hẳn."],
  bad:["Cuối tuần, hãy cho mình một khoảng nghỉ thật sự.","Cuối tuần nên rời xa ồn ào một chút để tâm trí được thả lỏng.","Cuối tuần nên ưu tiên ngủ đủ và ăn uống tử tế – cơ thể đang cần được nạp lại năng lượng.","Cuối tuần, đừng ép mình phải tỏ ra ổn; chậm lại một chút cũng không sao."] };
const WORK_SEG={ good:[S=>`Với những ${S} đang tìm cơ hội mới, đây là thời điểm khá thuận lợi để thử sức.`,S=>`Những ${S} làm kinh doanh có thể nhận được tín hiệu tốt từ khách hàng hoặc đối tác.`],
  mid:[S=>`Những ${S} đang phân vân về hướng đi nên ghi ra ưu và nhược điểm trước khi quyết định.`,S=>`Với những ${S} có kế hoạch chi tiêu lớn, nên cân nhắc thêm vài ngày.`],
  bad:[S=>`Những ${S} đang chịu nhiều áp lực nên chia nhỏ công việc, đừng ôm hết một mình.`,()=>"Tiền bạc nên được giữ chặt hơn một chút – tạm hoãn những khoản chưa thật cần.",
    S=>`Những ${S} đang cho vay, góp tiền chung hay trả giúp ai đó nên nói rõ điều kiện ngay từ đầu.`,S=>`Trước khi từ chối một cơ hội, ${S} nên tự hỏi đó là vì nó không hợp, hay chỉ vì mình đang quá mệt.`] };
WORK_SEG.good.push(S=>`Những ${S} đang muốn chuyển việc, kinh doanh nhỏ hoặc kiếm thêm thu nhập sẽ thấy tín hiệu khá rõ.`,S=>`Với những ${S} đang giữ vai trò dẫn dắt, cách nói chắc chắn nhưng mềm mỏng sẽ giúp mọi việc trôi hơn.`);
WORK_SEG.mid.push(S=>`Nếu đang có quá nhiều ý tưởng cùng lúc, ${S} nên chọn ra một việc và làm cho xong trước.`,S=>`Những thoả thuận miệng tuần này nên được ghi lại cho rõ, tránh hiểu lầm về sau.`);
const LOVE_SEG={ good:[S=>`Những ${S} đang độc thân có thể được ai đó để ý hơn bình thường.`,S=>`Với những ${S} đang có đôi, những việc nhỏ làm cùng nhau sẽ khiến hai người gần nhau hơn.`],
  mid:[S=>`Những ${S} đang trong một mối quan hệ nên dành thời gian lắng nghe nhau nhiều hơn.`,S=>`Một số ${S} có thể nhận được lời hỏi thăm từ người đã lâu không liên lạc.`],
  bad:[S=>`Những ${S} đang có khúc mắc nên ngồi lại nói chuyện thẳng thắn thay vì im lặng.`,S=>`Những ${S} đang độc thân nên dành thời gian chăm sóc bản thân trước khi mở lòng.`,
    S=>`Nếu đang bực điều gì, ${S} nên nói ra nhẹ nhàng – mục đích là để hiểu nhau, không phải để thắng.`,S=>`Những ${S} đang chờ đối phương thay đổi nên tự hỏi giới hạn của mình nằm ở đâu.`] };
LOVE_SEG.good.push(S=>`Với những ${S} đang yêu, đây là lúc hợp để làm hoà hoặc nói ra điều trước đây còn ngại.`,S=>`Người độc thân trong nhóm ${S} có thể quen ai đó qua bạn bè chung hoặc một buổi tụ họp.`);
LOVE_SEG.mid.push(S=>`Những ${S} đang lưu luyến chuyện cũ nên nhìn rõ đâu là kỷ niệm, đâu là điều mình thật sự cần bây giờ.`,S=>`Một vài ${S} sẽ thấy ở một mình cũng ổn, không cần cố giữ những kết nối khiến mình thêm mệt.`);
const FATE_COLORS=[["Hồng phấn","#f2b8c6"],["Xanh bạc hà","#a8d8c8"],["Vàng nắng","#f6d365"],["Trắng ngà","#f4efe3"],["Tím oải hương","#c3b1e1"],
  ["Cam đào","#f7b89a"],["Xanh lá non","#b5d99c"],["Đỏ rượu vang","#9b2c3b"],["Xanh da trời","#9cc7ea"],["Be cát","#e3cfae"]];
const WEEK_END=new Date(NEXT); WEEK_END.setDate(NEXT.getDate()-1);
function seeded(seed){ let a=seed>>>0; return ()=>{ a=(a+0x6D2B79F5)>>>0; let t=a; t=Math.imul(t^(t>>>15),t|1); t^=t+Math.imul(t^(t>>>7),t|61); return ((t^(t>>>14))>>>0)/4294967296; }; }   // same numbers for the same seed
/* this week's 3 cards and texts of one sign: everything comes from one seed (week + sign), so it is the same for everyone all week */
function fateOf(sign){
  const R=seeded(WEEK_N*977+sign*131+7), pickS=l=>l[Math.floor(R()*l.length)], a=DECK.map(c=>({ ...c }));
  for(let i=a.length-1;i>0;i--){ const j=Math.floor(R()*(i+1)); [a[i],a[j]]=[a[j],a[i]]; }
  const cards=a.slice(0,3).map(c=>({ ...c, rev:R()<.35 })), S=window.ZodiacInfo.SIGNS[sign][0];
  const lucky={ number:1+Math.floor(R()*9), color:pickS(FATE_COLORS), flower:cardFlower(cards[0]) };   // drawn before the texts, so new text pools never change them
  const mood=c=>{ const v=tone(c); return v>0?"good":v<0?"bad":"mid"; };
  const line=(c,k)=>c.major?MAJOR[c.i][c.rev?7:6][k]:SUITS[c.s].cards[c.r][c.rev?1:0];
  const [x,y,z]=cards, overview=x.major?MAJOR_WEEK[x.i][x.rev?1:0]:SUITS[x.s].cards[x.r][x.rev?1:0];
  // "bright": does the card read as easy? A reversed heavy card means recovery, a reversed light card means something blocked
  const upTone=c=>c.major?MAJOR_TONE[c.i]:heavyMinor(c)?-1:1, bright=c=>c.rev?upTone(c)<0:upTone(c)>0;
  const likely=(c,area)=>pickS(FATE_LIKELY[area][c.major?4:c.s][bright(c)?0:1]);
  let added="";
  const turn=(p,c)=>{ const a=bright(p), b=bright(c); return a&&!b?pickS(TURN_DOWN):!a&&b?pickS(TURN_UP):a&&b&&!added&&R()<.5?(added="Thêm vào đó, "):""; };   // "Thêm vào đó" at most once
  const lead=(c,p,l)=>{ const t=turn(p,c); return t?t+lower(l):l; };
  const heavier=tone(y)<tone(z)?1:2, tip=c=>`Lời nhắn cho ${S}: ${advice(c)}`;   // one piece of advice, on the harder of the two cards
  const parts=[
    [pickS(FATE_OPEN)(S,essence(x)), overview, fatePerson(x), !x.major&&bright(x)?pickS(SUITED_ALL[x.s]):"", pickS(WEEKEND[mood(x)])],
    [lead(y,x,y.major?pickS(WORK_LEAD)(S):pickS(WORK_MINOR)(S,cardName(y)))+lower(line(y,1)), likely(y,0), fatePerson(y), pickS(WORK_SEG[mood(y)])(S), heavier===1?tip(y):""],
    [lead(z,y,z.major?pickS(LOVE_LEAD)(S):pickS(LOVE_MINOR)(S,cardName(z)))+lower(line(z,0)), likely(z,1), fatePerson(z), pickS(LOVE_SEG[mood(z)])(S), heavier===2?tip(z):""]
  ].map(p=>p.filter(Boolean).join(" "));
  if(cards.every(bright)) parts[2]+=" "+pickS(ALL_CLEAR_BY[clearShade(cards)])(S);   // a week with nothing to warn about says so, in its own shade
  return { sign, S, cards, parts, lucky, note:advice(heavier===1?y:z) };   // note: the advice alone, for "Chia sẻ"
}
/* Học từ cách viết tử vi tuần: mỗi đoạn nêu trạng thái, rồi gợi vài tình huống cụ thể ("Có thể là…, … hoặc …"),
   nối các đoạn theo chiều năng lượng ("Tuy nhiên", "Bù lại"), lá hoàng gia gợi tới một người cụ thể, và khép bằng một lời nhắn. */
const TURN_DOWN=["Tuy nhiên, ","Dù vậy, "], TURN_UP=["Bù lại, "];
const FATE_LIKELY=[   // [công việc | tình cảm][Gậy, Cốc, Kiếm, Tiền, Ẩn chính][thuận, khó]
  [[["Có thể là một dự án mới, một lời mời tham gia nhóm hoặc một việc cần người dám đứng ra cầm trịch.","Một kế hoạch ấp ủ lâu có thể bắt đầu chạy, hoặc một cơ hội thể hiện năng lực xuất hiện đúng lúc."],
     ["Có thể khối lượng việc dồn lên, lịch trình bị xáo trộn hoặc phải tranh luận nhiều hơn mức cần thiết.","Một số người dễ ôm quá nhiều trách nhiệm cùng lúc chỉ vì ngại nhờ người khác."]],
   [["Không khí làm việc dễ chịu hơn – có thể là một lời khen, một đồng nghiệp hợp ý hoặc một ý tưởng bất chợt.","Những việc cần cảm hứng như viết, thiết kế hay chăm sóc khách hàng đều khá thuận."],
     ["Có thể tâm trạng kéo theo công việc, hoặc một kết quả chưa như mong đợi khiến tinh thần chùng xuống.","Một vài người thấy chán việc đang làm, muốn đổi mới nhưng chưa biết bắt đầu từ đâu."]],
   [["Đây là lúc hợp để xử lý giấy tờ, thương lượng điều kiện hoặc nói rõ phần việc của mỗi người.","Một quyết định từng bị bỏ ngỏ có thể được chốt lại gọn gàng."],
     ["Có thể là một lời nói khó nghe, một hiểu lầm qua tin nhắn hoặc một email cần đọc lại kỹ trước khi gửi.","Không khí dễ căng khi mỗi người giữ một ý – tránh tranh cãi chỉ để phân thắng thua."]],
   [["Có thể là một khoản thu thêm, một lời đề nghị hợp tác hoặc một cơ hội học thêm kỹ năng.","Những khoản tiết kiệm nhỏ hay dự định kiếm thêm thu nhập có dấu hiệu đi đúng hướng."],
     ["Có thể phát sinh một khoản chi ngoài dự tính, tiền về chậm hoặc một khoản chi tiêu chung cần nói cho rõ.","Một vài người nhận ra mình đang bỏ công sức vào việc chưa thật sự xứng đáng."]],
   [["Một tín hiệu tốt có thể đến từ cấp trên, khách hàng hoặc một cơ hội không ngờ tới.","Những gì đã chuẩn bị từ trước bắt đầu cho thấy kết quả."],
     ["Vài kế hoạch có thể phải tạm hoãn hoặc đi chậm hơn dự kiến.","Có thể cần làm lại một phần việc tưởng đã xong."]]],
  [[["Có thể là một lời mời đi chơi, một buổi hẹn bất chợt hoặc ai đó chủ động bày tỏ rõ ràng hơn.","Sự nhiệt tình giúp các mối quan hệ có thêm nhiều tiếng cười."],
     ["Vài cuộc trò chuyện dễ nóng lên vì cả hai đều muốn mình đúng.","Có thể bận rộn khiến hai người ít thời gian dành cho nhau hơn."]],
   [["Có thể là một tin nhắn quan tâm, một lần gặp lại người quen cũ hoặc một khoảnh khắc khiến lòng xao xuyến.","Người độc thân dễ gặp ai đó nói chuyện hợp, còn người có đôi tìm lại được sự gần gũi."],
     ["Có thể là cảm giác hụt hẫng khi sự quan tâm không được đáp lại như mong đợi.","Vài kỷ niệm cũ dễ quay về, khiến lòng hơi chùng xuống."]],
   [["Một cuộc nói chuyện thẳng thắn có thể gỡ được khúc mắc tồn đọng.","Sự rõ ràng giúp hai bên hiểu đâu là cảm xúc thật, đâu chỉ là suy diễn."],
     ["Có thể là một câu nói vô tình, một tin nhắn bị hiểu sai hoặc sự im lặng kéo dài.","Lý trí quá nhiều đôi khi khiến người kia thấy có khoảng cách."]],
   [["Những mối quan hệ đủ nền tảng có thể bàn chuyện tương lai, nhà cửa hoặc một kế hoạch chung.","Sự quan tâm qua việc làm cụ thể – một bữa cơm, một món quà nhỏ – có ý nghĩa hơn lời nói."],
     ["Chuyện tiền bạc hoặc những lo toan thường ngày có thể len vào giữa hai người.","Có thể một bên thấy mình cho đi nhiều hơn nhận lại."]],
   [["Một điều tốt đẹp trong tình cảm có thể đến theo cách rất bất ngờ.","Những người quan trọng với bạn sẽ cho thấy họ luôn ở đó."],
     ["Vài khúc mắc cũ có thể quay lại và cần được nói ra.","Có thể cảm thấy mình chưa được thấu hiểu như mong muốn."]]]];
const MAJOR_PERSON={ 3:"Sự giúp đỡ từ một người nữ có thể khiến mọi việc nhẹ nhàng hơn.", 4:"Cấp trên hoặc người có tiếng nói trong gia đình có thể ảnh hưởng nhiều đến quyết định.", 5:"Lời khuyên của người đi trước sẽ có ích hơn bạn nghĩ." };
// more concrete situations, pushed into each [area][suit][easy|hard] pool
[[[["Một số người có thể nghĩ đến chuyện đổi môi trường, làm với khách hàng mới hoặc thử một lĩnh vực chưa từng làm.","Đây là năng lượng hợp cho thi cử, đi công tác hoặc bắt tay vào một việc cần sự quyết tâm."],
   ["Một ý tưởng từng rất hào hứng nay lại khó triển khai, hoặc kế hoạch cứ bị gián đoạn giữa chừng.","Có thể làm việc với một người hay đổi ý, khiến kế hoạch phải chỉnh đi chỉnh lại nhiều lần."]],
  [["Một nhiệm vụ cần sự tỉ mỉ có thể chiếm nhiều thời gian, nhưng kết quả sẽ khiến bạn hài lòng.","Một người quen cũ có thể giới thiệu cơ hội hoặc giúp mọi việc trôi chảy hơn."],
   ["Có thể làm việc theo kiểu cho xong, mất tập trung hoặc chán những việc lặp đi lặp lại.","Một số người dễ làm việc quá sức chỉ vì không muốn làm ai thất vọng."]],
  [["Một vấn đề đau đầu bấy lâu có thể tìm ra hướng giải quyết sau một cuộc trao đổi thẳng thắn.","Đây là năng lượng tốt cho ký kết, học tập, bán hàng hoặc những việc cần phản hồi nhanh."],
   ["Nên kiểm tra kỹ giấy tờ, lời hứa và những thoả thuận chỉ nói miệng.","Vài bất đồng nhỏ trong nhóm dễ bùng thành tranh cãi nếu ai cũng muốn giữ ý mình đến cùng."]],
  [["Một khoản hỗ trợ đang chờ có thể được giải quyết, giúp nhẹ bớt áp lực chi tiêu.","Có thể tự mua cho mình một món đáng tiền, hoặc đơn giản là thấy tự chủ hơn về chuyện tiền bạc."],
   ["Thói quen chi tiêu theo cảm hứng có thể khiến cuối tháng hơi chật vật – nên ghi lại từng khoản.","Cũng nên cẩn thận chuyện vay mượn, chia tiền hoặc nhận hỗ trợ khi điều kiện chưa rõ ràng."]],
  [["Một quyết định từng bị trì hoãn có thể được đưa ra, mở đường cho bước tiếp theo.","Những gì không còn phù hợp sẽ tự rơi rụng, nhường chỗ cho một hướng đi rõ hơn."],
   ["Có thể một kế hoạch tưởng đã ổn thoả bất ngờ trục trặc, buộc phải đổi lịch vào phút chót.","Sự chậm trễ từ phía người khác có thể khiến bạn sốt ruột – đó không hẳn là lỗi của bạn."]]],
 [[["Nhịp tình cảm có thể tiến nhanh – một cuộc gặp khiến bạn hứng thú rõ rệt.","Người đang có đôi có thể cùng nhau thử một trải nghiệm mới, một chuyến đi ngắn chẳng hạn."],
   ["Sự nóng vội dễ khiến lời nói trở nên sắc hơn mức cần thiết.","Một người có thể chủ động lúc đầu rồi dần giảm nhiệt, khiến bạn bắt đầu đặt câu hỏi."]],
  [["Một người quen cũ có thể bất ngờ liên lạc, gợi lại những kỷ niệm đã lâu không nghĩ tới.","Có thể là một buổi gặp mặt bạn bè, một bữa ăn ấm cúng hoặc tin vui từ người thân."],
   ["Có thể bạn đã kỳ vọng hơi nhiều vào một kết nối mới.","Những buổi tụ tập không còn mang lại cảm giác gắn kết như trước, khiến bạn thấy lạc lõng giữa đám đông quen thuộc."]],
  [["Một lời xin lỗi hoặc một tin nhắn chân thành có thể gỡ được hiểu lầm giữa hai người.","Bạn biết rõ mình muốn gì và không muốn gì trong một mối quan hệ – điều đó giúp mọi thứ nhẹ hơn."],
   ["Một lời nói thiếu suy nghĩ từ người quan trọng có thể chạm đúng chỗ bạn đang nhạy cảm.","Giữ im lặng để tự xử lý cảm xúc đôi khi lại khiến khoảng cách giữa hai người lớn thêm."]],
  [["Một người có thể tìm đến bạn để tâm sự hoặc nhờ giúp, nhất là chuyện gia đình.","Sự quan tâm thực tế – đưa đón, nấu một bữa, nhớ một việc nhỏ – sẽ được trân trọng."],
   ["Có thể bạn đang phụ thuộc khá nhiều vào phản ứng của đối phương – chỉ một tin nhắn cũng đủ làm tâm trạng thay đổi.","Chuyện ai trả, ai lo dễ thành điều khó nói giữa hai người."]],
  [["Một mối quan hệ có thể bước sang giai đoạn gắn bó hơn, hoặc cùng nói chuyện về tương lai.","Một kết nối nhẹ nhàng, tò mò và chưa đặt nặng cam kết có thể xuất hiện."],
   ["Những biểu hiện khác thường của một người quen dễ khiến bạn suy diễn quá nhiều.","Ký ức và thực tế hiện tại có thể không còn giống nhau – điều đó khiến bạn hơi bối rối."]]]
].forEach((area,a)=>area.forEach((suit,s)=>suit.forEach((lines,k)=>FATE_LIKELY[a][s][k].push(...lines))));
// third round of situations (Zodiac screenshots, 28/11)
[[[["Có thể được tin tưởng giao dẫn dắt một kế hoạch, hoặc có động lực rõ cho thi cử, deadline hay một cuộc cạnh tranh."],
   ["Có thể bạn đang ôm thêm việc chỉ vì nghĩ “mình làm cho nhanh” – đến cuối tuần dễ mệt mà chẳng ai đỡ."]],
  [["Một lời khen, một ý tưởng hay hoặc một dự án sáng tạo có thể khiến bạn thấy công việc có ý nghĩa hơn."],
   ["Có thể bạn đang thấy mình đứng ngoài, công sức bỏ ra chưa được ghi nhận như mong đợi."]],
  [["Một việc cần sự minh bạch – giấy tờ, hợp đồng, phân chia trách nhiệm – có thể được giải quyết gọn bằng cái đầu lạnh."],
   ["Nếu có tranh cãi, nên dựa vào dữ kiện thay vì cố chứng minh mình đúng bằng cảm xúc."]],
  [["Tiền bạc đến từ năng lực thật hơn là may mắn – ai đang học thêm hay luyện nghề sẽ thấy tiến bộ rõ."],
   ["Có thể chi tiêu chỉ để giữ hình ảnh hoặc tỏ ra mình vẫn ổn – tuần này nên nhẹ tay hơn."]],
  [["Một kết quả đang chờ – phản hồi, tuyển dụng, một lời mời quay lại – có thể đến đúng lúc."],
   ["Có thể một lịch hẹn bị đổi hay kế hoạch chậm lại – đừng vội xem đó là thất bại."]]],
 [[["Sức hút cá nhân tăng lên, người độc thân dễ có ai đó để ý, người có đôi chủ động hâm nóng không khí."],
   ["Có người nhiệt tình lúc đầu rồi thay đổi thái độ, khiến bạn băn khoăn không biết họ nghiêm túc đến đâu."]],
  [["Một tin nhắn, một lời xin lỗi hay một tương tác dễ thương có thể khiến lòng bạn nhẹ hẳn."],
   ["Có thể bạn trao đi nhiều mà chưa thấy được đáp lại – nhớ thương mình trước đã."]],
  [["Có những chuyện chỉ cần nói thật cảm xúc thay vì đoán ý nhau là đã gần nhau hơn."],
   ["Không phải chuyện nào cũng cần phân thắng thua – có những chuyện chỉ cần ngừng làm tổn thương nhau là đủ."]],
  [["Một mối quan hệ nghiêm túc có thể bước sang giai đoạn ổn định hơn, cùng tính chuyện nhà cửa hay tiết kiệm."],
   ["Cho và nhận tuần này nên có giới hạn rõ ràng, kể cả với người thân."]],
  [["Một vết thương cũ đang dần được chữa lành, và bạn sẵn sàng mở lòng hơn với điều mới."],
   ["Có thể bạn vẫn quay lại kiểm tra một chuyện đã biết là nên buông – cứ cho mình thời gian."]]]
].forEach((area,a)=>area.forEach((suit,s)=>suit.forEach((lines,k)=>FATE_LIKELY[a][s][k].push(...lines))));
WORK_SEG.bad.push(S=>`Nếu một việc cứ bị nghẽn, có lẽ nó cần được sắp xếp lại chứ không phải tăng tốc – ${S} cứ bình tĩnh nhé.`,S=>`Những ${S} đang phải gồng gánh một mình nên học cách từ chối những việc không phải của mình.`);
WORK_SEG.mid.push(S=>`Đừng vì một lần chậm trễ mà vội kết luận kế hoạch của ${S} thất bại.`,()=>"Trước khi quyết định điều gì lớn, nên kiểm tra lại thông tin từ nguồn đáng tin.");
LOVE_SEG.bad.push(()=>"Phần lớn những điều đang khiến bạn lo lắng có lẽ sẽ không xảy ra như bạn tưởng tượng.",S=>`Những ${S} đang bực điều gì đó nên đợi lòng dịu lại rồi hãy nói – lời nói lúc nóng thường đi xa hơn mình muốn.`);
LOVE_SEG.mid.push(S=>`Giữ chắc là tốt, nhưng nếu ${S} giữ đến mức không cho điều mới đi vào thì lại tự làm khó mình.`,()=>"Chọn hoà khí thay vì cố thắng sẽ giúp các mối quan hệ nhẹ nhàng hơn nhiều.");
/* more ways to open and lead each section of "Hoa, bài và vận mệnh" (28/11) */
FATE_OPEN.push((S,e)=>`Tuần mới của ${S} được dẫn dắt bởi ${e}.`,(S,e)=>`Nếu phải gọi tên tuần này của ${S}, đó là ${e}.`,(S,e)=>`Ba lá bài mở ra cho ${S} một tuần với ${e}.`);
WORK_LEAD.push(()=>"Ở khía cạnh tài chính và sự nghiệp, ",S=>`Còn chuyện tiền bạc của ${S} tuần này: `);
LOVE_LEAD.push(()=>"Ở chuyện lòng, ",S=>`Còn các mối quan hệ của ${S}: `);
WORK_MINOR.push((S,n)=>`Ở khía cạnh tài chính, lá ${n} gợi đến: `,(S,n)=>`Công việc của ${S} tuần này được lá ${n} nói rõ: `);
LOVE_MINOR.push((S,n)=>`Ở chuyện lòng, lá ${n} gợi đến: `,(S,n)=>`Lá ${n} kể về các mối quan hệ của ${S} thế này: `);
FATE_OPEN.push((S,e)=>`${S} có một tuần mang dấu ấn của ${e}.`,(S,e)=>`Điều nổi bật nhất trong tuần của ${S} là ${e}.`,(S,e)=>`Nhìn chung, tuần này ${S} đi cùng ${e}.`,(S,e)=>`Mở đầu tuần, ${S} cảm nhận rõ ${e}.`);
WORK_LEAD.push(()=>"Về sự nghiệp, ",S=>`Với công việc và thu nhập của ${S}: `,()=>"Nhìn sang chuyện làm ăn, ",()=>"Ở chỗ làm, ");
LOVE_LEAD.push(()=>"Về chuyện tình cảm, ",S=>`Trái tim của ${S} tuần này: `,()=>"Nhìn sang các mối quan hệ, ",()=>"Với những người thân thương, ");
WORK_MINOR.push((S,n)=>`Ở chỗ làm, lá ${n} cho biết: `,(S,n)=>`Chuyện tiền bạc của ${S} hiện lên qua lá ${n}: `,(S,n)=>`Lá ${n} nói về công việc tuần này: `);
LOVE_MINOR.push((S,n)=>`Về tình cảm, lá ${n} cho biết: `,(S,n)=>`Trái tim của ${S} được lá ${n} kể lại: `,(S,n)=>`Lá ${n} nói về chuyện lòng tuần này: `);
WEEKEND.good.push("Cuối tuần hợp để ra ngoài, gặp người mình quý và để lòng vui thêm chút nữa.","Cuối tuần có thể có một bất ngờ nho nhỏ – cứ mở lòng đón nhận.");
WEEKEND.mid.push("Cuối tuần, một buổi sáng chậm rãi với ly cà phê sẽ giúp bạn nhìn mọi thứ rõ hơn.","Cuối tuần hợp để hoàn tất nốt những việc nhỏ còn dang dở.");
WEEKEND.bad.push("Cuối tuần, hãy làm một điều nhỏ khiến mình dễ chịu – một bữa ngon, một bộ phim, một giấc ngủ dài.","Cuối tuần là lúc để buông điện thoại xuống và ở cạnh chính mình.");
/* closing line for a week where all three cards read easy – its shade follows what the cards lean on:
   Ngôi Sao / Mặt Trời / Thế Giới → mood · mostly Cốc → love · mostly Gậy or Tiền → work · otherwise → even */
const clearShade=cards=>{
  if(cards.some(c=>c.major&&[17,19,21].includes(c.i))) return "mood";
  const n=s=>cards.filter(c=>!c.major&&c.s===s).length;
  return n(1)>=2?"love":n(0)+n(3)>=2?"work":"even";
};
const ALL_CLEAR_BY={
  even:[S=>`Một tuần như bình hoa vừa cắm xong – bông nào cũng đúng chỗ, ${S} cứ thong thả tận hưởng.`,S=>`Tuần này không có cơn gió ngược nào đáng lo, ${S} cứ đi theo nhịp của mình.`,S=>`Hiếm khi ba lá cùng mỉm cười như vậy – ${S} nhớ giữ lại cảm giác này nhé.`],
  love:[S=>`Lòng ${S} tuần này như vườn sau mưa – mềm, tươi và dễ nở hoa.`,()=>"Một tuần hợp để thương và được thương – đừng ngại nói ra điều dễ chịu.",S=>`Những kết nối của ${S} tuần này đều ấm, cứ để chúng lớn lên tự nhiên.`],
  work:[S=>`Việc gì ${S} gieo tuần này cũng dễ bén rễ – cứ bắt tay vào thôi.`,S=>`Một tuần làm đâu chắc đó – thành quả sẽ đến từ chính sự đều đặn của ${S}.`],
  mood:[S=>`Tâm trí ${S} nhẹ như cánh hoa bay – một tuần để thở sâu và cười nhiều hơn.`,S=>`Không cần làm gì lớn lao, chỉ cần ${S} để mình vui với những điều nhỏ.`] };
Object.values(ALL_CLEAR_BY).forEach(l=>l.push(...[S=>`Tuần này không có điều gì đáng lo, ${S} cứ thoải mái tận hưởng nhịp êm đềm này nhé.`]));
const ALL_CLEAR=[S=>`Tuần này không có điều gì đáng lo, ${S} cứ thoải mái tận hưởng nhịp êm đềm này nhé.`,S=>`Một tuần hiếm hoi mọi thứ đều thuận – ${S} cứ vui và trân trọng nó.`,()=>"Không có năng lượng nặng nề nào cần dè chừng – cứ thả lỏng và tận hưởng thôi."];
// court cards point to a person whose kind follows the suit: [Gậy, Cốc, Kiếm, Tiền][Thị Đồng, Hiệp Sĩ, Hoàng Hậu, Vua]
const SUIT_PERSON=[
  ["Một người trẻ, nhiều năng lượng có thể mang đến một ý tưởng thú vị.","Một người nhiệt tình, hay chủ động có thể kéo bạn vào một kế hoạch mới.","Một người phụ nữ mạnh mẽ, nhiệt tình có thể mở ra cơ hội đáng kể.","Một người đàn ông tự tin, có tầm nhìn có thể là người dẫn dắt bạn."],
  ["Một người trẻ hơn có thể gửi đến bạn một lời mời hoặc một tin nhắn dễ thương.","Một người lãng mạn, nói chuyện dễ chịu có thể khiến bạn thấy rung động.","Một người phụ nữ tinh tế, biết lắng nghe có thể giúp bạn nhiều hơn bạn nghĩ.","Một người đàn ông điềm tĩnh, bao dung có thể là chỗ dựa khi bạn cần."],
  ["Một người hay hỏi, nhanh nhạy có thể mang đến tin tức đáng chú ý.","Một người quyết đoán, nói thẳng có thể buộc bạn phải trả lời rõ ràng.","Một người phụ nữ sắc sảo, rõ ràng có thể cho bạn lời góp ý thẳng thắn mà đúng.","Một người đàn ông lý trí, có kinh nghiệm có thể giúp bạn nhìn vấn đề tỉnh táo hơn."],
  ["Một người đang học hỏi có thể nhờ bạn chỉ dẫn, hoặc mang đến một cơ hội nhỏ.","Một người chăm chỉ, đáng tin có thể cùng bạn làm nốt việc còn dang dở.","Một người phụ nữ chu đáo, thực tế có thể hỗ trợ bạn rất đúng lúc.","Một người đàn ông có vị trí hoặc cấp trên có thể giúp cơ hội trở nên rõ ràng hơn."]];
const fatePerson=c=>c.rev?"":c.major?MAJOR_PERSON[c.i]||"":c.r>=10?SUIT_PERSON[c.s][c.r-10]:"";
// what this week is good for, said once in the overview when its card reads easy
const SUITED=["Đây là năng lượng tốt để bắt đầu một việc mới, di chuyển hoặc thử sức ở điều chưa từng làm.","Đây là tuần hợp để hẹn hò, làm hoà, sáng tạo hoặc chăm chút cho chính mình.","Đây là tuần hợp để học tập, xử lý giấy tờ, ký kết hoặc nói rõ những điều còn lấn cấn.","Đây là tuần hợp để tiết kiệm, học thêm kỹ năng hoặc chăm sóc nhà cửa."];
const SUITED_ALL=SUITED.map((s,i)=>[s,...[
  ["Tuần này hợp để nhận lời một lời mời, thử một lĩnh vực mới hoặc lên đường đi đâu đó.","Năng lượng này hợp với những việc cần quyết tâm: thi cử, thuyết trình, bắt đầu một kế hoạch."],
  ["Tuần này hợp để gặp lại bạn cũ, viết ra điều mình nghĩ hoặc làm một điều nhỏ cho người thương.","Năng lượng này hợp với những việc cần sự mềm mại: chăm sóc, lắng nghe, sáng tạo."],
  ["Tuần này hợp để sắp xếp lại suy nghĩ, chốt những việc còn dang dở và nói thẳng điều cần nói.","Năng lượng này hợp với những việc cần cái đầu lạnh: thương lượng, ký kết, ôn tập."],
  ["Tuần này hợp để lập ngân sách, dọn dẹp nhà cửa hoặc đầu tư cho một kỹ năng.","Năng lượng này hợp với những việc cần sự đều đặn: tích luỹ, rèn nghề, xây thói quen."]][i]]);
const F={ cur:null, open:[] };
let fateRoot;
function mountFate(el){
  fateRoot=el; const Z=window.ZodiacInfo, saved=store.get("oomai_zodiac",{});
  el.innerHTML=`<div class="tr-box fa-box">
    <div class="tr-intro">
      <span class="zd-eyebrow">Mini game · Tuần ${ddmm(WEEK)} – ${ddmm(WEEK_END)}</span>
      <h3>Hoa, bài và vận mệnh</h3>
      <form class="zd-form" id="faForm" novalidate>
        <label class="sr-only" for="faDay">Ngày sinh</label>
        <select id="faDay" required><option value="">Ngày</option>${Array.from({length:31},(_,i)=>`<option>${i+1}</option>`).join("")}</select>
        <label class="sr-only" for="faMonth">Tháng sinh</label>
        <select id="faMonth" required><option value="">Tháng</option>${Array.from({length:12},(_,i)=>`<option value="${i+1}">Tháng ${i+1}</option>`).join("")}</select>
        <button class="btn btn-primary" type="submit">Xem ba lá bài</button>
      </form>
      <p class="tr-err" id="faErr" role="alert"></p>
    </div>
    <div class="tr-stage" id="faStage" aria-live="polite"></div>
  </div>`;
  if(saved.d&&saved.m){ $("faDay").value=saved.d; $("faMonth").value=saved.m; }
  $("faForm").addEventListener("submit",e=>{
    e.preventDefault();
    const d=+$("faDay").value, m=+$("faMonth").value, max=[31,29,31,30,31,30,31,31,30,31,30,31][m-1];
    if(!d||!m){ $("faErr").textContent="Bạn chọn đủ ngày và tháng sinh nhé."; return; }
    if(d>max){ $("faErr").textContent=`Tháng ${m} chỉ có ${max} ngày, bạn kiểm tra lại nhé.`; return; }
    $("faErr").textContent="";
    const z=store.get("oomai_zodiac",{}); if(z.d!==d||z.m!==m) store.set("oomai_zodiac",{ d, m });   // the same birthday as "Thông điệp tuần"
    showFate(Z.signOf(d,m));
  });
  el.addEventListener("click",onFateClick);
}
function showFate(sign){
  const f=fateOf(sign), [,sym,from,to,elem]=window.ZodiacInfo.SIGNS[sign], p2=n=>String(n).padStart(2,"0");
  F.cur=f; F.open=[false,false,false];
  $("faStage").innerHTML=`<div class="zd-sign"><span class="zd-sym" aria-hidden="true">${sym}︎</span>
      <div><b>${f.S}</b><small>${p2(from[0])}/${p2(from[1])} – ${p2(to[0])}/${p2(to[1])} · nhóm ${elem}</small></div></div>
    <p class="tr-hint" id="faHint">Ba lá bài của ${f.S} tuần này</p>
    <div class="tr-slots">${f.cards.map((c,n)=>`<div class="tr-slot"><b>${FATE_AREAS[n]}</b>
      <button type="button" class="tr-card fa-card${c.rev?" rev":""}" data-fa="${n}" aria-label="Lật lá ${FATE_AREAS[n]}"><span class="tr-flip">${back()}<span class="tr-face">${cardSVG(c)}</span></span></button>
      <div class="tr-name" id="faName${n}"><small>Chạm để lật</small></div></div>`).join("")}</div>
    <p class="tr-tap" id="faTap" hidden>Chạm vào lá đã lật để phóng to và xem ý nghĩa</p>
    <div class="fa-read" id="faRead"></div>`;
  $("faStage").scrollIntoView({behavior:reduceMotion?"auto":"smooth",block:"nearest"});
}
function flipFate(n){
  const f=F.cur; if(!f||F.open[n]) return; F.open[n]=true;
  const btn=$("faStage").querySelector(`[data-fa="${n}"]`); btn.classList.add("open"); btn.setAttribute("aria-label",`${FATE_AREAS[n]}: ${cardName(f.cards[n])}${f.cards[n].rev?" (ngược)":""} – xem ý nghĩa`);
  $(`faName${n}`).innerHTML=cardTitle(f.cards[n]); $("faTap").hidden=false;
  const done=F.open.every(Boolean);
  setTimeout(()=>{
    $("faRead").innerHTML=f.parts.map((t,i)=>F.open[i]?`<div class="fa-sec"><b>☾ ${FATE_AREAS[i]}</b>${fateText(t)}</div>`:"").join("")+(done?fateEnd(f):"");
    if(done){ const img=$("faRead").querySelector("img[data-fa-bq]"); if(img) cover(img,bouquet(f.cards,1),0,400); $("faHint").textContent=`Tuần này của ${f.S}`; }
  },reduceMotion?0:450);
}
function fateEnd(f){
  const p=bouquet(f.cards,1), L=f.lucky;
  return `<ul class="zd-lucky">
      <li><small>Màu may mắn</small><span><i class="zd-dot" style="background:${L.color[1]}"></i>${L.color[0]}</span></li>
      <li><small>Con số may mắn</small><span>${L.number}</span></li>
      <li><small>Hoa của tuần</small><span>${esc(L.flower)}</span></li></ul>
    ${p?`<div class="zd-bouquet"><a href="#hoa/${esc(p.id)}" class="zd-bq-pic" aria-label="Xem ${esc(p.name)}"><img alt="" data-fa-bq></a>
      <div><small>Bó hoa cho tuần này của ${esc(f.S)}</small><b>${esc(p.name)}</b><span class="price">${vnd(p.price)}</span></div>
        <div class="zd-bq-act"><a class="btn btn-outline" href="#hoa/${esc(p.id)}">Xem chi tiết</a><button type="button" class="btn btn-primary" data-add="${esc(p.id)}">${icon("bag")}Thêm vào giỏ</button></div></div>`:""}
    <p class="fa-sig">– oomaichua</p>
    <div class="tr-actions"><button type="button" class="btn btn-primary" id="faSave">⤓ Lưu ảnh</button><button type="button" class="btn btn-outline" id="faShare">${icon("share")}Chia sẻ</button><button type="button" class="btn btn-outline" id="faChange">Đổi ngày sinh</button></div>`;
}
async function fateImage(f,story){
  const W=1080, H=story?1920:1350, cv=document.createElement("canvas"); cv.width=W; cv.height=H; const g=cv.getContext("2d");
  const oy=story?200:0, foot=story?H-300:H-100;   // story: keep clear of the story UI at the top and bottom
  if(document.fonts) await Promise.all(["500 26px Lora","600 46px Lora","700 22px 'Be Vietnam Pro'","700 56px 'Dancing Script'"].map(x=>document.fonts.load(x).catch(()=>{})));
  const BODY="'Be Vietnam Pro',system-ui,sans-serif", SERIF="Lora,Georgia,serif";
  g.fillStyle="#f5efe4"; g.fillRect(0,0,W,H);
  g.strokeStyle="#9a4f33"; g.lineWidth=3; g.strokeRect(36,36,W-72,H-72); g.strokeStyle="#e2c9a8"; g.lineWidth=1.5; g.strokeRect(50,50,W-100,H-100);
  g.textAlign="center"; g.fillStyle="#9a4f33"; g.font=`700 22px ${BODY}`; g.fillText(`HOA, BÀI VÀ VẬN MỆNH · TUẦN ${ddmm(WEEK)} – ${ddmm(WEEK_END)}`,W/2,104+oy);
  g.fillStyle="#3b2f28"; g.font=`600 46px ${SERIF}`; g.fillText(`${window.ZodiacInfo.SIGNS[f.sign][1]}︎ ${f.S}`,W/2,162+oy);
  const cw=story?216:176, ch=story?360:293, gap=34, x0=(W-(cw*3+gap*2))/2, cy=190+oy+(story?16:0);
  for(let n=0;n<3;n++){ const c=f.cards[n], im=await svgImage(cardSVG(c,await cardData(c))), x=x0+n*(cw+gap);
    g.save(); g.shadowColor="rgba(91,62,40,.28)"; g.shadowBlur=18; g.shadowOffsetY=7;
    if(c.rev){ g.translate(x+cw/2,cy+ch/2); g.rotate(Math.PI); g.drawImage(im,-cw/2,-ch/2,cw,ch); } else g.drawImage(im,x,cy,cw,ch);
    g.restore(); g.fillStyle="#3b2f28"; g.font=`600 20px ${SERIF}`; g.fillText(cardName(c)+(c.rev?" (ngược)":""),x+cw/2,cy+ch+32); }
  const top=cy+ch+66, bottom=foot-60, maxW=860, left=(W-maxW)/2;
  let fs=story?30:26, blocks;
  for(;fs>=17;fs--){ g.font=`500 ${fs}px ${SERIF}`; blocks=f.parts.map(t=>textLines(g,t,maxW-28));
    const h=blocks.reduce((s,l)=>s+fs*1.5*(l.length)+fs*1.3+fs*1.4,0); if(top+h<=bottom) break; }
  let yy=top;
  blocks.forEach((ls,i)=>{ g.textAlign="left"; g.fillStyle="#9a4f33"; g.font=`700 ${Math.round(fs*.78)}px ${BODY}`; g.fillText(`☾  ${FATE_AREAS[i].toUpperCase()}`,left,yy+fs*.8);
    yy+=fs*1.3; g.fillStyle="#3b2f28"; g.font=`500 ${fs}px ${SERIF}`; ls.forEach(l=>{ yy+=fs*1.5; g.fillText(l,left+28,yy); }); yy+=fs*1.4; });   // room before the next heading
  g.textAlign="center"; g.fillStyle="#9a4f33"; g.font="700 56px 'Dancing Script',cursive"; g.fillText("oomaichua",W/2,foot);
  g.fillStyle="#6d5d52"; g.font=`500 20px ${BODY}`; g.fillText(siteName(),W/2,foot+36);
  return new Promise(r=>cv.toBlob(r,"image/png"));
}
async function saveFate(){
  const f=F.cur, btn=$("faSave"); if(!f||!btn) return;
  const name=story=>`hoa-bai-van-menh-${slugify(f.S)}-${ddmm(WEEK).replace("/","")}${story?"-story":""}.png`;
  if(isPhone()) return pvOpen(story=>fateImage(f,story),name,btn);   // phones: preview + choose the size first
  const label=btn.textContent; btn.disabled=true; btn.textContent="Đang tạo ảnh…";
  try{ await download(await fateImage(f),name(false),"Đã lưu ảnh về máy"); }
  catch(e){ console.warn(e); toast("Chưa tạo được ảnh, bạn thử lại nhé"); }
  finally{ btn.disabled=false; btn.textContent=label; }
}
/* a section's text, with "Lời nhắn cho …" (and whatever closes the week) set on its own line */
function fateText(t){ const m=t.match(/^(.*?)\s(Lời nhắn cho .*)$/); return m?`<p>${esc(m[1])}</p><p class="fa-tip">${esc(m[2])}</p>`:`<p>${esc(t)}</p>`; }
function onFateClick(e){
  const c=e.target.closest("[data-fa]"); if(c){ const n=+c.dataset.fa; if(F.open[n]) zmOpen(n,c,zmFate); else flipFate(n); return; }
  if(e.target.closest("#faSave")){ saveFate(); return; }
  if(e.target.closest("#faChange")){ $("faStage").innerHTML=""; F.cur=null; $("faDay").focus(); return; }
  if(e.target.closest("#faShare")&&F.cur){
    const f=F.cur, text=`☾ Lời nhắn cho ${f.S} · tuần ${ddmm(WEEK)}\n“${f.note}”\n– tiệm hoa ${SHOP_NAME}`;
    const url=/^https?:$/.test(location.protocol)?new URL("#van-menh",document.baseURI).href:location.href;
    if(navigator.share) navigator.share({ title:`Hoa, bài và vận mệnh · ${SHOP_NAME}`, text, url }).catch(()=>{});
    else copy(`${text}\n${url}`).then(ok=>toast(ok?"Đã sao chép – dán vào đâu cũng được":"Chưa sao chép được"));
  }
}
window.TarotHoa={ mount, mountFate, deckSize:DECK.length, _test:{ fateOf, fateImage, isYesNo, verdictOf, qType, cardLabel, DECK, cardSVG, meaning, summary, cardName, shopWords, readingImage } };   // _test: read-only, used by the checks
})();
