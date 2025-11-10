function setup() {
  createCanvas(windowWidth, windowHeight);
}

function draw() {

}
let colors = {
            // purple for the main wheel lines/points
            primary: '#CA8BFF', 
            // Soft Yellow/Cream - not used intensely, but reserved
            accent1: '#FDFD96', 
            // Muted Green - Background
            background: '#000000', 
            // Darker Muted Red - for vibrancy or variation
  //#CA8BFF, #9266B6
            accent2: '#9266B6' 
        };
        
        // Time offset for 3D Perlin Noise, creates motion
        let zOff = 0; 
        
        // array to store positions for the flowing trail effect
        let particles = [];
        const numParticles = 80;

        function setup() {
            createCanvas(windowWidth, windowHeight);
            angleMode(DEGREES);
            background(colors.background);
            
            // Initialize particles for the flowing trail effect
            for (let i = 0; i < numParticles; i++) {
                particles.push(new Particle(i));
            }
        }

        function draw() {
            // 1. Muted Background: Use a light transparent overlay to create a trailing/fading effect
            // The alpha value (5) controls the length of the trails. Lower = longer trail.
            fill(red(colors.background), green(colors.background), blue(colors.background), 5); 
            rect(0, 0, width, height);

            translate(width / 2, height / 2); // Move origin to center

            // Loop through all particles
            for (let particle of particles) {
                particle.update();
                particle.show();
            }

            zOff += 0.005; // Increment time for smooth 3D noise change
        }

        // Particle Class for the Perlin Wheel Effect
        class Particle {
            constructor(id) {
                // Initialize particle position randomly within the center circle
                this.pos = p5.Vector.random2D().mult(random(width / 4)); 
                this.vel = createVector(0, 0);
                this.acc = createVector(0, 0);
                this.maxspeed = 2;
                this.id = id;
            }

            update() {
                // The particle's movement is determined by Perlin Noise
                
                // Calculate noise input coordinates:
                // xOff, yOff: based on position, scaled down for smoother noise gradient
                let xOff = this.pos.x * 0.005;
                let yOff = this.pos.y * 0.005;
                
                // Get the noise value (using 3D noise with zOff for animation)
                let angle = noise(xOff, yOff, zOff) * 360 * 3; 

                // Convert the noise angle to a direction vector
                let force = p5.Vector.fromAngle(angle);

                this.acc.add(force.setMag(0.1)); // Apply a subtle force

                this.vel.add(this.acc);
                this.vel.limit(this.maxspeed);
                this.pos.add(this.vel);
                this.acc.mult(0); // Reset acceleration

                this.checkEdges();
            }
            
            checkEdges() {
                // Simple edge wrapping logic
                if (this.pos.x > width / 2) this.pos.x = -width / 2;
                if (this.pos.x < -width / 2) this.pos.x = width / 2;
                if (this.pos.y > height / 2) this.pos.y = -height / 2;
                if (this.pos.y < -height / 2) this.pos.y = height / 2;
            }

            show() {
                // Map the noise value to color for variation
                let colorBase = noise(this.pos.x * 0.01, this.pos.y * 0.01, zOff * 0.5);
                
                // Interpolate between the primary color (blue) and the accent color (red)
                let r = lerp(red(colors.primary), red(colors.accent2), colorBase);
                let g = lerp(green(colors.primary), green(colors.accent2), colorBase);
                let b = lerp(blue(colors.primary), blue(colors.accent2), colorBase);
                
                // Map noise value to point size for another layer of organic change
                let pointSize = map(colorBase, 0, 1, 1, 3);

                noStroke();
                fill(r, g, b, 150); // Use 150 alpha for softer trails
                ellipse(this.pos.x, this.pos.y, pointSize);
            }
        }