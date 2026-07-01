import React, { useEffect, useRef } from 'react';

const ParticleBackground = () => {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    
    let animationFrameId;
    let particles = [];
    const particleCount = 40; // Fewer particles but larger, premium 3D glass balls
    
    const mouse = {
      x: null,
      y: null,
      radius: 220
    };

    const resizeCanvas = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };

    window.addEventListener('resize', resizeCanvas);
    resizeCanvas();

    const handleMouseMove = (e) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
    };

    const handleMouseLeave = () => {
      mouse.x = null;
      mouse.y = null;
    };

    window.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseleave', handleMouseLeave);

    class Bubble3D {
      constructor() {
        this.x = Math.random() * canvas.width;
        this.y = Math.random() * canvas.height;
        // Large radii to clearly showcase 3D spherical volume
        this.size = Math.random() * 25 + 10;
        
        // Base drift speeds
        this.originalSpeedX = Math.random() * 0.6 - 0.3;
        this.originalSpeedY = Math.random() * 0.6 - 0.3;
        this.speedX = this.originalSpeedX;
        this.speedY = this.originalSpeedY;

        // Palette selector (Orange, Gold, Emerald, Indigo)
        const rand = Math.random();
        if (rand < 0.35) {
          // Orange
          this.baseColor = '249, 115, 22';
        } else if (rand < 0.65) {
          // Amber / Gold
          this.baseColor = '245, 158, 11';
        } else if (rand < 0.85) {
          // Emerald
          this.baseColor = '16, 185, 129';
        } else {
          // Soft Indigo
          this.baseColor = '99, 102, 241';
        }

        // Transparency levels for glassmorphic depth
        this.alpha = Math.random() * 0.12 + 0.04;
      }

      update() {
        // Apply velocity
        this.x += this.speedX;
        this.y += this.speedY;

        // Recover original drift state gradually (spring back)
        this.speedX += (this.originalSpeedX - this.speedX) * 0.03;
        this.speedY += (this.originalSpeedY - this.speedY) * 0.03;

        // Screen wrap or bounce
        if (this.x - this.size < 0) {
          this.x = this.size;
          this.speedX *= -1.2;
        } else if (this.x + this.size > canvas.width) {
          this.x = canvas.width - this.size;
          this.speedX *= -1.2;
        }

        if (this.y - this.size < 0) {
          this.y = this.size;
          this.speedY *= -1.2;
        } else if (this.y + this.size > canvas.height) {
          this.y = canvas.height - this.size;
          this.speedY *= -1.2;
        }

        // Cursor push (Antigravity physics force vector)
        if (mouse.x !== null && mouse.y !== null) {
          const dx = this.x - mouse.x;
          const dy = this.y - mouse.y;
          const distance = Math.sqrt(dx * dx + dy * dy);

          if (distance < mouse.radius) {
            const force = (mouse.radius - distance) / mouse.radius;
            // Push away proportional to distance closeness
            const angle = Math.atan2(dy, dx);
            this.speedX += Math.cos(angle) * force * 1.8;
            this.speedY += Math.sin(angle) * force * 1.8;
          }
        }
      }

      draw() {
        // Calculate dynamic light point highlight (facing towards or away from cursor)
        let highlightX = this.x - this.size * 0.25;
        let highlightY = this.y - this.size * 0.25;

        if (mouse.x !== null && mouse.y !== null) {
          const dx = mouse.x - this.x;
          const dy = mouse.y - this.y;
          const dist = Math.sqrt(dx * dx + dy * dy) || 1;
          
          // Pull reflection highlight point towards cursor for realistic 3D depth shine
          highlightX = this.x + (dx / dist) * this.size * 0.25;
          highlightY = this.y + (dy / dist) * this.size * 0.25;
        }

        // Radial gradient to simulate volumetric 3D shading
        const gradient = ctx.createRadialGradient(
          highlightX, highlightY, this.size * 0.05, // Shining highlights
          this.x, this.y, this.size // Outer boundary shading
        );

        // Glass reflection colors
        gradient.addColorStop(0, 'rgba(255, 255, 255, 0.7)');
        gradient.addColorStop(0.2, `rgba(${this.baseColor}, ${this.alpha * 1.5})`);
        gradient.addColorStop(0.75, `rgba(${this.baseColor}, ${this.alpha * 0.5})`);
        gradient.addColorStop(0.95, `rgba(${this.baseColor}, ${this.alpha * 0.05})`);
        gradient.addColorStop(1, 'rgba(0, 0, 0, 0)'); // Soft edge blending

        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Initialize bubbles
    for (let i = 0; i < particleCount; i++) {
      particles.push(new Bubble3D());
    }

    const animate = () => {
      // Semi-clear background to create a very subtle organic motion trailing blur
      ctx.fillStyle = 'rgba(15, 23, 42, 0.12)';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      particles.forEach((bubble) => {
        bubble.update();
        bubble.draw();
      });

      animationFrameId = requestAnimationFrame(animate);
    };

    animate();

    return () => {
      window.removeEventListener('resize', resizeCanvas);
      window.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseleave', handleMouseLeave);
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  return (
    <canvas 
      ref={canvasRef} 
      className="fixed inset-0 w-full h-full pointer-events-none -z-10 bg-[#0F172A]"
    />
  );
};

export default ParticleBackground;
