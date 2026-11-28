(function () {
  const STORAGE_KEY = 'gta6_theme';
  const CODE = ['g', 't', 'a', '6'];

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

  function mountBackground() {
    if (mounted) return;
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

    setInterval(() => {
      const nextIdx = (currentIdx + 1) % IMAGES.length;
      const nextUrl = IMAGES[nextIdx];
      const preloader = new Image();
      preloader.onload = () => {
        currentIdx = nextIdx;
        idleSlide.style.backgroundImage = 'url("' + nextUrl + '")';
        idleSlide.classList.add('is-active');
        activeSlide.classList.remove('is-active');
        const tmp = activeSlide;
        activeSlide = idleSlide;
        idleSlide = tmp;
      };
      preloader.src = nextUrl;
    }, 8000);
  }

  function activateTheme() {
    try {
      localStorage.setItem(STORAGE_KEY, '1');
    } catch (e) {}
    mountBackground();
    if (document.body) void document.body.offsetWidth;
    document.documentElement.classList.add('gta6-theme');
  }

  try {
    if (localStorage.getItem(STORAGE_KEY) === '1') {
      document.documentElement.classList.add('gta6-theme');
      mountBackground();
    }
  } catch (e) {}

  const IGNORED_KEYS = new Set(['Shift', 'Control', 'Alt', 'Meta', 'CapsLock', 'Tab']);
  const buf = [];

  function normalizeKey(e) {
    if (e.code === 'KeyG') return 'g';
    if (e.code === 'KeyT') return 't';
    if (e.code === 'KeyA') return 'a';
    if (e.code === 'Digit6' || e.code === 'Numpad6') return '6';
    return (e.key || '').toLowerCase();
  }

  document.addEventListener('keydown', (e) => {
    if (IGNORED_KEYS.has(e.key) || e.key === ' ') return;
    buf.push(normalizeKey(e));
    if (buf.length > CODE.length) buf.shift();
    if (buf.length === CODE.length && buf.every((k, i) => k === CODE[i])) {
      buf.length = 0;
      activateTheme();
    }
  });
})();
