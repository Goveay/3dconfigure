import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js';
import { RGBELoader } from 'three/addons/loaders/RGBELoader.js';

export class SceneManager {
  constructor(canvas) {
    this.canvas = canvas;
    this.scene = new THREE.Scene();
    this.modelParts = {};
    this.model = null;
    this.modelBounds = null;
    this.autoRotate = true;
    this._screenshotRequested = false;

    this._initRenderer();
    this.textureLoader = new THREE.TextureLoader();
    this._initCamera();
    this._initControls();
    this._initLights();
    this._initEnvironment();
    this._animate();

    // Use ResizeObserver for robust resizing
    this.resizeObserver = new ResizeObserver(() => this._onResize());
    this.resizeObserver.observe(this.canvas.parentElement);
  }

  _initRenderer() {
    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      antialias: true,
      alpha: true,
      preserveDrawingBuffer: true,
      powerPreference: 'high-performance',
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    const container = this.canvas.parentElement;
    this.renderer.setSize(container.clientWidth, container.clientHeight, false);

    // EEVEE-like quality settings
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.05;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;

    // Shadows – high-res for crisp detail
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    this.renderer.useLegacyLights = false;
    this.renderer.physicallyCorrectLights = true;
  }

  _initCamera() {
    const container = this.canvas.parentElement;
    const w = container.clientWidth || 1000;
    const h = container.clientHeight || 800;
    this.camera = new THREE.PerspectiveCamera(40, w / h, 0.1, 1000);
    this.camera.position.set(2.5, 1.8, 3.5);
  }

  _initControls() {
    this.controls = new OrbitControls(this.camera, this.canvas);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.08;
    this.controls.autoRotate = true;
    this.controls.autoRotateSpeed = 1.2;
    this.controls.minDistance = 1.2;
    this.controls.maxDistance = 10;
    this.controls.maxPolarAngle = Math.PI / 1.8;
    this.controls.target.set(0, 0.6, 0);
  }

  _initLights() {
    // Ambient – soft base
    const ambient = new THREE.AmbientLight(0xffffff, 0.35);
    this.scene.add(ambient);

    // Key light – warm directional, strong shadow
    const key = new THREE.DirectionalLight(0xfff5e6, 1.4);
    key.position.set(4, 6, 4);
    key.castShadow = true;
    key.shadow.mapSize.set(4096, 4096);
    key.shadow.camera.near = 0.1;
    key.shadow.camera.far = 30;
    key.shadow.camera.left = -4;
    key.shadow.camera.right = 4;
    key.shadow.camera.top = 4;
    key.shadow.camera.bottom = -4;
    key.shadow.bias = -0.0003;
    key.shadow.normalBias = 0.02;
    this.scene.add(key);

    // Fill light – cool blue, soft
    const fill = new THREE.DirectionalLight(0x9ACDDF, 0.45);
    fill.position.set(-4, 3, -3);
    this.scene.add(fill);

    // Rim / back light – accent teal
    const rim = new THREE.DirectionalLight(0x3D93A3, 0.5);
    rim.position.set(0, 3, -5);
    this.scene.add(rim);

    // Warm bounce from below – simulates indirect
    const bounce = new THREE.DirectionalLight(0xFFE4C4, 0.3);
    bounce.position.set(0, -1, 0);
    this.scene.add(bounce);

    // Hemisphere for gentle overall illumination
    const hemi = new THREE.HemisphereLight(0xffffff, 0xDFE8EC, 0.45);
    this.scene.add(hemi);
  }

  _initEnvironment() {
    this.scene.background = new THREE.Color(0xE8EDF1);

    // Use the same style of IBL as Verge3D scenes for richer PBR response
    const pmrem = new THREE.PMREMGenerator(this.renderer);
    pmrem.compileEquirectangularShader();
    new RGBELoader().load('/environment.hdr', (hdrTex) => {
      const envMap = pmrem.fromEquirectangular(hdrTex).texture;
      this.scene.environment = envMap;
      hdrTex.dispose();
      pmrem.dispose();
    }, undefined, (err) => {
      console.warn('Environment HDR could not be loaded:', err);
      pmrem.dispose();
    });

    // Simple ground plane
    const groundGeo = new THREE.PlaneGeometry(20, 20);
    const groundMat = new THREE.ShadowMaterial({ opacity: 0.15 });
    const ground = new THREE.Mesh(groundGeo, groundMat);
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = -0.01;
    ground.receiveShadow = true;
    this.scene.add(ground);

    // Subtle grid
    const grid = new THREE.GridHelper(10, 20, 0xCCD6DD, 0xDDE4EA);
    grid.position.y = 0;
    grid.material.opacity = 0.25;
    grid.material.transparent = true;
    this.scene.add(grid);
  }

