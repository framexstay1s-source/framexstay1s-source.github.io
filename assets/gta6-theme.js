(function () {
  const STORAGE_KEY = 'gta6_theme';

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

  let wrapEl = null;
  let slideTimer = null;
  let removeTimer = null;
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
    if (removeTimer) {
      clearTimeout(removeTimer);
      removeTimer = null;
    }
    if (wrapEl && wrapEl.isConnected) {
      startSlideshow();
      return;
    }
    if (!document.body) {
      document.addEventListener('DOMContentLoaded', mountBackground, { once: true });
      return;
    }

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
    wrapEl = wrap;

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
    if (wrapEl) {
      const target = wrapEl;
      if (removeTimer) clearTimeout(removeTimer);
      removeTimer = setTimeout(() => {
        if (!document.documentElement.classList.contains('gta6-theme') && target.isConnected) {
          target.remove();
          if (wrapEl === target) wrapEl = null;
        }
        removeTimer = null;
      }, 700);
    }
  }

  try {
    if (localStorage.getItem(STORAGE_KEY) === '1') {
      document.documentElement.classList.add('gta6-theme');
      mountBackground();
    }
  } catch (e) {}

  const IGNORED_KEYS = new Set([
    'Shift', 'Control', 'Alt', 'Meta', 'CapsLock', 'Tab',
    ' ', '"', "'", '«', '»'
  ]);

  const ENABLE_CODES = ['KeyG', 'KeyT', 'KeyA', 'Digit6'];
  const DISABLE_CODES = ['KeyP', 'KeyS', 'Digit5'];
  const ENABLE_CHARS_EN = ['g', 't', 'a', '6'];
  const ENABLE_CHARS_RU = ['г', 'т', 'а', '6'];
  const DISABLE_CHARS_EN = ['p', 's', '5'];
  const DISABLE_CHARS_RU = ['п', 'с', '5'];

  const codeBuf = [];
  const charBuf = [];

  function normalizeCode(code) {
    if (code === 'Numpad6') return 'Digit6';
    if (code === 'Numpad5') return 'Digit5';
    return code || '';
  }

  function endsWithSeq(arr, seq) {
    if (arr.length < seq.length) return false;
    const offset = arr.length - seq.length;
    for (let i = 0; i < seq.length; i++) {
      if (arr[offset + i] !== seq[i]) return false;
    }
    return true;
  }

  window.addEventListener('keydown', (e) => {
    if (IGNORED_KEYS.has(e.key)) return;

    codeBuf.push(normalizeCode(e.code));
    charBuf.push((e.key || '').toLowerCase());
    if (codeBuf.length > 4) codeBuf.shift();
    if (charBuf.length > 4) charBuf.shift();

    if (
      endsWithSeq(codeBuf, ENABLE_CODES) ||
      endsWithSeq(charBuf, ENABLE_CHARS_EN) ||
      endsWithSeq(charBuf, ENABLE_CHARS_RU)
    ) {
      codeBuf.length = 0;
      charBuf.length = 0;
      activateTheme();
    } else if (
      endsWithSeq(codeBuf, DISABLE_CODES) ||
      endsWithSeq(charBuf, DISABLE_CHARS_EN) ||
      endsWithSeq(charBuf, DISABLE_CHARS_RU)
    ) {
      codeBuf.length = 0;
      charBuf.length = 0;
      deactivateTheme();
    }
  }, true);
})();
