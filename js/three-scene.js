/**
 * Interactive 3D Spatial Canvas (Three.js with 2D Canvas Fallback)
 * Crée un environnement spatial réactif avec particules dynamiques et artefacts géométriques 3D.
 */

class MuseumScene {
  constructor() {
    this.container = document.getElementById('webgl-canvas-container');
    this.scene = null;
    this.camera = null;
    this.renderer = null;
    this.particles = null;
    this.floatingObjects = [];
    this.mouse = { x: 0, y: 0, targetX: 0, targetY: 0 };
    this.currentRoomIndex = 0;
    this.cameraTargets = [
      { x: 0, y: 0, z: 450, rotY: 0 },       // Atelier
      { x: -80, y: -40, z: 380, rotY: 0.15 }, // Musée des Projets
      { x: 80, y: -80, z: 360, rotY: -0.15 }, // Laboratoire
      { x: 0, y: -120, z: 420, rotY: 0.05 },  // Blueprint
      { x: 0, y: -160, z: 340, rotY: 0 }      // Contact
    ];
    this.activeCameraTarget = { ...this.cameraTargets[0] };
    this.init();
  }

  init() {
    if (typeof THREE === 'undefined') {
      this.initCanvasFallback();
      return;
    }

    try {
      // Scene setup
      this.scene = new THREE.Scene();
      this.scene.fog = new THREE.FogExp2(0x060810, 0.0018);

      // Camera
      const width = window.innerWidth;
      const height = window.innerHeight;
      this.camera = new THREE.PerspectiveCamera(60, width / height, 1, 2000);
      this.camera.position.set(0, 0, 450);

      // Renderer
      this.renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'high-performance' });
      this.renderer.setSize(width, height);
      this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      this.container.appendChild(this.renderer.domElement);

      // Lights
      const ambientLight = new THREE.AmbientLight(0x1a2238, 1.2);
      this.scene.add(ambientLight);

      const cyanLight = new THREE.PointLight(0x00f0ff, 2.5, 900);
      cyanLight.position.set(-200, 150, 200);
      this.scene.add(cyanLight);

      const violetLight = new THREE.PointLight(0x9d4edd, 2.8, 900);
      violetLight.position.set(200, -150, 150);
      this.scene.add(violetLight);

      // Create Particle Constellation
      this.createParticles();

      // Create Floating Geometric Artifacts
      this.createArtifacts();

      // Events
      window.addEventListener('resize', () => this.onResize());
      window.addEventListener('mousemove', (e) => this.onMouseMove(e));