  async loadModel(url, onProgress) {
    const loader = new GLTFLoader();

    try {
      const dracoLoader = new DRACOLoader();
      dracoLoader.setDecoderPath('https://www.gstatic.com/draco/versioned/decoders/1.5.6/');
      loader.setDRACOLoader(dracoLoader);
    } catch (e) {
      console.log('Draco not available, using standard loader');
    }

    return new Promise((resolve, reject) => {
      loader.load(
        url,
        (gltf) => {
          // Remove any existing model first
          if (this.model) {
            this.scene.remove(this.model);
            this.model.traverse((child) => {
              if (child.isMesh && child.geometry) {
                child.geometry.dispose();
              }
              if (child.material) {
                if (Array.isArray(child.material)) {
                  child.material.forEach(m => m.dispose());
                } else {
                  child.material.dispose();
                }
              }
            });
          }

          this.model = gltf.scene;
          this._processModel();
          this.scene.add(this.model);

          // Force a render frame so screenshot works
          this.renderer.render(this.scene, this.camera);

          resolve(this.modelParts);
        },
        (progress) => {
          if (progress.total > 0) {
            const pct = Math.round((progress.loaded / progress.total) * 100);
            if (onProgress) onProgress(pct);
          }
        },
        (error) => reject(error)
      );
    });
  }

  _processModel() {
    if (!this.model) return;

    const box = new THREE.Box3().setFromObject(this.model);
    const center = box.getCenter(new THREE.Vector3());
    const size = box.getSize(new THREE.Vector3());
    console.log('Model original size:', size.toArray(), 'center:', center.toArray());

    // Center the model (move to origin on x and z, ground on y)
    this.model.position.set(-center.x, -box.min.y, -center.z);

    // Uniform scale to ~2.5 units
    const maxDim = Math.max(size.x, size.y, size.z);
    if (maxDim > 0) {
      const scale = 2.5 / maxDim;
      this.model.scale.setScalar(scale);

      // Adjust position after scaling
      this.model.position.multiplyScalar(scale);
    }

    const newBox = new THREE.Box3().setFromObject(this.model);
    this.modelBounds = newBox.clone();
    this._frameModelToView();

    console.log('Final bbox:', newBox.min.toArray(), newBox.max.toArray());

    // Traverse and prepare meshes
    this.modelParts = {};
    this.model.traverse((child) => {
      if (!(child.isMesh)) return;

      // Fix geometry: compute normals if missing
      if (child.geometry) {
        if (!child.geometry.attributes.normal) {
          child.geometry.computeVertexNormals();
          child.geometry.normalizeNormals();
        }
        // Ensure buffer attributes are properly typed
        child.geometry.computeBoundingBox();
        child.geometry.computeBoundingSphere();
      }

      child.visible = true;
      child.castShadow = true;
      child.receiveShadow = true;
      child.frustumCulled = false;

      // Store original scale components (handles mirrored meshes with negative scale)
      child.userData.originalScale = new THREE.Vector3(
        child.scale.x,
        child.scale.y,
        child.scale.z
      );

      // Clone and normalize materials
      if (child.material) {
        const origMat = child.material;
        const newMat = origMat.clone();

        // Ensure DoubleSide for visibility from all angles
        newMat.side = THREE.DoubleSide;

        // Keep smooth shading to preserve original surface quality
        newMat.flatShading = false;

        // Keep original PBR values unless missing
        if (newMat.metalness == null) newMat.metalness = 0.0;
        if (newMat.roughness == null) newMat.roughness = 0.8;
        if (newMat.envMapIntensity == null) newMat.envMapIntensity = 1.0;
        newMat.needsUpdate = true;

        child.material = newMat;
        child.userData.originalMaterial = origMat;

        // Verge3D-only material extensions are not understood by GLTFLoader.
        // For logo mesh, apply explicit PNG fallback so transparency is correct.
        this._applyLogoFallbackMaterial(child);
      }

      this._categorisePart(child, child.name.toLowerCase());
    });

    console.log('Model parts found:', Object.keys(this.modelParts));
    for (const [cat, meshes] of Object.entries(this.modelParts)) {
      console.log(`  ${cat}:`, meshes.map((m) => m.name).join(', '));
    }
  }

