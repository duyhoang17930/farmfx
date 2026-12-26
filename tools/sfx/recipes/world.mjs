// Everything that is not a spell or a creature. Groups marked "timed" in build.mjs take their length and cues from
// the asset of the same name; the rest carry their own: dur, loop, var (takes to pick from).

export const FX = `
achievement-unlock: arp@.04*.8 f:523.25 notes:0/4/7/12 gap:.075 voice:chime ring:.9; arp@.04*.4 f:261.63 notes:0/4/7/12 gap:.075 voice:harp; bell@.34=1.6*.6 f:1046.5; choir@.3=1.1*.35 f:523.25 chord:0/4/7 a:.05; sparkle@.4=1*.3 f:2093 rate:18 | wet:.35 t60:1.6
animal-feed: grains@.05=.45*.7 rate:700 f:1700; grains@.3=.4*.5 rate:600 f:1500; chew@.5=.6*.6; struck@.03*.3 mat:hollow f:260
animal-heart: harp@.08*.6 f:659.26 exact:1; harp@.2*.7 f:830.61 exact:1; harp@.33*.7 f:987.77 exact:1; pad@.05=1*.35 f:329.63 chord:0/4/7; sparkle@.3=.6*.15 f:2637 | wet:.3 t60:1.2
animal-product-drop: blip@.02=.09*.4 f:500 to:900; struck@.4*.6 mat:wood f:330; struck@.67*.35 mat:wood f:360; struck@.8*.2 mat:wood f:380; chime@.42*.3 f:1318
blueprint-unlock: paper@.02=.4*.7; paper@.25=.25*.4; arp@.36*.7 f:440 notes:0/5/7/12 gap:.07 voice:harp; chime@.6*.4 f:1760; sparkle@.5=.6*.2 | wet:.25 t60:1.2
buff-activate: charge@0=.3*.35 f:220 wave:tri; arp@.26*.7 f:440 notes:0/7/12/19 gap:.05 voice:chime ring:.7; whoosh@.05=.5*.5 f:1500 peak:.55; pad@.28=.8*.4 f:220 chord:0/7/12; sparkle@.35=.7*.25 | wet:.3 t60:1.3
buff-expire: arp@.2*.6 f:880 notes:0/-5/-8/-12 gap:.1 voice:chime ring:.6; whoosh@.2=.6*.35 f:900 peak:.2; tone@.55=.4*.3 f:330 to:220 wave:tri | wet:.3 t60:1.3
build-complete: struck@.03*.8 mat:hollow f:150; thump@.03*.8 f:80; struck@.1*.5 mat:wood f:260; arp@.3*.7 f:392 notes:0/4/7/12 gap:.07 voice:harp; bell@.52=1.3*.4 f:1568; rustle@.05=.4*.2; sparkle@.5=.6*.2 | wet:.2 t60:1.1
build-footprint: blip=.08*.6 f:740
build-placement: whoosh@0=.1*.3 f:700 peak:.9; struck@.1*.9 mat:hollow f:130 hard:.9; thump@.1*1 f:70; struck@.16*.5 mat:wood f:240; grains@.12=.35*.4 rate:600 f:1300; debris@.2=.4*.2 mat:wood
build-preview: pad*.3 f:293.66 chord:0/7; blip@.1,.24*.5=.08 f:987.77; blip@1.1,1.24*.5=.08 f:1318.5; ratchet@.55=.3*.12 rate:16 mat:wood f:700
building-demolish: crack@.02*.8 mat:wood n:9; boom@.03=1.1*.8 bright:.5; timbers@.08*.9; crumble@.05=.9*.7 r:.5; debris@.2=.9*.6 mat:wood rate:30; debris@.25=.8*.5
building-upgrade: struck@.04,.15*.7 mat:anvil f:1500; struck@.1*.5 mat:wood f:240; arp@.3*.75 f:440 notes:0/4/7/11/14 gap:.065 voice:harp; bell@.6=1.3*.45 f:1760; sparkle@.55=.6*.25; thump@.04*.6 f:80 | wet:.25 t60:1.2
chopping-impact: struck@.02*1 mat:wood f:330 hard:.6 lp:3000; thump@.02*.35 f:120 d:.012; crack@.02=.1*.5 mat:wood n:3 spread:.025 lp:1800; debris@.08=.25*.07 mat:wood rate:30; rustle@.04=.2*.05
coin-burst: coins@.02*1 n:12 spread:.5; whoosh@0=.2*.25 f:2300; chime@.05*.3 f:2093; coins@.45*.5 n:6
coin-collect: coins@.05,.35*.5 n:2 spread:.1; struck@.72=.35*.6 mat:coin f:3520 exact:1; struck@.79=.5*.8 mat:coin f:4699 exact:1; tone@.72=.07*.25 f:987.77 wave:tri; tone@.79=.3*.3 f:1318.5 wave:tri
coin-drop: struck@.02*.4 mat:coin; struck@.4*1 mat:coin; struck@.67*.65 mat:coin f:4100; struck@.8*.45 mat:coin f:4250; struck@.88,.93,.965,.99*.25 mat:coin f:4300
confetti: crack@.04=.12*.8 mat:wood f:700 n:2 spread:.01; boom@.04=.4*.5 dirt:0 bright:1; whistle@.05=.4*.25 f:900 to:2400; rustle@.1=1*.4 rate:600 r:.6; sparkle@.15=.9*.3 rate:14; arp@.2*.4 f:523.25 notes:0/4/7/12 gap:.06
construction-dust: thump@.05*.6 f:80; steam@.03=.8*.5 f:1100 r:.6; grains@.05=.6*.5 rate:900 f:1500 r:.4; struck@.05,.3*.4 mat:wood f:220
crafting-complete: struck@.02*.7 mat:anvil f:1750; arp@.08*.8 f:523.25 notes:0/4/7/12 gap:.07 voice:chime ring:.8; harp@.32*.5 f:1046.5; sparkle@.35=.7*.25 | wet:.25 t60:1.2
crafting-progress: struck@.03,.53,1.03,1.53*.6=.3 mat:wood f:260; struck@.3,.8,1.3,1.8*.35=.3 mat:metal f:1100 ring:.3; scrape@.6=.3*.25 mat:wood f:500; scrape@1.6=.3*.25 mat:wood f:520; ratchet@1.1=.3*.2 rate:18
crafting-start: struck@.03*.6 mat:wood f:240; struck@.23*.5 mat:metal f:980 ring:.4; ratchet@.35=.4*.35 rate:16; struck@.8*.7 mat:anvil f:1500; scrape@.5=.25*.25 mat:wood f:460
crop-growth: rustle@.08=.8*.5 rate:700; creak@.1=.5*.3 f:620 rate:40 up:2; drip@.12*.5 f:523; drip@.32*.55 f:659; drip@.5*.6 f:880; harp@.4*.4 f:1046; sparkle@.45=.6*.2 | wet:.2
crop-harvest: rustle@.02=.3*.8 rate:1600; crack@.08=.12*.6 mat:wood f:600 n:3 spread:.03; drip@.12*.6 f:480; whoosh@.12=.3*.3 f:1500; struck@.42*.4 mat:wood f:300; harp@.33*.35 f:784; harp@.42*.35 f:1046
crop-wither: rustle@.05=.9*.6 rate:900 f:2700 r:.5; creak@.1=.7*.35 f:420 up:.5; tone@.2=.7*.3 f:330 to:196 wave:tri a:.05; grains@.5=.5*.4 rate:300 f:1600 r:.3
crystal-break: shatter@.02*1 mat:crystal n:34; crack@.02=.2*.8 mat:glass; thump@.02*.5 f:95; struck@.02=1*.4 mat:crystal f:1174; debris@.3=.5*.3 mat:crystal; sparkle@.1=.8*.15 | wet:.2 t60:1.1
dash-trail: whoosh@.02=.38*1 f:1300 peak:.3; cloth@.02*.35; wind@.1=.4*.25 f:900 r:.35
dust: grains@.03=.4*.8 rate:800 f:1300 r:.3; steam@.02=.5*.4 f:900 r:.4; thump@.02*.4 f:90
electric-spark: spark@.08*.9; zap@.1=.5*.6 r:.3 snaps:50; spark@.33,.5,.67*.5; crackle@.6=.4*.25
energy-restore: charge@0=.35*.3 f:260 wave:tri; arp@.12*.7 f:659.26 notes:0/5/7/12 gap:.075 voice:chime ring:.6; zap@.15=.35*.12 bright:1.2; whoosh@.1=.5*.35 f:1700; pad@.3=.7*.3 f:329.63 chord:0/7/12 | wet:.25
experience-collect: sparkle@.1=.6*.4 f:1568 up:1 rate:18; tone@.72=.1*.5 f:1174.66 wave:tri; tone@.8=.3*.6 f:1760 wave:tri h:1/.2; chime@.8*.5 f:1760
experience-drop: sparkle@.02=.5*.6 f:1318 rate:16; drip@.4,.67*.4 f:880; chime@.03*.4 f:1318 | wet:.25
falling-leaf-burst: whoosh@.02=.35*.4 f:900 peak:.2; rustle@.03=1*.9 rate:1100 r:.7
fertilizer-sparkle: grains@.05=.45*.6 rate:900 f:2400; sparkle@.4=.7*.5 f:1760 up:.6; drip@.62*.35 f:700
fishing-bite: drip@.03*.4 f:620; splash@.25*.8 size:.8; tone@.27=.08*.5 f:988 wave:tri exact:1; tone@.36=.2*.55 f:1318 wave:tri exact:1; bubbles@.3=.5*.4 lo:400 hi:1300
fishing-catch: splash@.05*.9 size:1.4; ratchet@0=.3*.25 rate:26; flap@.33=.4*.45 hz:15 f:700; arp@.55*.7 f:587.33 notes:0/4/7/12 gap:.07 voice:harp; rain@.2=.6*.25 rate:300 r:.4
fishing-ripple: drip@.03*.8 f:560; drip@.33*.3 f:680; bubbles@.05=.5*.25 lo:500 hi:1500 | wet:.2
floating-text: blip@.05=.1*.7 f:784 to:1174
footsteps: struck@.17,.47*.3=.15 mat:wood f:130 hard:.3; grains@.17=.14*.7 rate:900 f:1500; grains@.47=.14*.65 rate:900 f:1600; thump@.17,.47*.5 f:85 d:.03
harvest-sparkle: rustle@.02=.2*.4 rate:1300; sparkle@.1=.6*.7 f:1760 up:.7 rate:22; harp@.15*.4 f:1046
heal: heal@.05*1; whoosh@.05=.6*.2 f:1200; choir@.1=1*.3 f:587.33 chord:0/7 vowel:u a:.1 | wet:.35 t60:1.6
hunger-warning: tone@.03=.14*.7 f:392 wave:tri h:1/.3; tone@.23=.2*.7 f:311.13 wave:tri h:1/.3; growlbelly@.3*.6
item-bounce: blip@.02=.08*.4 f:420 to:760; struck@.37*.7 mat:wood f:300; struck@.67*.4 mat:wood f:330; struck@.88*.22 mat:wood f:350
item-collect: cloth@.04=.12*.3; whoosh@.3=.5*.3 f:1600 peak:.85; tone@.72=.07*.5 f:783.99 wave:tri; tone@.79=.25*.6 f:1174.66 wave:tri h:1/.2; struck@.72*.3 mat:wood f:520
item-drop: struck@.03*.3 mat:wood f:420; struck@.4*.8 mat:wood f:260; grains@.4=.12*.35 rate:700; struck@.67*.4 mat:wood f:290; struck@.79*.2 mat:wood f:310
item-glow: pad*.5 f:440 chord:0/7/12; sparkle*.5 f:1760 rate:6 | wet:.4 t60:1.6
item-magnet: warp@.03=.7*.35 f:200 to:700 ratio:2 depth:1.5 wob:12; whoosh@.3=.5*.6 f:1500 peak:.85; tone@.73=.08*.4 f:880 wave:tri; tone@.8=.2*.5 f:1318 wave:tri
item-pickup: cloth@0=.15*.35; tone@.07=.07*.55 f:659.26 wave:tri; tone@.13=.2*.65 f:987.77 wave:tri h:1/.2; struck@.07*.35 mat:wood f:480
legendary-item-drop: boom@.03=1*.5 dirt:0 bright:.4; holyhit@.45*.9; arp@.45*.8 f:392 notes:0/4/7/12/16/19 gap:.06 voice:chime ring:1.1; gong@.03*.3 f:110; sparkle@.6=1.2*.35 rate:22; choir@.45=1.3*.4 f:392 chord:0/4/7/12 | wet:.45 t60:2.2 size:1.4 tail:1
level-up: arp@.03*.8 f:392 notes:0/4/7/12/16 gap:.075 voice:harp; arp@.03*.5 f:784 notes:0/4/7/12/16 gap:.075 voice:chime ring:.8; choir@.35=1.1*.5 f:392 chord:0/4/7/12 a:.04; whoosh@.05=.6*.4 f:1300; sparkle@.45=.9*.35; drum@.36*.5 f:80 | wet:.35 t60:1.7
loot-flight: whoosh@.03=.55*.7 f:1500 peak:.8; sparkle@.05=.5*.4 rate:16 up:.8; struck@.57*.5 mat:wood f:380
low-energy-warning: tone@.03=.12*.7 f:523 wave:tri h:1/.3; tone@.23=.12*.7 f:440 wave:tri h:1/.3; tone@.43=.3*.7 f:349 to:311 wave:tri h:1/.3
machine-overheat: steam*.6 f:3000; sizzle*.5; tone@.07,1.07*.5=.35 f:740 wave:pulse h:1; ratchet*.2 rate:14; rumble*.4 f:90
machine-smoke: air*.4 f:380; steam*.3 f:900; motor*.35 f:46; struck@.1,.6,1.1,1.6*.3=.2 mat:plate f:200 ring:.2
machine-steam: steam@.03=.6*.9 f:3200 r:.35; steam@1.1=.6*.85 f:3300 r:.35; air*.2 f:1500; tick@.03,1.1*.3
mining-impact: struck@.03*1 mat:stone f:1100 hard:1; struck@.03*.5 mat:metal f:2900 ring:.12; thump@.03*.2 f:140 d:.012; debris@.06=.2*.08 rate:40
ore-break: crack@.02*1; struck@.02=.7*.5 mat:metal f:1500 ring:.6; boom@.02=.5*.5 bright:.6 dirt:0; debris@.05=.8*.7; debris@.1=.7*.35 mat:metal; crumble@.03=.4*.4 r:.3
ore-pick-impact: struck@.02*.9 mat:metal f:2300 ring:.8 hard:1; struck@.02*.8 mat:stone f:1200; thump@.02*.2 f:140 d:.012; debris@.05=.14*.07 rate:40
player-shadow: 
portal-swirl: portal*.8 f:110; whoosh@.1,1.1*.35=.8 f:900; sparkle*.2 scale:lydian rate:7 | wet:.4 t60:1.8
power-pulse: thump@.05*.8 f:55; hum@.05=.8*.5 f:110 r:.5; whoosh@.05=.6*.6 f:800 peak:.2; charge@.05=.3*.3 f:200; tone@.3=.6*.3 f:220 h:1/.5/.3
rare-item-drop: struck@.03*.3 mat:coin; arp@.4*.8 f:587.33 notes:0/7/12/16 gap:.065 voice:chime ring:.9; pad@.4=1*.4 f:293.66 chord:0/7/12; struck@.4*.5 mat:wood f:280; sparkle@.5=.9*.35 rate:18 | wet:.35 t60:1.7
recipe-unlock: paper@.03=.35*.7; struck@.1*.3 mat:wood; arp@.28*.75 f:523.25 notes:0/2/7/12 gap:.08 voice:harp; chime@.55*.4 f:1568; bubbles@.3=.5*.2 lo:400 hi:900 | wet:.2
resource-break: crack@.02*1; crumble@.03=.5*.7 r:.3; debris@.05=.8*.8 rate:34; thump@.02*.7 f:85; debris@.1=.6*.4 mat:wood
resource-crack: crack@.02*.9 n:4; crack@.27*.4 n:3; crack@.5*.3 n:3; crumble@.05=.4*.3 r:.3
resource-hit: struck@.02*1 mat:stone f:950; thump@.02*.25 f:130 d:.012; debris@.05=.14*.07 rate:40
resource-respawn: crumble@.1=.4*.35; drip@.2*.5 f:392; drip@.33*.6 f:587; struck@.35*.4 mat:stone f:500; sparkle@.35=.6*.3; whoosh@.1=.4*.3 f:900 peak:.7 | wet:.2
resource-spawn: whoosh@.05=.35*.35 f:900 peak:.8; struck@.33*.6 mat:stone f:480; drip@.3*.5 f:523; harp@.36*.4 f:784; sparkle@.38=.5*.25
rock-break: crack@.02*1 n:7; boom@.02=.6*.6 bright:.5 dirt:0; crumble@.03=.6*.7 r:.4; debris@.05=.9*.9 rate:36; struck@.02*.6 mat:boulder
screen-flash: boom@.02=.7*.6 dirt:0; tone@.03=.8*.4 f:2637 d:.25; whoosh@.02=.5*.6 f:3000 peak:.08
seed-pop: drip@.07*.9 f:620; grains@.08=.25*.5 rate:500 f:1500; blip@.09=.1*.3 f:520 to:1040; rustle@.15=.3*.2
skill-unlock: struck@.05*.5 mat:crystal f:784; charge@0=.35*.25 f:196 wave:tri; arp@.1*.8 f:587.33 notes:0/7/12/14/19 gap:.08 voice:chime ring:.9; choir@.4=1*.4 f:293.66 chord:0/7/12/14 a:.05; sparkle@.5=.8*.3 scale:lydian | wet:.4 t60:1.8
smelting-sparks: sizzle@.08=.8*.7 r:.5; crackle@.08=.8*.9 rate:46 f:3200; ignite@.1*.5; struck@.1*.25 mat:anvil
smoke: air*.7 f:420; steam*.2 f:1100
speed-trail: whoosh@.03=.6*1 f:1500 peak:.25; wind@.1=.7*.4 f:1100 r:.5; sparkle@.1=.5*.15
stone-pick-impact: struck@.02*1 mat:stone f:1100 hard:1; struck@.02*.35 mat:metal f:2900 ring:.12; thump@.02*.2 f:140 d:.012; debris@.05=.12*.07 rate:40
swimming-splash: splash@.03*.6; splash@.38*.9 size:1.2; bubbles@.1=.8*.4; stream@.1=.7*.2 r:.4
teleport-in: suck@0=.35*.6; warp@.05=.5*.6 f:1600 to:260; arcanehit@.35*.6; chime@.4*.4 f:1174; sparkle@.4=.7*.3 | wet:.35 t60:1.5
teleport-out: warp@.05=.75*.7 f:240 to:1900; sparkle@.1=.7*.35 up:1; suck@.35=.5*.7; drip@.86*.6 f:1400; whoosh@.6=.4*.4 f:2400 peak:.6 | wet:.35 t60:1.5
tree-fall-dust: thump@.1*1 f:52; struck@.1*.8 mat:hollow f:90; rustle@.08=.9*.7 rate:2000 r:.6; crack@.1=.2*.5 mat:wood; grains@.12=.7*.5 rate:900 f:1200 r:.5
tree-shake: rustle@.02=.35*.9 rate:1700; rustle@.3=.4*.7 rate:1500; rustle@.6=.4*.55 rate:1200; creak@.05=.5*.2 f:320; struck@.03*.4 mat:wood f:180
water-ripple: drip@.03*.9 f:620; drip@.37*.35 f:760 | wet:.25 t60:1.2
water-splash: splash@.05*1 size:1; bubbles@.1=.6*.3; rain@.15=.5*.2 rate:260 r:.3
watering-droplets: rain@.05=.9*.9 rate:700 r:.4; bubbles@.1=.8*.35 lo:700 hi:2600 rate:40; stream@.05=.7*.25 size:.6 r:.3
welding-sparks: zap@.05=.8*.8 f:120 snaps:70 r:.3; sizzle@.08=.8*.6 r:.4; crackle@.1=.9*.6 rate:50 f:3600
wildflower-pick: crack@.05=.08*.5 mat:wood f:900 n:2 spread:.01; rustle@.02=.25*.8 rate:1200; harp@.1*.35 f:1174
woodcut-impact: struck@.02*1 mat:wood f:330 hard:.6 lp:3000; thump@.02*.35 f:120 d:.012; crack@.02=.1*.5 mat:wood n:3 spread:.025 lp:1800; debris@.08=.2*.07 mat:wood rate:30
`;

