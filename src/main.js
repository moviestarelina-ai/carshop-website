import * as THREE from 'three';
import './style.css';

const $ = (s, root=document) => root.querySelector(s);

// Mobile navigation
$('#menuToggle').addEventListener('click', () => $('#nav').classList.toggle('open'));
$('#nav').querySelectorAll('a').forEach(a => a.addEventListener('click', () => $('#nav').classList.remove('open')));

// Inventory filters
document.querySelectorAll('.filter').forEach(btn => btn.addEventListener('click', () => {
  document.querySelectorAll('.filter').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  const filter = btn.dataset.filter;
  document.querySelectorAll('.car-card').forEach(card => {
    card.hidden = filter !== 'All' && card.dataset.type !== filter;
  });
}));

// Inquiry demo: no data is sent anywhere.
$('#contactForm').addEventListener('submit', e => {
  e.preventDefault();
  $('#formStatus').textContent = 'Thanks! This demo form is ready to be connected to your email or CRM.';
  e.target.reset();
});
$('#year').textContent = new Date().getFullYear();

// Reveal-on-scroll
const observer = new IntersectionObserver(entries => entries.forEach(entry => {
  if (entry.isIntersecting) { entry.target.classList.add('visible'); observer.unobserve(entry.target); }
}), { threshold: 0.12 });
document.querySelectorAll('.reveal, .service-card, .car-card, .quote-grid blockquote').forEach(el => observer.observe(el));

