import React, { useEffect, useRef } from 'react';

/**
 * LiquidBubbles3D — Antigravity-style cursor-reactive 3D glass sphere canvas.
 * Features:
 *  • Volumetric 3D radial-gradient glass spheres with specular highlights
 *  • Specular highlight point tracks cursor position in real-time
 *  • Cursor repulsion physics with spring-damper restoration
 *  • Bubble–bubble collision for organic fluid feel
 *  • Ambient drift + subtle oscillation for life-like motion
 *  • Multi-layer rendering: shadow → body → rim-light → specular dot
 */
const LiquidBubbles3D = () => {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    let raf;
    const BUBBLE_COUNT = 28;
    const bubbles = [];

    const mouse = { x: -1000, y: -1000 };

    // ─── Resize ──────────────────────────────────────────────────────────────
    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    // ─── Mouse tracking ───────────────────────────────────────────────────────
    const onMove = (e) => { mouse.x = e.clientX; mouse.y = e.clientY; };
    const onLeave = () => { mouse.x = -1000; mouse.y = -1000; };
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseleave', onLeave);

    // ─── Palette ──────────────────────────────────────────────────────────────
    const palettes = [
      { r: 255, g: 255, b: 255 },  // Pristine White
      { r: 245, g: 245, b: 247 },  // Apple Off-White
      { r: 229, g: 231, b: 235 },  // Cool Silver
      { r: 209, g: 213, b: 219 },  // Slate Gray
      { r: 186, g: 190, b: 198 },  // Platinum Gray
      { r: 243, g: 244, b: 246 },  // Frosted White
    ];

    // ─── Bubble class ─────────────────────────────────────────────────────────
    class Bubble {
      constructor(i) {
        this.reset(true);
        this.color = palettes[i % palettes.length];
        // Stagger initial positions
        this.x = Math.random() * canvas.width;
        this.y = Math.random() * canvas.height;
      }

      reset(init = false) {
        this.r = 18 + Math.random() * 36;           // radius 18–54px
        this.x = init ? Math.random() * window.innerWidth  : -this.r;
        this.y = init ? Math.random() * window.innerHeight : Math.random() * window.innerHeight;
        this.vx = (Math.random() - 0.5) * 0.5;      // ambient drift
        this.vy = (Math.random() - 0.5) * 0.5;
        this.baseVx = this.vx;
        this.baseVy = this.vy;
        this.phase = Math.random() * Math.PI * 2;    // oscillation phase
        this.opacity = 0.06 + Math.random() * 0.12; // 6–18% glass transparency
      }

      update(t) {
        // Ambient sinusoidal float
        this.x += this.vx + Math.sin(t * 0.0008 + this.phase) * 0.18;
        this.y += this.vy + Math.cos(t * 0.0006 + this.phase) * 0.12;

        // Cursor repulsion (magnetic push-away)
        const dx = this.x - mouse.x;
        const dy = this.y - mouse.y;
        const dist = Math.sqrt(dx * dx + dy * dy) || 1;
        const PUSH_RADIUS = 180;

        if (dist < PUSH_RADIUS) {
          const force = ((PUSH_RADIUS - dist) / PUSH_RADIUS) ** 1.6 * 3.5;
          this.vx += (dx / dist) * force;
          this.vy += (dy / dist) * force;
        }

        // Spring back to base velocity (damping)
        this.vx += (this.baseVx - this.vx) * 0.04;
        this.vy += (this.baseVy - this.vy) * 0.04;

        // Speed cap to prevent runaway
        const speed = Math.sqrt(this.vx * this.vx + this.vy * this.vy);
        if (speed > 6) { this.vx = (this.vx / speed) * 6; this.vy = (this.vy / speed) * 6; }

        // Soft boundary bounce
        if (this.x < -this.r * 2) this.x = canvas.width + this.r;
        if (this.x > canvas.width + this.r * 2) this.x = -this.r;
        if (this.y < -this.r * 2) this.y = canvas.height + this.r;
        if (this.y > canvas.height + this.r * 2) this.y = -this.r;
      }

      draw(t) {
        const { r, x, y, color: c, opacity } = this;

        // ── Specular highlight shifts toward cursor ──────────────────────────
        const dx = mouse.x - x;
        const dy = mouse.y - y;
        const dist = Math.sqrt(dx * dx + dy * dy) || 1;
        // Light source: cursor if near, else top-left ambient
        const lx = dist < 800 ? x + (dx / dist) * r * 0.38 : x - r * 0.3;
        const ly = dist < 800 ? y + (dy / dist) * r * 0.38 : y - r * 0.3;

        // ── 1. Outer shadow/bloom glow ────────────────────────────────────────
        const shadow = ctx.createRadialGradient(x, y, r * 0.4, x, y, r * 1.6);
        shadow.addColorStop(0, `rgba(${c.r},${c.g},${c.b},${opacity * 0.4})`);
        shadow.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = shadow;
        ctx.beginPath();
        ctx.arc(x, y, r * 1.6, 0, Math.PI * 2);
        ctx.fill();

        // ── 2. Glass sphere body ──────────────────────────────────────────────
        const body = ctx.createRadialGradient(lx, ly, r * 0.05, x, y, r);
        body.addColorStop(0,   `rgba(255,255,255,${opacity * 2.2})`);
        body.addColorStop(0.25,`rgba(${c.r},${c.g},${c.b},${opacity * 1.8})`);
        body.addColorStop(0.65,`rgba(${c.r},${c.g},${c.b},${opacity * 0.7})`);
        body.addColorStop(0.88,`rgba(${c.r},${c.g},${c.b},${opacity * 0.15})`);
        body.addColorStop(1,   'rgba(0,0,0,0)');

        ctx.fillStyle = body;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();

        // ── 3. Rim light (opposite side of light source) ─────────────────────
        const rimX = x - (lx - x) * 0.5;
        const rimY = y - (ly - y) * 0.5;
        const rim = ctx.createRadialGradient(rimX, rimY, r * 0.6, rimX, rimY, r);
        rim.addColorStop(0, 'rgba(255,255,255,0)');
        rim.addColorStop(0.75, `rgba(${c.r},${c.g},${c.b},${opacity * 0.5})`);
        rim.addColorStop(1, `rgba(${c.r},${c.g},${c.b},0)`);
        ctx.fillStyle = rim;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();

        // ── 4. Primary specular highlight dot ────────────────────────────────
        const spec = ctx.createRadialGradient(lx, ly, 0, lx, ly, r * 0.28);
        spec.addColorStop(0,   'rgba(255,255,255,0.85)');
        spec.addColorStop(0.45,'rgba(255,255,255,0.18)');
        spec.addColorStop(1,   'rgba(255,255,255,0)');
        ctx.fillStyle = spec;
        ctx.beginPath();
        ctx.arc(lx, ly, r * 0.28, 0, Math.PI * 2);
        ctx.fill();

        // ── 5. Secondary micro-specular (bottom-right glint) ─────────────────
        const sx2 = x + r * 0.35;
        const sy2 = y + r * 0.35;
        const spec2 = ctx.createRadialGradient(sx2, sy2, 0, sx2, sy2, r * 0.1);
        spec2.addColorStop(0, `rgba(255,255,255,${opacity * 2})`);
        spec2.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = spec2;
        ctx.beginPath();
        ctx.arc(sx2, sy2, r * 0.1, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // ─── Init bubbles ─────────────────────────────────────────────────────────
    for (let i = 0; i < BUBBLE_COUNT; i++) {
      bubbles.push(new Bubble(i));
    }

    // ─── Bubble–bubble soft collision ─────────────────────────────────────────
    const collide = () => {
      for (let i = 0; i < bubbles.length; i++) {
        for (let j = i + 1; j < bubbles.length; j++) {
          const a = bubbles[i], b = bubbles[j];
          const dx = b.x - a.x, dy = b.y - a.y;
          const dist = Math.sqrt(dx * dx + dy * dy) || 1;
          const minDist = a.r + b.r;
          if (dist < minDist) {
            const overlap = (minDist - dist) / 2;
            const nx = dx / dist, ny = dy / dist;
            a.x -= nx * overlap; a.y -= ny * overlap;
            b.x += nx * overlap; b.y += ny * overlap;
            // Gentle velocity exchange
            const relVx = b.vx - a.vx, relVy = b.vy - a.vy;
            const dot = relVx * nx + relVy * ny;
            if (dot < 0) {
              const impulse = dot * 0.25;
              a.vx += impulse * nx; a.vy += impulse * ny;
              b.vx -= impulse * nx; b.vy -= impulse * ny;
            }
          }
        }
      }
    };

    // ─── Render loop ──────────────────────────────────────────────────────────
    let t = 0;
    const render = () => {
      // Dark base clear
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Sort back-to-front by y for pseudo depth ordering
      bubbles.sort((a, b) => a.y - b.y);

      collide();
      bubbles.forEach(b => { b.update(t); b.draw(t); });

      t++;
      raf = requestAnimationFrame(render);
    };
    render();

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseleave', onLeave);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 pointer-events-none"
      style={{ zIndex: -1, background: '#000000' }}
    />
  );
};

export default LiquidBubbles3D;
