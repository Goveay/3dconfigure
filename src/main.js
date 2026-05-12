import { SceneManager } from './scene/SceneManager.js';
import './style.css';

// ---- State ----
const state = {
  frameColor: '#2C2C2C',
  seatColor: '#1A1A1A',
  rimColor: '#C0C0C0',
  materialType: 'matte',
  customText: '',
  textFont: 'Inter',
  textColor: '#FFFFFF',
  textSize: 24,
  wheelSize: 'medium',
  wheelType: 'standard',
};

const wheelScales = { small: 0.85, medium: 1.0, large: 1.15 };
const colorNames = {
  '#2C2C2C': 'Mat Siyah', '#C0C0C0': 'Gümüş', '#3D93A3': 'Tayamed Teal',
  '#1B4D7A': 'Koyu Mavi', '#8B1A1A': 'Bordo', '#D4A843': 'Altın',
  '#2D5A3D': 'Orman Yeşili', '#F5F5F5': 'Beyaz', '#1A1A1A': 'Siyah',
  '#6F6F6E': 'Gri', '#2D2D2D': 'Antrasit', '#FFFFFF': 'Beyaz',
};
const materialNames = { matte: 'Mat', metallic: 'Metalik', glossy: 'Parlak' };
const wheelSizeNames = { small: '22" (Küçük)', medium: '24" (Orta)', large: '26" (Büyük)' };
const wheelTypeNames = { standard: 'Standart', sport: 'Spor', offroad: 'Off-Road' };

let sceneManager;

// ---- Init ----
async function init() {
  const canvas = document.getElementById('three-canvas');
  sceneManager = new SceneManager(canvas);

  // Load model
  try {
    const parts = await sceneManager.loadModel('/models/wheelchair.glb', (pct) => {
      document.getElementById('loading-bar').style.width = pct + '%';
      document.getElementById('loading-percent').textContent = pct + '%';
    });

    // Force 100%
    document.getElementById('loading-bar').style.width = '100%';
    document.getElementById('loading-percent').textContent = '100%';

    // Announce discovered parts in console
    console.log('Discovered categories:', Object.keys(parts));
    for (const [cat, meshes] of Object.entries(parts)) {
      console.log(`  ${cat}: ${meshes.map(m => m.name).join(', ')}`);
    }

    // Apply initial colors
    applyAllColors();

    // Hide loading, show app
    const loadingScreen = document.getElementById('loading-screen');
    loadingScreen.classList.add('fade-out');
    loadingScreen.addEventListener('transitionend', () => {
      loadingScreen.classList.add('hidden');
    }, { once: true });

    document.getElementById('app').classList.remove('hidden');

    // Canvas is now visible — resize to actual dimensions
    sceneManager._onResize();

  } catch (err) {
    console.error('Model loading failed:', err);
    document.querySelector('.loading-tagline').textContent = 'Model yüklenemedi. Lütfen sayfayı yenileyin.';
  }

  setupUI();
}

// ---- Apply Colors ----
function applyAllColors() {
  // Apply frame color to frame + armrest + footrest + other
  ['frame', 'armrest', 'footrest', 'other'].forEach(cat => {
    sceneManager.setPartColor(cat, state.frameColor, state.materialType);
  });
  // Seat + backrest
  ['seat', 'backrest'].forEach(cat => {
    sceneManager.setPartColor(cat, state.seatColor, 'matte');
  });
  // Rims
  sceneManager.setPartColor('rim', state.rimColor, 'metallic');
  // Wheel tires stay dark
  sceneManager.setPartColor('wheel', '#1A1A1A', 'matte');
  // Casters
  sceneManager.setPartColor('caster', state.frameColor, state.materialType);
}

