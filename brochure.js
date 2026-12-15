(function(){
  function fit(){
    var z = innerWidth > 900 ? Math.min(1, (innerWidth - 32) / 1320) : 1;
    document.documentElement.style.setProperty('--z', z);
  }
  fit(); addEventListener('resize', fit);

  /* homepage cover: full screen on arrival, settles to the brochure spread on the first scroll */
  var cover = document.querySelector('.desk--home #cover');
  if (cover){
    var root = document.documentElement, desk = cover.parentNode;
    function coverSize(){
      var z = parseFloat(root.style.getPropertyValue('--z')) || 1;
      cover.style.setProperty('--cw', (innerWidth / z) + 'px');
      cover.style.setProperty('--ch', (innerHeight / z) + 'px');
      cover.style.setProperty('--cpt', getComputedStyle(desk).paddingTop);
    }
    function coverState(){ root.classList.toggle('cover-full', innerWidth > 900 && scrollY < 4); }
    coverSize(); coverState();
    requestAnimationFrame(function(){ root.classList.add('cover-ready'); });
    addEventListener('resize', function(){ coverSize(); coverState(); });
    addEventListener('scroll', coverState, {passive:true});
  }
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* featured hotels: turn one page at a time */
  var wrap = document.querySelector('[data-picks]');
  if (wrap){
    var slides = Array.prototype.slice.call(wrap.querySelectorAll('.pick'));
    var cur = document.querySelector('[data-cur]');
    var i = 0;
    function show(n, dir){
      slides[i].hidden = true;
      i = (n + slides.length) % slides.length;
      var s = slides[i];
      s.hidden = false;
      s.classList.remove('is-in','from-left');
      if (!reduce){ void s.offsetWidth; s.classList.add('is-in'); if (dir < 0) s.classList.add('from-left'); }
      if (cur) cur.textContent = i + 1;
    }
    document.querySelectorAll('.turn').forEach(function(b){
      b.addEventListener('click', function(){ var d = +b.dataset.dir; show(i + d, d); });
    });
    var x0 = null;
    wrap.addEventListener('touchstart', function(e){ x0 = e.touches[0].clientX; }, {passive:true});
    wrap.addEventListener('touchend', function(e){
      if (x0 === null) return;
      var dx = e.changedTouches[0].clientX - x0; x0 = null;
      if (Math.abs(dx) > 40) show(i + (dx < 0 ? 1 : -1), dx < 0 ? 1 : -1);
    });
    var picksSec = document.getElementById('picks');
    document.addEventListener('keydown', function(e){
      if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
      var r = picksSec.getBoundingClientRect();
      if (r.top < innerHeight * .6 && r.bottom > innerHeight * .4) show(i + (e.key === 'ArrowRight' ? 1 : -1), e.key === 'ArrowRight' ? 1 : -1);
    });
  }

  /* running header: shows the section and page you are on */
  var runner = document.querySelector('[data-runner]');
  var where = document.querySelector('[data-where]');
  var pageEl = document.querySelector('[data-page]');
  var secs = Array.prototype.slice.call(document.querySelectorAll('[data-section]'));
  function update(){
    var y = innerHeight * 0.4, current = secs[0];
    secs.forEach(function(s){ if (s.getBoundingClientRect().top <= y) current = s; });
    runner.classList.toggle('is-on', current !== secs[0] || secs[0].getBoundingClientRect().bottom < 60);
    where.textContent = current.dataset.section;
    pageEl.textContent = current.dataset.pages;
  }
  addEventListener('scroll', update, {passive:true});
  addEventListener('resize', update);
  update();


  /* back button: return to exactly where the reader came from (falls back to the contents page) */
  var prevPage = null;
  try { prevPage = sessionStorage.getItem('tb-last'); sessionStorage.setItem('tb-last', location.pathname); } catch (err) {}
  document.querySelectorAll('[data-back]').forEach(function(b){
    b.addEventListener('click', function(){
      var fromHere = (prevPage && prevPage !== location.pathname) || (document.referrer && document.referrer.indexOf(location.host) !== -1);
      if (history.length > 1 && (fromHere || location.hash)) history.back();
      else location.href = /index\.html$|\/$/.test(location.pathname) ? '#contents' : 'index.html#contents';
    });
  });
  /* contents panel: slides in from the right (top bar button) */
  (function(){
    var panel = document.getElementById('toc-panel'); if (!panel) return;
    var openers = Array.prototype.slice.call(document.querySelectorAll('[data-toc-open]')), last = null;
    function open(e){ last = e && e.currentTarget; panel.hidden = false; requestAnimationFrame(function(){ panel.classList.add('is-open'); });
      openers.forEach(function(b){ b.setAttribute('aria-expanded','true'); }); panel.querySelector('[data-toc-close]').focus(); }
    function close(focus){ panel.classList.remove('is-open'); openers.forEach(function(b){ b.setAttribute('aria-expanded','false'); });
      setTimeout(function(){ panel.hidden = true; }, 280); if (focus !== false && last) last.focus(); }
    openers.forEach(function(b){ b.addEventListener('click', open); });
    panel.querySelector('[data-toc-close]').addEventListener('click', close);
    panel.addEventListener('click', function(e){ if (e.target === panel) close(); if (e.target.closest('a')) close(false); });
    document.addEventListener('keydown', function(e){ if (e.key === 'Escape' && !panel.hidden) close(); });
  })();
})();
