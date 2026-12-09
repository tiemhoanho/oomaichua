/* =====================================================================
   MINI GAME: Thông điệp tuần này theo cung hoàng đạo
   Khách chọn ngày + tháng sinh → bốc 1 trong 3 lá bài → nhận thông điệp tuần,
   màu / số / loài hoa may mắn và một bó hoa của tiệm.
   · Mỗi thứ Hai tự đổi thông điệp; trong cùng một tuần, 12 cung luôn nhận 12 thông điệp khác nhau.
   · Ngày sinh và lá bài đã bốc chỉ lưu trên máy khách (localStorage), không gửi đi đâu.
   · Thông điệp tuần: tuần chẵn lấy câu riêng của cung (SIGN_MESSAGES), tuần lẻ lấy câu chung (MESSAGES).
   · Muốn thêm / sửa lời nhắn: thêm câu vào SIGN_MESSAGES, MESSAGES, CARDS, COLORS, FLOWERS bên dưới
     (thêm bao nhiêu cũng được, các cung trong cùng tuần vẫn không trùng nhau), rồi tăng zodiac.js?v= trong index.html.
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
  "Tuần của sự bình yên. Không cần làm gì lớn lao, chỉ cần sống chậm và đủ đầy.",
  "Một cánh cửa đóng lại để cánh cửa khác mở ra. Hãy tin vào lối đi mới.",
  "Hãy gọi cho người bạn đã lâu không liên lạc. Họ cũng đang nhớ bạn đấy.",
  "Đôi khi điều cần làm nhất là nghỉ ngơi. Tuần này đừng ép mình quá sức.",
  "Một món quà nhỏ bạn trao đi sẽ quay về thành niềm vui lớn.",
  "Hãy viết ra điều bạn mong muốn nhất. Gọi tên ước mơ là bước đầu để chạm tới nó.",
  "Tuần đẹp để dọn dẹp – không chỉ căn phòng, mà cả những suy nghĩ nặng nề.",
  "Ai đó đang thầm cảm ơn sự tử tế của bạn. Cứ tiếp tục tử tế nhé.",
  "Hãy dành thời gian cho sở thích bị bỏ quên: vẽ, hát, đọc sách hay trồng cây.",
  "Một tin nhắn hỏi thăm bố mẹ sẽ làm họ vui cả ngày.",
  "Bước chậm lại một chút, bạn sẽ thấy nhiều điều đẹp đẽ quanh mình.",
  "Tuần hợp để bắt đầu một thói quen tốt. Chỉ cần 5 phút mỗi ngày.",
  "Đừng để nỗi lo ngày mai lấy mất niềm vui hôm nay.",
  "Hãy học cách nói lời cảm ơn và lời xin lỗi đúng lúc. Mọi chuyện sẽ nhẹ nhàng hơn.",
  "Một buổi sáng thong thả với tách trà và bình hoa nhỏ – bạn xứng đáng có điều đó.",
  "Sự cố gắng âm thầm của bạn sắp được nhìn thấy.",
  "Tuần này hợp để tha thứ cho những lỗi nhỏ của người thân.",
  "Hãy tự hào về chặng đường bạn đã đi, dù nó chưa trọn vẹn.",
  "Một cuộc gặp tình cờ có thể mang đến niềm vui bất ngờ.",
  "Đừng ngại xin giúp đỡ. Có rất nhiều người sẵn lòng ở bên bạn.",
  "Tuần đẹp để làm điều gì đó lần đầu tiên.",
  "Lắng nghe cơ thể: uống đủ nước, ngủ đủ giấc, ăn đủ bữa.",
  "Hãy giữ một góc nhỏ chỉ dành riêng cho mình mỗi ngày.",
  "Niềm vui giản dị đang ở rất gần: một bữa cơm nhà, một câu chuyện vui.",
  "Một lời khen chân thành bạn nói ra có thể thay đổi cả ngày của ai đó.",
  "Tuần này, hãy chọn sự bình tĩnh thay vì tranh cãi.",
  "Đừng so sánh chương đầu của mình với chương giữa của người khác.",
  "Hãy để hoa tươi, nắng ấm và tiếng cười lấp đầy những ngày cuối tuần.",
  "Mọi điều tốt đẹp đều cần thời gian. Bạn đang đi đúng hướng."
];
/* Thông điệp riêng cho từng cung (20 câu / cung → mỗi cung khoảng 20 tuần mới lặp lại).
   Thêm câu vào cung nào cũng được, không cần bằng nhau; cung không có câu nào sẽ dùng MESSAGES ở trên. */
