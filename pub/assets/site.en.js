// 실제 사이트용 동작 (build_site.py): 페이지 이동 · 문의 위치 · FAQ 분류 · 미디어 링크 · 영상 팝업
(function(){
  var MAP={"main": "/pub/en/", "home": "/pub/en/", "eldo": "/pub/eldo/", "synth": "/pub/synthegra/", "syn": "/pub/synpersona/", "data": "/pub/data-analytics/", "about": "/pub/en/about/", "ceo": "/pub/en/about/#ceo", "results": "/pub/en/about/#results", "news": "/pub/en/media/", "faq": "/pub/en/contact/#faq", "contact": "/pub/en/contact/"};
  function go(k){
    if(k==='contact'){ var c=document.getElementById('contact');
      if(c){ c.scrollIntoView({behavior:'smooth',block:'start'}); try{history.replaceState(null,'','#contact');}catch(e){} return; }
      location.href='/pub/en/contact/'; return; }
    if(MAP[k]) location.href=MAP[k];
  }
  function openVideo(title,yt){
    var m=document.getElementById('vmodal');
    if(!m){ m=document.createElement('div'); m.id='vmodal'; m.className='vmodal'; m.hidden=true;
      m.innerHTML='<div class="vbox"><div class="vbar"><span id="vtitle"></span><span class="vact"><a id="vyt" target="_blank" rel="noopener">Watch on YouTube ↗</a><button type="button" id="vclose" aria-label="Close">×</button></span></div><div id="vstage"></div></div>';
      document.body.appendChild(m);
      m.addEventListener('click',function(e){ if(e.target===m) closeVideo(); });
      document.getElementById('vclose').onclick=closeVideo; }
    document.getElementById('vtitle').textContent=title;
    var a=document.getElementById('vyt'); a.href='https://www.youtube.com/watch?v='+yt;
    document.getElementById('vstage').innerHTML='<iframe class="vyt" src="https://www.youtube-nocookie.com/embed/'+yt+'?autoplay=1&rel=0&modestbranding=1" title="'+title+'" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>';
    m.hidden=false;
  }
  function closeVideo(){ var m=document.getElementById('vmodal'); if(!m) return; document.getElementById('vstage').innerHTML=''; m.hidden=true; }
  document.addEventListener('keydown',function(e){
    if(e.key==='Escape') closeVideo();
    if(e.key==='Enter'){ var g=e.target.closest&&e.target.closest('[data-go]'); if(g&&g.tagName!=='A'){ go(g.getAttribute('data-go')); }
      var n=e.target.closest&&e.target.closest('.nrow[data-url]'); if(n) window.open(n.getAttribute('data-url'),'_blank','noopener'); }
  });
  // 메일 버튼: 메일 앱을 여는 것과 함께 주소를 복사하고 안내를 띄운다(메일 앱이 없거나 다른 앱이 열려도 주소를 바로 쓸 수 있게)
  var toastTimer;
  function toast(addr){
    var t=document.getElementById('mtoast');
    if(!t){ t=document.createElement('div'); t.id='mtoast'; t.className='mtoast'; t.setAttribute('role','status'); t.setAttribute('aria-live','polite'); document.body.appendChild(t); }
    t.innerHTML='Email address copied · <b></b>'; t.querySelector('b').textContent=addr;
    t.classList.add('on'); clearTimeout(toastTimer); toastTimer=setTimeout(function(){ t.classList.remove('on'); },3200);
  }
  function copyText(s){
    try{ if(navigator.clipboard&&window.isSecureContext) return navigator.clipboard.writeText(s); }catch(e){}
    return new Promise(function(ok,no){ try{ var ta=document.createElement('textarea'); ta.value=s; ta.setAttribute('readonly','');
      ta.style.position='fixed'; ta.style.opacity='0'; document.body.appendChild(ta); ta.select();
      var r=document.execCommand('copy'); document.body.removeChild(ta); r?ok():no(); }catch(e){ no(e); } });
  }
  // 언어 버튼(10/29): 영어·일본어판은 한국어판 확정 뒤 만든다. 그 전에는 준비 중 안내만
  var LANGMSG={en:'The English version is in preparation.',ja:'日本語版は準備中です。'};
  document.addEventListener('click',function(e){
    var g=e.target.closest&&e.target.closest('.lang .lg[data-lang]'); if(!g) return;
    var l=g.getAttribute('data-lang'); if(!LANGMSG[l]) return;
    var t=document.getElementById('mtoast');
    if(!t){ t=document.createElement('div'); t.id='mtoast'; t.className='mtoast'; t.setAttribute('role','status'); t.setAttribute('aria-live','polite'); document.body.appendChild(t); }
    t.textContent=LANGMSG[l]; t.classList.add('on'); clearTimeout(toastTimer); toastTimer=setTimeout(function(){ t.classList.remove('on'); },3200);
  });
  document.addEventListener('click',function(e){
    var m=e.target.closest&&e.target.closest('a[href^="mailto:"]'); if(!m) return;
    var addr=decodeURIComponent(m.getAttribute('href').slice(7).split('?')[0]);
    copyText(addr).then(function(){ toast(addr); },function(){});
  },true);
  document.addEventListener('click',function(e){
    if(!e.target.closest) return;
    var v=e.target.closest('[data-video]');
    if(v){ e.preventDefault(); e.stopPropagation(); var yt=v.getAttribute('data-yt'); if(yt) openVideo(v.getAttribute('data-vt')||'',yt); return; }
    var f=e.target.closest('[data-fc]');
    if(f){ var c=f.getAttribute('data-fc');
      document.querySelectorAll('[data-fc]').forEach(function(b){ b.setAttribute('aria-pressed',b===f?'true':'false'); });
      document.querySelectorAll('.faqgroup').forEach(function(gp){ gp.hidden=!(c==='all'||gp.getAttribute('data-cat')===c);
        var h=gp.querySelector('.faqcat'); if(h) h.style.display=(c==='all')?'':'none'; });
      return; }
    var n=e.target.closest('.nrow[data-url]');
    if(n){ var u=n.getAttribute('data-url'); if(u) window.open(u,'_blank','noopener'); return; }
    var a=e.target.closest('a'); if(a) return;
    var g=e.target.closest('[data-go]');
    if(g){ e.preventDefault(); go(g.getAttribute('data-go')); }
  });
})();
