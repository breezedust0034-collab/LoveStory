var calendarInstance = null;
var swiperInstance = null;
var slideSwiperInstance = null;
var currentModalBackdrop = null;

var currentMode = 'slideshow';
var slideKeys = [];
var slideIndex = 0;
var isPlaying = false;
var playTimer = null;
var PLAY_INTERVAL = 5000;
var isTransitioning = false;
var SITE_PASSWORD = '0411';

document.addEventListener('DOMContentLoaded', function () {
  initPasswordCheck();
});

function initPasswordCheck() {
  var overlay = document.getElementById('password-overlay');
  var input = document.getElementById('password-input');
  var submitBtn = document.getElementById('password-submit');
  var errorMsg = document.getElementById('password-error');

  if (!overlay || !input) return;

  input.focus();

  function checkPassword() {
    if (input.value === SITE_PASSWORD) {
      overlay.classList.add('hidden');
      input.blur();
      setTimeout(function () {
        overlay.style.display = 'none';
        initSlideKeys();
        initModeSwitcher();
        initSlideshow();
        initCalendar();
        bindGlobalEscKey();
        bindGlobalKeyboard();
        initStarfield();
        initPetals();
        initTitleAnimation();
        initRippleEffects();
        initDaysTogether();
        initDock();
      }, 800);
    } else {
      errorMsg.textContent = '密码不正确，再试一次吧';
      input.classList.add('error');
      input.value = '';
      input.focus();
      setTimeout(function () {
        input.classList.remove('error');
        errorMsg.textContent = '';
      }, 2000);
    }
  }

  submitBtn.addEventListener('click', checkPassword);

  input.addEventListener('keydown', function (e) {
    if (e.key === 'Enter') {
      checkPassword();
    }
  });

  input.addEventListener('input', function () {
    if (input.value.length === 4) {
      setTimeout(checkPassword, 300);
    }
  });
}

function formatDateKey(date) {
  var y = date.getFullYear();
  var m = String(date.getMonth() + 1).padStart(2, '0');
  var d = String(date.getDate()).padStart(2, '0');
  return y + '-' + m + '-' + d;
}

function formatChineseDate(dateStr) {
  var parts = dateStr.split('-');
  var year = parseInt(parts[0], 10);
  var month = parseInt(parts[1], 10);
  var day = parseInt(parts[2], 10);
  return year + '年' + month + '月' + day + '日';
}

function initSlideKeys() {
  slideKeys = Object.keys(travelData).sort();
}

function initModeSwitcher() {
  var btns = document.querySelectorAll('.mode-btn');
  btns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      var mode = this.getAttribute('data-mode');
      if (mode === currentMode) return;
      switchMode(mode);
    });
  });
}

function switchMode(mode) {
  currentMode = mode;

  var btns = document.querySelectorAll('.mode-btn');
  btns.forEach(function (btn) {
    var isActive = btn.getAttribute('data-mode') === mode;
    btn.classList.toggle('active', isActive);
    if (isActive) {
      btn.style.transform = 'translateY(-2px) scale(1.05)';
      setTimeout(function () {
        btn.style.transform = '';
      }, 300);
    }
  });

  var panels = document.querySelectorAll('.mode-panel');
  panels.forEach(function (panel) {
    panel.classList.remove('active');
  });

  if (mode === 'slideshow') {
    document.getElementById('slideshow-container').classList.add('active');
    stopPlay();
    renderSlide(slideIndex);
    document.body.classList.remove('calendar-mode');
  } else {
    document.getElementById('calendar-container').classList.add('active');
    stopPlay();
    if (calendarInstance) {
      calendarInstance.updateSize();
    }
    document.body.classList.add('calendar-mode');
    closeDock();
  }
}

function initSlideshow() {
  var total = slideKeys.length;
  document.getElementById('slide-total').textContent = total;

  var dotsContainer = document.getElementById('slide-dots');
  dotsContainer.innerHTML = '';
  for (var i = 0; i < total; i++) {
    var dot = document.createElement('button');
    dot.className = 'slideshow-dot' + (i === 0 ? ' active' : '');
    dot.setAttribute('aria-label', '第' + (i + 1) + '个纪念日');
    dot.setAttribute('data-index', i);
    dot.addEventListener('click', function () {
      var idx = parseInt(this.getAttribute('data-index'), 10);
      goToSlide(idx);
    });
    dotsContainer.appendChild(dot);
  }

  document.getElementById('slide-prev').addEventListener('click', function () {
    goToSlide((slideIndex - 1 + slideKeys.length) % slideKeys.length);
  });

  document.getElementById('slide-next').addEventListener('click', function () {
    goToSlide((slideIndex + 1) % slideKeys.length);
  });

  document.getElementById('slide-play').addEventListener('click', function () {
    if (isPlaying) {
      stopPlay();
    } else {
      startPlay();
    }
  });

  renderSlide(0);
}

