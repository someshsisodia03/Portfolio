/**
 * Minimal Particle Background System
 * Subtle, professional, and non-distracting
 */

class ParticleBackground {
    constructor() {
        this.canvas = document.getElementById('particle-canvas');
        if (!this.canvas) return;

        this.ctx = this.canvas.getContext('2d');
        this.particles = [];
        this.mouse = {
            x: null,
            y: null,
            radius: 120
        };
        this.animationId = null;

        // Check for reduced motion preference
        this.prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

        // Configuration for subtle, professional look (Dark theme optimized)
        this.config = {
            particleCount: 60,
            particleColor: 'rgba(96, 165, 250, 0.6)', // Brighter blue for dark theme
            lineColor: 'rgba(96, 165, 250, 0.15)', // Visible connection lines
            particleSize: 1.5,
            maxSpeed: 0.2, // Very slow, gentle movement
            connectionDistance: 100,
            mouseInfluence: 60,
            mouseRepel: true, // Gentle repel on hover
            easingFactor: 0.02 // Smooth, slow easing
        };

        this.init();
    }

    init() {
        this.resize();
        this.createParticles();

        // Event listeners
        window.addEventListener('resize', () => this.resize());

        if (!this.prefersReducedMotion) {
            window.addEventListener('mousemove', (e) => this.handleMouseMove(e));
            window.addEventListener('mouseleave', () => this.handleMouseOut());
            this.animate();
        } else {
            // Static particles for reduced motion preference
            this.drawStatic();
        }
    }

    resize() {
        this.canvas.width = window.innerWidth;
        this.canvas.height = window.innerHeight;

        // Recreate particles on resize
        if (this.particles.length > 0) {
            this.createParticles();
        }
    }

    createParticles() {
        this.particles = [];
        const area = this.canvas.width * this.canvas.height;
        // Adaptive count based on screen size
        const count = Math.min(
            Math.floor(area / 20000),
            this.config.particleCount
        );

        for (let i = 0; i < count; i++) {
            this.particles.push({
                x: Math.random() * this.canvas.width,
                y: Math.random() * this.canvas.height,
                vx: (Math.random() - 0.5) * this.config.maxSpeed,
                vy: (Math.random() - 0.5) * this.config.maxSpeed,
                size: this.config.particleSize + Math.random() * 0.5
            });
        }
    }

    handleMouseMove(e) {
        this.mouse.x = e.clientX;
        this.mouse.y = e.clientY;
    }

    handleMouseOut() {
        this.mouse.x = null;
        this.mouse.y = null;
    }

    updateParticles() {
        this.particles.forEach(particle => {
            // Apply mouse influence with smooth easing
            if (this.mouse.x !== null && this.mouse.y !== null) {
                const dx = particle.x - this.mouse.x;
                const dy = particle.y - this.mouse.y;
                const distance = Math.sqrt(dx * dx + dy * dy);

                if (distance < this.mouse.radius) {
                    const force = (this.mouse.radius - distance) / this.mouse.radius;
                    const angle = Math.atan2(dy, dx);

                    // Very gentle influence
                    const influenceStrength = force * this.config.easingFactor;

                    if (this.config.mouseRepel) {
                        // Gentle repulsion
                        particle.vx += Math.cos(angle) * influenceStrength;
                        particle.vy += Math.sin(angle) * influenceStrength;
                    } else {
                        // Gentle attraction
                        particle.vx -= Math.cos(angle) * influenceStrength;
                        particle.vy -= Math.sin(angle) * influenceStrength;
                    }
                }
            }

            // Apply friction for smooth deceleration
            particle.vx *= 0.98;
            particle.vy *= 0.98;

            // Add subtle idle motion
            particle.vx += (Math.random() - 0.5) * 0.01;
            particle.vy += (Math.random() - 0.5) * 0.01;

            // Limit maximum velocity
            const speed = Math.sqrt(particle.vx * particle.vx + particle.vy * particle.vy);
            if (speed > this.config.maxSpeed) {
                particle.vx = (particle.vx / speed) * this.config.maxSpeed;
                particle.vy = (particle.vy / speed) * this.config.maxSpeed;
            }

            // Update position
            particle.x += particle.vx;
            particle.y += particle.vy;

            // Wrap around edges for seamless effect
            if (particle.x < 0) particle.x = this.canvas.width;
            if (particle.x > this.canvas.width) particle.x = 0;
            if (particle.y < 0) particle.y = this.canvas.height;
            if (particle.y > this.canvas.height) particle.y = 0;
        });
    }

    drawConnections() {
        for (let i = 0; i < this.particles.length; i++) {
            for (let j = i + 1; j < this.particles.length; j++) {
                const dx = this.particles[i].x - this.particles[j].x;
                const dy = this.particles[i].y - this.particles[j].y;
                const distance = Math.sqrt(dx * dx + dy * dy);

                if (distance < this.config.connectionDistance) {
                    const opacity = 1 - (distance / this.config.connectionDistance);
                    this.ctx.strokeStyle = this.config.lineColor.replace('0.08', (0.08 * opacity).toFixed(3));
                    this.ctx.lineWidth = 0.5;
                    this.ctx.beginPath();
                    this.ctx.moveTo(this.particles[i].x, this.particles[i].y);
                    this.ctx.lineTo(this.particles[j].x, this.particles[j].y);
                    this.ctx.stroke();
                }
            }
        }
    }

    drawParticles() {
        this.particles.forEach(particle => {
            this.ctx.fillStyle = this.config.particleColor;
            this.ctx.beginPath();
            this.ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
            this.ctx.fill();
        });
    }

    drawStatic() {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        this.drawConnections();
        this.drawParticles();
    }

    animate() {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

        this.updateParticles();
        this.drawConnections();
        this.drawParticles();

        this.animationId = requestAnimationFrame(() => this.animate());
    }

    destroy() {
        if (this.animationId) {
            cancelAnimationFrame(this.animationId);
        }
        window.removeEventListener('resize', () => this.resize());
        window.removeEventListener('mousemove', (e) => this.handleMouseMove(e));
        window.removeEventListener('mouseleave', () => this.handleMouseOut());
    }
}

// Initialize particle background when DOM is loaded
let particleBackground;

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        particleBackground = new ParticleBackground();
    });
} else {
    particleBackground = new ParticleBackground();
}

// Cleanup on page unload
window.addEventListener('beforeunload', () => {
    if (particleBackground) {
        particleBackground.destroy();
    }
});
