/* __V3D_TEMPLATE__ - template-based file; delete this line to prevent this file from being updated */

'use strict';

window.addEventListener('load', e => {
    createApp({
        containerId: 'canvas-container',
        sceneURL: '/models/wheelchair.glb',
    });
});

// ============ STATE ============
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

let app, modelParts = {}, modelRoot = null;

// ============ INIT ============
async function createApp({ containerId, sceneURL }) {

    app = new v3d.App(containerId, {
        antialias: true,
        alpha: true,
        preserveDrawingBuffer: true,
    });

    // -------- Quality Settings --------
    app.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    app.renderer.toneMapping = v3d.ACESFilmicToneMapping;
    app.renderer.toneMappingExposure = 1.05;
    app.renderer.outputColorSpace = v3d.SRGBColorSpace;
    app.renderer.useLegacyLights = false;
    app.renderer.physicallyCorrectLights = true;

    // Shadows
    app.renderer.shadowMap.enabled = true;
    app.renderer.shadowMap.type = v3d.PCFSoftShadowMap;

    // -------- Lighting --------
    _setupLighting(app.scene);

    // -------- Load Model --------
    const hud = document.getElementById('loading-screen');

    app.loadScene(sceneURL, () => {
        app.enableControls();
        app.camera.position.set(2.5, 1.8, 3.5);
        app.controls.target.set(0, 0.6, 0);
        app.controls.update(0);
        app.controls.autoRotate = document.getElementById('btn-autorotate').classList.contains('active');

        hud.classList.add('fade-out');
        hud.addEventListener('transitionend', () => {
            hud.classList.add('hidden');
        }, { once: true });
        document.getElementById('app').classList.remove('hidden');
        _onResize();

        app.run();

        _processModel(app.scene);
        _applyAllColors();
        _updateSummary();
    }, (pct) => {
        document.getElementById('loading-bar').style.width = pct + '%';
        document.getElementById('loading-percent').textContent = pct + '%';
    });

    // -------- UI --------
    _setupUI();

    // -------- Resize --------
    window.addEventListener('resize', _onResize);
}

// ============ LIGHTING ============
function _setupLighting(scene) {
    // Ambient
    scene.add(new v3d.AmbientLight(0xffffff, 0.3));

    // Key light (warm, strong shadow)
    const key = new v3d.DirectionalLight(0xfff5e6, 1.5);
    key.position.set(5, 8, 5);
    key.castShadow = true;
    key.shadow.mapSize.set(4096, 4096);
    key.shadow.camera.near = 0.5;
    key.shadow.camera.far = 50;
    key.shadow.camera.left = -6;
    key.shadow.camera.right = 6;
    key.shadow.camera.top = 6;
    key.shadow.camera.bottom = -6;
    key.shadow.bias = -0.0003;
    key.shadow.normalBias = 0.02;
    scene.add(key);

    // Fill (cool)
    const fill = new v3d.DirectionalLight(0x9ACDDF, 0.5);
    fill.position.set(-4, 4, -3);
    scene.add(fill);

    // Rim (teal accent)
    const rim = new v3d.DirectionalLight(0x3D93A3, 0.5);
    rim.position.set(0, 4, -6);
    scene.add(rim);

    // Bounce
    const bounce = new v3d.DirectionalLight(0xFFE4C4, 0.3);
    bounce.position.set(0, -1, 0);
    scene.add(bounce);

    // Hemisphere
    scene.add(new v3d.HemisphereLight(0xffffff, 0xDFE8EC, 0.4));
}