function updateProgressBar(index) {
  var total = slideKeys.length;
  var pct = total > 1 ? ((index) / (total - 1)) * 100 : 100;
  document.getElementById('slide-progress-bar').style.width = pct + '%';
}

function renderSlide(index) {
  if (slideKeys.length === 0) return;
  index = Math.max(0, Math.min(index, slideKeys.length - 1));
  slideIndex = index;

  var dateStr = slideKeys[index];
  var data = travelData[dateStr];

  document.getElementById('slide-current').textContent = index + 1;
  document.getElementById('slide-date').textContent = formatChineseDate(dateStr);
  document.getElementById('slide-title').textContent = data.title;
  document.getElementById('slide-content').textContent = data.content;

  updateProgressBar(index);

  var dots = document.querySelectorAll('.slideshow-dot');
  dots.forEach(function (dot, i) {
    dot.classList.toggle('active', i === index);
  });

  updateDockActive(index);

  renderSlideImages(data);
}

function renderSlideImages(data) {
  if (slideSwiperInstance) {
    slideSwiperInstance.destroy(true, true);
    slideSwiperInstance = null;
  }

  var wrapper = document.getElementById('slide-swiper-wrapper');
  var swiperEl = document.getElementById('slide-swiper');
  var imagesContainer = document.getElementById('slide-images');
  wrapper.innerHTML = '';

  var hasNoImages = !data.images || data.images.length === 0;

  if (hasNoImages) {
    imagesContainer.style.display = 'none';
    return;
  }

  imagesContainer.style.display = '';

  data.images.forEach(function (imgSrc, idx) {
    var slide = document.createElement('div');
    slide.className = 'swiper-slide';

    var polaroid = document.createElement('div');
    polaroid.className = 'polaroid-frame';
    var rotations = [-2, 1.5, -1, 2, -1.5, 0.5, -0.5, 1];
    polaroid.style.setProperty('--polaroid-rotate', rotations[idx % rotations.length] + 'deg');

    var img = document.createElement('img');
    img.src = imgSrc;
    img.alt = data.title;
    img.loading = 'lazy';
    img.className = 'img-loading';
    img.onload = function () {
      var self = this;
      requestAnimationFrame(function () {
        self.classList.remove('img-loading');
        self.classList.add('img-loaded');
      });
    };
    img.onerror = function () {
      this.style.display = 'none';
    };

    var hint = document.createElement('div');
    hint.className = 'zoom-hint';
    hint.textContent = '双击放大';
    polaroid.appendChild(hint);

    polaroid.appendChild(img);
    slide.appendChild(polaroid);
    wrapper.appendChild(slide);

    var lastClick = 0;
    polaroid.addEventListener('click', function (e) {
      var now = Date.now();
      if (now - lastClick < 350) {
        e.preventDefault();
        openImageLightbox(data, idx);
      }
      lastClick = now;
    });
  });

  var onlyOneImage = data.images.length <= 1;
  var pagination = document.getElementById('slide-swiper-pagination');
  var prevBtn = document.getElementById('slide-swiper-prev');
  var nextBtn = document.getElementById('slide-swiper-next');

  pagination.style.display = onlyOneImage ? 'none' : '';
  prevBtn.style.display = onlyOneImage ? 'none' : '';
  nextBtn.style.display = onlyOneImage ? 'none' : '';

  if (!onlyOneImage) {
    requestAnimationFrame(function () {
      slideSwiperInstance = new Swiper(swiperEl, {
        loop: true,
        slidesPerView: 1,
        spaceBetween: 10,
        centeredSlides: true,
        effect: 'fade',
        fadeEffect: { crossFade: true },
        speed: 800,
        autoplay: isPlaying ? { delay: 2500, disableOnInteraction: false, pauseOnMouseEnter: true } : false,
        navigation: {
          nextEl: '#slide-swiper-next',
          prevEl: '#slide-swiper-prev'
        },
        pagination: {
          el: '#slide-swiper-pagination',
          clickable: true
        },
        observer: true,
        observeParents: true,
        on: {
          slideChange: function () {
            applyKenBurnsToActiveSlide();
          }
        }
      });
    });
  } else {
    requestAnimationFrame(function () {
      applyKenBurnsToActiveSlide();
    });
  }
}

