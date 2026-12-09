import sys

REF = "Use the attached card as the exact style reference (same frame, colors and painting style), but paint a new picture as described. "
STYLE = REF + ("Vintage botanical tarot card illustration in a soft watercolor and fine ink style, "
         "Art Nouveau gold filigree border with ornate corners, a rounded-arch window framing the main picture, "
         "aged cream paper texture, gentle muted palette, delicate hand-painted details, centered composition. "
         "Vertical card, aspect ratio 3:5; the card fills the whole image edge to edge, with no table, hands or background around it.")
LABEL = ("At the bottom of the card: one plain, empty cream rectangular name box spanning the card width "
         "(about 12% of the card height) — leave it completely blank.")
PLAQUE = "At the top center of the border: a small empty cream oval plaque — leave it blank."
NOTEXT = ("No people's faces. Absolutely no text, no letters, no numbers, no Roman numerals, no signature, no watermark anywhere on the card.")

MAJOR = [
 ("Kẻ Khờ", "The Fool", "Hoa cúc dại", "a single white wild daisy growing at the very edge of a cliff, a small butterfly beside it, sunrise sky, distant mountains and sea below — the feeling of a carefree new beginning"),
 ("Nhà Ảo Thuật", "The Magician", "Hoa diên vĩ", "one tall purple iris standing on a stone altar, around its base a tiny wooden wand, a tiny golden cup, a tiny silver sword and a tiny gold coin, a glowing infinity loop of light above the flower, violet sky"),
 ("Nữ Tư Tế", "The High Priestess", "Hoa sen", "one pale pink lotus blooming on still night water between two stone pillars, one dark and one light, a crescent moon above, a thin veil of mist — quiet, mysterious, intuitive"),
 ("Hoàng Hậu", "The Empress", "Hoa mẫu đơn", "one lush pink peony with a small golden crown floating above it, golden wheat field around the stem, soft blush pink sky — abundance and nurturing"),
 ("Hoàng Đế", "The Emperor", "Hoa lan hổ", "one tall tiger orchid (yellow petals with brown tiger spots) standing upright like a king, two carved golden ram heads on either side, rugged orange mountains behind — stability and authority"),
 ("Giáo Hoàng", "The Hierophant", "Hoa huệ trắng", "one tall stalk of white tuberose (Vietnamese hoa huệ), two crossed golden keys at its base, a cathedral arch of pale stone behind — tradition and wisdom"),
 ("Tình Nhân", "The Lovers", "Hoa hồng", "two red roses whose stems gently intertwine, a warm radiant sun with soft rays above them, small rose bushes around — love and a heartfelt choice"),
 ("Cỗ Xe", "The Chariot", "Hoa thược dược", "one deep red dahlia with a pair of small white wings behind the bloom, two small stone lions at its base, one black and one white, a red sky with stars — willpower and moving forward"),
 ("Sức Mạnh", "Strength", "Hoa ly cam", "one orange lily in full bloom, a gentle golden lion resting calmly beside the stem, a soft infinity symbol of light above — gentle inner strength"),
 ("Ẩn Sĩ", "The Hermit", "Hoa thạch thảo", "a cluster of purple heather on a quiet mountain top at night, a small glowing lantern hanging above it, deep navy starry sky — solitude and inner light"),
 ("Bánh Xe Số Phận", "Wheel of Fortune", "Hoa cẩm tú cầu", "one round blue-violet hydrangea at the center of a large ornate golden wheel, small clouds and stars around, deep indigo sky — cycles and turning luck"),
 ("Công Lý", "Justice", "Hoa cát tường", "one purple lisianthus standing perfectly upright between a balanced pair of golden scales, a slim upright sword behind the stem, lilac sky — fairness and balance"),
 ("Người Treo Ngược", "The Hanged Man", "Hoa lan hồ điệp", "one pink phalaenopsis orchid hanging upside down from a living branch, a soft halo of light around the bloom, calm sage-green background — pause and seeing things differently"),
 ("Sự Chuyển Hoá", "Death", "Hoa khô", "a small bouquet of dried flowers and seed pods, from which a fresh green sprout is emerging, a sunrise between two distant towers — endings that turn into new beginnings"),
 ("Tiết Chế", "Temperance", "Hoa baby", "a cloud of white baby's breath flowers, a pair of soft white angel wings behind it, water flowing gracefully between two small golden cups into a calm pool — balance and moderation"),
 ("Ác Quỷ", "The Devil", "Hoa anh túc", "one dark red poppy with two curved horn-shaped leaves at the top, loose open chains lying at its base, dark crimson sky — temptation and attachment, not scary"),
 ("Toà Tháp", "The Tower", "Hoa thiên điểu", "one bird-of-paradise flower (orange and blue) in front of a stone tower struck by lightning, petals blowing away, stormy blue-grey sky — sudden change"),
 ("Ngôi Sao", "The Star", "Hoa cúc hoạ mi", "a cluster of small white daisies by a calm pool, one large bright eight-pointed star and several small stars above, deep blue night sky — hope and healing"),
 ("Mặt Trăng", "The Moon", "Hoa oải hương", "tall stems of lavender along a winding path to the water, a large glowing moon, the silhouettes of a wolf and a dog facing the moon — dreams, intuition and uncertainty"),
 ("Mặt Trời", "The Sun", "Hoa hướng dương", "one large sunflower under a radiant golden sun with long rays, a low garden wall and small sunflowers below, bright warm yellow sky — joy and success"),
 ("Phán Xét", "Judgement", "Hoa loa kèn", "one white Easter trumpet lily rising toward rays of light breaking through clouds, gentle green hills below — awakening and a new calling"),
 ("Thế Giới", "The World", "Vòng hoa", "an oval laurel wreath woven with small pink and white flowers, one pink blossom glowing at the center, tiny clouds in the four corners, soft teal sky — completion and wholeness"),
]