export const PLAYER = `
axe-swing: whoosh@c-.16=.2*.12 f:900 peak:.85; struck@c*1 mat:wood f:330 hard:.6 lp:3000; thump@c*.35 f:120 d:.012; crack@c=.1*.5 mat:wood n:3 spread:.025 lp:1800 | var:3
bow-aim: creak@.05=.5*.5 f:560 rate:40 up:1.4; cloth@.55=.2*.12; creak@.75=.25*.15 f:600 rate:18
bow-shoot: creak@.03..c-.03*.45 f:540 rate:44 up:1.8 r:.02; harp@c=.3*.6 f:118 bright:.9; struck@c=.08*.4 mat:wood; whoosh@c=.34*1 f:2400 peak:.14 | var:3
building: struck@c*1 mat:wood f:360 hard:.7 lp:3600; struck@c=.3*.3 mat:metal f:1900 ring:.4; thump@c*.3 f:120 d:.012; whoosh@c-.14=.16*.12 f:900 | var:3
celebration: cheer@.02*.7; whoosh@.05=.25*.25 f:1100; arp@.1*.5 f:523.25 notes:0/4/7/12 gap:.08 voice:chime ring:.6; struck@.75*.3 mat:wood f:130
climbing: grains@.05=.12*.6 rate:700 f:1500; struck@.06*.5=.15 mat:wood f:170; cloth@.2=.2*.3; grains@.5=.12*.6 rate:700 f:1600; struck@.52*.5=.15 mat:wood f:180; cloth@.68=.2*.3 | var:2
crafting: struck@c*.9 mat:wood f:280; struck@c=.3*.5 mat:metal f:1200 ring:.25; scrape@.12=.25*.35 mat:wood f:520; ratchet@.8=.2*.3 rate:20 | var:2
dash: whoosh@.01=.36*1 f:1400 peak:.3; cloth@0*.4; grains@.02=.15*.4 rate:900 | var:3
death: grunt@.03=.4*.8 f:165 size:1; cloth@.35=.3*.5; thump@c*.9 f:72; struck@c*.4 mat:wood f:110 hard:.2; grains@c=.25*.5 rate:900 f:1300; tone@.3=1.2*.35 f:330 to:147 wave:tri a:.05 bend:1; tone@.3=1.2*.25 f:392 to:175 wave:tri a:.05 bend:1 | wet:.2 t60:1.2
dodge-roll: whoosh@.02=.4*.6 f:900 peak:.35; cloth@.05,.25*.6=.25; grains@.18=.3*.6 rate:1000 f:1300; thump@.22*.4 f:90; struck@.6*.25=.1 mat:wood f:130 | var:3
drinking: struck@.1=.1*.3 mat:glass f:2100; gulp@.4*.8 f:240; gulp@.56*.85 f:260; gulp@.72*.8 f:285; air@.88=.15*.25 f:1400 | var:2
eating: chew@.15=.75*1 hz:4.4; crack@.16=.08*.5 mat:wood f:900 n:2; gulp@.88*.5 f:210 | var:3
fishing-cast: whoosh@c-.2=.26*.8 f:1500 peak:.8; ratchet@c=.42*.45 rate:44 up:.5; whistle@c=.35*.12 f:2600 to:1700; drip@.95*.7 f:520; splash@.95*.3 size:.5
fishing-catch: ratchet@.03..c*.45 rate:30; creak@.1..c*.3 f:620 rate:40; splash@c*.9 size:1.2; flap@c+.08=.35*.4 hz:15 f:750; arp@c+.14*.6 f:587.33 notes:0/4/7/12 gap:.06 voice:harp
fishing-reel: ratchet*.8 rate:22; creak*.2 f:620 rate:18; stream*.12 size:.6
fishing-wait: stream*.35 size:.7 foam:.2; drip@.4*.25 f:620; drip@1.15*.2 f:740
hammer-swing: whoosh@c-.16=.2*.2 f:760 peak:.85; struck@c=.7*1 mat:anvil f:1450 ring:.7; struck@c*.6 mat:wood f:190; thump@c*.7 f:88 | var:3
harvesting: rustle@.1..c+.08*.8 rate:1500; crack@c=.1*.7 mat:wood f:620 n:3 spread:.03; drip@c+.02*.5 f:480; whoosh@c=.25*.2 f:1300 | var:3
heavy-attack: grunt@c-.2=.28*.5 f:190 size:1 up:1; charge@.05..c-.12*.25 f:120; whoosh@c-.15=.2*1 f:720 peak:.88 body:1; cut@c*.9; thump@c*1 f:58; struck@c=.8*.4 mat:blade f:900; debris@c+.03=.4*.3 | var:2
hoe-swing: whoosh@c-.16=.2*.5 f:850 peak:.85; thump@c*.8 f:92 d:.05; grains@c=.2*.9 rate:1500 f:1300; struck@c=.2*.35 mat:metal f:1250 ring:.15; debris@c+.05=.3*.25 | var:3
hurt: flesh@.01*.8; grunt@.02=.26*.9 f:215 size:.95 | var:3
idle: 
item-carry: cloth@.05=.2*.5; struck@.08*.3=.1 mat:wood f:130 hard:.3; cloth@.45=.2*.5; struck@.48*.3=.1 mat:wood f:135 hard:.3; creak@.2=.2*.15 f:620
item-pickup: cloth@.1=.2*.4; struck@c*.4=.15 mat:wood f:420; tone@c+.02=.07*.45 f:659.26 wave:tri; tone@c+.08=.2*.55 f:987.77 wave:tri h:1/.2
item-throw: cloth@.1=.2*.3; grunt@c-.05=.12*.3 f:230 up:1; whoosh@c-.05=.36*.9 f:1200 peak:.25 | var:2
jump: grains@.02=.08*.4 rate:900; cloth@.02=.2*.4; blip@.04=.2*.35 f:330 to:620; whoosh@.05=.35*.35 f:900 peak:.3; struck@.85*.3=.12 mat:wood f:125 | var:2
knockback: flesh@.01*.9; grunt@.03=.28*.6 f:190; whoosh@.02=.4*.5 f:800 peak:.2; grains@.15=.45*.6 rate:1300 f:1300 r:.3
landing: thump@c*.8 f:78 d:.05; struck@c*.4=.15 mat:wood f:120 hard:.3; grains@c=.2*.6 rate:1200 f:1300; cloth@c+.02=.15*.3 | var:3
level-up: arp@.03*.8 f:392 notes:0/4/7/12/16/19 gap:.085 voice:harp; arp@.03*.5 f:784 notes:0/4/7/12/16/19 gap:.085 voice:chime ring:.8; choir@.45=1.2*.5 f:392 chord:0/4/7/12 a:.04; drum@.46*.6 f:78; sparkle@.5=1*.35; whoosh@.1=.7*.35 f:1300 | wet:.35 t60:1.8
magic-cast: charge@.02..c-.02*.5 f:220 wave:tri; sparkle@.1..c*.35 up:1.2 rate:20 scale:lydian; whoosh@c-.05=.4*.7 f:1900 peak:.25; arcanehit@c*.7 | wet:.3 t60:1.4 var:2
pickaxe-swing: whoosh@c-.16=.2*.04 f:900 peak:.85; struck@c*1 mat:stone f:1100 hard:1; struck@c*.45 mat:metal f:2900 ring:.12; thump@c*.2 f:140 d:.012; debris@c+.03=.12*.07 rate:40 | var:3
pulling: creak@.05=.3*.35 f:360; scrape@.05=.3*.7 f:360 r:.12; scrape@.45=.3*.65 f:370 r:.12; struck@.02,.42*.25=.1 mat:wood f:125
pushing: scrape@.05=.32*.8 f:330 r:.12; scrape@.45=.32*.75 f:340 r:.12; rumble*.2 f:80; struck@.02,.42*.25=.1 mat:wood f:125
respawn: suck@0=.4*.4 f:1500 low:.3; choir@.1=1.1*.6 f:329.63 chord:0/4/7/12 a:.2; arp@.3*.7 f:659.26 notes:0/4/7/12 gap:.09 voice:chime ring:.9; sparkle@.3=.9*.3; struck@.8*.2 mat:wood f:130 | wet:.4 t60:1.8
run: struck@.02,.287*.4=.1 mat:wood f:130 hard:.4; grains@.02=.1*.8 rate:1200 f:1400; grains@.287=.1*.75 rate:1200 f:1500; thump@.02,.287*.5 f:88 d:.03; cloth@.12=.12*.15; cloth@.39=.12*.15
scythe-swing: whoosh@c-.2=.36*1 f:1300 peak:.55; swing@c-.14=.28*.6 f:2100 steel:.6; rustle@c-.02=.35*.8 rate:2000 r:.2; crack@c=.12*.35 mat:wood f:900 n:4 spread:.06 | var:3
shield-block: struck@c=.6*1 mat:plate f:480 ring:.5; struck@c=.4*.5 mat:blade f:1700 ring:.4; thump@c*.3 f:110 d:.02; crack@c=.05*.4 n:2 spread:.01; grunt@c+.02=.15*.12 f:180 | var:3
shovel-dig: struck@c-.03=.2*.45 mat:metal f:1100 ring:.2; grains@c-.02=.22*1 rate:1700 f:1200; thump@c*.5 f:95 d:.05; grains@.62=.25*.6 rate:900 f:1400; debris@.66=.3*.25 | var:3
sleeping: snore*1 f:72; cloth@1.2=.3*.08
sowing: cloth@.12=.18*.3; grains@c=.3*.9 rate:420 f:2600 tick:.002; rustle@c-.05=.2*.2; struck@c+.1,c+.15,c+.19*.2=.06 mat:wood f:700 | var:3
spear-attack: cloth@.1=.15*.3; whoosh@c-.12=.2*1 f:1700 peak:.65; cut@c*.7; struck@c*.35=.15 mat:wood f:260 | var:3
sprint: struck@.01,.21*.45=.09 mat:wood f:135 hard:.5; grains@.01=.09*.9 rate:1400 f:1500; grains@.21=.09*.85 rate:1400 f:1600; thump@.01,.21*.55 f:92 d:.03; wind*.12 f:900
stunned: chime@.05,.42,.79,1.15*.5=.35 f:1760; whistle@.25=.2*.2 f:2600 to:3300; whistle@.95=.2*.2 f:2800 to:3500; warp*.15 f:500 to:700 ratio:1.01 wob:4 | wet:.2
swimming: splash@.05*.7 size:.9; stream@.05=.35*.5 r:.2; splash@.52*.65 size:.9; stream@.52=.35*.5 r:.2; bubbles*.25 lo:400 hi:1200 rate:20
sword-attack: swing@c-.13=.26*1 f:1800; cut@c*.8; struck@c=.5*.25 mat:blade f:2100 | var:3
sword-combo: swing@c-.13=.26*.9 f:1700; cut@c*.75; swing@s-.13=.28*1 f:2100; cut@s*.9; struck@s=.6*.3 mat:blade f:2000; thump@s*.4 f:80 | var:2
teleport: warp@.05..c*.7 f:240 to:1900; sparkle@.1..c*.35 up:1; suck@.3..c*.6; arcanehit@c*.6; drip@c*.5 f:1300 | wet:.35 t60:1.5
waking-up: yawn@.05*.7; cloth@.1,.5*.4=.3; harp@.55*.3 f:659; harp@.66*.3 f:880
walk: struck@.03,.43*.35=.1 mat:wood f:125 hard:.3; grains@.03=.12*.7 rate:900 f:1300; grains@.43=.12*.65 rate:900 f:1400; thump@.03,.43*.35 f:85 d:.03
watering: struck@.2*.15=.2 mat:plate f:520; rain@c-.12=.62*1 rate:650 r:.25; bubbles@c-.08=.55*.4 lo:700 hi:2400 rate:40; stream@c-.12=.5*.25 size:.6 r:.2 | var:2
`;

export const FARMING = `
hoe: whoosh@c-.2=.24*.5 f:820 peak:.85; thump@c*.8 f:90 d:.05; grains@c=.22*1 rate:1600 f:1250; struck@c=.2*.35 mat:metal f:1200 ring:.15; debris@c+.06=.3*.3; grains@.85=.3*.4 rate:800 f:1500
sow: cloth@.2=.2*.3; grains@c=.35*1 rate:420 f:2600 tick:.002; struck@.68,.73,.78,.84*.25=.06 mat:wood f:650; rustle@1=.3*.2
water: struck@.15*.15=.2 mat:plate f:520; rain@p..q*1 rate:650 a:.08 r:.12; bubbles@p..q+.1*.4 lo:700 hi:2400 rate:42; stream@p..q*.3 size:.6; drip@1.36*.4 f:900; drip@1.51*.3 f:1050; cloth@1.6=.2*.12
harvest: rustle@.2..c*.6 rate:1200; creak@.3..c*.35 f:560 rate:34; crack@c=.12*.8 mat:wood f:600 n:4 spread:.04; drip@c+.02*.7 f:430; grains@c=.25*.5 rate:900 f:1400; arp@c+.15*.4 f:659.26 notes:0/5/9 gap:.07 voice:harp ring:.6
`;
export const TREES = `
falling-tree: crack@0*.9 mat:wood n:7; creak@.02..i-.08*1 f:240 up:2.2 rate:34; rustle@.25..i*.5 rate:1500 a:.2; whoosh@i-.4=.42*.6 f:480 peak:.95 body:1; thump@i*1 f:48; struck@i*1 mat:hollow f:85; crack@i*.7 mat:wood n:8 spread:.15; rustle@i..e+.4*.9 rate:2400 r:.7; debris@i+.05=.6*.4 mat:wood | tail:.9
wind-pine-fall: crack@0*.9 mat:wood n:6; creak@.02=.42*.9 f:270 up:2.2 rate:40; whoosh@.15=.35*.6 f:560 peak:.95 body:1; thump@.48*1 f:52; struck@.48*.9 mat:hollow f:95; crack@.48*.5 mat:wood; rustle@.4..e+.3*.9 rate:2400 r:.5 | tail:.8
rustle: rustle*1 rate:1100 a:.2 r:.5; wind*.3 f:600 a:.2 r:.5 | dur:1.2 var:3
fruit-drop: rustle=.3*.5; struck@.32*.8 mat:wood f:170 hard:.3; thump@.32*.5 f:120 d:.03; struck@.5*.3 mat:wood f:190 hard:.3 | dur:.8 var:2
regrow: grow*1 f:420 size:.7 leaves:1.4; drip@.2*.4 f:523; drip@.6*.4 f:659; drip@1*.45 f:880; sparkle@.8=.8*.2 | dur:1.8 wet:.2
crystal-chime: struck*.6=1.4 mat:crystal f:1046; struck@.25*.4=1.2 mat:crystal f:1568; sparkle@.1=1.2*.4 scale:lydian rate:8 | dur:1.8 wet:.45 t60:2 var:2
`;

