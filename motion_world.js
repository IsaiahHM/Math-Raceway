/**
 * Maths Raceway Motion World — 3rd-Person Futuristic City Highway
 * Unified renderer used by both the Home Screen hero loop and the Quiz Sprint HUD:
 * - Cruises & weaves through 3 lanes of cars, trucks, and motorbikes.
 * - Quiz Correct Answer: triggers Nitro Boost with speed lines, emerald flames & overtake surge.
 * - Quiz Wrong / Timeout: slams into a traffic vehicle ahead with screen shake, sparks & recovery.
 */

function createRacewayEngine({ canvas, statusEl }) {
  if (!canvas) {
    return {
      start() {},
      stop() {},
      reset() {},
      onNewQuestion() {},
      triggerBoost() {},
      triggerCrash() {},
    };
  }

  const ctx = canvas.getContext('2d');
  let rafId = null;
  let lastTs = 0;
  let width = 760;
  let height = 165;

  const LANES = [-0.64, 0, 0.64];

  const state = {
    mode: 'cruise', // 'cruise' | 'boost' | 'crash'
    vehicle: 'supercar', // 'supercar' | 'motorbike' | 'truck' | 'muscle' | 'hovercraft' | 'f1'
    worldZ: 0,
    time: 0,
    speedMult: 1.0,
    targetSpeedMult: 1.0,
    streak: 0,
    carLaneX: 0,
    targetLaneIdx: 1,
    carVelX: 0,
    carRoll: 0,
    boostPulse: 0,
    animTimer: 0,
    animDuration: 0.95,
    shakeTimer: 0,
    flashAlpha: 0,
    flashColor: '',
    bannerText: '',
    bannerColor: '',
    bannerAlpha: 0,
    crashHit: false,
    crashVehicle: null,
    particles: [],
    rings: [],
    trails: [],
    traffic: [],
    spawnTimer: 0.25,
    skyTraffic: Array.from({ length: 5 }, (_, i) => ({
      x: (i * 0.23) % 1,
      y: 0.08 + (i % 3) * 0.06,
      dir: i % 2 === 0 ? 1 : -1,
      speed: 0.04 + (i % 3) * 0.025,
    })),
  };

  // Fixed futuristic skyline silhouettes across the horizon
  const skyline = [
    { x: 0.02, w: 0.045, h: 0.24, winColor: 'accent2' },
    { x: 0.075, w: 0.055, h: 0.36, winColor: 'accent', spire: true },
    { x: 0.14, w: 0.04, h: 0.20, winColor: 'borderBright' },
    { x: 0.19, w: 0.06, h: 0.31, winColor: 'accent2' },
    { x: 0.265, w: 0.042, h: 0.22, winColor: 'accent' },
    { x: 0.685, w: 0.045, h: 0.23, winColor: 'accent' },
    { x: 0.74, w: 0.06, h: 0.33, winColor: 'accent2', spire: true },
    { x: 0.81, w: 0.042, h: 0.19, winColor: 'borderBright' },
    { x: 0.86, w: 0.055, h: 0.35, winColor: 'accent' },
    { x: 0.925, w: 0.048, h: 0.25, winColor: 'accent2' },
  ];

  // Scrolling roadside cyber towers (z in [0..1])
  const towers = Array.from({ length: 10 }, (_, i) => ({
    z: i / 10,
    side: i % 2 === 0 ? -1 : 1,
    h: 0.55 + ((i * 37) % 5) * 0.12,
    w: 0.28 + ((i * 19) % 3) * 0.06,
    alt: i % 3,
  }));

  function readTheme() {
    const cs = getComputedStyle(document.documentElement);
    const val = (name, fallback) => cs.getPropertyValue(name).trim() || fallback;
    return {
      bgSolid: val('--bg-solid', '#05030b'),
      bgCard: val('--bg-card', '#120c26'),
      bgInset: val('--bg-inset', '#0c081a'),
      borderBright: val('--border-bright', '#f472b6'),
      accent: val('--accent', '#ec4899'),
      accent2: val('--accent-2', '#a855f7'),
      emerald: val('--emerald', '#a3e635'),
      amber: val('--amber', '#facc15'),
      coral: val('--coral', '#fb7185'),
      textMain: val('--text-main', '#fdf4ff'),
      textBody: val('--text-body', '#e0f2fe'),
      textMuted: val('--text-muted', '#bae6fd'),
    };
  }

  function resize() {
    const rect = canvas.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = rect.width;
    height = rect.height;
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  if (typeof ResizeObserver !== 'undefined') {
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
  } else {
    window.addEventListener('resize', resize);
  }

  function setStatus(text) {
    if (statusEl && text) statusEl.textContent = text;
  }

  function spawnBurst(x, y, color, count, spread = 160) {
    for (let i = 0; i < count; i++) {
      state.particles.push({
        x,
        y,
        vx: (Math.random() - 0.5) * spread * 1.4,
        vy: (Math.random() - 0.75) * spread * 0.7,
        life: 0,
        maxLife: 0.28 + Math.random() * 0.34,
        color,
        size: 1.8 + Math.random() * 2.8,
        gravity: 220,
      });
    }
  }

  function spawnRing(x, y, color, maxR = 64) {
    state.rings.push({
      x,
      y,
      r: 8,
      maxR,
      life: 0,
      maxLife: 0.45,
      color,
    });
  }

  function projectTrack(laneX, z) {
    const horizonY = height * 0.35;
    const groundBottomY = height + 4;
    const p = Math.pow(Math.max(0, 1 - z), 1.7);
    const sy = horizonY + (groundBottomY - horizonY) * p;
    const halfTrackW = 20 + (width * 0.36 - 20) * p;
    const sx = width * 0.5 + laneX * halfTrackW;
    const scale = 0.13 + 0.87 * p;
    return { x: sx, y: sy, scale, p };
  }

  function spawnTrafficVehicle() {
    const openLanes = [0, 1, 2].filter(
      (idx) => !state.traffic.some((v) => v.laneIdx === idx && v.z > 0.68)
    );
    if (openLanes.length === 0) return;

    const nearHorizonCount = state.traffic.filter((v) => v.z > 0.62).length;
    if (nearHorizonCount >= 2) return;

    const laneIdx = openLanes[Math.floor(Math.random() * openLanes.length)];
    const roll = Math.random();
    let type = 'car';
    let relSpeed = 0.44 + Math.random() * 0.12;
    let palette = 'cyan';

    if (roll < 0.28) {
      type = 'truck';
      relSpeed = 0.52 + Math.random() * 0.08;
      palette = 'amber';
    } else if (roll < 0.56) {
      type = 'bike';
      relSpeed = 0.36 + Math.random() * 0.12;
      palette = 'emerald';
    } else {
      palette = Math.random() < 0.5 ? 'cyan' : 'purple';
    }

    state.traffic.push({
      type,
      laneIdx,
      laneX: LANES[laneIdx],
      z: 0.98,
      relSpeed,
      palette,
      bobOffset: Math.random() * Math.PI * 2,
      isCrashTarget: false,
    });
  }

  function seedTraffic() {
    state.traffic = [
      { type: 'truck', laneIdx: 0, laneX: LANES[0], z: 0.52, relSpeed: 0.52, palette: 'amber', bobOffset: 0, isCrashTarget: false },
      { type: 'car', laneIdx: 2, laneX: LANES[2], z: 0.72, relSpeed: 0.45, palette: 'cyan', bobOffset: 1.5, isCrashTarget: false },
      { type: 'bike', laneIdx: 1, laneX: LANES[1], z: 0.88, relSpeed: 0.38, palette: 'emerald', bobOffset: 3.1, isCrashTarget: false },
    ];
  }
  seedTraffic();

  function chooseSafeLane() {
    const scoreLane = (idx) => {
      let minZ = 99;
      for (const v of state.traffic) {
        if (v.laneIdx === idx && v.z > 0.02) {
          if (v.z < minZ) minZ = v.z;
        }
      }
      return minZ;
    };

    const currentClearance = scoreLane(state.targetLaneIdx);
    if (currentClearance < 0.48) {
      const candidates = [0, 1, 2].filter((idx) => idx !== state.targetLaneIdx);
      candidates.sort((a, b) => {
        const distDiff = Math.abs(a - state.targetLaneIdx) - Math.abs(b - state.targetLaneIdx);
        const clearA = scoreLane(a);
        const clearB = scoreLane(b);
        if (clearA > 0.45 && clearB > 0.45 && distDiff !== 0) return distDiff;
        return clearB - clearA;
      });
      const best = candidates[0];
      if (scoreLane(best) > currentClearance + 0.08) {
        state.targetLaneIdx = best;
        state.boostPulse = 0.45;
      }
    }
  }

  function reset() {
    state.mode = 'cruise';
    state.worldZ = 0;
    state.speedMult = 1.0;
    state.targetSpeedMult = 1.0;
    state.streak = 0;
    state.carLaneX = 0;
    state.targetLaneIdx = 1;
    state.carVelX = 0;
    state.carRoll = 0;
    state.boostPulse = 0;
    state.animTimer = 0;
    state.shakeTimer = 0;
    state.flashAlpha = 0;
    state.bannerAlpha = 0;
    state.crashHit = false;
    state.crashVehicle = null;
    state.particles = [];
    state.rings = [];
    state.trails = [];
    seedTraffic();
    setStatus('🏎️ Racing through city traffic');
  }

  function onNewQuestion() {
    state.mode = 'cruise';
    state.crashHit = false;
    state.crashVehicle = null;
    state.targetSpeedMult = Math.min(1.45, 1.0 + state.streak * 0.08);
    setStatus(
      state.streak >= 2
        ? `⚡ ${state.streak}x Nitro Streak!`
        : '🏎️ Racing through city traffic'
    );
  }

  function triggerBoost(points = 100, streak = 1) {
    const theme = readTheme();
    state.mode = 'boost';
    state.streak = streak;
    state.animTimer = 0;
    state.animDuration = 0.95;
    state.boostPulse = 0.95;
    state.speedMult = Math.min(2.45, 1.75 + streak * 0.12);
    state.targetSpeedMult = Math.min(1.55, 1.05 + streak * 0.08);

    const heroPos = projectTrack(state.carLaneX, 0.07);
    spawnBurst(heroPos.x, heroPos.y - 10, theme.emerald, 22, 180);
    spawnRing(heroPos.x, heroPos.y - 12, theme.emerald, 72);

    state.flashColor = theme.emerald;
    state.flashAlpha = 0.16;
    state.bannerText = `🚀 NITRO BOOST! +${points} PTS`;
    state.bannerColor = theme.emerald;
    state.bannerAlpha = 1.0;

    setStatus(`🚀 Nitro Boost! Weaving past traffic (+${points} pts)`);
  }

  function triggerCrash(timedOut = false) {
    const theme = readTheme();
    state.mode = 'crash';
    state.streak = 0;
    state.animTimer = 0;
    state.animDuration = 1.15;
    state.crashHit = false;
    state.speedMult = 1.15;
    state.targetSpeedMult = 0.35;

    // Find a vehicle ahead in range, or spawn one right in front of our lane to collide with
    let target = state.traffic
      .filter((v) => v.z >= 0.16 && v.z <= 0.55)
      .sort((a, b) => a.z - b.z)[0];

    if (!target) {
      const types = ['truck', 'car', 'bike'];
      const chosenType = types[Math.floor(Math.random() * types.length)];
      target = {
        type: chosenType,
        laneIdx: state.targetLaneIdx,
        laneX: LANES[state.targetLaneIdx],
        z: 0.3,
        relSpeed: 0.55,
        palette: chosenType === 'truck' ? 'amber' : chosenType === 'bike' ? 'emerald' : 'cyan',
        bobOffset: 0,
        isCrashTarget: true,
      };
      state.traffic.push(target);
    } else {
      target.isCrashTarget = true;
      target.z = Math.min(target.z, 0.34);
      state.targetLaneIdx = target.laneIdx;
    }
    state.crashVehicle = target;

    state.flashColor = theme.coral;
    state.flashAlpha = 0.18;
    state.bannerText = timedOut ? '⏱ CRASHED ON TIME!' : '💥 TRAFFIC CRASH!';
    state.bannerColor = theme.coral;
    state.bannerAlpha = 1.0;

    setStatus(
      timedOut ? '⏱ Crashed on the clock! (+0 pts)' : '💥 Crashed into traffic! (+0 pts)'
    );
  }

  function update(dt) {
    state.time += dt;
    state.speedMult += (state.targetSpeedMult - state.speedMult) * Math.min(1, dt * 3.8);
    state.worldZ += dt * 2.25 * state.speedMult;

    if (state.boostPulse > 0) state.boostPulse = Math.max(0, state.boostPulse - dt);
    if (state.shakeTimer > 0) state.shakeTimer = Math.max(0, state.shakeTimer - dt);
    if (state.flashAlpha > 0) state.flashAlpha = Math.max(0, state.flashAlpha - dt * 0.55);
    if (state.bannerAlpha > 0) state.bannerAlpha = Math.max(0, state.bannerAlpha - dt * 0.58);

    for (const s of state.skyTraffic) {
      s.x = (s.x + s.dir * s.speed * dt + 1) % 1;
    }

    for (const t of towers) {
      t.z -= dt * 0.56 * state.speedMult;
      if (t.z < 0) t.z += 1;
    }

    // Spawn & advance traffic
    state.spawnTimer -= dt * Math.max(0.5, state.speedMult);
    if (state.spawnTimer <= 0) {
      spawnTrafficVehicle();
      state.spawnTimer = 0.55 + Math.random() * 0.45;
    }

    for (const v of state.traffic) {
      const step = v.isCrashTarget && state.crashHit ? dt * 0.25 : dt * v.relSpeed * state.speedMult;
      v.z -= step;
    }
    state.traffic = state.traffic.filter((v) => v.z > -0.08);

    // Handle Boost / Crash state timers
    if (state.mode === 'boost' || state.mode === 'crash') {
      state.animTimer += dt;
      if (state.mode === 'crash' && state.crashVehicle && !state.crashHit) {
        if (state.crashVehicle.z <= 0.145) {
          state.crashHit = true;
          state.shakeTimer = 0.4;
          state.speedMult = 0.22;
          const theme = readTheme();
          const hitPos = projectTrack(state.carLaneX, 0.11);
          spawnBurst(hitPos.x, hitPos.y - 12, theme.coral, 26, 220);
          spawnRing(hitPos.x, hitPos.y - 12, theme.coral, 68);
        }
      }
      if (state.animTimer >= state.animDuration) {
        state.mode = 'cruise';
        state.crashHit = false;
        if (state.crashVehicle) state.crashVehicle.isCrashTarget = false;
        state.crashVehicle = null;
        state.targetSpeedMult = Math.min(1.45, 1.0 + state.streak * 0.08);
      }
    }

    // Steering: weave around traffic unless locked onto a crash target
    if (state.mode !== 'crash') {
      chooseSafeLane();
    }
    const targetX = LANES[state.targetLaneIdx];
    const dx = targetX - state.carLaneX;
    state.carVelX += (dx * 11 - state.carVelX * 6.5) * dt;
    state.carLaneX += state.carVelX * dt;
    const crashTilt =
      state.mode === 'crash' && state.crashHit
        ? Math.sin(state.animTimer * 28) * 0.18 * Math.max(0, 1 - state.animTimer / state.animDuration)
        : 0;
    state.carRoll = Math.max(-0.24, Math.min(0.24, state.carVelX * 0.12)) + crashTilt;

    // Hero exhaust & light trails
    const heroPos = projectTrack(state.carLaneX, 0.07);
    const carX = heroPos.x;
    const carY = heroPos.y - 8;

    state.trails.push({
      xL: carX - 18,
      xR: carX + 18,
      y: carY + 1,
      life: 0,
      maxLife: state.mode === 'boost' ? 0.3 : 0.22,
      color: state.mode === 'boost' ? 'emerald' : 'accent',
    });
    state.trails.forEach((tr) => {
      tr.life += dt;
      tr.y += dt * 75 * state.speedMult;
    });
    state.trails = state.trails.filter((tr) => tr.life < tr.maxLife);

    if (Math.random() < dt * (state.boostPulse > 0 ? 72 : 42)) {
      const theme = readTheme();
      const side = Math.random() < 0.5 ? -16 : 16;
      state.particles.push({
        x: carX + side + (Math.random() - 0.5) * 4,
        y: carY + 2,
        vx: side * 0.45 + (Math.random() - 0.5) * 16,
        vy: 22 + Math.random() * 26,
        life: 0,
        maxLife: 0.24 + Math.random() * 0.16,
        color: state.boostPulse > 0 ? theme.emerald : Math.random() < 0.5 ? theme.accent : theme.textMuted,
        size: 1.6 + Math.random() * 2.2,
        gravity: 0,
      });
    }

    state.particles.forEach((p) => {
      p.life += dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      if (p.gravity) p.vy += p.gravity * dt;
    });
    state.particles = state.particles.filter((p) => p.life < p.maxLife);

    state.rings.forEach((r) => {
      r.life += dt;
      r.r = 8 + (r.life / r.maxLife) * r.maxR;
    });
    state.rings = state.rings.filter((r) => r.life < r.maxLife);
  }

  function drawTrafficVehicle(v, theme) {
    const pos = projectTrack(v.laneX, v.z);
    const s = pos.scale;
    const bob = Math.sin(state.time * 9 + v.bobOffset) * 0.8 * s;
    const vx = pos.x;
    const vy = pos.y + bob;
    const alpha = Math.min(1, Math.max(0.2, (1 - v.z) * 2.1));

    const accentColor =
      v.isCrashTarget
        ? theme.coral
        : v.palette === 'amber'
          ? theme.borderBright
          : v.palette === 'emerald'
            ? theme.textBody
            : v.palette === 'purple'
              ? theme.accent2
              : theme.textMuted;

    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(vx, vy);

    ctx.fillStyle = theme.bgSolid;
    ctx.beginPath();
    ctx.ellipse(0, 2 * s, 26 * s, 5 * s, 0, 0, Math.PI * 2);
    ctx.fill();

    if (v.type === 'truck') {
      const w = 48 * s;
      const h = 44 * s;
      ctx.fillStyle = theme.bgSolid;
      ctx.fillRect(-w * 0.52, -9 * s, 8 * s, 11 * s);
      ctx.fillRect(w * 0.52 - 8 * s, -9 * s, 8 * s, 11 * s);

      ctx.fillStyle = theme.bgInset;
      ctx.strokeStyle = accentColor;
      ctx.lineWidth = Math.max(1, 1.8 * s);
      ctx.fillRect(-w * 0.46, -h, w * 0.92, h - 5 * s);
      ctx.strokeRect(-w * 0.46, -h, w * 0.92, h - 5 * s);

      ctx.globalAlpha = alpha * 0.45;
      ctx.fillStyle = accentColor;
      ctx.fillRect(-w * 0.25, -h + 4 * s, 2 * s, h - 14 * s);
      ctx.fillRect(w * 0.25, -h + 4 * s, 2 * s, h - 14 * s);
      ctx.globalAlpha = alpha;

      ctx.fillStyle = theme.borderBright;
      ctx.fillRect(-w * 0.36, -h - 2.5 * s, 6 * s, 2.5 * s);
      ctx.fillRect(w * 0.36 - 6 * s, -h - 2.5 * s, 6 * s, 2.5 * s);

      ctx.fillStyle = theme.accent;
      ctx.fillRect(-w * 0.42, -11 * s, 11 * s, 4 * s);
      ctx.fillRect(w * 0.42 - 11 * s, -11 * s, 11 * s, 4 * s);
    } else if (v.type === 'bike') {
      ctx.fillStyle = theme.bgSolid;
      ctx.fillRect(-3.5 * s, -10 * s, 7 * s, 12 * s);

      ctx.fillStyle = theme.bgCard;
      ctx.strokeStyle = accentColor;
      ctx.lineWidth = Math.max(1, 1.6 * s);
      ctx.beginPath();
      ctx.moveTo(-9 * s, -4 * s);
      ctx.lineTo(-6 * s, -18 * s);
      ctx.lineTo(0, -24 * s);
      ctx.lineTo(6 * s, -18 * s);
      ctx.lineTo(9 * s, -4 * s);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = accentColor;
      ctx.beginPath();
      ctx.arc(0, -25 * s, 4.2 * s, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = theme.accent;
      ctx.fillRect(-4 * s, -12 * s, 8 * s, 3 * s);
    } else {
      const w = 42 * s;
      ctx.fillStyle = theme.bgSolid;
      ctx.fillRect(-w * 0.52, -7 * s, 7 * s, 9 * s);
      ctx.fillRect(w * 0.52 - 7 * s, -7 * s, 7 * s, 9 * s);

      ctx.fillStyle = theme.bgCard;
      ctx.strokeStyle = accentColor;
      ctx.lineWidth = Math.max(1, 1.6 * s);
      ctx.beginPath();
      ctx.moveTo(-w * 0.48, -1 * s);
      ctx.lineTo(-w * 0.43, -13 * s);
      ctx.lineTo(-w * 0.25, -21 * s);
      ctx.lineTo(w * 0.25, -21 * s);
      ctx.lineTo(w * 0.43, -13 * s);
      ctx.lineTo(w * 0.48, -1 * s);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = theme.bgSolid;
      ctx.beginPath();
      ctx.moveTo(-w * 0.28, -13 * s);
      ctx.lineTo(-w * 0.2, -19.5 * s);
      ctx.lineTo(w * 0.2, -19.5 * s);
      ctx.lineTo(w * 0.28, -13 * s);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = theme.accent;
      ctx.fillRect(-w * 0.4, -9.5 * s, 9 * s, 3.2 * s);
      ctx.fillRect(w * 0.4 - 9 * s, -9.5 * s, 9 * s, 3.2 * s);
    }

    ctx.restore();
  }

  function draw() {
    const theme = readTheme();
    const horizonY = height * 0.35;
    const cx = width * 0.5;

    ctx.save();
    if (state.shakeTimer > 0) {
      const mag = (state.shakeTimer / 0.4) * 5.5;
      ctx.translate((Math.random() - 0.5) * mag * 2, (Math.random() - 0.5) * mag * 2);
    }

    // 1. Sky gradient
    const skyGrad = ctx.createLinearGradient(0, 0, 0, height);
    skyGrad.addColorStop(0, theme.bgSolid);
    skyGrad.addColorStop(0.35, theme.bgCard);
    skyGrad.addColorStop(1, theme.bgSolid);
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, width, height);

    // 2. Glowing Horizon Sun with scanlines
    ctx.save();
    const sunR = Math.min(34, height * 0.23);
    const sunGrad = ctx.createRadialGradient(cx, horizonY - 2, 2, cx, horizonY - 2, sunR * 1.5);
    sunGrad.addColorStop(0, theme.accent);
    sunGrad.addColorStop(0.55, theme.accent2);
    sunGrad.addColorStop(1, 'transparent');
    ctx.fillStyle = sunGrad;
    ctx.globalAlpha = 0.55;
    ctx.beginPath();
    ctx.arc(cx, horizonY - 2, sunR * 1.5, Math.PI, 0);
    ctx.fill();

    ctx.globalAlpha = 0.78;
    ctx.fillStyle = theme.accent;
    ctx.beginPath();
    ctx.arc(cx, horizonY, sunR * 0.72, Math.PI, 0);
    ctx.fill();
    ctx.fillStyle = theme.bgSolid;
    for (let i = 1; i <= 3; i++) {
      ctx.fillRect(cx - sunR, horizonY - i * 6, sunR * 2, 1.5);
    }
    ctx.restore();

    // High-altitude flying traffic light streaks
    ctx.save();
    for (const s of state.skyTraffic) {
      ctx.fillStyle = s.dir > 0 ? theme.textMuted : theme.accent;
      ctx.globalAlpha = 0.65;
      ctx.fillRect(s.x * width, s.y * height, 8, 1.6);
    }
    ctx.restore();

    // 3. Distant Futuristic City Skyline
    ctx.save();
    for (const b of skyline) {
      const bx = b.x * width;
      const bw = b.w * width;
      const bh = b.h * height;
      const by = horizonY - bh;
      ctx.fillStyle = theme.bgSolid;
      ctx.strokeStyle = theme.accent2;
      ctx.lineWidth = 1;
      ctx.globalAlpha = 0.88;
      ctx.fillRect(bx, by, bw, bh);
      ctx.globalAlpha = 0.45;
      ctx.strokeRect(bx, by, bw, bh);

      if (b.spire) {
        ctx.beginPath();
        ctx.moveTo(bx + bw * 0.5, by);
        ctx.lineTo(bx + bw * 0.5, by - 12);
        ctx.stroke();
      }

      ctx.fillStyle = theme[b.winColor] || theme.accent;
      ctx.globalAlpha = 0.55;
      const cols = 3;
      const rows = Math.max(2, Math.floor(bh / 10));
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          if ((r + c) % 2 === 0) {
            ctx.fillRect(bx + 4 + c * ((bw - 8) / cols), by + 4 + r * 8, 3, 4);
          }
        }
      }
    }
    ctx.restore();

    // 4. Horizon Glow Line
    ctx.save();
    ctx.strokeStyle = theme.accent;
    ctx.lineWidth = 1.6;
    ctx.globalAlpha = 0.65;
    ctx.beginPath();
    ctx.moveTo(0, horizonY);
    ctx.lineTo(width, horizonY);
    ctx.stroke();
    ctx.restore();

    // 5. Perspective 3-Lane Neon Highway Surface
    const tl = projectTrack(-1, 1);
    const tr = projectTrack(1, 1);
    const bl = projectTrack(-1, 0);
    const br = projectTrack(1, 0);

    ctx.save();
    const roadGrad = ctx.createLinearGradient(0, horizonY, 0, height);
    roadGrad.addColorStop(0, theme.bgInset);
    roadGrad.addColorStop(1, theme.bgSolid);
    ctx.globalAlpha = 0.88;
    ctx.fillStyle = roadGrad;
    ctx.beginPath();
    ctx.moveTo(tl.x, tl.y);
    ctx.lineTo(tr.x, tr.y);
    ctx.lineTo(br.x, br.y);
    ctx.lineTo(bl.x, bl.y);
    ctx.closePath();
    ctx.fill();
    ctx.globalAlpha = 1;

    // Scrolling cross-grid lines
    ctx.strokeStyle = theme.accent2;
    ctx.lineWidth = 1;
    const gridCount = 9;
    for (let i = 0; i < gridCount; i++) {
      const z = ((i / gridCount) - (state.worldZ % 1) + 1) % 1;
      const pL = projectTrack(-1, z);
      const pR = projectTrack(1, z);
      ctx.globalAlpha = 0.08 + 0.18 * (1 - z);
      ctx.beginPath();
      ctx.moveTo(pL.x, pL.y);
      ctx.lineTo(pR.x, pR.y);
      ctx.stroke();
    }

    // 3-lane dashed dividers
    const dashCount = 8;
    for (const divX of [-0.33, 0.33]) {
      for (let i = 0; i < dashCount; i++) {
        const z0 = ((i / dashCount) - (state.worldZ % 1) + 1) % 1;
        const z1 = Math.min(1, z0 + 0.055);
        if (z1 <= z0) continue;
        const a = projectTrack(divX, z0);
        const b = projectTrack(divX, z1);
        ctx.strokeStyle = theme.textMuted;
        ctx.lineWidth = 1.2 + 1.8 * (1 - z0);
        ctx.globalAlpha = 0.3 + 0.45 * (1 - z0);
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();
      }
    }

    // Neon highway guard rails
    ctx.strokeStyle = theme.accent;
    ctx.lineWidth = 2.6;
    ctx.globalAlpha = 0.88;
    ctx.beginPath();
    ctx.moveTo(tl.x, tl.y);
    ctx.lineTo(bl.x, bl.y);
    ctx.moveTo(tr.x, tr.y);
    ctx.lineTo(br.x, br.y);
    ctx.stroke();
    ctx.restore();

    // 6. Rushing 3D Cyber City Towers
    const sortedTowers = [...towers].sort((a, b) => b.z - a.z);
    ctx.save();
    for (const t of sortedTowers) {
      const laneEdge = t.side * (1.28 + t.w * 0.5);
      const base = projectTrack(laneEdge, t.z);
      const bw = 38 * base.scale * (0.8 + t.w);
      const bh = 86 * base.scale * t.h;
      const bx = base.x - bw * 0.5;
      const by = base.y - bh;

      ctx.globalAlpha = Math.min(0.95, 0.22 + (1 - t.z) * 0.85);
      ctx.fillStyle = theme.bgCard;
      ctx.strokeStyle = t.alt === 0 ? theme.accent : t.alt === 1 ? theme.accent2 : theme.textMuted;
      ctx.lineWidth = Math.max(1, 1.8 * base.scale);
      ctx.fillRect(bx, by, bw, bh);
      ctx.strokeRect(bx, by, bw, bh);

      ctx.fillStyle = t.alt === 2 ? theme.borderBright : theme.textMuted;
      ctx.globalAlpha *= 0.65;
      const rows = Math.max(2, Math.floor(bh / (11 * base.scale + 2)));
      for (let r = 0; r < rows; r++) {
        const wy = by + 5 * base.scale + r * (10 * base.scale + 2);
        if (wy + 3 < base.y) {
          ctx.fillRect(bx + bw * 0.18, wy, bw * 0.64, Math.max(1.5, 3 * base.scale));
        }
      }
    }
    ctx.restore();

    // 7. Traffic Vehicles
    const sortedTraffic = [...state.traffic].sort((a, b) => b.z - a.z);
    for (const v of sortedTraffic) {
      if (v.z > 0.08) {
        drawTrafficVehicle(v, theme);
      }
    }

    // 8. Expanding Impact/Boost Rings, Light Trails & Particles
    ctx.save();
    for (const r of state.rings) {
      const alpha = Math.max(0, 1 - r.life / r.maxLife);
      ctx.globalAlpha = alpha * 0.7;
      ctx.strokeStyle = r.color;
      ctx.lineWidth = 2.4 * alpha + 0.8;
      ctx.beginPath();
      ctx.ellipse(r.x, r.y, r.r, r.r * 0.45, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    for (const tr of state.trails) {
      const alpha = Math.max(0, 1 - tr.life / tr.maxLife) * 0.48;
      ctx.globalAlpha = alpha;
      ctx.fillStyle = tr.color === 'emerald' ? theme.emerald : theme.accent;
      ctx.fillRect(tr.xL - 3, tr.y, 6, 3);
      ctx.fillRect(tr.xR - 3, tr.y, 6, 3);
    }
    for (const p of state.particles) {
      const alpha = Math.max(0, 1 - p.life / p.maxLife);
      ctx.globalAlpha = alpha * 0.9;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size * alpha, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // 9. Hero Vehicle (3rd-person rear chase view)
    const heroPos = projectTrack(state.carLaneX, 0.07);
    const isHover = state.vehicle === 'hovercraft';
    const bob = isHover ? Math.sin(state.time * 5) * 3.2 - 5 : Math.sin(state.time * 16) * 0.9;
    const carX = heroPos.x;
    const carY = heroPos.y - 8 + bob;
    const strokeCol =
      state.mode === 'crash' ? theme.coral : state.mode === 'boost' ? theme.emerald : theme.textMuted;
    const glowCol =
      state.mode === 'crash' ? theme.coral : state.boostPulse > 0 ? theme.emerald : theme.accent;

    ctx.save();
    ctx.translate(carX, carY);
    ctx.rotate(state.carRoll * (state.vehicle === 'motorbike' ? 1.65 : 1));

    // Headlight beam cones
    ctx.save();
    const beamGrad = ctx.createLinearGradient(0, -14, 0, -56);
    beamGrad.addColorStop(0, theme.textBody);
    beamGrad.addColorStop(1, 'transparent');
    ctx.globalAlpha = 0.22;
    ctx.fillStyle = beamGrad;
    ctx.beginPath();
    ctx.moveTo(-24, -14);
    ctx.lineTo(-42, -56);
    ctx.lineTo(42, -56);
    ctx.lineTo(24, -14);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // Neon underglow
    const glow = ctx.createRadialGradient(0, 6, 4, 0, 6, isHover ? 52 : 44);
    glow.addColorStop(0, glowCol);
    glow.addColorStop(0.55, theme.accent2);
    glow.addColorStop(1, 'transparent');
    ctx.fillStyle = glow;
    ctx.globalAlpha = isHover ? 0.8 : 0.65;
    ctx.beginPath();
    ctx.ellipse(0, isHover ? 11 : 7, isHover ? 48 : 42, 11, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;

    if (state.vehicle === 'motorbike') {
      // Wide rear tire
      ctx.fillStyle = theme.bgSolid;
      ctx.fillRect(-5, -4, 10, 14);
      // Tail fairing + twin exhausts
      ctx.fillStyle = theme.bgCard;
      ctx.strokeStyle = strokeCol;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-12, 4);
      ctx.lineTo(-9, -16);
      ctx.lineTo(0, -23);
      ctx.lineTo(9, -16);
      ctx.lineTo(12, 4);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Rider helmet & visor
      ctx.fillStyle = theme.bgSolid;
      ctx.strokeStyle = theme.accent2;
      ctx.beginPath();
      ctx.arc(0, -27, 6.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Tail-light bar
      ctx.shadowColor = theme.accent;
      ctx.shadowBlur = 10;
      ctx.fillStyle = theme.accent;
      ctx.fillRect(-6, -12, 12, 4);
    } else if (state.vehicle === 'truck') {
      // Dual rear wheels
      ctx.fillStyle = theme.bgSolid;
      ctx.fillRect(-34, -4, 12, 14);
      ctx.fillRect(22, -4, 12, 14);
      // Armoured cargo box
      ctx.fillStyle = theme.bgInset;
      ctx.strokeStyle = strokeCol;
      ctx.lineWidth = 2;
      ctx.fillRect(-29, -38, 58, 42);
      ctx.strokeRect(-29, -38, 58, 42);
      // Exhaust stacks
      ctx.fillStyle = theme.textMuted;
      ctx.fillRect(-26, -45, 3, 7);
      ctx.fillRect(23, -45, 3, 7);
      // Roof beacons
      ctx.fillStyle = theme.borderBright;
      ctx.fillRect(-22, -41, 8, 3);
      ctx.fillRect(14, -41, 8, 3);
      // Rear chevron & tail lights
      ctx.shadowColor = theme.accent;
      ctx.shadowBlur = 10;
      ctx.fillStyle = theme.accent;
      ctx.fillRect(-25, -8, 14, 5);
      ctx.fillRect(11, -8, 14, 5);
      ctx.fillStyle = theme.borderBright;
      ctx.fillRect(-7, -7, 14, 4);
    } else if (state.vehicle === 'hovercraft') {
      // Angled twin wings
      ctx.fillStyle = theme.bgCard;
      ctx.strokeStyle = strokeCol;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-42, 0);
      ctx.lineTo(-22, -12);
      ctx.lineTo(22, -12);
      ctx.lineTo(42, 0);
      ctx.lineTo(26, 7);
      ctx.lineTo(-26, 7);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Central cockpit pod
      ctx.fillStyle = theme.bgSolid;
      ctx.strokeStyle = theme.accent2;
      ctx.beginPath();
      ctx.moveTo(-14, -10);
      ctx.lineTo(-8, -22);
      ctx.lineTo(8, -22);
      ctx.lineTo(14, -10);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Twin plasma thruster rings
      ctx.shadowColor = glowCol;
      ctx.shadowBlur = 12;
      ctx.fillStyle = theme.borderBright;
      ctx.beginPath();
      ctx.arc(-18, 0, 5.5, 0, Math.PI * 2);
      ctx.arc(18, 0, 5.5, 0, Math.PI * 2);
      ctx.fill();
    } else if (state.vehicle === 'f1') {
      // Wide open-wheel rear slicks
      ctx.fillStyle = theme.bgSolid;
      ctx.fillRect(-38, -6, 13, 16);
      ctx.fillRect(25, -6, 13, 16);
      // Narrow aero fuselage
      ctx.fillStyle = theme.bgCard;
      ctx.strokeStyle = strokeCol;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-22, 6);
      ctx.lineTo(-14, -11);
      ctx.lineTo(-6, -21);
      ctx.lineTo(6, -21);
      ctx.lineTo(14, -11);
      ctx.lineTo(22, 6);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Tall F1 rear wing
      ctx.fillStyle = theme.accent;
      ctx.fillRect(-30, -25, 60, 4);
      ctx.fillRect(-10, -21, 3, 8);
      ctx.fillRect(7, -21, 3, 8);
      // Rain/ERS central beacon
      ctx.shadowColor = theme.accent;
      ctx.shadowBlur = 10;
      ctx.fillStyle = theme.accent;
      ctx.fillRect(-3, -4, 6, 7);
    } else {
      // 'supercar' & 'muscle' (Neon Interceptor)
      ctx.fillStyle = theme.bgSolid;
      ctx.fillRect(-35, -3, 10, 13);
      ctx.fillRect(25, -3, 10, 13);

      ctx.fillStyle = theme.bgCard;
      ctx.strokeStyle = strokeCol;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-32, 6);
      ctx.lineTo(-28, -11);
      ctx.lineTo(-16, -15);
      ctx.lineTo(16, -15);
      ctx.lineTo(28, -11);
      ctx.lineTo(32, 6);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Canopy
      ctx.fillStyle = theme.bgSolid;
      ctx.strokeStyle = theme.accent2;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(-17, -14);
      ctx.lineTo(-11, -24);
      ctx.lineTo(11, -24);
      ctx.lineTo(17, -14);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      if (state.vehicle === 'muscle') {
        // Flashing interceptor roof lightbar
        const flashLeft = Math.floor(state.time * 8) % 2 === 0;
        ctx.fillStyle = flashLeft ? theme.accent : theme.borderBright;
        ctx.fillRect(-11, -27, 10, 3);
        ctx.fillStyle = flashLeft ? theme.borderBright : theme.accent;
        ctx.fillRect(1, -27, 10, 3);
      } else {
        // Rear wing / spoiler
        ctx.fillStyle = theme.accent;
        ctx.fillRect(-29, -20, 58, 3.5);
        ctx.fillRect(-22, -17, 3, 5);
        ctx.fillRect(19, -17, 3, 5);
      }

      // Twin glowing tail-light bars + centre diffuser
      ctx.shadowColor = theme.accent;
      ctx.shadowBlur = 10;
      ctx.fillStyle = theme.accent;
      ctx.fillRect(-27, -6, 15, 4);
      ctx.fillRect(12, -6, 15, 4);

      ctx.shadowColor = theme.borderBright;
      ctx.fillStyle = state.mode === 'crash' ? theme.coral : theme.borderBright;
      ctx.fillRect(-7, -3, 14, 4);
    }
    ctx.restore();

    // 10. Foreground traffic
    for (const v of sortedTraffic) {
      if (v.z <= 0.08) {
        drawTrafficVehicle(v, theme);
      }
    }

    // 11. Boost / Crash screen flash & floating pill banner
    if (state.flashAlpha > 0) {
      ctx.save();
      ctx.globalAlpha = state.flashAlpha;
      ctx.fillStyle = state.flashColor;
      ctx.fillRect(0, 0, width, height);
      ctx.restore();
    }

    if (state.bannerAlpha > 0 && state.bannerText) {
      ctx.save();
      ctx.globalAlpha = Math.min(1, state.bannerAlpha);
      ctx.font = '700 12px "Chakra Petch", sans-serif';
      const tw = ctx.measureText(state.bannerText).width;
      const bw = tw + 24;
      const bx = cx - bw / 2;
      const by = 8;
      ctx.fillStyle = theme.bgSolid;
      ctx.strokeStyle = state.bannerColor;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(bx, by, bw, 24, 999);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = state.bannerColor;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(state.bannerText, cx, by + 12.5);
      ctx.restore();
    }

    ctx.restore();
  }

  function tick(ts) {
    if (!lastTs) lastTs = ts;
    const dt = Math.min(0.05, Math.max(0.001, (ts - lastTs) / 1000));
    lastTs = ts;
    update(dt);
    draw();
    rafId = requestAnimationFrame(tick);
  }

  function start() {
    resize();
    if (rafId !== null) return;
    lastTs = 0;
    rafId = requestAnimationFrame(tick);
  }

  function stop() {
    if (rafId !== null) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
  }

  function setVehicle(id) {
    state.vehicle = id || 'supercar';
  }

  return {
    start,
    stop,
    reset,
    onNewQuestion,
    triggerBoost,
    triggerCrash,
    setVehicle,
  };
}

export function createMotionWorld({ canvas, statusEl }) {
  return createRacewayEngine({ canvas, statusEl });
}

export function createHeroRaceway({ canvas }) {
  const engine = createRacewayEngine({ canvas, statusEl: null });
  return {
    start: engine.start,
    stop: engine.stop,
    setVehicle: engine.setVehicle,
  };
}
