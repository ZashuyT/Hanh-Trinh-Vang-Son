// ============================================================================
// THE GOLDEN JOURNEY (HÀNH TRÌNH VÀNG SON) — V7.0 ULTRA-HD 3D WORLD
// - High-Resolution Vietnam S-Curve Map (29 Rows: r = -14..+14)
// - Stratified 3-Layer Hex Terrain with Coastal Sand Shelves & Beveled Plateaus
// - Living Ocean: 12 Ambient Sampans, 6 Dolphin Pods, 8 Fish Schools, 10 Seagull
//   Flocks, 4 Lighthouse Islands, 3 Offshore Oil Rigs, 10 Karst Outcrops
// - Dynamic Weather & Time-of-Day Cycle (Sunny, Rain, Thunderstorm, Sunset,
//   Starry Night, Super Typhoon Yagi)
// - Right-Click Camera Rotate, WASD Camera Pan, Double-Click Custom Path
//   Drawing, and Occupied-Tile Fade + Ship Highlight
// ============================================================================

class World3D {
    constructor(containerId, onHexClickCallback, onHexHoverCallback) {
        this.container = document.getElementById(containerId);
        this.onHexClick = onHexClickCallback;
        this.onHexHover = onHexHoverCallback;

        this.hexRadius = 2.26;
        this.hexTiles = [];
        this.hexMap = new Map(); // "q,r" -> tileObj
        this.pickableMeshes = [];
        this.shipMeshes = new Map(); // shipKey -> THREE.Group
        this.floatingEffects = [];
        this.animatedLandProps = [];
        this.fairSpawnAnchors = [];
        this.activeNPCTile = null;

        this.cloudsVisible = true;
        this.minimalistMode = false;
        this.graphicsQuality = this.resolveInitialGraphicsQuality(); // 'high' ("✨ Cao") | 'smooth' ("⚡ Mượt")
        this.cameraLockEnabled = false;
        this.cameraLockShipKey = null;
        this.menuOrbitMode = false;
        this.menuOrbitAngle = 0.28;
        this.lobbyMouseX = 0;
        this.lobbyMouseY = 0;
        this.lobbyParallaxX = 0;
        this.lobbyParallaxY = 0;
        this.lobbyScene = null;
        this.lobbyCamera = null;
        this.lobbyWaveMesh = null;
        this.lobbyWaveBaseXZ = null;
        this.lobbyWaveSmooth = false;
        this.lobbyBeaconPivot = null;
        this.lobbyShips = [];
        this.lobbyClouds = [];
        this.lobbyGulls = [];
        this.weatherMode = "sunny";
        this._frameCount = 0;
        this._lastCamSig = "";
        this._lastShipSig = "";
        this._hasActiveLabelFade = true;

        this.raycaster = new THREE.Raycaster();
        this.mouse = new THREE.Vector2();
        this.hoveredHex = null;
        this.reachablePaths = new Map(); // "q,r" -> { steps, path: [tile, ...] }

        this.clock = new THREE.Clock();
        this.initScene();
        this.initAtmosphereAndWeather();
        this.initOcean();
        this.initLobbySunsetScene();
        this.initEvents();
    }

    static getPlayerShipKey(player, fallbackIdx = 0) {
        if (!player) return `ship_${fallbackIdx}`;
        if (player.shipKey) return String(player.shipKey);
        if (player.clientId) return `client_${player.clientId}`;
        if (player.seatIndex !== undefined && player.seatIndex !== null) return `seat_${player.seatIndex}`;
        return `id_${player.id !== undefined ? player.id : fallbackIdx}`;
    }

    resolveInitialGraphicsQuality() {
        try {
            const saved = (typeof window !== "undefined" && window.localStorage)
                ? window.localStorage.getItem("tgj_graphics_quality")
                : null;
            if (saved === "smooth" || saved === "high") return saved;
            if (saved === "pretty") return "high";
            const savedDev = (typeof window !== "undefined" && window.localStorage)
                ? window.localStorage.getItem("tgj_device_mode")
                : null;
            if (savedDev === "mobile") return "smooth";
            if (savedDev === "desktop") return "high";
        } catch (e) {}
        return this.isMobileDeviceMode() ? "smooth" : "high";
    }

    getOptimalPixelRatio() {
        const dpr = (typeof window !== "undefined" && window.devicePixelRatio) ? window.devicePixelRatio : 1;
        // Chế độ 'smooth': giới hạn cứng <= 1.5 (giảm tải GPU > 50% trên màn hình Retina mobile)
        if (this.graphicsQuality === "smooth") {
            return Math.min(dpr, 1.5);
        }
        // Chế độ 'high' hoặc PC: giữ nguyên mức cao <= 2
        return Math.min(dpr, 2);
    }

    initScene() {
        this.scene = new THREE.Scene();
        this.scene.background = new THREE.Color(0x38bdf8);
        this.scene.fog = new THREE.Fog(0xbae6fd, 280, 680);

        const w = this.container.clientWidth || window.innerWidth;
        const h = this.container.clientHeight || window.innerHeight;

        this.camera = new THREE.PerspectiveCamera(40, w / h, 0.5, 900);
        this.camera.position.set(12, 84, 66);

        this.renderer = new THREE.WebGLRenderer({
            antialias: true,
            powerPreference: "high-performance"
        });
        this.renderer.setSize(w, h);
        this.renderer.setPixelRatio(this.getOptimalPixelRatio());
        this.renderer.shadowMap.enabled = true;
        this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
        this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
        this.renderer.toneMappingExposure = 1.08;
        this.maxAnisotropy = (this.renderer.capabilities && typeof this.renderer.capabilities.getMaxAnisotropy === "function")
            ? Math.min(this.renderer.capabilities.getMaxAnisotropy(), 8)
            : 1;
        if (typeof ProceduralModels !== "undefined") {
            ProceduralModels.MAX_ANISOTROPY = this.maxAnisotropy;
        }
        this.container.innerHTML = "";
        this.container.appendChild(this.renderer.domElement);

        this.controls = new THREE.OrbitControls(this.camera, this.renderer.domElement);
        this.controls.enableDamping = true;
        this.controls.dampingFactor = 0.06;
        this.controls.enablePan = false; // Panning is controlled via W A S D keys
        this.controls.mouseButtons = {
            LEFT: -1, // Left mouse button is reserved for selecting hexes & custom path drawing
            MIDDLE: THREE.MOUSE.DOLLY,
            RIGHT: THREE.MOUSE.ROTATE // Right mouse button rotates camera view
        };
        this.controls.maxPolarAngle = Math.PI / 2.22;
        this.controls.minPolarAngle = Math.PI / 11;
        this.controls.minDistance = 14;
        this.controls.maxDistance = 225;
        this.controls.target.set(0, 0, 2);

        // Mobile Web Step 2: Touch camera state & listeners (ONLY active in device-mobile)
        this.mobilePinTile = null;
        this.isDraggingMobilePin = false;
        this.onMobileHexTap = null;
        this.onMobilePinDragStart = null;
        this.onMobilePinDragMove = null;
        this.onMobilePinDragEnd = null;
        this.applyDeviceControlMode(this.isMobileDeviceMode() ? "mobile" : "desktop");
        if (typeof window !== "undefined" && typeof window.addEventListener === "function") {
            window.addEventListener("tgj:device-mode-change", (ev) => {
                const mode = (ev && ev.detail && ev.detail.mode) ? ev.detail.mode : (this.isMobileDeviceMode() ? "mobile" : "desktop");
                this.applyDeviceControlMode(mode);
                // Tự chọn cấu hình đồ họa phù hợp khi người chơi chuyển giữa PC ('high') và Điện thoại ('smooth')
                let hasUserSaved = false;
                try {
                    const s = window.localStorage && window.localStorage.getItem("tgj_graphics_quality");
                    hasUserSaved = (s === "smooth" || s === "high");
                } catch (e) {}
                if (!hasUserSaved) {
                    this.setGraphicsQuality(mode === "mobile" ? "smooth" : "high", false);
                } else {
                    // Cập nhật lại pixelRatio / resize cho khớp thiết bị mới
                    this.handleViewportResize();
                }
            });
        }

        // Bright, Crisp Daytime Lighting: Sunny baseline (Hemi #f0f9ff/#38bdf8 0.95, Sun #fffcf0 1.45)
        this.hemiLight = new THREE.HemisphereLight(0xf0f9ff, 0x38bdf8, 0.95);
        this.hemiLight.position.set(0, 120, 0);
        this.scene.add(this.hemiLight);

        this.sunLight = new THREE.DirectionalLight(0xfffcf0, 1.45);
        this._baseSunIntensity = 1.45;
        this.sunLight.position.set(62, 72, -72);
        this.sunLight.castShadow = true;
        this.sunLight.shadow.mapSize.width = 2048;
        this.sunLight.shadow.mapSize.height = 2048;
        this.sunLight.shadow.camera.near = 20;
        this.sunLight.shadow.camera.far = 210;
        this.sunLight.shadow.camera.left = -58;
        this.sunLight.shadow.camera.right = 58;
        this.sunLight.shadow.camera.top = 68;
        this.sunLight.shadow.camera.bottom = -68;
        this.sunLight.shadow.bias = -0.0005;
        this.scene.add(this.sunLight);

        this.boardGroup = new THREE.Group();
        this.scene.add(this.boardGroup);

        this.pathPreviewGroup = new THREE.Group();
        this.scene.add(this.pathPreviewGroup);
        this.pathPreviewAnimItems = null;
        this.getPathPreviewMeta = null;
        this.isPathLocked = false;
        this.onCancelLockedPath = null;

        // Crisp 2D HTML Projected Map Labels Engine (#map-labels-layer)
        this.htmlLabels = new Map();
        this.htmlLabelLayer = (typeof document !== "undefined") ? document.getElementById("map-labels-layer") : null;
        this._projVec = new THREE.Vector3();
        this._lastHoveredHtmlId = null;
        this.htmlLabelMode = "compact"; // "compact" | "full" | "hidden"
        if (this.htmlLabelLayer) {
            this.htmlLabelLayer.classList.remove("labels-compact", "labels-full", "labels-hidden");
            this.htmlLabelLayer.classList.add("labels-compact");
        }

        this.effectsGroup = new THREE.Group();
        this.scene.add(this.effectsGroup);
    }

    initAtmosphereAndWeather() {
        this.weatherGroup = new THREE.Group();
        this.scene.add(this.weatherGroup);

        // 1. Lightweight Gradient Sky Dome (1 single SphereGeometry mesh, BackSide, depthWrite: false, fog: false)
        this.skyDomeCanvas = document.createElement("canvas");
        this.skyDomeCanvas.width = 32;
        this.skyDomeCanvas.height = 256;
        this.skyDomeCtx = this.skyDomeCanvas.getContext("2d");
        this.skyDomeTexture = new THREE.CanvasTexture(this.skyDomeCanvas);
        if (THREE.ClampToEdgeWrapping !== undefined) {
            this.skyDomeTexture.wrapS = THREE.ClampToEdgeWrapping;
            this.skyDomeTexture.wrapT = THREE.ClampToEdgeWrapping;
        }
        const skyDomeGeo = new THREE.SphereGeometry(420, 24, 16);
        const skyDomeMat = new THREE.MeshBasicMaterial({
            map: this.skyDomeTexture,
            side: THREE.BackSide,
            depthWrite: false,
            fog: false
        });
        this.skyDomeMesh = new THREE.Mesh(skyDomeGeo, skyDomeMat);
        this.skyDomeMesh.renderOrder = -100;
        this.weatherGroup.add(this.skyDomeMesh);

        // 1b. Lightweight 3D Sun Group (1 Core Sphere r=10 + 1 Radial-Gradient Additive Sprite, zero PointLight, fog: false)
        this.sunGroup = new THREE.Group();
        const sunCoreGeo = new THREE.SphereGeometry(10, 16, 12);
        this.sunCoreMat = new THREE.MeshBasicMaterial({
            color: 0xfffef0,
            transparent: true,
            opacity: 1.0,
            fog: false
        });
        this.sunCoreMesh = new THREE.Mesh(sunCoreGeo, this.sunCoreMat);
        this.sunCoreMesh.castShadow = false;
        this.sunCoreMesh.receiveShadow = false;
        this.sunCoreMesh.renderOrder = -50;
        this.sunGroup.add(this.sunCoreMesh);

        const glowCanvas = document.createElement("canvas");
        glowCanvas.width = 128;
        glowCanvas.height = 128;
        const glowCtx = glowCanvas.getContext ? glowCanvas.getContext("2d") : null;
        if (glowCtx && typeof glowCtx.createRadialGradient === "function" && typeof glowCtx.fillRect === "function") {
            const gGrad = glowCtx.createRadialGradient(64, 64, 4, 64, 64, 62);
            gGrad.addColorStop(0.0, "rgba(255, 255, 255, 1.0)");
            gGrad.addColorStop(0.28, "rgba(255, 255, 255, 0.78)");
            gGrad.addColorStop(0.62, "rgba(255, 255, 255, 0.25)");
            gGrad.addColorStop(1.0, "rgba(255, 255, 255, 0.0)");
            glowCtx.fillStyle = gGrad;
            glowCtx.fillRect(0, 0, 128, 128);
        }
        const glowTex = new THREE.CanvasTexture(glowCanvas);
        this.sunGlowMat = new THREE.SpriteMaterial({
            map: glowTex,
            color: 0xfef08a,
            transparent: true,
            opacity: 0.85,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
            fog: false
        });
        this.sunGlowSprite = new THREE.Sprite(this.sunGlowMat);
        this.sunGlowSprite.scale.set(60, 60, 1);
        this.sunGlowSprite.renderOrder = -49;
        this.sunGroup.add(this.sunGlowSprite);
        this.sunGroup.position.set(105, 52, -155);
        this.weatherGroup.add(this.sunGroup);

        // Pre-allocated weather lerp buffers (zero allocation inside render loop)
        this._weatherInitialized = false;
        this._weatherLerpElapsed = 2.0;
        this._weatherLerpDuration = 2.0;
        this._curSkyTop = new THREE.Color(0x38bdf8);
        this._curSkyMid = new THREE.Color(0x7dd3fc);
        this._curSkyBot = new THREE.Color(0xe0f7ff);
        this._tmpSkyTop = new THREE.Color();
        this._tmpSkyMid = new THREE.Color();
        this._tmpSkyBot = new THREE.Color();
        this._nextLightningAt = 0;
        this._lightningEndAt = 0;

        this._weatherFrom = {
            bg: new THREE.Color(0x38bdf8),
            fog: new THREE.Color(0xbae6fd),
            skyTop: new THREE.Color(0x38bdf8),
            skyMid: new THREE.Color(0x7dd3fc),
            skyBot: new THREE.Color(0xe0f7ff),
            oceanCol: new THREE.Color(0x0ea5c6),
            oceanEm: new THREE.Color(0x0369a1),
            oceanEmInt: 0.25,
            hemiSky: new THREE.Color(0xf0f9ff),
            hemiGround: new THREE.Color(0x38bdf8),
            hemiInt: 0.95,
            sunCol: new THREE.Color(0xfffcf0),
            sunInt: 1.45,
            sunPos: new THREE.Vector3(62, 72, -72),
            sunObjPos: new THREE.Vector3(105, 52, -155),
            sunObjScale: 1.0,
            sunCoreCol: new THREE.Color(0xfffef0),
            sunGlowCol: new THREE.Color(0xfef08a),
            sunCoreOp: 1.0,
            sunGlowOp: 0.85,
            cloudCol: new THREE.Color(0xffffff),
            cloudOp: 0.85,
            starsOp: 0.0,
            rainOp: 0.0,
            waveAmp: 1.0
        };
        this._weatherTo = {
            bg: new THREE.Color(0x38bdf8),
            fog: new THREE.Color(0xbae6fd),
            skyTop: new THREE.Color(0x38bdf8),
            skyMid: new THREE.Color(0x7dd3fc),
            skyBot: new THREE.Color(0xe0f7ff),
            oceanCol: new THREE.Color(0x0ea5c6),
            oceanEm: new THREE.Color(0x0369a1),
            oceanEmInt: 0.25,
            hemiSky: new THREE.Color(0xf0f9ff),
            hemiGround: new THREE.Color(0x38bdf8),
            hemiInt: 0.95,
            sunCol: new THREE.Color(0xfffcf0),
            sunInt: 1.45,
            sunPos: new THREE.Vector3(62, 72, -72),
            sunObjPos: new THREE.Vector3(105, 52, -155),
            sunObjScale: 1.0,
            sunCoreCol: new THREE.Color(0xfffef0),
            sunGlowCol: new THREE.Color(0xfef08a),
            sunCoreOp: 1.0,
            sunGlowOp: 0.85,
            cloudCol: new THREE.Color(0xffffff),
            cloudOp: 0.85,
            starsOp: 0.0,
            rainOp: 0.0,
            waveAmp: 1.0
        };
        this.updateSkyDomeGradient(this._curSkyTop, this._curSkyMid, this._curSkyBot);

        // Soft Low-Poly Clouds (3-5 squashed Icosahedron puffs per cloud, 1 InstancedMesh!)
        // Positioned along outer sea & continental margins so they NEVER obscure Monuments or Trade Ports!
        this.clouds = [];
        this.cloudPuffs = [];
        const cloudMat = new THREE.MeshLambertMaterial({
            color: 0xffffff,
            transparent: true,
            opacity: 0.85,
            flatShading: true
        });

        const cloudSlots = [
            { x: -62, z: -48, y: 18 }, { x: 54, z: -46, y: 19 },
            { x: -56, z: -20, y: 21 }, { x: 64, z: -18, y: 20 },
            { x: -58, z: 12,  y: 19 }, { x: 66, z: 16,  y: 21 },
            { x: -52, z: 42,  y: 20 }, { x: 56, z: 44,  y: 18 },
            { x: -18, z: -58, y: 22 }, { x: 24, z: 58,  y: 20 },
            { x: 46,  z: -32, y: 23 }, { x: -46, z: 28, y: 22 }
        ];
        cloudSlots.forEach((slot, i) => {
            const puffCount = 3 + (i % 3); // 3 to 5 puffs per cloud
            const cloudObj = {
                x: slot.x,
                y: slot.y,
                z: slot.z,
                speed: 0.36 + (i % 4) * 0.10,
                bobOffset: i * 1.15,
                puffs: []
            };
            for (let p = 0; p < puffCount; p++) {
                const s = 1.25 + ((p === 1 || p === 2) ? 0.55 : 0.15) + (i % 2) * 0.2;
                const puffInfo = {
                    cloud: cloudObj,
                    ox: (p - (puffCount - 1) / 2) * 1.45,
                    oy: (p % 2 === 0 ? -0.10 : 0.18),
                    oz: ((p % 3) - 1) * 0.65,
                    sx: s * 1.55,
                    sy: s * 0.44,
                    sz: s * 1.05,
                    instanceIdx: this.cloudPuffs.length
                };
                cloudObj.puffs.push(puffInfo);
                this.cloudPuffs.push(puffInfo);
            }
            this.clouds.push(cloudObj);
        });

        if (typeof THREE.InstancedMesh === "function") {
            const unitPuffGeo = new THREE.IcosahedronGeometry(1.0, 0);
            this.cloudInstancedMesh = new THREE.InstancedMesh(unitPuffGeo, cloudMat, this.cloudPuffs.length);
            this.cloudInstancedMesh.visible = this.cloudsVisible;
            this.cloudDummy = new THREE.Object3D();
            this.updateCloudInstances(0);
            this.weatherGroup.add(this.cloudInstancedMesh);
        } else {
            this.cloudInstancedMesh = null;
        }
        this.cloudMaterial = cloudMat;

        const starCount = 340;
        const starGeo = new THREE.BufferGeometry();
        const starPos = new Float32Array(starCount * 3);
        for (let i = 0; i < starCount; i++) {
            starPos[i * 3] = (Math.random() - 0.5) * 260;
            starPos[i * 3 + 1] = 3 + Math.random() * 55;
            starPos[i * 3 + 2] = (Math.random() - 0.5) * 260;
        }
        starGeo.setAttribute("position", new THREE.BufferAttribute(starPos, 3));
        this.starField = new THREE.Points(
            starGeo,
            new THREE.PointsMaterial({ color: 0xfef9c3, size: 0.48, transparent: true, opacity: 0.0 })
        );
        this.weatherGroup.add(this.starField);

        // Unified Rain & Storm Particle Field (1 THREE.Points with BufferGeometry)
        const rainCount = 650;
        const rainGeo = new THREE.BufferGeometry();
        const rainPos = new Float32Array(rainCount * 3);
        for (let i = 0; i < rainCount; i++) {
            rainPos[i * 3] = (Math.random() - 0.5) * 190;
            rainPos[i * 3 + 1] = Math.random() * 55;
            rainPos[i * 3 + 2] = (Math.random() - 0.5) * 190;
        }
        rainGeo.setAttribute("position", new THREE.BufferAttribute(rainPos, 3));
        this.rainField = new THREE.Points(
            rainGeo,
            new THREE.PointsMaterial({ color: 0xbae6fd, size: 0.34, transparent: true, opacity: 0.0 })
        );
        this.weatherGroup.add(this.rainField);
    }

    updateCloudInstances(elapsed) {
        if (!this.cloudInstancedMesh || !this.cloudDummy) return;
        const dummy = this.cloudDummy;
        for (let i = 0; i < this.cloudPuffs.length; i++) {
            const pf = this.cloudPuffs[i];
            const c = pf.cloud;
            dummy.position.set(c.x + pf.ox, c.y + pf.oy, c.z + pf.oz);
            dummy.scale.set(pf.sx, pf.sy, pf.sz);
            dummy.updateMatrix();
            this.cloudInstancedMesh.setMatrixAt(i, dummy.matrix);
        }
        this.cloudInstancedMesh.instanceMatrix.needsUpdate = true;
    }

    toggleClouds() {
        this.cloudsVisible = !this.cloudsVisible;
        if (this.cloudInstancedMesh) {
            this.cloudInstancedMesh.visible = this.cloudsVisible && this.graphicsQuality !== "smooth";
        }
        return this.cloudsVisible;
    }

    toggleGraphicsQuality() {
        const nextMode = this.graphicsQuality === "smooth" ? "high" : "smooth";
        return this.setGraphicsQuality(nextMode, true);
    }

    setGraphicsQuality(mode, persist = true) {
        const isSmooth = mode === "smooth";
        this.graphicsQuality = isSmooth ? "smooth" : "high";
        if (persist) {
            try {
                if (typeof window !== "undefined" && window.localStorage) {
                    window.localStorage.setItem("tgj_graphics_quality", this.graphicsQuality);
                }
            } catch (e) {}
        }

        // 1. PixelRatio (<= 1.5 ở 'smooth', <= 2 ở 'high'/PC) & Shadow map (512x512 + tắt shadow pass nặng ở 'smooth', 2048x2048 đầy đủ ở 'high')
        if (this.renderer) {
            this.renderer.setPixelRatio(this.getOptimalPixelRatio());
            this.renderer.shadowMap.enabled = !isSmooth;
            this.renderer.shadowMap.needsUpdate = true;
        }
        if (this.sunLight && this.sunLight.shadow) {
            this.sunLight.castShadow = !isSmooth;
            const targetShadowSize = isSmooth ? 512 : 2048;
            if (this.sunLight.shadow.mapSize.width !== targetShadowSize) {
                this.sunLight.shadow.mapSize.width = targetShadowSize;
                this.sunLight.shadow.mapSize.height = targetShadowSize;
                if (this.sunLight.shadow.map) {
                    try { this.sunLight.shadow.map.dispose(); } catch (e) {}
                    this.sunLight.shadow.map = null;
                }
            }
        }

        // 2. Giảm 55% mật độ hạt mưa / Siêu Bão ở chế độ 'smooth' (giữ nguyên độ rõ vòng sáng 6 vùng phong tỏa)
        if (this.rainField && this.rainField.geometry && this.rainField.geometry.attributes && this.rainField.geometry.attributes.position) {
            const totalRain = this.rainField.geometry.attributes.position.count;
            this._rainActiveCount = isSmooth ? Math.max(100, Math.floor(totalRain * 0.45)) : totalRain;
            if (typeof this.rainField.geometry.setDrawRange === "function") {
                this.rainField.geometry.setDrawRange(0, this._rainActiveCount);
            }
        }

        // 3. Tắt đổ bóng cho các chi tiết nhỏ phụ ở 'smooth' để giảm tải GPU nhưng giữ nguyên màu sắc & ánh sáng chữ S
        if (this.boardGroup && typeof this.boardGroup.traverse === "function") {
            this.boardGroup.traverse((obj) => {
                if (!obj || !obj.isMesh) return;
                if (obj.userData && obj.userData._origCastShadow === undefined) {
                    obj.userData._origCastShadow = Boolean(obj.castShadow);
                }
                const origCast = obj.userData ? obj.userData._origCastShadow : false;
                if (isSmooth) {
                    // Chỉ giữ bóng cơ bản cho thân tàu / di tích lớn, tắt cho chi tiết nhỏ
                    const isMajor = Boolean(obj.userData && (obj.userData.isMajorShadow || obj.userData.monumentId));
                    obj.castShadow = origCast && isMajor;
                } else {
                    obj.castShadow = origCast;
                }
            });
        }

        // 4. Clouds & Wildlife / Lobby Sunset Wave Density
        if (this.cloudInstancedMesh) {
            this.cloudInstancedMesh.visible = !isSmooth && this.cloudsVisible;
        }
        this.applyMinimalistMode();
        if (this.lobbyScene && typeof this.buildLobbyWaveMesh === "function") {
            this.buildLobbyWaveMesh(isSmooth);
        }
        if (typeof window !== "undefined" && typeof window.dispatchEvent === "function") {
            try {
                window.dispatchEvent(new CustomEvent("tgj:graphics-quality-change", { detail: { quality: this.graphicsQuality } }));
            } catch (e) {}
        }
        return this.graphicsQuality;
    }

    toggleMinimalistMode() {
        this.minimalistMode = !this.minimalistMode;
        this.applyMinimalistMode();
        return this.minimalistMode;
    }

    applyMinimalistMode() {
        const showExtra = !this.minimalistMode && this.graphicsQuality !== "smooth";

        // 1. Toggle ambient wildlife & outer scenery (birds, fish, dolphins, sampans, lighthouses, oil rigs)
        if (this.sceneryGroup) {
            this.sceneryGroup.visible = showExtra;
        }
        if (this.foamRings) {
            this.foamRings.forEach(f => {
                if (f.mesh) f.mesh.visible = showExtra;
            });
        }

        // 2. Toggle ship light pillars & lanterns in minimalist/smooth mode (while keeping ship, hull ring & local arrow visible)
        if (this.shipMeshes) {
            this.shipMeshes.forEach(ship => {
                if (ship.userData) {
                    const pillar = ship.userData.beaconPillar || ship.userData.lightPillar;
                    if (pillar) pillar.visible = showExtra;
                }
            });
        }
    }

    setCameraLockTarget(player = null) {
        if (player) {
            this.cameraLockShipKey = World3D.getPlayerShipKey(player);
        }
    }

    setMenuOrbitMode(enabled) {
        this.menuOrbitMode = Boolean(enabled);
        if (this.controls) {
            this.controls.enabled = !this.menuOrbitMode;
        }
        const labelsLayer = document.getElementById("map-labels-layer");
        if (labelsLayer) {
            labelsLayer.classList.toggle("hidden", this.menuOrbitMode);
        }
        if (this.menuOrbitMode && !this.lobbyScene && typeof this.initLobbySunsetScene === "function") {
            this.initLobbySunsetScene();
        }
    }

    // ========================================================================
    // GOLDEN SUNSET LOW-POLY 3D LOBBY DIORAMA (SHARED SINGLE WebGLRenderer)
    // ========================================================================
    getLobbyWaveY(x, z, t) {
        return (
            Math.sin(x * 0.15 + t * 1.25) * 0.40 +
            Math.cos(z * 0.18 - t * 1.02) * 0.34 +
            Math.sin((x * 0.8 - z * 0.6) * 0.13 + t * 0.90) * 0.22 +
            Math.cos((x + z) * 0.24 - t * 1.48) * 0.10
        );
    }

    createLobbyGlowTexture(innerRgba, midRgba) {
        if (typeof document === "undefined" || typeof document.createElement !== "function") return null;
        const canvas = document.createElement("canvas");
        if (!canvas || typeof canvas.getContext !== "function") return null;
        canvas.width = 128;
        canvas.height = 128;
        const ctx = canvas.getContext("2d");
        if (!ctx) return null;
        const grad = ctx.createRadialGradient(64, 64, 2, 64, 64, 62);
        grad.addColorStop(0, innerRgba);
        grad.addColorStop(0.4, midRgba);
        grad.addColorStop(1, "rgba(255, 210, 110, 0)");
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, 128, 128);
        return new THREE.CanvasTexture(canvas);
    }

    buildLobbyWaveMesh(isSmooth = false) {
        if (!this.lobbyScene) return;
        if (this.lobbyWaveMesh && this.lobbyWaveSmooth === Boolean(isSmooth)) return;
        if (this.lobbyWaveMesh) {
            const waveParent = this.lobbyWaveMesh.parent || this.lobbyScene;
            if (waveParent && typeof waveParent.remove === "function") waveParent.remove(this.lobbyWaveMesh);
            if (this.lobbyWaveMesh.geometry && this.lobbyWaveMesh.geometry.dispose) {
                this.lobbyWaveMesh.geometry.dispose();
            }
        }
        this.lobbyWaveSmooth = Boolean(isSmooth);
        const segX = isSmooth ? 24 : 48;
        const segZ = isSmooth ? 18 : 36;
        const geo = new THREE.PlaneGeometry(184, 134, segX, segZ);
        geo.rotateX(-Math.PI / 2);

        const pos = geo.attributes && geo.attributes.position;
        if (pos && pos.count) {
            const count = pos.count;
            this.lobbyWaveBaseXZ = new Float32Array(count * 2);
            const colors = new Float32Array(count * 3);
            // Deep matte ocean teal #114f60 -> Warm amber-gold sunset sheen #dfb056
            const r0 = 0x11 / 255, g0 = 0x4f / 255, b0 = 0x60 / 255;
            const r1 = 0xdf / 255, g1 = 0xb0 / 255, b1 = 0x56 / 255;

            for (let i = 0; i < count; i++) {
                const vx = pos.getX(i);
                const vz = pos.getZ(i);
                this.lobbyWaveBaseXZ[i * 2] = vx;
                this.lobbyWaveBaseXZ[i * 2 + 1] = vz;
                // Soft golden sunset reflection path shimmering toward horizon
                const distFromSunPath = Math.abs(vx - 1.8 - vz * 0.05);
                const sunFactor = Math.max(0, 1 - distFromSunPath / 18) * (vz < 16 ? 0.54 : 0.24);
                colors[i * 3] = r0 + (r1 - r0) * sunFactor;
                colors[i * 3 + 1] = g0 + (g1 - g0) * sunFactor;
                colors[i * 3 + 2] = b0 + (b1 - b0) * sunFactor;
            }
            if (typeof THREE.BufferAttribute === "function") {
                geo.setAttribute("color", new THREE.BufferAttribute(colors, 3));
            }
        }

        const mat = new THREE.MeshLambertMaterial({
            color: 0xffffff,
            vertexColors: true,
            flatShading: true
        });
        const mesh = new THREE.Mesh(geo, mat);
        mesh.position.set(0, 0, -24);
        const waveParent = (this.lobbyLighthouseGroup && this.lobbyLighthouseGroup.add) ? this.lobbyLighthouseGroup : this.lobbyScene;
        waveParent.add(mesh);
        this.lobbyWaveMesh = mesh;
    }

    initLobbySunsetScene() {
        try {
            if (typeof THREE === "undefined" || !THREE.Scene || !THREE.PerspectiveCamera) return;
            const w = (this.container && this.container.clientWidth) || (typeof window !== "undefined" ? window.innerWidth : 1280);
            const h = (this.container && this.container.clientHeight) || (typeof window !== "undefined" ? window.innerHeight : 720);

            this.lobbyScene = new THREE.Scene();
            this.lobbyScene.background = new THREE.Color(0x162e42);
            if (typeof THREE.FogExp2 === "function") {
                this.lobbyScene.fog = new THREE.FogExp2(0xa37c46, 0.0086);
            }

            this.lobbyCamera = new THREE.PerspectiveCamera(46, w / Math.max(1, h), 0.5, 420);
            this.lobbyCamera.position.set(0, 7.6, 30.5);
            if (typeof this.lobbyCamera.lookAt === "function") {
                this.lobbyCamera.lookAt(0.5, 4.4, -22);
            }

            // 1. Sunset Sky Dome (Deep Navy #0e2236 -> Antique Gold #d9a441 -> Warm Horizon #f4c86a)
            let skyTex = null;
            if (typeof document !== "undefined" && typeof document.createElement === "function") {
                const skyCanvas = document.createElement("canvas");
                if (skyCanvas && typeof skyCanvas.getContext === "function") {
                    skyCanvas.width = 64;
                    skyCanvas.height = 512;
                    const sctx = skyCanvas.getContext("2d");
                    if (sctx) {
                        const g = sctx.createLinearGradient(0, 0, 0, 512);
                        g.addColorStop(0.00, "#0b1c2d");
                        g.addColorStop(0.28, "#142b3b");
                        g.addColorStop(0.46, "#454c52");
                        g.addColorStop(0.56, "#b98a3b");
                        g.addColorStop(0.64, "#e8b959");
                        g.addColorStop(0.72, "#f4c86a");
                        g.addColorStop(1.00, "#145e6e");
                        sctx.fillStyle = g;
                        sctx.fillRect(0, 0, 64, 512);
                        skyTex = new THREE.CanvasTexture(skyCanvas);
                    }
                }
            }
            const skyDome = new THREE.Mesh(
                new THREE.SphereGeometry(210, 20, 12),
                new THREE.MeshBasicMaterial({
                    map: skyTex || undefined,
                    color: skyTex ? 0xffffff : 0x1e3c52,
                    side: THREE.BackSide,
                    fog: false,
                    depthWrite: false
                })
            );
            this.lobbyScene.add(skyDome);

            // Glowing Sunset Sun Disk + Soft Halo (low slightly right of center)
            const sunDisk = new THREE.Mesh(
                new THREE.CircleGeometry(9.5, 24),
                new THREE.MeshBasicMaterial({ color: 0xffe49e, fog: false, depthWrite: false })
            );
            sunDisk.position.set(4.5, 11.5, -135);
            this.lobbyScene.add(sunDisk);

            const sunGlowTex = this.createLobbyGlowTexture("rgba(255, 236, 168, 0.92)", "rgba(244, 192, 92, 0.42)");
            if (sunGlowTex && typeof THREE.Sprite === "function") {
                const sunGlow = new THREE.Sprite(new THREE.SpriteMaterial({
                    map: sunGlowTex,
                    color: 0xffd97d,
                    transparent: true,
                    blending: THREE.AdditiveBlending,
                    depthWrite: false,
                    fog: false
                }));
                sunGlow.position.set(4.5, 11.5, -134);
                sunGlow.scale.set(56, 56, 1);
                this.lobbyScene.add(sunGlow);
            }

            // 2. Golden Sunset Lights (Zero PointLight!)
            const hemi = new THREE.HemisphereLight(0x285678, 0xd9a441, 1.05);
            this.lobbyScene.add(hemi);

            const sunDir = new THREE.DirectionalLight(0xffcf70, 1.48);
            sunDir.position.set(10, 16, -68);
            this.lobbyScene.add(sunDir);

            const fillDir = new THREE.DirectionalLight(0x5293a8, 0.36);
            fillDir.position.set(-28, 18, 28);
            this.lobbyScene.add(fillDir);

            // 3. Animated Faceted Low-Poly Waves
            this.buildLobbyWaveMesh(this.graphicsQuality === "smooth");

            // Shared Matte Natural Flat-Shaded Low-Poly Materials (Low emissive 0.03-0.06 — Zero Plastic Sheen!)
            const flatMat = (hex, extra = {}) => new THREE.MeshLambertMaterial({
                color: hex,
                emissive: hex,
                emissiveIntensity: 0.04,
                flatShading: true,
                ...extra
            });
            const rockMat = flatMat(0x58656b);
            const rockDarkMat = flatMat(0x414d54);
            const rockWarmMat = flatMat(0x6b675e);
            const mossMat = flatMat(0x3a6f31);
            const hillMat = flatMat(0x3f7330);
            const hillDarkMat = flatMat(0x2a5324);
            const cliffBrownMat = flatMat(0x5c4734);
            const terraceMats = [flatMat(0x4b7f30), flatMat(0x638d34), flatMat(0x829b38), flatMat(0xa6a540), flatMat(0xc4a448)];
            const redWoodMat = flatMat(0x8c2322);
            const roofRedMat = flatMat(0xa42b28);
            const goldTrimMat = flatMat(0xd4a23e, { emissiveIntensity: 0.08 });
            const lhWhiteMat = flatMat(0xe8dec8);
            const lhRedMat = flatMat(0xb33328);

            // 4A. Left & Background Ha Long Karst Limestone Islands (Sculpted Multi-Crag Clusters — No Single Cylinders!)
            const karstSpecs = [
                { x: -34, z: -18, r: 5.2, h: 12.2, rot: 0.4 },
                { x: -24, z: -26, r: 3.8, h: 8.0, rot: 1.2 },
                { x: -17, z: -34, r: 5.0, h: 13.6, rot: 2.1 },
                { x: -21.5, z: -40, r: 3.0, h: 6.6, rot: 0.9 },
                { x: -7.5, z: -42, r: 3.4, h: 9.2, rot: 1.7 },
                { x: -39, z: -34, r: 5.8, h: 10.8, rot: 2.8 }
            ];
            karstSpecs.forEach((ks, idx) => {
                const g = new THREE.Group();
                // Multi-tiered jagged karst base & spires
                const baseCrag = new THREE.Mesh(new THREE.DodecahedronGeometry(ks.r * 0.95, 0), rockDarkMat);
                baseCrag.scale.set(1.22, 0.56, 1.05);
                baseCrag.position.y = ks.r * 0.28;
                g.add(baseCrag);

                const mainPeak = new THREE.Mesh(
                    new THREE.ConeGeometry(ks.r * 0.78, ks.h, 6),
                    idx % 2 === 0 ? rockMat : rockWarmMat
                );
                mainPeak.scale.set(0.95, 1.0, 0.82);
                mainPeak.position.set(0, ks.h * 0.48, 0);
                mainPeak.rotation.y = ks.rot;
                g.add(mainPeak);

                const sidePeak1 = new THREE.Mesh(new THREE.ConeGeometry(ks.r * 0.54, ks.h * 0.68, 5), rockDarkMat);
                sidePeak1.position.set(ks.r * 0.54, ks.h * 0.30, 0.45);
                sidePeak1.rotation.y = ks.rot + 0.8;
                g.add(sidePeak1);

                const sidePeak2 = new THREE.Mesh(new THREE.DodecahedronGeometry(ks.r * 0.46, 0), rockMat);
                sidePeak2.scale.set(1.0, 1.35, 0.9);
                sidePeak2.position.set(-ks.r * 0.48, ks.h * 0.36, -0.35);
                g.add(sidePeak2);

                // Layered moss-green foliage tufts clinging to karst ledges
                const cap1 = new THREE.Mesh(new THREE.DodecahedronGeometry(ks.r * 0.56, 0), mossMat);
                cap1.scale.set(1.12, 0.48, 0.95);
                cap1.position.set(0, ks.h * 0.84, 0);
                const cap2 = new THREE.Mesh(new THREE.DodecahedronGeometry(ks.r * 0.36, 0), hillMat);
                cap2.scale.set(1.1, 0.45, 0.9);
                cap2.position.set(ks.r * 0.50, ks.h * 0.58, 0.42);
                g.add(cap1, cap2);

                g.position.set(ks.x, -0.5, ks.z);
                this.lobbyScene.add(g);
            });

            // Distant misty mountain range along far horizon
            const farHills = [
                { x: -12, z: -64, r: 14, h: 8.5 },
                { x: 3.5, z: -66, r: 13, h: 7.2 },
                { x: 20, z: -58, r: 16, h: 11.5 }
            ];
            farHills.forEach((fh) => {
                const m = new THREE.Mesh(new THREE.ConeGeometry(fh.r, fh.h, 6), hillDarkMat);
                m.position.set(fh.x, fh.h * 0.36 - 0.6, fh.z);
                this.lobbyScene.add(m);
            });

            // 4B. Right Coastal Peninsula + Stepped Rice Terraces + Khue Van Cac Pavilion
            const rightCoast = new THREE.Group();
            const cliffBase = new THREE.Mesh(new THREE.CylinderGeometry(13.5, 16.5, 5.2, 8), cliffBrownMat);
            cliffBase.position.set(27, 1.4, -14);
            rightCoast.add(cliffBase);

            const grassPlateau = new THREE.Mesh(new THREE.CylinderGeometry(13.2, 13.8, 1.2, 8), hillMat);
            grassPlateau.position.set(27, 4.1, -14);
            rightCoast.add(grassPlateau);

            // Tall terraced hills behind the peninsula
            const bigHill1 = new THREE.Mesh(new THREE.ConeGeometry(13.5, 14.5, 7), hillMat);
            bigHill1.position.set(35, 9.5, -26);
            rightCoast.add(bigHill1);

            const bigHill2 = new THREE.Mesh(new THREE.ConeGeometry(10.5, 11.2, 6), hillDarkMat);
            bigHill2.position.set(24, 8.2, -31);
            rightCoast.add(bigHill2);

            // 5-Step Low-Poly Rice Terraces (Green -> Straw Gold)
            for (let t = 0; t < 5; t++) {
                const terr = new THREE.Mesh(
                    new THREE.BoxGeometry(11.5 - t * 1.4, 0.72, 6.2 - t * 0.75),
                    terraceMats[t % terraceMats.length]
                );
                terr.position.set(33.5 + t * 0.35, 4.7 + t * 0.72, -16.5 - t * 0.9);
                terr.rotation.y = -0.22;
                rightCoast.add(terr);
            }

            // Crimson Khue Van Cac Miniature Pavilion on Right Bluff
            const pavilion = new THREE.Group();
            const pavPlinth = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.6, 4.4), rockMat);
            pavPlinth.position.y = 0.3;
            pavilion.add(pavPlinth);
            [[-1.35, -1.35], [1.35, -1.35], [-1.35, 1.35], [1.35, 1.35]].forEach(([px, pz]) => {
                const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.42, 2.5, 0.42), redWoodMat);
                pillar.position.set(px, 1.8, pz);
                pavilion.add(pillar);
            });
            const pavUpper = new THREE.Mesh(new THREE.BoxGeometry(3.4, 1.45, 3.4), redWoodMat);
            pavUpper.position.y = 3.55;
            pavilion.add(pavUpper);
            const roof1 = new THREE.Mesh(new THREE.ConeGeometry(3.6, 1.25, 4), roofRedMat);
            roof1.rotation.y = Math.PI / 4;
            roof1.position.y = 3.1;
            pavilion.add(roof1);
            const roof2 = new THREE.Mesh(new THREE.ConeGeometry(2.85, 1.45, 4), roofRedMat);
            roof2.rotation.y = Math.PI / 4;
            roof2.position.y = 4.75;
            pavilion.add(roof2);
            const finial = new THREE.Mesh(new THREE.OctahedronGeometry(0.32, 0), goldTrimMat);
            finial.position.y = 5.65;
            pavilion.add(finial);
            pavilion.position.set(22.5, 4.65, -15.5);
            pavilion.rotation.y = -0.35;
            rightCoast.add(pavilion);

            // Low-Poly Trees along the green bluff
            [[18.2, 4.7, -14.2], [19.8, 4.7, -17.5], [25.6, 4.7, -12.8], [27.2, 4.7, -16.8], [16.5, 4.7, -19.2]].forEach(([tx, ty, tz], i) => {
                const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.22, 1.1, 5), cliffBrownMat);
                trunk.position.set(tx, ty + 0.55, tz);
                const crown = new THREE.Mesh(new THREE.DodecahedronGeometry(0.85 + (i % 2) * 0.22, 0), i % 2 === 0 ? mossMat : hillMat);
                crown.position.set(tx, ty + 1.45, tz);
                rightCoast.add(trunk, crown);
            });
            this.lobbyScene.add(rightCoast);

            // 4C. Iconic Red-and-White Striped Low-Poly Lighthouse + 360° Rotating Golden Beam
            const lhGroup = new THREE.Group();
            const lhBluff = new THREE.Mesh(new THREE.ConeGeometry(7.2, 5.4, 7), hillMat);
            lhBluff.position.y = 2.1;
            lhGroup.add(lhBluff);

            const stripeHeights = [1.3, 1.25, 1.2, 1.15, 1.1];
            let curY = 4.55;
            for (let s = 0; s < stripeHeights.length; s++) {
                const rBot = 1.38 - s * 0.13;
                const rTop = 1.25 - s * 0.13;
                const band = new THREE.Mesh(
                    new THREE.CylinderGeometry(rTop, rBot, stripeHeights[s], 8),
                    s % 2 === 0 ? lhRedMat : lhWhiteMat
                );
                band.position.y = curY + stripeHeights[s] * 0.5;
                lhGroup.add(band);
                curY += stripeHeights[s];
            }
            const gallery = new THREE.Mesh(new THREE.CylinderGeometry(1.05, 0.92, 0.28, 8), rockDarkMat);
            gallery.position.y = curY + 0.14;
            lhGroup.add(gallery);

            const lanternGlowMat = new THREE.MeshLambertMaterial({
                color: 0xfff7c2,
                emissive: 0xfef08a,
                emissiveIntensity: 1.0,
                flatShading: true
            });
            const lantern = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.68, 1.05, 8), lanternGlowMat);
            lantern.position.y = curY + 0.78;
            lhGroup.add(lantern);

            const lhCap = new THREE.Mesh(new THREE.ConeGeometry(0.95, 1.05, 8), lhRedMat);
            lhCap.position.y = curY + 1.78;
            lhGroup.add(lhCap);

            // Soft radial golden halo sprite on lighthouse lamp (Zero PointLight!)
            const lhGlowTex = this.createLobbyGlowTexture("rgba(255, 245, 185, 0.95)", "rgba(254, 224, 102, 0.45)");
            if (lhGlowTex && typeof THREE.Sprite === "function") {
                const lhSprite = new THREE.Sprite(new THREE.SpriteMaterial({
                    map: lhGlowTex,
                    color: 0xfef08a,
                    transparent: true,
                    blending: THREE.AdditiveBlending,
                    depthWrite: false
                }));
                lhSprite.position.set(0, curY + 0.8, 0);
                lhSprite.scale.set(7.8, 7.8, 1);
                lhGroup.add(lhSprite);
            }

            // 360° Rotating Soft Translucent Golden Light Beam (ConeGeometry, opacity 0.115, depthWrite: false)
            this.lobbyBeaconPivot = new THREE.Group();
            this.lobbyBeaconPivot.position.set(0, curY + 0.78, 0);
            const beamGeo = new THREE.ConeGeometry(4.0, 34, 14, 1, true);
            beamGeo.translate(0, -17, 0);
            beamGeo.rotateZ(-Math.PI / 2);
            const beamMat = new THREE.MeshBasicMaterial({
                color: 0xfef08a,
                transparent: true,
                opacity: 0.115,
                blending: THREE.AdditiveBlending,
                depthWrite: false,
                side: THREE.DoubleSide
            });
            const beam1 = new THREE.Mesh(beamGeo, beamMat);
            const beam2 = new THREE.Mesh(beamGeo, beamMat);
            beam2.rotation.y = Math.PI;
            this.lobbyBeaconPivot.add(beam1, beam2);
            lhGroup.add(this.lobbyBeaconPivot);

            lhGroup.position.set(8.2, -0.35, -24.5);
            this.lobbyScene.add(lhGroup);

            // 5. 5 Distinct Sailing Ships Cruising STRICTLY Along Bow Direction (+X = Math.atan2(-vz, vx))
            this.lobbyShips = [];
            const wakeGeo = new THREE.RingGeometry(0.45, 0.85, 12);
            wakeGeo.rotateX(-Math.PI / 2);
            const wakeMat = new THREE.MeshBasicMaterial({
                color: 0xf1f5f9,
                transparent: true,
                opacity: 0.36,
                side: THREE.DoubleSide,
                depthWrite: false
            });
            // 2 Hero ships closer in foreground + 3 mid/far ships cruising naturally across the bay
            const shipLanes = [
                { arch: 0, x: -9.5, z: 12.8, vx: 2.25, vz: -0.22, scale: 1.85 },  // Foreground Hero: Dragon Junk (L -> R)
                { arch: 1, x: 13.0, z: 7.4,  vx: -2.35, vz: -0.18, scale: 1.72 }, // Foreground Hero: Emerald Catamaran (R -> L)
                { arch: 2, x: -16.0, z: 0.2, vx: 2.05, vz: 0.16, scale: 1.48 },   // Midground: Ocean Clipper (L -> R)
                { arch: 3, x: 4.5,  z: -6.8, vx: -1.75, vz: -0.12, scale: 1.32 }, // Mid-Far: Golden Galley (R -> L)
                { arch: 4, x: -20.0, z: -14.2, vx: 1.55, vz: 0.10, scale: 1.15 }  // Far Bay: Imperial Bark (L -> R)
            ];
            if (typeof ProceduralModels !== "undefined" && typeof ProceduralModels.createPlayerShip === "function") {
                shipLanes.forEach((lane, i) => {
                    const ship = ProceduralModels.createPlayerShip(lane.arch, "", false);
                    if (ship.userData) {
                        ["ring", "innerDisc", "beaconPillar", "localRadarRing", "myArrowMarker"].forEach(k => {
                            if (ship.userData[k]) ship.userData[k].visible = false;
                        });
                    }
                    // Dial down emissiveIntensity to matte natural 0.04-0.08 so hulls & sails never look plastic!
                    if (typeof ship.traverse === "function") {
                        ship.traverse((child) => {
                            if (child && child.isMesh && child.material && typeof child.material.emissiveIntensity === "number") {
                                child.material.emissiveIntensity = Math.min(child.material.emissiveIntensity, 0.06);
                            }
                        });
                    }
                    const speed = Math.hypot(lane.vx, lane.vz) || 1;
                    const nx = lane.vx / speed;
                    const nz = lane.vz / speed;
                    const headingYaw = Math.atan2(-lane.vz, lane.vx);

                    ship.scale.setScalar(lane.scale);
                    ship.position.set(lane.x, 0.2, lane.z);
                    ship.rotation.y = headingYaw;
                    this.lobbyScene.add(ship);

                    // Subtle white foam wake rings trailing strictly behind the stern (-nx, -nz)
                    const wakes = [];
                    for (let wIdx = 0; wIdx < 2; wIdx++) {
                        const wk = new THREE.Mesh(wakeGeo, wakeMat.clone());
                        wk.position.set(lane.x - nx * (2.2 + wIdx * 1.9), 0.16, lane.z - nz * (2.2 + wIdx * 1.9));
                        this.lobbyScene.add(wk);
                        wakes.push({ mesh: wk, phase: wIdx * 0.5 + i * 0.17 });
                    }
                    this.lobbyShips.push({
                        mesh: ship,
                        lane,
                        baseZ: lane.z,
                        nx,
                        nz,
                        baseYaw: headingYaw,
                        wakes,
                        phase: i * 1.35
                    });
                });
            }

            // 6. 8 Drifting Low-Poly Sunset Clouds
            this.lobbyClouds = [];
            const cloudMat = flatMat(0xf5dfbe);
            const cloudSpecs = [
                { x: -34, y: 22.5, z: -26, s: 2.3, spd: 0.55 },
                { x: -16, y: 21.0, z: -38, s: 1.6, spd: 0.42 },
                { x: -24, y: 15.2, z: -48, s: 1.4, spd: 0.35 },
                { x: 12, y: 23.8, z: -32, s: 2.1, spd: 0.50 },
                { x: 32, y: 22.0, z: -24, s: 2.5, spd: 0.58 },
                { x: 8, y: 16.5, z: -42, s: 1.8, spd: 0.38 },
                { x: 36, y: 16.2, z: -36, s: 1.5, spd: 0.44 },
                { x: -42, y: 18.0, z: -32, s: 1.9, spd: 0.48 }
            ];
            cloudSpecs.forEach((cs) => {
                const cg = new THREE.Group();
                const p1 = new THREE.Mesh(new THREE.DodecahedronGeometry(1.7, 0), cloudMat);
                p1.scale.set(2.1, 0.72, 1.0);
                const p2 = new THREE.Mesh(new THREE.DodecahedronGeometry(1.3, 0), cloudMat);
                p2.position.set(1.7, -0.15, 0.15);
                p2.scale.set(1.6, 0.62, 0.9);
                const p3 = new THREE.Mesh(new THREE.DodecahedronGeometry(1.15, 0), cloudMat);
                p3.position.set(-1.6, -0.2, -0.1);
                p3.scale.set(1.5, 0.58, 0.85);
                cg.add(p1, p2, p3);
                cg.scale.setScalar(cs.s);
                cg.position.set(cs.x, cs.y, cs.z);
                this.lobbyScene.add(cg);
                this.lobbyClouds.push({ mesh: cg, speed: cs.spd });
            });

            // 7. 6 Low-Poly Flapping Seagulls Circling Lighthouse & Karst Islands
            this.lobbyGulls = [];
            const gullMat = new THREE.MeshBasicMaterial({ color: 0xfff8ea, side: THREE.DoubleSide });
            const wingGeo = new THREE.BoxGeometry(0.68, 0.04, 0.22);
            wingGeo.translate(0.34, 0, 0);
            const gullSpecs = [
                { cx: 11, cy: 14.5, cz: -25, r: 7.5, spd: 0.55, ph: 0.0 },
                { cx: 13, cy: 15.8, cz: -27, r: 9.2, spd: 0.48, ph: 1.5 },
                { cx: 9, cy: 13.8, cz: -23, r: 6.4, spd: 0.62, ph: 3.1 },
                { cx: -20, cy: 14.8, cz: -28, r: 8.0, spd: 0.50, ph: 0.9 },
                { cx: -23, cy: 16.0, cz: -31, r: 9.5, spd: 0.45, ph: 2.4 },
                { cx: -16, cy: 13.5, cz: -33, r: 7.2, spd: 0.58, ph: 4.2 }
            ];
            gullSpecs.forEach((gs) => {
                const gg = new THREE.Group();
                const leftW = new THREE.Mesh(wingGeo, gullMat);
                const rightW = new THREE.Mesh(wingGeo, gullMat);
                rightW.scale.x = -1;
                gg.add(leftW, rightW);
                this.lobbyScene.add(gg);
                this.lobbyGulls.push({ group: gg, leftW, rightW, ...gs });
            });

            // Gom toàn bộ cảnh Hải Đăng Hoàng Hôn mặc định vào 1 THREE.Group riêng để LobbySceneManager bật/tắt gọn
            const lighthouseGroup = new THREE.Group();
            lighthouseGroup.name = "lobby_theme_lighthouse_3d";
            const existingChildren = [...(this.lobbyScene.children || [])];
            existingChildren.forEach((child) => {
                if (child) lighthouseGroup.add(child);
            });
            this.lobbyScene.add(lighthouseGroup);
            this.lobbyLighthouseGroup = lighthouseGroup;

            // Khởi tạo LobbySceneManager đa chủ đề (lazy-init 4 theme mới + lưu localStorage)
            this.initLobbySceneManager();
        } catch (err) {
            this.lobbyScene = null;
            this.lobbyCamera = null;
        }
    }

    buildLobbyPlaceholderThemeGroup(spec) {
        const group = new THREE.Group();
        group.name = `lobby_theme_${spec.id}`;

        // 1. Sky dome gradient
        let skyTex = null;
        if (typeof document !== "undefined" && typeof document.createElement === "function") {
            const c = document.createElement("canvas");
            if (c && typeof c.getContext === "function") {
                c.width = 64;
                c.height = 512;
                const ctx = c.getContext("2d");
                if (ctx) {
                    const grad = ctx.createLinearGradient(0, 0, 0, 512);
                    const stops = spec.skyStops || ["#0d1b35", "#1c3d5e", "#4b79a1", "#12324a"];
                    stops.forEach((hex, idx) => grad.addColorStop(idx / Math.max(1, stops.length - 1), hex));
                    ctx.fillStyle = grad;
                    ctx.fillRect(0, 0, 64, 512);
                    skyTex = new THREE.CanvasTexture(c);
                }
            }
        }
        const sky = new THREE.Mesh(
            new THREE.SphereGeometry(210, 18, 12),
            new THREE.MeshBasicMaterial({
                map: skyTex || undefined,
                color: skyTex ? 0xffffff : spec.skyBg,
                side: THREE.BackSide,
                fog: false,
                depthWrite: false
            })
        );
        group.add(sky);

        // 2. Themed Lights (Ambient + Hemisphere + Directional)
        const amb = new THREE.AmbientLight(spec.ambColor || 0x8fb4cc, spec.ambIntensity || 0.72);
        const hemi = new THREE.HemisphereLight(spec.hemiSky || 0xdbeafe, spec.hemiGround || 0x16384d, spec.hemiIntensity || 0.62);
        const dir = new THREE.DirectionalLight(spec.dirColor || 0xffe4b5, spec.dirIntensity || 1.15);
        dir.position.set(22, 26, -32);
        group.add(amb, hemi, dir);

        // 3. Low-Poly Sea Plane Placeholder
        const seaGeo = new THREE.PlaneGeometry(240, 180, 22, 16);
        seaGeo.rotateX(-Math.PI / 2);
        const seaMat = new THREE.MeshLambertMaterial({
            color: spec.seaColor || 0x165e73,
            flatShading: true
        });
        const seaMesh = new THREE.Mesh(seaGeo, seaMat);
        seaMesh.position.set(0, 0, -24);
        group.add(seaMesh);
        group.userData.placeholderSea = seaMesh;
        return group;
    }

    buildLobbyHoiAnThemeGroup() {
        const group = new THREE.Group();
        group.name = "lobby_theme_hoian_3d";
        const state = {
            waterMesh: null,
            waterBaseXZ: null,
            stars: [],
            lanternPivots: [],
            lanternMats: [],
            glowSprites: [],
            pointLights: [],
            reflections: [],
            boats: [],
            hoaDang: []
        };
        group.userData.hoianState = state;

        // 1. Deep Night Sky Dome (#040d1d -> #071731 -> #0d2444)
        let skyTex = null;
        if (typeof document !== "undefined" && typeof document.createElement === "function") {
            const c = document.createElement("canvas");
            if (c && typeof c.getContext === "function") {
                c.width = 64;
                c.height = 512;
                const ctx = c.getContext("2d");
                if (ctx) {
                    const g = ctx.createLinearGradient(0, 0, 0, 512);
                    g.addColorStop(0.00, "#040c1c");
                    g.addColorStop(0.34, "#071731");
                    g.addColorStop(0.58, "#0b203f");
                    g.addColorStop(0.74, "#0e294c");
                    g.addColorStop(1.00, "#072638");
                    ctx.fillStyle = g;
                    ctx.fillRect(0, 0, 64, 512);
                    skyTex = new THREE.CanvasTexture(c);
                }
            }
        }
        const skyDome = new THREE.Mesh(
            new THREE.SphereGeometry(210, 20, 12),
            new THREE.MeshBasicMaterial({
                map: skyTex || undefined,
                color: skyTex ? 0xffffff : 0x071731,
                side: THREE.BackSide,
                fog: false,
                depthWrite: false
            })
        );
        group.add(skyDome);

        // 2. Crescent Moon (upper-right sky) + Soft Halo
        const moonGroup = new THREE.Group();
        moonGroup.position.set(17.5, 24.5, -78);
        const moonDisk = new THREE.Mesh(
            new THREE.CircleGeometry(3.3, 24),
            new THREE.MeshBasicMaterial({ color: 0xeef6ff, fog: false })
        );
        const moonCut = new THREE.Mesh(
            new THREE.CircleGeometry(2.85, 24),
            new THREE.MeshBasicMaterial({ color: 0x071832, fog: false })
        );
        moonCut.position.set(1.25, 0.55, 0.12);
        moonGroup.add(moonDisk, moonCut);
        if (typeof this.createLobbyGlowTexture === "function") {
            const moonHaloTex = this.createLobbyGlowTexture("rgba(220,242,255,0.40)", "rgba(120,185,240,0.11)");
            if (moonHaloTex) {
                const moonHalo = new THREE.Sprite(new THREE.SpriteMaterial({
                    map: moonHaloTex,
                    transparent: true,
                    depthWrite: false,
                    blending: THREE.AdditiveBlending,
                    fog: false
                }));
                moonHalo.scale.set(18.5, 18.5, 1);
                moonHalo.position.set(-0.3, 0, -0.2);
                moonGroup.add(moonHalo);
            }
        }
        group.add(moonGroup);

        // 3. 135 Twinkling Stars across Night Sky
        const starGeo = new THREE.OctahedronGeometry(0.18, 0);
        const starColors = [0xffffff, 0xfff3c4, 0xcbe7ff, 0xffe49e];
        const starMats = starColors.map((hex) => new THREE.MeshBasicMaterial({ color: hex, fog: false }));
        for (let i = 0; i < 135; i++) {
            const theta = ((i * 137.508) % 360) * (Math.PI / 180);
            const sx = (Math.sin(theta * 1.7 + i) * 76);
            const sy = 10 + ((i * 29.3) % 38);
            const sz = -64 - ((i * 13.7) % 45);
            const st = new THREE.Mesh(starGeo, starMats[i % starMats.length]);
            st.position.set(sx, sy, sz);
            const baseScale = 0.55 + ((i * 17) % 10) * 0.11;
            st.scale.setScalar(baseScale);
            group.add(st);
            state.stars.push({ mesh: st, baseScale, phase: i * 0.73, speed: 1.4 + (i % 5) * 0.45 });
        }

        // 4. True Night Contrast Lighting + 6 Warm Red-Orange Bank PointLights (3 Left + 3 Right)
        const amb = new THREE.AmbientLight(0x1a2a4a, 0.38);
        const hemi = new THREE.HemisphereLight(0x1e355e, 0x0a1628, 0.35);
        const moonDir = new THREE.DirectionalLight(0x7ca8e0, 0.32);
        moonDir.position.set(20, 32, -45);
        group.add(amb, hemi, moonDir);

        const bankLightConfigs = [
            { x: -12.6, y: 4.8, z: 12.0, color: 0xff6e24, phase: 0.3 },
            { x: -12.6, y: 4.9, z: -4.0, color: 0xff9e2c, phase: 1.7 },
            { x: -12.6, y: 4.8, z: -22.0, color: 0xff6e24, phase: 3.1 },
            { x: 12.6, y: 4.8, z: 10.5, color: 0xff9e2c, phase: 0.9 },
            { x: 12.6, y: 4.9, z: -6.5, color: 0xff6e24, phase: 2.4 },
            { x: 12.6, y: 4.8, z: -24.5, color: 0xff9e2c, phase: 4.2 }
        ];
        bankLightConfigs.forEach((cfg) => {
            const pl = new THREE.PointLight(cfg.color, 2.2, 18, 1.6);
            pl.position.set(cfg.x, cfg.y, cfg.z);
            group.add(pl);
            state.pointLights.push({ light: pl, base: 2.2, phase: cfg.phase });
        });

        // 5. Deep Navy-Teal Canal Water (#093147 -> #0d4a63) catching warm red-orange lantern light
        const segX = this.graphicsQuality === "smooth" ? 26 : 42;
        const segZ = this.graphicsQuality === "smooth" ? 28 : 44;
        const waterGeo = new THREE.PlaneGeometry(58, 145, segX, segZ);
        waterGeo.rotateX(-Math.PI / 2);
        const wPos = waterGeo.attributes && waterGeo.attributes.position;
        if (wPos) {
            const count = wPos.count;
            state.waterBaseXZ = new Float32Array(count * 2);
            const colors = new Float32Array(count * 3);
            const cCenter = new THREE.Color(0x0d4a63);
            const cEdge = new THREE.Color(0x093147);
            for (let i = 0; i < count; i++) {
                const vx = wPos.getX(i);
                const vz = wPos.getZ(i);
                state.waterBaseXZ[i * 2] = vx;
                state.waterBaseXZ[i * 2 + 1] = vz;
                const edgeT = Math.min(1, Math.abs(vx) / 16.5);
                colors[i * 3] = cCenter.r + (cEdge.r - cCenter.r) * edgeT;
                colors[i * 3 + 1] = cCenter.g + (cEdge.g - cCenter.g) * edgeT;
                colors[i * 3 + 2] = cCenter.b + (cEdge.b - cCenter.b) * edgeT;
            }
            if (typeof THREE.BufferAttribute === "function") {
                waterGeo.setAttribute("color", new THREE.BufferAttribute(colors, 3));
            }
        }
        const waterMesh = new THREE.Mesh(
            waterGeo,
            new THREE.MeshStandardMaterial({
                color: 0xffffff,
                vertexColors: true,
                roughness: 0.35,
                metalness: 0.2,
                flatShading: true
            })
        );
        waterMesh.position.set(0, 0, -26);
        group.add(waterMesh);
        state.waterMesh = waterMesh;

        // 6. Shared Low-Poly Materials for Hoi An Ancient Town & Saturated Red-Orange-Gold Silk Lanterns
        const woodPierMat = new THREE.MeshLambertMaterial({ color: 0x7c4b2c, flatShading: true });
        const woodDarkMat = new THREE.MeshLambertMaterial({ color: 0x3f2414, flatShading: true });
        const wallCreamMat = new THREE.MeshLambertMaterial({ color: 0xdcb06d, flatShading: true });
        const wallWarmMat = new THREE.MeshLambertMaterial({ color: 0xc99450, flatShading: true });
        const roofTileMat = new THREE.MeshLambertMaterial({ color: 0x3d2923, flatShading: true });
        const windowGlowMat = new THREE.MeshStandardMaterial({
            color: 0xffd27a,
            emissive: 0xffaa33,
            emissiveIntensity: 1.45,
            roughness: 0.35
        });
        const awningMat = new THREE.MeshLambertMaterial({ color: 0xc5ad8c, flatShading: true });

        // Saturated Hoi An Silk Lantern Palette: Vermilion Red, Vibrant Orange, Honey Gold
        const lanternPalette = [
            0xff2a2a, // Vermilion Red
            0xff6a00, // Vibrant Orange
            0xffb703, // Honey Gold
            0xe62e2d, // Crimson Silk
            0xff7b1c, // Warm Tangerine
            0xffd166  // Golden Silk
        ];
        const lanternMats = lanternPalette.map((hex) => new THREE.MeshStandardMaterial({
            color: hex,
            emissive: hex,
            emissiveIntensity: 1.85,
            roughness: 0.24
        }));
        state.lanternMats = lanternMats;

        const lanternGeo = new THREE.SphereGeometry(0.46, 8, 6);
        const capGeo = new THREE.CylinderGeometry(0.15, 0.15, 0.14, 6);
        const capMat = new THREE.MeshBasicMaterial({ color: 0x1d0f0a });
        const tasselGeo = new THREE.ConeGeometry(0.08, 0.34, 5);
        const tasselMat = new THREE.MeshBasicMaterial({ color: 0xcc1818 });
        const ropeMat = new THREE.MeshBasicMaterial({ color: 0x24140c });

        // Radial-gradient CanvasTexture helper for genuine warm lantern glow halos
        const createLanternHaloTex = (coreRgba, midRgba, outerRgba) => {
            if (typeof document === "undefined" || typeof document.createElement !== "function") return null;
            const canvas = document.createElement("canvas");
            if (!canvas || typeof canvas.getContext !== "function") return null;
            canvas.width = 128;
            canvas.height = 128;
            const ctx = canvas.getContext("2d");
            if (!ctx) return null;
            const grad = ctx.createRadialGradient(64, 64, 2, 64, 64, 62);
            grad.addColorStop(0.0, coreRgba);
            grad.addColorStop(0.28, midRgba);
            grad.addColorStop(0.62, outerRgba);
            grad.addColorStop(1.0, "rgba(255, 60, 0, 0)");
            ctx.fillStyle = grad;
            ctx.fillRect(0, 0, 128, 128);
            return new THREE.CanvasTexture(canvas);
        };

        const haloTexRed = createLanternHaloTex("rgba(255,244,205,0.96)", "rgba(255,70,38,0.68)", "rgba(210,20,16,0.22)");
        const haloTexOrange = createLanternHaloTex("rgba(255,248,214,0.96)", "rgba(255,124,20,0.68)", "rgba(235,68,8,0.20)");
        const haloTexGold = createLanternHaloTex("rgba(255,252,226,0.96)", "rgba(255,186,32,0.66)", "rgba(245,122,12,0.18)");
        const haloTextures = [haloTexRed, haloTexOrange, haloTexGold];

        const glowTexMoon = (typeof this.createLobbyGlowTexture === "function")
            ? this.createLobbyGlowTexture("rgba(190,235,255,0.36)", "rgba(56,189,248,0.07)")
            : null;

        const addGlowSprite = (parent, x, y, z, colorGroupIdx, scale = 3.2, baseOp = 0.75, phase = 0) => {
            const tex = haloTextures[colorGroupIdx % haloTextures.length];
            if (!tex) return null;
            const mat = new THREE.SpriteMaterial({
                map: tex,
                transparent: true,
                opacity: baseOp,
                depthWrite: false,
                blending: THREE.AdditiveBlending
            });
            const sp = new THREE.Sprite(mat);
            sp.position.set(x, y, z);
            sp.scale.set(scale, scale, 1);
            parent.add(sp);
            state.glowSprites.push({
                sprite: sp,
                baseScale: scale,
                baseOp,
                phase,
                speed: 1.7 + (colorGroupIdx % 3) * 0.35
            });
            return sp;
        };

        const addWaterReflection = (rx, rz, sx, sz, colorIdx, phase, customOp = null) => {
            const isMoon = colorIdx === 3;
            const tex = isMoon ? glowTexMoon : haloTextures[colorIdx % haloTextures.length];
            const baseOp = customOp !== null ? customOp : (isMoon ? 0.42 : (0.38 + (colorIdx % 3) * 0.07));
            const fallbackColors = [0xff2a2a, 0xff6a00, 0xffb703, 0x93c5fd];
            const mat = tex
                ? new THREE.MeshBasicMaterial({
                    map: tex,
                    transparent: true,
                    opacity: baseOp,
                    depthWrite: false,
                    blending: THREE.AdditiveBlending
                })
                : new THREE.MeshBasicMaterial({
                    color: fallbackColors[colorIdx % fallbackColors.length],
                    transparent: true,
                    opacity: baseOp,
                    depthWrite: false,
                    blending: THREE.AdditiveBlending
                });
            const rMesh = new THREE.Mesh(new THREE.PlaneGeometry(sx, sz), mat);
            rMesh.rotation.x = -Math.PI / 2;
            rMesh.position.set(rx, 0.09, rz);
            group.add(rMesh);
            state.reflections.push({ mesh: rMesh, baseX: rx, baseSx: sx, baseSz: sz, baseOp, phase });
        };

        // Soft moonlit shimmer trail down center canal
        for (let m = 0; m < 6; m++) {
            addWaterReflection(1.2 + Math.sin(m * 1.1) * 0.85, -6 - m * 8.0, 3.6 + (m % 2) * 1.1, 3.2, 3, m * 0.85, 0.34);
        }

        const createLantern = (x, y, z, colorIdx, scale = 1.0, haloScaleMult = 3.35) => {
            const pivot = new THREE.Group();
            pivot.position.set(x, y, z);
            const paletteIdx = ((colorIdx % lanternMats.length) + lanternMats.length) % lanternMats.length;
            const body = new THREE.Mesh(lanternGeo, lanternMats[paletteIdx]);
            body.scale.set(0.88 * scale, 1.16 * scale, 0.88 * scale);
            body.position.y = -0.54 * scale;
            const capTop = new THREE.Mesh(capGeo, capMat);
            capTop.scale.setScalar(scale);
            capTop.position.y = -0.05 * scale;
            const capBottom = new THREE.Mesh(capGeo, capMat);
            capBottom.scale.set(0.92 * scale, 0.85 * scale, 0.92 * scale);
            capBottom.position.y = -1.04 * scale;
            const tassel = new THREE.Mesh(tasselGeo, tasselMat);
            tassel.rotation.x = Math.PI;
            tassel.scale.setScalar(scale);
            tassel.position.y = -1.26 * scale;
            pivot.add(capTop, body, capBottom, tassel);

            // Additive radial glow halo sprite around each lantern
            addGlowSprite(
                pivot,
                0,
                -0.54 * scale,
                0,
                paletteIdx % 3,
                haloScaleMult * scale,
                0.75,
                x * 0.31 + z * 0.43 + colorIdx * 0.9
            );

            group.add(pivot);
            state.lanternPivots.push({ pivot, phase: x * 0.37 + z * 0.41, amp: 0.065 + (paletteIdx % 2) * 0.028 });
            return pivot;
        };

        // 7. Build Left & Right Wooden Piers, Stalls, Pier Lantern Strings & 2-Story Ancient Houses
        [-1, 1].forEach((side) => {
            const pierX = side * 12.6;
            const deck = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.45, 76), woodPierMat);
            deck.position.set(pierX, 0.95, -14);
            group.add(deck);

            // Vertical pilings & railing along water edge
            const edgeX = side * 10.2;
            const rail = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.16, 74), woodDarkMat);
            rail.position.set(edgeX, 2.05, -14);
            group.add(rail);
            for (let pz = 20; pz >= -48; pz -= 4.5) {
                const post = new THREE.Mesh(new THREE.BoxGeometry(0.28, 2.6, 0.28), woodDarkMat);
                post.position.set(edgeX, 0.95, pz);
                group.add(post);
            }

            // 2 Draped Lantern Strings along the wooden piers/posts (foreground & midground)
            const pierStringSpans = [
                { zStart: 15.5, zEnd: 6.5, count: 4, baseY: 3.15 },
                { zStart: -2.5, zEnd: -11.5, count: 4, baseY: 3.1 }
            ];
            pierStringSpans.forEach((span, si) => {
                // Tall end poles for pier lantern string
                [span.zStart, span.zEnd].forEach((pz) => {
                    const pole = new THREE.Mesh(new THREE.BoxGeometry(0.16, 2.4, 0.16), woodDarkMat);
                    pole.position.set(edgeX, 2.35, pz);
                    group.add(pole);
                });
                const spanLen = Math.abs(span.zEnd - span.zStart);
                const rope = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.05, spanLen), ropeMat);
                rope.position.set(edgeX, span.baseY + 0.18, (span.zStart + span.zEnd) * 0.5);
                group.add(rope);
                for (let li = 0; li < span.count; li++) {
                    const t = (li + 0.5) / span.count;
                    const lz = span.zStart + (span.zEnd - span.zStart) * t;
                    const sag = Math.sin(t * Math.PI) * 0.36;
                    const cIdx = (li + si * 2 + (side > 0 ? 1 : 0)) % 6;
                    createLantern(edgeX - side * 0.18, span.baseY - sag + 0.15, lz, cIdx, 0.72, 2.95);
                    // Elongated red-orange-gold vertical reflection right beneath pier lantern
                    addWaterReflection(
                        side * (9.15 - (li % 2) * 0.65),
                        lz + 0.9,
                        1.45,
                        5.2 + (li % 2) * 1.4,
                        cIdx % 3,
                        lz * 0.4 + si,
                        0.46
                    );
                }
            });

            // Crates, Barrels & Small Market Stalls on foreground pier
            [14.5, 4.5, -9.5].forEach((sz, idx) => {
                const stall = new THREE.Group();
                stall.position.set(side * 12.6, 1.18, sz);
                const counter = new THREE.Mesh(new THREE.BoxGeometry(1.7, 1.0, 2.6), woodDarkMat);
                counter.position.y = 0.5;
                const roof = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.12, 3.0), awningMat);
                roof.position.set(-side * 0.15, 2.35, 0);
                roof.rotation.z = side * 0.22;
                const p1 = new THREE.Mesh(new THREE.BoxGeometry(0.12, 2.3, 0.12), woodDarkMat);
                p1.position.set(-0.7, 1.15, 1.1);
                const p2 = p1.clone();
                p2.position.set(-0.7, 1.15, -1.1);
                const crate = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.75, 0.85), woodPierMat);
                crate.position.set(-side * 1.1, 0.38, 1.7);
                const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.34, 0.9, 8), woodDarkMat);
                barrel.position.set(-side * 1.05, 0.45, -1.55);
                stall.add(counter, roof, p1, p2, crate, barrel);
                group.add(stall);

                // Warm glowing lantern under stall awning
                createLantern(side * 11.4, 3.35, sz + (idx % 2 === 0 ? 0.5 : -0.4), (idx * 2 + (side > 0 ? 1 : 0)) % 6, 0.72, 2.9);
            });

            // 5 Two-story Hoi An Ancient Houses per bank
            const houseZs = [15, 3, -9, -21, -33];
            houseZs.forEach((hz, hi) => {
                const house = new THREE.Group();
                const houseW = 8.4;
                const houseD = 10.6;
                const houseH = hi % 2 === 0 ? 8.2 : 7.4;
                house.position.set(side * 19.2, 1.1, hz);

                const body = new THREE.Mesh(
                    new THREE.BoxGeometry(houseW, houseH, houseD),
                    hi % 2 === 0 ? wallCreamMat : wallWarmMat
                );
                body.position.y = houseH / 2;
                house.add(body);

                // Pitched dark yin-yang tile roof
                const roofPeak = new THREE.Mesh(new THREE.ConeGeometry(7.2, 2.7, 4), roofTileMat);
                roofPeak.rotation.y = Math.PI / 4;
                roofPeak.scale.set(1.0, 1.0, 1.18);
                roofPeak.position.y = houseH + 1.25;
                house.add(roofPeak);

                // 1st-floor awning eave facing the canal
                const eave = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.22, houseD + 0.3), roofTileMat);
                eave.position.set(-side * (houseW / 2 + 0.8), 3.7, 0);
                eave.rotation.z = side * 0.25;
                house.add(eave);

                // 2nd-floor wooden balcony rail facing canal
                const balc = new THREE.Mesh(new THREE.BoxGeometry(0.22, 1.05, houseD - 1.2), woodDarkMat);
                balc.position.set(-side * (houseW / 2 + 0.45), 4.45, 0);
                house.add(balc);

                // Warm glowing wooden windows & doorways (#ffaa33)
                const door = new THREE.Mesh(new THREE.BoxGeometry(0.18, 2.3, 2.1), windowGlowMat);
                door.position.set(-side * (houseW / 2 + 0.04), 1.35, 0);
                const win1 = new THREE.Mesh(new THREE.BoxGeometry(0.18, 1.45, 1.4), windowGlowMat);
                win1.position.set(-side * (houseW / 2 + 0.04), 5.8, -2.2);
                const win2 = win1.clone();
                win2.position.z = 2.2;
                house.add(door, win1, win2);

                group.add(house);

                // Dense 2-tier glowing lantern garlands along eaves (1st floor: 4, 2nd floor: 3)
                for (let li = 0; li < 4; li++) {
                    const lz = hz - 3.9 + li * 2.6;
                    const cIdx = (hi * 2 + li + (side > 0 ? 1 : 0)) % 6;
                    createLantern(side * 13.85, 4.75, lz, cIdx, 0.94, 3.45);
                }
                for (let li = 0; li < 3; li++) {
                    const lz = hz - 3.2 + li * 3.2;
                    const cIdx = (hi + li * 2 + (side > 0 ? 2 : 0)) % 6;
                    createLantern(side * 14.25, 7.65, lz, cIdx, 0.86, 3.25);
                    // Elongated vertical red-orange-gold reflection streaks beneath both banks
                    addWaterReflection(
                        side * (8.6 - (li % 2) * 1.15),
                        lz + 1.1,
                        1.75 + (li % 2) * 0.45,
                        6.4 + (hi % 2) * 1.4,
                        cIdx % 3,
                        hi * 1.3 + li * 0.8,
                        0.42 + (li % 2) * 0.1
                    );
                }
            });
        });

        // 8. Distant Misty Horizon Ancient Skyline (z = -56..-68)
        const farMat = new THREE.MeshLambertMaterial({ color: 0x102036, flatShading: true });
        const farRoofMat = new THREE.MeshLambertMaterial({ color: 0x0a1524, flatShading: true });
        for (let fi = -6; fi <= 6; fi++) {
            if (Math.abs(fi) <= 1) continue; // keep center horizon open for canal vista
            const fx = fi * 5.2 + (fi % 2) * 1.1;
            const fz = -58 - (Math.abs(fi) % 3) * 3.5;
            const fh = 3.2 + (Math.abs(fi * 3) % 4) * 0.9;
            const fhBox = new THREE.Mesh(new THREE.BoxGeometry(4.4, fh, 4.2), farMat);
            fhBox.position.set(fx, fh / 2, fz);
            const fhRoof = new THREE.Mesh(new THREE.ConeGeometry(3.5, 1.4, 4), farRoofMat);
            fhRoof.rotation.y = Math.PI / 4;
            fhRoof.position.set(fx, fh + 0.65, fz);
            group.add(fhBox, fhRoof);
            if (Math.abs(fi) % 2 === 0) {
                const cIdx = Math.abs(fi) % 3;
                const dot = new THREE.Mesh(new THREE.SphereGeometry(0.26, 6, 4), lanternMats[cIdx]);
                dot.position.set(fx, fh * 0.65, fz + 2.2);
                group.add(dot);
                addGlowSprite(group, fx, fh * 0.65, fz + 2.2, cIdx, 2.6, 0.58, fi * 0.7);
            }
        }

        // 9. Traditional Wooden Junk Sailing Boats (4 boats: 2 moored + 2 gliding) with 3 glowing prow lanterns
        const sailMat = new THREE.MeshLambertMaterial({ color: 0x99603a, side: THREE.DoubleSide, flatShading: true });
        const battenMat = new THREE.MeshBasicMaterial({ color: 0x3b2010 });
        const prowLanternGeo = new THREE.SphereGeometry(0.26, 6, 5);
        const createJunkBoat = (scale = 1.0, phaseSeed = 0) => {
            const b = new THREE.Group();
            const hull = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.95, 6.2), woodDarkMat);
            hull.position.y = 0.45;
            const bow = new THREE.Mesh(new THREE.ConeGeometry(1.18, 2.0, 4), woodDarkMat);
            bow.rotation.x = Math.PI / 2;
            bow.rotation.z = Math.PI / 4;
            bow.position.set(0, 0.55, 4.0);
            const stern = new THREE.Mesh(new THREE.BoxGeometry(2.0, 1.35, 1.8), woodPierMat);
            stern.position.set(0, 1.05, -2.0);
            const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.85, 1.7), windowGlowMat);
            cabin.position.set(0, 1.15, -1.1);
            const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.12, 6.8, 6), woodDarkMat);
            mast.position.set(0, 3.8, 0.3);
            const sail = new THREE.Mesh(new THREE.PlaneGeometry(0.1, 4.6), sailMat);
            sail.scale.set(34, 1, 1);
            sail.rotation.y = Math.PI / 2;
            sail.position.set(0.14, 4.3, 0.25);
            b.add(hull, bow, stern, cabin, mast, sail);

            // Horizontal ribs (battens) on junk sail
            for (let ri = 0; ri < 5; ri++) {
                const rib = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.08, 3.35), battenMat);
                rib.position.set(0.15, 2.55 + ri * 0.88, 0.25);
                b.add(rib);
            }
            // 3 glowing red-orange-gold lanterns hanging at prow & stern with additive glow halos
            const prowConfigs = [
                { x: -0.74, y: 1.72, z: 2.85, cIdx: 0 },
                { x: 0.74, y: 1.72, z: 2.85, cIdx: 1 },
                { x: 0.0, y: 1.98, z: 3.65, cIdx: 2 }
            ];
            prowConfigs.forEach((pc, pi) => {
                const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.75, 5), woodDarkMat);
                pole.position.set(pc.x, pc.y - 0.18, pc.z);
                const lm = new THREE.Mesh(prowLanternGeo, lanternMats[pc.cIdx]);
                lm.scale.set(0.92, 1.16, 0.92);
                lm.position.set(pc.x, pc.y, pc.z);
                b.add(pole, lm);
                addGlowSprite(b, pc.x, pc.y, pc.z, pc.cIdx, 2.45, 0.76, phaseSeed + pi * 1.1);
            });

            b.scale.setScalar(scale);
            return b;
        };

        const boatConfigs = [
            { x: -6.9, z: 6.5, yaw: 0.14, scale: 1.08, moving: false, speed: 0, phase: 0.0 },
            { x: 6.9, z: 3.5, yaw: -0.16, scale: 1.02, moving: false, speed: 0, phase: 1.6 },
            { x: -3.2, z: -16.0, yaw: 0.06, scale: 0.88, moving: true, speed: 1.15, phase: 2.8 },
            { x: 3.4, z: -32.0, yaw: -0.05, scale: 0.82, moving: true, speed: 0.92, phase: 4.1 }
        ];
        boatConfigs.forEach((bc, bi) => {
            const boat = createJunkBoat(bc.scale, bc.phase);
            boat.position.set(bc.x, 0.1, bc.z);
            boat.rotation.y = bc.yaw;
            group.add(boat);
            state.boats.push({ mesh: boat, ...bc });
            // Elongated warm red-orange reflection right beneath moored boat hulls
            if (!bc.moving) {
                addWaterReflection(bc.x, bc.z + 2.8, 2.1, 6.8, bi % 2, bc.phase + 0.5, 0.50);
                addWaterReflection(bc.x + (bc.x < 0 ? 0.9 : -0.9), bc.z + 1.4, 1.4, 5.2, 2, bc.phase + 1.4, 0.40);
            }
        });

        // 10. 18 Glowing Floating Lotus Lanterns (Đèn Hoa Đăng) with Golden-Orange Candle Core & Water Glow Halo
        const lotusOuterGeo = new THREE.ConeGeometry(0.38, 0.18, 6);
        const lotusInnerGeo = new THREE.ConeGeometry(0.24, 0.16, 6);
        const lotusOuterMat = new THREE.MeshStandardMaterial({
            color: 0xe63956,
            emissive: 0x7a1228,
            emissiveIntensity: 0.65,
            roughness: 0.45,
            flatShading: true
        });
        const lotusInnerMat = new THREE.MeshStandardMaterial({
            color: 0xff8fab,
            emissive: 0xff5a36,
            emissiveIntensity: 0.85,
            roughness: 0.35,
            flatShading: true
        });
        const candleGeo = new THREE.OctahedronGeometry(0.14, 0);
        for (let hi = 0; hi < 18; hi++) {
            const fl = new THREE.Group();
            const outerPetal = new THREE.Mesh(lotusOuterGeo, lotusOuterMat);
            outerPetal.rotation.x = Math.PI;
            outerPetal.position.y = 0.08;
            const innerPetal = new THREE.Mesh(lotusInnerGeo, lotusInnerMat);
            innerPetal.rotation.x = Math.PI;
            innerPetal.rotation.y = Math.PI / 6;
            innerPetal.position.y = 0.14;
            const flame = new THREE.Mesh(candleGeo, lanternMats[hi % 2 === 0 ? 2 : 1]);
            flame.scale.set(0.85, 1.35, 0.85);
            flame.position.y = 0.24;
            fl.add(outerPetal, innerPetal, flame);

            // Warm golden-orange aura illuminating the water around each hoa đăng
            addGlowSprite(fl, 0, 0.24, 0, hi % 2 === 0 ? 2 : 1, 1.85, 0.72, hi * 0.95);

            const fx = -7.6 + ((hi * 3.7) % 15.2);
            const fz = -46 + ((hi * 4.3) % 66);
            fl.position.set(fx, 0.08, fz);
            group.add(fl);
            state.hoaDang.push({
                mesh: fl,
                baseX: fx,
                z: fz,
                speed: 0.7 + (hi % 4) * 0.22,
                phase: hi * 0.95
            });
        }

        return group;
    }

    updateLobbyHoiAnTheme(elapsed, delta, group) {
        if (!group || !group.userData || !group.userData.hoianState) return;
        const st = group.userData.hoianState;

        // 1. Gentle Sin-Wave Canal Displacement
        if (st.waterMesh && st.waterBaseXZ) {
            const shouldStep = this.graphicsQuality !== "smooth" || (this._frameCount % 2 === 0);
            if (shouldStep) {
                const geo = st.waterMesh.geometry;
                const pos = geo && geo.attributes && geo.attributes.position;
                if (pos) {
                    const base = st.waterBaseXZ;
                    for (let i = 0; i < pos.count; i++) {
                        const vx = base[i * 2];
                        const vz = base[i * 2 + 1];
                        const wy = Math.sin(vx * 0.24 + elapsed * 1.35) * 0.11 + Math.cos(vz * 0.18 + elapsed * 1.05) * 0.09;
                        pos.setY(i, wy);
                    }
                    pos.needsUpdate = true;
                    geo.computeVertexNormals();
                }
            }
        }

        // 2. Elongated Red-Orange-Gold Water Reflections swaying & stretching with waves
        for (let i = 0; i < st.reflections.length; i++) {
            const r = st.reflections[i];
            const waveX = Math.sin(elapsed * 2.0 + r.phase);
            const waveZ = Math.cos(elapsed * 1.65 + r.phase * 1.3);
            r.mesh.position.x = r.baseX + waveX * 0.24;
            r.mesh.scale.x = 1 + waveX * 0.14;
            r.mesh.scale.y = 1 + waveZ * 0.13;
            if (r.mesh.material) {
                r.mesh.material.opacity = r.baseOp * (0.82 + 0.18 * Math.sin(elapsed * 2.4 + r.phase));
            }
        }

        // 3. Gentle Breeze Lantern Sway + Smooth Out-of-Phase Candlelight Flicker (Glow Sprites + 6 PointLights)
        for (let i = 0; i < st.lanternPivots.length; i++) {
            const l = st.lanternPivots[i];
            l.pivot.rotation.z = Math.sin(elapsed * 1.45 + l.phase) * l.amp;
            l.pivot.rotation.x = Math.cos(elapsed * 1.1 + l.phase) * (l.amp * 0.55);
        }
        for (let i = 0; i < st.lanternMats.length; i++) {
            st.lanternMats[i].emissiveIntensity = 1.72 + Math.sin(elapsed * 2.0 + i * 1.45) * 0.22;
        }
        if (st.glowSprites) {
            for (let i = 0; i < st.glowSprites.length; i++) {
                const g = st.glowSprites[i];
                const breath = Math.sin(elapsed * g.speed + g.phase) * 0.65 + Math.cos(elapsed * (g.speed * 1.45) + g.phase * 1.7) * 0.35;
                const sc = g.baseScale * (1 + breath * 0.075);
                g.sprite.scale.set(sc, sc, 1);
                if (g.sprite.material) {
                    g.sprite.material.opacity = Math.max(0.25, Math.min(0.92, g.baseOp * (0.90 + breath * 0.12)));
                }
            }
        }
        for (let i = 0; i < st.pointLights.length; i++) {
            const pl = st.pointLights[i];
            const flicker = Math.sin(elapsed * 2.15 + pl.phase) * 0.20 + Math.cos(elapsed * 3.1 + pl.phase * 1.5) * 0.08;
            pl.light.intensity = pl.base + flicker;
        }

        // 4. Twinkling Night Stars
        for (let i = 0; i < st.stars.length; i++) {
            const s = st.stars[i];
            const sc = s.baseScale * (0.7 + 0.35 * Math.sin(elapsed * s.speed + s.phase));
            s.mesh.scale.setScalar(sc);
        }

        // 5. Bobbing & Gliding Wooden Junk Boats
        for (let i = 0; i < st.boats.length; i++) {
            const b = st.boats[i];
            if (b.moving) {
                b.mesh.position.z += b.speed * delta;
                if (b.mesh.position.z > 22) b.mesh.position.z = -46;
            }
            const bob = Math.sin(elapsed * 1.45 + b.phase);
            b.mesh.position.y = 0.08 + bob * 0.12;
            b.mesh.rotation.z = Math.sin(elapsed * 1.15 + b.phase) * 0.045;
            b.mesh.rotation.x = Math.cos(elapsed * 1.3 + b.phase) * 0.025;
        }

        // 6. Floating Flower Lanterns (Đèn Hoa Đăng) drifting from far to near
        for (let i = 0; i < st.hoaDang.length; i++) {
            const h = st.hoaDang[i];
            h.z += h.speed * delta;
            if (h.z > 22) h.z = -46;
            h.mesh.position.z = h.z;
            h.mesh.position.x = h.baseX + Math.sin(elapsed * 0.8 + h.phase) * 0.45;
            h.mesh.position.y = 0.09 + Math.sin(elapsed * 1.8 + h.phase) * 0.07;
            h.mesh.rotation.y += delta * 0.35;
        }

        // 7. Gentle Mouse Parallax Camera down the Canal
        if (this.lobbyCamera) {
            const lerpF = Math.min(1, delta * 3.0);
            this.lobbyParallaxX += (this.lobbyMouseX - this.lobbyParallaxX) * lerpF;
            this.lobbyParallaxY += (this.lobbyMouseY - this.lobbyParallaxY) * lerpF;
            this.lobbyCamera.position.set(
                this.lobbyParallaxX * 1.8 + Math.sin(elapsed * 0.18) * 0.35,
                5.3 - this.lobbyParallaxY * 0.65 + Math.cos(elapsed * 0.22) * 0.12,
                26.2
            );
            if (typeof this.lobbyCamera.lookAt === "function") {
                this.lobbyCamera.lookAt(
                    this.lobbyParallaxX * 0.45,
                    3.1 - this.lobbyParallaxY * 0.2,
                    -28
                );
            }
        }
    }

    buildLobbyHaLongThemeGroup() {
        const group = new THREE.Group();
        group.name = "lobby_theme_halong_3d";
        const state = {
            waterMesh: null,
            waterBaseXZ: null,
            sparkles: [],
            sunReflections: [],
            sunHalo: null,
            boats: [],
            clouds: [],
            gulls: []
        };
        group.userData.halongState = state;

        // 1. Warm Sunrise Sky Dome (#2e7db8 top -> #7ec8d9 mid -> #ffd28c -> #ffae63 horizon, fog: false)
        let skyTex = null;
        if (typeof document !== "undefined" && typeof document.createElement === "function") {
            const c = document.createElement("canvas");
            if (c && typeof c.getContext === "function") {
                c.width = 64;
                c.height = 512;
                const ctx = c.getContext("2d");
                if (ctx) {
                    const g = ctx.createLinearGradient(0, 0, 0, 512);
                    g.addColorStop(0.00, "#246da8");
                    g.addColorStop(0.22, "#2e7db8");
                    g.addColorStop(0.46, "#7ec8d9");
                    g.addColorStop(0.62, "#ffd28c");
                    g.addColorStop(0.75, "#ffae63");
                    g.addColorStop(1.00, "#1a8fa3");
                    ctx.fillStyle = g;
                    ctx.fillRect(0, 0, 64, 512);
                    skyTex = new THREE.CanvasTexture(c);
                }
            }
        }
        const skyDome = new THREE.Mesh(
            new THREE.SphereGeometry(220, 22, 14),
            new THREE.MeshBasicMaterial({
                map: skyTex || undefined,
                color: skyTex ? 0xffffff : 0x2e7db8,
                side: THREE.BackSide,
                fog: false,
                depthWrite: false
            })
        );
        group.add(skyDome);

        // 2. Soft 3-Layer Sunrise Glow near Horizon (NO harsh fan rays!)
        const sunPos = { x: -11.5, y: 8.6, z: -94 };

        // Layer 1: Glowing Warm Cream-Gold Sun Core (#fff6d6, fog: false)
        const sunSphere = new THREE.Mesh(
            new THREE.SphereGeometry(4.1, 16, 12),
            new THREE.MeshBasicMaterial({ color: 0xfff6d6, fog: false })
        );
        sunSphere.position.set(sunPos.x, sunPos.y, sunPos.z);
        group.add(sunSphere);

        // Helper for custom radial-gradient sunrise CanvasTexture
        const createDawnRadialTex = (stops) => {
            if (typeof document === "undefined" || typeof document.createElement !== "function") return null;
            const canvas = document.createElement("canvas");
            if (!canvas || typeof canvas.getContext !== "function") return null;
            canvas.width = 256;
            canvas.height = 256;
            const ctx = canvas.getContext("2d");
            if (!ctx) return null;
            const grad = ctx.createRadialGradient(128, 128, 4, 128, 128, 126);
            stops.forEach(([offset, color]) => grad.addColorStop(offset, color));
            ctx.fillStyle = grad;
            ctx.fillRect(0, 0, 256, 256);
            return new THREE.CanvasTexture(canvas);
        };

        // Layer 2: Soft Radial Sun Halo Sprite (golden center -> peach-orange -> transparent)
        const sunHaloTex = createDawnRadialTex([
            [0.0, "rgba(255, 224, 130, 0.95)"],
            [0.42, "rgba(255, 158, 74, 0.45)"],
            [1.0, "rgba(255, 130, 50, 0)"]
        ]);
        if (sunHaloTex) {
            const halo = new THREE.Sprite(new THREE.SpriteMaterial({
                map: sunHaloTex,
                transparent: true,
                depthWrite: false,
                blending: THREE.AdditiveBlending,
                fog: false
            }));
            halo.position.set(sunPos.x, sunPos.y, sunPos.z + 1.0);
            halo.scale.set(36, 36, 1);
            group.add(halo);
            state.sunHalo = halo;
        }

        // Layer 3: Wide Thin Horizontal Dawn Horizon Glow (#ffbe6b, opacity 0.32)
        const horizonGlowTex = createDawnRadialTex([
            [0.0, "rgba(255, 190, 107, 0.92)"],
            [0.5, "rgba(255, 168, 92, 0.44)"],
            [1.0, "rgba(255, 140, 70, 0)"]
        ]);
        if (horizonGlowTex) {
            const horizonGlow = new THREE.Sprite(new THREE.SpriteMaterial({
                map: horizonGlowTex,
                transparent: true,
                opacity: 0.32,
                depthWrite: false,
                blending: THREE.AdditiveBlending,
                fog: false
            }));
            horizonGlow.position.set(sunPos.x * 0.6, 5.2, sunPos.z - 2.0);
            horizonGlow.scale.set(145, 24, 1);
            group.add(horizonGlow);
        }

        // 3. Balanced Warm Dawn Lighting (Sun Directional + Hemisphere + Front Fill so boats & sails stay vibrant)
        const hemi = new THREE.HemisphereLight(0xffdcb0, 0x1c6e7d, 0.95);
        const sunDir = new THREE.DirectionalLight(0xffd18c, 1.5);
        sunDir.position.set(-26, 20, -55);
        const frontFill = new THREE.DirectionalLight(0xa8e0eb, 0.45);
        frontFill.position.set(14, 16, 44);
        group.add(hemi, sunDir, frontFill);

        // 4. Emerald Bay Water (#1a8fa3) with Low-Poly Waves & Shimmering Golden Sunrise Reflection Strip
        const segX = this.graphicsQuality === "smooth" ? 28 : 48;
        const segZ = this.graphicsQuality === "smooth" ? 28 : 46;
        const waterGeo = new THREE.PlaneGeometry(190, 170, segX, segZ);
        waterGeo.rotateX(-Math.PI / 2);
        const wPos = waterGeo.attributes && waterGeo.attributes.position;
        if (wPos) {
            const count = wPos.count;
            state.waterBaseXZ = new Float32Array(count * 2);
            const colors = new Float32Array(count * 3);
            const cDeep = new THREE.Color(0x147b8f);
            const cEmerald = new THREE.Color(0x1a8fa3);
            const cWarmDawn = new THREE.Color(0xe6b578);
            for (let i = 0; i < count; i++) {
                const vx = wPos.getX(i);
                const vz = wPos.getZ(i);
                state.waterBaseXZ[i * 2] = vx;
                state.waterBaseXZ[i * 2 + 1] = vz;
                const depthT = Math.min(1, Math.max(0, (vz + 70) / 140));
                let r = cDeep.r + (cEmerald.r - cDeep.r) * (0.35 + depthT * 0.65);
                let g = cDeep.g + (cEmerald.g - cDeep.g) * (0.35 + depthT * 0.65);
                let b = cDeep.b + (cEmerald.b - cDeep.b) * (0.35 + depthT * 0.65);
                const sunLineX = -9.5 * (1 - depthT) - 2.2 * depthT;
                const sunBand = Math.max(0, 1 - Math.abs(vx - sunLineX) / 11.5) * (1 - depthT * 0.35) * 0.24;
                r += (cWarmDawn.r - r) * sunBand;
                g += (cWarmDawn.g - g) * sunBand;
                b += (cWarmDawn.b - b) * sunBand;
                colors[i * 3] = r;
                colors[i * 3 + 1] = g;
                colors[i * 3 + 2] = b;
            }
            if (typeof THREE.BufferAttribute === "function") {
                waterGeo.setAttribute("color", new THREE.BufferAttribute(colors, 3));
            }
        }
        const waterMesh = new THREE.Mesh(
            waterGeo,
            new THREE.MeshStandardMaterial({
                color: 0xffffff,
                vertexColors: true,
                flatShading: true,
                roughness: 0.44,
                metalness: 0.12
            })
        );
        waterMesh.position.set(0, 0, -26);
        group.add(waterMesh);
        state.waterMesh = waterMesh;

        // Shimmering Golden-Orange Sunrise Reflection Path on Water beneath Sun Direction
        const seaGlowTex = createDawnRadialTex([
            [0.0, "rgba(255, 214, 128, 0.85)"],
            [0.45, "rgba(255, 166, 78, 0.42)"],
            [1.0, "rgba(255, 130, 50, 0)"]
        ]);
        for (let ri = 0; ri < 7; ri++) {
            const t = ri / 6;
            const rz = -58 + t * 68;
            const rx = -9.5 * (1 - t) - 2.2 * t;
            const sx = 9.5 - t * 3.8;
            const sz = 9.0 + (ri % 2) * 3.5;
            const baseOp = 0.34 - t * 0.10;
            const rMat = new THREE.MeshBasicMaterial({
                map: seaGlowTex || undefined,
                color: seaGlowTex ? 0xffffff : 0xffbe6b,
                transparent: true,
                opacity: baseOp,
                depthWrite: false,
                blending: THREE.AdditiveBlending
            });
            const strip = new THREE.Mesh(new THREE.PlaneGeometry(sx, sz), rMat);
            strip.rotation.x = -Math.PI / 2;
            strip.position.set(rx, 0.10, rz);
            group.add(strip);
            state.sunReflections.push({ mesh: strip, baseX: rx, baseOp, phase: ri * 0.95 });
        }

        // 5. 22 Delicate Sparkling Sunlight Glints on Emerald Water
        const sparkleGeo = new THREE.OctahedronGeometry(0.12, 0);
        const sparkleMat = new THREE.MeshBasicMaterial({ color: 0xfff3c4 });
        for (let i = 0; i < 22; i++) {
            const sp = new THREE.Mesh(sparkleGeo, sparkleMat);
            const sx = -15 + ((i * 5.7) % 28);
            const sz = -44 + ((i * 7.1) % 58);
            sp.position.set(sx, 0.14, sz);
            group.add(sp);
            state.sparkles.push({ mesh: sp, phase: i * 0.93, speed: 2.0 + (i % 4) * 0.55 });
        }

        // 6. Natural Sculpted Limestone Karst Islands (Deformed Icosahedron Rocks + Layered Polyhedral Canopies — ZERO cylinders/cones!)
        const rockMats = [
            new THREE.MeshLambertMaterial({ color: 0x5d6d70, flatShading: true }),
            new THREE.MeshLambertMaterial({ color: 0x4d5e58, flatShading: true }),
            new THREE.MeshLambertMaterial({ color: 0x67787b, flatShading: true })
        ];
        const foliageMats = [
            new THREE.MeshLambertMaterial({ color: 0x3a7d44, flatShading: true }),
            new THREE.MeshLambertMaterial({ color: 0x569c46, flatShading: true }),
            new THREE.MeshLambertMaterial({ color: 0x74b857, flatShading: true })
        ];

        const createSculptedRockGeo = (radius, height, sx, sz, seed) => {
            const geo = new THREE.IcosahedronGeometry(radius, 1);
            const pos = geo.attributes && geo.attributes.position;
            if (pos) {
                for (let i = 0; i < pos.count; i++) {
                    let vx = pos.getX(i);
                    let vy = pos.getY(i);
                    let vz = pos.getZ(i);
                    const n1 = Math.sin(vx * 0.9 + seed) * Math.cos(vz * 0.85 - seed * 0.7);
                    const n2 = Math.cos(vy * 1.1 + seed * 1.3);
                    const horizJitter = 1 + n1 * 0.24 + n2 * 0.12;
                    // Flatten bottom into a sturdy coastal base, taper upper rock slightly
                    let normY = (vy / radius + 1) * 0.5; // 0 at bottom, 1 at top
                    if (normY < 0.18) {
                        normY = 0;
                    }
                    const baseFlare = 1.24 - normY * 0.52;
                    vx = vx * sx * baseFlare * horizJitter;
                    vz = vz * sz * baseFlare * horizJitter;
                    vy = normY * height * (1 + n1 * 0.10);
                    pos.setXYZ(i, vx, vy, vz);
                }
                pos.needsUpdate = true;
                if (typeof geo.computeVertexNormals === "function") geo.computeVertexNormals();
            }
            return geo;
        };

        const createFoliageBlobGeo = (radius, seed) => {
            const geo = new THREE.IcosahedronGeometry(radius, 0);
            const pos = geo.attributes && geo.attributes.position;
            if (pos) {
                for (let i = 0; i < pos.count; i++) {
                    const vx = pos.getX(i);
                    const vy = pos.getY(i);
                    const vz = pos.getZ(i);
                    const j = 1 + Math.sin(vx * 1.7 + seed) * 0.18 + Math.cos(vz * 1.5 - seed) * 0.14;
                    pos.setXYZ(i, vx * j, vy * 0.62 * j, vz * j);
                }
                pos.needsUpdate = true;
                if (typeof geo.computeVertexNormals === "function") geo.computeVertexNormals();
            }
            return geo;
        };

        const createNaturalKarstIsland = (spec, idx) => {
            const isl = new THREE.Group();
            isl.position.set(spec.x, -0.45, spec.z);
            isl.rotation.y = spec.rot || 0;

            spec.masses.forEach((m, mi) => {
                const seed = idx * 4.7 + mi * 2.3;
                const rockGeo = createSculptedRockGeo(m.r, m.h, m.sx || 1.15, m.sz || 0.95, seed);
                const rock = new THREE.Mesh(rockGeo, rockMats[(idx + mi) % rockMats.length]);
                rock.position.set(m.ox, 0, m.oz);
                isl.add(rock);

                // Layered flattened polyhedral tree canopies hugging the summit & upper slopes
                const canopyCount = 4 + (mi === 0 ? 2 : 0);
                for (let ci = 0; ci < canopyCount; ci++) {
                    const ang = (ci / canopyCount) * Math.PI * 2 + seed * 0.4;
                    const isTop = ci < 2;
                    const rad = m.r * (isTop ? 0.62 : 0.46) * (0.85 + (ci % 3) * 0.12);
                    const dist = isTop ? m.r * 0.22 * ci : m.r * 0.56;
                    const cy = isTop ? m.h * (0.94 - ci * 0.06) : m.h * (0.68 + (ci % 2) * 0.12);
                    const canopy = new THREE.Mesh(
                        createFoliageBlobGeo(rad, seed + ci * 1.9),
                        foliageMats[(idx + mi + ci) % foliageMats.length]
                    );
                    canopy.position.set(
                        m.ox + Math.cos(ang) * dist * (m.sx || 1.1),
                        cy,
                        m.oz + Math.sin(ang) * dist * (m.sz || 0.95)
                    );
                    canopy.rotation.y = ang;
                    isl.add(canopy);
                }
            });

            group.add(isl);
        };

        // Diverse V-frame Ha Long karst clusters (broad low islands, asymmetric twin peaks, sea stacks — open center bay!)
        const karstIslands = [
            // Foreground Left (tall twin-peak + low coastal shoulder)
            {
                x: -26.0, z: 9.0, rot: 0.25,
                masses: [
                    { ox: 0, oz: 0, r: 4.8, h: 12.6, sx: 1.25, sz: 0.95 },
                    { ox: 4.8, oz: -2.0, r: 3.6, h: 8.4, sx: 1.15, sz: 1.0 },
                    { ox: -3.6, oz: 2.6, r: 3.1, h: 5.8, sx: 1.2, sz: 0.9 }
                ]
            },
            // Foreground Right (broad dramatic headland)
            {
                x: 27.0, z: 7.5, rot: -0.35,
                masses: [
                    { ox: 0, oz: 0, r: 5.2, h: 13.2, sx: 1.2, sz: 1.0 },
                    { ox: -5.2, oz: -1.6, r: 3.7, h: 8.8, sx: 1.15, sz: 0.95 },
                    { ox: 3.8, oz: 3.2, r: 3.0, h: 6.2, sx: 1.1, sz: 0.9 }
                ]
            },
            // Midground Left (asymmetric double-hump island)
            {
                x: -22.5, z: -14.0, rot: 0.55,
                masses: [
                    { ox: 0, oz: 0, r: 4.4, h: 11.4, sx: 1.2, sz: 0.92 },
                    { ox: 4.2, oz: 1.2, r: 3.0, h: 7.2, sx: 1.15, sz: 0.9 }
                ]
            },
            // Low broad islet mid-left
            {
                x: -14.5, z: -6.5, rot: 1.1,
                masses: [
                    { ox: 0, oz: 0, r: 2.8, h: 5.6, sx: 1.4, sz: 0.95 },
                    { ox: -2.2, oz: 0.9, r: 1.9, h: 3.8, sx: 1.15, sz: 0.9 }
                ]
            },
            // Midground Right (grand 3-peak karst massif)
            {
                x: 20.5, z: -16.0, rot: 2.0,
                masses: [
                    { ox: 0, oz: 0, r: 5.0, h: 12.8, sx: 1.22, sz: 0.96 },
                    { ox: -4.5, oz: -1.4, r: 3.4, h: 8.5, sx: 1.1, sz: 0.95 },
                    { ox: 4.1, oz: 1.8, r: 3.0, h: 6.8, sx: 1.18, sz: 0.9 }
                ]
            },
            // Outer Mid-Right Island
            {
                x: 32.0, z: -26.0, rot: 0.85,
                masses: [
                    { ox: 0, oz: 0, r: 4.3, h: 10.4, sx: 1.25, sz: 0.92 },
                    { ox: -3.8, oz: 1.6, r: 2.9, h: 6.6, sx: 1.1, sz: 0.9 }
                ]
            },
            // Background Karst Layer
            {
                x: -33.5, z: -38.0, rot: 0.4,
                masses: [
                    { ox: 0, oz: 0, r: 5.2, h: 12.2, sx: 1.3, sz: 0.95 },
                    { ox: 5.2, oz: -1.0, r: 3.8, h: 8.8, sx: 1.15, sz: 0.9 }
                ]
            },
            {
                x: -19.5, z: -48.0, rot: 1.4,
                masses: [
                    { ox: 0, oz: 0, r: 4.2, h: 9.8, sx: 1.25, sz: 0.92 },
                    { ox: 3.6, oz: 0.8, r: 2.8, h: 6.4, sx: 1.15, sz: 0.9 }
                ]
            },
            {
                x: 14.5, z: -52.0, rot: 2.2,
                masses: [
                    { ox: 0, oz: 0, r: 4.6, h: 11.2, sx: 1.25, sz: 0.92 },
                    { ox: -4.0, oz: 1.2, r: 3.2, h: 7.6, sx: 1.15, sz: 0.9 }
                ]
            },
            {
                x: 30.0, z: -46.0, rot: 1.7,
                masses: [
                    { ox: 0, oz: 0, r: 4.8, h: 11.8, sx: 1.2, sz: 0.95 },
                    { ox: 4.4, oz: -1.2, r: 3.4, h: 8.2, sx: 1.15, sz: 0.9 }
                ]
            }
        ];
        karstIslands.forEach(createNaturalKarstIsland);

        // Distant Misty Horizon Mountain Range (soft lavender-gold silhouettes for multi-layer depth)
        const distantMtnMat = new THREE.MeshLambertMaterial({ color: 0xbfa8b2, flatShading: true });
        [
            { x: -46, z: -76, r: 7.5, h: 11.5, sx: 1.8 },
            { x: -28, z: -80, r: 6.4, h: 9.2, sx: 1.9 },
            { x: 4, z: -82, r: 6.8, h: 9.6, sx: 2.1 },
            { x: 24, z: -78, r: 7.2, h: 10.8, sx: 1.9 },
            { x: 44, z: -74, r: 7.8, h: 12.0, sx: 1.8 }
        ].forEach((dm, di) => {
            const mMesh = new THREE.Mesh(
                createSculptedRockGeo(dm.r, dm.h, dm.sx, 0.85, 40 + di * 3.1),
                distantMtnMat
            );
            mMesh.position.set(dm.x, -0.8, dm.z);
            group.add(mMesh);
        });

        // 7. 4 Ha Long Junk Boats Sailing DIAGONALLY (35°–60° to camera) with Bright Terracotta-Orange Sails (#c96d34)
        const hullMat = new THREE.MeshLambertMaterial({ color: 0x6b4426, flatShading: true });
        const trimDeckMat = new THREE.MeshLambertMaterial({ color: 0x9e673b, flatShading: true });
        const sailMat = new THREE.MeshLambertMaterial({ color: 0xc96d34, side: THREE.DoubleSide, flatShading: true });
        const ribMat = new THREE.MeshBasicMaterial({ color: 0x4d250d });
        const wakeMat = new THREE.MeshBasicMaterial({
            color: 0xffffff,
            transparent: true,
            opacity: 0.45,
            side: THREE.DoubleSide,
            depthWrite: false
        });

        const createTrapezoidSailGeo = (botW, topW, h) => {
            const shape = new THREE.Shape();
            shape.moveTo(-botW * 0.5, 0);
            shape.lineTo(botW * 0.5, 0);
            shape.lineTo(topW * 0.42, h);
            shape.lineTo(-topW * 0.58, h * 0.88);
            shape.closePath();
            return new THREE.ShapeGeometry(shape);
        };
        const mainSailGeo = createTrapezoidSailGeo(3.2, 2.3, 4.1);
        const aftSailGeo = createTrapezoidSailGeo(2.25, 1.65, 2.95);

        const createHaLongJunk = (scale = 1.0) => {
            const boat = new THREE.Group();
            const hullMid = new THREE.Mesh(new THREE.BoxGeometry(1.95, 0.82, 4.8), hullMat);
            hullMid.position.y = 0.42;
            const bow = new THREE.Mesh(new THREE.ConeGeometry(1.02, 2.1, 4), hullMat);
            bow.rotation.x = Math.PI / 2;
            bow.rotation.z = Math.PI / 4;
            bow.position.set(0, 0.56, 3.35);
            const stern = new THREE.Mesh(new THREE.BoxGeometry(1.75, 1.05, 1.4), hullMat);
            stern.position.set(0, 0.65, -2.55);
            const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.55, 0.62, 2.3), trimDeckMat);
            cabin.position.set(0, 1.0, -0.85);
            boat.add(hullMid, bow, stern, cabin);

            // Main trapezoidal bat-wing sail (front-center)
            const mast1 = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.1, 5.6, 6), hullMat);
            mast1.position.set(0, 3.1, 0.85);
            const sail1 = new THREE.Mesh(mainSailGeo, sailMat);
            sail1.rotation.y = Math.PI / 2;
            sail1.position.set(0.14, 1.45, 0.85);
            boat.add(mast1, sail1);
            for (let ri = 0; ri < 4; ri++) {
                const y = 1.9 + ri * 0.88;
                const w = 3.05 - ri * 0.24;
                const rib = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.065, w), ribMat);
                rib.position.set(0.15, y, 0.85);
                boat.add(rib);
            }

            // Secondary trapezoidal bat-wing sail (aft)
            const mast2 = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 4.3, 6), hullMat);
            mast2.position.set(0, 2.55, -1.6);
            const sail2 = new THREE.Mesh(aftSailGeo, sailMat);
            sail2.rotation.y = Math.PI / 2;
            sail2.position.set(0.14, 1.38, -1.6);
            boat.add(mast2, sail2);
            for (let ri = 0; ri < 3; ri++) {
                const y = 1.78 + ri * 0.76;
                const w = 2.1 - ri * 0.18;
                const rib = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.055, w), ribMat);
                rib.position.set(0.15, y, -1.6);
                boat.add(rib);
            }

            // Thin translucent white V-shaped wake foam trailing behind stern (-Z)
            const wakeL = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 6.2), wakeMat);
            wakeL.rotation.x = -Math.PI / 2;
            wakeL.rotation.z = -0.22;
            wakeL.position.set(-0.95, 0.07, -5.8);
            const wakeR = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 6.2), wakeMat);
            wakeR.rotation.x = -Math.PI / 2;
            wakeR.rotation.z = 0.22;
            wakeR.position.set(0.95, 0.07, -5.8);
            boat.add(wakeL, wakeR);

            boat.scale.setScalar(scale);
            return boat;
        };

        const boatConfigs = [
            { x: -11.0, z: 9.5, vx: 1.05, vz: -0.78, minX: -20, maxX: 18, minZ: -38, maxZ: 16, scale: 1.12, phase: 0.2 },
            { x: 10.5, z: 4.5, vx: -0.95, vz: -0.68, minX: -18, maxX: 20, minZ: -38, maxZ: 16, scale: 1.02, phase: 1.8 },
            { x: -4.5, z: -12.5, vx: 0.78, vz: -0.52, minX: -22, maxX: 22, minZ: -42, maxZ: 14, scale: 0.78, phase: 3.1 },
            { x: 6.0, z: -24.0, vx: -0.68, vz: -0.42, minX: -22, maxX: 22, minZ: -42, maxZ: 12, scale: 0.62, phase: 4.5 }
        ];
        boatConfigs.forEach((bc) => {
            const mesh = createHaLongJunk(bc.scale);
            mesh.position.set(bc.x, 0.08, bc.z);
            mesh.rotation.y = Math.atan2(bc.vx, bc.vz);
            group.add(mesh);
            state.boats.push({ mesh, ...bc, startX: bc.x, startZ: bc.z });
        });

        // 8. 7 Warm Peach-Sunlit Low-Poly Dawn Clouds (#fff3e0 + warm peach emissive #ff9e64)
        const cloudMat = new THREE.MeshStandardMaterial({
            color: 0xfff3e0,
            emissive: 0xff9e64,
            emissiveIntensity: 0.28,
            roughness: 0.9,
            flatShading: true,
            fog: false
        });
        const puffGeo = new THREE.IcosahedronGeometry(2.2, 0);
        const cloudSpecs = [
            { x: -34, y: 24.5, z: -52, s: 1.35, spd: 0.62, puffs: 5 },
            { x: -14, y: 20.5, z: -64, s: 0.98, spd: 0.48, puffs: 4 },
            { x: 6, y: 23.5, z: -58, s: 1.15, spd: 0.56, puffs: 4 },
            { x: 28, y: 25.5, z: -48, s: 1.42, spd: 0.68, puffs: 5 },
            { x: 40, y: 19.5, z: -62, s: 0.95, spd: 0.50, puffs: 3 },
            { x: -44, y: 18.0, z: -66, s: 1.12, spd: 0.44, puffs: 4 },
            { x: 18, y: 18.5, z: -72, s: 0.88, spd: 0.40, puffs: 3 }
        ];
        cloudSpecs.forEach((cs, idx) => {
            const cg = new THREE.Group();
            const offsets = [
                [0, 0.15, 0, 1.55, 0.48, 0.95],
                [2.4, -0.18, 0.25, 1.18, 0.42, 0.82],
                [-2.3, -0.22, -0.2, 1.15, 0.40, 0.80],
                [1.1, 0.42, -0.35, 0.95, 0.42, 0.75],
                [-1.1, 0.35, 0.3, 0.92, 0.38, 0.72]
            ];
            for (let p = 0; p < cs.puffs; p++) {
                const [ox, oy, oz, sx, sy, sz] = offsets[p];
                const puff = new THREE.Mesh(puffGeo, cloudMat);
                puff.position.set(ox, oy, oz);
                puff.scale.set(sx, sy, sz);
                puff.rotation.y = (idx + p) * 0.7;
                cg.add(puff);
            }
            cg.position.set(cs.x, cs.y, cs.z);
            cg.scale.setScalar(cs.s);
            group.add(cg);
            state.clouds.push({ group: cg, speed: cs.spd });
        });

        // 9. 6 Circling Low-Poly Seagulls at Distance
        const wingGeo = new THREE.BoxGeometry(0.9, 0.06, 0.22);
        wingGeo.translate(0.44, 0, 0);
        const gullMat = new THREE.MeshBasicMaterial({ color: 0xfff8eb });
        const gullSpecs = [
            { cx: -7, cy: 13.8, cz: -28, r: 8.2, spd: 0.50, ph: 0.0 },
            { cx: 5, cy: 15.0, cz: -34, r: 9.6, spd: 0.44, ph: 1.2 },
            { cx: -13, cy: 12.6, cz: -24, r: 6.6, spd: 0.58, ph: 2.3 },
            { cx: 12, cy: 13.8, cz: -30, r: 7.4, spd: 0.48, ph: 3.5 },
            { cx: -1, cy: 15.8, cz: -40, r: 10.2, spd: 0.42, ph: 4.7 },
            { cx: 8, cy: 12.8, cz: -38, r: 7.8, spd: 0.54, ph: 5.6 }
        ];
        gullSpecs.forEach((gs) => {
            const gg = new THREE.Group();
            const leftW = new THREE.Mesh(wingGeo, gullMat);
            const rightW = new THREE.Mesh(wingGeo, gullMat);
            rightW.scale.x = -1;
            gg.add(leftW, rightW);
            group.add(gg);
            state.gulls.push({ group: gg, leftW, rightW, ...gs });
        });

        return group;
    }

    updateLobbyHaLongTheme(elapsed, delta, group) {
        if (!group || !group.userData || !group.userData.halongState) return;
        const st = group.userData.halongState;

        // 1. Continuous Smooth Low-Poly Emerald Bay Wave Displacement
        if (st.waterMesh && st.waterBaseXZ) {
            const shouldStep = this.graphicsQuality !== "smooth" || (this._frameCount % 2 === 0);
            if (shouldStep) {
                const geo = st.waterMesh.geometry;
                const pos = geo && geo.attributes && geo.attributes.position;
                if (pos) {
                    const base = st.waterBaseXZ;
                    for (let i = 0; i < pos.count; i++) {
                        const vx = base[i * 2];
                        const vz = base[i * 2 + 1];
                        const wy = Math.sin(vx * 0.16 + elapsed * 1.25) * 0.12 + Math.cos(vz * 0.14 + elapsed * 1.0) * 0.10;
                        pos.setY(i, wy);
                    }
                    pos.needsUpdate = true;
                    geo.computeVertexNormals();
                }
            }
        }

        // 2. Gentle Sparkling Sunlight Glints & Shimmering Sunrise Reflection Strip on Water
        for (let i = 0; i < st.sparkles.length; i++) {
            const sp = st.sparkles[i];
            const s = Math.max(0.05, Math.sin(elapsed * sp.speed + sp.phase));
            sp.mesh.scale.setScalar(s * 1.05);
            sp.mesh.rotation.y += delta * 1.6;
        }
        if (st.sunReflections) {
            for (let i = 0; i < st.sunReflections.length; i++) {
                const sr = st.sunReflections[i];
                const wave = Math.sin(elapsed * 1.65 + sr.phase);
                sr.mesh.position.x = sr.baseX + wave * 0.45;
                sr.mesh.scale.x = 1 + wave * 0.10;
                if (sr.mesh.material) {
                    sr.mesh.material.opacity = sr.baseOp * (0.84 + 0.16 * Math.cos(elapsed * 1.9 + sr.phase));
                }
            }
        }
        if (st.sunHalo) {
            const hs = 36 + Math.sin(elapsed * 0.8) * 1.4;
            st.sunHalo.scale.set(hs, hs, 1);
        }

        // 3. Diagonal Cruising & Bobbing Ha Long Junk Boats (35°–60° angle to showcase twin sails)
        for (let i = 0; i < st.boats.length; i++) {
            const b = st.boats[i];
            b.x += b.vx * delta;
            b.z += b.vz * delta;
            if (b.z < b.minZ || b.x > b.maxX || b.x < b.minX) {
                b.x = b.startX;
                b.z = b.startZ;
            }
            const swayX = Math.sin(elapsed * 0.55 + b.phase) * 0.25;
            b.mesh.position.set(b.x + swayX, 0.08 + Math.sin(elapsed * 1.55 + b.phase) * 0.10, b.z);
            b.mesh.rotation.y = Math.atan2(b.vx, b.vz) + Math.sin(elapsed * 0.55 + b.phase) * 0.04;
            b.mesh.rotation.z = Math.sin(elapsed * 1.3 + b.phase) * 0.048;
            b.mesh.rotation.x = Math.cos(elapsed * 1.45 + b.phase) * 0.025;
        }

        // 4. Drifting Warm Dawn Clouds
        for (let i = 0; i < st.clouds.length; i++) {
            const c = st.clouds[i];
            c.group.position.x += c.speed * delta;
            if (c.group.position.x > 60) c.group.position.x = -60;
        }

        // 5. Circling Flapping Seagulls
        for (let i = 0; i < st.gulls.length; i++) {
            const g = st.gulls[i];
            const ang = elapsed * g.spd + g.ph;
            g.group.position.set(
                g.cx + Math.cos(ang) * g.r,
                g.cy + Math.sin(elapsed * 1.3 + g.ph) * 0.38,
                g.cz + Math.sin(ang) * g.r * 0.55
            );
            g.group.rotation.y = -ang;
            const flap = Math.sin(elapsed * 7.4 + g.ph * 2) * 0.54;
            g.leftW.rotation.z = flap;
            g.rightW.rotation.z = -flap;
        }

        // 6. Gentle Mouse Parallax Camera overlooking Ha Long Bay
        if (this.lobbyCamera) {
            const lerpF = Math.min(1, delta * 3.0);
            this.lobbyParallaxX += (this.lobbyMouseX - this.lobbyParallaxX) * lerpF;
            this.lobbyParallaxY += (this.lobbyMouseY - this.lobbyParallaxY) * lerpF;
            this.lobbyCamera.position.set(
                this.lobbyParallaxX * 2.1 + Math.sin(elapsed * 0.16) * 0.42,
                8.4 - this.lobbyParallaxY * 0.72 + Math.cos(elapsed * 0.2) * 0.14,
                29.2
            );
            if (typeof this.lobbyCamera.lookAt === "function") {
                this.lobbyCamera.lookAt(
                    this.lobbyParallaxX * 0.48,
                    4.2 - this.lobbyParallaxY * 0.22,
                    -26
                );
            }
        }
    }

    buildLobbyMekongThemeGroup() {
        const group = new THREE.Group();
        group.name = "lobby_theme_mekong_3d";
        const state = {
            waterMesh: null,
            waterBaseXZ: null,
            sparkles: [],
            ripples: [],
            boats: [],
            palmCrowns: [],
            cayBeoPoles: [],
            flags: [],
            lotuses: [],
            butterflies: [],
            clouds: [],
            birds: [],
            riverCenterX: null
        };
        group.userData.mekongState = state;

        // Gentle organic S-curve for the Mekong river channel (wide foreground, curving gracefully into the distance)
        const riverCenterX = (z) => Math.sin((z - 16) * 0.032) * 5.2 - Math.max(0, -14 - z) * 0.075;
        const riverHalfWidth = (z) => {
            const t = Math.max(0, Math.min(1, (18 - z) / 76));
            return 16.4 - t * 3.8 + Math.sin(z * 0.08) * 0.9;
        };
        state.riverCenterX = riverCenterX;

        // 1. Bright Sunny Morning Sky Dome (#29a8eb top -> #7ad7f7 mid -> #fff5cc warm cream horizon, fog: false)
        let skyTex = null;
        if (typeof document !== "undefined" && typeof document.createElement === "function") {
            const c = document.createElement("canvas");
            if (c && typeof c.getContext === "function") {
                c.width = 64;
                c.height = 512;
                const ctx = c.getContext("2d");
                if (ctx) {
                    const g = ctx.createLinearGradient(0, 0, 0, 512);
                    g.addColorStop(0.00, "#1c94db");
                    g.addColorStop(0.24, "#29a8eb");
                    g.addColorStop(0.50, "#7ad7f7");
                    g.addColorStop(0.69, "#d6f5f9");
                    g.addColorStop(0.79, "#fff5cc");
                    g.addColorStop(1.00, "#2bc0cc");
                    ctx.fillStyle = g;
                    ctx.fillRect(0, 0, 64, 512);
                    skyTex = new THREE.CanvasTexture(c);
                }
            }
        }
        const skyDome = new THREE.Mesh(
            new THREE.SphereGeometry(210, 20, 12),
            new THREE.MeshBasicMaterial({
                map: skyTex || undefined,
                color: skyTex ? 0xffffff : 0x29a8eb,
                side: THREE.BackSide,
                fog: false,
                depthWrite: false
            })
        );
        group.add(skyDome);

        // Warm Cheerful Morning Sun (#ffea9e, fog: false) upper-right
        const sunPos = { x: 14.5, y: 25.0, z: -84 };
        const sunDisk = new THREE.Mesh(
            new THREE.CircleGeometry(4.3, 20),
            new THREE.MeshBasicMaterial({ color: 0xffea9e, fog: false })
        );
        sunDisk.position.set(sunPos.x, sunPos.y, sunPos.z);
        group.add(sunDisk);
        if (typeof this.createLobbyGlowTexture === "function") {
            const haloTex = this.createLobbyGlowTexture("rgba(255,242,185,0.55)", "rgba(255,226,140,0.12)");
            if (haloTex) {
                const halo = new THREE.Sprite(new THREE.SpriteMaterial({
                    map: haloTex,
                    transparent: true,
                    depthWrite: false,
                    blending: THREE.AdditiveBlending,
                    fog: false
                }));
                halo.position.set(sunPos.x, sunPos.y, sunPos.z + 0.8);
                halo.scale.set(26, 26, 1);
                group.add(halo);
            }
        }

        // 2. Front-Top-Right Bright Morning Sunlight (Fixes backlighting! Boats, fruits, houses & palms glow brightly!)
        const amb = new THREE.AmbientLight(0xffffff, 0.45);
        const hemi = new THREE.HemisphereLight(0xb8f0ff, 0x62b858, 1.05);
        const sunDir = new THREE.DirectionalLight(0xfff6df, 1.65);
        sunDir.position.set(18, 28, 22);
        group.add(amb, hemi, sunDir);

        // 3. Bright Turquoise Mekong River (#2bc0cc -> #45d6d6, roughness: 0.35, metalness: 0.05)
        const segX = this.graphicsQuality === "smooth" ? 28 : 44;
        const segZ = this.graphicsQuality === "smooth" ? 30 : 46;
        const waterGeo = new THREE.PlaneGeometry(150, 165, segX, segZ);
        waterGeo.rotateX(-Math.PI / 2);
        const wPos = waterGeo.attributes && waterGeo.attributes.position;
        if (wPos) {
            const count = wPos.count;
            state.waterBaseXZ = new Float32Array(count * 2);
            const colors = new Float32Array(count * 3);
            const cDeep = new THREE.Color(0x2bc0cc);
            const cBright = new THREE.Color(0x45d6d6);
            const cWarmSun = new THREE.Color(0x9cf0ea);
            for (let i = 0; i < count; i++) {
                const vx = wPos.getX(i);
                const vz = wPos.getZ(i);
                state.waterBaseXZ[i * 2] = vx;
                state.waterBaseXZ[i * 2 + 1] = vz;
                const worldZ = vz - 24;
                const cx = riverCenterX(worldZ);
                const hw = riverHalfWidth(worldZ);
                const edgeT = Math.min(1, Math.abs(vx - cx) / (hw + 2));
                let r = cBright.r + (cDeep.r - cBright.r) * edgeT;
                let g = cBright.g + (cDeep.g - cBright.g) * edgeT;
                let b = cBright.b + (cDeep.b - cBright.b) * edgeT;
                const sunTrack = Math.max(0, 1 - Math.abs(vx - (cx + 2.4)) / 10.5) * 0.28;
                r += (cWarmSun.r - r) * sunTrack;
                g += (cWarmSun.g - g) * sunTrack;
                b += (cWarmSun.b - b) * sunTrack;
                colors[i * 3] = r;
                colors[i * 3 + 1] = g;
                colors[i * 3 + 2] = b;
            }
            if (typeof THREE.BufferAttribute === "function") {
                waterGeo.setAttribute("color", new THREE.BufferAttribute(colors, 3));
            }
        }
        const waterMesh = new THREE.Mesh(
            waterGeo,
            new THREE.MeshStandardMaterial({
                color: 0xffffff,
                vertexColors: true,
                flatShading: true,
                roughness: 0.35,
                metalness: 0.05
            })
        );
        waterMesh.position.set(0, 0, -24);
        group.add(waterMesh);
        state.waterMesh = waterMesh;

        // 4. 36 Sparkling Sunlit Water Glints across the Turquoise River
        const spGeo = new THREE.OctahedronGeometry(0.13, 0);
        const spMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
        for (let i = 0; i < 36; i++) {
            const sz = -46 + ((i * 5.3) % 64);
            const cx = riverCenterX(sz);
            const sp = new THREE.Mesh(spGeo, spMat);
            sp.position.set(cx - 10.0 + ((i * 4.7) % 20), 0.13, sz);
            group.add(sp);
            state.sparkles.push({ mesh: sp, phase: i * 0.77, speed: 2.2 + (i % 5) * 0.42 });
        }

        // 5. Fresh Tropical Materials for Riverbanks, Palms, Banana Groves, Flowers & Warm Stilt Houses
        const earthMat = new THREE.MeshLambertMaterial({ color: 0x997049, flatShading: true });
        const grassFreshA = new THREE.MeshLambertMaterial({ color: 0x43b549, flatShading: true });
        const grassFreshB = new THREE.MeshLambertMaterial({ color: 0x6ad145, flatShading: true });
        const grassFreshC = new THREE.MeshLambertMaterial({ color: 0x8ee04e, flatShading: true });
        const grassMats = [grassFreshA, grassFreshB, grassFreshC];
        const trunkMat = new THREE.MeshLambertMaterial({ color: 0x9c6d44, flatShading: true });
        const palmLeafMatA = new THREE.MeshLambertMaterial({ color: 0x43b549, flatShading: true, side: THREE.DoubleSide });
        const palmLeafMatB = new THREE.MeshLambertMaterial({ color: 0x6ad145, flatShading: true, side: THREE.DoubleSide });
        const bananaLeafMat = new THREE.MeshLambertMaterial({ color: 0x76d64b, flatShading: true, side: THREE.DoubleSide });
        const cocoGreenMat = new THREE.MeshLambertMaterial({ color: 0x5ec43d, flatShading: true });
        const woodMat = new THREE.MeshLambertMaterial({ color: 0xb8824c, flatShading: true });
        const woodDarkMat = new THREE.MeshLambertMaterial({ color: 0x70492a, flatShading: true });
        const woodHullMat = new THREE.MeshLambertMaterial({ color: 0x82522d, flatShading: true });
        const thatchMat = new THREE.MeshLambertMaterial({ color: 0xe8c574, flatShading: true });
        const bambooMat = new THREE.MeshLambertMaterial({ color: 0xd4b26a, flatShading: true });

        // Bright Bougainvillea & Yellow Bank Flower Materials
        const bougPinkMat = new THREE.MeshLambertMaterial({ color: 0xff4d8d, flatShading: true });
        const bougCoralMat = new THREE.MeshLambertMaterial({ color: 0xff758f, flatShading: true });
        const yellowFlowerMat = new THREE.MeshLambertMaterial({ color: 0xffd166, flatShading: true });
        const flagPalette = [0xff4d4f, 0xffca28, 0x22c55e, 0x38bdf8, 0xff6b9d];
        const flagMats = flagPalette.map((hex) => new THREE.MeshLambertMaterial({ color: hex, side: THREE.DoubleSide, flatShading: true }));
        const flagGeo = new THREE.ConeGeometry(0.16, 0.32, 3);
        const ropeMat = new THREE.MeshBasicMaterial({ color: 0x5c3c22 });

        const createFlowerBush = (x, z, isBougainvillea = true, scale = 1.0) => {
            const fg = new THREE.Group();
            fg.position.set(x, 1.35, z);
            const base = new THREE.Mesh(new THREE.DodecahedronGeometry(1.05, 0), grassFreshA);
            base.scale.set(1.2, 0.72, 1.1);
            fg.add(base);
            const bloomMat = isBougainvillea ? bougPinkMat : yellowFlowerMat;
            const bloomAlt = isBougainvillea ? bougCoralMat : yellowFlowerMat;
            for (let bi = 0; bi < 6; bi++) {
                const ang = (bi / 6) * Math.PI * 2 + 0.4;
                const b = new THREE.Mesh(new THREE.DodecahedronGeometry(0.34 + (bi % 2) * 0.1, 0), bi % 2 === 0 ? bloomMat : bloomAlt);
                b.position.set(Math.cos(ang) * 0.72, 0.42 + (bi % 3) * 0.16, Math.sin(ang) * 0.72);
                fg.add(b);
            }
            fg.scale.setScalar(scale);
            group.add(fg);
        };

        const addFlagString = (parent, x1, y1, z1, x2, y2, z2, count = 6, seed = 0) => {
            const dx = x2 - x1, dy = y2 - y1, dz = z2 - z1;
            const len = Math.sqrt(dx * dx + dy * dy + dz * dz);
            const rope = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, len, 4), ropeMat);
            rope.position.set((x1 + x2) * 0.5, (y1 + y2) * 0.5, (z1 + z2) * 0.5);
            rope.lookAt(x2, y2, z2);
            rope.rotateX(Math.PI / 2);
            parent.add(rope);
            for (let i = 0; i < count; i++) {
                const t = (i + 0.5) / count;
                const sag = Math.sin(t * Math.PI) * 0.22;
                const fl = new THREE.Mesh(flagGeo, flagMats[(i + seed) % flagMats.length]);
                fl.rotation.x = Math.PI;
                fl.position.set(x1 + dx * t, y1 + dy * t - sag - 0.16, z1 + dz * t);
                parent.add(fl);
                state.flags.push({ mesh: fl, phase: seed + i * 0.75 });
            }
        };

        // Curved Organic Coconut Palm with 5 Leaning Trunk Segments & 7-8 Multi-Segment Drooping Fronds
        const createCoconutPalm = (x, z, leanAngleY, leanStrength = 0.45, height = 9.2, phase = 0) => {
            const palm = new THREE.Group();
            palm.position.set(x, 0.55, z);
            const dirX = Math.cos(leanAngleY);
            const dirZ = Math.sin(leanAngleY);
            const segs = 5;
            let cx = 0, cy = 0, cz = 0;
            for (let s = 0; s < segs; s++) {
                const segH = height / segs;
                const rBot = 0.34 - s * 0.036;
                const rTop = 0.30 - s * 0.036;
                const tilt = leanStrength * (0.14 + s * 0.13);
                const seg = new THREE.Mesh(new THREE.CylinderGeometry(rTop, rBot, segH + 0.14, 6), trunkMat);
                const stepX = dirX * Math.sin(tilt) * segH;
                const stepY = Math.cos(tilt) * segH;
                const stepZ = dirZ * Math.sin(tilt) * segH;
                seg.position.set(cx + stepX * 0.5, cy + stepY * 0.5, cz + stepZ * 0.5);
                seg.rotation.z = -dirX * tilt;
                seg.rotation.x = dirZ * tilt;
                palm.add(seg);
                cx += stepX;
                cy += stepY * 0.96;
                cz += stepZ;
            }

            const crown = new THREE.Group();
            crown.position.set(cx, cy, cz);
            const frondCount = 7 + (Math.abs(Math.round(x + z)) % 2);
            for (let fi = 0; fi < frondCount; fi++) {
                const ang = (fi / frondCount) * Math.PI * 2 + (phase * 0.3);
                const fGroup = new THREE.Group();
                fGroup.rotation.y = ang;
                const leafMat = fi % 2 === 0 ? palmLeafMatA : palmLeafMatB;

                const s1 = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.09, 0.72), leafMat);
                s1.position.set(0.85, 0.28, 0);
                s1.rotation.z = 0.34;
                const s2 = new THREE.Mesh(new THREE.BoxGeometry(1.65, 0.08, 0.62), leafMat);
                s2.position.set(2.35, 0.36, 0);
                s2.rotation.z = -0.22;
                const s3 = new THREE.Mesh(new THREE.ConeGeometry(0.32, 1.55, 4), leafMat);
                s3.scale.set(1.0, 1.0, 0.28);
                s3.position.set(3.55, -0.32, 0);
                s3.rotation.z = -2.28;

                fGroup.add(s1, s2, s3);
                crown.add(fGroup);
            }

            for (let ci = 0; ci < 3; ci++) {
                const ca = ci * 2.1 + 0.4;
                const coco = new THREE.Mesh(new THREE.DodecahedronGeometry(0.28, 0), cocoGreenMat);
                coco.position.set(Math.cos(ca) * 0.38, -0.36, Math.sin(ca) * 0.38);
                crown.add(coco);
            }
            palm.add(crown);
            group.add(palm);
            state.palmCrowns.push({ crown, phase });
        };

        // Tropical Banana Leaf Cluster
        const createBananaCluster = (x, z, scale = 1.0) => {
            const bg = new THREE.Group();
            bg.position.set(x, 0.7, z);
            const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.2, 2.2, 5), grassFreshA);
            stem.position.y = 1.1;
            bg.add(stem);
            for (let li = 0; li < 5; li++) {
                const ang = (li / 5) * Math.PI * 2 + 0.3;
                const blade = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.07, 0.72), bananaLeafMat);
                blade.position.set(Math.cos(ang) * 1.05, 2.05 - (li % 2) * 0.2, Math.sin(ang) * 1.05);
                blade.rotation.y = -ang;
                blade.rotation.z = -0.38;
                bg.add(blade);
            }
            bg.scale.setScalar(scale);
            group.add(bg);
        };

        // Warm Sunlit Mekong Stilt House (Nhà Sàn Gỗ Mái Rơm Vàng Ấm) + Festive Dock Flags
        const createStiltHouse = (x, z, rotY = 0, scale = 1.0, withDock = false) => {
            const h = new THREE.Group();
            h.position.set(x, 0, z);
            h.rotation.y = rotY;
            [[-1.9, -1.7], [1.9, -1.7], [-1.9, 1.7], [1.9, 1.7], [0, 1.7], [0, -1.7]].forEach(([sx, sz]) => {
                const st = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.16, 2.6, 5), woodDarkMat);
                st.position.set(sx, 1.25, sz);
                h.add(st);
            });
            const floor = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.24, 4.4), woodDarkMat);
            floor.position.y = 2.45;
            const walls = new THREE.Mesh(new THREE.BoxGeometry(4.1, 2.35, 3.6), woodMat);
            walls.position.set(0.25, 3.72, 0);
            const door = new THREE.Mesh(new THREE.BoxGeometry(0.15, 1.65, 1.1), woodDarkMat);
            door.position.set(-1.82, 3.45, 0);
            const roof = new THREE.Mesh(new THREE.ConeGeometry(4.15, 2.15, 4), thatchMat);
            roof.rotation.y = Math.PI / 4;
            roof.scale.set(1.08, 1.0, 1.02);
            roof.position.set(0.1, 5.85, 0);
            const porchRoof = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.14, 4.2), thatchMat);
            porchRoof.position.set(-2.15, 4.55, 0);
            porchRoof.rotation.z = 0.28;
            h.add(floor, walls, door, roof, porchRoof);

            if (withDock) {
                const dock = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.22, 2.5), woodMat);
                dock.position.set(-4.1, 1.15, 0.5);
                h.add(dock);
                [[-5.8, -0.5], [-5.8, 1.5], [-3.8, -0.5], [-3.8, 1.5]].forEach(([px, pz]) => {
                    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.14, 1.85, 5), woodDarkMat);
                    post.position.set(px, 0.45, pz);
                    h.add(post);
                });
                // Tall dock bamboo pole + festive triangular bunting flags from porch to dock
                const dockPole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 3.4, 5), bambooMat);
                dockPole.position.set(-5.8, 2.45, 1.5);
                h.add(dockPole);
                addFlagString(h, -2.6, 4.35, 1.6, -5.8, 3.95, 1.5, 7, 1);
            }
            h.scale.setScalar(scale);
            group.add(h);
        };

        // Organic Curved Left & Right Riverbanks in Fresh Tropical Greens
        for (let bz = 20; bz >= -52; bz -= 5.2) {
            const cx = riverCenterX(bz);
            const hw = riverHalfWidth(bz);
            [-1, 1].forEach((side, sIdx) => {
                const bankEdgeX = cx + side * hw;
                const moundR = 5.4 + ((Math.abs(Math.round(bz)) + sIdx * 3) % 3) * 1.15;
                const shore = new THREE.Mesh(new THREE.CylinderGeometry(moundR * 0.92, moundR * 1.1, 1.15, 7), earthMat);
                shore.position.set(bankEdgeX + side * (moundR * 0.65), 0.35, bz);
                shore.rotation.y = bz * 0.3 + sIdx;
                const turf = new THREE.Mesh(
                    new THREE.CylinderGeometry(moundR * 0.96, moundR * 1.05, 0.72, 7),
                    grassMats[(Math.abs(Math.round(bz)) + sIdx) % grassMats.length]
                );
                turf.position.set(bankEdgeX + side * (moundR * 0.78), 1.08, bz);
                turf.rotation.y = bz * 0.4;
                group.add(shore, turf);

                const bush = new THREE.Mesh(
                    new THREE.DodecahedronGeometry(1.75 + (Math.abs(Math.round(bz)) % 3) * 0.45, 0),
                    grassMats[(Math.abs(Math.round(bz)) + sIdx + 1) % grassMats.length]
                );
                bush.scale.set(1.25, 0.78, 1.15);
                bush.position.set(bankEdgeX + side * (2.2 + (Math.abs(Math.round(bz)) % 2) * 1.2), 1.55, bz + side * 1.1);
                group.add(bush);
            });
        }

        // ASYMMETRIC ARCHITECTURAL & NATURE FOCAL POINTS:
        const rEdgeNear = riverCenterX(5.5) + riverHalfWidth(5.5);
        createStiltHouse(rEdgeNear + 3.4, 5.8, -0.18, 1.08, true);
        const rEdgeMid = riverCenterX(-8.5) + riverHalfWidth(-8.5);
        createStiltHouse(rEdgeMid + 3.8, -8.5, 0.14, 0.94, false);

        const lEdgeFar = riverCenterX(-26.0) - riverHalfWidth(-26.0);
        createStiltHouse(lEdgeFar - 4.4, -26.0, Math.PI - 0.22, 0.84, false);

        // Bougainvillea (Hoa Giấy hồng/đỏ) & Yellow Marigold Bushes brightening both banks!
        const flowerSpots = [
            { side: 1, z: 9.8, boug: true, s: 1.15 },
            { side: 1, z: 1.2, boug: false, s: 1.0 },
            { side: 1, z: -5.2, boug: true, s: 1.05 },
            { side: -1, z: 12.6, boug: true, s: 1.12 },
            { side: -1, z: 4.5, boug: false, s: 1.08 },
            { side: -1, z: -6.8, boug: true, s: 1.02 },
            { side: -1, z: -18.5, boug: false, s: 0.95 }
        ];
        flowerSpots.forEach((fs) => {
            const edgeX = riverCenterX(fs.z) + fs.side * riverHalfWidth(fs.z);
            createFlowerBush(edgeX + fs.side * 1.65, fs.z, fs.boug, fs.s);
        });

        // 10 Floating Lotus Leaf & Pink Blossom Clusters near both riverbanks
        const lotusPadGeo = new THREE.CylinderGeometry(0.62, 0.62, 0.04, 8);
        const lotusPadMat = new THREE.MeshLambertMaterial({ color: 0x38a846, flatShading: true });
        const lotusPetalMat = new THREE.MeshLambertMaterial({ color: 0xff6b9d, flatShading: true });
        const lotusCoreMat = new THREE.MeshLambertMaterial({ color: 0xffd166, flatShading: true });
        const lotusSpots = [
            { side: -1, z: 15.2 }, { side: -1, z: 7.4 }, { side: -1, z: -3.2 }, { side: -1, z: -14.5 }, { side: -1, z: -28.0 },
            { side: 1, z: 14.4 }, { side: 1, z: 2.2 }, { side: 1, z: -11.5 }, { side: 1, z: -22.5 }, { side: 1, z: -33.0 }
        ];
        lotusSpots.forEach((ls, li) => {
            const lg = new THREE.Group();
            const edgeX = riverCenterX(ls.z) + ls.side * (riverHalfWidth(ls.z) - 1.35);
            for (let p = 0; p < 3; p++) {
                const pad = new THREE.Mesh(lotusPadGeo, lotusPadMat);
                const ang = p * 2.1 + li;
                pad.scale.setScalar(0.75 + (p % 2) * 0.35);
                pad.position.set(Math.cos(ang) * 0.72, 0.04, Math.sin(ang) * 0.72);
                lg.add(pad);
            }
            // Pink lotus blossom sitting on central pad
            const bloom = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.28, 6), lotusPetalMat);
            bloom.rotation.x = Math.PI;
            bloom.position.set(0.1, 0.20, 0.05);
            const core = new THREE.Mesh(new THREE.SphereGeometry(0.11, 5, 4), lotusCoreMat);
            core.position.set(0.1, 0.26, 0.05);
            lg.add(bloom, core);
            lg.position.set(edgeX, 0.05, ls.z);
            group.add(lg);
            state.lotuses.push({ group: lg, phase: li * 0.85 });
        });

        // Clustered Coconut Palm Groves
        const leftPalmClusters = [
            { z: 14.5, trees: [{ dx: -1.8, dz: 0.4, h: 10.2, lean: 0.46, ang: 0.15 }, { dx: -4.2, dz: -1.6, h: 8.2, lean: 0.34, ang: -0.25 }] },
            { z: 2.0, trees: [{ dx: -1.6, dz: 0.8, h: 9.6, lean: 0.50, ang: 0.08 }, { dx: -3.9, dz: -1.2, h: 11.0, lean: 0.38, ang: 0.38 }, { dx: -5.4, dz: 1.8, h: 7.8, lean: 0.28, ang: -0.20 }] },
            { z: -13.0, trees: [{ dx: -1.8, dz: 0.0, h: 9.4, lean: 0.44, ang: 0.18 }, { dx: -4.0, dz: -2.2, h: 8.0, lean: 0.32, ang: -0.15 }] },
            { z: -34.0, trees: [{ dx: -2.2, dz: 0.5, h: 8.8, lean: 0.42, ang: 0.12 }, { dx: -4.6, dz: -1.5, h: 7.4, lean: 0.30, ang: 0.35 }] }
        ];
        leftPalmClusters.forEach((cl, ci) => {
            const edgeX = riverCenterX(cl.z) - riverHalfWidth(cl.z);
            cl.trees.forEach((tr, ti) => {
                createCoconutPalm(edgeX + tr.dx, cl.z + tr.dz, tr.ang, tr.lean, tr.h, ci * 1.7 + ti * 0.9);
            });
            createBananaCluster(edgeX - 1.2, cl.z - 2.6, 0.95 + (ci % 2) * 0.18);
        });

        const rightPalmClusters = [
            { z: 15.2, trees: [{ dx: 2.0, dz: 0.6, h: 9.8, lean: 0.44, ang: Math.PI - 0.16 }, { dx: 4.5, dz: -1.4, h: 8.1, lean: 0.32, ang: Math.PI + 0.22 }] },
            { z: -1.5, trees: [{ dx: 3.4, dz: 0.5, h: 10.6, lean: 0.40, ang: Math.PI - 0.08 }, { dx: 5.5, dz: -1.8, h: 8.5, lean: 0.30, ang: Math.PI + 0.28 }] },
            { z: -21.0, trees: [{ dx: 2.0, dz: 0.4, h: 9.2, lean: 0.46, ang: Math.PI - 0.20 }, { dx: 4.4, dz: -1.6, h: 7.8, lean: 0.34, ang: Math.PI + 0.18 }] },
            { z: -38.0, trees: [{ dx: 2.2, dz: 0.0, h: 8.6, lean: 0.38, ang: Math.PI - 0.12 }] }
        ];
        rightPalmClusters.forEach((cl, ci) => {
            const edgeX = riverCenterX(cl.z) + riverHalfWidth(cl.z);
            cl.trees.forEach((tr, ti) => {
                createCoconutPalm(edgeX + tr.dx, cl.z + tr.dz, tr.ang, tr.lean, tr.h, ci * 2.1 + ti * 1.1 + 3.0);
            });
            createBananaCluster(edgeX + 1.5, cl.z + 2.5, 0.92 + (ci % 2) * 0.15);
        });

        // Distant Fresh Tropical Horizon Treeline Framing Open Curving River
        const farTreeMat = new THREE.MeshLambertMaterial({ color: 0x67c46b, flatShading: true });
        for (let fi = -9; fi <= 9; fi++) {
            const fx = fi * 5.2;
            const farCenter = riverCenterX(-64);
            if (Math.abs(fx - farCenter) < 11.5) continue;
            const fz = -62 - (Math.abs(fi) % 3) * 4.0;
            const tree = new THREE.Mesh(new THREE.DodecahedronGeometry(3.4 + (Math.abs(fi) % 3) * 0.7, 0), farTreeMat);
            tree.scale.set(1.4, 0.85, 1.0);
            tree.position.set(fx, 1.6, fz);
            group.add(tree);
        }

        // 6. Vibrant Sampans (Xuồng Ba Lá) with Painted Trim, Colorful Umbrellas/Canopies, Rich Produce, Cây Bẹo & V-Wakes
        const trimColors = [0x22c55e, 0xef4444, 0xfacc15, 0x2563eb];
        const riceMat = new THREE.MeshLambertMaterial({ color: 0xfbf5e6, flatShading: true });
        const bananaMat = new THREE.MeshLambertMaterial({ color: 0xffe033, flatShading: true });
        const pineMat = new THREE.MeshLambertMaterial({ color: 0xf5b700, flatShading: true });
        const dragonMat = new THREE.MeshLambertMaterial({ color: 0xff2e63, flatShading: true });
        const melonMat = new THREE.MeshLambertMaterial({ color: 0x1b7a3d, flatShading: true });
        const marigoldMat = new THREE.MeshLambertMaterial({ color: 0xffca28, flatShading: true });
        const potMat = new THREE.MeshLambertMaterial({ color: 0xc2653c, flatShading: true });
        const wakeMat = new THREE.MeshBasicMaterial({
            color: 0xffffff,
            transparent: true,
            opacity: 0.44,
            side: THREE.DoubleSide,
            depthWrite: false
        });
        const umbrellaColors = [
            [0xef4444, 0xffffff], // Red & White
            [0x0ea5e9, 0xe0f2fe], // Sky Blue & Cream
            [0xff8c00, 0xffe066]  // Warm Orange & Gold
        ];

        const createSampan = (trimIdx, cargoType, scale = 1.0, opts = {}) => {
            const s = new THREE.Group();
            const trimMat = new THREE.MeshLambertMaterial({ color: trimColors[trimIdx % trimColors.length], flatShading: true });

            // Hollow open sampan hull
            const bottom = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.18, 4.4), woodHullMat);
            bottom.position.y = 0.12;
            const floor = new THREE.Mesh(new THREE.BoxGeometry(1.32, 0.08, 4.1), woodDarkMat);
            floor.position.y = 0.24;

            const wallL = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.56, 4.7), woodHullMat);
            wallL.position.set(-0.78, 0.42, 0);
            wallL.rotation.z = 0.18;
            const wallR = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.56, 4.7), woodHullMat);
            wallR.position.set(0.78, 0.42, 0);
            wallR.rotation.z = -0.18;

            const trimL = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.14, 4.76), trimMat);
            trimL.position.set(-0.84, 0.64, 0);
            trimL.rotation.z = 0.18;
            const trimR = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.14, 4.76), trimMat);
            trimR.position.set(0.84, 0.64, 0);
            trimR.rotation.z = -0.18;

            const bowDeck = new THREE.Mesh(new THREE.BoxGeometry(1.26, 0.22, 1.35), woodHullMat);
            bowDeck.scale.set(0.72, 1.0, 1.0);
            bowDeck.position.set(0, 0.42, 2.72);
            bowDeck.rotation.x = -0.24;
            const bowTip = new THREE.Mesh(new THREE.ConeGeometry(0.44, 1.15, 4), woodHullMat);
            bowTip.rotation.x = Math.PI / 2 - 0.34;
            bowTip.rotation.z = Math.PI / 4;
            bowTip.position.set(0, 0.72, 3.62);

            const sternDeck = new THREE.Mesh(new THREE.BoxGeometry(1.22, 0.22, 1.25), woodHullMat);
            sternDeck.scale.set(0.70, 1.0, 1.0);
            sternDeck.position.set(0, 0.40, -2.65);
            sternDeck.rotation.x = 0.22;
            const sternTip = new THREE.Mesh(new THREE.ConeGeometry(0.40, 1.05, 4), woodHullMat);
            sternTip.rotation.x = -Math.PI / 2 + 0.30;
            sternTip.rotation.z = Math.PI / 4;
            sternTip.position.set(0, 0.66, -3.48);

            const bench1 = new THREE.Mesh(new THREE.BoxGeometry(1.44, 0.08, 0.34), woodMat);
            bench1.position.set(0, 0.56, 1.65);
            const bench2 = bench1.clone();
            bench2.position.z = -1.65;

            s.add(bottom, floor, wallL, wallR, trimL, trimR, bowDeck, bowTip, sternDeck, sternTip, bench1, bench2);

            // Vivid Mekong produce & flower pots inside the hollow hull
            if (cargoType === "rice_dragon") {
                for (let i = 0; i < 3; i++) {
                    const sack = new THREE.Mesh(new THREE.DodecahedronGeometry(0.46, 0), riceMat);
                    sack.scale.set(1.12, 0.68, 1.18);
                    sack.position.set(0, 0.56, -0.85 + i * 0.85);
                    s.add(sack);
                }
                for (let i = 0; i < 5; i++) {
                    const df = new THREE.Mesh(new THREE.DodecahedronGeometry(0.25, 0), dragonMat);
                    df.position.set(-0.34 + (i % 2) * 0.68, 0.60, 1.05 + Math.floor(i / 2) * 0.36);
                    s.add(df);
                }
            } else if (cargoType === "banana_flower") {
                for (let i = 0; i < 4; i++) {
                    const bn = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.28, 0.56), bananaMat);
                    bn.position.set(-0.28 + (i % 2) * 0.56, 0.54, 1.12 - Math.floor(i / 2) * 0.68);
                    bn.rotation.y = i * 0.45;
                    s.add(bn);
                }
                // Bright golden potted marigolds (Cúc Mâm Xôi #ffca28)
                for (let i = 0; i < 3; i++) {
                    const pz = -0.35 - i * 0.56;
                    const px = (i % 2 === 0 ? -0.26 : 0.26);
                    const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.20, 0.32, 6), potMat);
                    pot.position.set(px, 0.44, pz);
                    const mum = new THREE.Mesh(new THREE.DodecahedronGeometry(0.38, 0), marigoldMat);
                    mum.scale.set(1.05, 0.72, 1.05);
                    mum.position.set(px, 0.78, pz);
                    s.add(pot, mum);
                }
            } else {
                // Deep green watermelons + golden pineapples with spiky green crowns
                for (let i = 0; i < 4; i++) {
                    const wm = new THREE.Mesh(new THREE.DodecahedronGeometry(0.34, 0), i % 2 === 0 ? melonMat : cocoGreenMat);
                    wm.scale.set(1.0, 0.92, 1.18);
                    wm.position.set(-0.30 + (i % 2) * 0.60, 0.56, 1.05 - Math.floor(i / 2) * 0.72);
                    s.add(wm);
                }
                for (let i = 0; i < 3; i++) {
                    const pi = new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.24, 0.50, 6), pineMat);
                    pi.position.set(-0.36 + i * 0.36, 0.62, -0.95);
                    const crown = new THREE.Mesh(new THREE.ConeGeometry(0.20, 0.32, 5), palmLeafMatA);
                    crown.position.set(-0.36 + i * 0.36, 0.98, -0.95);
                    s.add(pi, crown);
                }
            }

            // Colorful Low-Poly Sun Umbrella / Canopy on 3 Featured Boats
            if (typeof opts.umbrellaIdx === "number") {
                const pair = umbrellaColors[opts.umbrellaIdx % umbrellaColors.length];
                const uGroup = new THREE.Group();
                uGroup.position.set(0, 0.45, -1.25);
                const uPole = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.045, 2.05, 5), bambooMat);
                uPole.position.y = 1.02;
                const uTopA = new THREE.Mesh(
                    new THREE.ConeGeometry(1.38, 0.52, 8),
                    new THREE.MeshLambertMaterial({ color: pair[0], flatShading: true, side: THREE.DoubleSide })
                );
                uTopA.position.y = 2.15;
                const uTopB = new THREE.Mesh(
                    new THREE.ConeGeometry(1.40, 0.50, 4),
                    new THREE.MeshLambertMaterial({ color: pair[1], flatShading: true, side: THREE.DoubleSide })
                );
                uTopB.position.y = 2.16;
                uTopB.rotation.y = Math.PI / 4;
                uGroup.add(uPole, uTopA, uTopB);
                s.add(uGroup);
            }

            // Iconic "Cây Bẹo" bamboo pole at bow + optional mini bunting flags
            if (opts.hasCayBeo) {
                const polePivot = new THREE.Group();
                polePivot.position.set(0.18, 0.62, 2.35);
                polePivot.rotation.x = 0.24;
                polePivot.rotation.z = -0.14;
                const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.05, 3.35, 5), bambooMat);
                pole.position.y = 1.65;
                polePivot.add(pole);

                const hangFruit = cargoType === "coco_pine"
                    ? new THREE.Mesh(new THREE.DodecahedronGeometry(0.24, 0), melonMat)
                    : new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.18, 0.40, 6), pineMat);
                hangFruit.position.set(0.16, 3.05, 0.06);
                polePivot.add(hangFruit);
                if (cargoType !== "coco_pine") {
                    const tipCrown = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.24, 5), palmLeafMatA);
                    tipCrown.position.set(0.16, 3.34, 0.06);
                    polePivot.add(tipCrown);
                }
                s.add(polePivot);
                state.cayBeoPoles.push({ pivot: polePivot, baseRotZ: -0.14, phase: opts.phase || 0 });
            }

            // Thin white V-shaped wake trail behind moving sampans (-Z)
            if (opts.hasWake) {
                const wakeL = new THREE.Mesh(new THREE.PlaneGeometry(0.24, 4.4), wakeMat);
                wakeL.rotation.x = -Math.PI / 2;
                wakeL.rotation.z = -0.20;
                wakeL.position.set(-0.78, 0.06, -5.2);
                const wakeR = new THREE.Mesh(new THREE.PlaneGeometry(0.24, 4.4), wakeMat);
                wakeR.rotation.x = -Math.PI / 2;
                wakeR.rotation.z = 0.20;
                wakeR.position.set(0.78, 0.06, -5.2);
                s.add(wakeL, wakeR);
            }

            s.scale.setScalar(scale);
            return s;
        };

        // 7 Cleanly Spaced Sampans (3 Near Diagonal Moored + 4 Midground Two-Lane Cruising with V-Wakes)
        const sampanConfigs = [
            { x: -9.4, z: 11.4, yaw: 0.72, trim: 0, cargo: "banana_flower", scale: 1.08, speedZ: 0, laneOffset: 0, hasCayBeo: true, umbrellaIdx: 0, phase: 0.0 },
            { x: -11.6, z: 1.6, yaw: 0.90, trim: 1, cargo: "rice_dragon", scale: 0.98, speedZ: 0, laneOffset: 0, hasCayBeo: true, umbrellaIdx: null, phase: 1.7 },
            { x: 8.6, z: 12.2, yaw: -0.78, trim: 3, cargo: "coco_pine", scale: 1.08, speedZ: 0, laneOffset: 0, hasCayBeo: true, umbrellaIdx: 1, phase: 2.9 },
            { x: 0, z: -8.0, yaw: 0.0, trim: 2, cargo: "coco_pine", scale: 0.86, speedZ: 1.15, laneOffset: -3.5, hasCayBeo: true, umbrellaIdx: 2, phase: 0.8 },
            { x: 0, z: -34.0, yaw: 0.0, trim: 1, cargo: "rice_dragon", scale: 0.80, speedZ: 1.15, laneOffset: -3.5, hasCayBeo: false, umbrellaIdx: null, phase: 3.4 },
            { x: 0, z: -16.0, yaw: Math.PI, trim: 0, cargo: "banana_flower", scale: 0.84, speedZ: -1.05, laneOffset: 3.6, hasCayBeo: true, umbrellaIdx: null, phase: 2.1 },
            { x: 0, z: -42.0, yaw: Math.PI, trim: 3, cargo: "coco_pine", scale: 0.78, speedZ: -1.05, laneOffset: 3.6, hasCayBeo: false, umbrellaIdx: null, phase: 4.8 }
        ];
        sampanConfigs.forEach((sc, idx) => {
            const boat = createSampan(sc.trim, sc.cargo, sc.scale, {
                hasCayBeo: sc.hasCayBeo,
                umbrellaIdx: sc.umbrellaIdx,
                hasWake: sc.speedZ !== 0,
                phase: sc.phase
            });
            const initX = sc.speedZ !== 0 ? (riverCenterX(sc.z) + sc.laneOffset) : sc.x;
            boat.position.set(initX, 0.06, sc.z);
            boat.rotation.y = sc.yaw;
            group.add(boat);
            state.boats.push({ mesh: boat, ...sc, curZ: sc.z });

            if (sc.speedZ === 0) {
                const rMat = new THREE.MeshBasicMaterial({
                    color: 0xffffff,
                    transparent: true,
                    opacity: 0.42,
                    side: THREE.DoubleSide,
                    depthWrite: false
                });
                const ring = new THREE.Mesh(new THREE.RingGeometry(0.85, 1.0, 22), rMat);
                ring.rotation.x = -Math.PI / 2;
                ring.position.set(initX, 0.07, sc.z);
                group.add(ring);
                state.ripples.push({ mesh: ring, phase: idx * 0.37 });
            }
        });

        // 7. 8 Fluttering Yellow-White Butterflies / Dragonflies dancing near Bank Flowers
        const bflyWingGeo = new THREE.PlaneGeometry(0.24, 0.16);
        bflyWingGeo.translate(0.12, 0, 0);
        const bflyMatY = new THREE.MeshBasicMaterial({ color: 0xffe066, side: THREE.DoubleSide });
        const bflyMatW = new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide });
        for (let i = 0; i < 8; i++) {
            const side = i % 2 === 0 ? -1 : 1;
            const bz = 12 - Math.floor(i / 2) * 7.5;
            const bx = riverCenterX(bz) + side * (riverHalfWidth(bz) + 0.8);
            const bf = new THREE.Group();
            const mat = i % 3 === 0 ? bflyMatW : bflyMatY;
            const lw = new THREE.Mesh(bflyWingGeo, mat);
            const rw = new THREE.Mesh(bflyWingGeo, mat);
            rw.scale.x = -1;
            bf.add(lw, rw);
            bf.position.set(bx, 2.3 + (i % 3) * 0.4, bz);
            group.add(bf);
            state.butterflies.push({
                group: bf, lw, rw,
                cx: bx, cy: 2.4 + (i % 3) * 0.45, cz: bz,
                rx: 1.4 + (i % 2) * 0.5, rz: 1.8,
                spd: 1.2 + (i % 3) * 0.35, ph: i * 1.15
            });
        }

        // 8. 6 Bright Luminous White Fluffy Clouds (fog: false, emissive #fff8e7 — ZERO grey clouds!)
        const cloudMat = new THREE.MeshStandardMaterial({
            color: 0xffffff,
            emissive: 0xfff8e7,
            emissiveIntensity: 0.42,
            roughness: 0.88,
            flatShading: true,
            fog: false
        });
        const puffGeo = new THREE.IcosahedronGeometry(2.1, 0);
        [
            { x: -30, y: 24.5, z: -58, s: 1.25, spd: 0.55 },
            { x: -8, y: 21.5, z: -68, s: 0.95, spd: 0.44 },
            { x: 18, y: 23.0, z: -60, s: 1.15, spd: 0.52 },
            { x: 38, y: 26.0, z: -52, s: 1.20, spd: 0.60 },
            { x: -42, y: 19.5, z: -64, s: 1.00, spd: 0.48 },
            { x: 5, y: 27.0, z: -74, s: 0.88, spd: 0.40 }
        ].forEach((cs) => {
            const cg = new THREE.Group();
            const c1 = new THREE.Mesh(puffGeo, cloudMat);
            c1.scale.set(1.65, 0.56, 0.92);
            const c2 = new THREE.Mesh(puffGeo, cloudMat);
            c2.position.set(2.3, -0.22, 0.2);
            c2.scale.set(1.25, 0.48, 0.82);
            const c3 = new THREE.Mesh(puffGeo, cloudMat);
            c3.position.set(-2.2, -0.24, -0.2);
            c3.scale.set(1.20, 0.46, 0.80);
            cg.add(c1, c2, c3);
            cg.position.set(cs.x, cs.y, cs.z);
            cg.scale.setScalar(cs.s);
            group.add(cg);
            state.clouds.push({ group: cg, speed: cs.spd });
        });

        // 9. 6 Crisp White Birds gliding across the Bright Blue Sky
        const birdWingGeo = new THREE.BoxGeometry(0.72, 0.05, 0.20);
        birdWingGeo.translate(0.36, 0, 0);
        const birdMat = new THREE.MeshBasicMaterial({ color: 0xffffff, fog: false });
        for (let bi = 0; bi < 6; bi++) {
            const bg = new THREE.Group();
            const lw = new THREE.Mesh(birdWingGeo, birdMat);
            const rw = new THREE.Mesh(birdWingGeo, birdMat);
            rw.scale.x = -1;
            bg.add(lw, rw);
            group.add(bg);
            state.birds.push({
                group: bg, leftW: lw, rightW: rw,
                cx: -14 + bi * 5.8, cy: 15.0 + (bi % 3) * 2.1, cz: -46 - bi * 3,
                r: 5.5 + (bi % 2) * 2.6, spd: 0.48 + bi * 0.05, ph: bi * 1.15
            });
        }

        return group;
    }

    updateLobbyMekongTheme(elapsed, delta, group) {
        if (!group || !group.userData || !group.userData.mekongState) return;
        const st = group.userData.mekongState;
        const getCenterX = st.riverCenterX || (() => 0);

        // 1. Lively Low-Poly Turquoise River Wave Displacement
        if (st.waterMesh && st.waterBaseXZ) {
            const shouldStep = this.graphicsQuality !== "smooth" || (this._frameCount % 2 === 0);
            if (shouldStep) {
                const geo = st.waterMesh.geometry;
                const pos = geo && geo.attributes && geo.attributes.position;
                if (pos) {
                    const base = st.waterBaseXZ;
                    for (let i = 0; i < pos.count; i++) {
                        const vx = base[i * 2];
                        const vz = base[i * 2 + 1];
                        const wy = Math.sin(vx * 0.22 + elapsed * 1.55) * 0.11 + Math.cos(vz * 0.18 + elapsed * 1.2) * 0.09;
                        pos.setY(i, wy);
                    }
                    pos.needsUpdate = true;
                    geo.computeVertexNormals();
                }
            }
        }

        // 2. Twinkling Water Sparkles, Thin Circular Ripples & Gently Floating Lotuses
        for (let i = 0; i < st.sparkles.length; i++) {
            const sp = st.sparkles[i];
            const s = Math.max(0.05, Math.sin(elapsed * sp.speed + sp.phase));
            sp.mesh.scale.setScalar(s * 1.15);
            sp.mesh.rotation.y += delta * 1.8;
        }
        for (let i = 0; i < st.ripples.length; i++) {
            const r = st.ripples[i];
            const t = ((elapsed * 0.34 + r.phase) % 1);
            r.mesh.scale.setScalar(0.85 + t * 2.45);
            if (r.mesh.material) {
                r.mesh.material.opacity = (1 - t) * 0.42;
            }
        }
        if (st.lotuses) {
            for (let i = 0; i < st.lotuses.length; i++) {
                const lt = st.lotuses[i];
                lt.group.position.y = 0.05 + Math.sin(elapsed * 1.4 + lt.phase) * 0.05;
                lt.group.rotation.y = Math.sin(elapsed * 0.4 + lt.phase) * 0.15;
            }
        }

        // 3. Smooth Moored Bobbing & Two-Lane Curved River Cruising Sampans (Zero Crossing)
        for (let i = 0; i < st.boats.length; i++) {
            const b = st.boats[i];
            if (b.speedZ !== 0) {
                b.curZ += b.speedZ * delta;
                if (b.speedZ > 0 && b.curZ > 6.5) b.curZ = -48;
                if (b.speedZ < 0 && b.curZ < -48) b.curZ = 6.5;
                const curX = getCenterX(b.curZ) + b.laneOffset;
                const aheadZ = b.curZ + (b.speedZ > 0 ? 1.5 : -1.5);
                const aheadX = getCenterX(aheadZ) + b.laneOffset;
                b.mesh.position.z = b.curZ;
                b.mesh.position.x = curX;
                b.mesh.rotation.y = Math.atan2(aheadX - curX, aheadZ - b.curZ);
            }
            b.mesh.position.y = 0.06 + Math.sin(elapsed * 1.5 + b.phase) * 0.065;
            b.mesh.rotation.z = Math.sin(elapsed * 1.2 + b.phase) * 0.032;
            b.mesh.rotation.x = Math.cos(elapsed * 1.35 + b.phase) * 0.018;
        }

        // 4. Morning Breeze Sway on Coconut Palm Fronds, Cây Bẹo Poles & Bunting Flags
        for (let i = 0; i < st.palmCrowns.length; i++) {
            const p = st.palmCrowns[i];
            p.crown.rotation.z = Math.sin(elapsed * 1.25 + p.phase) * 0.072;
            p.crown.rotation.x = Math.cos(elapsed * 0.95 + p.phase) * 0.042;
        }
        if (st.cayBeoPoles) {
            for (let i = 0; i < st.cayBeoPoles.length; i++) {
                const cb = st.cayBeoPoles[i];
                cb.pivot.rotation.z = cb.baseRotZ + Math.sin(elapsed * 1.6 + cb.phase) * 0.058;
            }
        }
        if (st.flags) {
            for (let i = 0; i < st.flags.length; i++) {
                const fl = st.flags[i];
                fl.mesh.rotation.z = Math.sin(elapsed * 3.4 + fl.phase) * 0.24;
            }
        }

        // 5. Fluttering Butterflies near Bank Flowers, Drifting White Clouds & Sky Birds
        if (st.butterflies) {
            for (let i = 0; i < st.butterflies.length; i++) {
                const bf = st.butterflies[i];
                const ang = elapsed * bf.spd + bf.ph;
                bf.group.position.set(
                    bf.cx + Math.cos(ang) * bf.rx,
                    bf.cy + Math.sin(elapsed * 2.8 + bf.ph) * 0.42,
                    bf.cz + Math.sin(ang * 0.8) * bf.rz
                );
                bf.group.rotation.y = -ang;
                const flap = Math.sin(elapsed * 14.0 + bf.ph) * 0.72;
                bf.lw.rotation.z = flap;
                bf.rw.rotation.z = -flap;
            }
        }
        for (let i = 0; i < st.clouds.length; i++) {
            const c = st.clouds[i];
            c.group.position.x += c.speed * delta;
            if (c.group.position.x > 58) c.group.position.x = -58;
        }
        for (let i = 0; i < st.birds.length; i++) {
            const b = st.birds[i];
            const ang = elapsed * b.spd + b.ph;
            b.group.position.set(
                b.cx + Math.cos(ang) * b.r,
                b.cy + Math.sin(elapsed * 1.3 + b.ph) * 0.35,
                b.cz + Math.sin(ang) * b.r * 0.5
            );
            b.group.rotation.y = -ang;
            const flap = Math.sin(elapsed * 7.8 + b.ph * 2) * 0.52;
            b.leftW.rotation.z = flap;
            b.rightW.rotation.z = -flap;
        }

        // 6. Gentle Mouse Parallax Camera over the Floating Market
        if (this.lobbyCamera) {
            const lerpF = Math.min(1, delta * 3.0);
            this.lobbyParallaxX += (this.lobbyMouseX - this.lobbyParallaxX) * lerpF;
            this.lobbyParallaxY += (this.lobbyMouseY - this.lobbyParallaxY) * lerpF;
            this.lobbyCamera.position.set(
                this.lobbyParallaxX * 1.9 + Math.sin(elapsed * 0.17) * 0.35,
                6.2 - this.lobbyParallaxY * 0.68 + Math.cos(elapsed * 0.21) * 0.14,
                26.8
            );
            if (typeof this.lobbyCamera.lookAt === "function") {
                this.lobbyCamera.lookAt(
                    this.lobbyParallaxX * 0.45,
                    3.2 - this.lobbyParallaxY * 0.2,
                    -24
                );
            }
        }
    }

    buildLobbyFdiPortThemeGroup() {
        const group = new THREE.Group();
        group.name = "lobby_theme_fdi_port_3d";
        const state = {
            waterMesh: null,
            waterBaseXZ: null,
            trolleys: [],
            beacons: [],
            buoys: [],
            bigShips: [],
            tugboats: [],
            reflections: [],
            clouds: [],
            cityTwinkles: []
        };
        group.userData.fdiState = state;

        // 1. Twilight Sky Dome (#1e1b4b -> #7c4d6b -> #c97a63)
        let skyTex = null;
        if (typeof document !== "undefined" && typeof document.createElement === "function") {
            const c = document.createElement("canvas");
            if (c && typeof c.getContext === "function") {
                c.width = 64;
                c.height = 512;
                const ctx = c.getContext("2d");
                if (ctx) {
                    const g = ctx.createLinearGradient(0, 0, 0, 512);
                    g.addColorStop(0.00, "#141236");
                    g.addColorStop(0.30, "#1e1b4b");
                    g.addColorStop(0.52, "#4b3460");
                    g.addColorStop(0.64, "#7c4d6b");
                    g.addColorStop(0.73, "#c97a63");
                    g.addColorStop(1.00, "#13294b");
                    ctx.fillStyle = g;
                    ctx.fillRect(0, 0, 64, 512);
                    skyTex = new THREE.CanvasTexture(c);
                }
            }
        }
        const skyDome = new THREE.Mesh(
            new THREE.SphereGeometry(210, 20, 12),
            new THREE.MeshBasicMaterial({
                map: skyTex || undefined,
                color: skyTex ? 0xffffff : 0x1e1b4b,
                side: THREE.BackSide,
                fog: false,
                depthWrite: false
            })
        );
        group.add(skyDome);

        // 2. Twilight Harbor Lighting (Cool Violet Ambient + Warm Amber & Cyan-Teal Port Lights)
        const amb = new THREE.AmbientLight(0x636699, 0.72);
        const hemi = new THREE.HemisphereLight(0xa580a6, 0x152842, 0.65);
        const sunDir = new THREE.DirectionalLight(0xffb58a, 0.92);
        sunDir.position.set(-18, 20, -60);
        group.add(amb, hemi, sunDir);

        const amberPortLight = new THREE.PointLight(0xffa94d, 2.3, 55, 1.35);
        amberPortLight.position.set(-12, 10, -8);
        const cyanPortLight = new THREE.PointLight(0x00f5d4, 2.0, 52, 1.35);
        cyanPortLight.position.set(14, 9.5, -10);
        group.add(amberPortLight, cyanPortLight);

        // 3. Deep Harbor Water with Sin-Wave Displacement
        const segX = this.graphicsQuality === "smooth" ? 26 : 44;
        const segZ = this.graphicsQuality === "smooth" ? 28 : 44;
        const waterGeo = new THREE.PlaneGeometry(170, 165, segX, segZ);
        waterGeo.rotateX(-Math.PI / 2);
        const wPos = waterGeo.attributes && waterGeo.attributes.position;
        if (wPos) {
            const count = wPos.count;
            state.waterBaseXZ = new Float32Array(count * 2);
            const colors = new Float32Array(count * 3);
            const cDeep = new THREE.Color(0x132c52);
            const cHoriz = new THREE.Color(0x4b4368);
            for (let i = 0; i < count; i++) {
                const vx = wPos.getX(i);
                const vz = wPos.getZ(i);
                state.waterBaseXZ[i * 2] = vx;
                state.waterBaseXZ[i * 2 + 1] = vz;
                const farT = Math.min(1, Math.max(0, (-vz - 10) / 85));
                colors[i * 3] = cDeep.r + (cHoriz.r - cDeep.r) * farT * 0.72;
                colors[i * 3 + 1] = cDeep.g + (cHoriz.g - cDeep.g) * farT * 0.72;
                colors[i * 3 + 2] = cDeep.b + (cHoriz.b - cDeep.b) * farT * 0.72;
            }
            if (typeof THREE.BufferAttribute === "function") {
                waterGeo.setAttribute("color", new THREE.BufferAttribute(colors, 3));
            }
        }
        const waterMesh = new THREE.Mesh(
            waterGeo,
            new THREE.MeshPhongMaterial({
                color: 0xffffff,
                vertexColors: true,
                flatShading: true,
                shininess: 52,
                specular: new THREE.Color(0xffb580)
            })
        );
        waterMesh.position.set(0, 0, -28);
        group.add(waterMesh);
        state.waterMesh = waterMesh;

        // Shimmering Warm & Cyan Harbor Light Reflections on Water
        const glowAmber = (typeof this.createLobbyGlowTexture === "function")
            ? this.createLobbyGlowTexture("rgba(255,175,80,0.55)", "rgba(255,120,40,0.12)")
            : null;
        const glowCyan = (typeof this.createLobbyGlowTexture === "function")
            ? this.createLobbyGlowTexture("rgba(0,245,212,0.5)", "rgba(14,165,233,0.1)")
            : null;
        const addReflection = (rx, rz, sx, sz, isCyan, phase) => {
            const tex = isCyan ? glowCyan : glowAmber;
            const mat = tex
                ? new THREE.MeshBasicMaterial({
                    map: tex,
                    transparent: true,
                    opacity: isCyan ? 0.56 : 0.62,
                    depthWrite: false,
                    blending: THREE.AdditiveBlending
                })
                : new THREE.MeshBasicMaterial({
                    color: isCyan ? 0x00f5d4 : 0xffa94d,
                    transparent: true,
                    opacity: 0.42,
                    depthWrite: false
                });
            const m = new THREE.Mesh(new THREE.PlaneGeometry(sx, sz), mat);
            m.rotation.x = -Math.PI / 2;
            m.position.set(rx, 0.08, rz);
            group.add(m);
            state.reflections.push({ mesh: m, baseX: rx, baseOp: mat.opacity, phase });
        };
        [
            [-4.5, 4, 4.5, 2.8, false], [-3.2, -5, 5.2, 3.0, false], [1.8, -14, 6.0, 3.2, false],
            [7.5, 2, 4.8, 2.8, false], [10.5, -11, 5.5, 3.2, true], [14.0, -20, 5.8, 3.4, true],
            [-14.0, -24, 7.5, 2.6, false], [-22.0, -34, 9.0, 2.8, false]
        ].forEach(([rx, rz, sx, sz, isCyan], i) => addReflection(rx, rz, sx, sz, isCyan, i * 0.9));

        // 4. Shared Materials for Concrete Quays, Containers, Cranes, Ships & Skyline
        const concreteMat = new THREE.MeshLambertMaterial({ color: 0x6b7280, flatShading: true });
        const asphaltMat = new THREE.MeshLambertMaterial({ color: 0x3f4756, flatShading: true });
        const warehouseMat = new THREE.MeshLambertMaterial({ color: 0x8d99ae, flatShading: true });
        const roofDarkMat = new THREE.MeshLambertMaterial({ color: 0x3b4252, flatShading: true });
        const craneSteelMat = new THREE.MeshLambertMaterial({ color: 0x334155, flatShading: true });
        const craneYellowMat = new THREE.MeshLambertMaterial({ color: 0xd97706, flatShading: true });
        const craneTealMat = new THREE.MeshLambertMaterial({ color: 0x0f766e, flatShading: true });
        const lampWarmMat = new THREE.MeshBasicMaterial({ color: 0xffe08a });
        const lampCyanMat = new THREE.MeshBasicMaterial({ color: 0x00f5d4 });
        const beaconRedMat = new THREE.MeshBasicMaterial({ color: 0xff3b30 });
        const containerMats = [0xdc2626, 0x2563eb, 0xea580c, 0xeab308, 0x16a34a].map(
            (hex) => new THREE.MeshLambertMaterial({ color: hex, flatShading: true })
        );

        // 5. Coastal City Skyline (Far Left Horizon) + Distant Hills (Far Right)
        const cityMat = new THREE.MeshLambertMaterial({ color: 0x1f2247, flatShading: true });
        const winLightMat = new THREE.MeshBasicMaterial({ color: 0xfff0b3 });
        for (let ci = 0; ci < 24; ci++) {
            const cx = -58 + ci * 2.9 + (ci % 2) * 0.6;
            const cz = -62 - (ci % 3) * 4.5;
            const ch = 4.2 + ((ci * 7) % 11) * 1.15;
            const cw = 1.9 + (ci % 3) * 0.55;
            const bld = new THREE.Mesh(new THREE.BoxGeometry(cw, ch, 2.4), cityMat);
            bld.position.set(cx, ch / 2, cz);
            group.add(bld);
            // Glowing tiny window strips on tower face
            const rows = Math.min(6, Math.floor(ch / 1.4));
            for (let r = 0; r < rows; r++) {
                const win = new THREE.Mesh(new THREE.PlaneGeometry(cw * 0.62, 0.26), winLightMat);
                win.position.set(cx, 1.2 + r * 1.35, cz + 1.25);
                group.add(win);
                if ((ci + r) % 4 === 0) {
                    state.cityTwinkles.push({ mesh: win, phase: ci * 0.7 + r * 1.3 });
                }
            }
        }
        // Distant dark hills on far right horizon
        const hillMat = new THREE.MeshLambertMaterial({ color: 0x262348, flatShading: true });
        [[36, -68, 18, 7.5], [52, -62, 22, 10.5], [-48, -74, 24, 9.0]].forEach(([hx, hz, hr, hh]) => {
            const hill = new THREE.Mesh(new THREE.ConeGeometry(hr, hh, 5), hillMat);
            hill.position.set(hx, hh / 2 - 0.5, hz);
            group.add(hill);
        });

        // 6. Modern Concrete Piers (Left & Right), Warehouses, Forklifts, Streetlamps & Container Stacks
        const addContainerStack = (x, y, z, cols, tiers, rotY = 0) => {
            const sg = new THREE.Group();
            sg.position.set(x, y, z);
            sg.rotation.y = rotY;
            for (let c = 0; c < cols; c++) {
                for (let t = 0; t < tiers; t++) {
                    const box = new THREE.Mesh(new THREE.BoxGeometry(1.5, 1.05, 3.2), containerMats[(c * 3 + t + Math.abs(Math.round(x))) % containerMats.length]);
                    box.position.set(c * 1.62, 0.52 + t * 1.08, 0);
                    sg.add(box);
                }
            }
            group.add(sg);
        };

        // Left Concrete Quay
        const leftPier = new THREE.Mesh(new THREE.BoxGeometry(18, 1.6, 56), concreteMat);
        leftPier.position.set(-20.5, 0.7, -6);
        const leftRoad = new THREE.Mesh(new THREE.BoxGeometry(15.5, 0.12, 54), asphaltMat);
        leftRoad.position.set(-20.5, 1.54, -6);
        group.add(leftPier, leftRoad);

        // Right Concrete Quay (angled slightly inward in foreground like reference)
        const rightPier = new THREE.Mesh(new THREE.BoxGeometry(18, 1.6, 54), concreteMat);
        rightPier.position.set(21.0, 0.7, -4);
        const rightRoad = new THREE.Mesh(new THREE.BoxGeometry(15.5, 0.12, 52), asphaltMat);
        rightRoad.position.set(21.0, 1.54, -4);
        group.add(rightPier, rightRoad);

        // Warehouses & Yellow Forklifts on Both Quays
        [[-23.5, -2.5], [24.2, 6.5]].forEach(([wx, wz]) => {
            const wh = new THREE.Group();
            wh.position.set(wx, 1.6, wz);
            const body = new THREE.Mesh(new THREE.BoxGeometry(7.2, 3.2, 11.5), warehouseMat);
            body.position.y = 1.6;
            const roof = new THREE.Mesh(new THREE.BoxGeometry(7.6, 0.45, 11.9), roofDarkMat);
            roof.position.y = 3.35;
            const doorGlow = new THREE.Mesh(new THREE.BoxGeometry(0.18, 1.9, 2.8), lampWarmMat);
            doorGlow.position.set(wx < 0 ? 3.65 : -3.65, 1.0, 0);
            wh.add(body, roof, doorGlow);
            group.add(wh);
        });

        // 2 Mini Yellow Forklifts on Quays
        [[-15.5, 1.0, 0.3], [16.2, 4.0, -0.4]].forEach(([fx, fz, fyaw]) => {
            const fk = new THREE.Group();
            fk.position.set(fx, 1.6, fz);
            fk.rotation.y = fyaw;
            const body = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.85, 1.6), craneYellowMat);
            body.position.y = 0.5;
            const mast = new THREE.Mesh(new THREE.BoxGeometry(0.16, 1.8, 0.16), craneSteelMat);
            mast.position.set(0, 1.0, 0.85);
            const light = new THREE.Mesh(new THREE.SphereGeometry(0.14, 6, 4), lampWarmMat);
            light.position.set(0, 1.1, 0.75);
            fk.add(body, mast, light);
            group.add(fk);
        });

        // Container Stacks on Quays
        addContainerStack(-18.0, 1.6, 10.5, 2, 2, 0.05);
        addContainerStack(-18.5, 1.6, -15.5, 3, 2, 0);
        addContainerStack(18.0, 1.6, -14.5, 2, 3, 0);
        addContainerStack(21.5, 1.6, 14.5, 2, 2, 0.08);

        // Warm Quay Streetlamps
        [[-13.0, 10], [-13.0, -6], [-13.0, -22], [13.5, 12], [13.5, -2], [13.5, -18]].forEach(([lx, lz]) => {
            const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 4.4, 5), craneSteelMat);
            pole.position.set(lx, 3.7, lz);
            const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.24, 6, 4), lampWarmMat);
            bulb.position.set(lx, 5.95, lz);
            group.add(pole, bulb);
        });

        // 7. 4 Giant Ship-to-Shore Gantry Cranes (with Moving Trolleys + Blinking Red Top Beacons + Amber/Cyan Lights)
        const createGantryCrane = (x, z, faceDir, useCyan, animatedTrolley, phase) => {
            const cr = new THREE.Group();
            cr.position.set(x, 1.6, z);
            const frameMat = useCyan ? craneTealMat : craneYellowMat;

            // 4 vertical steel legs
            [[-1.6, -2.0], [1.6, -2.0], [-1.6, 2.0], [1.6, 2.0]].forEach(([lx, lz]) => {
                const leg = new THREE.Mesh(new THREE.BoxGeometry(0.42, 10.5, 0.42), frameMat);
                leg.position.set(lx, 5.25, lz);
                cr.add(leg);
            });
            // Top A-frame apex
            const apex = new THREE.Mesh(new THREE.BoxGeometry(0.55, 3.6, 4.2), craneSteelMat);
            apex.position.set(0, 12.1, 0);
            cr.add(apex);

            // Long horizontal boom extending over moored ship
            const boom = new THREE.Mesh(new THREE.BoxGeometry(15.5, 0.65, 1.8), frameMat);
            boom.position.set(faceDir * 3.8, 9.6, 0);
            cr.add(boom);

            // Under-boom floodlights (Warm Amber or Vibrant Cyan #00f5d4)
            const floodMat = useCyan ? lampCyanMat : lampWarmMat;
            for (let fl = 0; fl < 3; fl++) {
                const lamp = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.18, 0.5), floodMat);
                lamp.position.set(faceDir * (1.2 + fl * 3.6), 9.18, 0);
                cr.add(lamp);
            }

            // Blinking red maritime/aviation warning beacon on apex
            const bMat = beaconRedMat.clone();
            const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.28, 8, 6), bMat);
            beacon.position.set(0, 14.1, 0);
            cr.add(beacon);
            state.beacons.push({ mat: bMat, mesh: beacon, phase });

            // Moving trolley + suspended container under boom
            const trolley = new THREE.Group();
            trolley.position.set(faceDir * 4.0, 9.0, 0);
            const cab = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.75, 1.3), craneSteelMat);
            const cable1 = new THREE.Mesh(new THREE.BoxGeometry(0.08, 3.2, 0.08), craneSteelMat);
            cable1.position.set(-0.5, -1.8, 0);
            const cable2 = cable1.clone();
            cable2.position.x = 0.5;
            const cargo = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.95, 2.8), containerMats[useCyan ? 1 : 2]);
            cargo.position.set(0, -3.6, 0);
            trolley.add(cab, cable1, cable2, cargo);
            cr.add(trolley);

            if (animatedTrolley) {
                state.trolleys.push({ trolley, centerX: faceDir * 4.2, amp: 3.4, speed: 0.42 + phase * 0.05, phase });
            }
            group.add(cr);
        };

        createGantryCrane(-13.8, -4.5, 1, false, true, 0.0);
        createGantryCrane(-13.8, -22.5, 1, false, false, 1.4);
        createGantryCrane(14.0, 1.5, -1, false, true, 2.3);
        createGantryCrane(14.5, -16.5, -1, true, false, 3.7);

        // 8. 2 Massive Moored Container Ships (Left & Right Quays)
        const hullNavyMat = new THREE.MeshLambertMaterial({ color: 0x1e293b, flatShading: true });
        const hullRedMat = new THREE.MeshLambertMaterial({ color: 0x991b1b, flatShading: true });
        const bridgeWhiteMat = new THREE.MeshLambertMaterial({ color: 0xe2e8f0, flatShading: true });

        const createContainerShip = (x, z, yaw, phase) => {
            const ship = new THREE.Group();
            ship.position.set(x, 0.2, z);
            ship.rotation.y = yaw;
            const lowerHull = new THREE.Mesh(new THREE.BoxGeometry(5.6, 1.1, 18.5), hullRedMat);
            lowerHull.position.y = 0.4;
            const upperHull = new THREE.Mesh(new THREE.BoxGeometry(5.8, 1.45, 19.2), hullNavyMat);
            upperHull.position.y = 1.55;
            const bow = new THREE.Mesh(new THREE.ConeGeometry(2.9, 4.2, 4), hullNavyMat);
            bow.rotation.x = Math.PI / 2;
            bow.rotation.z = Math.PI / 4;
            bow.position.set(0, 1.4, 11.4);

            // White bridge superstructure at stern with lit windows
            const bridge = new THREE.Mesh(new THREE.BoxGeometry(5.2, 4.4, 3.4), bridgeWhiteMat);
            bridge.position.set(0, 4.3, -6.6);
            const winStrip = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.55, 0.16), lampWarmMat);
            winStrip.position.set(0, 5.7, -4.85);
            ship.add(lowerHull, upperHull, bow, bridge, winStrip);

            // Stacked colorful containers on deck
            for (let row = 0; row < 4; row++) {
                for (let col = 0; col < 3; col++) {
                    const tiers = (row === 1 || row === 2) ? 3 : 2;
                    for (let t = 0; t < tiers; t++) {
                        const cBox = new THREE.Mesh(
                            new THREE.BoxGeometry(1.52, 0.96, 2.95),
                            containerMats[(row * 2 + col + t) % containerMats.length]
                        );
                        cBox.position.set(-1.65 + col * 1.65, 2.75 + t * 0.99, -2.5 + row * 3.15);
                        ship.add(cBox);
                    }
                }
            }
            group.add(ship);
            state.bigShips.push({ mesh: ship, phase });
        };

        createContainerShip(-7.2, -5.5, 0.04, 0.0);
        createContainerShip(7.4, -1.5, Math.PI - 0.05, 1.8);

        // 9. 3 Small Patrol Tugboats in the Harbor & Outer Bay
        const createTugboat = (scale = 1.0) => {
            const tug = new THREE.Group();
            const hull = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.72, 3.6), hullNavyMat);
            hull.position.y = 0.35;
            const redStripe = new THREE.Mesh(new THREE.BoxGeometry(1.66, 0.22, 3.64), hullRedMat);
            redStripe.position.y = 0.18;
            const cab = new THREE.Mesh(new THREE.BoxGeometry(1.25, 1.1, 1.5), bridgeWhiteMat);
            cab.position.set(0, 1.2, -0.2);
            const cabWin = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.35, 1.54), lampWarmMat);
            cabWin.position.set(0, 1.42, -0.2);
            const funnel = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 0.8, 6), craneYellowMat);
            funnel.position.set(0, 1.95, -0.65);
            tug.add(hull, redStripe, cab, cabWin, funnel);
            tug.scale.setScalar(scale);
            return tug;
        };

        [
            { x0: -2.0, z0: 14.5, vx: 0.72, vz: -0.35, minX: -9, maxX: 8, scale: 1.0, phase: 0.3 },
            { x0: 4.5, z0: -26.0, vx: -0.85, vz: 0.15, minX: -12, maxX: 18, scale: 0.82, phase: 2.1 },
            { x0: -14.0, z0: -38.0, vx: 0.95, vz: 0.05, minX: -24, maxX: 20, scale: 0.72, phase: 4.0 }
        ].forEach((tc) => {
            const tug = createTugboat(tc.scale);
            tug.position.set(tc.x0, 0.08, tc.z0);
            tug.rotation.y = Math.atan2(tc.vx, tc.vz);
            group.add(tug);
            state.tugboats.push({ mesh: tug, ...tc });
        });

        // 10. 2 Blinking Maritime Navigation Buoys (Green Foreground-Left + Red Mid-Bay)
        const createBuoy = (x, z, isGreen, phase) => {
            const b = new THREE.Group();
            b.position.set(x, 0.05, z);
            const bCol = isGreen ? 0x10b981 : 0xdc2626;
            const body = new THREE.Mesh(new THREE.ConeGeometry(0.55, 1.35, 6), new THREE.MeshLambertMaterial({ color: bCol, flatShading: true }));
            body.position.y = 0.65;
            const lightMat = new THREE.MeshBasicMaterial({ color: isGreen ? 0x00f5d4 : 0xff4d4f });
            const topLight = new THREE.Mesh(new THREE.SphereGeometry(0.22, 6, 4), lightMat);
            topLight.position.y = 1.42;
            b.add(body, topLight);
            group.add(b);
            state.buoys.push({ group: b, light: topLight, mat: lightMat, phase });
        };
        createBuoy(-5.5, 15.5, true, 0.0);
        createBuoy(8.5, -24.5, false, 1.5);

        // 11. 5 Soft Purple-Tinted Twilight Low-Poly Clouds
        const cloudMat = new THREE.MeshLambertMaterial({ color: 0x6e5e87, flatShading: true, fog: false });
        [
            { x: -30, y: 24, z: -56, s: 1.35, spd: 0.52 },
            { x: -12, y: 21, z: -64, s: 0.9, spd: 0.42 },
            { x: 16, y: 20, z: -60, s: 1.0, spd: 0.48 },
            { x: 34, y: 25, z: -48, s: 1.4, spd: 0.60 },
            { x: -42, y: 18, z: -66, s: 1.05, spd: 0.45 }
        ].forEach((cs) => {
            const cg = new THREE.Group();
            const c1 = new THREE.Mesh(new THREE.DodecahedronGeometry(2.5, 0), cloudMat);
            c1.scale.set(1.75, 0.6, 0.95);
            const c2 = new THREE.Mesh(new THREE.DodecahedronGeometry(1.9, 0), cloudMat);
            c2.position.set(2.4, -0.25, 0.2);
            c2.scale.set(1.3, 0.52, 0.85);
            cg.add(c1, c2);
            cg.position.set(cs.x, cs.y, cs.z);
            cg.scale.setScalar(cs.s);
            group.add(cg);
            state.clouds.push({ group: cg, speed: cs.spd });
        });

        return group;
    }

    updateLobbyFdiPortTheme(elapsed, delta, group) {
        if (!group || !group.userData || !group.userData.fdiState) return;
        const st = group.userData.fdiState;

        // 1. Deep Harbor Wave Displacement
        if (st.waterMesh && st.waterBaseXZ) {
            const shouldStep = this.graphicsQuality !== "smooth" || (this._frameCount % 2 === 0);
            if (shouldStep) {
                const geo = st.waterMesh.geometry;
                const pos = geo && geo.attributes && geo.attributes.position;
                if (pos) {
                    const base = st.waterBaseXZ;
                    for (let i = 0; i < pos.count; i++) {
                        const vx = base[i * 2];
                        const vz = base[i * 2 + 1];
                        const wy = Math.sin(vx * 0.2 + elapsed * 1.25) * 0.1 + Math.cos(vz * 0.17 + elapsed * 1.0) * 0.08;
                        pos.setY(i, wy);
                    }
                    pos.needsUpdate = true;
                    geo.computeVertexNormals();
                }
            }
        }

        // 2. Shimmering Harbor Reflections
        for (let i = 0; i < st.reflections.length; i++) {
            const r = st.reflections[i];
            const w = Math.sin(elapsed * 2.0 + r.phase);
            r.mesh.position.x = r.baseX + w * 0.24;
            if (r.mesh.material) {
                r.mesh.material.opacity = r.baseOp * (0.8 + 0.2 * Math.sin(elapsed * 2.5 + r.phase));
            }
        }

        // 3. Authentic Maritime Blinking Beacons (Crane Tops & Buoys)
        for (let i = 0; i < st.beacons.length; i++) {
            const bc = st.beacons[i];
            const pulse = Math.sin(elapsed * 3.2 + bc.phase) > 0.25 ? 1.0 : 0.22;
            bc.mesh.scale.setScalar(0.85 + pulse * 0.45);
        }
        for (let i = 0; i < st.buoys.length; i++) {
            const bu = st.buoys[i];
            const blink = Math.sin(elapsed * 3.6 + bu.phase) > 0.15 ? 1.35 : 0.35;
            bu.light.scale.setScalar(blink);
            bu.group.position.y = 0.05 + Math.sin(elapsed * 1.8 + bu.phase) * 0.09;
            bu.group.rotation.z = Math.sin(elapsed * 1.4 + bu.phase) * 0.08;
        }

        // 4. Active Gantry Crane Trolleys sliding smoothly back & forth loading FDI containers
        for (let i = 0; i < st.trolleys.length; i++) {
            const tr = st.trolleys[i];
            tr.trolley.position.x = tr.centerX + Math.sin(elapsed * tr.speed + tr.phase) * tr.amp;
        }

        // 5. Gently Bobbing Container Ships & Patrolling Tugboats
        for (let i = 0; i < st.bigShips.length; i++) {
            const sh = st.bigShips[i];
            sh.mesh.position.y = 0.2 + Math.sin(elapsed * 0.95 + sh.phase) * 0.05;
            sh.mesh.rotation.z = Math.sin(elapsed * 0.8 + sh.phase) * 0.012;
        }
        for (let i = 0; i < st.tugboats.length; i++) {
            const tg = st.tugboats[i];
            tg.mesh.position.x += tg.vx * delta;
            tg.mesh.position.z += tg.vz * delta;
            if (tg.mesh.position.x > tg.maxX || tg.mesh.position.x < tg.minX) {
                tg.vx = -tg.vx;
                tg.vz = -tg.vz;
                tg.mesh.rotation.y = Math.atan2(tg.vx, tg.vz);
            }
            tg.mesh.position.y = 0.08 + Math.sin(elapsed * 1.9 + tg.phase) * 0.08;
            tg.mesh.rotation.z = Math.sin(elapsed * 1.5 + tg.phase) * 0.04;
        }

        // 6. Drifting Twilight Clouds & Subtle Distant City Window Twinkles
        for (let i = 0; i < st.clouds.length; i++) {
            const c = st.clouds[i];
            c.group.position.x += c.speed * delta;
            if (c.group.position.x > 58) c.group.position.x = -58;
        }
        for (let i = 0; i < st.cityTwinkles.length; i++) {
            const tw = st.cityTwinkles[i];
            tw.mesh.visible = Math.sin(elapsed * 1.4 + tw.phase) > -0.65;
        }

        // 7. Gentle Mouse Parallax Camera overlooking the International FDI Port
        if (this.lobbyCamera) {
            const lerpF = Math.min(1, delta * 3.0);
            this.lobbyParallaxX += (this.lobbyMouseX - this.lobbyParallaxX) * lerpF;
            this.lobbyParallaxY += (this.lobbyMouseY - this.lobbyParallaxY) * lerpF;
            this.lobbyCamera.position.set(
                this.lobbyParallaxX * 2.1 + Math.sin(elapsed * 0.16) * 0.4,
                9.2 - this.lobbyParallaxY * 0.75 + Math.cos(elapsed * 0.2) * 0.14,
                28.5
            );
            if (typeof this.lobbyCamera.lookAt === "function") {
                this.lobbyCamera.lookAt(
                    this.lobbyParallaxX * 0.5,
                    3.6 - this.lobbyParallaxY * 0.22,
                    -24
                );
            }
        }
    }

    buildLobbyChristmasThemeGroup() {
        const group = new THREE.Group();
        group.name = "lobby_theme_christmas_3d";
        const state = {
            waterMesh: null,
            waterBaseXZ: null,
            stars: [],
            twinkleSprites: [],
            pointLights: [],
            reflections: [],
            boats: [],
            smokePuffs: [],
            snowPoints: null,
            snowBaseX: null,
            snowSpeeds: null,
            snowPhases: null,
            starTop: null
        };
        group.userData.christmasState = state;

        // Helper for soft radial CanvasTexture (glow halos & soft circular snowflakes)
        const createRadialTex = (stops, size = 128) => {
            if (typeof document === "undefined" || typeof document.createElement !== "function") return null;
            const canvas = document.createElement("canvas");
            if (!canvas || typeof canvas.getContext !== "function") return null;
            canvas.width = size;
            canvas.height = size;
            const ctx = canvas.getContext("2d");
            if (!ctx) return null;
            const half = size * 0.5;
            const grad = ctx.createRadialGradient(half, half, 1, half, half, half - 2);
            stops.forEach(([off, col]) => grad.addColorStop(off, col));
            ctx.fillStyle = grad;
            ctx.fillRect(0, 0, size, size);
            return new THREE.CanvasTexture(canvas);
        };

        // 1. Deep Purple-Indigo Christmas Night Sky Dome (#060d24 -> #13224a -> #4a3267, fog: false)
        let skyTex = null;
        if (typeof document !== "undefined" && typeof document.createElement === "function") {
            const c = document.createElement("canvas");
            if (c && typeof c.getContext === "function") {
                c.width = 64;
                c.height = 512;
                const ctx = c.getContext("2d");
                if (ctx) {
                    const g = ctx.createLinearGradient(0, 0, 0, 512);
                    g.addColorStop(0.00, "#040818");
                    g.addColorStop(0.24, "#060d24");
                    g.addColorStop(0.50, "#13224a");
                    g.addColorStop(0.68, "#312758");
                    g.addColorStop(0.76, "#4a3267");
                    g.addColorStop(1.00, "#0d1c3a");
                    ctx.fillStyle = g;
                    ctx.fillRect(0, 0, 64, 512);
                    skyTex = new THREE.CanvasTexture(c);
                }
            }
        }
        const skyDome = new THREE.Mesh(
            new THREE.SphereGeometry(220, 22, 14),
            new THREE.MeshBasicMaterial({
                map: skyTex || undefined,
                color: skyTex ? 0xffffff : 0x060d24,
                side: THREE.BackSide,
                fog: false,
                depthWrite: false
            })
        );
        group.add(skyDome);

        // 2. Crescent Moon (#fff0a8, upper-right slightly toward center) + 120 Night Stars + 6 4-Pointed Sparkle Stars
        const moonGroup = new THREE.Group();
        moonGroup.position.set(11.5, 22.8, -82);
        const moonDisk = new THREE.Mesh(
            new THREE.CircleGeometry(3.4, 24),
            new THREE.MeshBasicMaterial({ color: 0xfff0a8, fog: false })
        );
        const moonCut = new THREE.Mesh(
            new THREE.CircleGeometry(2.9, 24),
            new THREE.MeshBasicMaterial({ color: 0x0c1738, fog: false })
        );
        moonCut.position.set(1.25, 0.52, 0.12);
        moonGroup.add(moonDisk, moonCut);
        const moonHaloTex = createRadialTex([
            [0.0, "rgba(255,240,168,0.52)"],
            [0.45, "rgba(255,214,120,0.16)"],
            [1.0, "rgba(255,214,120,0)"]
        ]);
        if (moonHaloTex) {
            const mh = new THREE.Sprite(new THREE.SpriteMaterial({
                map: moonHaloTex,
                transparent: true,
                depthWrite: false,
                blending: THREE.AdditiveBlending,
                fog: false
            }));
            mh.scale.set(20, 20, 1);
            mh.position.set(-0.2, 0, -0.2);
            moonGroup.add(mh);
        }
        group.add(moonGroup);

        // 120 small twinkling stars
        const starGeo = new THREE.OctahedronGeometry(0.18, 0);
        const starMats = [0xffffff, 0xfff3c4, 0xdbeafe, 0xffe49e].map((hex) => new THREE.MeshBasicMaterial({ color: hex, fog: false }));
        for (let i = 0; i < 120; i++) {
            const theta = ((i * 137.508) % 360) * (Math.PI / 180);
            const sx = Math.sin(theta * 1.7 + i) * 76;
            const sy = 10.5 + ((i * 27.3) % 36);
            const sz = -64 - ((i * 13.7) % 42);
            const st = new THREE.Mesh(starGeo, starMats[i % starMats.length]);
            st.position.set(sx, sy, sz);
            const baseScale = 0.55 + ((i * 17) % 10) * 0.11;
            st.scale.setScalar(baseScale);
            group.add(st);
            state.stars.push({ mesh: st, baseScale, phase: i * 0.71, speed: 1.5 + (i % 5) * 0.45 });
        }

        // 6 Four-Pointed Sparkle Stars across the upper sky
        const sparkleStarMat = new THREE.MeshBasicMaterial({ color: 0xfff7cc, fog: false });
        [
            { x: 18.0, y: 24.5, z: -74, s: 1.15 },
            { x: 6.2, y: 25.2, z: -76, s: 0.90 },
            { x: 20.5, y: 17.5, z: -72, s: 0.85 },
            { x: -16.5, y: 22.8, z: -75, s: 0.95 },
            { x: -4.8, y: 20.5, z: -78, s: 0.80 },
            { x: 29.0, y: 22.0, z: -70, s: 0.92 }
        ].forEach((sp, si) => {
            const sg = new THREE.Group();
            const vArm = new THREE.Mesh(new THREE.OctahedronGeometry(0.45, 0), sparkleStarMat);
            vArm.scale.set(0.28, 2.2, 0.28);
            const hArm = new THREE.Mesh(new THREE.OctahedronGeometry(0.45, 0), sparkleStarMat);
            hArm.scale.set(2.2, 0.28, 0.28);
            sg.add(vArm, hArm);
            sg.position.set(sp.x, sp.y, sp.z);
            sg.scale.setScalar(sp.s);
            group.add(sg);
            state.stars.push({ mesh: sg, baseScale: sp.s, phase: si * 1.35, speed: 2.2 });
        });

        // 3. Balanced Warm-Cool Night Lighting + 6 Warm Golden PointLights
        const amb = new THREE.AmbientLight(0x1c2a4a, 0.32);
        const hemi = new THREE.HemisphereLight(0x6f8fd6, 0x0b1830, 0.45);
        const moonDir = new THREE.DirectionalLight(0x9bb8f0, 0.36);
        moonDir.position.set(18, 28, -40);
        group.add(amb, hemi, moonDir);

        [
            { x: -10.0, y: 13.5, z: -20.5, intensity: 2.4, phase: 0.2 }, // Lighthouse lantern
            { x: -13.6, y: 4.5, z: 0.5, intensity: 2.1, phase: 1.3 },   // Front cabin porch
            { x: -10.5, y: 4.8, z: -8.5, intensity: 2.1, phase: 2.4 },  // Rear cabin porch
            { x: -8.8, y: 3.6, z: 12.2, intensity: 2.0, phase: 3.5 },   // Foreground left snowy pier
            { x: 10.6, y: 5.5, z: 9.8, intensity: 2.3, phase: 4.1 },    // Christmas tree left-front glow
            { x: 14.8, y: 9.2, z: 7.8, intensity: 2.0, phase: 5.0 }     // Christmas tree upper glow
        ].forEach((cfg) => {
            const pl = new THREE.PointLight(0xff9e3d, cfg.intensity, 18, 1.5);
            pl.position.set(cfg.x, cfg.y, cfg.z);
            group.add(pl);
            state.pointLights.push({ light: pl, base: cfg.intensity, phase: cfg.phase });
        });

        // 4. Deep Navy Christmas Night Sea (#0d1c3a, roughness 0.3, metalness 0.22)
        const segX = this.graphicsQuality === "smooth" ? 28 : 44;
        const segZ = this.graphicsQuality === "smooth" ? 28 : 44;
        const waterGeo = new THREE.PlaneGeometry(170, 155, segX, segZ);
        waterGeo.rotateX(-Math.PI / 2);
        const wPos = waterGeo.attributes && waterGeo.attributes.position;
        if (wPos) {
            const count = wPos.count;
            state.waterBaseXZ = new Float32Array(count * 2);
            const colors = new Float32Array(count * 3);
            const cCenter = new THREE.Color(0x13274d);
            const cDeep = new THREE.Color(0x0d1c3a);
            for (let i = 0; i < count; i++) {
                const vx = wPos.getX(i);
                const vz = wPos.getZ(i);
                state.waterBaseXZ[i * 2] = vx;
                state.waterBaseXZ[i * 2 + 1] = vz;
                const edgeT = Math.min(1, Math.abs(vx) / 24);
                colors[i * 3] = cCenter.r + (cDeep.r - cCenter.r) * edgeT;
                colors[i * 3 + 1] = cCenter.g + (cDeep.g - cCenter.g) * edgeT;
                colors[i * 3 + 2] = cCenter.b + (cDeep.b - cCenter.b) * edgeT;
            }
            if (typeof THREE.BufferAttribute === "function") {
                waterGeo.setAttribute("color", new THREE.BufferAttribute(colors, 3));
            }
        }
        const waterMesh = new THREE.Mesh(
            waterGeo,
            new THREE.MeshStandardMaterial({
                color: 0xffffff,
                vertexColors: true,
                flatShading: true,
                roughness: 0.3,
                metalness: 0.22
            })
        );
        waterMesh.position.set(0, 0, -24);
        group.add(waterMesh);
        state.waterMesh = waterMesh;

        // Shared Materials & Colorful Glow Sprite Textures (Red, Gold, Green, Cyan)
        const snowMat = new THREE.MeshLambertMaterial({ color: 0xf4f8ff, flatShading: true });
        const rockMat = new THREE.MeshLambertMaterial({ color: 0x5c6678, flatShading: true });
        const woodWarmMat = new THREE.MeshLambertMaterial({ color: 0x875432, flatShading: true });
        const woodDarkMat = new THREE.MeshLambertMaterial({ color: 0x4f2e18, flatShading: true });
        const brickMat = new THREE.MeshLambertMaterial({ color: 0x9c4234, flatShading: true });
        const pineDarkMat = new THREE.MeshLambertMaterial({ color: 0x1f5e24, flatShading: true });
        const redFestiveMat = new THREE.MeshLambertMaterial({ color: 0xd92638, flatShading: true });
        const whiteTowerMat = new THREE.MeshLambertMaterial({ color: 0xf2f4f8, flatShading: true });
        const windowGlowMat = new THREE.MeshStandardMaterial({
            color: 0xffe082,
            emissive: 0xffbd38,
            emissiveIntensity: 1.55,
            roughness: 0.3
        });

        const bulbColors = [0xff2e4c, 0xffd166, 0x38e54d, 0x29d4ff]; // 0:red, 1:gold, 2:green, 3:cyan
        const bulbMats = bulbColors.map((hex) => new THREE.MeshStandardMaterial({
            color: hex,
            emissive: hex,
            emissiveIntensity: 1.9,
            roughness: 0.2
        }));
        const glowTextures = [
            createRadialTex([[0, "rgba(255,220,225,0.95)"], [0.4, "rgba(255,46,76,0.65)"], [1, "rgba(255,46,76,0)"]]),
            createRadialTex([[0, "rgba(255,250,210,0.95)"], [0.4, "rgba(255,209,102,0.65)"], [1, "rgba(255,180,40,0)"]]),
            createRadialTex([[0, "rgba(220,255,225,0.95)"], [0.4, "rgba(56,229,77,0.62)"], [1, "rgba(56,229,77,0)"]]),
            createRadialTex([[0, "rgba(220,250,255,0.95)"], [0.4, "rgba(41,212,255,0.65)"], [1, "rgba(41,212,255,0)"]])
        ];
        const bulbGeo = new THREE.SphereGeometry(0.16, 6, 5);
        const wireMat = new THREE.MeshBasicMaterial({ color: 0x201a18 });

        const addTwinkleGlow = (parent, x, y, z, colorIdx, scale = 1.4, baseOp = 0.78, phase = 0) => {
            const tex = glowTextures[colorIdx % glowTextures.length];
            if (!tex) return null;
            const sp = new THREE.Sprite(new THREE.SpriteMaterial({
                map: tex,
                transparent: true,
                opacity: baseOp,
                depthWrite: false,
                blending: THREE.AdditiveBlending
            }));
            sp.position.set(x, y, z);
            sp.scale.set(scale, scale, 1);
            parent.add(sp);
            state.twinkleSprites.push({
                sprite: sp,
                baseScale: scale,
                baseOp,
                phase,
                speed: 2.0 + (colorIdx % 4) * 0.45
            });
            return sp;
        };

        const addLightString = (parent, p1, p2, count = 8, sag = 0.4, colorStart = 0, bulbScale = 1.0) => {
            const dx = p2[0] - p1[0], dy = p2[1] - p1[1], dz = p2[2] - p1[2];
            const len = Math.sqrt(dx * dx + dy * dy + dz * dz);
            const wire = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, len, 4), wireMat);
            wire.position.set((p1[0] + p2[0]) * 0.5, (p1[1] + p2[1]) * 0.5 - sag * 0.35, (p1[2] + p2[2]) * 0.5);
            wire.lookAt(p2[0], p2[1], p2[2]);
            wire.rotateX(Math.PI / 2);
            parent.add(wire);
            for (let i = 0; i < count; i++) {
                const t = (i + 0.5) / count;
                const drop = Math.sin(t * Math.PI) * sag;
                const bx = p1[0] + dx * t;
                const by = p1[1] + dy * t - drop;
                const bz = p1[2] + dz * t;
                const cIdx = (colorStart + i) % 3; // red, gold, green
                const b = new THREE.Mesh(bulbGeo, bulbMats[cIdx]);
                b.scale.setScalar(bulbScale);
                b.position.set(bx, by, bz);
                parent.add(b);
                addTwinkleGlow(parent, bx, by, bz, cIdx, 1.25 * bulbScale, 0.72, i * 0.85 + colorStart);
            }
        };

        const addWaterReflection = (rx, rz, sx, sz, colorIdx, phase, baseOp = 0.42) => {
            const tex = glowTextures[colorIdx % glowTextures.length];
            const mat = new THREE.MeshBasicMaterial({
                map: tex || undefined,
                color: tex ? 0xffffff : bulbColors[colorIdx % bulbColors.length],
                transparent: true,
                opacity: baseOp,
                depthWrite: false,
                blending: THREE.AdditiveBlending
            });
            const rMesh = new THREE.Mesh(new THREE.PlaneGeometry(sx, sz), mat);
            rMesh.rotation.x = -Math.PI / 2;
            rMesh.position.set(rx, 0.09, rz);
            group.add(rMesh);
            state.reflections.push({ mesh: rMesh, baseX: rx, baseOp, phase });
        };

        // Helper for Ribbon-Wrapped Christmas Gift Box
        const giftColors = [0xd92638, 0x1f7a38, 0xeab308, 0x7c3aed, 0x2563eb];
        const ribbonColors = [0xffd166, 0xef4444, 0xffffff, 0xfacc15];
        const createGiftBox = (w, h, d, colIdx, ribIdx) => {
            const g = new THREE.Group();
            const boxMat = new THREE.MeshLambertMaterial({ color: giftColors[colIdx % giftColors.length], flatShading: true });
            const ribMat = new THREE.MeshLambertMaterial({ color: ribbonColors[ribIdx % ribbonColors.length], flatShading: true });
            const box = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), boxMat);
            box.position.y = h * 0.5;
            const rib1 = new THREE.Mesh(new THREE.BoxGeometry(w + 0.04, h + 0.04, d * 0.2), ribMat);
            rib1.position.y = h * 0.5;
            const rib2 = new THREE.Mesh(new THREE.BoxGeometry(w * 0.2, h + 0.04, d + 0.04), ribMat);
            rib2.position.y = h * 0.5;
            const bow = new THREE.Mesh(new THREE.OctahedronGeometry(Math.min(w, d) * 0.22, 0), ribMat);
            bow.scale.set(1.4, 0.65, 1.4);
            bow.position.y = h + 0.08;
            g.add(box, rib1, rib2, bow);
            return g;
        };

        // 5. LEFT CLUSTER — Foreground Snowy Pier, Crates, Snowman, 2 Cozy Cabins with Chimney Smoke & Lighthouse
        // Snowy shoreline terrain under cabins
        const leftLand = new THREE.Mesh(new THREE.CylinderGeometry(11.5, 13.8, 2.2, 8), rockMat);
        leftLand.scale.set(1.1, 1.0, 1.45);
        leftLand.position.set(-16.5, 0.3, -4.5);
        const leftSnowCap = new THREE.Mesh(new THREE.CylinderGeometry(11.2, 11.9, 0.7, 8), snowMat);
        leftSnowCap.scale.set(1.1, 1.0, 1.45);
        leftSnowCap.position.set(-16.5, 1.55, -4.5);
        group.add(leftLand, leftSnowCap);

        // Foreground Left Snowy Wooden Pier (angled gracefully into bay)
        const mainPier = new THREE.Group();
        mainPier.position.set(-11.2, 0, 12.8);
        mainPier.rotation.y = 0.28;
        const pierDeck = new THREE.Mesh(new THREE.BoxGeometry(10.5, 0.36, 4.2), woodWarmMat);
        pierDeck.position.set(0, 1.25, 0);
        const pierSnow1 = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.18, 3.5), snowMat);
        pierSnow1.position.set(-2.2, 1.48, 0.1);
        const pierSnow2 = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.18, 3.2), snowMat);
        pierSnow2.position.set(2.5, 1.48, -0.15);
        mainPier.add(pierDeck, pierSnow1, pierSnow2);

        // Pier pilings & tall posts along front and back edge
        [-4.6, -2.0, 0.6, 3.2, 4.9].forEach((px) => {
            [-1.85, 1.85].forEach((pz) => {
                const post = new THREE.Mesh(new THREE.BoxGeometry(0.28, 2.45, 0.28), woodDarkMat);
                post.position.set(px, 1.1, pz);
                mainPier.add(post);
            });
        });
        // Tall overhead poles for glowing pier fairy lights
        [-4.2, 1.6].forEach((px) => {
            const pole = new THREE.Mesh(new THREE.BoxGeometry(0.20, 3.2, 0.20), woodDarkMat);
            pole.position.set(px, 2.85, -1.75);
            mainPier.add(pole);
        });
        addLightString(mainPier, [-4.2, 4.2, -1.75], [1.6, 4.1, -1.75], 7, 0.45, 0, 0.95);
        addLightString(mainPier, [-4.6, 1.1, 1.95], [4.9, 1.15, 1.95], 11, 0.55, 1, 0.92);

        // 4 Stacked Square Wooden Cargo Crates at bottom-left corner of pier
        const crateGeo = new THREE.BoxGeometry(1.18, 1.12, 1.18);
        [
            [-3.5, 1.98, 0.4], [-2.22, 1.98, 0.45], [-3.4, 1.98, -0.88], [-2.85, 3.12, 0.2]
        ].forEach(([cx, cy, cz], ci) => {
            const cr = new THREE.Mesh(crateGeo, ci % 2 === 0 ? woodWarmMat : woodDarkMat);
            cr.position.set(cx, cy, cz);
            cr.rotation.y = ci * 0.08;
            mainPier.add(cr);
        });

        // Cute Low-Poly Snowman standing on foreground snowy pier near water edge!
        const snowman = new THREE.Group();
        snowman.position.set(2.5, 1.56, -0.3);
        snowman.rotation.y = -0.35;
        const smBot = new THREE.Mesh(new THREE.IcosahedronGeometry(0.54, 1), snowMat);
        smBot.position.y = 0.48;
        const smHead = new THREE.Mesh(new THREE.IcosahedronGeometry(0.38, 1), snowMat);
        smHead.position.y = 1.24;
        const carrot = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.34, 5), new THREE.MeshLambertMaterial({ color: 0xff7b00, flatShading: true }));
        carrot.rotation.x = Math.PI / 2;
        carrot.position.set(0, 1.24, 0.42);
        const coalMat = new THREE.MeshBasicMaterial({ color: 0x111111 });
        [[-0.13, 1.33, 0.34], [0.13, 1.33, 0.34], [0, 0.72, 0.48], [0, 0.48, 0.52]].forEach(([ex, ey, ez]) => {
            const dot = new THREE.Mesh(new THREE.SphereGeometry(0.045, 5, 4), coalMat);
            dot.position.set(ex, ey, ez);
            snowman.add(dot);
        });
        // Santa hat (red cone + white brim + white pom-pom)
        const hatBrim = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.38, 0.12, 8), snowMat);
        hatBrim.position.y = 1.56;
        const hatCone = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.62, 7), redFestiveMat);
        hatCone.position.set(0.04, 1.9, -0.02);
        hatCone.rotation.z = -0.18;
        const pom = new THREE.Mesh(new THREE.SphereGeometry(0.10, 6, 5), snowMat);
        pom.position.set(0.12, 2.22, -0.02);
        snowman.add(smBot, smHead, carrot, hatBrim, hatCone, pom);
        mainPier.add(snowman);
        group.add(mainPier);

        // Two Small Side Finger Piers extending toward the bay (with string lights)
        const createFingerPier = (x, z, len, withLights = false) => {
            const fp = new THREE.Group();
            fp.position.set(x, 0, z);
            const d = new THREE.Mesh(new THREE.BoxGeometry(len, 0.28, 2.2), woodWarmMat);
            d.position.y = 1.1;
            const sn = new THREE.Mesh(new THREE.BoxGeometry(len * 0.85, 0.14, 1.8), snowMat);
            sn.position.y = 1.28;
            fp.add(d, sn);
            [-len * 0.42, 0, len * 0.42].forEach((px) => {
                [-0.95, 0.95].forEach((pz) => {
                    const p = new THREE.Mesh(new THREE.BoxGeometry(0.22, 2.0, 0.22), woodDarkMat);
                    p.position.set(px, 0.9, pz);
                    fp.add(p);
                });
            });
            if (withLights) {
                addLightString(fp, [-len * 0.42, 1.15, 1.05], [len * 0.42, 1.15, 1.05], 7, 0.25, 0, 0.82);
            }
            group.add(fp);
        };
        createFingerPier(-8.6, 5.2, 4.6, false);
        createFingerPier(-6.4, -4.6, 5.6, true);

        // 2 Cozy Snow-Roofed Wooden Cabins (Midground Left)
        const createCozyCabin = (x, z, rotY, scale, hasChimney = false) => {
            const cab = new THREE.Group();
            cab.position.set(x, 1.75, z);
            cab.rotation.y = rotY;
            const walls = new THREE.Mesh(new THREE.BoxGeometry(5.6, 3.6, 4.8), woodWarmMat);
            walls.position.y = 1.8;
            const roofL = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.26, 5.5), woodDarkMat);
            roofL.position.set(-1.45, 4.35, 0);
            roofL.rotation.z = 0.62;
            const roofR = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.26, 5.5), woodDarkMat);
            roofR.position.set(1.45, 4.35, 0);
            roofR.rotation.z = -0.62;
            const snowL = new THREE.Mesh(new THREE.BoxGeometry(3.9, 0.42, 5.6), snowMat);
            snowL.position.set(-1.45, 4.62, 0);
            snowL.rotation.z = 0.62;
            const snowR = new THREE.Mesh(new THREE.BoxGeometry(3.9, 0.42, 5.6), snowMat);
            snowR.position.set(1.45, 4.62, 0);
            snowR.rotation.z = -0.62;
            const gable = new THREE.Mesh(new THREE.ConeGeometry(3.05, 1.9, 4), woodWarmMat);
            gable.rotation.y = Math.PI / 4;
            gable.scale.set(1.3, 1.0, 1.1);
            gable.position.y = 4.45;

            // Warm honey-gold glowing square windows + arched attic window + door
            const win1 = new THREE.Mesh(new THREE.BoxGeometry(1.05, 1.05, 0.16), windowGlowMat);
            win1.position.set(-1.35, 1.85, 2.42);
            const win2 = new THREE.Mesh(new THREE.BoxGeometry(1.05, 1.05, 0.16), windowGlowMat);
            win2.position.set(1.45, 1.85, 2.42);
            const atticWin = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 0.18, 8), windowGlowMat);
            atticWin.rotation.x = Math.PI / 2;
            atticWin.position.set(0, 4.1, 2.42);
            const door = new THREE.Mesh(new THREE.BoxGeometry(1.1, 2.05, 0.16), woodDarkMat);
            door.position.set(0.1, 1.02, 2.42);
            const sideWin = new THREE.Mesh(new THREE.BoxGeometry(0.16, 1.15, 1.15), windowGlowMat);
            sideWin.position.set(2.82, 1.85, 0);

            cab.add(walls, gable, roofL, roofR, snowL, snowR, win1, win2, atticWin, door, sideWin);
            addLightString(cab, [-2.9, 3.45, 2.65], [2.9, 3.45, 2.65], 7, 0.25, 1, 0.78);

            // Barrels outside cabin porch
            const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.34, 0.85, 7), woodDarkMat);
            barrel.position.set(-2.4, 0.42, 3.0);
            cab.add(barrel);

            if (hasChimney) {
                const chim = new THREE.Mesh(new THREE.BoxGeometry(0.95, 2.35, 0.95), brickMat);
                chim.position.set(-1.35, 5.45, -0.6);
                const chimRim = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.24, 1.15), brickMat);
                chimRim.position.set(-1.35, 6.65, -0.6);
                cab.add(chim, chimRim);

                // 6 Rising Low-Poly Chimney Smoke Puffs (looping smoothly in update)
                const smokeGeo = new THREE.IcosahedronGeometry(0.42, 0);
                for (let si = 0; si < 6; si++) {
                    const sMat = new THREE.MeshLambertMaterial({
                        color: 0xdce4f0,
                        transparent: true,
                        opacity: 0.55,
                        flatShading: true
                    });
                    const puff = new THREE.Mesh(smokeGeo, sMat);
                    puff.position.set(-1.35, 7.0, -0.6);
                    cab.add(puff);
                    state.smokePuffs.push({
                        mesh: puff,
                        baseX: -1.35,
                        baseY: 6.9,
                        baseZ: -0.6,
                        phase: si / 6
                    });
                }
            }
            cab.scale.setScalar(scale);
            group.add(cab);
        };
        createCozyCabin(-15.5, 0.6, 0.45, 1.0, false);
        createCozyCabin(-11.4, -7.8, 0.35, 1.08, true);

        // Drape glowing fairy light string from rear cabin eave out toward the finger pier
        addLightString(group, [-9.2, 5.2, -5.6], [-3.8, 4.4, -4.6], 8, 0.65, 0, 0.86);

        // 3 Snow-Covered Pine Trees tucked behind far-left cabins
        const createSnowPine = (x, z, scale = 1.0) => {
            const p = new THREE.Group();
            p.position.set(x, 1.6, z);
            for (let ti = 0; ti < 3; ti++) {
                const r = 2.1 - ti * 0.48;
                const h = 2.6 - ti * 0.35;
                const y = 1.4 + ti * 1.85;
                const tier = new THREE.Mesh(new THREE.ConeGeometry(r, h, 7), pineDarkMat);
                tier.position.y = y;
                const cap = new THREE.Mesh(new THREE.ConeGeometry(r * 0.82, h * 0.45, 7), snowMat);
                cap.position.y = y + h * 0.32;
                p.add(tier, cap);
            }
            p.scale.setScalar(scale);
            group.add(p);
        };
        createSnowPine(-22.5, 2.5, 1.2);
        createSnowPine(-19.5, -5.2, 1.05);
        createSnowPine(-16.2, -14.0, 0.92);

        // Red-and-White Striped Lighthouse on Rocky Cliff (Background Left, with Christmas Wreath & Red Bow!)
        const lhGroup = new THREE.Group();
        lhGroup.position.set(-10.2, 0, -21.0);
        const cliff = new THREE.Mesh(new THREE.CylinderGeometry(3.8, 5.6, 4.4, 7), rockMat);
        cliff.position.y = 2.0;
        const cliffSnow = new THREE.Mesh(new THREE.CylinderGeometry(3.9, 4.2, 0.65, 7), snowMat);
        cliffSnow.position.y = 4.25;
        lhGroup.add(cliff, cliffSnow);

        // Tower base + 4 alternating red/white horizontal bands
        const lhBase = new THREE.Mesh(new THREE.CylinderGeometry(1.78, 2.05, 1.6, 8), whiteTowerMat);
        lhBase.position.y = 5.2;
        const lhDoor = new THREE.Mesh(new THREE.BoxGeometry(0.65, 1.25, 0.25), woodDarkMat);
        lhDoor.position.set(0.15, 5.05, 1.88);
        lhGroup.add(lhBase, lhDoor);

        const bandSpecs = [
            { y: 6.7, rT: 1.55, rB: 1.78, h: 1.45, mat: redFestiveMat },
            { y: 8.15, rT: 1.38, rB: 1.55, h: 1.45, mat: whiteTowerMat },
            { y: 9.6, rT: 1.24, rB: 1.38, h: 1.45, mat: redFestiveMat },
            { y: 10.9, rT: 1.15, rB: 1.24, h: 1.2, mat: whiteTowerMat }
        ];
        bandSpecs.forEach((bs) => {
            const band = new THREE.Mesh(new THREE.CylinderGeometry(bs.rT, bs.rB, bs.h, 8), bs.mat);
            band.position.y = bs.y;
            lhGroup.add(band);
        });
        // Balcony, glowing golden lantern room & red conical roof
        const lhBalc = new THREE.Mesh(new THREE.CylinderGeometry(1.52, 1.45, 0.28, 8), redFestiveMat);
        lhBalc.position.y = 11.65;
        const lanternRoom = new THREE.Mesh(new THREE.CylinderGeometry(1.02, 1.02, 1.55, 8), windowGlowMat);
        lanternRoom.position.y = 12.55;
        const lhRoof = new THREE.Mesh(new THREE.ConeGeometry(1.38, 1.45, 8), redFestiveMat);
        lhRoof.position.y = 14.0;
        lhGroup.add(lhBalc, lanternRoom, lhRoof);
        addTwinkleGlow(lhGroup, 0, 12.55, 0.5, 1, 6.2, 0.85, 0.3);

        // Prominent Green Christmas Wreath + Bright Red Bow on front of lighthouse tower!
        const wreath = new THREE.Group();
        wreath.position.set(0.25, 8.2, 1.52);
        const wreathRing = (typeof THREE.TorusGeometry === "function")
            ? new THREE.Mesh(new THREE.TorusGeometry(0.68, 0.22, 6, 12), pineDarkMat)
            : new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.75, 0.24, 10), pineDarkMat);
        const bowL = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.42, 4), redFestiveMat);
        bowL.rotation.z = -1.1;
        bowL.position.set(-0.22, 0.62, 0.2);
        const bowR = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.42, 4), redFestiveMat);
        bowR.rotation.z = 1.1;
        bowR.position.set(0.22, 0.62, 0.2);
        const bowMid = new THREE.Mesh(new THREE.SphereGeometry(0.16, 6, 5), redFestiveMat);
        bowMid.position.set(0, 0.62, 0.24);
        wreath.add(wreathRing, bowL, bowR, bowMid);
        lhGroup.add(wreath);
        group.add(lhGroup);

        // 6. CENTER BAY — 4 ANCHORED BOBBING BOATS CARRYING CHRISTMAS GIFTS (NO DRIFTING!)
        const creamSailMat = new THREE.MeshLambertMaterial({ color: 0xf7ecd5, side: THREE.DoubleSide, flatShading: true });

        // Boat 1: Left Sailboat (cream triangular sail, red mast pennant, light string along forestay, gift pile)
        const boat1 = new THREE.Group();
        const b1Hull = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.78, 4.6), woodWarmMat);
        b1Hull.position.y = 0.38;
        const b1Bow = new THREE.Mesh(new THREE.ConeGeometry(1.0, 1.6, 4), woodWarmMat);
        b1Bow.rotation.x = Math.PI / 2;
        b1Bow.rotation.z = Math.PI / 4;
        b1Bow.position.set(0, 0.52, 2.95);
        const b1Mast = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.09, 6.2, 6), woodDarkMat);
        b1Mast.position.set(0, 3.4, 0.2);
        const b1Sail = new THREE.Mesh(new THREE.ConeGeometry(1.65, 4.6, 3), creamSailMat);
        b1Sail.scale.set(0.15, 1.0, 1.05);
        b1Sail.position.set(0.12, 3.55, -0.45);
        const b1Flag = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.9, 3), redFestiveMat);
        b1Flag.rotation.x = -Math.PI / 2;
        b1Flag.position.set(0, 6.38, -0.25);
        boat1.add(b1Hull, b1Bow, b1Mast, b1Sail, b1Flag);
        addLightString(boat1, [0, 6.1, 0.2], [0, 1.15, 3.1], 7, 0.2, 0, 0.78);
        [
            [-0.38, 0.78, -0.7, 0.65, 0.6, 0.65, 0, 0],
            [0.34, 0.78, -0.9, 0.58, 0.52, 0.58, 1, 1],
            [0.0, 0.78, -1.5, 0.62, 0.55, 0.62, 2, 1],
            [-0.1, 1.32, -0.85, 0.48, 0.45, 0.48, 3, 0]
        ].forEach(([gx, gy, gz, gw, gh, gd, ci, ri]) => {
            const gb = createGiftBox(gw, gh, gd, ci, ri);
            gb.position.set(gx, gy, gz);
            boat1.add(gb);
        });
        boat1.position.set(-2.4, 0.08, -7.2);
        boat1.rotation.y = -0.95;
        group.add(boat1);
        state.boats.push({ mesh: boat1, baseY: 0.08, phase: 0.0, amp: 0.11 });

        // Boat 2: Right Sailboat (mast with horizontal yardarm, red flag, golden-red lights to bow & stern, aft gifts)
        const boat2 = new THREE.Group();
        const b2Hull = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.82, 5.2), woodWarmMat);
        b2Hull.position.y = 0.40;
        const b2Bow = new THREE.Mesh(new THREE.ConeGeometry(1.05, 1.75, 4), woodWarmMat);
        b2Bow.rotation.x = Math.PI / 2;
        b2Bow.rotation.z = Math.PI / 4;
        b2Bow.position.set(0, 0.56, 3.3);
        const b2Mast = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.1, 6.0, 6), woodDarkMat);
        b2Mast.position.set(0, 3.3, 0.1);
        const yardarm = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 2.8, 5), woodDarkMat);
        yardarm.rotation.z = Math.PI / 2;
        yardarm.position.set(0, 4.85, 0.1);
        const b2Flag = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.9, 3), redFestiveMat);
        b2Flag.rotation.x = -Math.PI / 2;
        b2Flag.position.set(0, 6.22, -0.25);
        boat2.add(b2Hull, b2Bow, b2Mast, yardarm, b2Flag);
        addLightString(boat2, [0, 5.8, 0.1], [0, 1.1, 3.5], 7, 0.25, 1, 0.78);
        addLightString(boat2, [0, 5.8, 0.1], [0, 1.1, -2.5], 6, 0.22, 0, 0.78);
        [
            [-0.4, 0.80, -1.2, 0.65, 0.6, 0.65, 0, 0],
            [0.36, 0.80, -1.35, 0.60, 0.54, 0.60, 1, 2],
            [0.0, 0.80, -1.9, 0.58, 0.52, 0.58, 2, 1],
            [0.0, 1.34, -1.35, 0.46, 0.44, 0.46, 4, 0]
        ].forEach(([gx, gy, gz, gw, gh, gd, ci, ri]) => {
            const gb = createGiftBox(gw, gh, gd, ci, ri);
            gb.position.set(gx, gy, gz);
            boat2.add(gb);
        });
        boat2.position.set(8.2, 0.08, -10.8);
        boat2.rotation.y = 1.22;
        group.add(boat2);
        state.boats.push({ mesh: boat2, baseY: 0.08, phase: 1.8, amp: 0.10 });

        // Boats 3 & 4: Two Small Foreground Gift Rowboats (left near pier, right near tree island)
        const createGiftRowboat = (x, z, rotY, phase, colors) => {
            const rb = new THREE.Group();
            const hull = new THREE.Mesh(new THREE.BoxGeometry(1.25, 0.46, 3.0), woodWarmMat);
            hull.position.y = 0.24;
            const bow = new THREE.Mesh(new THREE.ConeGeometry(0.66, 1.1, 4), woodWarmMat);
            bow.rotation.x = Math.PI / 2;
            bow.rotation.z = Math.PI / 4;
            bow.position.set(0, 0.34, 1.98);
            const stern = new THREE.Mesh(new THREE.ConeGeometry(0.62, 0.95, 4), woodWarmMat);
            stern.rotation.x = -Math.PI / 2;
            stern.rotation.z = Math.PI / 4;
            stern.position.set(0, 0.32, -1.9);
            rb.add(hull, bow, stern);
            [
                [-0.22, 0.46, 0.45, 0.52, 0.48, 0.52, colors[0], 0],
                [0.24, 0.46, -0.05, 0.50, 0.46, 0.50, colors[1], 2],
                [-0.18, 0.46, -0.58, 0.48, 0.44, 0.48, colors[2], 1],
                [0.06, 0.90, 0.12, 0.40, 0.38, 0.40, colors[3], 0]
            ].forEach(([gx, gy, gz, gw, gh, gd, ci, ri]) => {
                const gb = createGiftBox(gw, gh, gd, ci, ri);
                gb.position.set(gx, gy, gz);
                rb.add(gb);
            });
            rb.position.set(x, 0.06, z);
            rb.rotation.y = rotY;
            group.add(rb);
            state.boats.push({ mesh: rb, baseY: 0.06, phase, amp: 0.085 });
        };
        createGiftRowboat(-4.8, 12.2, 0.68, 3.1, [0, 1, 3, 2]);
        createGiftRowboat(2.8, 10.8, -0.74, 4.6, [3, 0, 2, 4]);

        // 7. RIGHT CLUSTER — Snowy Rocky Island, Mini Jetty, GIANT Christmas Tree & 9 Gift Boxes
        const rightIsland = new THREE.Group();
        rightIsland.position.set(13.8, 0, 11.2);
        const rRock = new THREE.Mesh(new THREE.CylinderGeometry(6.8, 8.6, 2.4, 8), rockMat);
        rRock.scale.set(1.22, 1.0, 1.05);
        rRock.position.y = 0.6;
        const rSnow = new THREE.Mesh(new THREE.CylinderGeometry(6.9, 7.3, 0.85, 8), snowMat);
        rSnow.scale.set(1.22, 1.0, 1.05);
        rSnow.position.y = 1.95;
        rightIsland.add(rRock, rSnow);
        group.add(rightIsland);

        // Mini snowy wooden jetty extending left from the Christmas island
        createFingerPier(7.2, 4.8, 4.2, false);

        // GIANT 5-Tier Snow-Edged Christmas Tree with Glowing 5-Pointed Star & Colorful Glow Ornaments
        const treeGroup = new THREE.Group();
        treeGroup.position.set(12.8, 2.25, 8.8);
        const tTrunk = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.88, 2.2, 7), woodDarkMat);
        tTrunk.position.y = 1.0;
        treeGroup.add(tTrunk);

        const tierSpecs = [
            { y: 3.1, r: 4.1, h: 2.9, orns: 9 },
            { y: 5.1, r: 3.4, h: 2.7, orns: 8 },
            { y: 7.0, r: 2.65, h: 2.4, orns: 7 },
            { y: 8.7, r: 1.95, h: 2.1, orns: 5 },
            { y: 10.2, r: 1.25, h: 1.9, orns: 4 }
        ];
        const ornGeo = new THREE.SphereGeometry(0.28, 7, 6);
        tierSpecs.forEach((ts, ti) => {
            const tier = new THREE.Mesh(new THREE.ConeGeometry(ts.r, ts.h, 8), pineDarkMat);
            tier.position.y = ts.y;
            tier.rotation.y = ti * 0.42;
            // Thick natural snow mantle on each tier + white snow peak on top tier
            const snowCap = new THREE.Mesh(
                new THREE.ConeGeometry(ts.r * (ti === 4 ? 0.96 : 0.76), ts.h * (ti === 4 ? 0.82 : 0.42), 8),
                snowMat
            );
            snowCap.position.y = ts.y + ts.h * (ti === 4 ? 0.14 : 0.30);
            snowCap.rotation.y = ti * 0.42;
            treeGroup.add(tier, snowCap);

            // Colorful glowing ornaments + additive Glow Sprites around each tier
            for (let oi = 0; oi < ts.orns; oi++) {
                const ang = (oi / ts.orns) * Math.PI * 2 + ti * 0.65;
                const ox = Math.cos(ang) * (ts.r * 0.84);
                const oz = Math.sin(ang) * (ts.r * 0.84);
                const oy = ts.y - ts.h * 0.34;
                const cIdx = (ti * 2 + oi) % 4;
                const orn = new THREE.Mesh(ornGeo, bulbMats[cIdx]);
                orn.position.set(ox, oy, oz);
                treeGroup.add(orn);
                addTwinkleGlow(treeGroup, ox, oy, oz, cIdx, 1.95, 0.82, ti * 1.4 + oi * 0.9);
            }
        });

        // Large Glowing 5-Pointed Golden Star on Top of Christmas Tree
        const starTopMat = new THREE.MeshStandardMaterial({
            color: 0xfff3a1,
            emissive: 0xffd166,
            emissiveIntensity: 2.2,
            roughness: 0.2
        });
        let starTopMesh = null;
        if (typeof THREE.Shape === "function" && typeof THREE.ExtrudeGeometry === "function") {
            const starShape = new THREE.Shape();
            for (let p = 0; p < 10; p++) {
                const rad = p % 2 === 0 ? 1.15 : 0.48;
                const a = (p / 10) * Math.PI * 2 + Math.PI / 2;
                const px = Math.cos(a) * rad;
                const py = Math.sin(a) * rad;
                if (p === 0) starShape.moveTo(px, py);
                else starShape.lineTo(px, py);
            }
            starShape.closePath();
            const starGeo5 = new THREE.ExtrudeGeometry(starShape, { depth: 0.22, bevelEnabled: false });
            starGeo5.translate(0, 0, -0.11);
            starTopMesh = new THREE.Mesh(starGeo5, starTopMat);
        } else {
            starTopMesh = new THREE.Mesh(new THREE.OctahedronGeometry(0.95, 0), starTopMat);
        }
        starTopMesh.position.set(0, 11.85, 0);
        treeGroup.add(starTopMesh);
        state.starTop = starTopMesh;
        addTwinkleGlow(treeGroup, 0, 11.85, 0.2, 1, 6.4, 0.92, 0.0);

        // 9 Ribbon-Wrapped Christmas Gift Boxes piled around the base of the tree
        [
            [-2.4, 0.0, 2.2, 1.35, 1.15, 1.35, 0, 0],
            [-1.1, 0.0, 2.7, 1.15, 0.95, 1.15, 1, 1],
            [0.35, 0.0, 2.8, 1.30, 1.10, 1.25, 2, 1],
            [1.95, 0.0, 2.2, 1.45, 1.25, 1.40, 0, 0],
            [-3.1, 0.0, 0.8, 1.10, 0.90, 1.10, 1, 0],
            [2.85, 0.0, 0.6, 1.15, 0.95, 1.15, 1, 2],
            [-1.7, 1.02, 2.35, 0.78, 0.72, 0.78, 2, 1],
            [0.95, 0.0, 1.6, 0.88, 0.82, 0.88, 0, 2],
            [-0.45, 0.0, 1.85, 0.82, 0.75, 0.82, 1, 0]
        ].forEach(([gx, gy, gz, gw, gh, gd, ci, ri], gi) => {
            const gb = createGiftBox(gw, gh, gd, ci, ri);
            gb.position.set(gx, gy, gz);
            gb.rotation.y = (gi - 4) * 0.16;
            treeGroup.add(gb);
        });
        group.add(treeGroup);

        // 8. Shimmering Colorful Water Reflections (under left pier, 2 sailboats & Christmas tree island)
        // Left pier colorful reflections
        [
            { x: -9.5, z: 15.8, sx: 2.2, sz: 3.6, c: 0 },
            { x: -7.2, z: 14.5, sx: 2.0, sz: 3.8, c: 1 },
            { x: -5.4, z: 15.2, sx: 1.9, sz: 3.4, c: 2 },
            { x: -6.2, z: 0.8, sx: 2.6, sz: 4.8, c: 1 },
            { x: -4.2, z: -2.0, sx: 2.2, sz: 4.4, c: 0 }
        ].forEach((rf, i) => addWaterReflection(rf.x, rf.z, rf.sx, rf.sz, rf.c, i * 0.9, 0.44));
        // Under Sailboat 1 & Sailboat 2
        addWaterReflection(-2.4, -3.5, 2.8, 6.4, 1, 1.4, 0.42);
        addWaterReflection(-1.2, -4.8, 2.0, 5.0, 0, 2.3, 0.36);
        addWaterReflection(8.2, -6.5, 3.0, 6.8, 1, 3.2, 0.44);
        addWaterReflection(9.4, -7.8, 2.0, 5.2, 0, 4.1, 0.36);
        // Under Right Christmas Tree Island
        addWaterReflection(7.6, 8.8, 2.4, 4.4, 3, 2.8, 0.36);
        addWaterReflection(6.2, 7.2, 2.4, 4.8, 1, 3.7, 0.40);

        // 9. Soft Circular 3D Falling Snowflakes (THREE.Points with soft radial CanvasTexture)
        const snowCount = this.graphicsQuality === "smooth" ? 220 : 400;
        const snowTex = createRadialTex([
            [0.0, "rgba(255,255,255,0.96)"],
            [0.5, "rgba(235,245,255,0.65)"],
            [1.0, "rgba(235,245,255,0)"]
        ], 64);
        if (typeof THREE.BufferGeometry === "function" && typeof THREE.BufferAttribute === "function" && typeof THREE.Points === "function") {
            const snowGeo = new THREE.BufferGeometry();
            const positions = new Float32Array(snowCount * 3);
            const baseX = new Float32Array(snowCount);
            const speeds = new Float32Array(snowCount);
            const phases = new Float32Array(snowCount);
            for (let i = 0; i < snowCount; i++) {
                const sx = -32 + ((i * 19.73) % 64);
                const sy = ((i * 7.31) % 30);
                const sz = -26 + ((i * 11.47) % 48);
                positions[i * 3] = sx;
                positions[i * 3 + 1] = sy;
                positions[i * 3 + 2] = sz;
                baseX[i] = sx;
                speeds[i] = 1.15 + (i % 7) * 0.22;
                phases[i] = i * 0.63;
            }
            snowGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
            const snowMatPts = new THREE.PointsMaterial({
                map: snowTex || undefined,
                color: 0xffffff,
                size: 0.42,
                transparent: true,
                opacity: 0.88,
                depthWrite: false,
                fog: false
            });
            const snowPoints = new THREE.Points(snowGeo, snowMatPts);
            group.add(snowPoints);
            state.snowPoints = snowPoints;
            state.snowBaseX = baseX;
            state.snowSpeeds = speeds;
            state.snowPhases = phases;
        }

        return group;
    }

    updateLobbyChristmasTheme(elapsed, delta, group) {
        if (!group || !group.userData || !group.userData.christmasState) return;
        const st = group.userData.christmasState;

        // 1. Gentle Low-Poly Winter Harbor Wave Displacement
        if (st.waterMesh && st.waterBaseXZ) {
            const shouldStep = this.graphicsQuality !== "smooth" || (this._frameCount % 2 === 0);
            if (shouldStep) {
                const geo = st.waterMesh.geometry;
                const pos = geo && geo.attributes && geo.attributes.position;
                if (pos) {
                    const base = st.waterBaseXZ;
                    for (let i = 0; i < pos.count; i++) {
                        const vx = base[i * 2];
                        const vz = base[i * 2 + 1];
                        const wy = Math.sin(vx * 0.20 + elapsed * 1.25) * 0.10 + Math.cos(vz * 0.16 + elapsed * 0.95) * 0.08;
                        pos.setY(i, wy);
                    }
                    pos.needsUpdate = true;
                    geo.computeVertexNormals();
                }
            }
        }

        // 2. Soft 3D Falling Snowflakes with Gentle Wind Sway
        if (st.snowPoints && st.snowBaseX) {
            const pos = st.snowPoints.geometry && st.snowPoints.geometry.attributes && st.snowPoints.geometry.attributes.position;
            if (pos) {
                for (let i = 0; i < pos.count; i++) {
                    let sy = pos.getY(i) - st.snowSpeeds[i] * delta;
                    if (sy < -1.0) sy = 29.0;
                    const sx = st.snowBaseX[i] + Math.sin(elapsed * 0.85 + st.snowPhases[i]) * 1.15;
                    pos.setX(i, sx);
                    pos.setY(i, sy);
                }
                pos.needsUpdate = true;
            }
        }

        // 3. 4 Anchored Boats Bobbing & Rocking Gently in Place (Fixed X/Z!)
        for (let i = 0; i < st.boats.length; i++) {
            const b = st.boats[i];
            b.mesh.position.y = b.baseY + Math.sin(elapsed * 1.45 + b.phase) * b.amp;
            b.mesh.rotation.z = Math.sin(elapsed * 1.15 + b.phase) * 0.042;
            b.mesh.rotation.x = Math.cos(elapsed * 1.30 + b.phase) * 0.024;
        }

        // 4. Continuously Rising & Fading Chimney Smoke Puffs
        for (let i = 0; i < st.smokePuffs.length; i++) {
            const sm = st.smokePuffs[i];
            const t = (elapsed * 0.22 + sm.phase) % 1;
            sm.mesh.position.set(
                sm.baseX + t * 1.4 + Math.sin(elapsed * 1.2 + sm.phase * 6) * 0.22,
                sm.baseY + t * 5.8,
                sm.baseZ - t * 0.4
            );
            const sc = 0.55 + t * 1.15;
            sm.mesh.scale.setScalar(sc);
            if (sm.mesh.material) {
                sm.mesh.material.opacity = Math.sin(t * Math.PI) * 0.62;
            }
        }

        // 5. Out-of-Phase Twinkling Christmas Lights, Ornaments, PointLights, Stars & Water Reflections
        for (let i = 0; i < st.twinkleSprites.length; i++) {
            const tw = st.twinkleSprites[i];
            const pulse = Math.sin(elapsed * tw.speed + tw.phase);
            const sc = tw.baseScale * (0.92 + pulse * 0.14);
            tw.sprite.scale.set(sc, sc, 1);
            if (tw.sprite.material) {
                tw.sprite.material.opacity = Math.max(0.28, Math.min(0.96, tw.baseOp * (0.86 + pulse * 0.16)));
            }
        }
        for (let i = 0; i < st.pointLights.length; i++) {
            const pl = st.pointLights[i];
            pl.light.intensity = pl.base + Math.sin(elapsed * 2.0 + pl.phase) * 0.18;
        }
        for (let i = 0; i < st.stars.length; i++) {
            const s = st.stars[i];
            const sc = s.baseScale * (0.72 + 0.32 * Math.sin(elapsed * s.speed + s.phase));
            s.mesh.scale.setScalar(sc);
        }
        for (let i = 0; i < st.reflections.length; i++) {
            const r = st.reflections[i];
            const wave = Math.sin(elapsed * 1.9 + r.phase);
            r.mesh.position.x = r.baseX + wave * 0.28;
            r.mesh.scale.x = 1 + wave * 0.12;
            if (r.mesh.material) {
                r.mesh.material.opacity = r.baseOp * (0.82 + 0.18 * Math.cos(elapsed * 2.2 + r.phase));
            }
        }
        if (st.starTop) {
            st.starTop.rotation.y = Math.sin(elapsed * 0.8) * 0.18;
        }

        // 6. Gentle Mouse Parallax Camera overlooking the Christmas Harbor
        if (this.lobbyCamera) {
            const lerpF = Math.min(1, delta * 3.0);
            this.lobbyParallaxX += (this.lobbyMouseX - this.lobbyParallaxX) * lerpF;
            this.lobbyParallaxY += (this.lobbyMouseY - this.lobbyParallaxY) * lerpF;
            this.lobbyCamera.position.set(
                this.lobbyParallaxX * 1.9 + Math.sin(elapsed * 0.16) * 0.35,
                7.2 - this.lobbyParallaxY * 0.65 + Math.cos(elapsed * 0.2) * 0.12,
                27.5
            );
            if (typeof this.lobbyCamera.lookAt === "function") {
                this.lobbyCamera.lookAt(
                    this.lobbyParallaxX * 0.45,
                    3.8 - this.lobbyParallaxY * 0.2,
                    -22
                );
            }
        }
    }

    initLobbySceneManager() {
        const STORAGE_KEY = "tgj_lobby_theme";
        const world = this;

        const themeDefs = [
            {
                id: "lighthouse_3d",
                icon: "🌅",
                name: "Hải Đăng Hoàng Hôn",
                desc: "Ngọn hải đăng cổ, biển hoàng hôn vàng son & hải âu",
                swatch: "linear-gradient(135deg, #0b1c2d 0%, #b98a3b 52%, #f4c86a 100%)",
                skyBg: 0x162e42,
                fogColor: 0xa37c46,
                fogDensity: 0.0086,
                camera: { pos: [0, 7.6, 30.5], lookAt: [0.5, 4.4, -22] },
                built: true,
                group: world.lobbyLighthouseGroup,
                build: () => world.lobbyLighthouseGroup,
                update: (elapsed, delta) => world.updateLobbySunsetScene(elapsed, delta)
            },
            {
                id: "hoian_3d",
                icon: "🏮",
                name: "Đêm Đèn Lồng Hội An",
                desc: "Phố cổ sông Hoài lung linh hoa đăng & đèn lồng ấm",
                swatch: "linear-gradient(135deg, #071731 0%, #0d5f78 50%, #ff8c42 100%)",
                skyBg: 0x071731,
                fogColor: 0x0d2647,
                fogDensity: 0.0092,
                camera: { pos: [0, 5.3, 26.2], lookAt: [0, 3.1, -28] },
                built: false,
                group: null,
                build: () => world.buildLobbyHoiAnThemeGroup(),
                update: (elapsed, delta, grp) => world.updateLobbyHoiAnTheme(elapsed, delta, grp)
            },
            {
                id: "halong_3d",
                icon: "⛵",
                name: "Bình Minh Vịnh Hạ Long",
                desc: "Núi đá vôi kỳ vĩ, sương sớm & cánh buồm đỏ bình minh",
                swatch: "linear-gradient(135deg, #2e7db8 0%, #7ec8d9 42%, #ffd28c 78%, #ffae63 100%)",
                skyBg: 0x2e7db8,
                fogColor: 0xf0d3a8,
                fogDensity: 0.0025,
                camera: { pos: [0, 8.4, 29.2], lookAt: [0, 4.2, -26] },
                built: false,
                group: null,
                build: () => world.buildLobbyHaLongThemeGroup(),
                update: (elapsed, delta, grp) => world.updateLobbyHaLongTheme(elapsed, delta, grp)
            },
            {
                id: "mekong_3d",
                icon: "🌾",
                name: "Chợ Nổi Miền Tây",
                desc: "Sông nước Cửu Long trù phú, ghe thuyền & sắc nắng sớm",
                swatch: "linear-gradient(135deg, #29a8eb 0%, #7ad7f7 48%, #fff5cc 100%)",
                skyBg: 0x29a8eb,
                fogColor: 0xdff7ff,
                fogDensity: 0.0018,
                camera: { pos: [0, 6.2, 26.8], lookAt: [0, 3.2, -24] },
                built: false,
                group: null,
                build: () => world.buildLobbyMekongThemeGroup(),
                update: (elapsed, delta, grp) => world.updateLobbyMekongTheme(elapsed, delta, grp)
            },
            {
                id: "fdi_port_3d",
                icon: "🚢",
                name: "Thương Cảng Quốc Tế FDI",
                desc: "Cảng biển hiện đại, cần cẩu container & tàu viễn dương",
                swatch: "linear-gradient(135deg, #1e1b4b 0%, #7c4d6b 48%, #c97a63 82%, #00f5d4 100%)",
                skyBg: 0x1e1b4b,
                fogColor: 0x3b2d52,
                fogDensity: 0.0076,
                camera: { pos: [0, 9.2, 28.5], lookAt: [0, 3.6, -24] },
                built: false,
                group: null,
                build: () => world.buildLobbyFdiPortThemeGroup(),
                update: (elapsed, delta, grp) => world.updateLobbyFdiPortTheme(elapsed, delta, grp)
            },
            {
                id: "christmas_3d",
                icon: "🎄",
                name: "Đêm Giáng Sinh",
                desc: "Hải cảng tuyết rơi, cây thông Noel khổng lồ & thuyền chở quà",
                swatch: "linear-gradient(135deg, #060d24 0%, #4a3267 45%, #1f5e24 76%, #ffd166 100%)",
                skyBg: 0x060d24,
                fogColor: 0x1d2042,
                fogDensity: 0.0022,
                camera: { pos: [0, 7.2, 27.5], lookAt: [0, 3.8, -22] },
                built: false,
                group: null,
                build: () => world.buildLobbyChristmasThemeGroup(),
                update: (elapsed, delta, grp) => world.updateLobbyChristmasTheme(elapsed, delta, grp)
            }
        ];

        const themesMap = new Map();
        const themeOrder = [];
        let activeId = "lighthouse_3d";

        function registerTheme(def) {
            if (!def || !def.id) return;
            if (!themesMap.has(def.id)) themeOrder.push(def.id);
            const entry = {
                ...def,
                built: Boolean(def.built && def.group),
                group: def.group || null,
                build: typeof def.build === "function"
                    ? def.build
                    : () => world.buildLobbyPlaceholderThemeGroup(def),
                update: typeof def.update === "function"
                    ? def.update
                    : (elapsed, delta, grp) => {
                        if (grp && grp.userData && grp.userData.placeholderSea) {
                            grp.userData.placeholderSea.position.y = Math.sin(elapsed * 1.1) * 0.14;
                        }
                        if (!world.lobbyCamera) return;
                        const lerpF = Math.min(1, delta * 3.2);
                        world.lobbyParallaxX += (world.lobbyMouseX - world.lobbyParallaxX) * lerpF;
                        world.lobbyParallaxY += (world.lobbyMouseY - world.lobbyParallaxY) * lerpF;
                        const cam = def.camera || { pos: [0, 7.6, 30.5], lookAt: [0, 4.2, -22] };
                        world.lobbyCamera.position.set(
                            cam.pos[0] + world.lobbyParallaxX * 2.2 + Math.sin(elapsed * 0.18) * 0.45,
                            cam.pos[1] - world.lobbyParallaxY * 0.75 + Math.cos(elapsed * 0.22) * 0.15,
                            cam.pos[2]
                        );
                        if (typeof world.lobbyCamera.lookAt === "function") {
                            world.lobbyCamera.lookAt(
                                cam.lookAt[0] + world.lobbyParallaxX * 0.45,
                                cam.lookAt[1] - world.lobbyParallaxY * 0.22,
                                cam.lookAt[2]
                            );
                        }
                    }
            };
            themesMap.set(def.id, entry);
        }

        themeDefs.forEach(registerTheme);

        function applyThemeImmediate(themeId) {
            const nextTheme = themesMap.get(themeId) || themesMap.get("lighthouse_3d");
            if (!nextTheme || !world.lobbyScene) return activeId;

            // Ẩn hoàn toàn theme cũ để không tốn draw call / update
            themesMap.forEach((t) => {
                if (t.group) t.group.visible = false;
            });

            // Lazy-init theme mới đúng lúc người chơi chọn lần đầu
            if (!nextTheme.built || !nextTheme.group) {
                const grp = nextTheme.build(world);
                if (grp) {
                    nextTheme.group = grp;
                    nextTheme.built = true;
                    if (grp.parent !== world.lobbyScene) {
                        world.lobbyScene.add(grp);
                    }
                }
            }
            if (nextTheme.group) nextTheme.group.visible = true;

            // Đồng bộ bầu trời, sương mù và camera của theme mới
            if (world.lobbyScene.background && typeof world.lobbyScene.background.setHex === "function") {
                world.lobbyScene.background.setHex(nextTheme.skyBg || 0x162e42);
            }
            if (typeof THREE.FogExp2 === "function") {
                world.lobbyScene.fog = new THREE.FogExp2(nextTheme.fogColor || 0xa37c46, nextTheme.fogDensity || 0.0086);
            }
            if (world.lobbyCamera && nextTheme.camera) {
                const c = nextTheme.camera;
                world.lobbyCamera.position.set(c.pos[0], c.pos[1], c.pos[2]);
                if (typeof world.lobbyCamera.lookAt === "function") {
                    world.lobbyCamera.lookAt(c.lookAt[0], c.lookAt[1], c.lookAt[2]);
                }
            }

            activeId = nextTheme.id;
            try {
                if (typeof localStorage !== "undefined") {
                    localStorage.setItem(STORAGE_KEY, activeId);
                }
            } catch (e) {}
            return activeId;
        }

        const manager = {
            registerTheme,
            getThemes: () => themeOrder.map((id) => {
                const t = themesMap.get(id);
                return { id: t.id, icon: t.icon, name: t.name, desc: t.desc, swatch: t.swatch };
            }),
            getActiveThemeId: () => activeId,
            setTheme(themeId, withFade = true) {
                if (!themesMap.has(themeId)) themeId = "lighthouse_3d";
                const overlay = (typeof document !== "undefined") ? document.getElementById("lobby-theme-fade-overlay") : null;
                if (withFade && overlay && overlay.classList) {
                    overlay.classList.add("is-fading");
                    setTimeout(() => {
                        applyThemeImmediate(themeId);
                        setTimeout(() => {
                            if (overlay && overlay.classList) overlay.classList.remove("is-fading");
                        }, 80);
                    }, 150);
                } else {
                    applyThemeImmediate(themeId);
                }
                return themeId;
            },
            update(elapsed, delta) {
                const cur = themesMap.get(activeId);
                if (cur && cur.group && cur.group.visible && typeof cur.update === "function") {
                    cur.update(elapsed, delta, cur.group);
                }
            }
        };

        this.lobbySceneManager = manager;
        if (typeof window !== "undefined") {
            window.LobbySceneManager = manager;
        }

        // Khôi phục theme đã lưu từ localStorage (mặc định lighthouse_3d)
        let savedId = "lighthouse_3d";
        try {
            if (typeof localStorage !== "undefined") {
                const v = localStorage.getItem(STORAGE_KEY);
                if (v && themesMap.has(v)) savedId = v;
            }
        } catch (e) {}
        applyThemeImmediate(savedId);
    }

    updateLobbySunsetScene(elapsed, delta) {
        if (!this.lobbyScene || !this.lobbyCamera) return;

        // 1. Animate Faceted Low-Poly Ocean Waves
        if (this.lobbyWaveMesh && this.lobbyWaveBaseXZ) {
            const shouldStepWaves = !this.lobbyWaveSmooth || (this._frameCount % 2 === 0);
            if (shouldStepWaves) {
                const geo = this.lobbyWaveMesh.geometry;
                const pos = geo && geo.attributes && geo.attributes.position;
                if (pos) {
                    const base = this.lobbyWaveBaseXZ;
                    const count = pos.count;
                    for (let i = 0; i < count; i++) {
                        const vx = base[i * 2];
                        const vz = base[i * 2 + 1];
                        pos.setY(i, this.getLobbyWaveY(vx, vz, elapsed));
                    }
                    pos.needsUpdate = true;
                    geo.computeVertexNormals();
                }
            }
        }

        // 2. Rotate Lighthouse 360° Soft Golden Light Beam Gently
        if (this.lobbyBeaconPivot) {
            this.lobbyBeaconPivot.rotation.y += delta * 0.36;
        }

        // 3. Cruise 5 Sailing Ships Strictly Along Bow (+X = atan2(-vz, vx)) + Wave Pitch/Roll + Wakes
        for (let i = 0; i < this.lobbyShips.length; i++) {
            const s = this.lobbyShips[i];
            const mesh = s.mesh;
            const lane = s.lane;
            mesh.position.x += lane.vx * delta;
            mesh.position.z += lane.vz * delta;

            if (lane.vx > 0 && mesh.position.x > 46) {
                mesh.position.x = -46;
                mesh.position.z = s.baseZ;
            } else if (lane.vx < 0 && mesh.position.x < -46) {
                mesh.position.x = 46;
                mesh.position.z = s.baseZ;
            }

            const wx = mesh.position.x;
            const wz = mesh.position.z - (-24);
            const waveY = this.getLobbyWaveY(wx, wz, elapsed);
            const waveAhead = this.getLobbyWaveY(wx + s.nx * 1.6, wz + s.nz * 1.6, elapsed);
            const waveRight = this.getLobbyWaveY(wx - s.nz * 1.2, wz + s.nx * 1.2, elapsed);

            mesh.position.y = waveY + 0.14;
            mesh.rotation.y = s.baseYaw + Math.sin(elapsed * 0.85 + s.phase) * 0.028;
            // Pitch bow (+X) up/down with forward slope, roll gently side-to-side
            mesh.rotation.z = (waveAhead - waveY) * 0.22;
            mesh.rotation.x = (waveRight - waveY) * -0.18;

            if (mesh.userData) {
                if (mesh.userData.flag) {
                    mesh.userData.flag.rotation.y = Math.sin(elapsed * 5.2 + s.phase) * 0.28;
                }
                if (mesh.userData.mainSail) {
                    mesh.userData.mainSail.scale.z = 1 + Math.sin(elapsed * 2.4 + s.phase) * 0.05;
                }
                if (mesh.userData.foreSail) {
                    mesh.userData.foreSail.scale.z = 1 + Math.cos(elapsed * 2.6 + s.phase) * 0.04;
                }
            }

            // Update trailing white foam wakes strictly behind the stern (-nx, -nz)
            for (let w = 0; w < s.wakes.length; w++) {
                const wk = s.wakes[w];
                const prog = (elapsed * 0.65 + wk.phase) % 1;
                const distBehind = (1.5 + prog * 3.4) * (lane.scale / 1.48);
                wk.mesh.position.set(
                    wx - s.nx * distBehind,
                    waveY + 0.12,
                    mesh.position.z - s.nz * distBehind
                );
                const sc = (0.72 + prog * 1.32) * (lane.scale / 1.48);
                wk.mesh.scale.set(sc, sc, sc);
                if (wk.mesh.material) wk.mesh.material.opacity = (1 - prog) * 0.36;
            }
        }

        // 4. Drift Low-Poly Sunset Clouds
        for (let i = 0; i < this.lobbyClouds.length; i++) {
            const c = this.lobbyClouds[i];
            c.mesh.position.x += c.speed * delta;
            if (c.mesh.position.x > 62) c.mesh.position.x = -62;
        }

        // 5. Flap & Circle Low-Poly Seagulls
        for (let i = 0; i < this.lobbyGulls.length; i++) {
            const g = this.lobbyGulls[i];
            const ang = elapsed * g.spd + g.ph;
            const gx = g.cx + Math.cos(ang) * g.r;
            const gz = g.cz + Math.sin(ang) * g.r * 0.62;
            const gy = g.cy + Math.sin(elapsed * 1.4 + g.ph) * 0.45;
            g.group.position.set(gx, gy, gz);
            g.group.rotation.y = -ang;
            const flap = Math.sin(elapsed * 7.8 + g.ph * 2) * 0.58;
            g.leftW.rotation.z = flap;
            g.rightW.rotation.z = -flap;
        }

        // 6. Smooth Cinematic Mouse Parallax (Gentle Lerp — Keeps 4 Corner UIs Clean)
        const lerpF = Math.min(1, delta * 3.2);
        this.lobbyParallaxX += (this.lobbyMouseX - this.lobbyParallaxX) * lerpF;
        this.lobbyParallaxY += (this.lobbyMouseY - this.lobbyParallaxY) * lerpF;

        const baseX = this.lobbyParallaxX * 2.4 + Math.sin(elapsed * 0.18) * 0.55;
        const baseY = 7.6 - this.lobbyParallaxY * 0.85 + Math.cos(elapsed * 0.22) * 0.18;
        this.lobbyCamera.position.set(baseX, baseY, 30.5);
        if (typeof this.lobbyCamera.lookAt === "function") {
            this.lobbyCamera.lookAt(0.5 + this.lobbyParallaxX * 0.5, 4.4 - this.lobbyParallaxY * 0.25, -22);
        }
    }

    clearMatchVisuals() {
        if (this.shipMeshes) {
            this.shipMeshes.forEach(mesh => this.scene && this.scene.remove(mesh));
            this.shipMeshes.clear();
        }
        if (typeof this.clearHtmlLabels === "function") {
            this.clearHtmlLabels("ship");
        }
        if (typeof this.clearPathPreview === "function") {
            this.clearPathPreview();
        }
        if (typeof this.clearReachableHexes === "function") {
            this.clearReachableHexes();
        }
        if (Array.isArray(this.hexTiles)) {
            this.hexTiles.forEach(t => {
                t.stormRestricted = false;
                t.resourceCooldown = 0;
                t.monumentLocked = false;
            });
            if (typeof this.updateResourceVisuals === "function") {
                this.updateResourceVisuals();
            }
        }
        if (typeof this.setWeatherMode === "function") {
            this.setWeatherMode("sunny");
        }
        this.cameraLockEnabled = false;
        this.cameraLockShipKey = null;
    }

    toggleCameraLock(player = null) {
        if (player) {
            this.cameraLockShipKey = World3D.getPlayerShipKey(player);
        }
        this.cameraLockEnabled = !this.cameraLockEnabled;
        if (this.cameraLockEnabled && this.cameraLockShipKey) {
            const shipMesh = this.shipMeshes.get(this.cameraLockShipKey);
            if (shipMesh) {
                const offset = this.camera.position.clone().sub(this.controls.target);
                this.controls.target.set(shipMesh.position.x, 0, shipMesh.position.z);
                this.camera.position.copy(this.controls.target).add(offset);
            }
        }
        return this.cameraLockEnabled;
    }

    updateSkyDomeGradient(topColor, midColor, botColor) {
        if (!this.skyDomeCtx || typeof this.skyDomeCtx.fillRect !== "function" || !this.skyDomeCanvas || !this.skyDomeTexture) return;
        const ctx = this.skyDomeCtx;
        const w = this.skyDomeCanvas.width;
        const h = this.skyDomeCanvas.height;
        const grad = ctx.createLinearGradient(0, 0, 0, h);
        const toCss = (c, fallback) => {
            if (typeof c === "string") return c;
            if (c && typeof c.getStyle === "function") return c.getStyle();
            if (c && typeof c.getHexString === "function") return "#" + c.getHexString();
            return fallback;
        };
        const topStyle = toCss(topColor, "#2e86de");
        const midStyle = toCss(midColor, "#73b8ef");
        const botStyle = toCss(botColor, "#b8e9ff");
        // Sphere UV: y=0% is zenith (top), y=52% is exact horizon, 52%..100% solid horizon/sea match
        grad.addColorStop(0.0, topStyle);
        grad.addColorStop(0.30, midStyle);
        grad.addColorStop(0.52, botStyle);
        grad.addColorStop(1.0, botStyle);
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, w, h);
        this.skyDomeTexture.needsUpdate = true;
    }

    setWeatherMode(mode, instant = false) {
        const validModes = new Set(["sunny", "tropical_rain", "thunderstorm", "sunset", "night", "super_typhoon_yagi"]);
        const validMode = validModes.has(mode) ? mode : "sunny";
        this.weatherMode = validMode;
        const presets = {
            sunny: {
                bg: 0x38bdf8, fog: 0xbae6fd,
                skyTop: 0x38bdf8, skyMid: 0x7dd3fc, skyBot: 0xe0f7ff,
                oceanCol: 0x0ea5c6, oceanEm: 0x0369a1, oceanEmInt: 0.25,
                hemiSky: 0xf0f9ff, hemiGround: 0x38bdf8, hemiInt: 0.95,
                sunCol: 0xfffcf0, sunInt: 1.45, sunPos: [62, 72, -72],
                sunObjPos: [105, 52, -155], sunObjScale: 1.0,
                sunCoreCol: 0xfffef0, sunGlowCol: 0xfef08a, sunCoreOp: 1.0, sunGlowOp: 0.85,
                cloudCol: 0xffffff, cloudOp: 0.85, waveAmp: 1.0, starsOp: 0.0, rainOp: 0.0
            },
            tropical_rain: {
                bg: 0x4a6572, fog: 0x8ca3b0,
                skyTop: 0x4a6572, skyMid: 0x748c98, skyBot: 0x9fb3be,
                oceanCol: 0x1e4e5f, oceanEm: 0x0d2530, oceanEmInt: 0.22,
                hemiSky: 0xcbd5e1, hemiGround: 0x1e293b, hemiInt: 0.75,
                sunCol: 0xe8f1f8, sunInt: 0.95, sunPos: [72, 76, 54],
                sunObjPos: null, sunObjScale: 1.0,
                sunCoreCol: 0xfffbeb, sunGlowCol: 0xfde68a, sunCoreOp: 0.0, sunGlowOp: 0.0,
                cloudCol: 0xcbd5e1, cloudOp: 0.85, waveAmp: 1.38, starsOp: 0.0, rainOp: 0.65
            },
            thunderstorm: {
                bg: 0x1b2a41, fog: 0x3b526b,
                skyTop: 0x1b2a41, skyMid: 0x324861, skyBot: 0x486581,
                oceanCol: 0x123447, oceanEm: 0x071a26, oceanEmInt: 0.22,
                hemiSky: 0x94a3b8, hemiGround: 0x0f172a, hemiInt: 0.72,
                sunCol: 0xdbeafe, sunInt: 0.92, sunPos: [70, 74, 52],
                sunObjPos: null, sunObjScale: 1.0,
                sunCoreCol: 0xfffbeb, sunGlowCol: 0xfde68a, sunCoreOp: 0.0, sunGlowOp: 0.0,
                cloudCol: 0x64748b, cloudOp: 0.90, waveAmp: 1.75, starsOp: 0.15, rainOp: 0.82
            },
            sunset: {
                bg: 0x4f5d95, fog: 0xfdba74,
                skyTop: 0x4f5d95, skyMid: 0xf97316, skyBot: 0xfde047,
                oceanCol: 0x1d5f7a, oceanEm: 0x9a3412, oceanEmInt: 0.30,
                hemiSky: 0xfed7aa, hemiGround: 0x475569, hemiInt: 0.88,
                sunCol: 0xffe8c8, sunInt: 1.38, sunPos: [-68, 34, -84],
                sunObjPos: [-110, 28, -150], sunObjScale: 1.5,
                sunCoreCol: 0xfef08a, sunGlowCol: 0xfb923c, sunCoreOp: 1.0, sunGlowOp: 0.92,
                cloudCol: 0xffedd5, cloudOp: 0.84, waveAmp: 1.05, starsOp: 0.32, rainOp: 0.0
            },
            night: {
                bg: 0x091428, fog: 0x16324f,
                skyTop: 0x091428, skyMid: 0x122843, skyBot: 0x1c3d5e,
                oceanCol: 0x0b2840, oceanEm: 0x051626, oceanEmInt: 0.22,
                hemiSky: 0x93c5fd, hemiGround: 0x0f172a, hemiInt: 0.72,
                sunCol: 0xe0f2fe, sunInt: 0.98, sunPos: [68, 76, 54],
                sunObjPos: null, sunObjScale: 1.0,
                sunCoreCol: 0xfffbeb, sunGlowCol: 0xfde68a, sunCoreOp: 0.0, sunGlowOp: 0.0,
                cloudCol: 0x3b5575, cloudOp: 0.55, waveAmp: 0.88, starsOp: 0.95, rainOp: 0.0
            },
            super_typhoon_yagi: {
                bg: 0x13262f, fog: 0x2b4c54,
                skyTop: 0x13262f, skyMid: 0x244149, skyBot: 0x355c63,
                oceanCol: 0x0c2c38, oceanEm: 0x061b24, oceanEmInt: 0.22,
                hemiSky: 0x94a3b8, hemiGround: 0x0f242c, hemiInt: 0.72,
                sunCol: 0xe2e8f0, sunInt: 0.95, sunPos: [72, 74, 54],
                sunObjPos: null, sunObjScale: 1.0,
                sunCoreCol: 0xfffbeb, sunGlowCol: 0xfde68a, sunCoreOp: 0.0, sunGlowOp: 0.0,
                cloudCol: 0x475569, cloudOp: 0.94, waveAmp: 2.15, starsOp: 0.08, rainOp: 0.92
            }
        };

        const p = presets[validMode] || presets.sunny;
        if (this.scene && this.scene.fog) {
            this.scene.fog.near = 280;
            this.scene.fog.far = 680;
        }
        const now = (typeof performance !== "undefined" && performance.now) ? performance.now() : Date.now();
        if (validMode === "thunderstorm" || validMode === "super_typhoon_yagi") {
            this._nextLightningAt = now + 2800 + Math.random() * 4200;
        } else {
            this._nextLightningAt = 0;
            this._lightningEndAt = 0;
        }

        // Apply immediately on first init or when instant=true; otherwise smooth 2s lerp in render loop
        if (instant || !this._weatherInitialized) {
            this._weatherInitialized = true;
            this._weatherLerpElapsed = this._weatherLerpDuration;
            this.scene.background.setHex(p.bg);
            this.scene.fog.color.setHex(p.fog);
            this._curSkyTop.setHex(p.skyTop);
            this._curSkyMid.setHex(p.skyMid);
            this._curSkyBot.setHex(p.skyBot);
            this.updateSkyDomeGradient(this._curSkyTop, this._curSkyMid, this._curSkyBot);
            if (this.oceanMesh && this.oceanMesh.material) {
                this.oceanMesh.material.color.setHex(p.oceanCol);
                if (this.oceanMesh.material.emissive) this.oceanMesh.material.emissive.setHex(p.oceanEm);
                this.oceanMesh.material.emissiveIntensity = p.oceanEmInt;
            }
            this.hemiLight.color.setHex(p.hemiSky);
            this.hemiLight.groundColor.setHex(p.hemiGround);
            this.hemiLight.intensity = p.hemiInt;
            this.sunLight.color.setHex(p.sunCol);
            this.sunLight.intensity = p.sunInt;
            this._baseSunIntensity = p.sunInt;
            this.sunLight.position.set(...p.sunPos);
            if (this.sunGroup && this.sunCoreMat && this.sunGlowMat) {
                if (p.sunObjPos) this.sunGroup.position.set(...p.sunObjPos);
                this.sunGroup.scale.setScalar(p.sunObjScale);
                this.sunCoreMat.color.setHex(p.sunCoreCol);
                this.sunCoreMat.opacity = p.sunCoreOp;
                this.sunGlowMat.color.setHex(p.sunGlowCol);
                this.sunGlowMat.opacity = p.sunGlowOp;
                this.sunGroup.visible = (p.sunCoreOp > 0.01 || p.sunGlowOp > 0.01);
            }
            this.cloudMaterial.color.setHex(p.cloudCol);
            this.cloudMaterial.opacity = p.cloudOp;
            this.starField.material.opacity = p.starsOp;
            if (this.rainField) this.rainField.material.opacity = p.rainOp || 0.0;
            this.waveMultiplier = p.waveAmp;
            return;
        }

        // Snapshot current live state into _weatherFrom
        const f = this._weatherFrom;
        f.bg.copy(this.scene.background);
        f.fog.copy(this.scene.fog.color);
        f.skyTop.copy(this._curSkyTop);
        f.skyMid.copy(this._curSkyMid);
        f.skyBot.copy(this._curSkyBot);
        if (this.oceanMesh && this.oceanMesh.material) {
            f.oceanCol.copy(this.oceanMesh.material.color);
            if (this.oceanMesh.material.emissive) f.oceanEm.copy(this.oceanMesh.material.emissive);
            f.oceanEmInt = this.oceanMesh.material.emissiveIntensity || 0.22;
        }
        f.hemiSky.copy(this.hemiLight.color);
        f.hemiGround.copy(this.hemiLight.groundColor);
        f.hemiInt = this.hemiLight.intensity;
        f.sunCol.copy(this.sunLight.color);
        f.sunInt = this._baseSunIntensity !== undefined ? this._baseSunIntensity : this.sunLight.intensity;
        f.sunPos.copy(this.sunLight.position);
        if (this.sunGroup && this.sunCoreMat && this.sunGlowMat) {
            f.sunObjPos.copy(this.sunGroup.position);
            f.sunObjScale = this.sunGroup.scale.x || 1.0;
            f.sunCoreCol.copy(this.sunCoreMat.color);
            f.sunGlowCol.copy(this.sunGlowMat.color);
            f.sunCoreOp = this.sunCoreMat.opacity;
            f.sunGlowOp = this.sunGlowMat.opacity;
        }
        f.cloudCol.copy(this.cloudMaterial.color);
        f.cloudOp = this.cloudMaterial.opacity;
        f.starsOp = this.starField.material.opacity;
        f.rainOp = this.rainField ? this.rainField.material.opacity : 0.0;
        f.waveAmp = this.waveMultiplier || 1.0;

        // Populate _weatherTo target state
        const t = this._weatherTo;
        t.bg.setHex(p.bg);
        t.fog.setHex(p.fog);
        t.skyTop.setHex(p.skyTop);
        t.skyMid.setHex(p.skyMid);
        t.skyBot.setHex(p.skyBot);
        t.oceanCol.setHex(p.oceanCol);
        t.oceanEm.setHex(p.oceanEm);
        t.oceanEmInt = p.oceanEmInt;
        t.hemiSky.setHex(p.hemiSky);
        t.hemiGround.setHex(p.hemiGround);
        t.hemiInt = p.hemiInt;
        t.sunCol.setHex(p.sunCol);
        t.sunInt = p.sunInt;
        t.sunPos.set(...p.sunPos);
        if (p.sunObjPos) {
            t.sunObjPos.set(...p.sunObjPos);
            t.sunObjScale = p.sunObjScale;
            t.sunCoreCol.setHex(p.sunCoreCol);
            t.sunGlowCol.setHex(p.sunGlowCol);
            // If sun was previously hidden (night/storm), fade it in right at the target East/West position
            if (f.sunCoreOp < 0.02 && f.sunGlowOp < 0.02) {
                f.sunObjPos.copy(t.sunObjPos);
                f.sunObjScale = t.sunObjScale;
                f.sunCoreCol.copy(t.sunCoreCol);
                f.sunGlowCol.copy(t.sunGlowCol);
            }
        } else {
            // Fading out to clouds/night: keep current position & color so sun dims smoothly in place
            t.sunObjPos.copy(f.sunObjPos);
            t.sunObjScale = f.sunObjScale;
            t.sunCoreCol.copy(f.sunCoreCol);
            t.sunGlowCol.copy(f.sunGlowCol);
        }
        t.sunCoreOp = p.sunCoreOp;
        t.sunGlowOp = p.sunGlowOp;
        t.cloudCol.setHex(p.cloudCol);
        t.cloudOp = p.cloudOp;
        t.starsOp = p.starsOp;
        t.rainOp = p.rainOp || 0.0;
        t.waveAmp = p.waveAmp;

        this._weatherLerpElapsed = 0.0;
    }

    initOcean() {
        this.waveMultiplier = 1.0;
        // 48x48 dynamic 3D wave mesh (2,401 vertices) gives rich rolling waves with 55% less CPU cost
        const oceanGeo = new THREE.PlaneGeometry(340, 340, 48, 48);
        oceanGeo.rotateX(-Math.PI / 2);

        const pos = oceanGeo.attributes.position;
        this.oceanBaseY = new Float32Array(pos.count);
        for (let i = 0; i < pos.count; i++) {
            this.oceanBaseY[i] = pos.getY(i);
        }

        const oceanMat = new THREE.MeshStandardMaterial({
            color: 0x0ea5c6,
            emissive: 0x0369a1,
            emissiveIntensity: 0.25,
            roughness: 0.30,
            metalness: 0.25,
            flatShading: false
        });

        this.oceanMesh = new THREE.Mesh(oceanGeo, oceanMat);
        this.oceanMesh.position.y = -0.22;
        this.oceanMesh.receiveShadow = true;
        this.scene.add(this.oceanMesh);

        // Deep Ocean Seabed Floor
        const seabedGeo = new THREE.PlaneGeometry(360, 360);
        seabedGeo.rotateX(-Math.PI / 2);
        const seabedMat = new THREE.MeshBasicMaterial({ color: 0x021b2d });
        const seabed = new THREE.Mesh(seabedGeo, seabedMat);
        seabed.position.y = -1.65;
        this.scene.add(seabed);

        this.foamRings = [];
        const foamMat = new THREE.MeshBasicMaterial({
            color: 0x7dd3fc,
            transparent: true,
            opacity: 0.20,
            side: THREE.DoubleSide
        });
        for (let i = 0; i < 48; i++) {
            const rGeo = new THREE.RingGeometry(0.32, 0.48, 12);
            rGeo.rotateX(-Math.PI / 2);
            const rMesh = new THREE.Mesh(rGeo, foamMat.clone());
            rMesh.position.set(
                (Math.random() - 0.5) * 185,
                -0.14,
                (Math.random() - 0.5) * 165
            );
            this.scene.add(rMesh);
            this.foamRings.push({
                mesh: rMesh,
                phase: Math.random() * Math.PI * 2,
                speed: 0.7 + Math.random() * 1.1
            });
        }

        this.initWakePool();
        this.initAmbientOceanScenery();
    }

    // ------------------------------------------------------------------------
    // OBJECT-POOLED V-SHAPED SHIP WAKE FOAM (ZERO ALLOCATION IN RENDER LOOP!)
    // ------------------------------------------------------------------------
    initWakePool() {
        this.wakePool = [];
        this.wakePoolCursor = 0;
        const poolSize = 48;
        const sharedGeo = new THREE.RingGeometry(0.10, 0.24, 10);
        sharedGeo.rotateX(-Math.PI / 2);

        for (let i = 0; i < poolSize; i++) {
            const mat = new THREE.MeshBasicMaterial({
                color: 0xf0f9ff,
                transparent: true,
                opacity: 0.0,
                side: THREE.DoubleSide,
                depthWrite: false
            });
            const mesh = new THREE.Mesh(sharedGeo, mat);
            mesh.visible = false;
            this.effectsGroup.add(mesh);
            this.wakePool.push({
                mesh,
                mat,
                active: false,
                birth: 0,
                life: 800,
                vx: 0,
                vz: 0,
                initScale: 1.0
            });
        }
    }

    spawnWakeParticle(x, y, z, yawRad = 0, speedNorm = 1.0) {
        if (!this.wakePool || this.wakePool.length === 0) return;
        const now = performance.now();
        // Ship forward vector is (+cos(yaw), -sin(yaw)); stern is behind it
        const fwdX = Math.cos(yawRad);
        const fwdZ = -Math.sin(yawRad);
        const rightX = -fwdZ;
        const rightZ = fwdX;
        const sternX = x - fwdX * 1.15;
        const sternZ = z - fwdZ * 1.15;

        // Emit a V-shaped pair (left & right wake arms) behind the stern
        [-1, 1].forEach((side) => {
            const p = this.wakePool[this.wakePoolCursor];
            this.wakePoolCursor = (this.wakePoolCursor + 1) % this.wakePool.length;
            p.active = true;
            p.birth = now;
            p.life = 800;
            p.initScale = 0.85 + speedNorm * 0.25;
            p.vx = (-fwdX * 0.55 + rightX * side * 0.85) * (0.65 + speedNorm * 0.45);
            p.vz = (-fwdZ * 0.55 + rightZ * side * 0.85) * (0.65 + speedNorm * 0.45);
            p.mesh.position.set(sternX + rightX * side * 0.22, y + 0.03, sternZ + rightZ * side * 0.22);
            p.mesh.scale.set(p.initScale, 1, p.initScale);
            p.mat.opacity = 0.72;
            p.mesh.visible = true;
        });
    }

    initAmbientOceanScenery() {
        // Static Outer Sea Chart & Muted Border Terrain (always visible, zero raycast, castShadow: false)
        this.seaChartGroup = new THREE.Group();
        this.scene.add(this.seaChartGroup);

        // 1A. Flat Compass Rose (N-E-S-W) in open NE sea corner outside hex grid (y = 0.01, opacity ~0.36)
        const seaCompass = ProceduralModels.createSeaCompassRoseOverlay();
        seaCompass.position.set(50, 0.01, -46);
        this.seaChartGroup.add(seaCompass);

        // 1B. Ultra-thin, faint Latitude & Longitude Nautical Grid (opacity ~0.12, merged into 1 static mesh)
        const gridGroup = new THREE.Group();
        const gridLineMat = new THREE.MeshBasicMaterial({
            color: 0xf5e6c4,
            transparent: true,
            opacity: 0.12,
            depthWrite: false,
            side: THREE.DoubleSide
        });
        for (let coord = -108; coord <= 108; coord += 18) {
            const latBar = new THREE.Mesh(new THREE.PlaneGeometry(216, 0.12), gridLineMat);
            latBar.rotation.x = -Math.PI / 2;
            latBar.position.set(0, 0.006, coord);
            const lonBar = new THREE.Mesh(new THREE.PlaneGeometry(0.12, 216), gridLineMat);
            lonBar.rotation.x = -Math.PI / 2;
            lonBar.position.set(coord, 0.006, 0);
            gridGroup.add(latBar, lonBar);
        }
        const mergedGrid = ProceduralModels.mergeStaticMeshesByMaterial(gridGroup, new Set(), { castShadow: false, flatShading: false });
        this.seaChartGroup.add(mergedGrid || gridGroup);

        // 2. Muted Low-Poly Border Terrain along West & North edges (outside hex grid, fades into THREE.Fog)
        const borderClusters = [
            { x: -34, z: -58, sx: 2.2, sy: 1.0, sz: 1.8, rot: 0.3 },
            { x: -8,  z: -62, sx: 2.5, sy: 1.1, sz: 1.7, rot: 1.1 },
            { x: 18,  z: -59, sx: 2.1, sy: 0.9, sz: 1.6, rot: 2.2 },
            { x: -46, z: -38, sx: 1.9, sy: 1.0, sz: 2.2, rot: 0.8 },
            { x: -44, z: -14, sx: 1.8, sy: 0.9, sz: 2.1, rot: 1.9 },
            { x: -46, z: 12,  sx: 1.9, sy: 0.85, sz: 2.0, rot: 2.6 }
        ];
        borderClusters.forEach((bc, idx) => {
            const ridge = ProceduralModels.createMutedBorderTerrainCluster(idx + 11);
            ridge.position.set(bc.x, -0.22, bc.z);
            ridge.scale.set(bc.sx, bc.sy, bc.sz);
            ridge.rotation.y = bc.rot;
            this.seaChartGroup.add(ridge);
        });

        // 3A. 4 Sparse Decorative Outer-Sea Coral/Rock Islets (far outside playable hex grid)
        const outerIslets = [
            { x: 48,  z: -22, sc: 0.95, rot: 0.4 },
            { x: 58,  z: 4,   sc: 1.05, rot: 1.8 },
            { x: 44,  z: 52,  sc: 0.90, rot: 2.5 },
            { x: -46, z: 42,  sc: 0.92, rot: 1.1 }
        ];
        outerIslets.forEach((islet, idx) => {
            const mesh = ProceduralModels.createOuterCoralIsletCluster(idx + 21);
            mesh.position.set(islet.x, -0.18, islet.z);
            mesh.scale.setScalar(islet.sc);
            mesh.rotation.y = islet.rot;
            this.seaChartGroup.add(mesh);
        });

        // 3B. Dashed International Shipping Lane along far SE outer sea (cream-white, opacity ~0.28)
        const lanePts = [
            { x: 54, z: -34 },
            { x: 56, z: -10 },
            { x: 54, z: 16 },
            { x: 48, z: 42 },
            { x: 38, z: 62 }
        ];
        this.shippingLaneWaypoints = lanePts;
        const laneDashGroup = new THREE.Group();
        const dashMat = new THREE.MeshBasicMaterial({
            color: 0xf5f0e1,
            transparent: true,
            opacity: 0.28,
            depthWrite: false,
            side: THREE.DoubleSide
        });
        for (let s = 0; s < lanePts.length - 1; s++) {
            const p0 = lanePts[s];
            const p1 = lanePts[s + 1];
            const dx = p1.x - p0.x;
            const dz = p1.z - p0.z;
            const segLen = Math.hypot(dx, dz);
            const ang = Math.atan2(dz, dx);
            const dashCount = Math.max(3, Math.floor(segLen / 3.8));
            for (let d = 0; d < dashCount; d++) {
                const t = (d + 0.5) / dashCount;
                const dash = new THREE.Mesh(new THREE.PlaneGeometry(1.65, 0.22), dashMat);
                dash.rotation.x = -Math.PI / 2;
                dash.rotation.z = -ang;
                dash.position.set(p0.x + dx * t, 0.015, p0.z + dz * t);
                laneDashGroup.add(dash);
            }
        }
        const mergedLane = ProceduralModels.mergeStaticMeshesByMaterial(laneDashGroup, new Set(), { castShadow: false, flatShading: false });
        this.seaChartGroup.add(mergedLane || laneDashGroup);

        // Animated Outer Scenery Group (hidden automatically in "⚡ Siêu Mượt" mode!)
        this.sceneryGroup = new THREE.Group();
        this.scene.add(this.sceneryGroup);

        this.ambientLighthouses = [];
        this.ambientOilRigs = [];
        this.ambientSampans = [];
        this.ambientDolphins = [];
        this.ambientFishSchools = [];
        this.ambientSeagulls = [];
        this.ambientCargoShips = [];
        this.ambientWhales = [];

        // 1. 2 Offshore Oil & Gas Platforms off Southeast Vietnam (Giàn Khoan Dầu Khí Đông Nam Bộ)
        const oilRigCoords = [
            { x: 42, z: 24, rot: 0.28 },
            { x: 48, z: 36, rot: -0.32 }
        ];
        oilRigCoords.forEach((rc, idx) => {
            const rig = ProceduralModels.createOffshoreOilRig();
            rig.position.set(rc.x, -0.18, rc.z);
            rig.rotation.y = rc.rot;
            this.sceneryGroup.add(rig);
            this.ambientOilRigs.push({
                mesh: rig,
                flame: rig.userData.flame,
                radar: rig.userData.radar,
                phase: idx * 2.1
            });
        });

        // 2. 2 Tiny Neutral Cargo Ships gliding very slowly along the far SE International Shipping Lane
        [0.12, 0.62].forEach((startProgress, idx) => {
            const ship = ProceduralModels.createMiniAmbientCargoShip();
            this.sceneryGroup.add(ship);
            this.ambientCargoShips.push({
                mesh: ship,
                progress: startProgress,
                speed: 0.009 + idx * 0.002,
                dir: idx === 0 ? 1 : -1,
                phase: idx * 2.7
            });
        });

        // 3. 2 Slow Low-Poly Whale Silhouettes gliding calmly in outer empty sea (hidden in Smooth mode)
        const whaleOrbits = [
            { cx: -46, cz: 26, rx: 6.5, rz: 9.0, speed: 0.09, phase: 0.4 },
            { cx: 52,  cz: -8, rx: 5.5, rz: 8.5, speed: 0.08, phase: 3.1 }
        ];
        whaleOrbits.forEach(wo => {
            const whale = ProceduralModels.createSlowWhaleSilhouette();
            whale.position.set(wo.cx, -0.18, wo.cz);
            this.sceneryGroup.add(whale);
            this.ambientWhales.push({ mesh: whale, ...wo });
        });

        // 4. 4 Graceful V-Shaped Seagull Flocks Circling Broadly Along the S-Shaped Coastline
        const gullOrbits = [
            { cx: 16, cz: -34, rx: 14, rz: 9,  y: 9.2, speed: 0.28, phase: 0.0 },
            { cx: 24, cz: -4,  rx: 15, rz: 10, y: 9.8, speed: 0.24, phase: 1.6 },
            { cx: 20, cz: 26,  rx: 14, rz: 9,  y: 9.0, speed: 0.26, phase: 3.1 },
            { cx: 44, cz: 10,  rx: 11, rz: 14, y: 8.6, speed: 0.25, phase: 4.7 }
        ];
        gullOrbits.forEach(go => {
            const flock = ProceduralModels.createSeagullFlock();
            flock.position.set(go.cx, go.y, go.cz);
            this.sceneryGroup.add(flock);
            this.ambientSeagulls.push({
                mesh: flock,
                wings: flock.userData.wings,
                birds: flock.userData.birds,
                ...go
            });
        });
    }

    axialToWorld(q, r) {
        const size = this.hexRadius * 1.025;
        const x = size * Math.sqrt(3) * (q + r / 2);
        const z = size * (3 / 2) * r;
        return { x, z };
    }

    static hexDistance(a, b) {
        return (Math.abs(a.q - b.q) + Math.abs(a.q + a.r - b.q - b.r) + Math.abs(a.r - b.r)) / 2;
    }

    // ========================================================================
    // HIGH-RESOLUTION VIETNAM S-CURVE LAND PROFILE (29 ROWS: r = -14 .. +14)
    // Exact cartographic silhouette of Vietnam with 6 Economic Regions (2025–2026):
    //  0: Trung du và miền núi phía Bắc (9 inland provinces — no coastline)
    //  1: Đồng bằng sông Hồng (6 provinces/cities incl. Quảng Ninh)
    //  2: Bắc Trung Bộ (Thanh Hóa -> TP. Huế, ends at Hải Vân Pass)
    //  3: Duyên hải Nam Trung Bộ và Tây Nguyên (Đà Nẵng -> Lâm Đồng, unified)
    //  4: Đông Nam Bộ (TP. Hồ Chí Minh, Đồng Nai, Tây Ninh)
    //  5: Đồng bằng sông Cửu Long (TP. Cần Thơ, Đồng Tháp, Vĩnh Long, An Giang, Cà Mau)
    // ========================================================================
    getVietnamLandRowSpec(r) {
        const table = {
            "-14": { minCol: -2, maxCol: 2,  getReg: () => 0 }, // Tuyên Quang – Cao Bằng – Lạng Sơn
            "-13": { minCol: -4, maxCol: 3,  getReg: () => 0 }, // Lào Cai – Tuyên Quang – Cao Bằng – Lạng Sơn
            "-12": { minCol: -5, maxCol: 3,  getReg: (c) => (c >= 1 ? 1 : 0) }, // Điện Biên – Lào Cai – Thái Nguyên | Quảng Ninh (ĐBSH)
            "-11": { minCol: -5, maxCol: 2,  getReg: (c) => (c >= -1 ? 1 : 0) }, // Sơn La – Phú Thọ | Bắc Ninh – Quảng Ninh – Hải Phòng
            "-10": { minCol: -5, maxCol: 2,  getReg: (c) => (c >= -2 ? 1 : 0) }, // Sơn La – Phú Thọ | Hà Nội – Hưng Yên – Hải Phòng
            "-9":  { minCol: -4, maxCol: 1,  getReg: (c) => (c >= -3 ? 1 : 0) }, // Phú Thọ | Hưng Yên – Ninh Bình
            "-8":  { minCol: -4, maxCol: 0,  getReg: () => 1 }, // Ninh Bình

            "-7":  { minCol: -5, maxCol: -1, getReg: () => 2 }, // Thanh Hóa
            "-6":  { minCol: -5, maxCol: -2, getReg: () => 2 }, // Nghệ An
            "-5":  { minCol: -5, maxCol: -2, getReg: () => 2 }, // Hà Tĩnh
            "-4":  { minCol: -4, maxCol: -1, getReg: () => 2 }, // Quảng Trị (Phong Nha – Kẻ Bàng)
            "-3":  { minCol: -3, maxCol: 0,  getReg: () => 2 }, // Quảng Trị – TP. Huế (Bắc Đèo Hải Vân)

            "-2":  { minCol: -2, maxCol: 2,  getReg: () => 3 }, // TP. Đà Nẵng (Hội An – Mỹ Sơn)
            "-1":  { minCol: -1, maxCol: 2,  getReg: () => 3 }, // Quảng Ngãi
            "0":   { minCol: -1, maxCol: 3,  getReg: () => 3 }, // Gia Lai (Quy Nhơn)
            "1":   { minCol: 0,  maxCol: 4,  getReg: () => 3 }, // Đắk Lắk (Cực Đông)
            "2":   { minCol: 0,  maxCol: 4,  getReg: () => 3 }, // Đắk Lắk – Khánh Hòa
            "3":   { minCol: -1, maxCol: 3,  getReg: () => 3 }, // Khánh Hòa – Lâm Đồng
            "4":   { minCol: -1, maxCol: 2,  getReg: () => 3 }, // Lâm Đồng

            "5":   { minCol: -3, maxCol: 1,  getReg: (c) => (c <= 0 ? 4 : 3) }, // Đồng Nai – Tây Ninh | Ven biển Lâm Đồng
            "6":   { minCol: -4, maxCol: 0,  getReg: () => 4 }, // Đồng Nai – TP. Hồ Chí Minh
            "7":   { minCol: -5, maxCol: 0,  getReg: () => 4 }, // TP. Hồ Chí Minh (Cái Mép – Thị Vải)

            "8":   { minCol: -6, maxCol: -1, getReg: (c) => (c >= -2 ? 4 : 5) }, // Đồng Tháp | Tây Ninh – Cần Giờ (TP. HCM)
            "9":   { minCol: -7, maxCol: -2, getReg: () => 5 }, // Đồng Tháp – Vĩnh Long
            "10":  { minCol: -8, maxCol: -2, getReg: () => 5 }, // An Giang – TP. Cần Thơ – Vĩnh Long
            "11":  { minCol: -8, maxCol: -3, getReg: () => 5 }, // An Giang – TP. Cần Thơ
            "12":  { minCol: -8, maxCol: -4, getReg: () => 5 }, // Cà Mau
            "13":  { minCol: -8, maxCol: -5, getReg: () => 5 }, // Cà Mau
            "14":  { minCol: -7, maxCol: -5, getReg: () => 5 }  // Đất Mũi Cà Mau
        };
        return table[String(r)] || { minCol: -2, maxCol: 1, getReg: () => 2 };
    }

    buildBoard(monumentAssignments) {
        while (this.boardGroup.children.length > 0) {
            this.boardGroup.remove(this.boardGroup.children[0]);
        }
        this.hexTiles = [];
        this.hexMap.clear();
        this.pickableMeshes = [];
        this.animatedLandProps = [];
        this.fairSpawnAnchors = [];
        this.activeNPCTile = null;

        // 6 Balanced Safe Open-Sea Starting Anchorages (1 per Economic Region, 2025–2026)
        const spawnAnchorKeys = new Set([
            "-13,6", // Anchor 0: Cửa ngõ biển Đông Bắc Vịnh Bắc Bộ (TD&MN phía Bắc)
            "-9,5",  // Anchor 1: Vịnh Bắc Bộ – Hải Phòng & Quảng Ninh (Đồng bằng sông Hồng)
            "-5,3",  // Anchor 2: Biển Bắc Trung Bộ (Hà Tĩnh – Quảng Trị – TP. Huế)
            "1,7",   // Anchor 3: Biển Nam Trung Bộ (Gia Lai – Đắk Lắk – Khánh Hòa)
            "6,5",   // Anchor 4: Cửa biển Cái Mép – TP. Hồ Chí Minh (Đông Nam Bộ)
            "11,2"   // Anchor 5: Cửa sông Tiền – sông Hậu (Đồng bằng sông Cửu Long)
        ]);

        // Special POIs placed in the Coastal & Sea Waters along the 29-row S-Curve
        // All Ports & Monuments sit on navigable coastal/island hexes with >=2 open sea neighbors
        const specialPlacements = {
            // 1. TRUNG DU VÀ MIỀN NÚI PHÍA BẮC (Region 0) — Vùng duy nhất không giáp biển (cửa ngõ Cái Lân)
            "-14,4":  { terrain: "coast", monumentId: "mon_sapa", regionId: 0, navigable: true },
            "-13,4":  { terrain: "coast", isPort: true, portName: "Thương Cảng Cái Lân (Cửa ngõ TD&MN phía Bắc)", regionId: 0, navigable: true },
            "-13,8":  { terrain: "sea", resourceType: "iron", regionId: 0, navigable: true, isOffshore: true },
            "-12,4":  { terrain: "coast", resourceType: "iron", regionId: 0, navigable: true },
            "-12,6":  { terrain: "sea", resourceType: "iron", regionId: 0, navigable: true },

            // 2. ĐỒNG BẰNG SÔNG HỒNG (Region 1) — Hà Nội, Hải Phòng, Quảng Ninh, Bắc Ninh, Hưng Yên, Ninh Bình
            "-11,3":  { terrain: "island", monumentId: "mon_halong", regionId: 1, navigable: true },
            "-11,5":  { terrain: "reef", isReef: true, regionId: 1, navigable: true },
            "-11,9":  { terrain: "sea", resourceType: "food", regionId: 1, navigable: true, isOffshore: true },
            "-10,3":  { terrain: "coast", resourceType: "food", regionId: 1, navigable: true },
            "-10,5":  { terrain: "sea", resourceType: "wood", regionId: 1, navigable: true },
            "-9,2":   { terrain: "coast", monumentId: "mon_vanmieu", regionId: 1, navigable: true },
            "-9,4":   { terrain: "reef", isReef: true, regionId: 1, navigable: true },
            "-9,8":   { terrain: "sea", resourceType: "iron", regionId: 1, navigable: true, isOffshore: true },
            "-8,1":   { terrain: "coast", isPort: true, portName: "Thương Cảng Hải Phòng", regionId: 1, navigable: true },
            "-8,6":   { terrain: "sea", resourceType: "iron", regionId: 1, navigable: true, isOffshore: true },

            // 3. BẮC TRUNG BỘ (Region 2) — Thanh Hóa, Nghệ An, Hà Tĩnh, Quảng Trị, TP. Huế
            "-7,0":   { terrain: "coast", resourceType: "wood", regionId: 2, navigable: true },
            "-6,-1":  { terrain: "coast", resourceType: "wood", regionId: 2, navigable: true },
            "-6,2":   { terrain: "reef", isReef: true, regionId: 2, navigable: true },
            "-6,7":   { terrain: "sea", resourceType: "iron", regionId: 2, navigable: true, isOffshore: true },
            "-5,-1":  { terrain: "coast", resourceType: "food", regionId: 2, navigable: true },
            "-4,0":   { terrain: "coast", monumentId: "mon_phongnha", regionId: 2, navigable: true },
            "-4,5":   { terrain: "sea", resourceType: "wood", regionId: 2, navigable: true, isOffshore: true },
            "-3,1":   { terrain: "coast", monumentId: "mon_hue", regionId: 2, navigable: true },
            "-3,2":   { terrain: "coast", isPort: true, portName: "Thương Cảng Chân Mây (TP. Huế)", regionId: 2, navigable: true },
            "-3,4":   { terrain: "reef", isReef: true, regionId: 2, navigable: true },

            // 4. DUYÊN HẢI NAM TRUNG BỘ VÀ TÂY NGUYÊN (Region 3) — Đà Nẵng, Quảng Ngãi, Gia Lai, Đắk Lắk, Khánh Hòa, Lâm Đồng
            "-2,3":   { terrain: "coast", monumentId: "mon_myson", regionId: 3, navigable: true },
            "-2,8":   { terrain: "archipelago", archipelagoName: "QUẦN ĐẢO HOÀNG SA", archipelagoSub: "TP. Đà Nẵng • Chủ Quyền Việt Nam", regionId: 3, navigable: false },
            "0,4":    { terrain: "coast", resourceType: "food", regionId: 3, navigable: true },
            "0,5":    { terrain: "reef", isReef: true, regionId: 3, navigable: true },
            "1,5":    { terrain: "coast", isPort: true, portName: "Thương Cảng Quy Nhơn (Gia Lai)", regionId: 3, navigable: true },
            "1,9":    { terrain: "sea", resourceType: "wood", regionId: 3, navigable: true, isOffshore: true },
            "2,5":    { terrain: "coast", resourceType: "wood", regionId: 3, navigable: true },
            "2,7":    { terrain: "reef", isReef: true, regionId: 3, navigable: true },
            "3,4":    { terrain: "coast", monumentId: "mon_taynguyen", regionId: 3, navigable: true },
            "3,8":    { terrain: "sea", resourceType: "iron", regionId: 3, navigable: true, isOffshore: true },
            "4,3":    { terrain: "coast", resourceType: "wood", regionId: 3, navigable: true },
            "4,5":    { terrain: "sea", resourceType: "iron", regionId: 3, navigable: true },
            "8,7":    { terrain: "archipelago", archipelagoName: "QUẦN ĐẢO TRƯỜNG SA", archipelagoSub: "Tỉnh Khánh Hòa • Chủ Quyền Việt Nam", regionId: 3, navigable: false },

            // 5. ĐÔNG NAM BỘ (Region 4) — TP. Hồ Chí Minh, Đồng Nai, Tây Ninh
            "5,2":    { terrain: "coast", resourceType: "wood", regionId: 4, navigable: true },
            "5,4":    { terrain: "reef", isReef: true, regionId: 4, navigable: true },
            "6,1":    { terrain: "coast", isPort: true, portName: "Thương Cảng Quốc Tế Cái Mép – Sài Gòn", regionId: 4, navigable: true },
            "6,8":    { terrain: "sea", resourceType: "food", regionId: 4, navigable: true, isOffshore: true },
            "7,1":    { terrain: "coast", monumentId: "mon_bennharong", regionId: 4, navigable: true },
            "7,3":    { terrain: "sea", resourceType: "iron", regionId: 4, navigable: true },
            "8,1":    { terrain: "reef", isReef: true, regionId: 4, navigable: true },

            // 6. ĐỒNG BẰNG SÔNG CỬU LONG (Region 5) — TP. Cần Thơ, Đồng Tháp, Vĩnh Long, An Giang, Cà Mau
            "9,-1":   { terrain: "coast", resourceType: "food", regionId: 5, navigable: true },
            "9,2":    { terrain: "reef", isReef: true, regionId: 5, navigable: true },
            "10,-1":  { terrain: "coast", monumentId: "mon_cairang", regionId: 5, navigable: true },
            "10,5":   { terrain: "sea", resourceType: "food", regionId: 5, navigable: true, isOffshore: true },
            "11,-2":  { terrain: "coast", isPort: true, portName: "Thương Cảng Cần Thơ – Cửu Long", regionId: 5, navigable: true },
            "12,-3":  { terrain: "coast", resourceType: "wood", regionId: 5, navigable: true },
            "12,0":   { terrain: "reef", isReef: true, regionId: 5, navigable: true },
            "13,-4":  { terrain: "coast", resourceType: "food", regionId: 5, navigable: true }
        };

        const layoutSpec = [];
        for (let r = -14; r <= 14; r++) {
            const rowSpec = this.getVietnamLandRowSpec(r);
            const qCenterOffset = -Math.floor(r / 2);

            const minSeaCol = rowSpec.minCol - 1;
            const maxSeaCol = 9;

            for (let col = minSeaCol; col <= maxSeaCol; col++) {
                const q = qCenterOffset + col;
                const key = `${r},${col}`;
                const custom = specialPlacements[key];
                const isSpawnAnchor = spawnAnchorKeys.has(key);
                const regId = custom && custom.regionId !== undefined
                    ? custom.regionId
                    : rowSpec.getReg(col);

                if (isSpawnAnchor) {
                    this.fairSpawnAnchors.push({ q, r, col, regionId: regId });
                }

                // A. MAINLAND VIETNAM HEXES (Decorative Diorama Only — Non-Navigable)
                if (col >= rowSpec.minCol && col <= rowSpec.maxCol) {
                    let mainTerrain = "delta_land";
                    if (regId === 0) mainTerrain = "mountain";
                    else if (regId === 1) mainTerrain = "delta_land";
                    else if (regId === 2) mainTerrain = (col === rowSpec.minCol && r <= -3) ? "mountain" : "coast_land";
                    else if (regId === 3) mainTerrain = (col <= rowSpec.maxCol - 1 && r >= -1 && r <= 4) ? "highland" : "coast_land";
                    else if (regId === 4) mainTerrain = "southeast_land";
                    else mainTerrain = "delta_land";

                    layoutSpec.push({
                        q,
                        r,
                        col,
                        minLandCol: rowSpec.minCol,
                        maxLandCol: rowSpec.maxCol,
                        isCoastalEdge: (col === rowSpec.maxCol || col === rowSpec.minCol || r === -14 || r === 14),
                        regionId: regId,
                        terrain: mainTerrain,
                        navigable: false
                    });
                }
                // B. SPECIAL COASTAL / ISLAND / REEF / PORT / MONUMENT / ARCHIPELAGO HEXES
                else if (custom) {
                    layoutSpec.push({
                        q,
                        r,
                        col,
                        maxLandCol: rowSpec.maxCol,
                        regionId: regId,
                        terrain: custom.terrain,
                        navigable: custom.navigable !== false,
                        isReef: !!custom.isReef || custom.terrain === "reef",
                        isOffshore: !!custom.isOffshore,
                        monumentId: custom.monumentId || null,
                        isPort: !!custom.isPort,
                        portName: custom.portName || null,
                        resourceType: custom.resourceType || null,
                        archipelagoName: custom.archipelagoName || null,
                        archipelagoSub: custom.archipelagoSub || null,
                        isSpawnRim: isSpawnAnchor
                    });
                }
                // C. NAVIGABLE SEA & COASTAL WATER HEXES
                else {
                    const isCoastalWater = (col === rowSpec.maxCol + 1 || col === rowSpec.minCol - 1);
                    layoutSpec.push({
                        q,
                        r,
                        col,
                        maxLandCol: rowSpec.maxCol,
                        regionId: regId,
                        terrain: isCoastalWater ? "coast" : "sea",
                        navigable: true,
                        isSpawnRim: isSpawnAnchor
                    });
                }
            }
        }

        this._sandInstances = [];
        this._landBaseInstances = [];
        this._landCapInstances = [];
        this._landRimInstances = [];
        this._reefSpireInstances = [];
        this._reefCoralInstances = [];
        this._poiHexCoords = layoutSpec
            .filter(s => s.monumentId || s.isPort || s.resourceType)
            .map(s => ({ q: s.q, r: s.r }));
        this.staticDioramaGroup = new THREE.Group();
        this.boardGroup.add(this.staticDioramaGroup);

        layoutSpec.forEach((spec, idx) => {
            const tile = this.createHexTile(spec, idx, monumentAssignments);
            this.hexTiles.push(tile);
            this.hexMap.set(`${spec.q},${spec.r}`, tile);
            this.boardGroup.add(tile.group);
        });

        this.finalizeBoardInstancingAndMerging();
        this.buildRegionBoundaries3D();
        this.buildRegionBanners();
        this.applyMinimalistMode();
    }

    // ------------------------------------------------------------------------
    // 3D REGION BOUNDARY STRIPS FOR ALL 6 ECONOMIC REGIONS (MERGED BY COLOR!)
    // Real 3D extruded strips along every region's outer & inter-region borders
    // ------------------------------------------------------------------------
    buildRegionBoundaries3D() {
        const regionColors = [
            0x22c55e, // 0: Trung du và miền núi phía Bắc (Xanh lá đậm rực)
            0xfacc15, // 1: Đồng bằng sông Hồng (Vàng rực)
            0x38bdf8, // 2: Bắc Trung Bộ (Xanh lam sáng)
            0xf97316, // 3: Duyên hải Nam Trung Bộ và Tây Nguyên (Cam đất đỏ)
            0xf43f5e, // 4: Đông Nam Bộ (Đỏ hồng năng động)
            0x84cc16  // 5: Đồng bằng sông Cửu Long (Xanh cốm tươi)
        ];

        // Axial neighbor directions for pointy-top hexes:
        // E(1,0), SE(0,1), SW(-1,1), W(-1,0), NW(0,-1), NE(1,-1)
        const edgeDirs = [
            { dq: 1,  dr: 0,  a0: -Math.PI / 6,     a1: Math.PI / 6 },
            { dq: 0,  dr: 1,  a0: Math.PI / 6,      a1: Math.PI / 2 },
            { dq: -1, dr: 1,  a0: Math.PI / 2,      a1: 5 * Math.PI / 6 },
            { dq: -1, dr: 0,  a0: 5 * Math.PI / 6,  a1: 7 * Math.PI / 6 },
            { dq: 0,  dr: -1, a0: 7 * Math.PI / 6,  a1: 3 * Math.PI / 2 },
            { dq: 1,  dr: -1, a0: 3 * Math.PI / 2,  a1: 11 * Math.PI / 6 }
        ];

        const boundaryGroup = new THREE.Group();
        const R = this.hexRadius * 1.005;
        const mats = regionColors.map(hex => new THREE.MeshLambertMaterial({
            color: hex,
            emissive: hex,
            emissiveIntensity: 0.48,
            flatShading: true
        }));

        this.hexTiles.forEach(tile => {
            if (tile.navigable || tile.terrain === "archipelago") return;
            const regId = tile.regionId;
            const bMat = mats[regId] || mats[0];

            for (let d = 0; d < 6; d++) {
                const ed = edgeDirs[d];
                const nb = this.hexMap.get(`${tile.q + ed.dq},${tile.r + ed.dr}`);
                const isSameLandRegion = Boolean(nb && !nb.navigable && nb.terrain !== "archipelago" && nb.regionId === regId);
                if (isSameLandRegion) continue;

                const x0 = tile.x + Math.cos(ed.a0) * R;
                const z0 = tile.z + Math.sin(ed.a0) * R;
                const x1 = tile.x + Math.cos(ed.a1) * R;
                const z1 = tile.z + Math.sin(ed.a1) * R;

                const mx = (x0 + x1) * 0.5;
                const mz = (z0 + z1) * 0.5;
                const segLen = Math.hypot(x1 - x0, z1 - z0) + 0.14;
                const angle = Math.atan2(z1 - z0, x1 - x0);

                const strip = new THREE.Mesh(new THREE.BoxGeometry(segLen, 0.14, 0.22), bMat);
                strip.position.set(mx, tile.height + 0.03, mz);
                strip.rotation.y = -angle;
                boundaryGroup.add(strip);
            }
        });

        const mergedBorders = ProceduralModels.mergeStaticMeshesByMaterial(boundaryGroup, new Set(), {
            castShadow: false,
            flatShading: true
        });
        this.boardGroup.add(mergedBorders || boundaryGroup);
    }

    finalizeBoardInstancingAndMerging() {
        const useInstanced = typeof THREE.InstancedMesh === "function" && typeof THREE.Object3D === "function";
        const dummy = useInstanced ? new THREE.Object3D() : null;

        // 1. InstancedMesh for Coastal Sand Skirts (1 Draw Call, warm coastal beach sand #dcc18a)
        if (useInstanced && this._sandInstances.length > 0) {
            const sandGeo = new THREE.CylinderGeometry(this.hexRadius * 1.02, this.hexRadius * 1.07, 0.16, 6);
            const sandMat = new THREE.MeshLambertMaterial({ color: 0xdcc18a, flatShading: true });
            const sandIM = new THREE.InstancedMesh(sandGeo, sandMat, this._sandInstances.length);
            sandIM.receiveShadow = true;
            sandIM.castShadow = false;
            this._sandInstances.forEach((it, i) => {
                dummy.position.set(it.x, -0.02, it.z);
                dummy.scale.set(1, 1, 1);
                dummy.rotation.set(0, 0, 0);
                dummy.updateMatrix();
                sandIM.setMatrixAt(i, dummy.matrix);
            });
            sandIM.instanceMatrix.needsUpdate = true;
            this.boardGroup.add(sandIM);
        }

        // 2. InstancedMesh for Static Land Hex Cliff Columns (1 Draw Call, warm earthy cliff sides #6e5239 / #5c4938)
        if (useInstanced && this._landBaseInstances.length > 0) {
            const unitHexGeo = new THREE.CylinderGeometry(this.hexRadius * 0.96, this.hexRadius * 1.0, 1.0, 6);
            const landMat = new THREE.MeshLambertMaterial({ color: 0xffffff, flatShading: true });
            const landIM = new THREE.InstancedMesh(unitHexGeo, landMat, this._landBaseInstances.length);
            landIM.receiveShadow = true;
            landIM.castShadow = false;
            this._landBaseInstances.forEach((it, i) => {
                dummy.position.set(it.x, it.height / 2 - 0.1, it.z);
                dummy.scale.set(1, it.height, 1);
                dummy.rotation.set(0, 0, 0);
                dummy.updateMatrix();
                landIM.setMatrixAt(i, dummy.matrix);
                if (landIM.setColorAt) landIM.setColorAt(i, it.color);
            });
            landIM.instanceMatrix.needsUpdate = true;
            if (landIM.instanceColor) landIM.instanceColor.needsUpdate = true;
            this.boardGroup.add(landIM);
        }

        // 3. InstancedMesh for Static Land Top Turf Plateau Caps (1 Draw Call, rich natural 6-region turf)
        if (useInstanced && this._landCapInstances.length > 0) {
            const capGeo = new THREE.CylinderGeometry(this.hexRadius * 0.94, this.hexRadius * 0.975, 0.13, 6);
            const capMat = new THREE.MeshLambertMaterial({ color: 0xffffff, flatShading: true });
            const capIM = new THREE.InstancedMesh(capGeo, capMat, this._landCapInstances.length);
            capIM.receiveShadow = true;
            capIM.castShadow = false;
            this._landCapInstances.forEach((it, i) => {
                dummy.position.set(it.x, it.height - 0.055, it.z);
                dummy.scale.set(1, 1, 1);
                dummy.rotation.set(0, 0, 0);
                dummy.updateMatrix();
                capIM.setMatrixAt(i, dummy.matrix);
                if (capIM.setColorAt) capIM.setColorAt(i, it.color);
            });
            capIM.instanceMatrix.needsUpdate = true;
            if (capIM.instanceColor) capIM.instanceColor.needsUpdate = true;
            this.boardGroup.add(capIM);
        }

        // 4. InstancedMesh for Static Land Hex Rims (1 Draw Call)
        if (useInstanced && this._landRimInstances.length > 0) {
            const rimGeo = new THREE.RingGeometry(this.hexRadius * 0.88, this.hexRadius * 0.96, 6);
            rimGeo.rotateX(-Math.PI / 2);
            rimGeo.rotateZ(Math.PI / 6);
            const rimMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.42, side: THREE.DoubleSide });
            const rimIM = new THREE.InstancedMesh(rimGeo, rimMat, this._landRimInstances.length);
            this._landRimInstances.forEach((it, i) => {
                dummy.position.set(it.x, it.height - 0.085, it.z);
                dummy.scale.set(1, 1, 1);
                dummy.rotation.set(0, 0, 0);
                dummy.updateMatrix();
                rimIM.setMatrixAt(i, dummy.matrix);
                if (rimIM.setColorAt) rimIM.setColorAt(i, it.color);
            });
            rimIM.instanceMatrix.needsUpdate = true;
            if (rimIM.instanceColor) rimIM.instanceColor.needsUpdate = true;
            this.boardGroup.add(rimIM);
        }

        // 4b. Single-Draw-Call Ultra-Thin Static Hex Outlines for Land & Coastal Tiles (crisp terrain definition at far zoom!)
        if (this._landBaseInstances.length > 0 && typeof THREE.LineSegments !== "undefined") {
            const edgeVerts = [];
            const rEdge = this.hexRadius * 0.965;
            const cornerX = [];
            const cornerZ = [];
            for (let k = 0; k < 6; k++) {
                const theta = (k * Math.PI) / 3;
                cornerX.push(rEdge * Math.sin(theta));
                cornerZ.push(rEdge * Math.cos(theta));
            }
            this._landBaseInstances.forEach(it => {
                const ey = it.height + 0.02;
                for (let k = 0; k < 6; k++) {
                    const n = (k + 1) % 6;
                    edgeVerts.push(
                        it.x + cornerX[k], ey, it.z + cornerZ[k],
                        it.x + cornerX[n], ey, it.z + cornerZ[n]
                    );
                }
            });
            const edgeGeo = new THREE.BufferGeometry();
            if (typeof THREE.Float32BufferAttribute !== "undefined") {
                edgeGeo.setAttribute("position", new THREE.Float32BufferAttribute(edgeVerts, 3));
            }
            const edgeMat = new THREE.LineBasicMaterial({
                color: 0x1e293b,
                transparent: true,
                opacity: 0.24,
                depthWrite: false
            });
            const hexOutlineSegments = new THREE.LineSegments(edgeGeo, edgeMat);
            hexOutlineSegments.renderOrder = 12;
            this.boardGroup.add(hexOutlineSegments);
        }

        // 5. InstancedMesh for Sharp Dark-Gray Reef Spires & Thin White Foam Rings (2 Draw Calls for all reefs!)
        if (useInstanced && this._reefSpireInstances.length > 0) {
            const spireGeo = new THREE.ConeGeometry(0.26, 1.0, 5);
            const reefMat = new THREE.MeshLambertMaterial({ color: 0x1e293b, flatShading: true });
            const spireIM = new THREE.InstancedMesh(spireGeo, reefMat, this._reefSpireInstances.length);
            spireIM.castShadow = false;
            this._reefSpireInstances.forEach((it, i) => {
                dummy.position.set(it.x, it.y, it.z);
                dummy.scale.set(it.sx || 1, it.h, it.sz || 1);
                dummy.rotation.set(0, it.rot || 0, 0);
                dummy.updateMatrix();
                spireIM.setMatrixAt(i, dummy.matrix);
            });
            spireIM.instanceMatrix.needsUpdate = true;
            this.boardGroup.add(spireIM);
        }
        if (useInstanced && this._reefCoralInstances.length > 0) {
            const foamGeo = new THREE.RingGeometry(0.72, 0.92, 18);
            foamGeo.rotateX(-Math.PI / 2);
            const foamMat = new THREE.MeshBasicMaterial({ color: 0xf8fafc, transparent: true, opacity: 0.78, side: THREE.DoubleSide });
            const foamIM = new THREE.InstancedMesh(foamGeo, foamMat, this._reefCoralInstances.length);
            this._reefCoralInstances.forEach((it, i) => {
                dummy.position.set(it.x, it.y, it.z);
                dummy.scale.set(1, 1, 1);
                dummy.rotation.set(0, 0, 0);
                dummy.updateMatrix();
                foamIM.setMatrixAt(i, dummy.matrix);
            });
            foamIM.instanceMatrix.needsUpdate = true;
            this.boardGroup.add(foamIM);
        }

        // 6. Merge static mainland diorama meshes by material (keeps animatedLandProps separate!)
        if (ProceduralModels.mergeStaticMeshesByMaterial && this.staticDioramaGroup) {
            const animSet = new Set();
            this.animatedLandProps.forEach(p => {
                if (p && p.mesh) animSet.add(p.mesh);
            });
            const mergedDioramas = ProceduralModels.mergeStaticMeshesByMaterial(this.staticDioramaGroup, animSet);
            if (mergedDioramas) {
                this.boardGroup.add(mergedDioramas);
            }
        }

        // 7. Auto-orient all 6 Trade Ports so their piers (+X) extend directly toward the nearest open sea hex!
        const axialDirs = [[1, 0], [1, -1], [0, -1], [-1, 0], [-1, 1], [0, 1]];
        this.hexTiles.forEach(tile => {
            if (!tile.isPort || !tile.propModel) return;
            let sumX = 0, sumZ = 0, count = 0;
            axialDirs.forEach(([dq, dr]) => {
                const nb = this.hexMap.get(`${tile.q + dq},${tile.r + dr}`);
                if (nb && nb.navigable && nb.terrain === "sea") {
                    sumX += (nb.x - tile.x);
                    sumZ += (nb.z - tile.z);
                    count++;
                }
            });
            if (count === 0) {
                axialDirs.forEach(([dq, dr]) => {
                    const nb = this.hexMap.get(`${tile.q + dq},${tile.r + dr}`);
                    if (nb && nb.navigable) {
                        sumX += (nb.x - tile.x);
                        sumZ += (nb.z - tile.z);
                        count++;
                    }
                });
            }
            if (count > 0 && Math.hypot(sumX, sumZ) > 0.01) {
                tile.propModel.rotation.y = -Math.atan2(sumZ, sumX);
            }
        });
    }

    clearHtmlLabels(kindFilter = null) {
        if (!this.htmlLabels) return;
        for (const [id, entry] of this.htmlLabels.entries()) {
            if (kindFilter && entry.kind !== kindFilter) continue;
            if (entry.el && entry.el.parentNode) {
                entry.el.parentNode.removeChild(entry.el);
            }
            this.htmlLabels.delete(id);
        }
    }

    registerHtmlLabel(id, kind, className, html, anchorVec = null, shipMesh = null, yOffset = 0) {
        if (typeof document === "undefined") return null;
        if (!this.htmlLabelLayer) {
            this.htmlLabelLayer = document.getElementById("map-labels-layer");
        }
        if (!this.htmlLabelLayer) return null;

        let entry = this.htmlLabels.get(id);
        if (!entry) {
            const el = document.createElement("div");
            el.className = `map-lbl ${className}`;
            el.innerHTML = html;
            el.style.display = "none";
            this.htmlLabelLayer.appendChild(el);
            entry = { id, kind, el, anchor: anchorVec, shipMesh, yOffset, hidden: true };
            this.htmlLabels.set(id, entry);
        } else {
            entry.el.className = `map-lbl ${className}`;
            entry.el.innerHTML = html;
            if (anchorVec) entry.anchor = anchorVec;
            entry.shipMesh = shipMesh;
            entry.yOffset = yOffset;
        }
        return entry;
    }

    setHtmlLabelMode(mode = "compact") {
        const valid = ["compact", "full", "regions-blockade", "hidden"].includes(mode) ? mode : "compact";
        this.htmlLabelMode = valid;
        if (!this.htmlLabelLayer && typeof document !== "undefined") {
            this.htmlLabelLayer = document.getElementById("map-labels-layer");
        }
        if (this.htmlLabelLayer) {
            this.htmlLabelLayer.classList.remove("labels-compact", "labels-full", "labels-regions-blockade", "labels-hidden");
            this.htmlLabelLayer.classList.add(`labels-${valid}`);
        }
        return valid;
    }

    setMonumentHtmlLabel(tile, state = { mode: "active" }) {
        if (!tile || !tile.monumentId) return;
        const tier = tile.monumentTier || 1;
        const mode = (state && state.mode) || "active";
        const shortMonMap = {
            mon_sapa: "Sa Pa",
            mon_halong: "Vịnh Hạ Long",
            mon_vanmieu: "Văn Miếu",
            mon_phongnha: "Phong Nha",
            mon_hue: "Cố Đô Huế",
            mon_myson: "Mỹ Sơn",
            mon_taynguyen: "Nhà Rông",
            mon_bennharong: "Bến Nhà Rồng",
            mon_cairang: "Chợ Nổi"
        };
        const shortName = shortMonMap[tile.monumentId] || String(tile.monumentName || "Di Tích").replace(/^Di tích\s+/i, "");
        const stars = tier === 1 ? "★" : (tier === 2 ? "★★" : "★★★");

        let cls = `map-lbl-monument tier-${tier}`;
        let badgeHtml = `${stars}${tier}`;
        let customStyle = "";

        if (mode === "early_locked") {
            cls = `map-lbl-monument mode-locked`;
            badgeHtml = `🔒${tier}`;
        } else if (mode === "conquered") {
            const cCol = (state && state.conquerorColor) || "#34d399";
            cls = `map-lbl-monument mode-conquered`;
            badgeHtml = `<span class="map-lbl-dot" style="background:${cCol}"></span>✅`;
            customStyle = `--conq-color:${cCol};`;
        }

        const html = `
            <div class="mon-pill" style="${customStyle}">
                <span class="mon-badge">${badgeHtml}</span>
                <span class="map-label-name">${shortName}</span>
            </div>
        `;
        const anchor = new THREE.Vector3(tile.x, (tile.height || 0.22) + 3.95, tile.z);
        this.registerHtmlLabel(`mon_${tile.monumentId}`, "monument", cls, html, anchor);
    }

    setPortHtmlLabel(tile, state = { mode: "free" }) {
        if (!tile || !tile.isPort) return;
        const mode = (state && state.mode) || "free";
        const needsWarn = Boolean(state && state.needsCoinWarning);
        const ownerColor = (state && state.ownerColor) || "#38bdf8";

        const shortPortMap = {
            0: "Cái Lân",
            1: "Hải Phòng",
            2: "Chân Mây",
            3: "Quy Nhơn",
            4: "Cái Mép",
            5: "Cần Thơ"
        };
        const shortPort = shortPortMap[tile.regionId] || String(tile.portName || "Thương Cảng").replace(/^Thương Cảng\s+/i, "");

        let cls = "map-lbl-port port-free";
        let compactBadgeHtml = `🌐⚓`;
        let fullPrefixHtml = `🌐`;
        let fullNameHtml = shortPort;
        let customStyle = "";

        if (mode === "mine") {
            cls = "map-lbl-port port-mine";
            compactBadgeHtml = `👑⚓`;
            fullPrefixHtml = `👑`;
            fullNameHtml = shortPort;
        } else if (mode === "other") {
            if (needsWarn) {
                cls = "map-lbl-port port-other port-warn";
                compactBadgeHtml = `⛔`;
                fullPrefixHtml = `⛔`;
                fullNameHtml = shortPort;
            } else {
                cls = "map-lbl-port port-other";
                compactBadgeHtml = `<span class="map-lbl-dot" style="background:${ownerColor}"></span>⚓1💰`;
                fullPrefixHtml = `<span class="map-lbl-dot" style="background:${ownerColor}"></span>⚓`;
                fullNameHtml = `${shortPort} • 1💰`;
            }
            customStyle = `--owner-color:${ownerColor};`;
        }

        const html = `
            <div class="port-pill" style="${customStyle}">
                <span class="port-badge port-compact-only">${compactBadgeHtml}</span>
                <span class="port-badge port-full-only">${fullPrefixHtml}</span>
                <span class="map-label-name">${fullNameHtml}</span>
            </div>
        `;
        const anchor = new THREE.Vector3(tile.x, (tile.height || 0.22) + 3.55, tile.z);
        this.registerHtmlLabel(`port_${tile.regionId}`, "port", cls, html, anchor);
    }

    updateHtmlLabelsProjection() {
        if (!this.htmlLabelLayer || !this.htmlLabels || this.htmlLabels.size === 0 || !this.camera || !this.renderer) return;

        // Expand ONLY the hovered Monument or Port label in Compact mode (no camera-distance override!)
        const hovId = this.hoveredHex
            ? (this.hoveredHex.monumentId ? `mon_${this.hoveredHex.monumentId}` : (this.hoveredHex.isPort ? `port_${this.hoveredHex.regionId}` : null))
            : null;
        if (hovId !== this._lastHoveredHtmlId) {
            if (this._lastHoveredHtmlId) {
                const prev = this.htmlLabels.get(this._lastHoveredHtmlId);
                if (prev && prev.el) prev.el.classList.remove("is-hovered");
            }
            if (hovId) {
                const cur = this.htmlLabels.get(hovId);
                if (cur && cur.el) cur.el.classList.add("is-hovered");
            }
            this._lastHoveredHtmlId = hovId;
        }

        const domEl = this.renderer.domElement;
        const w = (domEl && domEl.clientWidth) || (typeof window !== "undefined" ? window.innerWidth : 1280);
        const h = (domEl && domEl.clientHeight) || (typeof window !== "undefined" ? window.innerHeight : 720);
        const v = this._projVec;
        if (!v || typeof v.project !== "function") return;

        this.htmlLabels.forEach(entry => {
            if (!entry.el) return;
            if (this.tutorialMapVisibilityActive && this.tutorialAllowedLabelGroups) {
                if (entry.kind !== "tut_beacon") {
                    const allow = this.tutorialAllowedLabelGroups;
                    const kindToGroup = {
                        ship: "playerName",
                        port: "ports",
                        monument: "monuments",
                        region: "regions",
                        storm_mine: "regions"
                    };
                    const grp = kindToGroup[entry.kind] || "regions";
                    if (!allow.has(grp)) {
                        if (!entry.hidden) {
                            entry.el.style.display = "none";
                            entry.hidden = true;
                        }
                        return;
                    }
                }
            } else if (entry.kind === "region") {
                const rm = this.regionLabelsVisibilityMode || "all";
                const hideReg = (rm === "none") || (rm === "north-only" && entry.id !== "reg_0");
                if (hideReg) {
                    if (!entry.hidden) {
                        entry.el.style.display = "none";
                        entry.hidden = true;
                    }
                    return;
                }
            }
            if (entry.shipMesh) {
                if (!entry.shipMesh.visible) {
                    if (!entry.hidden) {
                        entry.el.style.display = "none";
                        entry.hidden = true;
                    }
                    return;
                }
                v.set(entry.shipMesh.position.x, entry.shipMesh.position.y + (entry.yOffset || 3.15), entry.shipMesh.position.z);
            } else if (entry.anchor) {
                v.copy(entry.anchor);
            } else {
                return;
            }

            v.project(this.camera);
            if (v.z > 1 || v.z < -1) {
                if (!entry.hidden) {
                    entry.el.style.display = "none";
                    entry.hidden = true;
                }
                return;
            }

            const sx = (v.x * 0.5 + 0.5) * w;
            const sy = (-v.y * 0.5 + 0.5) * h;
            if (sx < -140 || sx > w + 140 || sy < -90 || sy > h + 90) {
                if (!entry.hidden) {
                    entry.el.style.display = "none";
                    entry.hidden = true;
                }
                return;
            }

            if (entry.hidden) {
                entry.el.style.display = "";
                entry.hidden = false;
            }
            entry.el.style.transform = `translate3d(${sx.toFixed(1)}px,${sy.toFixed(1)}px,0) translate(-50%,-100%)`;
        });
    }

    buildRegionBanners() {
        this.regionBannerSprites = [];
        this.clearHtmlLabels("region");
        const regionBanners = [
            { id: "reg_0", r: -14.2, col: -5.2, line1: "MN BẮC BỘ" },
            { id: "reg_1", r: -9.6,  col: -1.6, line1: "ĐB SÔNG HỒNG" },
            { id: "reg_2", r: -4.5,  col: -4.4, line1: "MIỀN TRUNG" },
            { id: "reg_3", r: 1.5,   col: -2.2, line1: "TÂY NGUYÊN" },
            { id: "reg_4", r: 6.2,   col: -3.2, line1: "ĐÔNG NAM BỘ" },
            { id: "reg_5", r: 11.2,  col: -6.8, line1: "ĐB SÔNG CỬU LONG" }
        ];
        regionBanners.forEach(rb => {
            const q = -Math.floor(rb.r / 2) + rb.col;
            const { x, z } = this.axialToWorld(q, rb.r);
            this.registerHtmlLabel(rb.id, "region", "map-label-region", `<span>${rb.line1}</span>`, new THREE.Vector3(x, 2.0, z));
        });

        const compass = ProceduralModels.createTabletopCompassAndTitlePlaque();
        this.boardGroup.add(compass);
    }

    createHexTile(spec, index, monumentAssignments) {
        const region = window.GAME_DATA.regions[spec.regionId];
        const { x, z } = this.axialToWorld(spec.q, spec.r);
        const group = new THREE.Group();
        group.position.set(x, 0, z);

        // Deterministic micro-elevation variation for natural organic relief
        const tileSeed = Math.abs((spec.q * 49297) ^ (spec.r * 9301));
        const jitter = ProceduralModels.seededRandom(tileSeed);

        let height = 0.22;
        let topColor = new THREE.Color(region.color);
        let capColor = topColor.clone();
        // Warm earthy stone-brown cliff walls for mainland hex sides (#6e5239 / #5c4938)
        let cliffColor = new THREE.Color(jitter > 0.5 ? 0x6e5239 : 0x5c4938);

        if (spec.terrain === "sea") {
            height = 0.14;
            const seaDist = Math.max(1, (spec.col || 0) - (spec.maxLandCol !== undefined ? spec.maxLandCol : 0));
            if (spec.isSpawnRim) {
                topColor = new THREE.Color(0x135b82);
            } else if (seaDist <= 2) {
                topColor = new THREE.Color(0x11557a);
            } else if (seaDist <= 4) {
                topColor = new THREE.Color(0x0f4e70);
            } else {
                topColor = new THREE.Color(0x0c4766);
            }
        } else if (spec.terrain === "coast") {
            height = 0.19;
            topColor = new THREE.Color(0x155d80).lerp(new THREE.Color(region.color), 0.10);
        } else if (spec.terrain === "river_channel") {
            height = 0.18;
            topColor = new THREE.Color(0x136685);
        } else if (spec.terrain === "reef") {
            height = 0.21;
            topColor = new THREE.Color(0x114f6e);
        } else if (spec.terrain === "archipelago") {
            height = 0.36;
            topColor = new THREE.Color(0x1e6b6b);
            cliffColor = topColor.clone();
        } else if (!spec.navigable) {
            // 6 VIETNAMESE ECONOMIC REGIONS — RICH, WARM, NATURAL TOP TURF COLORS (NO WASH-OUT, NO EMISSIVE)
            const rId = spec.regionId;
            if (rId === 0) {
                // Vùng 0 (Trung du và miền núi phía Bắc): Xanh rừng núi trầm (#356b3d) xen mảng xanh rêu (#2b5832), địa hình cao hơn đồng bằng
                height = 0.72 + jitter * 0.22;
                capColor = new THREE.Color(jitter > 0.45 ? 0x356b3d : 0x2b5832);
            } else if (rId === 1) {
                // Vùng 1 (Đồng bằng sông Hồng): Xanh lúa đồng bằng ấm (#6b943a) xen đất phù sa nhẹ (#87993c)
                height = 0.34 + jitter * 0.06;
                capColor = new THREE.Color(jitter > 0.48 ? 0x6b943a : 0x87993c);
            } else if (rId === 2) {
                // Vùng 2 (Bắc Trung Bộ): Xanh đồi duyên hải (#53844a) chuyển sáng nhẹ về phía biển
                const isMountainEdge = (spec.terrain === "mountain");
                height = isMountainEdge ? (0.58 + jitter * 0.14) : (0.42 + jitter * 0.09);
                capColor = new THREE.Color(0x53844a);
                if (spec.col === spec.maxLandCol) {
                    capColor.lerp(new THREE.Color(0x739c58), 0.35);
                } else if (isMountainEdge) {
                    capColor.lerp(new THREE.Color(0x3b683b), 0.35);
                }
            } else if (rId === 3) {
                // Vùng 3 (Duyên hải Nam Trung Bộ và Tây Nguyên): Phối 2 tầng — cao nguyên đất đỏ badan (#8f4a27) phía Tây & duyên hải phía Đông
                if (spec.terrain === "highland") {
                    height = 0.62 + jitter * 0.16;
                    capColor = new THREE.Color(jitter > 0.40 ? 0x8f4a27 : 0x6e5128);
                } else {
                    height = 0.40 + jitter * 0.08;
                    capColor = new THREE.Color(jitter > 0.45 ? 0x759450 : 0x608546);
                }
            } else if (rId === 4) {
                // Vùng 4 (Đông Nam Bộ): Xanh ô-liu pha đất xám (#5d803d)
                height = 0.42 + jitter * 0.08;
                capColor = new THREE.Color(0x5d803d).offsetHSL(0, 0, (jitter - 0.5) * 0.03);
            } else {
                // Vùng 5 (Đồng bằng sông Cửu Long): Xanh miệt vườn phù sa tươi dịu (#4c8c3b)
                height = 0.32 + jitter * 0.06;
                capColor = new THREE.Color(0x4c8c3b).offsetHSL(0, 0, (jitter - 0.5) * 0.03);
            }
            topColor = cliffColor.clone();
        } else if (spec.terrain === "island") {
            height = 0.32;
            topColor = new THREE.Color(0x4a7c45);
            capColor = topColor.clone();
        } else {
            height = 0.26;
        }

        const isWaterHex = (spec.terrain === "sea" || spec.terrain === "coast" || spec.terrain === "river_channel");
        const isStaticLandHex = !spec.navigable;
        const defaultBaseOpacity = spec.terrain === "sea" ? 0.50 : (isWaterHex ? 0.70 : 1.0);
        const useInstanced = typeof THREE.InstancedMesh === "function";

        // Stratified Layer 1: Warm Golden Sandy Beach Skirt (#dcc18a) along coastal mainland edges & islands
        const needsCoastalSand = (!isWaterHex && spec.terrain !== "reef") && (spec.isCoastalEdge || spec.terrain === "island" || spec.terrain === "archipelago");
        if (needsCoastalSand) {
            if (useInstanced) {
                this._sandInstances.push({ x, z });
            } else {
                const sandGeo = new THREE.CylinderGeometry(this.hexRadius * 1.02, this.hexRadius * 1.07, 0.16, 6);
                const sandMat = new THREE.MeshLambertMaterial({ color: 0xdcc18a, flatShading: true });
                const sandSkirt = new THREE.Mesh(sandGeo, sandMat);
                sandSkirt.position.y = -0.02;
                sandSkirt.receiveShadow = true;
                group.add(sandSkirt);
            }
        }

        // Stratified Layer 2: Main Hex Column (Static land hexes batched via InstancedMesh — sides ~25% darker than top turf for 3D edge crispness!)
        let baseMesh = null;
        if (isStaticLandHex && useInstanced) {
            const sideColor = (capColor && typeof capColor.clone === "function" && typeof capColor.multiplyScalar === "function")
                ? capColor.clone().multiplyScalar(0.75)
                : topColor;
            this._landBaseInstances.push({ x, z, height, color: sideColor });
        } else {
            const hexGeo = new THREE.CylinderGeometry(this.hexRadius * 0.96, this.hexRadius * 1.0, height, 6);
            const hexMat = new THREE.MeshLambertMaterial({
                color: topColor,
                transparent: true,
                opacity: defaultBaseOpacity
            });
            baseMesh = new THREE.Mesh(hexGeo, hexMat);
            baseMesh.position.y = height / 2 - 0.1;
            baseMesh.receiveShadow = true;
            baseMesh.castShadow = false;
            group.add(baseMesh);
            // CPU Optimization: Raycast ONLY interactive navigable hexes!
            if (spec.navigable) {
                this.pickableMeshes.push(baseMesh);
            }
        }

        // Stratified Layer 3: Beveled Top Plateau Cap for Mainland Hexes (InstancedMesh!)
        if (!spec.navigable && spec.terrain !== "archipelago") {
            if (useInstanced) {
                this._landCapInstances.push({ x, z, height, color: capColor });
            } else {
                const capGeo = new THREE.CylinderGeometry(this.hexRadius * 0.84, this.hexRadius * 0.94, 0.09, 6);
                const capMat = new THREE.MeshLambertMaterial({ color: capColor });
                const capMesh = new THREE.Mesh(capGeo, capMat);
                capMesh.position.y = height - 0.06;
                capMesh.receiveShadow = true;
                capMesh.castShadow = false;
                group.add(capMesh);
            }
        }

        // Hex border lines removed for a clean, seamless map ("Xóa các đường xung quanh tất cả các ô đang có hiện tại")
        const defaultRimOpacity = 0.0;
        const rimMesh = null;

        let highlightRing = null;
        if (spec.navigable) {
            const hlGeo = new THREE.RingGeometry(this.hexRadius * 0.82, this.hexRadius * 0.98, 6);
            hlGeo.rotateX(-Math.PI / 2);
            hlGeo.rotateZ(Math.PI / 6);
            const hlMat = new THREE.MeshBasicMaterial({
                color: 0x38bdf8,
                transparent: true,
                opacity: 0.0,
                side: THREE.DoubleSide
            });
            highlightRing = new THREE.Mesh(hlGeo, hlMat);
            highlightRing.position.y = height - 0.05;
            group.add(highlightRing);
        }

        const surfaceY = height - 0.1;

        let reefPropGroup = null;
        if (spec.terrain === "reef" || spec.isReef) {
            reefPropGroup = ProceduralModels.createReefShoalModel(tileSeed);
            reefPropGroup.position.y = surfaceY;
            group.add(reefPropGroup);
        } else if (!spec.navigable) {
            if (spec.terrain === "archipelago" && spec.archipelagoName) {
                const archModel = ProceduralModels.createSovereigntyArchipelago(
                    spec.archipelagoName,
                    spec.archipelagoSub || "Chủ Quyền Biển Đảo Việt Nam"
                );
                archModel.position.y = surfaceY;
                group.add(archModel);
            } else {
                // Stage Clearing: automatically omit trees/decorations adjacent (dist <= 1) to any Monument, Port, or Resource!
                let minPoiDist = 99;
                if (this._poiHexCoords) {
                    for (let p = 0; p < this._poiHexCoords.length; p++) {
                        const d = World3D.hexDistance(spec, this._poiHexCoords[p]);
                        if (d < minPoiDist) minPoiDist = d;
                    }
                }
                if (minPoiDist > 1) {
                    const landDiorama = ProceduralModels.createLandHexDiorama(spec, surfaceY + 0.04, this.animatedLandProps);
                    landDiorama.scale.setScalar(minPoiDist === 2 ? 0.66 : 0.74);
                    landDiorama.position.x = x;
                    landDiorama.position.z = z;
                    this.staticDioramaGroup.add(landDiorama);
                }
            }
        } else if (spec.isSpawnRim) {
            const buoy = ProceduralModels.createStartingAnchorBuoy();
            buoy.position.y = surfaceY;
            group.add(buoy);
        }

        const mineIdentity = (spec.resourceType && window.GAME_DATA && window.GAME_DATA.regionalMineIdentities && window.GAME_DATA.regionalMineIdentities[spec.regionId])
            ? window.GAME_DATA.regionalMineIdentities[spec.regionId][spec.resourceType]
            : null;
        const defaultMineNameMap = {
            food: "🌾 Vựa Lúa / Ngư Trường",
            wood: "🌲 Lâm Trường Gỗ",
            iron: "⛏️ Mỏ Khoáng Sản Sắt"
        };

        const tileObj = {
            index,
            q: spec.q,
            r: spec.r,
            x,
            z,
            height,
            defaultBaseOpacity,
            defaultRimOpacity,
            regionId: spec.regionId,
            region,
            terrain: spec.terrain,
            navigable: spec.navigable !== false,
            isReef: !!spec.isReef || spec.terrain === "reef",
            isOffshore: !!spec.isOffshore,
            isSpawnRim: !!spec.isSpawnRim,
            isPort: !!spec.isPort,
            portName: spec.portName || null,
            resourceType: spec.resourceType || null,
            mineDisplayName: spec.resourceType ? (mineIdentity ? mineIdentity.name : (defaultMineNameMap[spec.resourceType] || "⛏️ Mỏ Tài Nguyên")) : null,
            mineShortFact: spec.resourceType ? (mineIdentity ? mineIdentity.shortFact : "") : "",
            mineOwnerId: null,
            mineFlagGroup: null,
            resourceCooldown: 0,
            stormRestricted: false,
            stormRestrictGroup: null,
            monumentId: spec.monumentId || null,
            monumentTier: spec.monumentId ? (monumentAssignments[spec.monumentId] || 1) : null,
            monumentLocked: false,
            monumentGlowGroup: null,
            hasNPC: false,
            group,
            baseMesh,
            rimMesh,
            highlightRing,
            propModel: reefPropGroup,
            propMeshes: [],
            labelSprite: null
        };

        if (baseMesh) baseMesh.userData = { tile: tileObj };
        if (rimMesh) rimMesh.userData = { tile: tileObj };
        if (highlightRing) highlightRing.userData = { tile: tileObj };

        // Helper: Raised Emissive Hexagonal Pedestal Rim under Interactive POIs (zero extra lights!)
        const addPOIEmissiveRim = (colHex, emissiveHex) => {
            const rimGeo = new THREE.CylinderGeometry(this.hexRadius * 0.90, this.hexRadius * 0.96, 0.11, 6, 1, true);
            const rimMat = new THREE.MeshLambertMaterial({
                color: colHex,
                emissive: emissiveHex,
                emissiveIntensity: 0.85,
                side: THREE.DoubleSide
            });
            const pedRim = new THREE.Mesh(rimGeo, rimMat);
            pedRim.position.y = surfaceY + 0.055;
            pedRim.userData = { baseEmissiveIntensity: 0.85 };
            group.add(pedRim);
            tileObj.poiEmissiveRim = pedRim;
        };

        if (spec.monumentId) {
            const monData = window.GAME_DATA.monuments.find(m => m.id === spec.monumentId);
            const tier = tileObj.monumentTier;
            const monModel = ProceduralModels.createMonumentModel(monData.modelType, tier);
            monModel.position.y = surfaceY;
            group.add(monModel);
            tileObj.propModel = monModel;
            tileObj.monumentName = monData.name;
            tileObj.monumentVisualKey = "active||";

            // Tier-colored Emissive Base Rim for Monuments (Tier 1: Emerald, Tier 2: Gold, Tier 3: Orange-Red)
            const tierRimPalette = {
                1: { col: 0x34d399, em: 0x059669 },
                2: { col: 0xfde047, em: 0xd97706 },
                3: { col: 0xfb923c, em: 0xdc2626 }
            }[tier] || { col: 0xfde047, em: 0xd97706 };
            addPOIEmissiveRim(tierRimPalette.col, tierRimPalette.em);

            // Tiered Lightweight Ground Halo + Vertical Light Column (MeshBasicMaterial, AdditiveBlending, depthWrite: false, zero PointLight)
            const tierBeaconCfg = {
                1: { color: 0x34d399, haloColor: 0x10b981, height: 3.6, rTop: 0.14, rBot: 0.54, opacity: 0.16 },
                2: { color: 0xfde047, haloColor: 0xf59e0b, height: 5.4, rTop: 0.17, rBot: 0.62, opacity: 0.19 },
                3: { color: 0xfb923c, haloColor: 0xef4444, height: 7.2, rTop: 0.20, rBot: 0.72, opacity: 0.22 }
            }[tier] || { color: 0xfde047, haloColor: 0xf59e0b, height: 5.4, rTop: 0.17, rBot: 0.62, opacity: 0.19 };

            const glowGroup = new THREE.Group();
            glowGroup.position.y = surfaceY;

            const haloGeo = new THREE.RingGeometry(1.16, 1.58, 24);
            haloGeo.rotateX(-Math.PI / 2);
            const haloMat = new THREE.MeshBasicMaterial({
                color: tierBeaconCfg.haloColor,
                transparent: true,
                opacity: 0.42,
                blending: THREE.AdditiveBlending,
                side: THREE.DoubleSide,
                depthWrite: false
            });
            const outerHalo = new THREE.Mesh(haloGeo, haloMat);
            outerHalo.position.y = 0.08;
            glowGroup.add(outerHalo);

            const beaconGeo = new THREE.CylinderGeometry(tierBeaconCfg.rTop, tierBeaconCfg.rBot, tierBeaconCfg.height, 12, 1, true);
            const beaconMat = new THREE.MeshBasicMaterial({
                color: tierBeaconCfg.color,
                transparent: true,
                opacity: tierBeaconCfg.opacity,
                blending: THREE.AdditiveBlending,
                side: THREE.DoubleSide,
                depthWrite: false
            });
            const beaconMesh = new THREE.Mesh(beaconGeo, beaconMat);
            beaconMesh.position.y = tierBeaconCfg.height * 0.5 + 0.12;
            glowGroup.add(beaconMesh);

            glowGroup.userData = {
                beaconMesh,
                outerHalo,
                baseColor: tierBeaconCfg.color,
                baseOpacity: tierBeaconCfg.opacity,
                tier,
                hiddenByState: false
            };
            group.add(glowGroup);
            tileObj.monumentGlowGroup = glowGroup;

            // Crisp 2D HTML Monument Label (replaces blurry 3D CanvasTexture sprite)
            tileObj.labelSprite = null;
            tileObj.iconSprite = null;
            this.setMonumentHtmlLabel(tileObj, { mode: "active" });

        } else if (spec.isPort) {
            const portModel = ProceduralModels.createTradePortModel(region.color, spec.regionId);
            portModel.position.y = surfaceY;
            group.add(portModel);
            tileObj.propModel = portModel;
            tileObj.portSpecialtyLabel = `${region.specialty.icon} ${region.specialty.shortName}`;
            tileObj.portVisualKey = "free|||0";

            // Emissive Base Rim for Trade Ports (dynamically recolored by Charter Owner!)
            addPOIEmissiveRim(0x38bdf8, 0x0284c7);

            // Wide Sea Halo Ring + Gold Outer Accent Ring (for player's own port) + Vertical Lighthouse Beam (zero PointLight!)
            const portGlowGroup = new THREE.Group();
            portGlowGroup.position.y = surfaceY;

            const seaHaloGeo = new THREE.RingGeometry(1.42, 1.92, 28);
            seaHaloGeo.rotateX(-Math.PI / 2);
            const seaHaloMat = new THREE.MeshBasicMaterial({
                color: 0x38bdf8,
                transparent: true,
                opacity: 0.42,
                blending: THREE.AdditiveBlending,
                side: THREE.DoubleSide,
                depthWrite: false
            });
            const seaHalo = new THREE.Mesh(seaHaloGeo, seaHaloMat);
            seaHalo.position.y = 0.07;
            portGlowGroup.add(seaHalo);

            const goldOuterGeo = new THREE.RingGeometry(1.92, 2.12, 28);
            goldOuterGeo.rotateX(-Math.PI / 2);
            const goldOuterMat = new THREE.MeshBasicMaterial({
                color: 0xfde047,
                transparent: true,
                opacity: 0.56,
                blending: THREE.AdditiveBlending,
                side: THREE.DoubleSide,
                depthWrite: false
            });
            const goldOuterHalo = new THREE.Mesh(goldOuterGeo, goldOuterMat);
            goldOuterHalo.position.y = 0.09;
            goldOuterHalo.visible = false;
            portGlowGroup.add(goldOuterHalo);

            const portBeaconGeo = new THREE.CylinderGeometry(0.15, 0.52, 5.2, 12, 1, true);
            const portBeaconMat = new THREE.MeshBasicMaterial({
                color: 0x38bdf8,
                transparent: true,
                opacity: 0.15,
                blending: THREE.AdditiveBlending,
                side: THREE.DoubleSide,
                depthWrite: false
            });
            const portBeaconMesh = new THREE.Mesh(portBeaconGeo, portBeaconMat);
            portBeaconMesh.position.y = 2.72;
            portGlowGroup.add(portBeaconMesh);

            portGlowGroup.userData = {
                seaHalo,
                goldOuterHalo,
                beaconMesh: portBeaconMesh,
                mode: "free",
                baseOpacity: 0.15
            };
            group.add(portGlowGroup);
            tileObj.portGlowGroup = portGlowGroup;

            // Crisp 2D HTML Trade Port Label (replaces blurry 3D CanvasTexture sprite)
            tileObj.labelSprite = null;
            tileObj.iconSprite = null;
            this.setPortHtmlLabel(tileObj, { mode: "free" });

        } else if (spec.resourceType) {
            const resModel = ProceduralModels.createResourceNodeModel(spec.resourceType);
            resModel.position.y = surfaceY;
            group.add(resModel);
            tileObj.propModel = resModel;

            // Resource-colored Emissive Base Rim
            const resStyle = {
                food: { col: 0xfacc15, em: 0xca8a04 },
                wood: { col: 0x4ade80, em: 0x15803d },
                iron: { col: 0xe2e8f0, em: 0x94a3b8 }
            }[spec.resourceType] || { col: 0xfacc15, em: 0xca8a04 };

            addPOIEmissiveRim(resStyle.col, resStyle.em);

            // Visual Hierarchy Tier 3: Resource Nodes show compact icon badge ONLY at distance (full name on hover!)
            const iconSprite = ProceduralModels.createCompactResourceIconSprite(spec.resourceType);
            iconSprite.position.set(0, surfaceY + 2.35, 0);
            group.add(iconSprite);
            tileObj.labelSprite = iconSprite;
        }

        if (tileObj.propModel) {
            this.cacheTilePropMeshes(tileObj);
        }

        return tileObj;
    }

    cacheTilePropMeshes(tileObj) {
        tileObj.propMeshes = [];
        if (!tileObj.propModel) return;
        tileObj.propModel.traverse(child => {
            if (child.isMesh && child.material) {
                child.material = child.material.clone();
                child.material.userData = child.material.userData || {};
                if (child.material.userData.baseOpacity === undefined) {
                    child.material.userData.baseOpacity = child.material.opacity !== undefined ? child.material.opacity : 1.0;
                }
                if (child.material.color && typeof child.material.color.getHex === "function" && child.material.userData.baseColorHex === undefined) {
                    child.material.userData.baseColorHex = child.material.color.getHex();
                }
                if (child.material.emissive && typeof child.material.emissive.getHex === "function" && child.material.userData.baseEmissiveHex === undefined) {
                    child.material.userData.baseEmissiveHex = child.material.emissive.getHex();
                }
                if (child.material.userData.baseEmissiveIntensity === undefined) {
                    child.material.userData.baseEmissiveIntensity = child.material.emissiveIntensity !== undefined ? child.material.emissiveIntensity : 0;
                }
                child.userData = child.userData || {};
                if (child.userData.isReadyGlowRing) {
                    tileObj.readyGlowRing = child;
                }
                child.userData.tile = tileObj;
                tileObj.propMeshes.push(child);
            }
        });
    }

    despawnRareNPC() {
        if (!this.activeNPCTile) return;
        const t = this.activeNPCTile;
        t.hasNPC = false;
        if (t.propModel) {
            t.group.remove(t.propModel);
            t.propModel = null;
            t.propMeshes = [];
        }
        if (t.labelSprite) {
            t.group.remove(t.labelSprite);
            t.labelSprite = null;
        }
        this.activeNPCTile = null;
    }

    spawnRareNPCOnRandomSeaHex() {
        this.despawnRareNPC();
        const seaCandidates = this.hexTiles.filter(t =>
            t.terrain === "sea" &&
            t.navigable &&
            !t.monumentId &&
            !t.isPort &&
            !t.resourceType &&
            !t.isReef &&
            !t.isSpawnRim
        );
        if (seaCandidates.length === 0) return null;

        const chosen = seaCandidates[Math.floor(Math.random() * seaCandidates.length)];
        chosen.hasNPC = true;
        const surfaceY = chosen.height - 0.1;

        const npcModel = ProceduralModels.createFDIShipModel();
        npcModel.position.set(0, surfaceY, 0);
        chosen.group.add(npcModel);
        chosen.propModel = npcModel;
        this.cacheTilePropMeshes(chosen);

        const sprite = ProceduralModels.createLabelCanvas(
            "🚢 Tàu FDI Quốc Tế",
            "Thương Đoàn • +2~3 Xu",
            "rgba(8, 17, 34, 0.95)",
            "#fbbf24",
            2.45,
            0.60
        );
        sprite.position.set(0, surfaceY + 2.75, 0);
        chosen.group.add(sprite);
        chosen.labelSprite = sprite;

        this.activeNPCTile = chosen;
        this.triggerBurstAnimation(chosen.q, chosen.r, 0xfbbf24, 24);
        return chosen;
    }

    // ------------------------------------------------------------------------
    // PLAYER SHIPS — CLEAR HARBOR BERTH & OCCUPIED-TILE FADE / SHIP SPOTLIGHT
    // ------------------------------------------------------------------------
    getShipDockPositionOnTile(tile, player, playerIdx = 0, totalPlayers = 1) {
        const hasLandmark = Boolean(tile.monumentId || tile.isPort || tile.resourceType || tile.isReef || tile.hasNPC);
        const berthOffsetX = hasLandmark ? 0.56 : 0;
        const berthOffsetZ = hasLandmark ? 0.52 : 0;
        const seatOrIdx = (player && player.seatIndex !== undefined) ? player.seatIndex : playerIdx;
        const angle = (seatOrIdx / Math.max(1, totalPlayers)) * Math.PI * 2;
        const multiRadius = totalPlayers > 1 ? 0.36 : 0;
        return new THREE.Vector3(
            tile.x + berthOffsetX + Math.cos(angle) * multiRadius,
            tile.height + 0.14,
            tile.z + berthOffsetZ + Math.sin(angle) * multiRadius
        );
    }

    spawnShips(players, localPlayer = null) {
        this.shipMeshes.forEach(mesh => this.scene.remove(mesh));
        this.shipMeshes.clear();
        this.clearHtmlLabels("ship");

        const localKey = localPlayer ? World3D.getPlayerShipKey(localPlayer) : null;
        if (localKey) {
            this.cameraLockShipKey = localKey;
        }

        players.forEach((p, idx) => {
            const shipKey = World3D.getPlayerShipKey(p, idx);
            const isLocal = Boolean(localKey && shipKey === localKey);
            const shipMesh = ProceduralModels.createPlayerShip(p.archetypeId, p.name, isLocal);
            shipMesh.userData.shipKey = shipKey;
            shipMesh.userData.playerName = p.name;
            shipMesh.userData.archetypeId = p.archetypeId % 5;
            shipMesh.userData.isLocalPlayer = isLocal;
            shipMesh.userData.lastQ = p.q;
            shipMesh.userData.lastR = p.r;
            shipMesh.userData.wavePhase = Math.random() * Math.PI * 2;
            shipMesh.userData.isMoving = false;
            shipMesh.userData.moveSpeedNorm = 0;
            shipMesh.userData.turnBankRad = 0;
            shipMesh.userData.movePitchRad = 0;
            shipMesh.visible = !p.eliminated;
            this.scene.add(shipMesh);
            this.shipMeshes.set(shipKey, shipMesh);
            this.placeShipOnHexImmediate(p, p.q, p.r, idx, players.length);

            // Crisp 2D HTML Ship Name Label glued above mast (Player Name ONLY)
            const shipCol = p.color || "#38bdf8";
            const shipHtml = `<span class="map-lbl-dot" style="background:${shipCol}"></span><span>${p.name}</span>`;
            const shipEntry = this.registerHtmlLabel(
                `ship_${shipKey}`,
                "ship",
                `map-lbl-ship ${isLocal ? 'is-local' : ''}`,
                shipHtml,
                null,
                shipMesh,
                3.25
            );
            if (shipEntry && shipEntry.el && shipEntry.el.style && typeof shipEntry.el.style.setProperty === "function") {
                shipEntry.el.style.setProperty("--ship-color", shipCol);
            }
        });
        this.applyMinimalistMode();
    }

    syncShipsSmoothly(players, localPlayer = null) {
        if (this.shipMeshes.size !== players.length) {
            this.spawnShips(players, localPlayer);
            return;
        }

        const localKey = localPlayer ? World3D.getPlayerShipKey(localPlayer) : null;

        const needsRebuild = players.some((p, idx) => {
            const shipKey = World3D.getPlayerShipKey(p, idx);
            const mesh = this.shipMeshes.get(shipKey);
            if (!mesh) return true;
            const isLocal = Boolean(localKey && shipKey === localKey);
            return (
                mesh.userData.playerName !== p.name ||
                mesh.userData.archetypeId !== (p.archetypeId % 5) ||
                mesh.userData.isLocalPlayer !== isLocal
            );
        });

        if (needsRebuild) {
            this.spawnShips(players, localPlayer);
            return;
        }

        players.forEach((p, idx) => {
            const shipKey = World3D.getPlayerShipKey(p, idx);
            const shipMesh = this.shipMeshes.get(shipKey);
            if (!shipMesh) return;
            shipMesh.visible = !p.eliminated;
            if (shipMesh.userData.lastQ !== p.q || shipMesh.userData.lastR !== p.r) {
                shipMesh.userData.lastQ = p.q;
                shipMesh.userData.lastR = p.r;
                const destTile = this.hexMap.get(`${p.q},${p.r}`);
                if (destTile) {
                    this.animateShipAlongPath(p, [destTile], idx, players.length);
                }
            }
        });
    }

    placeShipOnHexImmediate(player, q, r, playerIdx = 0, totalPlayers = 1) {
        const shipKey = World3D.getPlayerShipKey(player, playerIdx);
        const shipMesh = this.shipMeshes.get(shipKey);
        const tile = this.hexMap.get(`${q},${r}`);
        if (!shipMesh || !tile) return;

        shipMesh.userData.lastQ = q;
        shipMesh.userData.lastR = r;
        const dockPos = this.getShipDockPositionOnTile(tile, player, playerIdx, totalPlayers);
        shipMesh.position.copy(dockPos);
        shipMesh.userData.dockBaseY = dockPos.y;
        // At initial match spawn (before first move), orient ship bow toward the open sea (+X East)
        if (!shipMesh.userData.hasMovedYet) {
            shipMesh.rotation.y = Math.PI / 2;
        }
    }

    animateShipAlongPath(player, pathTiles, playerIdx = 0, totalPlayers = 1, onComplete = null) {
        const shipKey = World3D.getPlayerShipKey(player, playerIdx);
        const shipMesh = this.shipMeshes.get(shipKey);
        if (!shipMesh || !pathTiles || pathTiles.length === 0) {
            if (onComplete) onComplete();
            return;
        }
        shipMesh.userData.lastQ = player.q;
        shipMesh.userData.lastR = player.r;

        this.clearPathPreview();

        const waypoints = [shipMesh.position.clone()];
        pathTiles.forEach((t, idx) => {
            const isLast = (idx === pathTiles.length - 1);
            if (isLast) {
                waypoints.push(this.getShipDockPositionOnTile(t, player, playerIdx, totalPlayers));
            } else {
                const hasLandmark = Boolean(t.monumentId || t.isPort || t.resourceType || t.isReef || t.hasNPC);
                waypoints.push(new THREE.Vector3(
                    t.x + (hasLandmark ? 0.42 : 0),
                    t.height + 0.14,
                    t.z + (hasLandmark ? 0.38 : 0)
                ));
            }
        });

        const endPos = waypoints[waypoints.length - 1];
        const useCurve = waypoints.length >= 3 && typeof THREE.CatmullRomCurve3 === "function";
        const curve = useCurve ? new THREE.CatmullRomCurve3(waypoints, false, "centripetal", 0.5) : null;

        // Snappy total duration: ease-in -> steady cruise -> ease-out
        const totalDuration = Math.min(1850, Math.max(360, pathTiles.length * 320));
        const animToken = (shipMesh.userData._animToken || 0) + 1;
        shipMesh.userData._animToken = animToken;
        shipMesh.userData.isMoving = true;

        // Smooth trapezoidal cruise easing (first 20% ease-in, middle 60% steady, last 20% ease-out)
        const cruiseEase = (u) => {
            if (u <= 0) return 0;
            if (u >= 1) return 1;
            const a = 0.20;
            const norm = 1 / (1 - a); // 1.25
            if (u < a) return 0.5 * (u * u / a) * norm;
            if (u > 1 - a) {
                const r = 1 - u;
                return 1 - 0.5 * (r * r / a) * norm;
            }
            return (u - 0.5 * a) * norm;
        };

        const samplePoint = (s) => {
            if (curve) return curve.getPoint(s);
            return new THREE.Vector3().lerpVectors(waypoints[0], endPos, s);
        };

        const sampleTangent = (s) => {
            if (curve) return curve.getTangent(s);
            return new THREE.Vector3(endPos.x - waypoints[0].x, 0, endPos.z - waypoints[0].z);
        };

        window.SFX.playSail();
        const startTime = performance.now();
        let prevTime = startTime;
        let lastWakeTime = startTime;
        let currentYaw = shipMesh.rotation.y;
        let currentBank = 0;

        const step = (now) => {
            if (shipMesh.userData._animToken !== animToken) return;

            const dt = Math.min(0.05, Math.max(0.004, (now - prevTime) / 1000));
            prevTime = now;

            const u = Math.min(1, (now - startTime) / totalDuration);
            const s = cruiseEase(u);

            // Instantaneous speed profile (0 at start/end, ~1.0 at cruise)
            const eps = 0.01;
            const speedNorm = Math.min(1.2, Math.max(0, (cruiseEase(Math.min(1, u + eps)) - cruiseEase(Math.max(0, u - eps))) / (2 * eps)));

            // 1. Position along smooth CatmullRomCurve3
            const pos = samplePoint(s);
            shipMesh.position.set(pos.x, pos.y + Math.sin(u * Math.PI) * 0.05, pos.z);

            // 2. Shortest-angle Yaw lerp along curve tangent + Turn Banking (Roll 8°–12°) + Acceleration Pitch (~4°–6°)
            const tan = sampleTangent(Math.min(0.995, s));
            let yawDiff = 0;
            if (Math.hypot(tan.x, tan.z) > 0.005) {
                const targetYaw = -Math.atan2(tan.z, tan.x);
                yawDiff = ((targetYaw - currentYaw + Math.PI * 3) % (Math.PI * 2)) - Math.PI;
                currentYaw += yawDiff * Math.min(1, dt * 13.0);
                shipMesh.rotation.y = currentYaw;
            }

            // Roll into turn up to ±11° (±0.19 rad), level out on straightaways
            const targetBank = Math.max(-0.20, Math.min(0.20, -yawDiff * 0.65 * speedNorm));
            currentBank += (targetBank - currentBank) * Math.min(1, dt * 10.0);

            shipMesh.userData.moveSpeedNorm = speedNorm;
            shipMesh.userData.turnBankRad = currentBank;
            shipMesh.userData.movePitchRad = 0.088 * speedNorm; // ~5° bow rise while cruising!

            // 3. Emit pooled V-shaped wake foam behind stern while moving
            if (speedNorm > 0.18 && (now - lastWakeTime) > 58) {
                lastWakeTime = now;
                this.spawnWakeParticle(shipMesh.position.x, pos.y, shipMesh.position.z, currentYaw, speedNorm);
            }

            if (u < 1) {
                requestAnimationFrame(step);
            } else {
                // Exact 100% arrival at destination tile center / berth
                shipMesh.position.copy(endPos);
                shipMesh.userData.dockBaseY = endPos.y;
                shipMesh.userData.isMoving = false;
                shipMesh.userData.moveSpeedNorm = 0;
                shipMesh.userData.turnBankRad = 0;
                shipMesh.userData.movePitchRad = 0;
                if (onComplete) onComplete();
            }
        };

        requestAnimationFrame(step);
    }

    createPathDestinationBadgeSprite(meta, isCustomDrawn = false) {
        if (typeof document === "undefined") return null;
        const canvas = document.createElement("canvas");
        const lines = [];
        const steps = meta.steps || 0;
        const apText = meta.isInfiniteMove ? "♾️ 0 AP" : `-${meta.apCost || 0} ⚡AP`;
        lines.push({
            text: `⛵ ${steps} ô • ${apText}`,
            color: "#ffffff",
            font: "900 32px 'Segoe UI', Roboto, sans-serif"
        });
        if ((meta.reefHits || 0) > 0) {
            lines.push({
                text: `⚠️ CHẠM ĐÁ NGẦM (-${meta.reefHits} ❤️)`,
                color: "#ff6b6b",
                font: "900 26px 'Segoe UI', Roboto, sans-serif"
            });
        }
        if (meta.portTaxMode === "blocked0") {
            lines.push({
                text: "⛔ Thiếu 1 Xu thuế",
                color: "#fca5a5",
                font: "900 25px 'Segoe UI', Roboto, sans-serif"
            });
        } else if (meta.portTaxMode === "pay1") {
            lines.push({
                text: "💰 Thuế cảng: 1 Xu",
                color: "#fde047",
                font: "800 25px 'Segoe UI', Roboto, sans-serif"
            });
        }
        if (meta.isLocked) {
            lines.push({
                text: this.isMobileDeviceMode()
                    ? "Kéo Ghim né đá • Bấm ⛵ Đi"
                    : "✅ Bấm lại ô này để đi • Chuột phải: Hủy",
                color: "#86efac",
                font: "900 23px 'Segoe UI', Roboto, sans-serif"
            });
        }

        canvas.width = meta.isLocked ? 620 : 520;
        canvas.height = 76 + (lines.length - 1) * 44;
        const ctx = canvas.getContext("2d");
        if (!ctx) return null;

        const hasDanger = (meta.reefHits || 0) > 0 || meta.portTaxMode === "blocked0";
        const borderHex = hasDanger ? "#ff2e2e" : (isCustomDrawn ? "#4ade80" : "#fde047");

        const x = 14, y = 10, w = canvas.width - 28, h = canvas.height - 20;
        ctx.save();
        ctx.shadowColor = "rgba(0, 0, 0, 0.85)";
        ctx.shadowBlur = 12;
        ctx.beginPath();
        ctx.roundRect(x, y, w, h, 18);
        ctx.fillStyle = "rgba(11, 22, 42, 0.96)";
        ctx.fill();
        ctx.restore();

        ctx.beginPath();
        ctx.roundRect(x, y, w, h, 18);
        ctx.lineWidth = 6;
        ctx.strokeStyle = borderHex;
        ctx.stroke();

        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.shadowColor = "rgba(0, 0, 0, 0.92)";
        ctx.shadowBlur = 5;

        lines.forEach((ln, idx) => {
            const cy = y + 32 + idx * 42;
            ctx.font = ln.font;
            ctx.fillStyle = ln.color;
            ctx.fillText(ln.text, canvas.width / 2, cy, w - 30);
        });

        const texture = new THREE.CanvasTexture(canvas);
        if (typeof ProceduralModels !== "undefined" && ProceduralModels.configureSharpCanvasTexture) {
            ProceduralModels.configureSharpCanvasTexture(texture, false);
        } else {
            texture.needsUpdate = true;
        }
        const spriteMat = new THREE.SpriteMaterial({
            map: texture,
            transparent: true,
            depthTest: false,
            depthWrite: false
        });
        const sprite = new THREE.Sprite(spriteMat);
        const aspect = canvas.width / canvas.height;
        const scaleH = 0.56 + (lines.length - 1) * 0.28;
        sprite.scale.set(scaleH * aspect, scaleH, 1);
        sprite.renderOrder = 998;
        return sprite;
    }

    showPathPreview(pathTiles, isCustomDrawn = false) {
        this.clearPathPreview();
        if (!pathTiles || pathTiles.length === 0) return;

        // Fetch enriched path metadata (start tile, AP cost, reef hits, port tax, valid drag neighbors)
        const meta = (typeof this.getPathPreviewMeta === "function")
            ? this.getPathPreviewMeta(pathTiles, isCustomDrawn)
            : {
                fullPath: pathTiles,
                steps: Math.max(0, pathTiles.length - 1),
                apCost: Math.ceil(Math.max(0, pathTiles.length - 1) / 2),
                isInfiniteMove: false,
                reefHits: pathTiles.slice(1).filter(t => t && t.isReef).length,
                portTaxMode: "none",
                nextNeighbors: []
            };

        const fullPath = (meta && meta.fullPath && meta.fullPath.length > 0) ? meta.fullPath : pathTiles;
        const isOverAp = Boolean(meta && meta.isOverAp);
        const mainColor = isOverAp ? 0xff2e2e : (isCustomDrawn ? 0x4ade80 : 0xfde047);
        const outlineColor = isOverAp ? 0x450a0a : (isCustomDrawn ? 0x052e16 : 0x0f172a);
        const dangerColor = 0xff2e2e;
        const dangerOutline = 0x450a0a;

        const animItems = { chevrons: [], targetOuterRing: null, targetCenterDot: null };
        let chevronCounter = 0;

        const baseY = (tile) => Math.max(tile && typeof tile.height === "number" ? tile.height : 0, 0) + 0.48;

        // 1. Valid next adjacent hex hints while custom dragging
        if (isCustomDrawn && meta && Array.isArray(meta.nextNeighbors) && meta.nextNeighbors.length > 0) {
            meta.nextNeighbors.forEach(nb => {
                const nbColor = nb.isReef ? dangerColor : 0x4ade80;
                const nbGeo = new THREE.RingGeometry(0.84, 0.96, 6);
                nbGeo.rotateX(-Math.PI / 2);
                nbGeo.rotateY(Math.PI / 6);
                const nbMat = new THREE.MeshBasicMaterial({
                    color: nbColor,
                    transparent: true,
                    opacity: nb.isReef ? 0.55 : 0.44,
                    side: THREE.DoubleSide,
                    depthWrite: false
                });
                const nbMesh = new THREE.Mesh(nbGeo, nbMat);
                nbMesh.position.set(nb.x, baseY(nb) - 0.03, nb.z);
                nbMesh.renderOrder = 845;
                this.pathPreviewGroup.add(nbMesh);
            });
        }

        // 2. Connected Wide Ribbon + Dark Contrast Underlay + Directional Chevrons between consecutive hexes
        for (let i = 0; i < fullPath.length - 1; i++) {
            const a = fullPath[i];
            const b = fullPath[i + 1];
            if (!a || !b) continue;

            const isDangerSeg = Boolean(b.isReef);
            const segColor = isDangerSeg ? dangerColor : mainColor;
            const segOutline = isDangerSeg ? dangerOutline : outlineColor;

            const dx = b.x - a.x;
            const dz = b.z - a.z;
            const segLen = Math.hypot(dx, dz);
            if (segLen < 0.05) continue;

            const midX = (a.x + b.x) * 0.5;
            const midZ = (a.z + b.z) * 0.5;
            const segY = Math.max(baseY(a), baseY(b));
            const yaw = Math.atan2(dx, dz);

            // Dark contrast underlay ribbon (visible even in bright Sun / Sunset)
            const underGeo = new THREE.PlaneGeometry(0.62, segLen);
            underGeo.rotateX(-Math.PI / 2);
            const underMat = new THREE.MeshBasicMaterial({
                color: segOutline,
                transparent: true,
                opacity: 0.68,
                side: THREE.DoubleSide,
                depthWrite: false
            });
            const underMesh = new THREE.Mesh(underGeo, underMat);
            underMesh.position.set(midX, segY - 0.02, midZ);
            underMesh.rotation.y = yaw;
            underMesh.renderOrder = 850;
            this.pathPreviewGroup.add(underMesh);

            // Main bright ribbon strip (width 0.44)
            const stripGeo = new THREE.PlaneGeometry(0.44, segLen);
            stripGeo.rotateX(-Math.PI / 2);
            const stripMat = new THREE.MeshBasicMaterial({
                color: segColor,
                transparent: true,
                opacity: 0.92,
                side: THREE.DoubleSide,
                depthWrite: false
            });
            const stripMesh = new THREE.Mesh(stripGeo, stripMat);
            stripMesh.position.set(midX, segY + 0.01, midZ);
            stripMesh.rotation.y = yaw;
            stripMesh.renderOrder = 852;
            this.pathPreviewGroup.add(stripMesh);

            // Directional triangle Chevrons pointing from A -> B
            const chevFractions = [0.34, 0.68];
            chevFractions.forEach(frac => {
                const cx = a.x + dx * frac;
                const cz = a.z + dz * frac;
                // CircleGeometry(r, 3) has a vertex at +X; rotate flat so tip points along +Z before applying yaw
                const chevGeo = new THREE.CircleGeometry(0.24, 3);
                chevGeo.rotateX(-Math.PI / 2);
                chevGeo.rotateY(-Math.PI / 2);
                const chevMat = new THREE.MeshBasicMaterial({
                    color: isDangerSeg ? 0xffe4e6 : 0xffffff,
                    transparent: true,
                    opacity: 0.92,
                    side: THREE.DoubleSide,
                    depthWrite: false
                });
                const chevMesh = new THREE.Mesh(chevGeo, chevMat);
                chevMesh.position.set(cx, segY + 0.04, cz);
                chevMesh.rotation.y = yaw;
                chevMesh.renderOrder = 856;
                this.pathPreviewGroup.add(chevMesh);
                animItems.chevrons.push({ mesh: chevMesh, orderIdx: chevronCounter++ });
            });
        }

        // 3. Intermediate Waypoint Rings & Final 2-Layer Target Reticle
        const lastIdx = fullPath.length - 1;
        fullPath.forEach((t, idx) => {
            if (!t) return;
            const ty = baseY(t);
            const isDangerHex = Boolean(t.isReef) && idx > 0;
            const nodeColor = isDangerHex ? dangerColor : mainColor;
            const nodeOutline = isDangerHex ? dangerOutline : outlineColor;

            if (idx > 0 && idx < lastIdx) {
                // Intermediate hex: dark backing + bright circular ring + center dot
                const backGeo = new THREE.RingGeometry(0.30, 0.62, 20);
                backGeo.rotateX(-Math.PI / 2);
                const backMesh = new THREE.Mesh(
                    backGeo,
                    new THREE.MeshBasicMaterial({ color: nodeOutline, transparent: true, opacity: 0.68, side: THREE.DoubleSide, depthWrite: false })
                );
                backMesh.position.set(t.x, ty - 0.01, t.z);
                backMesh.renderOrder = 858;
                this.pathPreviewGroup.add(backMesh);

                const ringGeo = new THREE.RingGeometry(0.36, 0.56, 20);
                ringGeo.rotateX(-Math.PI / 2);
                const ringMesh = new THREE.Mesh(
                    ringGeo,
                    new THREE.MeshBasicMaterial({ color: nodeColor, transparent: true, opacity: 0.96, side: THREE.DoubleSide, depthWrite: false })
                );
                ringMesh.position.set(t.x, ty + 0.02, t.z);
                ringMesh.renderOrder = 860;
                this.pathPreviewGroup.add(ringMesh);

                const dotGeo = new THREE.CircleGeometry(0.16, 16);
                dotGeo.rotateX(-Math.PI / 2);
                const dotMesh = new THREE.Mesh(
                    dotGeo,
                    new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.96, side: THREE.DoubleSide, depthWrite: false })
                );
                dotMesh.position.set(t.x, ty + 0.03, t.z);
                dotMesh.renderOrder = 862;
                this.pathPreviewGroup.add(dotMesh);
            } else if (idx === lastIdx && (meta.steps > 0 || isCustomDrawn)) {
                // Final Destination Hex: 2-Layer Rotating Target Reticle + Bright Center Dot
                const destDanger = Boolean(t.isReef) || (meta && meta.portTaxMode === "blocked0");
                const reticleColor = destDanger ? dangerColor : mainColor;
                const reticleOutline = destDanger ? dangerOutline : outlineColor;

                const backGeo = new THREE.RingGeometry(0.62, 0.96, 6);
                backGeo.rotateX(-Math.PI / 2);
                const backMesh = new THREE.Mesh(
                    backGeo,
                    new THREE.MeshBasicMaterial({ color: reticleOutline, transparent: true, opacity: 0.72, side: THREE.DoubleSide, depthWrite: false })
                );
                backMesh.position.set(t.x, ty, t.z);
                backMesh.renderOrder = 864;
                this.pathPreviewGroup.add(backMesh);

                const outerGeo = new THREE.RingGeometry(0.68, 0.90, 6);
                outerGeo.rotateX(-Math.PI / 2);
                const outerMesh = new THREE.Mesh(
                    outerGeo,
                    new THREE.MeshBasicMaterial({ color: reticleColor, transparent: true, opacity: 0.98, side: THREE.DoubleSide, depthWrite: false })
                );
                outerMesh.position.set(t.x, ty + 0.03, t.z);
                outerMesh.renderOrder = 868;
                this.pathPreviewGroup.add(outerMesh);
                animItems.targetOuterRing = outerMesh;

                const innerDotGeo = new THREE.CircleGeometry(0.24, 18);
                innerDotGeo.rotateX(-Math.PI / 2);
                const innerDotMesh = new THREE.Mesh(
                    innerDotGeo,
                    new THREE.MeshBasicMaterial({ color: destDanger ? 0xffe4e6 : 0xffffff, transparent: true, opacity: 0.98, side: THREE.DoubleSide, depthWrite: false })
                );
                innerDotMesh.position.set(t.x, ty + 0.04, t.z);
                innerDotMesh.renderOrder = 870;
                this.pathPreviewGroup.add(innerDotMesh);
                animItems.targetCenterDot = innerDotMesh;

                // Mobile Web Step 2: Rõ nét Ghim đích 3D nổi bật để ngón tay dễ chạm & kéo né đá ngầm
                if (this.isMobileDeviceMode()) {
                    const pinColor = (destDanger || isOverAp) ? 0xef4444 : 0xfacc15;
                    const pinStemGeo = new THREE.CylinderGeometry(0.08, 0.04, 1.35, 10);
                    const pinStemMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.95 });
                    const pinStem = new THREE.Mesh(pinStemGeo, pinStemMat);
                    pinStem.position.set(t.x, ty + 0.68, t.z);
                    pinStem.renderOrder = 874;
                    this.pathPreviewGroup.add(pinStem);

                    const pinHeadGeo = new THREE.SphereGeometry(0.42, 16, 14);
                    const pinHeadMat = new THREE.MeshBasicMaterial({ color: pinColor });
                    const pinHead = new THREE.Mesh(pinHeadGeo, pinHeadMat);
                    pinHead.position.set(t.x, ty + 1.48, t.z);
                    pinHead.renderOrder = 876;
                    this.pathPreviewGroup.add(pinHead);

                    const pinHaloGeo = new THREE.RingGeometry(0.95, 1.24, 24);
                    pinHaloGeo.rotateX(-Math.PI / 2);
                    const pinHaloMat = new THREE.MeshBasicMaterial({
                        color: pinColor,
                        transparent: true,
                        opacity: 0.52,
                        side: THREE.DoubleSide,
                        depthWrite: false
                    });
                    const pinHalo = new THREE.Mesh(pinHaloGeo, pinHaloMat);
                    pinHalo.position.set(t.x, ty + 0.05, t.z);
                    pinHalo.renderOrder = 872;
                    this.pathPreviewGroup.add(pinHalo);
                }

                // Floating Sprite Badge above destination hex (Steps + AP + Reef/Tax warnings)
                if (meta && meta.steps > 0) {
                    const badge = this.createPathDestinationBadgeSprite(meta, isCustomDrawn);
                    if (badge) {
                        badge.position.set(t.x, ty + (this.isMobileDeviceMode() ? 2.35 : 1.55), t.z);
                        this.pathPreviewGroup.add(badge);
                    }
                }
            }
        });

        this.pathPreviewAnimItems = animItems;
    }

    clearPathPreview() {
        while (this.pathPreviewGroup.children.length > 0) {
            const child = this.pathPreviewGroup.children[0];
            this.pathPreviewGroup.remove(child);
            if (child.geometry && typeof child.geometry.dispose === "function") {
                child.geometry.dispose();
            }
            if (child.material) {
                if (child.material.map && typeof child.material.map.dispose === "function") {
                    child.material.map.dispose();
                }
                if (typeof child.material.dispose === "function") {
                    child.material.dispose();
                }
            }
        }
        this.pathPreviewAnimItems = null;
    }

    // (spawnWakeParticle is now object-pooled above in initWakePool)

    triggerBurstAnimation(q, r, colorHex = 0xfbbf24, count = 20) {
        const tile = this.hexMap.get(`${q},${r}`);
        if (!tile) return;

        for (let i = 0; i < count; i++) {
            const geo = new THREE.OctahedronGeometry(0.16, 0);
            const mat = new THREE.MeshBasicMaterial({
                color: colorHex,
                transparent: true,
                opacity: 1
            });
            const mesh = new THREE.Mesh(geo, mat);
            mesh.position.set(tile.x, tile.height + 0.6, tile.z);
            this.effectsGroup.add(mesh);

            const angle = (i / count) * Math.PI * 2 + Math.random() * 0.4;
            const speed = 1.6 + Math.random() * 2.2;
            this.floatingEffects.push({
                mesh,
                type: "burst",
                vx: Math.cos(angle) * speed,
                vy: 2.5 + Math.random() * 2.2,
                vz: Math.sin(angle) * speed,
                birth: performance.now(),
                life: 920
            });
        }
    }

    setTutorialMapVisibility(allowedGroups = []) {
        this.tutorialMapVisibilityActive = true;
        const allow = new Set(["playerName"]);
        if (Array.isArray(allowedGroups)) {
            allowedGroups.forEach(g => { if (g) allow.add(String(g)); });
        }
        this.tutorialAllowedLabelGroups = allow;

        const kindToGroup = {
            ship: "playerName",
            port: "ports",
            monument: "monuments",
            region: "regions",
            storm_mine: "regions"
        };
        if (this.htmlLabels) {
            this.htmlLabels.forEach(entry => {
                if (!entry || !entry.el) return;
                const grp = kindToGroup[entry.kind] || "regions";
                if (!allow.has(grp)) {
                    entry.el.style.display = "none";
                    entry.hidden = true;
                } else {
                    entry.hidden = false;
                }
            });
        }
        if (Array.isArray(this.hexTiles)) {
            this.hexTiles.forEach(tile => {
                if (!tile) return;
                if (tile.resourceType && tile.labelSprite) {
                    tile.labelSprite.visible = allow.has("mines");
                } else if (tile.hasNPC && tile.labelSprite) {
                    tile.labelSprite.visible = allow.has("fdi");
                } else if (tile.isPort) {
                    if (tile.labelSprite) tile.labelSprite.visible = allow.has("ports");
                    if (tile.iconSprite) tile.iconSprite.visible = allow.has("ports");
                } else if (tile.monumentId) {
                    if (tile.labelSprite) tile.labelSprite.visible = allow.has("monuments");
                    if (tile.iconSprite) tile.iconSprite.visible = allow.has("monuments");
                }
            });
        }
    }

    clearTutorialMapVisibility() {
        this.tutorialMapVisibilityActive = false;
        this.tutorialAllowedLabelGroups = null;
        if (this.htmlLabels) {
            this.htmlLabels.forEach(entry => {
                if (!entry || !entry.el) return;
                entry.hidden = false;
            });
        }
        if (Array.isArray(this.hexTiles)) {
            this.hexTiles.forEach(tile => {
                if (!tile) return;
                if (tile.labelSprite) tile.labelSprite.visible = true;
                if (tile.iconSprite) tile.iconSprite.visible = true;
            });
        }
    }

    setRegionLabelsVisibility(mode = "all") {
        const valid = (mode === "none" || mode === "north-only" || mode === "all") ? mode : "all";
        this.regionLabelsVisibilityMode = valid;
        if (this.htmlLabels) {
            this.htmlLabels.forEach(entry => {
                if (!entry || entry.kind !== "region" || !entry.el) return;
                const hideReg = (valid === "none") || (valid === "north-only" && entry.id !== "reg_0");
                if (hideReg) {
                    entry.el.style.display = "none";
                    entry.hidden = true;
                } else {
                    entry.hidden = false;
                }
            });
        }
    }

    focusCameraOnHex(q, r, zoomDistance = null) {
        const tile = this.hexMap.get(`${q},${r}`);
        if (!tile) return;
        const startTarget = this.controls.target.clone();
        const endTarget = new THREE.Vector3(tile.x, 0, tile.z);
        const startOffset = this.camera.position.clone().sub(startTarget);
        let endOffset = startOffset.clone();
        if (zoomDistance && Number(zoomDistance) > 5 && endOffset.length() > 0.01) {
            endOffset.setLength(Number(zoomDistance));
        }
        const curOffset = new THREE.Vector3();
        const startTime = performance.now();
        const duration = 560;

        const animateCam = (now) => {
            const t = Math.min(1, (now - startTime) / duration);
            const ease = 1 - Math.pow(1 - t, 3);
            this.controls.target.lerpVectors(startTarget, endTarget, ease);
            curOffset.lerpVectors(startOffset, endOffset, ease);
            this.camera.position.copy(this.controls.target).add(curOffset);
            if (t < 1) requestAnimationFrame(animateCam);
        };
        requestAnimationFrame(animateCam);
    }

    isMobileDeviceMode() {
        return typeof document !== "undefined" && document.body && document.body.dataset.deviceMode === "mobile";
    }

    applyDeviceControlMode(mode) {
        if (!this.controls) return;
        const isMob = mode === "mobile";
        if (isMob) {
            this.controls.enablePan = true;
            this.controls.enableRotate = false;
            this.controls.screenSpacePanning = false;
            this.controls.panSpeed = 1.15;
            if (typeof THREE !== "undefined" && THREE.TOUCH) {
                this.controls.touches = {
                    ONE: THREE.TOUCH.PAN,
                    TWO: THREE.TOUCH.DOLLY_PAN
                };
            }
        } else {
            this.isDraggingMobilePin = false;
            this.mobilePinTile = null;
            this.controls.enabled = true;
            this.controls.enablePan = false;
            this.controls.enableRotate = true;
            if (typeof THREE !== "undefined" && THREE.TOUCH) {
                this.controls.touches = {
                    ONE: THREE.TOUCH.ROTATE,
                    TWO: THREE.TOUCH.DOLLY_PAN
                };
            }
        }
        if (typeof this.controls.update === "function") {
            this.controls.update();
        }
    }

    resetCompassNorthSouth() {
        if (!this.controls || !this.camera) return;
        const startTarget = this.controls.target.clone();
        const startOffset = this.camera.position.clone().sub(startTarget);
        const curDist = Math.max(this.controls.minDistance || 14, Math.min(this.controls.maxDistance || 225, startOffset.length() || 105));
        // Góc chuẩn Bắc–Nam nhìn trọn dải đất chữ S (khớp tỷ lệ camera mặc định 12, 84, 66)
        const stdDir = new THREE.Vector3(12, 84, 66).normalize();
        const endOffset = stdDir.multiplyScalar(curDist);
        const curOffset = new THREE.Vector3();
        const startTime = performance.now();
        const duration = 420;

        const animateReset = (now) => {
            const t = Math.min(1, (now - startTime) / duration);
            const ease = 1 - Math.pow(1 - t, 3);
            curOffset.lerpVectors(startOffset, endOffset, ease);
            this.camera.position.copy(this.controls.target).add(curOffset);
            if (typeof this.controls.update === "function") this.controls.update();
            if (t < 1) requestAnimationFrame(animateReset);
        };
        requestAnimationFrame(animateReset);
    }

    getScreenPosOfTile(tile) {
        if (!tile || !this.camera || !this.renderer || !this.renderer.domElement) return null;
        const rect = this.renderer.domElement.getBoundingClientRect();
        if (!rect || rect.width <= 0 || rect.height <= 0) return null;
        const ty = Math.max(typeof tile.height === "number" ? tile.height : 0, 0) + 0.95;
        const v = new THREE.Vector3(tile.x, ty, tile.z);
        v.project(this.camera);
        if (v.z > 1) return null;
        return {
            x: rect.left + (v.x * 0.5 + 0.5) * rect.width,
            y: rect.top + (-v.y * 0.5 + 0.5) * rect.height
        };
    }

    updateReachableHighlights(reachablePathsMap, activeHexKey) {
        this.reachablePaths = reachablePathsMap;
        this.activeHexKey = activeHexKey;
        this.hexTiles.forEach(tile => {
            if (!tile.highlightRing) return;
            if (this.hoveredHex === tile) {
                const key = `${tile.q},${tile.r}`;
                if (this.reachablePaths && this.reachablePaths.has(key)) {
                    tile.highlightRing.material.color.setHex(0x22c55e);
                    tile.highlightRing.material.opacity = 0.85;
                } else {
                    tile.highlightRing.material.opacity = 0.0;
                }
            } else {
                tile.highlightRing.material.opacity = 0.0;
            }
        });
    }

    getSharedStormMineAssets() {
        if (this._stormMineAssets) return this._stormMineAssets;
        const outerRingGeo = new THREE.RingGeometry(1.26, 1.54, 24);
        outerRingGeo.rotateX(-Math.PI / 2);
        const innerRingGeo = new THREE.RingGeometry(1.06, 1.25, 24);
        innerRingGeo.rotateX(-Math.PI / 2);
        const cloudPuffGeo = (typeof THREE.DodecahedronGeometry !== "undefined")
            ? new THREE.DodecahedronGeometry(0.32, 0)
            : new THREE.SphereGeometry(0.32, 6, 6);

        const outerRingMat = new THREE.MeshBasicMaterial({
            color: 0xe11d48,
            transparent: true,
            opacity: 0.78,
            side: THREE.DoubleSide,
            depthWrite: false
        });
        const innerRingMat = new THREE.MeshBasicMaterial({
            color: 0x9333ea,
            transparent: true,
            opacity: 0.62,
            side: THREE.DoubleSide,
            depthWrite: false
        });
        const cloudMat = new THREE.MeshLambertMaterial({
            color: 0x1e293b,
            emissive: 0x3b0764,
            emissiveIntensity: 0.35,
            flatShading: true
        });
        this._stormMineAssets = { outerRingGeo, innerRingGeo, cloudPuffGeo, outerRingMat, innerRingMat, cloudMat };
        return this._stormMineAssets;
    }

    getSharedMineFlagAssets() {
        if (this._mineFlagAssets) return this._mineFlagAssets;
        const poleGeo = new THREE.CylinderGeometry(0.032, 0.044, 1.42, 6);
        const finialGeo = new THREE.ConeGeometry(0.062, 0.13, 5);
        const clothGeo = new THREE.ConeGeometry(0.24, 0.62, 3);
        const poleMat = new THREE.MeshLambertMaterial({ color: 0x6b4423, flatShading: true });
        const finialMat = new THREE.MeshLambertMaterial({ color: 0xd9a441, flatShading: true });
        this._mineFlagAssets = { poleGeo, finialGeo, clothGeo, poleMat, finialMat };
        return this._mineFlagAssets;
    }

    updateMineFlagVisual(tile, ownerPlayer) {
        if (!tile || !tile.resourceType || !tile.group) return;
        if (!ownerPlayer) {
            tile.mineOwnerId = null;
            if (tile.mineFlagGroup) {
                tile.mineFlagGroup.visible = false;
            }
            return;
        }

        tile.mineOwnerId = ownerPlayer.id;
        const teamColor = ownerPlayer.color || "#eab308";

        if (!tile.mineFlagGroup) {
            const assets = this.getSharedMineFlagAssets();
            const flagGroup = new THREE.Group();
            flagGroup.position.set(this.hexRadius * 0.46, tile.height - 0.04, -this.hexRadius * 0.34);

            const pole = new THREE.Mesh(assets.poleGeo, assets.poleMat);
            pole.position.y = 0.71;
            pole.castShadow = false;
            flagGroup.add(pole);

            const finial = new THREE.Mesh(assets.finialGeo, assets.finialMat);
            finial.position.y = 1.46;
            finial.castShadow = false;
            flagGroup.add(finial);

            const flagPivot = new THREE.Group();
            flagPivot.position.set(0, 1.22, 0);

            const clothMat = new THREE.MeshLambertMaterial({
                color: teamColor,
                flatShading: true,
                side: THREE.DoubleSide
            });
            const cloth = new THREE.Mesh(assets.clothGeo, clothMat);
            cloth.rotation.z = -Math.PI / 2;
            cloth.scale.set(0.18, 1.0, 1.0);
            cloth.position.x = 0.31;
            cloth.castShadow = false;
            flagPivot.add(cloth);

            flagGroup.add(flagPivot);
            flagGroup.userData = {
                flagPivot,
                clothMat,
                ownerColor: teamColor,
                phase: (tile.q * 0.73 + tile.r * 1.17)
            };
            tile.group.add(flagGroup);
            tile.mineFlagGroup = flagGroup;
        } else {
            tile.mineFlagGroup.visible = true;
            const ud = tile.mineFlagGroup.userData;
            if (ud && ud.clothMat && ud.ownerColor !== teamColor) {
                if (ud.clothMat.color && typeof ud.clothMat.color.set === "function") {
                    ud.clothMat.color.set(teamColor);
                }
                ud.ownerColor = teamColor;
            }
        }
    }

    cancelTutorialCameraAnim() {
        this._tutCamAnimId = (this._tutCamAnimId || 0) + 1;
        if (this._tutCamPhase2Timer) {
            clearTimeout(this._tutCamPhase2Timer);
            this._tutCamPhase2Timer = null;
        }
    }

    zoomFocusTutorialTarget(targetHex, shipHex = null) {
        if (!targetHex || !this.controls || !this.camera) return;
        const tTile = this.hexMap.get(`${targetHex.q},${targetHex.r}`);
        if (!tTile) return;

        this.cancelTutorialCameraAnim();
        const animToken = this._tutCamAnimId;

        // Hủy mượt nếu người chơi tự xoay/zoom tay giữa chừng
        if (!this._tutCamManualHooked && typeof this.controls.addEventListener === "function") {
            this._tutCamManualHooked = true;
            this.controls.addEventListener("start", () => {
                this.cancelTutorialCameraAnim();
            });
        }

        const easeInOutCubic = (t) => t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

        const animateTo = (endX, endZ, targetDist, durationMs, onDone) => {
            const startTarget = this.controls.target.clone();
            const endTarget = new THREE.Vector3(endX, 0, endZ);
            const startOffset = this.camera.position.clone().sub(startTarget);
            const endOffset = startOffset.clone();
            if (targetDist > 5 && endOffset.length() > 0.01) {
                endOffset.setLength(targetDist);
            }
            const curOffset = new THREE.Vector3();
            const startTime = performance.now();

            const step = (now) => {
                if (this._tutCamAnimId !== animToken) return;
                const t = Math.min(1, (now - startTime) / durationMs);
                const ease = easeInOutCubic(t);
                this.controls.target.lerpVectors(startTarget, endTarget, ease);
                curOffset.lerpVectors(startOffset, endOffset, ease);
                this.camera.position.copy(this.controls.target).add(curOffset);
                if (t < 1) {
                    requestAnimationFrame(step);
                } else if (typeof onDone === "function") {
                    onDone();
                }
            };
            requestAnimationFrame(step);
        };

        // Pha 1 (~0.65s): Zoom cận trực diện vào targetHex để thấy rõ ô mục tiêu
        animateTo(tTile.x, tTile.z, 22, 650, () => {
            if (this._tutCamAnimId !== animToken || !shipHex) return;
            const sTile = this.hexMap.get(`${shipHex.q},${shipHex.r}`);
            if (!sTile) return;
            // Pha 2 (sau ~0.75s): Lùi nhẹ về trung điểm đủ nhìn rõ cả tàu lẫn ô mục tiêu
            this._tutCamPhase2Timer = setTimeout(() => {
                if (this._tutCamAnimId !== animToken) return;
                const midX = (tTile.x + sTile.x) * 0.5;
                const midZ = (tTile.z + sTile.z) * 0.5;
                const sep = Math.hypot(tTile.x - sTile.x, tTile.z - sTile.z);
                const frameDist = Math.max(28, Math.min(44, 24 + sep * 1.45));
                animateTo(midX, midZ, frameDist, 620, null);
            }, 750);
        });
    }

    clearTutorialBeacon() {
        if (this.tutorialBeaconGroup && this.scene) {
            this.scene.remove(this.tutorialBeaconGroup);
        }
        this.tutorialBeaconGroup = null;
        if (this.htmlLabels && this.htmlLabels.has("tut_beacon_badge")) {
            const ent = this.htmlLabels.get("tut_beacon_badge");
            if (ent && ent.el && ent.el.parentNode) ent.el.parentNode.removeChild(ent.el);
            this.htmlLabels.delete("tut_beacon_badge");
        }
    }

    setTutorialBeacon(q, r, badgeText = "👇 BẤM VÀO ĐÂY") {
        if (!this.scene || typeof THREE === "undefined") return false;
        const tile = this.getTile ? this.getTile(q, r) : this.hexMap.get(`${q},${r}`);
        if (!tile) {
            this.clearTutorialBeacon();
            return false;
        }
        this.clearTutorialBeacon();

        const beacon = new THREE.Group();
        const surfaceY = (tile.height || 0.22) + 0.08;
        beacon.position.set(tile.x, surfaceY, tile.z);

        // 1. Vòng sáng kép dưới chân ô lục giác (KHÔNG dùng PointLight, 60 FPS)
        const baseRingGeo = new THREE.RingGeometry(this.hexRadius * 0.72, this.hexRadius * 0.94, 32);
        const pulseRingGeo = new THREE.RingGeometry(this.hexRadius * 0.76, this.hexRadius * 0.98, 32);
        const baseRingMat = new THREE.MeshBasicMaterial({
            color: 0xfacc15,
            transparent: true,
            opacity: 0.92,
            depthWrite: false,
            side: THREE.DoubleSide
        });
        const pulseRingMat = new THREE.MeshBasicMaterial({
            color: 0xfef08a,
            transparent: true,
            opacity: 0.85,
            depthWrite: false,
            side: THREE.DoubleSide
        });
        const innerRing = new THREE.Mesh(baseRingGeo, baseRingMat);
        innerRing.rotation.x = -Math.PI / 2;
        innerRing.castShadow = false;
        innerRing.renderOrder = 32;

        const outerRing = new THREE.Mesh(pulseRingGeo, pulseRingMat);
        outerRing.rotation.x = -Math.PI / 2;
        outerRing.position.y = 0.02;
        outerRing.castShadow = false;
        outerRing.renderOrder = 33;

        // 2. Trụ ánh sáng bán trong suốt vươn cao khỏi ô mục tiêu
        const pillarGeo = new THREE.CylinderGeometry(0.46, 0.64, 4.4, 16, 1, true);
        const pillarMat = new THREE.MeshBasicMaterial({
            color: 0xfde047,
            transparent: true,
            opacity: 0.24,
            depthWrite: false,
            side: THREE.DoubleSide
        });
        const pillarMesh = new THREE.Mesh(pillarGeo, pillarMat);
        pillarMesh.position.y = 2.2;
        pillarMesh.castShadow = false;
        pillarMesh.renderOrder = 31;

        // 3. Mũi tên 3D bản to, sắc nét (gấp ~2 lần bản cũ, chỉ thẳng xuống tâm ô)
        const arrowGroup = new THREE.Group();
        const baseArrowY = 4.45;
        arrowGroup.position.y = baseArrowY;

        const arrowHeadMat = new THREE.MeshLambertMaterial({
            color: 0xf59e0b,
            emissive: 0xfde047,
            emissiveIntensity: 0.58,
            flatShading: true
        });
        const arrowShaftMat = new THREE.MeshLambertMaterial({
            color: 0xfde047,
            emissive: 0xfacc15,
            emissiveIntensity: 0.45,
            flatShading: true
        });
        const headCone = new THREE.Mesh(new THREE.ConeGeometry(0.76, 1.28, 4), arrowHeadMat);
        headCone.rotation.x = Math.PI;
        headCone.position.y = -0.35;
        headCone.castShadow = false;

        const shaftCyl = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 1.15, 8), arrowShaftMat);
        shaftCyl.position.y = 0.78;
        shaftCyl.castShadow = false;

        arrowGroup.add(headCone, shaftCyl);
        beacon.add(innerRing, outerRing, pillarMesh, arrowGroup);
        beacon.userData = { innerRing, outerRing, pulseRingMat, pillarMesh, arrowGroup, baseArrowY, q, r };

        this.scene.add(beacon);
        this.tutorialBeaconGroup = beacon;

        // 4. Nhãn chữ nổi ngắn bám đỉnh mũi tên
        if (badgeText && typeof this.registerHtmlLabel === "function") {
            this.registerHtmlLabel(
                "tut_beacon_badge",
                "tut_beacon",
                "tut-beacon-badge",
                `<span>${badgeText}</span>`,
                new THREE.Vector3(tile.x, surfaceY + 6.35, tile.z)
            );
        }
        return true;
    }

    updateResourceVisuals() {
        const nowMs = (typeof performance !== "undefined" ? performance.now() : Date.now());
        const canTintColor = (typeof THREE !== "undefined" && typeof THREE.Color === "function");
        const tempColor = canTintColor ? new THREE.Color() : null;
        const hsl = { h: 0, s: 0, l: 0 };

        this.hexTiles.forEach(tile => {
            if (tile.resourceType && tile.propModel) {
                const depleted = tile.resourceCooldown > 0;
                const wasDepleted = Boolean(tile._wasResourceDepleted);
                if (wasDepleted && !depleted) {
                    // Hiệu ứng nảy scale mượt nhẹ (~0.35s) khi mỏ hồi đầy trở lại
                    tile.resourceRecoverBounceStart = nowMs;
                } else if (depleted) {
                    tile.resourceRecoverBounceStart = 0;
                }
                tile._wasResourceDepleted = depleted;

                tile.propModel.position.y = (tile.height - 0.1) - (depleted ? 0.10 : 0);

                // Ẩn vòng phát sáng sát đất khi đang hồi, bật lại khi Sẵn Sàng
                const readyRing = tile.readyGlowRing || (tile.propModel.userData && tile.propModel.userData.readyGlowRing);
                if (readyRing) {
                    readyRing.visible = !depleted;
                }

                // Làm tối & giảm độ bão hòa màu khi đang hồi; khôi phục màu tươi sáng khi Sẵn Sàng
                if (tile.propMeshes && tile.propMeshes.length > 0) {
                    for (let i = 0; i < tile.propMeshes.length; i++) {
                        const pm = tile.propMeshes[i];
                        if (pm.userData && pm.userData.isReadyGlowRing) continue;
                        const mat = pm.material;
                        if (!mat || !mat.userData) continue;
                        if (mat.color && typeof mat.color.setHex === "function" && mat.userData.baseColorHex !== undefined) {
                            if (depleted && tempColor && typeof tempColor.getHSL === "function") {
                                tempColor.setHex(mat.userData.baseColorHex);
                                tempColor.getHSL(hsl);
                                tempColor.setHSL(hsl.h, hsl.s * 0.36, hsl.l * 0.46);
                                mat.color.copy(tempColor);
                            } else {
                                mat.color.setHex(mat.userData.baseColorHex);
                            }
                        }
                        if (mat.emissive && typeof mat.emissive.setHex === "function" && mat.userData.baseEmissiveHex !== undefined) {
                            if (depleted) {
                                mat.emissive.setHex(0x000000);
                                mat.emissiveIntensity = 0;
                            } else {
                                mat.emissive.setHex(mat.userData.baseEmissiveHex);
                                mat.emissiveIntensity = mat.userData.baseEmissiveIntensity || 0;
                            }
                        }
                    }
                }

                const stormLabelId = `storm_mine_${tile.q}_${tile.r}`;
                // Mục 4B: Lightweight 3D Red-Purple Warning Ring + Spinning Dark Storm Cloud + Always-Visible 2D HTML Badge
                if (tile.stormRestricted) {
                    if (!tile.stormRestrictGroup) {
                        const assets = this.getSharedStormMineAssets();
                        const restrictGroup = new THREE.Group();
                        restrictGroup.position.y = tile.height + 0.06;

                        const outerRing = new THREE.Mesh(assets.outerRingGeo, assets.outerRingMat);
                        outerRing.renderOrder = 40;
                        const innerRing = new THREE.Mesh(assets.innerRingGeo, assets.innerRingMat);
                        innerRing.position.y = 0.02;
                        innerRing.renderOrder = 41;
                        restrictGroup.add(outerRing, innerRing);

                        const cloudCluster = new THREE.Group();
                        cloudCluster.position.y = 1.92;
                        const puffOffsets = [
                            [0, 0.14, 0, 1.15],
                            [-0.36, 0.0, 0.14, 0.85],
                            [0.34, -0.02, -0.12, 0.90]
                        ];
                        puffOffsets.forEach(([px, py, pz, sc]) => {
                            const puff = new THREE.Mesh(assets.cloudPuffGeo, assets.cloudMat);
                            puff.position.set(px, py, pz);
                            puff.scale.set(sc * 1.25, sc * 0.72, sc);
                            puff.castShadow = false;
                            cloudCluster.add(puff);
                        });
                        restrictGroup.add(cloudCluster);
                        restrictGroup.userData = { outerRing, innerRing, cloudCluster };

                        tile.group.add(restrictGroup);
                        tile.stormRestrictGroup = restrictGroup;
                    }
                    // Always-visible 2D HTML warning badge on #map-labels-layer
                    this.registerHtmlLabel(
                        stormLabelId,
                        "storm_mine",
                        "map-lbl-storm-mine",
                        "⛈️ PHONG TỎA",
                        new THREE.Vector3(tile.x, (tile.height || 0.22) + 2.85, tile.z)
                    );
                } else {
                    if (tile.stormRestrictGroup) {
                        tile.group.remove(tile.stormRestrictGroup);
                        tile.stormRestrictGroup = null;
                    }
                    if (this.htmlLabels && this.htmlLabels.has(stormLabelId)) {
                        const ent = this.htmlLabels.get(stormLabelId);
                        if (ent && ent.el && ent.el.parentNode) ent.el.parentNode.removeChild(ent.el);
                        this.htmlLabels.delete(stormLabelId);
                    }
                }
            }
        });
    }

    updateMonumentVisuals(earlyLockActive = false, conquerorsMap = {}) {
        const tierRimPalette = {
            1: { col: 0x34d399, em: 0x059669 },
            2: { col: 0xfde047, em: 0xd97706 },
            3: { col: 0xfb923c, em: 0xdc2626 }
        };

        this.hexTiles.forEach(tile => {
            if (!tile.monumentId) return;
            const tier = tile.monumentTier || 1;
            const conqueror = (conquerorsMap && conquerorsMap[tile.monumentId]) || tile.monumentConqueror || null;

            let mode = "active";
            let conquerorName = "";
            let conquerorColor = "";
            if (conqueror && conqueror.name) {
                mode = "conquered";
                conquerorName = conqueror.name;
                conquerorColor = conqueror.color || "#34d399";
            } else if (earlyLockActive && tier >= 2) {
                mode = "early_locked";
            }

            const cacheKey = `${mode}|${tier}|${conquerorName}|${conquerorColor}`;
            if (tile.monumentVisualKey === cacheKey) return;
            tile.monumentVisualKey = cacheKey;

            // 1. Toggle Light Column & Ground Halo visibility by state
            if (tile.monumentGlowGroup && tile.monumentGlowGroup.userData) {
                const gd = tile.monumentGlowGroup.userData;
                const hideGlow = (mode !== "active");
                gd.hiddenByState = hideGlow;
                if (gd.beaconMesh) gd.beaconMesh.visible = !hideGlow;
                if (gd.outerHalo) gd.outerHalo.visible = !hideGlow;
            }

            // 2. Update Base Emissive Rim color (conqueror ship color / steel gray / tier color)
            if (tile.poiEmissiveRim && tile.poiEmissiveRim.material) {
                if (mode === "conquered") {
                    const cHex = new THREE.Color(conquerorColor);
                    tile.poiEmissiveRim.material.color.copy(cHex);
                    if (tile.poiEmissiveRim.material.emissive) tile.poiEmissiveRim.material.emissive.copy(cHex);
                } else if (mode === "early_locked") {
                    tile.poiEmissiveRim.material.color.setHex(0x64748b);
                    if (tile.poiEmissiveRim.material.emissive) tile.poiEmissiveRim.material.emissive.setHex(0x334155);
                } else {
                    const pal = tierRimPalette[tier] || tierRimPalette[1];
                    tile.poiEmissiveRim.material.color.setHex(pal.col);
                    if (tile.poiEmissiveRim.material.emissive) tile.poiEmissiveRim.material.emissive.setHex(pal.em);
                }
            }

            // 3. Update crisp 2D HTML Monument Label
            this.setMonumentHtmlLabel(tile, { mode, conquerorName, conquerorColor });
        });
    }

    updatePortOwnershipVisuals(portStatesMap = {}) {
        this.hexTiles.forEach(tile => {
            if (!tile.isPort) return;
            const st = portStatesMap[tile.regionId] || { mode: "free", ownerName: "", ownerColor: "#38bdf8", needsCoinWarning: false };
            const mode = st.mode || "free";
            const ownerName = st.ownerName || "";
            const ownerColor = st.ownerColor || "#38bdf8";
            const needsWarn = st.needsCoinWarning ? "1" : "0";
            const cacheKey = `${mode}|${ownerName}|${ownerColor}|${needsWarn}`;
            if (tile.portVisualKey === cacheKey) return;
            tile.portVisualKey = cacheKey;

            // 1. Sea Halo Ring, Gold Outer Accent & Vertical Lighthouse Beam
            if (tile.portGlowGroup && tile.portGlowGroup.userData) {
                const pg = tile.portGlowGroup.userData;
                pg.mode = mode;
                if (mode === "mine") {
                    pg.baseOpacity = 0.21;
                    if (pg.seaHalo && pg.seaHalo.material) pg.seaHalo.material.color.setHex(0x22c55e);
                    if (pg.goldOuterHalo) pg.goldOuterHalo.visible = true;
                    if (pg.beaconMesh && pg.beaconMesh.material) pg.beaconMesh.material.color.setHex(0x22c55e);
                } else if (mode === "free") {
                    pg.baseOpacity = 0.15;
                    if (pg.seaHalo && pg.seaHalo.material) pg.seaHalo.material.color.setHex(0x38bdf8);
                    if (pg.goldOuterHalo) pg.goldOuterHalo.visible = false;
                    if (pg.beaconMesh && pg.beaconMesh.material) pg.beaconMesh.material.color.setHex(0x38bdf8);
                } else {
                    pg.baseOpacity = 0.16;
                    const c = new THREE.Color(st.needsCoinWarning ? "#ef4444" : ownerColor);
                    if (pg.seaHalo && pg.seaHalo.material) pg.seaHalo.material.color.copy(c);
                    if (pg.goldOuterHalo) pg.goldOuterHalo.visible = false;
                    if (pg.beaconMesh && pg.beaconMesh.material) pg.beaconMesh.material.color.copy(c);
                }
            }

            // 2. Base Emissive Rim Color
            if (tile.poiEmissiveRim && tile.poiEmissiveRim.material) {
                if (mode === "mine") {
                    tile.poiEmissiveRim.material.color.setHex(0x22c55e);
                    if (tile.poiEmissiveRim.material.emissive) tile.poiEmissiveRim.material.emissive.setHex(0x16a34a);
                } else if (mode === "free") {
                    tile.poiEmissiveRim.material.color.setHex(0x38bdf8);
                    if (tile.poiEmissiveRim.material.emissive) tile.poiEmissiveRim.material.emissive.setHex(0x0284c7);
                } else {
                    const c = new THREE.Color(st.needsCoinWarning ? "#ef4444" : ownerColor);
                    tile.poiEmissiveRim.material.color.copy(c);
                    if (tile.poiEmissiveRim.material.emissive) tile.poiEmissiveRim.material.emissive.copy(c);
                }
            }

            // 3. Harbor Flagpole Flag Color (Mine = own ship color, Free = white & blue, Other = owner ship color)
            if (tile.propModel && tile.propModel.userData && tile.propModel.userData.ownerFlagMat) {
                const ud = tile.propModel.userData;
                if (mode === "free") {
                    ud.ownerFlagMat.color.setHex(0xffffff);
                    if (ud.ownerFlagMat.emissive) ud.ownerFlagMat.emissive.setHex(0x38bdf8);
                    if (ud.ownerFlagAccentMat) {
                        ud.ownerFlagAccentMat.color.setHex(0x0284c7);
                        if (ud.ownerFlagAccentMat.emissive) ud.ownerFlagAccentMat.emissive.setHex(0x38bdf8);
                    }
                } else {
                    const shipCol = new THREE.Color(ownerColor);
                    ud.ownerFlagMat.color.copy(shipCol);
                    if (ud.ownerFlagMat.emissive) ud.ownerFlagMat.emissive.copy(shipCol);
                    if (ud.ownerFlagAccentMat) {
                        const accentCol = mode === "mine" ? new THREE.Color(0xfde047) : new THREE.Color(0xffffff);
                        ud.ownerFlagAccentMat.color.copy(accentCol);
                        if (ud.ownerFlagAccentMat.emissive) ud.ownerFlagAccentMat.emissive.copy(accentCol);
                    }
                }
            }

            // 4. Update crisp 2D HTML Trade Port Ownership Label
            this.setPortHtmlLabel(tile, st);
        });
    }

    // ------------------------------------------------------------------------
    // 3D LIGHTNING STRIKE & MONUMENT TRAP EFFECTS (Arrows, Boulders, Lightning)
    // ------------------------------------------------------------------------
    triggerLightningStrikeEffect(q, r) {
        const tile = this.hexMap.get(`${q},${r}`);
        if (!tile) return;

        // 1. Jagged 3D Lightning Bolt from Sky to Tile
        const boltGroup = new THREE.Group();
        boltGroup.position.set(tile.x, tile.height, tile.z);
        const boltPts = [];
        const segs = 12;
        for (let i = 0; i <= segs; i++) {
            const y = (1 - i / segs) * 28;
            const jx = (i === 0 || i === segs) ? 0 : (Math.random() - 0.5) * 2.4;
            const jz = (i === 0 || i === segs) ? 0 : (Math.random() - 0.5) * 2.4;
            boltPts.push(new THREE.Vector3(jx, y, jz));
        }
        const boltGeo = new THREE.BufferGeometry().setFromPoints(boltPts);
        const boltMat = new THREE.LineBasicMaterial({ color: 0xe0f2fe, linewidth: 4, transparent: true, opacity: 1.0 });
        const boltLine = new THREE.Line(boltGeo, boltMat);
        boltGroup.add(boltLine);

        // Glowing Plasma Cylinder Core
        const beamGeo = new THREE.CylinderGeometry(0.18, 0.55, 28, 8);
        const beamMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.78 });
        const beamMesh = new THREE.Mesh(beamGeo, beamMat);
        beamMesh.position.y = 14;
        boltGroup.add(beamMesh);

        // Expanding Shockwave Ring
        const ringGeo = new THREE.RingGeometry(0.3, 0.9, 24);
        ringGeo.rotateX(-Math.PI / 2);
        const ringMat = new THREE.MeshBasicMaterial({ color: 0x7dd3fc, transparent: true, opacity: 0.95, side: THREE.DoubleSide });
        const ringMesh = new THREE.Mesh(ringGeo, ringMat);
        ringMesh.position.y = 0.12;
        boltGroup.add(ringMesh);

        this.effectsGroup.add(boltGroup);
        this.floatingEffects.push({
            mesh: boltGroup,
            beamMat,
            ringMesh,
            ringMat,
            type: "lightning_bolt",
            birth: performance.now(),
            life: 850
        });

        this.triggerBurstAnimation(q, r, 0x38bdf8, 26);
    }

    triggerMonumentTrapEffect(q, r, tier = 1) {
        const tile = this.hexMap.get(`${q},${r}`);
        if (!tile) return;

        if (tier === 1) {
            // Tier 1 Trap: Volley of Poison / Fire Arrows Raining Down (-1 HP)
            for (let i = 0; i < 10; i++) {
                const arrowGroup = new THREE.Group();
                const shaft = new THREE.Mesh(
                    new THREE.CylinderGeometry(0.035, 0.035, 1.35, 6),
                    new THREE.MeshBasicMaterial({ color: 0x78350f })
                );
                const tip = new THREE.Mesh(
                    new THREE.ConeGeometry(0.12, 0.34, 6),
                    new THREE.MeshBasicMaterial({ color: 0xef4444 })
                );
                tip.position.y = -0.75;
                tip.rotation.x = Math.PI;
                arrowGroup.add(shaft, tip);

                const ox = (Math.random() - 0.5) * 1.8;
                const oz = (Math.random() - 0.5) * 1.8;
                arrowGroup.position.set(tile.x + ox, tile.height + 7.5 + i * 0.45, tile.z + oz);
                this.effectsGroup.add(arrowGroup);

                this.floatingEffects.push({
                    mesh: arrowGroup,
                    type: "trap_arrow",
                    targetY: tile.height + 0.45,
                    vy: -15.5,
                    birth: performance.now(),
                    life: 1200
                });
            }
            this.triggerBurstAnimation(q, r, 0xef4444, 18);
        } else if (tier === 2) {
            // Tier 2 Trap: Rolling Giant Stone Boulders Crashing In (-2 HP)
            for (let i = 0; i < 5; i++) {
                const boulder = new THREE.Mesh(
                    new THREE.DodecahedronGeometry(0.48 + Math.random() * 0.16, 1),
                    new THREE.MeshStandardMaterial({ color: 0x57534e, roughness: 0.85 })
                );
                const angle = (i / 5) * Math.PI * 2;
                boulder.position.set(
                    tile.x + Math.cos(angle) * 1.6,
                    tile.height + 4.8 + i * 0.4,
                    tile.z + Math.sin(angle) * 1.6
                );
                this.effectsGroup.add(boulder);

                this.floatingEffects.push({
                    mesh: boulder,
                    type: "trap_boulder",
                    vx: -Math.cos(angle) * 1.6,
                    vy: -6.5,
                    vz: -Math.sin(angle) * 1.6,
                    floorY: tile.height + 0.45,
                    birth: performance.now(),
                    life: 1350
                });
            }
            this.triggerBurstAnimation(q, r, 0xf97316, 24);
        } else {
            // Tier 3 Trap: Ancient Curse Lightning + Falling Boulders (-3 HP)
            this.triggerLightningStrikeEffect(q, r);
            this.triggerMonumentTrapEffect(q, r, 2);
        }
    }

    handleViewportResize() {
        if (!this.container || !this.camera || !this.renderer) return;
        const vv = (typeof window !== "undefined" && window.visualViewport) ? window.visualViewport : null;
        const isMob = this.isMobileDeviceMode();
        const w = Math.ceil((isMob && vv && vv.width) ? vv.width : (window.innerWidth || this.container.clientWidth || 1280));
        const h = Math.ceil((isMob && vv && vv.height) ? vv.height : (window.innerHeight || this.container.clientHeight || 720));
        if (w <= 0 || h <= 0) return;

        if (this.container.style) {
            if (isMob) {
                this.container.style.width = `${w}px`;
                this.container.style.height = `${h}px`;
            } else {
                this.container.style.width = "";
                this.container.style.height = "";
            }
        }
        this.camera.aspect = w / h;
        this.camera.updateProjectionMatrix();
        if (this.lobbyCamera) {
            this.lobbyCamera.aspect = w / h;
            this.lobbyCamera.updateProjectionMatrix();
        }
        this.renderer.setPixelRatio(this.getOptimalPixelRatio());
        this.renderer.setSize(w, h, true);
    }

    scheduleDelayedViewportResize() {
        this.handleViewportResize();
        setTimeout(() => this.handleViewportResize(), 150);
        setTimeout(() => this.handleViewportResize(), 300);
    }

    initEvents() {
        window.addEventListener("resize", () => this.scheduleDelayedViewportResize());
        window.addEventListener("orientationchange", () => this.scheduleDelayedViewportResize());
        if (typeof window !== "undefined" && window.visualViewport && typeof window.visualViewport.addEventListener === "function") {
            window.visualViewport.addEventListener("resize", () => {
                this.handleViewportResize();
                setTimeout(() => this.handleViewportResize(), 180);
            });
        }
        document.addEventListener("fullscreenchange", () => this.scheduleDelayedViewportResize());
        document.addEventListener("webkitfullscreenchange", () => this.scheduleDelayedViewportResize());

        // Chống màn hình trắng / đóng băng khi Safari/Chrome thu hồi bộ nhớ GPU (WebGL context lost)
        if (this.renderer && this.renderer.domElement) {
            this.renderer.domElement.addEventListener("webglcontextlost", (ev) => {
                if (ev && typeof ev.preventDefault === "function") ev.preventDefault();
                this._webglContextLost = true;
                if (this._rafId) {
                    cancelAnimationFrame(this._rafId);
                    this._rafId = null;
                }
                console.warn("[World3D] WebGL context lost — paused render loop cleanly.");
            }, false);

            this.renderer.domElement.addEventListener("webglcontextrestored", () => {
                this._webglContextLost = false;
                this.handleViewportResize();
                this.setGraphicsQuality(this.graphicsQuality, false);
                if (this.clock) this.clock.getDelta();
                if (typeof this._resumeRenderLoop === "function" && !document.hidden) {
                    this._resumeRenderLoop();
                }
                console.log("[World3D] WebGL context restored — resumed render loop.");
            }, false);
        }

        // Smooth pointer parallax input for Golden Sunset Lobby Scene
        window.addEventListener("pointermove", (ev) => {
            if (!this.menuOrbitMode) return;
            const ww = window.innerWidth || 1;
            const wh = window.innerHeight || 1;
            this.lobbyMouseX = ((ev.clientX / ww) - 0.5) * 2;
            this.lobbyMouseY = ((ev.clientY / wh) - 0.5) * 2;
        }, { passive: true });

        let pointerDownPos = { x: 0, y: 0 };
        let pointerDownTile = null;
        let isLeftPointerDown = false;
        let lastTapTime = 0;
        let lastHoverRaycastTime = 0;
        this.singleClickTimer = null;
        this.isDrawingCustomPath = false;
        this.isClickDrawMode = false;
        this.hasDraggedToOtherHex = false;

        // Prevent browser context menu on right-click so right-click smoothly rotates camera
        this.renderer.domElement.addEventListener("contextmenu", (e) => {
            e.preventDefault();
        });

        // W A S D (and Arrow keys) camera panning state
        this.keyState = { w: false, a: false, s: false, d: false };
        const updateKeyState = (e, isDown) => {
            if (isDown && e.target) {
                const tag = (e.target.tagName || "").toUpperCase();
                if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || e.target.isContentEditable) {
                    return;
                }
            }
            const activeEl = (typeof document !== "undefined") ? document.activeElement : null;
            const activeTag = activeEl ? String(activeEl.tagName || "").toUpperCase() : "";
            const isTypingInField = Boolean(
                activeTag === "INPUT" ||
                activeTag === "TEXTAREA" ||
                (activeEl && activeEl.isContentEditable)
            );
            if (isTypingInField) {
                if (!isDown) {
                    this.keyState.w = this.keyState.s = this.keyState.a = this.keyState.d = false;
                }
                return;
            }
            const code = e.code || "";
            const key = (e.key || "").toLowerCase();
            if (code === "KeyW" || key === "w" || code === "ArrowUp") this.keyState.w = isDown;
            if (code === "KeyS" || key === "s" || code === "ArrowDown") this.keyState.s = isDown;
            if (code === "KeyA" || key === "a" || code === "ArrowLeft") this.keyState.a = isDown;
            if (code === "KeyD" || key === "d" || code === "ArrowRight") this.keyState.d = isDown;
            if (isDown && (code === "Escape" || key === "escape")) {
                if (this.isPathLocked && this.onCancelLockedPath) {
                    this.onCancelLockedPath();
                }
            }
            if (isDown && !e.repeat && (code === "KeyL" || key === "l")) {
                if (typeof window !== "undefined" && window.GAME && typeof window.GAME.cycleMapLabelMode === "function") {
                    window.GAME.cycleMapLabelMode();
                }
            }
        };
        window.addEventListener("keydown", (e) => updateKeyState(e, true));
        window.addEventListener("keyup", (e) => updateKeyState(e, false));
        window.addEventListener("blur", () => {
            this.keyState = { w: false, a: false, s: false, d: false };
        });

        const pickTileAtClientPos = (clientX, clientY) => {
            const rect = this.renderer.domElement.getBoundingClientRect();
            this.mouse.x = ((clientX - rect.left) / rect.width) * 2 - 1;
            this.mouse.y = -((clientY - rect.top) / rect.height) * 2 + 1;

            this.raycaster.setFromCamera(this.mouse, this.camera);
            const rawHits = this.raycaster.intersectObjects(this.pickableMeshes, false);
            if (rawHits.length === 0) return null;

            const firstObj = rawHits[0].object;
            const firstTile = firstObj && firstObj.userData ? firstObj.userData.tile : null;
            if (!firstTile) return null;
            if (firstTile.navigable) return firstTile;

            for (let i = 1; i < rawHits.length; i++) {
                const t = rawHits[i].object && rawHits[i].object.userData ? rawHits[i].object.userData.tile : null;
                if (t && t.navigable && (rawHits[i].distance - rawHits[0].distance) <= 2.4) {
                    return t;
                }
            }
            return firstTile;
        };

        let rightDownPos = null;
        const mobileActivePointers = new Map();
        let mobileWasMultiTouch = false;
        let mobileMaxMoveDist = 0;

        this.renderer.domElement.addEventListener("contextmenu", (e) => {
            e.preventDefault();
        });

        // Capture-phase pointerdown: khi ở device-mobile, bắt chạm Ghim đích (hit area >= 48x48px) TRƯỚC OrbitControls để khóa cứng camera khi kéo Ghim né đá ngầm!
        this.renderer.domElement.addEventListener("pointerdown", (e) => {
            if (!this.isMobileDeviceMode()) return;
            mobileActivePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });

            // 2 ngón tay trở lên -> chuyển ngay sang Pinch-to-zoom, không kéo ghim hay click ô
            if (mobileActivePointers.size >= 2) {
                mobileWasMultiTouch = true;
                if (this.isDraggingMobilePin) {
                    this.isDraggingMobilePin = false;
                    if (this.controls) this.controls.enabled = true;
                    if (this.onMobilePinDragEnd) this.onMobilePinDragEnd();
                }
                return;
            }

            mobileWasMultiTouch = false;
            pointerDownPos = { x: e.clientX, y: e.clientY };
            mobileMaxMoveDist = 0;

            if (!this.menuOrbitMode && this.mobilePinTile) {
                const pinScr = this.getScreenPosOfTile(this.mobilePinTile);
                // Vùng bắt chạm bán kính 32px (đường kính 64x64px >= 48x48px yêu cầu)
                if (pinScr && Math.hypot(e.clientX - pinScr.x, e.clientY - pinScr.y) <= 32) {
                    this.isDraggingMobilePin = true;
                    if (this.controls) this.controls.enabled = false;
                    e.stopPropagation();
                    try { this.renderer.domElement.setPointerCapture(e.pointerId); } catch (_) {}
                    if (this.onMobilePinDragStart) this.onMobilePinDragStart(this.mobilePinTile);
                    return;
                }
            }
        }, { capture: true });

        this.renderer.domElement.addEventListener("pointerdown", (e) => {
            if (this.isMobileDeviceMode()) return;
            // Right-click tracking (< 6px drag = cancel locked path; >= 6px = normal camera orbit)
            if (e.button === 2) {
                rightDownPos = { x: e.clientX, y: e.clientY };
                return;
            }
            // Only left mouse button / touch triggers hex click & custom path drawing
            if (e.button !== 0) return;

            pointerDownPos = { x: e.clientX, y: e.clientY };
            const tile = pickTileAtClientPos(e.clientX, e.clientY);
            pointerDownTile = tile;
            isLeftPointerDown = true;
            this.hasDraggedToOtherHex = false;
        });

        this.renderer.domElement.addEventListener("pointermove", (e) => {
            if (this.isMobileDeviceMode()) {
                if (mobileActivePointers.has(e.pointerId)) {
                    mobileActivePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
                }
                const dist = Math.hypot(e.clientX - pointerDownPos.x, e.clientY - pointerDownPos.y);
                if (dist > mobileMaxMoveDist) mobileMaxMoveDist = dist;

                if (this.isDraggingMobilePin) {
                    const tile = pickTileAtClientPos(e.clientX, e.clientY);
                    if (tile && this.onMobilePinDragMove) {
                        this.onMobilePinDragMove(tile);
                    }
                }
                return;
            }

            const now = performance.now();
            // Throttle hover raycast to 40ms (30-50ms target) for low CPU usage
            if (!this.isDrawingCustomPath && !isLeftPointerDown) {
                if (now - lastHoverRaycastTime < 40) return;
            }
            lastHoverRaycastTime = now;

            const tile = pickTileAtClientPos(e.clientX, e.clientY);

            // A. Active custom path drawing while holding left mouse button
            if (this.isDrawingCustomPath) {
                if (tile && tile.navigable && this.onCustomPathStep) {
                    if (pointerDownTile && (tile.q !== pointerDownTile.q || tile.r !== pointerDownTile.r)) {
                        this.hasDraggedToOtherHex = true;
                    }
                    this.onCustomPathStep(tile);
                }
                return;
            }

            // B. Hold Left-Click + Drag across navigable hexes starts custom manual path drawing
            if (isLeftPointerDown && pointerDownTile && pointerDownTile.navigable && tile && tile.navigable) {
                const moveDist = Math.hypot(e.clientX - pointerDownPos.x, e.clientY - pointerDownPos.y);
                if ((tile.q !== pointerDownTile.q || tile.r !== pointerDownTile.r) && moveDist > 14 && this.onCustomPathStart) {
                    const started = this.onCustomPathStart(pointerDownTile);
                    if (started) {
                        this.isDrawingCustomPath = true;
                        this.hasDraggedToOtherHex = true;
                        try {
                            this.renderer.domElement.setPointerCapture(e.pointerId);
                        } catch (_) {}
                        if (this.onCustomPathStep) {
                            this.onCustomPathStep(tile);
                        }
                        return;
                    }
                }
            }

            if (tile) {
                const tg = this.tutorialGuards;
                if (tg && (!tg.showPathPreview || tg.allowMoveMode === "none")) {
                    if (this.hoveredHex && this.hoveredHex.highlightRing) {
                        this.hoveredHex.highlightRing.material.opacity = 0.0;
                    }
                    this.hoveredHex = null;
                    this.renderer.domElement.style.cursor = "default";
                    if (!this.isPathLocked) this.clearPathPreview();
                    return;
                }
                if (this.hoveredHex !== tile) {
                    if (this.hoveredHex && this.hoveredHex.highlightRing) {
                        this.hoveredHex.highlightRing.material.opacity = 0.0;
                    }
                    this.hoveredHex = tile;

                    const key = `${tile.q},${tile.r}`;
                    const allowedByTut = !tg || !tg.allowedHex || (tile.q === tg.allowedHex.q && tile.r === tg.allowedHex.r);
                    const isReachable = allowedByTut && this.reachablePaths && this.reachablePaths.has(key);
                    this.renderer.domElement.style.cursor = isReachable ? "pointer" : (tile.navigable ? "default" : "not-allowed");

                    if (isReachable) {
                        tile.highlightRing.material.color.setHex(0x22c55e);
                        tile.highlightRing.material.opacity = 0.85;
                        // When a path is locked, NEVER overwrite or clear the locked 3D path preview on hover!
                        if (!this.isPathLocked) {
                            this.showPathPreview(this.reachablePaths.get(key).path, false);
                        }
                    } else {
                        tile.highlightRing.material.opacity = 0.0;
                        if (!this.isPathLocked) {
                            this.clearPathPreview();
                        }
                    }

                    if (!this.menuOrbitMode && this.onHexHover) this.onHexHover(tile, e.clientX, e.clientY);
                }
            } else if (this.hoveredHex) {
                if (this.hoveredHex.highlightRing) {
                    this.hoveredHex.highlightRing.material.opacity = 0.0;
                }
                this.hoveredHex = null;
                this.renderer.domElement.style.cursor = "default";
                if (!this.isPathLocked) {
                    this.clearPathPreview();
                }
                if (this.onHexHover) this.onHexHover(null, 0, 0);
            }
        });

        const finishMobilePointer = (e, isCancel) => {
            if (!this.isMobileDeviceMode()) return false;
            mobileActivePointers.delete(e.pointerId);
            try { this.renderer.domElement.releasePointerCapture(e.pointerId); } catch (_) {}

            if (this.isDraggingMobilePin) {
                this.isDraggingMobilePin = false;
                if (this.controls) this.controls.enabled = true;
                if (this.onMobilePinDragEnd) this.onMobilePinDragEnd();
                return true;
            }
            if (mobileWasMultiTouch) {
                if (mobileActivePointers.size === 0) mobileWasMultiTouch = false;
                return true;
            }
            if (isCancel) return true;

            // Ngưỡng chống bấm nhầm 10px: kéo quá 10px -> trượt camera, tuyệt đối KHÔNG kích hoạt chọn ô hay lái tàu
            const moveDist = Math.max(mobileMaxMoveDist, Math.hypot(e.clientX - pointerDownPos.x, e.clientY - pointerDownPos.y));
            if (moveDist > 10) return true;

            const tile = pickTileAtClientPos(e.clientX, e.clientY);
            if (!this.menuOrbitMode && this.onMobileHexTap) {
                this.onMobileHexTap(tile);
            }
            return true;
        };

        this.renderer.domElement.addEventListener("pointercancel", (e) => {
            finishMobilePointer(e, true);
        });

        this.renderer.domElement.addEventListener("pointerup", (e) => {
            if (finishMobilePointer(e, false)) return;
            // Right-click (< 6px movement) cancels locked move path without interfering with camera orbit!
            if (e.button === 2) {
                if (rightDownPos) {
                    const rDist = Math.hypot(e.clientX - rightDownPos.x, e.clientY - rightDownPos.y);
                    rightDownPos = null;
                    if (rDist < 6 && this.isPathLocked && this.onCancelLockedPath) {
                        this.onCancelLockedPath();
                    }
                }
                return;
            }
            if (e.button !== 0) return;
            isLeftPointerDown = false;
            try {
                this.renderer.domElement.releasePointerCapture(e.pointerId);
            } catch (_) {}

            if (this.isDrawingCustomPath) {
                this.isDrawingCustomPath = false;
                this.isClickDrawMode = false;
                // Releasing drag LOCKS the drawn custom path (does NOT move ship immediately!)
                if (this.onCustomPathCommit) {
                    this.onCustomPathCommit();
                }
                return;
            }

            const moveDist = Math.hypot(e.clientX - pointerDownPos.x, e.clientY - pointerDownPos.y);
            if (moveDist > 28) return;

            const tile = pickTileAtClientPos(e.clientX, e.clientY);
            if (!this.menuOrbitMode && tile && this.onHexClick) {
                this.onHexClick(tile);
            }
        });
    }

    // ------------------------------------------------------------------------
    // 3D FLOATING QUICK EMOTE SPEECH BUBBLE ABOVE SHIP (3.5s, ZERO POINTLIGHT)
    // ------------------------------------------------------------------------
    showShipEmoteBubble(shipKey, text, durationMs = 3500) {
        if (!this.shipMeshes || !shipKey || !text) return;
        const shipMesh = this.shipMeshes.get(shipKey);
        if (!shipMesh) return;

        // Remove any existing emote bubble on this ship
        if (shipMesh.userData.emoteBubble) {
            shipMesh.remove(shipMesh.userData.emoteBubble);
            if (shipMesh.userData.emoteTimer) {
                clearTimeout(shipMesh.userData.emoteTimer);
            }
            shipMesh.userData.emoteBubble = null;
        }

        const canvas = document.createElement("canvas");
        canvas.width = 512;
        canvas.height = 148;
        const ctx = canvas.getContext("2d");
        ctx.clearRect(0, 0, 512, 148);

        // Cream parchment bubble with navy-gold border + bottom pointer triangle
        ctx.fillStyle = "rgba(15, 41, 66, 0.94)";
        ctx.strokeStyle = "#f4cd68";
        ctx.lineWidth = 6;
        ctx.beginPath();
        if (typeof ctx.roundRect === "function") {
            ctx.roundRect(18, 14, 476, 98, 28);
        } else {
            ctx.rect(18, 14, 476, 98);
        }
        ctx.fill();
        ctx.stroke();

        // Pointer triangle
        ctx.beginPath();
        ctx.moveTo(234, 112);
        ctx.lineTo(256, 140);
        ctx.lineTo(278, 112);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        ctx.font = "800 34px 'Be Vietnam Pro', 'Segoe UI', Arial, sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillStyle = "#fef3c7";
        ctx.fillText(String(text).slice(0, 26), 256, 64);

        const tex = new THREE.CanvasTexture(canvas);
        const spMat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false });
        const sprite = new THREE.Sprite(spMat);
        sprite.scale.set(4.2, 1.22, 1);
        sprite.position.set(0, 4.55, 0);
        sprite.renderOrder = 30;
        shipMesh.add(sprite);
        shipMesh.userData.emoteBubble = sprite;

        shipMesh.userData.emoteTimer = setTimeout(() => {
            if (shipMesh.userData.emoteBubble === sprite) {
                shipMesh.remove(sprite);
                shipMesh.userData.emoteBubble = null;
            }
        }, durationMs);
    }

    startRenderLoop() {
        // Áp dụng cấu hình đồ họa khởi tạo (mobile mặc định 'smooth', PC mặc định 'high')
        this.setGraphicsQuality(this.graphicsQuality, false);

        const animate = () => {
            if (this._renderLoopPaused || this._webglContextLost) {
                this._rafId = null;
                return;
            }
            this._rafId = requestAnimationFrame(animate);
            const delta = Math.min(0.05, this.clock.getDelta());
            const elapsed = this.clock.getElapsedTime();
            const now = performance.now();
            this._frameCount = (this._frameCount || 0) + 1;

            // SHARED SINGLE WebGLRenderer: When on Main Menu / Pre-Match Lobby, render ONLY active lobby theme for locked 60 FPS!
            if (this.menuOrbitMode && this.lobbyScene && this.lobbyCamera) {
                if (this.lobbySceneManager && typeof this.lobbySceneManager.update === "function") {
                    this.lobbySceneManager.update(elapsed, delta);
                } else {
                    this.updateLobbySunsetScene(elapsed, delta);
                }
                this.renderer.render(this.lobbyScene, this.lobbyCamera);
                return;
            }

            const isSmoothMode = this.graphicsQuality === "smooth";
            const showWildlife = !this.minimalistMode && !isSmoothMode;

            // 1. Dynamic Ocean Waves (30Hz vertex update in High mode; ultra-light 30Hz gentle swell in Smooth mode)
            if (this.oceanMesh) {
                const amp = this.waveMultiplier || 1.0;
                if (isSmoothMode) {
                    if (this._frameCount % 2 === 0) {
                        this.oceanMesh.position.y = -0.22 + Math.sin(elapsed * 1.1) * 0.04 * amp;
                    }
                } else if (this._frameCount % 2 === 0) {
                    const pos = this.oceanMesh.geometry.attributes.position;
                    for (let i = 0; i < pos.count; i++) {
                        const vx = pos.getX(i);
                        const vz = pos.getZ(i);
                        const wave = Math.sin(vx * 0.16 + elapsed * 1.75) * 0.095 * amp +
                                     Math.cos(vz * 0.19 + elapsed * 1.45) * 0.085 * amp +
                                     Math.sin((vx + vz) * 0.09 + elapsed * 2.15) * 0.055 * amp;
                        pos.setY(i, this.oceanBaseY[i] + wave);
                    }
                    pos.needsUpdate = true;
                    this.oceanMesh.geometry.computeVertexNormals();
                }
            }

            if (showWildlife) {
                this.foamRings.forEach(f => {
                    const s = 0.8 + Math.sin(elapsed * f.speed + f.phase) * 0.35;
                    f.mesh.scale.set(s, s, s);
                    f.mesh.material.opacity = 0.12 + Math.sin(elapsed * f.speed + f.phase) * 0.10;
                });
            }

            // 1a. Smooth ~2s Weather Color/Lighting Interpolation (Zero allocations!)
            if (this._weatherLerpElapsed < this._weatherLerpDuration) {
                this._weatherLerpElapsed = Math.min(this._weatherLerpDuration, this._weatherLerpElapsed + delta);
                const rawP = this._weatherLerpElapsed / this._weatherLerpDuration;
                const t = rawP * rawP * (3 - 2 * rawP); // Smoothstep easing
                const f = this._weatherFrom;
                const to = this._weatherTo;

                this.scene.background.copy(f.bg).lerp(to.bg, t);
                this.scene.fog.color.copy(f.fog).lerp(to.fog, t);
                if (this.oceanMesh && this.oceanMesh.material) {
                    this.oceanMesh.material.color.copy(f.oceanCol).lerp(to.oceanCol, t);
                    if (this.oceanMesh.material.emissive) {
                        this.oceanMesh.material.emissive.copy(f.oceanEm).lerp(to.oceanEm, t);
                    }
                    this.oceanMesh.material.emissiveIntensity = f.oceanEmInt + (to.oceanEmInt - f.oceanEmInt) * t;
                }
                this.hemiLight.color.copy(f.hemiSky).lerp(to.hemiSky, t);
                this.hemiLight.groundColor.copy(f.hemiGround).lerp(to.hemiGround, t);
                this.hemiLight.intensity = f.hemiInt + (to.hemiInt - f.hemiInt) * t;
                this.sunLight.color.copy(f.sunCol).lerp(to.sunCol, t);
                this._baseSunIntensity = f.sunInt + (to.sunInt - f.sunInt) * t;
                this.sunLight.position.lerpVectors(f.sunPos, to.sunPos, t);
                if (this.sunGroup && this.sunCoreMat && this.sunGlowMat) {
                    this.sunGroup.position.lerpVectors(f.sunObjPos, to.sunObjPos, t);
                    const sScale = f.sunObjScale + (to.sunObjScale - f.sunObjScale) * t;
                    this.sunGroup.scale.setScalar(sScale);
                    this.sunCoreMat.color.copy(f.sunCoreCol).lerp(to.sunCoreCol, t);
                    this.sunGlowMat.color.copy(f.sunGlowCol).lerp(to.sunGlowCol, t);
                    const coreOp = f.sunCoreOp + (to.sunCoreOp - f.sunCoreOp) * t;
                    const glowOp = f.sunGlowOp + (to.sunGlowOp - f.sunGlowOp) * t;
                    this.sunCoreMat.opacity = coreOp;
                    this.sunGlowMat.opacity = glowOp;
                    this.sunGroup.visible = (coreOp > 0.01 || glowOp > 0.01);
                }
                this.cloudMaterial.color.copy(f.cloudCol).lerp(to.cloudCol, t);
                this.cloudMaterial.opacity = f.cloudOp + (to.cloudOp - f.cloudOp) * t;
                this.starField.material.opacity = f.starsOp + (to.starsOp - f.starsOp) * t;
                if (this.rainField) {
                    this.rainField.material.opacity = f.rainOp + (to.rainOp - f.rainOp) * t;
                }
                this.waveMultiplier = f.waveAmp + (to.waveAmp - f.waveAmp) * t;

                this._curSkyTop.copy(f.skyTop).lerp(to.skyTop, t);
                this._curSkyMid.copy(f.skyMid).lerp(to.skyMid, t);
                this._curSkyBot.copy(f.skyBot).lerp(to.skyBot, t);
                if (this._frameCount % 2 === 0 || rawP >= 1.0) {
                    this.updateSkyDomeGradient(this._curSkyTop, this._curSkyMid, this._curSkyBot);
                }
            }

            // 1a-ii. Subtle Lightning Flash during Thunderstorm & Super Typhoon Yagi (120ms pulse to ~2.1, every 6-11s)
            if (this.weatherMode === "thunderstorm" || this.weatherMode === "super_typhoon_yagi") {
                if (this._nextLightningAt > 0 && now >= this._nextLightningAt) {
                    this._lightningEndAt = now + 120;
                    this._nextLightningAt = now + 6000 + Math.random() * 5000;
                }
                if (now < this._lightningEndAt) {
                    const remain = (this._lightningEndAt - now) / 120;
                    this.sunLight.intensity = this._baseSunIntensity + (2.1 - this._baseSunIntensity) * remain;
                } else {
                    this.sunLight.intensity = this._baseSunIntensity;
                }
            } else {
                this.sunLight.intensity = this._baseSunIntensity;
            }

            // 1b. Unified Rain & Storm Particle Field (giảm 55% mật độ & giảm tần suất ở 'smooth' để không giật trên mobile)
            if (this.rainField && this.rainField.material.opacity > 0.01 && (!isSmoothMode || this._frameCount % 2 === 0)) {
                const rPos = this.rainField.geometry.attributes.position;
                const activeRainCount = (isSmoothMode && this._rainActiveCount) ? Math.min(rPos.count, this._rainActiveCount) : rPos.count;
                const rainStepDelta = isSmoothMode ? delta * 2 : delta;
                const isYagi = this.weatherMode === "super_typhoon_yagi";
                const isStorm = this.weatherMode === "thunderstorm";
                const fallSpeed = (isYagi ? 38 : (isStorm ? 31 : 25)) * rainStepDelta;
                const windDriftX = (isYagi ? -16 : (isStorm ? -10 : -3.5)) * rainStepDelta;
                const windDriftZ = (isYagi ? 6.5 : (isStorm ? 4.2 : 1.0)) * rainStepDelta;
                for (let i = 0; i < activeRainCount; i++) {
                    let y = rPos.getY(i) - fallSpeed;
                    let x = rPos.getX(i) + windDriftX;
                    let z = rPos.getZ(i) + windDriftZ;
                    if (y < 0 || x < -95 || z > 95) {
                        y = 52 + Math.random() * 5;
                        x = (Math.random() - 0.5) * 190;
                        z = (Math.random() - 0.5) * 190;
                    }
                    rPos.setY(i, y);
                    rPos.setX(i, x);
                    rPos.setZ(i, z);
                }
                rPos.needsUpdate = true;
            }

            // 2. Sky Clouds (Single InstancedMesh updated cleanly)
            if (this.cloudsVisible && !isSmoothMode && this.cloudInstancedMesh) {
                for (let i = 0; i < this.clouds.length; i++) {
                    const c = this.clouds[i];
                    c.x += c.speed * 0.012;
                    c.y += Math.sin(elapsed * 0.8 + c.bobOffset) * 0.002;
                    if (c.x > 85) c.x = -85;
                }
                this.updateCloudInstances(elapsed);
            }

            if (showWildlife) {
                // 3. Ambient Sea Lighthouses & Offshore Oil Rigs
                this.ambientLighthouses.forEach(lh => {
                    if (lh.beam) {
                        lh.beam.rotation.y = elapsed * lh.speed + lh.phase;
                    }
                });
                this.ambientOilRigs.forEach(rig => {
                    if (rig.flame) {
                        const flicker = 0.85 + Math.sin(elapsed * 14 + rig.phase) * 0.25 + Math.cos(elapsed * 23) * 0.15;
                        rig.flame.scale.set(flicker, 0.8 + flicker * 0.35, flicker);
                    }
                    if (rig.radar) {
                        rig.radar.rotation.y = elapsed * 2.2 + rig.phase;
                    }
                });

                // 4. Ambient Fishing Sampans
                this.ambientSampans.forEach(sp => {
                    const t = elapsed * sp.speed + sp.phase;
                    const nx = sp.cx + Math.cos(t) * sp.rx;
                    const nz = sp.cz + Math.sin(t) * sp.rz;
                    const dx = -Math.sin(t) * sp.rx;
                    const dz = Math.cos(t) * sp.rz;
                    sp.mesh.position.set(nx, -0.14 + Math.sin(elapsed * 2.5 + sp.phase) * 0.04, nz);
                    sp.mesh.rotation.y = -Math.atan2(dz, dx);
                    sp.mesh.rotation.z = Math.sin(elapsed * 2.2 + sp.phase) * 0.05;
                });

                // 5. Jumping Dolphin Pods
                this.ambientDolphins.forEach(pod => {
                    if (pod.d1 && pod.d2) {
                        [pod.d1, pod.d2].forEach((d, dIdx) => {
                            const cycle = elapsed * 2.1 + pod.phase + dIdx * 1.1;
                            const jumpH = Math.sin(cycle);
                            d.position.y = Math.max(-0.35, jumpH * 0.85);
                            d.rotation.z = -Math.cos(cycle) * 0.75;
                        });
                    } else if (Array.isArray(pod.dolphins)) {
                        pod.dolphins.forEach(d => {
                            const cycle = elapsed * 2.1 + pod.phase + d.phaseOffset;
                            const jumpH = Math.sin(cycle);
                            d.pivot.position.y = Math.max(-0.35, jumpH * 0.85);
                            d.pivot.position.x = Math.cos(cycle) * 0.65;
                            d.bodyGroup.rotation.z = -Math.cos(cycle) * 0.85;
                        });
                    }
                });

                // 6. Glowing Fish Schools
                this.ambientFishSchools.forEach(fs => {
                    const ang = elapsed * fs.speed + fs.phase;
                    fs.mesh.position.x = fs.cx + Math.cos(ang) * fs.r;
                    fs.mesh.position.z = fs.cz + Math.sin(ang) * fs.r;
                    fs.mesh.rotation.y = -ang + Math.PI / 2;
                });

                // 7. Flapping Seagull Flocks (Elliptical orbits, nose accurately aligned to flight tangent!)
                this.ambientSeagulls.forEach(sg => {
                    const ang = elapsed * sg.speed + sg.phase;
                    const rx = sg.rx || sg.r || 12;
                    const rz = sg.rz || sg.r || 9;
                    const nx = sg.cx + Math.cos(ang) * rx;
                    const nz = sg.cz + Math.sin(ang) * rz;
                    const vx = -Math.sin(ang) * rx;
                    const vz = Math.cos(ang) * rz;
                    sg.mesh.position.x = nx;
                    sg.mesh.position.z = nz;
                    sg.mesh.position.y = sg.y + Math.sin(elapsed * 1.2 + sg.phase) * 0.40;
                    sg.mesh.rotation.y = -Math.atan2(vz, vx);
                    const birdWings = sg.wings || sg.birds;
                    if (Array.isArray(birdWings)) {
                        birdWings.forEach((b, bIdx) => {
                            const flap = Math.sin(elapsed * 6.2 + (b.flapPhase || bIdx * 1.15)) * 0.42;
                            if (b.wingL) b.wingL.rotation.x = 0.12 + flap;
                            if (b.wingR) b.wingR.rotation.x = -0.12 - flap;
                        });
                    }
                });

                // 7b. Tiny Decorative Cargo Ships gliding very slowly along the far SE Shipping Lane
                if (this.ambientCargoShips && this.shippingLaneWaypoints && this.shippingLaneWaypoints.length >= 2) {
                    const pts = this.shippingLaneWaypoints;
                    const segCount = pts.length - 1;
                    this.ambientCargoShips.forEach(cs => {
                        cs.progress = (cs.progress + cs.speed * delta * cs.dir + 1.0) % 1.0;
                        const scaled = cs.progress * segCount;
                        const segIdx = Math.min(segCount - 1, Math.floor(scaled));
                        const frac = scaled - segIdx;
                        const p0 = pts[segIdx];
                        const p1 = pts[segIdx + 1];
                        const nx = p0.x + (p1.x - p0.x) * frac;
                        const nz = p0.z + (p1.z - p0.z) * frac;
                        const dx = (p1.x - p0.x) * cs.dir;
                        const dz = (p1.z - p0.z) * cs.dir;
                        cs.mesh.position.set(nx, -0.14 + Math.sin(elapsed * 1.6 + cs.phase) * 0.03, nz);
                        cs.mesh.rotation.y = -Math.atan2(dz, dx);
                    });
                }

                // 7c. Slow Low-Poly Whale Silhouettes gliding calmly in outer empty sea
                if (this.ambientWhales) {
                    this.ambientWhales.forEach(wh => {
                        const ang = elapsed * wh.speed + wh.phase;
                        const nx = wh.cx + Math.cos(ang) * wh.rx;
                        const nz = wh.cz + Math.sin(ang) * wh.rz;
                        const vx = -Math.sin(ang) * wh.rx;
                        const vz = Math.cos(ang) * wh.rz;
                        wh.mesh.position.set(nx, -0.16 + Math.sin(elapsed * 0.7 + wh.phase) * 0.12, nz);
                        wh.mesh.rotation.y = -Math.atan2(vz, vx);
                    });
                }
            }

            // 8. Animated Regional Mainland Props (Waterwheels, Windmills, Turbines, Smoke, Lanterns, Boats)
            this.animatedLandProps.forEach(prop => {
                if (!prop || !prop.mesh) return;
                if (prop.type === "spin_z" || prop.type === "wheel_z") {
                    prop.mesh.rotation.z = elapsed * (prop.speed || 1.5);
                } else if (prop.type === "wheel_x") {
                    prop.mesh.rotation.x = elapsed * (prop.speed || 1.5);
                } else if (prop.type === "spin_y") {
                    prop.mesh.rotation.y = elapsed * (prop.speed || 1.5);
                } else if (prop.type === "sway_flag" || prop.type === "flag_wave") {
                    prop.mesh.rotation.y = Math.sin(elapsed * 3.8 + (prop.phase || 0)) * 0.25;
                } else if (prop.type === "lantern_sway") {
                    prop.mesh.position.y = (prop.baseY || 0.7) + Math.sin(elapsed * 2.8 + (prop.phase || 0)) * 0.03;
                    prop.mesh.rotation.z = Math.sin(elapsed * 2.2 + (prop.phase || 0)) * 0.12;
                } else if (prop.type === "smoke_rise") {
                    const progress = ((elapsed * 0.45 + (prop.phase || 0)) % 1.0);
                    prop.mesh.position.y = (prop.baseY || 0.72) + progress * 0.55;
                    const s = 0.7 + progress * 0.9;
                    prop.mesh.scale.set(s, s, s);
                } else if (prop.type === "orbit_cloud" || prop.type === "mist_drift") {
                    const bx = prop.basePos ? prop.basePos.x : (prop.baseX || -0.25);
                    const by = prop.basePos ? prop.basePos.y : (prop.baseY || 1.25);
                    prop.mesh.position.x = bx + Math.sin(elapsed * 0.9 + (prop.phase || 0)) * 0.18;
                    prop.mesh.position.y = by + Math.cos(elapsed * 1.1 + (prop.phase || 0)) * 0.04;
                } else if (prop.type === "flicker_fire" || prop.type === "fire_flicker") {
                    const fl = 0.82 + Math.sin(elapsed * 16 + (prop.phase || 0)) * 0.24;
                    prop.mesh.scale.set(fl, 0.85 + fl * 0.3, fl);
                } else if (prop.type === "bob_boat" || prop.type === "boat_bob") {
                    prop.mesh.position.y = (prop.baseY || 0.09) + Math.sin(elapsed * 2.6 + (prop.phase || 0)) * 0.025;
                    prop.mesh.rotation.z = Math.sin(elapsed * 2.0 + (prop.phase || 0)) * 0.06;
                } else if (prop.type === "shimmer_water") {
                    prop.mesh.scale.y = 0.96 + Math.sin(elapsed * 5.0 + (prop.phase || 0)) * 0.06;
                } else if (prop.type === "crane_swing") {
                    prop.mesh.rotation.y = (prop.baseRot || 0) + Math.sin(elapsed * 0.75 + (prop.phase || 0)) * 0.45;
                }
            });

            // 9. Player Ships: Sails, Flags, Lanterns, Pearls, Radar Ring, Arrow Marker & Spotlight Scale
            const occupiedHexKeys = new Set();
            let shipIdx = 0;
            const wavePitch = (this.waveMultiplier || 1.0) * 0.048;
            this.shipMeshes.forEach((ship) => {
                if (ship.visible && ship.userData.lastQ !== undefined && ship.userData.lastR !== undefined) {
                    const key = `${ship.userData.lastQ},${ship.userData.lastR}`;
                    occupiedHexKeys.add(key);

                    // Scale ship up slightly so it stands out prominently on its tile
                    const baseSc = ship.userData.baseShipScale || 1.52;
                    const targetShipSc = baseSc * 1.14;
                    const curShipSc = ship.scale.x || baseSc;
                    if (Math.abs(curShipSc - targetShipSc) > 0.005) {
                        ship.scale.setScalar(curShipSc + (targetShipSc - curShipSc) * Math.min(1, delta * 8.0));
                    }
                }
                const ph = ship.userData.wavePhase !== undefined ? ship.userData.wavePhase : (shipIdx * 1.7);
                const moveBoost = ship.userData.isMoving ? (ship.userData.moveSpeedNorm || 0.8) : 0;
                const turnBank = ship.userData.turnBankRad || 0;
                const movePitch = ship.userData.movePitchRad || 0;

                // Idle vertical wave bobbing (unique phase per ship so they never rock in unison)
                if (!ship.userData.isMoving && ship.userData.dockBaseY !== undefined) {
                    ship.position.y = ship.userData.dockBaseY + Math.sin(elapsed * 2.1 + ph) * 0.045;
                }

                // Combined physical Pitch (bow-up while cruising) & Roll (banking into turns + wave rock)
                ship.rotation.z = movePitch + Math.sin(elapsed * 2.2 + ph) * wavePitch;
                ship.rotation.x = turnBank + Math.cos(elapsed * 1.75 + ph) * (wavePitch * 0.82);

                // Speed-reactive Flag flutter & Sail billow
                const flagFreq = 5.2 + moveBoost * 4.5;
                const flagAmp = 0.26 + moveBoost * 0.22;
                if (ship.userData.flag) {
                    ship.userData.flag.rotation.y = Math.sin(elapsed * flagFreq + ph) * flagAmp;
                }
                if (ship.userData.foreFlag) {
                    ship.userData.foreFlag.rotation.y = Math.cos(elapsed * flagFreq + ph) * (flagAmp * 0.9);
                }
                if (ship.userData.mainSail) {
                    const breath = 1.0 + moveBoost * 0.14 + Math.sin(elapsed * (2.4 + moveBoost * 2.2) + ph) * (0.04 + moveBoost * 0.03);
                    ship.userData.mainSail.scale.set(breath, 1.0, breath);
                }
                if (ship.userData.foreSail) {
                    const fBreath = 1.0 + moveBoost * 0.12 + Math.cos(elapsed * (2.6 + moveBoost * 2.2) + ph) * (0.035 + moveBoost * 0.025);
                    ship.userData.foreSail.scale.set(fBreath, 1.0, fBreath);
                }
                const aftSail = ship.userData.mizzenSail || ship.userData.aftSail;
                if (aftSail) {
                    const aBreath = 1.0 + Math.sin(elapsed * 2.2 + shipIdx + 1.0) * 0.035;
                    aftSail.scale.set(aBreath, 1.0, aBreath);
                }
                if (ship.userData.lanternL && ship.userData.lanternR) {
                    const swing = Math.sin(elapsed * 3.2 + shipIdx) * 0.14;
                    ship.userData.lanternL.rotation.x = swing;
                    ship.userData.lanternR.rotation.x = -swing;
                }
                if (ship.userData.pearl) {
                    const pScale = 0.92 + Math.sin(elapsed * 4.5 + shipIdx) * 0.15;
                    ship.userData.pearl.scale.set(pScale, pScale, pScale);
                }
                if (ship.userData.ring) {
                    const rPulse = 1.10 + Math.sin(elapsed * 3.2 + shipIdx) * 0.10;
                    ship.userData.ring.scale.set(rPulse, 1, rPulse);
                }
                if (ship.userData.localRadarRing) {
                    const radarPulse = 1.0 + ((elapsed * 1.15) % 1.0) * 0.55;
                    ship.userData.localRadarRing.scale.set(radarPulse, 1, radarPulse);
                    ship.userData.localRadarRing.material.opacity = 0.92 * (1.0 - ((elapsed * 1.15) % 1.0) * 0.72);
                }
                const shipPillar = ship.userData.beaconPillar || ship.userData.lightPillar;
                if (shipPillar) {
                    shipPillar.material.opacity = (ship.userData.isLocalPlayer ? 0.24 : 0.13) + Math.sin(elapsed * 2.8 + shipIdx) * 0.05;
                }
                if (ship.userData.myArrowMarker) {
                    ship.userData.myArrowMarker.position.y = 4.55 + Math.sin(elapsed * 4.2) * 0.24;
                    if (ship.userData.myArrowMarker.userData.headMesh) {
                        ship.userData.myArrowMarker.userData.headMesh.rotation.y = elapsed * 2.4;
                    }
                    if (ship.userData.myArrowMarker.userData.shaftMesh) {
                        ship.userData.myArrowMarker.userData.shaftMesh.rotation.y = elapsed * 2.4;
                    }
                    const collar = ship.userData.myArrowMarker.userData.haloMesh || ship.userData.myArrowMarker.userData.collarMesh;
                    if (collar) {
                        const cScale = 1.0 + Math.sin(elapsed * 5.0) * 0.15;
                        collar.scale.set(cScale, cScale, 1);
                    }
                }
                shipIdx++;
            });

            // 10. Monuments, Ports, Resources & Occupied-Tile Fade Effect
            // Track camera, ship & hover state so floating labels & LOD only update when needed!
            const camSig = `${this.camera.position.x.toFixed(1)},${this.camera.position.y.toFixed(1)},${this.camera.position.z.toFixed(1)}`;
            const shipSig = Array.from(occupiedHexKeys).sort().join("|");
            const hoverSig = this.hoveredHex ? `${this.hoveredHex.q},${this.hoveredHex.r}` : "";
            const shouldUpdateLabels = (camSig !== this._lastCamSig) || (shipSig !== this._lastShipSig) || (hoverSig !== this._lastHoverSig) || this._hasActiveLabelFade;
            this._lastCamSig = camSig;
            this._lastShipSig = shipSig;
            this._lastHoverSig = hoverSig;
            let anyLabelStillFading = false;

            const camDistToTarget = this.camera.position.distanceTo(this.controls.target);
            const isZoomedOut = camDistToTarget > 62;

            // Dynamic camera-distance scaling for the 6 Region Banners (runs ONLY when camera moves!)
            if (shouldUpdateLabels && this.regionBannerSprites && this.regionBannerSprites.length > 0) {
                const camPos = this.camera.position;
                for (let b = 0; b < this.regionBannerSprites.length; b++) {
                    const sp = this.regionBannerSprites[b];
                    const bx = sp.userData.baseScaleX || 5.2;
                    const by = sp.userData.baseScaleY || 1.30;
                    const dx = camPos.x - sp.position.x;
                    const dy = camPos.y - sp.position.y;
                    const dz = camPos.z - sp.position.z;
                    const dist = Math.hypot(dx, dy, dz);
                    const k = Math.max(0.75, Math.min(1.95, dist / 68));
                    sp.scale.set(bx * k, by * k, 1);
                }
            }

            const lerpRate = Math.min(1, delta * 9.0);
            const nowMs = (typeof performance !== "undefined" ? performance.now() : Date.now());
            // Shared low-CPU wave pulse variables for all Reef Shoal foam rings & warning buoy blink
            const reefFoamPulse = Math.sin(elapsed * 2.0);
            const reefFoamScale1 = 1.0 + reefFoamPulse * 0.06;
            const reefFoamScale2 = 1.0 - reefFoamPulse * 0.07;
            const reefLampBlink = 0.25 + (0.5 + 0.5 * Math.sin(elapsed * 2.6)) * 1.15;

            for (let i = 0; i < this.hexTiles.length; i++) {
                const tile = this.hexTiles[i];
                if (!tile.navigable && !tile.monumentGlowGroup && !tile.labelSprite && !tile.propModel) continue;
                const isOccupied = occupiedHexKeys.has(`${tile.q},${tile.r}`);

                // A. Fade the tile's baseMesh & rimMesh when occupied by a ship
                if (tile.baseMesh && tile.baseMesh.material) {
                    const targetBaseOp = isOccupied ? 0.20 : tile.defaultBaseOpacity;
                    if (Math.abs(tile.baseMesh.material.opacity - targetBaseOp) > 0.008) {
                        tile.baseMesh.material.opacity += (targetBaseOp - tile.baseMesh.material.opacity) * lerpRate;
                    }
                }
                if (tile.rimMesh && tile.rimMesh.material) {
                    const targetRimOp = isOccupied ? 0.04 : tile.defaultRimOpacity;
                    if (Math.abs(tile.rimMesh.material.opacity - targetRimOp) > 0.005) {
                        tile.rimMesh.material.opacity += (targetRimOp - tile.rimMesh.material.opacity) * lerpRate;
                    }
                }

                // B. Animate, hover-boost (+10% scale + brighter emissive rim) & gently fade when occupied by a ship
                const isHoveredPOI = Boolean(this.hoveredHex === tile && (tile.monumentId || tile.isPort || tile.resourceType || tile.hasNPC));
                if (tile.propModel) {
                    const bs = (tile.propModel.userData && tile.propModel.userData.baseScale) || { x: 1.0, y: 1.0, z: 1.0 };
                    const isDepletedRes = Boolean(tile.resourceType && tile.resourceCooldown > 0);
                    // Khi đang hồi: thu gọn ngang 0.62x và ép thấp chiều cao 0.45x để phân biệt tức thì với mỏ Sẵn Sàng
                    let multX = isDepletedRes ? 0.62 : 1.0;
                    let multY = isDepletedRes ? 0.45 : 1.0;
                    let multZ = isDepletedRes ? 0.62 : 1.0;

                    if (!isDepletedRes && tile.resourceRecoverBounceStart) {
                        const bounceProgress = (nowMs - tile.resourceRecoverBounceStart) / 350;
                        if (bounceProgress >= 0 && bounceProgress < 1) {
                            const pop = 1.0 + Math.sin(bounceProgress * Math.PI) * 0.16;
                            multX *= pop;
                            multY *= pop * 1.04;
                            multZ *= pop;
                        } else if (bounceProgress >= 1) {
                            tile.resourceRecoverBounceStart = 0;
                        }
                    }

                    if (isOccupied) {
                        multX *= 0.72; multY *= 0.72; multZ *= 0.72;
                    } else if (isHoveredPOI) {
                        multX *= 1.10; multY *= 1.10; multZ *= 1.10;
                    }

                    const tx = bs.x * multX;
                    const ty = bs.y * multY;
                    const tz = bs.z * multZ;
                    if (Math.abs(tile.propModel.scale.x - tx) > 0.005 || Math.abs(tile.propModel.scale.y - ty) > 0.005 || Math.abs(tile.propModel.scale.z - tz) > 0.005) {
                        tile.propModel.scale.set(
                            tile.propModel.scale.x + (tx - tile.propModel.scale.x) * lerpRate,
                            tile.propModel.scale.y + (ty - tile.propModel.scale.y) * lerpRate,
                            tile.propModel.scale.z + (tz - tile.propModel.scale.z) * lerpRate
                        );
                    }

                    if (tile.poiEmissiveRim && tile.poiEmissiveRim.material) {
                        const baseEm = (tile.poiEmissiveRim.userData && tile.poiEmissiveRim.userData.baseEmissiveIntensity) || 0.85;
                        const targetEm = isHoveredPOI ? 1.65 : (isOccupied ? 0.45 : (isDepletedRes ? 0.14 : baseEm));
                        if (Math.abs((tile.poiEmissiveRim.material.emissiveIntensity || baseEm) - targetEm) > 0.02) {
                            tile.poiEmissiveRim.material.emissiveIntensity =
                                (tile.poiEmissiveRim.material.emissiveIntensity || baseEm) +
                                (targetEm - (tile.poiEmissiveRim.material.emissiveIntensity || baseEm)) * lerpRate;
                        }
                        const targetRimSc = isHoveredPOI ? 1.04 : 1.0;
                        if (Math.abs(tile.poiEmissiveRim.scale.x - targetRimSc) > 0.004) {
                            const ns = tile.poiEmissiveRim.scale.x + (targetRimSc - tile.poiEmissiveRim.scale.x) * lerpRate;
                            tile.poiEmissiveRim.scale.set(ns, 1, ns);
                        }
                    }

                    if (tile.propMeshes && tile.propMeshes.length > 0) {
                        for (let m = 0; m < tile.propMeshes.length; m++) {
                            const pm = tile.propMeshes[m];
                            const mat = pm.material;
                            const origOp = (mat.userData && mat.userData.baseOpacity !== undefined) ? mat.userData.baseOpacity : 1.0;
                            const targetMeshOp = isOccupied ? (origOp * 0.30) : origOp;
                            if (Math.abs(mat.opacity - targetMeshOp) > 0.01) {
                                mat.transparent = true;
                                mat.opacity += (targetMeshOp - mat.opacity) * lerpRate;
                            }
                        }
                    }

                    if (tile.monumentId) {
                        const crown = tile.propModel.userData.relicCrown;
                        if (crown) {
                            const crownBaseY = tile.propModel.userData.crownBaseY || 2.35;
                            crown.rotation.y = elapsed * 1.6;
                            crown.position.y = crownBaseY + Math.sin(elapsed * 2.6 + tile.index) * 0.10;
                        }
                    } else if (tile.isPort) {
                        const crane = tile.propModel.userData.spinY || tile.propModel.userData.craneArm;
                        if (crane) {
                            crane.rotation.y = -0.35 + Math.sin(elapsed * 0.9 + tile.index) * 0.35;
                        }
                        const lantern = tile.propModel.userData.lantern || tile.propModel.userData.lighthouseGlow;
                        if (lantern) {
                            const s = 0.9 + Math.sin(elapsed * 4.0 + tile.index) * 0.18;
                            lantern.scale.set(s, s, s);
                        }
                        if (tile.propModel.userData.lhBeamPivot) {
                            tile.propModel.userData.lhBeamPivot.rotation.y = elapsed * 0.65 + tile.index;
                        }
                    } else if (tile.resourceType) {
                        const ud = tile.propModel.userData;
                        if (ud.spinZ) {
                            ud.spinZ.rotation.z = elapsed * (tile.resourceType === "wood" ? -5.0 : 1.8);
                        }
                        if (ud.spinY) {
                            ud.spinY.rotation.y = elapsed * 1.4;
                        }
                        if (tile.mineFlagGroup && tile.mineFlagGroup.visible && tile.mineFlagGroup.userData && tile.mineFlagGroup.userData.flagPivot) {
                            const fUd = tile.mineFlagGroup.userData;
                            fUd.flagPivot.rotation.y = Math.sin(elapsed * 3.4 + fUd.phase) * 0.24;
                            fUd.flagPivot.rotation.z = Math.cos(elapsed * 2.5 + fUd.phase) * 0.06;
                        }
                    } else if (tile.isReef && tile.propModel.userData && tile.propModel.userData.isReefShoal) {
                        const rud = tile.propModel.userData;
                        if (rud.foamInner) {
                            rud.foamInner.scale.set(reefFoamScale1, reefFoamScale1, 1);
                            rud.foamInner.material.opacity = isOccupied ? 0.18 : (0.55 + reefFoamPulse * 0.14);
                        }
                        if (rud.foamOuter) {
                            rud.foamOuter.scale.set(reefFoamScale2, reefFoamScale2, 1);
                            rud.foamOuter.material.opacity = isOccupied ? 0.14 : (0.42 - reefFoamPulse * 0.12);
                        }
                        if (rud.buoyGroup) {
                            rud.buoyGroup.position.y = 0.02 + Math.sin(elapsed * 2.3 + rud.phase) * 0.035;
                            rud.buoyGroup.rotation.z = Math.sin(elapsed * 1.9 + rud.phase) * 0.08;
                        }
                        if (rud.lampMat) {
                            rud.lampMat.emissiveIntensity = reefLampBlink;
                        }
                    } else if (tile.hasNPC) {
                        // Gentle wave bobbing + rotating radar + slowly spinning golden emissive ring on FDI Ship
                        tile.propModel.position.y = (tile.height - 0.1) + Math.sin(elapsed * 2.4) * 0.04;
                        tile.propModel.rotation.z = Math.sin(elapsed * 1.9) * 0.035;
                        tile.propModel.rotation.x = Math.cos(elapsed * 1.5) * 0.025;
                        if (tile.propModel.userData.radarGroup) {
                            tile.propModel.userData.radarGroup.rotation.y = elapsed * 2.8;
                        }
                        if (tile.propModel.userData.ring) {
                            tile.propModel.userData.ring.rotation.z = elapsed * 0.55;
                        }
                    }
                }

                // C. Animate & fade Monument Sky Beacon, Halo Rings, Orbiting Crystals & Label Sprite
                if (tile.monumentGlowGroup) {
                    const gd = tile.monumentGlowGroup.userData;
                    const isHidden = Boolean(gd.hiddenByState || tile.monumentLocked);
                    if (gd.outerHalo) {
                        gd.outerHalo.visible = !isHidden;
                        if (!isHidden) {
                            const pulse = 1.0 + Math.sin(elapsed * 2.8 + tile.index) * 0.06;
                            gd.outerHalo.scale.set(pulse, pulse, 1);
                            gd.outerHalo.material.opacity = isOccupied ? 0.18 : (0.38 + Math.sin(elapsed * 2.8 + tile.index) * 0.12);
                        }
                    }
                    if (gd.beaconMesh) {
                        gd.beaconMesh.visible = !isHidden;
                        if (!isHidden) {
                            const baseOp = gd.baseOpacity || 0.18;
                            gd.beaconMesh.material.opacity = isOccupied ? (baseOp * 0.45) : (baseOp + Math.sin(elapsed * 2.2 + tile.index) * 0.035);
                        }
                    }
                }
                if (tile.portGlowGroup && tile.portGlowGroup.userData) {
                    const pg = tile.portGlowGroup.userData;
                    const isMine = (pg.mode === "mine");
                    if (pg.seaHalo) {
                        const pulse = isMine ? (1.0 + Math.sin(elapsed * 3.2 + tile.index) * 0.075) : (1.0 + Math.sin(elapsed * 1.8 + tile.index) * 0.03);
                        pg.seaHalo.scale.set(pulse, pulse, 1);
                        pg.seaHalo.material.opacity = isMine
                            ? (0.48 + Math.sin(elapsed * 3.2 + tile.index) * 0.18)
                            : (0.34 + Math.sin(elapsed * 1.8 + tile.index) * 0.08);
                    }
                    if (pg.goldOuterHalo && pg.goldOuterHalo.visible) {
                        const gPulse = 1.0 + Math.sin(elapsed * 3.2 + tile.index) * 0.09;
                        pg.goldOuterHalo.scale.set(gPulse, gPulse, 1);
                        pg.goldOuterHalo.material.opacity = 0.54 + Math.sin(elapsed * 3.2 + tile.index) * 0.22;
                    }
                    if (pg.beaconMesh) {
                        const bOp = pg.baseOpacity || 0.15;
                        pg.beaconMesh.material.opacity = isOccupied ? (bOp * 0.45) : (bOp + Math.sin(elapsed * (isMine ? 3.0 : 1.8) + tile.index) * (isMine ? 0.05 : 0.025));
                    }
                }
                if (tile.propModel && tile.propModel.userData && tile.propModel.userData.flagPivot) {
                    tile.propModel.userData.flagPivot.rotation.y = Math.sin(elapsed * 2.6 + tile.index) * 0.18;
                }
                if (tile.stormRestrictGroup && tile.stormRestrictGroup.userData) {
                    const sg = tile.stormRestrictGroup.userData;
                    if (sg.outerRing) sg.outerRing.rotation.y = elapsed * 1.1;
                    if (sg.innerRing) sg.innerRing.rotation.y = -elapsed * 1.4;
                    if (sg.cloudCluster) {
                        sg.cloudCluster.rotation.y = elapsed * 0.85 + tile.index;
                        sg.cloudCluster.position.y = 1.92 + Math.sin(elapsed * 2.4 + tile.index) * 0.08;
                    }
                }
                if (shouldUpdateLabels) {
                    // Zoom-Level LOD:
                    // - Zoomed out: Show compact icon (🏛️, ⚓) on Monuments/Ports, hide Resource labels (reveal full label on hover!)
                    // - Zoomed in: Show full label on Monuments/Ports & icon on Resources
                    const tutVisActive = Boolean(this.tutorialMapVisibilityActive && this.tutorialAllowedLabelGroups);
                    const tutAllow = this.tutorialAllowedLabelGroups;
                    if (tile.monumentId || tile.isPort) {
                        const grpAllowed = !tutVisActive || tutAllow.has(tile.isPort ? "ports" : "monuments");
                        const showFullLabel = grpAllowed && (!isZoomedOut || isHoveredPOI);
                        if (tile.labelSprite && tile.labelSprite.material) {
                            tile.labelSprite.visible = showFullLabel;
                            if (showFullLabel) {
                                const targetOp = isOccupied ? 0.15 : 0.95;
                                if (Math.abs(tile.labelSprite.material.opacity - targetOp) > 0.01) {
                                    tile.labelSprite.material.opacity += (targetOp - tile.labelSprite.material.opacity) * lerpRate;
                                    anyLabelStillFading = true;
                                }
                            }
                        }
                        if (tile.iconSprite && tile.iconSprite.material) {
                            tile.iconSprite.visible = grpAllowed && !showFullLabel;
                            if (grpAllowed && !showFullLabel) {
                                const targetIconOp = isOccupied ? 0.25 : 0.95;
                                if (Math.abs(tile.iconSprite.material.opacity - targetIconOp) > 0.01) {
                                    tile.iconSprite.material.opacity += (targetIconOp - tile.iconSprite.material.opacity) * lerpRate;
                                    anyLabelStillFading = true;
                                }
                            }
                        }
                    } else if (tile.resourceType) {
                        if (tile.labelSprite && tile.labelSprite.material) {
                            const showResIcon = (!tutVisActive || tutAllow.has("mines")) && (!isZoomedOut || isHoveredPOI);
                            tile.labelSprite.visible = showResIcon;
                            if (showResIcon) {
                                const targetOp = isOccupied ? 0.18 : 0.92;
                                if (Math.abs(tile.labelSprite.material.opacity - targetOp) > 0.01) {
                                    tile.labelSprite.material.opacity += (targetOp - tile.labelSprite.material.opacity) * lerpRate;
                                    anyLabelStillFading = true;
                                }
                            }
                        }
                    } else if (tile.labelSprite && tile.labelSprite.material) {
                        if (tutVisActive && tile.hasNPC && !tutAllow.has("fdi")) {
                            tile.labelSprite.visible = false;
                        } else {
                            tile.labelSprite.visible = true;
                            const targetLabelOp = isOccupied ? 0.15 : 0.95;
                            if (Math.abs(tile.labelSprite.material.opacity - targetLabelOp) > 0.01) {
                                tile.labelSprite.material.opacity += (targetLabelOp - tile.labelSprite.material.opacity) * lerpRate;
                                anyLabelStillFading = true;
                            }
                        }
                    }
                }
            }
            this._hasActiveLabelFade = anyLabelStillFading;

            // 10b. Lightweight Path Preview Chevron Wave & Destination Reticle Animation (Zero Allocations!)
            if (this.pathPreviewAnimItems) {
                const pa = this.pathPreviewAnimItems;
                for (let ci = 0; ci < pa.chevrons.length; ci++) {
                    const ch = pa.chevrons[ci];
                    if (ch.mesh && ch.mesh.material) {
                        const wave = 0.5 + 0.5 * Math.sin(elapsed * 6.4 - ch.orderIdx * 0.85);
                        ch.mesh.material.opacity = 0.50 + wave * 0.50;
                    }
                }
                if (pa.targetOuterRing) {
                    pa.targetOuterRing.rotation.y = elapsed * 1.15;
                }
                if (pa.targetCenterDot) {
                    const sc = 1.0 + Math.sin(elapsed * 4.6) * 0.14;
                    pa.targetCenterDot.scale.set(sc, 1, sc);
                }
            }

            // 10b-2. Tutorial 3D Beacon (Double rings + Light pillar + Big 3D Arrow, zero PointLight, 60 FPS)
            if (this.tutorialBeaconGroup && this.tutorialBeaconGroup.visible) {
                const tb = this.tutorialBeaconGroup.userData;
                if (tb) {
                    if (tb.arrowGroup) {
                        tb.arrowGroup.position.y = (tb.baseArrowY || 4.45) + Math.sin(elapsed * 4.4) * 0.36;
                        tb.arrowGroup.rotation.y = elapsed * 1.15;
                    }
                    if (tb.outerRing) {
                        const wave = (elapsed * 0.85) % 1;
                        const sc = 1.0 + wave * 0.52;
                        tb.outerRing.scale.set(sc, sc, 1);
                        if (tb.pulseRingMat) {
                            tb.pulseRingMat.opacity = (1.0 - wave) * 0.88;
                        }
                    }
                }
            }

            // 10c. Crisp 2D HTML Map Labels 3D -> 2D GPU Projection (60 FPS, zero GC)
            const htmlCamDist = (this.camera && this.controls && typeof this.camera.position.distanceTo === "function")
                ? this.camera.position.distanceTo(this.controls.target)
                : 80;
            this.updateHtmlLabelsProjection(htmlCamDist);

            // 11. Object-Pooled V-Shaped Ship Wake Foam Update (Zero Mesh Alloc/Remove!)
            if (this.wakePool) {
                for (let w = 0; w < this.wakePool.length; w++) {
                    const wp = this.wakePool[w];
                    if (!wp.active) continue;
                    const age = now - wp.birth;
                    if (age >= wp.life) {
                        wp.active = false;
                        wp.mesh.visible = false;
                        continue;
                    }
                    const prog = age / wp.life;
                    wp.mesh.position.x += wp.vx * delta;
                    wp.mesh.position.z += wp.vz * delta;
                    const s = wp.initScale * (1.0 + prog * 1.9);
                    wp.mesh.scale.set(s, 1, s);
                    wp.mat.opacity = (1.0 - prog) * 0.72;
                }
            }

            // 11b. Burst, Lightning Bolt & Monument Trap Effects
            for (let i = this.floatingEffects.length - 1; i >= 0; i--) {
                const fx = this.floatingEffects[i];
                const age = now - fx.birth;
                if (age >= fx.life) {
                    this.effectsGroup.remove(fx.mesh);
                    this.floatingEffects.splice(i, 1);
                    continue;
                }
                const progress = age / fx.life;
                if (fx.type === "wake") {
                    const s = 1 + progress * 2.4;
                    fx.mesh.scale.set(s, s, s);
                    fx.mesh.material.opacity = (1 - progress) * 0.72;
                } else if (fx.type === "burst") {
                    fx.mesh.position.x += fx.vx * 0.016;
                    fx.mesh.position.y += fx.vy * 0.016;
                    fx.mesh.position.z += fx.vz * 0.016;
                    fx.vy -= 5.8 * 0.016;
                    fx.mesh.rotation.x += 0.12;
                    fx.mesh.rotation.y += 0.15;
                    fx.mesh.material.opacity = 1 - progress;
                } else if (fx.type === "lightning_bolt") {
                    const flash = (Math.floor(age / 55) % 2 === 0) ? 1.0 : 0.25;
                    if (fx.beamMat) fx.beamMat.opacity = (1 - progress) * 0.85 * flash;
                    if (fx.ringMesh) {
                        const rs = 1 + progress * 4.5;
                        fx.ringMesh.scale.set(rs, rs, rs);
                    }
                    if (fx.ringMat) fx.ringMat.opacity = (1 - progress) * 0.95;
                } else if (fx.type === "trap_arrow") {
                    if (fx.mesh.position.y > fx.targetY) {
                        fx.mesh.position.y = Math.max(fx.targetY, fx.mesh.position.y + fx.vy * 0.016);
                    }
                } else if (fx.type === "trap_boulder") {
                    fx.mesh.position.x += fx.vx * 0.016;
                    fx.mesh.position.z += fx.vz * 0.016;
                    fx.mesh.position.y += fx.vy * 0.016;
                    if (fx.mesh.position.y <= fx.floorY) {
                        fx.mesh.position.y = fx.floorY;
                        fx.vy = Math.abs(fx.vy) * 0.45;
                    } else {
                        fx.vy -= 12.0 * 0.016;
                    }
                    fx.mesh.rotation.x += 0.16;
                    fx.mesh.rotation.z += 0.14;
                }
            }

            // 12 & 13. Main Menu Scenic Auto-Orbit OR In-Match Camera Pan / Follow Lock
            if (this.menuOrbitMode) {
                this.menuOrbitAngle += delta * 0.095;
                const orbitRadius = 74;
                const centerX = 0;
                const centerZ = 2;
                this.camera.position.x = centerX + Math.sin(this.menuOrbitAngle) * orbitRadius;
                this.camera.position.z = centerZ + Math.cos(this.menuOrbitAngle) * orbitRadius;
                this.camera.position.y = 54 + Math.sin(this.menuOrbitAngle * 0.7) * 4;
                this.controls.target.set(centerX, 0, centerZ);
            } else {
                // 12. WASD / Arrow Keys Camera Panning (Up / Down / Left / Right relative to camera heading)
                if (this.keyState && (this.keyState.w || this.keyState.s || this.keyState.a || this.keyState.d)) {
                    const moveF = (this.keyState.w ? 1 : 0) - (this.keyState.s ? 1 : 0);
                    const moveR = (this.keyState.d ? 1 : 0) - (this.keyState.a ? 1 : 0);
                    if (moveF !== 0 || moveR !== 0) {
                        const fx = this.controls.target.x - this.camera.position.x;
                        const fz = this.controls.target.z - this.camera.position.z;
                        const fLen = Math.hypot(fx, fz) || 1;
                        const dirX = fx / fLen;
                        const dirZ = fz / fLen;
                        const rightX = -dirZ;
                        const rightZ = dirX;
                        const panSpeed = 42 * delta;
                        const dx = (dirX * moveF + rightX * moveR) * panSpeed;
                        const dz = (dirZ * moveF + rightZ * moveR) * panSpeed;
                        const maxBound = 75;
                        this.controls.target.x = Math.max(-maxBound, Math.min(maxBound, this.controls.target.x + dx));
                        this.controls.target.z = Math.max(-maxBound, Math.min(maxBound, this.controls.target.z + dz));
                        this.camera.position.x += dx;
                        this.camera.position.z += dz;
                    }
                }

                // 13. Smooth Camera Follow Lock ("Thêm nút khóa góc nhìn để có thể tự di theo thuyền")
                if (this.cameraLockEnabled && this.cameraLockShipKey) {
                    const lockedShip = this.shipMeshes.get(this.cameraLockShipKey);
                    if (lockedShip) {
                        const dx = lockedShip.position.x - this.controls.target.x;
                        const dz = lockedShip.position.z - this.controls.target.z;
                        if (Math.hypot(dx, dz) > 0.005) {
                            const lerpFactor = Math.min(1, delta * 9.5);
                            this.controls.target.x += dx * lerpFactor;
                            this.controls.target.z += dz * lerpFactor;
                            this.camera.position.x += dx * lerpFactor;
                            this.camera.position.z += dz * lerpFactor;
                        }
                    }
                }
            }

            this.controls.update();
            this.renderer.render(this.scene, this.camera);
        };

        this._resumeRenderLoop = () => {
            if (this._webglContextLost || (typeof document !== "undefined" && document.hidden)) return;
            this._renderLoopPaused = false;
            if (!this._rafId) {
                if (this.clock) this.clock.getDelta();
                animate();
            }
        };

        // Chống sập tab & tiết kiệm pin/GPU khi người chơi chuyển ứng dụng (không ảnh hưởng socket hay đồng hồ lượt server)
        if (!this._visibilityBound && typeof document !== "undefined" && typeof document.addEventListener === "function") {
            this._visibilityBound = true;
            document.addEventListener("visibilitychange", () => {
                if (document.hidden) {
                    this._renderLoopPaused = true;
                    if (this._rafId) {
                        cancelAnimationFrame(this._rafId);
                        this._rafId = null;
                    }
                } else {
                    this._resumeRenderLoop();
                }
            });
        }

        animate();
    }
}

window.World3D = World3D;