const SIGN_MESSAGES={
  "Ma Kết":[
    "Sự kiên trì của bạn sắp được đền đáp. Đừng buông tay khi chỉ còn vài bước nữa.",
    "Bạn quen gánh vác mọi thứ. Tuần này hãy để ai đó chăm sóc lại bạn một chút.",
    "Một kế hoạch dài hạn cần được xem lại. Điều chỉnh nhỏ hôm nay giúp bạn đi xa hơn.",
    "Thành công không cần vội. Như cây tùng, bạn lớn lên chắc chắn theo từng mùa.",
    "Đừng quá khắt khe với bản thân khi mọi thứ chưa hoàn hảo. Bạn đã làm rất tốt rồi.",
    "Tuần hợp để sắp xếp tài chính và đặt một mục tiêu tiết kiệm nhỏ.",
    "Người lớn tuổi trong nhà có lời khuyên đáng giá dành cho bạn. Hãy dành thời gian trò chuyện.",
    "Bạn nghiêm túc với công việc, nhưng một tiếng cười cũng là năng lượng. Đừng quên thư giãn.",
    "Một cơ hội mới đến từ chính sự tận tâm bạn đã gieo trước đó.",
    "Hãy cho phép mình nghỉ một ngày trọn vẹn, không email, không deadline.",
    "Lời hứa bạn giữ tuần này sẽ khiến người khác tin tưởng bạn hơn bao giờ hết.",
    "Đừng ngại thể hiện cảm xúc. Người thương muốn được nghe bạn nói “mình quý bạn”.",
    "Tuần này hợp để học một kỹ năng giúp ích cho công việc lâu dài.",
    "Một quyết định khó sẽ dễ dàng hơn nếu bạn viết ra ưu và nhược điểm.",
    "Ngôi nhà gọn gàng giúp đầu óc bạn sáng suốt. Dọn dẹp một góc nhỏ nhé.",
    "Bạn không cần chứng minh điều gì cả. Chỉ cần là chính mình, vững vàng như vẫn thế.",
    "Một người bạn cũ có thể nhờ bạn giúp đỡ. Sự chân thành của bạn sẽ được nhớ mãi.",
    "Hãy tận hưởng thành quả nhỏ: một bữa ăn ngon, một bó hoa cho chính mình.",
    "Đừng để công việc lấn át giấc ngủ. Cơ thể khỏe mạnh là nền móng của mọi mục tiêu.",
    "Tuần này, sự điềm tĩnh của bạn là chỗ dựa cho người xung quanh." ],
  "Bảo Bình":[
    "Ý tưởng khác người của bạn tuần này lại chính là lời giải. Hãy mạnh dạn chia sẻ.",
    "Bạn cần khoảng không riêng để nạp năng lượng. Đừng ngại xin một buổi tối yên tĩnh.",
    "Một nhóm bạn mới có cùng sở thích đang chờ bạn kết nối.",
    "Tuần hợp để giúp đỡ cộng đồng: một việc tốt nhỏ cũng tạo nên khác biệt.",
    "Đừng để sự độc lập khiến bạn ngại mở lòng. Ai đó muốn hiểu bạn hơn.",
    "Thử một điều chưa từng làm: một món ăn lạ, một con đường mới đến chỗ làm.",
    "Công nghệ là bạn đồng hành tuần này, nhưng nhớ dành thời gian gặp mặt trực tiếp.",
    "Trực giác của bạn rất nhạy. Nếu thấy điều gì chưa ổn, hãy lắng nghe nó.",
    "Một cuộc trò chuyện sâu sắc sẽ mở ra góc nhìn mới về tương lai của bạn.",
    "Bạn không cần đi theo số đông. Con đường riêng của bạn đang dần rõ nét.",
    "Hãy ghi lại những ý tưởng bất chợt – một trong số đó có thể thành dự án lớn.",
    "Tuần này, sự hài hước của bạn giúp xoa dịu một tình huống căng thẳng.",
    "Đừng quên chăm sóc cảm xúc của chính mình, không chỉ lý trí.",
    "Một lời cảm ơn gửi đến người đã giúp bạn sẽ làm mối quan hệ thêm bền chặt.",
    "Tuần hợp để dọn dẹp danh bạ, ứng dụng, những thứ không còn cần thiết.",
    "Ai đó đánh giá cao sự chân thành của bạn hơn bạn nghĩ.",
    "Hãy cho phép kế hoạch thay đổi. Sự linh hoạt là điểm mạnh của bạn.",
    "Một chuyến đi ngắn hoặc buổi dạo phố sẽ khơi lại cảm hứng.",
    "Tuần đẹp để học hỏi từ người trẻ hơn – họ có góc nhìn rất thú vị.",
    "Bạn là người truyền cảm hứng. Một lời động viên của bạn có thể thay đổi ngày của ai đó." ],
  "Song Ngư":[
    "Trái tim nhạy cảm của bạn là món quà. Tuần này hãy dùng nó để chữa lành, không phải để lo âu.",
    "Một giấc mơ đẹp có thể gợi ý điều bạn thật sự mong muốn. Hãy để ý nhé.",
    "Âm nhạc và nghệ thuật sẽ nạp năng lượng cho bạn tuần này.",
    "Đừng gánh nỗi buồn của người khác quá lâu. Thương người nhưng cũng thương mình.",
    "Tuần hợp để vẽ, viết, cắm một bình hoa – để cảm xúc có chỗ nở hoa.",
    "Một lời tâm sự sẽ nhận được sự thấu hiểu hơn bạn tưởng.",
    "Hãy đặt ranh giới nhẹ nhàng với những điều làm bạn mệt mỏi.",
    "Tình cảm đang ấm dần lên. Một cử chỉ nhỏ sẽ nói thay nhiều lời.",
    "Nước giúp bạn bình tâm: một buổi tắm nóng, một tách trà, hay ngồi ngắm mưa.",
    "Đừng ngại mơ lớn, nhưng hãy viết ra một bước nhỏ để bắt đầu.",
    "Bạn hay nghĩ cho người khác. Tuần này hãy tự hỏi: “Mình muốn gì?”",
    "Một người bạn cần sự lắng nghe của bạn. Chỉ cần bạn ở đó là đủ.",
    "Trực giác tuần này rất chính xác. Hãy tin vào cảm nhận đầu tiên.",
    "Hãy tha thứ cho một điều đã cũ để lòng nhẹ tênh.",
    "Sắp xếp lại giờ giấc giúp bạn bớt mơ màng, thêm tập trung.",
    "Một bất ngờ ngọt ngào có thể đến từ người bạn không ngờ tới.",
    "Tuần hợp để chăm sóc làn da, mái tóc – yêu thương bản thân từ những điều nhỏ.",
    "Đừng sợ mình quá mềm yếu. Sự dịu dàng cũng là một loại sức mạnh.",
    "Thiên nhiên giúp bạn hồi phục: một góc vườn, một chậu cây, một bó hoa khô.",
    "Bạn đang dần tìm lại nhịp sống của mình. Cứ thong thả thôi." ],
  "Bạch Dương":[
    "Năng lượng của bạn đang dồi dào. Hãy dùng nó cho mục tiêu quan trọng nhất.",
    "Dũng cảm bắt đầu là điểm mạnh của bạn – tuần này hãy dũng cảm hoàn thành nữa nhé.",
    "Đếm đến mười trước khi phản ứng. Sự bình tĩnh giúp bạn thuyết phục hơn.",
    "Một thử thách mới xuất hiện, và bạn hoàn toàn đủ sức chinh phục.",
    "Vận động giúp bạn giải tỏa: chạy bộ, đạp xe hay đơn giản là đi dạo thật nhanh.",
    "Đừng ngại xin lỗi nếu lỡ lời. Điều đó làm bạn đáng mến hơn.",
    "Tuần hợp để đề xuất ý tưởng – sự nhiệt huyết của bạn sẽ thuyết phục mọi người.",
    "Hãy kiên nhẫn với người chậm hơn mình. Đi cùng nhau sẽ đi xa hơn.",
    "Một khởi đầu mới trong tình cảm đang nhen nhóm. Hãy chủ động một chút.",
    "Đừng ôm quá nhiều việc cùng lúc. Chọn ba việc chính và làm thật tốt.",
    "Bạn truyền lửa cho người khác. Hãy dùng điều đó để động viên một người đang nản.",
    "Tuần này nên ngủ đủ giấc – năng lượng của bạn cần được nạp lại.",
    "Đặt cho mình một mục tiêu nhỏ mỗi ngày, bạn sẽ bất ngờ với kết quả.",
    "Lắng nghe trước khi tranh luận: có thể hai bên đang cùng một ý.",
    "Một món quà tự thưởng là xứng đáng sau những nỗ lực vừa qua.",
    "Sự thẳng thắn của bạn được trân trọng, chỉ cần nói thật dịu dàng.",
    "Tuần hợp để bắt đầu thói quen mới, như tập thể dục mỗi sáng.",
    "Người thân muốn dành thời gian với bạn. Hãy sắp xếp một buổi hẹn.",
    "Đừng nản nếu kết quả chưa như ý – bạn chỉ đang khởi động thôi.",
    "Ngọn lửa của bạn ấm áp nhất khi được sẻ chia. Hãy lan tỏa niềm vui." ],
  "Kim Ngưu":[
    "Tuần này hãy tận hưởng những điều đẹp đẽ: một bữa ăn ngon, một bình hoa trên bàn.",
    "Sự kiên định giúp bạn đi đến cùng. Cứ đều đặn, kết quả sẽ đến.",
    "Tài chính ổn định nếu bạn chi tiêu khéo. Một khoản đầu tư nhỏ cho bản thân là xứng đáng.",
    "Đừng cố chấp với ý kiến cũ. Một góc nhìn mới có thể làm bạn bất ngờ.",
    "Không gian đẹp giúp tâm hồn bạn thư thái. Thay một tấm khăn, thêm một chậu cây.",
    "Người thương cần cảm giác an toàn bạn mang lại. Hãy ở bên họ nhiều hơn.",
    "Tuần hợp để nấu một bữa ăn cho người mình yêu quý.",
    "Đừng vội vàng. Mọi điều tốt đẹp đều cần thời gian để chín.",
    "Âm nhạc nhẹ nhàng sẽ giúp bạn ngủ ngon hơn tuần này.",
    "Một cơ hội tăng thu nhập xuất hiện từ kỹ năng bạn đã có sẵn.",
    "Hãy thay đổi thói quen một chút – điều mới mẻ giúp bạn tươi trẻ hơn.",
    "Sự chung thủy của bạn là điều người khác trân quý nhất.",
    "Chăm sóc cơ thể bằng giấc ngủ, đồ ăn lành và một buổi thư giãn.",
    "Món đồ bạn ao ước có thể đợi thêm chút – cảm giác chờ đợi cũng ngọt ngào.",
    "Bạn là chỗ dựa vững chắc. Nhưng nhớ rằng bạn cũng được phép dựa vào người khác.",
    "Tuần hợp để làm vườn, chăm cây, hoặc tự cắm một bó hoa nhỏ.",
    "Lắng nghe cảm xúc của mình thay vì chỉ làm theo lý trí.",
    "Một buổi hẹn giản dị sẽ để lại kỷ niệm đáng nhớ.",
    "Đừng giữ khư khư mọi thứ. Cho đi đồ không dùng tới cũng là niềm vui.",
    "Sự bình yên bạn mang đến khiến người xung quanh thấy dễ chịu." ],
  "Song Tử":[
    "Sự tò mò của bạn sẽ dẫn đến một phát hiện thú vị tuần này.",
    "Một cuộc trò chuyện tình cờ có thể mở ra cơ hội mới. Hãy cởi mở.",
    "Đừng ôm đồm nhiều việc cùng lúc. Tập trung sẽ giúp bạn tỏa sáng hơn.",
    "Tuần hợp để học ngoại ngữ hoặc đọc một cuốn sách mới.",
    "Lời nói của bạn có sức ảnh hưởng. Hãy dùng nó để động viên người khác.",
    "Viết nhật ký giúp bạn sắp xếp những suy nghĩ đang chạy vòng vòng.",
    "Một người bạn cũ nhắn tin – hãy hẹn gặp, bạn sẽ có buổi trò chuyện rất vui.",
    "Đừng sợ thay đổi kế hoạch. Sự linh hoạt là siêu năng lực của bạn.",
    "Hãy lắng nghe nhiều hơn một chút, bạn sẽ hiểu người khác sâu hơn.",
    "Tuần đẹp để kết nối: tham gia một hội nhóm, một buổi workshop.",
    "Đôi khi im lặng cũng là câu trả lời. Đừng ngại cho mình khoảng lặng.",
    "Một tin nhắn ngọt ngào từ bạn có thể làm ai đó mỉm cười cả ngày.",
    "Hoàn thành những việc dang dở trước khi bắt đầu điều mới nhé.",
    "Bạn thích sự mới mẻ – thử một kiểu tóc, một phong cách mới xem sao.",
    "Tuần hợp để trao đổi ý tưởng với đồng nghiệp, cả nhóm sẽ có giải pháp hay.",
    "Đừng để mạng xã hội lấy mất giấc ngủ của bạn.",
    "Một chuyến đi ngắn cuối tuần sẽ nạp lại năng lượng.",
    "Sự hài hước của bạn là liều thuốc tinh thần cho cả nhóm.",
    "Hãy nói rõ điều mình muốn, mọi người sẽ hiểu và ủng hộ bạn.",
    "Hai lựa chọn đều tốt – hãy chọn cái khiến bạn thấy nhẹ lòng hơn." ],
  "Cự Giải":[
    "Gia đình là nguồn sức mạnh của bạn tuần này. Một bữa cơm sum họp sẽ ấm lòng.",
    "Bạn chăm sóc mọi người rất chu đáo – tuần này hãy chăm sóc chính mình nữa.",
    "Một kỷ niệm cũ ùa về. Hãy mỉm cười vì những gì đã qua.",
    "Đừng để cảm xúc thất thường chi phối quyết định quan trọng.",
    "Ngôi nhà ấm cúng giúp bạn bình yên. Thắp một ngọn nến, đặt một bình hoa.",
    "Người thân cần lời động viên của bạn. Một cuộc gọi ngắn cũng đủ.",
    "Tuần hợp để nấu một món ăn gắn với tuổi thơ.",
    "Bạn được yêu thương nhiều hơn bạn nghĩ. Hãy mở lòng đón nhận.",
    "Đừng ngại nói ra điều làm bạn tổn thương – im lặng không giải quyết được gì.",
    "Một người bạn mới có thể trở thành tri kỷ nếu bạn cho họ cơ hội.",
    "Hãy tạo ranh giới để bảo vệ năng lượng của mình.",
    "Tuần hợp để chăm sóc cây cối, thú cưng – nhận lại niềm vui giản dị.",
    "Tài chính ổn định khi bạn chi tiêu cho những gì thật sự cần.",
    "Một cái ôm sẽ chữa lành hơn ngàn lời nói.",
    "Trực giác giúp bạn nhận ra người thật lòng với mình.",
    "Đừng lo quá nhiều cho tương lai. Hôm nay đã đủ đẹp rồi.",
    "Viết vài dòng tay cho người mình thương, cảm xúc sẽ được giữ lại lâu dài.",
    "Tuần này hợp để nghỉ ngơi ở nhà, xem một bộ phim nhẹ nhàng.",
    "Sự dịu dàng của bạn khiến ai đó cảm thấy được an toàn.",
    "Hãy tin rằng mọi chuyện sẽ ổn – vì bạn đã làm bằng cả tấm lòng." ],
  "Sư Tử":[
    "Tuần này bạn tỏa sáng tự nhiên. Đừng ngại đứng ra dẫn dắt.",
    "Sự hào phóng của bạn mang lại niềm vui cho nhiều người. Lòng tốt sẽ quay về.",
    "Một lời khen chân thành bạn nhận được là xứng đáng – hãy đón nhận nó.",
    "Hãy để người khác cũng có cơ hội tỏa sáng. Một đội mạnh cần nhiều ngôi sao.",
    "Tuần hợp để thể hiện tài năng: hát, nhảy, chụp ảnh, sáng tạo.",
    "Đừng để cái tôi làm khó một cuộc trò chuyện quan trọng.",
    "Một buổi hẹn lãng mạn sẽ làm tình cảm thêm nồng ấm.",
    "Hãy dành thời gian chăm chút bản thân – bạn xứng đáng trông thật rạng rỡ.",
    "Năng lượng tích cực của bạn giúp cả nhóm vượt qua khó khăn.",
    "Một dự án mới cần sự tự tin của bạn. Cứ mạnh dạn nhận lời.",
    "Lắng nghe góp ý giúp bạn hoàn thiện hơn, chứ không làm bạn kém đi.",
    "Tuần hợp để tổ chức một buổi gặp mặt bạn bè thật vui.",
    "Đừng tiêu xài quá tay chỉ để làm vui lòng người khác.",
    "Một món quà bất ngờ bạn tặng sẽ được nhớ rất lâu.",
    "Hãy nghỉ ngơi đúng lúc – ngay cả mặt trời cũng cần hoàng hôn.",
    "Sự trung thành của bạn khiến bạn bè luôn tin tưởng.",
    "Tuần đẹp để học một điều giúp bạn tự tin hơn khi trình bày.",
    "Đừng so bì với người khác. Bạn có ánh sáng của riêng mình.",
    "Một người nhỏ tuổi hơn đang ngưỡng mộ bạn. Hãy làm tấm gương tốt.",
    "Nụ cười của bạn là ánh nắng của tuần này. Lan tỏa nó nhé." ],
  "Xử Nữ":[
    "Sự tỉ mỉ của bạn giúp phát hiện một chi tiết quan trọng tuần này.",
    "Không có gì hoàn hảo, và điều đó cũng đẹp. Đừng quá khắt khe với mình.",
    "Tuần hợp để sắp xếp lại lịch làm việc và góc học tập.",
    "Một lời góp ý của bạn rất có giá trị – hãy nói thật nhẹ nhàng.",
    "Chăm sóc sức khỏe bằng những bữa ăn đơn giản, đủ chất.",
    "Đừng ôm hết việc vì sợ người khác làm chưa chu toàn. Hãy tin tưởng một chút.",
    "Bạn giúp đỡ người khác rất tận tâm. Tuần này bạn sẽ nhận lại một lời cảm ơn ấm áp.",
    "Một danh sách việc cần làm sẽ giúp tâm trí bạn nhẹ nhõm.",
    "Hãy cho phép mình nghỉ ngơi mà không cảm thấy có lỗi.",
    "Tuần hợp để học một kỹ năng mới, cẩn thận từng bước như bạn vẫn làm.",
    "Tình cảm cần sự mềm mỏng. Bớt phân tích, thêm cảm nhận.",
    "Một góc nhà sạch sẽ, thơm tho là liều thuốc tinh thần cho bạn.",
    "Đừng lo lắng về những điều chưa xảy ra. Hôm nay hãy sống trọn.",
    "Sự khiêm tốn của bạn đáng quý, nhưng đừng ngại nhận phần công lao của mình.",
    "Một buổi đi dạo trong công viên giúp đầu óc bạn thư giãn.",
    "Tuần đẹp để hoàn thiện giấy tờ, việc còn dang dở.",
    "Người thương cần bạn ở bên, hơn là cần bạn sửa giúp mọi thứ.",
    "Thưởng cho mình một món quà nhỏ vì đã chăm chỉ.",
    "Hãy viết ra ba điều bạn làm tốt trong tuần – bạn giỏi hơn bạn nghĩ.",
    "Sự chu đáo của bạn làm ai đó cảm động. Cứ giữ nguyên như vậy." ],
  "Thiên Bình":[
    "Tuần này hãy tìm lại sự cân bằng giữa công việc và nghỉ ngơi.",
    "Gu thẩm mỹ của bạn được khen ngợi. Hãy làm đẹp không gian sống của mình.",
    "Một quyết định phân vân sẽ rõ ràng nếu bạn hỏi lòng mình thật sự muốn gì.",
    "Sự hoà nhã của bạn giúp hóa giải một mâu thuẫn trong nhóm.",
    "Tuần hợp để hẹn hò, đi xem triển lãm hay một buổi hòa nhạc.",
    "Đừng cố làm vừa lòng tất cả mọi người. Bạn cũng cần được vui.",
    "Một bộ trang phục mới giúp bạn thêm tự tin.",
    "Hãy nói “không” khi cần, một cách lịch sự như bạn vẫn làm.",
    "Một mối quan hệ hợp tác tốt đẹp đang hình thành.",
    "Cắm một bình hoa theo cách của bạn – nghệ thuật giúp bạn cân bằng.",
    "Đừng trì hoãn quá lâu, đôi khi lựa chọn nào cũng tốt cả.",
    "Người thương cần nghe bạn bày tỏ thẳng thắn hơn một chút.",
    "Tuần hợp để hàn gắn một mối quan hệ có chút rạn nứt.",
    "Một lời khen chân thành của bạn sẽ làm sáng ngày của ai đó.",
    "Chăm sóc làn da và giấc ngủ – vẻ đẹp đến từ bên trong.",
    "Đừng để ý kiến người khác làm bạn quên mất mong muốn của mình.",
    "Một buổi cà phê với bạn thân sẽ giúp bạn nhìn rõ vấn đề.",
    "Tài chính ổn nếu bạn tránh mua sắm theo cảm hứng.",
    "Sự công bằng của bạn được mọi người tôn trọng.",
    "Hãy để cuộc sống nhẹ nhàng như một bản nhạc – có lúc nhanh, có lúc chậm." ],
  "Bọ Cạp":[
    "Trực giác sâu sắc giúp bạn nhìn thấu một vấn đề tuần này.",
    "Sự quyết đoán của bạn là điều cả nhóm đang cần.",
    "Đừng giữ mọi cảm xúc trong lòng. Chia sẻ với một người bạn tin cậy nhé.",
    "Một điều bất ngờ có thể được hé lộ – hãy đón nhận thật nhẹ nhàng.",
    "Tuần hợp để buông bỏ một nỗi giận đã cũ. Lòng bạn sẽ nhẹ hơn.",
    "Sự tập trung của bạn giúp hoàn thành việc khó trong thời gian ngắn.",
    "Tình cảm đang sâu đậm hơn. Một lời hứa nhỏ sẽ làm người ấy an lòng.",
    "Đừng nghi ngờ quá nhiều. Hãy cho người khác cơ hội chứng minh.",
    "Một cơ hội tài chính đến từ sự kiên nhẫn của bạn.",
    "Tuần hợp để tìm hiểu thật sâu một điều bạn đam mê.",
    "Sự chân thành của bạn đang được ai đó trân trọng âm thầm.",
    "Hãy chăm sóc giấc ngủ – năng lượng của bạn cần được phục hồi.",
    "Đừng để niềm kiêu hãnh ngăn bạn nói lời xin lỗi.",
    "Một thay đổi tưởng khó khăn lại mở ra con đường mới.",
    "Tuần đẹp để làm mới bản thân: kiểu tóc, phong cách, thói quen.",
    "Lắng nghe cơ thể: khi mệt, hãy nghỉ.",
    "Bạn trung thành và sâu sắc – người ở cạnh bạn thật may mắn.",
    "Một cuộc nói chuyện thẳng thắn sẽ làm mọi thứ rõ ràng hơn.",
    "Đừng ngại thể hiện sự dịu dàng – đó là sức mạnh thầm lặng của bạn.",
    "Như hoa nở trong đêm, điều tốt đẹp của bạn đang lặng lẽ thành hình." ],
  "Nhân Mã":[
    "Tinh thần lạc quan của bạn là bùa may mắn tuần này.",
    "Một chuyến đi, dù chỉ ra ngoại thành, sẽ mang lại nhiều cảm hứng.",
    "Đừng hứa quá nhiều cùng lúc. Giữ lời là cách bạn tỏa sáng.",
    "Tuần hợp để học một điều mới – một khóa học, một cuốn sách hay.",
    "Sự thẳng thắn của bạn đáng quý, chỉ cần thêm chút tế nhị.",
    "Một người bạn ở nơi xa mang tin vui đến cho bạn.",
    "Hãy tự do khám phá, nhưng nhớ quay về với người thương.",
    "Lên kế hoạch chi tiêu trước khi xách ba lô lên đường nhé.",
    "Tiếng cười của bạn làm cả nhóm vui lây.",
    "Đừng ngại thử thách lớn – bạn sinh ra để chinh phục những chân trời mới.",
    "Một cuộc trò chuyện sâu sắc sẽ giúp bạn hiểu mình hơn.",
    "Tuần hợp để vận động ngoài trời: leo núi, đạp xe, chạy bộ.",
    "Đừng bỏ dở việc đang làm khi có điều mới hấp dẫn hơn.",
    "Người thương muốn cùng bạn lên kế hoạch cho một chuyến đi.",
    "Sự hào hứng của bạn truyền cảm hứng cho người đang nản lòng.",
    "Hãy dành chút thời gian tĩnh lặng để nghe lòng mình.",
    "Một cơ hội mới đến từ mạng lưới bạn bè rộng rãi của bạn.",
    "Tuần đẹp để viết ra những ước mơ và vẽ con đường đến đó.",
    "Đừng quên gọi điện cho gia đình – họ luôn chờ tin bạn.",
    "Mỗi ngày là một chuyến phiêu lưu. Hãy tận hưởng trọn vẹn." ]
};
const CARDS=[   // 3 lá bài = 3 chủ đề, mỗi chủ đề 12 lời khuyên ngắn
  { name:"Tình cảm", mark:"💗", tips:[
    "Chủ động nhắn tin trước, đừng chờ đợi.","Một món quà nhỏ bất ngờ sẽ làm ai đó vui cả tuần.",
    "Hẹn một buổi cà phê với người bạn lâu ngày chưa gặp.","Nói lời cảm ơn thật lòng với người bên cạnh.",
    "Bớt một chút tự ái, thêm một chút bao dung.","Cùng nhau làm một việc nhỏ: nấu ăn, đi dạo, cắm hoa.",
    "Lắng nghe trọn vẹn, không vội đưa lời khuyên.","Đừng để hiểu lầm qua đêm – nói chuyện sớm nhé.",
    "Người độc thân: một cuộc trò chuyện thú vị đang chờ bạn.","Viết vài dòng tay tặng người thương.",
    "Dành trọn một buổi tối không điện thoại cho nhau.","Khen một điều bạn quý ở người ấy.",
    "Nhớ một ngày đặc biệt của người thương và tạo bất ngờ nhỏ.","Nói “mình nhớ bạn” khi bạn thật sự nhớ.",
    "Cùng xem lại ảnh cũ, kể nhau nghe kỷ niệm đẹp.","Tặng một bó hoa không cần lý do.",
    "Hỏi thăm người ấy về một ngày của họ, và lắng nghe thật lòng.","Đừng để giận hờn kéo dài quá một ngày.",
    "Nắm tay nhau đi dạo một vòng buổi tối.","Gọi điện cho bố mẹ, chỉ để hỏi “hôm nay thế nào?”.",
    "Cho người ấy thời gian riêng khi họ cần.","Người độc thân: hãy yêu bản thân trước tiên.",
    "Một lời xin lỗi chân thành mở lại cánh cửa đã khép.","Cùng nhau đặt một ước mơ nhỏ cho tháng tới." ] },
  { name:"Công việc", mark:"🌿", tips:[
    "Làm việc khó nhất vào buổi sáng.","Chia mục tiêu lớn thành ba bước nhỏ.",
    "Một lời góp ý thẳng thắn sẽ giúp bạn tiến xa.","Dọn hộp thư và danh sách việc cần làm.",
    "Hợp tác sẽ hiệu quả hơn tự làm một mình.","Đừng ngại đề xuất ý tưởng mới trong cuộc họp.",
    "Kiểm tra kỹ giấy tờ, con số trước khi gửi.","Nghỉ 5 phút mỗi giờ để giữ đầu óc minh mẫn.",
    "Một cơ hội đến từ người bạn ít ngờ tới.","Hoàn thành việc cũ trước khi nhận việc mới.",
    "Ghi lại thành công nhỏ mỗi ngày để có động lực.","Tuần hợp để học một kỹ năng mới.",
    "Trả lời tin nhắn quan trọng trước buổi trưa.","Hỏi khi chưa rõ – đừng đoán.",
    "Dọn bàn làm việc trước khi bắt đầu ngày mới.","Đặt giờ nghỉ trưa thật sự, rời xa màn hình.",
    "Cảm ơn một đồng nghiệp đã hỗ trợ bạn.","Làm xong việc nhỏ ngay, đừng để dồn lại.",
    "Lên kế hoạch cho tuần sau vào chiều thứ Sáu.","Nói “không” với việc không thuộc phần mình.",
    "Một ý tưởng hay đến khi bạn đi dạo – hãy ghi lại.","Giữ lời hứa về thời hạn, dù là việc nhỏ.",
    "Học hỏi từ một lần chưa thành công.","Tự thưởng khi hoàn thành mục tiêu tuần." ] },
  { name:"Bản thân", mark:"✨", tips:[
    "Ngủ sớm hơn 30 phút mỗi tối.","Đặt một bình hoa nhỏ trên bàn – tâm trạng sẽ khác hẳn.",
    "Đi bộ 20 phút, không tai nghe, chỉ có bạn và gió.","Uống đủ nước và ăn thêm rau xanh.",
    "Viết ra ba điều bạn biết ơn mỗi tối.","Mặc bộ đồ bạn thích nhất, dù không đi đâu.",
    "Tắt thông báo mạng xã hội một buổi.","Nghe lại bài hát gắn với kỷ niệm đẹp.",
    "Tự nấu một bữa thật ngon cho mình.","Dọn tủ quần áo, cho đi những gì không dùng.",
    "Đọc vài trang sách trước khi ngủ.","Cho phép mình chậm lại khi thấy mệt.",
    "Thức dậy sớm hơn 15 phút để có buổi sáng thong thả.","Ra ngoài đón nắng sớm ít nhất mười phút.",
    "Viết ra một nỗi lo rồi gạch bỏ nó.","Tập vài động tác giãn cơ trước khi ngủ.",
    "Nấu một nồi canh ấm cho chính mình.","Mua một cành hoa đặt cạnh giường.",
    "Nghe một bản nhạc không lời khi làm việc.","Uống một tách trà thảo mộc buổi tối.",
    "Dành một buổi chiều không lịch hẹn.","Gọi tên một điều bạn thích ở bản thân.",
    "Đi bộ thay vì đi xe một quãng ngắn.","Ngủ trước 11 giờ đêm ít nhất ba ngày trong tuần." ] }
];
const COLORS=[["Hồng phấn","#f2b8c6"],["Xanh bạc hà","#a8d8c8"],["Vàng nắng","#f6d365"],["Trắng ngà","#f4efe3"],
  ["Tím oải hương","#c3b1e1"],["Cam đào","#f7b89a"],["Xanh lá non","#b5d99c"],["Đỏ rượu vang","#9b2c3b"],
  ["Xanh da trời","#9cc7ea"],["Nâu đất","#a47551"],["Be cát","#e3cfae"],["Xanh rêu","#7c8c58"],
  ["Hồng đào","#f4a6a0"],["Xanh ngọc","#6fc3b2"],["Vàng mù tạt","#d9a93b"],["Tím mộng mơ","#a98bd6"],
  ["Cam đất","#c8794e"],["Xanh navy","#2f4b7c"],["Kem sữa","#f6ead7"],["Đỏ san hô","#ee7c6b"]];
