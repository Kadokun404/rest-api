"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { createMascotRig } from "@/lib/mascotRig";

const STOPS = [
  {
    id: "hero",
    label: "Mulai",
    msg: "Haii! Aku ikut jalan nemenin kamu ya ♪",
    idleBehavior: "wave",
    nextId: "bayar",
    nextLabel: "Turun ke Bayar ↓"
  },
  {
    id: "bayar",
    label: "Bayar",
    msg: "Isi nominal & buat kode QRIS di panel ini ya!",
    idleBehavior: "sit",
    nextId: "cara",
    nextLabel: "Turun ke Cara ↓"
  },
  {
    id: "cara",
    label: "Cara",
    msg: "Ini 3 langkah gampang dari nominal sampai lunas.",
    idleBehavior: "wave",
    nextId: "metode",
    nextLabel: "Turun ke Metode ↓"
  },
  {
    id: "metode",
    label: "Metode",
    msg: "Daftar e-wallet & bank yang bisa scan QRIS kami~",
    idleBehavior: "walk",
    nextId: "faq",
    nextLabel: "Turun ke FAQ ↓"
  },
  {
    id: "faq",
    label: "FAQ",
    msg: "Ada yang bingung? Klik pertanyaannya di bawah!",
    idleBehavior: "think",
    nextId: "bayar",
    nextLabel: "Balik ke Bayar ↑"
  }
];

function lerpAngle(a, b, t) {
  let diff = ((b - a + Math.PI) % (Math.PI * 2)) - Math.PI;
  if (diff < -Math.PI) diff += Math.PI * 2;
  return a + diff * t;
}