export const TRANSITIONS = `
biome-transition: whoosh@.05=1.9*.7 f:700 peak:.5 sharp:1.4; wind@.1..e-.1*.5 f:520 a:.7 r:.7; pad@.2=1.8*.45 f:220 chord:0/7/11/14; sparkle@.7=1.1*.25; chime@w*.4 f:1174 | wet:.4 t60:2
blinds: ratchet@.08=.62*.7 rate:18 mat:wood f:700; struck@.72*.6 mat:wood f:300; ratchet@.9=.62*.55 rate:18 up:.8 mat:wood f:760; struck@1.5*.3 mat:wood f:340
boss-defeated: boom@.05=1.8*.8 size:1.7; crack@.4,.57*.6; crumble@.1=1.3*.5 r:.7; bell@w*.6 f:392; arp@w*.8 f:392 notes:0/4/7/12/16/19 gap:.09 voice:harp; choir@w=1.4*.7 f:196 chord:0/7/12/16/19 a:.05; drum@w,w+.27,w+.4*.7 f:70; sparkle@1.4=1.1*.3 | wet:.45 t60:2.6 size:1.6 tail:1.2
boss-introduction: drum@.05,.35,.65*.8 f:52; rumble@0..e-.3*.6 a:.5 r:.6; dread@.1=1.4*.6 f:49; charge@.3..w-.1*.3 f:62; boom@w=1.6*1 size:1.8 dirt:.2; gong@w*.8 f:65; choir@w=1.3*.5 f:98 chord:0/6/12/13 vowel:o a:.03; drum@1.57,1.67,1.73,1.9*.7 f:50 | wet:.45 t60:2.6 size:1.7 tail:1
circle-close: whoosh@.05=1.5*.7 f:900 peak:.9; tone@.1=1.45*.3 f:660 to:165 wave:tri a:.1 bend:1 d:3; drip@1.55*.5 f:330
circle-open: drip@.03*.5 f:330; whoosh@.02=1.4*.7 f:900 peak:.2; tone@.05=1.3*.3 f:165 to:660 wave:tri a:.05 bend:1 d:1
crossfade: air@.05=1.5*.5 f:900 a:.6 r:.7; pad@.1=1.5*.6 f:262 chord:0/7/12 | wet:.4 t60:1.6
curtain: cloth@.05=1*1 f:900; ratchet@.05=.9*.25 rate:13 mat:wood f:900; thump@1.06*.4 f:80; cloth@1.18=.95*.9 f:950; ratchet@1.2=.85*.22 rate:13 mat:wood f:950
day-transition: crowing@1.05=1.5*.35 f:560; song@1.4=1*.4 f:3400; pad@.1=2.3*.6 f:261.63 chord:0/4/7/14; harp@.5*.4 f:523; harp@.8*.4 f:659; harp@1.1*.45 f:784; harp@1.4*.45 f:1046; sparkle@1.2=1.1*.15 | wet:.4 t60:1.8
diamond-tiles: click@.08,.13,.18,.23,.28,.33,.38,.43,.48,.53,.58,.63,.68*.6 f:1500; click@.88,.93,.98,1.03,1.08,1.13,1.18,1.23,1.28,1.33,1.38,1.43*.5 f:1900; whoosh@.05=1.5*.35 f:1300 peak:.5; chime@.8*.25 f:1318
dungeon-enter: wind@.05..e*.6 f:220 q:3 a:.7 r:.3; creak@.15=.75*.6 f:170 rate:16; boom@1.02=1.2*.8 bright:.35 dirt:0; latch@1.05*.5 f:500; struck@1.4,1.5,1.6*.3 mat:stone f:300; dread@.6..e+.4*.5 f:46 | wet:.5 t60:2.6 size:1.7 tail:1
dungeon-exit: struck@.05,.23,.41,.59*.35 mat:stone f:320; creak@.45=.5*.4 f:210 up:1.4; wind@.6=1.2*.5 f:640 a:.3 r:.6; song@1.05=.75*.35; pad@.7=1.2*.5 f:293.66 chord:0/4/7/14 | wet:.35 t60:1.8
fade-in: air@.1=1.4*.35 f:700 a:.6 r:.7; pad@.1=1.5*.6 f:293.66 chord:0/7/12 | wet:.4 t60:1.6
fade-out: air@.05=1.5*.35 f:500 a:.7 r:.7; pad@.05=1.5*.6 f:196 chord:0/3/7 | wet:.4 t60:1.6
ink-spill: splash@.05*.6 size:2; squelch@.1=.8*.6 f:240 a:.1 r:.3; bubbles@.1=.9*.4 lo:120 hi:480 rate:24; stream@.95=.8*.35 size:1.2 r:.5; drip@1.3,1.5,1.66*.4 f:320 | wet:.2
island-unlock-transition: rumble@.05..w*.5 a:.2 r:.4; wave@.05=1.5*.5; bell@w*.5 f:523.25; arp@w-.1*.85 f:392 notes:0/4/7/11/14/19 gap:.08 voice:harp; choir@w=1.3*.5 f:392 chord:0/4/7/12 a:.08; sparkle@w=1.1*.3 | wet:.45 t60:2.2 tail:1
night-transition: pad@.05=2.4*.65 f:174.61 chord:0/3/7/14; harp@.4*.4 f:698.46; harp@.75*.4 f:523.25; harp@1.1*.4 f:415.3; crickets@1=1.4*.35; hoot@1.45=.95*.4 | wet:.5 t60:2.2
pixel-dissolve: glitch@.05=.7*.35 hz:46 r:.3 a:.1; click@.1,.17,.22,.29,.33,.4,.46,.5,.57,.61,.68*.5 f:2300; click@.9,.97,1.02,1.09,1.14,1.2,1.27,1.33,1.4*.45 f:2700; glitch@.9=.6*.25 hz:46 r:.4 | lp:6000
pixel-wipe: ratchet@.08=.68*.6 rate:24 mat:plastic f:1100; whoosh@.05=.8*.4 f:1100; ratchet@.86=.66*.5 rate:24 mat:plastic f:1400; whoosh@.8=.8*.35 f:1300
player-death: thump@.05*.9 f:60; bell@.05*.4 f:146.83; tone@.4=.5*.5 f:392 wave:tri a:.02; tone@.75=.5*.5 f:349.23 wave:tri a:.02; tone@1.1=.5*.5 f:311.13 wave:tri a:.02; tone@1.45=1.1*.55 f:293.66 wave:tri a:.02 d:.5; dread@.3..e+.4*.4 f:73.42 chord:0/3/7; whoosh@.8=1.2*.3 f:400 peak:.9 | wet:.45 t60:2.4 tail:1
player-respawn: chime@.05*.3 f:587; suck@.05=.65*.4 f:1800 low:.3; choir@.25=1.4*.6 f:293.66 chord:0/4/7/12 a:.3; arp@.7*.75 f:587.33 notes:0/4/7/12 gap:.1 voice:harp; sparkle@.7=.9*.3; heart@.3*.4 | wet:.45 t60:2
season-transition: wind@.05..e*.45 f:620 a:.6 r:.8; rustle@.3..2*.4 a:.3 r:.6; harp@.4*.5 f:392; harp@.65*.5 f:523.25; harp@.9*.5 f:659.26; harp@1.2*.55 f:783.99; harp@1.5*.5 f:987.77; harp@1.8*.5 f:1174.66; pad@.5=1.9*.45 f:196 chord:0/7/12/16; sparkle@1.1=1.2*.2 | wet:.45 t60:2
sleep: yawn@.02*.4; piano@.27*.5 f:523.25 exact:1; piano@.6*.5 f:392 exact:1; piano@.93*.5 f:329.63 exact:1; piano@1.26=2*.55 f:261.63 exact:1; pad@.2=2.4*.4 f:130.81 chord:0/7/12; crickets@.6=1.4*.12; harp@2.1*.35 f:659.26 exact:1; harp@2.35*.35 f:783.99 exact:1 | wet:.5 t60:2.4
teleport-transition: warp@.05..w*.7 f:180 to:2100; suck@.2..w*.8; spacehit@w*.6; warp@w=.6*.5 f:1900 to:220; sparkle@w=.7*.35 scale:lydian | wet:.4 t60:1.8
tide: wave@.02=1.4*1 peak:.62; bubbles@.6=1*.35 r:.5; stream@.9=1*.5 r:.7; sizzle@1.1=.9*.25 r:.6
`;

export const EXPLORATION = `
artifact-discovery: grains@.02=.35*.5 rate:900 f:1500; struck@.27*.5=1.2 mat:crystal f:659; arp@.3*.75 f:440 notes:0/3/7/10/15 gap:.08 voice:harp; bell@.75*.5 f:880; choir@.4=1.1*.35 f:220 chord:0/7/10 vowel:o; sparkle@.6=.8*.25 | wet:.45 t60:2 tail:.9
cave-discovery: wind@.03..e+.2*.5 f:200 q:3 a:.3 r:.5; crumble@.05=.4*.4; drip@.4*.35 f:900; drip@.85*.3 f:1150; dread@.2=1.3*.35 f:65 chord:0/7; harp@.87*.5 f:440; harp@1.02*.55 f:659 | wet:.6 t60:2.8 size:1.8 tail:1
fossil-discovery: grains@.02=.4*.7 rate:1100 f:1600; scrape@.1=.3*.3 mat:bone f:700; struck@.47*.7 mat:bone f:620; arp@.5*.7 f:392 notes:0/5/7/12 gap:.09 voice:harp; chime@.87*.35 f:1174 | wet:.3 t60:1.5
gather-swing: whoosh@c-.15=.19*.2 f:950 peak:.85; struck@c*.8 mat:stone f:1000; thump@c*.25 f:130 d:.012; debris@c+.03=.12*.07 rate:40
island-construction: struck@.05,.27,.5,.7,.9*.6=.3 mat:wood f:260; struck@.17,.37,.6,.8*.4=.3 mat:metal f:1300 ring:.3; thump@.05,.5,.9*.5 f:85; crumble@.05=1*.3; harp@1*.5 f:784; harp@1.08*.5 f:1046
island-emerge: rumble@0..e*.8 r:.5; wave@.02=1.2*.8 peak:.4; crumble@.05=.9*.6 r:.4; splash@.3,.5,.73*.45 size:1.8; boom@.1=.9*.4 bright:.3 dirt:0; arp@.75*.6 f:392 notes:0/4/7/12 gap:.07 voice:harp | tail:.9 wet:.2
island-expand: crumble@.05=.9*.6 r:.3; struck@.07,.2,.37,.63*.5 mat:boulder; splash@.15,.4*.35 size:1.3; rumble@0..e*.4 r:.4; arp@.8*.6 f:440 notes:0/4/7 gap:.07 voice:harp
island-unlock-reveal: chime@.1*.3 f:784; whoosh@.05=.9*.45 f:900 peak:.85; latch@.72*.6; holyhit@.87*.5; arp@.87*.85 f:392 notes:0/4/7/12/16 gap:.07 voice:harp; sparkle@.9=.9*.35 | wet:.4 t60:2 tail:1.2
plot-unlock: latch@.06*.9; chain@.1=.25*.4; thump@.1*.5 f:90; arp@.18*.75 f:523.25 notes:0/4/7/12 gap:.06 voice:harp; sparkle@.3=.5*.25; grains@.1=.3*.3 rate:700
resource-respawn: crumble@.05=.4*.35; drip@.1*.5 f:392; drip@.27*.55 f:523; drip@.5*.6 f:659; rustle@.3=.6*.35; sparkle@.6=.6*.3; struck@.6*.3 mat:stone f:480
treasure-dig: grains@.05=.2*.9 rate:1600 f:1200; thump@.06*.5 f:95; grains@.42=.2*.9 rate:1600 f:1250; thump@.43*.5 f:92; grains@.78=.2*.8 rate:1600 f:1200; struck@.8*1 mat:hollow f:150; struck@.8=.4*.4 mat:metal f:900; debris@.9=.3*.25
treasure-reveal: creak@.05=.42*.8 f:380 up:1.6 rate:30; struck@.47*.5 mat:hollow f:160; coins@.5*.6 n:8; choir@.45=1*.4 f:392 chord:0/4/7/12; arp@.5*.8 f:523.25 notes:0/4/7/12/16 gap:.065 voice:chime ring:.9; sparkle@.6=.8*.4 | wet:.35 t60:1.8 tail:.9
boat: stream*.6 size:1.4 foam:.3; creak@.25=.7*.3 f:210 rate:14; creak@1.5=.6*.25 f:240 rate:14; splash@1.07*.2 size:1.6; bubbles*.2 lo:200 hi:900 rate:12 | loop dur:5
row: creak=.25*.4 f:360; splash@.15*.8 size:1.1; stream@.2=.6*.6 r:.4; drip@.75,.88*.3 f:760 | dur:1.1 var:2
sail: cloth@0,1.9*.4=1 f:600; wind*.6 f:380; stream*.5 size:1.5; creak@.8=.8*.3 f:170 rate:10; creak@3=.7*.25 f:190 rate:10 | loop dur:4
shore: wave@0=3.4*.9 peak:.42; wave@2.6=3.2*.75 peak:.4 size:.8; stream*.12 size:.8 | loop dur:5
portal: portal*.8 f:98; whoosh@.3,1.8*.25=1.2 f:700; sparkle*.15 scale:lydian rate:5; hum*.15 f:98 | loop dur:3 wet:.45 t60:2.2
fast-travel: chime*.4 f:784; warp@.05=.7*.6 f:200 to:1700; suck@.3=.5*.6; arcanehit@.8*.6; whoosh@.8=.5*.4 f:1500 peak:.2; harp@.9*.4 f:784; harp@1*.4 f:1174 | dur:1.5 wet:.35 t60:1.7
waypoint: struck*.6=1 mat:crystal f:784; harp@.08*.5 f:784; harp@.18*.5 f:1174; sparkle@.2=.6*.25 | dur:1.1 wet:.4 t60:1.6
map-marker: drip*.5 f:880; struck@.01*.5 mat:wood f:420; blip@.03=.1*.4 f:880 to:1318 | dur:.3
secret-door: latch@.05*.6 f:620; scrape@.2=1.1*1 f:220 r:.2; rumble@.2=1.1*.6 r:.2; crumble@.25=.9*.3; rockhit@1.28*.4 | dur:1.6 wet:.35 t60:2
secret: harp*.6 f:587.33 exact:1; harp@.09*.6 f:554.37 exact:1; harp@.18*.6 f:440 exact:1; harp@.27*.6 f:311.13 exact:1; harp@.36*.6 f:293.66 exact:1; harp@.45*.6 f:466.16 exact:1; harp@.54*.65 f:587.33 exact:1; harp@.63*.7 f:739.99 exact:1; sparkle@.6=.7*.25 | dur:1.5 wet:.4 t60:1.7
fishing-spot: stream*.35 size:.7 foam:.2; bubbles*.5 lo:350 hi:1200 rate:9; drip@.4,1.7,2.4*.35 f:560; splash@1.1*.2 size:.6 | loop dur:3
fog-clear: air=1.1*.6 f:600 a:.3 r:.6; whoosh=1*.4 f:800 peak:.3; harp@.3*.4 f:523; harp@.45*.4 f:784 | dur:1.2 wet:.4
locked: struck*.6 mat:metal f:760 ring:.25; struck@.09*.7 mat:metal f:680 ring:.25; chain@.02=.25*.5; tone@.12=.15*.25 f:220 wave:tri | dur:.5 var:2
flag-plant: whoosh=.12*.4 f:900 peak:.9; thump@.11*.7 f:95; struck@.11*.6 mat:wood f:210; grains@.11=.15*.5 rate:1000; flap@.25=.6*.5 hz:8 f:700 cloth:.4 | dur:1
`;

