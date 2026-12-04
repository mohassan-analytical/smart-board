/* extras2.js: عجلة الحظ، بنك الأسئلة، تسجيل الشاشة */
(function(){
'use strict';
var $=function(s,r){return (r||document).querySelector(s)};
var main=$('main'),zi=40;
function toast(t){var e=$('#toast');if(!e)return;e.textContent=t;e.classList.add('on');clearTimeout(toast.t);toast.t=setTimeout(function(){e.classList.remove('on')},2400)}
function el(tag,cls,html){var e=document.createElement(tag);if(cls)e.className=cls;if(html!=null)e.innerHTML=html;return e}
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function tone(f,t0,dur,vol){try{var a=tone.ac||(tone.ac=new(window.AudioContext||window.webkitAudioContext)());var o=a.createOscillator(),g=a.createGain();o.frequency.value=f;o.connect(g);g.connect(a.destination);var t=a.currentTime+t0;g.gain.setValueAtTime(vol||.15,t);g.gain.exponentialRampToValueAtTime(.001,t+dur);o.start(t);o.stop(t+dur+.02)}catch(e){}}
function names(){var c=window.SB&&SB.cls&&SB.cls();return String(c?c.students:(localStorage.getItem('board.names')||'')).split('\n').map(function(x){return x.trim()}).filter(Boolean)}
var open2={};
function widget2(id,title,build,onclose){
  if(open2[id]){open2[id].close();return}
  var w=el('div','widget',''),h=el('div','wh','<span>'+title+'</span><button class="x">✕</button>'),b=el('div','wb');
  w.appendChild(h);w.appendChild(b);w.style.zIndex=++zi;build(b,w);main.appendChild(w);
  var r=w.getBoundingClientRect(),M=main.getBoundingClientRect();
  w.style.left=Math.max(8,(M.width-r.width)/2)+'px';w.style.top='62px';
  w.close=function(){w.remove();delete open2[id];if(onclose)onclose()};
  h.querySelector('.x').onclick=w.close;
  var d=null;
  h.addEventListener('pointerdown',function(e){if(e.target.closest('.x'))return;h.setPointerCapture(e.pointerId);d=[e.clientX-w.offsetLeft,e.clientY-w.offsetTop];w.style.zIndex=++zi});
  h.addEventListener('pointermove',function(e){if(!d)return;w.style.left=e.clientX-d[0]+'px';w.style.top=e.clientY-d[1]+'px'});
  h.addEventListener('pointerup',function(){d=null});
  open2[id]=w;
}
var css=el('style');css.textContent=[
'.w2 textarea{width:100%;border:1px solid #cbd5e1;border-radius:10px;padding:8px;font:inherit;font-size:14px;resize:vertical}',
'.w2 select,.w2 input[type=text]{padding:7px 10px;border:1px solid #cbd5e1;border-radius:10px;font:inherit;font-size:14px;background:#fff}',
'.w2 .row{display:flex;gap:6px;flex-wrap:wrap;align-items:center}',
'.wheelwrap{position:relative;width:min(270px,80vw,40vh);height:min(270px,80vw,40vh);margin:0 auto}',
'.wheelwrap canvas{width:100%;height:100%;display:block}',
'.wheelptr{position:absolute;top:-6px;left:50%;transform:translateX(-50%);width:0;height:0;border-left:14px solid transparent;border-right:14px solid transparent;border-top:28px solid #dc2626;filter:drop-shadow(0 2px 2px #0006);z-index:2}',
'.wheelres{font-size:30px;font-weight:800;text-align:center;min-height:48px;color:#4f46e5}',
'.qtext{font-size:22px;font-weight:800;line-height:1.6;text-align:center;padding:6px 4px}',
'.qopt{display:flex;gap:10px;align-items:center;padding:9px 14px;border-radius:14px;background:#eef2ff;border:2px solid #c7d2fe;font-size:19px;font-weight:700;text-align:start;width:100%;margin-top:6px}',
'.qopt.right{background:#dcfce7;border-color:#16a34a}.qopt.wrong{background:#fee2e2;border-color:#dc2626}',
'.qopt b{width:30px;height:30px;border-radius:50%;background:#fff;display:grid;place-items:center;flex:none}',
'.qmeta{font-size:13px;color:#64748b;text-align:center}',
'#recBtn.on{background:#dc2626;animation:recp 1.2s infinite}@keyframes recp{50%{opacity:.65}}',
'#vidDlg{border:0;border-radius:20px;padding:16px;max-width:min(94vw,720px);box-shadow:0 20px 60px #0007}#vidDlg::backdrop{background:#0008}',
'#vidDlg video{width:100%;max-height:60vh;border-radius:12px;background:#000}',
'#vidDlg .row{display:flex;gap:8px;margin-top:10px;flex-wrap:wrap;align-items:center}'
].join('\n');document.head.appendChild(css);

/* ===== عجلة الحظ ===== */
var WCOL=['#4f46e5','#06b6d4','#f59e0b','#10b981','#ec4899','#8b5cf6','#ef4444','#14b8a6','#f97316','#3b82f6'];
function wheelWidget(b){
  b.classList.add('w2');
  var saved=localStorage.getItem('board.wheel');
  var items=(saved?saved.split('\n'):['جائزة 1','جائزة 2','جائزة 3','حاول مرة أخرى','جائزة 4','جائزة 5']).filter(Boolean);
  var removed=[],rot=0,spinning=false;
  b.innerHTML='<div class="wheelwrap"><div class="wheelptr"></div><canvas width="600" height="600"></canvas></div>'+
   '<div class="wheelres" id="wres">؟</div>'+
   '<div class="row" style="justify-content:center"><button class="btn" id="wspin">🎡 لفّ العجلة</button>'+
   '<label class="pill"><input type="checkbox" id="wnr"> إزالة الفائز</label></div>'+
   '<div class="row"><button class="pill" id="wnames">👥 أسماء الطلاب</button><button class="pill" id="wedit">✏️ تعديل الخانات</button><button class="pill" id="wreset">↺ إعادة الكل</button></div>'+
   '<div id="wbox" style="display:none"><textarea id="wta" rows="6" placeholder="خانة في كل سطر"></textarea><button class="btn" id="wsave" style="margin-top:6px">حفظ الخانات</button></div>';
  var cv=b.querySelector('canvas'),ctx=cv.getContext('2d'),res=b.querySelector('#wres');
  function cur(){return items.filter(function(x){return removed.indexOf(x)<0})}
  function draw(){
    var L=cur(),n=L.length||1,R=300;ctx.clearRect(0,0,600,600);ctx.save();ctx.translate(R,R);
    ctx.beginPath();ctx.arc(0,0,R-4,0,7);ctx.fillStyle='#fff';ctx.fill();
    ctx.rotate(rot);
    for(var i=0;i<n;i++){
      var a0=i*2*Math.PI/n,a1=(i+1)*2*Math.PI/n;
      ctx.beginPath();ctx.moveTo(0,0);ctx.arc(0,0,R-8,a0,a1);ctx.closePath();ctx.fillStyle=WCOL[i%WCOL.length];ctx.fill();
      ctx.strokeStyle='#fff';ctx.lineWidth=3;ctx.stroke();
      if(L.length){ctx.save();ctx.rotate((a0+a1)/2);ctx.fillStyle='#fff';ctx.textAlign='right';ctx.textBaseline='middle';
        var fs=Math.max(18,Math.min(34,Math.floor(600/Math.max(n,6)*1.1)));ctx.font='bold '+fs+'px "Segoe UI",Tahoma,"Noto Naskh Arabic",sans-serif';
        var t=L[i];if(t.length>14)t=t.slice(0,13)+'…';ctx.shadowColor='#0007';ctx.shadowBlur=4;ctx.direction='rtl';ctx.fillText(t,R-30,0);ctx.restore()}
    }
    ctx.restore();ctx.beginPath();ctx.arc(R,R,26,0,7);ctx.fillStyle='#fff';ctx.fill();ctx.lineWidth=4;ctx.strokeStyle='#312e81';ctx.stroke();
  }
  function spin(){
    var L=cur();if(spinning)return;if(L.length<2)return toast('أضف خانتين على الأقل');
    spinning=true;res.textContent='...';
    var n=L.length,seg=2*Math.PI/n,pick=Math.floor(Math.random()*n);
    /* المؤشر في الأعلى (زاوية -90°). مركز الخانة pick يجب أن يصل للأعلى */
    var target=-Math.PI/2-(pick+.3+Math.random()*.4)*seg;
    var extra=2*Math.PI*(5+Math.floor(Math.random()*3));
    var start=rot,delta=(((target-start)%(2*Math.PI))+2*Math.PI)%(2*Math.PI)+extra;
    var dur=4600+Math.random()*900,t0=performance.now(),lastTick=-1;
    function step(now){
      var p=Math.min(1,(now-t0)/dur),e=1-Math.pow(1-p,3);
      rot=start+delta*e;draw();
      var k=Math.floor((((-Math.PI/2-rot)%(2*Math.PI))+2*Math.PI)%(2*Math.PI)/seg);
      if(k!==lastTick){lastTick=k;tone(700+(k%5)*40,0,.04,.08)}
      if(p<1)requestAnimationFrame(step);else done();
    }
    function done(){
      spinning=false;rot=((rot%(2*Math.PI))+2*Math.PI)%(2*Math.PI);
      var ang=((-Math.PI/2-rot)%(2*Math.PI)+2*Math.PI)%(2*Math.PI);
      var w=L[Math.floor(ang/seg)%n];
      res.textContent='🎉 '+w;[523,659,784,1047].forEach(function(f,i){tone(f,i*.12,.25,.15)});
      b.dataset.winner=w;
      if(b.querySelector('#wnr').checked){removed.push(w);setTimeout(draw,900)}
    }
    requestAnimationFrame(step);
  }
  b.querySelector('#wspin').onclick=spin;
  cv.onclick=spin;
  b.querySelector('#wedit').onclick=function(){var bx=b.querySelector('#wbox');bx.style.display=bx.style.display==='none'?'block':'none';b.querySelector('#wta').value=items.join('\n')};
  b.querySelector('#wsave').onclick=function(){var v=b.querySelector('#wta').value.split('\n').map(function(x){return x.trim()}).filter(Boolean).slice(0,40);if(v.length<2)return toast('اكتب خانتين على الأقل');items=v;removed=[];localStorage.setItem('board.wheel',items.join('\n'));b.querySelector('#wbox').style.display='none';res.textContent='؟';draw();toast('تم الحفظ')};
  b.querySelector('#wnames').onclick=function(){var n=names();if(n.length<2)return toast('أضف أسماء الطلاب أولًا (من أداة اختيار طالب أو من الفصل)');items=n.slice(0,40);removed=[];localStorage.setItem('board.wheel',items.join('\n'));res.textContent='؟';draw();toast('تم تحميل '+items.length+' اسمًا')};
  b.querySelector('#wreset').onclick=function(){removed=[];res.textContent='؟';draw()};
  draw();
}

/* ===== بنك الأسئلة ===== */
var BANK={"القيمة المنزلية والتقريب": [["ما قيمة الرقم 6 في العدد 4,265,310؟", "60,000", "6,000", "600,000", "600"], ["ما قيمة الرقم 8 في العدد 1,083,540؟", "80,000", "8,000", "800,000", "800"], ["ما قيمة الرقم 3 في العدد 5.732؟", "0.03", "0.3", "3", "0.003"], ["ما قيمة الرقم 9 في العدد 12.904؟", "0.9", "0.09", "9", "0.009"], ["اكتب بالصيغة القياسية: 600,000 + 20,000 + 400 + 5", "620,405", "62,405", "620,450", "602,405"], ["اكتب بالصيغة القياسية: خمسة وثلاثون ألفًا وسبعمئة وأربعة", "35,704", "35,740", "35,074", "3,574"], ["أي عدد هو الأكبر؟", "3,240,115", "3,204,115", "3,240,015", "3,204,999"], ["قرّب 4,678 إلى أقرب مئة", "4,700", "4,600", "4,680", "5,000"], ["قرّب 25,450 إلى أقرب ألف", "25,000", "26,000", "25,500", "24,000"], ["قرّب 3.68 إلى أقرب عُشر", "3.7", "3.6", "3.8", "4"], ["قرّب 12.349 إلى أقرب جزء من مئة", "12.35", "12.34", "12.3", "12.4"], ["أي مجموعة مرتبة من الأصغر إلى الأكبر؟", "0.45 ، 0.5 ، 0.54", "0.54 ، 0.5 ، 0.45", "0.5 ، 0.45 ، 0.54", "0.45 ، 0.54 ، 0.5"], ["أي عدد يقع بين 3.2 و 3.3؟", "3.25", "3.35", "3.1", "3.4"], ["العدد 2,500,000 يُقرأ", "مليونان وخمسمئة ألف", "مليونان وخمسون ألفًا", "مليون وخمسمئة ألف", "خمسة وعشرون مليونًا"]], "الجمع والطرح": [["ناتج 2,740 + 1,401 =", "4,141", "4,151", "4,041", "4,241"], ["ناتج 3,228 + 2,239 =", "5,467", "5,477", "5,367", "5,567"], ["ناتج 8,891 + 1,652 =", "10,543", "10,553", "10,443", "10,643"], ["ناتج 8,120 + 2,505 =", "10,625", "10,635", "10,525", "10,725"], ["ناتج 4,473 + 1,362 =", "5,835", "5,845", "5,735", "5,935"], ["ناتج 4,880 + 4,751 =", "9,631", "9,641", "9,531", "9,731"], ["ناتج 7,913 + 6,428 =", "14,341", "14,351", "14,241", "14,441"], ["ناتج 8,866 − 3,214 =", "5,652", "5,752", "5,642", "6,652"], ["ناتج 8,156 − 2,588 =", "5,568", "5,668", "5,558", "6,568"], ["ناتج 9,124 − 2,661 =", "6,463", "6,563", "6,453", "7,463"], ["ناتج 7,606 − 3,945 =", "3,661", "3,761", "3,651", "4,661"], ["ناتج 8.6 + 8.92 =", "17.52", "17.62", "17.42", "18.52"], ["ناتج 7.2 + 1.32 =", "8.52", "8.62", "8.42", "9.52"], ["ناتج 3.1 + 8.66 =", "11.76", "11.86", "11.66", "12.76"], ["ناتج 5.1 + 1.12 =", "6.22", "6.32", "6.12", "7.22"], ["ناتج 39 − 7.7 =", "31.3", "32.3", "30.3", "31.4"], ["ناتج 13 − 4 =", "9", "10", "8", "9.1"], ["ناتج 15 − 5 =", "10", "11", "9", "10.1"]], "الضرب": [["ناتج 23 × 14 =", "322", "332", "312", "422"], ["ناتج 45 × 12 =", "540", "550", "530", "640"], ["ناتج 38 × 25 =", "950", "960", "940", "1,050"], ["ناتج 64 × 15 =", "960", "970", "950", "1,060"], ["ناتج 125 × 8 =", "1,000", "1,010", "990", "1,100"], ["ناتج 206 × 7 =", "1,442", "1,452", "1,432", "1,542"], ["ناتج 18 × 35 =", "630", "640", "620", "730"], ["ناتج 72 × 11 =", "792", "802", "782", "892"], ["ناتج 305 × 6 =", "1,830", "1,840", "1,820", "1,930"], ["ناتج 47 × 20 =", "940", "950", "930", "1,040"], ["ناتج 3.5 × 4 =", "14", "140", "1.4", "15"], ["ناتج 2.4 × 5 =", "12", "120", "1.2", "13"], ["ناتج 0.6 × 7 =", "4.2", "42", "0.42", "5.2"], ["ناتج 1.25 × 8 =", "10", "100", "1", "11"], ["ناتج 4.5 × 10 =", "45", "4.5", "450", "0.45"], ["ناتج 7.2 × 100 =", "720", "72", "7,200", "0.72"]], "القسمة": [["ناتج 168 ÷ 12 =", "14", "15", "13", "24"], ["ناتج 450 ÷ 15 =", "30", "31", "29", "40"], ["ناتج 736 ÷ 8 =", "92", "93", "91", "102"], ["ناتج 924 ÷ 12 =", "77", "78", "76", "87"], ["ناتج 87 ÷ 4 هو", "21 والباقي 3", "21 والباقي 2", "22 والباقي 3", "20 والباقي 3"], ["ناتج 100 ÷ 7 هو", "14 والباقي 2", "14 والباقي 3", "15 والباقي 2", "13 والباقي 2"], ["ناتج 250 ÷ 9 هو", "27 والباقي 7", "27 والباقي 8", "28 والباقي 7", "26 والباقي 7"], ["ناتج 59 ÷ 6 هو", "9 والباقي 5", "9 والباقي 4", "10 والباقي 5", "8 والباقي 5"], ["ناتج 4.8 ÷ 4 =", "1.2", "12", "0.12", "1.3"], ["ناتج 7.5 ÷ 5 =", "1.5", "15", "0.15", "1.6"], ["ناتج 9.6 ÷ 3 =", "3.2", "32", "0.32", "3.3"], ["ناتج 12.6 ÷ 6 =", "2.1", "21", "0.21", "2.2"], ["ناتج 4,500 ÷ 90 =", "50", "500", "5", "45"], ["اشترى 6 طلاب 72 قلمًا بالتساوي، كم قلمًا لكل طالب؟", "12", "11", "13", "66"]], "العوامل والمضاعفات": [["أي عدد من الأعداد الآتية أولي؟", "29", "27", "21", "39"], ["أي عدد من الأعداد الآتية أولي؟", "17", "15", "21", "9"], ["عوامل العدد 12 هي", "1 ، 2 ، 3 ، 4 ، 6 ، 12", "1 ، 2 ، 4 ، 6 ، 12", "2 ، 3 ، 4 ، 6", "1 ، 2 ، 3 ، 4 ، 12"], ["أي عدد يقبل القسمة على 3؟", "456", "457", "458", "461"], ["أي عدد يقبل القسمة على 9؟", "729", "728", "730", "731"], ["أول ثلاثة مضاعفات للعدد 7 هي", "7 ، 14 ، 21", "7 ، 17 ، 27", "1 ، 7 ، 14", "14 ، 21 ، 28"], ["المضاعف المشترك الأصغر للعددين 4 و 6 هو", "12", "24", "2", "10"], ["العامل المشترك الأكبر للعددين 12 و 18 هو", "6", "3", "36", "2"], ["أي عدد زوجي وأولي في الوقت نفسه؟", "2", "4", "1", "6"], ["العدد 1 هو", "ليس أوليًا ولا مركبًا", "أولي", "مركب", "زوجي"], ["أي عدد يقبل القسمة على 5؟", "1,240", "1,243", "1,246", "1,249"], ["تحليل العدد 20 إلى عوامله الأولية هو", "2 × 2 × 5", "2 × 10", "4 × 5", "2 × 5 × 5"]], "الكسور": [["ناتج 1/5 + 2/5 =", "3/5", "3/10", "2/5", "3/6"], ["ناتج 2/7 + 3/7 =", "5/7", "5/14", "6/7", "5/8"], ["ناتج 3/8 + 2/8 =", "5/8", "5/16", "6/8", "5/9"], ["ناتج 4/11 + 5/11 =", "9/11", "9/22", "20/11", "9/12"], ["ناتج 7/9 − 2/9 =", "5/9", "5/7", "9/9", "5/18"], ["ناتج 8/11 − 3/11 =", "5/11", "5/8", "11/11", "5/22"], ["ناتج 6/7 − 1/7 =", "5/7", "5/6", "7/7", "5/14"], ["ناتج 1/2 + 1/4 =", "3/4", "2/6", "2/4", "1/6"], ["ناتج 1/3 + 1/6 =", "1/2", "2/9", "1/6", "2/3"], ["الكسر 6/8 في أبسط صورة هو", "3/4", "2/3", "1/2", "6/4"], ["الكسر 10/15 في أبسط صورة هو", "2/3", "1/3", "5/3", "3/2"], ["العدد الكسري 2 1/3 يساوي الكسر غير الفعلي", "7/3", "6/3", "5/3", "3/7"], ["الكسر 11/4 يساوي العدد الكسري", "2 3/4", "2 1/4", "3 1/4", "1 3/4"], ["أي الكسور أكبر؟", "3/4", "2/3", "1/2", "3/5"], ["3/5 من 20 يساوي", "12", "15", "8", "10"], ["الكسر 3/4 كعدد عشري هو", "0.75", "0.34", "0.25", "0.43"], ["العدد العشري 0.6 ككسر في أبسط صورة هو", "3/5", "6/5", "1/6", "2/3"], ["الكسر 1/5 كعدد عشري هو", "0.2", "0.5", "0.15", "5.1"], ["ناتج 1 1/2 + 2 1/2 =", "4", "3 1/2", "3 2/4", "4 1/2"]], "الهندسة: المحيط والمساحة": [["مساحة مستطيل طوله 8 سم وعرضه 5 سم تساوي (سم²)", "40", "26", "13", "45"], ["مساحة مستطيل طوله 12 سم وعرضه 7 سم تساوي (سم²)", "84", "38", "19", "91"], ["مساحة مستطيل طوله 15 سم وعرضه 6 سم تساوي (سم²)", "90", "42", "21", "96"], ["مساحة مستطيل طوله 9 سم وعرضه 9 سم تساوي (سم²)", "81", "36", "18", "90"], ["محيط مستطيل طوله 10 سم وعرضه 4 سم يساوي (سم)", "28", "40", "14", "24"], ["محيط مستطيل طوله 13 سم وعرضه 8 سم يساوي (سم)", "42", "104", "21", "34"], ["محيط مستطيل طوله 20 سم وعرضه 5 سم يساوي (سم)", "50", "100", "25", "45"], ["محيط مربع طول ضلعه 9 سم يساوي (سم)", "36", "81", "18", "27"], ["مساحة مربع طول ضلعه 7 سم تساوي (سم²)", "49", "28", "14", "77"], ["مساحة مثلث قاعدته 10 سم وارتفاعه 6 سم تساوي (سم²)", "30", "60", "16", "36"], ["مساحة مثلث قاعدته 8 سم وارتفاعه 5 سم تساوي (سم²)", "20", "40", "13", "25"], ["مستطيل مساحته 48 سم² وعرضه 6 سم، فطوله (سم)", "8", "42", "288", "9"], ["مجموع قياسات زوايا المثلث يساوي", "180°", "90°", "360°", "270°"], ["مجموع قياسات زوايا الشكل الرباعي يساوي", "360°", "180°", "270°", "90°"], ["زاوية قياسها 90° تسمى", "قائمة", "حادة", "منفرجة", "مستقيمة"], ["زاوية قياسها 125° تسمى", "منفرجة", "حادة", "قائمة", "مستقيمة"], ["زاوية قياسها 40° تسمى", "حادة", "منفرجة", "قائمة", "مستقيمة"], ["مثلث فيه زاويتان 50° و 60°، فالزاوية الثالثة تساوي", "70°", "80°", "60°", "130°"], ["مثلث أضلاعه الثلاثة متساوية يسمى", "متساوي الأضلاع", "متساوي الساقين", "مختلف الأضلاع", "قائم الزاوية"], ["عدد أضلاع المضلع السداسي", "6", "5", "8", "7"], ["عدد أضلاع المضلع الثماني", "8", "6", "10", "9"]], "الحجم": [["حجم متوازي مستطيلات أبعاده 5 و 4 و 3 سم يساوي (سم³)", "60", "12", "65", "94"], ["حجم متوازي مستطيلات أبعاده 6 و 2 و 5 سم يساوي (سم³)", "60", "13", "66", "104"], ["حجم متوازي مستطيلات أبعاده 10 و 3 و 2 سم يساوي (سم³)", "60", "15", "70", "112"], ["حجم متوازي مستطيلات أبعاده 4 و 4 و 4 سم يساوي (سم³)", "64", "12", "68", "96"], ["حجم مكعب طول حرفه 3 سم يساوي (سم³)", "27", "9", "18", "12"], ["وحدة قياس الحجم هي", "السنتيمتر المكعب", "السنتيمتر المربع", "السنتيمتر", "الكيلوجرام"], ["وحدة قياس المساحة هي", "السنتيمتر المربع", "السنتيمتر المكعب", "السنتيمتر", "اللتر"], ["صندوق حجمه 60 سم³ مساحة قاعدته 12 سم²، فارتفاعه (سم)", "5", "6", "48", "720"]], "القياس والزمن": [["1 كيلومتر يساوي (متر)", "1,000", "100", "10", "10,000"], ["1 كيلوجرام يساوي (جرام)", "1,000", "100", "10", "10,000"], ["1 لتر يساوي (مللتر)", "1,000", "100", "10", "1,000,000"], ["3.5 متر يساوي (سم)", "350", "35", "3,500", "305"], ["2,400 جرام يساوي (كجم)", "2.4", "24", "0.24", "240"], ["4 لتر يساوي (مللتر)", "4,000", "400", "40", "40,000"], ["5 كم يساوي (متر)", "5,000", "500", "50", "50,000"], ["2 ساعة و 30 دقيقة تساوي (دقيقة)", "150", "230", "130", "250"], ["بدأ الدرس 9:15 وانتهى 10:05 فمدته (دقيقة)", "50", "40", "60", "55"], ["كم ساعة في 3 أيام؟", "72", "60", "48", "24"], ["كم ثانية في 5 دقائق؟", "300", "500", "60", "350"], ["500 سم تساوي (متر)", "5", "50", "0.5", "500"], ["750 مللتر تساوي (لتر)", "0.75", "7.5", "75", "0.075"], ["أي وحدة مناسبة لقياس كتلة حبة تفاح؟", "الجرام", "الكيلوجرام", "الطن", "المللتر"], ["أي وحدة مناسبة لقياس المسافة بين الرياض وجدة؟", "الكيلومتر", "المتر", "السنتيمتر", "الجرام"]], "الأنماط والجبر": [["إذا كان س + 12 = 30 فإن س =", "18", "42", "17", "19"], ["إذا كان س − 9 = 14 فإن س =", "23", "5", "22", "24"], ["إذا كان 6 × س = 54 فإن س =", "9", "8", "48", "324"], ["إذا كان س ÷ 4 = 7 فإن س =", "28", "11", "3", "24"], ["قيمة العبارة 2 × ن + 5 عندما ن = 6 هي", "17", "13", "16", "48"], ["قيمة العبارة 10 − ن عندما ن = 4 هي", "6", "14", "40", "5"], ["العدد التالي في النمط 3 ، 6 ، 9 ، 12 ، … هو", "15", "14", "16", "18"], ["العدد التالي في النمط 2 ، 4 ، 8 ، 16 ، … هو", "32", "24", "20", "18"], ["قاعدة النمط 5 ، 10 ، 15 ، 20 هي", "أضف 5", "اضرب في 5", "أضف 10", "اطرح 5"], ["قاعدة النمط 100 ، 90 ، 80 ، 70 هي", "اطرح 10", "أضف 10", "اطرح 100", "اقسم على 10"], ["العبارة الجبرية لـ (عدد زائد 8) هي", "ن + 8", "ن × 8", "8 − ن", "ن ÷ 8"], ["العبارة الجبرية لـ (ثلاثة أمثال عدد) هي", "3 × ن", "ن + 3", "ن ÷ 3", "ن − 3"], ["ناتج 8 + 6 × 2 =", "20", "28", "16", "24"], ["ناتج (8 + 6) × 2 =", "28", "20", "16", "22"], ["ناتج 20 − 12 ÷ 4 =", "17", "2", "8", "5"]], "مسائل لفظية": [["اشترى أحمد 3 كتب ثمن الكتاب 18 ريالًا، كم دفع؟", "54 ريالًا", "21 ريالًا", "6 ريالات", "64 ريالًا"], ["في الفصل 28 طالبًا، قُسموا إلى 4 مجموعات متساوية، كم طالبًا في المجموعة؟", "7", "6", "8", "24"], ["كان مع سارة 100 ريال، أنفقت 37.5 ريالًا، كم بقي معها؟", "62.5 ريالًا", "63.5 ريالًا", "72.5 ريالًا", "61.5 ريالًا"], ["قطع سائق 120 كم في ساعتين بسرعة ثابتة، كم كم يقطع في ساعة؟", "60", "240", "50", "70"], ["مع خالد 5 أكياس، في كل كيس 24 حبة تمر، كم حبة تمر معه؟", "120", "29", "100", "125"], ["كم ريالًا يدفع من يشتري 4 أقلام ثمن القلم 2.5 ريال؟", "10", "6.5", "8", "12"], ["ثمن 5 دفاتر 40 ريالًا، فثمن الدفتر الواحد", "8 ريالات", "35 ريالًا", "10 ريالات", "7 ريالات"], ["قرأ فهد 3/8 من كتاب، فما الكسر الذي لم يقرأه؟", "5/8", "3/8", "8/3", "1/8"], ["ركض ماجد 2.5 كم صباحًا و 1.75 كم مساءً، المجموع (كم)", "4.25", "3.25", "4.15", "3.75"], ["وُزّعت 100 حلوى على 8 أطفال بالتساوي، كم حلوى يتبقى؟", "4", "12", "0", "8"]], "البيانات والاحتمال": [["متوسط الأعداد 4 ، 6 ، 8 هو", "6", "18", "8", "4"], ["متوسط الأعداد 10 ، 20 ، 30 ، 40 هو", "25", "100", "20", "30"], ["المنوال في البيانات 3 ، 5 ، 5 ، 7 ، 9 هو", "5", "3", "7", "9"], ["الوسيط في البيانات 2 ، 4 ، 7 ، 9 ، 11 هو", "7", "4", "9", "6.6"], ["مدى البيانات 5 ، 9 ، 12 ، 20 هو", "15", "4", "25", "20"], ["عند رمي مكعب أرقام مرة واحدة، احتمال ظهور العدد 6 هو", "1/6", "6/6", "1/3", "1/2"], ["عند رمي مكعب أرقام، احتمال ظهور عدد زوجي هو", "1/2", "1/6", "1/3", "2/3"], ["عند رمي قطعة نقد، عدد النتائج الممكنة", "2", "1", "4", "6"], ["كيس فيه 3 كرات حمراء و 1 زرقاء، احتمال سحب كرة زرقاء", "1/4", "1/3", "3/4", "1/2"], ["أي تمثيل بياني مناسب لإظهار التغير مع الزمن؟", "الخط البياني", "الدائرة", "الصور", "الجدول التكراري"]]};
function parseQ(line){var p=line.split('|').map(function(x){return x.trim()}).filter(Boolean);return p.length>=3?p:null}
function shuffle(a){a=a.slice();for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1));var t=a[i];a[i]=a[j];a[j]=t}return a}
function lsget(k,d){try{return JSON.parse(localStorage.getItem(k))||d}catch(e){return d}}
function topicLines(t){var ov=lsget('board.bank.ov',{});if(ov[t]!=null)return ov[t].split('\n').filter(function(x){return x.trim()});
  if(t==='أسئلتي')return (lsget('board.bank.mine',[])).slice();
  return (BANK[t]||[]).map(function(p){return p.join(' | ')})}