function applyKenBurnsToActiveSlide() {
  var activeSlide = document.querySelector('#slide-swiper .swiper-slide-active');
  if (!activeSlide) activeSlide = document.querySelector('#slide-swiper .swiper-slide');
  if (!activeSlide) return;
  var imgs = activeSlide.querySelectorAll('.polaroid-frame img');
  imgs.forEach(function (img) {
    img.classList.add('ken-burns-active');
  });
}

function goToSlide(index) {
  if (isTransitioning) return;
  if (index === slideIndex) return;

  isTransitioning = true;

  var body = document.getElementById('slideshow-body');
  body.classList.add('fade-out');

  setTimeout(function () {
    renderSlide(index);
    body.classList.remove('fade-out');
    body.classList.add('fade-in');

    setTimeout(function () {
      body.classList.remove('fade-in');
      isTransitioning = false;
    }, 500);
  }, 350);

  if (isPlaying) {
    resetPlayTimer();
  }
}

function startPlay() {
  isPlaying = true;
  document.getElementById('play-icon').style.display = 'none';
  document.getElementById('pause-icon').style.display = '';
  if (slideSwiperInstance) {
    slideSwiperInstance.autoplay.start();
  }
  resetPlayTimer();
}

function stopPlay() {
  isPlaying = false;
  document.getElementById('play-icon').style.display = '';
  document.getElementById('pause-icon').style.display = 'none';
  if (slideSwiperInstance) {
    slideSwiperInstance.autoplay.stop();
  }
  if (playTimer) {
    clearTimeout(playTimer);
    playTimer = null;
  }
}

function resetPlayTimer() {
  if (playTimer) {
    clearTimeout(playTimer);
  }
  playTimer = setTimeout(function () {
    if (isPlaying) {
      goToSlide((slideIndex + 1) % slideKeys.length);
    }
  }, PLAY_INTERVAL);
}

function initCalendar() {
  var calendarEl = document.getElementById('calendar');
  if (!calendarEl) return;

  calendarInstance = new FullCalendar.Calendar(calendarEl, {
    initialView: 'dayGridMonth',
    locale: 'zh-cn',
    firstDay: 1,
    headerToolbar: {
      left: 'prev,next today',
      center: 'title',
      right: ''
    },
    buttonText: {
      today: '回到今天',
      prev: '‹',
      next: '›'
    },
    height: 'auto',
    contentHeight: 'auto',
    dayMaxEvents: 0,
    fixedWeekCount: false,
    showNonCurrentDates: false,

    dateClick: function (info) {
      var dateStr = formatDateKey(info.date);
      if (travelData[dateStr]) {
        spawnCelebrationHearts(info.jsEvent.clientX, info.jsEvent.clientY);
        openModal(dateStr, travelData[dateStr]);
      }
    },

    dayCellDidMount: function (info) {
      var dateStr = formatDateKey(info.date);
      if (travelData[dateStr]) {
        info.el.classList.add('has-event');
        info.el.style.opacity = '0';
        info.el.style.transform = 'scale(0.9)';
        requestAnimationFrame(function () {
          requestAnimationFrame(function () {
            info.el.style.transition = 'all 0.5s cubic-bezier(0.22, 1, 0.36, 1)';
            info.el.style.opacity = '1';
            info.el.style.transform = 'scale(1)';
          });
        });
      }
    }
  });

  calendarInstance.render();
}

