// === Particles ===
(function createParticles() {
  var container = document.getElementById('particles');
  if (!container) return;
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var count = window.innerWidth < 768 ? 12 : 26;
  for (var i = 0; i < count; i++) {
    var p = document.createElement('div');
    p.className = 'particle';
    p.style.cssText = [
      'left:' + (Math.random() * 100) + '%',
      'animation-duration:' + (8 + Math.random() * 15) + 's',
      'animation-delay:' + (Math.random() * 10) + 's',
      'width:' + (1 + Math.random() * 3) + 'px',
      'height:' + (1 + Math.random() * 3) + 'px',
      'opacity:0'
    ].join(';');
    container.appendChild(p);
  }
})();

// === Header scroll ===
window.addEventListener('scroll', function() {
  var header = document.getElementById('header');
  if (header) header.classList.toggle('scrolled', window.scrollY > 40);
}, { passive: true });

// === Intersection observer for fade animations ===
var observer = new IntersectionObserver(function(entries) {
  entries.forEach(function(entry) {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      observer.unobserve(entry.target);
    }
  });
}, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

document.querySelectorAll('.fade-up, .fade-in').forEach(function(el) {
  observer.observe(el);
});

// === Stagger animation delay ===
var staggerEls = document.querySelectorAll('.service-card, .pricing-card, .philosophy-card');
staggerEls.forEach(function(el, i) {
  el.style.transitionDelay = ((i % 4) * 0.08) + 's';
});

// === Mobile menu ===
function openMobile() {
  var menu = document.getElementById('mobileMenu');
  var overlay = document.getElementById('mobileOverlay');
  var btn = document.querySelector('.hamburger');
  if (menu) menu.classList.add('open');
  if (overlay) overlay.classList.add('open');
  if (btn) btn.setAttribute('aria-expanded', 'true');
  document.body.style.overflow = 'hidden';
}

function closeMobile() {
  var menu = document.getElementById('mobileMenu');
  var overlay = document.getElementById('mobileOverlay');
  var btn = document.querySelector('.hamburger');
  if (menu) menu.classList.remove('open');
  if (overlay) overlay.classList.remove('open');
  if (btn) btn.setAttribute('aria-expanded', 'false');
  document.body.style.overflow = '';
}

// === Smooth scroll with offset for fixed header ===
document.querySelectorAll('a[href^="#"]').forEach(function(a) {
  a.addEventListener('click', function(e) {
    var id = a.getAttribute('href');
    if (!id) return;
    if (id === '#') {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: 'smooth' });
      closeMobile();
      return;
    }
    var target = document.querySelector(id);
    if (!target) return;
    e.preventDefault();
    var offset = 80;
    var top = target.getBoundingClientRect().top + window.scrollY - offset;
    window.scrollTo({ top: top, behavior: 'smooth' });
    closeMobile();
  });
});

// === Counter animation ===
function animateCounter(el, target) {
  var current = 0;
  var step = Math.max(1, target / 30);
  var timer = setInterval(function() {
    current += step;
    if (current >= target) {
      el.textContent = target + '+';
      clearInterval(timer);
      return;
    }
    el.textContent = Math.floor(current) + '+';
  }, 40);
}