export const WEATHER = `
aurora: pad*.6 f:174.61 chord:0/7/14/19; choir*.25 f:349.23 chord:0/7 vowel:u; sparkle*.15 f:2093 rate:3 scale:lydian; wind*.15 f:600 q:4 | wet:.7 t60:3 size:1.8
blizzard: wind*1 f:560 q:2.8 gust:.9 howl:1 hz:1.1; wind*.6 f:1300 q:3 gust:.8; grains*.2 rate:1800 f:5200 tick:.0005; rumble*.25
drifting-clouds: wind*.8 f:260 q:1.4 gust:.4 howl:.1 hz:.4
falling-ash: wind*.6 f:240 q:1.6; crackle*.3 rate:5; flame*.2 size:1.4 crack:.2; rumble*.25 f:50
falling-leaves: rustle*.6 rate:420; wind*.5 f:480 q:1.6 gust:.7
fireflies: crickets*.8; chime@.6,2.1,3.3*.12 f:2349; frogs*.25 | wet:.2
floating-dust: air*.5 f:380; wind*.3 f:300; creak@2.2=.6*.08 f:300
floating-embers: flame*.7 size:.8; crackle*.6 rate:9; wind*.2 f:260
fog: air*.5 f:300; wind*.45 f:220 q:3 howl:.5; drip@1.1,3.4*.15 f:800; horn@.6=2.2*.1 f:87 | wet:.6 t60:2.8 size:1.8
heavy-rain: rain*1 rate:2600 heavy:1.3; stream*.3 size:1.5 foam:.7; bubbles*.2 lo:500 hi:1800 rate:30
light-rain: rain*.9 rate:320 heavy:.12; drip@.4,1.3,2.6,3.7,4.4*.25 f:900
lightning-flash: strike@.05*1; thunder@.25=2.2*.8; bolt@.32*.4 tail:.2 | wet:.12 t60:2 size:1.8 tail:1.2
meteor-shower: whistle@.3,1.5,2.4,3.7*.35=.9 f:2600 to:700; whoosh@.3,1.5,2.4,3.7*.5=1 f:900 peak:.6; sparkle*.15 rate:5 f:2349; pad*.3 f:174.61 chord:0/7/14 | wet:.6 t60:2.6
moonlight: crickets*.6; pad*.25 f:220 chord:0/7/12; hoot@2.2=1.1*.2; wind*.15 f:300 | wet:.35 t60:2
morning-mist: song@.5=1.1*.35 f:3300; song@2.9=.9*.25 f:4200; air*.35 f:420; drip@1.9,4.1*.15 f:1000 | wet:.45 t60:2
pollen: wind*.5 f:420 q:1.4; buzz@.8=1.6*.12 f:210 a:.6 r:.8; song@3.1=1*.2 f:4100 | wet:.2
rain: rain*1 rate:1200 heavy:.6; bubbles*.12 lo:800 hi:2600 rate:16
rainbow: pad*.5 f:261.63 chord:0/4/7/14; sparkle*.3 f:2093 rate:6; harp@.2*.3 f:523.25; harp@1.1*.3 f:659.26; harp@2*.3 f:783.99; harp@2.9*.3 f:987.77; drip@1.6,3.8*.2 f:1100 | wet:.6 t60:2.4
sandstorm: wind*1 f:420 q:2 gust:.8 howl:.6 hz:1.2; grains*.75 rate:4500 f:3200 q:.6 tick:.0006; rumble*.3
snow: air*.55 f:520; wind*.35 f:380 q:2 howl:.2; sparkle*.05 f:3136 rate:2
starry-night: crickets*.5; sparkle*.25 f:2349 rate:3 ring:1; pad*.3 f:196 chord:0/7/14 | wet:.55 t60:2.4
strong-wind: wind*1 f:480 q:2.4 gust:.9 howl:.9 hz:1; rustle*.4 rate:1500; flap@1.2=1.2*.12 hz:8 f:600
sun-rays: song@.4=1.2*.4; song@2.6=1.3*.3 f:4300; wind*.35 f:420 q:1.4; buzz@1.7=1*.08 f:205 a:.4 r:.5 | wet:.25
sunrise: crowing@.35=1.4*.6 f:590; song@.05=.5*.25; song@1.2=.6*.3 f:4200; pad@0=1.65*.4 f:293.66 chord:0/4/7/14 | wet:.45 t60:2
sunset: pad@0=1.7*.6 f:196 chord:0/4/9/14; harp@.1*.35 f:587; harp@.45*.35 f:493.88; harp@.8*.4 f:392; crickets@.6=1.3*.25 a:.5 | wet:.5 t60:2.2
thunderstorm: rain*.9 rate:2200 heavy:1.1; wind*.4 f:420 gust:.8; rumble*.12 f:46; thunder@.4=2.4*.3 near:.12; thunder@2.7=2.2*.22 near:.1
thunder: bolt@.02*1 tail:.3; thunder@.18=3.4*.9 near:.5; thunder@.9=2.4*.5 near:.2 | wet:.12 t60:2 size:1.8 dur:3.6 tail:1.2 var:4
volcanic-smoke: rumble*1 f:48; air*.4 f:260; bubbles*.3 lo:50 hi:190 rate:9; crackle*.15 rate:4; boom@2.4=1.3*.25 bright:.25
wind-gust: wind@0..e*1 f:560 q:2 gust:.6 howl:.7 a:.5 r:.8; whoosh@.05=1.5*.7 f:720 peak:.42; rustle@.2..e*.5 rate:1600 a:.3 r:.6
`;

export const AMBIENCE = `
grassland: wind*.4 f:420 q:1.4; song@.4=1.1*.35; song@3.2=1.3*.28 f:4300; song@6.1=.9*.3 f:3300; rustle*.15 rate:300; buzz@4.8=1.2*.05 f:215 a:.4 r:.6 | loop dur:8 wet:.25 t60:1.6
desert: wind*.8 f:300 q:2.2 howl:.6 hz:.5; grains*.2 rate:900 f:3600 tick:.0006; rattle@5=.9*.08 rate:26 f:3000 | loop dur:8
snowland: wind*.8 f:520 q:3.2 howl:.8 hz:.5; air*.2 f:4500; creak@3.6=.7*.06 f:900; struck@6*.05=.4 mat:ice | loop dur:8 wet:.25 t60:2
swamp: frogs*.7; bubbles*.35 lo:140 hi:520 rate:4; crickets*.2; croak@5.4=.8*.3 f:420; drip@2.2,6.6*.2 f:560 | loop dur:8 wet:.25 t60:1.6
graveyard: wind*.7 f:260 q:3.5 howl:.9 hz:.5; whisper*.1; hoot@2.6=1.2*.25; creak@5.6=1*.14 f:230 rate:12; bell@.6=3*.07 f:130.81; caw@6.9=.8*.1 n:2 | loop dur:9 wet:.5 t60:2.6 size:1.7
volcanic: rumble*.9 f:46; bubbles*.6 lo:50 hi:240 rate:12; flame*.35 size:1.7; crackle*.2 rate:6; sizzle@3.2=1.2*.2 a:.2 r:.8; boom@5.6=1.4*.2 bright:.25 | loop dur:8
crystal: pad*.4 f:220 chord:0/7/14; struck@.5,2.7,4.1,6.3*.3=1.6 mat:crystal f:1046; sparkle*.2 rate:2.5 scale:lydian ring:1; air*.12 f:900; drip@3.4,7*.15 f:1300 | loop dur:8 wet:.65 t60:3 size:1.8
tropical: wave@.1=3.6*.6 peak:.42; wave@3.9=3.6*.55 peak:.42 size:.8; song@2=.9*.2 f:2700; caw@6=.5*.1 f:1000 n:2; rustle*.2 rate:500 f:3000; crickets*.08 | loop dur:8 wet:.15
dungeon: air*.35 f:180; dread*.3 f:49 chord:0/7 move:.7; drip@.9,3.3,4.2,6.7*.35 f:880; chain@5.3=.5*.07 rate:12; rumble*.15 | loop dur:8 wet:.65 t60:3.2 size:1.9
cave: air*.35 f:240; drip@.6,1.9,4.4,5.1,7.2*.45 f:960; wind*.35 f:190 q:4 howl:.4 hz:.4 | loop dur:8 wet:.7 t60:3.2 size:2
village: air*.2 f:500; song@1.2=1*.15; struck@2.4,2.85,3.3*.12=.5 mat:anvil f:1600; bark@5.3=.6*.1; murmur*.35; cluck@6.8=.8*.1 | loop dur:8 wet:.35 t60:1.4
river: stream*.9 size:1.2 foam:.5; bubbles*.3 lo:350 hi:1400 rate:16 | loop dur:6
pond: stream*.2 size:.6 foam:.1; croak@1=.7*.25; drip@2.4,4.8*.3 f:600; buzz@3.2=1*.06 f:60 thin:1 a:.3 r:.4 | loop dur:6
ocean: wave@0=4.4*.9 peak:.45 size:1.3; wave@3.4=4.6*.8 peak:.42 size:1.2; rumble*.05 f:50 | loop dur:8
waterfall: stream*.9 size:2 foam:1.3; rumble*.35 f:70; air*.35 f:1800 | loop dur:4
lava: bubbles*.9 lo:50 hi:260 rate:16 rise:.2; rumble*.6 f:48; sizzle*.12; flame*.25 size:1.6 crack:.4 | loop dur:5
`;

export const DUNGEON = `
arrow-trap: latch@.36*.6; harp@.41=.25*.4 f:150 bright:.9; whoosh@.42..c+.02*.9 f:2500 peak:.7; struck@c=.3*.9 mat:wood f:250 hard:1; crack@c=.1*.4 n:3 spread:.02; tone@c+.01=.35*.25 f:94 h:1/.5/.4
collapsing-floor: crack@.07,.2,.3*.7; crumble@.1=.6*.6 r:.2; rockhit@c*.7; crumble@c=.5*.6 r:.4; debris@c+.05=.6*.5; rumble@.1=.9*.5 r:.4
falling-rock-trap: debris@.05=.3*.3; whistle@.15..c*.12 f:900 to:400; whoosh@.2..c+.01*.6 f:500 peak:.95; rockhit@c*1; thump@c*.9 f:55; debris@c+.05=.5*.5
fire-trap: latch@.2*.4; steam@.22..c*.5 f:2600; ignite@c-.03*1 size:1.3; flame@c-.02=.62*1 size:1.8 r:.3; crackle@.8=.35*.3
poison-trap: latch@.26*.5; steam@.3=.75*1 f:2300 a:.05 r:.4; bubbles@.5=.5*.35 lo:200 hi:700; sizzle@.6=.45*.2 r:.3
spike-trap: latch@.22*.7; scrape@.25=.2*.4 mat:metal f:900; struck@c-.02=.5*.9 mat:blade f:1500 ring:.4; swing@c-.1=.14*.7 f:2400; thump@c*.6 f:80; scrape@.77=.3*.35 mat:metal f:800 r:.15; latch@1.08*.4
swinging-blade-trap: whoosh@.02..0.52*.8 f:620 peak:.7 body:1; swing@c-.15=.3*.9 f:1400 steel:.7; creak@.05=.3*.3 f:460; whoosh@.6..1.13*.7 f:620 peak:.6 body:1; creak@.8=.25*.25 f:430
door-open: latch*.5 f:800; creak@.12=.8*.8 f:210 up:1.3 rate:20; scrape@.15=.8*.35 f:260; struck@.95*.6 mat:hollow f:110; thump@.95*.4 f:65 | dur:1.3 wet:.4 t60:1.9
door-close: creak=.5*.6 f:240 up:.7 rate:24; struck@.5*1 mat:hollow f:100; thump@.5*.9 f:55; latch@.62*.6 | dur:1.1 wet:.4 t60:1.9
door-locked: struck*.6 mat:hollow f:150; latch@.02*.6; struck@.17*.6 mat:hollow f:145; latch@.19*.5; chain@.05=.3*.25 | dur:.6 var:2 wet:.25
door-unlock: ratchet=.2*.5 rate:26 mat:metal f:1900; latch@.24*1 f:760; struck@.3*.5 mat:plate f:320 ring:.4 | dur:.8 wet:.25
boss-door-open: latch*.7 f:480; rumble@.1=2*.8 a:.2 r:.4; scrape@.15=1.8*.9 f:150 r:.3; creak@.3=1.4*.5 f:120 rate:12; chain@.1=1.2*.4 rate:16 heavy:.6; boom@1.95=1.3*.9 bright:.3 dirt:.2; dread@.4=2*.4 f:44 | dur:2.4 wet:.5 t60:2.6 size:1.7
gate-open: chain=1.1*.7 rate:24 heavy:.3; ratchet=1.1*.6 rate:12 f:900; scrape@.05=1.05*.4 mat:metal f:500; struck@1.15*.8 mat:plate f:260 | dur:1.5 wet:.35 t60:1.8
gate-close: ratchet=.3*.4 rate:30 f:900; scrape=.42*.5 mat:metal f:520; struck@.42*1 mat:plate f:210; thump@.42*.8 f:58; chain@.45=.4*.4 | dur:1.1 wet:.35 t60:1.8
bars-rattle: struck*.7 mat:metal f:420 ring:.6; chain=.5*.5 rate:26 heavy:.5; struck@.12,.25,.36*.5 mat:metal f:460 ring:.5 | dur:.9 wet:.35 var:2
button: click*.6 f:900; scrape@.01=.08*.4 f:520; struck@.08*.8 mat:stone f:420; thump@.08*.4 f:110; latch@.15*.4 f:900 | dur:.4 wet:.2
pressure-plate: scrape=.14*.7 f:380; struck@.13*.9 mat:boulder f:140; latch@.2*.5 f:620; rumble@.2=.4*.25 r:.3 | dur:.7 wet:.25
lever: ratchet=.22*.6 rate:26 f:1100; creak=.22*.4 f:420; struck@.23*1 mat:metal f:560 ring:.3; struck@.23*.5 mat:wood | dur:.5 wet:.25
rotate: scrape=.6*.8 f:320; ratchet=.6*.5 rate:10 f:800; struck@.62*.7 mat:stone f:380 | dur:.9 wet:.3
block-push: scrape*1 f:210; rumble*.5; grains*.3 rate:1200 f:1200 | loop dur:1.4
block-set: struck*.9 mat:boulder f:105; thump*.6 f:70; struck@.04*.5 mat:stone; tone@.1=.5*.25 f:392; grains=.2*.3 rate:700 | dur:.7 wet:.3
rune-hum: hum*.4 f:98; pad*.5 f:196 chord:0/7/10; sparkle*.15 scale:minor rate:3 | loop dur:3 wet:.5 t60:2.2
rune-activate: struck*.5 mat:stone f:420; tone=.9*.6 f:196 h:1/.5/.35 a:.02; struck@.05=1*.6 mat:crystal f:784; harp@.12*.4 f:587; whoosh=.5*.3 f:900 | dur:1.2 wet:.45 t60:2 var:3
puzzle-solved: struck*.5 mat:stone f:380; arp@.1*.8 f:440 notes:0/3/7/12/15 gap:.09 voice:chime ring:1; bell@.55*.4 f:880; rumble@.1=.6*.3 r:.4 | dur:1.6 wet:.5 t60:2.2
altar: choir*.5 f:110 chord:0/7/12 vowel:o; dread*.4 f:55; flame*.15 size:.5; whisper*.12 | loop dur:4 wet:.6 t60:2.8
sacrifice: dread=1.6*.6 f:46; swing@.1*.6 f:1600; cut@.2*.6; ignite@.35*.8; flame@.35=1.1*.6 size:1.4 crack:.3 r:.5; moan@.5=1*.4 f:95; bell@.35*.3 f:98 | dur:2 wet:.5 t60:2.6
summoning-circle: portal*.6 f:49; dread*.6 f:49; whisper*.35; heart@.1,1.35*.5; flame*.25 size:1.2 crack:.2 | loop dur:2.5 wet:.45 t60:2.4
enemy-spawner: portal*.7 f:58; bubbles*.35 lo:90 hi:420 rate:14; growl@.4=.9*.15 size:2; whisper*.25; spark@1.1*.15 | loop dur:2.5 wet:.35 t60:1.8
spawn: suck=.35*.6 f:700; darkhit@.33*.8; portal@.05=.8*.4 f:62; squelch@.35=.3*.3 | dur:1.2 wet:.3 t60:1.6
portal-complete: portal*.6 f:110; pad*.4 f:220 chord:0/4/7/14; sparkle*.3 rate:7; whoosh@.4,1.6*.2=1 f:900 | loop dur:2.5 wet:.5 t60:2.2
fountain-heal: stream*.7 size:.8 foam:.3; sparkle*.3 rate:5; pad*.25 f:293.66 chord:0/7/12; chime@.6,1.8*.15 f:1174 | loop dur:3 wet:.35 t60:1.8
fountain-mana: stream*.7 size:.8 foam:.3; sparkle*.3 rate:5 scale:lydian f:1396; pad*.3 f:233 chord:0/6/11; warp@.5=1.2*.1 f:400 to:700 ratio:2 depth:1 | loop dur:3 wet:.4 t60:2
crystal-hum: pad*.5 f:329.63 chord:0/7/12; struck@.3,1.6*.3=1.4 mat:crystal f:1318; hum*.15 f:82; sparkle*.15 rate:3 | loop dur:3 wet:.55 t60:2.4
laser: hum*.5 f:120 buzz:1; zap*.25 f:240 bright:1.3 snaps:4; tone@0,.5,1,1.5*.12=.3 f:1760; air*.12 f:5000 | loop dur:2
laser-fire: charge=.22*.5 f:500; blip@.2=.35*.8 f:2600 to:500 wave:saw; zap@.2=.35*.5 f:240 r:.2; boom@.2=.4*.3 dirt:0 | dur:.7
laser-receive: tone=.12*.5 f:880 wave:tri; tone@.1=.12*.55 f:1108 wave:tri; tone@.2=.35*.6 f:1318 wave:tri; hum@.1=.6*.3 f:120 r:.4 | dur:.8
torch: flame*1 size:.6 hz:10 crack:.8 | loop dur:3
web: rustle=.25*.6 rate:900; cloth=.25*.6 f:2600; creak@.02=.2*.3 f:900 rate:80 | dur:.4 var:2
bones: rattle=.5*1 rate:22; struck*.6 mat:bone | dur:.6 var:2
`;

