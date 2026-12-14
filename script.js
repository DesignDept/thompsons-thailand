/* Regions dropdown — click to toggle (works for desktop and mobile accordion) */
document.addEventListener('DOMContentLoaded', function () {
  var dropdown = document.querySelector('.nav-dropdown');
  if (!dropdown) return;
  var toggleBtn = dropdown.querySelector('.nav-dropdown-toggle');

  function closeDropdown() {
    dropdown.classList.remove('open');
    toggleBtn.setAttribute('aria-expanded', 'false');
  }

  toggleBtn.addEventListener('click', function (e) {
    e.stopPropagation();
    var isOpen = dropdown.classList.toggle('open');
    toggleBtn.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
  });

  document.addEventListener('click', function (e) {
    if (!dropdown.contains(e.target)) closeDropdown();
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') closeDropdown();
  });
});

document.addEventListener('DOMContentLoaded', function () {
  var toggle = document.querySelector('.nav-toggle');
  var nav = document.querySelector('.nav');
  if (!toggle || !nav) return;

  function closeMenu() {
    nav.classList.remove('nav--open');
    toggle.setAttribute('aria-expanded', 'false');
  }

  toggle.addEventListener('click', function () {
    var isOpen = nav.classList.toggle('nav--open');
    toggle.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
  });

  nav.querySelectorAll('a').forEach(function (link) {
    link.addEventListener('click', closeMenu);
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') closeMenu();
  });

  window.addEventListener('resize', function () {
    if (window.innerWidth > 940) closeMenu();
  });
});

/* Destination search, themed-holiday filter chips and sort — regions.html only */
document.addEventListener('DOMContentLoaded', function () {
  var grid = document.getElementById('destGrid');
  if (!grid) return;

  var cards = Array.from(grid.querySelectorAll('.card'));
  var searchInput = document.getElementById('destSearch');
  var sortSelect = document.getElementById('destSort');
  var chips = Array.from(document.querySelectorAll('.chip'));
  var countEl = document.getElementById('destCount');
  var noResultsEl = document.getElementById('noResults');
  var activeCategory = 'all';
  var hotelWrap = document.getElementById('hotelResultsWrap');
  var hotelCards = hotelWrap ? Array.from(hotelWrap.querySelectorAll('.card')) : [];

  function applySort() {
    var mode = sortSelect ? sortSelect.value : 'featured';
    var sorted = cards.slice();
    if (mode === 'az') {
      sorted.sort(function (a, b) { return a.dataset.name.localeCompare(b.dataset.name); });
    } else if (mode === 'za') {
      sorted.sort(function (a, b) { return b.dataset.name.localeCompare(a.dataset.name); });
    }
    sorted.forEach(function (card) { grid.appendChild(card); });
  }

  function applyFilter() {
    var term = (searchInput ? searchInput.value : '').trim().toLowerCase();
    var visibleCount = 0;

    cards.forEach(function (card) {
      var name = (card.dataset.name || (card.querySelector('h3') || {}).textContent || '').toLowerCase();
      var categories = (card.dataset.categories || '').split(',').map(function (c) { return c.trim(); });

      /* title-only match — deliberately not searching excerpt copy */
      var matchesTerm = term === '' || name.indexOf(term) !== -1;
      var matchesCategory = activeCategory === 'all' || categories.indexOf(activeCategory) !== -1;
      var visible = matchesTerm && matchesCategory;

      card.hidden = !visible;
      if (visible) visibleCount++;
    });

    var hotelMatches = 0;
    hotelCards.forEach(function (card) {
      var name = (card.dataset.name || '').toLowerCase();
      var visible = term !== '' && name.indexOf(term) !== -1;
      card.hidden = !visible;
      if (visible) hotelMatches++;
    });
    if (hotelWrap) hotelWrap.hidden = hotelMatches === 0;

    if (countEl) {
      var label = activeCategory === 'all' ? '' : ' for "' + (document.querySelector('.chip[data-category="' + activeCategory + '"]') || {}).textContent + '"';
      countEl.textContent = 'Showing ' + visibleCount + ' of ' + cards.length + ' destinations'
        + (hotelMatches ? ' and ' + hotelMatches + ' propert' + (hotelMatches === 1 ? 'y' : 'ies') : '')
        + label + (term ? ' matching "' + term + '"' : '') + '.';
    }
    if (noResultsEl) noResultsEl.hidden = !(visibleCount === 0 && hotelMatches === 0);
  }

  function setActiveCategory(cat) {
    activeCategory = cat;
    chips.forEach(function (chip) {
      chip.classList.toggle('active', chip.dataset.category === cat);
    });
    applyFilter();
  }

  chips.forEach(function (chip) {
    chip.addEventListener('click', function () { setActiveCategory(chip.dataset.category); });
  });

  if (searchInput) searchInput.addEventListener('input', applyFilter);
  if (sortSelect) sortSelect.addEventListener('change', function () { applySort(); applyFilter(); });

  var headerSearchForm = document.querySelector('.nav-search');
  if (headerSearchForm) {
    headerSearchForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var val = headerSearchForm.querySelector('input[name="q"]').value;
      if (searchInput) {
        searchInput.value = val;
        applyFilter();
        searchInput.focus();
      }
    });
  }

  var params = new URLSearchParams(window.location.search);
  var qParam = params.get('q');
  var themeParam = params.get('theme');
  if (qParam && searchInput) searchInput.value = qParam;
  if (themeParam && chips.some(function (c) { return c.dataset.category === themeParam; })) {
    activeCategory = themeParam;
  }

  applySort();
  setActiveCategory(activeCategory);
});