function openModal(dateStr, data) {
  if (currentModalBackdrop) {
    closeModalInstant();
  }

  var chineseDate = formatChineseDate(dateStr);

  var backdrop = document.createElement('div');
  backdrop.className = 'modal-backdrop';
  backdrop.setAttribute('role', 'dialog');
  backdrop.setAttribute('aria-modal', 'true');
  backdrop.setAttribute('aria-label', chineseDate + ' ' + data.title);

  var content = document.createElement('div');
  content.className = 'modal-content';

  var closeBtn = document.createElement('button');
  closeBtn.className = 'modal-close-btn';
  closeBtn.setAttribute('aria-label', '关闭弹窗');
  closeBtn.textContent = '\u00D7';

  var inner = document.createElement('div');
  inner.className = 'modal-inner';

  var dateTitle = document.createElement('div');
  dateTitle.className = 'modal-date-title';
  dateTitle.textContent = chineseDate + ' \u00B7 ' + data.title;

  var desc = document.createElement('div');
  desc.className = 'modal-desc';
  desc.textContent = data.content;

  var carouselWrap = document.createElement('div');
  carouselWrap.className = 'modal-carousel-wrap';

  var hasImages = data.images && data.images.length > 0;
  var onlyOneImage = !hasImages || data.images.length <= 1;

  if (hasImages) {
    var swiperContainer = document.createElement('div');
    swiperContainer.className = 'swiper';

    var swiperWrapper = document.createElement('div');
    swiperWrapper.className = 'swiper-wrapper';

    data.images.forEach(function (imgSrc, idx) {
      var slide = document.createElement('div');
      slide.className = 'swiper-slide';

      var polaroid = document.createElement('div');
      polaroid.className = 'polaroid-frame';
      var rotations = [-2, 1.5, -1, 2, -1.5, 0.5];
      polaroid.style.setProperty('--polaroid-rotate', rotations[idx % rotations.length] + 'deg');

      var img = document.createElement('img');
      img.src = imgSrc;
      img.alt = data.title;
      img.loading = 'lazy';
      img.className = 'img-loading';
      img.onload = function () {
        var self = this;
        requestAnimationFrame(function () {
          self.classList.remove('img-loading');
          self.classList.add('img-loaded');
        });
      };
      img.onerror = function () {
        this.style.display = 'none';
      };

      polaroid.appendChild(img);
      slide.appendChild(polaroid);
      swiperWrapper.appendChild(slide);
    });

    swiperContainer.appendChild(swiperWrapper);

    if (!onlyOneImage) {
      var pagination = document.createElement('div');
      pagination.className = 'swiper-pagination';
      swiperContainer.appendChild(pagination);

      var prevBtn = document.createElement('div');
      prevBtn.className = 'swiper-button-prev';
      swiperContainer.appendChild(prevBtn);

      var nextBtn = document.createElement('div');
      nextBtn.className = 'swiper-button-next';
      swiperContainer.appendChild(nextBtn);
    }

    carouselWrap.appendChild(swiperContainer);
  }

  inner.appendChild(dateTitle);
  inner.appendChild(desc);
  if (hasImages) {
    inner.appendChild(carouselWrap);
  }
  content.appendChild(closeBtn);
  content.appendChild(inner);
  backdrop.appendChild(content);

  document.body.appendChild(backdrop);
  currentModalBackdrop = backdrop;

  requestAnimationFrame(function () {
    backdrop.addEventListener('click', function (e) {
      if (e.target === backdrop) {
        closeModal();
      }
    });

    closeBtn.addEventListener('click', closeModal);

    if (hasImages && !onlyOneImage) {
      initModalSwiper();
    }
  });
}

function initModalSwiper() {
  if (swiperInstance) {
    swiperInstance.destroy(true, true);
    swiperInstance = null;
  }

  var swiperEl = document.querySelector('.modal-backdrop .swiper');
  if (!swiperEl) return;

  swiperInstance = new Swiper(swiperEl, {
    loop: true,
    slidesPerView: 1,
    spaceBetween: 10,
    centeredSlides: true,
    effect: 'fade',
    fadeEffect: { crossFade: true },
    speed: 600,
    navigation: {
      nextEl: '.swiper-button-next',
      prevEl: '.swiper-button-prev'
    },
    pagination: {
      el: '.swiper-pagination',
      clickable: true
    },
    observer: true,
    observeParents: true
  });
}

function closeModal() {
  if (!currentModalBackdrop) return;

  if (swiperInstance) {
    swiperInstance.destroy(true, true);
    swiperInstance = null;
  }

  var backdrop = currentModalBackdrop;
  var content = backdrop.querySelector('.modal-content');

  backdrop.classList.add('closing');
  if (content) content.classList.add('closing');

  var removed = false;
  var removeHandler = function () {
    if (removed) return;
    removed = true;
    if (backdrop.parentNode) {
      backdrop.parentNode.removeChild(backdrop);
    }
    if (currentModalBackdrop === backdrop) {
      currentModalBackdrop = null;
    }
    backdrop.removeEventListener('animationend', removeHandler);
  };

  backdrop.addEventListener('animationend', removeHandler);
  setTimeout(removeHandler, 400);
}

function closeModalInstant() {
  if (!currentModalBackdrop) return;

  if (swiperInstance) {
    swiperInstance.destroy(true, true);
    swiperInstance = null;
  }

  var backdrop = currentModalBackdrop;
  if (backdrop.parentNode) {
    backdrop.parentNode.removeChild(backdrop);
  }
  currentModalBackdrop = null;
}

function bindGlobalEscKey() {
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && currentModalBackdrop) {
      closeModal();
    }
  });
}

function bindGlobalKeyboard() {
  document.addEventListener('keydown', function (e) {
    if (currentMode !== 'slideshow') return;
    if (currentModalBackdrop) return;

    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      goToSlide((slideIndex - 1 + slideKeys.length) % slideKeys.length);
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      goToSlide((slideIndex + 1) % slideKeys.length);
    } else if (e.key === ' ') {
      e.preventDefault();
      if (isPlaying) {
        stopPlay();
      } else {
        startPlay();
      }
    }
  });
}