SUITS = [
 ("Gậy", "Wands", "Hoa lay ơn",
  "each wand is one tall, slender stalk of orange gladiolus with only 3 or 4 blooms near its top, so every stalk is easy to tell apart", "stalk", "stalks",
  "warm peach and orange sunset sky, soft desert hills at the bottom",
  "a slender wooden wand with gladiolus buds",
  ["a single tall gladiolus stalk rising upward, glowing with warm light — a new spark of passion",
   "two gladiolus stalks, a view toward a far horizon behind them — planning the next step",
   "three gladiolus stalks on a hilltop looking out over the sea with tiny ships — expansion",
   "four gladiolus stalks forming an arch decorated with ribbons and a small garland — celebration",
   "five gladiolus stalks crossing each other in a lively, chaotic way — competition",
   "six gladiolus stalks, the tallest one crowned with a small laurel wreath — victory",
   "seven slender gladiolus stalks: six standing in one straight row along the back, evenly spaced and not touching, plus one taller stalk standing alone in front at the center — standing your ground",
   "eight slender gladiolus stalks standing in ONE straight row across the whole width of the card, evenly spaced like fence posts, a clear gap of sky between every two stalks, none overlapping or hidden behind another; a soft breeze makes them all lean the same way — speed and news",
   "nine slender gladiolus stalks: eight standing in one straight row along the back, evenly spaced like a fence with clear gaps between them, plus one stalk in front at the center, slightly bent but strong — resilience",
   "ten slender gladiolus stalks in two neat rows of five, the back row and the front row offset so every stalk is visible, all leaning heavily to one side as if carrying weight — carrying a burden"]),
 ("Cốc", "Cups", "Hoa tulip",
  "each cup is one pink tulip bloom (shaped like a cup)", "tulip", "tulips",
  "calm aqua water with gentle ripples at the bottom, soft teal sky",
  "a small golden chalice holding a pink tulip",
  ["one large pink tulip is the hero of the card, standing tall in the center of a calm aqua pond; its open bloom is shaped like a chalice and overflows with five thin, sparkling streams of water that pour gently down into the pond, making soft ripples; a small white dove glides down toward the tulip from above, a soft heart-shaped glow of light surrounds the bloom, tiny water lilies float on the pond — new love, an open heart, emotions overflowing. The tulip is clearly the main subject (about two-thirds of the picture)",
   "two pink tulips facing each other in the center, their stems gently intertwined below and tied with a thin golden ribbon, the two blooms leaning close so a soft heart-shaped glow appears between them, calm water below — a loving connection and partnership",
   "three pink tulips standing close together in the middle, their blooms raised and touching like three friends making a toast, light ribbons swirling around their stems, a few fallen petals and small fruits on the shore — friendship and celebration",
   "three pink tulips standing in a row on the shore, their heads slightly drooping and turned away, while a fourth fresh tulip is offered from a small soft cloud on the right side, unnoticed — overlooking what is offered",
   "five pink tulips: in front, three tulips have fallen over and spill their water and petals into the pond; behind them, two tulips still stand upright and fresh; muted grey-blue sky, a small stone bridge in the distance — sadness, and what still remains",
   "six small young pink tulips in six little terracotta pots, arranged in two neat rows of three on a sunny garden step beside an old stone wall, warm golden nostalgic light — sweet childhood memories",
   "seven pink tulips, each one resting on its own small separate cloud above the water, arranged in two rows (four clouds on top, three clouds below), each tulip with a slightly different tint, dreamy misty light — dreams and many choices",
   "eight pink tulips neatly stacked and left behind on the shore in two rows (five on the bottom row, three on the top row), a winding path leading away from them toward moonlit mountains under a crescent moon — walking away, moving on",
   "nine pink tulips standing in one neat arched row on a curved wooden shelf, evenly spaced, warm content golden glow behind them — a wish come true",
   "ten pink tulips arranged in one rainbow-shaped arc across the top of the arch, a soft rainbow behind them; below, a small cozy cottage and two little trees beside a calm stream — family happiness and harmony"]),
 ("Kiếm", "Swords", "Hoa hồng gai",
  "each sword is one long-stemmed red rose whose stem is a slim silver sword blade with a small hilt", "rose-sword", "rose-swords",
  "pale grey-blue sky with soft wind swirls, thorny rose branches along the bottom",
  "a slim silver sword with a red rose at its hilt",
  ["a single upright rose-sword piercing through soft clouds, a thin crown of light above — clarity and truth",
   "two rose-swords crossed in balance, a calm sea behind — a difficult decision",
   "three rose-swords crossing through one large red rose bloom, light rain — heartache",
   "one large red rose is the hero of the card, resting on a quiet stone bench inside a peaceful chapel, its bloom gently bowed as if asleep, soft candle-like light falling on it through a small stained-glass window; three slim rose-swords hang point-down on the wall above it, small and neatly lined up, and one more rose-sword lies flat along the side of the bench — rest, recovery and quiet healing. The resting rose is clearly the main subject (about two-thirds of the picture); the four rose-swords are small and calm",
   "five rose-swords: three gathered on one side, two dropped on the ground, windy sky — conflict",
   "six rose-swords standing upright in a small wooden boat on calm water — moving to calmer waters",
   "seven rose-swords: five being carried away to one side, two left planted in the ground — strategy",
   "eight rose-swords standing like a fence around one small closed rosebud — feeling trapped",
   "nine rose-swords lined up horizontally across a dark night sky — worry and sleepless nights",
   "ten rose-swords lying on the ground under a soft dawn sky — an ending and a new dawn"]),
 ("Tiền", "Pentacles", "Hoa cúc vàng",
  "each pentacle is one round golden coin with a yellow chrysanthemum bloom at its center", "coin-flower", "coin-flowers",
  "warm golden sky, rich brown soil at the bottom",
  "a golden coin engraved with a chrysanthemum",
  ["a single large coin-flower floating above a garden gate, glowing — a new opportunity",
   "two coin-flowers linked by a ribbon in an infinity loop, gentle waves behind — balance and juggling",
   "three coin-flowers carved into a stone archway — teamwork and craft",
   "four coin-flowers held closely together: one on top, one on each side, one below — holding on tightly",
   "five coin-flowers in a stained-glass window, light snow falling outside — hard times and hope",
   "six coin-flowers with a small pair of golden scales — generosity and sharing",
   "seven coin-flowers growing on a leafy bush, a garden hoe resting nearby — patience and growth",
   "eight coin-flowers: seven hanging on a wooden post, one on a small workbench — diligent work",
   "nine coin-flowers among grapevines in a lush garden, a small bird — comfort and independence",
   "ten coin-flowers arranged in a tree-of-life pattern above an archway — lasting prosperity and family"]),
]