  _frameModelToView() {
    if (!this.modelBounds) return;

    const center = this.modelBounds.getCenter(new THREE.Vector3());
    const size = this.modelBounds.getSize(new THREE.Vector3());
    const sphere = this.modelBounds.getBoundingSphere(new THREE.Sphere());

    this.controls.target.copy(center);

    const fov = THREE.MathUtils.degToRad(this.camera.fov);
    const halfFovY = fov * 0.5;
    const halfFovX = Math.atan(Math.tan(halfFovY) * this.camera.aspect);

    const fitHeightDistance = (size.y * 0.5) / Math.tan(halfFovY);
    const fitWidthDistance = (size.x * 0.5) / Math.tan(halfFovX);
    const fitDistance = Math.max(fitHeightDistance, fitWidthDistance, sphere.radius * 1.2);
    const distance = fitDistance * 1.18;

    const viewDir = new THREE.Vector3(0.72, 0.34, 0.72).normalize();
    const nextPos = center.clone().addScaledVector(viewDir, distance);
    this.camera.position.copy(nextPos);

    this.camera.near = Math.max(0.01, distance / 200);
    this.camera.far = Math.max(100, distance * 30);
    this.camera.updateProjectionMatrix();

    this.controls.minDistance = Math.max(0.3, sphere.radius * 0.8);
    this.controls.maxDistance = Math.max(8, sphere.radius * 10);
    this.controls.update();
  }

  _applyLogoFallbackMaterial(mesh) {
    const meshName = (mesh.name || '').toLowerCase();
    const matName = (mesh.material && mesh.material.name ? mesh.material.name : '').toLowerCase();
    const isLogo = meshName.includes('tayamed_logo_s') || matName.includes('tayamed_logo_s');
    if (!isLogo) return;
    mesh.userData.isLogo = true;

    const tex = this.textureLoader.load('/TayaMed_Logo_s.png');
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.flipY = false;
    tex.needsUpdate = true;

    const logoMat = new THREE.MeshStandardMaterial({
      map: tex,
      transparent: true,
      alphaTest: 0.12,
      side: THREE.DoubleSide,
      metalness: 0.0,
      roughness: 0.6,
    });

    mesh.material = logoMat;
    mesh.material.needsUpdate = true;
  }

  _categorisePart(mesh, name) {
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
      for (const pattern of cat.patterns) {
        if (name.includes(pattern)) {
          if (!this.modelParts[cat.key]) this.modelParts[cat.key] = [];
          this.modelParts[cat.key].push(mesh);
          mesh.userData.category = cat.key;
          return;
        }
      }
    }

