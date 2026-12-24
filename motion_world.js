/**
 * Sprint Motion World — 3rd-Person Forward-Running Chase Camera
 * Renders a perspective-projected cyber world matched to the active website theme.
 * The sprinter runs forward away from the camera down a neon track:
 * - Correct answer: leaps cleanly over a 3D hurdle gate with a speed-line boost.
 * - Wrong answer / timeout: slams into a 3D barrier wall and stumbles/trips.
 */

export function createMotionWorld({ canvas, statusEl, speedEl }) {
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

  let width = 640;
  let height = 140;

  const state = {
    mode: 'run', // 'run' | 'jump' | 'crash'
    worldZ: 0,
    speed: 1.0,
    targetSpeed: 1.0,
    streak: 0,
    runPhase: 0,
    animTimer: 0,
    animDuration: 0.9,
    shakeTimer: 0,
    flashAlpha: 0,
    flashColor: '',
    bannerText: '',
    bannerColor: '',
    bannerAlpha: 0,
    obstacle: null, // { type: 'hurdle' | 'wall', z: number, hit: boolean }
    particles: [],  // { x, y, vx, vy, life, maxLife, color, size }
    rings: [],      // { x, y, r, maxR, life, maxLife, color }
  };

  function readTheme() {
    const cs = getComputedStyle(document.documentElement);
    const val = (name, fallback) => cs.getPropertyValue(name).trim() || fallback;
    return {
      bgSolid: val('--bg-solid', '#05030b'),
      bgCard: val('--bg-card', '#120c26'),
      accent: val('--accent', '#ec4899'),
      accent2: val('--accent-2', '#a855f7'),
      emerald: val('--emerald', '#a3e635'),
      coral: val('--coral', '#fb7185'),
      amber: val('--amber', '#facc15'),
      textMain: val('--text-main', '#fdf4ff'),
      textMuted: val('--text-muted', '#c084fc'),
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

  function spawnParticles(x, y, color, count, spread = 160) {
    for (let i = 0; i < count; i++) {
      state.particles.push({
        x,
        y,
        vx: (Math.random() - 0.5) * spread * 1.4,
        vy: (Math.random() - 0.75) * spread,
        life: 0,
        maxLife: 0.3 + Math.random() * 0.4,
        color,
        size: 1.8 + Math.random() * 2.8,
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
      maxLife: 0.48,
      color,
    });
  }

  function setStatus(text) {
    if (statusEl && text) statusEl.textContent = text;
  }

  function reset() {
    state.mode = 'run';
    state.worldZ = 0;
    state.speed = 1.0;
    state.targetSpeed = 1.0;
    state.streak = 0;
    state.runPhase = 0;
    state.animTimer = 0;
    state.shakeTimer = 0;
    state.flashAlpha = 0;
    state.bannerAlpha = 0;
    state.obstacle = null;
    state.particles = [];
    state.rings = [];
    setStatus('🏃 Sprinting forward at steady pace', '1.0x Pace');
  }

  function onNewQuestion() {
    state.mode = 'run';
    state.targetSpeed = Math.min(1.55, 1.0 + state.streak * 0.1);
    state.obstacle = null;
    setStatus(
      state.streak >= 2 ? `⚡ ${state.streak}x Streak Momentum!` : '🏃 Sprinting forward at steady pace',
      `${state.targetSpeed.toFixed(1)}x Pace`
    );
  }

  function triggerBoost(points = 100, streak = 1) {
    const theme = readTheme();
    state.mode = 'jump';
    state.streak = streak;
    state.animTimer = 0;
    state.animDuration = 0.92;
    state.speed = Math.min(2.5, 1.75 + streak * 0.14);
    state.targetSpeed = Math.min(1.65, 1.05 + streak * 0.1);
    state.obstacle = { type: 'hurdle', z: 0.58, hit: false };

    const runnerX = width * 0.5;
    const runnerY = height - 28;
    spawnParticles(runnerX, runnerY, theme.emerald, 20, 170);
    spawnRing(runnerX, runnerY - 18, theme.emerald, 74);

    state.flashColor = theme.emerald;
    state.flashAlpha = 0.16;
    state.bannerText = `🚀 PERFECT VAULT! +${points} PTS`;
    state.bannerColor = theme.emerald;
    state.bannerAlpha = 1.0;

    setStatus(`🚀 Speed Boost! Vaulted hurdle (+${points} pts)`, `${state.speed.toFixed(1)}x Boost`);
  }

  function triggerCrash(timedOut = false) {
    const theme = readTheme();
    state.mode = 'crash';
    state.streak = 0;
    state.animTimer = 0;
    state.animDuration = 1.1;
    state.shakeTimer = 0.36;
    state.speed = 0.22;
    state.targetSpeed = 0.85;
    state.obstacle = { type: 'wall', z: 0.48, hit: false };

    const runnerX = width * 0.5;
    const runnerY = height - 32;
    spawnParticles(runnerX, runnerY, theme.coral, 24, 210);
    spawnRing(runnerX, runnerY - 12, theme.coral, 62);

    state.flashColor = theme.coral;
    state.flashAlpha = 0.22;
    state.bannerText = timedOut ? '⏱ TRIPPED ON TIME!' : '💥 WALL CRASH!';
    state.bannerColor = theme.coral;
    state.bannerAlpha = 1.0;

    setStatus(
      timedOut ? '⏱ Tripped on the clock! (+0 pts)' : '💥 Ran into a wall! (+0 pts)',
      '0.3x Stumble'
    );
  }

  function update(dt) {
    state.speed += (state.targetSpeed - state.speed) * Math.min(1, dt * 3.6);
    state.worldZ += dt * 1.45 * state.speed;
    state.runPhase += dt * (10.5 * Math.max(0.4, state.speed));

    if (state.shakeTimer > 0) state.shakeTimer = Math.max(0, state.shakeTimer - dt);
    if (state.flashAlpha > 0) state.flashAlpha = Math.max(0, state.flashAlpha - dt * 0.55);
    if (state.bannerAlpha > 0) state.bannerAlpha = Math.max(0, state.bannerAlpha - dt * 0.6);

    // Subtle footstep sparks while sprinting normally
    if (state.mode === 'run' && Math.random() < dt * 10 * state.speed) {
      const theme = readTheme();
      const footSide = Math.sin(state.runPhase) > 0 ? -7 : 7;
      spawnParticles(width * 0.5 + footSide, height - 12, theme.accent, 1, 45);
    }

    if (state.mode === 'jump' || state.mode === 'crash') {
      state.animTimer += dt;
      if (state.obstacle) {
        if (state.obstacle.type === 'hurdle') {
          state.obstacle.z -= dt * 1.65 * Math.max(1.1, state.speed);
        } else {
          // Wall rushes quickly up to runner (z ~ 0.16), pauses for impact, then clears
          if (state.animTimer < 0.24) {
            state.obstacle.z = Math.max(0.16, state.obstacle.z - dt * 1.4);
          } else if (state.animTimer > 0.52) {
            state.obstacle.z -= dt * 0.9;
          }
        }
        if (state.obstacle.z < -0.05) {
          state.obstacle = null;
        }
      }
      if (state.animTimer >= state.animDuration) {
        state.mode = 'run';
        state.targetSpeed = Math.min(1.55, 1.0 + state.streak * 0.1);
      }
    }

    state.particles.forEach((p) => {
      p.life += dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 290 * dt;
    });
    state.particles = state.particles.filter((p) => p.life < p.maxLife);

    state.rings.forEach((r) => {
      r.life += dt;
      r.r = 8 + (r.life / r.maxLife) * r.maxR;
    });
    state.rings = state.rings.filter((r) => r.life < r.maxLife);
  }

  /**
   * Projects track-space (laneX in [-1..1], depth z in [0..1], height yOff)
   * into 2D screen coordinates for the 3rd-person chase camera.
   */
  function projectTrack(laneX, z, yOff = 0) {
    const horizonY = height * 0.29;
    const groundBottomY = height + 4;
    // Perspective factor: p=0 at horizon (z=1), p=1 at camera (z=0)
    const p = Math.pow(Math.max(0, 1 - z), 1.65);
    const sy = horizonY + (groundBottomY - horizonY) * p;
    const halfTrackW = 14 + (width * 0.34 - 14) * p;
    const sx = width * 0.5 + laneX * halfTrackW;
    const scale = 0.14 + 0.86 * p;
    return { x: sx, y: sy - yOff * scale, scale, p };
  }

  function drawWorldBackground(theme) {
    // 1. Sky gradient
    const skyGrad = ctx.createLinearGradient(0, 0, 0, height);
    skyGrad.addColorStop(0, theme.bgSolid);
    skyGrad.addColorStop(0.32, theme.bgCard);
    skyGrad.addColorStop(1, theme.bgSolid);
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, width, height);

    const horizonY = height * 0.29;
    const cx = width * 0.5;

    // 2. Glowing Horizon Cyber Sun / Core
    ctx.save();
    const sunR = Math.min(34, height * 0.24);
    const sunGrad = ctx.createRadialGradient(cx, horizonY - 2, 2, cx, horizonY - 2, sunR * 1.4);
    sunGrad.addColorStop(0, theme.accent);
    sunGrad.addColorStop(0.55, theme.accent2);
    sunGrad.addColorStop(1, 'transparent');
    ctx.fillStyle = sunGrad;
    ctx.globalAlpha = 0.55;
    ctx.beginPath();
    ctx.arc(cx, horizonY - 2, sunR * 1.4, Math.PI, 0);
    ctx.fill();

    // Solid inner sun disc with scanlines
    ctx.globalAlpha = 0.72;
    ctx.fillStyle = theme.accent;
    ctx.beginPath();
    ctx.arc(cx, horizonY, sunR * 0.72, Math.PI, 0);
    ctx.fill();
    ctx.fillStyle = theme.bgSolid;
    for (let i = 1; i <= 3; i++) {
      ctx.fillRect(cx - sunR, horizonY - i * 6, sunR * 2, 1.5);
    }
    ctx.restore();

    // 3. Horizon Glow Line
    ctx.save();
    ctx.strokeStyle = theme.accent;
    ctx.lineWidth = 1.5;
    ctx.globalAlpha = 0.55;
    ctx.beginPath();
    ctx.moveTo(0, horizonY);
    ctx.lineTo(width, horizonY);
    ctx.stroke();
    ctx.restore();

    // 4. Perspective Track Surface
    const tl = projectTrack(-1, 1);
    const tr = projectTrack(1, 1);
    const br = projectTrack(1, 0);
    const bl = projectTrack(-1, 0);

    ctx.save();
    ctx.beginPath();
    ctx.moveTo(tl.x, tl.y);
    ctx.lineTo(tr.x, tr.y);
    ctx.lineTo(br.x, br.y);
    ctx.lineTo(bl.x, bl.y);
    ctx.closePath();
    const roadGrad = ctx.createLinearGradient(0, horizonY, 0, height);
    roadGrad.addColorStop(0, theme.bgSolid);
    roadGrad.addColorStop(1, theme.bgCard);
    ctx.fillStyle = roadGrad;
    ctx.globalAlpha = 0.92;
    ctx.fill();
    ctx.restore();

    // 5. Scrolling Perspective Ribs & Side Pillars (3D forward motion!)
    const ribCount = 9;
    for (let i = 0; i < ribCount; i++) {
      const z = ((i / ribCount) - (state.worldZ % (1 / ribCount)) + 1) % 1;
      const leftPt = projectTrack(-1, z);
      const rightPt = projectTrack(1, z);

      // Track cross-rib
      ctx.save();
      ctx.strokeStyle = theme.accent2;
      ctx.lineWidth = Math.max(0.8, 2 * leftPt.scale);
      ctx.globalAlpha = 0.18 + 0.38 * leftPt.p;
      ctx.beginPath();
      ctx.moveTo(leftPt.x, leftPt.y);
      ctx.lineTo(rightPt.x, rightPt.y);
      ctx.stroke();
      ctx.restore();

      // Flanking 3D neon pylons rushing past on left and right
      const pillarH = 26 * leftPt.scale;
      const pillarW = Math.max(2, 6 * leftPt.scale);
      const lx = leftPt.x - 18 * leftPt.scale;
      const rx = rightPt.x + 18 * rightPt.scale;

      ctx.save();
      ctx.fillStyle = i % 2 === 0 ? theme.accent : theme.accent2;
      ctx.globalAlpha = 0.2 + 0.55 * leftPt.p;
      ctx.fillRect(lx - pillarW / 2, leftPt.y - pillarH, pillarW, pillarH);
      ctx.fillRect(rx - pillarW / 2, rightPt.y - pillarH, pillarW, pillarH);
      ctx.restore();
    }

    // 6. Outer Neon Track Rails + Inner Lane Guides
    ctx.save();
    ctx.strokeStyle = state.mode === 'jump' ? theme.emerald : state.mode === 'crash' ? theme.coral : theme.accent;
    ctx.lineWidth = 2.4;
    ctx.shadowColor = ctx.strokeStyle;
    ctx.shadowBlur = 8;
    ctx.beginPath();
    ctx.moveTo(tl.x, tl.y);
    ctx.lineTo(bl.x, bl.y);
    ctx.moveTo(tr.x, tr.y);
    ctx.lineTo(br.x, br.y);
    ctx.stroke();

    // Center lane dashes
    ctx.shadowBlur = 0;
    ctx.strokeStyle = theme.accent2;
    ctx.lineWidth = 1.6;
    ctx.globalAlpha = 0.45;
    for (let i = 0; i < 7; i++) {
      const z1 = ((i / 7) - (state.worldZ % (1 / 7)) + 1) % 1;
      const z2 = Math.min(1, z1 + 0.06);
      const p1 = projectTrack(0, z1);
      const p2 = projectTrack(0, z2);
      ctx.beginPath();
      ctx.moveTo(p1.x, p1.y);
      ctx.lineTo(p2.x, p2.y);
      ctx.stroke();
    }
    ctx.restore();

    // 7. Speed lines around edges during Boost
    if (state.mode === 'jump' || state.speed > 1.45) {
      ctx.save();
      ctx.strokeStyle = state.mode === 'jump' ? theme.emerald : theme.accent;
      ctx.lineWidth = 1.5;
      ctx.globalAlpha = 0.35;
      for (let s = 0; s < 8; s++) {
        const angle = (s / 8) * Math.PI * 2 + state.worldZ * 2;
        const r1 = 60 + ((state.worldZ * 120 + s * 25) % 80);
        const r2 = r1 + 35;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(angle) * r1 * 1.9, horizonY + Math.sin(angle) * r1 * 0.55);
        ctx.lineTo(cx + Math.cos(angle) * r2 * 2.2, horizonY + Math.sin(angle) * r2 * 0.65);
        ctx.stroke();
      }
      ctx.restore();
    }
  }

  function drawObstacle(theme) {
    if (!state.obstacle) return;
    const obs = state.obstacle;
    const z = Math.max(0.02, Math.min(0.95, obs.z));
    const left = projectTrack(-0.78, z);
    const right = projectTrack(0.78, z);
    const w = right.x - left.x;

    ctx.save();
    if (obs.type === 'hurdle') {
      const barH = 22 * left.scale;
      ctx.strokeStyle = theme.emerald;
      ctx.fillStyle = theme.emerald;
      ctx.shadowColor = theme.emerald;
      ctx.shadowBlur = 12;
      ctx.lineWidth = Math.max(2, 4 * left.scale);

      // Hurdle posts + glowing top crossbar
      ctx.beginPath();
      ctx.moveTo(left.x, left.y);
      ctx.lineTo(left.x, left.y - barH);
      ctx.lineTo(right.x, right.y - barH);
      ctx.lineTo(right.x, right.y);
      ctx.stroke();

      // Translucent boost gate field
      ctx.globalAlpha = 0.22;
      ctx.fillRect(left.x, left.y - barH, w, barH);
    } else {
      // Solid 3D Barrier Wall
      const wallH = 54 * left.scale;
      ctx.fillStyle = theme.coral;
      ctx.shadowColor = theme.coral;
      ctx.shadowBlur = 14;
      ctx.globalAlpha = 0.92;
      ctx.fillRect(left.x, left.y - wallH, w, wallH);

      // Hazard stripes / cyber blocks on wall
      ctx.shadowBlur = 0;
      ctx.fillStyle = theme.bgSolid;
      ctx.globalAlpha = 0.42;
      const cols = 4;
      const cellW = w / cols;
      for (let c = 0; c < cols; c++) {
        if (c % 2 === 0) {
          ctx.fillRect(left.x + c * cellW + 2, left.y - wallH + 4 * left.scale, cellW - 4, wallH * 0.35);
        } else {
          ctx.fillRect(left.x + c * cellW + 2, left.y - wallH * 0.5, cellW - 4, wallH * 0.35);
        }
      }
    }
    ctx.restore();
  }

  /**
   * Draws an articulated 3rd-person sprinter seen from behind, running forward into the track.
   */
  function drawThirdPersonRunner(theme) {
    const base = projectTrack(0, 0.14);
    const cx = base.x;
    const groundY = base.y - 2;

    let jumpY = 0;
    let bodyTilt = 0;
    let stumbleY = 0;
    let scaleMod = 1;
    const stride = state.runPhase;
    const leftLegPhase = Math.sin(stride);
    const rightLegPhase = Math.sin(stride + Math.PI);

    let suitColor = theme.textMain;
    let trimColor = theme.accent;

    if (state.mode === 'jump') {
      const t = Math.min(1, state.animTimer / state.animDuration);
      jumpY = Math.sin(t * Math.PI) * 44;
      scaleMod = 1 + Math.sin(t * Math.PI) * 0.08;
      trimColor = theme.emerald;
    } else if (state.mode === 'crash') {
      const t = Math.min(1, state.animTimer / state.animDuration);
      if (t < 0.35) {
        const bt = t / 0.35;
        jumpY = Math.sin(bt * Math.PI) * 14;
        bodyTilt = -0.35 * bt;
        scaleMod = 1 + 0.1 * bt;
      } else {
        const rt = (t - 0.35) / 0.65;
        stumbleY = Math.sin(rt * Math.PI) * 6;
        bodyTilt = -0.35 * (1 - rt);
      }
      suitColor = theme.coral;
      trimColor = theme.coral;
    } else {
      jumpY = Math.abs(Math.sin(stride)) * 3.5;
      bodyTilt = Math.cos(stride) * 0.05;
    }

    // 1. Ground shadow (shrinks as runner vaults upward)
    const shadowScale = Math.max(0.35, 1 - jumpY / 62);
    ctx.save();
    ctx.fillStyle = 'rgba(0, 0, 0, 0.48)';
    ctx.beginPath();
    ctx.ellipse(cx, groundY + 2, 18 * shadowScale, 5.5 * shadowScale, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    const ry = groundY - jumpY + stumbleY;

    ctx.save();
    ctx.translate(cx, ry);
    ctx.scale(scaleMod, scaleMod);
    ctx.rotate(bodyTilt);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    if (state.mode === 'jump' || state.speed > 1.35) {
      ctx.shadowColor = trimColor;
      ctx.shadowBlur = 12;
    }

    // Helper for 3rd-person foreshortened leg (seen from behind)
    const drawBackLeg = (sideSign, phase) => {
      const isJump = state.mode === 'jump';
      // Forward kick shrinks knee upward, back push extends downward
      const lift = isJump ? 0.85 : Math.max(0, phase);
      const hipX = sideSign * 6.5;
      const hipY = -20;
      const kneeX = sideSign * 7.5;
      const kneeY = -10 - lift * 6;
      const footX = sideSign * 8;
      const footY = -lift * 11;

      ctx.strokeStyle = suitColor;
      ctx.lineWidth = 4.6;
      ctx.beginPath();
      ctx.moveTo(hipX, hipY);
      ctx.lineTo(kneeX, kneeY);
      ctx.lineTo(footX, footY);
      ctx.stroke();

      // Glowing shoe sole visible from behind when foot lifts!
      ctx.fillStyle = trimColor;
      ctx.beginPath();
      ctx.ellipse(footX, footY + 1, 4.2, 2.6 + lift * 1.4, 0, 0, Math.PI * 2);
      ctx.fill();
    };

    // Draw both legs (back-most first)
    if (leftLegPhase < rightLegPhase) {
      drawBackLeg(-1, leftLegPhase);
      drawBackLeg(1, rightLegPhase);
    } else {
      drawBackLeg(1, rightLegPhase);
      drawBackLeg(-1, leftLegPhase);
    }

    // Arms (counter-swinging in 3rd person)
    const drawArm = (sideSign, phase) => {
      const isJump = state.mode === 'jump';
      const isCrash = state.mode === 'crash';
      const swing = isJump ? -0.9 : isCrash ? 0.8 : phase;
      const shX = sideSign * 10.5;
      const shY = -36;
      const elX = sideSign * (13 + Math.abs(swing) * 2.5);
      const elY = -28 - swing * 5;
      const handX = sideSign * (12 + Math.abs(swing) * 3);
      const handY = -23 - swing * 9;

      ctx.strokeStyle = suitColor;
      ctx.lineWidth = 3.4;
      ctx.beginPath();
      ctx.moveTo(shX, shY);
      ctx.lineTo(elX, elY);
      ctx.lineTo(handX, handY);
      ctx.stroke();
    };

    drawArm(-1, rightLegPhase);
    drawArm(1, leftLegPhase);

    // Tapered Cyber Runner Torso (back view)
    ctx.fillStyle = suitColor;
    ctx.beginPath();
    ctx.moveTo(-10.5, -37);
    ctx.lineTo(10.5, -37);
    ctx.lineTo(7, -19);
    ctx.lineTo(-7, -19);
    ctx.closePath();
    ctx.fill();

    // Glowing spine / jersey chevron on back
    ctx.strokeStyle = trimColor;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(-5, -33);
    ctx.lineTo(0, -28);
    ctx.lineTo(5, -33);
    ctx.moveTo(0, -28);
    ctx.lineTo(0, -22);
    ctx.stroke();

    // Head (back of head)
    ctx.fillStyle = suitColor;
    ctx.beginPath();
    ctx.arc(0, -45, 7, 0, Math.PI * 2);
    ctx.fill();

    // Glowing headband & fluttering scarf tails behind neck
    ctx.strokeStyle = trimColor;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(-6.5, -45.5);
    ctx.lineTo(6.5, -45.5);
    ctx.stroke();

    const flutter = Math.sin(stride * 1.5) * 4;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(-2, -43);
    ctx.quadraticCurveTo(-7 + flutter * 0.4, -36, -5 + flutter, -29);
    ctx.moveTo(2, -43);
    ctx.quadraticCurveTo(7 - flutter * 0.4, -35, 6 - flutter * 0.7, -28);
    ctx.stroke();

    ctx.restore();
  }

  function draw() {
    const theme = readTheme();
    ctx.clearRect(0, 0, width, height);

    ctx.save();
    if (state.shakeTimer > 0) {
      const mag = (state.shakeTimer / 0.36) * 5.5;
      ctx.translate((Math.random() - 0.5) * mag * 2, (Math.random() - 0.5) * mag * 2);
    }

    drawWorldBackground(theme);

    // Draw obstacle behind runner if further away (z > 0.14), or in front if closer
    if (state.obstacle && state.obstacle.z >= 0.14) {
      drawObstacle(theme);
      drawThirdPersonRunner(theme);
    } else {
      drawThirdPersonRunner(theme);
      drawObstacle(theme);
    }

    // Sonic rings
    state.rings.forEach((r) => {
      const alpha = Math.max(0, 1 - r.life / r.maxLife);
      ctx.save();
      ctx.globalAlpha = alpha * 0.75;
      ctx.strokeStyle = r.color;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.ellipse(r.x, r.y, r.r, r.r * 0.45, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    });

    // Particles
    state.particles.forEach((p) => {
      const alpha = Math.max(0, 1 - p.life / p.maxLife);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });

    // Impact / Boost edge flash
    if (state.flashAlpha > 0 && state.flashColor) {
      ctx.save();
      ctx.globalAlpha = state.flashAlpha;
      ctx.fillStyle = state.flashColor;
      ctx.fillRect(0, 0, width, height);
      ctx.restore();
    }

    // Floating Boost / Crash Callout
    if (state.bannerAlpha > 0 && state.bannerText) {
      ctx.save();
      ctx.globalAlpha = Math.min(1, state.bannerAlpha * 1.4);
      ctx.font = '700 13px "Chakra Petch", sans-serif';
      ctx.fillStyle = state.bannerColor || theme.textMain;
      ctx.textAlign = 'center';
      ctx.shadowColor = state.bannerColor || theme.accent;
      ctx.shadowBlur = 8;
      ctx.fillText(state.bannerText, width * 0.5, 22);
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

  return {
    start,
    stop,
    reset,
    onNewQuestion,
    triggerBoost,
    triggerCrash,
  };
}

/**
 * Hero Raceway Loop — 3rd-Person Futuristic City Car-Racing Animation
 * Matches the active website theme and perspective style of the quiz world.
 */
export function createHeroRaceway({ canvas }) {
  if (!canvas) {
    return { start() {}, stop() {} };
  }

  const ctx = canvas.getContext('2d');
  let rafId = null;
  let lastTs = 0;
  let width = 760;
  let height = 165;

  const state = {
    worldZ: 0,
    time: 0,
    particles: [],
  };

  // Fixed futuristic skyline silhouettes across the horizon
  const skyline = [
    { x: 0.03, w: 0.045, h: 0.24, winColor: 'accent2' },
    { x: 0.08, w: 0.055, h: 0.36, winColor: 'accent', spire: true },
    { x: 0.145, w: 0.04, h: 0.20, winColor: 'emerald' },
    { x: 0.195, w: 0.06, h: 0.31, winColor: 'accent2' },
    { x: 0.27, w: 0.042, h: 0.22, winColor: 'accent' },
    { x: 0.685, w: 0.045, h: 0.23, winColor: 'accent' },
    { x: 0.74, w: 0.06, h: 0.33, winColor: 'accent2', spire: true },
    { x: 0.81, w: 0.042, h: 0.19, winColor: 'emerald' },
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
      accent: val('--accent', '#ec4899'),
      accent2: val('--accent-2', '#a855f7'),
      emerald: val('--emerald', '#a3e635'),
      amber: val('--amber', '#facc15'),
      textMain: val('--text-main', '#fdf4ff'),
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

  function projectTrack(laneX, z) {
    const horizonY = height * 0.36;
    const groundBottomY = height + 4;
    const p = Math.pow(Math.max(0, 1 - z), 1.65);
    const sy = horizonY + (groundBottomY - horizonY) * p;
    const halfTrackW = 18 + (width * 0.32 - 18) * p;
    const sx = width * 0.5 + laneX * halfTrackW;
    const scale = 0.14 + 0.86 * p;
    return { x: sx, y: sy, scale, p };
  }

  function update(dt) {
    state.time += dt;
    state.worldZ += dt * 1.95;

    for (const t of towers) {
      t.z -= dt * 0.52;
      if (t.z < 0) t.z += 1;
    }

    const carSway = Math.sin(state.time * 1.7) * 0.08;
    const carX = width * 0.5 + carSway * width * 0.28;
    const carY = height - 22;
    if (Math.random() < dt * 42) {
      const theme = readTheme();
      const side = Math.random() < 0.5 ? -18 : 18;
      state.particles.push({
        x: carX + side + (Math.random() - 0.5) * 4,
        y: carY + 3,
        vx: side * 0.6 + (Math.random() - 0.5) * 18,
        vy: 18 + Math.random() * 24,
        life: 0,
        maxLife: 0.28 + Math.random() * 0.18,
        color: Math.random() < 0.5 ? theme.accent : theme.textMuted,
        size: 1.8 + Math.random() * 2.2,
      });
    }

    state.particles.forEach((p) => {
      p.life += dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
    });
    state.particles = state.particles.filter((p) => p.life < p.maxLife);
  }

  function draw() {
    const theme = readTheme();
    const horizonY = height * 0.36;
    const cx = width * 0.5;

    // 1. Sky gradient
    const skyGrad = ctx.createLinearGradient(0, 0, 0, height);
    skyGrad.addColorStop(0, theme.bgSolid);
    skyGrad.addColorStop(0.36, theme.bgCard);
    skyGrad.addColorStop(1, theme.bgSolid);
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, width, height);

    // 2. Glowing Horizon Sun with scanlines
    ctx.save();
    const sunR = Math.min(36, height * 0.24);
    const sunGrad = ctx.createRadialGradient(cx, horizonY - 2, 2, cx, horizonY - 2, sunR * 1.45);
    sunGrad.addColorStop(0, theme.accent);
    sunGrad.addColorStop(0.55, theme.accent2);
    sunGrad.addColorStop(1, 'transparent');
    ctx.fillStyle = sunGrad;
    ctx.globalAlpha = 0.58;
    ctx.beginPath();
    ctx.arc(cx, horizonY - 2, sunR * 1.45, Math.PI, 0);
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
      ctx.globalAlpha = 0.85;
      ctx.fillRect(bx, by, bw, bh);
      ctx.globalAlpha = 0.45;
      ctx.strokeRect(bx, by, bw, bh);

      if (b.spire) {
        ctx.beginPath();
        ctx.moveTo(bx + bw * 0.5, by);
        ctx.lineTo(bx + bw * 0.5, by - 12);
        ctx.stroke();
      }

      // Lit neon windows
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

    // 5. Perspective Neon Raceway Surface
    const tl = projectTrack(-1, 1);
    const tr = projectTrack(1, 1);
    const bl = projectTrack(-1, 0);
    const br = projectTrack(1, 0);

    ctx.save();
    const roadGrad = ctx.createLinearGradient(0, horizonY, 0, height);
    roadGrad.addColorStop(0, 'rgba(15, 23, 42, 0.25)');
    roadGrad.addColorStop(1, 'rgba(15, 23, 42, 0.85)');
    ctx.fillStyle = roadGrad;
    ctx.beginPath();
    ctx.moveTo(tl.x, tl.y);
    ctx.lineTo(tr.x, tr.y);
    ctx.lineTo(br.x, br.y);
    ctx.lineTo(bl.x, bl.y);
    ctx.closePath();
    ctx.fill();

    // Scrolling cross-grid lines
    ctx.strokeStyle = theme.accent2;
    ctx.lineWidth = 1;
    const gridCount = 8;
    for (let i = 0; i < gridCount; i++) {
      const z = ((i / gridCount) - (state.worldZ % 1) + 1) % 1;
      const pL = projectTrack(-1, z);
      const pR = projectTrack(1, z);
      ctx.globalAlpha = 0.12 + 0.26 * (1 - z);
      ctx.beginPath();
      ctx.moveTo(pL.x, pL.y);
      ctx.lineTo(pR.x, pR.y);
      ctx.stroke();
    }

    // Glowing centre dashed lane markers
    const dashCount = 7;
    for (let i = 0; i < dashCount; i++) {
      const z0 = ((i / dashCount) - (state.worldZ % 1) + 1) % 1;
      const z1 = Math.min(1, z0 + 0.065);
      if (z1 <= z0) continue;
      const a = projectTrack(0, z0);
      const b = projectTrack(0, z1);
      ctx.strokeStyle = theme.textMuted;
      ctx.lineWidth = 1.6 + 2.4 * (1 - z0);
      ctx.globalAlpha = 0.35 + 0.5 * (1 - z0);
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.stroke();
    }

    // Neon side rails
    ctx.strokeStyle = theme.accent;
    ctx.lineWidth = 2.4;
    ctx.globalAlpha = 0.85;
    ctx.beginPath();
    ctx.moveTo(tl.x, tl.y);
    ctx.lineTo(bl.x, bl.y);
    ctx.moveTo(tr.x, tr.y);
    ctx.lineTo(br.x, br.y);
    ctx.stroke();
    ctx.restore();

    // 6. Rushing 3D Cyber City Towers along both sides of the raceway
    const sortedTowers = [...towers].sort((a, b) => b.z - a.z);
    ctx.save();
    for (const t of sortedTowers) {
      const laneEdge = t.side * (1.28 + t.w * 0.5);
      const base = projectTrack(laneEdge, t.z);
      const bw = 38 * base.scale * (0.8 + t.w);
      const bh = 86 * base.scale * t.h;
      const bx = base.x - bw * 0.5;
      const by = base.y - bh;

      ctx.globalAlpha = Math.min(0.95, 0.25 + (1 - t.z) * 0.85);
      ctx.fillStyle = theme.bgCard;
      ctx.strokeStyle = t.alt === 0 ? theme.accent : t.alt === 1 ? theme.accent2 : theme.textMuted;
      ctx.lineWidth = Math.max(1, 1.8 * base.scale);
      ctx.fillRect(bx, by, bw, bh);
      ctx.strokeRect(bx, by, bw, bh);

      // Neon window strips
      ctx.fillStyle = t.alt === 2 ? theme.emerald : theme.textMuted;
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

    // 7. Nitro exhaust particles
    ctx.save();
    for (const p of state.particles) {
      const alpha = Math.max(0, 1 - p.life / p.maxLife);
      ctx.globalAlpha = alpha * 0.85;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size * alpha, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // 8. Futuristic Neon Race Car (3rd-person rear chase view)
    const sway = Math.sin(state.time * 1.7) * 0.08;
    const bob = Math.sin(state.time * 14) * 1.1;
    const carX = cx + sway * width * 0.28;
    const carY = height - 22 + bob;

    ctx.save();
    ctx.translate(carX, carY);
    ctx.rotate(sway * 0.35);

    // Neon underglow
    const glow = ctx.createRadialGradient(0, 6, 4, 0, 6, 44);
    glow.addColorStop(0, theme.accent);
    glow.addColorStop(0.55, theme.accent2);
    glow.addColorStop(1, 'transparent');
    ctx.fillStyle = glow;
    ctx.globalAlpha = 0.55;
    ctx.beginPath();
    ctx.ellipse(0, 7, 42, 11, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;

    // Rear wheels
    ctx.fillStyle = '#09090b';
    ctx.fillRect(-35, -3, 10, 13);
    ctx.fillRect(25, -3, 10, 13);

    // Main low-slung chassis
    ctx.fillStyle = theme.bgCard;
    ctx.strokeStyle = theme.textMuted;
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

    // Aerodynamic cockpit canopy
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

    // Rear wing / spoiler
    ctx.fillStyle = theme.accent;
    ctx.fillRect(-29, -20, 58, 3.5);
    ctx.fillRect(-22, -17, 3, 5);
    ctx.fillRect(19, -17, 3, 5);

    // Twin glowing tail-light bars + centre diffuser
    ctx.shadowColor = theme.accent;
    ctx.shadowBlur = 10;
    ctx.fillStyle = theme.accent;
    ctx.fillRect(-27, -6, 15, 4);
    ctx.fillRect(12, -6, 15, 4);

    ctx.shadowColor = theme.emerald;
    ctx.fillStyle = theme.emerald;
    ctx.fillRect(-7, -3, 14, 4);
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

  return { start, stop };
}
