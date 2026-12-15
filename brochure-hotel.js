(function(){
  function fit(){
    var z = innerWidth > 900 ? Math.min(1, (innerWidth - 32) / 1320) : 1;
    document.documentElement.style.setProperty('--z', z);
  }
  fit(); addEventListener('resize', fit);
  /* running header: section + page */
  var where = document.querySelector('[data-where]'), pageEl = document.querySelector('[data-page]');
  var secs = Array.prototype.slice.call(document.querySelectorAll('[data-section]'));
  function update(){
    var y = innerHeight * 0.4, cur = secs[0];
    secs.forEach(function(s){ if (s.getBoundingClientRect().top <= y) cur = s; });
    where.textContent = cur.dataset.section; pageEl.textContent = cur.dataset.pages;
  }
  addEventListener('scroll', update, {passive:true}); update();

  /* photo carousel (page 3) driven by the thumbnails (page 4) */
  var stage = document.querySelector('[data-stage]');
  var lb = document.querySelector('[data-lightbox]');
  if (stage){
    var slides = Array.prototype.slice.call(stage.querySelectorAll('.slide'));
    var thumbs = Array.prototype.slice.call(document.querySelectorAll('[data-thumb]'));
    var cur = stage.querySelector('[data-cur]'), bar = stage.querySelector('[data-bar]');
    var n = slides.length, i = 0, timer = null;
    slides.forEach(function(s, x){ if (s.classList.contains('is-active')) i = x; });
    var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    function show(k){
      i = (k + n) % n;
      slides.forEach(function(s, x){ var on = x === i; s.classList.toggle('is-active', on); s.setAttribute('aria-hidden', on ? 'false' : 'true'); });
      thumbs.forEach(function(t, x){ var on = x === i; t.classList.toggle('is-active', on); if (on) t.setAttribute('aria-current', 'true'); else t.removeAttribute('aria-current'); });
      if (cur) cur.textContent = i + 1;
      if (bar) bar.style.marginLeft = (i / n * 100) + '%';
      var nxt = slides[(i + 1) % n].querySelector('img'); if (nxt) nxt.loading = 'eager';
    }
    function stop(){ if (timer){ clearInterval(timer); timer = null; } }
    function start(){ if (!reduce && !timer && n > 1) timer = setInterval(function(){ show(i + 1); }, 5000); }
    stage.querySelectorAll('[data-step]').forEach(function(b){ b.addEventListener('click', function(){ stop(); show(i + (+b.dataset.step)); }); });
    thumbs.forEach(function(t, x){ t.addEventListener('click', function(){ stop(); show(x); }); });
    stage.addEventListener('keydown', function(e){
      if (e.key === 'ArrowRight'){ stop(); show(i + 1); }
      if (e.key === 'ArrowLeft'){ stop(); show(i - 1); }
    });
    var x0 = null;
    stage.addEventListener('touchstart', function(e){ x0 = e.touches[0].clientX; }, {passive:true});
    stage.addEventListener('touchend', function(e){
      if (x0 === null) return; var dx = e.changedTouches[0].clientX - x0; x0 = null;
      if (Math.abs(dx) > 40){ stop(); show(i + (dx < 0 ? 1 : -1)); }
    });
    stage.addEventListener('mouseenter', stop);
    stage.addEventListener('mouseleave', function(){ if (!stage.dataset.touched) start(); });
    stage.addEventListener('click', function(){ stage.dataset.touched = '1'; }, true);
    if ('IntersectionObserver' in window){
      new IntersectionObserver(function(es){ es.forEach(function(en){ if (en.isIntersecting && !stage.dataset.touched) start(); else stop(); }); }, {threshold:.5}).observe(stage);
    }
    /* full-size viewer */
    if (lb){
      var img = lb.querySelector('[data-lb-img]'), cap = lb.querySelector('[data-lb-cap]'), last = null;
      function lbShow(){ var s = slides[i].querySelector('img'); img.src = s.currentSrc || s.src; img.alt = s.alt; cap.textContent = s.alt + '  (' + (i + 1) + ' of ' + n + ')'; }
      function open(){ stop(); last = document.activeElement; lbShow(); lb.hidden = false; document.body.style.overflow = 'hidden'; lb.querySelector('[data-lb-close]').focus(); }
      function close(){ lb.hidden = true; document.body.style.overflow = ''; if (last) last.focus(); }
      stage.querySelector('[data-zoom]').addEventListener('click', open);
      slides.forEach(function(s){ s.addEventListener('click', open); s.style.cursor = 'zoom-in'; });
      lb.querySelectorAll('[data-lb]').forEach(function(b){ b.addEventListener('click', function(){ show(i + (+b.dataset.lb)); lbShow(); }); });
      lb.querySelector('[data-lb-close]').addEventListener('click', close);
      lb.addEventListener('click', function(e){ if (e.target === lb) close(); });
      document.addEventListener('keydown', function(e){
        if (lb.hidden) return;
        if (e.key === 'Escape') close();
        if (e.key === 'ArrowRight'){ show(i + 1); lbShow(); }
        if (e.key === 'ArrowLeft'){ show(i - 1); lbShow(); }
      });
    }
  }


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
  /* local videos: one player, a tab per film */
  document.querySelectorAll('[data-vplayer]').forEach(function(box){
    var films = JSON.parse(box.dataset.films), v = box.querySelector('video');
    box.querySelectorAll('[data-vtab]').forEach(function(b){
      b.addEventListener('click', function(){
        var f = films[+b.dataset.vtab];
        v.pause(); v.innerHTML = f.sources.map(function(s){ return '<source src="' + s[0] + '" type="' + s[1] + '">'; }).join('');
        v.poster = f.poster; v.load(); v.play().catch(function(){});
        box.querySelectorAll('[data-vtab]').forEach(function(x){ x.classList.toggle('is-on', x === b); x.setAttribute('aria-pressed', x === b); });
      });
    });
  });
  /* YouTube tabs: swap the film (before or after it has started) */
  document.querySelectorAll('[data-yt]').forEach(function(b){
    b.addEventListener('click', function(){
      var box = b.closest('.vplayer'), wrap = box.querySelector('[data-video-wrap]'), id = b.dataset.yt;
      var f = wrap.querySelector('iframe'), btn = wrap.querySelector('button.play'), img = wrap.querySelector('img');
      if (f) f.src = 'https://www.youtube-nocookie.com/embed/' + id + '?autoplay=1&rel=0';
      if (btn) btn.dataset.video = id;
      if (img) img.src = 'https://img.youtube.com/vi/' + id + '/hqdefault.jpg';
      box.querySelectorAll('[data-yt]').forEach(function(x){ x.classList.toggle('is-on', x === b); x.setAttribute('aria-pressed', x === b); });
    });
  });
  /* video: load YouTube only when asked */
  var play = document.querySelector('button.play[data-video]');
  if (play){
    play.addEventListener('click', function(){
      var wrap = play.closest('[data-video-wrap]');
      var f = document.createElement('iframe');
      f.src = 'https://www.youtube-nocookie.com/embed/' + play.dataset.video + '?autoplay=1&rel=0';
      f.title = play.dataset.title;
      f.allow = 'accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture';
      f.allowFullscreen = true;
      wrap.appendChild(f); play.remove();
    });
  }
})();
