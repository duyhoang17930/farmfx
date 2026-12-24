// The spells of the element schools: a school has branches, a branch a few spells, growing from a jab to an ultimate.
// Every branch has its own look within its element. The painters live in spells/<element>.js; this file names them.
import { ramp } from "../../core/index.js";
import { ELEMENTS, effectOf } from "./skill-art.js";
import { BANG } from "./spells/bang.js";
import { HOA } from "./spells/hoa.js";
import { LOI } from "./spells/loi.js";
import { PHONG } from "./spells/phong.js";
import { QUANG } from "./spells/quang.js";
import { THO } from "./spells/tho.js";
import { THUY } from "./spells/thuy.js";
import { PSYCHIC } from "./spells/psychic.js";
import { PLANT } from "./spells/plant.js";
import { GRACE } from "./spells/grace.js";
import { SHADOW } from "./spells/shadow.js";
import { DEMON } from "./spells/demon.js";
import { CURSE } from "./spells/curse.js";
import { UNDEAD } from "./spells/undead.js";
import { POISON } from "./spells/poison.js";
import { SUMMON } from "./spells/summon.js";
import { SPACE } from "./spells/space.js";
import { SOUND } from "./spells/sound.js";
import { CHAOS } from "./spells/chaos.js";
import { TIME } from "./spells/time.js";

