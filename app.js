/* ══════════════════════════════════════════════════
   NEMESSIS — APP.JS
   Full game store interactions
══════════════════════════════════════════════════ */

// ══ DATA ══
const GAMES = [
  { id: 1, title: 'Eclipse Protocol', platform: 'PC', category: 'acao', price: 104.93, originalPrice: 149.90, discount: 30, badge: 'DESTAQUE', emoji: '⚡', color: '#0a1628' },
  { id: 2, title: 'Brick Gene Protocol', platform: 'PC', category: 'acao', price: 71.92, originalPrice: 89.90, discount: 20, badge: 'NOVO', emoji: '🧬', color: '#1a1a0a' },
  { id: 3, title: 'Silvanéria: Eco das Sombras', platform: 'PC', category: 'indie', price: 29.94, originalPrice: 49.90, discount: 40, badge: 'INDIE', emoji: '🌑', color: '#0f0a18' },
  { id: 4, title: 'Hytélia: Realms Awaken', platform: 'PC', category: 'rpg', price: 59.90, originalPrice: 79.90, discount: 25, badge: null, emoji: '🌍', color: '#0a180a' },
  { id: 5, title: 'Neon Abyss II', platform: 'PC', category: 'acao', price: 44.90, originalPrice: 59.90, discount: 25, badge: null, emoji: '🔮', color: '#12001a' },
  { id: 6, title: 'Cyber Remnants', platform: 'PlayStation', category: 'rpg', price: 199.90, originalPrice: 249.90, discount: 20, badge: 'PS5', emoji: '🤖', color: '#001428' },
  { id: 7, title: 'StarForge Chronicles', platform: 'Xbox', category: 'estrategia', price: 89.90, originalPrice: 109.90, discount: 18, badge: null, emoji: '🚀', color: '#001a06' },
  { id: 8, title: 'Hollow Kingdom', platform: 'PC', category: 'indie', price: 19.90, originalPrice: 34.90, discount: 43, badge: 'OFERTA', emoji: '👑', color: '#1a0a00' },
  { id: 9, title: 'Wrath of Kael', platform: 'PC', category: 'rpg', price: 79.90, originalPrice: 99.90, discount: 20, badge: null, emoji: '⚔️', color: '#1a0000' },
  { id: 10, title: 'Dusk Runner', platform: 'Mobile', category: 'acao', price: 14.90, originalPrice: 19.90, discount: 25, badge: null, emoji: '🏃', color: '#0a0818' },
  { id: 11, title: 'Pixel Dungeon X', platform: 'Nintendo', category: 'indie', price: 39.90, originalPrice: 49.90, discount: 20, badge: null, emoji: '🎮', color: '#1a0a0a' },
  { id: 12, title: 'Deep Ocean Protocol', platform: 'PC', category: 'aventura', price: 54.90, originalPrice: 69.90, discount: 21, badge: null, emoji: '🌊', color: '#000f1a' },
  { id: 13, title: 'Iron Citadel', platform: 'PC', category: 'estrategia', price: 49.90, originalPrice: 69.90, discount: 28, badge: null, emoji: '🏰', color: '#0a0a0a' },
  { id: 14, title: 'Quantum Rift', platform: 'PlayStation', category: 'acao', price: 159.90, originalPrice: 199.90, discount: 20, badge: null, emoji: '⚛️', color: '#0e001a' },
  { id: 15, title: 'Forest Wanderer', platform: 'PC', category: 'aventura', price: 24.90, originalPrice: 34.90, discount: 28, badge: 'FAVORITO', emoji: '🌲', color: '#001a00' },
  { id: 16, title: 'Apex Survival', platform: 'PC', category: 'acao', price: 69.90, originalPrice: 89.90, discount: 22, badge: null, emoji: '🔥', color: '#1a0500' },
];

const OFFERS = GAMES.filter(g => g.discount >= 25).slice(0, 8);

// ══ STATE ══
let cart = JSON.parse(localStorage.getItem('nemessis_cart') || '[]');
let currentSlide = 0;
let slideTimer;
let catalogPage = 1;
let activeFilter = 'all';
const PAGE_SIZE = 8;

// ══ INIT ══
document.addEventListener('DOMContentLoaded', () => {
  renderOffers();
  renderCatalog();
  updateCartUI();
  startCountdown();
  startHeroAuto();
  bindEvents();
  bindPlatformFilter();
  bindGiftCardValues();
  bindSearchInput();
});

// ══ RENDER GAME CARD ══
function makeCard(game) {
  const card = document.createElement('div');
  card.className = 'game-card';
  card.dataset.category = game.category;
  card.innerHTML = `
    ${game.badge ? `<div class="game-badge ${game.badge === 'NOVO' ? 'new' : game.badge === 'DESTAQUE' ? 'deal' : ''}">${game.badge}</div>` : ''}
    <div class="game-card-img-placeholder" style="background: linear-gradient(135deg, ${game.color} 0%, #0a0a1e 100%);">
      <span style="font-size:40px">${game.emoji}</span>
    </div>
    <div class="game-card-body">
      <div class="game-card-platform">${game.platform}</div>
      <div class="game-card-title">${game.title}</div>
      <div class="game-card-price-row">
        <div class="game-card-prices">
          <span class="game-original">R$ ${game.originalPrice.toFixed(2).replace('.',',')}</span>
          <span class="game-price">R$ ${game.price.toFixed(2).replace('.',',')}</span>
        </div>
        <span class="game-discount">-${game.discount}%</span>
      </div>
    </div>
    <button class="game-card-add" title="Adicionar ao carrinho">+</button>
  `;
  card.querySelector('.game-card-add').addEventListener('click', (e) => {
    e.stopPropagation();
    addToCart(game);
  });
  card.addEventListener('click', () => addToCart(game));
  return card;
}