export const MACHINE = `
advanced-furnace: flame*.9 size:1.7 crack:.6; rumble*.6 f:58; steam@1.4=.5*.2; struck@.3,1.8*.12=.5 mat:plate f:240; air*.25 f:600 | loop dur:3
alchemy-station: bubbles*.8 lo:280 hi:1100 rate:18; flame*.25 size:.4 crack:.2; drip@.5,1.25,2,2.75*.4 f:980; struck@1.6*.12=.6 mat:glass f:2100; steam*.12 f:3400 | loop dur:3
anvil: struck@.05=1*1 mat:anvil f:1500; thump@.05*.4 f:110; struck@.55=1*.95 mat:anvil f:1520; thump@.55*.4; struck@.75*.35=.6 mat:anvil f:1900; struck@1.05=1*1 mat:anvil f:1490; thump@1.05*.4; struck@1.55=1*.95 mat:anvil f:1510; thump@1.55*.4; struck@1.75*.35=.6 mat:anvil f:1900 | loop dur:2 wet:.15
assembly-machine: motor*.45 f:72; steam@.35,1.35*.4=.22 f:3600; struck@.6,1.6*.8=.4 mat:plate f:210; thump@.6,1.6*.7 f:70; ratchet*.3 rate:12; latch@.95,1.95*.3 f:1500 | loop dur:2
auto-collector: motor*.35 f:92; air*.7 f:900; drip@.4,1.1,1.7*.4 f:430; struck@.45,1.15,1.75*.35=.2 mat:hollow f:260 | loop dur:2
auto-feeder: grains*.6 rate:700 f:1700; motor*.25 f:60; struck@.2,1.2*.35=.3 mat:hollow f:180; ratchet*.25 rate:7 | loop dur:2
auto-harvester: motor*.7 f:58 rough:.7; swing@.1,.6,1.1,1.6*.4=.35 f:1200; rustle*.6 rate:2000; ratchet*.25 rate:16 | loop dur:2
auto-planter: motor*.5 f:66; struck@.2,.7,1.2,1.7*.45=.2 mat:hollow f:240; grains@.24,.74,1.24,1.74*.4=.16 rate:700 f:2300; ratchet*.25 rate:8 | loop dur:2
bank: tick@.1,1.1*.3; coins@.6*.15 n:2; hum*.08 | loop dur:2
battery-station: hum*.8 f:60 buzz:.7; zap*.12 snaps:5; tone@.3,1.3*.12=.2 f:1318; bubbles*.12 lo:900 hi:2200 rate:8 | loop dur:2
blast-furnace: flame*1 size:2.3 hz:12; rumble*.8 f:50; air*.6 f:500; bubbles*.2 lo:60 hi:240 rate:10; struck@1.2*.12=.8 mat:plate f:160 | loop dur:3
brewing-station: bubbles*.9 lo:180 hi:760 rate:13; drip@.4,1.15,1.9,2.6*.35 f:620; creak@1.5=.5*.08 f:240; steam*.1 | loop dur:3
charcoal-kiln: flame*.6 size:.8; crackle*.7 rate:11; air*.3 f:320 | loop dur:3
coastal-kiln: flame*.8 size:1.2; crackle*.4 rate:9; chime@1.1*.05 f:2093; rumble*.25 | loop dur:3
coastal-workshop: motor*.35 f:54; struck@.3,1.3*.6=.3 mat:wood f:230; ratchet*.35 rate:9 mat:wood f:700; saw@.6=.5*.35; steam@1.7=.25*.3 | loop dur:2
coin-mint: motor*.3 f:62; struck@.4,1.4*1=.5 mat:plate f:260; thump@.4,1.4*.8 f:64; coins@.62,1.62*.5=.3 n:2; ratchet*.25 rate:10 | loop dur:2
conveyor-belt: motor*.4 f:48 whine:.2; ratchet*.4 rate:8 mat:plastic f:800; air*.2 f:700; scrape*.12 mat:wood f:320 | loop dur:2
cooking-station: sizzle*.7; bubbles*.6 lo:220 hi:820 rate:16; flame*.25 size:.5; struck@.9*.18=.3 mat:metal f:1200 | loop dur:2.4
crusher: motor*.6 f:46 rough:.8; crumble*.9; crack@.2,.55,1,1.35,1.75*.4; debris*.4 fall:0 rate:22; rumble*.4 | loop dur:2
enchanting-table: pad*.45 f:220 chord:0/6/11; sparkle*.45 scale:lydian rate:7; paper@.6=.4*.3; paper@1.9=.35*.25; hum*.1 f:110; whisper*.1 | loop dur:3 wet:.5 t60:2.2
factory: motor*.5 f:52; struck@.3,.8,1.3,1.8*.5=.35 mat:plate f:190; thump@.3,1.3*.6 f:58; steam@.6,1.6*.35=.3; ratchet*.3 rate:14; rumble*.35 | loop dur:2
fish-trap: stream*.35 size:.7 foam:.2; bubbles*.4 lo:380 hi:1200 rate:8; flap@.8=.35*.3 hz:15 f:700; creak@1.7=.4*.12 f:420 | loop dur:2.5
forge: flame*.8 size:1.3; air@.1=.8*.7 f:520 a:.25 r:.4; air@1.35=.8*.65 f:480 a:.25 r:.4; creak@.1,1.35*.15=.5 f:340; crackle*.4 rate:14 | loop dur:2.5
grinder: scrape*.9 f:240; rumble*.45 f:70; grains*.6 rate:1800 f:1900; creak@.7=.5*.12 f:280 | loop dur:2
kiln: flame*.7 size:1.1 crack:.4; rumble*.4 f:60; struck@1.3*.07=.4 mat:pot; crackle*.3 rate:7 | loop dur:3
loom: struck@.1,.6,1.1,1.6*.7=.25 mat:wood f:250; struck@.32,.82,1.32,1.82*.45=.2 mat:wood f:420; whoosh@.12,.62,1.12,1.62*.3=.2 f:1800; creak@.4,1.4*.12=.25 f:360 | loop dur:2
lumber-mill: saw@.05=.85*.7; saw@1.05=.85*.7; struck@.95,1.95*.3=.3 mat:wood f:190; motor*.35 f:50; ratchet*.2 rate:9 mat:wood | loop dur:2
mining-drill: motor*.7 f:64 rough:.7; crumble*.7; scrape*.5 f:520; rumble*.5; debris*.2 fall:0 rate:14 | loop dur:2
mining-rod: hum*.6 f:82; charge@.1=.7*.3 f:160 wave:tri; tone@.8=.6*.5 f:196 h:1/.4; thump@.8*.6 f:60; crumble@.85=.4*.2; spark@.78*.2 | loop dur:2 wet:.2
oil-press: creak@.1=1*.7 f:190 rate:15 up:1.4; ratchet@.1=1*.35 rate:6 mat:wood f:500; stream@1=.7*.25 size:.8 a:.2 r:.3; drip@1.25,1.55,1.8*.4 f:360 | loop dur:2
oil-pump: creak@.05=.7*.45 f:180 rate:12; creak@1.1=.7*.4 f:210 rate:12; struck@.8,1.85*.5=.4 mat:plate f:170; motor*.4 f:42; gulp@.95*.5 f:130; gulp@1.95*.4 f:140 | loop dur:2.1
power-generator: motor*1 f:58 rough:.6 whine:.3; hum*.3 f:60; air*.35 f:1200 | loop dur:2
recycling-machine: motor*.5 f:54 rough:.7; crumble*.35; struck@.15,.5,.9,1.3,1.7*.4=.25 mat:metal f:620 ring:.3; struck@.35,1.1,1.55*.3=.15 mat:plastic; paper*.2 | loop dur:2
refinery: air*.5 f:420; bubbles*.4 lo:100 hi:420 rate:14; steam*.25 f:3000; hum*.25 f:60; struck@1.4*.08=.8 mat:plate f:300; rumble*.3 | loop dur:3
repair-station: ratchet@.1=.45*.7 rate:18; struck@.8,1*.6=.35 mat:metal f:1050 ring:.4; ratchet@1.3=.4*.6 rate:18; struck@1.85*.4=.2 mat:wood | loop dur:2.2
robotic-arm: servo@.05=.5*.7 f:240; latch@.6*.5 f:1500; servo@.95=.6*.7 f:300; steam@1.6=.2*.4 f:4000; latch@1.75*.4 f:1400; hum*.12 | loop dur:2
sawmill: motor*.45 f:62; sawing*.8; rustle*.15; struck@1.6*.2=.3 mat:wood f:180 | loop dur:2
sewing-station: ratchet*.8 rate:15 f:1500; struck@0,.133,.267,.4,.533,.667,.8,.933,1.067,1.2,1.333,1.467,1.6,1.733,1.867*.3=.08 mat:wood f:420; motor*.2 f:90; creak@.5,1.5*.06=.3 f:420 | loop dur:2
smelter: flame*.8 size:1.4; bubbles*.5 lo:70 hi:300 rate:16; stream@1.2=.8*.25 size:1.6 a:.1 r:.3; sizzle@1.3=.9*.45 r:.4; rumble*.35 | loop dur:3
solar-panel: hum*.7 f:120 buzz:.3; tone@.5*.05=.3 f:1760 | loop dur:2
spinning-wheel: creak@.2,1.2*.25=.4 f:320 rate:16; ratchet*.45 rate:6 mat:wood f:560; air*.3 f:900; cloth@.6,1.6*.12=.4 | loop dur:2
steam-generator: steam@.1,.6,1.1,1.6*.8=.26 f:2200; motor*.35 f:44; struck@.36,.86,1.36,1.86*.35=.2 mat:plate f:220; flame*.3 size:1.3; rumble*.4 | loop dur:2
stone-cutter: scrape*.8 mat:metal f:1100; scrape*.7 f:620; motor*.45 f:78 whine:.8; stream*.25 size:.6; grains*.25 rate:1500 f:3200 | loop dur:2
teleporter: portal*.7 f:82; hum*.25 f:82; sparkle*.25 scale:lydian rate:5; whoosh@.3,1.4*.2=.9 f:800; warp@.8=.9*.12 f:300 to:900 ratio:2 | loop dur:2.4 wet:.4 t60:2
start: latch*.6 f:900; motorup@.06*1; ratchet@.1=.6*.25 rate:6 up:4; steam@.7=.25*.3 | dur:1.1
stop: motordown*1; steam@.35=.45*.5 f:2800 r:.35; latch@.72*.6 f:760; struck@.8*.3 mat:plate f:230 | dur:1.2
done: struck*.5 mat:metal f:1400; chime@.05*.8 f:1318; chime@.2=1*.8 f:1760; steam@.02=.25*.2 | dur:1.2 wet:.2
jam: ratchet=.35*.7 rate:22 up:.4; crack@.3*.7 mat:metal; motordown@.2=.5*.5; tone@.45=.12*.5 f:220 wave:pulse; tone@.62=.2*.5 f:196 wave:pulse | dur:1
insert: struck*.6 mat:hollow f:230; struck@.07*.5 mat:metal f:900 ring:.2; click@.13*.5 | dur:.35 var:2
collect: struck*.5 mat:wood f:400; tone@.02=.07*.5 f:784 wave:tri; tone@.08=.18*.6 f:1174 wave:tri | dur:.35
`;

export const OBJECT = `
chest-open: latch*.7 f:1100; creak@.12=.42*.8 f:400 up:1.5 rate:30; struck@.56*.5 mat:hollow f:170 | dur:.9 var:2
chest-close: creak=.18*.4 f:440 up:.7 rate:34; struck@.17*1 mat:hollow f:150; thump@.17*.5 f:80; latch@.24*.5 | dur:.6 var:2
chest-locked: struck*.6 mat:hollow f:190; latch@.01*.7 f:1200; latch@.15*.6 f:1150 | dur:.45 var:2
silver-chest-open: latch*.8 f:1500; creak@.12=.42*.6 f:460 up:1.5; struck@.54*.5 mat:plate f:340; coins@.56*.4 n:5; harp@.55*.4 f:784; harp@.65*.4 f:1046; sparkle@.6=.5*.2 | dur:1.2 wet:.15
golden-chest-open: latch*.8 f:1300; creak@.12=.5*.7 f:380 up:1.5; struck@.62*.5 mat:plate f:290; coins@.62*.7 n:12; arp@.62*.75 f:523.25 notes:0/4/7/12/16 gap:.06 voice:chime ring:.9; choir@.6=1*.35 f:523.25 chord:0/4/7; sparkle@.7=.8*.35 | dur:1.7 wet:.3 t60:1.7
crystal-chest-open: struck*.7=1 mat:crystal f:880; creak@.1=.4*.4 f:700 rate:50; arp@.45*.8 f:659.26 notes:0/6/7/11/14 gap:.07 voice:chime ring:1; shatter@.45*.25 mat:crystal n:10; pad@.4=1*.4 f:329 chord:0/7/11; sparkle@.5=.9*.4 scale:lydian | dur:1.7 wet:.45 t60:2
boss-chest-open: chain=.4*.6 rate:26; latch@.4*1 f:620; rumble@.4=.9*.5 r:.4; creak@.5=.65*.9 f:230 up:1.5; boom@1.12=1*.5 bright:.4 dirt:0; coins@1.15*.8 n:16 spread:.7; holyhit@1.15*.7; arp@1.15*.85 f:392 notes:0/4/7/12/16/19 gap:.06 voice:chime ring:1.1 | dur:2.6 wet:.4 t60:2.2 size:1.4
wood-door-open: latch*.6 f:950; creak@.1=.5*.7 f:340 up:1.3 rate:26; struck@.6*.25 mat:hollow f:180 | dur:.8 var:2
wood-door-close: creak=.18*.4 f:380 up:.7; struck@.18*1 mat:hollow f:135; thump@.18*.5 f:75; latch@.24*.6 f:950 | dur:.6 var:2
metal-door-open: latch*.8 f:620; scrape@.1=.7*.5 mat:metal f:420; creak@.12=.65*.5 f:520 rate:44; struck@.8*.5 mat:plate f:240 | dur:1.2 wet:.15
metal-door-close: scrape=.3*.4 mat:metal f:460; struck@.3*1 mat:plate f:190; thump@.3*.8 f:62; latch@.4*.7 f:560 | dur:1.1 wet:.15
stone-door-open: scrape=1*1 f:200 r:.15; rumble=1*.6 r:.2; crumble@.1=.8*.25; struck@1.02*.7 mat:boulder | dur:1.4 wet:.25 t60:1.6
stone-door-close: scrape=.6*.9 f:210 r:.05; rumble=.6*.5; rockhit@.6*.6; thump@.6*.9 f:52 | dur:1.3 wet:.25 t60:1.6
drawer-open: scrape=.24*.8 mat:wood f:420; struck@.24*.5 mat:hollow f:240; click*.3 | dur:.45 var:2
drawer-close: scrape=.16*.6 mat:wood f:440; struck@.16*.9 mat:hollow f:200 | dur:.4 var:2
fridge-open: suckpop*.7; struck@.02*.3 mat:plastic f:420; hum@.05=.7*.3 f:60 r:.4; struck@.12*.15 mat:glass f:2300 | dur:.8
fridge-hum: hum*1 f:60 buzz:.25; bubbles*.05 lo:300 hi:700 rate:4 | loop dur:3
barrel-hit: struck*1 mat:hollow f:130; thump*.5 f:80; struck@.01*.3=.2 mat:metal f:700 ring:.2 | dur:.5 var:3
barrel-break: timbers*1; struck*.6 mat:hollow f:120; struck@.12,.3*.3=.4 mat:metal f:800 ring:.4; debris@.06=.7*.6 mat:wood | dur:1.1 var:2
crate-hit: struck*1 mat:hollow f:190; struck*.4 mat:wood f:330 | dur:.4 var:3
crate-break: crack*1 mat:wood n:9 spread:.15; struck*.6 mat:hollow f:180; debris@.05=.7*.7 mat:wood rate:34 | dur:1 var:2
pot-break: shatter*1 mat:pot n:22; struck*.6 mat:pot; debris@.1=.5*.5 mat:pot | dur:.9 var:3
campfire: flame*1 size:1 | loop dur:4
fireplace: flame*1 size:1.1; rumble*.06 | loop dur:4 lp:7000
candle: flame*.8 size:.3 crack:.3 hiss:.4 | loop dur:3
stove: flame*.4 size:.6; bubbles*.6 lo:220 hi:800 rate:12; struck@1.4*.1=.4 mat:plate f:420 | loop dur:3
cooking-pot: bubbles*1 lo:200 hi:820 rate:20; flame*.3 size:.6; steam*.12 | loop dur:3
furnace: flame*.9 size:1.4 crack:.6; rumble*.5; air*.2 f:500 | loop dur:3
fountain: stream*.9 size:.9 foam:.5; bubbles*.3 lo:500 hi:1900 rate:22; rain*.2 rate:500 heavy:.1 | loop dur:4
water-pump: creak=.3*.7 f:380; struck@.3*.6 mat:metal f:520 ring:.3; gulp@.32*.5 f:170; stream@.35=.65*.8 r:.35; creak@.62=.3*.5 f:420; splash@.45*.4 size:.7 | dur:1.3
water-tank: drip@.5,1.9*.4 f:420; bubbles*.3 lo:120 hi:420 rate:4; hum*.05 | loop dur:3 wet:.3
beehive: buzz*.8 f:205; buzz*.5 f:232; buzz*.4 f:188 | loop dur:3
clock: tick@0,1*1 f:2000; tick@.5,1.5*.8 f:1650 | loop dur:2
clock-chime: bell*.8 f:523.25; bell@.55*.8 f:415.3; bell@1.1*.8 f:466.16; bell@1.65*.9 f:311.13 | dur:3.4 wet:.2
mailbox: creak=.14*.5 f:640; struck@.13*.7 mat:plate f:520 ring:.3; paper@.2=.2*.6; chime@.3*.4 f:1568 | dur:.8
sign-read: paper=.2*.5; struck*.5 mat:wood f:360; blip@.05=.07*.2 f:660 | dur:.35
board-open: paper=.35*.9; paper@.2=.2*.5; struck*.3 mat:wood f:280 | dur:.6
book-open: paper=.2*.8 f:2600; struck@.18*.4 mat:wood f:220 hard:.2; paper@.22=.25*.5 | dur:.55 var:2
bed: cloth=.4*.9 f:1100; creak@.1=.3*.3 f:380; thump@.12*.3 f:85; cloth@.35=.4*.5 | dur:.9
sit: creak=.2*.5 f:420; struck@.02*.4 mat:wood f:190 hard:.3; cloth=.2*.4 | dur:.4 var:2
lamp-on: click*.8 f:1500; tone@.03=.25*.15 f:220; ignite@.03*.25 size:.4 | dur:.4
lamp-hum: hum*.5 f:120; flame*.4 size:.3 crack:.1 | loop dur:2
torch: flame*1 size:.55 hz:10 crack:.7 | loop dur:3
minecart: motor*.15 f:40; rumble*.6 f:90; struck@.1,.24,.85,.99*.6=.2 mat:metal f:520 ring:.3; scrape*.3 mat:metal f:700 | loop dur:1.5
cart: creak@.1,.8*.4=.3 f:280 rate:18; struck@.05,.4,.75,1.1*.4=.2 mat:wood f:170; grains*.5 rate:900 f:1300 | loop dur:1.4
wheelbarrow: creak@.1,.7*.5=.25 f:620 rate:22; grains*.6 rate:900 f:1300; struck@.3,.95*.25=.15 mat:plate f:300 | loop dur:1.2
trash: struck*.7 mat:plate f:380 ring:.3; paper@.05=.3*.7; struck@.35*.6 mat:plate f:340 ring:.3 | dur:.7
donate: coins*.6 n:2 spread:.1; struck@.12*.6 mat:hollow f:260; chime@.25*.5 f:1318; chime@.37*.5 f:1760 | dur:1
ship: creak=.2*.4 f:360; struck@.2*.8 mat:hollow f:140; thump@.2*.5 f:75; struck@.33*.4 mat:hollow f:160; coins@.4*.35 n:4 | dur:.9
trough: grains=.5*1 rate:900 f:1600; struck*.4 mat:hollow f:200 | dur:.7
hay: rustle=.4*1 rate:1800 f:3000; thump@.05*.4 f:95 | dur:.5 var:2
cloth-flap: flap*1 hz:6 f:600 cloth:.5; wind*.3 f:480 | loop dur:3
beacon: pad*.5 f:261.63 chord:0/7/11; hum*.15 f:130; struck@.4,2*.3=1.3 mat:crystal f:1046; wind*.12 f:600; sparkle*.12 rate:4 | loop dur:3 wet:.5 t60:2.2
beacon-restore: ratchet=.5*.4 rate:12 up:2; charge@.1=.8*.4 f:130 wave:tri; holyhit@.9*.8; struck@.9=1.6*.7 mat:crystal f:784; arp@.95*.7 f:523.25 notes:0/4/7/11/14 gap:.08 voice:chime ring:1; galeburst@.9*.4 | dur:2.4 wet:.45 t60:2.4
work: saw=.4*.6; struck@.55*.8 mat:wood f:250; struck@.75*.8 mat:wood f:260; scrape@.95=.25*.4 mat:wood f:520 | dur:1.4
place: struck*.8 mat:hollow f:160; thump*.6 f:80; grains=.15*.3 rate:700 | dur:.4 var:3
window: scrape=.2*.5 mat:wood f:600; struck@.2*.5 mat:glass f:1500; struck@.2*.5 mat:wood | dur:.5
statue: scrape=.4*.7 f:300; struck@.4*.5 mat:stone | dur:.7
`;

