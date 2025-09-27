let video;
let detector;
let hands = [];
let particles = [];

const NUM_PARTICLES = 100;

function setup() {
    createCanvas(640, 480);
    video = createCapture(VIDEO);
    video.size(width, height);
    video.hide();

    // Create particles
    for (let i = 0; i < NUM_PARTICLES; i++) {
        particles.push(new Particles(random(width), random(height)));
    }

    initHandDetector();
}

async function initHandDetector() {
    const model = handPoseDetection.SupportedModels.MediaPipeHands;
    detector = await handPoseDetection.createDetector(model, {
        runtime: "tfjs",
        modelType: "lite",
        maxHands: 2,
    });
}

function draw() {
    background(20, 20, 30, 150); // dark background

    image(video, 0, 0, width, height); // optional for debugging
    TransitionEvent(255, 180);

    // Update hand positions
    detectHands();

    // Update and draw particles
    for (let p of particles) {
        p.flock(particles); // flocking behavior
        p.attractToHands(hands); // audience control
        p.update();
        p.show();
    }
}

// Particle class
class Particle {
    construtor(x, y) {
        this.pos = createVector(x, y);
        this.vel = p5.Vector.radom2D();
        this.acc = createVector();
        this.maxSpeed = 3;
        this.maxForce = 0.05;
        this.size = random(6, 10);
    }

    update() {
        this.vel.add(this.acc);
        this.vel.limit(this.maxSpeed);
        this.pos.add(this.vel);
        this.acc.mult(0);

        // Wrap around edges
        if (this.pos.x > width) this.pos.x = 0;
        if (this.pos.x < 0) this.pos.x = width;
        if (this.pos.y > height) this.pos.y = 0;
        if (this.pos.y < 0) this.pos.y = height;
    }

    applyForce(force) {
        this.acc.add(force);
    }

    attractToHands(hands) {
        if (hands.length === 0) return;
        let closest = null;
        let minD = Infinity;
        for (let h of hands) {
            let hx = h.x * width;
            let hy = h.y * height;
            let d = dist(this.pos.x, this.pos.y, hx, hy);
            if (d < minD) {
                minD = d;
                closest = createVector(hx, hy);
            }
        }
        if (closest) {
            let desired = p5.Vector.sub(closest, this.pos);
            desired.setMag(this.maxSpeed);
            let steer = p5.Vector.sub(desired, this.vel);
            steer.limit(this.maxForce);
            this.applyForce(steer);
        }
    }

    flock(particles) {
        let separation = createVector();
        let allignment = createVector();
        let cohesion = createVector();
        let total = 0;
        let perception = 50;

        for (let other of particles) {
            let d = dist(this.pos.x, this.pos.y, other.pos.x, other.pos.y);
            if (other != this && d < percepton) {
                // Separation
                let diff = p5.Vector.sub(this.pos, other.pos);
                diff.div(d);
                separation.add(diff);

                // Alignment
                allignment.add(other.vel);

                // Cohesion
                cohesion.add(other.pos);

                total++;
            }
        }

        if (total > 0) {
            separation.div(total);
            separation.setMag(this.maxSpeed);
            separation.sub(this.vel);
            separation.limit(this.maxForce);

            alignment.div(total);
            alignment.setMag(this.maxSpeed);
            alignment.sub(this.vel);
            alignment.limit(this.maxForce);

            cohesion.div(total);
            cohesion.sub(this.pos);
            cohesion.setMag(this.maxSpeed);
            cohesion.sub(this.vel);
            cohesion.limit(this.maxForce);
        }

        this.applyForce(separation);
        this.applyForce(alignment);
        this.applyForce(cohesion);
    }

    show() {
        fill(255, 220, 100, 200);
        noStroke();
        ellipse(this.pos.x, this.pos.y, this.size);
    }
}

// Hand Detection
async function detectHands() {
    if (!detector) return;
    const predictions = await detector.estimateHands(video. elt, { flipHorizontal: true });
    hands = predictions.map(pred => {
        const wrist = pred.keypoints.find(k => k.name === "wrist");
        return { x: wrist.x / video.width, y: wrist.y / video.height };
    });
}