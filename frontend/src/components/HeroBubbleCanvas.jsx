import React, { useEffect, useRef } from 'react';

const HeroBubbleCanvas = () => {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    let raf;
    const bubbles = [];
    const popParticles = [];
    const mouse = { x: -1000, y: -1000 };

    const resize = () => {
      if (!canvas.parentElement) return;
      canvas.width = canvas.parentElement.clientWidth;
      canvas.height = canvas.parentElement.clientHeight || 450;
    };
    resize();
    window.addEventListener('resize', resize);

    // Mouse tracking relative to canvas
    const handleMouseMove = (e) => {
      const rect = canvas.getBoundingClientRect();
      mouse.x = e.clientX - rect.left;
      mouse.y = e.clientY - rect.top;
    };
    const handleMouseLeave = () => {
      mouse.x = -1000;
      mouse.y = -1000;
    };
    canvas.addEventListener('mousemove', handleMouseMove);
    canvas.addEventListener('mouseleave', handleMouseLeave);

    const palettes = [
      { r: 255, g: 255, b: 255 },  // Pristine White
      { r: 245, g: 245, b: 247 },  // Apple Off-White
      { r: 229, g: 231, b: 235 },  // Cool Silver
      { r: 209, g: 213, b: 219 },  // Slate Gray
      { r: 186, g: 190, b: 198 },  // Platinum Gray
      { r: 243, g: 244, b: 246 },  // Frosted White
    ];

    class PopParticle {
      constructor(x, y, color) {
        this.x = x;
        this.y = y;
        const angle = Math.random() * Math.PI * 2;
        const speed = 2 + Math.random() * 5.5;
        this.vx = Math.cos(angle) * speed;
        this.vy = Math.sin(angle) * speed;
        this.size = 1.5 + Math.random() * 3;
        this.alpha = 1.0;
        this.decay = 0.015 + Math.random() * 0.025;
        this.color = color;
      }
      update() {
        this.x += this.vx;
        this.y += this.vy;
        this.vx *= 0.95;
        this.vy *= 0.95;
        this.alpha -= this.decay;
      }
      draw() {
        ctx.fillStyle = `rgba(${this.color.r}, ${this.color.g}, ${this.color.b}, ${this.alpha})`;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    class HeroBubble {
      constructor(index) {
        this.index = index;
        this.isPopping = false;
        this.respawnTimer = 0;
        this.scale = 0; // for birth pop-in effect
        this.color = palettes[index % palettes.length];
        this.spawn(true);
      }

      spawn(init = false) {
        this.r = 30 + Math.random() * 25; // Hero bubbles: 30–55px
        this.x = canvas.width * 0.2 + Math.random() * (canvas.width * 0.6);
        this.y = canvas.height * 0.2 + Math.random() * (canvas.height * 0.6);
        this.vx = (Math.random() - 0.5) * 0.6;
        this.vy = (Math.random() - 0.5) * 0.6;
        this.baseVx = this.vx;
        this.baseVy = this.vy;
        this.phase = Math.random() * Math.PI * 2;
        this.opacity = 0.08 + Math.random() * 0.12; // 8–20% glass transparency matching original background
        this.isPopping = false;
        this.scale = init ? 1 : 0;
      }

      pop() {
        this.isPopping = true;
        this.respawnTimer = 90; // Frame delay before respawn (~1.5s)
        const numParticles = 18 + Math.floor(this.r * 0.7);
        for (let i = 0; i < numParticles; i++) {
          popParticles.push(new PopParticle(this.x, this.y, this.color));
        }
      }

      update(t) {
        if (this.isPopping) {
          if (this.respawnTimer > 0) {
            this.respawnTimer--;
            if (this.respawnTimer === 0) {
              this.spawn(false);
            }
          }
          return;
        }

        // Smooth spawn scale-in animation
        if (this.scale < 1) {
          this.scale += 0.05;
          if (this.scale > 1) this.scale = 1;
        }

        // Floating movement
        this.x += this.vx + Math.sin(t * 0.008 + this.phase) * 0.22;
        this.y += this.vy + Math.cos(t * 0.006 + this.phase) * 0.18;

        // Repel from cursor
        const dx = this.x - mouse.x;
        const dy = this.y - mouse.y;
        const dist = Math.sqrt(dx * dx + dy * dy) || 1;
        const repelRadius = this.r * 2.2;

        if (dist < repelRadius) {
          const force = ((repelRadius - dist) / repelRadius) ** 1.5 * 2.2;
          this.vx += (dx / dist) * force;
          this.vy += (dy / dist) * force;
        }

        // Damp back to original drift
        this.vx += (this.baseVx - this.vx) * 0.035;
        this.vy += (this.baseVy - this.vy) * 0.035;

        // Boundary reflection
        const padding = this.r + 5;
        if (this.x < padding) { this.x = padding; this.vx *= -1; }
        if (this.x > canvas.width - padding) { this.x = canvas.width - padding; this.vx *= -1; }
        if (this.y < padding) { this.y = padding; this.vy *= -1; }
        if (this.y > canvas.height - padding) { this.y = canvas.height - padding; this.vy *= -1; }
      }

      draw() {
        if (this.isPopping) return;

        const currentR = this.r * this.scale;
        const { x, y, color: c, opacity } = this;

        // Specular coordinates
        const dx = mouse.x - x;
        const dy = mouse.y - y;
        const dist = Math.sqrt(dx * dx + dy * dy) || 1;
        const lx = dist < 700 ? x + (dx / dist) * currentR * 0.38 : x - currentR * 0.3;
        const ly = dist < 700 ? y + (dy / dist) * currentR * 0.38 : y - currentR * 0.3;

        // ── 1. Outer shadow/bloom glow ──
        const shadow = ctx.createRadialGradient(x, y, currentR * 0.4, x, y, currentR * 1.6);
        shadow.addColorStop(0, `rgba(${c.r},${c.g},${c.b},${opacity * 0.4})`);
        shadow.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = shadow;
        ctx.beginPath();
        ctx.arc(x, y, currentR * 1.6, 0, Math.PI * 2);
        ctx.fill();

        // ── 2. Glass sphere body ──
        const body = ctx.createRadialGradient(lx, ly, currentR * 0.05, x, y, currentR);
        body.addColorStop(0,   `rgba(255,255,255,${opacity * 2.2})`);
        body.addColorStop(0.25,`rgba(${c.r},${c.g},${c.b},${opacity * 1.8})`);
        body.addColorStop(0.65,`rgba(${c.r},${c.g},${c.b},${opacity * 0.7})`);
        body.addColorStop(0.88,`rgba(${c.r},${c.g},${c.b},${opacity * 0.15})`);
        body.addColorStop(1,   'rgba(0,0,0,0)');
        ctx.fillStyle = body;
        ctx.beginPath();
        ctx.arc(x, y, currentR, 0, Math.PI * 2);
        ctx.fill();

        // ── 3. Rim light ──
        const rimX = x - (lx - x) * 0.5;
        const rimY = y - (ly - y) * 0.5;
        const rim = ctx.createRadialGradient(rimX, rimY, currentR * 0.6, rimX, rimY, currentR);
        rim.addColorStop(0, 'rgba(255,255,255,0)');
        rim.addColorStop(0.75, `rgba(${c.r},${c.g},${c.b},${opacity * 0.5})`);
        rim.addColorStop(1, `rgba(${c.r},${c.g},${c.b},0)`);
        ctx.fillStyle = rim;
        ctx.beginPath();
        ctx.arc(x, y, currentR, 0, Math.PI * 2);
        ctx.fill();

        // ── 4. Primary specular highlight dot ──
        const spec = ctx.createRadialGradient(lx, ly, 0, lx, ly, currentR * 0.28);
        spec.addColorStop(0,   'rgba(255,255,255,0.85)');
        spec.addColorStop(0.45,'rgba(255,255,255,0.18)');
        spec.addColorStop(1,   'rgba(255,255,255,0)');
        ctx.fillStyle = spec;
        ctx.beginPath();
        ctx.arc(lx, ly, currentR * 0.28, 0, Math.PI * 2);
        ctx.fill();

        // ── 5. Secondary micro-specular ──
        const sx2 = x + currentR * 0.35;
        const sy2 = y + currentR * 0.35;
        const spec2 = ctx.createRadialGradient(sx2, sy2, 0, sx2, sy2, currentR * 0.1);
        spec2.addColorStop(0, `rgba(255,255,255,${opacity * 2})`);
        spec2.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = spec2;
        ctx.beginPath();
        ctx.arc(sx2, sy2, currentR * 0.1, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Click handler for popping hero bubbles
    const handleCanvasClick = (e) => {
      const rect = canvas.getBoundingClientRect();
      const clickX = e.clientX - rect.left;
      const clickY = e.clientY - rect.top;

      bubbles.forEach(b => {
        if (!b.isPopping) {
          const dx = b.x - clickX;
          const dy = b.y - clickY;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < b.r + 15) {
            b.pop();
          }
        }
      });
    };
    canvas.addEventListener('click', handleCanvasClick);

    // Initialize 6 prominent bubbles in the hero box
    for (let i = 0; i < 6; i++) {
      bubbles.push(new HeroBubble(i));
    }

    // Soft bubble-bubble collision inside the hero canvas
    const handleCollisions = () => {
      for (let i = 0; i < bubbles.length; i++) {
        for (let j = i + 1; j < bubbles.length; j++) {
          const a = bubbles[i], b = bubbles[j];
          if (a.isPopping || b.isPopping) continue;
          
          const dx = b.x - a.x, dy = b.y - a.y;
          const dist = Math.sqrt(dx * dx + dy * dy) || 1;
          const minDist = a.r + b.r;
          if (dist < minDist) {
            const overlap = (minDist - dist) / 2;
            const nx = dx / dist, ny = dy / dist;
            a.x -= nx * overlap; a.y -= ny * overlap;
            b.x += nx * overlap; b.y += ny * overlap;
            
            const relVx = b.vx - a.vx, relVy = b.vy - a.vy;
            const dot = relVx * nx + relVy * ny;
            if (dot < 0) {
              const impulse = dot * 0.3;
              a.vx += impulse * nx; a.vy += impulse * ny;
              b.vx -= impulse * nx; b.vy -= impulse * ny;
            }
          }
        }
      }
    };

    let t = 0;
    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      handleCollisions();

      bubbles.forEach(b => {
        b.update(t);
        b.draw();
      });

      // Update explosion particles
      for (let i = popParticles.length - 1; i >= 0; i--) {
        const p = popParticles[i];
        p.update();
        p.draw();
        if (p.alpha <= 0) {
          popParticles.splice(i, 1);
        }
      }

      t++;
      raf = requestAnimationFrame(animate);
    };
    animate();

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
      canvas.removeEventListener('mousemove', handleMouseMove);
      canvas.removeEventListener('mouseleave', handleMouseLeave);
      canvas.removeEventListener('click', handleCanvasClick);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="w-full h-full relative cursor-pointer block"
      style={{ minHeight: '350px' }}
    />
  );
};

export default HeroBubbleCanvas;
