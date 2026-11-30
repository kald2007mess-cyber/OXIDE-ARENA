const backdrop=document.getElementById('modalBackdrop');
const title=document.getElementById('modalTitle');
const content=document.getElementById('modalContent');
const views={
 backpack:{title:'حقيبة المعدات',html:`<div class="inventory-stack">
  <article class="inventory-section"><h3>👕 الملابس</h3><p>اختر مظهرك وجهّز إطلالتك قبل دخول الساحة.</p><div class="inventory-preview">♙</div><button class="modal-action" type="button">عرض الملابس</button></article>
  <article class="inventory-section"><h3>⚔️ الأسلحة</h3><p>استعرض أسلحتك وتعرّف على الضرر والندرة لكل سلاح.</p><div class="inventory-preview">⚔</div><button class="modal-action" type="button">عرض الأسلحة</button></article>
 </div>`},
 duel:{title:'مواجهات 1V1',html:`<div class="placeholder-copy">ساحة المواجهات قيد التجهيز. هنا ستتمكن من اختيار خصمك، تجهيز شخصيتك، ثم بدء المواجهة.</div><button class="modal-action" type="button">قريباً</button>`},
 missions:{title:'المهام والمكافآت',html:`<div class="placeholder-copy">ستظهر هنا المهام اليومية، تقدم كل مهمة، والمكافآت التي يمكنك فتحها.</div>`},
 profile:{title:'حسابي',html:`<div class="placeholder-copy">ملفك الشخصي وإحصائياتك وإعدادات الحساب ستتوفر هنا.</div>`}
};
function openView(key){const view=views[key];if(!view)return;title.textContent=view.title;content.innerHTML=view.html;backdrop.hidden=false;document.body.style.overflow='hidden'}
function closeView(){backdrop.hidden=true;document.body.style.overflow=''}
document.querySelectorAll('[data-open]').forEach(button=>button.addEventListener('click',()=>openView(button.dataset.open)));
document.getElementById('modalClose').addEventListener('click',closeView);
backdrop.addEventListener('click',event=>{if(event.target===backdrop)closeView()});
document.addEventListener('keydown',event=>{if(event.key==='Escape')closeView()});