function bankWidget(b){
  b.classList.add('w2');
  var topics=Object.keys(BANK).concat(['أسئلتي']);
  var state={t:'الكل',order:[],i:0,cur:null,shown:false};
  b.innerHTML='<div class="row"><select id="bt" style="flex:1"></select><button class="pill" id="bed">✏️ تعديل</button></div>'+
   '<div class="qmeta" id="bm"></div><div id="bq"></div>'+
   '<div class="row" style="justify-content:center"><button class="pill" id="bprev">◀ السابق</button><button class="btn" id="bshow">إظهار الإجابة</button><button class="pill" id="bnext">التالي ▶</button></div>'+
   '<div class="row" style="justify-content:center"><button class="pill" id="brand">🎲 سؤال عشوائي</button></div>'+
   '<div id="bedit" style="display:none"><div class="qmeta">سطر لكل سؤال: السؤال | الإجابة الصحيحة | خيار خطأ | خيار خطأ | خيار خطأ</div><textarea id="bta" rows="8"></textarea>'+
   '<div class="row"><button class="btn" id="bsave">حفظ</button><button class="pill" id="brest">استعادة الأصلي</button><button class="pill" id="bgame">🐉 استخدمها في لعبة التنين</button></div></div>';
  var sel=b.querySelector('#bt');
  ['الكل'].concat(topics).forEach(function(t){var o=document.createElement('option');o.value=t;o.textContent=t==='الكل'?'كل المواضيع':t;sel.appendChild(o)});
  function pool(){var ts=state.t==='الكل'?topics:[state.t],out=[];ts.forEach(function(t){topicLines(t).forEach(function(l){var p=parseQ(l);if(p)out.push(p)})});return out}
  function build(){state.pool=pool();state.order=shuffle(state.pool.map(function(_,i){return i}));state.i=0;show()}
  function show(){
    var q=b.querySelector('#bq');q.innerHTML='';state.shown=false;
    if(!state.pool.length){q.innerHTML='<div class="qtext">لا توجد أسئلة هنا. اضغط تعديل وأضف أسئلتك.</div>';b.querySelector('#bm').textContent='';return}
    var p=state.pool[state.order[state.i]];state.cur=p;
    b.querySelector('#bm').textContent='سؤال '+(state.i+1)+' من '+state.pool.length;
    var t=el('div','qtext');t.textContent=p[0];q.appendChild(t);
    var L=['أ','ب','ج','د'];
    shuffle(p.slice(1)).slice(0,4);
    var opts=shuffle(p.slice(1,5));
    opts.forEach(function(o,i){var bt=el('button','qopt','<b>'+L[i]+'</b><span></span>');bt.querySelector('span').textContent=o;bt.dataset.ok=(o===p[1])?'1':'';
      bt.onclick=function(){reveal(bt)};q.appendChild(bt)});
  }
  function reveal(chosen){
    if(state.shown)return;state.shown=true;
    b.querySelectorAll('.qopt').forEach(function(x){if(x.dataset.ok)x.classList.add('right')});
    if(chosen&&!chosen.dataset.ok)chosen.classList.add('wrong');
    if(chosen&&chosen.dataset.ok){toast('إجابة صحيحة 🎉');[523,659,784].forEach(function(f,i){tone(f,i*.1,.2,.15)})}
  }
  function go(d){if(!state.pool.length)return;state.i=(state.i+d+state.pool.length)%state.pool.length;show()}
  sel.onchange=function(){state.t=sel.value;build();if(b.querySelector('#bedit').style.display!=='none')loadEdit()};
  b.querySelector('#bnext').onclick=function(){go(1)};b.querySelector('#bprev').onclick=function(){go(-1)};
  b.querySelector('#bshow').onclick=function(){reveal(null)};
  b.querySelector('#brand').onclick=function(){if(state.pool.length){state.i=Math.floor(Math.random()*state.pool.length);show()}};
  function loadEdit(){var t=state.t==='الكل'?'أسئلتي':state.t;b.querySelector('#bta').value=topicLines(t).join('\n');b.querySelector('#bta').dataset.t=t}
  b.querySelector('#bed').onclick=function(){var e=b.querySelector('#bedit');e.style.display=e.style.display==='none'?'block':'none';if(e.style.display==='block'){if(state.t==='الكل'){sel.value='أسئلتي';state.t='أسئلتي';build()}loadEdit()}};
  b.querySelector('#bsave').onclick=function(){var t=b.querySelector('#bta').dataset.t,v=b.querySelector('#bta').value;
    var bad=v.split('\n').filter(function(x){return x.trim()&&!parseQ(x)}).length;
    if(bad)toast('تنبيه: '+bad+' سطر غير صالح (يلزم سؤال وإجابة وخيار خطأ على الأقل) وسيتم تجاهله');
    if(t==='أسئلتي'){localStorage.setItem('board.bank.mine',JSON.stringify(v.split('\n').filter(function(x){return x.trim()})));var ov=lsget('board.bank.ov',{});delete ov[t];localStorage.setItem('board.bank.ov',JSON.stringify(ov))}
    else{var ov2=lsget('board.bank.ov',{});ov2[t]=v;localStorage.setItem('board.bank.ov',JSON.stringify(ov2))}
    build();if(!bad)toast('تم حفظ الأسئلة')};
  b.querySelector('#brest').onclick=function(){var t=b.querySelector('#bta').dataset.t;if(t==='أسئلتي'){if(!confirm('حذف كل أسئلتي؟'))return;localStorage.removeItem('board.bank.mine')}else{var ov=lsget('board.bank.ov',{});delete ov[t];localStorage.setItem('board.bank.ov',JSON.stringify(ov))}loadEdit();build();toast('تمت الاستعادة')};
  b.querySelector('#bgame').onclick=function(){var lines=state.pool.map(function(p){return p.join(' | ')});if(!lines.length)return toast('لا توجد أسئلة');
    var txt=lines.join('\n'),c=window.SB&&SB.cls&&SB.cls();
    if(c&&SB.update){SB.update(c,{dragon_q:txt});toast('تم إرسال '+lines.length+' سؤالًا للعبة التنين (فصل '+c.name+')')}
    else{localStorage.setItem('sb_q1',txt);toast('تم إرسال '+lines.length+' سؤالًا للعبة التنين')}};
  build();
}

