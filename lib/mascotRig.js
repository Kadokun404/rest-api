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
    } else if (state === "dizzy") {
      // Extra rosy dizzy cheeks
      ctx.fillStyle = "#f38ca0";
      ctx.fillRect(1, 11, 3, 2);
      ctx.fillRect(12, 11, 3, 2);
      // Crisp swirl / spiral @ @ dizzy eyes
      ctx.fillStyle = "#36201a";
      // Left spiral box
      ctx.fillRect(2, 7, 4, 1);
      ctx.fillRect(2, 8, 1, 3);
      ctx.fillRect(5, 8, 1, 2);
      ctx.fillRect(3, 10, 3, 1);
      ctx.fillRect(3, 8, 1, 1);
      ctx.fillStyle = "#8a6258";
      ctx.fillRect(4, 9, 1, 1);
      // Right spiral box
      ctx.fillStyle = "#36201a";
      ctx.fillRect(10, 7, 4, 1);
      ctx.fillRect(10, 8, 1, 2);
      ctx.fillRect(13, 8, 1, 3);
      ctx.fillRect(10, 10, 3, 1);
      ctx.fillRect(12, 8, 1, 1);
      ctx.fillStyle = "#8a6258";
      ctx.fillRect(11, 9, 1, 1);
    } else if (state === "angry_shout" || state === "angry_pout") {
      // Puffed bright angry blush cheeks
      ctx.fillStyle = "#eb758b";
      ctx.fillRect(1, 10, 3, 2);
      ctx.fillRect(12, 10, 3, 2);
      // Angry slanted eyebrows \ /
      ctx.fillStyle = "#2d1a14";
      ctx.fillRect(2, 6, 2, 1);
      ctx.fillRect(4, 7, 2, 1);
      ctx.fillRect(12, 6, 2, 1);
      ctx.fillRect(10, 7, 2, 1);
      // Sharp determined grumpy eyes
      ctx.fillStyle = "#2e1812";
      ctx.fillRect(3, 8, 3, 2);
      ctx.fillRect(10, 8, 3, 2);
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(3, 8, 1, 1);
      ctx.fillRect(12, 8, 1, 1);
    } else if (state === "grabbed") {
      // Surprised wide-eyed expression while picked up / thrown!
      ctx.fillStyle = "#f498aa";
      ctx.fillRect(1, 11, 3, 2);
      ctx.fillRect(12, 11, 3, 2);
      // Raised surprised eyebrows
      ctx.fillStyle = "#3b241c";
      ctx.fillRect(3, 6, 3, 1);
      ctx.fillRect(10, 6, 3, 1);
      // Big surprised eyes with bright highlights
      ctx.fillStyle = "#2e1812";
      ctx.fillRect(3, 8, 3, 3);
      ctx.fillRect(10, 8, 3, 3);
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(3, 8, 2, 1);
      ctx.fillRect(10, 8, 2, 1);
      ctx.fillRect(5, 10, 1, 1);
      ctx.fillRect(12, 10, 1, 1);
    } else if (state === "sleepy") {
      // Peaceful drowsy closed crescent eyes
      ctx.fillStyle = "#36201a";
      ctx.fillRect(3, 10, 3, 1);
      ctx.fillRect(10, 10, 3, 1);
      ctx.fillRect(3, 9, 1, 1);
      ctx.fillRect(12, 9, 1, 1);
    } else if (state === "wink") {
      // Playful wink (left open sparkle, right cheeky > curve)
      ctx.fillStyle = "#36201a";
      ctx.fillRect(3, 8, 3, 3);
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(3, 8, 1, 1);
      ctx.fillStyle = "#36201a";
      ctx.fillRect(10, 8, 2, 1);
      ctx.fillRect(11, 9, 2, 1);
      ctx.fillRect(10, 10, 2, 1);
    } else if (state === "shy") {
      // Extra rosy shy cheeks with cute soft downcast gaze
      ctx.fillStyle = "#f28ca1";
      ctx.fillRect(1, 10, 4, 2);
      ctx.fillRect(11, 10, 4, 2);
      ctx.fillStyle = "#f7beca";
      ctx.fillRect(2, 10, 1, 1);
      ctx.fillRect(13, 10, 1, 1);
      ctx.fillStyle = "#36201a";
      ctx.fillRect(3, 9, 3, 2);
      ctx.fillRect(10, 9, 3, 2);
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(3, 9, 1, 1);
      ctx.fillRect(10, 9, 1, 1);
    } else if (state === "curious") {
      // Slightly wider curious eyes looking closely
      ctx.fillStyle = "#36201a";
      ctx.fillRect(3, 7, 3, 4);
      ctx.fillRect(10, 7, 3, 4);
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(3, 7, 1, 1);
      ctx.fillRect(10, 7, 1, 1);
      ctx.fillRect(5, 9, 1, 1);
      ctx.fillRect(12, 9, 1, 1);
    } else {
      // Happy smiling ^ ^ eyes
      ctx.fillStyle = "#36201a";
      ctx.fillRect(3, 9, 3, 2);
      ctx.fillRect(10, 9, 3, 2);
      ctx.fillStyle = "#f7e0d4";
      ctx.fillRect(4, 10, 1, 1);
      ctx.fillRect(11, 10, 1, 1);
    }

    // Sweet / dizzy / angry / surprised / sleepy / wink / shy / curious mouths
    if (state === "happy") {
      ctx.fillStyle = "#c96e7d";
      ctx.fillRect(7, 13, 2, 1);
      ctx.fillStyle = "#e8909f";
      ctx.fillRect(7, 12, 2, 1);
    } else if (state === "grabbed") {
      // Tiny startled "o" mouth
      ctx.fillStyle = "#a64c5c";
      ctx.fillRect(7, 12, 2, 2);
      ctx.fillStyle = "#f29aac";
      ctx.fillRect(7, 13, 2, 1);
    } else if (state === "sleepy") {
      // Tiny relaxed dot mouth
      ctx.fillStyle = "#c97d87";
      ctx.fillRect(7, 13, 2, 1);
    } else if (state === "wink") {
      // Cheeky little smiling mouth
      ctx.fillStyle = "#b85f70";
      ctx.fillRect(6, 13, 4, 1);
      ctx.fillStyle = "#eb8fa0";
      ctx.fillRect(7, 12, 2, 1);
    } else if (state === "shy") {
      // Tiny soft hesitant smile
      ctx.fillStyle = "#b86d7a";
      ctx.fillRect(7, 13, 1, 1);
      ctx.fillRect(8, 12, 1, 1);
    } else if (state === "curious") {
      // Cute curious cat mouth / tiny o
      ctx.fillStyle = "#b05f6e";
      ctx.fillRect(6, 13, 1, 1);
      ctx.fillRect(8, 13, 1, 1);
      ctx.fillRect(7, 12, 1, 1);
    } else if (state === "dizzy") {
      // Squiggly wavy ~ mouth
      ctx.fillStyle = "#a85665";
      ctx.fillRect(5, 13, 2, 1);
      ctx.fillRect(7, 12, 2, 1);
      ctx.fillRect(9, 13, 2, 1);
    } else if (state === "angry_shout") {
      // Wide open yelling angry mouth!
      ctx.fillStyle = "#6e2634";
      ctx.fillRect(5, 11, 6, 3);
      ctx.fillStyle = "#4d1520";
      ctx.fillRect(6, 11, 4, 2);
      ctx.fillStyle = "#ea7c91";
      ctx.fillRect(6, 13, 4, 1);
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(6, 11, 4, 1);
    } else if (state === "angry_pout") {
      // Cute grumpy pouting frown (cemberut!)
      ctx.fillStyle = "#8a3c4a";
      ctx.fillRect(6, 12, 4, 1);
      ctx.fillRect(5, 13, 1, 1);
      ctx.fillRect(10, 13, 1, 1);
      ctx.fillStyle = "#d98292";
      ctx.fillRect(7, 13, 2, 1);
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
  const faceDizzy = makeFaceTexture("dizzy");
  const faceAngryShout = makeFaceTexture("angry_shout");
  const faceAngryPout = makeFaceTexture("angry_pout");
  const faceGrabbed = makeFaceTexture("grabbed");
  const faceSleepy = makeFaceTexture("sleepy");
  const faceWink = makeFaceTexture("wink");
  const faceShy = makeFaceTexture("shy");
  const faceCurious = makeFaceTexture("curious");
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

  // Orbiting 3D dizzy stars halo above head (shown when dizzy or angry-dizzy!)
  const matStar = new THREE.MeshStandardMaterial({
    color: 0xffc83d,
    emissive: 0xd97706,
    emissiveIntensity: 0.72,
    roughness: 0.3
  });
  const dizzyGroup = new THREE.Group();
  dizzyGroup.position.set(0, 2.74, 0);
  for (let i = 0; i < 3; i += 1) {
    const a = (Math.PI * 2 * i) / 3;
    const star = new THREE.Mesh(new THREE.OctahedronGeometry(0.145, 0), matStar);
    star.position.set(Math.cos(a) * 0.62, Math.sin(a * 2) * 0.06, Math.sin(a) * 0.38);
    dizzyGroup.add(star);
  }
  dizzyGroup.scale.setScalar(0.001);
  root.add(dizzyGroup);

  // Pulsing 3D anime anger vein pop (#) beside upper-right temple
  const matAnger = new THREE.MeshStandardMaterial({
    color: 0xf43f5e,
    emissive: 0xbe123c,
    emissiveIntensity: 0.65,
    roughness: 0.35
  });
  const angerGroup = new THREE.Group();
  const aBar1 = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.06, 0.06), matAnger);
  const aBar2 = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.06, 0.06), matAnger);
  const aBar3 = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.16, 0.06), matAnger);
  const aBar4 = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.16, 0.06), matAnger);
  aBar1.position.set(-0.10, 0.07, 0);
  aBar1.rotation.z = -0.35;
  aBar2.position.set(0.10, -0.07, 0);
  aBar2.rotation.z = -0.35;
  aBar3.position.set(0.07, 0.10, 0);
  aBar3.rotation.z = -0.35;
  aBar4.position.set(-0.07, -0.10, 0);
  aBar4.rotation.z = -0.35;
  angerGroup.add(aBar1, aBar2, aBar3, aBar4);
  angerGroup.position.set(0.68, 2.38, 0.42);
  angerGroup.scale.setScalar(0.001);
  root.add(angerGroup);

  // Cute 3D pastel cottagecore umbrella / parasol (opens while gliding down!)
  const matUmbrellaTop = new THREE.MeshStandardMaterial({ color: 0xe89eb0, roughness: 0.58 });
  const matUmbrellaTrim = new THREE.MeshStandardMaterial({ color: 0xfbf3ec, roughness: 0.72 });
  const matUmbrellaPole = new THREE.MeshStandardMaterial({ color: 0x8a5f4f, roughness: 0.78 });
  const umbrellaGroup = new THREE.Group();
  umbrellaGroup.position.set(0.0, 2.22, 0.06);
  const pole = new THREE.Mesh(new THREE.BoxGeometry(0.07, 1.25, 0.07), matUmbrellaPole);
  pole.position.set(0.42, -0.32, 0);
  const handleHook = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.07, 0.07), matUmbrellaPole);
  handleHook.position.set(0.36, -0.92, 0);
  const canopyMain = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 1.0, 0.44, 8), matUmbrellaTop);
  canopyMain.position.set(0.18, 0.34, 0);
  const canopyPeak = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.14, 0.12), matUmbrellaTrim);
  canopyPeak.position.set(0.18, 0.60, 0);
  const canopyTrim = new THREE.Mesh(new THREE.CylinderGeometry(1.01, 1.07, 0.10, 8), matUmbrellaTrim);
  canopyTrim.position.set(0.18, 0.11, 0);
  umbrellaGroup.add(pole, handleHook, canopyMain, canopyPeak, canopyTrim);
  umbrellaGroup.rotation.z = -0.08;
  umbrellaGroup.scale.setScalar(0.001);
  root.add(umbrellaGroup);

  function setFace(mode) {
    let target = faceOpen;
    if (mode === "blink") target = faceBlink;
    else if (mode === "happy") target = faceHappy;
    else if (mode === "dizzy") target = faceDizzy;
    else if (mode === "angry_shout") target = faceAngryShout;
    else if (mode === "angry_pout") target = faceAngryPout;
    else if (mode === "grabbed") target = faceGrabbed;
    else if (mode === "sleepy") target = faceSleepy;
    else if (mode === "wink") target = faceWink;
    else if (mode === "shy") target = faceShy;
    else if (mode === "curious") target = faceCurious;
    if (matFace.map !== target) {
      matFace.map = target;
      matFace.needsUpdate = true;
    }
  }

  // Smooth procedural animation frame updater
  function updateAnimation(t, mode, blinkAmount, heartStrength, extra = {}) {
    const lookYaw = extra.lookYaw || 0;
    const lookPitch = extra.lookPitch || 0;
    const dragTilt = extra.dragTilt || 0;

    // Default gentle idle breathing & reset rotations
    bodyGroup.position.y = 0.72 + Math.sin(t * 2.6) * 0.018;
    bodyGroup.rotation.x = 0;
    bodyGroup.rotation.z = 0;
    headPivot.rotation.x = 0;
    headPivot.rotation.y = 0;
    headPivot.rotation.z = 0;
    legL.position.y = 0.52;
    legR.position.y = 0.52;

    if (mode === "drag") {
      // Picked up & dangling like an adorable plush toy!
      const fl = t * 14;
      bodyGroup.position.y = 0.74;
      bodyGroup.rotation.z = Math.max(-0.48, Math.min(0.48, dragTilt));
      bodyGroup.rotation.x = -0.08;
      headPivot.rotation.z = -bodyGroup.rotation.z * 0.35 + Math.sin(fl * 0.5) * 0.08;
      headPivot.rotation.y = Math.sin(fl * 0.4) * 0.14;
      armL.rotation.z = -2.35 + Math.sin(fl) * 0.28;
      armR.rotation.z = 2.35 - Math.sin(fl) * 0.28;
      armL.rotation.x = -0.35;
      armR.rotation.x = -0.35;
      legL.rotation.x = Math.sin(fl * 1.15) * 0.65;
      legR.rotation.x = -Math.sin(fl * 1.15) * 0.65;
      hairBackPivot.rotation.x = 0.34 + Math.abs(dragTilt) * 0.42;
      setFace("grabbed");
    } else if (mode === "glide") {
      // Drifting down smoothly holding her cute 3D pastel lace umbrella!
      const sw = Math.sin(t * 4.2);
      bodyGroup.position.y = 0.74 + sw * 0.03;
      bodyGroup.rotation.z = sw * 0.14;
      bodyGroup.rotation.x = 0.05;
      headPivot.rotation.z = -sw * 0.08;
      headPivot.rotation.y = sw * 0.12;
      armR.rotation.z = 1.65;
      armR.rotation.x = -0.58;
      armL.rotation.z = -0.45 + sw * 0.18;
      armL.rotation.x = -0.15;
      legL.rotation.x = 0.24 + sw * 0.14;
      legR.rotation.x = -0.18 - sw * 0.14;
      hairBackPivot.rotation.x = 0.42 + Math.abs(sw) * 0.12;
      setFace("happy");
    } else if (mode === "sleep") {
      // Cozy nap sitting peacefully with slow breathing & head bobbing!
      const br = Math.sin(t * 1.45);
      bodyGroup.position.y = 0.42 + br * 0.018;
      bodyGroup.rotation.x = 0.16 + br * 0.04;
      legL.position.y = 0.34;
      legR.position.y = 0.34;
      legL.rotation.x = -1.42;
      legR.rotation.x = -1.42;
      armL.rotation.x = -0.35;
      armR.rotation.x = -0.35;
      armL.rotation.z = -0.18;
      armR.rotation.z = 0.18;
      headPivot.rotation.x = 0.24 + br * 0.07;
      headPivot.rotation.z = 0.18 + Math.sin(t * 0.9) * 0.04;
      hairBackPivot.rotation.x = 0.06;
      setFace("sleepy");
    } else if (mode === "stretch") {
      // Cozy morning stretch arms high & gentle side sway!
      const st = Math.sin(t * 2.2);
      bodyGroup.position.y = 0.74 + Math.max(0, st) * 0.04;
      bodyGroup.rotation.z = st * 0.11;
      armL.rotation.z = -2.65 + st * 0.16;
      armR.rotation.z = 2.65 + st * 0.16;
      armL.rotation.x = -0.1;
      armR.rotation.x = -0.1;
      legL.rotation.x = 0;
      legR.rotation.x = 0;
      headPivot.rotation.x = -0.12;
      headPivot.rotation.z = -st * 0.08;
      hairBackPivot.rotation.x = 0.18;
      setFace(st > 0.2 ? "sleepy" : "happy");
    } else if (mode === "wink") {
      // Cheeky cute wink pose tilting head & tapping one foot
      legL.rotation.x = 0;
      legR.rotation.x = Math.sin(t * 4.5) * 0.12;
      armR.rotation.z = 1.9;
      armR.rotation.x = -0.65;
      armL.rotation.z = -0.22;
      armL.rotation.x = 0.08;
      headPivot.rotation.z = -0.18 + Math.sin(t * 2.0) * 0.04;
      headPivot.rotation.y = 0.14 + lookYaw * 0.35;
      hairBackPivot.rotation.x = 0.10;
      setFace("wink");
    } else if (mode === "shy") {
      // Extra blush shy pose tucked hands swaying gently
      const sw = Math.sin(t * 2.8);
      bodyGroup.position.y = 0.70 + Math.abs(sw) * 0.015;
      bodyGroup.rotation.z = sw * 0.06;
      armL.rotation.x = -0.78;
      armR.rotation.x = -0.78;
      armL.rotation.z = 0.16;
      armR.rotation.z = -0.16;
      legL.rotation.x = -0.06;
      legR.rotation.x = 0.06;
      headPivot.rotation.x = 0.14;
      headPivot.rotation.y = sw * 0.14;
      headPivot.rotation.z = 0.10;
      hairBackPivot.rotation.x = 0.08;
      setFace("shy");
    } else if (mode === "bounce") {
      // Playful little humming hop-hop!
      const b = Math.abs(Math.sin(t * 7.2));
      bodyGroup.position.y = 0.72 + b * 0.11;
      legL.rotation.x = b * 0.22;
      legR.rotation.x = -b * 0.22;
      armL.rotation.z = -0.45 - b * 0.4;
      armR.rotation.z = 0.45 + b * 0.4;
      armL.rotation.x = -0.15;
      armR.rotation.x = -0.15;
      headPivot.rotation.z = Math.sin(t * 3.6) * 0.12;
      headPivot.rotation.y = Math.sin(t * 2.1) * 0.14;
      hairBackPivot.rotation.x = 0.14 + b * 0.22;
      setFace("happy");
    } else if (mode === "twirl") {
      // Playful skirt-swirling spin dance!
      bodyGroup.position.y = 0.74 + Math.abs(Math.sin(t * 8)) * 0.06;
      bodyGroup.rotation.y = t * 6.4;
      armL.rotation.z = -1.15;
      armR.rotation.z = 1.15;
      armL.rotation.x = 0;
      armR.rotation.x = 0;
      legL.rotation.x = -0.18;
      legR.rotation.x = 0.18;
      headPivot.rotation.z = 0.08;
      hairBackPivot.rotation.x = 0.36;
      setFace("happy");
    } else if (mode === "peek") {
      // Peeking curiously downward when user types inside the payment input!
      bodyGroup.position.y = 0.66 + Math.sin(t * 3.6) * 0.018;
      bodyGroup.rotation.x = 0.22;
      headPivot.rotation.x = 0.26 + lookPitch * 0.25;
      headPivot.rotation.y = lookYaw * 0.65 + Math.sin(t * 2.1) * 0.08;
      headPivot.rotation.z = Math.sin(t * 2.4) * 0.06;
      armL.rotation.z = -0.35;
      armR.rotation.z = 0.35;
      armL.rotation.x = -0.82;
      armR.rotation.x = -0.82;
      legL.rotation.x = 0;
      legR.rotation.x = 0;
      hairBackPivot.rotation.x = 0.26;
      setFace(blinkAmount > 0.5 ? "blink" : "curious");
    } else if (mode === "dizzy") {
      // Loopy wobbling head & swaying body after falling 3x!
      const sw = Math.sin(t * 5.2);
      bodyGroup.position.y = 0.68 + Math.abs(Math.sin(t * 5.2)) * 0.04;
      bodyGroup.rotation.z = sw * 0.22;
      bodyGroup.rotation.x = Math.cos(t * 5.2) * 0.08;
      headPivot.rotation.z = Math.sin(t * 7.8) * 0.32;
      headPivot.rotation.x = Math.cos(t * 7.8) * 0.16;
      headPivot.rotation.y = Math.sin(t * 3.5) * 0.24;
      armL.rotation.z = -1.65 + Math.sin(t * 6.5) * 0.25;
      armR.rotation.z = 1.65 - Math.sin(t * 6.5) * 0.25;
      armL.rotation.x = -0.35;
      armR.rotation.x = -0.35;
      legL.rotation.x = Math.sin(t * 6) * 0.18;
      legR.rotation.x = -Math.sin(t * 6) * 0.18;
      hairBackPivot.rotation.x = 0.22 + Math.abs(sw) * 0.15;
      setFace("dizzy");
    } else if (mode === "angry") {
      // Frantic stomping tantrum yelling "STOP AKU PUSING!!!!" with alternating shout & grumpy pout mouth!
      const sh = t * 24;
      bodyGroup.position.y = 0.72 + Math.abs(Math.sin(sh * 0.5)) * 0.09;
      bodyGroup.rotation.x = 0.13 + Math.sin(sh) * 0.04;
      bodyGroup.rotation.z = Math.sin(sh * 0.6) * 0.08;
      headPivot.rotation.z = Math.sin(sh * 0.5) * 0.14;
      headPivot.rotation.x = -0.05 + Math.sin(sh) * 0.05;
      headPivot.rotation.y = Math.sin(t * 14) * 0.09;
      armL.rotation.z = -2.35 + Math.sin(sh * 0.9) * 0.38;
      armR.rotation.z = 2.35 - Math.sin(sh * 0.9) * 0.38;
      armL.rotation.x = -0.55;
      armR.rotation.x = -0.55;
      legL.rotation.x = Math.sin(sh * 0.7) * 0.36;
      legR.rotation.x = -Math.sin(sh * 0.7) * 0.36;
      hairBackPivot.rotation.x = 0.34 + Math.abs(Math.sin(sh * 0.5)) * 0.16;
      const shoutCycle = Math.floor(t * 4.5) % 3 !== 2;
      setFace(shoutCycle ? "angry_shout" : "angry_pout");
    } else if (mode === "walk") {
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
      headPivot.rotation.y = Math.sin(t * 1.3) * 0.10 + lookYaw * 0.55;
      headPivot.rotation.x = lookPitch * 0.35;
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
      bodyGroup.position.y = 0.44 + Math.sin(t * 2.3) * 0.014;
      legL.position.y = 0.34;
      legR.position.y = 0.34;
      legL.rotation.x = -1.35 + Math.sin(t * 3.2) * 0.20;
      legR.rotation.x = -1.35 - Math.sin(t * 3.2) * 0.20;
      armL.rotation.x = -0.45;
      armR.rotation.x = -0.45;
      armL.rotation.z = -0.25;
      armR.rotation.z = 0.25;
      headPivot.rotation.y = Math.sin(t * 0.85) * 0.08 + lookYaw * 0.65;
      headPivot.rotation.x = lookPitch * 0.35;
      headPivot.rotation.z = Math.sin(t * 1.2) * 0.05;
      hairBackPivot.rotation.x = 0.12;
      setFace(blinkAmount > 0.5 ? "blink" : "open");
    } else if (mode === "think") {
      legL.rotation.x = 0;
      legR.rotation.x = 0;
      armR.rotation.x = -1.35;
      armR.rotation.z = 0.35;
      armL.rotation.x = 0;
      armL.rotation.z = -0.15;
      headPivot.rotation.z = 0.22 + Math.sin(t * 1.7) * 0.05;
      headPivot.rotation.y = Math.sin(t * 1.0) * 0.10 + lookYaw * 0.55;
      headPivot.rotation.x = lookPitch * 0.35;
      hairBackPivot.rotation.x = 0.08;
      setFace(blinkAmount > 0.5 ? "blink" : "curious");
    } else {
      // Calm peaceful resting idle — stays still & breathes softly when untouched!
      legL.rotation.x = 0;
      legR.rotation.x = 0;
      armL.rotation.z = -0.12 - Math.sin(t * 1.9) * 0.025;
      armR.rotation.z = 0.12 + Math.sin(t * 1.9) * 0.025;
      armL.rotation.x = 0;
      armR.rotation.x = 0;
      headPivot.rotation.y = lookYaw * 0.65;
      headPivot.rotation.z = Math.sin(t * 1.1) * 0.025;
      headPivot.rotation.x = Math.sin(t * 1.4) * 0.018 + lookPitch * 0.35;
      hairBackPivot.rotation.x = 0.04 + Math.sin(t * 1.9) * 0.02;
      setFace(blinkAmount > 0.5 ? "blink" : "open");
    }

    // Reset body twist when not twirling
    if (mode !== "twirl") {
      bodyGroup.rotation.y = 0;
    }

    // Floating pastel 3D heart (shown warmly on cheer/wink/wave/shy, NOT spamming idle!)
    const showHeart = mode === "cheer" || mode === "wink" || mode === "wave" || mode === "shy";
    const hs = showHeart ? Math.max(0.001, heartStrength) : 0.001;
    heartGroup.scale.setScalar(hs);
    heartGroup.position.y = 2.02 + Math.sin(t * 4.0) * 0.14;
    heartGroup.rotation.y = t * 2.2;

    // Orbiting golden dizzy stars halo
    const ds = mode === "dizzy" ? 1 : mode === "angry" ? 0.72 : 0.001;
    dizzyGroup.scale.setScalar(ds);
    dizzyGroup.position.y = 2.66 + Math.sin(t * 6) * 0.04;
    dizzyGroup.rotation.y = t * (mode === "dizzy" ? 5.6 : 4.2);

    // Pulsing anger vein mark (#)
    if (mode === "angry") {
      const pulse = 1 + Math.sin(t * 14) * 0.22;
      angerGroup.scale.setScalar(pulse);
    } else {
      angerGroup.scale.setScalar(0.001);
    }

    // Smooth 3D pastel umbrella open/close during glide fall!
    const targetUmbrella = mode === "glide" ? 1 : 0.001;
    const nextUs = umbrellaGroup.scale.x + (targetUmbrella - umbrellaGroup.scale.x) * 0.26;
    umbrellaGroup.scale.setScalar(nextUs);
    umbrellaGroup.rotation.z = -0.08 + Math.sin(t * 4.2) * 0.12;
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
    faceDizzy.dispose();
    faceAngryShout.dispose();
    faceAngryPout.dispose();
    faceGrabbed.dispose();
    faceSleepy.dispose();
    faceWink.dispose();
    faceShy.dispose();
    faceCurious.dispose();
    dressTex.dispose();
    hairTex.dispose();
    cardiTex.dispose();
  }

  return { root, updateAnimation, dispose };
}