// ============ MODEL PROCESSING ============
function _processModel(scene) {
    modelRoot = scene;
    modelParts = {};

    scene.traverse((child) => {
        if (!(child.isMesh)) return;

        child.visible = true;
        child.castShadow = true;
        child.receiveShadow = true;
        child.frustumCulled = false;

        // Compute normals if missing
        if (child.geometry) {
            if (!child.geometry.attributes.normal) {
                child.geometry.computeVertexNormals();
                child.geometry.normalizeNormals();
            }
            child.geometry.computeBoundingBox();
            child.geometry.computeBoundingSphere();
        }

        // Fix material for EEVEE-style rendering
        if (child.material) {
            child.material.side = v3d.DoubleSide;
            if (!child.material.normalMap) {
                child.material.flatShading = true;
            }
            child.material.metalness = Math.max(0.0, child.material.metalness || 0);
            child.material.roughness = Math.min(1.0, Math.max(0.05, child.material.roughness || 0.75));
            child.material.envMapIntensity = 1.0;
            child.material.needsUpdate = true;
        }

        // Store original scale per axis (handles mirrored meshes)
        child.userData.originalScale = { x: child.scale.x, y: child.scale.y, z: child.scale.z };

        _categorisePart(child, child.name.toLowerCase());
    });

    console.log('Model parts:', Object.keys(modelParts));
}

function _categorisePart(mesh, name) {
    const categories = [
        { key: 'frame', patterns: ['frame', 'body', 'chassis', 'structure', 'tube', 'pipe', 'bar', 'rod', 'metal'] },
        { key: 'seat', patterns: ['seat', 'cushion', 'pad', 'sit', 'fabric', 'upholstery', 'sitz'] },
        { key: 'backrest', patterns: ['back', 'backrest', 'support', 'lumbar', 'rueck'] },
        { key: 'wheel', patterns: ['wheel', 'tire', 'tyre', 'rad'] },
        { key: 'rim', patterns: ['rim', 'hub', 'spoke', 'felge'] },
        { key: 'armrest', patterns: ['arm', 'armrest', 'handle', 'griff'] },
        { key: 'footrest', patterns: ['foot', 'footrest', 'leg', 'pedal', 'fuss'] },
        { key: 'caster', patterns: ['caster', 'castor', 'front_wheel', 'small_wheel', 'rolle'] },
    ];

    for (const cat of categories) {
        for (const p of cat.patterns) {
            if (name.includes(p)) {
                if (!modelParts[cat.key]) modelParts[cat.key] = [];
                modelParts[cat.key].push(mesh);
                mesh.userData.category = cat.key;
                return;
            }
        }
    }

    if (!modelParts['other']) modelParts['other'] = [];
    modelParts['other'].push(mesh);
    mesh.userData.category = 'other';
}

// ============ COLOR / MATERIAL ============
function _setPartColor(category, color, materialType) {
    const parts = modelParts[category];
    if (!parts) return;

    parts.forEach((mesh) => {
        if (!mesh.material) return;
        mesh.material.color = new v3d.Color(color);

        switch (materialType) {
            case 'metallic':
                mesh.material.metalness = 0.8;
                mesh.material.roughness = 0.15;
                break;
            case 'glossy':
                mesh.material.metalness = 0.4;
                mesh.material.roughness = 0.08;
                break;
            default: // matte
                mesh.material.metalness = 0.05;
                mesh.material.roughness = 0.75;
                break;
        }
        mesh.material.needsUpdate = true;
    });
}

function _applyAllColors() {
    ['frame', 'armrest', 'footrest', 'other'].forEach(cat =>
        _setPartColor(cat, state.frameColor, state.materialType));
    ['seat', 'backrest'].forEach(cat =>
        _setPartColor(cat, state.seatColor, 'matte'));
    _setPartColor('rim', state.rimColor, 'metallic');
    _setPartColor('wheel', '#1A1A1A', 'matte');
    _setPartColor('caster', state.frameColor, state.materialType);
}

// ============ WHEEL SCALE ============
function _setWheelScale(factor) {
    const wheels = [...(modelParts['wheel'] || []), ...(modelParts['rim'] || [])];
    wheels.forEach((mesh) => {
        const o = mesh.userData.originalScale;
        if (o) {
            mesh.scale.set(o.x * factor, o.y * factor, o.z * factor);
        } else {
            mesh.scale.setScalar(factor);
        }
    });
}

