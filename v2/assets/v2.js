// 개편 시안 v2: 페이지 안 탭 · 언어 버튼(KO → EN → JP, 첫 방문은 기기 언어, 시안에서는 메뉴만) · 휴대폰 메뉴
(function(){
  function show(k, push){
    var p = document.querySelector('.v2panel[data-panel="'+k+'"]'); if(!p) return false;
    // 11/30 사용자 지적: 탭을 바꾸면 화면이 갔다가 되돌아옴 — 패널을 바꾸는 순간 브라우저의 스크롤 고정(scroll anchoring)이
    // 숨겨진 패널을 기준으로 스크롤을 옮기고, 이어서 탭 스크롤이 다시 끌어올렸다 → 바꾸기 전 위치로 즉시 되돌린 뒤 움직인다
    var y0 = window.pageYOffset;
    document.querySelectorAll('.v2panel').forEach(function(x){ x.hidden = (x!==p); });
    document.querySelectorAll('.v2t').forEach(function(b){ var on=b.getAttribute('data-tab')===k; b.classList.toggle('on',on); b.setAttribute('aria-selected',on?'true':'false'); });
    if(push){ try{ history.replaceState(null,'','#'+k); }catch(e){} }
    window.dispatchEvent(new Event('resize'));  // 숨겨져 있던 그림(캔버스 등) 크기 다시 계산
    if(push && Math.abs(window.pageYOffset - y0) > 1) window.scrollTo({top: y0, behavior: 'instant'});
    return true;
  }
  document.addEventListener('click', function(e){
    var t = e.target.closest && e.target.closest('.v2t'); if(!t) return;
    show(t.getAttribute('data-tab'), true);
    // 11/30 동료 피드백: 탭을 누르면 그 내용이 보이도록 화면을 옮긴다(탭 띠가 화면 맨 위에 붙는 자리까지)
    var bar = document.querySelector('.v2tabband'), pn = document.querySelector('.v2panel:not([hidden])');
    if(bar && pn){ var y = pn.getBoundingClientRect().top + window.pageYOffset - bar.offsetHeight;
      if(Math.abs(window.pageYOffset - y) > 4) window.scrollTo({top: y, behavior: 'smooth'}); }
  });
  function fromHash(){ var k = location.hash.slice(1); if(k) show(k, false); }
  fromHash(); window.addEventListener('hashchange', fromHash);
  // 언어: 버튼 하나로 한국어 → English → 日本語 → 한국어
  // 11/30 사용자: 버튼 글자는 어느 나라 사람이든 언어 버튼임을 알 수 있게 KO · EN · JP
  var L = ['ko','en','ja'], LB = {ko:'KO', en:'EN', ja:'JP'};
  var MSG = {en:'The English version is in preparation. · 영어판 준비 중(시안에서는 메뉴만 바뀝니다)', ja:'日本語版は準備中です。 · 일본어판 준비 중(시안에서는 메뉴만 바뀝니다)'};
  var tt;
  function toast(s){ var t=document.getElementById('mtoast');
    if(!t){ t=document.createElement('div'); t.id='mtoast'; t.className='mtoast'; t.setAttribute('role','status'); t.setAttribute('aria-live','polite'); document.body.appendChild(t); }
    t.textContent=s; t.classList.add('on'); clearTimeout(tt); tt=setTimeout(function(){ t.classList.remove('on'); },3200); }
  function setLang(lg){
    document.querySelectorAll('.lgc').forEach(function(b){ b.setAttribute('data-cur', lg); b.textContent = LB[lg]; b.setAttribute('aria-label', 'Language · 언어 · 言語: '+LB[lg]); });
    document.querySelectorAll('[data-'+lg+']').forEach(function(a){ a.textContent = a.getAttribute('data-'+lg); });
    document.documentElement.lang = lg;
  }
  // 11/30 사용자: 처음 들어오면 기기(브라우저) 언어가 한국어면 한국어, 일본어면 일본어, 그 밖은 영어.
  // 방문자가 버튼으로 고른 언어는 기억해 두고 다음부터 그것을 쓴다(localStorage greta-lang).
  function detect(){
    var saved = null; try{ saved = localStorage.getItem('greta-lang'); }catch(e){}
    if(L.indexOf(saved) >= 0) return saved;
    var ls = (navigator.languages && navigator.languages.length) ? navigator.languages : [navigator.language || ''];
    var p = String(ls[0] || '').toLowerCase();
    return p.indexOf('ko') === 0 ? 'ko' : p.indexOf('ja') === 0 ? 'ja' : 'en';
  }
  var first = detect(); if(first !== 'ko') setLang(first);
  document.addEventListener('click', function(e){
    var b = e.target.closest && e.target.closest('.lgc'); if(!b) return;
    var cur = b.getAttribute('data-cur')||'ko', nx = L[(L.indexOf(cur)+1)%3];
    setLang(nx); try{ localStorage.setItem('greta-lang', nx); }catch(e){}
    if(MSG[nx]) toast(MSG[nx]);
  });
  // 11/30 VCR 보고서: '다음 장'·장 바로가기 버튼은 목차 버튼을 대신 누르고(목차 표시가 같이 바뀌게),
  // 장을 바꾼 뒤 목차 줄이 화면 위로 지나가 있으면 탭 띠 바로 아래로 옮긴다. 노드를 누르면 아래 설명 칸이 보이게.
  function vrTop(doc){ var bar = document.querySelector('.v2tabband'), toc = doc && doc.querySelector('.vr-toc'); if(!toc) return;
    // 12/1 사용자: 목차를 누르면 탭처럼 늘 화면을 옮긴다(전에는 목차 줄이 화면 위쪽 60% 안이면 그대로라 누를 때마다 다르게 보였음)
    var off = bar ? bar.offsetHeight : 0, t = toc.getBoundingClientRect().top;
    if(Math.abs(t - off - 8) > 4) window.scrollTo({top: t + window.pageYOffset - off - 8, behavior: 'smooth'}); }
  document.addEventListener('click', function(e){
    var n = e.target.closest && e.target.closest('[data-vr-next]');
    if(n){ var doc = n.closest('.vr-doc'), b = doc && doc.querySelector('.vr-toc [data-vr-ch="'+n.getAttribute('data-vr-next')+'"]'); if(b){ b.click(); vrTop(doc); } return; }
    var c = e.target.closest && e.target.closest('.vr-toc [data-vr-ch]');
    if(c && e.isTrusted){ setTimeout(function(){ vrTop(c.closest('.vr-doc')); }, 0); return; }
    var g = e.target.closest && e.target.closest('.vr2 [data-node]');
    if(g){ setTimeout(function(){ var box = g.closest('.vr-pg') && g.closest('.vr-pg').querySelector('.nd'); if(!box) return;
      var r = box.getBoundingClientRect(); if(r.bottom > window.innerHeight) window.scrollTo({top: window.pageYOffset + r.bottom - window.innerHeight + 24, behavior: 'smooth'}); }, 0); }
  });
  // 휴대폰·좁은 화면: 메뉴 버튼으로 펼치기
  document.addEventListener('click', function(e){
    var m = e.target.closest && e.target.closest('.mtg');
    var nav = document.querySelector('.v2nav'); if(!nav) return;
    if(m){ var o = !nav.classList.contains('open'); nav.classList.toggle('open', o); m.setAttribute('aria-expanded', o?'true':'false'); return; }
    if(nav.classList.contains('open') && !e.target.closest('.v2nav')){ nav.classList.remove('open'); var mm=nav.querySelector('.mtg'); if(mm) mm.setAttribute('aria-expanded','false'); }
  });
  var bd = document.createElement('div'); bd.className='v2badge'; bd.textContent='개편 시안(v2) · 확정 전'; document.body.appendChild(bd);
})();
