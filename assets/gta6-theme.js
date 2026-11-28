(function () {
  const STORAGE_KEY = 'gta6_theme';
  const ENABLE_CODE = ['g', 't', 'a', '6'];
  const DISABLE_CODE = ['p', 's', '5'];

  const scriptEl = document.currentScript;
  const scriptSrc = scriptEl ? scriptEl.getAttribute('src') || '' : '';
  const assetsBase = scriptSrc.replace(/gta6-theme\.js(?:\?.*)?$/, '');
  const startIndex = scriptEl ? parseInt(scriptEl.getAttribute('data-start') || '0', 10) || 0 : 0;

  const IMAGES = [
    assetsBase + 'gta6-1.jpg',
    assetsBase + 'gta6-2.jpg',
    assetsBase + 'gta6-3.jpg',
    assetsBase + 'gta6-4.jpg',
    assetsBase + 'gta6-5.jpg',
    assetsBase + 'gta6-6.jpg'
  ];

  let mounted = false;
  let slideTimer = null;
  let stepSlide = null;

  function startSlideshow() {
    if (slideTimer || !stepSlide) return;
    slideTimer = setInterval(stepSlide, 8000);
  }

  function stopSlideshow() {
    if (slideTimer) {
      clearInterval(slideTimer);
      slideTimer = null;
    }
  }

  function mountBackground() {
    if (mounted) {
      startSlideshow();
      return;
    }
    if (!document.body) {
      document.addEventListener('DOMContentLoaded', mountBackground, { once: true });
      return;
    }
    mounted = true;

    const wrap = document.createElement('div');
    wrap.className = 'gta6-bg';
    wrap.setAttribute('aria-hidden', 'true');

    const slideA = document.createElement('div');
    slideA.className = 'gta6-slide is-active';
    const slideB = document.createElement('div');
    slideB.className = 'gta6-slide';

    let currentIdx = ((startIndex % IMAGES.length) + IMAGES.length) % IMAGES.length;
    slideA.style.backgroundImage = 'url("' + IMAGES[currentIdx] + '")';

    wrap.appendChild(slideA);
    wrap.appendChild(slideB);
    document.body.insertBefore(wrap, document.body.firstChild);

    let activeSlide = slideA;
    let idleSlide = slideB;

    stepSlide = () => {
      const nextIdx = (currentIdx + 1) % IMAGES.length;
      const nextUrl = IMAGES[nextIdx];
      const preloader = new Image();
      preloader.onload = () => {
        if (!document.documentElement.classList.contains('gta6-theme')) return;
        currentIdx = nextIdx;
        idleSlide.style.backgroundImage = 'url("' + nextUrl + '")';
        idleSlide.classList.add('is-active');
        activeSlide.classList.remove('is-active');
        const tmp = activeSlide;
        activeSlide = idleSlide;
        idleSlide = tmp;
      };
      preloader.src = nextUrl;
    };

    startSlideshow();
  }

  function activateTheme() {
    try {
      localStorage.setItem(STORAGE_KEY, '1');
    } catch (e) {}
    mountBackground();
    if (document.body) void document.body.offsetWidth;
    document.documentElement.classList.add('gta6-theme');
  }

  function deactivateTheme() {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch (e) {}
    stopSlideshow();
    document.documentElement.classList.remove('gta6-theme');
  }

  try {
    if (localStorage.getItem(STORAGE_KEY) === '1') {
      document.documentElement.classList.add('gta6-theme');
      mountBackground();
    }
  } catch (e) {}

  const IGNORED_KEYS = new Set(['Shift', 'Control', 'Alt', 'Meta', 'CapsLock', 'Tab']);
  const MAX_LEN = Math.max(ENABLE_CODE.length, DISABLE_CODE.length);
  const buf = [];

  function normalizeKey(e) {
    if (e.code === 'KeyG') return 'g';
    if (e.code === 'KeyT') return 't';
    if (e.code === 'KeyA') return 'a';
    if (e.code === 'Digit6' || e.code === 'Numpad6') return '6';
    if (e.code === 'KeyP') return 'p';
    if (e.code === 'KeyS') return 's';
    if (e.code === 'Digit5' || e.code === 'Numpad5') return '5';
    return (e.key || '').toLowerCase();
  }

  function endsWithCode(arr, code) {
    if (arr.length < code.length) return false;
    const offset = arr.length - code.length;
    for (let i = 0; i < code.length; i++) {
      if (arr[offset + i] !== code[i]) return false;
    }
    return true;
  }

  document.addEventListener('keydown', (e) => {
    if (IGNORED_KEYS.has(e.key) || e.key === ' ') return;
    buf.push(normalizeKey(e));
    if (buf.length > MAX_LEN) buf.shift();
    if (endsWithCode(buf, ENABLE_CODE)) {
      buf.length = 0;
      activateTheme();
    } else if (endsWithCode(buf, DISABLE_CODE)) {
      buf.length = 0;
      deactivateTheme();
    }
  });
})();