// ============ TEXT DECAL ============
function _createTextTexture(text, fontFamily, fontSize, color) {
    const dpr = Math.min(window.devicePixelRatio, 2);
    const w = 1024, h = 256;
    const c = document.createElement('canvas');
    c.width = w * dpr;
    c.height = h * dpr;
    const ctx = c.getContext('2d');
    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, w, h);

    if (text && text.trim()) {
        // Semi-transparent background pill
        ctx.fillStyle = 'rgba(0,0,0,0.5)';
        const pad = 16;
        ctx.font = `bold ${fontSize}px "${fontFamily}"`;
        const m = ctx.measureText(text.trim());
        const pw = m.width + pad * 2;
        const px = (w - pw) / 2;
        const ph = fontSize * 1.5;
        const py = (h - ph) / 2;
        ctx.beginPath();
        ctx.roundRect(px, py, pw, ph, 8);
        ctx.fill();

        ctx.save();
        ctx.fillStyle = color;
        ctx.font = `bold ${fontSize}px "${fontFamily}"`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(text.trim(), w / 2, h / 2 + 2);
        ctx.restore();
    }

    const tex = new v3d.CanvasTexture(c);
    tex.needsUpdate = true;
    tex.wrapS = v3d.ClampToEdgeWrapping;
    tex.wrapT = v3d.ClampToEdgeWrapping;
    tex.minFilter = v3d.LinearMipmapLinearFilter;
    tex.magFilter = v3d.LinearFilter;
    return tex;
}

function _applyTextDecal(text, fontFamily, fontSize, color, part) {
    let targets = modelParts[part || 'backrest'];
    if (!targets || targets.length === 0) targets = modelParts['seat'];
    if (!targets || targets.length === 0) return;

    targets.forEach((mesh) => {
        if (!mesh.material) return;
        // Clone material to avoid shared state
        mesh.material = mesh.material.clone();

        if (text && text.trim()) {
            const cleanText = text.trim().substring(0, 20);
            mesh.material.map = _createTextTexture(cleanText, fontFamily, fontSize, color);
        } else {
            mesh.material.map = null;
        }
        mesh.material.needsUpdate = true;
    });
}

// ============ SCREENSHOT ============
function _takeScreenshot() {
    app.renderer.render(app.scene, app.camera);
    try {
        return app.renderer.domElement.toDataURL('image/png');
    } catch (e) {
        console.error('Screenshot error:', e);
        return null;
    }
}

// ============ RESIZE ============
function _onResize() {
    const c = document.getElementById('canvas-container');
    const w = c.clientWidth, h = c.clientHeight;
    if (w === 0 || h === 0) return;
    app.camera.aspect = w / h;
    app.camera.updateProjectionMatrix();
    app.renderer.setSize(w, h, false);
}