/* Gallery lightbox — any .gallery-grid image */
document.addEventListener('DOMContentLoaded', function () {
  var imgs = Array.from(document.querySelectorAll('.gallery-grid img'));
  if (!imgs.length) return;

  var box = document.createElement('div');
  box.className = 'lightbox';
  box.setAttribute('role', 'dialog');
  box.setAttribute('aria-modal', 'true');
  box.hidden = true;
  box.innerHTML =
    '<button class="lightbox-close" aria-label="Close">&times;</button>' +
    '<button class="lightbox-nav lightbox-prev" aria-label="Previous image">&#8249;</button>' +
    '<figure class="lightbox-figure"><img alt=""><figcaption></figcaption></figure>' +
    '<button class="lightbox-nav lightbox-next" aria-label="Next image">&#8250;</button>';
  document.body.appendChild(box);

  var full = box.querySelector('img');
  var cap = box.querySelector('figcaption');
  var index = 0;
  var lastFocus = null;

  function show(i) {
    index = (i + imgs.length) % imgs.length;
    var src = imgs[index];
    full.src = src.currentSrc || src.src;
    full.alt = src.alt || '';
    cap.textContent = (src.alt || '') + '  ·  ' + (index + 1) + ' / ' + imgs.length;
  }

  function open(i) {
    lastFocus = document.activeElement;
    show(i);
    box.hidden = false;
    document.body.style.overflow = 'hidden';
    box.querySelector('.lightbox-close').focus();
  }

  function close() {
    box.hidden = true;
    full.removeAttribute('src');
    document.body.style.overflow = '';
    if (lastFocus) lastFocus.focus();
  }

  imgs.forEach(function (img, i) {
    img.tabIndex = 0;
    img.setAttribute('role', 'button');
    img.style.cursor = 'zoom-in';
    img.addEventListener('click', function () { open(i); });
    img.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(i); }
    });
  });

  box.querySelector('.lightbox-close').addEventListener('click', close);
  box.querySelector('.lightbox-prev').addEventListener('click', function () { show(index - 1); });
  box.querySelector('.lightbox-next').addEventListener('click', function () { show(index + 1); });
  box.addEventListener('click', function (e) { if (e.target === box) close(); });

  document.addEventListener('keydown', function (e) {
    if (box.hidden) return;
    if (e.key === 'Escape') close();
    if (e.key === 'ArrowLeft') show(index - 1);
    if (e.key === 'ArrowRight') show(index + 1);
  });
});

/* Centered looping gallery */
document.addEventListener('DOMContentLoaded', function () {
  document.querySelectorAll('.gallery-coverflow').forEach(function (track) {
    var wrap = track.closest('.gallery-slider-wrap');
    var scope = (wrap && wrap.closest('#gallery')) || document;
    var imgs = Array.from(track.querySelectorAll('.gallery-item'));
    if (imgs.length < 2) return;
    var n = imgs.length, active = 0;
    var dotWrap = scope.querySelector('.gallery-dots');
    var dots = [];
    if (dotWrap) {
      dotWrap.innerHTML = '';
      imgs.forEach(function (_, i) {
        var b = document.createElement('button');
        b.type = 'button';
        b.setAttribute('aria-label', 'Show image ' + (i + 1));
        b.addEventListener('click', function () { active = i; render(); });
        dotWrap.appendChild(b);
        dots.push(b);
      });
    }
    function render() {
      imgs.forEach(function (img, i) {
        var d = i - active;
        if (d > n / 2) d -= n;
        if (d < -n / 2) d += n;
        if (Math.abs(d) <= 1) img.setAttribute('data-pos', String(d));
        else img.removeAttribute('data-pos');
      });
      dots.forEach(function (b, i) { b.setAttribute('aria-current', i === active ? 'true' : 'false'); });
    }
    function go(dir) { active = (active + dir + n) % n; render(); }
    var prev = wrap && wrap.querySelector('.gallery-nav--prev');
    var next = wrap && wrap.querySelector('.gallery-nav--next');
    if (prev) prev.addEventListener('click', function () { go(-1); });
    if (next) next.addEventListener('click', function () { go(1); });
    track.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight') { go(1); }
      if (e.key === 'ArrowLeft') { go(-1); }
    });
    /* side images navigate instead of opening the lightbox */
    track.addEventListener('click', function (e) {
      var img = e.target.closest('.gallery-item');
      if (!img) return;
      var pos = img.getAttribute('data-pos');
      if (pos === '1' || pos === '-1') {
        e.stopPropagation();
        e.preventDefault();
        go(pos === '1' ? 1 : -1);
      }
    }, true);
    render();
  });
});


