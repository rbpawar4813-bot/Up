import { createIcons, icons } from 'lucide';
import * as THREE from 'three';

// Initialize Lucide icons
createIcons({ icons });

// --- 3D BACKGROUND IMPLEMENTATION (Updated Blue Theme) ---
function initThreeBackground() {
  // Create container
  const container = document.createElement('div');
  container.id = 'three-bg';
  document.body.prepend(container);

  // Scene setup
  const scene = new THREE.Scene();
  // Add a subtle fog to blend the globe into the background (Deep Slate)
  scene.fog = new THREE.FogExp2(0x020617, 0.002);

  const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
  // Position camera to view the globe from a nice angle
  camera.position.z = 30;

  const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(window.devicePixelRatio);
  container.appendChild(renderer.domElement);

  // --- GLOBE CREATION ---
  
  // 1. The Main Particle Sphere (The "Hologram")
  const geometry = new THREE.IcosahedronGeometry(15, 3); // Detailed sphere
  const count = geometry.attributes.position.count;
  
  // Create a custom buffer geometry for particles
  const particlesGeometry = new THREE.BufferGeometry();
  const particlePositions = [];
  
  // Extract positions from the icosahedron
  for(let i = 0; i < count; i++) {
    const x = geometry.attributes.position.getX(i);
    const y = geometry.attributes.position.getY(i);
    const z = geometry.attributes.position.getZ(i);
    particlePositions.push(x, y, z);
  }
  
  particlesGeometry.setAttribute('position', new THREE.Float32BufferAttribute(particlePositions, 3));

  // Material for the dots (Blue Neon)
  const particlesMaterial = new THREE.PointsMaterial({
    color: 0x3b82f6, // Neon Blue
    size: 0.15,
    transparent: true,
    opacity: 0.8,
    blending: THREE.AdditiveBlending
  });

  const particleSphere = new THREE.Points(particlesGeometry, particlesMaterial);
  scene.add(particleSphere);

  // 2. The Wireframe Overlay (The "Structure")
  const wireframeGeometry = new THREE.WireframeGeometry(new THREE.IcosahedronGeometry(15.1, 1));
  const wireframeMaterial = new THREE.LineBasicMaterial({
    color: 0x60a5fa, // Light Blue
    transparent: true,
    opacity: 0.1
  });
  const wireframeSphere = new THREE.LineSegments(wireframeGeometry, wireframeMaterial);
  scene.add(wireframeSphere);

  // 3. Inner Core Glow (The "Energy")
  const coreGeometry = new THREE.SphereGeometry(14, 32, 32);
  const coreMaterial = new THREE.MeshBasicMaterial({
    color: 0x000000,
    transparent: true,
    opacity: 0.9 // Blocks stars behind it
  });
  const coreSphere = new THREE.Mesh(coreGeometry, coreMaterial);
  scene.add(coreSphere);

  // 4. Ambient Stars/Particles in background
  const starsGeometry = new THREE.BufferGeometry();
  const starsCount = 1000;
  const starsPos = [];
  for(let i=0; i<starsCount; i++) {
    const x = (Math.random() - 0.5) * 200;
    const y = (Math.random() - 0.5) * 200;
    const z = (Math.random() - 0.5) * 200;
    starsPos.push(x, y, z);
  }
  starsGeometry.setAttribute('position', new THREE.Float32BufferAttribute(starsPos, 3));
  const starsMaterial = new THREE.PointsMaterial({
    color: 0xffffff,
    size: 0.1,
    transparent: true,
    opacity: 0.4
  });
  const stars = new THREE.Points(starsGeometry, starsMaterial);
  scene.add(stars);

  // Positioning
  // Move globe to the right side like in the reference image
  // But on mobile, keep it centered or push back
  if (window.innerWidth > 992) {
      particleSphere.position.x = 10;
      wireframeSphere.position.x = 10;
      coreSphere.position.x = 10;
  }

  // Animation Loop
  function animate() {
    requestAnimationFrame(animate);

    // Rotate Globe
    particleSphere.rotation.y += 0.001;
    wireframeSphere.rotation.y += 0.001;
    wireframeSphere.rotation.x += 0.0005;
    
    // Rotate Stars slowly
    stars.rotation.y -= 0.0002;

    renderer.render(scene, camera);
  }

  animate();

  // Handle Resize
  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
    
    // Adjust position based on screen size
    if (window.innerWidth > 992) {
        particleSphere.position.x = 10;
        wireframeSphere.position.x = 10;
        coreSphere.position.x = 10;
    } else {
        particleSphere.position.x = 0;
        wireframeSphere.position.x = 0;
        coreSphere.position.x = 0;
    }
  });
}

// Initialize 3D Background
initThreeBackground();


// --- STANDARD UI LOGIC ---

// Mobile Menu Toggle
const menuToggle = document.getElementById('menuToggle');
const navLinks = document.getElementById('navLinks');

if (menuToggle && navLinks) {
  menuToggle.addEventListener('click', () => {
    navLinks.classList.toggle('active');
  });
}

// Navbar Scroll Effect
const navbar = document.querySelector('.navbar');
window.addEventListener('scroll', () => {
  if (window.scrollY > 50) {
    navbar.style.background = 'rgba(2, 6, 23, 0.95)';
    navbar.style.boxShadow = '0 4px 20px rgba(59, 130, 246, 0.2)';
  } else {
    navbar.style.background = 'rgba(2, 6, 23, 0.7)';
    navbar.style.boxShadow = 'none';
  }
});

// Active Link Highlighting
const currentPath = window.location.pathname;
const navItems = document.querySelectorAll('.nav-link');

navItems.forEach(link => {
  const linkPath = link.getAttribute('href');
  if (currentPath === linkPath || (currentPath === '/' && linkPath === '/index.html') || (currentPath === '/index.html' && linkPath === '/')) {
    link.classList.add('active');
  } else if (currentPath.endsWith(linkPath) && linkPath !== '/') {
      link.classList.add('active');
  }
});

// --- SCROLL REVEAL ANIMATIONS ---
const revealElements = document.querySelectorAll('.reveal');
const revealObserver = new IntersectionObserver((entries, observer) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('active');
      
      // Progress Bar Animation
      if (entry.target.classList.contains('progress')) {
        const width = entry.target.getAttribute('style')?.match(/width:\s*(\d+)%/)?.[1];
        if(width) {
            entry.target.style.width = '0%';
            setTimeout(() => {
            entry.target.style.width = width + '%';
            }, 100);
        }
      }
      observer.unobserve(entry.target);
    }
  });
}, {
  root: null,
  threshold: 0.1,
  rootMargin: "0px 0px -50px 0px"
});

revealElements.forEach(el => revealObserver.observe(el));

// Re-trigger progress bars if nested inside other reveal elements
const progressBars = document.querySelectorAll('.progress');
progressBars.forEach(bar => {
    revealObserver.observe(bar);
});