export default function MascotWalker3D({ phase = "idle" }) {
  const walkerRef = useRef(null);
  const canvasHostRef = useRef(null);
  const particleLayerRef = useRef(null);
  const bubbleRef = useRef(null);
  const phaseRef = useRef(phase);

  const [uiStopIdx, setUiStopIdx] = useState(0);
  const [bubbleText, setBubbleText] = useState(STOPS[0].msg);
  const [bubbleMood, setBubbleMood] = useState("normal"); // normal | dizzy | angry
  const [bubbleSide, setBubbleSide] = useState("left");
  const [showBubble, setShowBubble] = useState(true);
  const [angryScreen, setAngryScreen] = useState(false);
  const [webglOk, setWebglOk] = useState(true);

  const simRef = useRef(null);

  useEffect(() => {
    phaseRef.current = phase;
    if (angryScreen) return;
    if (phase === "qr") {
      setBubbleMood("normal");
      setBubbleText("QRIS siap! Scan pakai GoPay, DANA, OVO, atau bank ♪");
      setUiStopIdx(1);
      simRef.current?.jumpToStop?.(1, true);
    } else if (phase === "paid") {
      setBubbleMood("normal");
      setBubbleText("Yeay, pembayaran lunas! Unduh struk PNG-nya ♡");
      setUiStopIdx(1);
      simRef.current?.jumpToStop?.(1, true);
      simRef.current?.spawnBurst?.("heart", 10);
    } else if (phase === "creating") {
      setBubbleMood("normal");
      setBubbleText("Sebentar ya, lagi nyiapin kode QRIS buat kamu...");
    } else {
      const idx = simRef.current?.getStopIdx?.() ?? 0;
      setBubbleMood("normal");
      setBubbleText(STOPS[idx]?.msg || STOPS[0].msg);
    }
  }, [phase, angryScreen]);

  useEffect(() => {
    const host = canvasHostRef.current;
    const walker = walkerRef.current;
    if (!host || !walker) return;

    // ---------------------------------------------------------------------
    // 1. Setup Three.js transparent crisp WebGL stage (single shared context)
    // ---------------------------------------------------------------------
    const getBaseSize = () => (window.innerWidth < 640 ? 118 : 148);
    const getAngrySize = () => (window.innerWidth < 640 ? 216 : 258);
    let currentSize = getBaseSize();

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        alpha: true,
        antialias: true,
        powerPreference: "high-performance"
      });
    } catch {
      setWebglOk(false);
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(currentSize, currentSize);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    host.innerHTML = "";
    host.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 20);
    camera.position.set(0, 1.38, 4.95);
    camera.lookAt(0, 1.05, 0);

    // Warm cozy studio lighting (crisp in BOTH light and dark mode)
    const hemi = new THREE.HemisphereLight(0xfffaf6, 0xd8c3c8, 1.55);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xfff6ee, 1.35);
    keyLight.position.set(2.8, 4.5, 4.2);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xf6c5d2, 0.85);
    rimLight.position.set(-3.2, 2.2, -2.5);
    scene.add(rimLight);

    const rig = createMascotRig();
    scene.add(rig.root);

    function applyRendererSize(nextSize) {
      if (nextSize === currentSize) return;
      currentSize = nextSize;
      renderer.setSize(nextSize, nextSize);
    }

    // ---------------------------------------------------------------------
    // 2. Measure real DOM ledge bounds for each panel stop
    // ---------------------------------------------------------------------
    function getLedgeForStop(idx) {
      const stop = STOPS[idx] || STOPS[0];
      const pageEl = document.querySelector(".kd-page");
      const pageRect = pageEl ? pageEl.getBoundingClientRect() : { top: 0, left: 0 };
      const el =
        idx === 0
          ? document.getElementById("hero-mascot-anchor") || document.getElementById("hero")
          : document.getElementById(
              stop.id === "cara"
                ? "cara-panel"
                : stop.id === "metode"
                  ? "metode-panel"
                  : stop.id === "faq"
                    ? "faq-panel"
                    : stop.id
            );

      if (!el) {
        return { minX: 40, maxX: 280, y: 260, homeX: 160 };
      }

      const r = el.getBoundingClientRect();
      const topY = r.top - pageRect.top;
      const leftX = r.left - pageRect.left;
      const rightX = r.right - pageRect.left;
      const pad = Math.min(54, r.width * 0.12);

      if (idx === 0) {
        return {
          minX: leftX + 20,
          maxX: Math.max(leftX + 24, rightX - 20),
          y: r.bottom - pageRect.top - 7,
          homeX: (leftX + rightX) / 2
        };
      }

      const minX = leftX + pad;
      const maxX = Math.max(minX + 16, rightX - pad);
      return {
        minX,
        maxX,
        y: topY + 2,
        homeX: Math.max(minX, Math.min(maxX, rightX - 96))
      };
    }

    // Spawn cute pastel dust, hearts, stars, or anger pops in document space
    function spawnBurst(kind = "dust", count = 6, cx = s.x, cy = s.y) {
      const layer = particleLayerRef.current;
      if (!layer) return;
      for (let i = 0; i < count; i += 1) {
        const p = document.createElement("span");
        const isGlyph = kind === "heart" || kind === "star" || kind === "anger";
        p.className = `kd-w-particle ${isGlyph ? "is-heart" : ""} ${kind === "star" ? "is-star" : ""} ${kind === "anger" ? "is-anger" : ""}`;
        if (kind === "heart") p.textContent = i % 2 === 0 ? "♡" : "♪";
        if (kind === "star") p.textContent = i % 2 === 0 ? "★" : "✦";
        if (kind === "anger") p.textContent = i % 2 === 0 ? "💢" : "★";
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.55;
        const dist = isGlyph ? 34 + Math.random() * 52 : 18 + Math.random() * 28;
        const dx = Math.cos(angle) * dist;
        const dy = isGlyph ? -26 - Math.random() * 48 : -10 - Math.random() * 22;
        p.style.left = `${cx}px`;
        p.style.top = `${cy - (isGlyph ? 64 : 6)}px`;
        p.style.setProperty("--dx", `${dx}px`);
        p.style.setProperty("--dy", `${dy}px`);
        layer.appendChild(p);
        setTimeout(() => p.remove(), 860);
      }
    }

    // ---------------------------------------------------------------------
    // 3. Real physical walker, stair-jumper, dizzy (3x falls) & angry screen-bonk (2x fast scroll)
    // ---------------------------------------------------------------------
    const first = getLedgeForStop(0);
    const s = {
      stopIdx: 0,
      x: first.homeX,
      y: first.y,
      targetX: first.homeX,
      rotY: 0,
      targetRotY: 0,
      mode: "wave", // walk | jump | wave | sit | think | cheer | dizzy | angry | idle
      modeTimer: 2.8,
      // Jump arc
      jumping: false,
      jumpT: 0,
      jumpDur: 0.68,
      jumpStartX: first.homeX,
      jumpStartY: first.y,
      jumpEndX: first.homeX,
      jumpEndY: first.y,
      jumpArcH: 60,
      jumpWasFall: false,
      spinTarget: 0,
      // Landing squash & stretch
      squash: 0,
      // Dizzy tracking (3x falls!)
      fallTimes: [],
      dizzyTimer: 0,
      // Angry screen-bonk tracking (2x fast scroll!)
      angryActive: false,
      angryTimer: 0,
      angryImpact: 0,
      angryCooldownUntil: 0,
      camZ: 4.95,
      camY: 1.38,
      // Blink timer
      blinkTimer: 2.6,
      blinkActive: 0,
      // Scroll tracking
      lastCheckStop: 0,
      prevScrollY: window.scrollY,
      prevScrollT: performance.now(),
      lastBurstT: 0,
      lastBurstDir: 0,
      fastScrollTimes: []
    };

    function triggerDizzy() {
      s.fallTimes = [];
      s.dizzyTimer = 3.8;
      s.mode = "dizzy";
      s.targetRotY = 0;
      s.squash = 0.28;
      setBubbleMood("dizzy");
      setBubbleText("Aduh... kepalaku muter-muter... 💫");
      setShowBubble(true);
      spawnBurst("star", 8, s.x, s.y);
    }

    function triggerAngryScreen() {
      if (s.angryActive || performance.now() < s.angryCooldownUntil) return;
      s.fastScrollTimes = [];
      s.angryActive = true;
      s.angryTimer = 6.2;
      s.angryImpact = 0.55;
      s.jumping = false;
      s.dizzyTimer = 0;
      s.mode = "angry";
      s.targetRotY = 0;
      s.rotY = 0;
      applyRendererSize(getAngrySize());
      setAngryScreen(true);
      setBubbleMood("angry");
      setBubbleText("STOP AKU PUSING!!!!");
      setShowBubble(true);
      const docX = window.innerWidth / 2;
      const docY = window.scrollY + window.innerHeight / 2 + 44;
      spawnBurst("anger", 10, docX, docY);
    }

    function calmDownFromAngry() {
      if (!s.angryActive) return;
      s.angryActive = false;
      s.angryTimer = 0;
      s.angryCooldownUntil = performance.now() + 1200;
      s.fastScrollTimes = [];
      rig.root.position.set(0, 0, 0);
      applyRendererSize(getBaseSize());
      setAngryScreen(false);
      const targetStop = computeScrollStop();
      s.stopIdx = targetStop;
      s.lastCheckStop = targetStop;
      const ledge = getLedgeForStop(targetStop);
      s.x = ledge.homeX;
      s.y = ledge.y;
      s.targetX = ledge.homeX;
      s.mode = STOPS[targetStop]?.idleBehavior || "wave";
      s.modeTimer = 2.6;
      s.squash = 0.2;
      setUiStopIdx(targetStop);
      setBubbleMood("normal");
      setBubbleText("Hmph... lain kali jangan ngebut ya!");
      setShowBubble(true);
    }

    function jumpToStop(nextIdx, force = false) {
      if (s.angryActive) return;
      const clamped = Math.max(0, Math.min(STOPS.length - 1, nextIdx));
      if (!force && clamped === s.stopIdx && !s.jumping) return;

      const ledge = getLedgeForStop(clamped);
      const isDown = clamped > s.stopIdx || ledge.y - s.y > 90;
      const destX =
        clamped === 0
          ? ledge.homeX
          : Math.max(ledge.minX, Math.min(ledge.maxX, s.x + (Math.random() - 0.5) * 140));

      s.stopIdx = clamped;
      s.jumpStartX = s.x;
      s.jumpStartY = s.y;
      s.jumpEndX = destX;
      s.jumpEndY = ledge.y;
      s.jumpWasFall = isDown && Math.abs(ledge.y - s.y) > 90;
      const dist = Math.hypot(destX - s.x, ledge.y - s.y);
      s.jumpDur = Math.max(0.44, Math.min(0.82, 0.34 + dist / 980));
      s.jumpArcH = Math.max(44, Math.min(125, 42 + Math.abs(ledge.y - s.y) * 0.14));
      s.jumpT = 0;
      s.jumping = true;
      s.dizzyTimer = 0;
      s.mode = "jump";
      s.targetRotY = destX >= s.x ? Math.PI * 0.34 : -Math.PI * 0.34;
      if (isDown) s.spinTarget = 0;

      setUiStopIdx(clamped);
      if (phaseRef.current === "idle") {
        setBubbleMood("normal");
        setBubbleText(STOPS[clamped].msg);
      }
      setBubbleSide(destX > window.innerWidth * 0.52 ? "left" : "right");
      setShowBubble(true);
    }

    function computeScrollStop() {
      if (phaseRef.current === "qr" || phaseRef.current === "paid" || phaseRef.current === "creating") {
        return 1;
      }
      const atBottom =
        window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 70;
      if (atBottom) return STOPS.length - 1;
      if (window.scrollY < 90) return 0;

      const marker = window.innerHeight * 0.42;
      let best = 0;
      for (let i = 0; i < STOPS.length; i += 1) {
        const el = document.getElementById(STOPS[i].id);
        if (!el) continue;
        const r = el.getBoundingClientRect();
        if (r.top <= marker) best = i;
      }
      return best;
    }

    const onScroll = () => {
      const now = performance.now();
      const curY = window.scrollY;
      const dy = curY - s.prevScrollY;
      const absDy = Math.abs(dy);
      const dt = Math.max(16, now - s.prevScrollT);
      const vel = absDy / dt; // px / ms

      s.prevScrollY = curY;
      s.prevScrollT = now;

      // Detect 2x fast scroll bursts within 4.5s -> fly up to screen yelling!
      if (!s.angryActive && now >= s.angryCooldownUntil && absDy >= 160 && (vel >= 1.75 || absDy >= 380)) {
        const dir = Math.sign(dy);
        const canCount =
          now - s.lastBurstT > 360 || (dir !== s.lastBurstDir && now - s.lastBurstT > 160);
        if (canCount) {
          s.lastBurstT = now;
          s.lastBurstDir = dir;
          s.fastScrollTimes = s.fastScrollTimes.filter((t) => now - t < 4500);
          s.fastScrollTimes.push(now);
          if (s.fastScrollTimes.length >= 2) {
            triggerAngryScreen();
            return;
          }
        }
      }

      if (s.angryActive) return;

      const target = computeScrollStop();
      if (target !== s.lastCheckStop) {
        s.lastCheckStop = target;
        jumpToStop(target);
      }
    };

    const onResize = () => {
      applyRendererSize(s.angryActive ? getAngrySize() : getBaseSize());
      const ledge = getLedgeForStop(s.stopIdx);
      if (!s.jumping && !s.angryActive) {
        s.y = ledge.y;
        s.x = Math.max(ledge.minX, Math.min(ledge.maxX, s.x));
        s.targetX = s.x;
      } else if (!s.angryActive) {
        s.jumpEndY = ledge.y;
        s.jumpEndX = Math.max(ledge.minX, Math.min(ledge.maxX, s.jumpEndX));
      }
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize);

    // Expose tiny API for clicks / phase reactions
    simRef.current = {
      jumpToStop,
      spawnBurst,
      calmDownFromAngry,
      getStopIdx: () => s.stopIdx,
      celebrateClick: () => {
        s.spinTarget = Math.PI * 2;
        s.squash = 0.25;
        spawnBurst("heart", 7, s.x, s.y);
      }
    };

    // ---------------------------------------------------------------------
    // 4. Smooth 60fps animation & locomotion loop
    // ---------------------------------------------------------------------
    let rafId = 0;
    let lastTime = performance.now();
    let elapsed = 0;

    function tick(now) {
      rafId = requestAnimationFrame(tick);
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      elapsed += dt;

      // Auto-blink eyes every ~2.6 - 4.8s
      s.blinkTimer -= dt;
      if (s.blinkTimer <= 0) {
        s.blinkActive = 0.14;
        s.blinkTimer = 2.6 + Math.random() * 2.2;
      }
      if (s.blinkActive > 0) s.blinkActive -= dt;

      // -------------------------------------------------------------------
      // A. ANGRY SCREEN-BONK MODE (zoomed right in front of viewport glass!)
      // -------------------------------------------------------------------
      if (s.angryActive) {
        s.angryTimer -= dt;
        if (s.angryImpact > 0) s.angryImpact = Math.max(0, s.angryImpact - dt);

        // Smooth camera dolly close enough for expressive angry face, far enough to keep stars & anger mark unclipped!
        s.camZ += (4.75 - s.camZ) * Math.min(1, dt * 10);
        s.camY += (1.68 - s.camY) * Math.min(1, dt * 10);
        camera.position.set(0, s.camY, s.camZ);
        camera.lookAt(0, 1.38, 0);

        // Shake ONLY the 3D rig inside WebGL so the "Maaf yaa" button stays 100% steady & clickable!
        const shakeAmt = s.angryImpact > 0 ? (s.angryImpact / 0.55) * 0.12 : 0.025;
        rig.root.position.set(
          Math.sin(elapsed * 58) * shakeAmt,
          Math.cos(elapsed * 52) * shakeAmt * 0.65,
          0
        );
        rig.root.rotation.y = Math.sin(elapsed * 18) * 0.07;
        rig.root.scale.set(1, 1, 1);
        rig.updateAnimation(elapsed, "angry", 0, 0);

        const size = currentSize;
        const cx = Math.round(window.innerWidth / 2 - size / 2);
        const cy = Math.round(window.innerHeight / 2 - size / 2 + 54);
        walker.style.transform = `translate3d(${cx}px, ${cy}px, 0)`;

        if (bubbleRef.current) {
          bubbleRef.current.style.setProperty("--bx-shift", "0px");
        }

        renderer.render(scene, camera);

        if (s.angryTimer <= 0) {
          calmDownFromAngry();
        }
        return;
      }

      // Restore normal ledge camera framing & rig origin smoothly
      rig.root.position.set(0, 0, 0);
      s.camZ += (4.95 - s.camZ) * Math.min(1, dt * 8);
      s.camY += (1.38 - s.camY) * Math.min(1, dt * 8);
      camera.position.set(0, s.camY, s.camZ);
      camera.lookAt(0, 1.05, 0);

      // Keep vertical ledge locked tightly in case FAQ expands/collapses
      const ledge = getLedgeForStop(s.stopIdx);

      if (s.jumping) {
        s.jumpT += dt / s.jumpDur;
        if (s.jumpT >= 1) {
          s.jumping = false;
          s.x = s.jumpEndX;
          s.y = ledge.y;
          s.squash = 0.24;
          s.targetRotY = 0;
          spawnBurst("dust", 6, s.x, s.y);

          // Check 3x downward falls within 14s -> DIZZY!
          let becameDizzy = false;
          if (s.jumpWasFall) {
            const landNow = performance.now();
            s.fallTimes = s.fallTimes.filter((t) => landNow - t < 14000);
            s.fallTimes.push(landNow);
            if (s.fallTimes.length >= 3) {
              triggerDizzy();
              becameDizzy = true;
            }
          }

          if (!becameDizzy) {
            if (phaseRef.current === "paid") {
              s.mode = "cheer";
              s.modeTimer = 4;
            } else {
              s.mode = STOPS[s.stopIdx]?.idleBehavior || "wave";
              if (s.mode === "walk") {
                s.targetX = ledge.minX + Math.random() * (ledge.maxX - ledge.minX);
              }
              s.modeTimer = 2.4 + Math.random() * 1.6;
            }
          }
        } else {
          const p = s.jumpT;
          const ex = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
          s.x = s.jumpStartX + (s.jumpEndX - s.jumpStartX) * ex;
          const linY = s.jumpStartY + (ledge.y - s.jumpStartY) * p;
          const arc = 4 * s.jumpArcH * p * (1 - p);
          s.y = linY - arc;
        }
      } else {
        s.y += (ledge.y - s.y) * Math.min(1, dt * 10);

        if (s.dizzyTimer > 0) {
          s.dizzyTimer -= dt;
          s.mode = "dizzy";
          s.targetRotY = Math.sin(elapsed * 3.2) * 0.25;
          if (s.dizzyTimer <= 0) {
            s.mode = STOPS[s.stopIdx]?.idleBehavior || "wave";
            s.modeTimer = 2.2;
            setBubbleMood("normal");
            setBubbleText("Huff... sudah enakan~ Pelan-pelan ya!");
          }
        } else if (phaseRef.current === "paid") {
          s.mode = "cheer";
          s.targetRotY = Math.sin(elapsed * 2) * 0.2;
        } else if (s.mode === "walk") {
          const dx = s.targetX - s.x;
          const speed = window.innerWidth < 640 ? 52 : 76;
          if (Math.abs(dx) < 6) {
            s.x = s.targetX;
            s.mode =
              STOPS[s.stopIdx]?.idleBehavior === "think"
                ? "think"
                : Math.random() > 0.5
                  ? "wave"
                  : "sit";
            s.modeTimer = 2.6 + Math.random() * 1.8;
            s.targetRotY = 0;
          } else {
            const dir = Math.sign(dx);
            s.x += dir * Math.min(Math.abs(dx), speed * dt);
            s.targetRotY = dir > 0 ? Math.PI * 0.42 : -Math.PI * 0.42;
          }
        } else {
          s.modeTimer -= dt;
          if (s.modeTimer <= 0) {
            if (ledge.maxX - ledge.minX > 48 && Math.random() < 0.65) {
              s.mode = "walk";
              const goRight = s.x < (ledge.minX + ledge.maxX) / 2;
              s.targetX = goRight
                ? ledge.minX + (ledge.maxX - ledge.minX) * (0.55 + Math.random() * 0.4)
                : ledge.minX + (ledge.maxX - ledge.minX) * (0.05 + Math.random() * 0.4);
            } else {
              const pick = STOPS[s.stopIdx]?.idleBehavior;
              s.mode = pick === "think" ? "think" : Math.random() < 0.45 ? "sit" : "wave";
              s.modeTimer = 2.6 + Math.random() * 2.0;
              s.targetRotY = (Math.random() - 0.5) * 0.22;
            }
          }
        }
      }

      // Spin excitement decay on click
      if (s.spinTarget > 0.01) {
        const step = Math.min(s.spinTarget, dt * 11);
        rig.root.rotation.y += step;
        s.spinTarget -= step;
      } else {
        s.rotY = lerpAngle(s.rotY, s.targetRotY, Math.min(1, dt * 8));
        rig.root.rotation.y = s.rotY;
      }

      // Squash & stretch spring
      if (s.squash > 0.002) {
        s.squash *= Math.pow(0.02, dt);
      } else {
        s.squash = 0;
      }
      const sy = 1 - s.squash;
      const sx = 1 + s.squash * 0.65;
      rig.root.scale.set(sx, sy, sx);

      // Update articulated joints
      const heartAmt =
        s.mode === "cheer" || s.mode === "wave" || phaseRef.current === "paid" ? 1 : 0;
      rig.updateAnimation(elapsed, s.mode, s.blinkActive > 0 ? 1 : 0, heartAmt);

      // Apply live document position with GPU transform
      const half = renderer.domElement.clientWidth / 2;
      const footOffset = s.mode === "sit" ? 14 : 6;
      walker.style.transform = `translate3d(${Math.round(s.x - half)}px, ${Math.round(s.y - renderer.domElement.clientHeight + footOffset)}px, 0)`;

      // Keep speech bubble facing cleanly inward from viewport edges (and clamped on mobile)
      const vw = window.innerWidth;
      const side = s.x > vw * 0.52 ? "left" : "right";
      if (bubbleRef.current) {
        bubbleRef.current.dataset.side = side;
        if (vw < 640) {
          const bw = 204;
          const margin = 12;
          const minCx = bw / 2 + margin;
          const maxCx = vw - bw / 2 - margin;
          const clampedCx = Math.max(minCx, Math.min(maxCx, s.x));
          bubbleRef.current.style.setProperty("--bx-shift", `${Math.round(clampedCx - s.x)}px`);
        } else {
          bubbleRef.current.style.setProperty("--bx-shift", "0px");
        }
      }

      renderer.render(scene, camera);
    }

    // Small initial greeting hop on mount
    setTimeout(() => {
      s.squash = 0.18;
      spawnBurst("heart", 5, s.x, s.y);
    }, 350);

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
      rig.dispose();
      renderer.dispose();
      if (host.contains(renderer.domElement)) {
        host.removeChild(renderer.domElement);
      }
    };
  }, []);

  if (!webglOk) return null;

  const stop = STOPS[uiStopIdx] || STOPS[0];

  function handleMascotClick() {
    if (angryScreen) {
      simRef.current?.calmDownFromAngry?.();
      return;
    }
    simRef.current?.celebrateClick?.();
    const nextIdx = STOPS.findIndex((x) => x.id === stop.nextId);
    const el = document.getElementById(stop.nextId);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
    if (nextIdx >= 0) {
      simRef.current?.jumpToStop?.(nextIdx, true);
    }
  }

  return (
    <>
      <div ref={particleLayerRef} className="kd-w-particles" aria-hidden="true" />
      {angryScreen && (
        <div
          className="kd-angry-backdrop"
          onClick={() => simRef.current?.calmDownFromAngry?.()}
          aria-hidden="true"
        />
      )}
      <div
        ref={walkerRef}
        className={`kd-walker ${angryScreen ? "is-angry-screen" : ""}`}
        data-stop={stop.id}
        data-mood={bubbleMood}
      >
        {showBubble && (
          <div
            ref={bubbleRef}
            className={`kd-walker-bubble ${bubbleMood === "dizzy" ? "is-dizzy" : ""} ${angryScreen ? "is-angry" : ""}`}
            data-side={bubbleSide}
            role={angryScreen ? "alert" : undefined}
          >
            <div className="kd-wb-top">
              <span>
                {angryScreen
                  ? "💢 TERLALU CEPAT!"
                  : bubbleMood === "dizzy"
                    ? "💫 PUSING!"
                    : `${uiStopIdx + 1}/${STOPS.length} · ${stop.label}`}
              </span>
              <button
                type="button"
                className="kd-wb-x"
                onClick={() => {
                  if (angryScreen) simRef.current?.calmDownFromAngry?.();
                  else setShowBubble(false);
                }}
                aria-label="Tutup balon kata"
              >
                ×
              </button>
            </div>
            <p className="kd-wb-text">{bubbleText}</p>
            {angryScreen ? (
              <>
                <p className="kd-wb-sub">Jangan scroll kenceng-kenceng dong... aku cemberut nih!</p>
                <button
                  type="button"
                  className="kd-wb-next is-sorry"
                  onClick={() => simRef.current?.calmDownFromAngry?.()}
                >
                  Maaf yaa 🥺
                </button>
              </>
            ) : (
              <button type="button" className="kd-wb-next" onClick={handleMascotClick}>
                {stop.nextLabel}
              </button>
            )}
          </div>
        )}

        <button
          type="button"
          className="kd-walker-hit"
          onClick={() => {
            if (angryScreen) simRef.current?.calmDownFromAngry?.();
            else if (!showBubble) setShowBubble(true);
            else handleMascotClick();
          }}
          aria-label={
            angryScreen
              ? "Maskot marah karena scroll terlalu cepat — klik untuk minta maaf"
              : `Maskot 3D Kadokun — klik untuk ${stop.nextLabel}`
          }
        >
          <div ref={canvasHostRef} className="kd-walker-canvas" />
          <span className="kd-walker-shadow" aria-hidden="true" />
        </button>
      </div>
    </>
  );
}
