/* Aurora — diorama noturno. O primeiro script continua dono da simulação. */
(async () => {
  const host = document.querySelector(".screen");
  const canvas = document.createElement("canvas");
  canvas.id = "world3d";
  host.prepend(canvas);
  const fallback = document.getElementById("world");
  try {
    const THREE = await import("https://cdn.jsdelivr.net/npm/three@0.180.0/build/three.module.js");
    const mobile = matchMedia("(max-width: 800px)").matches;
    const renderer = new THREE.WebGLRenderer({ canvas, antialias: !mobile, alpha: false, powerPreference: "high-performance" });
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, mobile ? 1.75 : 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color("#070d18");
    scene.fog = new THREE.Fog("#070d18", 24, 50);
    const camera = new THREE.OrthographicCamera(-13, 13, 8.125, -8.125, 0.1, 120);
    const cameraOffset = new THREE.Vector3(17, 20, 17);
    camera.position.copy(cameraOffset);
    camera.lookAt(0, 0, 0);
    const camTarget = new THREE.Vector3();
    const camDesired = new THREE.Vector3();

    scene.add(new THREE.HemisphereLight(0x9bb7d6, 0x243028, 0.42));
    const sun = new THREE.DirectionalLight(0xc9d7ef, 0.62);
    sun.position.set(-14, 22, 8);
    sun.castShadow = true;
    sun.shadow.mapSize.set(mobile ? 1024 : 2048, mobile ? 1024 : 2048);
    Object.assign(sun.shadow.camera, { left: -22, right: 22, top: 22, bottom: -22, near: 0.5, far: 60 });
    sun.shadow.bias = -0.0004;
    scene.add(sun);

    const mat = (c, r = 0.9, m = 0, e = null, ei = 0) =>
      new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: m, emissive: e || "#000", emissiveIntensity: ei });
    const M = {
      stone: mat("#3e4a5c"),
      stone2: mat("#5b6778"),
      wall: mat("#6a7584"),
      ground: mat("#2a3442"),
      snow: mat("#d5e0e4", 0.72),
      edge: mat("#121820"),
      roof: mat("#1b2330"),
      wood: mat("#6a4634", 0.84),
      wood2: mat("#8a5a3c", 0.8),
      dark: mat("#1a2030"),
      gold: mat("#e7c47b", 0.42, 0.35),
      ice: mat("#9bd9e5", 0.35, 0.08, "#1a4a55", 0.25),
      leaf: mat("#2f5c50"),
      leaf2: mat("#3e6b5c"),
      bark: mat("#4a3428"),
      glass: mat("#9fd4de", 0.18, 0.12, "#14343c", 0.2),
      warm: mat("#ffb15a", 0.4, 0, "#ff9a3c", 1.35),
      seal: mat("#9d4e43"),
      moss: mat("#3f6b52"),
      cloth: mat("#c9d4de", 0.85),
      skin: mat("#d9aa88", 0.7),
      hair: mat("#3c2e28", 0.75),
    };
    const discMat = {
      warm: new THREE.MeshBasicMaterial({ color: "#ffb15a", transparent: true, opacity: 0.38, depthWrite: false, side: THREE.DoubleSide }),
      cool: new THREE.MeshBasicMaterial({ color: "#7f9ec4", transparent: true, opacity: 0.22, depthWrite: false, side: THREE.DoubleSide }),
      green: new THREE.MeshBasicMaterial({ color: "#6fbf8a", transparent: true, opacity: 0.28, depthWrite: false, side: THREE.DoubleSide }),
      gold: new THREE.MeshBasicMaterial({ color: "#e7c47b", transparent: true, opacity: 0.32, depthWrite: false, side: THREE.DoubleSide }),
      ice: new THREE.MeshBasicMaterial({ color: "#9bd9e5", transparent: true, opacity: 0.3, depthWrite: false, side: THREE.DoubleSide }),
      moss: new THREE.MeshBasicMaterial({ color: "#3f6b52", transparent: true, opacity: 0.28, depthWrite: false, side: THREE.DoubleSide }),
    };
    const FX = {};
    const fxMat = (hex) => {
      if (!FX[hex]) FX[hex] = new THREE.MeshBasicMaterial({ color: hex, transparent: true, opacity: 0.9, depthWrite: false });
      return FX[hex];
    };

    const GEO = {
      box: new THREE.BoxGeometry(1, 1, 1),
      cyl: new THREE.CylinderGeometry(1, 1, 1, 8),
      sph: new THREE.SphereGeometry(1, 10, 8),
      cone: new THREE.ConeGeometry(1, 1, 7),
      disc: new THREE.CircleGeometry(1, 14),
      octa: new THREE.OctahedronGeometry(1),
    };

    const skyMat = new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      fog: false,
      uniforms: { uTime: { value: 0 } },
      vertexShader: "varying vec3 vP; void main(){ vP=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }",
      fragmentShader: `
        varying vec3 vP; uniform float uTime;
        void main(){
          vec3 n=normalize(vP);
          vec3 col=mix(vec3(0.035,0.05,0.09), vec3(0.015,0.02,0.045), smoothstep(-0.05,0.55,n.y));
          float a=sin(n.x*7.0+n.z*2.2+uTime*0.35);
          float b=sin(n.x*3.4-n.z*6.0+2.0+uTime*0.22);
          float ha=smoothstep(0.15,0.7,n.y)*smoothstep(0.62,0.12,abs(a))*0.42;
          float hb=smoothstep(0.1,0.65,n.y)*smoothstep(0.55,0.1,abs(b))*0.32;
          col+=vec3(0.05,0.45,0.42)*ha+vec3(0.32,0.16,0.48)*hb;
          gl_FragColor=vec4(col,1.0);
        }`,
    });
    const sky = new THREE.Mesh(new THREE.SphereGeometry(80, 24, 16), skyMat);
    sky.frustumCulled = false;
    sky.renderOrder = -1;
    scene.add(sky);

    const world = new THREE.Group();
    scene.add(world);
    const actorRoot = new THREE.Group();
    scene.add(actorRoot);
    const spellRoot = new THREE.Group();
    actorRoot.add(spellRoot);

    let queues = {};
    let lightN = 0;
    let actors = [];
    let noteMeshes = [];
    let snowField = null;
    let drift = null;
    let lastScene = "";
    let lastX = 999;
    let lastZ = 999;
    let walkTime = 0;
    let shownCast = 0;
    const clock = new THREE.Clock();
    const dumped = new Set();

    function put(kind, material, x, y, z, sx = 1, sy = 1, sz = 1, rx = 0, ry = 0, rz = 0) {
      const k = kind + material.uuid;
      if (!queues[k]) queues[k] = { geo: GEO[kind], mat: material, items: [] };
      queues[k].items.push(x, y, z, rx, ry, rz, sx, sy, sz);
    }
    function flush() {
      const dummy = new THREE.Object3D();
      for (const q of Object.values(queues)) {
        if (!q.items.length) continue;
        const mesh = new THREE.InstancedMesh(q.geo, q.mat, q.items.length / 9);
        mesh.userData.keepGeo = true;
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        mesh.frustumCulled = false;
        for (let i = 0; i < q.items.length; i += 9) {
          dummy.position.set(q.items[i], q.items[i + 1], q.items[i + 2]);
          dummy.rotation.set(q.items[i + 3], q.items[i + 4], q.items[i + 5]);
          dummy.scale.set(q.items[i + 6], q.items[i + 7], q.items[i + 8]);
          dummy.updateMatrix();
          mesh.setMatrixAt(i / 9, dummy.matrix);
        }
        world.add(mesh);
      }
      queues = {};
    }
    function glow(x, y, z, hex, intensity, dist, disc = "warm", scale = null) {
      put("disc", discMat[disc] || discMat.warm, x, 0.04, z, scale || dist * 0.42, scale || dist * 0.42, 1, -Math.PI / 2, 0, 0);
      if (lightN >= 6) return;
      const l = new THREE.PointLight(hex, intensity, dist, 2);
      l.position.set(x, y, z);
      world.add(l);
      lightN++;
    }
    function disposeTree(o) {
      o.traverse((n) => {
        if (n.geometry && !n.userData.keepGeo) n.geometry.dispose();
        const mats = [].concat(n.material || []);
        mats.forEach((m) => {
          if (m && m.userData && m.userData.owned && !dumped.has(m.uuid)) {
            dumped.add(m.uuid);
            if (m.map) m.map.dispose();
            m.dispose();
          }
        });
      });
    }
    function clearWorld() {
      dumped.clear();
      const old = [...world.children];
      old.forEach((o) => world.remove(o));
      old.forEach(disposeTree);
      actors.forEach((a) => {
        scene.remove(a.root);
        disposeTree(a.root);
      });
      actors = [];
      noteMeshes = [];
      drift = null;
      lightN = 0;
      queues = {};
      if (snowField) {
        scene.remove(snowField);
        snowField.geometry.dispose();
        snowField = null;
      }
    }
    function slab(w, d, top) {
      const a = new THREE.Mesh(GEO.box, top);
      a.userData.keepGeo = true;
      a.scale.set(w, 0.4, d);
      a.position.y = -0.2;
      a.receiveShadow = true;
      world.add(a);
      const b = new THREE.Mesh(GEO.box, M.edge);
      b.userData.keepGeo = true;
      b.scale.set(w + 0.55, 0.5, d + 0.55);
      b.position.y = -0.62;
      world.add(b);
    }
    function wall(x, z, len, rot = 0, h = 3.5, face = 1) {
      put("box", M.stone, x, h / 2, z, len, h, 0.72, 0, rot, 0);
      put("box", M.snow, x, h + 0.08, z, len, 0.14, 0.86, 0, rot, 0);
      const n = Math.max(2, Math.floor(len / 1.15));
      for (let i = 0; i < n; i++) {
        const t = -len / 2 + (i + 0.5) * (len / n);
        const ox = Math.cos(rot) * t;
        const oz = Math.sin(rot) * t;
        const fx = -Math.sin(rot) * 0.4 * face;
        const fz = Math.cos(rot) * 0.4 * face;
        put("box", M.stone2, x + ox, h + 0.32, z + oz, 0.52, 0.5, 0.78, 0, rot, 0);
        if (i % 2 === 0) put("box", M.warm, x + ox + fx, 1.55, z + oz + fz, 0.4, 0.52, 0.08, 0, rot, 0);
      }
    }
    function tower(x, z, h = 5) {
      put("cyl", M.stone, x, h / 2, z, 1.05, h, 1.05);
      put("cyl", M.stone2, x, h + 0.12, z, 1.28, 0.24, 1.28);
      put("cone", M.roof, x, h + 1.25, z, 1.05, 2.1, 1.05);
      put("sph", M.snow, x, h + 0.28, z, 1.15, 0.16, 1.15);
      put("box", M.warm, x + 0.95, 2.1, z, 0.08, 0.62, 0.28);
    }
    function tree(x, z, s = 1) {
      put("cyl", M.bark, x, 0.7 * s, z, 0.11 * s, 1.4 * s, 0.11 * s);
      const clumps = [[0, 1.55, 0, 0.62], [0.32, 1.25, 0.12, 0.42], [-0.28, 1.32, -0.1, 0.46], [0.08, 1.9, 0.05, 0.36], [-0.12, 1.15, 0.28, 0.34]];
      clumps.forEach((c, i) => put("sph", i % 2 ? M.leaf : M.leaf2, x + c[0] * s, c[1] * s, z + c[2] * s, c[3] * s, c[3] * s * 0.82, c[3] * s));
    }
    function lantern(x, z, disc = "warm") {
      put("cyl", M.dark, x, 1.15, z, 0.06, 2.3, 0.06);
      put("box", M.dark, x, 2.35, z, 0.36, 0.08, 0.36);
      put("box", M.warm, x, 2.15, z, 0.26, 0.38, 0.26);
      glow(x, 2.2, z, 0xffb15a, 1.35, 7, disc, 1.7);
    }
    function bench(x, z, rot = 0) {
      put("box", M.wood2, x, 0.52, z, 1.45, 0.1, 0.48, 0, rot, 0);
      put("box", M.wood, x, 0.78, z, 1.45, 0.42, 0.08, 0, rot, 0);
      put("box", M.wood, x - 0.6, 0.28, z, 0.1, 0.5, 0.42, 0, rot, 0);
      put("box", M.wood, x + 0.6, 0.28, z, 0.1, 0.5, 0.42, 0, rot, 0);
    }
    function barrel(x, z) {
      put("cyl", M.wood, x, 0.38, z, 0.3, 0.7, 0.3);
      put("cyl", M.dark, x, 0.58, z, 0.33, 0.06, 0.33);
      put("cyl", M.dark, x, 0.22, z, 0.33, 0.06, 0.33);
    }
    function crate(x, z) {
      put("box", M.wood, x, 0.32, z, 0.62, 0.58, 0.62);
      put("box", M.wood2, x, 0.64, z, 0.66, 0.06, 0.08);
    }
    function sign(x, z) {
      put("cyl", M.dark, x, 0.75, z, 0.05, 1.5, 0.05);
      put("box", M.wall, x, 1.4, z, 0.78, 0.5, 0.07);
      put("box", M.gold, x, 1.4, z + 0.05, 0.5, 0.28, 0.02);
    }
    function door(x, z) {
      put("box", M.wood2, x, 1.25, z, 1.15, 2.4, 0.16);
      put("box", M.gold, x, 2.5, z, 1.4, 0.16, 0.28);
      put("box", M.stone2, x - 0.62, 1.25, z, 0.16, 2.5, 0.28);
      put("box", M.stone2, x + 0.62, 1.25, z, 0.16, 2.5, 0.28);
      put("disc", discMat.warm, x, 0.05, z + 0.7, 0.7, 0.7, 1, -Math.PI / 2, 0, 0);
    }
    function shell(w, d, floor, windows = true) {
      slab(w, d, floor);
      const hz = -d / 2 + 0.35;
      put("box", M.wall, 0, 1.7, hz, w - 0.8, 3.4, 0.4);
      put("box", M.wall, -w / 2 + 0.25, 1.5, 0, 0.4, 3, d - 1);
      put("box", M.wall, w / 2 - 0.25, 1.5, 0, 0.4, 3, d - 1);
      put("box", M.wood, 0, 0.12, 0.2, w - 1.4, 0.1, 0.22);
      if (windows) {
        put("box", M.gold, -2.1, 1.75, hz + 0.26, 0.9, 1.1, 0.05);
        put("box", M.gold, 2.1, 1.75, hz + 0.26, 0.9, 1.1, 0.05);
        put("box", M.warm, -2.1, 1.75, hz + 0.3, 0.62, 0.82, 0.06);
        put("box", M.warm, 2.1, 1.75, hz + 0.3, 0.62, 0.82, 0.06);
        glow(-2.1, 1.4, hz + 1.4, 0xffc48a, 0.45, 5, "warm", 1.3);
      }
    }
    function path(x0, z0, x1, z1, n = 16) {
      for (let i = 0; i < n; i++) {
        const t = n === 1 ? 0 : i / (n - 1);
        const x = x0 + (x1 - x0) * t + Math.sin(i * 1.7) * 0.22;
        const z = z0 + (z1 - z0) * t + Math.cos(i * 1.3) * 0.12;
        const s = 0.32 + ((i * 5) % 4) * 0.035;
        put("cyl", (i * 3) % 5 === 0 ? M.ice : M.stone2, x, 0.05, z, s, 0.07, s * 1.15, 0, i * 0.5, 0);
      }
    }
    function bed(x, z) {
      put("box", M.wood, x, 0.28, z, 1.25, 0.32, 2.15);
      put("box", M.cloth, x, 0.48, z, 1.15, 0.1, 1.95);
      put("box", M.snow, x, 0.56, z - 0.65, 1.1, 0.08, 0.5);
      put("box", M.wood2, x, 0.85, z - 1.02, 1.28, 0.7, 0.08);
      put("cyl", M.wood2, x - 0.55, 1.15, z - 0.95, 0.045, 1.4, 0.045);
      put("cyl", M.wood2, x + 0.55, 1.15, z - 0.95, 0.045, 1.4, 0.045);
    }
    function owl(x, z) {
      put("cyl", M.wood, x, 0.65, z, 0.045, 1.3, 0.045);
      put("sph", M.bark, x, 1.35, z, 0.2, 0.26, 0.18);
      put("sph", M.snow, x, 1.55, z, 0.14, 0.12, 0.13);
      put("sph", M.dark, x - 0.06, 1.4, z + 0.12, 0.035, 0.035, 0.035);
      put("sph", M.dark, x + 0.06, 1.4, z + 0.12, 0.035, 0.035, 0.035);
      put("cone", M.gold, x, 1.36, z + 0.18, 0.04, 0.1, 0.04, Math.PI / 2, 0, 0);
    }
    function banner(x, z, cloth, metal) {
      put("cyl", M.dark, x, 1.6, z, 0.05, 3.2, 0.05);
      put("box", cloth, x, 1.35, z, 0.08, 1.5, 0.7);
      put("box", metal, x, 2.2, z, 0.1, 0.12, 0.78);
    }
    function houseColor(house) {
      if (house === "Brumafria") return "#9bd9e5";
      if (house === "Raizalta") return "#3f6b52";
      return "#e7c47b";
    }
    function label(text) {
      const c = document.createElement("canvas");
      c.width = 256;
      c.height = 64;
      const g = c.getContext("2d");
      g.font = "700 26px sans-serif";
      g.textAlign = "center";
      g.lineWidth = 6;
      g.strokeStyle = "#0b1220";
      g.strokeText(text, 128, 42);
      g.fillStyle = "#f4efe4";
      g.fillText(text, 128, 42);
      const tex = new THREE.CanvasTexture(c);
      tex.colorSpace = THREE.SRGBColorSpace;
      const material = new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false });
      material.userData.owned = true;
      const s = new THREE.Sprite(material);
      s.scale.set(2.6, 0.65, 1);
      s.position.y = 2.45;
      return s;
    }
    function makeCharacter(color, hero) {
      const root = new THREE.Group();
      const body = new THREE.Group();
      root.add(body);
      const robe = mat(color, 0.82);
      robe.userData.owned = true;
      const scarfMat = mat(hero ? "#e7c47b" : "#c5d0d8", 0.5, 0.1);
      scarfMat.userData.owned = true;
      const torso = new THREE.Mesh(GEO.cyl, robe);
      torso.userData.keepGeo = true;
      torso.scale.set(0.34, 0.85, 0.28);
      torso.position.y = 1.05;
      torso.castShadow = true;
      body.add(torso);
      const head = new THREE.Mesh(GEO.sph, M.skin);
      head.userData.keepGeo = true;
      head.scale.set(0.24, 0.26, 0.24);
      head.position.y = 1.72;
      body.add(head);
      const hair = new THREE.Mesh(GEO.sph, M.hair);
      hair.userData.keepGeo = true;
      hair.scale.set(0.25, 0.14, 0.25);
      hair.position.set(0, 1.9, -0.02);
      body.add(hair);
      [-1, 1].forEach((s) => {
        const eye = new THREE.Mesh(GEO.sph, M.dark);
        eye.userData.keepGeo = true;
        eye.scale.set(0.045, 0.05, 0.04);
        eye.position.set(0.07 * s, 1.74, 0.18);
        body.add(eye);
      });
      const scarf = new THREE.Mesh(GEO.box, scarfMat);
      scarf.userData.keepGeo = true;
      scarf.scale.set(0.5, 0.1, 0.28);
      scarf.position.set(0, 1.4, 0.08);
      body.add(scarf);
      const armL = new THREE.Group();
      const armR = new THREE.Group();
      armL.position.set(-0.32, 1.3, 0);
      armR.position.set(0.32, 1.3, 0);
      [armL, armR].forEach((arm) => {
        const limb = new THREE.Mesh(GEO.cyl, robe);
        limb.userData.keepGeo = true;
        limb.scale.set(0.08, 0.55, 0.08);
        limb.position.y = -0.28;
        arm.add(limb);
      });
      body.add(armL, armR);
      const legL = new THREE.Group();
      const legR = new THREE.Group();
      legL.position.set(-0.12, 0.55, 0);
      legR.position.set(0.12, 0.55, 0);
      [legL, legR].forEach((leg) => {
        const limb = new THREE.Mesh(GEO.cyl, M.dark);
        limb.userData.keepGeo = true;
        limb.scale.set(0.09, 0.5, 0.09);
        limb.position.y = -0.2;
        leg.add(limb);
        const boot = new THREE.Mesh(GEO.box, M.dark);
        boot.userData.keepGeo = true;
        boot.scale.set(0.16, 0.1, 0.28);
        boot.position.set(0, -0.46, 0.05);
        leg.add(boot);
      });
      body.add(legL, legR);
      root.userData = { body, armL, armR, legL, legR, scarfMat, hero };
      return root;
    }
    function addActor(color, x, z, name) {
      const root = makeCharacter(color, false);
      root.position.set(x, 0, z);
      if (name) root.add(label(name));
      scene.add(root);
      actors.push({ root, phase: Math.random() * 6 });
    }
    function prop(o) {
      const { x, z, kind } = o;
      if (kind === "portal" || kind === "exit" || kind === "gate") {
        if (kind === "gate") {
          put("box", M.stone, x - 1.5, 2.2, z, 0.5, 4.4, 0.7);
          put("box", M.stone, x + 1.5, 2.2, z, 0.5, 4.4, 0.7);
          put("box", M.stone2, x, 4.5, z, 3.6, 0.45, 0.8);
          put("box", M.gold, x, 4.15, z, 2.2, 0.12, 0.2);
        }
        door(x, z);
        return;
      }
      if (kind === "lamp") return lantern(x, z);
      if (kind === "rune") {
        put("cyl", M.ice, x, 0.06, z, 1.15, 0.06, 1.15);
        put("octa", M.gold, x, 0.45, z, 0.28, 0.4, 0.28);
        glow(x, 0.6, z, 0xe7c47b, 0.7, 4, "gold", 1.5);
        return;
      }
      if (kind === "note") {
        put("cyl", M.stone2, x, 0.45, z, 0.38, 0.9, 0.38);
        const gemMat = mat("#9bd9e5", 0.3, 0.1, "#7de4ef", 0.15);
        gemMat.userData.owned = true;
        const gem = new THREE.Mesh(GEO.octa, gemMat);
        gem.userData.keepGeo = true;
        gem.scale.set(0.22, 0.3, 0.22);
        gem.position.set(x, 1.05, z);
        world.add(gem);
        noteMeshes.push({ mat: gemMat, note: o.note });
        return;
      }
      if (kind === "crystal") {
        put("octa", M.ice, x, 0.7, z, 0.4, 0.7, 0.4);
        glow(x, 0.8, z, 0x9bd9e5, 0.8, 4.5, "ice", 1.4);
        return;
      }
      if (kind === "plant") {
        put("cyl", M.wood2, x, 0.25, z, 0.32, 0.4, 0.32);
        for (let j = 0; j < 5; j++) put("cone", M.leaf2, x + Math.sin(j) * 0.12, 0.7, z + Math.cos(j) * 0.12, 0.12, 0.55, 0.12, (j - 2) * 0.2, 0, 0);
        return;
      }
      if (kind === "fire") {
        put("box", M.stone, x, 0.5, z, 1.5, 1, 0.65);
        put("cone", M.warm, x, 0.85, z + 0.15, 0.22, 0.7, 0.22);
        glow(x, 0.9, z, 0xffb15a, 1.5, 7, "warm", 2);
        return;
      }
      if (kind === "letter") {
        put("box", M.wood2, x, 0.42, z, 1.3, 0.1, 0.8);
        put("box", M.gold, x, 0.52, z, 0.42, 0.03, 0.28);
        put("sph", M.seal, x, 0.56, z, 0.07, 0.04, 0.07);
        return;
      }
      if (kind === "house") {
        const pair = o.house === "Brumafria" ? [M.ice, M.cloth] : o.house === "Raizalta" ? [M.moss, M.wood2] : [M.gold, M.ice];
        banner(x, z, pair[0], pair[1]);
        return;
      }
      if (kind === "shop" || kind === "bookshop") {
        put("box", kind === "shop" ? M.wood2 : M.wall, x, 1.3, z, 2.4, 2.4, 2);
        put("box", M.roof, x, 2.7, z, 2.8, 0.2, 2.3);
        put("box", M.warm, x, 1.4, z + 1.02, 0.7, 0.7, 0.06);
        put("box", M.gold, x, 2.15, z + 1.05, 1.4, 0.28, 0.06);
        glow(x, 1.3, z + 1.4, 0xffb15a, 0.5, 4, "warm", 1.2);
        return;
      }
      if (kind === "station") {
        put("box", M.stone2, x, 0.2, z, 4, 0.25, 2);
        door(x, z);
        return;
      }
      if (kind === "fountain") {
        put("cyl", M.stone2, x, 0.25, z, 1.1, 0.4, 1.1);
        put("cyl", M.ice, x, 0.5, z, 0.8, 0.16, 0.8);
        put("cyl", M.stone, x, 0.9, z, 0.18, 0.7, 0.18);
        glow(x, 1.1, z, 0x9bd9e5, 0.45, 3.5, "ice", 1.3);
        return;
      }
      if (kind === "board" || kind === "inscription") return sign(x, z);
      if (kind === "photo") {
        put("box", M.wood2, x, 0.85, z, 0.7, 0.9, 0.08);
        put("box", M.wall, x, 0.9, z + 0.05, 0.5, 0.62, 0.03);
        return;
      }
      if (kind === "window") {
        put("box", M.dark, x, 1.5, z, 1.6, 1.1, 0.08);
        put("box", M.ice, x, 1.5, z + 0.05, 1.3, 0.85, 0.04);
        return;
      }
      if (kind === "desk") {
        put("box", M.wood2, x, 0.5, z, 1.6, 0.1, 0.8);
        put("box", M.wood, x, 0.25, z, 1.4, 0.4, 0.7);
        return;
      }
      if (kind === "target") {
        put("cyl", M.stone, x, 0.08, z, 0.9, 0.08, 0.9);
        put("cyl", M.gold, x, 0.12, z, 0.55, 0.06, 0.55);
        return;
      }
      if (kind === "book") {
        put("box", M.wood2, x, 0.45, z, 1.2, 0.1, 0.7);
        put("box", M.cloth, x, 0.52, z, 0.7, 0.04, 0.5);
        put("box", M.gold, x + 0.2, 0.54, z, 0.28, 0.03, 0.4);
        return;
      }
      if (kind === "chest") {
        put("box", M.wood, x, 0.32, z, 0.9, 0.5, 0.6);
        put("box", M.gold, x, 0.6, z, 0.94, 0.16, 0.64);
        put("box", M.gold, x, 0.45, z + 0.32, 0.12, 0.12, 0.04);
        return;
      }
      put("box", M.wood2, x, 0.4, z, 0.8, 0.7, 0.8);
    }
    function snow(count) {
      const positions = new Float32Array(count * 3);
      const vel = new Float32Array(count);
      for (let i = 0; i < count; i++) {
        positions[i * 3] = (Math.random() - 0.5) * 28;
        positions[i * 3 + 1] = Math.random() * 14;
        positions[i * 3 + 2] = (Math.random() - 0.5) * 24;
        vel[i] = 0.5 + Math.random() * 0.8;
      }
      const geo = new THREE.BufferGeometry();
      geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
      snowField = new THREE.Points(geo, new THREE.PointsMaterial({ color: 0xffffff, size: 0.07, transparent: true, opacity: 0.8, depthWrite: false }));
      snowField.userData.vel = vel;
      scene.add(snowField);
    }
    function dress(id) {
      if (id === "courtyard") {
        slab(24, 20, M.ground);
        wall(-3.2, -7.2, 7.2, 0, 3.6);
        wall(4.6, -7.2, 6.4, 0, 3.6);
        wall(-8.6, -2.2, 9.5, Math.PI / 2, 3.6, -1);
        tower(-8.8, -7.2, 5.4);
        tower(-8.8, 2.4, 4.6);
        tower(7.6, -7.2, 4.8);
        path(0, 5, 0, -6, 18);
        lantern(-4.2, -2); lantern(3.2, 1.2); lantern(5.4, -3.4); lantern(-2, 4);
        tree(-6, 5, 0.9); tree(6.5, 4.2, 1); tree(7.2, 1.2, 0.75); tree(-5.5, 1.5, 0.8); tree(4, 5.5, 0.7);
        bench(-3.2, 2.2, 0.4); bench(3.4, 2.6, -0.3);
        barrel(-6.4, -1.2); crate(6.2, -1.6); crate(5.6, -1.1);
      } else if (id === "bridge") {
        slab(7, 18, M.stone);
        wall(-2.6, 0, 16, Math.PI / 2, 1.15);
        wall(2.6, 0, 16, Math.PI / 2, 1.15);
        tower(0, 6.2, 3.2); tower(0, -6.2, 3.2);
        lantern(-1.6, 2); lantern(1.6, -2);
        banner(0, 0, M.gold, M.ice);
        path(0, 5, 0, -5, 12);
      } else if (id === "tower") {
        shell(12, 12, M.ground, true);
        for (let i = 0; i < 12; i++) {
          const a = (i / 12) * Math.PI * 2;
          put("box", M.stone2, Math.cos(a) * 2.1, 0.18 + i * 0.22, Math.sin(a) * 2.1, 0.85, 0.16, 0.55);
        }
        put("cyl", M.stone, 0, 2.2, 0, 0.45, 4.4, 0.45);
        lantern(0, 0);
        put("cone", M.roof, 0, 4.6, -4.6, 2.2, 1.4, 2.2);
      } else if (id === "owlery") {
        slab(16, 16, M.ground);
        tower(0, -2, 3.2);
        put("cyl", M.stone2, 0, 3.5, -2, 2.4, 0.25, 2.4);
        owl(-1.2, -1.6); owl(0.3, -2.4); owl(1.1, -1.3);
        put("box", M.gold, 0, 3.15, -2, 1.6, 0.08, 1.2);
        lantern(2.2, 2);
        tree(5, 3, 0.7); tree(-5, 4, 0.8);
      } else if (id === "reserve") {
        slab(24, 20, M.ground);
        path(0, 6, 0, -5, 14);
        for (let i = -8; i <= 8; i += 4) tree(i, -6, 1.15 + (Math.abs(i) % 3) * 0.08);
        tree(-7, 2, 1.3); tree(7, 1, 1.2); tree(-4, 5, 0.9); tree(5, 5, 1);
        put("box", M.stone, -8, 0.4, 1, 1.4, 0.7, 1);
        put("box", M.stone2, 6.5, 0.3, -2, 1, 0.5, 0.8);
        for (let i = -6; i <= 6; i += 2) put("box", M.wood, i, 0.45, 3.5, 0.12, 0.7, 0.5);
        sign(-5, 3.2);
        lantern(2, 1);
      } else if (id === "village") {
        slab(22, 18, M.ground);
        path(-6, 2, 6, 2,2, 14);
        put("box", M.wood2, -5, 1.4, -3, 3.2, 2.6, 2.4);
        put("box", M.roof, -5, 2.9, -3, 3.6, 0.22, 2.8);
        put("box", M.warm, -5, 1.5, -1.7, 0.6, 0.7, 0.06);
        put("box", M.wall, 5, 1.3, -3, 3, 2.4, 2.2);
        put("box", M.roof, 5, 2.7, -3, 3.4, 0.2, 2.6);
        put("box", M.warm, 5, 1.4, -1.8, 0.7, 0.6, 0.06);
        lantern(-1, 0); lantern(2, 4);
        tree(-8, 4, 0.8); tree(8, 3, 0.85); bench(0, 4, 0.2); barrel(7, 1);
      } else if (id === "defense") {
        slab(18, 16, M.ground);
        wall(0, -5.5, 12, 0, 1.6);
        path(0, 4, 0, -2, 8);
        put("box", M.wood, -4, 0.7, 1, 0.15, 1.2, 1.4);
        put("box", M.wood2, -3.7, 1.1, 0.6, 0.7, 0.08, 0.12);
        put("box", M.wood2, -3.7, 0.7, 1.2, 0.55, 0.08, 0.12);
        lantern(-6, -2); lantern(5, -1);
        tree(6, 4, 0.7);
      } else if (id === "home") {
        shell(16, 13, M.wood, true);
        put("box", M.wood2, -1, 0.42, 1.2, 2.2, 0.1, 1.1);
        put("box", M.wood, 2.4, 0.35, 1.4, 0.7, 0.55, 0.7);
        lantern(3, -3);
      } else if (id === "hall") {
        shell(20, 16, M.ground, true);
        [-4, 4].forEach((x) => [-1, 2].forEach((z) => {
          put("cyl", M.wall, x, 1.7, z, 0.28, 3.4, 0.28);
          put("cyl", M.gold, x, 3.5, z, 0.4, 0.14, 0.4);
        }));
        put("box", M.wood2, 0, 0.5, 1.5, 7, 0.12, 1.15);
        glow(0, 2.6, 0, 0xffb15a, 0.9, 8, "warm", 2.2);
      } else if (id === "wing") {
        shell(22, 10, M.ground, true);
        for (let i = -8; i <= 8; i += 4) {
          put("box", M.stone2, i, 2.3, -1, 0.35, 2.2, 2.4);
        }
        put("box", M.gold, 0, 0.06, 0, 1.5, 0.04, 7);
        glow(0, 2.2, -2, 0xffc48a, 0.4, 5, "warm", 1.2);
      } else if (id === "classroom") {
        shell(18, 14, M.ground, true);
        [-5, -2, 2, 5].forEach((x) => {
          put("box", M.wood2, x, 0.45, 2, 1.5, 0.1, 0.7);
          put("box", M.wood, x, 0.22, 2, 1.3, 0.35, 0.6);
        });
        put("box", M.wall, 0, 1.5, -5.6, 3.2, 1.6, 0.1);
        put("box", M.dark, 0, 1.55, -5.5, 2.6, 1.2, 0.06);
      } else if (id === "herbology") {
        shell(18, 14, M.ground, false);
        for (let i = -3; i <= 3; i++) {
          put("box", M.glass, i * 1.3, 2.3, -5.4, 0.08, 2.6, 0.08);
          put("box", M.wood2, i * 1.3, 3.6, -1, 0.1, 0.1, 8);
        }
        put("cyl", M.wood, -4, 0.25, 2, 0.28, 0.35, 0.28);
        put("cone", M.leaf, -4, 0.7, 2, 0.2, 0.6, 0.2);
        glow(3, 1.6, 2, 0xffb15a, 0.55, 5, "warm", 1.3);
        put("disc", discMat.green, 0, 0.05, 1, 3.2, 3.2, 1, -Math.PI / 2, 0, 0);
      } else if (id === "sanctuary") {
        shell(16, 14, M.ground, false);
        const panes = [["#e7c47b", -2.2, "gold"], ["#9bd9e5", 0, "ice"], ["#3f6b52", 2.2, "moss"]];
        panes.forEach(([color, x, key]) => {
          const pm = mat(color, 0.25, 0.05, color, 0.7);
          pm.userData.owned = true;
          const pane = new THREE.Mesh(GEO.box, pm);
          pane.userData.keepGeo = true;
          pane.scale.set(1.1, 2.2, 0.08);
          pane.position.set(x, 1.8, -6.3);
          world.add(pane);
          glow(x, 1.2, -4.5, color, 0.35, 3.2, key, 1.1);
        });
        put("box", M.stone2, 0, 0.4, -3.2, 2.2, 0.7, 0.8);
        put("box", M.gold, 0, 0.8, -3.2, 1.2, 0.1, 0.5);
      } else if (id === "music") {
        shell(14, 12, M.ground, true);
        put("box", M.stone, 0, 1.3, -4.8, 3.4, 1.2, 0.2);
      } else if (id === "library") {
        shell(18, 14, M.wood, true);
        [-6, -2, 2, 6].forEach((x) => {
          put("box", M.wood, x, 1.6, -5.2, 2.2, 3, 0.45);
          const colors = [M.seal, M.ice, M.gold, M.moss];
          let n = 0;
          for (const y of [0.7, 1.3, 1.9, 2.5]) for (const k of [-1, 0, 1]) {
            put("box", colors[n % 4], x + k * 0.45, y, -4.9, 0.28, 0.4, 0.22);
            n++;
          }
        });
        put("box", M.wood2, 0, 0.5, 2, 2.4, 0.12, 1);
        put("cyl", M.gold, 2.2, 0.85, 2, 0.28, 0.28, 0.28);
        put("box", M.wood, -5, 1.2, 1, 0.08, 2.2, 0.5);
      } else if (id === "dormitory") {
        shell(18, 14, M.wood, true);
        bed(-4, 1); bed(-1.2, 1); bed(1.6, 1); bed(4.4, 1);
        put("box", M.gold, 0, 0.04, 0, 2.2, 0.03, 3);
        put("box", M.wood, 4, 0.45, -3, 0.5, 0.8, 0.5);
        put("box", M.cloth, 4, 0.95, -3, 0.35, 0.5, 0.12);
      } else if (id === "train") {
        shell(18, 8, M.dark, false);
        for (let x = -6; x <= 6; x += 3) {
          put("box", M.cloth, x, 0.55, 1.6, 1.8, 0.35, 0.7);
          put("box", M.wood2, x, 0.35, 1.6, 1.9, 0.2, 0.8);
          put("box", M.ice, x, 1.55, -3.5, 1.5, 0.8, 0.06);
          put("box", M.wood, x, 2.15, 0, 1.7, 0.15, 0.45);
        }
        const hills = new THREE.Group();
        const hill = new THREE.Mesh(GEO.cone, M.stone);
        hill.userData.keepGeo = true;
        hill.scale.set(2.6, 1.8, 1.8);
        hill.position.set(0, 0.9, -5.5);
        hills.add(hill);
        const hill2 = new THREE.Mesh(GEO.cone, M.roof);
        hill2.userData.keepGeo = true;
        hill2.scale.set(1.8, 2.4, 1.6);
        hill2.position.set(3.2, 1.1, -6);
        hills.add(hill2);
        drift = hills;
        hills.position.set(4, 0, 0);
        world.add(hills);
      } else {
        slab(18, 14, M.ground);
        lantern(0, -2);
      }
    }
    function buildScene(id, defs) {
      clearWorld();
      const indoor = ["home", "hall", "library", "classroom", "herbology", "dormitory", "music", "tower", "wing", "sanctuary", "train"].includes(id);
      const morning = id === "home";
      scene.background.set(morning ? "#8aa4b5" : "#070d18");
      scene.fog.color.set(morning ? "#8aa4b5" : indoor ? "#101826" : "#070d18");
      scene.fog.near = indoor ? 16 : 22;
      scene.fog.far = indoor ? 40 : 48;
      sky.visible = !indoor && !morning;
      dress(id);
      for (const o of defs.objects || []) prop(o);
      for (const n of defs.npcs || []) addActor(n.color || "#668b91", n.x, n.z, n.name);
      flush();
      if (["courtyard", "village", "defense", "bridge", "reserve", "owlery"].includes(id)) snow(id === "courtyard" ? 420 : 260);
      lastScene = id;
    }

    const hero = makeCharacter("#536d91", true);
    actorRoot.add(hero);
    spellRoot.visible = false;

    function sync() {
      const state = window.__auroraState?.();
      if (!state) return;
      const { g, scenes } = state;
      const defs = scenes[g.scene];
      if (!defs) return;
      if (g.scene !== lastScene) buildScene(g.scene, defs);
      const dt = Math.min(clock.getDelta(), 0.05);
      const dx = g.x - lastX;
      const dz = g.z - lastZ;
      const moving = Math.hypot(dx, dz) > 0.001;
      actorRoot.position.set(g.x, 0, g.z);
      const ud = hero.userData;
      if (moving) {
        walkTime += dt * 10;
        hero.rotation.y = Math.atan2(dx, dz);
        const swing = Math.sin(walkTime);
        ud.legL.rotation.x = swing * 0.6;
        ud.legR.rotation.x = -swing * 0.6;
        ud.armL.rotation.x = -swing * 0.4;
        ud.armR.rotation.x = swing * 0.4;
        ud.body.position.y = Math.abs(Math.sin(walkTime * 2)) * 0.04;
      } else {
        ud.legL.rotation.x *= 0.7;
        ud.legR.rotation.x *= 0.7;
        ud.armL.rotation.x *= 0.7;
        ud.armR.rotation.x *= 0.7;
        ud.body.position.y = 0;
      }
      ud.scarfMat.color.set(houseColor(g.house));
      lastX = g.x;
      lastZ = g.z;
      camTarget.set(g.x, 0, g.z);
      camDesired.copy(camTarget).add(cameraOffset);
      const k = 1 - Math.pow(0.001, dt);
      camera.position.lerp(camDesired, k);
      camera.lookAt(camTarget);
      skyMat.uniforms.uTime.value = clock.elapsedTime;
      if (snowField) {
        const p = snowField.geometry.attributes.position.array;
        const vel = snowField.userData.vel;
        for (let i = 0; i < vel.length; i++) {
          p[i * 3] += 0.15 * dt;
          p[i * 3 + 1] -= vel[i] * dt;
          if (p[i * 3 + 1] < 0) {
            p[i * 3 + 1] = 12;
            p[i * 3] = (Math.random() - 0.5) * 28;
          }
        }
        snowField.geometry.attributes.position.needsUpdate = true;
      }
      actors.forEach((a) => {
        a.root.position.y = Math.sin(clock.elapsedTime * 1.4 + a.phase) * 0.03;
      });
      if (noteMeshes.length) {
        const step = g.musicStep || 0;
        noteMeshes.forEach((n) => {
          n.mat.emissiveIntensity = step >= n.note ? 1.3 : 0.08;
        });
      }
      if (drift) {
        drift.position.x -= dt * 0.8;
        if (drift.position.x < -6) drift.position.x = 6;
      }
      const cast = g.lastCast;
      if (cast && cast.t !== shownCast) {
        shownCast = cast.t;
        while (spellRoot.children.length) {
          const c = spellRoot.children.pop();
          disposeTree(c);
        }
        const hex = { lume: "#ffd58a", aqua: "#8de7f2", ventus: "#b9e7c9", shield: "#b5a8ff", music: "#f2a9e8" }[cast.spell] || "#fff";
        const fm = fxMat(hex);
        spellRoot.visible = true;
        spellRoot.scale.setScalar(1);
        if (cast.spell === "lume") {
          const c = new THREE.Mesh(GEO.cone, fm);
          c.userData.keepGeo = true;
          c.scale.set(0.2, 0.7, 0.2);
          c.position.y = 1.35;
          spellRoot.add(c);
        } else if (cast.spell === "aqua") {
          for (let i = 0; i < 3; i++) {
            const c = new THREE.Mesh(GEO.octa, fm);
            c.userData.keepGeo = true;
            c.scale.set(0.12, 0.2, 0.12);
            c.position.set((i - 1) * 0.28, 1.2, 0.2);
            spellRoot.add(c);
          }
        } else if (cast.spell === "ventus") {
          const c = new THREE.Mesh(GEO.box, fm);
          c.userData.keepGeo = true;
          c.scale.set(1.1, 0.08, 0.5);
          c.position.set(0, 1.1, 0.4);
          spellRoot.add(c);
        } else if (cast.spell === "shield") {
          const c = new THREE.Mesh(GEO.sph, fm);
          c.userData.keepGeo = true;
          c.scale.set(0.85, 1, 0.85);
          c.position.y = 1.1;
          spellRoot.add(c);
        } else {
          const c = new THREE.Mesh(GEO.cyl, fm);
          c.userData.keepGeo = true;
          c.scale.set(0.7, 0.05, 0.7);
          c.position.y = 0.08;
          spellRoot.add(c);
        }
      }
      if (shownCast) {
        const age = (performance.now() - shownCast) / (g.lastCast && g.lastCast.spell === "shield" ? 900 : 650);
        spellRoot.visible = age < 1;
        if (age < 1) spellRoot.scale.setScalar(1 + age * 0.35);
      }
    }
    function resize() {
      const r = host.getBoundingClientRect();
      if (!r.width || !r.height) return;
      renderer.setSize(r.width, r.height, false);
      const a = r.width / r.height;
      const h = 8.5;
      camera.left = -h * a;
      camera.right = h * a;
      camera.top = h;
      camera.bottom = -h;
      camera.updateProjectionMatrix();
    }
    const ro = new ResizeObserver(resize);
    ro.observe(host);
    resize();
    if (fallback) fallback.style.opacity = "0";
    (function animate() {
      requestAnimationFrame(animate);
      sync();
      renderer.render(scene, camera);
    })();
  } catch (e) {
    console.error("Aurora 2.5D renderer failed", e);
    canvas.remove();
    if (fallback) fallback.style.opacity = "1";
  }
})();