COURTS = [
 ("Thị Đồng", "Page", "a young, half-open {flower} bud, curious and fresh, with {emblem} beside it — learning and new messages"),
 ("Hiệp Sĩ", "Knight", "a {flower} in full bloom leaning forward with motion, petals swept by the wind, a small galloping horse silhouette behind, {emblem} beside it — action and pursuit"),
 ("Hoàng Hậu", "Queen", "a graceful {flower} in full bloom wearing a delicate small tiara, seated on a throne-like curve of leaves, {emblem} beside it — nurturing and gentle mastery"),
 ("Vua", "King", "the strongest, most majestic {flower} wearing a large golden crown, rising from a carved throne, {emblem} beside it — leadership and mastery"),
]
COURT_SCENE = {
 ("Kiếm", "Hiệp Sĩ"): (
  "one large, tall red rose is the hero of the card, filling the center of the arch and drawn as if it were a fearless knight charging into the wind: "
  "the whole stem leans strongly forward, its thorny leaves streaming back like a cape torn by a gale; "
  "a slim silver sword is raised high and diagonally in front of the bloom like a lance pointing ahead, "
  "a small kite-shaped steel shield painted with a tiny rose hangs on the stem at leaf height; "
  "far behind, small and faint, the silhouette of a galloping grey horse under fast-moving storm clouds, "
  "a flock of small birds and red petals whipped along by the wind — speed, determination, rushing straight to the point. "
  "The rose must be clearly the main subject (about two-thirds of the picture), the sword and shield are smaller accessories, no person anywhere"),
 ("Tiền", "Hiệp Sĩ"): (
  "one large, sturdy yellow chrysanthemum is the hero of the card, filling the center of the arch and drawn as if it were a patient, steadfast knight: "
  "it stands perfectly upright and calm, rooted firmly in a freshly ploughed field, its broad leaves folded down like a heavy cloak; "
  "one leaf is held out in front like an arm, carrying one round golden coin engraved with a small chrysanthemum, "
  "a small round bronze shield hangs on the stem at leaf height, and a slim silver sword stands upright beside the stem, its tip resting in the soil; "
  "far behind, small and faint, the silhouette of a sturdy dark horse standing still at the edge of golden furrowed fields "
  "— patience, hard work, slow and steady progress. The chrysanthemum must be clearly the main subject (about two-thirds of the picture), "
  "the coin, shield and sword are smaller accessories, exactly one coin, no person anywhere"),
 ("Cốc", "Thị Đồng"): (
  "one young, half-open pink tulip bud standing at the water's edge, curious and fresh, a small golden cup beside it with a tiny playful fish peeking out of the cup, gentle ripples "
  "— a sweet message, curiosity, a tender new feeling. The tulip bud is clearly the main subject, the cup and fish are small"),
 ("Cốc", "Hiệp Sĩ"): (
  "one large, tall pink tulip is the hero of the card, filling the center of the arch and drawn as if it were a gentle knight: "
  "it stands upright and proud, leaning slightly forward as if riding on, its long leaves sweeping back like a flowing cape; "
  "one leaf is held out in front like an arm, offering a small golden chalice with a few drops of water spilling over its rim; "
  "a small round silver shield painted with a tiny tulip hangs on the stem at leaf height, "
  "and a slim silver sword rests diagonally behind the stem; "
  "far behind, small and faint, the silhouette of a white horse walking slowly across a shallow stream; a few pink petals drift in the air "
  "— romance, an invitation, following the heart. The tulip must be clearly the main subject (about two-thirds of the picture), "
  "the chalice, shield and sword are smaller accessories, no person anywhere"),
 ("Cốc", "Hoàng Hậu"): (
  "one lush, elegant pink tulip in full bloom wearing a delicate small tiara, rising from a throne-like curve of leaves at the seashore, "
  "an ornate closed golden chalice beside it, small seashells and pebbles at its base, a calm sea behind "
  "— compassion, intuition and gentle care. The tulip is clearly the main subject (about two-thirds of the picture)"),
 ("Cốc", "Vua"): (
  "the most majestic deep pink tulip wearing a golden crown, rising from a small carved stone throne that stands on a softly waving sea, "
  "a golden cup beside it, a fish leaping from the waves and a tiny sailing ship in the distance "
  "— emotional balance and calm, wise leadership. The tulip is clearly the main subject (about two-thirds of the picture)"),
 ("Gậy", "Hiệp Sĩ"): (
  "one large, tall orange gladiolus stalk is the hero of the card, filling the center of the arch and drawn as if it were a knight: "
  "it stands proud and leans forward as if charging, its long sword-shaped leaves sweeping back like a flowing cape in the wind; "
  "a small round bronze shield painted with a tiny gladiolus hangs on the stalk at leaf height, "
  "and a slim silver sword crosses in front of the stem at a dynamic angle; "
  "far behind, small and faint on the desert hills, the silhouette of a galloping horse; orange petals swirl in the wind "
  "— courage, passion and charging forward. The gladiolus must be clearly the main subject (about two-thirds of the picture), "
  "the shield and sword are smaller accessories, no person anywhere"),
}
FLOWER_EN = {"Gậy": "orange gladiolus", "Cốc": "pink tulip", "Kiếm": "red rose", "Tiền": "yellow chrysanthemum"}

