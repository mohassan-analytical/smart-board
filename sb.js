/* sb.js - classes, teacher login (Supabase), cloud boards. Shared by index.html and games.html */
(function(){
var URL_='https://ajszhprofgbgoqcfbigs.supabase.co';
var KEY='eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImFqc3pocHJvZmdiZ29xY2ZiaWdzIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTYzOTUxMDUsImV4cCI6MjExMTk3MTEwNX0.HWB7NhYu_cLuZRCWzTfghRhxqoCzwNA0zRXZh_x4n2k';
var S=window.SB={user:null,classes:[],cur:'',ls:[]};
var sb=null;
try{if(window.supabase)sb=window.supabase.createClient(URL_,KEY,{auth:{persistSession:true,storageKey:'sb-teacher-auth'}})}catch(e){sb=null}
S.ok=!!sb;

/* ---- default questions: Saudi grade 5 math, term 1 chapters ---- */
S.DEF1=[
"ما قيمة الرقم 7 في العدد 3,470,215؟ | 70,000 | 7,000 | 700,000 | 700",
"الصيغة القياسية للعدد 40,000 + 3,000 + 500 + 6 هي | 43,506 | 4,356 | 43,056 | 430,506",
"ما قيمة الرقم 5 في العدد 8.253؟ | 0.05 | 0.5 | 5 | 0.005",
"أي عدد عشري يساوي ثلاثة أعشار؟ | 0.3 | 0.03 | 3.0 | 0.003",
"أي عبارة صحيحة؟ | 4.56 < 4.6 | 4.56 > 4.6 | 4.56 = 4.6",
"ناتج 4,382 + 2,619 = | 7,001 | 6,991 | 7,101 | 6,901",
"ناتج 9,000 − 3,456 = | 5,544 | 5,556 | 6,544 | 5,644",
"ناتج 3.5 + 2.75 = | 6.25 | 5.25 | 6.15 | 5.85",
"ناتج 10 − 4.3 = | 5.7 | 6.7 | 5.3 | 6.3",
"قدّر ناتج 487 + 312 بالتقريب لأقرب مئة | 800 | 700 | 900 | 1,000",
"ناتج 24 × 5 = | 120 | 100 | 110 | 130",
"ناتج 125 × 4 = | 500 | 400 | 450 | 520",
"ناتج 36 × 12 = | 432 | 422 | 412 | 442",
"ناتج 7 × 80 = | 560 | 56 | 5,600 | 480",
"ناتج 144 ÷ 12 = | 12 | 14 | 11 | 13",
"ناتج 625 ÷ 5 = | 125 | 115 | 135 | 120",
"ناتج 53 ÷ 4 هو | 13 والباقي 1 | 12 والباقي 5 | 13 والباقي 2 | 14 والباقي 1",
"ناتج 3,600 ÷ 60 = | 60 | 600 | 6 | 66",
"إذا كان س + 7 = 15 فإن س = | 8 | 22 | 7 | 9",
"قيمة العبارة 3 × ن + 2 عندما ن = 4 هي | 14 | 20 | 12 | 24",
"إذا كان 5 × ص = 45 فإن ص = | 9 | 40 | 8 | 225",
"العبارة الجبرية لـ (عدد مضروب في 9) هي | ن × 9 | ن + 9 | ن − 9 | 9 ÷ ن",
"أي الكسور التالية يساوي 1/2؟ | 4/8 | 3/8 | 2/8 | 1/4",
"ناتج 3/4 + 1/4 = | 1 | 4/8 | 2/4 | 3/8",
"ناتج 2/5 + 1/5 = | 3/5 | 3/10 | 2/10 | 1/5",
"الكسر 7/10 مكتوباً كعدد عشري | 0.7 | 0.07 | 7.10 | 1.7",
"ناتج 5/6 − 1/6 = | 4/6 | 6/6 | 5/12 | 4/0"
].join("\n");
S.DEF2=["1/2 | 0.5","1/4 | 0.25","3/4 | 0.75","1/10 | 0.1","1/5 | 0.2","3/10 | 0.3","7/10 | 0.7","2/5 | 0.4"].join("\n");

/* ---- local cache ---- */
function jget(k,d){try{return JSON.parse(localStorage.getItem(k))||d}catch(e){return d}}
/* cache is keyed to the signed-in teacher; guest data has its own keys and is never mixed in */
function ck(uid){return uid?['sb_classes_u_'+uid,'sb_cur_u_'+uid]:['sb_classes','sb_cur']}
function loadCache(uid){var k=ck(uid);S.classes=jget(k[0],[]);S.cur=localStorage.getItem(k[1])||'';if(!S.classes.some(function(c){return c.id===S.cur}))S.cur=S.classes[0]?S.classes[0].id:''}
function guestClasses(){return jget('sb_classes',[])}
var hasSess=false;try{hasSess=!!localStorage.getItem('sb-teacher-auth')}catch(e){}
S.classes=[];S.cur='';
if(!hasSess)loadCache(null); /* a stored session means the owner is not known yet: show nothing until it resolves */
function persist(){try{var k=ck(S.user&&S.user.id);localStorage.setItem(k[0],JSON.stringify(S.classes));localStorage.setItem(k[1],S.cur||'')}catch(e){}}
S.onchange=function(f){S.ls.push(f)};
function emit(){S.ls.forEach(function(f){try{f()}catch(e){}});render()}
S.cls=function(){for(var i=0;i<S.classes.length;i++)if(S.classes[i].id===S.cur)return S.classes[i];return null};
S.setCur=function(id){S.cur=id;persist();emit()};
S.questions=function(){var c=S.cls();return c&&c.dragon_q?c.dragon_q:(localStorage.getItem('sb_q1')||S.DEF1)};
S.pairs=function(){var c=S.cls();return c&&c.flower_q?c.flower_q:(localStorage.getItem('sb_q2')||S.DEF2)};
S.isDefaultQ=function(){return S.questions()===S.DEF1};
S.need=function(){var c=S.cls();var v=c?c.need:parseInt(localStorage.getItem('sb_need')||'',10);return v>0?v:null};

function row(c){return{id:c.id,name:c.name,students:c.students||'',dragon_q:c.dragon_q||'',flower_q:c.flower_q||'',need:c.need||null}}
function push(c){
  if(!S.user||!sb)return Promise.resolve({error:null,local:true});
  var uid=S.user.id;
  return Promise.resolve(sb.from('classes').upsert(row(c))).then(function(r){
    r=r||{error:{message:'no response'}};
    if(r.error)msg('تعذر الحفظ في الحساب: '+(r.error.message||''),true);
    return r;
  },function(e){var r={error:{message:(e&&e.message)||'network error'}};msg('تعذر الحفظ في الحساب: '+r.error.message,true);return r});
}
S.addClass=function(name){
  var c={id:(crypto.randomUUID?crypto.randomUUID():'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g,function(ch){var r=Math.random()*16|0;return(ch==='x'?r:(r&3|8)).toString(16)})),name:name||'فصل جديد',students:'',dragon_q:'',flower_q:'',need:null};
  S.classes.push(c);S.cur=c.id;persist();emit();return push(c).then(function(){return c});
};
S.update=function(c,patch){for(var k in patch)c[k]=patch[k];persist();return push(c)};
var timers={};
S.saveSoon=function(c){persist();clearTimeout(timers[c.id]);timers[c.id]=setTimeout(function(){push(c)},900)};
S.delClass=function(id){
  S.classes=S.classes.filter(function(c){return c.id!==id});
  if(S.cur===id)S.cur=S.classes[0]?S.classes[0].id:'';
  persist();emit();
  if(S.user&&sb)return Promise.resolve(sb.from('classes').delete().eq('id',id)).then(function(r){if(r&&r.error)msg('تعذر الحذف من الحساب: '+r.error.message,true);return r},function(e){msg('تعذر الحذف من الحساب',true)});
};
S.refresh=function(){
  if(!S.user||!sb)return Promise.resolve();
  var uid=S.user.id;
  return sb.from('classes').select('*').order('created_at').then(function(r){
    if(r.error){msg('تعذر تحميل الفصول: '+r.error.message,true);return}
    if(!S.user||S.user.id!==uid)return;
    S.classes=r.data; /* the account is the source of truth; never auto-upload local data */
    if(!S.cls())S.cur=S.classes[0]?S.classes[0].id:'';
    persist();emit();
    if(!S.classes.length)offerImport(uid);
  });
};
/* explicit, user-confirmed import of this device's guest classes into an empty account */
function offerImport(uid){
  var g=guestClasses();
  if(!g.length||!S.user||S.user.id!==uid)return;
  setTimeout(function(){
    if(!S.user||S.user.id!==uid||S.classes.length)return;
    var d=dlg('<h2>استيراد الفصول</h2><p class="note">حسابك ('+esc(S.user.email||'')+') لا يحتوي على فصول، ويوجد على هذا الجهاز '+g.length+' فصل محفوظ كزائر. هل تريد نسخها إلى حسابك؟ لن يتم رفع أي شيء دون موافقتك.</p><div class="r"><button class="b" id="iy">نعم، انسخها إلى حسابي</button><button class="b g" id="in">لا، ابدأ بحساب فارغ</button></div><div class="m" id="ims"></div>');
    d.querySelector('#in').onclick=function(){d.close()};
    d.querySelector('#iy').onclick=function(){
      d.querySelector('#ims').textContent='جارٍ النسخ...';
      Promise.all(g.map(push)).then(function(rs){
        var bad=rs.filter(function(r){return r&&r.error});
        if(bad.length){d.querySelector('#ims').textContent='تعذر نسخ بعض الفصول: '+bad[0].error.message;return}
        d.close();S.refresh();
      });
    };
  },0);
}
/* ---- auth ---- */
S.login=function(e,p){return sb.auth.signInWithPassword({email:e,password:p})};
S.signup=function(e,p){return sb.auth.signUp({email:e,password:p})};
S.logout=function(){
  return sb.auth.signOut().then(function(){
    var uid=S.user&&S.user.id;S.user=null;
    try{if(uid){var k=ck(uid);localStorage.removeItem(k[0]);localStorage.removeItem(k[1])}}catch(e){}
    loadCache(null);emit();
  });
};
if(sb){
  sb.auth.getSession().then(function(r){S.user=r.data&&r.data.session?r.data.session.user:null;if(S.user){loadCache(S.user.id);emit();S.refresh()}else{loadCache(null);emit()}});
  sb.auth.onAuthStateChange(function(ev,sess){var u=sess?sess.user:null;var was=S.user&&S.user.id;S.user=u;if(u&&u.id!==was){loadCache(u.id);emit();S.refresh()}else if(!u&&ev==='SIGNED_OUT'){if(was){try{var k=ck(was);localStorage.removeItem(k[0]);localStorage.removeItem(k[1])}catch(e){}loadCache(null)}emit()}});
}
/* ---- cloud boards ---- */
S.boards=function(){return sb.from('boards').select('id,name,class_id,updated_at').order('updated_at',{ascending:false}).then(function(r){return r.data||[]})};
S.saveBoard=function(name,data,classId){return sb.from('boards').insert({name:name,data:data,class_id:classId||null})};
S.getBoard=function(id){return sb.from('boards').select('data').eq('id',id).single()};
S.delBoard=function(id){return sb.from('boards').delete().eq('id',id)};

/* ---- UI ---- */
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function msg(t,err){var d=document.getElementById('sbmsg');if(d){d.textContent=t;d.style.color=err?'#b91c1c':''}else try{console.log(t)}catch(e){}}
S.toast=msg;
var css=document.createElement('style');
css.textContent='.sbp{padding:6px 12px;border-radius:10px;background:rgba(255,255,255,.2);color:#fff;border:0;font:inherit;font-size:14px;cursor:pointer;max-width:200px}.sbp:hover{background:rgba(255,255,255,.35)}.sbp option{color:#111}'+
'dialog.sbd{border:0;border-radius:20px;padding:18px;width:min(560px,94vw);direction:rtl;font-family:inherit;color:#0f172a;box-shadow:0 20px 60px #0008}dialog.sbd::backdrop{background:rgba(0,0,0,.55)}'+
'.sbd h2{margin:0 0 6px;font-size:20px}.sbd .note{font-size:13px;color:#475569;margin:0 0 10px;line-height:1.6}.sbd input,.sbd textarea{width:100%;font:inherit;padding:9px 11px;border:1px solid #cbd5e1;border-radius:10px;margin:4px 0 8px;direction:auto;box-sizing:border-box}'+
'.sbd textarea{min-height:170px}.sbd .r{display:flex;gap:8px;flex-wrap:wrap;margin-top:8px}.sbd .b{padding:9px 14px;border:0;border-radius:12px;background:#4f46e5;color:#fff;font:inherit;font-weight:700;cursor:pointer}.sbd .b.g{background:#e2e8f0;color:#0f172a}.sbd .b.d{background:#dc2626}'+
'.sbd .m{min-height:22px;font-size:14px;color:#b91c1c;margin-top:6px}.sbd .cl{display:flex;gap:6px;flex-wrap:wrap;margin:6px 0}.sbd .cl button{padding:6px 12px;border-radius:10px;border:2px solid #c7d2fe;background:#eef2ff;font:inherit;cursor:pointer}.sbd .cl button.on{background:#4f46e5;color:#fff;border-color:#4f46e5}';
document.head.appendChild(css);

var bar=null;
S.mount=function(el){bar=el;render()};
function render(){
  if(!bar)return;
  var h='<select class="sbp" id="sbsel" title="الفصل">';
  if(!S.classes.length)h+='<option value="">بدون فصل</option>';
  S.classes.forEach(function(c){h+='<option value="'+esc(c.id)+'"'+(c.id===S.cur?' selected':'')+'>🏫 '+esc(c.name)+'</option>'});
  h+='</select><button class="sbp" id="sbcls">👨‍🏫 إدارة الفصول</button>';
  h+=S.user?'<button class="sbp" id="sbacc" title="'+esc(S.user.email||'')+'">🔓 خروج</button>':(S.ok?'<button class="sbp" id="sbacc">🔐 دخول المعلم</button>':'');
  bar.innerHTML=h;
  bar.querySelector('#sbsel').onchange=function(e){S.setCur(e.target.value)};
  bar.querySelector('#sbcls').onclick=openClasses;
  var a=bar.querySelector('#sbacc');if(a)a.onclick=function(){if(S.user)S.logout();else openLogin()};
}
function dlg(html){
  var d=document.createElement('dialog');d.className='sbd';d.innerHTML=html;document.body.appendChild(d);
  d.addEventListener('close',function(){d.remove()});d.showModal();return d;
}
function openLogin(){
  var d=dlg('<h2>🔐 دخول المعلم</h2><p class="note">حسابك خاص بك. فصولك وأسماء طلابك تُحفظ في حسابك فقط، ولا يراها أحد غيرك، وتظهر على أي جهاز تسجل منه الدخول.</p>'+
  '<input id="lem" type="email" placeholder="البريد الإلكتروني" autocomplete="username" dir="ltr"><input id="lpw" type="password" placeholder="كلمة المرور (8 أحرف على الأقل)" autocomplete="current-password" dir="ltr">'+
  '<div class="r"><button class="b" id="lgo">دخول</button><button class="b g" id="lsu">إنشاء حساب جديد</button><button class="b g" id="lcl">إغلاق</button></div><div class="m" id="lms"></div>');
  var m=function(t){d.querySelector('#lms').textContent=t};
  function go(fn,okText){
    var e=d.querySelector('#lem').value.trim(),p=d.querySelector('#lpw').value;
    if(!e||p.length<8){m('اكتب البريد وكلمة مرور من 8 أحرف على الأقل');return}
    m('جارٍ التنفيذ...');
    fn(e,p).then(function(r){
      if(r.error){m(r.error.message==='Invalid login credentials'?'البريد أو كلمة المرور غير صحيحة':r.error.message);return}
      if(!r.data.session){m('تم إنشاء الحساب. افتح بريدك لتأكيده ثم ادخل.');return}
      d.close();
    });
  }
  d.querySelector('#lgo').onclick=function(){go(S.login)};
  d.querySelector('#lsu').onclick=function(){go(S.signup)};
  d.querySelector('#lcl').onclick=function(){d.close()};
}
function openClasses(){
  var sel=S.cur;
  var d=dlg('<h2>👨‍🏫 الفصول</h2><p class="note" id="cn"></p><div class="cl" id="clist"></div><input id="cname" placeholder="اسم الفصل (مثال: خامس/1)"><textarea id="cst" placeholder="أسماء الطلاب، اسم في كل سطر"></textarea>'+
  '<div class="r"><button class="b" id="csave">💾 حفظ</button><button class="b g" id="cnew">＋ فصل جديد</button><button class="b d" id="cdel">حذف الفصل</button><button class="b g" id="ccl">إغلاق</button></div><div class="m" id="sbmsg"></div>');
  d.querySelector('#cn').textContent=S.user?'الفصول محفوظة في حسابك ('+(S.user.email||'')+') ولا يراها غيرك.':'أنت غير مسجل: الفصول تُحفظ على هذا الجهاز فقط. سجّل دخول المعلم لحفظها في حسابك.';
  function cur(){for(var i=0;i<S.classes.length;i++)if(S.classes[i].id===sel)return S.classes[i];return null}
  function draw(){
    var l=d.querySelector('#clist');l.innerHTML='';
    S.classes.forEach(function(c){var b=document.createElement('button');b.textContent=c.name;if(c.id===sel)b.className='on';b.onclick=function(){sel=c.id;S.setCur(c.id);draw()};l.appendChild(b)});
    var c=cur();d.querySelector('#cname').value=c?c.name:'';d.querySelector('#cst').value=c?c.students:'';
    d.querySelector('#cname').disabled=d.querySelector('#cst').disabled=!c;
  }
  d.querySelector('#csave').onclick=function(){var c=cur();if(!c){return}
    var st=d.querySelector('#cst').value.split('\n').map(function(s){return s.trim()}).filter(Boolean).join('\n');
    var mm=d.querySelector('#sbmsg');mm.style.color='';mm.textContent='جارٍ الحفظ...';
    S.update(c,{name:d.querySelector('#cname').value.trim()||c.name,students:st}).then(function(r){
      if(r&&r.error){mm.style.color='#b91c1c';mm.textContent='لم يتم الحفظ في الحساب: '+(r.error.message||'خطأ')+' (نسخة محلية فقط على هذا الجهاز)';render();return}
      mm.style.color='#15803d';mm.textContent=(r&&r.local?'تم الحفظ على هذا الجهاز':'تم الحفظ في حسابك')+' ('+(st?st.split('\n').length:0)+' طالب)';render();draw()})};
  d.querySelector('#cnew').onclick=function(){S.addClass('فصل '+(S.classes.length+1)).then(function(c){sel=c.id;draw()});sel=S.cur;draw()};
  d.querySelector('#cdel').onclick=function(){var c=cur();if(c&&confirm('حذف الفصل "'+c.name+'" بكل طلابه وأسئلته؟')){S.delClass(c.id);sel=S.cur;draw()}};
  d.querySelector('#ccl').onclick=function(){d.close()};
  draw();
}
document.addEventListener('DOMContentLoaded',function(){var e=document.getElementById('sbbar');if(e)S.mount(e)});
})();