var statObserver = new IntersectionObserver(function(entries) {
  entries.forEach(function(entry) {
    if (entry.isIntersecting) {
      var nums = entry.target.querySelectorAll('.stat-num[data-target]');
      nums.forEach(function(el) {
        var target = parseInt(el.getAttribute('data-target'), 10);
        if (target) animateCounter(el, target);
      });
      statObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.2 });

var heroStats = document.querySelector('.hero-stats');
if (heroStats) statObserver.observe(heroStats);

// === Gallery Category Filter ===
var filterBtns = document.querySelectorAll('.gallery-filter-btn');
var galleryItems = document.querySelectorAll('.gallery-item');

filterBtns.forEach(function(btn) {
  btn.addEventListener('click', function() {
    filterBtns.forEach(function(b) { b.classList.remove('active'); });
    btn.classList.add('active');

    var filter = btn.getAttribute('data-filter');
    galleryItems.forEach(function(item) {
      var categories = (item.getAttribute('data-category') || '').split(' ');
      if (filter === 'all' || (filter === 'oncesi-sonrasi' && item.hasAttribute('data-before')) || categories.includes(filter)) {
        item.classList.remove('hide');
      } else {
        item.classList.add('hide');
      }
    });
  });
});

// === Card Hover Micro-tilt Effect (Desktop only) ===
if (window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
  document.querySelectorAll('.service-card, .pricing-card').forEach(function(card) {
    card.addEventListener('mousemove', function(e) {
      var rect = card.getBoundingClientRect();
      var x = e.clientX - rect.left;
      var y = e.clientY - rect.top;
      var centerX = rect.width / 2;
      var centerY = rect.height / 2;
      var rotX = (y - centerY) / centerY * -2;
      var rotY = (x - centerX) / centerX * 2;
      card.style.transform = 'perspective(800px) rotateX(' + rotX + 'deg) rotateY(' + rotY + 'deg) translateY(-5px)';
    });
    card.addEventListener('mouseleave', function() {
      card.style.transform = '';
    });
  });
}

// === Before & After Lightbox Slider Modal ===
(function initBeforeAfterModal() {
  var modal = document.getElementById('baModal');
  var backdrop = document.getElementById('baBackdrop');
  var closeBtn = document.getElementById('baCloseBtn');
  var prevBtn = document.getElementById('baPrevBtn');
  var nextBtn = document.getElementById('baNextBtn');
  var compareWrap = document.getElementById('baCompareWrap');
  var imgAfter = document.getElementById('baImgAfter');
  var imgBefore = document.getElementById('baImgBefore');
  var handle = document.getElementById('baHandle');
  var tagBefore = document.querySelector('.ba-tag-before');
  var tagAfter = document.querySelector('.ba-tag-after');
  var counterEl = document.getElementById('baCounter');
  var catEl = document.getElementById('baCat');
  var titleEl = document.getElementById('baTitle');
  var descEl = document.getElementById('baDesc');
  var waBtn = document.getElementById('baWaBtn');
  var tabBtns = document.querySelectorAll('.ba-tab-btn');

  var items = Array.from(document.querySelectorAll('.gallery-item'));
  if (!modal || !compareWrap || items.length === 0) return;

  var currentIndex = 0;
  var currentMode = 'compare'; // 'compare' | 'after' | 'before'
  var isDragging = false;

  function getActiveGalleryList() {
    var visible = items.filter(function(item) {
      return !item.classList.contains('hide');
    });
    return visible.length > 0 ? visible : items;
  }

  function setSliderPosition(percent) {
    var p = Math.max(0, Math.min(100, percent));
    compareWrap.style.setProperty('--split', p + '%');
  }

  function applyMode(mode) {
    currentMode = mode;
    tabBtns.forEach(function(b) {
      b.classList.toggle('active', b.getAttribute('data-mode') === mode);
    });

    if (mode === 'compare') {
      setSliderPosition(50);
      if (handle) handle.style.display = 'flex';
      if (tagBefore) tagBefore.style.display = 'inline-flex';
      if (tagAfter) tagAfter.style.display = 'inline-flex';
    } else if (mode === 'after') {
      setSliderPosition(0);
      if (handle) handle.style.display = 'none';
      if (tagBefore) tagBefore.style.display = 'none';
      if (tagAfter) tagAfter.style.display = 'inline-flex';
    } else if (mode === 'before') {
      setSliderPosition(100);
      if (handle) handle.style.display = 'none';
      if (tagBefore) tagBefore.style.display = 'inline-flex';
      if (tagAfter) tagAfter.style.display = 'none';
    }
  }

  function loadSlide(index) {
    var list = getActiveGalleryList();
    if (index < 0) index = list.length - 1;
    if (index >= list.length) index = 0;
    currentIndex = index;

    var item = list[currentIndex];
    var beforeSrc = item.getAttribute('data-before') || 'Gorseller/önce1.webp';
    var afterSrc = item.getAttribute('data-after') || (item.querySelector('img') ? item.querySelector('img').src : '');
    var title = item.getAttribute('data-title') || 'Protez Tırnak & Nail Art';
    var cat = item.getAttribute('data-cat') || 'Uygulama';
    var desc = item.getAttribute('data-desc') || 'Doğal tırnak yapısına uygun profesyonel protez tırnak ve nail art çalışması.';

    imgAfter.src = afterSrc;
    imgAfter.alt = title + ' - Yapılmış Hali';
    imgBefore.src = beforeSrc;
    imgBefore.alt = title + ' - Uygulama Öncesi Doğal Hali';

    if (counterEl) counterEl.textContent = (currentIndex + 1) + ' / ' + list.length;
    if (catEl) catEl.textContent = cat;
    if (titleEl) titleEl.textContent = title;
    if (descEl) descEl.textContent = desc;

    if (waBtn) {
      var waMsg = encodeURIComponent("Merhaba! Nur Nail Studio web sitenizdeki '" + title + "' tasarımı hakkında bilgi ve randevu almak istiyorum.");
      waBtn.href = "https://wa.me/905304842719?text=" + waMsg;
    }

    applyMode('compare');
  }

  function openModal(item) {
    var list = getActiveGalleryList();
    var idx = list.indexOf(item);
    if (idx === -1) idx = 0;
    loadSlide(idx);
    modal.classList.add('active');
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }

  function closeModal() {
    modal.classList.remove('active');
    modal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  // Click & keyboard enter/space on gallery item opens modal
  items.forEach(function(item) {
    item.addEventListener('click', function() {
      openModal(item);
    });
    item.addEventListener('keydown', function(e) {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openModal(item);
      }
    });
  });

  // Modal navigation
  if (prevBtn) {
    prevBtn.addEventListener('click', function(e) {
      e.stopPropagation();
      loadSlide(currentIndex - 1);
    });
  }

  if (nextBtn) {
    nextBtn.addEventListener('click', function(e) {
      e.stopPropagation();
      loadSlide(currentIndex + 1);
    });
  }

  if (closeBtn) closeBtn.addEventListener('click', closeModal);
  if (backdrop) backdrop.addEventListener('click', closeModal);

  // Tab mode clicks
  tabBtns.forEach(function(btn) {
    btn.addEventListener('click', function() {
      var mode = btn.getAttribute('data-mode');
      applyMode(mode);
    });
  });

  // Slider Dragging Logic
  function updateSliderFromEvent(e) {
    if (currentMode !== 'compare') {
      applyMode('compare');
    }
    var rect = compareWrap.getBoundingClientRect();
    var clientX = e.clientX;
    if (e.touches && e.touches.length > 0) {
      clientX = e.touches[0].clientX;
    }
    var pos = ((clientX - rect.left) / rect.width) * 100;
    setSliderPosition(pos);
  }

  function startDrag(e) {
    isDragging = true;
    if (handle) handle.classList.add('dragging');
    updateSliderFromEvent(e);
  }

  function onDrag(e) {
    if (!isDragging) return;
    updateSliderFromEvent(e);
  }

  function stopDrag() {
    isDragging = false;
    if (handle) handle.classList.remove('dragging');
  }

  compareWrap.addEventListener('mousedown', startDrag);
  window.addEventListener('mousemove', onDrag);
  window.addEventListener('mouseup', stopDrag);

  compareWrap.addEventListener('touchstart', startDrag, { passive: true });
  window.addEventListener('touchmove', onDrag, { passive: true });
  window.addEventListener('touchend', stopDrag);
  window.addEventListener('touchcancel', stopDrag);

  // Global Keyboard navigation
  window.addEventListener('keydown', function(e) {
    if (e.key === 'Escape') {
      closeMobile();
      if (modal.classList.contains('active')) closeModal();
    }
    if (!modal.classList.contains('active')) return;
    if (e.key === 'ArrowLeft') loadSlide(currentIndex - 1);
    if (e.key === 'ArrowRight') loadSlide(currentIndex + 1);
  });
})();