    // Ungrouped parts
    if (!this.modelParts['other']) this.modelParts['other'] = [];
    this.modelParts['other'].push(mesh);
    mesh.userData.category = 'other';
  }

  setPartColor(category, color, materialType = 'matte') {
    const parts = this.modelParts[category];
    if (!parts) return;

    parts.forEach((mesh) => {
      if (mesh.userData && mesh.userData.isLogo) return;
      const col = new THREE.Color(color);
      if (mesh.material) {
        mesh.material.color.copy(col);

        switch (materialType) {
          case 'metallic':
            mesh.material.metalness = 0.8;
            mesh.material.roughness = 0.15;
            break;
          case 'glossy':
            mesh.material.metalness = 0.4;
            mesh.material.roughness = 0.08;
            break;
          case 'matte':
          default:
            mesh.material.metalness = 0.05;
            mesh.material.roughness = 0.75;
            break;
        }
        if (mesh.material.envMapIntensity == null) mesh.material.envMapIntensity = 1.0;
        mesh.material.needsUpdate = true;
      }
    });
  }

  setWheelScale(scaleFactor) {
    const wheels = [
      ...(this.modelParts['wheel'] || []),
      ...(this.modelParts['rim'] || []),
    ];
    wheels.forEach((mesh) => {
      const orig = mesh.userData.originalScale;
      if (orig) {
        mesh.scale.set(orig.x * scaleFactor, orig.y * scaleFactor, orig.z * scaleFactor);
      } else {
        mesh.scale.setScalar(scaleFactor);
      }
    });
  }

  getAllMeshes() {
    const meshes = [];
    if (this.model) {
      this.model.traverse((child) => {
        if (child.isMesh) meshes.push(child);
      });
    }
    return meshes;
  }

  setAutoRotate(enabled) {
    this.autoRotate = enabled;
    this.controls.autoRotate = enabled;
  }

  // ── Text / Decal ──────────────────────────────────────────

  _createTextTexture(text, fontFamily = 'Inter', fontSize = 24, color = '#FFFFFF') {
    const dpr = Math.min(window.devicePixelRatio, 2);
    const width = 1024;
    const height = 256;
    const canvas = document.createElement('canvas');
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    const ctx = canvas.getContext('2d');
    ctx.scale(dpr, dpr);

    ctx.clearRect(0, 0, width, height);

    if (text && text.trim()) {
      // Background for readability
      ctx.fillStyle = 'rgba(0,0,0,0.45)';
      const pad = 12;
      const metrics = ctx.measureText(text.trim());
      const tw = metrics.width + pad * 2;
      const tx = (width - tw) / 2;
      ctx.beginPath();
      ctx.roundRect(tx, (height - fontSize * 1.4) / 2, tw, fontSize * 1.4, 6);
      ctx.fill();

      ctx.save();
      ctx.fillStyle = color;
      ctx.font = `bold ${fontSize}px "${fontFamily}"`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(text.trim(), width / 2, height / 2);
      ctx.restore();
    }

    const texture = new THREE.CanvasTexture(canvas);
    texture.needsUpdate = true;
    texture.wrapS = THREE.ClampToEdgeWrapping;
    texture.wrapT = THREE.ClampToEdgeWrapping;
    texture.minFilter = THREE.LinearMipmapLinearFilter;
    texture.magFilter = THREE.LinearFilter;
    return texture;
  }

  applyTextDecal(text, options = {}) {
    const { fontFamily = 'Inter', fontSize = 24, color = '#FFFFFF', part = 'backrest' } = options;
    let targets = this.modelParts[part];
    if (!targets || targets.length === 0) targets = this.modelParts['seat'];
    if (!targets || targets.length === 0) return;

    targets.forEach((mesh) => {
      if (!mesh.material) return;
      mesh.material = mesh.material.clone();

      if (text && text.trim()) {
        mesh.material.map = this._createTextTexture(text, fontFamily, fontSize, color);
        mesh.material.map.needsUpdate = true;
      } else {
        mesh.material.map = null;
      }
      mesh.material.needsUpdate = true;
    });
  }

  // ── Screenshot ────────────────────────────────────────────

  takeScreenshot() {
    // Ensure we're rendering the latest frame
    this.renderer.render(this.scene, this.camera);
    try {
      return this.canvas.toDataURL('image/png');
    } catch (e) {
      console.error('Screenshot failed:', e);
      return null;
    }
  }

  // ── Resize ────────────────────────────────────────────────

  _onResize() {
    const container = this.canvas.parentElement;
    if (!container) return;
    const w = container.clientWidth;
    const h = container.clientHeight;
    if (w === 0 || h === 0) return;
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h, false);

    if (this.modelBounds) {
      const mobile = w <= 900;
      if (mobile) {
        this._frameModelToView();
      }
    }

    if (this._screenshotRequested) {
      this._screenshotRequested = false;
      this.renderer.render(this.scene, this.camera);
    }
  }

  // ── Animation loop ────────────────────────────────────────

  _animate() {
    requestAnimationFrame(() => this._animate());
    this.controls.update();
    this.renderer.render(this.scene, this.camera);
  }
}