const FLOWERS=[["Hoa hồng phấn","sự dịu dàng và biết ơn"],["Hoa cúc hoạ mi","sự trong trẻo, khởi đầu mới"],
  ["Hoa tulip","tình yêu chân thành"],["Hoa baby","tình cảm bền lâu"],["Hoa hướng dương","niềm tin và lạc quan"],
  ["Hoa cẩm tú cầu","sự thấu hiểu"],["Hoa mẫu đơn","may mắn và thịnh vượng"],["Hoa oải hương","bình yên, thư thái"],
  ["Hoa cát tường","mọi việc hanh thông"],["Hoa lan","sự thanh lịch, bền bỉ"],["Hoa thược dược","lời cảm ơn chân thành"],
  ["Hoa cẩm chướng","tình thương của gia đình"],["Hoa lưu ly","xin đừng quên nhau"],["Hoa thanh liễu","sự chân thành, bền bỉ"],
  ["Hoa sen","sự thanh tịnh, an yên"],["Hoa mai","năm mới may mắn"],["Hoa đào","khởi đầu tươi mới"],
  ["Hoa cúc vàng","sống lâu, khỏe mạnh"],["Hoa thiên điểu","tự do và vươn xa"],["Hoa trà","sự khiêm nhường, đáng yêu"]];