// ============ UI ============
function _setupUI() {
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
    _setupColorGroup('frame-colors', (color) => {
        state.frameColor = color;
        _applyAllColors();
        _updateSummary();
    });

    // Custom frame color
    document.getElementById('frame-custom-color').addEventListener('input', (e) => {
        state.frameColor = e.target.value;
        document.querySelectorAll('#frame-colors .color-swatch').forEach(s => s.classList.remove('active'));
        _applyAllColors();
        _updateSummary();
    });

    // Seat colors
    _setupColorGroup('seat-colors', (color) => {
        state.seatColor = color;
        _applyAllColors();
        _updateSummary();
    });

    // Rim colors
    _setupColorGroup('rim-colors', (color) => {
        state.rimColor = color;
        _setPartColor('rim', state.rimColor, 'metallic');
        _updateSummary();
    });

    // Material type
    document.querySelectorAll('#material-type .material-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('#material-type .material-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            state.materialType = btn.dataset.material;
            _applyAllColors();
            _updateSummary();
        });
    });

    // Text input
    document.getElementById('custom-text-input').addEventListener('input', (e) => {
        state.customText = e.target.value;
        _applyTextDecal(state.customText, state.textFont, state.textSize, state.textColor,
            document.getElementById('text-position').value);
        _updateSummary();
    });

    // Text position
    document.getElementById('text-position').addEventListener('change', (e) => {
        _applyTextDecal(state.customText, state.textFont, state.textSize, state.textColor, e.target.value);
        _updateSummary();
    });

    // Font select
    document.querySelectorAll('#font-select .font-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('#font-select .font-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            state.textFont = btn.dataset.font;
            _applyTextDecal(state.customText, state.textFont, state.textSize, state.textColor,
                document.getElementById('text-position').value);
        });
    });

    // Text color
    _setupColorGroup('text-colors', (color) => {
        state.textColor = color;
        _applyTextDecal(state.customText, state.textFont, state.textSize, state.textColor,
            document.getElementById('text-position').value);
    });

    // Text size slider
    document.getElementById('text-size').addEventListener('input', (e) => {
        state.textSize = parseInt(e.target.value);
        _applyTextDecal(state.customText, state.textFont, state.textSize, state.textColor,
            document.getElementById('text-position').value);
    });

    // Wheel size
    document.querySelectorAll('#wheel-size .wheel-size-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('#wheel-size .wheel-size-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            state.wheelSize = btn.dataset.size;
            _setWheelScale(wheelScales[state.wheelSize]);
            _updateSummary();
        });
    });

    // Wheel type
    document.querySelectorAll('#wheel-type .wheel-type-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('#wheel-type .wheel-type-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            state.wheelType = btn.dataset.type;
            _updateSummary();
        });
    });

    // Auto rotate
    document.getElementById('btn-autorotate').addEventListener('click', (e) => {
        const btn = e.currentTarget;
        btn.classList.toggle('active');
        app.controls.autoRotate = btn.classList.contains('active');
    });

    // Screenshot
    document.getElementById('btn-screenshot').addEventListener('click', () => {
        const data = _takeScreenshot();
        if (!data) {
            console.warn('Screenshot capture failed.');
            return;
        }
        const link = document.createElement('a');
        link.download = 'tayamed-sandalye-konfigurasyonu.png';
        link.href = data;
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
        state.textColor = '#FFFFFF';
        state.textFont = 'Inter';
        state.textSize = 24;

        document.getElementById('custom-text-input').value = '';
        document.getElementById('frame-custom-color').value = '#3D93A3';
        document.getElementById('text-position').value = 'backrest';

        resetSwatches('frame-colors', '#2C2C2C');
        resetSwatches('seat-colors', '#1A1A1A');
        resetSwatches('rim-colors', '#C0C0C0');
        resetSwatches('text-colors', '#FFFFFF');

        document.querySelectorAll('#material-type .material-btn').forEach(b =>
            b.classList.toggle('active', b.dataset.material === 'matte'));
        document.querySelectorAll('#wheel-size .wheel-size-btn').forEach(b =>
            b.classList.toggle('active', b.dataset.size === 'medium'));
        document.querySelectorAll('#wheel-type .wheel-type-btn').forEach(b =>
            b.classList.toggle('active', b.dataset.type === 'standard'));

        _applyAllColors();
        _setWheelScale(1.0);
        _applyTextDecal('', state.textFont, state.textSize, state.textColor, 'backrest');
        _updateSummary();
    });

    // Request quote
    document.getElementById('btn-request-quote').addEventListener('click', () => {
        alert('Bu bir demo yapılandırıcidır.\n\nGerçek ürün ve fiyat bilgisi için Tayamed ile iletişime geçin.\ninfo@tayamed.com');
    });
}

// ============ HELPERS ============
function _setupColorGroup(containerId, onChange) {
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

function _updateSummary() {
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

    const sumTextPos = document.getElementById('sum-text-pos');
    if (sumTextPos) {
        const pos = document.getElementById('text-position');
        sumTextPos.textContent = pos ? (pos.value === 'backrest' ? 'Sırt Desteği' : 'Oturma Yüzeyi') : 'Sırt Desteği';
    }
}

// Expose for external/console debugging
window._tayamed = {
    getState: () => state,
    getParts: () => modelParts,
    setPartColor: _setPartColor,
    applyTextDecal: _applyTextDecal,
};