export const BUILD = `
windmill: creak@.3,2.3*.4=.8 f:170 rate:10; whoosh@.1,1.1,2.1,3.1*.6=.9 f:480; ratchet*.15 rate:3 mat:wood f:420; wind*.3 f:380 | loop dur:4
watermill: stream*.7 size:1.4; creak@.4,2.4*.35=.6 f:180 rate:10; splash@.5,1.5,2.5,3.5*.2 size:1.2; struck@.9,2.9*.2=.3 mat:hollow f:140 | loop dur:4
smithy: struck@.1,.62,1.2,2.1,2.6*.6=.8 mat:anvil f:1550; flame*.35 size:1; air@1.6=.7*.25 f:500 a:.2 r:.4 | loop dur:3.2 wet:.2
tavern: murmur*1; struck@.7,1.9,3*.12=.4 mat:glass f:1900; laugh@2.2=.6*.1 f:210; harp@.3,1.3,2.3,3.3*.15 f:392; harp@.8,1.8,2.8*.13 f:523 | loop dur:4 wet:.3
market: murmur*1; coins@.9,2.7*.12 n:3; paper@1.8=.3*.08; cluck@3.1=.7*.08 | loop dur:4 wet:.15
church-bell: bell=3.4*1 f:392 bright:1.3; bell@1.7=3.4*.95 f:392 bright:1.3 | dur:4.5 wet:.35 t60:2.8 size:1.6
clock-tower: tick@0,1,2,3*.6 f:900; tick@.5,1.5,2.5,3.5*.5 f:760; ratchet*.1 rate:4 | loop dur:4 wet:.3
bakery: flame*.5 size:.7; crackle*.2 rate:5; struck@.8,2*.1=.4 mat:plate f:480; thump@1.4,1.7*.15 f:95 | loop dur:3
lab: bubbles*.7 lo:350 hi:1300 rate:14; hum*.25 f:60; tone@.4,1.9*.08=.12 f:1760; zap*.05 | loop dur:3
magic-tower: pad*.5 f:196 chord:0/7/14; sparkle*.35 scale:lydian rate:5; hum*.1 f:98; wind*.2 f:420 | loop dur:4 wet:.55 t60:2.6
power-station: hum*.9 f:60 buzz:.8; motor*.3 f:50; zap*.1 snaps:4; air*.2 f:900 | loop dur:3
factory: motor*.5 f:52; struck@.4,1.4,2.4*.4=.4 mat:plate f:180; steam@.9,2.1*.3=.35; rumble*.35; ratchet*.2 rate:11 | loop dur:3
shrine: chime@.2,1.7,3.1*.4=1.2 f:1174; pad*.35 f:293.66 chord:0/7/12; wind*.25 f:420; rustle*.08 | loop dur:4 wet:.5 t60:2.4
barn: moo@.5=1.4*.35 f:132; rustle*.15 rate:400; cluck@2.4=.8*.25; creak@3.1=.5*.08 f:230 | loop dur:4 lp:3500
coop: cluck@.2=.85*.6; cluck@1.7=.6*.4 n:2; cluck@2.8=.85*.5 f:510; rustle*.12 rate:400 | loop dur:4
sheep-pen: baa@.3=.8*.5; baa@2.2=.7*.35 f:215; rustle*.12 rate:400 | loop dur:4
pigsty: oink@.3=.5*.6; oink@1.6=.45*.45 f:110; squelch@2.4=.6*.2 f:260; oink@3.1=.5*.5 f:88 | loop dur:4
stable: snort@.5=.5*.5; struck@1.4,1.62*.35=.2 mat:hollow f:210; neigh@2.2=1.4*.2; rustle*.12 rate:400 | loop dur:4
duck-house: quack@.3=.75*.5; stream*.12 size:.6; quack@2.4=.5*.35 n:2 | loop dur:4
greenhouse: drip@.5,1.6,2.9*.4 f:900; rain*.12 rate:200 heavy:.05; air*.2 f:500; buzz@1.9=1*.06 a:.3 r:.4 | loop dur:4 wet:.3
mine: wind*.35 f:180 q:3; drip@.7,2.6*.3 f:900; struck@1.2,1.7,2.2*.2=.4 mat:metal f:1700 | loop dur:4 wet:.55 t60:2.6 size:1.7
haunted: wind*.6 f:280 q:4 howl:.9; creak@.8=1*.35 f:190 rate:11; moan@2.4=1.2*.12 f:110; whisper*.1 | loop dur:4 wet:.45 t60:2.4
fish-farm: stream*.45 size:.7; bubbles*.4 lo:400 hi:1300 rate:14; splash@1.4*.3 size:.7; flap@1.45=.25*.15 hz:15 f:700 | loop dur:3
enter: latch*.5 f:950; creak@.07=.3*.5 f:350 up:1.3; struck@.4*.5 mat:hollow f:150; struck@.52*.3=.1 mat:wood f:130; whoosh@.1=.4*.15 f:600 | dur:.8
shop-bell: chime*.8 f:1760; chime@.09*.7 f:2093; chime@.2*.5 f:1760; latch*.25 f:950 | dur:1.2 wet:.15
well: creak=.6*.5 f:300 rate:16; ratchet=.6*.35 rate:9 mat:wood f:520; splash@.65*.6 size:1; drip@1,1.2*.4 f:620 | dur:1.5 wet:.45 t60:1.8
`;

export const EMOTE = `
angry: tone=.09*.6 f:196 wave:saw h:1; tone@.11=.09*.6 f:185 wave:saw h:1; grunt@.02=.3*.6 f:150; steam@.25=.3*.3 | dur:.7
annoyed: grunt=.35*.7 f:170; tone@.05=.2*.3 f:233 to:208 wave:tri | dur:.5
broken-heart: harp*.6 f:523.25 exact:1; crack@.18=.15*.6 mat:glass n:3; harp@.2*.6 f:466.16 exact:1; harp@.38*.6 f:349.23 exact:1 | dur:1.1 wet:.25
celebration: cheer*.6; arp@.02*.7 f:523.25 notes:0/4/7/12 gap:.07 voice:chime ring:.6; crack@.05=.08*.4 mat:wood f:700 n:2 | dur:1
confused: blip=.12*.6 f:440 to:523; blip@.16=.12*.6 f:523 to:440; blip@.32=.2*.65 f:440 to:698 | dur:.6
crying: sob*.8; drip@.35*.4 f:980; drip@.7*.35 f:1080 | dur:1.1
dizzy: warp=.9*.5 f:400 to:640 ratio:1.01 wob:5 depth:2; chime@.1,.35,.6*.35 f:1760 | dur:1 wet:.2
exclamation: blip=.06*.5 f:660 wave:pulse; tone@.05=.25*.8 f:1318 wave:tri h:1/.3; struck@.05*.3 mat:wood f:600 | dur:.35
goodbye: tone=.12*.6 f:784 wave:tri; tone@.14=.25*.6 f:587 wave:tri; whoosh=.3*.15 f:1100 | dur:.5
greeting: tone=.1*.6 f:587 wave:tri; tone@.12=.25*.65 f:880 wave:tri h:1/.2 | dur:.5
happy: tone=.08*.6 f:659 wave:tri; tone@.09=.08*.6 f:784 wave:tri; tone@.18=.25*.7 f:1046 wave:tri h:1/.2 | dur:.55
hungry: growlbelly*1; tone@.45=.2*.25 f:330 wave:tri | dur:.8
idea: struck*.6 mat:glass f:1500; tone=.08*.5 f:988 wave:tri; tone@.08=.4*.6 f:1318 wave:tri h:1/.2; sparkle@.1=.4*.3 | dur:.8 wet:.15
laughing: laugh=.8*1 f:260 n:5 gap:.14 | dur:.9
love: harp*.6 f:659.26; harp@.1*.65 f:830.6; harp@.2*.7 f:987.77; heart@.1*.35; sparkle@.2=.5*.2 | dur:1 wet:.2
music-note: flute=.2*.7 f:784 exact:1; flute@.2=.16*.7 f:880 exact:1; flute@.36=.4*.75 f:1046.5 exact:1 | dur:.9 wet:.2
question: blip=.1*.6 f:523; blip@.12=.24*.75 f:523 to:880 | dur:.45
sad: tone=.25*.6 f:440 wave:tri a:.02; tone@.26=.5*.6 f:349 to:311 wave:tri a:.02 | dur:.9 wet:.2
scared: chatter=.35*.35 f:900; violin@0=.4*.5 f:932 press:.8; violin@0=.4*.4 f:988 press:.8; heart@.1*.5 | dur:.7 wet:.15
sleeping: snore=1.6*1 f:75 | dur:1.7
surprised: whistle=.18*.4 f:700 to:1900; tone@.14=.25*.7 f:1174 wave:tri; struck@.14*.3 mat:wood f:700 | dur:.45
sweat: drip*.7 f:760; drip@.2*.5 f:620; whistle@.05=.35*.12 f:1100 to:800 | dur:.6
thinking: grunt=.45*.5 f:140; tick@.5,.75*.35 | dur:1
thirsty: gulp*.7 f:210; air@.2=.3*.5 f:1500 r:.2 | dur:.6
tired: yawn*.9 | dur:1.1
`;

