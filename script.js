const header = document.querySelector('.site-header');
const menuButton = document.querySelector('.menu-button');
const nav = document.querySelector('.global-nav');

function updateHeader() {
  header.classList.toggle('scrolled', window.scrollY > 24);
}

updateHeader();
window.addEventListener('scroll', updateHeader, { passive: true });

menuButton.addEventListener('click', () => {
  const isOpen = menuButton.classList.toggle('open');
  nav.classList.toggle('open', isOpen);
  menuButton.setAttribute('aria-expanded', String(isOpen));
});

nav.querySelectorAll('a').forEach((link) => {
  link.addEventListener('click', () => {
    menuButton.classList.remove('open');
    nav.classList.remove('open');
    menuButton.setAttribute('aria-expanded', 'false');
  });
});

const revealObserver = new IntersectionObserver((entries, observer) => {
  entries.forEach((entry) => {
    if (!entry.isIntersecting) return;
    entry.target.classList.add('visible');
    observer.unobserve(entry.target);
  });
}, { threshold: 0.12 });

document.querySelectorAll('.reveal').forEach((element) => revealObserver.observe(element));

const routeData = {
  coast: {
    kicker: 'BLUE ROUTE',
    title: '国道345号・海沿いルート',
    summary: '日本海を眺めながら、村上駅周辺から笹川流れを目指す海沿いのルートです。',
    points: ['村上駅周辺', '笹川流れ'],
    label: 'このルートの楽しみ',
    note: '海岸線の景色、奇岩、日本海の潮風を感じるライド。'
  },
  city: {
    kicker: 'RED ROUTE',
    title: '国道7号・まちなか＆山側ルート',
    summary: '村上駅周辺から城下町と道の駅を巡り、吉祥清水へ向かう立ち寄りを楽しむルートです。',
    points: ['村上駅周辺', '村上城跡 → 道の駅朝日 → 吉祥清水'],
    label: 'このルートの楽しみ',
    note: '城下町の景観、地域の食、道の駅、清水スポット。'
  },
  mountain: {
    kicker: 'GREEN ROUTE',
    title: '県道205号・山側ルート',
    summary: '村上駅周辺から山あいへ入り、清水や季節の景観を巡る自然豊かなルートです。',
    points: ['村上駅周辺', '鰈山清水 → 中継しだれ桜'],
    label: 'このルートの楽しみ',
    note: '緑の中を走る爽快感、山あいの清水、季節の花。'
  },
  seasonal: {
    kicker: 'YELLOW ROUTE',
    title: '朝日スーパーライン・季節限定ルート',
    summary: '山間部のダイナミックな景色を走る、通行可能な時期だけ楽しめる季節限定ルートです。',
    points: ['村上駅周辺', '朝日スーパーライン'],
    label: '走行前の確認',
    note: '季節や道路状況によって通行できない場合があります。最新情報をご確認ください。'
  }
};

const routeDetail = document.querySelector('#route-detail');
const tabs = Array.from(document.querySelectorAll('.route-tab'));
const routeKeys = tabs.map((tab) => tab.dataset.route);
const interactiveMap = document.querySelector('#interactive-map');
const mapRouteOverlays = Array.from(document.querySelectorAll('.map-route-overlay'));
const mapActiveRouteName = document.querySelector('#map-active-route-name');

const ROUTE_SWITCH_INTERVAL = 5000;
const ROUTE_UNLOCK_IDLE_TIME = 2 * 60 * 1000;

let currentRouteIndex = 0;
let routeTimer = null;
let routeUnlockTimer = null;
let isRouteLocked = false;

function renderRoute(routeKey) {
  const route = routeData[routeKey];

  routeDetail.querySelector('.route-kicker').textContent = route.kicker;
  routeDetail.querySelector('h3').textContent = route.title;
  routeDetail.querySelector('.route-summary').textContent = route.summary;

  const pointCards = routeDetail.querySelectorAll('.route-points div strong');
  pointCards[0].textContent = route.points[0];
  pointCards[1].textContent = route.points[1];

  routeDetail.querySelector('.route-note strong').textContent = route.label;
  routeDetail.querySelector('.route-note p').textContent = route.note;
}

function activateRoute(routeKey) {
  currentRouteIndex = routeKeys.indexOf(routeKey);

  tabs.forEach((tab) => {
    const active = tab.dataset.route === routeKey;
    tab.classList.toggle('active', active);
    tab.setAttribute('aria-selected', String(active));
  });

  mapRouteOverlays.forEach((overlay) => {
    overlay.classList.toggle('active', overlay.dataset.mapRoute === routeKey);
  });

  interactiveMap.dataset.activeRoute = routeKey;
  mapActiveRouteName.textContent = routeData[routeKey].title;

  renderRoute(routeKey);
}

function clearRouteTimer() {
  if (routeTimer !== null) {
    window.clearInterval(routeTimer);
    routeTimer = null;
  }
}

function clearRouteUnlockTimer() {
  if (routeUnlockTimer !== null) {
    window.clearTimeout(routeUnlockTimer);
    routeUnlockTimer = null;
  }
}

function startRouteSlideshow() {
  clearRouteTimer();

  routeTimer = window.setInterval(() => {
    if (isRouteLocked) return;

    currentRouteIndex = (currentRouteIndex + 1) % routeKeys.length;
    activateRoute(routeKeys[currentRouteIndex]);
  }, ROUTE_SWITCH_INTERVAL);
}

function resumeRouteSlideshow() {
  isRouteLocked = false;
  clearRouteUnlockTimer();
  startRouteSlideshow();
}

function scheduleRouteResume() {
  if (!isRouteLocked) return;

  clearRouteUnlockTimer();
  routeUnlockTimer = window.setTimeout(() => {
    resumeRouteSlideshow();
  }, ROUTE_UNLOCK_IDLE_TIME);
}

function lockRoute(routeKey) {
  isRouteLocked = true;
  clearRouteTimer();
  activateRoute(routeKey);
  scheduleRouteResume();
}

tabs.forEach((tab) => {
  tab.addEventListener('click', () => {
    lockRoute(tab.dataset.route);
  });
});

const activityEvents = ['pointerdown', 'touchstart', 'keydown', 'scroll'];

activityEvents.forEach((eventName) => {
  window.addEventListener(
    eventName,
    () => {
      if (isRouteLocked) {
        scheduleRouteResume();
      }
    },
    { passive: true }
  );
});

startRouteSlideshow();