// ---- UI Setup ----
function setupUI() {
  // Tab switching
  document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
      document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
      btn.classList.add('active');
      document.getElementById('tab-' + btn.dataset.tab).classList.add('active');
    });
  });

  // Frame colors
  setupColorGroup('frame-colors', (color) => {
    state.frameColor = color;
    applyAllColors();
    updateSummary();
  });

  // Custom frame color
  document.getElementById('frame-custom-color').addEventListener('input', (e) => {
    state.frameColor = e.target.value;
    // Deselect swatches
    document.querySelectorAll('#frame-colors .color-swatch').forEach(s => s.classList.remove('active'));
    applyAllColors();
    updateSummary();
  });

  // Seat colors
  setupColorGroup('seat-colors', (color) => {
    state.seatColor = color;
    applyAllColors();
    updateSummary();
  });

  // Rim colors
  setupColorGroup('rim-colors', (color) => {
    state.rimColor = color;
    sceneManager.setPartColor('rim', state.rimColor, 'metallic');
    updateSummary();
  });

  // Material type
  document.querySelectorAll('#material-type .material-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('#material-type .material-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      state.materialType = btn.dataset.material;
      applyAllColors();
      updateSummary();
    });
  });

  // Text input
  document.getElementById('custom-text-input').addEventListener('input', (e) => {
    state.customText = e.target.value;
    sceneManager.applyTextDecal(state.customText, {
      fontFamily: state.textFont,
      fontSize: state.textSize,
      color: state.textColor,
    });
    updateSummary();
  });

  // Font select
  document.querySelectorAll('#font-select .font-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('#font-select .font-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      state.textFont = btn.dataset.font;
      sceneManager.applyTextDecal(state.customText, {
        fontFamily: state.textFont,
        fontSize: state.textSize,
        color: state.textColor,
      });
    });
  });

  // Text color
  setupColorGroup('text-colors', (color) => {
    state.textColor = color;
    sceneManager.applyTextDecal(state.customText, {
      fontFamily: state.textFont,
      fontSize: state.textSize,
      color: state.textColor,
    });
  });

  // Text size slider
  document.getElementById('text-size').addEventListener('input', (e) => {
    state.textSize = parseInt(e.target.value);
    sceneManager.applyTextDecal(state.customText, {
      fontFamily: state.textFont,
      fontSize: state.textSize,
      color: state.textColor,
    });
  });

  // Wheel size
  document.querySelectorAll('#wheel-size .wheel-size-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('#wheel-size .wheel-size-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      state.wheelSize = btn.dataset.size;
      sceneManager.setWheelScale(wheelScales[state.wheelSize]);
      updateSummary();
    });
  });

  // Wheel type
  document.querySelectorAll('#wheel-type .wheel-type-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('#wheel-type .wheel-type-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      state.wheelType = btn.dataset.type;
      updateSummary();
    });
  });

  // Auto rotate toggle
  document.getElementById('btn-autorotate').addEventListener('click', (e) => {
    const btn = e.currentTarget;
    btn.classList.toggle('active');
    sceneManager.setAutoRotate(btn.classList.contains('active'));
  });

  // Screenshot
  document.getElementById('btn-screenshot').addEventListener('click', () => {
    const dataUrl = sceneManager.takeScreenshot();
    if (!dataUrl) {
      console.warn('Screenshot capture returned empty.');
      return;
    }
    const link = document.createElement('a');
    link.download = 'tayamed-wheelchair-config.png';
    link.href = dataUrl;
    link.click();
  });

  // Reset
  document.getElementById('btn-reset').addEventListener('click', () => {
    state.frameColor = '#2C2C2C';
    state.seatColor = '#1A1A1A';
    state.rimColor = '#C0C0C0';
    state.materialType = 'matte';
    state.customText = '';
    state.wheelSize = 'medium';
    state.wheelType = 'standard';

    // Reset UI
    resetSwatches('frame-colors', '#2C2C2C');
    resetSwatches('seat-colors', '#1A1A1A');
    resetSwatches('rim-colors', '#C0C0C0');
    document.querySelectorAll('#material-type .material-btn').forEach(b => {
      b.classList.toggle('active', b.dataset.material === 'matte');
    });
    document.querySelectorAll('#wheel-size .wheel-size-btn').forEach(b => {
      b.classList.toggle('active', b.dataset.size === 'medium');
    });
    document.querySelectorAll('#wheel-type .wheel-type-btn').forEach(b => {
      b.classList.toggle('active', b.dataset.type === 'standard');
    });
    document.getElementById('custom-text-input').value = '';
    document.getElementById('frame-custom-color').value = '#3D93A3';

    applyAllColors();
    sceneManager.setWheelScale(1.0);
    sceneManager.applyTextDecal('');
    updateSummary();
  });

  // Request quote
  document.getElementById('btn-request-quote').addEventListener('click', () => {
    alert('Bu bir demo yapılandırıcıdır.\n\nGerçek ürün için Tayamed ile iletişime geçin.\ninfo@tayamed.com');
  });
}

function setupColorGroup(containerId, onChange) {
  const container = document.getElementById(containerId);
  if (!container) return;
  container.querySelectorAll('.color-swatch').forEach(swatch => {
    swatch.addEventListener('click', () => {
      container.querySelectorAll('.color-swatch').forEach(s => s.classList.remove('active'));
      swatch.classList.add('active');
      onChange(swatch.dataset.color);
    });
  });
}

function resetSwatches(containerId, defaultColor) {
  const container = document.getElementById(containerId);
  if (!container) return;
  container.querySelectorAll('.color-swatch').forEach(s => {
    s.classList.toggle('active', s.dataset.color === defaultColor);
  });
}

function updateSummary() {
  const setDot = (id, color, text) => {
    const el = document.getElementById(id);
    if (el) el.innerHTML = `<span class="summary-dot" style="background:${color}"></span>${text}`;
  };
  setDot('sum-frame', state.frameColor, colorNames[state.frameColor] || state.frameColor);
  setDot('sum-seat', state.seatColor, colorNames[state.seatColor] || state.seatColor);
  setDot('sum-rim', state.rimColor, colorNames[state.rimColor] || state.rimColor);

  const sumMat = document.getElementById('sum-material');
  if (sumMat) sumMat.textContent = materialNames[state.materialType];

  const sumWS = document.getElementById('sum-wheel-size');
  if (sumWS) sumWS.textContent = wheelSizeNames[state.wheelSize];

  const sumWT = document.getElementById('sum-wheel-type');
  if (sumWT) sumWT.textContent = wheelTypeNames[state.wheelType];

  const sumText = document.getElementById('sum-text');
  if (sumText) sumText.textContent = state.customText || '—';
}

// ---- Start ----
init();