function initStarfield() {
  var canvas = document.getElementById('starfield');
  if (!canvas) return;
  var ctx = canvas.getContext('2d');

  var stars = [];
  var STAR_COUNT = 60;

  function resize() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }

  resize();
  window.addEventListener('resize', resize);

  for (var i = 0; i < STAR_COUNT; i++) {
    stars.push({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      radius: Math.random() * 1.5 + 0.3,
      alpha: Math.random() * 0.5 + 0.2,
      alphaSpeed: Math.random() * 0.008 + 0.003,
      alphaDir: Math.random() > 0.5 ? 1 : -1
    });
  }

  function drawStars() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    for (var i = 0; i < stars.length; i++) {
      var s = stars[i];
      s.alpha += s.alphaSpeed * s.alphaDir;
      if (s.alpha >= 0.7) { s.alphaDir = -1; }
      if (s.alpha <= 0.1) { s.alphaDir = 1; }

      ctx.beginPath();
      ctx.arc(s.x, s.y, s.radius, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(225, 29, 72, ' + s.alpha * 0.4 + ')';
      ctx.fill();

      ctx.beginPath();
      ctx.arc(s.x, s.y, s.radius * 2.5, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(196, 181, 253, ' + s.alpha * 0.15 + ')';
      ctx.fill();
    }

    requestAnimationFrame(drawStars);
  }

  drawStars();
}

function initPetals() {
  var container = document.getElementById('petals-container');
  if (!container) return;

  var PETAL_COUNT = 8;
  var petalColors = [
    'rgba(251, 113, 133, 0.6)',
    'rgba(196, 181, 253, 0.5)',
    'rgba(253, 164, 175, 0.5)',
    'rgba(221, 214, 254, 0.45)'
  ];

  function createPetal() {
    var petal = document.createElement('div');
    petal.className = 'petal';

    var size = Math.random() * 12 + 8;
    var left = Math.random() * 100;
    var duration = Math.random() * 12 + 14;
    var delay = Math.random() * 20;
    var drift = (Math.random() - 0.5) * 160;
    var rotation = Math.random() * 720 - 360;
    var colorIdx = Math.floor(Math.random() * petalColors.length);

    petal.style.left = left + '%';
    petal.style.animationDuration = duration + 's';
    petal.style.animationDelay = delay + 's';
    petal.style.setProperty('--petal-drift', drift + 'px');
    petal.style.setProperty('--petal-rotation', rotation + 'deg');

    var svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('width', size);
    svg.setAttribute('height', size);
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('fill', petalColors[colorIdx]);

    var path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    path.setAttribute('d', 'M12 2C12 2 4 8 4 14C4 18.4 7.6 22 12 22C16.4 22 20 18.4 20 14C20 8 12 2 12 2Z');
    svg.appendChild(path);

    petal.appendChild(svg);
    container.appendChild(petal);
  }

  for (var i = 0; i < PETAL_COUNT; i++) {
    createPetal();
  }
}

function initTitleAnimation() {
  var titleEl = document.getElementById('main-title');
  if (!titleEl) return;

  var titleSub = titleEl.querySelector('.title-sub');
  if (!titleSub) return;

  var html = titleSub.textContent;
  var result = '';
  var charIndex = 0;

  for (var i = 0; i < html.length; i++) {
    var ch = html[i];
    if (ch === ' ') {
      result += ' ';
      continue;
    }
    var delay = charIndex * 0.06 + 0.3;
    result += '<span class="char" style="animation-delay:' + delay + 's">' + ch + '</span>';
    charIndex++;
  }

  titleSub.innerHTML = result;
}

function initRippleEffects() {
  var ctrlBtns = document.querySelectorAll('.slide-ctrl-btn');
  ctrlBtns.forEach(function (btn) {
    btn.addEventListener('click', function (e) {
      var rect = btn.getBoundingClientRect();
      var x = e.clientX - rect.left;
      var y = e.clientY - rect.top;
      var ripple = document.createElement('span');
      ripple.className = 'ripple';
      ripple.style.left = x + 'px';
      ripple.style.top = y + 'px';
      var size = Math.max(rect.width, rect.height);
      ripple.style.width = size + 'px';
      ripple.style.height = size + 'px';
      ripple.style.marginLeft = -(size / 2) + 'px';
      ripple.style.marginTop = -(size / 2) + 'px';
      btn.appendChild(ripple);
      ripple.addEventListener('animationend', function () {
        ripple.remove();
      });
    });
  });
}