/* Region property carousel — loops when a region has more than 3 cards */
document.addEventListener('DOMContentLoaded', function () {
  document.querySelectorAll('[data-rcar]').forEach(function (car) {
    var track = car.querySelector('.rcar-track');
    var cards = Array.prototype.slice.call(track.children);
    var n = cards.length;
    if (n <= 3) {
      car.querySelectorAll('.rcar-nav').forEach(function (b) { b.remove(); });
      return;
    }
    cards.forEach(function (c) { track.appendChild(c.cloneNode(true)); });

    var bar = document.createElement('div');
    bar.className = 'rcar-progress';
    bar.innerHTML = '<span></span>';
    car.appendChild(bar);
    var fill = bar.firstChild;
    var i = 0;

    function perView() {
      return window.innerWidth <= 760 ? 1 : (window.innerWidth <= 1040 ? 2 : 3);
    }
    function step() {
      var first = track.children[0];
      var gap = parseFloat(getComputedStyle(track).columnGap || '26') || 26;
      return first.getBoundingClientRect().width + gap;
    }
    function render(animate) {
      track.style.transition = animate ? '' : 'none';
      track.style.transform = 'translateX(' + (-i * step()) + 'px)';
      var pv = perView();
      fill.style.transform = 'scaleX(' + Math.min(1, pv / n) + ')';
      fill.style.marginLeft = ((i % n) / n * 100) + '%';
      if (!animate) { void track.offsetWidth; track.style.transition = ''; }
    }
    function go(d) {
      if (d < 0 && i === 0) { i = n; render(false); }
      i += d;
      render(true);
    }
    track.addEventListener('transitionend', function (e) {
      if (e.propertyName !== 'transform') return;
      if (i >= n) { i -= n; render(false); }
    });
    var prev = car.querySelector('.rcar-nav--prev');
    var next = car.querySelector('.rcar-nav--next');
    if (prev) prev.addEventListener('click', function () { go(-1); });
    if (next) next.addEventListener('click', function () { go(1); });
    window.addEventListener('resize', function () { render(false); });
    render(false);
  });
});


/* Featured property banner carousel — loops */
document.addEventListener('DOMContentLoaded', function () {
  document.querySelectorAll('[data-banner]').forEach(function (car) {
    var track = car.querySelector('.banner-track');
    var slides = Array.prototype.slice.call(track.children);
    var n = slides.length;
    var dotWrap = car.querySelector('.banner-dots');
    if (n < 2) {
      car.querySelectorAll('.banner-nav').forEach(function (b) { b.remove(); });
      if (dotWrap) dotWrap.remove();
      return;
    }
    var i = 0, dots = [];
    if (dotWrap) {
      slides.forEach(function (_, k) {
        var b = document.createElement('button');
        b.type = 'button';
        b.setAttribute('aria-label', 'Show featured property ' + (k + 1));
        b.addEventListener('click', function () { i = k; render(); });
        dotWrap.appendChild(b);
        dots.push(b);
      });
    }
    function render() {
      track.style.transform = 'translateX(' + (-i * 100) + '%)';
      dots.forEach(function (b, k) { b.setAttribute('aria-current', k === i ? 'true' : 'false'); });
    }
    function go(d) { i = (i + d + n) % n; render(); }
    var prev = car.querySelector('.banner-nav--prev');
    var next = car.querySelector('.banner-nav--next');
    if (prev) prev.addEventListener('click', function () { go(-1); });
    if (next) next.addEventListener('click', function () { go(1); });
    render();
  });
});