out = []
out.append("""# 78 prompt cho Gemini – bộ Tarot Hoa oomaichua

## Cách dùng
Mỗi prompt đã **có sẵn câu yêu cầu dùng ảnh mẫu** ở đầu, bạn chỉ cần:
1. **Đính kèm 1 ảnh mẫu** vào khung chat Gemini:
   - **Mọi lá** (cả Ẩn chính và Ẩn phụ): đính kèm **`tarot-gemini/the fool.png`** — khung có ô số tròn trên đầu, web tự viết số vào.
2. **Copy nguyên khối prompt** của lá đó, dán vào rồi bấm vẽ.
3. Lưu ảnh vào **`D:\\oomaichua\\tarot-gemini\\`**, đặt tên tự nhiên là được (ví dụ `4 gậy.png`, `hoàng hậu cốc.png`, `the sun.png`) hoặc theo tên ghi ở mỗi mục (`la-05.png`).
4. Mẹo: trong cùng một cuộc trò chuyện Gemini, ảnh mẫu đã gửi một lần thì những lá sau chỉ cần dán prompt, không cần đính kèm lại.
5. **Nếu Gemini vẽ thiếu hoặc thừa** (hay gặp ở lá 7–10), đừng vẽ lại từ đầu, mà trả lời ngay trong cuộc trò chuyện đó:
   `I count only 7 stalks. Redraw the same card with exactly 8 separate stalks in one straight row, evenly spaced, none overlapping.`
   (đổi "stalks" thành "tulips" / "rose-swords" / "coin-flowers" theo bộ, đổi số cho đúng lá).

Đã xong: 22 lá Ẩn chính, **cả bộ Gậy** (la-22 → la-35), Át → 8 Cốc (la-36 → la-43), Át → 4 Kiếm (la-50 → la-53).
Nên làm tiếp: 9 Cốc → Vua Cốc (la-44 → la-49), 5 Kiếm → Vua Kiếm (la-54 → la-63, nhớ **la-58** 9 Kiếm), rồi bộ Tiền.

## Kiểm tra từng ảnh trước khi lưu
- **Không có chữ hay số** trên lá. Ô tên ở dưới và ô tròn ở trên phải để trống, vì web sẽ tự viết tên lá và số La Mã đúng.
- **Đếm đúng số lượng** với lá số: 2 Gậy có đúng 2 cành, 7 Cốc có đúng 7 bông…
- Lá thẳng đứng, không bị cắt mất khung.
- Ngôi sao mờ ✦ của Gemini ở góc dưới bên phải thì không sao, mình sẽ xử lý.

---
""")

