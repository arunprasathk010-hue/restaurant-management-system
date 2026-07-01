import React, { useEffect, useRef } from 'react';

/**
 * PremiumParticles — Ultra-subtle white monochrome particle network.
 * Features:
 *  • White/silver star dots drifting across pure black background
 *  • Thin connecting lines between nearby particles
 *  • Mouse glow attraction — particles softly drift toward cursor
 *  • Optimized for 60fps with minimal draw calls
 */
const PremiumParticles = () => {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    let raf;
    const PARTICLE_COUNT = 80;
    const CONNECTION_DIST = 130;
    const MOUSE_ATTRACT_RADIUS = 160;
    const particles = [];
    const mouse = { x: -999, y: -999 };

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    const onMove = (e) => { mouse.x = e.clientX; mouse.y = e.clientY; };
    const onLeave = () => { mouse.x = -999; mouse.y = -999; };
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseleave', onLeave);

    // ── Particle class ──────────────────────────────────────────────────────
    class Particle {
      constructor() { this.reset(true); }

      reset(init = false) {
        this.x  = init ? Math.random() * canvas.width  : -10;
        this.y  = init ? Math.random() * canvas.height : Math.random() * canvas.height;
        this.vx = (Math.random() - 0.5) * 0.25;
        this.vy = (Math.random() - 0.5) * 0.25;
        this.baseVx = this.vx;
        this.baseVy = this.vy;
        this.r    = 0.6 + Math.random() * 1.2;
        // Vary opacity: some brighter stars, most very faint
        this.alpha = 0.08 + Math.random() * 0.28;
        this.phase = Math.random() * Math.PI * 2;
      }

      update(t) {
        // Gentle sinusoidal drift
        this.x += this.vx + Math.sin(t * 0.0004 + this.phase) * 0.1;
        this.y += this.vy + Math.cos(t * 0.0003 + this.phase) * 0.08;

        // Soft mouse attraction (gentle pull, not repulsion)
        const dx = mouse.x - this.x;
        const dy = mouse.y - this.y;
        const dist = Math.sqrt(dx * dx + dy * dy) || 1;
        if (dist < MOUSE_ATTRACT_RADIUS) {
          const force = ((MOUSE_ATTRACT_RADIUS - dist) / MOUSE_ATTRACT_RADIUS) * 0.4;
          this.vx += (dx / dist) * force * 0.04;
          this.vy += (dy / dist) * force * 0.04;
        }

        // Spring back
        this.vx += (this.baseVx - this.vx) * 0.03;
        this.vy += (this.baseVy - this.vy) * 0.03;

        // Wrap
        if (this.x < -20) this.x = canvas.width + 10;
        if (this.x > canvas.width + 20) this.x = -10;
        if (this.y < -20) this.y = canvas.height + 10;
        if (this.y > canvas.height + 20) this.y = -10;
      }

      draw() {
        // Subtle glow around bright particles
        if (this.alpha > 0.25) {
          const glow = ctx.createRadialGradient(this.x, this.y, 0, this.x, this.y, this.r * 4);
          glow.addColorStop(0, `rgba(255,255,255,${this.alpha * 0.3})`);
          glow.addColorStop(1, 'rgba(255,255,255,0)');
          ctx.fillStyle = glow;
          ctx.beginPath();
          ctx.arc(this.x, this.y, this.r * 4, 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.beginPath();
        ctx.arc(this.x, this.y, this.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255,255,255,${this.alpha})`;
        ctx.fill();
      }
    }

    // Init
    for (let i = 0; i < PARTICLE_COUNT; i++) particles.push(new Particle());

    // ── Render loop ─────────────────────────────────────────────────────────
    let t = 0;
    const render = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Draw connections first (back layer)
      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const a = particles[i], b = particles[j];
          const dx = b.x - a.x, dy = b.y - a.y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < CONNECTION_DIST) {
            const lineAlpha = (1 - dist / CONNECTION_DIST) * 0.06;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.strokeStyle = `rgba(255,255,255,${lineAlpha})`;
            ctx.lineWidth = 0.5;
            ctx.stroke();
          }
        }
      }

      // Mouse glow effect
      if (mouse.x > 0) {
        const mouseGlow = ctx.createRadialGradient(mouse.x, mouse.y, 0, mouse.x, mouse.y, 200);
        mouseGlow.addColorStop(0, 'rgba(255,255,255,0.025)');
        mouseGlow.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = mouseGlow;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
      }

      // Draw particles (front layer)
      particles.forEach(p => { p.update(t); p.draw(); });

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
      style={{ zIndex: 0, background: '#000000' }}
    />
  );
};

export default PremiumParticles;