/* ===== تسجيل الشاشة ===== */
var rec={mr:null,chunks:[],stream:null,url:null,blob:null,ext:'webm',t0:0,iv:null,ctx:null};
var hdr=$('header');
var recBtn=el('button','hbtn','🔴 تسجيل الشاشة');recBtn.id='recBtn';recBtn.title='تسجيل الشاشة';
var dlBtn=el('button','hbtn','⬇ تنزيل الفيديو');dlBtn.id='dlVideo';dlBtn.style.display='none';
var fsb=$('#fs');hdr.insertBefore(recBtn,fsb);hdr.insertBefore(dlBtn,fsb);
function pickMime(){var c=['video/mp4;codecs=avc1,mp4a.40.2','video/mp4','video/webm;codecs=vp9,opus','video/webm;codecs=vp8,opus','video/webm'];
  for(var i=0;i<c.length;i++){try{if(window.MediaRecorder&&MediaRecorder.isTypeSupported(c[i]))return c[i]}catch(e){}}return ''}
function fmt(s){s=Math.floor(s);return String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0')}
function download(){if(!rec.blob)return toast('لا يوجد تسجيل بعد');var a=document.createElement('a');var d=new Date(),p=function(n){return String(n).padStart(2,'0')};
  a.href=rec.url;a.download='سبورة-'+d.getFullYear()+p(d.getMonth()+1)+p(d.getDate())+'-'+p(d.getHours())+p(d.getMinutes())+'.'+rec.ext;document.body.appendChild(a);a.click();a.remove();toast('جاري تنزيل الفيديو')}
function startDialog(){
  if(!navigator.mediaDevices||!navigator.mediaDevices.getDisplayMedia||!window.MediaRecorder)
    return toast('تسجيل الشاشة يعمل من متصفح الكمبيوتر (Chrome أو Edge). على الجوال استخدم تسجيل الشاشة المدمج في الجهاز.');
  var dlg=el('dialog','','');dlg.id='vidDlg';
  dlg.innerHTML='<h3 style="margin:0 0 8px">🔴 تسجيل الشاشة</h3><div style="line-height:1.9;font-size:15px">سيطلب المتصفح اختيار ما تريد تسجيله: <b>هذا التبويب</b> (الأفضل للسبورة) أو نافذة أو الشاشة كاملة.</div>'+
   '<div class="row"><label class="pill"><input type="checkbox" id="rmic" checked> تسجيل صوتي بالميكروفون</label><label class="pill"><input type="checkbox" id="rsys" checked> صوت التبويب/الجهاز (النشيد والمؤقت)</label></div>'+
   '<div class="row"><button class="btn" id="rgo">▶ ابدأ التسجيل</button><button class="pill" id="rno">إلغاء</button></div>';
  document.body.appendChild(dlg);dlg.showModal();
  dlg.addEventListener('close',function(){dlg.remove()});
  dlg.querySelector('#rno').onclick=function(){dlg.close()};
  dlg.querySelector('#rgo').onclick=function(){var mic=dlg.querySelector('#rmic').checked,sys=dlg.querySelector('#rsys').checked;dlg.close();begin(mic,sys)};
}
async function begin(mic,sys){
  var disp,micS=null;
  try{disp=await navigator.mediaDevices.getDisplayMedia({video:{frameRate:30},audio:sys,preferCurrentTab:true,selfBrowserSurface:'include'})}
  catch(e){return toast('لم يبدأ التسجيل: '+(e&&e.name==='NotAllowedError'?'تم رفض الإذن أو الإلغاء':'تعذر فتح التسجيل'))}
  if(mic){try{micS=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true}})}catch(e){toast('تعذر الميكروفون، سيستمر التسجيل بدون صوتك')}}
  var tracks=disp.getVideoTracks().slice(),aTracks=[];
  disp.getAudioTracks().concat(micS?micS.getAudioTracks():[]).forEach(function(t){aTracks.push(t)});
  var out;
  if(aTracks.length>1){
    try{var AC=window.AudioContext||window.webkitAudioContext;rec.ctx=new AC();var dest=rec.ctx.createMediaStreamDestination();
      [disp,micS].forEach(function(s){if(s&&s.getAudioTracks().length)rec.ctx.createMediaStreamSource(new MediaStream(s.getAudioTracks())).connect(dest)});
      out=new MediaStream(tracks.concat(dest.stream.getAudioTracks()))}catch(e){out=new MediaStream(tracks.concat(aTracks.slice(0,1)))}
  }else out=new MediaStream(tracks.concat(aTracks));
  rec.stream=[disp,micS,out];rec.chunks=[];
  var mime=pickMime(),mr;
  try{mr=new MediaRecorder(out,mime?{mimeType:mime,videoBitsPerSecond:3500000}:undefined)}catch(e){mr=new MediaRecorder(out)}
  rec.mr=mr;rec.ext=(mr.mimeType||mime).indexOf('mp4')>=0?'mp4':'webm';
  mr.ondataavailable=function(e){if(e.data&&e.data.size)rec.chunks.push(e.data)};
  mr.onstop=finish;
  tracks[0].addEventListener('ended',function(){if(mr.state!=='inactive')stop()});
  mr.start(1000);rec.t0=Date.now();
  recBtn.classList.add('on');
  rec.iv=setInterval(function(){recBtn.textContent='⏹ إيقاف التسجيل '+fmt((Date.now()-rec.t0)/1000)},500);recBtn.textContent='⏹ إيقاف التسجيل 00:00';
  dlBtn.style.display='none';
  toast('بدأ التسجيل');
}
function stop(){if(rec.mr&&rec.mr.state!=='inactive'){try{rec.mr.stop()}catch(e){}}}
function finish(){
  clearInterval(rec.iv);recBtn.classList.remove('on');recBtn.textContent='🔴 تسجيل الشاشة';
  (rec.stream||[]).forEach(function(s){if(s&&s.getTracks)s.getTracks().forEach(function(t){try{t.stop()}catch(e){}})});
  if(rec.ctx){try{rec.ctx.close()}catch(e){}rec.ctx=null}
  if(rec.url)URL.revokeObjectURL(rec.url);
  var type=(rec.mr&&rec.mr.mimeType)||('video/'+rec.ext);
  rec.blob=new Blob(rec.chunks,{type:type});rec.url=URL.createObjectURL(rec.blob);
  rec.dur=(Date.now()-rec.t0)/1000;
  if(!rec.blob.size){toast('التسجيل فارغ');return}
  dlBtn.style.display='';dlBtn.textContent='⬇ تنزيل الفيديو ('+(rec.blob.size/1048576).toFixed(1)+' MB)';
  resultDialog();
}
function resultDialog(){
  var dlg=el('dialog','','');dlg.id='vidDlg';
  dlg.innerHTML='<h3 style="margin:0 0 8px">✅ تم التسجيل ('+fmt(rec.dur)+')</h3><video controls playsinline></video>'+
   '<div class="row"><button class="btn" id="vdl">⬇ تنزيل الفيديو</button><button class="pill" id="vnew">🔴 تسجيل جديد</button><button class="pill" id="vcl">إغلاق</button></div>'+
   '<div class="qmeta" style="margin-top:6px">الصيغة: '+rec.ext.toUpperCase()+(rec.ext==='webm'?' (تفتح في Chrome وVLC، ويمكن تحويلها إلى MP4 عند الحاجة)':'')+'. الزر ⬇ في أعلى الصفحة يبقى متاحًا لتنزيله لاحقًا.</div>';
  document.body.appendChild(dlg);dlg.querySelector('video').src=rec.url;dlg.showModal();
  dlg.addEventListener('close',function(){var v=dlg.querySelector('video');if(v)v.pause();dlg.remove()});
  dlg.querySelector('#vdl').onclick=download;dlg.querySelector('#vcl').onclick=function(){dlg.close()};
  dlg.querySelector('#vnew').onclick=function(){dlg.close();startDialog()};
}
recBtn.onclick=function(){if(rec.mr&&rec.mr.state==='recording')stop();else startDialog()};
dlBtn.onclick=function(){if(rec.blob)resultDialog()};
window.__rec=rec;

/* ===== أزرار الأدوات ===== */
var bar=$('#actbar');
function addAct(label,fn){var bt=el('button','act',label);bt.onclick=fn;bar.appendChild(bt)}
addAct('🎡 عجلة الحظ',function(){widget2('wheel','🎡 عجلة الحظ',wheelWidget)});
addAct('📚 بنك الأسئلة',function(){widget2('bank','📚 بنك أسئلة الصف الخامس (رياضيات)',bankWidget)});
})();