function spawnCelebrationHearts(x, y) {
  var count = 6;
  for (var i = 0; i < count; i++) {
    (function (idx) {
      setTimeout(function () {
        var heart = document.createElement('div');
        heart.className = 'celebration-heart';

        var offsetX = (Math.random() - 0.5) * 80;
        var offsetY = Math.random() * 20;
        heart.style.left = (x + offsetX) + 'px';
        heart.style.top = (y + offsetY) + 'px';

        var size = Math.random() * 16 + 12;
        var colors = ['#e11d48', '#fb7185', '#c4b5fd', '#fda4af', '#ddd6fe'];
        var color = colors[Math.floor(Math.random() * colors.length)];

        var svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
        svg.setAttribute('width', size);
        svg.setAttribute('height', size);
        svg.setAttribute('viewBox', '0 0 24 24');
        svg.setAttribute('fill', color);

        var path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        path.setAttribute('d', 'M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z');
        svg.appendChild(path);

        heart.appendChild(svg);
        document.body.appendChild(heart);

        heart.addEventListener('animationend', function () {
          heart.remove();
        });
      }, idx * 100);
    })(i);
  }
}

function initDaysTogether() {
  var LOVE_START = new Date(2026, 3, 11);
  var countEl = document.getElementById('days-together-count');
  if (!countEl) return;

  var today = new Date();
  var diffTime = today.getTime() - LOVE_START.getTime();
  var totalDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));

  animateCount(countEl, 0, totalDays, 1800);
}

function animateCount(el, from, to, duration) {
  var startTime = null;
  var diff = to - from;

  function easeOutExpo(t) {
    return t === 1 ? 1 : 1 - Math.pow(2, -10 * t);
  }

  function step(timestamp) {
    if (!startTime) startTime = timestamp;
    var progress = Math.min((timestamp - startTime) / duration, 1);
    var easedProgress = easeOutExpo(progress);
    var currentVal = Math.round(from + diff * easedProgress);
    el.textContent = currentVal;

    if (progress < 1) {
      requestAnimationFrame(step);
    }
  }

  requestAnimationFrame(step);
}

var currentLightbox = null;

function openImageLightbox(data, imageIndex) {
  if (currentLightbox) {
    closeImageLightboxInstant();
  }

  var backdrop = document.createElement('div');
  backdrop.className = 'image-lightbox';
  backdrop.setAttribute('role', 'dialog');
  backdrop.setAttribute('aria-modal', 'true');

  var inner = document.createElement('div');
  inner.className = 'lightbox-inner';

  var imgWrap = document.createElement('div');
  imgWrap.className = 'lightbox-img-wrap';

  var img = document.createElement('img');
  img.src = data.images[imageIndex];
  img.alt = data.title;
  img.onload = function () {
    var self = this;
    requestAnimationFrame(function () {
      self.style.opacity = '1';
    });
  };
  img.style.opacity = '0';
  img.style.transition = 'opacity 0.5s';
  imgWrap.appendChild(img);

  var info = document.createElement('div');
  info.className = 'lightbox-info';

  var dateEl = document.createElement('div');
  dateEl.className = 'lightbox-date';
  dateEl.textContent = formatChineseDate(slideKeys[slideIndex]);

  var titleEl = document.createElement('div');
  titleEl.className = 'lightbox-title';
  titleEl.textContent = data.title;

  var descEl = document.createElement('div');
  descEl.className = 'lightbox-desc';
  descEl.textContent = data.content;

  var heartsEl = document.createElement('div');
  heartsEl.className = 'lightbox-hearts';
  for (var h = 0; h < 3; h++) {
    var heart = document.createElement('svg');
    heart.setAttribute('class', 'lightbox-heart');
    heart.setAttribute('width', '8');
    heart.setAttribute('height', '8');
    heart.setAttribute('viewBox', '0 0 24 24');
    heart.setAttribute('fill', 'var(--color-rose-light)');
    var heartPath = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    heartPath.setAttribute('d', 'M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z');
    heart.appendChild(heartPath);
    heartsEl.appendChild(heart);
  }

  var closeHint = document.createElement('div');
  closeHint.className = 'lightbox-close-hint';
  closeHint.textContent = '点击或按 ESC 关闭';

  var hasMultipleImages = data.images.length > 1;

  if (hasMultipleImages) {
    var prevBtn = document.createElement('div');
    prevBtn.className = 'lightbox-nav-btn lightbox-nav-prev';
    prevBtn.setAttribute('data-dir', 'prev');
    prevBtn.innerHTML = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none"><path d="M15 18l-6-6 6-6" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';

    var nextBtn = document.createElement('div');
    nextBtn.className = 'lightbox-nav-btn lightbox-nav-next';
    nextBtn.setAttribute('data-dir', 'next');
    nextBtn.innerHTML = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none"><path d="M9 18l6-6-6-6" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';

    backdrop.appendChild(prevBtn);
    backdrop.appendChild(nextBtn);
  }

  info.appendChild(dateEl);
  info.appendChild(titleEl);
  info.appendChild(descEl);
  info.appendChild(heartsEl);
  inner.appendChild(imgWrap);
  inner.appendChild(info);
  backdrop.appendChild(inner);
  backdrop.appendChild(closeHint);

  document.body.appendChild(backdrop);
  currentLightbox = backdrop;

  backdrop.addEventListener('click', function (e) {
    if (e.target === backdrop) {
      closeImageLightbox();
    }
  });

  if (hasMultipleImages) {
    prevBtn.addEventListener('click', function (e) {
      e.stopPropagation();
      navigateLightboxImage(data, -1);
    });
    nextBtn.addEventListener('click', function (e) {
      e.stopPropagation();
      navigateLightboxImage(data, 1);
    });
  }
}

