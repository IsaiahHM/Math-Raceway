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
 * Hero Raceway Loop — 3rd-Person Futuristic City Highway & Traffic Weaving
 * Renders a realistic 3-lane neon highway with overhead gantries, city towers,
 * and a hero supercar actively weaving around cars, trucks, and bikes.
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

  const LANES = [-0.64, 0, 0.64];

  const state = {
    worldZ: 0,
    time: 0,
    carLaneX: 0,
    targetLaneIdx: 1,
    carVelX: 0,
    carRoll: 0,
    boostPulse: 0,
    particles: [],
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
    { x: 0.14, w: 0.04, h: 0.20, winColor: 'emerald' },
    { x: 0.19, w: 0.06, h: 0.31, winColor: 'accent2' },
    { x: 0.265, w: 0.042, h: 0.22, winColor: 'accent' },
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

  // Overhead neon highway gantries
  const gantries = [
    { z: 0.25 },
    { z: 0.75 },
  ];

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
      coral: val('--coral', '#fb7185'),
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
    // Pick a lane that doesn't already have a vehicle near the horizon
    const openLanes = [0, 1, 2].filter(
      (idx) => !state.traffic.some((v) => v.laneIdx === idx && v.z > 0.68)
    );
    if (openLanes.length === 0) return;

    // Never block all 3 lanes at the same depth
    const nearHorizonCount = state.traffic.filter((v) => v.z > 0.62).length;
    if (nearHorizonCount >= 2) return;

    const laneIdx = openLanes[Math.floor(Math.random() * openLanes.length)];
    const roll = Math.random();
    let type = 'car';
    let relSpeed = 0.44 + Math.random() * 0.12;
    let palette = 'cyan';

    if (roll < 0.28) {
      type = 'truck';
      relSpeed = 0.52 + Math.random() * 0.08; // Trucks move slower so hero overtakes faster
      palette = 'amber';
    } else if (roll < 0.56) {
      type = 'bike';
      relSpeed = 0.36 + Math.random() * 0.12; // Bikes are agile & slightly faster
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
    });
  }

  // Seed initial traffic so the highway feels alive immediately
  function seedTraffic() {
    if (state.traffic.length > 0) return;
    state.traffic.push(
      { type: 'truck', laneIdx: 0, laneX: LANES[0], z: 0.52, relSpeed: 0.52, palette: 'amber', bobOffset: 0 },
      { type: 'car', laneIdx: 2, laneX: LANES[2], z: 0.72, relSpeed: 0.45, palette: 'cyan', bobOffset: 1.5 },
      { type: 'bike', laneIdx: 1, laneX: LANES[1], z: 0.88, relSpeed: 0.38, palette: 'emerald', bobOffset: 3.1 }
    );
  }
  seedTraffic();

  function chooseSafeLane() {
    // Check if any vehicle in our current target lane is getting close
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
      // Find the adjacent lane (preferring 1-lane hop) with the best clearance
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

  function update(dt) {
    state.time += dt;
    state.worldZ += dt * 2.25;
    if (state.boostPulse > 0) state.boostPulse = Math.max(0, state.boostPulse - dt);

    for (const s of state.skyTraffic) {
      s.x = (s.x + s.dir * s.speed * dt + 1) % 1;
    }

    for (const t of towers) {
      t.z -= dt * 0.56;
      if (t.z < 0) t.z += 1;
    }

    for (const g of gantries) {
      g.z -= dt * 0.56;
      if (g.z < 0) g.z += 1;
    }

    // Spawn & advance traffic
    state.spawnTimer -= dt;
    if (state.spawnTimer <= 0) {
      spawnTrafficVehicle();
      state.spawnTimer = 0.55 + Math.random() * 0.45;
    }

    for (const v of state.traffic) {
      v.z -= dt * v.relSpeed;
    }
    state.traffic = state.traffic.filter((v) => v.z > -0.08);

    // AI steering to avoid and weave around traffic
    chooseSafeLane();
    const targetX = LANES[state.targetLaneIdx];
    const dx = targetX - state.carLaneX;
    state.carVelX += (dx * 11 - state.carVelX * 6.5) * dt;
    state.carLaneX += state.carVelX * dt;
    state.carRoll = Math.max(-0.22, Math.min(0.22, state.carVelX * 0.12));

    // Hero exhaust & light trails
    const heroPos = projectTrack(state.carLaneX, 0.07);
    const carX = heroPos.x;
    const carY = heroPos.y - 8;

    state.trails.push({
      xL: carX - 18,
      xR: carX + 18,
      y: carY + 1,
      life: 0,
      maxLife: 0.22,
    });
    state.trails.forEach((tr) => {
      tr.life += dt;
      tr.y += dt * 75;
    });
    state.trails = state.trails.filter((tr) => tr.life < tr.maxLife);

    if (Math.random() < dt * (state.boostPulse > 0 ? 68 : 42)) {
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
      });
    }

    state.particles.forEach((p) => {
      p.life += dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
    });
    state.particles = state.particles.filter((p) => p.life < p.maxLife);
  }

  function drawTrafficVehicle(v, theme) {
    const pos = projectTrack(v.laneX, v.z);
    const s = pos.scale;
    const bob = Math.sin(state.time * 9 + v.bobOffset) * 0.8 * s;
    const vx = pos.x;
    const vy = pos.y + bob;
    const alpha = Math.min(1, Math.max(0.2, (1 - v.z) * 2.1));

    const accentColor =
      v.palette === 'amber'
        ? theme.amber
        : v.palette === 'emerald'
          ? theme.emerald
          : v.palette === 'purple'
            ? theme.accent2
            : theme.textMuted;

    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(vx, vy);

    // Ground shadow + headlight cone ahead
    ctx.fillStyle = 'rgba(0, 0, 0, 0.55)';
    ctx.beginPath();
    ctx.ellipse(0, 2 * s, 26 * s, 5 * s, 0, 0, Math.PI * 2);
    ctx.fill();

    if (v.type === 'truck') {
      // Heavy futuristic semi-truck (rear view)
      const w = 48 * s;
      const h = 44 * s;

      // Wheels
      ctx.fillStyle = '#09090b';
      ctx.fillRect(-w * 0.52, -9 * s, 8 * s, 11 * s);
      ctx.fillRect(w * 0.52 - 8 * s, -9 * s, 8 * s, 11 * s);

      // Trailer container
      ctx.fillStyle = '#18102e';
      ctx.strokeStyle = accentColor;
      ctx.lineWidth = Math.max(1, 1.8 * s);
      ctx.fillRect(-w * 0.46, -h, w * 0.92, h - 5 * s);
      ctx.strokeRect(-w * 0.46, -h, w * 0.92, h - 5 * s);

      // Container vertical ribs + neon chevron
      ctx.globalAlpha = alpha * 0.45;
      ctx.fillStyle = accentColor;
      ctx.fillRect(-w * 0.25, -h + 4 * s, 2 * s, h - 14 * s);
      ctx.fillRect(w * 0.25, -h + 4 * s, 2 * s, h - 14 * s);
      ctx.globalAlpha = alpha;

      // Roof clearance beacons
      ctx.fillStyle = theme.amber;
      ctx.fillRect(-w * 0.36, -h - 2.5 * s, 6 * s, 2.5 * s);
      ctx.fillRect(w * 0.36 - 6 * s, -h - 2.5 * s, 6 * s, 2.5 * s);

      // Wide red/pink tail lights
      ctx.fillStyle = theme.coral;
      ctx.fillRect(-w * 0.42, -11 * s, 11 * s, 4 * s);
      ctx.fillRect(w * 0.42 - 11 * s, -11 * s, 11 * s, 4 * s);
    } else if (v.type === 'bike') {
      // Sleek cyber superbike (rear view)
      ctx.fillStyle = '#09090b';
      ctx.fillRect(-3.5 * s, -10 * s, 7 * s, 12 * s);

      // Fairing + rider silhouette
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

      // Rider helmet
      ctx.fillStyle = accentColor;
      ctx.beginPath();
      ctx.arc(0, -25 * s, 4.2 * s, 0, Math.PI * 2);
      ctx.fill();

      // Single bright tail-light
      ctx.fillStyle = theme.accent;
      ctx.fillRect(-4 * s, -12 * s, 8 * s, 3 * s);
    } else {
      // Traffic sedan / coupe (rear view)
      const w = 42 * s;

      // Wheels
      ctx.fillStyle = '#09090b';
      ctx.fillRect(-w * 0.52, -7 * s, 7 * s, 9 * s);
      ctx.fillRect(w * 0.52 - 7 * s, -7 * s, 7 * s, 9 * s);

      // Body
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

      // Rear window
      ctx.fillStyle = theme.bgSolid;
      ctx.beginPath();
      ctx.moveTo(-w * 0.28, -13 * s);
      ctx.lineTo(-w * 0.2, -19.5 * s);
      ctx.lineTo(w * 0.2, -19.5 * s);
      ctx.lineTo(w * 0.28, -13 * s);
      ctx.closePath();
      ctx.fill();

      // Tail lights
      ctx.fillStyle = theme.coral;
      ctx.fillRect(-w * 0.4, -9.5 * s, 9 * s, 3.2 * s);
      ctx.fillRect(w * 0.4 - 9 * s, -9.5 * s, 9 * s, 3.2 * s);
    }

    ctx.restore();
  }

  function draw() {
    const theme = readTheme();
    const horizonY = height * 0.35;
    const cx = width * 0.5;

    // 1. Sky gradient + distant haze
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
    roadGrad.addColorStop(0, 'rgba(10, 14, 30, 0.35)');
    roadGrad.addColorStop(1, 'rgba(10, 14, 30, 0.92)');
    ctx.fillStyle = roadGrad;
    ctx.beginPath();
    ctx.moveTo(tl.x, tl.y);
    ctx.lineTo(tr.x, tr.y);
    ctx.lineTo(br.x, br.y);
    ctx.lineTo(bl.x, bl.y);
    ctx.closePath();
    ctx.fill();

    // Scrolling cross-grid lines for speed sensation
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

    // 3-lane dashed dividers (at laneX = -0.33 and +0.33)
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

    // 6. Rushing 3D Cyber City Towers & Overhead Gantries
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

    for (const g of gantries) {
      const gL = projectTrack(-1.05, g.z);
      const gR = projectTrack(1.05, g.z);
      const archH = 54 * gL.scale;
      ctx.globalAlpha = Math.min(0.85, 0.2 + (1 - g.z) * 0.75);
      ctx.strokeStyle = theme.accent2;
      ctx.lineWidth = Math.max(1.2, 2.6 * gL.scale);
      ctx.beginPath();
      ctx.moveTo(gL.x, gL.y);
      ctx.lineTo(gL.x, gL.y - archH);
      ctx.lineTo(gR.x, gR.y - archH);
      ctx.lineTo(gR.x, gR.y);
      ctx.stroke();

      // Overhead gantry light bar
      ctx.strokeStyle = theme.textMuted;
      ctx.lineWidth = Math.max(1, 1.6 * gL.scale);
      ctx.beginPath();
      ctx.moveTo(gL.x + (gR.x - gL.x) * 0.25, gL.y - archH);
      ctx.lineTo(gL.x + (gR.x - gL.x) * 0.75, gR.y - archH);
      ctx.stroke();
    }
    ctx.restore();

    // 7. Traffic Vehicles (sorted far -> near for proper overlap)
    const sortedTraffic = [...state.traffic].sort((a, b) => b.z - a.z);
    for (const v of sortedTraffic) {
      if (v.z > 0.08) {
        drawTrafficVehicle(v, theme);
      }
    }

    // 8. Hero Tail-Light Trails & Nitro Particles
    ctx.save();
    for (const tr of state.trails) {
      const alpha = Math.max(0, 1 - tr.life / tr.maxLife) * 0.45;
      ctx.globalAlpha = alpha;
      ctx.fillStyle = theme.accent;
      ctx.fillRect(tr.xL - 3, tr.y, 6, 3);
      ctx.fillRect(tr.xR - 3, tr.y, 6, 3);
    }
    for (const p of state.particles) {
      const alpha = Math.max(0, 1 - p.life / p.maxLife);
      ctx.globalAlpha = alpha * 0.85;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size * alpha, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // 9. Hero Futuristic Supercar (3rd-person rear chase view, banking on lane changes)
    const heroPos = projectTrack(state.carLaneX, 0.07);
    const bob = Math.sin(state.time * 16) * 0.9;
    const carX = heroPos.x;
    const carY = heroPos.y - 8 + bob;

    ctx.save();
    ctx.translate(carX, carY);
    ctx.rotate(state.carRoll);

    // Headlight beam cones onto the road ahead
    ctx.save();
    const beamGrad = ctx.createLinearGradient(0, -14, 0, -56);
    beamGrad.addColorStop(0, 'rgba(186, 230, 253, 0.22)');
    beamGrad.addColorStop(1, 'transparent');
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
    const glow = ctx.createRadialGradient(0, 6, 4, 0, 6, 44);
    glow.addColorStop(0, state.boostPulse > 0 ? theme.emerald : theme.accent);
    glow.addColorStop(0.55, theme.accent2);
    glow.addColorStop(1, 'transparent');
    ctx.fillStyle = glow;
    ctx.globalAlpha = 0.62;
    ctx.beginPath();
    ctx.ellipse(0, 7, 42, 11, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;

    // Rear wheels
    ctx.fillStyle = '#09090b';
    ctx.fillRect(-35, -3, 10, 13);
    ctx.fillRect(25, -3, 10, 13);

    // Main low-slung supercar chassis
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

    // 10. Foreground traffic (vehicles that have just passed beside the camera)
    for (const v of sortedTraffic) {
      if (v.z <= 0.08) {
        drawTrafficVehicle(v, theme);
      }
    }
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