n = 0
out.append("## 22 lá Ẩn chính\n")
for i, (vn, en, flower_vn, scene) in enumerate(MAJOR):
    p = f"{STYLE} This is the Major Arcana card \"{en}\" of a flower tarot deck. Main picture: {scene}. {PLAQUE} {LABEL} {NOTEXT}"
    out.append(f"### la-{n:02d}.png — {vn} ({en}) · {flower_vn}\n```\n{p}\n```\n")
    n += 1

for (svn, sen, sflower, rule, one, many, bg, emblem, numbers) in SUITS:
    out.append(f"## Bộ {svn} ({sen}) · {sflower}\n")
    for r in range(10):
        cnt = r + 1
        count_rule = (f"Count carefully: exactly {cnt} {one if cnt == 1 else many} in total — not {cnt - 1}, not {cnt + 1} — "
                      f"each one clearly separated and easy to count, no extra {many} anywhere." if cnt > 1 else
                      f"Exactly one {one}, nothing else of its kind.")
        p = (f"{STYLE} This is the \"{['Ace', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten'][r]} of {sen}\" "
             f"card of a flower tarot deck, where {rule}. Main picture: {numbers[r]}. {count_rule} Background: {bg}. {PLAQUE} {LABEL} {NOTEXT}")
        name = "Át" if r == 0 else str(cnt)
        out.append(f"### la-{n:02d}.png — {name} {svn} ({['Ace', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten'][r]} of {sen})\n```\n{p}\n```\n")
        n += 1
    for (cvn, cen, desc) in COURTS:
        special = COURT_SCENE.get((svn, cvn))
        scene = special or desc.format(flower=FLOWER_EN[svn], emblem=emblem)
        p = (f"{STYLE} This is the \"{cen} of {sen}\" court card of a flower tarot deck. Main picture: {scene}. "
             + "Only one main flower on this card. "
             + f"Background: {bg}. {PLAQUE} {LABEL} "
             + NOTEXT)
        out.append(f"### la-{n:02d}.png — {cvn} {svn} ({cen} of {sen})\n```\n{p}\n```\n")
        n += 1

assert n == 78, n
open(sys.argv[1], "w", encoding="utf-8").write("\n".join(out))
print("prompts:", n)
