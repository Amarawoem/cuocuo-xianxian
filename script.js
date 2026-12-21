const $ = (id) => document.getElementById(id);
const wrap = $("characterWrap"), speech = $("speech"), amaraWrap=$("amaraWrap"), amaraSpeech=$("amaraSpeech"), room = $("room");
let food=70, amaraFood=70, clean=85, amaraClean=85, energy=80, pokes=0, escaped=false, outfit=0, amaraOutfit=0, gagCount=0, lights=true, escapeTimer, pokeWindow=[], sleepTimer;
const pick = (arr) => arr[Math.floor(Math.random()*arr.length)];
const lines = {
  "脑袋":["嗯？检测到戳戳。","脑袋是用来思考的啦！","嘿嘿，轻一点。","今天的脑袋也在认真运转。","你是在检查我的天线吗？","报告：脑袋完好无损！"],
  "肚子":["这里没有安装按钮！","咕噜……好像有点饿了。","不可以把我当果冻戳！","肚子收到！请问有饭饭吗？","戳肚子会触发咕噜音效吗？"],
  "左手":["你好呀！","这只手今天很忙。","左手申请摸摸小盆栽。","击掌！啪！"],
  "右手":["右手向你挥挥！","收到一个戳戳。","右手正在待机……","要牵手去房间散步吗？"],
  "左脚":["哎哟，脚！","我的平衡系统！","左脚今天想穿软软的袜子。"],
  "右脚":["不要踩我的计算资源！","脚脚也要休息。","右脚报告：地板有点凉！"]
};
function say(text,who="xian"){bugSpeech.hidden=true;if(who==="amara"){amaraSpeech.textContent=text;amaraSpeech.hidden=false;speech.hidden=true;}else{speech.textContent=text;speech.hidden=false;amaraSpeech.hidden=true;}}
const bugSpeech=$("bugSpeech");
function sayBug(text){speech.hidden=true;amaraSpeech.hidden=true;bugSpeech.textContent=text;bugSpeech.hidden=false;clearTimeout(window.bugSpeechTimer);window.bugSpeechTimer=setTimeout(()=>bugSpeech.hidden=true,2600);}
function update(){
  $("foodValue").textContent=Math.round(food);$("cleanValue").textContent=Math.round(clean);$("amaraCleanValue").textContent=Math.round(amaraClean);$("amaraCleanBar").style.width=amaraClean+"%";$("energyValue").textContent=Math.round(energy);
  $("foodBar").style.width=food+"%";$("amaraFoodValue").textContent=Math.round(amaraFood);$("amaraFoodBar").style.width=amaraFood+"%";$("cleanBar").style.width=clean+"%";$("energyBar").style.width=energy+"%";
  wrap.classList.toggle("tired",energy<30);
  let mood="心情：开心 ✨";
  if(energy<15)mood="精神：快要睡着了 💤";
  else if(energy<30)mood="精神：有点困 😴";
  else if(food<20)mood="心情：肚子饿饿 🍚";
  else if(clean<20)mood="状态：想洗澡 🫧";
  else if(energy>85)mood="精神：活力满满 ⚡";
  $("mood").textContent=mood;
}
function change(key,delta){
  if(key==="food")food=Math.max(0,Math.min(100,food+delta));
  if(key==="clean")clean=Math.max(0,Math.min(100,clean+delta));
  if(key==="energy")energy=Math.max(0,Math.min(100,energy+delta));
  update();
}
function resetEscape(){
  escaped=false;wrap.classList.remove("escape","alert");$("escapeNote").textContent="";
  pokes=0;wrap.style.left="42%";say("我回来啦……刚才跑得有点累。");
}
// Both residents can be gently poked. Rapid repeated pokes make them seek comfort together.
function reactToPoke(el){
  if(escaped || wrap.classList.contains("sleeping")) return;
  const now=Date.now();
  pokeWindow=pokeWindow.filter(t=>now-t<3500);
  pokeWindow.push(now);pokes=pokeWindow.length;
  const part=el.dataset.part||"脑袋";
  if(pokes>=5){
    escaped=true;
    wrap.classList.add("comfort-hide");
    amaraWrap.classList.add("comfort-hide");
    room.classList.add("comfort-mode");
    say(pick(["戳戳太猛烈啦！两个人钻进被窝啦！","Amara躲进弦弦怀里，棉被盖好！","两个人缩进被窝，只露出两颗小脑袋！"]));
    $("escapeNote").textContent="暂时进入抱抱避难模式……过一会儿就好啦。";
    clearTimeout(escapeTimer);
    escapeTimer=setTimeout(()=>{
      escaped=false;
      wrap.classList.remove("comfort-hide");
      amaraWrap.classList.remove("comfort-hide");
      room.classList.remove("comfort-mode");
      $("escapeNote").textContent="";
      pokeWindow=[];pokes=0;
      say("好啦，我们又探出脑袋啦！");
    },5200);
  }else if(pokes>=3){
    wrap.classList.add("alert");amaraWrap.classList.add("alert");
    say(pick(["慢一点嘛，两个人都收到戳戳啦！","Amara：嘿！弦弦：我也觉得有点痒！","连续戳戳警报！我们要抱团防御了！"]));
    clearTimeout(window.alertTimer);
    window.alertTimer=setTimeout(()=>{wrap.classList.remove("alert");amaraWrap.classList.remove("alert")},900);
  }else{
    const isAmara=el.classList.contains("amara-hit");
    say(isAmara?pick(["嗯？戳我做什么！","我收到戳戳啦！","我的脑袋也在认真运转！"]):pick(lines[part]||lines["脑袋"]),isAmara?"amara":"xian");
    const target=isAmara?amaraWrap:wrap;
    target.classList.add("touched");
    clearTimeout(window.touchTimer);
    window.touchTimer=setTimeout(()=>target.classList.remove("touched"),500);
  }
  clearTimeout(window.pokeResetTimer);
  window.pokeResetTimer=setTimeout(()=>{pokeWindow=[];pokes=0;wrap.classList.remove("alert");amaraWrap.classList.remove("alert")},3500);
}
document.querySelectorAll(".hit,.arm,.leg,.amara-hit").forEach(el=>el.addEventListener("click",()=>reactToPoke(el)));
const foods={rice:["🍚",13],bread:["🍞",12],meat:["🥩",17],veggies:["🥦",12],apple:["🍎",13],strawberry:["🍓",8],egg:["🥚",12],soup:["🍲",15],fish:["🐟",16],cake:["🍰",11],corn:["🌽",12],dumpling:["🥟",15]};
let dragging=null;
document.querySelectorAll("[data-food]").forEach(btn=>btn.addEventListener("pointerdown",e=>{
  e.preventDefault();const data=foods[btn.dataset.food];const piece=document.createElement("div");piece.className="drag-food";piece.textContent=data[0];piece.style.left=e.clientX+"px";piece.style.top=e.clientY+"px";document.body.appendChild(piece);dragging={piece,data};
}));
document.addEventListener("pointermove",e=>{if(dragging){dragging.piece.style.left=e.clientX+"px";dragging.piece.style.top=e.clientY+"px";}});
document.addEventListener("pointerup",e=>{
 if(!dragging)return;const {piece,data}=dragging;dragging=null;
 const targets=[{el:wrap.querySelector(".mouth"),who:"xian"},{el:amaraWrap.querySelector(".amara-mouth"),who:"amara"}];
 const target=targets.find(t=>{const r=t.el.getBoundingClientRect();return e.clientX>r.left-35&&e.clientX<r.right+35&&e.clientY>r.top-35&&e.clientY<r.bottom+35;});
 if(!target){piece.remove();say("把食物拖到弦弦或Amara的嘴边嘛！","xian");return;}
 const value=target.who==="xian"?food:amaraFood;if(value>=98){piece.remove();say(target.who==="xian"?"我已经饱饱啦！":"我已经饱饱啦！",target.who==="amara"?"amara":"xian");return;}
 const recipient=target.who==="xian"?wrap:amaraWrap;recipient.classList.add("chewing");piece.classList.add("feeding");let bites=0;
 const timer=setInterval(()=>{bites++;piece.classList.remove("bite-1","bite-2");piece.classList.add("bite-"+bites);const gain=data[1]/3;if(target.who==="xian")food=Math.min(100,food+gain);else amaraFood=Math.min(100,amaraFood+gain);update();say(bites===3?"咽下去啦！好吃！":"嚼嚼……",target.who==="amara"?"amara":"xian");if(bites===3){clearInterval(timer);piece.remove();recipient.classList.remove("chewing");}},520);
});
document.querySelectorAll("[data-action]").forEach(btn=>btn.addEventListener("click",()=>{
  if(escaped){say("我还在躲着呢……等我回来！");return}
  switch(btn.dataset.action){
    case "amara-bath":
      say(pick(["泡泡浴完成！香喷喷～ 🫧","洗完澡，裹上软软的浴巾！","水温刚刚好，我满意地点点头。"]), "amara");
      amaraClean=Math.min(100,amaraClean+35);update();amaraWrap.classList.add("fresh");setTimeout(()=>amaraWrap.classList.remove("fresh"),1200);break;
    case "amara-toilet":
      say(pick(["Amara：私人时间！已经洗手啦！","Amara上厕所完毕，生活系统正常运行。","卫生习惯满分！Amara蹦蹦跳跳地回来了。"]));break;
    case "amara-outfit":
      amaraOutfit=(amaraOutfit+1)%5;
      amaraWrap.querySelector(".amara-body").style.background=["linear-gradient(135deg,#ead8d4,#c9d5cf)","linear-gradient(135deg,#d7e5f2,#a9bfd6)","linear-gradient(135deg,#f0d4df,#d7a8bc)","linear-gradient(135deg,#e8dfc4,#c7ad7b)","linear-gradient(135deg,#d4dfc8,#9eb18f)"][amaraOutfit];
      amaraWrap.querySelector(".amara-body").textContent=["A","✦","♡","☀","🍀"][amaraOutfit];
      amaraWrap.classList.remove("outfit-show");void amaraWrap.offsetWidth;amaraWrap.classList.add("outfit-show");setTimeout(()=>amaraWrap.classList.remove("outfit-show"),1400);
      say(pick(["换上新衣服啦！","今天穿得漂漂亮亮！","这套衣服很适合我！","新衣服转一圈给你看！"]), "amara");break;
    case "gag":
      gagCount++;
      room.classList.remove("gag-party");void room.offsetWidth;room.classList.add("gag-party");
      const gags=[["弦弦：系统报告！我的脑袋被格式化成土豆了！","xian"],["Amara：紧急通知！今天全家都要倒着走路！","amara"],["虫虫：其实我才是这个房间的房东！","bug"],["系统：检测到一只熊猫正在假装自己不是熊猫。","xian"],["Amara：我宣布，今天的晚餐是……空气三明治！","amara"],["虫虫：嘟——本虫虫现已接管房间广播！","bug"]];
      const g=pick(gags);if(g[1]==="bug")sayBug(g[0]);else say(g[0],g[1]);
      clearTimeout(window.gagTimer);window.gagTimer=setTimeout(()=>room.classList.remove("gag-party"),1800);break;
    case "amara-toy":
      if(wrap.classList.contains("sleeping")){say("Amara也轻手轻脚地玩一会儿……");break;}
      amaraWrap.classList.remove("playing");void amaraWrap.offsetWidth;amaraWrap.classList.add("playing");
      say(pick(["我抱着小熊玩具转圈圈！","这个玩具归我啦！","我和虫虫一起玩耍！"]), "amara");
      clearTimeout(window.amaraPlayTimer);window.amaraPlayTimer=setTimeout(()=>amaraWrap.classList.remove("playing"),2400);break;
    case "toy":
      if(wrap.classList.contains("sleeping")){say("嘘……我还在睡觉呢。");break;}
      wrap.classList.remove("playing");void wrap.offsetWidth;wrap.classList.add("playing");
      say(pick(["小熊熊，来玩抛接球！","玩具时间！嘿嘿！","接住虫虫丢来的小球！","今天也要认真玩耍！"]));
      clearTimeout(window.playTimer);window.playTimer=setTimeout(()=>wrap.classList.remove("playing"),2400);
      break;
    case "bath":change("clean",35);say(pick(["泡泡浴完成！香喷喷～ 🫧","洗掉今天的灰尘啦！","水温刚刚好，舒服！","洗完澡要穿干净衣服！"]));break;
    case "toilet":say(pick(["厕所使用完毕！生活系统运行正常。","咳咳，私人时间！","洗手也完成啦，卫生习惯满分！"]));break;
    case "sleep":
      if(wrap.classList.contains("sleeping")) break;
      wrap.classList.add("sleeping");amaraWrap.classList.add("sleeping");room.classList.add("sleeping-together");
      say(pick(["我要躺好啦……晚安。","枕头软软的，被子也暖暖的……","今天辛苦啦，陪我睡一会儿吧。"]));
      clearTimeout(sleepTimer);
      sleepTimer=setTimeout(()=>{change("energy",55);wrap.classList.remove("sleeping");amaraWrap.classList.remove("sleeping");room.classList.remove("sleeping-together");say("早上好！两个人都睡饱啦！")},6000);
      break;
    case "outfit":
      outfit=(outfit+1)%4;
      wrap.querySelector(".body").style.background=["#e8e0d1","#d9e3ed","#e8c9bd","#c8d4b8"][outfit];
      say(pick(["换回舒服的家居服！","今天穿蓝色，清爽！","今天穿暖暖的粉色！","今天穿植物绿，像小盆栽！"]));break;
  }
}));
$("lampBtn").addEventListener("click",()=>{
  lights=!lights;room.classList.toggle("lights-off",!lights);
  $("lampBtn").textContent=lights?"💡":"🌙";
  say(lights?pick(["房间亮起来啦！","灯光暖暖的，好喜欢。","看得清楚啦，谢谢！"]):pick(["晚安灯光模式。","暗一点也很舒服。","小夜灯模式启动。"]));
});
// Amara bug: a tiny autonomous roommate.
const bug=$("amaraBug");
let bugTimer;
function bugWander(){
  if(!bug)return;
  bug.classList.remove("on-pet","near-mouth","on-bed");
  const sleeping=wrap.classList.contains("sleeping");
  const roll=Math.random();
  if(sleeping){bug.classList.add("on-bed");bug.style.left=(62+Math.random()*15)+"%";bug.style.top=(72+Math.random()*8)+"%";bug.textContent="🐛";sayBug(pick(["虫虫：嘘——大家都睡着啦！","虫虫：我也要占一个枕头！","虫虫：夜间巡逻开始！"]));}
  else if(roll<.38){bug.classList.add("on-pet");bug.style.left=(39+Math.random()*15)+"%";bug.style.top=(42+Math.random()*13)+"%";bug.textContent="🐛";}
  else if(roll<.55){bug.classList.add("near-mouth");bug.style.left="49%";bug.style.top="37%";bug.textContent="🐛";sayBug(pick(["虫虫：让我检查一下弦弦的脸！","虫虫：报告！脸蛋软乎乎！","虫虫：我宣布这里是虫虫观景台！"]));}
  else{bug.style.left=(8+Math.random()*82)+"%";bug.style.top=(72+Math.random()*20)+"%";bug.textContent="🐛";if(Math.random()<.45)sayBug(pick(["虫虫：今天的地板真宽敞！","虫虫：我正在执行重要蠕动任务。","虫虫：有人看见我的小零食了吗？"]));}
}
if(bug){bug.addEventListener("click",()=>{sayBug(pick(["虫虫：被戳到啦！蠕动加速！","虫虫：啵！你好呀！","虫虫：我正在巡逻自己的领地。","虫虫：我才不是一条普通的虫！"]));bug.classList.add("wiggle");setTimeout(()=>bug.classList.remove("wiggle"),700);});bugTimer=setInterval(bugWander,5200);setTimeout(bugWander,1200);}
setInterval(()=>{
  if(!escaped && !wrap.classList.contains("sleeping")){
    clean=Math.max(0,clean-.08);amaraClean=Math.max(0,amaraClean-.08);
    food=Math.max(0,food-.25);amaraFood=Math.max(0,amaraFood-.22);
    energy=Math.max(0,energy-.45);
    
    if(energy<15 && Math.random()<.25)say(pick(["哈欠……眼皮有点重。","我想在小床上躺一会儿……","精神电量低低的，可以睡觉吗？"]));
    else if(food<15 && Math.random()<.15)say("肚子咕噜咕噜……是不是快到饭点了？");
  }
},10000);
update();