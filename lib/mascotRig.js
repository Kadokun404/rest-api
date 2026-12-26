import * as THREE from "three";

// Procedural crisp pixel-art CanvasTexture helper (authentic Minecraft-cute style)
function makePixelTexture(w, h, drawFn) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const ctx = c.getContext("2d");
  ctx.imageSmoothingEnabled = false;
  drawFn(ctx, w, h);
  const tex = new THREE.CanvasTexture(c);
  tex.magFilter = THREE.NearestFilter;
  tex.minFilter = THREE.NearestFilter;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeFaceTexture(state = "open") {
  // 16x16 face grid
  return makePixelTexture(16, 16, (ctx) => {
    // Soft peach skin base
    ctx.fillStyle = "#f7e0d4";
    ctx.fillRect(0, 0, 16, 16);

    // Subtle upper forehead shadow under bangs
    ctx.fillStyle = "#ebd0c2";
    ctx.fillRect(0, 0, 16, 3);

    // Hair bang wisps hanging slightly onto top of face
    ctx.fillStyle = "#48322a";
    ctx.fillRect(0, 0, 16, 3);
    ctx.fillRect(0, 3, 2, 5);
    ctx.fillRect(14, 3, 2, 5);
    ctx.fillRect(2, 3, 2, 2);
    ctx.fillRect(5, 3, 2, 3);
    ctx.fillRect(8, 3, 3, 2);
    ctx.fillRect(12, 3, 2, 3);

    // Rosy blush cheeks
    ctx.fillStyle = "#efa0ad";
    ctx.fillRect(1, 11, 3, 2);
    ctx.fillRect(12, 11, 3, 2);
    ctx.fillStyle = "#f5bcc5";
    ctx.fillRect(2, 11, 1, 1);
    ctx.fillRect(13, 11, 1, 1);

    if (state === "open") {
      // Sparkling dark brown eyes
      ctx.fillStyle = "#36201a";
      ctx.fillRect(3, 8, 3, 3);
      ctx.fillRect(10, 8, 3, 3);
      ctx.fillStyle = "#5c3b32";
      ctx.fillRect(3, 10, 3, 1);
      ctx.fillRect(10, 10, 3, 1);
      // Crisp white specular highlights
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(3, 8, 1, 1);
      ctx.fillRect(10, 8, 1, 1);
      ctx.fillStyle = "#f9dce2";
      ctx.fillRect(5, 10, 1, 1);
      ctx.fillRect(12, 10, 1, 1);
    } else if (state === "blink") {
      // Peaceful closed blink line
      ctx.fillStyle = "#36201a";
      ctx.fillRect(3, 10, 3, 1);
      ctx.fillRect(10, 10, 3, 1);
    } else {
      // Happy smiling ^ ^ eyes
      ctx.fillStyle = "#36201a";
      ctx.fillRect(3, 9, 3, 2);
      ctx.fillRect(10, 9, 3, 2);
      ctx.fillStyle = "#f7e0d4";
      ctx.fillRect(4, 10, 1, 1);
      ctx.fillRect(11, 10, 1, 1);
    }

    // Sweet tiny mouth
    if (state === "happy") {
      ctx.fillStyle = "#c96e7d";
      ctx.fillRect(7, 13, 2, 1);
      ctx.fillStyle = "#e8909f";
      ctx.fillRect(7, 12, 2, 1);
    } else {
      ctx.fillStyle = "#c97d87";
      ctx.fillRect(7, 13, 2, 1);
    }
  });
}

function makeDressTexture() {
  return makePixelTexture(16, 16, (ctx) => {
    // Ivory cream fabric base
    ctx.fillStyle = "#f5ede4";
    ctx.fillRect(0, 0, 16, 16);

    // Subtle fabric vertical fold tint
    ctx.fillStyle = "#ece0d4";
    ctx.fillRect(3, 0, 1, 16);
    ctx.fillRect(12, 0, 1, 16);

    // Dusty-rose cottagecore cross floral pattern
    ctx.fillStyle = "#d398a6";
    const crosses = [
      [2, 2], [9, 1], [13, 5],
      [5, 6], [1, 10], [8, 10],
      [13, 12], [4, 14]
    ];
    for (const [x, y] of crosses) {
      ctx.fillRect(x, y - 1, 1, 3);
      ctx.fillRect(x - 1, y, 3, 1);
      ctx.fillStyle = "#e5bac4";
      ctx.fillRect(x, y, 1, 1);
      ctx.fillStyle = "#d398a6";
    }
  });
}

