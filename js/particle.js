export class Particle {
    constructor(w, h) {
        this.x = Math.random() * w;
        this.y = Math.random() * h;
        this.tx = this.x; // Target X
        this.ty = this.y; // Target Y
        this.vx = 0;
        this.vy = 0;
        this.color = `rgba(255, 255, 255, ${Math.random() * 0.5 + 0.5})`;
        this.size = Math.random() * 2 + 1;
        this.speed = Math.random() * 0.05 + 0.02; // Easing factor
        this.w = w;
        this.h = h;
    }

    update() {
        // Simple easing
        const dx = this.tx - this.x;
        const dy = this.ty - this.y;
        
        this.x += dx * this.speed;
        this.y += dy * this.speed;
        
        // Add some drift/noise if close to target
        if (Math.abs(dx) < 1 && Math.abs(dy) < 1) {
            this.x += (Math.random() - 0.5) * 0.5;
            this.y += (Math.random() - 0.5) * 0.5;
        }
    }

    draw(ctx) {
        ctx.fillStyle = this.color;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fill();
    }
}

export class ParticleSystem {
    constructor(canvas, count = 1500) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d');
        this.width = canvas.width;
        this.height = canvas.height;
        this.particles = [];
        this.count = count;
        this.currentShape = 'GALAXY';
        
        // Initialize particles
        for (let i = 0; i < this.count; i++) {
            this.particles.push(new Particle(this.width, this.height));
        }
        
        this.setGalaxyTargets();
    }

    resize(w, h) {
        this.width = w;
        this.height = h;
        // Re-calculate targets for current shape
        this.setShape(this.currentShape);
    }

    setShape(shape, text = '') {
        this.currentShape = shape;
        switch (shape) {
            case 'GALAXY':
                this.setGalaxyTargets();
                break;
            case 'HEART':
                this.setHeartTargets();
                break;
            case 'TEXT':
                this.setTextTargets(text);
                break;
        }
    }

    setGalaxyTargets() {
        const centerX = this.width / 2;
        const centerY = this.height / 2;
        
        this.particles.forEach((p, i) => {
            // Spiral / Galaxy distribution
            const angle = i * 0.1;
            const radius = i * 0.3 + Math.random() * 20; // Spread out
            // Add some randomness to make it look like a cloud
            const spread = (Math.random() - 0.5) * 100;
            
            // Normalize i to scatter them widely
            const r = (i / this.count) * Math.min(this.width, this.height) * 0.8;
            const theta = i * 0.05 + Math.random();
            
            p.tx = centerX + Math.cos(theta) * r + spread;
            p.ty = centerY + Math.sin(theta) * r + spread;
            
            // Randomize speed for organic feel
            p.speed = Math.random() * 0.03 + 0.01;
            p.color = `hsla(${200 + Math.random() * 60}, 80%, 80%, ${Math.random() * 0.5 + 0.5})`;
        });
    }

    setHeartTargets() {
        const centerX = this.width / 2;
        const centerY = this.height / 2;
        const scale = Math.min(this.width, this.height) / 35; // Scale based on screen size

        this.particles.forEach((p, i) => {
            // Parametric heart equation
            // x = 16 sin^3(t)
            // y = 13 cos(t) - 5 cos(2t) - 2 cos(3t) - cos(4t)
            // t goes from 0 to 2PI
            
            const t = Math.random() * Math.PI * 2;
            
            // Add internal volume (random radius scaling)
            // Use sqrt(random) for uniform distribution in circle, though heart is different
            // Let's just fill the boundary or scatter near it
            const fill = Math.sqrt(Math.random()); 
            
            let hx = 16 * Math.pow(Math.sin(t), 3);
            let hy = -(13 * Math.cos(t) - 5 * Math.cos(2*t) - 2 * Math.cos(3*t) - Math.cos(4*t)); // Flip Y
            
            // Distribute some inside
            hx *= fill;
            hy *= fill;

            p.tx = centerX + hx * scale;
            p.ty = centerY + hy * scale;
            
            p.speed = Math.random() * 0.05 + 0.02; // Faster aggregation
            p.color = `hsla(${330 + Math.random() * 40}, 90%, 70%, ${Math.random() * 0.6 + 0.4})`; // Pink/Red
        });
    }

    setTextTargets(text) {
        // 1. Create offscreen canvas
        const offCanvas = document.createElement('canvas');
        offCanvas.width = this.width;
        offCanvas.height = this.height;
        const offCtx = offCanvas.getContext('2d');

        // 2. Draw text
        offCtx.fillStyle = 'white';
        const fontSize = Math.min(this.width, this.height) / 8; // Dynamic font size
        offCtx.font = `bold ${fontSize}px sans-serif`;
        offCtx.textAlign = 'center';
        offCtx.textBaseline = 'middle';
        
        // Handle multi-line if needed, or simple centering
        const centerX = this.width / 2;
        const centerY = this.height / 2;
        
        // Split text by comma for multi-line support (for the "早安，午安，晚安" case)
        const lines = text.split(/[，,]/);
        const lineHeight = fontSize * 1.2;
        const startY = centerY - ((lines.length - 1) * lineHeight) / 2;

        lines.forEach((line, index) => {
            offCtx.fillText(line.trim(), centerX, startY + index * lineHeight);
        });

        // 3. Scan pixel data
        const imageData = offCtx.getImageData(0, 0, this.width, this.height).data;
        const coords = [];
        
        // Step size to reduce processing
        const gap = 4; 
        for (let y = 0; y < this.height; y += gap) {
            for (let x = 0; x < this.width; x += gap) {
                const alpha = imageData[(y * this.width + x) * 4 + 3];
                if (alpha > 128) {
                    coords.push({x, y});
                }
            }
        }

        // 4. Assign targets
        if (coords.length === 0) return; // Should not happen if text is drawn

        // Shuffle coords to avoid ordered filling
        for (let i = coords.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [coords[i], coords[j]] = [coords[j], coords[i]];
        }

        this.particles.forEach((p, i) => {
            if (i < coords.length) {
                p.tx = coords[i].x;
                p.ty = coords[i].y;
                p.color = `hsla(${40 + Math.random() * 40}, 90%, 70%, 0.9)`; // Gold/Yellow
            } else {
                // Excess particles float around the text
                const randomPoint = coords[Math.floor(Math.random() * coords.length)];
                p.tx = randomPoint.x + (Math.random() - 0.5) * 50;
                p.ty = randomPoint.y + (Math.random() - 0.5) * 50;
                p.color = `rgba(255, 255, 255, 0.2)`;
            }
            p.speed = Math.random() * 0.05 + 0.03;
        });
    }

    update() {
        this.particles.forEach(p => p.update());
    }

    draw() {
        // this.ctx.clearRect(0, 0, this.width, this.height); 
        // Use fade effect for trails
        this.ctx.fillStyle = 'rgba(0, 0, 0, 0.1)';
        this.ctx.fillRect(0, 0, this.width, this.height);
        
        // Lighter composite operation for glowing effect
        this.ctx.globalCompositeOperation = 'lighter';
        this.particles.forEach(p => p.draw(this.ctx));
        this.ctx.globalCompositeOperation = 'source-over';
    }
}