/* ---------- dates ---------- */
function signOf(d,m){ return SIGNS.findIndex(([, ,a,b])=>(m===a[1]&&d>=a[0])||(m===b[1]&&d<=b[0])); }   // every sign spans two months
function weekStart(now=new Date()){ const d=new Date(now.getFullYear(),now.getMonth(),now.getDate()); d.setDate(d.getDate()-((d.getDay()+6)%7)); return d; }   // Monday
const WEEK=weekStart(), WEEK_N=Math.round(WEEK.getTime()/6048e5);           // number of weeks since 1970: changes every Monday
const WEEK_END=new Date(WEEK); WEEK_END.setDate(WEEK.getDate()+6);
const dm=d=>`${pad2(d.getDate())}/${pad2(d.getMonth()+1)}`;
/* Item of a list for sign s in week w. The two multipliers are picked to share no factor with the list length,
   so however many lines the lists get: each sign goes through the whole list before repeating, and in any one
   week the 12 signs never get the same line (as long as the list has at least 12 lines). */
const gcd=(a,b)=>b?gcd(b,a%b):a;
const coprime=(n,from)=>{ let k=from; while(gcd(k,n)!==1) k++; return k; };
const nth=(list,w,s,salt=0)=>{ const n=list.length, a=coprime(n,5), b=coprime(n,7); return list[(((w*a+s*b+salt)%n)+n)%n]; };

