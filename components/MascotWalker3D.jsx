"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { createMascotRig } from "@/lib/mascotRig";

const STOPS = [
  {
    id: "hero",
    label: "Mulai",
    nextId: "bayar",
    nextLabel: "Turun ke Bayar ↓"
  },
  {
    id: "bayar",
    label: "Bayar",
    nextId: "cara",
    nextLabel: "Turun ke Cara ↓"
  },
  {
    id: "cara",
    label: "Cara",
    nextId: "metode",
    nextLabel: "Turun ke Metode ↓"
  },
  {
    id: "metode",
    label: "Metode",
    nextId: "faq",
    nextLabel: "Turun ke FAQ ↓"
  },
  {
    id: "faq",
    label: "FAQ",
    nextId: "bayar",
    nextLabel: "Balik ke Bayar ↑"
  }
];

// Rich, non-repeating dialogue pools for every surface, action & emotion!
const LINES = {
  intro: [
    "Hai~ aku bisa diseret & duduk di tombol mana aja!",
    "Coba tarik aku ke atas tombol Mulai bayar deh ✨",
    "Santai aja, aku nemenin kamu dari sini ya."
  ],
  button: [
    "Wah, tombol ini empuk buat duduk~",
    "Eits, aku nongkrong di atas tombol dulu ya!",
    "Awas jangan kepencet pas aku duduk di sini hehe.",
    "Posisi paling strategis di atas tombol ✨",
    "Duduk di sini adem juga ternyata."
  ],
  input: [
    "Nongkrong di atas kolom nominal ah~",
    "Mau isi berapa nih hari ini?",
    "Tenang, nggak aku pencet angka nol-nya kok!",
    "Kotak input-nya rata, enak buat jalan-jalan."
  ],
  preset: [
    "Pilihan nominalnya rapi banget!",
    "Duduk di atas chip nominal~",
    "Pasti cepet kalau klik yang ini ya.",
    "Hup! Pas banget ukurannya buat aku."
  ],
  chip: [
    "Chip bank & e-wallet ini nyaman banget!",
    "Semua QRIS tinggal sekali scan ♪",
    "Aku nyempil duduk di sini bentar ya.",
    "Lagi santai di atas daftar metode~"
  ],
  step: [
    "Langkah gampang, nggak bikin ribet!",
    "Nongkrong di atas kartu langkah dulu~",
    "Tinggal ikutin 01 → 02 → 03 aja.",
    "Kartu ini pas banget buat rebahan eh duduk!"
  ],
  bayar: [
    "Tepi panel QRIS ini paling pas buat duduk.",
    "Silakan isi nominalnya pelan-pelan ya~",
    "Status nanti dicek otomatis kok, santai.",
    "Kalau udah siap tinggal klik Buat kode QRIS!"
  ],
  metode: [
    "Banyak pilihan e-wallet & bank di sini.",
    "Jalan-jalan di atas daftar metode~",
    "Favorit kamu pakai GoPay, DANA, atau m-banking?"
  ],
  faq: [
    "Kalau ada yang bingung, buka aja pertanyaannya!",
    "Garis akordeon FAQ enak buat duduk nih.",
    "Klik tanda + kalau mau lihat jawabannya ya."
  ],
  footer: [
    "Udah sampai paling bawah nih!",
    "Duduk santai di garis footer~",
    "Kalau butuh bantuan ada kontak di bawah ya."
  ],
  hero: [
    "Balik lagi ke atas~",
    "Pemandangan dari atas sini lega banget.",
    "Aku diem di sini aja ya kalau nggak dipanggil."
  ],
  umbrella: [
    "Weee~ buka payung dulu biar mulus! ☂️",
    "Melayang pelan... kayak daun jatuh~",
    "Untung selalu bawa payung renda!",
    "Tuuut! Anginnya sepoi-sepoi ☂️"
  ],
  hardLand: [
    "Aduh! Pelan-pelan dong lemparnya >.<",
    "Hap! Hampir aja nyungsep!",
    "Buset, kenceng banget mendaratnya!",
    "Uff! Pantulan yang mantap~"
  ],
  softLand: [
    "Hap! Mendarat manis~",
    "Nah, pas banget di sini.",
    "Enak nih tempatnya, betah duduk.",
    "Asik, pindah spot baru!"
  ],
  drag: [
    "Ehhh mau dibawa ke mana??",
    "Weee! Taruh di atas tombol dong!",
    "Ketinggian nih, jangan dilempar jauh-jauh~",
    "Hiii! Kaki ku goyang-goyang!"
  ],
  poke: [
    "Hehe, geli tau dicolek~",
    "Iya iya, ada apa? 😊",
    "Psst, aku juga bisa ngantuk kalau didiemin!",
    "Muter dikit biar nggak kaku!",
    "Coba tarik aku ke atas chip bank deh.",
    "Heh, kaget aku!"
  ],
  pokeWink: [
    "Hihihi, hai! 😉",
    "Siap bantu kapan aja~",
    "Semangat ya hari ini!"
  ],
  pokeShy: [
    "I-iya? Jangan dilihatin terus dong...",
    "Aduh jadi malu nih~",
    "Hehe makasih udah disapa!"
  ],
  sleep: [
    "Zzz... ngantuk dikit...",
    "Hoaaam... tidur siang bentar ya...",
    "Zzz... mimpi donat pink..."
  ],
  stretch: [
    "Huuff... pegel juga duduk terus.",
    "Hoaaam... ngulet dulu biar seger!",
    "Renggangin badan bentar~"
  ],
  dizzy: [
    "Aduh... kepalaku muter-muter... 💫",
    "Kok langitnya ikut muter sih... 💫",
    "Bentar bentar... mataku jadi @ @ nih..."
  ],
  dizzyRecover: [
    "Huff... akhirnya berhenti muter.",
    "Lumayan enakan deh, pelan-pelan ya~",
    "Oke, fokus lagi... fuh!"
  ],
  calmDown: [
    "Hmph... lain kali jangan ngebut ya!",
    "Oke aku maafin... tapi pelan-pelan!",
    "Ya udah aku balik duduk lagi nih."
  ],
  peekFocus: [
    "Mmm~ mau bayar berapa nih?",
    "Ngintip dikit ah angkanya 👀",
    "Tulis nominalnya pelan-pelan aja."
  ]
};