/** [school, ramp, painters, [[branch, [[spell, the name it was asked for by], ...], tier (or its place in the list)], ...]] */
export const SCHOOLS = [
  ["lightning", "storm", LOI, [
    ["Lightning Seal", [["Thunder Python", "Lôi Ấn - Mãng Ngân"], ["Chasing Lightning", "Lôi Ấn - Cuồng Sách"], ["Lightning Fury", "Lôi Ấn - Nộ Kích"]]],
    ["Thunderclap", [["Heaven Bolt", "Phích Lịch - Oanh Đỉnh"], ["Yaksha Thunder", "Phích Lịch - Dạ Xoa"], ["Lightning Dance", "Phích Lịch - Cuồng Vũ"]]],
    ["Violet Thunder", [["Thunder Arm", "Tịch Lôi Tử Quang - Lôi Tí"], ["Thunder Burst", "Tịch Lôi Tử Quang - Lôi Bạo"], ["Thunder Judgment", "Tịch Lôi Tử Quang - Lôi Phạt"]]]]],
  ["fire", "fire", HOA, [
    ["Burning Will", [["Searing Flame", "Hỏa Tư - Chước Thiêu"], ["Bone Burner", "Hỏa Tư - Phần Cốt"], ["Flame Burst", "Hỏa Tư - Bạo Liệt"]]],
    ["Fierce Fist", [["Blazing Fist", "Liệt Quyền - Oanh Thiên"], ["Fire Fissure", "Liệt Quyền - Địa Sát"], ["Nine Palace Fire", "Liệt Quyền - Cửu Cung"]]],
    ["Heavenfire Funeral", [["Flame Rain", "Thiên Diễm Táng Lễ - Diễm Vũ"], ["Hellfire Meteor", "Thiên Diễm Táng Lễ - Địa Ngục Hỏa Thạch"], ["Thousand Petal Blaze", "Thiên Diễm Táng Lễ - Thiên Biện Diễm Hoa"]]]]],
  ["ice", "ice", BANG, [
    ["Creeping Ice", [["Deep Freeze", "Băng Mạn - Đống Kết"], ["Ice Shell", "Băng Mạn - Ngưng Kết"], ["Frost Field", "Băng Mạn - Bao Phủ"]]],
    ["Ice Lock", [["Ice Chains", "Băng Tỏa - Băng Liên"], ["Bone Crushing Chains", "Băng Tỏa - Nghiền Cốt"], ["Piercing Icicle", "Băng Tỏa - Thứ Xuyên"]]],
    ["Frozen Coffin", [["Falling Ice Coffin", "Băng Phong Linh Cữu - Trụy Kích"], ["Ice Coffin", "Băng Phong Linh Cữu - Phong Cữu"], ["Frozen Seal", "Băng Phong Linh Cữu - Trấn Linh"]]]]],
  ["wind", "wind", PHONG, [
    ["Wind Track", [["Swift Wind", "Phong Quỹ - Tật Hành"], ["Flash Step", "Phong Quỹ - Thiểm Bộ"], ["Drifting Shadow", "Phong Quỹ - Phiêu Ảnh"]]],
    ["Wind Coil", [["Dragon Twister", "Phong Bàn - Long Quyển"], ["Wind Net", "Phong Bàn - Thiên La"], ["Rending Gale", "Phong Bàn - Tê Liệt"]]],
    ["Wings of Wind", [["Soaring Wings", "Phong Chi Dực - Phi Hành"], ["Guardian Wings", "Phong Chi Dực - Thủ Hựu"], ["Thousand Wind Spikes", "Phong Chi Dực - Tật Ảnh Thiên Trùy"]]]]],
  ["earth", "earth", THO, [
    ["Earth Wave", [["Earth Glide", "Địa Ba - Na Di"], ["Gripping Mire", "Địa Ba - Trì Hoãn"], ["Sinkhole", "Địa Ba - Hãm Lạc"]]],
    ["Rock Barrier", [["Rock Thorns", "Nham Chướng - Lân Thạch"], ["Great Stone Wall", "Nham Chướng - Sơn Bình"], ["Stone Shield", "Nham Chướng - Thạch Thuẫn"]]],
    ["Eye of the Rock Demon", [["Petrify", "Nham Ma Chi Đồng - Thạch Hóa"], ["Earth Dragon Spikes", "Nham Ma Chi Đồng - Địa Long Thứ"], ["Heavenly Sand", "Nham Ma Chi Đồng - Thiên Chi Sa"]]]]],
  ["water", "water", THUY, [
    ["Water Ward", [["Water Dispel", "Thủy Ngự - Hóa Giải"], ["Water Guard", "Thủy Ngự - Thủ Hộ"], ["Water Cycle", "Thủy Ngự - Tuần Hoàn"]]],
    ["Raging Waves", [["Repelling Wave", "Bạo Lãng - Khu Trục"], ["Great Wave", "Bạo Lãng - Kinh Đào"], ["Whirlpool", "Bạo Lãng - Hồng Quyển"]]],
    ["Curtain of Heaven", [["Water Curtain", "Thủy Hoa Thiên Mạc - Thủ Hộ"], ["Heavenly Waterfall", "Thủy Hoa Thiên Mạc - Thiên Bộc Phủ Xung"], ["Heavenly Water Dome", "Thủy Hoa Thiên Mạc - Thiên Chi Ngự"]]]]],
  ["light", "holy", QUANG, [
    ["Radiance", [["Purifying Light", "Quang Diệu - Tịnh Hóa"], ["Dazzling Flash", "Quang Diệu - Thiểm Thước"], ["Blinding Light", "Quang Diệu - Thất Minh"]]],
    ["Light's Blessing", [["Holy Shield", "Quang Hựu - Thánh Thuẫn"], ["Wall of Light", "Quang Hựu - Họa Bích"], ["Holy Sanctuary", "Quang Hựu - Thủ Hộ"]]],
    ["Staff of Falling Light", [["Light Arrow", "Quang Lạc Mạn Trượng - Quang Thỉ"], ["Holy Rampart", "Quang Lạc Mạn Trượng - Thánh Tường"], ["Armor of Light", "Quang Lạc Mạn Trượng - Quang Lân Thánh Y"]]]]],
  ["psychic", "psychic", PSYCHIC, [
    ["Spirit Ripple", [["Calming Ripple", "Linh Dạng - An Phủ"], ["Mind Wall", "Linh Dạng - Tâm Linh Chi Tường"], ["Melancholy", "Linh Dạng - Uất Muộn"]]],
    ["Chain of Hearts", [["Terror", "Tâm Linh Chi Liên - Khủng Cụ"], ["Agitation", "Tâm Linh Chi Liên - Táo Động"], ["Fearless", "Tâm Linh Chi Liên - Vô Úy"]]],
    ["Soul Road", [["Soul Puppeteer", "Hồn Lộ - Nhiếp Phách Khống Tâm"], ["Mind Prison", "Hồn Lộ - Tâm Hỗn Tù Trận"], ["Mind Crushing Movement", "Hồn Lộ - Nghiền Tâm Tấu Chương"]]],
    ["Phantasm", [["Hallucination", "Huyễn Tượng - Tâm Linh Huyễn Giác"], ["Phantom Lurkers", "Huyễn Tượng - Tiềm Huyễn Ma Ảnh"], ["Eternal Dream", "Huyễn Tượng - Vĩnh Hằng Huyễn Tưởng"]]]]],
  ["plant", "nature", PLANT, [
    ["Demon Vine", [["Vine Growth", "Ma Đằng - Sinh Trưởng"], ["Hunting Vine", "Ma Đằng - Truy Tập"], ["Binding Vines", "Ma Đằng - Trói Buộc"]]],
    ["Grove of Earth", [["Forest Prison", "Khôn Chi Lâm - Tù Lao"], ["Wild Growth", "Khôn Chi Lâm - Điên Trường"], ["Forest Bloom", "Khôn Chi Lâm - Trán Phóng"]]],
    ["Ghost Wood Hand", [["Wooden Grasp", "Quỷ Mộc Thủ - Ác Sát"], ["Root Cage", "Quỷ Mộc Thủ - Cấm Cố"], ["Wooden Execution", "Quỷ Mộc Thủ - Xử Hình"]]],
    ["Hundred Flowers", [["World Overgrowth", "Bách Hoa Trán Phóng - Vạn Vật Điên Trường"], ["Wood Impalement", "Bách Hoa Trán Phóng - Mộc Hình Xuyên Thứ"], ["Blossom Swap", "Bách Hoa Trán Phóng - Di Hoa Tiếp Mộc"]]]]],
  ["healing", "heal", GRACE, [
    ["Self Mending", [["Living Skin", "Bất Dược Nhi Dũ - Sinh Cơ Hoạt Phu"], ["Swift Mending", "Bất Dược Nhi Dũ - Gia Tốc Dũ Hợp"], ["Healing Light", "Bất Dược Nhi Dũ - Trị Liệu Chi Quang"]]],
    ["Healing Spirits", [["Healing Spirit", "Trị Liệu Tinh Linh"]]], ["Star Seat", [["Aquarius Star Seat", "Bảo Bình Tinh Mang Tọa"]]]]],
  ["blessing", "bless", GRACE, [
    ["Medals", [["Medal of Might", "Chúc Phúc - Cường Hóa Huy Chương"], ["Medal of Holy Song", "Chúc Phúc - Thánh Âm Huy Chương"], ["Medal of Spirit", "Chúc Phúc - Linh Lực Huy Chương"]]],
    ["Prayer", [["Devout Faith", "Chúc Phúc - Thành Kính Tín Niệm"]]], ["Hymn", [["Hymn of Renewal", "Chúc Phúc - Khúc Phục Nguyên"]]]]],
  ["shadow", "shadow", SHADOW, [
    ["Shadow Escape", [["Shadow Walk", "Độn Ảnh - Xuyên Toa"], ["Shadow Form", "Độn Ảnh - Hư Hóa"], ["Flying Shadow", "Độn Ảnh - Phi Ảnh"]]],
    ["Giant Shadow Nail", [["Shadow Nail", "Cự Ảnh Đinh - Cấm Cố"], ["Twin Shadow Nails", "Cự Ảnh Đinh - Song Tử"], ["Shadow Thorns", "Cự Ảnh Đinh - Lê Thích"]]],
    ["Rule of Night", [["Nightfall", "Tư Dạ Thống Trị - Hắc Ám Giáng Lâm"], ["Black Maw", "Tư Dạ Thống Trị - Hắc Ma Đàm"], ["Lost in Black Fog", "Tư Dạ Thống Trị - Mê Thất Hắc Vụ"]]],
    ["Corpse of Shadow", [["Umbral Field", "Ảnh Chi Thi - Hư Ám Hình Trường"], ["Shapeshifting Shadow", "Ảnh Chi Thi - Thiên Biến Vạn Hóa"], ["Dark Judgment", "Ảnh Chi Thi - Hắc Ám Thẩm Phán"]]]]],
  ["curse", "curse", CURSE, [
    ["Medium of Fear", [["Chilling Curse", "Khủng Cụ Chi Môi - Hàn"], ["Crushing Dread", "Khủng Cụ Chi Môi - Áp"], ["Wounding Curse", "Khủng Cụ Chi Môi - Thương"]]],
    ["Evil Spider", [["Soul Spider", "Tà Chu Chi Hãm - Hồn Chu"], ["Far Reaching Curse", "Tà Chu Chi Hãm - Thiên Nhai"], ["Soul Breaker", "Tà Chu Chi Hãm - Diệt Hồn"]]],
    ["Ghostly Torment", [["Rending Curse", "Quỷ Hình - Xa Liệt"], ["Husk Curse", "Quỷ Hình - Bác Bì"], ["Thousand Cuts Curse", "Quỷ Hình - Lăng Trì"]]],
    ["Grudge", [["Myriad Grudges", "Chú Oán - Vạn Niệm Oán"], ["Rotting Curse", "Chú Oán - Hủ Lạn Nguyền Rủa"], ["Underworld Curse", "Chú Oán - Minh Chú"]]]]],
  ["undead", "undead", UNDEAD, [
    ["Undead", [["Raise Undead", "Vong Linh Sinh Thành"], ["Bone Construct", "Nhục Thể Cấu Tạo"], ["Undead Realm", "Vong Linh Không Gian"], ["Soul Calling", "Chiêu Hồn Thuật"], ["Bodiless Spirit", "Vô Thể Chi Linh"], ["Undead Assassin", "Vong Linh Sát Thủ"]]],
    ["Realm of the Dead", [["Netherworld Gate", "Vong Giới - Minh Giới Vong Linh"]], 3], ["Calamity of the Dead", [["Spirit Convergence", "Vong Tai - Tụ Linh Vu Thuật"]], 3]]],
  ["poison", "poison", POISON, [
    ["Venom Marrow", [["Venom Fang", "Độc Tủy - Độc Nha"], ["Toxic Breath", "Độc Tủy - Thổ Nạp"], ["Venom Refining", "Độc Tủy - Luyện Hóa"]]],
    ["Venom Pit", [["Venom Bomb", "Độc Huyệt - Tự Bạo Độc"], ["Spreading Infection", "Độc Huyệt - Phiếm Phát Cảm Nhiễm"], ["Parasite Venom", "Độc Huyệt - Ký Sinh Độc"]]],
    ["Venom Change", [["Venom Transformation", "Độc Biến - Độc Hóa"], ["Toxin Detonation", "Độc Biến - Độc Bạo"]]]]],
  ["demon", "demon", DEMON, [
    ["Demon", [["Demonization", "Ác Ma Hóa"], ["Demon Power", "Ác Ma Chi Lực"], ["Demon Blood", "Ác Ma Chi Huyết"], ["Demon Form", "Ác Ma Biến Thân"]], 3]]],
  ["summoning", "summon", SUMMON, [
    ["Summoning", [["Dimensional Summoning", "Thứ Nguyên Triệu Hoán"], ["Contract Summoning", "Khế Ước Triệu Hoán"]]], ["Beast Tide", [["Beast Tide", "Triệu Hoán Thú Triều"]]],
    ["Ancient Gates", [["Spirit Tower", "Thiên Tộc Tinh Linh Tháp"], ["Valley of Dragons", "Vạn Long Cốc"], ["Beast Tombs", "Vong Quốc Thú Trủng"]]]]],
  ["space", "space", SPACE, [
    ["Mind Control", [["Void Claw", "Niệm Khống - Hư Trảo"], ["Repulsion", "Niệm Khống - Thoái Tán"]]],
    ["Rhythm of Space", [["Space Compression", "Không Gian Luật Động - Áp Súc"], ["Time Lag", "Không Gian Luật Động - Thời Trệ"], ["Spatial Scar", "Không Gian Luật Động - Liệt Ngân"], ["Gravity Well", "Không Gian Luật Động - Trọng Lực"], ["Spatial Blade", "Không Gian Luật Động - Kiếm Ngân"], ["Instant Shift", "Thuấn Tức Di Động"]]],
    ["Ruler of Space", [["Giants Tread", "Cự Nhân Chi Đạp"], ["Space Compass", "Không Gian La Bàn - Tử Trục"], ["Void Rampart", "Hư Không Thành Tường"], ["Space Barrier", "Không Gian Chi Tường"], ["Space Prison", "Tù Chi Không Gian"], ["Mind Cannon", "Ý Niệm Trọng Pháo"]]]]],
  ["sound", "sound", SOUND, [
    ["Killing Music", [["Sonic String", "Sát Nhạc - Huyền"], ["Sonic Blast", "Sát Nhạc - Bạo"]]],
    ["Sound String", [["Piercing Note", "Âm Huyền - Sát"], ["Jamming Wave", "Âm Huyền - Nhiễu"], ["Echo Sounding", "Âm Huyền - Thám"], ["Sound Bow", "Âm Sát - Cung"]]],
    ["Song of Souls", [["Severing Requiem", "Hồn Khúc - Đoạn Táng Khúc"], ["Bewitching Song", "Hồn Khúc - Lộng Hồn Khúc"], ["Soothing Song", "Hồn Khúc - An Hồn Khúc"]]]]],
  ["chaos", "chaos", CHAOS, [
    ["Change of Order", [["Bent Trajectory", "Thứ Tự Chi Biến - Quỹ Thiết"], ["Traceless Blade", "Vô Ngân Nhận"], ["Imprint Seal", "Thác Ấn Chi Chương"]]],
    ["Chaos", [["Chaos Vortex", "Hỗn Độn Tuyền Qua"], ["Chaos Twist", "Hỗn Độn Nữu Chuyển"], ["Chaos Cleave", "Hỗn Độn Liệt Trảm"], ["Eye of Imitation", "Thác Ấn Chi Nhãn"]]],
    ["Broken Order", [["Chaos Gate", "Hỗn Độn Chi Môn"], ["Chaos Rift", "Hỗn Độn Liệt Ngân"]]]]],
  ["time", "time", TIME, [
    ["Flow of Time", [["Time Haste", "Thời Lưu - Gia Tốc"], ["Time Slow", "Thời Lưu - Trì Hoãn"], ["Time Freeze", "Thời Lưu - Đình Chỉ"]]],
    ["Turning Back", [["Rewind", "Nghịch Lưu - Hồi Tố"], ["Mending Hours", "Nghịch Lưu - Phục Nguyên"], ["Time Loop", "Nghịch Lưu - Luân Hồi"]]],
    ["Hourglass", [["Sands of Time", "Sa Lậu - Tuế Nguyệt Chi Sa"], ["Hourglass Prison", "Sa Lậu - Thời Ngục"], ["Withering Age", "Sa Lậu - Khô Vinh"]]],
    ["Ruler of Hours", [["Future Sight", "Thời Chủ - Dự Kiến"], ["Tolling Clock Tower", "Thời Chủ - Chung Lâu"], ["Chrono Collapse", "Thời Chủ - Thời Quang Băng Hoại"]]]]],
];
const slug = (s) => s.toLowerCase().replace(/'/g, "").replace(/ /g, "-");
/** id: { name, school, branch, vi: the name it was asked for by, tier 1..4, ...painter entry }. */
export const SPELLS = {};
for (const [school, el, painters, branches] of SCHOOLS) branches.forEach(([branch, spells, tier], b) => spells.forEach(([name, vi]) => {
  const id = slug(name); if (painters[id]) SPELLS[id] = { ...painters[id], el, name: name.toLowerCase(), school, branch, vi, tier: tier ?? b + 1 };
}));
export const spellRamp = (id) => ramp(SPELLS[id].pal ?? ELEMENTS[SPELLS[id].el]);
/** The cast effect of a spell: combat/<id>. */
export function spellEffect(id) {
  const S = SPELLS[id];
  return effectOf({ ...S, desc: `${S.desc} Tier ${S.tier} ${S.school}, ${S.branch}.` }, S.name, ["spell", S.school, slug(S.branch), S.aim]);
}