function renderOffers() {
  const grid = document.getElementById('offersGrid');
  grid.innerHTML = '';
  OFFERS.forEach(g => grid.appendChild(makeCard(g)));
}

function renderCatalog(reset = false) {
  const grid = document.getElementById('catalogGrid');
  if (reset) { grid.innerHTML = ''; catalogPage = 1; }
  const filtered = activeFilter === 'all' ? GAMES : GAMES.filter(g => g.category === activeFilter);
  const slice = filtered.slice((catalogPage - 1) * PAGE_SIZE, catalogPage * PAGE_SIZE);
  slice.forEach(g => grid.appendChild(makeCard(g)));
  document.getElementById('loadMore').style.display =
    catalogPage * PAGE_SIZE >= filtered.length ? 'none' : 'block';
}

// ══ CART ══
function addToCart(game) {
  const existing = cart.find(i => i.id === game.id);
  if (existing) {
    showToast(`"${game.title}" já está no carrinho`);
    return;
  }
  cart.push({ id: game.id, name: game.title, price: game.price, emoji: game.emoji || '🎮' });
  saveCart();
  updateCartUI();
  showToast(`✓ "${game.title}" adicionado ao carrinho`);
}

function removeFromCart(id) {
  cart = cart.filter(i => i.id !== id);
  saveCart();
  updateCartUI();
}

function saveCart() {
  localStorage.setItem('nemessis_cart', JSON.stringify(cart));
}

function updateCartUI() {
  const badge = document.getElementById('cartBadge');
  badge.textContent = cart.length;
  badge.style.display = cart.length === 0 ? 'none' : 'flex';

  const itemsEl = document.getElementById('cartItems');
  const footerEl = document.getElementById('cartFooter');

  if (cart.length === 0) {
    itemsEl.innerHTML = '<div class="cart-empty">Seu carrinho está vazio 🎮</div>';
    footerEl.style.display = 'none';
    return;
  }

  itemsEl.innerHTML = cart.map(item => `
    <div class="cart-item">
      <div style="width:56px;height:40px;background:var(--bg-mid);border-radius:6px;display:flex;align-items:center;justify-content:center;font-size:20px;flex-shrink:0">${item.emoji || '🎮'}</div>
      <div class="cart-item-info">
        <div class="cart-item-name">${item.name}</div>
        <div class="cart-item-price">R$ ${item.price.toFixed(2).replace('.',',')}</div>
      </div>
      <button class="cart-item-remove" onclick="removeFromCart(${item.id})">✕</button>
    </div>
  `).join('');

  const total = cart.reduce((s, i) => s + i.price, 0);
  document.getElementById('cartTotal').textContent = `R$ ${total.toFixed(2).replace('.',',')}`;
  footerEl.style.display = 'flex';
}

// ══ HERO SLIDER ══
function goToSlide(n) {
  const slides = document.querySelectorAll('.hero-slide');
  const dots = document.querySelectorAll('.dot');
  slides[currentSlide].classList.remove('active');
  dots[currentSlide].classList.remove('active');
  currentSlide = (n + slides.length) % slides.length;
  slides[currentSlide].classList.add('active');
  dots[currentSlide].classList.add('active');
}
function nextSlide() { goToSlide(currentSlide + 1); }
function prevSlide() { goToSlide(currentSlide - 1); }
function startHeroAuto() {
  slideTimer = setInterval(() => nextSlide(), 5000);
}

// ══ COUNTDOWN ══
function startCountdown() {
  const end = new Date();
  end.setHours(end.getHours() + 7, end.getMinutes() + 43, end.getSeconds() + 18);
  function tick() {
    const now = new Date();
    let diff = Math.max(0, end - now);
    const h = Math.floor(diff / 3600000); diff %= 3600000;
    const m = Math.floor(diff / 60000); diff %= 60000;
    const s = Math.floor(diff / 1000);
    document.getElementById('hours').textContent = String(h).padStart(2,'0');
    document.getElementById('minutes').textContent = String(m).padStart(2,'0');
    document.getElementById('seconds').textContent = String(s).padStart(2,'0');
  }
  tick();
  setInterval(tick, 1000);
}

// ══ TOAST ══
let toastTimer;
function showToast(msg) {
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('show'), 2800);
}