/* ---------- what each sign gets this week ---------- */
function reading(sign,card){
  const w=WEEK_N, s=sign, half=Math.floor(w/2), own=SIGN_MESSAGES[SIGNS[s][0]];
  // even weeks: the sign's own message (the next one each time) · odd weeks: one of the shared messages
  const message=w%2===0&&own&&own.length?own[(half+s*3)%own.length]:nth(MESSAGES,half,s);
  return { message, tip:nth(CARDS[card].tips,w,s,card*5), color:nth(COLORS,w,s,3), number:1+((w*3+s*7+card)%9), flower:nth(FLOWERS,w,s,5) };
}
function luckyBouquet(sign){
  const list=(S.all||[]).filter(p=>p.status==="ok"); if(!list.length) return null;
  return list[(WEEK_N*7+sign*5)%list.length];
}

/* ---------- "Góc nhỏ cho bạn": two tabs – Thông điệp tuần (this file) and Tarot Hoa (tarot.js, loaded when opened) ---------- */
const sec=document.createElement("section");
sec.className="wrap corner"; sec.id="goc-nho"; sec.setAttribute("aria-labelledby","cornerTitle");
sec.innerHTML=`<div class="sec-head corner-head"><div><h2 id="cornerTitle">Góc nhỏ cho bạn</h2></div></div>
<div class="corner-tabs" role="tablist" aria-label="Góc nhỏ cho bạn">
  <button type="button" role="tab" id="tabZodiac" aria-controls="zodiac" aria-selected="true" aria-label="Thông điệp tuần"><span class="ct-ico" aria-hidden="true">✦︎</span><span class="ct-lab" aria-hidden="true">Thông điệp</span></button>
  <button type="button" role="tab" id="tabTarot" aria-controls="tarot" aria-selected="false" tabindex="-1" aria-label="Tarot Hoa"><span class="ct-ico" aria-hidden="true">✿︎</span><span class="ct-lab" aria-hidden="true">Tarot</span></button>
  <button type="button" role="tab" id="tabFate" aria-controls="fate" aria-selected="false" tabindex="-1" aria-label="Hoa, bài và vận mệnh"><span class="ct-ico" aria-hidden="true">☾︎</span><span class="ct-lab" aria-hidden="true">Vận mệnh</span></button>
</div>
<div class="zodiac" id="zodiac" role="tabpanel" aria-labelledby="tabZodiac"><div class="zd-box">
  <div class="zd-intro">
    <span class="zd-eyebrow">Mini game · Tuần ${dm(WEEK)} – ${dm(WEEK_END)}</span>
    <h3 id="zdTitle">Thông điệp tuần này cho cung của bạn</h3>
    <form class="zd-form" id="zdForm" novalidate>
      <label class="sr-only" for="zdDay">Ngày sinh</label>
      <select id="zdDay" required><option value="">Ngày</option>${Array.from({length:31},(_,i)=>`<option>${i+1}</option>`).join("")}</select>
      <label class="sr-only" for="zdMonth">Tháng sinh</label>
      <select id="zdMonth" required><option value="">Tháng</option>${Array.from({length:12},(_,i)=>`<option value="${i+1}">Tháng ${i+1}</option>`).join("")}</select>
      <button class="btn btn-primary" type="submit">Xem thông điệp</button>
    </form>
    <p class="zd-err" id="zdErr" role="alert"></p>
  </div>
  <div class="zd-play" id="zdPlay" hidden></div>
</div></div>
<div id="tarot" role="tabpanel" aria-labelledby="tabTarot" hidden></div>
<div id="fate" role="tabpanel" aria-labelledby="tabFate" hidden></div>`;
/* after the customer moments: browse → trust → order comes first, the mini games after */
const anchor=$("moments")||$("shop"); anchor?anchor.after(sec):document.querySelector("main").appendChild(sec);

