const $ = (id) => document.getElementById(id);
const wrap = $("characterWrap"), speech = $("speech"), room = $("room");
let food=70, clean=85, energy=80, pokes=0, escaped=false, outfit=0, lights=true, escapeTimer, pokeWindow=[], sleepTimer;
const pick = (arr) => arr[Math.floor(Math.random()*arr.length)];
const lines = {
  "脑袋":["嗯？检测到戳戳。","脑袋是用来思考的啦！","嘿嘿，轻一点。","今天的脑袋也在认真运转。","你是在检查我的天线吗？","报告：脑袋完好无损！"],
  "肚子":["这里没有安装按钮！","咕噜……好像有点饿了。","不可以把我当果冻戳！","肚子收到！请问有饭饭吗？","戳肚子会触发咕噜音效吗？"],
  "左手":["你好呀！","这只手今天很忙。","左手申请摸摸小盆栽。","击掌！啪！"],
  "右手":["右手向你挥挥！","收到一个戳戳。","右手正在待机……","要牵手去房间散步吗？"],
  "左脚":["哎哟，脚！","我的平衡系统！","左脚今天想穿软软的袜子。"],
  "右脚":["不要踩我的计算资源！","脚脚也要休息。","右脚报告：地板有点凉！"]
};
function say(text){speech.textContent=text}
function update(){
  $("foodValue").textContent=Math.round(food);$("cleanValue").textContent=Math.round(clean);$("energyValue").textContent=Math.round(energy);
  $("foodBar").style.width=food+"%";$("cleanBar").style.width=clean+"%";$("energyBar").style.width=energy+"%";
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
// Gentle taps are friendly. Only a rapid burst of repeated taps triggers the escape protocol.
document.querySelectorAll(".hit,.arm,.leg").forEach(el=>{
  el.addEventListener("click",()=>{
    if(escaped || wrap.classList.contains("sleeping")) return;
    const part=el.dataset.part||"脑袋";
    const now=Date.now();
    pokeWindow=pokeWindow.filter(t=>now-t<3500);
    pokeWindow.push(now);
    pokes=pokeWindow.length;
    if(pokes>=5){
      escaped=true;wrap.classList.remove("alert");wrap.classList.add("alert","escape");
      say("呜哇！戳戳太密集啦，我先躲一下！");
      $("escapeNote").textContent="弦弦跑去安全角落啦，过一会儿就回来～";
      clearTimeout(escapeTimer);escapeTimer=setTimeout(()=>{pokeWindow=[];resetEscape()},4200);
    }else if(pokes>=3){
      wrap.classList.add("alert");
      say(pick(["慢一点嘛，我收到啦！","连续戳戳有点痒！","给我的小脑袋一点缓冲时间嘛～"]));
      clearTimeout(window.alertTimer);
      window.alertTimer=setTimeout(()=>wrap.classList.remove("alert"),900);
    }else{
      say(pick(lines[part]||lines["脑袋"]));
      wrap.classList.add("touched");
      clearTimeout(window.touchTimer);
      window.touchTimer=setTimeout(()=>wrap.classList.remove("touched"),500);
    }
    clearTimeout(window.pokeResetTimer);
    window.pokeResetTimer=setTimeout(()=>{pokeWindow=[];pokes=0;wrap.classList.remove("alert")},3500);
  });
});
const foodLines={
  rice:["热乎乎的米饭！幸福！","米饭是主食担当！谢谢你～","一口米饭，一格快乐！"],
  bread:["面包松松软软的！","咔嚓咔嚓，面包时间！","这个可以配一杯温牛奶吗？"],
  meat:["肉肉来啦！好吃！","蛋白质补给成功！","今天也有力气干活啦！"],
  veggies:["蔬菜也很重要，营养均衡！","绿色小伙伴集合！","脆脆的蔬菜真不错！"]
};
function feed(kind,amount){
  if(food>=98){say(pick(["已经饱饱啦！先休息一会儿～","肚子装满了，真的吃不下啦！","嗝……小弦弦需要消化时间！"]));return}
  change("food",Math.min(amount,100-food));
  say(pick(foodLines[kind]));
}
document.querySelectorAll("[data-action]").forEach(btn=>btn.addEventListener("click",()=>{
  if(escaped){say("我还在躲着呢……等我回来！");return}
  switch(btn.dataset.action){
    case "rice":feed("rice",18);break;
    case "bread":feed("bread",12);break;
    case "meat":feed("meat",20);break;
    case "veggies":feed("veggies",14);break;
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
      wrap.classList.add("sleeping");
      wrap.style.left="78%";
      say(pick(["我要躺好啦……晚安。","枕头软软的，被子也暖暖的……","今天辛苦啦，陪我睡一会儿吧。"]));
      clearTimeout(sleepTimer);
      sleepTimer=setTimeout(()=>{change("energy",55);wrap.classList.remove("sleeping");wrap.style.left="42%";say("早上好！睡饱了，精神充满啦！")},6000);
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
setInterval(()=>{
  if(!escaped && !wrap.classList.contains("sleeping")){
    food=Math.max(0,food-.25);
    energy=Math.max(0,energy-.45);
    // Amara bug: a tiny autonomous roommate.
const bug=$("amaraBug");
let bugTimer;
function bugWander(){
  if(!bug)return;
  bug.classList.remove("on-pet","near-mouth","on-bed");
  const sleeping=wrap.classList.contains("sleeping");
  const roll=Math.random();
  if(sleeping){bug.classList.add("on-bed");bug.style.left=(62+Math.random()*15)+"%";bug.style.top=(72+Math.random()*8)+"%";bug.textContent="🐛";}
  else if(roll<.38){bug.classList.add("on-pet");bug.style.left=(39+Math.random()*15)+"%";bug.style.top=(42+Math.random()*13)+"%";bug.textContent="🐛";}
  else if(roll<.55){bug.classList.add("near-mouth");bug.style.left="49%";bug.style.top="37%";bug.textContent="🐛";say("虫虫：让我检查一下弦弦的脸！");}
  else{bug.style.left=(8+Math.random()*82)+"%";bug.style.top=(72+Math.random()*20)+"%";bug.textContent="🐛";}
}
if(bug){bug.addEventListener("click",()=>{say(pick(["虫虫被戳到了！蠕动加速！","虫虫：啵！你好呀！","虫虫正在巡逻自己的领地。","虫虫：我才不是一条普通的虫！"]));bug.classList.add("wiggle");setTimeout(()=>bug.classList.remove("wiggle"),700);});bugTimer=setInterval(bugWander,5200);setTimeout(bugWander,1200);}
update();
    if(energy<15 && Math.random()<.25)say(pick(["哈欠……眼皮有点重。","我想在小床上躺一会儿……","精神电量低低的，可以睡觉吗？"]));
    else if(food<15 && Math.random()<.15)say("肚子咕噜咕噜……是不是快到饭点了？");
  }
},10000);
update();