function makeHairTexture() {
  return makePixelTexture(8, 8, (ctx) => {
    ctx.fillStyle = "#48322a";
    ctx.fillRect(0, 0, 8, 8);
    ctx.fillStyle = "#593e35";
    ctx.fillRect(1, 0, 2, 8);
    ctx.fillRect(5, 2, 1, 6);
    ctx.fillStyle = "#3a2720";
    ctx.fillRect(0, 4, 1, 4);
    ctx.fillRect(7, 0, 1, 5);
  });
}

function makeCardiganTexture() {
  return makePixelTexture(8, 8, (ctx) => {
    ctx.fillStyle = "#be7d8e";
    ctx.fillRect(0, 0, 8, 8);
    ctx.fillStyle = "#c98c9c";
    ctx.fillRect(1, 0, 2, 8);
    ctx.fillStyle = "#ad6d7e";
    ctx.fillRect(6, 0, 2, 8);
  });
}

export function createMascotRig() {
  const root = new THREE.Group();

  // Textures
  const faceOpen = makeFaceTexture("open");
  const faceBlink = makeFaceTexture("blink");
  const faceHappy = makeFaceTexture("happy");
  const dressTex = makeDressTexture();
  const hairTex = makeHairTexture();
  const cardiTex = makeCardiganTexture();

  // Soft matte vinyl/clay toy materials
  const matSkin = new THREE.MeshStandardMaterial({ color: 0xf7e0d4, roughness: 0.78, metalness: 0.02 });
  const matFace = new THREE.MeshStandardMaterial({ map: faceOpen, roughness: 0.78, metalness: 0.02 });
  const matHair = new THREE.MeshStandardMaterial({ map: hairTex, roughness: 0.85, metalness: 0.02 });
  const matHairDark = new THREE.MeshStandardMaterial({ color: 0x3b2821, roughness: 0.88 });
  const matCardi = new THREE.MeshStandardMaterial({ map: cardiTex, roughness: 0.82 });
  const matRuffle = new THREE.MeshStandardMaterial({ color: 0xb16f81, roughness: 0.82 });
  const matDress = new THREE.MeshStandardMaterial({ map: dressTex, roughness: 0.82 });
  const matBow = new THREE.MeshStandardMaterial({ color: 0xe69eb0, roughness: 0.65 });
  const matBowKnot = new THREE.MeshStandardMaterial({ color: 0xd47e94, roughness: 0.6 });
  const matShoe = new THREE.MeshStandardMaterial({ color: 0x8e6b62, roughness: 0.72 });
  const matSock = new THREE.MeshStandardMaterial({ color: 0xf5eee8, roughness: 0.85 });
  const matHeart = new THREE.MeshStandardMaterial({
    color: 0xe88ba4,
    emissive: 0x993355,
    emissiveIntensity: 0.25,
    roughness: 0.45
  });

  // -------------------------------------------------------------------------
  // BODY / TORSO + PLEATED DRESS (base anchored cleanly at y = 0 feet)
  // -------------------------------------------------------------------------
  const bodyGroup = new THREE.Group();
  bodyGroup.position.set(0, 0.72, 0);
  root.add(bodyGroup);

  // Upper cardigan chest
  const chest = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.56, 0.36), matCardi);
  chest.position.set(0, 0.56, 0);
  bodyGroup.add(chest);

  // Ivory pinafore front apron over cardigan
  const apron = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.50, 0.38), matDress);
  apron.position.set(0, 0.52, 0.005);
  bodyGroup.add(apron);

  // Tiny pink bow on dress chest
  const chestBow = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.09, 0.05), matBow);
  chestBow.position.set(0.08, 0.63, 0.20);
  bodyGroup.add(chestBow);

  // Gently flared cottagecore skirt (2 layered boxes for cute 3D volume)
  const skirtTop = new THREE.Mesh(new THREE.BoxGeometry(0.74, 0.34, 0.46), matDress);
  skirtTop.position.set(0, 0.17, 0);
  bodyGroup.add(skirtTop);

  const skirtBot = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.36, 0.56), matDress);
  skirtBot.position.set(0, -0.14, 0);
  bodyGroup.add(skirtBot);

  // Tiny neck
  const neck = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.14, 0.22), matSkin);
  neck.position.set(0, 0.88, 0);
  bodyGroup.add(neck);

  // -------------------------------------------------------------------------
  // HEAD + LAYERED HAIR + PINK RIBBON BOW
  // -------------------------------------------------------------------------
  const headPivot = new THREE.Group();
  headPivot.position.set(0, 0.92, 0);
  bodyGroup.add(headPivot);

  const headMaterials = [matSkin, matSkin, matHair, matSkin, matFace, matHair];
  const head = new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.82, 0.82), headMaterials);
  head.position.set(0, 0.42, 0);
  headPivot.add(head);

  // Outer hair cap (top + sides + back) for crisp 3D depth
  const hairTop = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.24, 0.90), matHair);
  hairTop.position.set(0, 0.78, 0);
  headPivot.add(hairTop);

  const hairCrown = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.11, 0.78), matHairDark);
  hairCrown.position.set(0, 0.92, -0.02);
  headPivot.add(hairCrown);

  // Left & Right side hair locks
  const hairSideL = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.84, 0.86), matHair);
  hairSideL.position.set(-0.46, 0.38, 0);
  headPivot.add(hairSideL);

  const hairSideR = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.84, 0.86), matHair);
  hairSideR.position.set(0.46, 0.38, 0);
  headPivot.add(hairSideR);

  // Front hair bangs volume
  const bangL = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.22, 0.10), matHair);
  bangL.position.set(-0.28, 0.67, 0.43);
  headPivot.add(bangL);

  const bangR = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.20, 0.10), matHair);
  bangR.position.set(0.24, 0.68, 0.43);
  headPivot.add(bangR);

  const bangM = new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.14, 0.08), matHair);
  bangM.position.set(-0.02, 0.71, 0.44);
  headPivot.add(bangM);

  // Side curly front strands framing cheeks
  const strandL = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.48, 0.14), matHairDark);
  strandL.position.set(-0.42, 0.10, 0.36);
  headPivot.add(strandL);

  const strandR = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.56, 0.14), matHairDark);
  strandR.position.set(0.42, 0.06, 0.36);
  headPivot.add(strandR);

  // 3D Pink Ribbon Bow on her left side (viewer right)
  const bowGroup = new THREE.Group();
  bowGroup.position.set(0.46, 0.62, 0.28);
  bowGroup.rotation.y = 0.65;
  bowGroup.rotation.z = -0.18;
  headPivot.add(bowGroup);

  const bowWingL = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.14, 0.09), matBow);
  bowWingL.position.set(-0.12, 0, 0);
  bowWingL.rotation.z = 0.2;
  bowGroup.add(bowWingL);

  const bowWingR = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.14, 0.09), matBow);
  bowWingR.position.set(0.12, 0, 0);
  bowWingR.rotation.z = -0.2;
  bowGroup.add(bowWingR);

  const bowKnot = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.10, 0.11), matBowKnot);
  bowGroup.add(bowKnot);

  const tailL = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.24, 0.05), matBow);
  tailL.position.set(-0.06, -0.14, -0.02);
  tailL.rotation.z = 0.18;
  bowGroup.add(tailL);

  const tailR = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.28, 0.05), matBow);
  tailR.position.set(0.06, -0.16, -0.02);
  tailR.rotation.z = -0.14;
  bowGroup.add(tailR);

  // Cascading Back Hair Pivot (sways dynamically when walking/jumping!)
  const hairBackPivot = new THREE.Group();
  hairBackPivot.position.set(0, 0.56, -0.34);
  headPivot.add(hairBackPivot);

  const hairBackMain = new THREE.Mesh(new THREE.BoxGeometry(0.96, 1.15, 0.22), matHair);
  hairBackMain.position.set(0, -0.52, -0.04);
  hairBackPivot.add(hairBackMain);

  const hairBackTip = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.36, 0.18), matHairDark);
  hairBackTip.position.set(0, -1.16, -0.04);
  hairBackPivot.add(hairBackTip);

  // -------------------------------------------------------------------------
  // ARMS (with ruffled dusty-rose cardigan cuffs!)
  // -------------------------------------------------------------------------
  function buildArm(side) {
    const pivot = new THREE.Group();
    pivot.position.set(side * 0.46, 0.78, 0);

    const sleeve = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.56, 0.28), matCardi);
    sleeve.position.set(0, -0.22, 0);
    pivot.add(sleeve);

    const ruffle = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.10, 0.34), matRuffle);
    ruffle.position.set(0, -0.50, 0);
    pivot.add(ruffle);

    const hand = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.22, 0.22), matSkin);
    hand.position.set(0, -0.62, 0);
    pivot.add(hand);

    return pivot;
  }

  const armL = buildArm(-1);
  const armR = buildArm(1);
  bodyGroup.add(armL);
  bodyGroup.add(armR);

  // -------------------------------------------------------------------------
  // LEGS (with socks + cute shoes, anchored at y = 0!)
  // -------------------------------------------------------------------------
  function buildLeg(side) {
    const pivot = new THREE.Group();
    pivot.position.set(side * 0.19, 0.52, 0);

    const calf = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.34, 0.24), matSock);
    calf.position.set(0, -0.24, 0);
    pivot.add(calf);

    const shoe = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.15, 0.34), matShoe);
    shoe.position.set(0, -0.445, 0.04);
    pivot.add(shoe);

    return pivot;
  }

  const legL = buildLeg(-1);
  const legR = buildLeg(1);
  root.add(legL);
  root.add(legR);

  // Tiny floating 3D heart companion visible on cheer/wave/hero
  const heartGroup = new THREE.Group();
  const h1 = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.11, 0.06), matHeart);
  const h2 = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.11, 0.06), matHeart);
  const h3 = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.14, 0.06), matHeart);
  h1.position.set(-0.06, 0.05, 0);
  h2.position.set(0.06, 0.05, 0);
  h3.position.set(0, -0.02, 0);
  h3.rotation.z = Math.PI / 4;
  heartGroup.add(h1, h2, h3);
  heartGroup.position.set(0.72, 2.0, 0.12);
  heartGroup.scale.setScalar(0.001);
  root.add(heartGroup);

  function setFace(mode) {
    const target = mode === "blink" ? faceBlink : mode === "happy" ? faceHappy : faceOpen;
    if (matFace.map !== target) {
      matFace.map = target;
      matFace.needsUpdate = true;
    }
  }

  // Smooth procedural animation frame updater
  function updateAnimation(t, mode, blinkAmount, heartStrength) {
    // Default gentle idle breathing
    bodyGroup.position.y = 0.72 + Math.sin(t * 3.1) * 0.022;
    bodyGroup.rotation.x = 0;
    legL.position.y = 0.52;
    legR.position.y = 0.52;

    if (mode === "walk") {
      const w = t * 10.5;
      const swing = Math.sin(w);
      legL.rotation.x = swing * 0.68;
      legR.rotation.x = -swing * 0.68;
      armL.rotation.x = -swing * 0.55;
      armR.rotation.x = swing * 0.55;
      armL.rotation.z = -0.14;
      armR.rotation.z = 0.14;
      bodyGroup.position.y = 0.72 + Math.abs(Math.sin(w)) * 0.075;
      bodyGroup.rotation.x = 0.08;
      headPivot.rotation.x = Math.sin(w * 2) * 0.04;
      headPivot.rotation.y = Math.sin(t * 1.8) * 0.10;
      headPivot.rotation.z = Math.sin(w) * 0.05;
      hairBackPivot.rotation.x = 0.16 + Math.abs(swing) * 0.18;
      setFace(blinkAmount > 0.5 ? "blink" : "open");
    } else if (mode === "jump") {
      legL.rotation.x = -0.45;
      legR.rotation.x = 0.35;
      armL.rotation.x = -0.25;
      armR.rotation.x = -0.25;
      armL.rotation.z = -2.25;
      armR.rotation.z = 2.25;
      bodyGroup.rotation.x = 0.12;
      headPivot.rotation.x = -0.10;
      headPivot.rotation.z = 0;
      hairBackPivot.rotation.x = 0.48;
      setFace("happy");
    } else if (mode === "wave") {
      legL.rotation.x = Math.sin(t * 2.2) * 0.05;
      legR.rotation.x = -Math.sin(t * 2.2) * 0.05;
      armR.rotation.z = 2.35 + Math.sin(t * 8.5) * 0.38;
      armR.rotation.x = -0.18;
      armL.rotation.z = -0.16;
      armL.rotation.x = Math.sin(t * 2.2) * 0.06;
      headPivot.rotation.z = Math.sin(t * 2.4) * 0.08;
      headPivot.rotation.y = Math.sin(t * 1.3) * 0.14;
      hairBackPivot.rotation.x = 0.08 + Math.sin(t * 2.6) * 0.05;
      setFace("happy");
    } else if (mode === "cheer") {
      const c = t * 11;
      legL.rotation.x = Math.sin(c) * 0.32;
      legR.rotation.x = -Math.sin(c) * 0.32;
      armL.rotation.z = -2.55 + Math.sin(c) * 0.25;
      armR.rotation.z = 2.55 - Math.sin(c) * 0.25;
      armL.rotation.x = -0.1;
      armR.rotation.x = -0.1;
      bodyGroup.position.y = 0.72 + Math.abs(Math.sin(c)) * 0.12;
      headPivot.rotation.z = Math.sin(c * 0.5) * 0.12;
      hairBackPivot.rotation.x = 0.28 + Math.abs(Math.sin(c)) * 0.18;
      setFace("happy");
    } else if (mode === "sit") {
      bodyGroup.position.y = 0.44 + Math.sin(t * 2.5) * 0.015;
      legL.position.y = 0.34;
      legR.position.y = 0.34;
      legL.rotation.x = -1.35 + Math.sin(t * 3.8) * 0.22;
      legR.rotation.x = -1.35 - Math.sin(t * 3.8) * 0.22;
      armL.rotation.x = -0.45;
      armR.rotation.x = -0.45;
      armL.rotation.z = -0.25;
      armR.rotation.z = 0.25;
      headPivot.rotation.y = Math.sin(t * 1.1) * 0.18;
      headPivot.rotation.z = Math.sin(t * 1.5) * 0.06;
      hairBackPivot.rotation.x = 0.12;
      setFace(blinkAmount > 0.5 ? "blink" : "happy");
    } else if (mode === "think") {
      legL.rotation.x = 0;
      legR.rotation.x = 0;
      armR.rotation.x = -1.35;
      armR.rotation.z = 0.35;
      armL.rotation.x = 0;
      armL.rotation.z = -0.15;
      headPivot.rotation.z = 0.22 + Math.sin(t * 1.7) * 0.05;
      headPivot.rotation.y = Math.sin(t * 1.0) * 0.15;
      hairBackPivot.rotation.x = 0.08;
      setFace(blinkAmount > 0.5 ? "blink" : "open");
    } else {
      // Relaxed cute idle
      legL.rotation.x = 0;
      legR.rotation.x = 0;
      armL.rotation.z = -0.14 - Math.sin(t * 2.1) * 0.04;
      armR.rotation.z = 0.14 + Math.sin(t * 2.1) * 0.04;
      armL.rotation.x = 0;
      armR.rotation.x = 0;
      headPivot.rotation.y = Math.sin(t * 0.9) * 0.22;
      headPivot.rotation.z = Math.sin(t * 1.3) * 0.05;
      headPivot.rotation.x = Math.sin(t * 1.5) * 0.03;
      hairBackPivot.rotation.x = 0.06 + Math.sin(t * 2.2) * 0.03;
      setFace(blinkAmount > 0.5 ? "blink" : "open");
    }

    // Floating pastel 3D heart
    const hs = Math.max(0.001, heartStrength);
    heartGroup.scale.setScalar(hs);
    heartGroup.position.y = 2.02 + Math.sin(t * 4.0) * 0.14;
    heartGroup.rotation.y = t * 2.2;
  }

  function dispose() {
    root.traverse((obj) => {
      if (obj.isMesh) {
        obj.geometry?.dispose();
        if (Array.isArray(obj.material)) obj.material.forEach((m) => m.dispose());
        else obj.material?.dispose();
      }
    });
    faceOpen.dispose();
    faceBlink.dispose();
    faceHappy.dispose();
    dressTex.dispose();
    hairTex.dispose();
    cardiTex.dispose();
  }

  return { root, updateAnimation, dispose };
}