// Procedural 3D concept car — no external model asset required.
const mount = $('#car3d');
if (mount) {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x07101d);
  scene.fog = new THREE.Fog(0x07101d, 8, 19);
  const camera = new THREE.PerspectiveCamera(36, mount.clientWidth / 390, 0.1, 100);
  camera.position.set(6.6, 3.2, 8.5);
  camera.lookAt(0, 0.65, 0);
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(mount.clientWidth, 390);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;
  mount.appendChild(renderer.domElement);

  scene.add(new THREE.HemisphereLight(0xb9dcff, 0x111827, 2.0));
  const key = new THREE.DirectionalLight(0xffffff, 3.2); key.position.set(4, 7, 5); key.castShadow = true; scene.add(key);
  const rim = new THREE.PointLight(0x08bfff, 28, 12); rim.position.set(-4, 2, -2); scene.add(rim);
  const blue = new THREE.PointLight(0x087dff, 20, 10); blue.position.set(3, 1, 4); scene.add(blue);

  const floor = new THREE.Mesh(new THREE.CircleGeometry(7, 80), new THREE.MeshStandardMaterial({ color: 0x0b1728, metalness: .6, roughness: .32 }));
  floor.rotation.x = -Math.PI/2; floor.position.y = -0.02; floor.receiveShadow = true; scene.add(floor);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(3.35, .025, 12, 120), new THREE.MeshBasicMaterial({ color: 0x00bfff }));
  ring.rotation.x = Math.PI/2; ring.position.y = .035; ring.scale.set(1.35, .7, 1); scene.add(ring);

  const car = new THREE.Group(); scene.add(car);
  const paint = new THREE.MeshPhysicalMaterial({ color: 0x101a2b, metalness: .82, roughness: .2, clearcoat: 1, clearcoatRoughness: .08 });
  const glass = new THREE.MeshPhysicalMaterial({ color: 0x071321, metalness: .45, roughness: .12, transparent: true, opacity: .88 });
  const trim = new THREE.MeshStandardMaterial({ color: 0x05080d, metalness: .7, roughness: .26 });
  const chrome = new THREE.MeshStandardMaterial({ color: 0x9db8d2, metalness: .95, roughness: .16 });
  const lightMat = new THREE.MeshBasicMaterial({ color: 0x28caff });
  const red = new THREE.MeshStandardMaterial({ color: 0xc31935, metalness: .45, roughness: .3 });

  function box(w,h,d,mat,x,y,z, bevel=0) {
    const geo = new THREE.BoxGeometry(w,h,d);
    const mesh = new THREE.Mesh(geo,mat); mesh.position.set(x,y,z); mesh.castShadow = true; mesh.receiveShadow = true; car.add(mesh); return mesh;
  }
  // Low, wide body and hood / rear deck
  box(4.5,.58,1.72,paint,0,.68,0);
  box(1.25,.25,1.68,paint,1.55,.88,0);
  box(1.05,.22,1.68,paint,-1.62,.88,0);
  // Cabin, sloped windshield and rear glass
  const cabin = new THREE.Mesh(new THREE.BoxGeometry(2.15,.72,1.43), glass); cabin.position.set(-.05,1.25,0); cabin.castShadow=true; car.add(cabin);
  const roof = new THREE.Mesh(new THREE.BoxGeometry(1.35,.13,1.42), paint); roof.position.set(-.08,1.66,0); roof.castShadow=true; car.add(roof);
  // Window pillars / lower side trim
  [-.95,.85].forEach(x => [-.72,.72].forEach(z => {
    const p = new THREE.Mesh(new THREE.BoxGeometry(.09,.68,.08), chrome); p.position.set(x,1.28,z); p.rotation.z = x < 0 ? -.16 : .16; car.add(p);
  }));
  box(3.7,.09,.06,chrome,0,.48,.88); box(3.7,.09,.06,chrome,0,.48,-.88);
  // Front grille, headlights and rear light bar
  box(.08,.38,.82,trim,2.27,.67,0);
  box(.1,.12,.58,chrome,2.32,.68,0);
  [-.58,.58].forEach(z => { const lamp=box(.08,.13,.43,lightMat,2.3,.91,z); lamp.rotation.x=.1; });
  box(.08,.1,1.18,red,-2.28,.79,0);
  // Wheels
  function wheel(x,z) {
    const tire = new THREE.Mesh(new THREE.CylinderGeometry(.48,.48,.28,40), trim);
    tire.rotation.x = Math.PI/2; tire.position.set(x,.49,z); tire.castShadow=true; car.add(tire);
    const rim = new THREE.Mesh(new THREE.CylinderGeometry(.29,.29,.295,32), chrome);
    rim.rotation.x=Math.PI/2; rim.position.copy(tire.position); car.add(rim);
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(.1,.1,.31,24), trim); hub.rotation.x=Math.PI/2; hub.position.copy(tire.position); car.add(hub);
    for(let i=0;i<5;i++){ const spoke=new THREE.Mesh(new THREE.BoxGeometry(.045,.48,.045), chrome); spoke.position.set(x,.49,z + (z>0?.16:-.16)); spoke.rotation.y=i*Math.PI/5; car.add(spoke); }
    const caliper = new THREE.Mesh(new THREE.BoxGeometry(.12,.28,.09), red); caliper.position.set(x+.22,.52,z); car.add(caliper);
  }
  wheel(1.45,.91); wheel(1.45,-.91); wheel(-1.48,.91); wheel(-1.48,-.91);
  // Mirrors and subtle details
  [-1,1].forEach(side => { const m=box(.32,.13,.18,paint,.45,1.18,side*.88); m.rotation.y=side*.16; });
  car.scale.set(1.05,1.05,1.05);
  car.rotation.y = -.38;

  let dragging=false, previousX=0, targetRotation=car.rotation.y;
  renderer.domElement.addEventListener('pointerdown', e => { dragging=true; previousX=e.clientX; renderer.domElement.setPointerCapture(e.pointerId); });
  renderer.domElement.addEventListener('pointermove', e => { if(!dragging) return; targetRotation += (e.clientX-previousX)*.009; previousX=e.clientX; });
  renderer.domElement.addEventListener('pointerup', () => dragging=false);
  renderer.domElement.addEventListener('pointercancel', () => dragging=false);
  $('#rotateLeft').addEventListener('click', () => targetRotation -= .55);
  $('#rotateRight').addEventListener('click', () => targetRotation += .55);

  const resize = () => {
    const w=mount.clientWidth; camera.aspect=w/390; camera.updateProjectionMatrix(); renderer.setSize(w,390);
  };
  window.addEventListener('resize', resize);
  const clock = new THREE.Clock();
  function animate() {
    requestAnimationFrame(animate);
    const t=clock.getElapsedTime();
    if(!dragging) targetRotation += .0008;
    car.rotation.y += (targetRotation-car.rotation.y)*.07;
    car.position.y = Math.sin(t*1.1)*.025;
    ring.material.opacity = .72 + Math.sin(t*2)*.18;
    renderer.render(scene,camera);
  }
  animate();
}
