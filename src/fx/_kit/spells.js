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
    ["Lightning Seal", [["Chasing Lightning", "Lôi Ấn - Cuồng Sách"], ["Lightning Fury", "Lôi Ấn - Nộ Kích"]]],
    ["Thunderclap", [["Lightning Dance", "Phích Lịch - Cuồng Vũ"]]],
    ["Violet Thunder", [["Thunder Arm", "Tịch Lôi Tử Quang - Lôi Tí"], ["Thunder Judgment", "Tịch Lôi Tử Quang - Lôi Phạt"]]]]],
  ["fire", "fire", HOA, [
    ["Fierce Fist", [["Blazing Fist", "Liệt Quyền - Oanh Thiên"], ["Fire Fissure", "Liệt Quyền - Địa Sát"]], 2]]],
  ["ice", "ice", BANG, [
    ["Creeping Ice", [["Deep Freeze", "Băng Mạn - Đống Kết"], ["Frost Field", "Băng Mạn - Bao Phủ"]]],
    ["Ice Lock", [["Bone Crushing Chains", "Băng Tỏa - Nghiền Cốt"]]],
    ["Frozen Coffin", [["Falling Ice Coffin", "Băng Phong Linh Cữu - Trụy Kích"]]]]],
  ["wind", "wind", PHONG, [
    ["Wind Track", [["Flash Step", "Phong Quỹ - Thiểm Bộ"]]],
    ["Wind Coil", [["Dragon Twister", "Phong Bàn - Long Quyển"], ["Rending Gale", "Phong Bàn - Tê Liệt"]]],
    ["Wings of Wind", [["Guardian Wings", "Phong Chi Dực - Thủ Hựu"], ["Thousand Wind Spikes", "Phong Chi Dực - Tật Ảnh Thiên Trùy"]]]]],
  ["earth", "earth", THO, [
    ["Earth Wave", [["Earth Glide", "Địa Ba - Na Di"], ["Sinkhole", "Địa Ba - Hãm Lạc"]]],
    ["Rock Barrier", [["Rock Thorns", "Nham Chướng - Lân Thạch"], ["Stone Shield", "Nham Chướng - Thạch Thuẫn"]]],
    ["Eye of the Rock Demon", [["Petrify", "Nham Ma Chi Đồng - Thạch Hóa"], ["Earth Dragon Spikes", "Nham Ma Chi Đồng - Địa Long Thứ"], ["Heavenly Sand", "Nham Ma Chi Đồng - Thiên Chi Sa"]]]]],
  ["water", "water", THUY, [
    ["Water Ward", [["Water Dispel", "Thủy Ngự - Hóa Giải"], ["Water Guard", "Thủy Ngự - Thủ Hộ"]]],
    ["Raging Waves", [["Great Wave", "Bạo Lãng - Kinh Đào"], ["Whirlpool", "Bạo Lãng - Hồng Quyển"]]],
    ["Curtain of Heaven", [["Heavenly Waterfall", "Thủy Hoa Thiên Mạc - Thiên Bộc Phủ Xung"], ["Heavenly Water Dome", "Thủy Hoa Thiên Mạc - Thiên Chi Ngự"]]]]],
  ["light", "holy", QUANG, [
    ["Radiance", [["Purifying Light", "Quang Diệu - Tịnh Hóa"], ["Blinding Light", "Quang Diệu - Thất Minh"]]],
    ["Light's Blessing", [["Wall of Light", "Quang Hựu - Họa Bích"], ["Holy Sanctuary", "Quang Hựu - Thủ Hộ"]]],
    ["Staff of Falling Light", [["Light Arrow", "Quang Lạc Mạn Trượng - Quang Thỉ"], ["Armor of Light", "Quang Lạc Mạn Trượng - Quang Lân Thánh Y"]]]]],
  ["psychic", "psychic", PSYCHIC, [
    ["Spirit Ripple", [["Calming Ripple", "Linh Dạng - An Phủ"]]],
    ["Chain of Hearts", [["Terror", "Tâm Linh Chi Liên - Khủng Cụ"], ["Fearless", "Tâm Linh Chi Liên - Vô Úy"]]],
    ["Soul Road", [["Soul Puppeteer", "Hồn Lộ - Nhiếp Phách Khống Tâm"], ["Mind Prison", "Hồn Lộ - Tâm Hỗn Tù Trận"], ["Mind Crushing Movement", "Hồn Lộ - Nghiền Tâm Tấu Chương"]]],
    ["Phantasm", [["Hallucination", "Huyễn Tượng - Tâm Linh Huyễn Giác"], ["Eternal Dream", "Huyễn Tượng - Vĩnh Hằng Huyễn Tưởng"]]]]],
  ["plant", "nature", PLANT, [
    ["Demon Vine", [["Hunting Vine", "Ma Đằng - Truy Tập"]]],
    ["Grove of Earth", [["Wild Growth", "Khôn Chi Lâm - Điên Trường"], ["Forest Bloom", "Khôn Chi Lâm - Trán Phóng"]]],
    ["Ghost Wood Hand", [["Wooden Execution", "Quỷ Mộc Thủ - Xử Hình"]]],
    ["Hundred Flowers", [["World Overgrowth", "Bách Hoa Trán Phóng - Vạn Vật Điên Trường"], ["Wood Impalement", "Bách Hoa Trán Phóng - Mộc Hình Xuyên Thứ"]]]]],
  ["healing", "heal", GRACE, [
    ["Self Mending", [["Living Skin", "Bất Dược Nhi Dũ - Sinh Cơ Hoạt Phu"], ["Swift Mending", "Bất Dược Nhi Dũ - Gia Tốc Dũ Hợp"], ["Healing Light", "Bất Dược Nhi Dũ - Trị Liệu Chi Quang"]]],
    ["Healing Spirits", [["Healing Spirit", "Trị Liệu Tinh Linh"]]],
    ["Star Seat", [["Aquarius Star Seat", "Bảo Bình Tinh Mang Tọa"]]]]],
  ["blessing", "bless", GRACE, [
    ["Medals", [["Medal of Might", "Chúc Phúc - Cường Hóa Huy Chương"]]],
    ["Prayer", [["Devout Faith", "Chúc Phúc - Thành Kính Tín Niệm"]]],
    ["Hymn", [["Hymn of Renewal", "Chúc Phúc - Khúc Phục Nguyên"]]]]],
  ["shadow", "shadow", SHADOW, [
    ["Shadow Escape", [["Shadow Walk", "Độn Ảnh - Xuyên Toa"]]],
    ["Giant Shadow Nail", [["Shadow Nail", "Cự Ảnh Đinh - Cấm Cố"], ["Shadow Thorns", "Cự Ảnh Đinh - Lê Thích"]]],
    ["Rule of Night", [["Nightfall", "Tư Dạ Thống Trị - Hắc Ám Giáng Lâm"], ["Black Maw", "Tư Dạ Thống Trị - Hắc Ma Đàm"]]],
    ["Corpse of Shadow", [["Dark Judgment", "Ảnh Chi Thi - Hắc Ám Thẩm Phán"]]]]],
  ["curse", "curse", CURSE, [
    ["Medium of Fear", [["Crushing Dread", "Khủng Cụ Chi Môi - Áp"], ["Wounding Curse", "Khủng Cụ Chi Môi - Thương"]]],
    ["Evil Spider", [["Soul Breaker", "Tà Chu Chi Hãm - Diệt Hồn"]]],
    ["Ghostly Torment", [["Rending Curse", "Quỷ Hình - Xa Liệt"], ["Thousand Cuts Curse", "Quỷ Hình - Lăng Trì"]]],
    ["Grudge", [["Myriad Grudges", "Chú Oán - Vạn Niệm Oán"], ["Rotting Curse", "Chú Oán - Hủ Lạn Nguyền Rủa"], ["Underworld Curse", "Chú Oán - Minh Chú"]]]]],
  ["undead", "undead", UNDEAD, [
    ["Undead", [["Raise Undead", "Vong Linh Sinh Thành"], ["Bone Construct", "Nhục Thể Cấu Tạo"], ["Undead Realm", "Vong Linh Không Gian"], ["Soul Calling", "Chiêu Hồn Thuật"], ["Undead Assassin", "Vong Linh Sát Thủ"]]],
    ["Realm of the Dead", [["Netherworld Gate", "Vong Giới - Minh Giới Vong Linh"]], 3],
    ["Calamity of the Dead", [["Spirit Convergence", "Vong Tai - Tụ Linh Vu Thuật"]]]]],
  ["poison", "poison", POISON, [
    ["Venom Marrow", [["Venom Fang", "Độc Tủy - Độc Nha"], ["Toxic Breath", "Độc Tủy - Thổ Nạp"], ["Venom Refining", "Độc Tủy - Luyện Hóa"]]],
    ["Venom Pit", [["Venom Bomb", "Độc Huyệt - Tự Bạo Độc"]]],
    ["Venom Change", [["Venom Transformation", "Độc Biến - Độc Hóa"]]]]],
  ["demon", "demon", DEMON, [
    ["Demon", [["Demonization", "Ác Ma Hóa"], ["Demon Power", "Ác Ma Chi Lực"], ["Demon Blood", "Ác Ma Chi Huyết"], ["Demon Form", "Ác Ma Biến Thân"]], 3]]],
  ["summoning", "summon", SUMMON, [
    ["Summoning", [["Dimensional Summoning", "Thứ Nguyên Triệu Hoán"], ["Contract Summoning", "Khế Ước Triệu Hoán"]]],
    ["Beast Tide", [["Beast Tide", "Triệu Hoán Thú Triều"]]],
    ["Ancient Gates", [["Spirit Tower", "Thiên Tộc Tinh Linh Tháp"], ["Valley of Dragons", "Vạn Long Cốc"], ["Beast Tombs", "Vong Quốc Thú Trủng"]]]]],
  ["space", "space", SPACE, [
    ["Mind Control", [["Void Claw", "Niệm Khống - Hư Trảo"]]],
    ["Rhythm of Space", [["Spatial Blade", "Không Gian Luật Động - Kiếm Ngân"], ["Instant Shift", "Thuấn Tức Di Động"]]],
    ["Ruler of Space", [["Giants Tread", "Cự Nhân Chi Đạp"], ["Space Barrier", "Không Gian Chi Tường"], ["Space Prison", "Tù Chi Không Gian"], ["Mind Cannon", "Ý Niệm Trọng Pháo"]]]]],
  ["sound", "sound", SOUND, [
    ["Killing Music", [["Sonic String", "Sát Nhạc - Huyền"], ["Sonic Blast", "Sát Nhạc - Bạo"]]],
    ["Sound String", [["Piercing Note", "Âm Huyền - Sát"], ["Jamming Wave", "Âm Huyền - Nhiễu"], ["Echo Sounding", "Âm Huyền - Thám"], ["Sound Bow", "Âm Sát - Cung"]]],
    ["Song of Souls", [["Severing Requiem", "Hồn Khúc - Đoạn Táng Khúc"], ["Bewitching Song", "Hồn Khúc - Lộng Hồn Khúc"]]]]],
  ["chaos", "chaos", CHAOS, [
    ["Change of Order", [["Bent Trajectory", "Thứ Tự Chi Biến - Quỹ Thiết"], ["Traceless Blade", "Vô Ngân Nhận"], ["Imprint Seal", "Thác Ấn Chi Chương"]]],
    ["Chaos", [["Chaos Vortex", "Hỗn Độn Tuyền Qua"], ["Chaos Cleave", "Hỗn Độn Liệt Trảm"], ["Eye of Imitation", "Thác Ấn Chi Nhãn"]]],
    ["Broken Order", [["Chaos Gate", "Hỗn Độn Chi Môn"], ["Chaos Rift", "Hỗn Độn Liệt Ngân"]]]]],
  ["time", "time", TIME, [
    ["Flow of Time", [["Time Haste", "Thời Lưu - Gia Tốc"], ["Time Slow", "Thời Lưu - Trì Hoãn"]]],
    ["Turning Back", [["Rewind", "Nghịch Lưu - Hồi Tố"]]],
    ["Hourglass", [["Sands of Time", "Sa Lậu - Tuế Nguyệt Chi Sa"], ["Hourglass Prison", "Sa Lậu - Thời Ngục"]]],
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
