// Blows and blooms several recipes share. Each stands for all its layers starting at one moment.
export const MACROS = {
  // what a body feels
  flesh: "thump=.25 f:95 d:.05; struck*.5 mat:boulder f:190 ring:.4 hard:.4; squelch=.12*.25 f:700; cloth=.12*.3",
  cut: "swing=.16*.5 f:3000 peak:.12; struck*.35 mat:blade f:1900 ring:.35; thump=.2*.7 f:110 d:.04; squelch=.14*.45 f:900",
  clash: "struck=.9 mat:blade f:1500 ring:.3 hard:1; struck@.012=.8*.7 mat:blade f:2130 ring:.26 hard:1; struck*.6 mat:plate f:410 ring:.4; crack=.08*.5 n:3 spread:.02",
  // elements landing
  fireblast: "boom=1.5 dirt:.4; ignite=.9*.8 size:1.5; flame@.05=1.1*.55 size:1.7 a:.05 r:.95; crackle@.2=1*.25 rate:22 r:.7",
  firelick: "ignite=.5*.9 size:.7; flame=.6*.6 size:1 a:.03 r:.5",
  iceburst: "shatter=1.1 mat:ice n:46; shatter=1.2*.6 mat:glass n:26 spread:.45; crack=.3*.8 mat:ice; thump=.35*.7 f:80; boom=.8*.35 bright:.7 dirt:0; sparkle@.12=.9*.14 f:3136 rate:22 soft:.2",
  icehit: "crack=.25*.9 mat:ice n:4; struck=.6*.5 mat:glass f:2300; thump=.22*.5 f:115; shatter@.02=.5*.4 mat:ice n:14",
  strike: "bolt=1.6; zap@.03=.5*.45 r:.45 snaps:50",
  spark: "zap=.22*.8 snaps:60 r:.18; crack=.1*.6 n:3 spread:.03",
  rockhit: "boom=1.1*.8 bright:.55 dirt:.6; crack=.4*.8 mat:stone n:7; struck=.5*.6 mat:boulder; debris@.06=1*.5 mat:stone rate:30",
  erupt: "crack=.35*.8 mat:stone n:8 spread:.2; crumble=.55*.7 r:.45; thump=.35*.8 f:62; debris@.12=.7*.35",
  waterhit: "splash=1.1 size:1.7; boom=.8*.35 bright:.35 dirt:0; stream@.05=.9*.35 r:.8 size:1.2",
  venompop: "squelch=.4*.9 f:360 wet:1.6 r:.3; splash=.6*.6 size:1; thump=.25*.6 f:85; sizzle@.06=.9*.35 r:.8",
  holyhit: "bell=2.4*.55 f:523.25; choir=1.6*.65 f:261.63 a:.02 rel:1.3; boom=1*.4 bright:.5 dirt:0; sparkle@.05=1.2*.25 f:2093 rate:22; whoosh=.5*.3 f:4200 peak:.1",
  darkhit: "boom=1.4*.9 bright:.35 dirt:0; dread=1.3*.6 f:49 a:.01; whisper@.05=.9*.3 r:.7; whoosh@0=.45*.4 f:500 peak:.12",
  arcanehit: "boom=.9*.5 bright:.7 dirt:0; shatter=1*.6 mat:crystal n:22 spread:.5; warp=.5*.45 f:1400 to:180; sparkle@.06=1*.3 f:1864.66 scale:lydian rate:20",
  spacehit: "boom=1.5*.8 bright:.4 dirt:0; warp=.8*.6 f:900 to:60 ratio:2.7 depth:6; shatter@.02=.9*.35 mat:crystal n:16; portal=.9*.3 f:73 r:.8",
  timehit: "bell=2.2*.7 f:392; ratchet=.4*.3 rate:40 up:.3; shatter@.02=.9*.35 mat:glass n:16; boom=.9*.35 bright:.5 dirt:0",
  timbers: "crack=.35*.9 mat:wood n:7 spread:.12; struck=.4*.6 mat:hollow f:120; thump=.3*.7 f:75; rustle@.03=.6*.3 r:.5",
  bloom: "arp=1.2*.6 f:523.25 notes:0/4/7/11/14 gap:.05 voice:chime ring:1; pad=1.5*.5 f:261.63 chord:0/4/7/14; sparkle@.08=1.2*.3 f:2093 rate:18; rustle=.5*.2 r:.4",
  heal: "arp=1.3*.6 f:587.33 notes:0/4/7/12/16 gap:.07 voice:harp ring:1.1; choir=1.4*.4 f:293.66 chord:0/7/12 vowel:u a:.12 rel:1; sparkle@.1=1.3*.32 f:2349 rate:16; drip@.05,.21,.36*.25 f:1174",
  sonic: "boom=.9*.6 bright:.5 dirt:0; whoosh=.4*.5 f:700 peak:.1; tone=.7*.5 f:196 h:1/.6/.5/.3 d:.2",
  galeburst: "whoosh=.6 f:900 peak:.12 body:.9 air:.6; wind=.9*.6 f:620 gust:.8 r:.8; thump=.3*.45 f:72; rustle=.7*.3 r:.6",
};
Object.assign(MACROS, {
  // small sounds made of others
  growlbelly: "growl=.5*.8 size:1.5 f:70 lp:500; bubbles=.5*.6 lo:90 hi:260 rate:20",
  cheer: "grunt=.32*1 f:270 size:.9 up:1; grunt@.06=.3*.4 f:340 size:.85 up:1",
  yawn: "moan=.85*.7 f:235 size:1; air@.1=.8*.5 f:900 a:.3 r:.4",
  sob: "moan=.3*.6 f:330 size:.8; moan@.36=.3*.7 f:310 size:.8; moan@.7=.4*.7 f:280 size:.8; air@.3=.1*.3 f:1900",
  crickets: "cricket*1; cricket*.6 f:4100 off:.37",
  frogs: "croak@.3=.75*.8 f:560; croak@1.6=.4*.5 f:720 n:1; croak@2.6=.75*.7 f:480",
  murmur: "babble*1; babble*.8 f:150; babble*.7 f:210",
  horn: "brass*1",
  saw: "sawing*1 a:.05 r:.08",
  suckpop: "drip*1 f:760; air=.05*.3 f:1500",
  milk: "steam=.2*.8 f:2600 a:.02 r:.1; struck*.4=.2 mat:plate f:560 ring:.2",
  snip: "scrape=.09*.7 mat:blade f:2400; struck@.08*.8=.2 mat:blade f:2700 ring:.2",
});