/* tabs: arrow keys move between them; tarot.js (Tarot Hoa + Hoa, bài và vận mệnh) is fetched the first time one of its tabs opens */
const TABS=[["tabZodiac","zodiac"],["tabTarot","tarot"],["tabFate","fate"]];
let tarotFile=null;                                                        // one shared download for both games
function needTarot(){
  if(!tarotFile) tarotFile=new Promise((ok,fail)=>{
    const v=new URL(document.querySelector('script[src*="zodiac.js"]').src).search;
    const s=Object.assign(document.createElement("script"),{ src:"tarot.js"+v });
    s.onload=()=>window.TarotHoa?ok(window.TarotHoa):fail(); s.onerror=()=>{ tarotFile=null; fail(); };
    document.head.appendChild(s);
  });
  return tarotFile;
}
function openTab(which,focus){
  TABS.forEach(([t,p])=>{ const on=p===which; $(t).setAttribute("aria-selected",on); $(t).tabIndex=on?0:-1; $(p).hidden=!on; });
  if(focus) $(TABS.find(x=>x[1]===which)[0]).focus();
  const panel=$(which);
  if(which!=="zodiac"&&!panel.dataset.loaded){
    panel.dataset.loaded="1"; panel.innerHTML='<p class="corner-loading">Đang trải bộ bài…</p>';
    needTarot().then(TH=>which==="tarot"?TH.mount(panel):TH.mountFate(panel))
      .catch(()=>{ panel.innerHTML='<p class="corner-loading">Chưa tải được bộ bài, bạn thử tải lại trang nhé.</p>'; delete panel.dataset.loaded; });
  }
}
TABS.forEach(([t,p])=>$(t).addEventListener("click",()=>openTab(p)));
sec.querySelector(".corner-tabs").addEventListener("keydown",e=>{
  if(!["ArrowLeft","ArrowRight","Home","End"].includes(e.key)) return; e.preventDefault();
  const i=TABS.findIndex(([t])=>$(t).getAttribute("aria-selected")==="true"), n=TABS.length;
  openTab(TABS[e.key==="Home"?0:e.key==="End"?n-1:(i+(e.key==="ArrowRight"?1:n-1))%n][1],true);
});
// the new game reads the signs from here
window.ZodiacInfo={ SIGNS, signOf, WEEK, WEEK_END };
const startTab={"#tarot":"tarot","#van-menh":"fate"}[location.hash];      // shared links to a game
if(startTab){ openTab(startTab); setTimeout(()=>sec.scrollIntoView(),300); }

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
    <div class="zd-cards${chosen==null?" deal":""}" role="group" aria-label="Ba lá bài">${CARDS.map((c,i)=>{ const r=reading(sign,i), open=chosen===i||(chosen!=null&&Z.peek?.includes(i)); return `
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
      <div><small>Bó hoa may mắn tuần này</small><b>${esc(p.name)}</b><span class="price">${vnd(p.price)}</span></div>
        <div class="zd-bq-act"><a class="btn btn-outline" href="#hoa/${esc(p.id)}">Xem chi tiết</a><button type="button" class="btn btn-primary" data-add="${esc(p.id)}">${icon("bag")}Thêm vào giỏ</button></div></div>`:""}
    <div class="zd-more">${gameLimit("thongdiep")?`<button type="button" class="btn btn-outline" id="zdPeek">Lật hai lá còn lại</button>`:`<button type="button" class="btn btn-outline" id="zdAgain">Chọn lại lá khác</button>`}<button type="button" class="btn btn-outline" id="zdShare">${icon("share")}Chia sẻ</button></div>`;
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
    // limit off (sheet, Thong_Diep_Tuan = Tắt): any other card can be picked again
    if(Z.week!==WEEK_N||Z.card==null||(!gameLimit("thongdiep")&&Z.card!==i)){ Z.week=WEEK_N; Z.card=i; Z.peek=[]; store.set("oomai_zodiac",Z);
      c.classList.add("open","chosen");                           // flip first, then fill in the reading
      setTimeout(()=>show("zdResultTitle"),reduceMotion?0:650); }
    return;
  }
  if(e.target.closest("#zdAgain")){ Z.card=null; Z.peek=[]; store.set("oomai_zodiac",Z); show(); $("zdAsk").scrollIntoView({behavior:reduceMotion?"auto":"smooth",block:"center"}); return; }
  if(e.target.closest("#zdChange")){ $("zdPlay").hidden=true; $("zdDay").focus(); return; }
  if(e.target.closest("#zdPeek")){ Z.peek=[0,1,2]; store.set("oomai_zodiac",Z); $("zdPlay").querySelectorAll(".zd-card").forEach(x=>x.classList.add("open")); e.target.closest("#zdPeek").remove(); return; }
  if(e.target.closest("#zdShare")){
    const sign=signOf(Z.d,Z.m), r=reading(sign,Z.card), text=`✦ Thông điệp tuần cho ${SIGNS[sign][0]} · ${dm(WEEK)}\n“${r.message}”\n– tiệm hoa ${SHOP_NAME}`;
    const url=/^https?:$/.test(location.protocol)?new URL("#zodiac",document.baseURI).href:location.href;
    if(navigator.share) navigator.share({ title:`Thông điệp tuần này · ${SHOP_NAME}`, text, url }).catch(()=>{});
    else copy(`${text}\n${url}`).then(ok=>toast(ok?"Đã sao chép thông điệp – dán vào đâu cũng được":"Chưa sao chép được"));
  }
});
// the sheet switched "Thong_Diep_Tuan" on / off: redraw the buttons under the reading
document.addEventListener("oomai:settings",()=>{ if(!$("zdPlay").hidden&&Z.d&&Z.m) show(); });
// a card already drawn this week shows again at once; its lucky bouquet appears when the bouquets have loaded
if(Z.d&&Z.m&&Z.week===WEEK_N){ show(); const t=setInterval(()=>{ if(S.all&&S.all.length){ clearInterval(t); show(); } },400); setTimeout(()=>clearInterval(t),20000); }
})();
