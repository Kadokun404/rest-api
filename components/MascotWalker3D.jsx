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
  const [bubbleSide, setBubbleSide] = useState("left");
  const [showBubble, setShowBubble] = useState(true);
  const [webglOk, setWebglOk] = useState(true);

  const simRef = useRef(null);

  useEffect(() => {
    phaseRef.current = phase;
    if (phase === "qr") {
      setBubbleText("QRIS siap! Scan pakai GoPay, DANA, OVO, atau bank ♪");
      setUiStopIdx(1);
      simRef.current?.jumpToStop?.(1, true);
    } else if (phase === "paid") {
      setBubbleText("Yeay, pembayaran lunas! Unduh struk PNG-nya ♡");
      setUiStopIdx(1);
      simRef.current?.jumpToStop?.(1, true);
      simRef.current?.spawnBurst?.("heart", 10);
    } else if (phase === "creating") {
      setBubbleText("Sebentar ya, lagi nyiapin kode QRIS buat kamu...");
    } else {
      const idx = simRef.current?.getStopIdx?.() ?? 0;
      setBubbleText(STOPS[idx]?.msg || STOPS[0].msg);
    }
  }, [phase]);

  useEffect(() => {
    const host = canvasHostRef.current;
    const walker = walkerRef.current;
    if (!host || !walker) return;

    // ---------------------------------------------------------------------
    // 1. Setup Three.js transparent crisp WebGL stage
    // ---------------------------------------------------------------------
    const SIZE = window.innerWidth < 640 ? 118 : 148;
    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: "high-performance" });
    } catch {
      setWebglOk(false);
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(SIZE, SIZE);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    host.innerHTML = "";
    host.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 20);
    camera.position.set(0, 1.38, 4.95);
    camera.lookAt(0, 1.05, 0);

    // Warm cozy studio lighting (looks crisp in BOTH light and dark mode!)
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
          : document.getElementById(stop.id === "cara" ? "cara-panel" : stop.id === "metode" ? "metode-panel" : stop.id === "faq" ? "faq-panel" : stop.id);

      if (!el) {
        return { minX: 40, maxX: 280, y: 260, homeX: 160 };
      }

      const r = el.getBoundingClientRect();
      const topY = r.top - pageRect.top;
      const leftX = r.left - pageRect.left;
      const rightX = r.right - pageRect.left;
      const pad = Math.min(54, r.width * 0.12);

      if (idx === 0) {
        // Hero anchor: stand centered on anchor bottom-edge oval pad
        return {
          minX: leftX + 20,
          maxX: Math.max(leftX + 24, rightX - 20),
          y: r.bottom - pageRect.top - 7,
          homeX: (leftX + rightX) / 2
        };
      }

      // Card top border ledge! Walk left-right cleanly along the rounded top edge
      const minX = leftX + pad;
      const maxX = Math.max(minX + 16, rightX - pad);
      return {
        minX,
        maxX,
        y: topY + 2, // Feet sit right on the top border!
        homeX: Math.max(minX, Math.min(maxX, rightX - 96))
      };
    }

    // Spawn cute pastel dust/heart particles in document space
    function spawnBurst(kind = "dust", count = 6, cx = s.x, cy = s.y) {
      const layer = particleLayerRef.current;
      if (!layer) return;
      for (let i = 0; i < count; i += 1) {
        const p = document.createElement("span");
        p.className = `kd-w-particle ${kind === "heart" ? "is-heart" : ""}`;
        if (kind === "heart") p.textContent = i % 2 === 0 ? "♡" : "♪";
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.6;
        const dist = kind === "heart" ? 30 + Math.random() * 44 : 18 + Math.random() * 28;
        const dx = Math.cos(angle) * dist;
        const dy = kind === "heart" ? -28 - Math.random() * 44 : -10 - Math.random() * 22;
        p.style.left = `${cx}px`;
        p.style.top = `${cy - (kind === "heart" ? 64 : 6)}px`;
        p.style.setProperty("--dx", `${dx}px`);
        p.style.setProperty("--dy", `${dy}px`);
        layer.appendChild(p);
        setTimeout(() => p.remove(), 820);
      }
    }

    // ---------------------------------------------------------------------
    // 3. Real physical walker & parabolic stair-jumper state
    // ---------------------------------------------------------------------
    const first = getLedgeForStop(0);
    const s = {
      stopIdx: 0,
      x: first.homeX,
      y: first.y,
      targetX: first.homeX,
      rotY: 0,
      targetRotY: 0,
      mode: "wave", // walk | jump | wave | sit | think | cheer | idle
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
      spinTarget: 0,
      // Landing squash & stretch
      squash: 0,
      // Blink timer
      blinkTimer: 2.6,
      blinkActive: 0,
      // Scroll spy throttle
      lastCheckStop: 0
    };

    function jumpToStop(nextIdx, force = false) {
      const clamped = Math.max(0, Math.min(STOPS.length - 1, nextIdx));
      if (!force && clamped === s.stopIdx && !s.jumping) return;

      const ledge = getLedgeForStop(clamped);
      const isDown = clamped > s.stopIdx;
      const destX =
        clamped === 0
          ? ledge.homeX
          : Math.max(ledge.minX, Math.min(ledge.maxX, s.x + (Math.random() - 0.5) * 140));

      s.stopIdx = clamped;
      s.jumpStartX = s.x;
      s.jumpStartY = s.y;
      s.jumpEndX = destX;
      s.jumpEndY = ledge.y;
      const dist = Math.hypot(destX - s.x, ledge.y - s.y);
      s.jumpDur = Math.max(0.46, Math.min(0.86, 0.36 + dist / 950));
      s.jumpArcH = Math.max(44, Math.min(125, 42 + Math.abs(ledge.y - s.y) * 0.14));
      s.jumpT = 0;
      s.jumping = true;
      s.mode = "jump";
      s.targetRotY = destX >= s.x ? Math.PI * 0.34 : -Math.PI * 0.34;
      if (isDown) s.spinTarget = 0;

      setUiStopIdx(clamped);
      if (phaseRef.current === "idle") {
        setBubbleText(STOPS[clamped].msg);
      }
      setBubbleSide(destX > window.innerWidth * 0.56 ? "left" : "right");
      setShowBubble(true);
    }

    function computeScrollStop() {
      if (phaseRef.current === "qr" || phaseRef.current === "paid" || phaseRef.current === "creating") {
        return 1; // Stay on #bayar card to assist transaction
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
      const target = computeScrollStop();
      if (target !== s.lastCheckStop) {
        s.lastCheckStop = target;
        jumpToStop(target);
      }
    };

    const onResize = () => {
      const newSize = window.innerWidth < 640 ? 118 : 148;
      renderer.setSize(newSize, newSize);
      const ledge = getLedgeForStop(s.stopIdx);
      if (!s.jumping) {
        s.y = ledge.y;
        s.x = Math.max(ledge.minX, Math.min(ledge.maxX, s.x));
        s.targetX = s.x;
      } else {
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

      // Auto-blink eyes every ~2.8 - 4.4s
      s.blinkTimer -= dt;
      if (s.blinkTimer <= 0) {
        s.blinkActive = 0.14;
        s.blinkTimer = 2.6 + Math.random() * 2.2;
      }
      if (s.blinkActive > 0) s.blinkActive -= dt;

      // Keep vertical ledge locked tightly in case accordion/FAQ expands or collapses!
      const ledge = getLedgeForStop(s.stopIdx);

      if (s.jumping) {
        s.jumpT += dt / s.jumpDur;
        if (s.jumpT >= 1) {
          s.jumping = false;
          s.x = s.jumpEndX;
          s.y = ledge.y;
          s.squash = 0.24; // Land squash spring!
          s.targetRotY = 0; // Turn toward viewer to greet
          spawnBurst("dust", 6, s.x, s.y);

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
        } else {
          const p = s.jumpT;
          // Smooth ease-in-out horizontal + true parabolic gravity arc vertical
          const ex = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
          s.x = s.jumpStartX + (s.jumpEndX - s.jumpStartX) * ex;
          const linY = s.jumpStartY + (ledge.y - s.jumpStartY) * p;
          const arc = 4 * s.jumpArcH * p * (1 - p);
          s.y = linY - arc;
        }
      } else {
        // Gentle lerp onto ledge Y so FAQ height changes smoothly carry her!
        s.y += (ledge.y - s.y) * Math.min(1, dt * 10);

        if (phaseRef.current === "paid") {
          s.mode = "cheer";
          s.targetRotY = Math.sin(elapsed * 2) * 0.2;
        } else if (s.mode === "walk") {
          const dx = s.targetX - s.x;
          const speed = window.innerWidth < 640 ? 52 : 76;
          if (Math.abs(dx) < 6) {
            s.x = s.targetX;
            s.mode = STOPS[s.stopIdx]?.idleBehavior === "think" ? "think" : Math.random() > 0.5 ? "wave" : "sit";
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
            // Alternate naturally between walking along the card edge and cute idle/sit/wave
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

      // Apply live document position with GPU transform (zero layout thrash!)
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

    // Small initial greeting hop on mount!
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
    simRef.current?.celebrateClick?.();
    // Advance smoothly down to the next stair panel when clicked!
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
      <div ref={walkerRef} className="kd-walker" data-stop={stop.id}>
        {showBubble && (
          <div ref={bubbleRef} className="kd-walker-bubble" data-side={bubbleSide}>
            <div className="kd-wb-top">
              <span>
                {uiStopIdx + 1}/{STOPS.length} · {stop.label}
              </span>
              <button
                type="button"
                className="kd-wb-x"
                onClick={() => setShowBubble(false)}
                aria-label="Tutup balon kata"
              >
                ×
              </button>
            </div>
            <p className="kd-wb-text">{bubbleText}</p>
            <button type="button" className="kd-wb-next" onClick={handleMascotClick}>
              {stop.nextLabel}
            </button>
          </div>
        )}

        <button
          type="button"
          className="kd-walker-hit"
          onClick={() => {
            if (!showBubble) setShowBubble(true);
            else handleMascotClick();
          }}
          aria-label={`Maskot 3D Kadokun — klik untuk ${stop.nextLabel}`}
        >
          <div ref={canvasHostRef} className="kd-walker-canvas" />
          <span className="kd-walker-shadow" aria-hidden="true" />
        </button>
      </div>
    </>
  );
}
