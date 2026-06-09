// ==========================================
// Three.js Scene Setup (Cinematic Background)
// ==========================================
const canvas = document.querySelector('#webgl-canvas');
const scene = new THREE.Scene();

// Camera setup
const sizes = { width: window.innerWidth, height: window.innerHeight };
const camera = new THREE.PerspectiveCamera(45, sizes.width / sizes.height, 0.1, 100);
camera.position.z = 10;
scene.add(camera);

// Renderer
const renderer = new THREE.WebGLRenderer({ canvas: canvas, alpha: true, antialias: true });
renderer.setSize(sizes.width, sizes.height);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

// --- 3D Objects: Abstract Arc Reactor Core ---
const coreGroup = new THREE.Group();
scene.add(coreGroup);

// The Core
const coreGeometry = new THREE.IcosahedronGeometry(1, 0);
const coreMaterial = new THREE.MeshStandardMaterial({
    color: 0xff3333,
    emissive: 0xff3333,
    emissiveIntensity: 0.5,
    wireframe: true,
});
const coreMesh = new THREE.Mesh(coreGeometry, coreMaterial);
coreGroup.add(coreMesh);

// Inner Ring
const ringGeometry1 = new THREE.TorusGeometry(1.5, 0.05, 16, 100);
const ringMaterial = new THREE.MeshStandardMaterial({ 
    color: 0x00f3ff, 
    emissive: 0x00f3ff, 
    emissiveIntensity: 0.8 
});
const ring1 = new THREE.Mesh(ringGeometry1, ringMaterial);
coreGroup.add(ring1);

// Outer Ring
const ringGeometry2 = new THREE.TorusGeometry(2.2, 0.02, 16, 100);
const ringMaterial2 = new THREE.MeshStandardMaterial({
    color: 0xe6b31e,
    emissive: 0xe6b31e,
    emissiveIntensity: 0.5,
    wireframe: true
});
const ring2 = new THREE.Mesh(ringGeometry2, ringMaterial2);
ring2.rotation.x = Math.PI / 2;
coreGroup.add(ring2);

// Position the core to the right on desktop, center on mobile
let coreTargetX = window.innerWidth > 768 ? 3 : 0;
coreGroup.position.set(coreTargetX, 0, 0);

// --- Particles (Sparks) ---
const particlesGeometry = new THREE.BufferGeometry();
const particlesCount = 500;
const posArray = new Float32Array(particlesCount * 3);

for(let i = 0; i < particlesCount * 3; i++) {
    // Spread particles over a large area
    posArray[i] = (Math.random() - 0.5) * 15;
}
particlesGeometry.setAttribute('position', new THREE.BufferAttribute(posArray, 3));
const particlesMaterial = new THREE.PointsMaterial({
    size: 0.02,
    color: 0xff3333,
    transparent: true,
    opacity: 0.8,
    blending: THREE.AdditiveBlending
});
const particlesMesh = new THREE.Points(particlesGeometry, particlesMaterial);
scene.add(particlesMesh);

// --- Lighting ---
const ambientLight = new THREE.AmbientLight(0xffffff, 0.2);
scene.add(ambientLight);
const pointLight = new THREE.PointLight(0xff3333, 2, 10);
pointLight.position.set(0, 0, 0);
coreGroup.add(pointLight); // light from the core

// ==========================================
// Animation & Interaction
// ==========================================

// Mouse tracking for parallax
let mouseX = 0;
let mouseY = 0;
let targetX = 0;
let targetY = 0;

const windowHalfX = window.innerWidth / 2;
const windowHalfY = window.innerHeight / 2;

document.addEventListener('mousemove', (event) => {
    mouseX = (event.clientX - windowHalfX);
    mouseY = (event.clientY - windowHalfY);
});

// Resize handler
window.addEventListener('resize', () => {
    sizes.width = window.innerWidth;
    sizes.height = window.innerHeight;
    camera.aspect = sizes.width / sizes.height;
    camera.updateProjectionMatrix();
    renderer.setSize(sizes.width, sizes.height);
    
    // Adjust core position on resize
    coreTargetX = window.innerWidth > 768 ? 3 : 0;
});

// Main animation loop
const clock = new THREE.Clock();

