const $ = (id) => document.getElementById(id);
const KEY = "oxideArenaContestDemo";
const overlay = $("contestOverlay");
const adminOverlay = $("adminOverlay");
let contest = loadContest();
let tickHandle;

function loadContest(){
  try { return JSON.parse(localStorage.getItem(KEY)) || null; } catch { return null; }
}
function saveContest(value){
  contest = value;
  if(value) localStorage.setItem(KEY, JSON.stringify(value));
  else localStorage.removeItem(KEY);
  render();
}
function render(){
  if(!contest || !contest.startAt){
    $("contestState").textContent = "لا توجد مسابقة نشطة";
    $("contestSubtitle").textContent = "ترقب إعلان المسابقة القادمة.";
    $("contestTimer").textContent = "--:--:--";
    $("timerLabel").textContent = "لم يتم تحديد موعد البداية";
    $("contestFootnote").textContent = "سيظهر إعلان المسابقة عندما يحدد المشرف موعداً لها.";
    $("watchAds").disabled = true;
    $("adminStatus").textContent = "لا توجد مسابقة مفعّلة.";
    return;
  }
  const now = Date.now();
  const start = Number(contest.startAt);
  const end = Number(contest.endAt || (start + 48*60*60*1000));
  const before = now < start;
  const left = before ? start-now : Math.max(0,end-now);
  $("contestState").textContent = before ? "مسابقة قادمة" : (now < end ? "المسابقة نشطة" : "انتهت المسابقة");
  $("contestSubtitle").textContent = before ? "استعد للمنافسة واجمع إعلاناتك!" : (now < end ? "المنافسة بدأت! اجمع الإعلانات وتقدم في الترتيب." : "انتهت الجولة. انتظر إعلان النتائج.");
  $("contestTimer").textContent = formatTime(left);
  $("timerLabel").textContent = before ? "الوقت المتبقي حتى بداية المسابقة" : (now < end ? "الوقت المتبقي لنهاية المسابقة" : "انتهى وقت المسابقة");
  $("contestFootnote").textContent = before ? "الإعلانات قبل البداية لا تُحتسب ضمن المسابقة." : (now < end ? "يُحتسب الترتيب من الإعلانات المكتملة خلال 48 ساعة." : "النتائج والجوائز تحتاج إلى ربط قاعدة البيانات والتحقق من الإعلانات.");
  $("watchAds").disabled = now >= end;
  $("adminStatus").textContent = before ? "موعد البداية: " + new Date(start).toLocaleString() : (now < end ? "المسابقة جارية حتى: " + new Date(end).toLocaleString() : "انتهت المسابقة.");
}
function formatTime(ms){
  const sec = Math.max(0,Math.floor(ms/1000));
  const h = Math.floor(sec/3600), m = Math.floor((sec%3600)/60), s = sec%60;
  return [h,m,s].map(v=>String(v).padStart(2,"0")).join(":");
}
function showContest(){ overlay.hidden = !contest; }
function closeContest(){ overlay.hidden = true; }
$("closeContest").addEventListener("click",closeContest);
$("watchAds").addEventListener("click",()=>{
  alert("سيتم ربط زر مشاهدة الإعلانات بمزوّد الإعلانات والتحقق من اكتمال المشاهدة في الخطوة التالية.");
});
$("adminOpen").addEventListener("click",()=>{ render(); adminOverlay.hidden=false; });
$("closeAdmin").addEventListener("click",()=>adminOverlay.hidden=true);
$("scheduleContest").addEventListener("click",()=>{
  const hours = Number($("startDelay").value);
  const startAt = Date.now() + hours*60*60*1000;
  saveContest({startAt,endAt:startAt+48*60*60*1000});
  adminOverlay.hidden=true;
  showContest();
});
$("stopContest").addEventListener("click",()=>{
  if(confirm("هل تريد إلغاء المسابقة وموعد بدايتها؟")) saveContest(null);
});
render();
showContest();
tickHandle = setInterval(render,1000);
window.addEventListener("storage",(event)=>{if(event.key===KEY){contest=loadContest();render();}});