var currentLightboxData = null;
var currentLightboxImageIndex = 0;

function navigateLightboxImage(data, direction) {
  currentLightboxData = data;
  currentLightboxImageIndex = (currentLightboxImageIndex + direction + data.images.length) % data.images.length;

  var img = document.querySelector('.lightbox-img-wrap img');
  var info = document.querySelector('.lightbox-info');
  if (img) {
    img.style.opacity = '0';
    setTimeout(function () {
      img.src = data.images[currentLightboxImageIndex];
      img.style.opacity = '1';
      if (info) {
        info.style.animation = 'none';
        info.offsetHeight;
        info.style.animation = '';
      }
    }, 200);
  }
}

function closeImageLightbox() {
  if (!currentLightbox) return;
  var backdrop = currentLightbox;
  backdrop.classList.add('closing');
  var removed = false;
  var removeHandler = function () {
    if (removed) return;
    removed = true;
    if (backdrop.parentNode) {
      backdrop.parentNode.removeChild(backdrop);
    }
    if (currentLightbox === backdrop) {
      currentLightbox = null;
    }
    backdrop.removeEventListener('animationend', removeHandler);
  };
  backdrop.addEventListener('animationend', removeHandler);
  setTimeout(removeHandler, 400);
}

function closeImageLightboxInstant() {
  if (!currentLightbox) return;
  var backdrop = currentLightbox;
  if (backdrop.parentNode) {
    backdrop.parentNode.removeChild(backdrop);
  }
  currentLightbox = null;
}

document.addEventListener('keydown', function (e) {
  if (e.key === 'Escape' && currentLightbox) {
    closeImageLightbox();
  }
});

/* ===== Dock 抽屉式故事导航 ===== */
var dockState = {
  initialized: false,
  open: false,
  items: [],
  rafId: null,
  lastMouseX: -1
};

function initDock() {
  if (dockState.initialized) return;
  var handle = document.getElementById('dock-handle');
  var overlay = document.getElementById('dock-overlay');
  var closeBtn = document.getElementById('dock-close');
  var track = document.getElementById('dock-track');
  if (!handle || !overlay || !track) return;

  buildDockItems(track);

  handle.addEventListener('click', function () { openDock(); });
  handle.addEventListener('keydown', function (e) {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openDock(); }
  });

  closeBtn.addEventListener('click', function () { closeDock(); });
  overlay.addEventListener('click', function (e) {
    if (e.target === overlay) closeDock();
  });

  // 鼠标滚轮转横向滚动
  track.addEventListener('wheel', function (e) {
    if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
      e.preventDefault();
      track.scrollLeft += e.deltaY;
    }
  }, { passive: false });

  // 鱼眼放大：鼠标移动时计算每个 item 的缩放
  track.addEventListener('mousemove', function (e) {
    dockState.lastMouseX = e.clientX;
    if (dockState.rafId) return;
    dockState.rafId = requestAnimationFrame(function () {
      dockState.rafId = null;
      applyMagnification(dockState.lastMouseX);
    });
  });
  track.addEventListener('mouseleave', function () {
    resetMagnification();
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && dockState.open) closeDock();
  });

  dockState.initialized = true;

  // 首次初始化后同步当前高亮
  updateDockActive(slideIndex);
}