export const UI = `
click: click*.9 f:1500; tone=.035*.35 f:900 wave:tri
hover: click*.5 f:2400 soft:.6; tone=.03*.3 f:1318
press-heavy: struck*.7=.12 mat:wood f:380; click*.6 f:1100; thump=.08*.35 f:140 d:.02
back: click*.6 f:1100; blip@.01=.08*.45 f:660 to:440
confirm: click*.4; tone=.06*.6 f:784 wave:tri; tone@.06=.2*.7 f:1174 wave:tri h:1/.2
cancel: click*.4 f:900; tone=.07*.6 f:523 wave:tri; tone@.07=.16*.6 f:392 wave:tri
error: tone=.1*.7 f:220 wave:pulse h:1; tone@.12=.18*.7 f:196 wave:pulse h:1; struck*.3 mat:wood f:200 | lp:3000
warning: tone=.12*.7 f:587 wave:tri h:1/.3; tone@.17=.12*.7 f:587 wave:tri h:1/.3; tone@.34=.22*.75 f:466 wave:tri h:1/.3
notify: chime*.7=.8 f:1174; chime@.1*.7=.9 f:1568 | dur:1 wet:.15
panel-open: paper=.14*.35; whoosh=.18*.5 f:1300 peak:.6; tone@.04=.12*.45 f:523 to:784 wave:tri
panel-close: whoosh=.15*.45 f:1100 peak:.3; tone=.12*.45 f:784 to:494 wave:tri
menu-open: struck*.4 mat:wood f:320; whoosh=.22*.5 f:1100 peak:.6; tone@.03=.07*.4 f:523 wave:tri; tone@.09=.16*.5 f:784 wave:tri
menu-close: whoosh=.18*.45 f:900 peak:.3; tone=.07*.4 f:784 wave:tri; tone@.06=.13*.45 f:523 wave:tri; struck@.1*.35 mat:wood f:280
book-open: paper=.22*.9 f:2600; struck@.16*.4 mat:wood f:200 hard:.2; paper@.2=.2*.5 | dur:.5
page-turn: paper=.2*1 f:3000; whoosh=.18*.3 f:2200 | dur:.3 var:3
map-open: paper=.4*1 f:2300; paper@.22=.25*.6; struck@.36*.25 mat:wood f:240 | dur:.65
bag-open: cloth=.22*.8 f:1200; latch@.02*.35 f:2100; cloth@.15=.18*.5 | dur:.45
bag-close: cloth=.18*.7 f:1100; latch@.14*.45 f:1900 | dur:.4
tab: click*.6 f:1700; paper=.07*.35; tone=.05*.4 f:988 wave:tri
toggle-on: click*.8 f:1300; tone@.02=.09*.5 f:659 to:988 wave:tri
toggle-off: click*.8 f:1000; tone@.02=.09*.5 f:659 to:440 wave:tri
checkbox: click*.8 f:1900; struck@.015=.05*.4 mat:wood f:900
slider: click*.6 f:2100 soft:.3
scroll: click*.5 f:1600 soft:.5
dropdown: ratchet=.08*.5 rate:50 mat:plastic f:1500; tone=.08*.35 f:659 to:880 wave:tri
drag: cloth=.1*.6; blip=.05*.4 f:523 to:784
drop: struck*.7=.15 mat:wood f:360; blip=.06*.35 f:660 to:440
slot-select: click*.5 f:1900; tone=.05*.4 f:880 wave:tri
stack: struck*.5=.1 mat:wood f:520; struck@.045*.4=.1 mat:wood f:600
equip: cloth=.12*.4; latch@.03*.8 f:1300; tone@.08=.12*.3 f:659 wave:tri
unequip: latch*.6 f:1000; cloth@.05=.16*.5; tone@.02=.1*.25 f:494 wave:tri
locked: struck*.6 mat:metal f:780 ring:.2; struck@.08*.6 mat:metal f:700 ring:.2; tone@.02=.12*.3 f:208 wave:tri
dialogue-open: paper=.12*.4; tone=.05*.4 f:587 wave:tri; tone@.05=.1*.45 f:784 wave:tri
dialogue-next: click*.5 f:1500; tone=.06*.45 f:784 wave:tri
type: click*.6 f:2600 soft:.4 | var:4
buy: coins*.9 n:4 spread:.25; struck@.02*.4 mat:wood f:330; tone@.12=.2*.35 f:1174 wave:tri | dur:.55
sell: coins*1 n:7 spread:.35; ratchet=.1*.3 rate:40; chime@.16*.45 f:1568; chime@.24*.45 f:2093 | dur:.8
not-enough: coins*.3 n:1; tone@.05=.1*.6 f:262 wave:tri h:1/.3; tone@.17=.2*.6 f:208 wave:tri h:1/.3 | dur:.45
currency-tick: struck*.7=.09 mat:coin f:4200 | var:3
gain-tick: tone=.05*.6 f:1046 wave:tri
bar-fill: charge=.4*.5 f:330 up:2 wave:tri noisy:.1; tone@.38=.14*.4 f:988 wave:tri | dur:.55
health-low: heart*1 f:50; tone@.02=.12*.15 f:440 wave:tri; heart@.95*1 f:50 | loop dur:1.9
mana-gain: drip*.4 f:660; sparkle=.35*.5 rate:22 scale:lydian; tone=.25*.3 f:440 to:880 | dur:.5
stamina-out: air=.35*.7 f:1300 a:.05 r:.25; tone=.25*.4 f:330 to:220 wave:tri | dur:.45
cooldown-ready: struck*.5=.5 mat:crystal f:1568; tone=.05*.4 f:1174; tone@.05=.15*.4 f:1568 | dur:.55
combo: tone=.05*.55 f:698 wave:pulse h:1; tone@.05=.1*.6 f:1046 wave:pulse h:1; struck*.4 mat:wood f:460 | lp:5000 dur:.25
boss-bar: drum*1 f:55; boom=.8*.4 dirt:0 bright:.4; tone=.6*.4 f:98 wave:saw h:1; whoosh=.35*.3 f:700 | dur:1 wet:.25
quest-start: horn=.22*.6 f:293.66; horn@.2=.22*.6 f:392; horn@.4=.7*.7 f:440; drum@0,.2,.4*.4 f:85; paper=.2*.3 | dur:1.2 wet:.3 t60:1.6
quest-complete: arp*.8 f:440 notes:0/4/7/12 gap:.1 voice:harp; horn@.3=.8*.6 f:440; horn@.3=.8*.45 f:554.37; bell@.3*.35 f:880; drum@.3*.5 f:80; sparkle@.4=.7*.25 | dur:1.5 wet:.35 t60:1.7
save: tone=.08*.5 f:659 wave:tri; tone@.09=.08*.5 f:880 wave:tri; tone@.18=.3*.55 f:1318 wave:tri; paper=.12*.25 | dur:.6 wet:.15
level-up-toast: arp*.8 f:523.25 notes:0/4/7/12/16 gap:.07 voice:harp; chime@.3*.5 f:2093; choir@.3=.9*.35 f:523 chord:0/4/7 a:.04 | dur:1.4 wet:.3
achievement-toast: struck*.4=.8 mat:metal f:1046; arp@.05*.8 f:523.25 notes:0/7/12/16/19 gap:.08 voice:chime ring:.9; bell@.4*.45 f:1046.5 | dur:1.6 wet:.35 t60:1.7
rare-item-toast: sparkle=.6*.5 up:1 rate:20; arp@.15*.8 f:587.33 notes:0/7/12/18/19 gap:.07 voice:chime ring:.9; pad@.2=.9*.35 f:293.66 chord:0/7/14 | dur:1.4 wet:.35 t60:1.7
new-biome-toast: whoosh=.7*.4 f:800; pad=1.6*.6 f:261.63 chord:0/7/11/14; harp@.2*.6 f:523.25; harp@.35*.6 f:783.99; harp@.5*.65 f:987.77; harp@.65*.65 f:1174.66 | dur:1.9 wet:.45 t60:2
island-unlock-toast: wave=1*.3; latch*.5; arp@.15*.85 f:392 notes:0/4/7/12/16/19 gap:.075 voice:harp; bell@.6*.4 f:784 | dur:1.7 wet:.35 t60:1.8
recipe-toast: paper=.2*.6; arp@.12*.7 f:523.25 notes:0/2/7/12 gap:.08 voice:harp | dur:1.1 wet:.2
skill-toast: struck*.5=1 mat:crystal f:784; arp@.05*.75 f:587.33 notes:0/7/14/19 gap:.08 voice:chime ring:.9; pad@.1=1*.35 f:293.66 chord:0/7/14 | dur:1.4 wet:.4 t60:1.8
building-toast: struck@0,.14*.7 mat:wood f:250; struck@.28*.8 mat:hollow f:160; arp@.36*.75 f:392 notes:0/4/7/12 gap:.07 voice:harp | dur:1.3 wet:.2
crafting-toast: struck*.7=.8 mat:anvil f:1600; arp@.12*.75 f:523.25 notes:0/4/7 gap:.08 voice:chime ring:.7 | dur:1.1 wet:.2
inventory-full: cloth=.15*.6; struck@.08*.6 mat:hollow f:220; tone@.1=.09*.55 f:330 wave:tri h:1/.3; tone@.22=.18*.55 f:262 wave:tri h:1/.3 | dur:.5
insufficient: struck*.4 mat:wood f:240; tone=.09*.55 f:294 wave:tri h:1/.3; tone@.12=.18*.55 f:233 wave:tri h:1/.3 | dur:.4
tutorial: tone=.08*.5 f:659 wave:tri; tone@.1=.25*.6 f:988 wave:tri h:1/.2; paper=.14*.3 | dur:.5
game-over: piano*.7 f:220 exact:1; piano@.35*.7 f:207.65 exact:1; piano@.7*.7 f:174.61 exact:1; piano@1.05=2.2*.8 f:146.83 exact:1; dread@.4=2*.35 f:73.42 chord:0/3/7; bell@1.05*.3 f:146.83 | dur:3 wet:.45 t60:2.4
pause: tone=.07*.5 f:784 wave:tri; tone@.08=.14*.5 f:587 wave:tri; click*.4 | lp:5000
resume: tone=.07*.5 f:587 wave:tri; tone@.08=.14*.5 f:784 wave:tri; click*.4 | lp:5000
start-game: struck*.4 mat:wood f:260; arp*.8 f:392 notes:0/4/7/12/16 gap:.09 voice:harp; whoosh=.9*.35 f:900 peak:.7; bell@.42*.4 f:784; sparkle@.45=.8*.25 | dur:1.7 wet:.35 t60:1.7
compass: tick*.6 f:2600; tick@.09*.35 f:2400 | dur:.25
skill-point: struck*.5=.7 mat:crystal f:1046; tone=.06*.45 f:880 wave:tri; tone@.06=.2*.5 f:1318 wave:tri | dur:.7 wet:.2
skill-link: zap=.22*.2 bright:1.2; tone=.3*.5 f:440 to:1320; struck@.26*.5=.6 mat:crystal f:1318 | dur:.8 wet:.25
purchase-land: coins*.7 n:6; struck@.18*.7 mat:wood f:210; thump@.18*.6 f:80; arp@.28*.75 f:392 notes:0/4/7/12 gap:.07 voice:harp | dur:1.2 wet:.2
`;

export const STEP = `
grass: rustle=.13*1 rate:2200 f:3400; grains@.01=.1*.5 rate:900 f:1500; thump=.06*.4 f:95 d:.02
dirt: grains=.11*1 rate:1500 f:1150; thump=.07*.6 f:88 d:.025; struck*.3=.08 mat:wood f:125 hard:.2
gravel: grains=.16*1 rate:900 f:2100 tick:.003; grains@.04=.12*.6 rate:700 f:1500 tick:.004; thump=.06*.4 f:95 d:.02
stone: struck*.9=.09 mat:stone f:800 hard:.5 lp:3000; struck@.045*.35=.08 mat:stone f:950 hard:.4 lp:3000; grains=.06*.2 rate:900 f:2300; thump=.05*.2 f:115 d:.01
sand: grains=.18*1 rate:4000 f:2000 q:.6 tick:.0008; thump=.08*.35 f:80 d:.025
snow: grains=.17*1 rate:2400 f:1500 q:.9 tick:.0014; creak@.02=.12*.35 f:780 rate:120 up:1.5; thump=.08*.35 f:80 d:.025
ice: struck*.6=.1 mat:ice f:1100 hard:.4; grains=.09*.6 rate:1200 f:3600; scrape@.02=.08*.2 mat:glass f:1200
wood: struck*.9=.14 mat:hollow f:210 hard:.7; struck@.05*.35=.1 mat:wood f:330 hard:.6; creak@.03=.12*.06 f:380
metal: struck*.7=.25 mat:plate f:340 ring:.35 hard:.5; struck@.05*.3=.2 mat:metal f:760 ring:.2; thump=.05*.3 f:110 d:.02
mud: squelch=.17*1 f:330; thump=.08*.5 f:78 d:.03; bubbles@.08=.1*.4 lo:220 hi:620 rate:40
water: splash=.26*.9 size:.6 deep:.4; drip@.12*.4 f:760
carpet: cloth=.1*.6 f:800; thump=.07*.7 f:82 d:.028
leaves: rustle=.17*1 rate:1700 f:3000; crackle=.12*.5 rate:60 f:2600; thump=.06*.3 f:90 d:.02
crystal: struck*.6=.35 mat:crystal f:1318 ring:.3 hard:.4; struck*.5=.09 mat:stone f:560; struck@.05*.25=.3 mat:crystal f:1760 ring:.25
ash: grains=.15*1 rate:2600 f:1300 tick:.001; crackle=.12*.35 rate:40; thump=.07*.4 f:82 d:.025
`;

export const MATERIAL = `
wood-hit: struck*1 mat:wood f:330 hard:.6 lp:3000; thump*.35 f:120 d:.012; crack=.1*.5 mat:wood n:3 spread:.025 lp:1800 | dur:.4 var:4
wood-break: timbers*1; debris@.06=.7*.6 mat:wood; thump*.5 f:80 | dur:1 var:2
stone-hit: struck*1 mat:stone f:1100 hard:1; struck*.35 mat:metal f:2900 ring:.12; thump*.2 f:140 d:.012; debris@.03=.1*.07 rate:40 | dur:.5 var:4
stone-break: crack*1 n:7; boom=.6*.5 bright:.5 dirt:0; crumble@.02=.5*.6 r:.35; debris@.05=.8*.8 rate:34 | dur:1.1 var:2
ore-hit: struck*.8 mat:stone f:1200 hard:1; struck*.8=.6 mat:metal f:2300 ring:.8; thump*.2 f:140 d:.012; debris@.04=.14*.07 rate:40 | dur:.6 var:4
ore-break: crack*1; struck*.6=.9 mat:metal f:1450 ring:.7; crumble@.02=.4*.45 r:.3; debris@.05=.7*.6; debris@.08=.6*.4 mat:metal | dur:1.1 var:2
crystal-hit: struck*.9=.9 mat:crystal f:1318; crack=.1*.5 mat:glass n:3 spread:.02; thump*.35 f:120 d:.03 | dur:.9 var:4 wet:.12
crystal-break: shatter*1 mat:crystal n:36; crack=.2*.7 mat:glass; struck*.4=1 mat:crystal f:988; thump*.4 f:95 | dur:1.2 var:2 wet:.18
glass-break: shatter*1 mat:glass n:34 | dur:.9 var:2
bone-hit: struck*1 mat:bone f:760; rattle@.02=.14*.4 rate:26; thump*.3 f:120 d:.03 | dur:.35 var:3
bone-break: crack*1 mat:bone n:6; rattle@.03=.45*.9 rate:28 | dur:.7 var:2
metal-hit: struck*1=.7 mat:metal f:1500 hard:1 ring:.6; struck*.3 mat:plate f:620 ring:.4; crack=.05*.4 n:2 spread:.01 | dur:.7 var:4
plant-hit: rustle=.2*1 rate:2000; crack=.08*.5 mat:wood f:800 n:3 spread:.03; swing=.14*.3 f:1700 | dur:.3 var:4
plant-break: rustle=.4*1 rate:2200 r:.25; crack=.14*.7 mat:wood f:700 n:5 spread:.07 | dur:.6 var:2
mushroom-hit: squelch=.12*.7 f:480; struck*.5=.12 mat:hollow f:240 hard:.2; thump*.4 f:130 d:.03 | dur:.3 var:3
clay-hit: thump*.7 f:98 d:.045; grains=.14*.9 rate:1500 f:1000; squelch=.1*.35 f:380 | dur:.35 var:3
sand-dig: grains=.24*1 rate:4000 f:1900 q:.6 tick:.001; thump*.35 f:92 d:.03; struck*.2=.2 mat:metal f:1100 ring:.15 | dur:.4 var:3
soil-dig: grains=.2*1 rate:1700 f:1150; thump*.55 f:92 d:.05; struck*.3=.2 mat:metal f:1100 ring:.15 | dur:.4 var:3
ice-hit: icehit*1 | dur:.6 var:3
ice-break: iceburst*.9; debris@.08=.6*.4 mat:ice | dur:1.2 var:2
shell-pick: struck*.7 mat:pot f:1500; grains=.12*.5 rate:1500 f:2300 | dur:.35 var:2
sulfur-hit: struck*.8 mat:stone f:560; crumble=.25*.6 r:.15; sizzle@.03=.3*.2 r:.2 | dur:.5 var:3
meteor-hit: struck*.8=1 mat:metal f:620 ring:.9; struck*.8 mat:boulder; tone@.01=.8*.25 f:311 h:1/.4; spark*.2 | dur:1 var:3 wet:.2
`;

export const ITEM = `
wood: struck*.8 mat:wood f:360; struck@.05*.4=.12 mat:wood f:430 | dur:.25 var:2
stone: struck*.8 mat:stone f:560 hard:.6; struck@.045*.5=.1 mat:stone f:700 | dur:.25 var:2
metal: struck*.8=.35 mat:metal f:1050 ring:.35; struck@.05*.4=.3 mat:metal f:1300 ring:.25 | dur:.4 var:2
ingot: struck*.9=.5 mat:metal f:1480 ring:.5; struck@.03*.5=.3 mat:stone f:520 | dur:.55 var:2
gem: struck*.8=.5 mat:glass f:2500; struck@.05*.5=.5 mat:crystal f:2960 ring:.4; sparkle@.04=.3*.2 | dur:.6 var:2 wet:.12
bottle: struck*.8=.3 mat:glass f:1800 ring:.6; bubbles@.03=.18*.4 lo:420 hi:1100 rate:30 | dur:.4 var:2
paper: paper=.2*1; whoosh=.14*.15 f:2300 | dur:.28 var:2
cloth: cloth=.2*1 f:1300; cloth@.08=.14*.5 f:1700 | dur:.3 var:2
leather: cloth=.18*.8 f:800; creak@.02=.14*.35 f:520 rate:60; struck*.3=.08 mat:wood f:180 hard:.2 | dur:.3 var:2
food: struck*.6=.12 mat:wood f:230 hard:.25; cloth=.12*.5 f:1100; paper@.02=.1*.25 | dur:.25 var:2
produce: struck*.7=.12 mat:hollow f:270 hard:.3; rustle=.12*.5 rate:1100; thump*.3 f:140 d:.025 | dur:.25 var:2
leafy: rustle=.2*1 rate:1500; crack=.05*.3 mat:wood f:950 n:2 spread:.01 | dur:.28 var:2
seed: grains=.2*1 rate:320 f:2900 tick:.002; cloth=.1*.3 | dur:.28 var:2
powder: grains=.24*1 rate:3500 f:2500 q:.6 tick:.0007; cloth=.12*.3 f:900 | dur:.3 var:2
meat: squelch=.12*.7 f:460; thump*.6 f:115 d:.035; cloth=.08*.2 | dur:.25 var:2
liquid: bubbles=.24*.9 lo:380 hi:1200 rate:36; struck*.4=.15 mat:pot f:700 | dur:.35 var:2
egg: struck*.7=.09 mat:pot f:1250 hard:.4; struck@.06*.3=.08 mat:pot f:1350 hard:.3 | dur:.2 var:2
bone: struck*.8 mat:bone f:1000; struck@.05*.5=.1 mat:bone f:1250 | dur:.22 var:2
shell: struck*.7=.14 mat:pot f:1700; grains=.1*.3 rate:1200 f:2600 | dur:.25 var:2
key: struck*.7=.3 mat:metal f:2300 ring:.4; chain@.03=.2*.6 f:3000 rate:26 | dur:.45 var:2
coin: struck*.9=.4 mat:coin; struck@.055*.6=.4 mat:coin f:4500; grains=.02*.3 rate:6000 f:9000 hp:6000; grains@.055=.02*.2 rate:6000 f:9000 hp:6000 | dur:.5 var:2
pouch: coins*.8 n:6 spread:.3 f:3300; cloth=.18*.6 f:900 | dur:.5 var:2
electronic: click*.7 f:1500; struck@.03*.4=.1 mat:plastic f:1100; tone@.04=.06*.3 f:1760 wave:pulse | dur:.2 var:2
mechanical: struck*.7=.25 mat:metal f:760 ring:.25; ratchet@.04=.12*.5 rate:30 | dur:.35 var:2
plastic: struck*.8 mat:plastic f:820; struck@.05*.5=.08 mat:plastic f:980 | dur:.2 var:2
rope: cloth=.2*.7 f:1000; creak@.02=.15*.3 f:620 rate:50 | dur:.28 var:2
magic: struck*.6=.8 mat:crystal f:1318 ring:.7; sparkle@.02=.5*.5 scale:lydian; tone=.4*.2 f:660 to:990 | dur:.9 var:2 wet:.35 t60:1.4
relic: struck*.6=.3 mat:stone f:420; struck@.02=1*.5 mat:crystal f:587; tone@.02=.7*.3 f:146.83 h:1/.5/.3; whisper@.05=.6*.12 | dur:1.1 wet:.4 t60:1.8
fang: struck*.8 mat:bone f:1350; swing=.12*.25 f:2300 | dur:.25 var:2
slime: squelch=.2*1 f:460; drip@.1*.5 f:520 | dur:.35 var:2
dragon: struck*.7=.2 mat:plate f:760 ring:.2; scrape@.02=.14*.3 f:900; flame@.02=.35*.15 size:.5 | dur:.45
box: struck*.8 mat:hollow f:230; rattle@.05=.2*.35 mat:wood rate:22; blip@.1=.1*.25 f:660 to:990 | dur:.4
feather: air=.2*.6 f:2600 a:.04 r:.12; cloth=.12*.3 f:2600 | dur:.28 var:2
drink-potion: suckpop*.6; gulp@.18*.8 f:250; gulp@.36*.85 f:275; gulp@.54*.85 f:300; sparkle@.6=.6*.35; tone@.62=.4*.25 f:523 to:784 | dur:1.3 wet:.12
drink-poison: suckpop*.6; gulp@.18*.8 f:210; gulp@.38*.85 f:195; bubbles@.5=.6*.6 lo:180 hi:640 rate:24; tone@.6=.5*.35 f:392 to:233 wave:tri; sizzle@.6=.4*.2 | dur:1.3
drink: struck*.25=.15 mat:pot f:900; gulp@.1*.8 f:240; gulp@.28*.85 f:265; gulp@.46*.8 f:290 | dur:.8 var:2
eat-crunch: crack=.1*.8 mat:wood f:900 n:4 spread:.05; chew@.12=.6*1 f:2200 hz:4.5; gulp@.74*.4 f:210 | dur:1 var:2
eat-soft: chew=.65*1 f:950 hz:4; squelch@.05=.4*.25 f:620; gulp@.68*.45 f:205 | dur:.95 var:2
read-scroll: paper=.4*.9 f:2500; pad@.2=1*.4 f:293.66 chord:0/7/11; arp@.35*.6 f:587.33 notes:0/6/7/11/12 gap:.07 voice:chime ring:.8; sparkle@.4=.7*.35 scale:lydian; whoosh@.3=.6*.35 f:1300 | dur:1.6 wet:.4 t60:1.8
plant-seed: grains=.12*.8 rate:1500 f:1200; drip@.06*.5 f:480; thump@.09*.4 f:105 d:.03; grains@.16=.12*.6 rate:1300 f:1100 | dur:.4 var:3
use-fertilizer: grains=.35*1 rate:900 f:2000; sparkle@.25=.5*.4; drip@.3*.4 f:620 | dur:.9
use-repair: ratchet=.3*.8 rate:20; struck@.38*.8=.4 mat:metal f:1100; struck@.56*.8=.4 mat:metal f:1150; chime@.72*.6 f:1568 | dur:1.2
throw-bomb: sizzle=.5*.7 f:4600; crackle=.5*.5 rate:40; whoosh@.05=.4*.7 f:900 peak:.4 | dur:.55
equip-cloth: cloth=.24*1 f:1200; cloth@.14=.16*.6; latch@.24*.25 f:2300 | dur:.45
equip-leather: cloth=.2*.8 f:850; creak@.05=.2*.45 f:480 rate:50; latch@.24*.5 f:1600 | dur:.5
equip-metal: struck*.7=.35 mat:plate f:520 ring:.35; chain@.03=.25*.5; latch@.25*.8 f:900; struck@.27*.5=.3 mat:plate f:410 ring:.3 | dur:.7
equip-gold: struck*.7=.6 mat:plate f:700 ring:.5; chain@.03=.25*.4 f:2700; latch@.25*.7 f:1200; chime@.27*.45 f:1568 | dur:1 wet:.15
equip-crystal: struck*.8=.9 mat:crystal f:988; struck@.12*.6=.8 mat:crystal f:1480; latch@.25*.4 f:1700; sparkle@.2=.5*.35 | dur:1.1 wet:.3
equip-magic: cloth=.2*.6; whoosh=.4*.4 f:1500; arp@.12*.7 f:659.26 notes:0/7/12 gap:.07 voice:chime ring:.7; pad@.1=.8*.35 f:329.63 chord:0/7/11 | dur:1.1 wet:.35 t60:1.5
equip-ring: struck*.7=.4 mat:coin f:3000 ring:1.3; chime@.08*.6 f:1760; sparkle@.12=.4*.3 | dur:.8 wet:.2
equip-fire: cloth=.2*.6; ignite@.05*.7; flame@.08=.6*.5 size:.8 r:.4 | dur:.8
equip-ice: cloth=.2*.6; freeze@.05=.45*.7; struck@.35*.5=.6 mat:glass f:2100 | dur:1 wet:.2
`;