      // Loop
      this.animate = this.animate.bind(this);
      requestAnimationFrame(this.animate);
    } catch (e) {
      console.warn("WebGL initialization fallback triggered:", e);
      this.initCanvasFallback();
    }
  }

  createParticles() {
    const particleCount = 1800;
    const geometry = new THREE.BufferGeometry();
    const positions = new Float32Array(particleCount * 3);
    const colors = new Float32Array(particleCount * 3);

    const color1 = new THREE.Color(0x00f0ff);
    const color2 = new THREE.Color(0xa855f7);
    const color3 = new THREE.Color(0x3b82f6);

    for (let i = 0; i < particleCount * 3; i += 3) {
      positions[i] = (Math.random() - 0.5) * 1600;
      positions[i + 1] = (Math.random() - 0.5) * 1600;
      positions[i + 2] = (Math.random() - 0.5) * 1200;

      const mixedColor = Math.random() < 0.4 ? color1 : (Math.random() < 0.7 ? color2 : color3);
      colors[i] = mixedColor.r;
      colors[i + 1] = mixedColor.g;
      colors[i + 2] = mixedColor.b;
    }

    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    // Circle texture for soft glowing particles
    const canvas = document.createElement('canvas');
    canvas.width = 32;
    canvas.height = 32;
    const ctx = canvas.getContext('2d');
    const grad = ctx.createRadialGradient(16, 16, 0, 16, 16, 16);
    grad.addColorStop(0, 'rgba(255,255,255,1)');
    grad.addColorStop(0.3, 'rgba(0,240,255,0.8)');
    grad.addColorStop(0.8, 'rgba(168,85,247,0.2)');
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 32, 32);

    const texture = new THREE.CanvasTexture(canvas);

    const material = new THREE.PointsMaterial({
      size: 4.5,
      vertexColors: true,
      map: texture,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });

    this.particles = new THREE.Points(geometry, material);
    this.scene.add(this.particles);
  }

  createArtifacts() {
    const materials = [
      new THREE.MeshStandardMaterial({
        color: 0x00f0ff,
        wireframe: true,
        transparent: true,
        opacity: 0.35,
        roughness: 0.2,
        metalness: 0.8
      }),
      new THREE.MeshStandardMaterial({
        color: 0xa855f7,
        wireframe: true,
        transparent: true,
        opacity: 0.35,
        roughness: 0.3,
        metalness: 0.9
      }),
      new THREE.MeshStandardMaterial({
        color: 0x38bdf8,
        wireframe: true,
        transparent: true,
        opacity: 0.25,
        roughness: 0.1,
        metalness: 0.9
      })
    ];

    const geometries = [
      new THREE.IcosahedronGeometry(42, 1),
      new THREE.TorusKnotGeometry(28, 8, 80, 16),
      new THREE.OctahedronGeometry(36, 1)
    ];

    const positions = [
      { x: -240, y: 120, z: -100 },
      { x: 260, y: -80, z: -150 },
      { x: -180, y: -220, z: -80 }
    ];

    for (let i = 0; i < geometries.length; i++) {
      const mesh = new THREE.Mesh(geometries[i], materials[i % materials.length]);
      mesh.position.set(positions[i].x, positions[i].y, positions[i].z);
      mesh.userData = {
        rotSpeedX: (Math.random() * 0.006) + 0.002,
        rotSpeedY: (Math.random() * 0.008) + 0.003,
        floatBaseY: positions[i].y,
        floatSpeed: (Math.random() * 0.002) + 0.001
      };
      this.scene.add(mesh);
      this.floatingObjects.push(mesh);
    }
  }

  onMouseMove(e) {
    this.mouse.targetX = (e.clientX / window.innerWidth - 0.5) * 2;
    this.mouse.targetY = (e.clientY / window.innerHeight - 0.5) * 2;
  }

  onResize() {
    if (!this.camera || !this.renderer) return;
    const width = window.innerWidth;
    const height = window.innerHeight;
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height);
  }

  setRoom(index) {
    this.currentRoomIndex = Math.max(0, Math.min(index, this.cameraTargets.length - 1));
    this.activeCameraTarget = { ...this.cameraTargets[this.currentRoomIndex] };
  }

  animate(time) {
    requestAnimationFrame(this.animate);

    // Mouse easing
    this.mouse.x += (this.mouse.targetX - this.mouse.x) * 0.05;
    this.mouse.y += (this.mouse.targetY - this.mouse.y) * 0.05;

    // Camera interpolation to room target
    const target = this.activeCameraTarget;
    this.camera.position.x += (target.x + this.mouse.x * 35 - this.camera.position.x) * 0.04;
    this.camera.position.y += (target.y - this.mouse.y * 25 - this.camera.position.y) * 0.04;
    this.camera.position.z += (target.z - this.camera.position.z) * 0.04;

    this.camera.rotation.y += (target.rotY - this.mouse.x * 0.08 - this.camera.rotation.y) * 0.04;
    this.camera.rotation.x += (this.mouse.y * 0.05 - this.camera.rotation.x) * 0.04;

    // Rotate particles gently
    if (this.particles) {
      this.particles.rotation.y = time * 0.00008;
      this.particles.rotation.x = time * 0.00004;
    }

    // Animate 3D Artifacts
    for (let i = 0; i < this.floatingObjects.length; i++) {
      const obj = this.floatingObjects[i];
      obj.rotation.x += obj.userData.rotSpeedX;
      obj.rotation.y += obj.userData.rotSpeedY;
      obj.position.y = obj.userData.floatBaseY + Math.sin(time * obj.userData.floatSpeed) * 18;
    }

    this.renderer.render(this.scene, this.camera);
  }

  // Graceful Canvas 2D Fallback if WebGL/Three is unavailable
  initCanvasFallback() {
    const canvas = document.createElement('canvas');
    canvas.id = 'fallback-2d-canvas';
    canvas.style.position = 'absolute';
    canvas.style.top = '0';
    canvas.style.left = '0';
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    canvas.style.zIndex = '0';
    canvas.style.pointerEvents = 'none';
    this.container.appendChild(canvas);

    const ctx = canvas.getContext('2d');
    let width = canvas.width = window.innerWidth;
    let height = canvas.height = window.innerHeight;

    window.addEventListener('resize', () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    });

    const dots = Array.from({ length: 80 }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.6,
      vy: (Math.random() - 0.5) * 0.6,
      radius: Math.random() * 2 + 1
    }));

    const render = () => {
      ctx.fillStyle = 'rgba(6, 8, 16, 0.25)';
      ctx.fillRect(0, 0, width, height);

      ctx.fillStyle = 'rgba(0, 240, 255, 0.6)';
      for (let dot of dots) {
        dot.x += dot.vx;
        dot.y += dot.vy;
        if (dot.x < 0 || dot.x > width) dot.vx *= -1;
        if (dot.y < 0 || dot.y > height) dot.vy *= -1;

        ctx.beginPath();
        ctx.arc(dot.x, dot.y, dot.radius, 0, Math.PI * 2);
        ctx.fill();
      }
      requestAnimationFrame(render);
    };
    render();
  }
}

window.MuseumScene = MuseumScene;
