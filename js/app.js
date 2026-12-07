(function(D) {
  "use strict";
  const $ = id => document.getElementById(id);
  const $$ = selector => [...document.querySelectorAll(selector)];
  const icons = {
    cpu:'<rect x="3" y="4" width="18" height="13" rx="2"/><path d="M8 21h8m-4-4v4m-4-10h.01m8 0h.01M10 13h4"/>',
    local:'<circle cx="8" cy="7" r="3"/><circle cx="17" cy="8" r="2.5"/><path d="M2 20v-2a5 5 0 0 1 5-5h2a5 5 0 0 1 5 5v2m2-6a5 5 0 0 1 6 5v1"/>',
    practice:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
    fight:'<path d="M4 12a2 2 0 0 1 2-2h2V6a2 2 0 0 1 4 0V5a2 2 0 0 1 4 0v1a2 2 0 0 1 4 0v7a5 5 0 0 1-2 4l-1 1v3H8v-3l-4-4a2 2 0 0 1 0-2Z"/><path d="M8 18h9m-9-8h4v3H8"/>',
    sound:'<path d="M11 5 6 9H3v6h3l5 4V5Zm4 4a4 4 0 0 1 0 6m2-9a8 8 0 0 1 0 12"/>',
    mute:'<path d="M11 5 6 9H3v6h3l5 4V5Zm5 5 5 5m0-5-5 5"/>',
    settings:'<path d="M3 7h18M3 17h18"/><circle cx="9" cy="7" r="2.5" fill="#231a2c"/><circle cx="15" cy="17" r="2.5" fill="#231a2c"/>'
  };
  const icon = key => '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">'+icons[key]+"</svg>";
  const modes = { cpu:"CPU対戦",local:"ローカル対戦",practice:"練習",online:"オンライン対戦" };
  const actionNames = { left:"左",right:"右",jump:"ジャンプ",guard:"ガード",light:"弱",heavy:"強",back:"後ろ回避",spot:"その場回避",special:"必殺",skillA:"専用技1",skillB:"専用技2" };
  const looks = { faceView:"顔の向き",face:"輪郭",ears:"耳の形",hair:"髪型",hairFront:"前髪",hairBack:"後ろ髪",hairPartFlip:"前髪の向き",hairColor:"髪の色",skin:"肌の色",eyes:"目の形",eyelashes:"まつ毛",eyeColor:"瞳の色",eyeSize:"目の大きさ",eyeSpacing:"目の間隔",brows:"眉毛",browColor:"眉の色",nose:"鼻",mouth:"口",lipColor:"口の色",glasses:"眼鏡",glassesColor:"眼鏡の色",facialHair:"ひげ",mark:"顔の特徴",faceDetail:"肌の特徴",headwear:"帽子・飾り",earrings:"耳飾り",accessoryColor:"飾りの色",outfit:"服",bottom:"ボトムス",socks:"靴下",cloth:"服の色",pantsColor:"ズボンの色",shoeColor:"靴の色",glove:"グローブの色" };
  const colorNames = {skin:["ピーチ","サンド","ブロンズ","ブラウン","ローズ","ライト","小麦","ダーク"],eyeColor:["こげ茶","黒","茶","青","緑","紫"],hairColor:["墨色","紫檀","栗色","金色","青緑","銀色"],cloth:["紅","藍","緑","紫","琥珀","炭色"],glove:["桃","水色","橙","若草","藤","生成り"]};
  const storageKey = "toukasonjuku.boxing.v1";
  const optionKey = "toukasonjuku.boxing.options.v1";
  function read(key, fallback) {
    try {
      return JSON.parse(localStorage.getItem(key)) ?? fallback;
    } catch {
      return fallback;
    }
  }
  const stored = read(storageKey,[]);
  let saved = Array.isArray(stored) ? stored.filter(x=>x && typeof x.id==="string" && x.id.startsWith("custom-")).slice(0,12).map(D.normalize) : [];
  const initialOptions=read(optionKey,{});
  const settings = {
    sound:initialOptions.sound!==false,
    motion:initialOptions.motion ?? !matchMedia("(prefers-reduced-motion: reduce)").matches,
    bgmVolume:Number.isFinite(initialOptions.bgmVolume)?D.clamp(initialOptions.bgmVolume,0,1):.65,
    sfxVolume:Number.isFinite(initialOptions.sfxVolume)?D.clamp(initialOptions.sfxVolume,0,1):.8,
    voiceVolume:Number.isFinite(initialOptions.voiceVolume)?D.clamp(initialOptions.voiceVolume,0,1):1,
    touchMode:["auto","on","off"].includes(initialOptions.touchMode)?initialOptions.touchMode:"auto",
    touchSize:Number.isFinite(initialOptions.touchSize)?D.clamp(initialOptions.touchSize,90,120):100,
    touchOpacity:Number.isFinite(initialOptions.touchOpacity)?D.clamp(initialOptions.touchOpacity,55,100):90
  };
  let mode="cpu", difficulty="normal", dummy="idle", screen="lobby", slot=0, editorTab="appearance";
  let selected=D.cast.slice(0,2).map(f=>f.id);
  let draft=fresh(), match=null, paused=false, fx=[], shake=0, accumulator=0, last=0;
  let returnFlash=0,returnTint="#fff0f7";
  let onlineSide=0, onlineEnded=false;
  let toastTimer, editorVersion=0, faceZoom=false, resultTimer=0;
  const keys = new Set(), queue=[null,null];
  const gameCodes = new Set(D.controls.flatMap(map=>Object.values(map)));
  const context = $("ring").getContext("2d");
  const preview = [$("preview0"),$("preview1")];
  const roster = () => [...D.cast,...saved];
  const network=new D.Online({status:()=>{if(screen==="lobby" && mode==="online")paintLobby();},start:options=>start(options),error:onlineError});
  const getFighter = i => mode==="online" && i===1 && network.remoteFighter?network.remoteFighter:roster().find(f=>f.id===selected[i]) || D.cast[i];
  const sideLabel = i => mode==="online"?(i===(screen==="battle"?onlineSide:0)?"YOU":"相手"):i===0 ? "1P" : mode==="local" ? "2P" : mode==="cpu" ? "CPU" : "DUMMY";
  const inBattle = () => screen==="battle" && match && !paused && match.phase!=="over";
  D.Touch.setup({canUse:()=>inBattle()&&!$("dialog").open,locked:()=>!!match?.inputLocked(match.fighters[mode==="online"?onlineSide:0]),gesture:()=>D.Audio.init()});
  function fresh() {
    const f=D.normalize(D.presets.balanced);f.look.faceView=1;return {...f,name:""};
  }
  function node(tag, cls, content) {
    const el=document.createElement(tag);
    if (cls) el.className=cls;
    if (content!==undefined) el.textContent=content;
    return el;
  }
  function button(label, fn, cls="button secondary") {
    const el=node("button",cls,label);
    el.type="button";
    el.addEventListener("click",fn);
    return el;
  }
  function choose(options,value,onChange) {
    const el=node("select");
    for (const [v,label] of options) el.add(new Option(label,v));
    el.value=value;
    el.addEventListener("change",()=>onChange(el.value));
    return el;
  }
  function notify(message) {
    const el=$("toast");
    clearTimeout(toastTimer);el.textContent=message;el.hidden=false;
    toastTimer=setTimeout(()=>{el.hidden=true;},2600);
  }
  function drawSound() {
    $("sound").innerHTML=icon(settings.sound?"sound":"mute");
    $("sound").setAttribute("aria-pressed",String(!settings.sound));
    $("sound").setAttribute("aria-label",settings.sound?"サウンドをオフ":"サウンドをオン");
  }
  function updateOptions() {
    try { localStorage.setItem(optionKey,JSON.stringify(settings)); } catch {}
    D.Audio.mute(!settings.sound);
    D.Audio.configure(settings);D.Touch.configure(settings);D.Touch.show(screen==="battle",mode);
    drawSound();
  }
  function show(page) {
    if (page!=="battle" && screen==="battle") {
      clearTimeout(resultTimer);$("ko-banner").hidden=true;D.Audio.stopEffects();
      if(mode==="online"){network.close();onlineEnded=true;}
      D.VideoCutIn.stop();
      D.Music.stop(0);D.Audio.setPaused(true);
      D.Audio.stopVoices();D.Audio.setPaused(false);match=null;paused=false;clearKeys();
    }
    if (page!==screen) D.Audio.stopVoices();
    screen=page;
    D.Touch.show(page==="battle",mode);
    for (const id of ["lobby","editor","battle"]) $(id).hidden=id!==page;
    $("tab-match").classList.toggle("active",page!=="editor");
    $("tab-editor").classList.toggle("active",page==="editor");
    for (const id of ["tab-match","tab-editor"]) {
      if ($(id).classList.contains("active")) $(id).setAttribute("aria-current","page");
      else $(id).removeAttribute("aria-current");
    }
    if (page==="lobby") paintLobby();
    if (page==="editor") paintEditor();
    window.scrollTo(0,0);
  }
  function paintLobby() {
    D.VideoCutIn.prepare([getFighter(0),getFighter(1)]);
    for (let i=0;i<2;i++) {
      const f=getFighter(i);
      $("name"+i).textContent=f.name;
      $("type"+i).textContent=(f.short || "自作")+" / "+D.moves[f.special].label;
      $("side"+i).setAttribute("aria-label",sideLabel(i)+"のファイターを選ぶ "+f.name);
      D.Art.portrait(preview[i],f);
    }
    $("opponent-chip").textContent=sideLabel(1);
    const slotButtons=$$("#slot-toggle button");
    slotButtons[1].textContent=sideLabel(1);
    slotButtons.forEach((b,i)=>b.setAttribute("aria-pressed",String(i===slot)));
    $$("#modes button").forEach(b=>{
      const active=b.dataset.mode===mode;
      b.classList.toggle("selected",active);b.setAttribute("aria-pressed",String(active));
    });
    const option=$("mode-option");
    option.replaceChildren();
    if (mode==="cpu" || mode==="practice") {
      const cpu=mode==="cpu";
      const label=node("label","option",cpu?"CPU難易度":"練習相手");
      const entries=cpu?[["easy","はじめて"],["normal","通常"]]:[["idle","静止"],["guard","ガード"],["active","攻撃する"]];
      label.append(choose(entries,cpu?difficulty:dummy,v=>{if(cpu)difficulty=v;else dummy=v;}));
      option.append(label);
    }
    $("online-panel").hidden=mode!=="online";
    $("slot-toggle").hidden=mode==="online";
    $("start-label").textContent=mode==="online"?(network.localReady?"相手の準備待ち":"準備完了"):mode==="practice"?"練習開始":"試合開始";
    $("start").disabled=mode==="online" && (network.status!=="connected" || !network.remoteFighter || network.localReady) || mode==="local" && D.Touch.enabled() && innerWidth<1100;
    $("mobile-local-note").hidden=mode!=="local"||!D.Touch.enabled();
    if(mode==="online"){slot=0;paintOnline();}
    const list=$("roster");
    list.replaceChildren();
    for (const f of roster()) {
      const clicked = f.id===selected[slot];
      const card=button("",()=>{
        selected[slot]=f.id;
        if(mode==="online")network.setFighter(f);
        paintLobby();
        [...list.children].find(el=>el.dataset.fighter===f.id)?.focus({preventScroll:true});
      },"fighter-card"+(clicked?" current":""));
      card.dataset.fighter=f.id;
      card.setAttribute("aria-pressed",String(clicked));
      const canvas=node("canvas");canvas.width=224;canvas.height=232;canvas.setAttribute("aria-hidden","true");
      const desc=node("span");desc.append(node("strong","",f.name),node("small","",f.short || "自作ファイター"));
      const tags=selected.flatMap((id,i)=>id===f.id?[sideLabel(i)]:[]);
      if (tags.length) desc.append(node("small","badge",tags.join(" / ")+" 選択中"));
      card.append(canvas,desc);list.append(card);D.Art.portrait(canvas,f,true);
    }
    const add=button("",openNew,"fighter-card add-card");
    const desc=node("span");desc.append(node("strong","","ファイターを作る"),node("small","","パーツ・能力・必殺技"));
    add.append(node("span","plus","＋"),desc);list.append(add);
  }
  function selectSlot(i,scroll) {
    if(mode==="online")return;
    slot=i;paintLobby();
    if(scroll) $("roster-title").scrollIntoView({block:"nearest"});
  }
  function openNew() {
    editorVersion++;draft=fresh();editorTab="appearance";show("editor");
  }
  function redraw() {
    D.Art.portrait($("editor-preview"),D.normalize(draft),false,faceZoom);
  }
  function paintSaved() {
    const menu=$("saved");
    menu.replaceChildren(new Option("ファイターを選択",""));
    for (const f of saved) menu.add(new Option(f.name,f.id));
    menu.value=draft.id || "";
    $("load").disabled=!menu.value;
  }
  function paintEditor() {
    $("fighter-name").value=draft.name;
    $("save-message").textContent="";
    paintSaved();paintTab();redraw();
  }
  function paintTab() {
    $$(".editor-tabs button").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.editor===editorTab)));
    const body=$("editor-body");
    body.replaceChildren();
    if(editorTab==="appearance") appearance(body);
    if(editorTab==="ability") ability(body);
    if(editorTab==="special") specials(body);
    if(editorTab==="voice") voiceEditor(body);
  }
  function field(label,group) {
    const block=node("div","field");
    block.append(node("div","field-heading",label),group);
    group.setAttribute("role","group");group.setAttribute("aria-label",label);
    return block;
  }
  function picked(group,index) {
    [...group.children].forEach((b,i)=>b.setAttribute("aria-pressed",String(i===index)));
  }
  function appearance(body) {
    body.append(node("h2","","外見パーツ"));
    const samples=[
      ["短髪・眼鏡",{faceView:1,face:4,hair:1,hairColor:6,eyes:8,brows:1,nose:5,mouth:8,glasses:1,eyeWidth:2,browVertical:2}],
      ["長髪・やさしい",{faceView:1,face:3,hairFront:3,hairBack:3,hairColor:9,eyes:14,eyeColor:2,mouth:1,brows:9,faceWidth:-2}],
      ["丸顔・元気",{faceView:1,face:1,hairFront:4,hairBack:6,hairColor:3,eyes:6,eyeSize:2,mouth:7,skin:5}],
      ["面長・ひげ",{faceView:1,face:2,hair:32,skin:3,brows:1,eyes:12,nose:8,mouth:4,facialHair:4,glasses:2}]
    ];
    const templates=node("div","sample-faces");templates.setAttribute("role","group");templates.setAttribute("aria-label","顔の作成例");
    for(const [label,look] of samples){const choice=button(label,()=>{draft.look=D.normalize({...draft,look}).look;paintTab();redraw();},"");const canvas=node("canvas");canvas.width=68;canvas.height=68;canvas.setAttribute("aria-hidden","true");D.Art.portrait(canvas,D.normalize({...draft,look}),false,true);choice.prepend(canvas);choice.setAttribute("aria-label",label);templates.append(choice);}
    body.append(node("p","note","作成例を土台にするか、下のパーツから自由に作れます。作成例を選ぶと外見が置き換わります。"),templates);
    const hairEditor=node("details","hair-editor");hairEditor.append(node("summary","","髪型を自分で描く"));
    hairEditor.append(node("p","note","指やマウスで毛束を囲むようになぞると、髪色で塗られます。前髪と後ろ髪を切り替えて重ねられます。最大12個。"));
    const hairCanvas=node("canvas","hair-draw-canvas");hairCanvas.width=360;hairCanvas.height=340;hairCanvas.setAttribute("aria-label","髪型のお絵かき画面");
    const hairTools=node("div","hair-draw-tools"),hairStatus=node("p","note");let hairLayer="front",drawing=null,activePointer=null;
    const frontButton=button("前髪を描く",()=>{hairLayer="front";updateHair();},"button secondary");const backButton=button("後ろ髪を描く",()=>{hairLayer="back";updateHair();},"button secondary");
    const toggle=button("",()=>{draft.look.customHairEnabled=draft.look.customHairEnabled?0:1;updateHair();redraw();},"button secondary");
    const undo=button("一つ戻す",()=>{draft.look.customHair.pop();updateHair();redraw();},"button secondary");
    const clear=button("描いた髪を消す",()=>{draft.look.customHair=[];draft.look.customHairEnabled=0;updateHair();redraw();},"button secondary");
    function updateHair(){
      const c=hairCanvas.getContext("2d");c.clearRect(0,0,360,340);c.fillStyle="#e9dce4";c.fillRect(0,0,360,340);c.save();c.translate(180,440);c.scale(2,2);
      D.FrontFace.draw(c,{...draft.look,customHairEnabled:1});
      if(drawing&&drawing.length>1){c.beginPath();c.moveTo(...drawing[0]);for(const p of drawing.slice(1))c.lineTo(...p);c.strokeStyle=D.colors.hairColor[draft.look.hairColor];c.lineWidth=2;c.stroke();}c.restore();
      frontButton.setAttribute("aria-pressed",String(hairLayer==="front"));backButton.setAttribute("aria-pressed",String(hairLayer==="back"));
      toggle.textContent=draft.look.customHairEnabled?"既存の髪型に切り替える":"手描きの髪型に切り替える";
      hairStatus.textContent=`${draft.look.customHair.length} / 12 個・${draft.look.customHairEnabled?"手描きの髪型を使用中":"既存の髪型を使用中"}`;undo.disabled=!draft.look.customHair.length;clear.disabled=!draft.look.customHair.length;
    }
    function hairPoint(e){const r=hairCanvas.getBoundingClientRect();return [Math.max(-80,Math.min(80,Math.round(((e.clientX-r.left)*360/r.width-180)/2))),Math.max(-215,Math.min(-75,Math.round(((e.clientY-r.top)*340/r.height-440)/2)))];}
    hairCanvas.addEventListener("pointerdown",e=>{if(activePointer!==null||draft.look.customHair.length>=12)return;e.preventDefault();activePointer=e.pointerId;drawing=[hairPoint(e)];hairCanvas.setPointerCapture(e.pointerId);updateHair();});
    hairCanvas.addEventListener("pointermove",e=>{if(e.pointerId!==activePointer||!drawing)return;e.preventDefault();const point=hairPoint(e),last=drawing[drawing.length-1];if(drawing.length<96&&Math.hypot(point[0]-last[0],point[1]-last[1])>=2)drawing.push(point);updateHair();});
    function endHair(e){if(e.pointerId!==activePointer)return;if(e.type!=="pointercancel"&&drawing?.length>=3){draft.look.customHair.push({layer:hairLayer,points:drawing});draft.look.customHairEnabled=1;}drawing=null;activePointer=null;updateHair();redraw();}
    hairCanvas.addEventListener("pointerup",endHair);hairCanvas.addEventListener("pointercancel",endHair);
    hairTools.append(frontButton,backButton,toggle,undo,clear);hairEditor.append(hairCanvas,hairTools,hairStatus);body.append(hairEditor);updateHair();
    const categories=[
      ["顔と髪",["faceView","face","ears","skin","hair","hairFront","hairBack","hairPartFlip","hairColor"]],
      ["目と眉",["eyes","eyelashes","eyeColor","eyeSize","eyeSpacing","brows","browColor"]],
      ["鼻・口・顔の特徴",["nose","mouth","lipColor","facialHair","mark","faceDetail"]],
      ["眼鏡と飾り",["glasses","glassesColor","headwear","earrings","accessoryColor"]],
      ["服と身長",["outfit","bottom","socks","cloth","pantsColor","shoeColor","glove"]]
    ];
    const previews=[];let refreshFrame=0;
    const sampleLook=(key,index)=>({...draft.look,...(key==="hair"?{hairFront:0,hairBack:0}:{}),[key]:index});
    const refreshPreviews=()=>{cancelAnimationFrame(refreshFrame);refreshFrame=requestAnimationFrame(()=>{if(!body.isConnected)return;for(const {canvas,key,index} of previews){const sample=D.normalize({...draft,look:sampleLook(key,index)});D.Art.portrait(canvas,sample,false,key!=="outfit"&&key!=="bottom");}});};
    const grids={};
    const jumps=node("nav","appearance-nav");jumps.setAttribute("aria-label","外見の項目へ移動");body.append(jumps);
    for(const [name,keys] of categories){const heading=node("h3","appearance-heading",name),grid=node("div","field-grid");heading.tabIndex=-1;jumps.append(button(name,()=>{heading.scrollIntoView({behavior:"smooth",block:"start"});heading.focus({preventScroll:true});},""));body.append(heading,grid);for(const key of keys)grids[key]=grid;}
    for (const [key,label] of Object.entries(looks)) {
      const palette=D.colors[key];
      const values=palette || D.looks[key];
      const visualOptions=["hair","hairFront","hairBack","face","ears","eyes","brows","nose","mouth","glasses","facialHair","mark","faceDetail","outfit","bottom","headwear","earrings"].includes(key);
      const group=node("div",palette?"swatches":visualOptions?"segments visual-options":"segments");
      const block=field(label,group),pageSize=visualOptions?12:values.length;
      const pager=node("div","option-pager"),pageText=node("span",""),pages=Math.ceil(values.length/pageSize);
      let page=Math.floor(draft.look[key]/pageSize);
      const prev=button("前へ",()=>{page--;renderPage();},""),next=button("次へ",()=>{page++;renderPage();},"");
      function renderPage(){
       for(let j=previews.length-1;j>=0;j--)if(previews[j].key===key)previews.splice(j,1);
       group.replaceChildren();
       values.slice(page*pageSize,(page+1)*pageSize).forEach((v,offset)=>{
        const i=page*pageSize+offset;
        const choice=button(palette?"":v,()=>{draft.look[key]=i;if(key==="hair"){draft.look.hairFront=0;draft.look.hairBack=0;paintTab();redraw();return;}picked(group,offset);redraw();updateHair();refreshPreviews();},"");
        if(visualOptions){
          const preview=node("canvas");preview.width=68;preview.height=68;preview.setAttribute("aria-hidden","true");
          const sample=D.normalize({...draft,look:sampleLook(key,i)});
          D.Art.portrait(preview,sample,false,key!=="outfit"&&key!=="bottom");
          previews.push({canvas:preview,key,index:i});
          choice.prepend(preview);choice.setAttribute("aria-label",v);
        }
        if(palette){choice.style.setProperty("--swatch",v);const colorLabel=colorNames[key]?.[i] || "色 "+(i+1)+"（"+v+"）";choice.title=colorLabel;choice.setAttribute("aria-label",colorLabel);}
        group.append(choice);
       });
       picked(group,draft.look[key]-page*pageSize);
       prev.disabled=page===0;next.disabled=page===pages-1;pageText.textContent=`${page+1} / ${pages}`;
      }
      renderPage();
      if(pages>1){prev.setAttribute("aria-label",label+"の前のページ");next.setAttribute("aria-label",label+"の次のページ");pager.append(prev,pageText,next);block.append(pager);}
      grids[key].append(block);
    }
    const grid=grids.outfit;
    const sizes=node("div","segments");
    for(let i=1;i<=10;i++) sizes.append(button(String(i),()=>{draft.height=i;picked(sizes,i-1);redraw();},""));
    picked(sizes,draft.height-1);
    grid.append(field("身長（1 小柄 ↔ 10 長身）",sizes));
    const details=node("details","face-fine");
    const summary=node("summary","","顔の細かい調整（位置・大きさ）");details.append(summary);
    const fine=node("div","fine-grid");
    const labels={bodySize:"体の大きさ（見た目のみ）",headSize:"頭の大きさ（見た目のみ）",faceWidth:"顔の幅",faceHeight:"顔の縦幅",eyeVertical:"目の上下",eyeWidth:"目の横幅",eyeHeight:"目の縦幅",eyeDistance:"目の間隔",browVertical:"眉の上下",browAngle:"眉の角度",noseVertical:"鼻の上下",noseSize:"鼻の大きさ",mouthVertical:"口の上下",mouthWidth:"口の幅",glassesVertical:"眼鏡の上下",glassesSize:"眼鏡の大きさ",markVertical:"顔の特徴の上下",markHorizontal:"顔の特徴の左右",browSize:"眉の大きさ",browDistance:"眉の間隔",noseHorizontal:"鼻の左右",mouthHorizontal:"口の左右",facialHairVertical:"ひげの上下",eyeAngle:"目の角度",glassesWidth:"眼鏡の横幅",glassesHorizontal:"眼鏡の左右",mouthHeight:"口の縦幅",hairFrontVertical:"前髪の上下",earVertical:"耳の上下",earSize:"耳の大きさ",whiteWidth:"白目の横幅",whiteHeight:"白目の縦幅",pupilWidth:"瞳の横幅",pupilHeight:"瞳の縦幅",hairWidth:"髪全体の横幅",hairHeight:"髪全体の高さ"};
    for(const [key,label] of Object.entries(labels)){
      const wrap=node("label","fine-control"), heading=node("span","",label), value=node("output","",String(draft.look[key]||0)), input=node("input");
      input.type="range";input.min=D.faceAdjustments[key][0];input.max=D.faceAdjustments[key][1];input.step=1;input.value=draft.look[key]||0;input.setAttribute("aria-label",label);
      input.addEventListener("input",()=>{draft.look[key]=Number(input.value);value.textContent=input.value;redraw();updateHair();});input.addEventListener("change",refreshPreviews);wrap.append(heading,value,input);fine.append(wrap);
    }
    const reset=button("顔の調整をリセット",()=>{for(const key of Object.keys(D.faceAdjustments))draft.look[key]=0;paintTab();document.querySelector(".face-fine").open=true;redraw();},"button secondary");
    details.append(fine,reset);jumps.append(button("細かい調整",()=>{details.open=true;details.scrollIntoView({behavior:"smooth",block:"start"});},""));body.append(details,node("p","note","もものすけは最小の1、桃陰は8。長身ほどパンチが少し遠くまで届き、相手の攻撃も受けやすくなります。"));
  }
  function ability(body) {
    const points=node("span","points");
    body.append(points,node("h2","","能力配分"));
    const presets=node("div","presets");
    const changeRows=[];
    const update=()=>{
      const p=D.profile(draft);
      const spent=Object.values(draft.bonus).reduce((a,b)=>a+b,0);
      points.textContent="残り "+(10-spent)+" / 10 pt";
      changeRows.forEach(fn=>fn(p,spent));
    };
    for (const preset of Object.values(D.presets)) {
      presets.append(button(preset.name,()=>{
        draft.speed=preset.speed;draft.power=preset.power;draft.bonus={...preset.bonus};update();
      },""));
    }
    body.append(presets,node("p","note","移動 ↔ 耐久、威力 ↔ 発生。各ペアは合計11。持久・回避・防御は基本値5に合計10ポイントまで追加できます。"));
    for (const [key,label,detail] of D.stats) {
      const row=node("div","skill-row"), title=node("label","",label), desc=node("div"), val=node("output");
      if (key==="speed" || key==="power") {
        const control=node("input");control.type="range";control.min=1;control.max=10;control.id="range-"+key;title.htmlFor=control.id;
        control.setAttribute("aria-label",label);
        control.addEventListener("input",()=>{draft[key]=Number(control.value);update();});
        desc.append(control,node("small","",detail));
        row.append(title,desc,val);
        changeRows.push(p=>{control.value=p[key];val.textContent=p[key]+" / 10";});
      } else {
        const track=node("span","stat-track"),fill=node("span");
        track.append(fill);desc.append(node("small","",detail),track);
        row.append(title,desc);
        if (key in draft.bonus) {
          const adjust=delta=>{
            const spent=Object.values(draft.bonus).reduce((a,b)=>a+b,0);
            if(draft.bonus[key]+delta>=0 && draft.bonus[key]+delta<=5 && spent+delta<=10) draft.bonus[key]+=delta;
            update();
          };
          const minus=button("−",()=>adjust(-1),"point-btn"),plus=button("＋",()=>adjust(1),"point-btn"),stepper=node("div","stepper");
          minus.setAttribute("aria-label",label+"を1減らす");plus.setAttribute("aria-label",label+"を1増やす");
          stepper.append(minus,val,plus);row.append(stepper);
          changeRows.push((p,spent)=>{
            fill.style.width=p[key]*10+"%";val.textContent=p[key]+"/10";
            minus.disabled=draft.bonus[key]===0;plus.disabled=draft.bonus[key]===5 || spent>=10;
          });
        } else {
          row.append(val);
          changeRows.push(p=>{fill.style.width=p[key]*10+"%";val.textContent=p[key]+" / 10";});
        }
      }
      body.append(row);
    }
    update();
  }
  function specials(body) {
    body.append(node("h2","","装備する必殺技"),node("p","note","1種類を装備。攻防と経過時間でゲージが溜まり、100%で発動。カットインの後に技が出ます。1試合で最大2回。"));
    const grid=node("div","special-grid");
    for (const key of D.specials) {
      const move=D.moves[key], b=button("",()=>{
        draft.special=key;picked(grid,D.specials.indexOf(key));
      },"special-card");
      b.style.setProperty("--spell",move.color);
      b.append(node("span","spell",move.icon),node("small","",move.type),node("strong","",move.label),node("p","",move.detail));grid.append(b);
    }
    picked(grid,D.specials.indexOf(draft.special));body.append(grid);
  }
  function voiceEditor(body) {
    body.append(node("h2","","ボイスを設定"),node("p","note","WAV・MP3・OGG・M4A。1ファイル256 KB・6秒まで。音声はこのブラウザに保存し、外部サービスへ送信しません。"));
    for(const [tag,label] of Object.entries(D.voiceSlots)) {
      const row=node("div","voice-row"), file=node("input");file.type="file";file.accept=".wav,.mp3,.ogg,.m4a";file.hidden=true;
      file.addEventListener("change",()=>importVoice(file.files[0],tag));
      const controls=node("div");
      controls.append(button("選ぶ",()=>file.click()));
      if (draft.voice[tag]) {
        controls.append(button("▶",async()=>{
          if (!await D.Audio.voice(draft.voice[tag]?.data)) notify("音声を再生できません。サウンド設定をご確認ください。");
        }),button("削除",()=>{delete draft.voice[tag];D.Audio.stopVoices();paintTab();}));
        controls.children[1].setAttribute("aria-label",label+"の音声を試聴");
        controls.children[2].setAttribute("aria-label",label+"の音声を削除");
      }
      controls.children[0].setAttribute("aria-label",label+"の音声を選ぶ");
      row.append(node("strong","",label),node("span","",draft.voice[tag]?.name || "未設定"),controls,file);
      body.append(row);
    }
  }
  async function importVoice(file,tag) {
    if(!file) return;
    const mime={wav:"audio/wav",mp3:"audio/mpeg",ogg:"audio/ogg",m4a:"audio/mp4"}[file.name.split(".").at(-1).toLowerCase()];
    if(!mime || file.size>262144 || !file.size) {notify("対応する形式の256 KB以下の音声を選んでください。");return;}
    const version=editorVersion;
    let decoder;
    try {
      decoder=new AudioContext();
      const decoded=await decoder.decodeAudioData(await file.arrayBuffer());
      if(decoded.duration>6) {notify("6秒以内の音声を選んでください。");return;}
      const data=await new Promise((resolve,reject)=>{
        const reader=new FileReader();reader.onload=()=>resolve(reader.result);reader.onerror=reject;
        reader.readAsDataURL(new Blob([file],{type:mime}));
      });
      if(editorVersion!==version || screen!=="editor") return;
      draft.voice[tag]={name:file.name,data};
      if(editorTab==="voice") paintTab();
      notify("ボイスを設定しました。保存すると対戦で使えます。");
    } catch {
      notify("音声を読み込めませんでした。別のファイルをお試しください。");
    } finally {
      if(decoder) decoder.close().catch(()=>{});
    }
  }
  function save() {
    const record=D.normalize(draft);
    record.id ||= "custom-"+Date.now().toString(36)+"-"+Math.random().toString(36).slice(2,8);
    const index=saved.findIndex(f=>f.id===record.id);
    if (index<0 && saved.length>=12) {$("save-message").textContent="保存上限は12人です。保存済みのファイターを読み込むと編集できます。";return;}
    const next=[...saved];
    if(index<0) next.push(record);else next[index]=record;
    try {localStorage.setItem(storageKey,JSON.stringify(next));}
    catch {$("save-message").textContent="このブラウザの保存領域を使用できません。容量と保存設定を確認してください。";return;}
    saved=next;draft=D.normalize(record);selected[0]=record.id;slot=0;
    paintEditor();$("save-message").textContent="保存しました。対戦準備で1Pに選ばれています。";
    notify(record.name+"を保存しました");
  }
  function makeKeys(index) {
    const group=node("div","keyline");
    group.append(node("strong","",index===0?"1P":"2P"));
    for (const [action,code] of Object.entries(D.controls[index])) {
        if(action.startsWith('skill')&&getFighter(index).id!=='headman')continue;
      const pair=node("span");
      pair.append(node("kbd","",D.keyLabels[code]),node("small","",actionNames[action]));group.append(pair);
    }
    return group;
  }
  function dialog(title, attach) {
    clearKeys();if(inBattle()&&mode!=="online")togglePause();
    $("dialog-title").textContent=title;
    const content=$("dialog-content");content.replaceChildren();attach(content);
    $("dialog").showModal();
  }
  function help() {
    dialog("遊び方",content=>{
      content.append(node("p","note","弱パンチは出が速く、強パンチは遠くまで届きます。相手の溜めを見てガードか回避を選び、空振りの隙に反撃しましょう。"),makeKeys(0),makeKeys(1),
        node("p","note","後ろ回避は間合いを離し、その場回避は近距離を保ちます。全キャラがジャンプで相手を飛び越えられ、入れ替わると相手へ向き直ります。ジャンプに無敵はなく、着地には約0.2秒の隙があります。ガードを構えるとスタミナが少しずつ減り、不足時は約1.5秒間スタンします。連続必殺技は初撃が命中すると最後までつながります。"),
        node("p","note","通常技が当たる直前の約0.05秒以内に回避を入力するとジャスト回避。相手の攻撃が中断され、約0.67秒の反撃の隙が生まれます。成功後2秒間は通常の回避になります。"),
        node("p","note","必殺技の技名・動画演出中は双方が停止します。防御は必殺技発動時点の状態で判定し、演出を見てからのガード・回避は間に合いません。発動前からのガードと無敵時間内の回避が有効で、発動直前の約0.05秒以内の回避ならジャスト回避を狙えます。"),
        node("p","note","必殺技はゲージ満タンで発動し、1試合で最大2回。2分で決着がつかなければ、残り体力の割合で判定します。練習に時間・必殺回数の制限はありません。オンライン以外ではEscで一時停止できます。"));
      const credits=node("p","note","ゲーム内ボイス　桃陰＝VOICEVOX:†聖騎士 紅桜† ／ もものすけ＝VOICEVOX:猫使ビィ");
      credits.id="voice-credit";content.append(credits);
    });
  }
  function options() {
    dialog("設定",content=>{
      if(mode==="online"&&screen==="battle")content.append(node("p","note","オンライン対戦は、設定を開いている間も進みます。"));
      for(const [key,label] of [["sound","サウンド"],["motion","画面揺れ・カットインの動き"]]) {
        const row=node("label","setting-row",label), checkbox=node("input");
        checkbox.type="checkbox";checkbox.checked=settings[key];
        checkbox.addEventListener("change",()=>{settings[key]=checkbox.checked;updateOptions();});
        row.append(checkbox);content.append(row);
      }
      for(const [key,label,min,max]of [["bgmVolume","BGM音量",0,100],["sfxVolume","効果音音量",0,100],["voiceVolume","ボイス音量",0,100],["touchSize","タッチボタンの大きさ",90,120],["touchOpacity","タッチボタンの濃さ",55,100]]) {
        const row=node("label","setting-range",label),value=node("output"),input=node("input");input.type="range";input.min=min;input.max=max;input.dataset.setting=key;input.setAttribute("aria-label",label);
        const audio=key.endsWith("Volume");input.value=audio?Math.round(settings[key]*100):settings[key];value.textContent=input.value+"%";
        input.addEventListener("input",()=>{settings[key]=Number(input.value)/(audio?100:1);value.textContent=input.value+"%";updateOptions();});row.append(value,input);content.append(row);
      }
      const touch=node("label","setting-row","タッチ操作");touch.append(choose([["auto","端末に合わせる"],["on","表示する"],["off","表示しない"]],settings.touchMode,v=>{settings.touchMode=v;updateOptions();if(screen==="lobby")paintLobby();}));content.append(touch);
      const credits=node("div","music-credits");credits.append(node("strong","","音楽クレジット"));
      for(const track of Object.values(D.Music.tracks)){const p=node("p","",track.title+" — "+track.artist+" / ");const a=node("a","","配布元");a.href=track.source;a.target="_blank";a.rel="noopener";p.append(a);credits.append(p);}
      const license=node("a","","CC BY 4.0（抜粋・ループ編集・音量調整）");license.href="https://creativecommons.org/licenses/by/4.0/";license.target="_blank";license.rel="noopener";credits.append(license);content.append(credits);
      const movieCredits=node('p','','蒼閃・一文字v13は提供された完成A案の音楽・効果音を使用。決め音はKenney（CC0）。Five Armiesは旧版の同梱曲です。');const movieLicense=node('a','','動画音声の素材・利用条件');movieLicense.href='assets/yan-azure-audio-v13-LICENSE.md';movieLicense.target='_blank';movieLicense.rel='noopener';movieCredits.append(movieLicense);credits.append(movieCredits);const effects=node("p","","KO・リザルト・操作音：本作オリジナルの合成音。 ");const effectsInfo=node("a","","効果音について");effectsInfo.href="assets/result-audio-CREDITS.md";effectsInfo.target="_blank";effectsInfo.rel="noopener";effects.append(effectsInfo);credits.append(effects);
    });
  }
  function clearKeys() {
    keys.clear();queue.fill(null);
    D.Touch.clear();
  }
  function paintOnline() {
    $("online-message").textContent=network.message || "部屋を作って招待するか、相手から届いたコードで参加してください。";
    $("online-code-row").hidden=!network.code;
    $("online-code").value=network.code?network.code.slice(0,4)+"-"+network.code.slice(4):"";
    $("online-leave").hidden=["idle","error"].includes(network.status);
    $("online-host").disabled=$("online-join").disabled=!["idle","error"].includes(network.status);
    $("online-members").textContent=network.remoteFighter?"相手："+network.remoteFighter.name+"　"+(network.remoteReady?"準備完了":"準備中"):"";
  }
  function onlineError(message,wasBattle) {
    if(wasBattle && screen==="battle" && match && !onlineEnded) {
      onlineEnded=true;paused=true;clearKeys();D.VideoCutIn.stop();match.cinematics=[];
      D.Music.stop(0);D.Audio.setPaused(true);
      overlay("CONNECTION","対戦を終了しました",message,[["対戦準備へ",()=>show("lobby"),true]]);
    }else if(wasBattle && onlineEnded)notify(message);
  }
  function start(options) {
    clearTimeout(resultTimer);$("ko-banner").hidden=true;D.Audio.stopEffects();
    D.Audio.setPaused(false);D.Audio.init();
    D.VideoCutIn.prepare(options?.fighters||[getFighter(0),getFighter(1)],true);
    if(mode==="online" && !options?.fighters){network.setFighter(getFighter(0));network.ready();return;}
    D.VideoCutIn.stop();returnFlash=0;
    D.Audio.stopVoices();D.Audio.init();
    D.Audio.resetSupers();
    onlineSide=options?.side||0;onlineEnded=false;
    match=new D.Match({fighters:options?.fighters || [getFighter(0),getFighter(1)],mode:mode==="online"?"local":mode,difficulty,dummy,online:mode==="online",seed:options?.seed??crypto.getRandomValues(new Uint32Array(1))[0]});
    document.body.classList.toggle('has-headman',match.fighters.some(f=>f.shift));
    if(mode==="online")network.attachMatch(match,{delay:options.delay,onEvents:consumeEvents});
    paused=false;fx=[];shake=0;accumulator=0;clearKeys();
    $("battle-title").textContent=modes[mode];
    $("battle-overlay").hidden=true;$("pause").disabled=false;
    $("pause").innerHTML=mode==="online"?"退出":"Ⅱ 一時停止 <kbd>Esc</kbd>";
    $("net-status").hidden=mode!=="online";
    $("practice-tools").hidden=mode!=="practice";$("dummy-live").value=dummy;$("timer-tag").textContent=mode==="practice"?"PRACTICE":"ROUND";
    $("battle-keys").replaceChildren(makeKeys(0));
    if(mode==="local") $("battle-keys").append(makeKeys(1));
    for(let i=0;i<2;i++) {
      const group=$("hud"+i);group.replaceChildren();
      const tag=mode==="online"?(i===onlineSide?"YOU":"相手"):sideLabel(i);
      const name=node("strong"), badge=node("b","",tag), f=match.fighters[i].data;
      if(i===0) name.append(badge,f.name);else name.append(f.name,badge);
      group.append(name);
      for(const [key,label] of [["hp","体力"],["sta","スタミナ"],["super","必殺ゲージ"]]) {
        const bar=node("div","bar "+key);
        bar.setAttribute("role","meter");bar.setAttribute("aria-label",sideLabel(i)+" "+label);bar.setAttribute("aria-valuemin","0");bar.setAttribute("aria-valuemax","100");
        bar.append(node("i"));group.append(bar);
      }
      group.append(node("small","spell-label"),node("div","fighter-state"));
    }
    $("form-hud").replaceChildren();$("form-hud").hidden=!match.fighters.some(f=>f.shift);
    for(const f of match.fighters)if(f.shift){const panel=node('div','form-panel');panel.id='form'+f.index;panel.append(node('strong','form-title'),node('small','form-skills'));const bar=node('div','form-duration');bar.append(node('i'));panel.append(bar);$("form-hud").append(panel);}
    show("battle");hud();D.Audio.intro(match.fighters);
    D.Music.battle();
    $("pause").focus({preventScroll:true});
  }
  function command(i) {
    const map=D.controls[i], action=queue[i];
    queue[i]=null;
    const touch=i===0?D.Touch.sample(!action):{axis:0,guard:false,action:null};
    return {axis:D.clamp(Number(keys.has(map.right))-Number(keys.has(map.left))+touch.axis,-1,1),guard:keys.has(map.guard)||touch.guard,action:action||touch.action};
  }
  function status(f) {
    if(f.exhaustion) return ["exhausted","スタミナ切れ  "+(Math.ceil(f.exhaustion/6)/10).toFixed(1)+"秒"];
    if(f.opening) return ["opening","隙あり"];
    if(f.landing) return ["recover","着地の隙"];
    if(f.stun) return ["hurt","被弾硬直"];
    if(f.perfectFlash && !f.attack) return ["perfect","ジャスト回避"];
    if(f.dodge) return ["evade",f.dodgeType==="back"?"後ろ回避":"その場回避"];
    if(f.guard) return ["guard","ガード"];
    if(f.attack) {
      const {key,move,age,wind,spent}=f.attack;
      if(key==="counter" && !spent && age<=20)return ["guard","カウンター待機"];
      if(age<wind)return ["charge",move.label+" · 溜め"];
      if(age<=wind+(move.beats.at(-1) || 0)+4 || spent && age<32)return ["attack",move.label];
      return ["recover","技の後隙"];
    }
    if(f.lift) return ["evade","空中"];
    return ["",""];
  }
  function hud() {
    const self=match.fighters[mode==="online"?onlineSide:0];D.Touch.update(!self.shift?.form&&self.meter===100&&(mode==="practice"||self.used<D.RULES.superLimit),self);
    $("audio-resume").hidden=!settings.sound||paused||D.Audio.status().state==="running";
    if(mode==="online")$("net-status").textContent=network.core?(network.core.canAdvance()?"YOU = "+(onlineSide+1)+"P　"+(network.rtt?"接続 "+network.rtt+"ms":"接続を計測中"):"通信待ち…　回線を同期しています"):"接続終了";
    const seconds=Math.ceil(match.seconds);
    $("time").textContent=mode==="practice"?"∞":Math.floor(seconds/60)+":"+String(seconds%60).padStart(2,"0");
    $("fight-arena").classList.toggle("cinematic",!!match.cinematic);
    match.fighters.forEach((f,i)=>{
      const group=$("hud"+i);
      for(const [key,level] of [["hp",f.hp/f.p.hp*100],["sta",f.stamina/f.p.staminaMax*100],["super",f.meter]]) {
        const bar=group.querySelector("."+key);
        const pct=Math.max(0,Math.round(level*10)/10);
        bar.firstChild.style.width=pct+"%";bar.setAttribute("aria-valuenow",String(Math.round(pct)));
        if(key==="super") bar.classList.toggle("ready",f.meter===100);
        if(key==="sta") bar.classList.toggle("low",pct<24 || !!f.exhaustion);
      }
      const suffix=f.shift?.form?'変身中・再変身不可':mode!=="practice" && f.used>=D.RULES.superLimit ? "使用上限" : f.meter===100?"発動可能":Math.floor(f.meter)+"%";
      group.querySelector(".spell-label").textContent=D.moves[f.data.special].label+" ・ "+suffix;
      const [state,text]=match.phase==="fight"?status(f):["",""];
      const label=group.querySelector(".fighter-state");
      label.dataset.state=state;
      label.textContent=text;
      if(f.shift){
        const s=f.shift,panel=$('form'+i),spec=D.Headman.forms[s.form],time=(Math.ceil(s.remaining/6)/10).toFixed(1);
        panel.dataset.form=s.form||'normal';panel.querySelector('.form-title').textContent=(i===0?'1P ':'2P ')+(spec?spec.name+' · '+(s.ending?'攻撃後に解除':time+'秒')+(s.form==='nozaki'?' · 残弾'+s.ammo:''):s.pending?'二面変身・抽選中':'村長 · 通常形態');
        const keys=D.controls[mode==='online'?0:i],keyA=D.keyLabels[keys.skillA],keyB=D.keyLabels[keys.skillB];
        const cd=n=>n?Math.ceil(n/6)/10+'秒':'使用可';panel.querySelector('.form-skills').textContent=spec?(s.form==='thermae'?keyA+' 浴場壁 '+cd(s.cooldownA)+'　'+keyB+' 間欠泉 '+cd(s.cooldownB):keyA+' 射撃 '+(s.ammo?cd(s.cooldownA):'弾切れ')+'　'+keyB+' 回り込み '+cd(s.cooldownB)):'ゲージ100%で変身。'+keyA+'・'+keyB+'は変身中に使用';panel.querySelector('.form-duration i').style.width=s.remaining/720*100+'%';
      }
    });
    if(mode==="practice") {
      const t=match.fighters[0].tally;
      $("practice-report").textContent="命中 "+t.hit+"　ガード "+t.block+"　回避 "+t.evade+"　ジャスト "+t.perfect+"　総ダメージ "+Math.round(t.dealt);
    }
    $("banner").textContent=match.cinematic?"":match.phase==="ready"?"READY":match.frame<46 && match.phase==="fight" && match.fighters.every(f=>f.used===0)?"FIGHT":"";
    const caption=$("cut-in-caption");
    const text=match.cinematic?match.cinematic.a.data.name+"の"+D.moves[match.cinematic.key].label:"";
    if(caption.textContent!==text)caption.textContent=text;
  }
  function frame(now) {
    requestAnimationFrame(frame);
    const elapsed=Math.min(80,now-last);
    last=now;
    if(screen!=="battle" || !match) return;
    const desired=Math.round(Math.min(1280,Math.max(320,$("ring").getBoundingClientRect().width*Math.min(devicePixelRatio||1,2))));
    if($("ring").width!==desired){$("ring").width=desired;$("ring").height=Math.round(desired*650/1280);}
    context.setTransform($("ring").width/1280,0,0,$("ring").height/650,0,0);
    if(mode==="online") {
      if(!onlineEnded && network.core) {
        network.health();
        const core=network.core;
        if(core?.canAdvance())accumulator+=elapsed;else accumulator=Math.min(accumulator+elapsed,1000/60);
        let steps=0;
        while(core && !onlineEnded && accumulator>=1000/60 && core.canAdvance() && steps++<5) {
          core.advance(command(0));
          if(!match.cinematic)fx=fx.filter(e=>++e.age<36);
          shake*=.79;returnFlash=Math.max(0,returnFlash-1);accumulator-=1000/60;
        }
      }
      D.VideoCutIn.online(match.cinematic,settings.motion,!onlineEnded && !!network.core?.canAdvance());
      $("fight-arena").classList.toggle("video-cinematic",D.VideoCutIn.isVideo(match.cinematic));
      hud();
    } else {
      const videoState=D.VideoCutIn.update(match.cinematic,paused,now);
      $("fight-arena").classList.toggle("video-cinematic",D.VideoCutIn.isVideo(match.cinematic));
      if(videoState==="done" && !paused) {
        const skipReturnFlash=D.movieFor(match.cinematic)?.skipReturnFlash;
        returnTint=match.cinematic.key==="azure"?"#dfffff":"#fff0f7";
        D.VideoCutIn.stop();
        match.endCinematic(match.cinematic,true);
        consumeEvents(match.drain());
        returnFlash=skipReturnFlash?0:8;
        queue.fill(null);
      }
      if(!paused && match.phase!=="over") {
        if(D.VideoCutIn.holds(match.cinematic)) {
          accumulator=0;
          queue.fill(null);
        } else accumulator+=elapsed;
        while(accumulator>=1000/60 && match.phase!=="over" && !D.VideoCutIn.holds(match.cinematic)) {
          match.tick(command(0),command(1));
          consumeEvents(match.drain());
          if(!match.cinematic) fx=fx.filter(e=>++e.age<36);
          shake*=.79;
          returnFlash=Math.max(0,returnFlash-1);
          accumulator-=1000/60;
        }
        if(D.VideoCutIn.holds(match.cinematic)) accumulator=0;
        hud();
      }
    }
    D.Music.update(match.cinematic);
    if(match.phase==="over")shake*=.85;
    context.clearRect(0,0,1280,650);
    context.save();
    if(settings.motion && !paused && shake>.3 && !match.cinematic) context.translate(Math.sin(now)*shake,Math.cos(now)*shake*.44);
    D.Art.stage(context,542);
    D.HeadmanArt.world(context,match,542);
    for(const f of match.fighters){D.Art.fighter(context,f,match.frame,542);D.HeadmanArt.pose(context,f,542);}
    D.Art.effects(context,fx,542);
    D.HeadmanArt.effects(context,fx,542);
    if(settings.motion && !match.cinematic) D.Art.impactFrame(context,fx,542);
    if(match.cinematic && !D.VideoCutIn.draw(context,match.cinematic)) D.Art.cinematic(context,match.cinematic,settings.motion);
    context.restore();
    if(returnFlash) {
      context.save();
      context.globalAlpha=returnFlash/8*.65;
      context.fillStyle=returnTint;context.fillRect(0,0,1280,650);
      context.restore();
    }
  }
  function consumeEvents(events) {
    for(const event of events) {
      if(["crushRelease","rushRelease","azureRelease","morphRelease"].includes(event.type))D.Music.release(event);
      if(event.type==="special" && mode!=="online")D.VideoCutIn.start(match.cinematic,settings.motion);
      const film=mode==="online"?!!D.movieFor(event) && settings.motion:D.VideoCutIn.holds(match.cinematic);
      D.Audio.event(event,film);
      if(["crushRelease","rushRelease","azureRelease"].includes(event.type) && mode==="online"){returnFlash=8;returnTint=event.key==="azure"?"#dfffff":"#fff0f7";}
      if(event.type==="over"){
        D.Music.stop(.35);onlineEnded=true;clearKeys();$("pause").disabled=true;
        const finished=match;
        if(match.result.reason==="KO"){
          D.Audio.ko();shake=settings.motion?10:0;const banner=$("ko-banner");banner.hidden=false;
          banner.classList.toggle("still",!settings.motion);
          resultTimer=setTimeout(()=>{if(screen==="battle"&&match===finished){banner.hidden=true;result();}},settings.motion?850:120);
        }else result();
        continue;
      }
      if(!["fight","swing","step","jump","special","crushRelease","rushRelease","azureRelease","morphRelease","specialVoice","cutinDialogue"].includes(event.type))fx.push({...event,age:0});
      if(event.heavy)shake=event.type==="block"?3:7;
      if(event.rushFinish)shake=4;
    }
  }
  function overlay(label,title,detail,actions,statistics) {
    const card=node("div","result");
    card.setAttribute("role","region");card.setAttribute("aria-label",title);
    card.append(node("div","eyebrow",label),node("h2","",title),node("p","",detail));
    if (statistics) card.append(statistics);
    const row=node("div","actions");
    for(const [name,fn,primary] of actions) row.append(button(name,fn,primary?"button primary":undefined));
    card.append(row);
    $("battle-overlay").replaceChildren(card);$("battle-overlay").hidden=false;
    row.firstChild?.focus({preventScroll:true});
  }
  function result() {
    clearKeys();$("pause").disabled=true;
    const {winner,reason}=match.result,[a,b]=match.fighters;
    const localSide=mode==="online"?onlineSide:0;
    const outcome=winner===null?"draw":mode==="local"?"victory":winner===localSide?"victory":"defeat";
    const title=outcome==="draw"?"DRAW":outcome==="defeat"?"DEFEAT":"VICTORY";
    const chosen=winner===null?match.fighters[localSide]:outcome==="defeat"?match.fighters[localSide]:match.fighters[winner];
    const appearance=D.Headman.look(chosen),form=chosen.shift?.form;
    const tint=form==="thermae"?"#f4c77b":form==="nozaki"?"#9db8ff":({momokage:"#ff9dbe",momonosuke:"#f8a3c7",yan:"#74e9f5",headman:"#a3e1d8"})[chosen.data.id]||D.colors.cloth[chosen.data.look.cloth];
    const card=node("div","result result-showcase "+outcome);card.style.setProperty("--result-accent",tint);card.classList.toggle("still",!settings.motion);card.setAttribute("role","region");card.setAttribute("aria-label",title);
    const art=node("canvas","result-portrait");art.width=300;art.height=380;art.setAttribute("role","img");art.setAttribute("aria-label",chosen.data.name+"の立ち絵");D.Art.portrait(art,appearance,true);
    const panel=node("div","result-panel"),intro=node("div","eyebrow",reason==="KO"?"KNOCK OUT":"TIME UP");
    panel.append(intro,node("h2","result-title",title),node("h3","result-name",winner===null?"引き分け":(mode==="local"?sideLabel(winner)+"  ":"")+match.fighters[winner].data.name+" の勝利"));
    if(form)panel.append(node("p","result-form",D.Headman.forms[form]?.name||""));
    const hp=node("p","result-hp","残りHP　"+match.fighters.map((f,i)=>sideLabel(i)+" "+Math.ceil(f.hp)+" / "+f.p.hp).join("　 ·　 "));panel.append(hp);
    const stats=node("div","result-stats");for(const [tag,label] of [["hit","命中"],["block","ガード"],["evade","回避"]]){const item=node("span","",label);item.append(node("b","",a.tally[tag]+" / "+b.tally[tag]));stats.append(item);}panel.append(stats);
    const row=node("div","actions");const actions=mode==="online"?[["対戦準備へ戻る",()=>show("lobby"),true]]:[["再戦する",start,true],["対戦準備へ戻る",()=>show("lobby")]];
    for(const [name,fn,primary] of actions)row.append(button(name,fn,primary?"button primary":undefined));panel.append(row);card.append(art,panel);
    $("battle-overlay").replaceChildren(card);$("battle-overlay").hidden=false;D.Audio.resultSound(outcome);row.firstChild?.focus({preventScroll:true});
  }
  function togglePause() {
    if(mode==="online"){show("lobby");return;}
    if(!match || match.phase==="over") return;
    paused=!paused;clearKeys();accumulator=0;
    D.Audio.setPaused(paused);
    if(!paused) {
      $("battle-overlay").hidden=true;$("pause").focus({preventScroll:true});return;
    }
    overlay("PAUSE","一時停止","Escでも再開できます。",[["続ける",togglePause,true],["最初から",start],["対戦準備へ",()=>show("lobby")]]);
  }
  function openSelectedEditor() {
    const found=saved.find(f=>f.id===selected[0]);
    if(found) {editorVersion++;draft=D.normalize(found);editorTab="appearance";}
    show("editor");
  }
  document.addEventListener("keydown",e=>{
    if (screen!=="battle" || $("dialog").open) return;
    if(e.code==="Escape" && !e.repeat){e.preventDefault();if(mode==="online")notify("オンライン対戦は一時停止できません。退出ボタンで対戦を終了できます。");else togglePause();return;}
    if(!inBattle() || !gameCodes.has(e.code) || /INPUT|SELECT/.test(e.target.tagName)) return;
    const index=D.controls.findIndex(map=>Object.values(map).includes(e.code));
    if(index===1 && mode!=="local") return;
    e.preventDefault();
    if(match.inputLocked(match.fighters[mode==="online"?onlineSide:index])) return;
    keys.add(e.code);
    if(e.repeat) return;
    const map=D.controls[index];
    const press=["light","heavy","jump","back","spot","special","skillA","skillB"].find(key=>map[key]===e.code);
    if(press) queue[index]=press;
  });
  document.addEventListener("keyup",e=>keys.delete(e.code));
  window.addEventListener("blur",()=>{clearKeys();if(inBattle() && mode!=="online")togglePause();});
  document.addEventListener("visibilitychange",()=>{D.Audio.visibility(!document.hidden);D.VideoCutIn.suspend(document.hidden);if(document.hidden){clearKeys();if(inBattle() && mode!=="online")togglePause();}});
  window.addEventListener("pagehide",()=>{clearKeys();D.Audio.visibility(false);D.VideoCutIn.suspend(true);});
  window.addEventListener("pageshow",()=>{D.VideoCutIn.suspend(document.hidden);D.Audio.visibility(!document.hidden);});
  document.addEventListener("click",e=>{const b=e.target.closest("button");if(!b||b.disabled||b.closest(".touch-pad")||screen==="battle"&&match?.phase==="fight")return;const label=b.textContent||"";D.Audio.ui(label.includes("再戦")?"rematch":label.includes("戻る")?"back":b.classList.contains("fighter-card")?"select":"confirm");});
  $$("[data-icon]").forEach(el=>{el.innerHTML=icon(el.dataset.icon);});
  $("settings").innerHTML=icon("settings");
  $("settings").onclick=options;$("help").onclick=help;
  $("battle-settings").onclick=options;$("audio-resume").onclick=()=>D.Audio.init();
  $("fullscreen").onclick=async()=>{D.Audio.init();clearKeys();try{if(document.fullscreenElement)await document.exitFullscreen();else{await $("battle").requestFullscreen();await window.screen.orientation?.lock?.("landscape").catch(()=>{});}}catch{notify("このまま横向きにすると広く遊べます。");}};
  $("sound").onclick=()=>{settings.sound=!settings.sound;updateOptions();};
  $("close-dialog").onclick=()=>$("dialog").close();
  $("brand").onclick=$("tab-match").onclick=$("back-editor").onclick=()=>show("lobby");
  $("tab-editor").onclick=()=>show("editor");
  $$(".new-fighter").forEach(b=>b.onclick=openNew);
  $$("#modes button").forEach(b=>b.onclick=()=>{if(mode==="online" && b.dataset.mode!=="online")network.close();mode=b.dataset.mode;paintLobby();});
  $("preview-zoom").onclick=()=>{faceZoom=!faceZoom;$("preview-zoom").setAttribute("aria-pressed",String(faceZoom));$("preview-zoom").textContent=faceZoom?"全身を表示":"顔を拡大";redraw();};
  $("online-host").onclick=()=>{network.selfFighter=D.onlineFighter(getFighter(0));network.open();};
  $("online-join").onclick=()=>{const code=$("online-join-code").value.toUpperCase().replace(/[^A-Z0-9]/g,"");if(!/^[A-HJ-NP-Z2-9]{8}$/.test(code)){notify("8文字の招待コードを入力してください。");return;}network.selfFighter=D.onlineFighter(getFighter(0));network.open(code);};
  $("online-copy").onclick=async()=>{try{await navigator.clipboard.writeText($("online-code").value);notify("招待コードをコピーしました。");}catch{$("online-code").select();notify("表示された招待コードをコピーしてください。");}};
  $("online-leave").onclick=()=>{network.close();network.message="部屋を退出しました。";paintLobby();};
  $$("#slot-toggle button").forEach(b=>b.onclick=()=>selectSlot(Number(b.dataset.side),false));
  $("side0").onclick=()=>selectSlot(0,true);$("side1").onclick=()=>selectSlot(1,true);
  $$(".editor-tabs button").forEach(b=>b.onclick=()=>{editorTab=b.dataset.editor;paintTab();});
  $("fighter-name").addEventListener("input",e=>{draft.name=e.target.value;});
  $("saved").onchange=()=>{$("load").disabled=!$("saved").value;};
  $("load").onclick=()=>{
    const f=saved.find(f=>f.id===$("saved").value);
    if(f) {editorVersion++;draft=D.normalize(f);paintEditor();notify(f.name+"を読み込みました");}
  };
  $("save").onclick=save;$("start").onclick=start;$("pause").onclick=togglePause;
  $("dummy-live").onchange=e=>{dummy=e.target.value;if(match)match.dummy=dummy;clearKeys();e.target.blur();};
  $("reset-practice").onclick=()=>{D.VideoCutIn.stop();D.Audio.stopVoices();D.Audio.resetSupers();D.Music.battle();match?.resetPractice();returnFlash=0;fx=[];clearKeys();};
  drawSound();
  D.Audio.configure(settings);D.Touch.configure(settings);
  if(!settings.sound)D.Audio.mute(true);
  paintLobby();
  requestAnimationFrame(frame);
})(Dojo);