export const WEAPON = `
arrow: whoosh=.3*1 f:2400 peak:.15; harp=.22*.45 f:122 bright:.9 | dur:.4 var:3
battle-axe: whoosh=.34*1 f:680 peak:.5 body:1; swing@.05=.24*.35 f:1300; grunt@.02=.18*.2 f:170 | dur:.4 var:3
boomerang: flap=.75*1 hz:13 f:850; whoosh=.75*.4 f:1100 peak:.5 | dur:.8 var:2
copper-sword: swing=.24*1 f:1600 steel:.2; struck@.02*.1=.3 mat:metal f:1200 | dur:.35 var:3
crossbow: latch*.4 f:900; harp@.02=.2*.7 f:95 bright:.9; struck@.02*.8 mat:wood f:200; whoosh@.02=.3*1 f:2600 peak:.12 | dur:.45 var:3
crystal-shield: struck*.8=1 mat:crystal f:784 ring:1; struck*.6 mat:plate f:480 ring:.4; thump*.6 f:92 | dur:1 var:3 wet:.15
crystal-sword: swing=.24*.9 f:2100 steel:.4; struck@.05*.35=.8 mat:crystal f:1760; sparkle@.06=.35*.2 | dur:.8 var:3 wet:.2
dagger: swing=.13*1 f:2900 steel:.4 | dur:.2 var:3
explosive-arrow: whoosh=.3*.9 f:2100 peak:.15; harp=.22*.4 f:122 bright:.9; sizzle=.35*.5 f:4600 | dur:.45 var:2
fire-arrow: whoosh=.32*.9 f:1900 peak:.2; harp=.22*.4 f:122 bright:.9; ignite*.6 size:.7; flame@.03=.35*.5 size:.8 r:.2 | dur:.5 var:2
fire-staff: charge=.16*.3 f:200; ignite@.12*1 size:1.2; flame@.13=.6*.7 size:1.4 r:.4; whoosh@.12=.35*.6 f:900 peak:.2 | dur:.9 var:2
golden-shield: struck*1=1 mat:plate f:430 ring:1; struck*.4=.8 mat:metal f:1318 ring:.8; thump*.7 f:88 | dur:1 var:3
golden-sword: swing=.24*1 f:1900 steel:.35; struck@.04*.25=.7 mat:metal f:1760 ring:.7 | dur:.6 var:3
greatsword: whoosh=.4*1 f:620 peak:.55 body:1; swing@.08=.28*.5 f:1200 steel:.4; struck@.15*.15=.7 mat:blade f:760 | dur:.55 var:3
ice-arrow: whoosh=.3*.9 f:2700 peak:.15; harp=.22*.4 f:122 bright:.9; freeze=.35*.5; struck@.02*.2=.4 mat:glass f:2600 | dur:.5 var:2
ice-staff: freeze=.22*.6; icehit@.14*.7; whoosh@.12=.35*.6 f:2100 peak:.2; sparkle@.15=.5*.25 f:3136 | dur:.9 var:2 wet:.2
iron-shield: struck*1=.8 mat:plate f:320 ring:.7; thump*.8 f:80; crack=.05*.3 n:2 spread:.01 | dur:.8 var:3
iron-sword: swing=.25*1 f:1750 steel:.3 | dur:.35 var:3
lightning-staff: charge=.15*.35 f:240; spark@.12*1; zap@.13=.4*.7 r:.25 snaps:50; bolt@.13*.4 tail:0 | dur:.9 var:2
longbow: creak=.3*.4 f:480 rate:40 up:1.8 r:.02; harp@.3=.3*.65 f:92 bright:.9; whoosh@.3=.4*1 f:2200 peak:.14; struck@.3*.35=.1 mat:wood | dur:.75 var:3
magic-bow: harp=.8*.6 f:293.66 bright:.8; harp@.01=.8*.5 f:440 bright:.8; whoosh=.35*.8 f:2400 peak:.15; sparkle@.02=.6*.35 scale:lydian | dur:1 var:2 wet:.3
magic-staff: charge=.18*.35 f:260 wave:tri; arcanehit@.15*.8; whoosh@.14=.35*.5 f:1500 peak:.2; tone@.15=.5*.3 f:523 to:262 | dur:1 var:2 wet:.3
magic-wand: tone=.06*.4 f:880 to:1760; arp@.03*.7 f:1046.5 notes:0/7/12 gap:.04 voice:chime ring:.5; whoosh=.25*.5 f:2600; sparkle@.05=.4*.4 | dur:.7 var:3 wet:.25
obsidian-sword: swing=.24*1 f:1500 steel:.2 weight:.5; struck@.04*.2=.3 mat:glass f:900; dread@.02=.4*.2 f:73 | dur:.45 var:3
poison-staff: bubbles=.2*.5 lo:300 hi:1200 up:1; venompop@.14*.8; whoosh@.12=.35*.5 f:1000 peak:.2; steam@.18=.5*.3 f:1700 r:.3 | dur:.9 var:2
spear: whoosh=.2*1 f:1700 peak:.6 sharp:2.8; cloth=.08*.2 | dur:.28 var:3
steel-sword: swing=.23*1 f:2050 steel:.5; struck@.03*.15=.5 mat:blade f:2100 | dur:.45 var:3
stone-sword: whoosh=.28*1 f:1000 peak:.5 body:.8; grains@.05=.12*.12 rate:700 | dur:.35 var:3
wooden-bow: creak=.18*.35 f:560 rate:44 up:1.6 r:.02; harp@.18=.24*.6 f:138 bright:.8; whoosh@.18=.3*.9 f:2400 peak:.14 | dur:.55 var:3
wooden-shield: struck*1 mat:wood f:240 hard:.9 ring:1.6; struck*.5 mat:hollow f:330; struck*.15=.2 mat:metal f:1300 ring:.3; thump*.3 f:110 | dur:.5 var:3
wooden-sword: whoosh=.24*1 f:1250 peak:.45 | dur:.3 var:3
sword-hit: cut*1; struck*.3=.5 mat:blade f:1800 | dur:.5 var:4
blunt-hit: flesh*1; struck*.5=.2 mat:wood f:160 | dur:.4 var:4
arrow-hit: struck*1 mat:wood f:520 hard:.7 lp:3500; crack=.08*.5 mat:wood n:3 spread:.02 lp:2500 | dur:.45 var:3
draw: scrape=.22*.6 mat:blade f:1300; struck@.2*.5=.7 mat:blade f:1900 | dur:.8 var:2
`;

export const TOOL = `
advanced-sprinkler: sprinkler*.9 rate:9; rain*.6 rate:700 heavy:.2; stream*.2 size:.6 | loop dur:2
axe: whoosh@0=.17*.12 f:900 peak:.9; struck@.16*1 mat:wood f:330 hard:.6 lp:3000; thump@.16*.35 f:120 d:.012; crack@.16=.1*.5 mat:wood n:3 spread:.025 lp:1800 | dur:.55 var:3
backpack: cloth=.24*.8 f:1000; latch@.04*.35 f:2000; cloth@.18=.2*.5 | dur:.45
bucket: struck*.5=.4 mat:plate f:480 ring:.35; splash@.1*.8 size:.9; bubbles@.12=.5*.6 lo:260 hi:900 up:1 rate:46 | dur:.8 var:2
bug-net: whoosh=.3*.9 f:1500 peak:.5; cloth@.2=.18*.6 f:2400 | dur:.42 var:3
chainsaw: motor*.9 f:98 rough:.9 whine:.5; sawing*.6; crackle*.2 rate:40 | loop dur:1.6
compass: latch*.4 f:2300; tick@.12*.4 f:2700; tick@.22*.3 f:2600 | dur:.35
fishing-bait: squelch=.12*.7 f:620; drip@.12*.6 f:640 | dur:.35
fishing-hook: struck*.6=.3 mat:metal f:2900 ring:.12; whistle@.03=.2*.12 f:2600 to:1800; drip@.25*.7 f:680 | dur:.5
fishing-rod: whoosh=.28*.9 f:1500 peak:.6; ratchet@.2=.4*.5 rate:42 up:.5; drip@.62*.7 f:540 | dur:.85 var:2
golden-sprinkler: sprinkler*.9 rate:12; rain*.7 rate:900 heavy:.25; sparkle*.15 rate:4 | loop dur:2
grappling-hook: whoosh=.35*.8 f:1200 peak:.4; chain=.42*.6 rate:36; struck@.42*1=.5 mat:metal f:1300; crack@.42=.08*.4; ratchet@.55=.35*.5 rate:26 | dur:1
hammer: whoosh=.16*.2 f:780 peak:.9; struck@.15*.9=.6 mat:anvil f:1450 ring:.6; struck@.15*.7 mat:wood f:200; thump@.15*.6 f:92 | dur:.7 var:3
hand-drill: motor=.6*.7 f:130 whine:1 a:.06 r:.1; grains=.6*.6 rate:1500 f:2600; scrape=.6*.4 f:900 | dur:.7
hoe: whoosh=.17*.5 f:850 peak:.9; thump@.16*.8 f:92; grains@.16=.2*.9 rate:1500 f:1250; struck@.16*.3=.2 mat:metal f:1200 ring:.15 | dur:.5 var:3
irrigation-pipe: stream*.7 size:.8 foam:.2; bubbles*.4 lo:220 hi:800 rate:16; hum*.05 | loop dur:3 wet:.2
jackhammer: struck@0,.05,.1,.15,.2,.25,.3,.35,.4,.45,.5,.55*.6=.08 mat:metal f:700 ring:.15; thump@0,.05,.1,.15,.2,.25,.3,.35,.4,.45,.5,.55*.7=.06 f:95 d:.018; crumble*.5; motor*.3 f:80 | loop dur:.6
lantern: click*.5 f:1500; struck@.02*.3=.3 mat:glass f:1700; ignite@.06*.5 size:.5 | dur:.5
magnifying-glass: struck*.4=.4 mat:glass f:2300; tone@.03=.25*.3 f:880 to:1174 wave:tri; tone@.2=.25*.3 f:1318 wave:tri | dur:.6 wet:.15
milking-bucket: milk@0,.4,.8,1.2*.8=.22; bubbles*.25 lo:300 hi:900 rate:8 | dur:1.5
pickaxe: whoosh=.17*.04 f:900 peak:.9; struck@.16*1 mat:stone f:1100 hard:1; struck@.16*.45 mat:metal f:2900 ring:.12; thump@.16*.2 f:140 d:.012; debris@.19=.12*.07 rate:40 | dur:.6 var:3
scarecrow: rustle=.3*.9 rate:1500 f:2900; creak@.05=.3*.3 f:300; struck*.3 mat:wood f:210 | dur:.5
scythe: whoosh=.34*1 f:1300 peak:.55; swing@.05=.28*.6 f:2100 steel:.6; rustle@.14=.3*.8 rate:2000 r:.15 | dur:.5 var:3
seed-bag: cloth=.16*.4; grains@.05=.3*1 rate:420 f:2700 tick:.002 | dur:.42 var:3
shears: snip@0,.22,.44*1=.14; rustle=.55*.2 rate:700 | dur:.65 var:2
shovel: struck*.4=.2 mat:metal f:1100 ring:.2; grains@.01=.22*1 rate:1700 f:1150; thump@.01*.5 f:95; grains@.24=.22*.5 rate:900 f:1400 | dur:.5 var:3
sickle: swing=.18*.9 f:2300 steel:.6; rustle@.05=.2*.7 rate:1900; crack@.07=.08*.3 mat:wood f:900 | dur:.32 var:3
sprinkler: sprinkler*1 rate:6; rain*.5 rate:500 heavy:.1 | loop dur:2
treasure-detector: tone@0,.5,.9,1.2,1.4,1.55,1.68,1.79*.6=.07 f:1174 wave:tri exact:1; hum=1.9*.15 f:120 | dur:2
watering-can: rain=.9*1 rate:650 r:.25 heavy:.1; bubbles@.05=.8*.4 lo:700 hi:2400 rate:40; stream=.8*.25 size:.6 r:.2; struck*.12=.2 mat:plate f:520 | dur:1 var:2
`;

export const PARTICLE = `
coin: coins*1 n:5 | dur:.7 var:2
crystal-shard: shatter*1 mat:crystal n:14 | dur:.9 wet:.15
electric-arc: zap*1 | loop dur:2
feather: air=.4*.6 f:2300 a:.1 r:.25; cloth=.3*.25 f:2600 | dur:.45
ice-shard: shatter*1 mat:ice n:14; struck*.3=.5 mat:glass f:2600 | dur:.7
metal-chip: debris=.6*1 mat:metal rate:22 | dur:.8
petal: rustle*.5 rate:280 f:4800; air*.4 f:1500 | loop dur:3
holy: choir*.6 f:392 chord:0/7/12 vowel:u; sparkle*.5 rate:6 | loop dur:3 wet:.5 t60:2.2
magic: sparkle*.8 scale:lydian rate:9; pad*.35 f:233 chord:0/7/11 | loop dur:3 wet:.5 t60:2
poison: bubbles*.9 lo:200 hi:850 rate:14; sizzle*.15 | loop dur:2
rune: pad*.5 f:174.6 chord:0/6/7; whisper*.15; chime@.4,1.9*.3 f:698 | loop dur:3 wet:.5 t60:2.2
shadow: whisper*.6; dread*.6 f:52 | loop dur:3 wet:.4 t60:2
shockwave: boom=1*1 bright:.5 dirt:0; whoosh=.5*.6 f:460 peak:.12; rumble@.02=.8*.4 r:.7 | dur:1.2
spark: crackle*1 rate:28 f:3600; sizzle*.2 | loop dur:2
steam: steam*1; air*.2 f:900 | loop dur:2
bubbles: bubbles*1 rate:16 | loop dur:2
spray: rain*.8 rate:900 heavy:.3; air*.4 f:3400 | loop dur:2
wind: wind*1 f:620 | loop dur:3
wood-chip: debris=.6*1 mat:wood rate:22 | dur:.8
stone-chip: debris=.6*1 mat:stone rate:24 | dur:.8
soil: grains=.3*1 rate:1200 f:1200; debris@.05=.4*.3 | dur:.6
`;