const lastPicked = {};
function pickLine(key) {
  const pool = LINES[key] || LINES.softLand;
  if (pool.length <= 1) return pool[0];
  let idx = Math.floor(Math.random() * pool.length);
  if (pool[idx] === lastPicked[key]) {
    idx = (idx + 1 + Math.floor(Math.random() * (pool.length - 1))) % pool.length;
  }
  lastPicked[key] = pool[idx];
  return pool[idx];
}

function lerpAngle(a, b, t) {
  let diff = ((b - a + Math.PI) % (Math.PI * 2)) - Math.PI;
  if (diff < -Math.PI) diff += Math.PI * 2;
  return a + diff * t;
}

export default function MascotWalker3D({ phase = "idle" }) {
  const walkerRef = useRef(null);
  const hitRef = useRef(null);
  const canvasHostRef = useRef(null);
  const particleLayerRef = useRef(null);
  const bubbleRef = useRef(null);
  const phaseRef = useRef(phase);
  const hideBubbleTimerRef = useRef(null);

  const [uiStopIdx, setUiStopIdx] = useState(0);
  const [bubbleText, setBubbleText] = useState(LINES.intro[0]);
  const [bubbleMood, setBubbleMood] = useState("normal"); // normal | dizzy | angry
  const [bubbleSide, setBubbleSide] = useState("left");
  const [showBubble, setShowBubble] = useState(true);
  const [isDragging, setIsDragging] = useState(false);
  const [angryScreen, setAngryScreen] = useState(false);
  const [webglOk, setWebglOk] = useState(true);

  const simRef = useRef(null);

  function flashBubble(text, mood = "normal", autoHideMs = 4200) {
    if (hideBubbleTimerRef.current) {
      clearTimeout(hideBubbleTimerRef.current);
      hideBubbleTimerRef.current = null;
    }
    setBubbleMood(mood);
    setBubbleText(text);
    setShowBubble(true);
    if (autoHideMs > 0) {
      hideBubbleTimerRef.current = setTimeout(() => {
        setShowBubble(false);
      }, autoHideMs);
    }
  }

  useEffect(() => {
    phaseRef.current = phase;
    if (angryScreen) return;
    if (phase === "qr") {
      flashBubble("QRIS siap! Tinggal scan pakai e-wallet atau bank ♪", "normal", 5500);
      setUiStopIdx(1);
      simRef.current?.jumpToStop?.(1, true);
    } else if (phase === "paid") {
      flashBubble("Yeay, lunas! Unduh struk PNG-nya ♡", "normal", 0);
      setUiStopIdx(1);
      simRef.current?.jumpToStop?.(1, true);
      simRef.current?.spawnBurst?.("heart", 10);
    } else if (phase === "creating") {
      flashBubble("Sebentar ya, lagi nyiapin kode QRIS...", "normal", 3800);
    }
  }, [phase, angryScreen]);

  useEffect(() => {
    const host = canvasHostRef.current;
    const walker = walkerRef.current;
    const hitEl = hitRef.current;
    if (!host || !walker || !hitEl) return;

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
    // 2. Real DOM Platform Collector — EVERY box, button, chip, input & horizontal line!
    // ---------------------------------------------------------------------
    function getPageRect() {
      const pageEl = document.querySelector(".kd-page");
      return pageEl
        ? pageEl.getBoundingClientRect()
        : { top: 0, left: 0, height: document.documentElement.scrollHeight, width: window.innerWidth };
    }

    function getLedgeForStop(idx) {
      const stop = STOPS[idx] || STOPS[0];
      const pageRect = getPageRect();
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
        return { minX: 40, maxX: 280, y: 260, homeX: 160, stopIdx: idx, el: null, kind: "hero" };
      }

      const r = el.getBoundingClientRect();
      const topY = r.top - pageRect.top;
      const leftX = r.left - pageRect.left;
      const rightX = r.right - pageRect.left;
      const pad = Math.min(48, r.width * 0.12);

      if (idx === 0) {
        return {
          minX: leftX + 20,
          maxX: Math.max(leftX + 24, rightX - 20),
          y: r.bottom - pageRect.top - 7,
          homeX: (leftX + rightX) / 2,
          stopIdx: 0,
          el,
          kind: "hero"
        };
      }

      const minX = leftX + pad;
      const maxX = Math.max(minX + 16, rightX - pad);
      return {
        minX,
        maxX,
        y: topY + 2,
        homeX: Math.max(minX, Math.min(maxX, rightX - 96)),
        stopIdx: idx,
        el,
        kind: stop.id
      };
    }

    function getAllPlatforms() {
      const pageRect = getPageRect();
      const out = [];

      const pushEl = (el, stopIdx, kind, isHero = false) => {
        if (!el) return;
        const r = el.getBoundingClientRect();
        if (r.width < 46 || r.height < 14) return;
        const left = r.left - pageRect.left;
        const right = r.right - pageRect.left;
        const narrow = r.width < 110;
        const pad = narrow ? r.width * 0.42 : Math.min(24, r.width * 0.08);
        out.push({
          el,
          stopIdx,
          kind,
          width: r.width,
          left,
          right,
          minX: narrow ? (left + right) / 2 - 4 : left + pad,
          maxX: narrow ? (left + right) / 2 + 4 : Math.max(left + pad + 8, right - pad),
          y: isHero ? r.bottom - pageRect.top - 7 : r.top - pageRect.top + 2
        });
      };

      // Hero stage pad
      pushEl(document.getElementById("hero-mascot-anchor"), 0, "hero", true);

      // Every playable box, button, chip, input, card & horizontal line on the page!
      const selectors = [
        { sel: ".kd-hero .btn", stopIdx: 0, kind: "button" },
        { sel: "#kd-submit-btn", stopIdx: 1, kind: "button" },
        { sel: ".kd-amount-shell", stopIdx: 1, kind: "input" },
        { sel: ".kd-preset", stopIdx: 1, kind: "preset" },
        { sel: ".kd-tab", stopIdx: 3, kind: "button" },
        { sel: ".kd-channel-chip", stopIdx: 3, kind: "chip" },
        { sel: ".kd-tag", stopIdx: 2, kind: "chip" },
        { sel: "#bayar", stopIdx: 1, kind: "bayar" },
        { sel: ".kd-step", stopIdx: 2, kind: "step" },
        { sel: "#metode-panel", stopIdx: 3, kind: "metode" },
        { sel: ".kd-history", stopIdx: 1, kind: "bayar" },
        { sel: ".kd-faq-item", stopIdx: 4, kind: "faq" },
        { sel: ".kd-footer", stopIdx: 4, kind: "footer" }
      ];

      for (const { sel, stopIdx, kind } of selectors) {
        document.querySelectorAll(sel).forEach((el) => pushEl(el, stopIdx, kind, false));
      }

      // Sort by top edge ascending, preferring smaller elevated props (buttons/chips/inputs) first!
      out.sort((a, b) => {
        if (Math.abs(a.y - b.y) > 8) return a.y - b.y;
        return a.width - b.width;
      });

      // Fallback bottom floor line
      out.push({
        el: null,
        stopIdx: 4,
        kind: "footer",
        width: window.innerWidth,
        left: 0,
        right: window.innerWidth,
        minX: 36,
        maxX: Math.max(48, window.innerWidth - 36),
        y: document.documentElement.scrollHeight - 28
      });

      return out;
    }

    function spawnBurst(kind = "dust", count = 6, cx = s.x, cy = s.y) {
      const layer = particleLayerRef.current;
      if (!layer) return;
      for (let i = 0; i < count; i += 1) {
        const p = document.createElement("span");
        const isGlyph =
          kind === "heart" || kind === "star" || kind === "anger" || kind === "sparkle" || kind === "zzz";
        p.className = `kd-w-particle ${isGlyph ? "is-heart" : ""} ${kind === "star" ? "is-star" : ""} ${kind === "anger" ? "is-anger" : ""} ${kind === "sparkle" ? "is-sparkle" : ""} ${kind === "zzz" ? "is-zzz" : ""}`;
        if (kind === "heart") p.textContent = i % 2 === 0 ? "♡" : "♪";
        if (kind === "star") p.textContent = i % 2 === 0 ? "★" : "✦";
        if (kind === "anger") p.textContent = i % 2 === 0 ? "💢" : "★";
        if (kind === "sparkle") p.textContent = i % 2 === 0 ? "✨" : "♡";
        if (kind === "zzz") p.textContent = i === 0 ? "z" : "Z";
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.55;
        const dist = kind === "zzz" ? 16 : isGlyph ? 34 + Math.random() * 52 : 18 + Math.random() * 28;
        const dx = kind === "zzz" ? 18 + Math.random() * 14 : Math.cos(angle) * dist;
        const dy = kind === "zzz" ? -34 - Math.random() * 20 : isGlyph ? -26 - Math.random() * 48 : -10 - Math.random() * 22;
        p.style.left = `${cx + (kind === "zzz" ? 16 : 0)}px`;
        p.style.top = `${cy - (kind === "zzz" ? 96 : isGlyph ? 64 : 6)}px`;
        p.style.setProperty("--dx", `${dx}px`);
        p.style.setProperty("--dy", `${dy}px`);
        layer.appendChild(p);
        setTimeout(() => p.remove(), kind === "zzz" ? 1200 : 860);
      }
    }

    // ---------------------------------------------------------------------
    // 3. Calm-by-default Expressive 3D Toy State
    // ---------------------------------------------------------------------
    const first = getLedgeForStop(0);
    const s = {
      stopIdx: 0,
      platformEl: first.el,
      platformKind: "hero",
      x: first.homeX,
      y: first.y,
      vx: 0,
      vy: 0,
      targetX: first.homeX,
      rotY: 0,
      targetRotY: 0,
      // Starts calm & resting — NO frantic waving spam!
      mode: "idle",
      modeTimer: 4.5,
      lastCalmMode: "idle",
      idleSince: performance.now(),
      zzzTimer: 1.6,
      // Drag & throw physics
      dragging: false,
      dragMoved: false,
      dragStartClientX: 0,
      dragStartClientY: 0,
      dragOffsetX: 0,
      dragOffsetY: 0,
      dragSamples: [],
      dragTilt: 0,
      falling: false,
      fallTime: 0,
      fallStartY: first.y,
      usedUmbrella: false,
      // Parabolic scroll jump arc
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
      // Dizzy tracking (3x hard drops / falls!)
      fallTimes: [],
      dizzyTimer: 0,
      // Input peek timer
      peekTimer: 0,
      // Angry screen-bonk tracking (2x fast scroll!)
      angryActive: false,
      angryTimer: 0,
      angryImpact: 0,
      angryCooldownUntil: 0,
      camZ: 4.95,
      camY: 1.38,
      // Cursor look-at
      cursorX: window.innerWidth * 0.5,
      cursorY: window.innerHeight * 0.35,
      lookYaw: 0,
      lookPitch: 0,
      // Blink timer
      blinkTimer: 2.8,
      blinkActive: 0,
      // Scroll tracking
      lastCheckStop: 0,
      prevScrollY: window.scrollY,
      prevScrollT: performance.now(),
      lastBurstT: 0,
      lastBurstDir: 0,
      fastScrollTimes: []
    };

    function markActive() {
      s.idleSince = performance.now();
    }

    function getActiveLedge() {
      if (s.platformEl && document.body.contains(s.platformEl)) {
        const pageRect = getPageRect();
        const r = s.platformEl.getBoundingClientRect();
        const isHero = s.platformEl.id === "hero-mascot-anchor";
        const narrow = !isHero && r.width < 110;
        const left = r.left - pageRect.left;
        const right = r.right - pageRect.left;
        const pad = isHero ? 16 : Math.min(28, r.width * 0.08);
        return {
          minX: narrow ? (left + right) / 2 - 4 : left + pad,
          maxX: narrow ? (left + right) / 2 + 4 : Math.max(left + pad + 8, right - pad),
          y: isHero ? r.bottom - pageRect.top - 7 : r.top - pageRect.top + 2,
          width: r.width
        };
      }
      const fallback = getLedgeForStop(s.stopIdx);
      return { ...fallback, width: fallback.maxX - fallback.minX };
    }

    function pickNextCalmAction(ledgeWidth) {
      const idleDuration = (performance.now() - s.idleSince) / 1000;

      // If left untouched for a while (~16s+), gently doze off into cozy sleep!
      if (idleDuration > 16) {
        if (s.mode !== "sleep") {
          s.mode = "sleep";
          s.modeTimer = 6.5;
          s.targetRotY = 0;
          flashBubble(pickLine("sleep"), "normal", 3600);
          return;
        }
        // Wake up gently with a cute stretch occasionally
        if (Math.random() < 0.35) {
          s.mode = "stretch";
          s.modeTimer = 3.2;
          s.lastCalmMode = "stretch";
          flashBubble(pickLine("stretch"), "normal", 3000);
          return;
        }
        s.modeTimer = 5.5;
        return;
      }

      // Rich, calm & diverse pool (NO waving spam when idle!)
      const narrow = ledgeWidth < 130;
      const candidates = narrow
        ? ["sit", "idle", "sit", "shy", "think", "wink", "stretch"]
        : ["idle", "sit", "walk", "think", "stretch", "shy", "wink", "bounce", "twirl"];

      const filtered = candidates.filter((m) => m !== s.lastCalmMode);
      const next = filtered[Math.floor(Math.random() * filtered.length)] || "idle";
      s.lastCalmMode = next;
      s.mode = next;
      s.targetRotY = next === "wink" ? 0.14 : (Math.random() - 0.5) * 0.16;

      if (next === "idle") s.modeTimer = 4.2 + Math.random() * 2.5;
      else if (next === "sit") s.modeTimer = 4.8 + Math.random() * 3.0;
      else if (next === "stretch") {
        s.modeTimer = 2.8;
        if (Math.random() < 0.5) flashBubble(pickLine("stretch"), "normal", 2800);
      } else if (next === "twirl") s.modeTimer = 1.9;
      else if (next === "bounce") s.modeTimer = 2.0;
      else if (next === "wink" || next === "shy") s.modeTimer = 2.4;
      else s.modeTimer = 3.2 + Math.random() * 1.8;
    }

    function recordFallAndCheckDizzy(isHardFall) {
      if (!isHardFall) return false;
      const now = performance.now();
      s.fallTimes = s.fallTimes.filter((t) => now - t < 14000);
      s.fallTimes.push(now);
      if (s.fallTimes.length >= 3) {
        triggerDizzy();
        return true;
      }
      return false;
    }

    function triggerDizzy() {
      markActive();
      s.fallTimes = [];
      s.dizzyTimer = 3.8;
      s.mode = "dizzy";
      s.targetRotY = 0;
      s.squash = 0.28;
      flashBubble(pickLine("dizzy"), "dizzy", 4100);
      spawnBurst("star", 8, s.x, s.y);
    }

    function triggerAngryScreen() {
      if (s.angryActive || performance.now() < s.angryCooldownUntil) return;
      markActive();
      s.fastScrollTimes = [];
      s.angryActive = true;
      s.angryTimer = 6.2;
      s.angryImpact = 0.55;
      s.dragging = false;
      s.falling = false;
      s.jumping = false;
      s.dizzyTimer = 0;
      setIsDragging(false);
      s.mode = "angry";
      s.targetRotY = 0;
      s.rotY = 0;
      applyRendererSize(getAngrySize());
      setAngryScreen(true);
      flashBubble("STOP AKU PUSING!!!!", "angry", 0);
      const docX = window.innerWidth / 2;
      const docY = window.scrollY + window.innerHeight / 2 + 44;
      spawnBurst("anger", 10, docX, docY);
    }

    function calmDownFromAngry() {
      if (!s.angryActive) return;
      markActive();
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
      s.platformEl = ledge.el;
      s.platformKind = ledge.kind;
      s.x = ledge.homeX;
      s.y = ledge.y;
      s.vx = 0;
      s.vy = 0;
      s.targetX = ledge.homeX;
      s.mode = "shy";
      s.modeTimer = 2.4;
      s.squash = 0.2;
      setUiStopIdx(targetStop);
      flashBubble(pickLine("calmDown"), "normal", 3600);
    }

    function jumpToStop(nextIdx, force = false) {
      if (s.angryActive || s.dragging) return;
      const clamped = Math.max(0, Math.min(STOPS.length - 1, nextIdx));
      if (!force && clamped === s.stopIdx && !s.jumping && !s.falling) return;

      markActive();
      const ledge = getLedgeForStop(clamped);
      const dropDist = ledge.y - s.y;
      const isDown = clamped > s.stopIdx || dropDist > 90;

      s.stopIdx = clamped;
      s.platformEl = ledge.el;
      s.platformKind = ledge.kind;
      s.falling = false;
      s.vx = 0;
      s.vy = 0;
      const destX =
        clamped === 0
          ? ledge.homeX
          : Math.max(ledge.minX, Math.min(ledge.maxX, s.x + (Math.random() - 0.5) * 140));

      s.jumpStartX = s.x;
      s.jumpStartY = s.y;
      s.jumpEndX = destX;
      s.jumpEndY = ledge.y;
      s.jumpWasFall = isDown && Math.abs(dropDist) > 90;
      s.usedUmbrella = dropDist > 210;
      const dist = Math.hypot(destX - s.x, dropDist);
      s.jumpDur = s.usedUmbrella
        ? Math.max(0.75, Math.min(1.25, 0.55 + dropDist / 850))
        : Math.max(0.44, Math.min(0.82, 0.34 + dist / 980));
      s.jumpArcH = s.usedUmbrella ? 32 : Math.max(44, Math.min(125, 42 + Math.abs(dropDist) * 0.14));
      s.jumpT = 0;
      s.jumping = true;
      s.dizzyTimer = 0;
      s.peekTimer = 0;
      s.mode = s.usedUmbrella ? "glide" : "jump";
      s.targetRotY = s.usedUmbrella ? 0 : destX >= s.x ? Math.PI * 0.34 : -Math.PI * 0.34;
      if (isDown) s.spinTarget = 0;

      setUiStopIdx(clamped);
      if (phaseRef.current === "idle") {
        flashBubble(
          s.usedUmbrella ? pickLine("umbrella") : pickLine(ledge.kind),
          "normal",
          4000
        );
      }
      setBubbleSide(destX > window.innerWidth * 0.52 ? "left" : "right");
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

    // ---------------------------------------------------------------------
    // 4. Grab, Drag & Throw Pointer Controls (Mouse + Mobile Touch!)
    // ---------------------------------------------------------------------
    const onPointerDown = (e) => {
      if (e.button !== undefined && e.button !== 0 && e.pointerType === "mouse") return;
      if (s.angryActive) return;

      e.preventDefault();
      e.stopPropagation();
      markActive();

      const pageRect = getPageRect();
      const ptrX = e.clientX - pageRect.left;
      const ptrY = e.clientY - pageRect.top;

      s.dragging = true;
      s.dragMoved = false;
      s.jumping = false;
      s.falling = false;
      s.dizzyTimer = 0;
      s.peekTimer = 0;
      s.dragStartClientX = e.clientX;
      s.dragStartClientY = e.clientY;
      s.dragOffsetX = s.x - ptrX;
      s.dragOffsetY = s.y - ptrY;
      s.dragSamples = [{ x: ptrX, y: ptrY, t: performance.now() }];
      s.vx = 0;
      s.vy = 0;
      s.mode = "drag";
      s.targetRotY = 0;
      setIsDragging(true);

      try {
        hitEl.setPointerCapture?.(e.pointerId);
      } catch {
        // Ignore capture errors on synthetic events
      }
    };

    const onPointerMove = (e) => {
      s.cursorX = e.clientX;
      s.cursorY = e.clientY;

      if (!s.dragging) return;
      markActive();
      const distMoved = Math.hypot(e.clientX - s.dragStartClientX, e.clientY - s.dragStartClientY);
      if (distMoved > 10 && !s.dragMoved) {
        s.dragMoved = true;
        flashBubble(pickLine("drag"), "normal", 0);
      }

      const pageRect = getPageRect();
      const ptrX = e.clientX - pageRect.left;
      const ptrY = e.clientY - pageRect.top;
      const now = performance.now();

      const nextX = Math.max(40, Math.min(window.innerWidth - 40, ptrX + s.dragOffsetX));
      const nextY = Math.max(90, ptrY + s.dragOffsetY);

      s.dragTilt = (nextX - s.x) * 0.032;
      s.x = nextX;
      s.y = nextY;

      s.dragSamples.push({ x: ptrX, y: ptrY, t: now });
      while (s.dragSamples.length > 6 && now - s.dragSamples[0].t > 120) {
        s.dragSamples.shift();
      }
    };

    const onPointerUp = (e) => {
      if (!s.dragging) return;
      s.dragging = false;
      setIsDragging(false);
      markActive();
      try {
        hitEl.releasePointerCapture?.(e.pointerId);
      } catch {
        // Ignore
      }

      // Quick tap (no drag) -> diverse playful reactions (wink, shy, twirl, bounce, wave, stretch)!
      if (!s.dragMoved) {
        s.squash = 0.25;
        const pokeActions = ["wink", "shy", "twirl", "bounce", "stretch", "wave"];
        const action = pokeActions[Math.floor(Math.random() * pokeActions.length)];
        s.mode = action;
        s.modeTimer = action === "twirl" ? 1.8 : 2.5;
        s.lastCalmMode = action;
        if (action === "twirl") s.spinTarget = 0;
        else if (action === "wink") s.spinTarget = 0;
        else s.spinTarget = action === "bounce" ? Math.PI * 2 : 0;

        spawnBurst(action === "shy" || action === "wink" ? "heart" : "sparkle", 7, s.x, s.y);
        const lineKey = action === "wink" ? "pokeWink" : action === "shy" ? "pokeShy" : "poke";
        flashBubble(pickLine(lineKey), "normal", 3800);
        return;
      }

      // Calculate throw velocity from recent pointer samples
      const now = performance.now();
      const recent = s.dragSamples.filter((pt) => now - pt.t < 110);
      if (recent.length >= 2) {
        const a = recent[0];
        const b = recent[recent.length - 1];
        const dt = Math.max(0.02, (b.t - a.t) / 1000);
        s.vx = Math.max(-920, Math.min(920, (b.x - a.x) / dt));
        s.vy = Math.max(-720, Math.min(620, (b.y - a.y) / dt));
      } else {
        s.vx = 0;
        s.vy = 0;
      }

      // Release into live gravity + platform collision physics!
      s.falling = true;
      s.fallTime = 0;
      s.fallStartY = s.y;
      s.usedUmbrella = false;
      s.mode = s.vy > 180 ? "jump" : "drag";
    };

    hitEl.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerup", onPointerUp);
    window.addEventListener("pointercancel", onPointerUp);

    // ---------------------------------------------------------------------
    // 5. React to Nominal Input Typing & Preset Chips
    // ---------------------------------------------------------------------
    const onFocusOrInput = (e) => {
      if (s.angryActive || s.dragging) return;
      const id = e.target?.id;
      if (id !== "kd-amount-input" && id !== "kd-note-input") return;
      markActive();

      const bayar = document.getElementById("bayar");
      if (!bayar) return;
      const pageRect = getPageRect();
      const r = bayar.getBoundingClientRect();
      const targetX = Math.max(
        r.left - pageRect.left + 64,
        Math.min(r.right - pageRect.left - 80, r.left - pageRect.left + r.width * 0.28)
      );

      s.stopIdx = 1;
      s.lastCheckStop = 1;
      s.platformEl = bayar;
      s.platformKind = "bayar";
      s.peekTimer = 3.2;
      if (Math.abs(s.y - (r.top - pageRect.top + 2)) > 40) {
        jumpToStop(1, true);
      } else {
        s.targetX = targetX;
        s.mode = "walk";
        if (Math.abs(s.x - targetX) < 35) {
          s.mode = "peek";
          s.targetRotY = 0;
        }
      }
      if (e.type === "focusin") {
        flashBubble(pickLine("peekFocus"), "normal", 2800);
      }
    };

    const onPresetClick = (e) => {
      if (s.angryActive || s.dragging) return;
      const btn = e.target?.closest?.(".kd-preset");
      if (!btn) return;
      markActive();
      s.squash = 0.24;
      s.peekTimer = 1.6;
      s.mode = "bounce";
      s.modeTimer = 1.2;
      spawnBurst("sparkle", 6, s.x, s.y);
      flashBubble(`Sip, ${btn.textContent?.trim() || ""} ya! ✨`, "normal", 2200);
    };

    document.addEventListener("focusin", onFocusOrInput);
    document.addEventListener("input", onFocusOrInput);
    document.addEventListener("click", onPresetClick);

    // ---------------------------------------------------------------------
    // 6. Scroll Listener (Stair Jump + Umbrella Glide + 2x Fast-Scroll Angry Scream!)
    // ---------------------------------------------------------------------
    const onScroll = () => {
      const now = performance.now();
      const curY = window.scrollY;
      const dy = curY - s.prevScrollY;
      const absDy = Math.abs(dy);
      const dt = Math.max(16, now - s.prevScrollT);
      const vel = absDy / dt;

      s.prevScrollY = curY;
      s.prevScrollT = now;

      if (
        !s.angryActive &&
        !s.dragging &&
        now >= s.angryCooldownUntil &&
        absDy >= 160 &&
        (vel >= 1.75 || absDy >= 380)
      ) {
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

      if (s.angryActive || s.dragging) return;

      const target = computeScrollStop();
      if (target !== s.lastCheckStop) {
        s.lastCheckStop = target;
        jumpToStop(target);
      }
    };

    const onResize = () => {
      applyRendererSize(s.angryActive ? getAngrySize() : getBaseSize());
      const ledge = getActiveLedge();
      if (!s.jumping && !s.falling && !s.dragging && !s.angryActive) {
        s.y = ledge.y;
        s.x = Math.max(ledge.minX, Math.min(ledge.maxX, s.x));
        s.targetX = s.x;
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
        markActive();
        s.spinTarget = Math.PI * 2;
        s.squash = 0.25;
        spawnBurst("heart", 7, s.x, s.y);
      }
    };

    // ---------------------------------------------------------------------
    // 7. Smooth 60fps Toy Physics & Animation Loop
    // ---------------------------------------------------------------------
    let rafId = 0;
    let lastTime = performance.now();
    let elapsed = 0;

    hideBubbleTimerRef.current = setTimeout(() => {
      setShowBubble(false);
    }, 5200);

    function tick(now) {
      rafId = requestAnimationFrame(tick);
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      elapsed += dt;

      // Auto-blink eyes gently
      s.blinkTimer -= dt;
      if (s.blinkTimer <= 0) {
        s.blinkActive = 0.14;
        s.blinkTimer = 2.8 + Math.random() * 2.5;
      }
      if (s.blinkActive > 0) s.blinkActive -= dt;

      // Subtle floating Zzz particles when napping
      if (s.mode === "sleep") {
        s.zzzTimer -= dt;
        if (s.zzzTimer <= 0) {
          s.zzzTimer = 1.65;
          spawnBurst("zzz", 1, s.x, s.y);
        }
      }

      // Cursor head look-at math
      const pageRect = getPageRect();
      const headScreenX = pageRect.left + s.x;
      const headScreenY = pageRect.top + s.y - 76;
      const dxCur = s.cursorX - headScreenX;
      const dyCur = s.cursorY - headScreenY;
      const desiredYaw = Math.max(-0.55, Math.min(0.55, dxCur / 360));
      const desiredPitch = Math.max(-0.35, Math.min(0.35, dyCur / 360));
      s.lookYaw += (desiredYaw - s.lookYaw) * Math.min(1, dt * 7);
      s.lookPitch += (desiredPitch - s.lookPitch) * Math.min(1, dt * 7);

      // A. ANGRY SCREEN-BONK MODE
      if (s.angryActive) {
        s.angryTimer -= dt;
        if (s.angryImpact > 0) s.angryImpact = Math.max(0, s.angryImpact - dt);

        s.camZ += (4.75 - s.camZ) * Math.min(1, dt * 10);
        s.camY += (1.68 - s.camY) * Math.min(1, dt * 10);
        camera.position.set(0, s.camY, s.camZ);
        camera.lookAt(0, 1.38, 0);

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
        if (bubbleRef.current) bubbleRef.current.style.setProperty("--bx-shift", "0px");

        renderer.render(scene, camera);
        if (s.angryTimer <= 0) calmDownFromAngry();
        return;
      }

      rig.root.position.set(0, 0, 0);

      // Pull camera out slightly when pastel lace umbrella opens
      const isGliding = s.mode === "glide";
      const goalCamZ = isGliding ? 6.55 : 4.95;
      const goalCamY = isGliding ? 1.72 : 1.38;
      const goalLookY = isGliding ? 1.34 : 1.05;
      s.camZ += (goalCamZ - s.camZ) * Math.min(1, dt * 9);
      s.camY += (goalCamY - s.camY) * Math.min(1, dt * 9);
      camera.position.set(0, s.camY, s.camZ);
      camera.lookAt(0, goalLookY, 0);

      // B. DRAGGED BY USER
      if (s.dragging) {
        s.dragTilt *= Math.pow(0.08, dt);
        s.rotY = lerpAngle(s.rotY, 0, Math.min(1, dt * 12));
        rig.root.rotation.y = s.rotY;
        rig.root.scale.set(0.98, 1.04, 0.98);
        rig.updateAnimation(elapsed, "drag", 0, 0, { dragTilt: s.dragTilt });
      }
      // C. FREE-FALL & THROW PHYSICS (lands on ANY button, chip, input, card or line!)
      else if (s.falling) {
        const prevY = s.y;
        s.fallTime += dt;

        if (!s.usedUmbrella && s.vy > 300 && s.fallTime > 0.24) {
          s.usedUmbrella = true;
          s.mode = "glide";
          flashBubble(pickLine("umbrella"), "normal", 2400);
        }

        const gravity = s.usedUmbrella ? 340 : 1550;
        const maxFall = s.usedUmbrella ? 230 : 1080;
        s.vy = Math.min(maxFall, s.vy + gravity * dt);
        s.vx *= Math.pow(s.usedUmbrella ? 0.35 : 0.72, dt);

        if (s.usedUmbrella) {
          s.x += Math.sin(elapsed * 4.2) * 32 * dt;
        }

        s.x += s.vx * dt;
        s.y += s.vy * dt;

        const minWall = 44;
        const maxWall = Math.max(80, window.innerWidth - 44);
        if (s.x < minWall) {
          s.x = minWall;
          s.vx = Math.abs(s.vx) * 0.58;
          s.squash = 0.14;
        } else if (s.x > maxWall) {
          s.x = maxWall;
          s.vx = -Math.abs(s.vx) * 0.58;
          s.squash = 0.14;
        }

        let landed = false;
        if (s.vy >= 0) {
          const platforms = getAllPlatforms();
          for (const plat of platforms) {
            if (s.x >= plat.left + 6 && s.x <= plat.right - 6) {
              if (prevY <= plat.y + 14 && s.y >= plat.y) {
                const impactSpeed = s.vy;
                const dropHeight = s.y - s.fallStartY;
                s.y = plat.y;
                s.platformEl = plat.el;
                s.platformKind = plat.kind;
                s.stopIdx = plat.stopIdx;
                s.lastCheckStop = plat.stopIdx;
                setUiStopIdx(plat.stopIdx);

                if (!s.usedUmbrella && impactSpeed > 520) {
                  s.vy = -impactSpeed * 0.28;
                  s.vx *= 0.65;
                  s.squash = 0.28;
                  spawnBurst("dust", 7, s.x, s.y);
                } else {
                  s.falling = false;
                  s.vy = 0;
                  s.vx = 0;
                  s.squash = Math.min(0.28, 0.12 + impactSpeed / 1800);
                  spawnBurst("dust", 6, s.x, s.y);

                  const isDizzy = recordFallAndCheckDizzy(dropHeight > 140 || impactSpeed > 440);
                  if (!isDizzy) {
                    // Sit comfortably on small buttons/chips, otherwise calm sit/idle!
                    const isSmallProp =
                      plat.kind === "button" || plat.kind === "preset" || plat.kind === "chip" || plat.kind === "input";
                    s.mode = isSmallProp ? "sit" : Math.random() < 0.5 ? "sit" : "idle";
                    s.lastCalmMode = s.mode;
                    s.modeTimer = 4.6 + Math.random() * 2.5;
                    s.targetRotY = 0;
                    const lineKey = s.usedUmbrella
                      ? "umbrella"
                      : impactSpeed > 460
                        ? "hardLand"
                        : plat.kind || "softLand";
                    flashBubble(pickLine(lineKey), "normal", 3400);
                  }
                }
                landed = true;
                break;
              }
            }
          }
        }

        if (!landed) {
          const bottomClamp = document.documentElement.scrollHeight - 28;
          if (s.y > bottomClamp) {
            s.y = bottomClamp;
            s.falling = false;
            s.vy = 0;
            s.vx = 0;
            s.squash = 0.22;
            s.mode = "sit";
            flashBubble(pickLine("footer"), "normal", 3000);
          } else {
            s.mode = s.usedUmbrella ? "glide" : "drag";
          }
        }

        const flyTilt = Math.max(-0.4, Math.min(0.4, s.vx * 0.00055));
        s.rotY = lerpAngle(s.rotY, s.usedUmbrella ? 0 : flyTilt * 0.8, Math.min(1, dt * 8));
        rig.root.rotation.y = s.rotY;
        const sy = 1 - s.squash;
        const sx = 1 + s.squash * 0.65;
        rig.root.scale.set(sx, sy, sx);
        rig.updateAnimation(elapsed, s.mode, 0, 0, { dragTilt: flyTilt });
      }
      // D. PARABOLIC SCROLL STAIR-JUMP (with umbrella on tall drops!)
      else if (s.jumping) {
        const ledge = getActiveLedge();
        s.jumpT += dt / s.jumpDur;
        if (s.jumpT >= 1) {
          s.jumping = false;
          s.x = s.jumpEndX;
          s.y = ledge.y;
          s.squash = 0.24;
          s.targetRotY = 0;
          spawnBurst("dust", 6, s.x, s.y);

          const becameDizzy = recordFallAndCheckDizzy(s.jumpWasFall);
          if (!becameDizzy) {
            if (phaseRef.current === "paid") {
              s.mode = "cheer";
              s.modeTimer = 4;
            } else if (s.peekTimer > 0) {
              s.mode = "peek";
            } else {
              // Calm resting sit/idle on arrival — NO waving spam!
              const landingPose = Math.random() < 0.55 ? "sit" : "idle";
              s.mode = landingPose;
              s.lastCalmMode = landingPose;
              s.modeTimer = 4.5 + Math.random() * 2.5;
            }
          }
          s.usedUmbrella = false;
        } else {
          const p = s.jumpT;
          const ex = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
          const sway = s.usedUmbrella ? Math.sin(p * Math.PI * 3) * 18 : 0;
          s.x = s.jumpStartX + (s.jumpEndX - s.jumpStartX) * ex + sway;
          const linY = s.jumpStartY + (ledge.y - s.jumpStartY) * p;
          const arc = 4 * s.jumpArcH * p * (1 - p);
          s.y = linY - arc;
          s.mode = s.usedUmbrella ? "glide" : "jump";
        }

        if (s.spinTarget > 0.01) {
          const step = Math.min(s.spinTarget, dt * 11);
          rig.root.rotation.y += step;
          s.spinTarget -= step;
        } else {
          s.rotY = lerpAngle(s.rotY, s.targetRotY, Math.min(1, dt * 8));
          rig.root.rotation.y = s.rotY;
        }
        const sy = 1 - s.squash;
        const sx = 1 + s.squash * 0.65;
        rig.root.scale.set(sx, sy, sx);
        rig.updateAnimation(elapsed, s.mode, 0, 0);
      }
      // E. CALM RESTING, SITTING, WALKING, SLEEPING & DIVERSE EXPRESSIVE ACTIONS
      else {
        const ledge = getActiveLedge();
        s.y += (ledge.y - s.y) * Math.min(1, dt * 10);
        if (s.x < ledge.minX || s.x > ledge.maxX) {
          s.x = Math.max(ledge.minX, Math.min(ledge.maxX, s.x));
        }

        if (s.dizzyTimer > 0) {
          s.dizzyTimer -= dt;
          s.mode = "dizzy";
          s.targetRotY = Math.sin(elapsed * 3.2) * 0.25;
          if (s.dizzyTimer <= 0) {
            s.mode = "idle";
            s.modeTimer = 3.2;
            flashBubble(pickLine("dizzyRecover"), "normal", 2800);
          }
        } else if (s.peekTimer > 0) {
          s.peekTimer -= dt;
          s.mode = "peek";
          s.targetRotY = 0;
        } else if (phaseRef.current === "paid") {
          s.mode = "cheer";
          s.targetRotY = Math.sin(elapsed * 2) * 0.2;
        } else if (s.mode === "walk") {
          const dx = s.targetX - s.x;
          const speed = window.innerWidth < 640 ? 48 : 68;
          if (Math.abs(dx) < 6) {
            s.x = s.targetX;
            s.mode = Math.random() < 0.5 ? "sit" : "idle";
            s.lastCalmMode = s.mode;
            s.modeTimer = 4.6 + Math.random() * 2.5;
            s.targetRotY = 0;
          } else {
            const dir = Math.sign(dx);
            s.x += dir * Math.min(Math.abs(dx), speed * dt);
            s.targetRotY = dir > 0 ? Math.PI * 0.42 : -Math.PI * 0.42;
          }
        } else {
          s.modeTimer -= dt;
          if (s.modeTimer <= 0) {
            pickNextCalmAction(ledge.width || ledge.maxX - ledge.minX);
            if (s.mode === "walk") {
              const span = ledge.maxX - ledge.minX;
              const goRight = s.x < (ledge.minX + ledge.maxX) / 2;
              s.targetX = goRight
                ? ledge.minX + span * (0.55 + Math.random() * 0.4)
                : ledge.minX + span * (0.05 + Math.random() * 0.4);
            }
          }
        }

        if (s.spinTarget > 0.01) {
          const step = Math.min(s.spinTarget, dt * 11);
          rig.root.rotation.y += step;
          s.spinTarget -= step;
        } else {
          s.rotY = lerpAngle(s.rotY, s.targetRotY, Math.min(1, dt * 8));
          rig.root.rotation.y = s.rotY;
        }

        const sy = 1 - s.squash;
        const sx = 1 + s.squash * 0.65;
        rig.root.scale.set(sx, sy, sx);

        const heartAmt = s.mode === "cheer" || s.mode === "wink" || s.mode === "shy" || s.mode === "wave" ? 1 : 0;
        rig.updateAnimation(elapsed, s.mode, s.blinkActive > 0 ? 1 : 0, heartAmt, {
          lookYaw: s.lookYaw,
          lookPitch: s.lookPitch
        });
      }

      if (s.squash > 0.002) {
        s.squash *= Math.pow(0.02, dt);
      } else {
        s.squash = 0;
      }

      const half = renderer.domElement.clientWidth / 2;
      const footOffset = s.mode === "sit" || s.mode === "sleep" ? 14 : 6;
      walker.style.transform = `translate3d(${Math.round(s.x - half)}px, ${Math.round(s.y - renderer.domElement.clientHeight + footOffset)}px, 0)`;

      const vw = window.innerWidth;
      const side = s.x > vw * 0.52 ? "left" : "right";
      if (bubbleRef.current) {
        bubbleRef.current.dataset.side = side;
        if (vw < 640) {
          const bw = 196;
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

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      if (hideBubbleTimerRef.current) clearTimeout(hideBubbleTimerRef.current);
      hitEl.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
      window.removeEventListener("pointercancel", onPointerUp);
      document.removeEventListener("focusin", onFocusOrInput);
      document.removeEventListener("input", onFocusOrInput);
      document.removeEventListener("click", onPresetClick);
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

  function handleNextStep(e) {
    e.stopPropagation();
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
        className={`kd-walker ${angryScreen ? "is-angry-screen" : ""} ${isDragging ? "is-dragging" : ""}`}
        data-stop={stop.id}
        data-mood={bubbleMood}
      >
        {showBubble && (
          <div
            ref={bubbleRef}
            className={`kd-walker-bubble ${bubbleMood === "normal" ? "is-whisper" : ""} ${bubbleMood === "dizzy" ? "is-dizzy" : ""} ${angryScreen ? "is-angry" : ""}`}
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
                onClick={(e) => {
                  e.stopPropagation();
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
              bubbleMood === "normal" && !isDragging && (
                <button type="button" className="kd-wb-next" onClick={handleNextStep}>
                  {stop.nextLabel}
                </button>
              )
            )}
          </div>
        )}

        <div
          ref={hitRef}
          role="button"
          tabIndex={0}
          className={`kd-walker-hit ${isDragging ? "is-dragging" : ""}`}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              handleNextStep(e);
            }
          }}
          aria-label="Maskot 3D Kadokun — bisa diseret, ditaruh di tombol mana aja, atau diajak main!"
        >
          <div ref={canvasHostRef} className="kd-walker-canvas" />
          <span className="kd-walker-shadow" aria-hidden="true" />
        </div>
      </div>
    </>
  );
}
