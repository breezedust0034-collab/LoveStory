gsap.registerPlugin(ScrollTrigger);

(function () {
  if (typeof gsap === 'undefined') return;

  function init() {
    initOpeningEnhance();
    initSlideshowEnhance();
    initModalEnhance();
    initLightboxEnhance();
    initCelebrationEnhance();
    initModeSwitchEnhance();
    initAmbientEnhance();
    initParallaxEnhance();
    initPetalEnhance();
    initKenBurnsEnhance();
  }

  function initOpeningEnhance() {
    var tl = gsap.timeline({ delay: 0.15 });

    tl.to('#starfield', { opacity: 1, duration: 1, ease: 'power2.out' })
      .to('.bg-orbs', { opacity: 1, scale: 1, duration: 1, ease: 'power2.out' }, '-=0.8')
      .to('.orb-1', { x: 0, y: 0, opacity: 1, duration: 0.8, ease: 'power3.out' }, '-=0.8')
      .to('.orb-2', { x: 0, y: 0, opacity: 1, duration: 0.8, ease: 'power3.out' }, '-=0.7')
      .to('.orb-3', { scale: 1, opacity: 1, duration: 0.7, ease: 'power3.out' }, '-=0.6')
      .to('.page-container', { opacity: 1, y: 0, scale: 1, duration: 0.8, ease: 'power3.out' }, '-=0.6')
      .to('.hero-header', { opacity: 1, y: 0, duration: 0.5, ease: 'power2.out' }, '-=0.5')
      .to('.name-art.name-handwriting', { opacity: 1, y: 0, scale: 1, stagger: 0.12, duration: 0.7, ease: 'back.out(1.4)' }, '-=0.3')
      .to('.name-amp', { opacity: 1, scale: 1, rotation: 0, duration: 0.5, ease: 'back.out(1.7)' }, '-=0.4')
      .to('.title-sub', { opacity: 1, y: 0, duration: 0.3, ease: 'power2.out' }, '-=0.25')
      .to('.days-together-inline', { opacity: 1, y: 0, duration: 0.3, ease: 'power2.out' }, '-=0.2')
      .to('.hero-line', { opacity: 1, scaleX: 1, duration: 0.4, ease: 'power2.out' }, '-=0.2')
      .to('.mode-switcher', { opacity: 1, y: 0, duration: 0.3, ease: 'power2.out' }, '-=0.25')
      .to('.mode-btn', { opacity: 1, y: 0, stagger: 0.06, duration: 0.3, ease: 'power2.out' }, '-=0.2')
      .to('.slideshow-card', { opacity: 1, y: 0, scale: 1, duration: 0.5, ease: 'power2.out' }, '-=0.2')
      .to('.slideshow-controls', { opacity: 1, y: 0, duration: 0.3, ease: 'power2.out' }, '-=0.3')
      .to('.slideshow-dots', { opacity: 1, duration: 0.2, ease: 'power2.out' }, '-=0.2');

    gsap.set('#starfield', { opacity: 0 });
    gsap.set('.bg-orbs', { opacity: 0, scale: 0.85 });
    gsap.set('.orb-1', { x: -80, y: -40, opacity: 0 });
    gsap.set('.orb-2', { x: 80, y: 40, opacity: 0 });
    gsap.set('.orb-3', { scale: 0, opacity: 0 });
    gsap.set('.page-container', { y: 40, scale: 0.97 });
    gsap.set('.hero-header', { y: -20 });
    gsap.set('.name-art.name-handwriting', { y: 35, scale: 0.9 });
    gsap.set('.name-amp', { scale: 0, rotation: -180 });
    gsap.set('.title-sub', { y: 15 });
    gsap.set('.days-together-inline', { y: 12 });
    gsap.set('.hero-line', { scaleX: 0 });
    gsap.set('.mode-switcher', { y: 15 });
    gsap.set('.mode-btn', { y: 12 });
    gsap.set('.slideshow-card', { y: 30, scale: 0.98 });
    gsap.set('.slideshow-controls', { y: 10 });
    gsap.set('.slideshow-dots', { opacity: 0 });
  }

  function initSlideshowEnhance() {
    var observer = new MutationObserver(function (mutations) {
      mutations.forEach(function (m) {
        if (m.type === 'attributes' && m.attributeName === 'class') {
          var target = m.target;
          if (target.id === 'slideshow-body' && target.classList.contains('fade-in')) {
            gsap.fromTo(target.children,
              { y: 18, opacity: 0 },
              { y: 0, opacity: 1, stagger: 0.05, duration: 0.4, ease: 'power2.out', overwrite: 'auto', clearProps: 'transform' }
            );
          }
        }
      });
    });

    var body = document.getElementById('slideshow-body');
    if (body) {
      observer.observe(body, { attributes: true, attributeFilter: ['class'] });
    }

    document.addEventListener('click', function (e) {
      var dot = e.target.closest('.slideshow-dot');
      if (dot) {
        gsap.fromTo(dot, { scale: 0.5 }, { scale: 1, duration: 0.4, ease: 'back.out(2.5)' });
      }
      var ctrlBtn = e.target.closest('.slide-ctrl-btn');
      if (ctrlBtn) {
        gsap.fromTo(ctrlBtn, { scale: 0.85 }, { scale: 1, duration: 0.3, ease: 'back.out(2)' });
      }
    });
  }

  function initModalEnhance() {
    var observer = new MutationObserver(function (mutations) {
      mutations.forEach(function (m) {
        m.addedNodes.forEach(function (node) {
          if (node.nodeType !== 1) return;
          if (!node.classList || !node.classList.contains('modal-backdrop')) return;

          var content = node.querySelector('.modal-content');
          var closeBtn = node.querySelector('.modal-close-btn');
          var title = node.querySelector('.modal-date-title');
          var desc = node.querySelector('.modal-desc');
          var carousel = node.querySelector('.modal-carousel-wrap');

          gsap.from(node, { opacity: 0, duration: 0.3, ease: 'power2.out' });

          if (content) {
            gsap.from(content, { scale: 0.85, y: 25, opacity: 0, duration: 0.5, ease: 'back.out(1.3)' });
          }
          if (closeBtn) {
            gsap.from(closeBtn, { scale: 0, rotation: -90, duration: 0.35, ease: 'back.out(2)', delay: 0.15 });
          }
          if (title) {
            gsap.from(title, { y: -15, opacity: 0, duration: 0.35, delay: 0.2, ease: 'power2.out' });
          }
          if (desc) {
            gsap.from(desc, { y: 12, opacity: 0, duration: 0.35, delay: 0.3, ease: 'power2.out' });
          }
          if (carousel) {
            gsap.from(carousel, { scale: 0.93, opacity: 0, duration: 0.4, delay: 0.35, ease: 'power2.out' });
          }
        });
      });
    });
    observer.observe(document.body, { childList: true });
  }

  function initLightboxEnhance() {
    var observer = new MutationObserver(function (mutations) {
      mutations.forEach(function (m) {
        m.addedNodes.forEach(function (node) {
          if (node.nodeType !== 1) return;
          if (!node.classList || !node.classList.contains('image-lightbox')) return;

          var inner = node.querySelector('.lightbox-inner');
          var imgWrap = node.querySelector('.lightbox-img-wrap');
          var info = node.querySelector('.lightbox-info');
          var navBtns = node.querySelectorAll('.lightbox-nav-btn');

          gsap.from(node, { opacity: 0, duration: 0.3, ease: 'power2.out' });
          if (inner) {
            gsap.from(inner, { scale: 0.88, opacity: 0, duration: 0.45, ease: 'back.out(1.3)' });
          }
          if (imgWrap) {
            gsap.from(imgWrap, { scale: 0.9, opacity: 0, duration: 0.4, delay: 0.1, ease: 'power2.out' });
          }
          if (info) {
            gsap.from(info, { y: 18, opacity: 0, duration: 0.35, delay: 0.2, ease: 'power2.out' });
          }
          if (navBtns.length) {
            gsap.from(navBtns, { opacity: 0, scale: 0.7, stagger: 0.08, duration: 0.3, delay: 0.25, ease: 'back.out(1.5)' });
          }
        });
      });
    });
    observer.observe(document.body, { childList: true });
  }

  function initCelebrationEnhance() {
    document.addEventListener('click', function (e) {
      var calDay = e.target.closest('.fc-day.has-event');
      if (!calDay) return;

      var x = e.clientX;
      var y = e.clientY;
      var count = 10;
      var colors = ['#e11d48', '#fb7185', '#c4b5fd', '#fda4af', '#ddd6fe'];

      for (var i = 0; i < count; i++) {
        (function (idx) {
          var heart = document.createElement('div');
          heart.style.cssText = 'position:fixed;pointer-events:none;z-index:9999;left:' + x + 'px;top:' + y + 'px;';

          var size = Math.random() * 18 + 12;
          var color = colors[Math.floor(Math.random() * colors.length)];

          var svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
          svg.setAttribute('width', size);
          svg.setAttribute('height', size);
          svg.setAttribute('viewBox', '0 0 24 24');
          svg.setAttribute('fill', color);
          svg.style.filter = 'drop-shadow(0 2px 6px rgba(225, 29, 72, 0.35))';

          var path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
          path.setAttribute('d', 'M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z');
          svg.appendChild(path);
          heart.appendChild(svg);
          document.body.appendChild(heart);

          var angle = (idx / count) * Math.PI * 2;
          var dist = Math.random() * 80 + 55;

          gsap.to(heart, {
            x: Math.cos(angle) * dist,
            y: Math.sin(angle) * dist - 70,
            rotation: Math.random() * 360 - 180,
            scale: Math.random() * 0.5 + 0.7,
            duration: 1,
            ease: 'back.out(1.2)',
            onComplete: function () {
              gsap.to(heart, { opacity: 0, y: '+=35', duration: 0.45, ease: 'power2.in', onComplete: function () { heart.remove(); } });
            }
          });
        })(i);
      }
    });
  }

  function initModeSwitchEnhance() {
    var calObs = new MutationObserver(function (mutations) {
      mutations.forEach(function (m) {
        if (m.type === 'attributes' && m.attributeName === 'class') {
          var panel = m.target;
          if (panel.classList.contains('active') && panel.id === 'calendar-container') {
            var events = panel.querySelectorAll('.fc-day.has-event');
            if (events.length) {
              gsap.fromTo(events,
                { opacity: 0, scale: 0.8 },
                { opacity: 1, scale: 1, stagger: { each: 0.04, from: 'random' }, duration: 0.45, ease: 'back.out(1.4)', clearProps: 'transform,opacity' }
              );
            }
            var calGlass = panel.querySelector('.calendar-glass');
            if (calGlass) {
              gsap.fromTo(calGlass,
                { y: 20, scale: 0.98 },
                { y: 0, scale: 1, duration: 0.5, ease: 'power2.out', clearProps: 'transform' }
              );
            }
          }
          if (panel.classList.contains('active') && panel.id === 'slideshow-container') {
            var card = panel.querySelector('.slideshow-card');
            if (card) {
              gsap.fromTo(card,
                { y: 15, scale: 0.99 },
                { y: 0, scale: 1, duration: 0.4, ease: 'power2.out', clearProps: 'transform' }
              );
            }
          }
        }
      });
    });

    var calContainer = document.getElementById('calendar-container');
    if (calContainer) {
      calObs.observe(calContainer, { attributes: true, attributeFilter: ['class'] });
    }
    var slideContainer = document.getElementById('slideshow-container');
    if (slideContainer) {
      calObs.observe(slideContainer, { attributes: true, attributeFilter: ['class'] });
    }

    document.addEventListener('click', function (e) {
      var btn = e.target.closest('.mode-btn');
      if (!btn) return;
      gsap.fromTo(btn, { scale: 0.88 }, { scale: 1, duration: 0.4, ease: 'back.out(2.5)' });
    });
  }

  function initAmbientEnhance() {
    var cardGlow = document.querySelector('.slideshow-card-glow');
    if (cardGlow) {
      gsap.to(cardGlow, { opacity: 0.8, scale: 1.1, duration: 4, ease: 'sine.inOut', yoyo: true, repeat: -1 });
    }

    var heartIcon = document.querySelector('.days-heart-icon');
    if (heartIcon) {
      gsap.to(heartIcon, { scale: 1.25, duration: 0.7, ease: 'back.out(2)', repeat: -1, yoyo: true, repeatDelay: 1.8 });
    }

    gsap.to('.orb-1', { x: '+=35', y: '-=25', duration: 18, ease: 'sine.inOut', yoyo: true, repeat: -1 });
    gsap.to('.orb-2', { x: '-=30', y: '+=20', duration: 16, ease: 'sine.inOut', yoyo: true, repeat: -1 });
    gsap.to('.orb-3', { x: '+=25', y: '+=18', duration: 20, ease: 'sine.inOut', yoyo: true, repeat: -1 });
  }

  function initParallaxEnhance() {
    var orbs = document.querySelectorAll('.orb');
    if (!orbs.length) return;

    var quickSetX = [];
    var quickSetY = [];
    orbs.forEach(function (_, i) {
      quickSetX[i] = gsap.quickTo(orbs[i], 'x', { duration: 1.2 + i * 0.3, ease: 'power2.out' });
      quickSetY[i] = gsap.quickTo(orbs[i], 'y', { duration: 1.2 + i * 0.3, ease: 'power2.out' });
    });

    document.addEventListener('mousemove', function (e) {
      var nx = (e.clientX / window.innerWidth - 0.5) * 2;
      var ny = (e.clientY / window.innerHeight - 0.5) * 2;
      orbs.forEach(function (_, i) {
        var factor = (i + 1) * 10;
        quickSetX[i](nx * factor);
        quickSetY[i](ny * factor);
      });
    });
  }

  function initPetalEnhance() {
    var container = document.getElementById('petals-container');
    if (!container) return;

    var petals = container.querySelectorAll('.petal');
    petals.forEach(function (petal) {
      gsap.to(petal, { opacity: 0.3, duration: Math.random() * 3 + 2, ease: 'sine.inOut', yoyo: true, repeat: -1, delay: Math.random() * 2 });
      gsap.to(petal, { rotation: Math.random() * 40 - 20, duration: Math.random() * 4 + 3, ease: 'sine.inOut', yoyo: true, repeat: -1, delay: Math.random() * 2 });
    });
  }

  function initKenBurnsEnhance() {
    function applyGSAPKenBurns(imgEl) {
      if (!imgEl || imgEl._gsapKenBurns) return;
      imgEl._gsapKenBurns = true;

      var dirX = Math.random() > 0.5 ? '-2%' : '2%';
      var dirY = Math.random() > 0.5 ? '-2%' : '2%';

      gsap.fromTo(imgEl,
        { scale: 1, x: '0%', y: '0%' },
        { scale: 1.06, x: dirX, y: dirY, duration: 7 + Math.random() * 3, ease: 'none', yoyo: true, repeat: -1 }
      );
    }

    var observer = new MutationObserver(function (mutations) {
      mutations.forEach(function (m) {
        if (m.type === 'attributes' && m.attributeName === 'class') {
          var target = m.target;
          if (target.classList.contains('swiper-slide-active')) {
            var imgs = target.querySelectorAll('.polaroid-frame img');
            imgs.forEach(applyGSAPKenBurns);
          }
        }
      });
    });

    var swiperContainer = document.querySelector('#slide-swiper');
    if (swiperContainer) {
      observer.observe(swiperContainer, { subtree: true, attributes: true, attributeFilter: ['class'] });
    }

    var activeSlide = document.querySelector('.swiper-slide-active');
    if (activeSlide) {
      var imgs = activeSlide.querySelectorAll('.polaroid-frame img');
      imgs.forEach(applyGSAPKenBurns);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
