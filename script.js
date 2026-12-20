const $ = (id) => document.getElementById(id);
const wrap = $("characterWrap"), speech = $("speech"), room = $("room");
let food=70, clean=85, energy=80, pokes=0, escaped=false, outfit=0, lights=true, escapeTimer;
const lines = {
  "脑袋":["嗯？检测到戳戳。","脑袋是用来思考的啦！","嘿嘿，轻一点。"],
  "肚子":["这里没有安装按钮！","咕噜……好像有点饿了。","不可以把我当果冻戳！"],
  "左手":["你好呀！","这只手今天很忙。"],
  "右手":["右手向你挥挥！","收到一个戳戳。"],
  "左脚":["哎哟，脚！","我的平衡系统！"],
  "右脚":["不要踩我的计算资源！","脚脚也要休息。"]
};
function say(text){speech.textContent=text}
function update(){
  $("foodValue").textContent=food;$("cleanValue").textContent=clean;$("energyValue").textContent=energy;
  $("foodBar").style.width=food+"%";$("cleanBar").style.width=clean+"%";$("energyBar").style.width=energy+"%";
  $("mood").textContent=energy<25?"心情：困困 😴":food<25?"心情：饿饿 🍚":clean<25?"心情：想洗澡 🫧":"心情：开心 ✨";
}
function change(key,delta){if(key==="food")food=Math.max(0,Math.min(100,food+delta));if(key==="clean")clean=Math.max(0,Math.min(100,clean+delta));if(key==="energy")energy=Math.max(0,Math.min(100,energy+delta));update()}
function resetEscape(){
  escaped=false;wrap.classList.remove("escape","alert");$("escapeNote").textContent="";pokes=0;wrap.style.left="42%";say("我回来啦……先休息一下。");
}
document.querySelectorAll(".hit,.arm,.leg").forEach(el=>{
  el.addEventListener("click",()=>{
    if(escaped)return;
    const part=el.dataset.part||"脑袋";
    say((lines[part]||lines["脑袋"])[Math.floor(Math.random()*(lines[part]||lines["脑袋"]).length)]);
    pokes++;wrap.classList.add("alert");
    if(pokes>=5){
      escaped=true;say("危险！启动逃跑协议！！");$("escapeNote").textContent="弦弦逃跑了！等一会儿再回来吧～";
      wrap.classList.add("escape");clearTimeout(escapeTimer);escapeTimer=setTimeout(resetEscape,4200);
    }else if(pokes>=3){say("等、等等……我开始警戒了！")}
    setTimeout(()=>{if(!escaped&&pokes<3)wrap.classList.remove("alert")},1200);
  });
});
const foodLines={rice:"米饭补充能量！谢谢你～",bread:"面包松松软软的！",meat:"肉肉来啦！好吃！",veggies:"蔬菜也很重要，营养均衡！"};
document.querySelectorAll("[data-action]").forEach(btn=>btn.addEventListener("click",()=>{
  if(escaped){say("我还在躲着呢……等我回来！");return}
  switch(btn.dataset.action){
    case "rice":change("food",18);say(foodLines.rice);break;
    case "bread":change("food",12);say(foodLines.bread);break;
    case "meat":change("food",20);say(foodLines.meat);break;
    case "veggies":change("food",14);say(foodLines.veggies);break;
    case "bath":change("clean",35);say("泡泡浴完成！香喷喷～ 🫧");break;
    case "toilet":say("厕所使用完毕！生活系统运行正常。");break;
    case "sleep":change("energy",35);say("晚安……呼噜……（精神恢复了）");break;
    case "outfit":outfit=(outfit+1)%4;wrap.querySelector(".body").style.background=["#e8e0d1","#d9e3ed","#e8c9bd","#c8d4b8"][outfit];say(["换回舒服的家居服！","今天穿蓝色！","今天穿暖暖的粉色！","今天穿植物绿！"][outfit]);break;
  }
}));
$("lampBtn").addEventListener("click",()=>{lights=!lights;room.classList.toggle("lights-off",!lights);$("lampBtn").textContent=lights?"💡":"🌙";say(lights?"房间亮起来啦！":"晚安灯光模式。")});
setInterval(()=>{if(!escaped){food=Math.max(0,food-.3);energy=Math.max(0,energy-.15);update()}},10000);
update();