// ══ SEARCH ══
function bindSearchInput() {
  const input = document.getElementById('searchInput');
  const dropdown = document.getElementById('searchDropdown');

  input.addEventListener('input', () => {
    const q = input.value.trim().toLowerCase();
    if (!q) { dropdown.classList.remove('show'); return; }
    const results = GAMES.filter(g => g.title.toLowerCase().includes(q)).slice(0, 6);
    if (!results.length) { dropdown.classList.remove('show'); return; }
    dropdown.innerHTML = results.map(g => `
      <div class="search-result-item" onclick="handleSearchClick(${g.id})">
        <span style="font-size:22px">${g.emoji}</span>
        <span>${g.title}</span>
        <span style="margin-left:auto;font-size:12px;color:var(--cyan);font-weight:700">R$ ${g.price.toFixed(2).replace('.',',')}</span>
      </div>
    `).join('');
    dropdown.classList.add('show');
  });

  document.addEventListener('click', (e) => {
    if (!e.target.closest('.search-bar')) dropdown.classList.remove('show');
  });
}

function handleSearchClick(id) {
  const g = GAMES.find(x => x.id === id);
  if (g) addToCart(g);
  document.getElementById('searchDropdown').classList.remove('show');
  document.getElementById('searchInput').value = '';
}

// ══ FILTERS ══
function bindEvents() {
  // Hamburger / side menu
  document.getElementById('hamburger').addEventListener('click', () => {
    document.getElementById('sideMenu').classList.add('open');
    document.getElementById('overlay').classList.add('show');
  });
  document.getElementById('closeMenu').addEventListener('click', closeSideMenu);
  document.getElementById('overlay').addEventListener('click', () => {
    closeSideMenu();
    closeCart();
  });

  // Cart
  document.getElementById('cartBtn').addEventListener('click', () => {
    document.getElementById('cartSidebar').classList.add('open');
    document.getElementById('overlay').classList.add('show');
  });
  document.getElementById('closeCart').addEventListener('click', closeCart);

  // Auth modal
  ['openLogin','openLogin2'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.addEventListener('click', () => {
      document.getElementById('loginModal').classList.add('show');
    });
  });
  document.getElementById('closeModal').addEventListener('click', () => {
    document.getElementById('loginModal').classList.remove('show');
  });
  document.getElementById('loginModal').addEventListener('click', (e) => {
    if (e.target === e.currentTarget) e.currentTarget.classList.remove('show');
  });

  // Auth tabs
  document.querySelectorAll('.auth-tab').forEach(tab => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('.auth-tab').forEach(t => t.classList.remove('active'));
      document.querySelectorAll('.auth-form').forEach(f => f.classList.remove('active'));
      tab.classList.add('active');
      document.getElementById(tab.dataset.tab === 'login' ? 'loginForm' : 'registerForm').classList.add('active');
    });
  });

  // Filter buttons
  document.querySelectorAll('.filter-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      activeFilter = btn.dataset.filter;
      renderCatalog(true);
    });
  });

  // Load more
  document.getElementById('loadMore').addEventListener('click', () => {
    catalogPage++;
    renderCatalog();
  });
}

function closeSideMenu() {
  document.getElementById('sideMenu').classList.remove('open');
  document.getElementById('overlay').classList.remove('show');
}
function closeCart() {
  document.getElementById('cartSidebar').classList.remove('open');
  document.getElementById('overlay').classList.remove('show');
}

// ══ PLATFORM FILTER ══
function bindPlatformFilter() {
  document.querySelectorAll('.platform-link').forEach(link => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      document.querySelectorAll('.platform-link').forEach(l => l.classList.remove('active'));
      link.classList.add('active');
      const platform = link.dataset.platform;
      // Filter catalog
      activeFilter = 'all';
      document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
      document.querySelector('.filter-btn[data-filter="all"]').classList.add('active');
      const grid = document.getElementById('catalogGrid');
      grid.innerHTML = '';
      const filtered = GAMES.filter(g => g.platform === platform);
      if (filtered.length === 0) {
        grid.innerHTML = `<div style="color:var(--text-dim);font-size:14px;grid-column:1/-1;padding:24px 0">Nenhum jogo encontrado para ${platform}</div>`;
        document.getElementById('loadMore').style.display = 'none';
        return;
      }
      filtered.forEach(g => grid.appendChild(makeCard(g)));
      document.getElementById('loadMore').style.display = 'none';
      document.getElementById('catalogo').scrollIntoView({ behavior: 'smooth' });
    });
  });
}

// ══ GIFT CARD VALUES ══
function bindGiftCardValues() {
  document.querySelectorAll('.gift-values').forEach(group => {
    group.querySelectorAll('.gift-val').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        group.querySelectorAll('.gift-val').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
      });
    });
  });
}

// ══ NAVBAR SCROLL ══
window.addEventListener('scroll', () => {
  const nav = document.getElementById('navbar');
  if (window.scrollY > 40) {
    nav.style.background = 'rgba(5,5,15,0.98)';
  } else {
    nav.style.background = 'rgba(5,5,15,0.92)';
  }
});

// expose for inline handlers
window.addToCart = addToCart;
window.removeFromCart = removeFromCart;
window.goToSlide = goToSlide;
window.nextSlide = nextSlide;
window.prevSlide = prevSlide;
window.handleSearchClick = handleSearchClick;
