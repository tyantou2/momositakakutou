(function (root) {
  "use strict";
  const clamp = (n, min, max) => Math.max(min, Math.min(max, n));
  const bounded = (n, fallback, min, max) => Number.isFinite(n) ? clamp(Math.round(n), min, max) : fallback;
  const stats = [
    ["speed", "移動", "歩いて相手との間合いを変える速さ"],
    ["toughness", "耐久", "最大体力"],
    ["power", "威力", "パンチと必殺技のダメージ"],
    ["tempo", "発生", "弱・強パンチが当たるまでの速さ"],
    ["stamina", "持久", "スタミナの最大値と回復速度"],
    ["dodge", "回避", "ステップ移動と無敵の長さ"],
    ["guard", "防御", "ガード時のスタミナ消費と削りを軽減"]
  ];
  const presets = {
    balanced: { name: "バランス", speed: 5, power: 5, bonus: { stamina: 4, dodge: 3, guard: 3 } },
    speed: { name: "スピード", speed: 8, power: 4, bonus: { stamina: 4, dodge: 5, guard: 1 } },
    power: { name: "パワー", speed: 5, power: 8, bonus: { stamina: 5, dodge: 3, guard: 2 } },
    tank: { name: "タフ", speed: 2, power: 6, bonus: { stamina: 4, dodge: 1, guard: 5 } }
  };
  const moves = {
    morph:{label:"二面変身",type:"村長専用",icon:"◇",wind:1,beats:[],end:66,reach:0,damage:0,stun:0,push:0,stop:0,step:0,color:"#83e4d8",detail:"各50%でテルマエ／野崎へ12秒変身。形態は選べない。再使用1秒の専用技2つが追加される。"},
    bathwall:{label:"ローマ式浴場建築",wind:22,beats:[0],end:28,cost:18,reach:0,damage:0,stun:0,push:0,stop:0,step:0,color:"#b8eedf"},
    geyser:{label:"間欠泉噴出",wind:27,beats:[0],end:30,cost:24,reach:65,damage:16,stun:20,push:95,stop:4,step:0,color:"#9beaff"},
    shot:{label:"公安・制圧射撃",wind:14,beats:[0],end:32,cost:18,reach:420,damage:14,stun:16,push:135,stop:3,step:0,color:"#ffd29a"},
    flank:{label:"公安・回り込み制圧",wind:16,beats:[0],end:34,cost:22,reach:100,damage:13,stun:20,push:235,stop:5,step:900,color:"#bac8ff"},
    azure: { label:"蒼閃・一文字", type:"ゃん専用", icon:"⚡", wind:21, beats:[0,7,14], end:36, reach:134, damage:15, guardDamage:30.7, stun:14, push:35, stop:4, step:225, color:"#6bf2ff", detail:"蒼い残像を残して踏み込む三連撃。初撃命中で連続ヒットし、最後の一撃で吹き飛ばす。外した後は隙が大きい。" },
    light: { label: "弱パンチ", wind: 10, beats: [0], end: 17, cost: 10, guardDamage:4, reach: 96, damage: 7, stun: 12, push: 78, stop: 3, step: 116 },
    heavy: { label: "強パンチ", wind: 24, beats: [0], end: 33, cost: 24, guardDamage:47.5, reach: 133, damage: 16, stun: 26, push: 310, stop: 8, step: 132 },
    rush: { label: "百花ラッシュ", type: "ラッシュ", icon: "≋", wind: 13, beats: [0,8,16,24], end: 25, reach: 125, damage: 10, guardDamage:23.1, stun: 14, push: 45, stop: 3, step: 98, color: "#ff97b5", detail: "近距離で４連打。初撃が命中すると残り３発も必ずつながる。" },
    crush: { label: "白桃砕き", type: "ヘビー", icon: "✦", wind: 29, beats: [0], end: 34, reach: 154, damage: 48, guardDamage:153.475, stun: 31, push: 435, stop: 9, step: 117, guardScale: 1.75, color: "#ffbd7d", detail: "大きく溜める一撃。ガードを大きく削るが、外すと隙が長い。" },
    counter: { label: "返しの一閃", type: "カウンター", icon: "⤺", wind: 1, beats: [], end: 42, reach: 164, damage: 41, guardDamage:76.3, stun: 27, push: 352, stop: 8, step: 0, color: "#cbafff", detail: "構えてから約0.33秒間、相手の打撃に自動で反撃。読まれると隙が残る。" },
    comet: { label: "飛桃ストレート", type: "接近攻撃", icon: "➜", wind: 19, beats: [0], end: 30, reach: 128, damage: 38, guardDamage:70.6, stun: 26, push: 331, stop: 7, step: 495, color: "#8de9f4", detail: "最大約157の距離を一気に詰める一発。接近中に打たれると中断する。" }
  };
  const specials = ["rush", "crush", "counter", "comet"];
  const cutins={
    momokage:{key:"crush",element:"crush-video",start:.30,end:3.75,title:800,frames:255,lunge:10,release:"crushRelease",voiceLead:.60,voice:"assets/momokage-super-v31.mp3",voiceDuration:.811,dialogue:{time:85/60,src:"assets/momokage-dialogue-v32.mp3",duration:.416,text:"いくぞっ！"}},
    momonosuke:{key:"rush",element:"rush-video",start:0,end:241/60,title:800,frames:289,lunge:6,release:"rushRelease",voiceLead:.30,voice:"assets/momonosuke-super-v31.mp3",voiceDuration:.864,dialogue:{time:1.60,src:"assets/momonosuke-dialogue-v32.mp3",duration:.693,text:"いくよっ！"}},
    yan:{key:"azure",element:"azure-video",start:0,end:4.7,title:0,frames:282,lunge:6,release:"azureRelease",soundtrack:"assets/yan-azure-soundtrack-v13.m4a",embeddedTitle:true,embeddedFlash:true,mirror:false},
    'headman-nozaki':{key:'morph',form:'nozaki',element:'headman-nozaki-video',start:0,end:121/24,title:0,frames:303,release:'morphRelease',soundtrack:'assets/headman-nozaki-soundtrack-v1.m4a',embeddedTitle:true,embeddedFlash:true,skipReturnFlash:true,mirror:false},
    'headman-thermae':{key:'morph',form:'thermae',element:'headman-thermae-video',start:0,end:138/24,title:0,frames:345,release:'morphRelease',soundtrack:'assets/headman-thermae-soundtrack-v1.m4a',embeddedTitle:true,embeddedFlash:true,skipReturnFlash:true,mirror:false}
  };
  const moviesFor=f=>f?.id==='headman'?[cutins['headman-thermae'],cutins['headman-nozaki']]:cutins[f?.id]?[cutins[f.id]]:[];
  const movieFor=shot=>{const id=shot?.a?.data?.id,form=shot?.form||shot?.a?.shift?.pending||shot?.a?.shift?.form;const clip=cutins[id==='headman'?'headman-'+form:id];return clip?.key===shot?.key?clip:null;};
  const voiceSlots = { start: "試合開始", attack: "攻撃", special: "必殺技", damage: "被弾", win: "勝利" };
  const colors = {
    skin: ["#ffd2ae","#e9aa7b","#bd774e","#855140","#f2a7a6","#ffe6cb","#dc9870","#684238","#f8dbc1","#ecc19d","#dca377","#c48a68","#a9684c","#915d49","#704634","#52352c"],
    eyeColor: ["#382838","#1d1c23","#75472e","#6082a5","#4e8975","#7d5b92","#ae7236","#9dc2dc","#28644b","#7a4a38","#596878","#aa6281"],
    hairColor: ["#2b2138","#512c4c","#813e36","#f3c577","#69a9a7","#d3d2ee","#17151a","#474044","#6e5041","#9a694c","#b89a76","#e1bb6d","#f1dfb3","#b95b45","#993a45","#eaa9ad","#8a64a6","#4e6799","#4b8178","#dedbd4"],
    cloth: ["#ad3965","#3e539f","#357c70","#714eab","#c37a37","#474354","#e84b4b","#eb8c3a","#e5c75a","#7dae5c","#49aab4","#4479c5","#b26bbb","#ec91af","#efe7d9","#282734"],
    glove: ["#ed567c","#6baeea","#da9744","#63b891","#b787e8","#f0d8bc","#d73740","#272838","#f2f1e9","#6456ad","#358a96","#e8ad36"],
    browColor:["#2b2138","#17151a","#6e5041","#b89a76","#d3d2ee","#993a45"],
    glassesColor:["#211c29","#8b5937","#c7a45d","#e4e0d8","#ad3965","#3e539f"],
    lipColor:["#833c4e","#b35f70","#c8455c","#9b5242","#e88d96","#694556"],
    pantsColor:["#403958","#22232d","#65596b","#596c89","#9d7b63","#e8dfd3","#385c4f","#853e51"],
    shoeColor:["#2d243f","#202125","#eee9e4","#765244","#bc4355","#4669a1","#bd8a40","#657d59"],
    accessoryColor:["#e9bf72","#dedfe6","#de6578","#6ca4d6","#8bc6a3","#9d75bc","#29263a","#f6eee0"]
  };
  const looks = {
    hair:["流し髪","ショート","ツイン","ポニーテール","丸刈り","ロング","お団子","とがり髪","センター分け","ボブ","逆立ち","前髪ぱっつん","短髪・左分け","短髪・右分け","短髪・前髪","ショートボブ","外はねボブ","内巻きボブ","ロング・左分け","ロング・右分け","ロング・前髪","ウェーブロング","三つ編み","ハーフアップ","高いポニーテール","低いポニーテール","サイドテール","ツイン三つ編み","ふわふわ","くせ毛","モヒカン","坊主","スキンヘッド","オールバック","七三分け","マッシュ"],
    hairFront:["おまかせ","左流し","右流し","センター分け","ぱっつん","短い前髪","斜め前髪","M字","ジグザグ","ふんわり","分け目なし","後ろ流し","おでこ出し","丸い前髪","ななめマッシュ","割れ前髪","ゆるいカール","斜め分け・横髪","流れる斜め前髪","長い分け前髪","ふくらみ分け・短い毛束","ふくらみ分け・長い毛束"],
    hairBack:["おまかせ","ショート","ボブ","ロング","ウェーブ","ポニーテール","ツインテール","三つ編み","お団子","サイドテール","刈り上げ","ふんわり","外はね","低めの二つ結び","ふんわり低い二つ結び"],
    outfit:["道着","ジャケット","ノースリーブ","パーカー","スポーツ","Tシャツ","シャツ","ベスト","ストライプ","チャンピオン","柔道着","ユニフォーム","白えりセーター"],
    bottom:["長ズボン","ショートパンツ","スカート"], socks:["なし","短い靴下","長い靴下"],
    eyes:["凛々しい","穏やか","快活","たれ目","つり目","細目","まんまる","大きい瞳","半目","眠そう","きらきら","まつ毛","切れ長","三日月","やさしい","鋭い"],
    eyelashes:["なし","目尻に一本","目尻に二本","上向き三本"], faceView:["斜め顔","正面顔"], hairPartFlip:["そのまま","左右反転"], face:["標準","丸顔","面長","卵形","四角","逆三角","ひし形","小顔","ほっそり","ふっくら","角ばった","やわらか","丸い頬・小さなあご"],
    brows:["標準","太い","細い","上がり","下がり","直線","短い","長い","山形","やわらか","困り眉","きりり"],
    nose:["標準","小さい","丸い","点","三角","すっと","丸鼻","小さな線","立体"],
    mouth:["標準","笑顔","きりっと","にっこり","への字","開いた口","小さな口","大きな笑顔","まっすぐ","にやり","おどろき","厚い唇"],
    glasses:["なし","四角","丸","サングラス","細い四角","大きな丸","楕円","スポーツ","ブロー","ハート"],
    facialHair:["なし","口ひげ","あごひげ","短いひげ","フルひげ","カイゼル","やぎひげ"],
    mark:["なし","ほくろ","そばかす","傷","泣きぼくろ","ほおの傷","星","ハート","左右そばかす"],
    faceDetail:["なし","頬を赤く","頬のくぼみ","目の下の線","額のしわ","笑いじわ","薄いそばかす","ほお紅"],
    ears:["標準","小さい","大きい","丸い","とがった"],
    headwear:["なし","はちまき","鉢巻き結び","キャップ","ニット帽","ベレー帽","リボン","小さな王冠","ヘアバンド"],
    earrings:["なし","ピアス","大きなピアス","フープ","星","しずく","イヤリング"],
    eyeSize:["小","標準","大"], eyeSpacing:["狭い","標準","広い"]
  };
  // Independent visual parts yield over 169 front/back combinations, in
  // addition to the original hairstyles; names refer to our own artwork.
  looks.eyes.push(...Array.from({length:44},(_,i)=>`目のスタイル ${i+17}`));
  looks.eyes.push("丸い白目・小さな瞳","縦長・大きな瞳","黒目がちな縦長","細い縦長の瞳","丸い黒目・小さな白目");
  looks.brows.push(...Array.from({length:12},(_,i)=>`眉のスタイル ${i+13}`));
  looks.brows.push("細い上弧","細い短い弧");
  looks.nose.push(...Array.from({length:9},(_,i)=>`鼻のスタイル ${i+10}`));
  looks.mouth.push(...Array.from({length:24},(_,i)=>`口のスタイル ${i+13}`));
  looks.glasses.push(...Array.from({length:10},(_,i)=>`眼鏡のスタイル ${i+11}`));
  const faceAdjustments = {
    bodySize:[-4,0], headSize:[-4,3], faceWidth:[-4,4], faceHeight:[-4,4], eyeVertical:[-5,5], eyeWidth:[-4,4], eyeHeight:[-4,4], eyeDistance:[-4,4],
    browVertical:[-5,5], browAngle:[-4,4], noseVertical:[-5,5], noseSize:[-4,4], mouthVertical:[-5,5], mouthWidth:[-4,4],
    glassesVertical:[-5,5], glassesSize:[-4,4], markVertical:[-5,5], markHorizontal:[-5,5], browSize:[-4,4], browDistance:[-4,4], noseHorizontal:[-5,5], mouthHorizontal:[-5,5], facialHairVertical:[-5,5], eyeAngle:[-4,4], glassesWidth:[-4,4], glassesHorizontal:[-5,5], mouthHeight:[-4,4], hairFrontVertical:[-4,4], earVertical:[-4,4], earSize:[-4,4], whiteWidth:[-4,4],whiteHeight:[-4,4],pupilWidth:[-4,4],pupilHeight:[-4,4],hairWidth:[-4,4],hairHeight:[-4,4]
  };
  function bonus(input) {
    let remaining = 10;
    const result = {};
    for (const key of ["stamina","dodge","guard"]) {
      result[key] = bounded(input?.[key], 0, 0, Math.min(5, remaining));
      remaining -= result[key];
    }
    return result;
  }
  function normalize(record = {}) {
    const voice = {};
    for (const tag of Object.keys(voiceSlots)) {
      const file = record.voice?.[tag];
      if (file && typeof file.name === "string" && typeof file.data === "string"
        && file.data.length <= 351000 && /^data:audio\/[a-z0-9.+-]+;base64,[a-zA-Z0-9+/=]+$/i.test(file.data)) {
        voice[tag] = { name: file.name.slice(0,80), data: file.data };
      }
    }
    const oldHeight = typeof record.id === "string" && record.id.startsWith("custom-") && record.heightScale !== 10;
    const height = oldHeight ? bounded(record.height, 3, 1, 5) + 3 : bounded(record.height, 6, 1, 10);
    const look = {};
    for (const [key, choices] of Object.entries({ ...looks, ...colors })) {
      look[key] = bounded(record.look?.[key], key === "eyeSize" || key === "eyeSpacing" ? 1 : 0, 0, choices.length - 1);
    }
    for (const [key, range] of Object.entries(faceAdjustments)) look[key]=bounded(record.look?.[key],0,range[0],range[1]);
    look.customHairEnabled=record.look?.customHairEnabled===1?1:0;
    look.customHair=Array.isArray(record.look?.customHair)?record.look.customHair.slice(0,12).filter(v=>v && (v.layer==='front'||v.layer==='back') && Array.isArray(v.points)).map(v=>({layer:v.layer,points:v.points.slice(0,96).filter(p=>Array.isArray(p)&&Number.isFinite(p[0])&&Number.isFinite(p[1])).map(p=>[bounded(p[0],0,-80,80),bounded(p[1],-150,-215,-75)])})).filter(v=>v.points.length>=3):[];
    return {
      id: typeof record.id === "string" ? record.id.slice(0,70) : "",
      name: String(record.name || "").trim().slice(0,16) || "新しいファイター",
      height, heightScale: 10,
      speed: bounded(record.speed, 5, 1, 10), power: bounded(record.power, 5, 1, 10),
      bonus: bonus(record.bonus), look, special: specials.includes(record.special) ? record.special : "rush", voice
    };
  }
  function rosterEntry(data, style) {
    return { ...normalize(data), ...style };
  }
  const cast = [
    rosterEntry({ id:"momokage",name:"桃陰",height:8,speed:4,power:7,bonus:presets.power.bonus,special:"crush" },
      { image:"assets/momokage-v32.webp", epithet:"白桃一族の熱血先生", short:"熱血先生", accent:"#92afff", arm:"#293253", sprite:{ crop:[82,66,826,1297], align:.52, glove:[.87,.61], shoulder:[.78,.69] } }),
    rosterEntry({ id:"momonosuke",name:"もものすけ",height:1,speed:8,power:5,bonus:{stamina:5,dodge:4,guard:1},special:"rush" },
      { image:"assets/momonosuke-v32.webp", epithet:"好奇心いっぱいの桃の妖精", short:"桃の妖精", accent:"#ffa4be", arm:"#f6dce6", sprite:{ crop:[150,40,939,1087], align:.55, glove:[.82,.58], shoulder:[.76,.66] } })
  ];
  cast.push(rosterEntry({id:"yan",name:"ゃん",height:6,speed:6,power:5,bonus:{stamina:4,dodge:3,guard:3}},
    {special:"azure",image:"assets/yan.webp",epithet:"蒼閃を放つ桃下の挑戦者",short:"蒼閃の挑戦者",accent:"#6bf2ff",arm:"#23263e",mitt:"#343b4c",sprite:{crop:[22,55,548,760],align:.50,glove:[.88,.44],shoulder:[.64,.52]}}));
  cast.push(rosterEntry({id:"headman",name:"村長",height:9,speed:4,power:6,bonus:{stamina:4,dodge:2,guard:4}},
    {special:"morph",image:"assets/headman-normal-v34.webp",epithet:"二つの戦術へ変身する長身の指揮者",short:"二面変身",accent:"#9de6d6",arm:"#252132",mitt:"#18171f",sprite:{crop:[73,28,861,1493],align:.50,glove:[.77,.33],shoulder:[.66,.28]}}));
  const headmanForms={
    thermae:{...cast[3],id:"headman-thermae",name:"村長",image:"assets/headman-thermae-v34.webp",arm:"#e3ccaa",sprite:{crop:[176,8,648,1517],align:.50,glove:[.82,.30],shoulder:[.69,.25]}},
    nozaki:{...cast[3],id:"headman-nozaki",name:"村長",image:"assets/headman-nozaki-v34.webp",arm:"#25212c",sprite:{crop:[191,10,671,1518],align:.50,glove:[.82,.30],shoulder:[.67,.26]}}
  };
  function profile(fighter) {
    const { speed, power, height } = fighter;
    const toughness = 11 - speed;
    const tempo = 11 - power;
    const { stamina, dodge, guard } = Object.fromEntries(Object.entries(fighter.bonus).map(([k,v])=>[k,5+v]));
    const size = height - 6;
    const visual = .59 + .08 * (height - 1);
    return {
      speed, power, toughness, tempo, stamina, dodge, guard,
      walk: 174 + 11 * speed, hp: Math.round((475 + 6 * toughness) * .85), damage: .85 + .027 * power,
      wind: 1.15 - .029 * tempo, staminaMax: 76 + 4 * stamina, regen: 13 + 1.45 * stamina,
      inv: 10 + dodge, dodgeSpeed: 310 + 13 * dodge,
      guardCost: 1.12 - .056 * guard, chip: .19 - .014 * guard,
      visual, bodyHeight: 220 * visual, hurt: 43 + 1.2 * size, reach: 2.5 * size
    };
  }
  const controls = [
    { left:"ArrowLeft", right:"ArrowRight", jump:"ArrowUp", guard:"ArrowDown", light:"KeyS", heavy:"KeyD", back:"KeyQ", spot:"KeyW", special:"KeyE",skillA:"KeyA",skillB:"KeyF" },
    { left:"KeyJ", right:"KeyL", jump:"KeyI", guard:"KeyK", light:"KeyN", heavy:"KeyM", back:"KeyU", spot:"KeyO", special:"KeyP",skillA:"KeyY",skillB:"KeyH" }
  ];
  const keyLabels = { ArrowLeft:"←",ArrowRight:"→",ArrowUp:"↑",ArrowDown:"↓",
    KeyQ:"Q",KeyW:"W",KeyE:"E",KeyS:"S",KeyD:"D",KeyA:"A",KeyF:"F",KeyY:"Y",KeyH:"H",
    KeyJ:"J",KeyL:"L",KeyI:"I",KeyK:"K",KeyN:"N",KeyM:"M",KeyU:"U",KeyO:"O",KeyP:"P" };
  const api = { clamp, stats, presets, moves, specials, cutins, moviesFor, movieFor, voiceSlots, colors, looks, faceAdjustments, bonus, normalize, cast, headmanForms, profile, controls, keyLabels };
  root.Dojo = api;
  if (typeof module === "object") module.exports = api;
})(globalThis);



