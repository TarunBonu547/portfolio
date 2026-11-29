/* Interactive particle network background (reused from background.html) - full page */
(function () {
    'use strict';

    const canvas = document.querySelector('#particle-field');
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let width, height, particles = [], ripples = [], animationFrame = null;
    let pointer = { x: -1000, y: -1000, down: false };

    const colors = ['#8f9cf5', '#a7a0ed', '#7dc9d6', '#c0b6f3'];
    const spacing = 42;
    const attractionRadius = 190;
    const connectionRadius = 115;

    function resize() {
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        width = window.innerWidth;
        height = window.innerHeight;

        canvas.width = Math.max(1, width * dpr);
        canvas.height = Math.max(1, height * dpr);
        canvas.style.width = width + 'px';
        canvas.style.height = height + 'px';
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

        const count = Math.min(420, Math.floor((width * height) / 1900));
        particles = Array.from({ length: count }, () => {
            const x = Math.random() * width;
            const y = Math.random() * height;
            return {
                x, y,
                homeX: x,
                homeY: y,
                vx: 0,
                vy: 0,
                size: 1 + Math.random() * 1.5,
                color: colors[Math.floor(Math.random() * colors.length)]
            };
        });
    }

    function addRipple(x, y) {
        ripples.push({ x, y, radius: 0, alpha: 0.65 });
    }

    function updateParticles() {
        for (const p of particles) {
            const dx = pointer.x - p.x;
            const dy = pointer.y - p.y;
            const distance = Math.hypot(dx, dy) || 1;

            if (distance < attractionRadius) {
                const force = (1 - distance / attractionRadius) * 0.16;

                if (pointer.down) {
                    p.vx += (dx / distance) * force * 1.8;
                    p.vy += (dy / distance) * force * 1.8;
                } else {
                    p.vx += (dx / distance) * force * 0.55;
                    p.vy += (dy / distance) * force * 0.55;
                }
            }

            p.vx += (p.homeX - p.x) * 0.003;
            p.vy += (p.homeY - p.y) * 0.003;

            p.vx *= 0.94;
            p.vy *= 0.94;
            p.x += p.vx;
            p.y += p.vy;
        }
    }

    function drawConnections() {
        for (let i = 0; i < particles.length; i++) {
            const a = particles[i];
            for (let j = i + 1; j < particles.length; j++) {
                const b = particles[j];
                const dx = a.x - b.x;
                const dy = a.y - b.y;
                const distance = Math.hypot(dx, dy);

                if (distance < connectionRadius) {
                    const alpha = (1 - distance / connectionRadius) * 0.22;
                    ctx.strokeStyle = 'rgba(125, 139, 224, ' + alpha + ')';
                    ctx.lineWidth = 0.7;
                    ctx.beginPath();
                    ctx.moveTo(a.x, a.y);
                    ctx.lineTo(b.x, b.y);
                    ctx.stroke();
                }
            }
        }
    }

    function drawRipples() {
        ripples = ripples.filter(function (ripple) { return ripple.alpha > 0.01; });

        for (const ripple of ripples) {
            ripple.radius += 3.2;
            ripple.alpha *= 0.965;

            ctx.beginPath();
            ctx.arc(ripple.x, ripple.y, ripple.radius, 0, Math.PI * 2);
            ctx.strokeStyle = 'rgba(139, 132, 232, ' + ripple.alpha + ')';
            ctx.lineWidth = 1.4;
            ctx.stroke();

            for (const p of particles) {
                const dx = p.x - ripple.x;
                const dy = p.y - ripple.y;
                const distance = Math.hypot(dx, dy) || 1;

                if (Math.abs(distance - ripple.radius) < 12) {
                    p.vx += (dx / distance) * 0.45;
                    p.vy += (dy / distance) * 0.45;
                }
            }
        }
    }

    function draw() {
        ctx.clearRect(0, 0, width, height);

        updateParticles();
        drawConnections();
        drawRipples();

        for (const p of particles) {
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
            ctx.fillStyle = p.color;
            ctx.fill();
        }

        if (!reduceMotion) {
            animationFrame = requestAnimationFrame(draw);
        }
    }

    function start() {
        resize();
        if (!reduceMotion) {
            draw();
        }
    }

    window.addEventListener('resize', resize);

    window.addEventListener('pointermove', function (event) {
        pointer.x = event.clientX;
        pointer.y = event.clientY;
    });

    window.addEventListener('pointerdown', function (event) {
        pointer.down = true;
        pointer.x = event.clientX;
        pointer.y = event.clientY;
        addRipple(pointer.x, pointer.y);
    });

    window.addEventListener('pointerup', function () {
        pointer.down = false;
    });

    window.addEventListener('pointerleave', function () {
        pointer.down = false;
        pointer.x = -1000;
        pointer.y = -1000;
    });

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', start);
    } else {
        start();
    }
})();