function buildDockItems(track) {
  track.innerHTML = '';
  dockState.items = [];

  // 首尾留白占位，让首尾条目也能滚到中心
  var padBefore = document.createElement('div');
  padBefore.className = 'dock-track-pad';
  track.appendChild(padBefore);

  slideKeys.forEach(function (dateStr, idx) {
    var data = travelData[dateStr];
    var item = document.createElement('button');
    item.className = 'dock-item';
    item.type = 'button';
    item.setAttribute('data-index', idx);
    item.setAttribute('aria-label', formatChineseDate(dateStr) + ' ' + data.title);

    var hasImg = data.images && data.images.length > 0;
    if (hasImg) {
      var img = document.createElement('img');
      img.src = data.images[0];
      img.alt = data.title;
      img.loading = 'lazy';
      img.onerror = function () {
        item.classList.add('is-placeholder');
        img.remove();
        var ph = document.createElement('span');
        ph.textContent = (idx + 1);
        item.appendChild(ph);
      };
      item.appendChild(img);
    } else {
      item.classList.add('is-placeholder');
      var ph = document.createElement('span');
      ph.textContent = (idx + 1);
      item.appendChild(ph);
    }

    var tip = document.createElement('div');
    tip.className = 'dock-tip';
    var tipDate = document.createElement('span');
    tipDate.textContent = formatChineseDate(dateStr);
    var tipTitle = document.createElement('strong');
    tipTitle.textContent = data.title;
    tip.appendChild(tipTitle);
    tip.appendChild(tipDate);
    item.appendChild(tip);

    item.addEventListener('click', function () {
      var i = parseInt(this.getAttribute('data-index'), 10);
      goToSlide(i);
      var self = this;
      setTimeout(function () {
        closeDock();
        self.blur();
      }, 600);
    });

    track.appendChild(item);
    dockState.items.push(item);
  });

  var padAfter = document.createElement('div');
  padAfter.className = 'dock-track-pad';
  track.appendChild(padAfter);
}

function openDock() {
  var overlay = document.getElementById('dock-overlay');
  var handle = document.getElementById('dock-handle');
  if (!overlay) return;
  overlay.classList.add('open');
  overlay.setAttribute('aria-hidden', 'false');
  if (handle) handle.classList.add('hidden');
  dockState.open = true;
  // 级联弹入：等面板动画起步后，逐个 stagger
  var items = dockState.items;
  if (window.gsap && items.length) {
    gsap.fromTo(items,
      { y: 24, opacity: 0, scale: 0.6 },
      { y: 0, opacity: 1, scale: 1, duration: 0.42, stagger: 0.018, ease: 'back.out(1.7)', delay: 0.12 }
    );
  }
  // 自动把当前条目居中
  setTimeout(function () { centerDockItem(slideIndex); }, 220);
}

function closeDock() {
  var overlay = document.getElementById('dock-overlay');
  var handle = document.getElementById('dock-handle');
  if (!overlay || !dockState.open) return;
  overlay.classList.remove('open');
  overlay.setAttribute('aria-hidden', 'true');
  if (handle) handle.classList.remove('hidden');
  dockState.open = false;
  resetMagnification();
}

function updateDockActive(index) {
  if (!dockState.initialized) return;
  dockState.items.forEach(function (it, i) {
    it.classList.toggle('active', i === index);
  });
  if (dockState.open) centerDockItem(index);
}

function centerDockItem(index) {
  var track = document.getElementById('dock-track');
  var item = dockState.items[index];
  if (!track || !item) return;
  // 优先用 scrollIntoView（自带平滑），fallback 手动计算
  try {
    item.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
  } catch (e) {
    var trackRect = track.getBoundingClientRect();
    var itemRect = item.getBoundingClientRect();
    var offset = (itemRect.left - trackRect.left) - (trackRect.width / 2) + (itemRect.width / 2);
    track.scrollLeft += offset;
  }
}

function applyMagnification(mouseX) {
  var items = dockState.items;
  if (!items.length) return;
  var maxScale = 1.55;
  var influence = 110; // 影响半径 px
  items.forEach(function (item) {
    var rect = item.getBoundingClientRect();
    var cx = rect.left + rect.width / 2;
    var dx = Math.abs(cx - mouseX);
    var t = Math.max(0, 1 - dx / influence);
    // 平滑曲线（余弦）
    var scale = 1 + (maxScale - 1) * (0.5 - 0.5 * Math.cos(t * Math.PI));
    var ty = -(scale - 1) * 14; // 向上抬一点
    if (window.gsap) {
      gsap.to(item, { scale: scale, y: ty, duration: 0.18, ease: 'power2.out', overwrite: 'auto' });
    } else {
      item.style.transform = 'translateY(' + ty + 'px) scale(' + scale + ')';
    }
  });
}

function resetMagnification() {
  var items = dockState.items;
  if (!items.length) return;
  if (window.gsap) {
    gsap.to(items, { scale: 1, y: 0, duration: 0.28, ease: 'power2.out', overwrite: 'auto' });
  } else {
    items.forEach(function (item) { item.style.transform = ''; });
  }
}