function animate() {
    const elapsedTime = clock.getElapsedTime();

    // Rotate reactor parts
    coreMesh.rotation.y = elapsedTime * 0.2;
    coreMesh.rotation.x = elapsedTime * 0.1;
    ring1.rotation.z = -elapsedTime * 0.5;
    ring2.rotation.y = elapsedTime * 0.3;
    ring2.rotation.x = Math.sin(elapsedTime * 0.5) * 0.2;

    // Particle floating effect
    particlesMesh.position.y = (elapsedTime * 0.1) % 15;
    particlesMesh.rotation.y = elapsedTime * 0.05;

    // Mouse Parallax for Core (Smooth following)
    targetX = mouseX * 0.001;
    targetY = mouseY * 0.001;
    
    coreGroup.rotation.y += 0.05 * (targetX - coreGroup.rotation.y);
    coreGroup.rotation.x += 0.05 * (targetY - coreGroup.rotation.x);
    
    // Smooth lerp to target X position
    coreGroup.position.x += (coreTargetX - coreGroup.position.x) * 0.05;

    // Background Image Mouse Parallax Effect
    const bg = document.getElementById('parallax-bg');
    if(bg) {
        const maxMoveX = 30; 
        const maxMoveY = 30;
        const moveX = -(mouseX / window.innerWidth) * maxMoveX;
        const moveY = -(mouseY / window.innerHeight) * maxMoveY;
        
        bg.style.transform = `translate3d(${moveX}px, ${moveY}px, 0) scale(1.05)`;
    }

    renderer.render(scene, camera);
    requestAnimationFrame(animate);
}
animate();

// ==========================================
// GSAP & ScrollTrigger Initialization
// ==========================================

gsap.registerPlugin(ScrollTrigger);

// 1. Loading Screen Animation
window.addEventListener('load', () => {
    // Hide loader
    gsap.to('#loader', {
        opacity: 0,
        duration: 1,
        delay: 1.5,
        onComplete: () => {
            document.getElementById('loader').style.display = 'none';
        }
    });

    // Animate Hero Content Init
    gsap.from('.hero .subtitle', { y: 20, opacity: 0, duration: 1, delay: 2 });
    gsap.from('.hero .title', { y: 30, opacity: 0, duration: 1, delay: 2.2 });
    gsap.from('.hero .role', { y: 20, opacity: 0, duration: 1, delay: 2.4 });
    gsap.from('.hero .desc', { y: 20, opacity: 0, duration: 1, delay: 2.6 });
    gsap.from('.hero .primary-btn', { scale: 0.8, opacity: 0, duration: 0.5, delay: 2.8, ease: "back.out(1.7)" });
    
    // Core Entrance Animation
    gsap.from(coreGroup.position, {
        z: -10,
        duration: 2.5,
        delay: 1.5,
        ease: "power3.out"
    });
    
    gsap.from(coreGroup.scale, {
        x: 0, y: 0, z: 0,
        duration: 2.5,
        delay: 1.5,
        ease: "elastic.out(1, 0.5)"
    });
});

// 2. Scroll Triggered 3D Animations
// When scrolling past hero, rotate the core to center
ScrollTrigger.create({
    trigger: "#about",
    start: "top bottom",
    end: "top top",
    scrub: 1,
    onUpdate: (self) => {
        // Move core to center and push back slightly on scroll
        if(window.innerWidth > 768) {
            coreTargetX = 3 - (self.progress * 3); // From right (3) to center (0)
        }
        coreGroup.position.z = - (self.progress * 5); // Push back
        coreMaterial.wireframe = self.progress > 0.5; // Toggle wireframe mid-scroll
    }
});

// Scale up core in Skills section
ScrollTrigger.create({
    trigger: "#skills",
    start: "top center",
    end: "bottom center",
    scrub: 1,
    onUpdate: (self) => {
        const targetScale = 1 + self.progress;
        coreGroup.scale.set(targetScale, targetScale, targetScale);
        particlesMaterial.color.setHex(0x00f3ff); // Change particle color to cyan
    },
    onLeaveBack: () => {
        particlesMaterial.color.setHex(0xff3333);
        coreGroup.scale.set(1, 1, 1);
    }
});

// 3. Scroll Triggered UI Animations
gsap.utils.toArray('.glass-panel').forEach(panel => {
    gsap.from(panel, {
        y: 50,
        opacity: 0,
        duration: 1,
        scrollTrigger: {
            trigger: panel,
            start: "top 85%", // when top of panel hits 85% of viewport
            toggleActions: "play none none reverse"
        }
    });
});

// Staggered Skills Items
gsap.from('.skill-card', {
    y: 30,
    opacity: 0,
    duration: 0.8,
    stagger: 0.1,
    scrollTrigger: {
        trigger: ".skills-grid",
        start: "top 80%"
    }
});

// Mobile menu toggle
const menuToggle = document.querySelector('.menu-toggle');
const navLinks = document.querySelector('.nav-links');
if(menuToggle) {
    menuToggle.addEventListener('click', () => {
        // basic toggle for mobile (requires additional css for full functionality, just a stub for now)
        navLinks.style.display = navLinks.style.display === 'flex' ? 'none' : 'flex';
        navLinks.style.flexDirection = 'column';
        navLinks.style.position = 'absolute';
        navLinks.style.top = '60px';
        navLinks.style.right = '5%';
        navLinks.style.background = 'rgba(7,7,10,0.9)';
        navLinks.style.padding = '20px';
        navLinks.style.borderRadius = '10px';
    });
}
