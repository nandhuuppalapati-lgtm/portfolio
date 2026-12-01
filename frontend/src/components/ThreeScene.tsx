import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export function ThreeScene() {
  const mountRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x030712, 0.032);

    const camera = new THREE.PerspectiveCamera(
      50,
      window.innerWidth / window.innerHeight,
      0.1,
      100
    );
    camera.position.set(0, 0, 12);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setClearColor(0x030712, 1);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.25;
    container.appendChild(renderer.domElement);

    // Rich Three-Point Studio + Rim Lighting
    const hemiLight = new THREE.HemisphereLight(0x38bdf8, 0x3b0764, 1.1);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xe0f2fe, 2.4);
    keyLight.position.set(6, 8, 8);
    scene.add(keyLight);

    const cyanLight = new THREE.PointLight(0x22d3ee, 85, 32);
    cyanLight.position.set(5, 4, 6);
    scene.add(cyanLight);

    const violetLight = new THREE.PointLight(0xa855f7, 85, 32);
    violetLight.position.set(-5, -4, 6);
    scene.add(violetLight);

    const rimLight = new THREE.PointLight(0xf472b6, 50, 26);
    rimLight.position.set(4, -5, -3);
    scene.add(rimLight);

    // Hero 3D Sculpture Group
    const isMobile = window.innerWidth < 1024;
    const sculptureGroup = new THREE.Group();
    sculptureGroup.position.set(isMobile ? 0 : 3.85, isMobile ? 1.5 : 0.15, isMobile ? -3.5 : 0);
    sculptureGroup.scale.setScalar(isMobile ? 0.68 : 1.15);
    scene.add(sculptureGroup);

    // Glossy Iridescent TorusKnot Core
    const knotGeo = new THREE.TorusKnotGeometry(1.32, 0.38, 200, 36);
    const knotMat = new THREE.MeshPhysicalMaterial({
      color: 0x1e293b,
      emissive: 0x0e7490,
      emissiveIntensity: 0.35,
      metalness: 0.75,
      roughness: 0.14,
      clearcoat: 1.0,
      clearcoatRoughness: 0.08,
      iridescence: 0.9,
      iridescenceIOR: 1.45,
    });
    const knotMesh = new THREE.Mesh(knotGeo, knotMat);
    sculptureGroup.add(knotMesh);

    // Glowing Cyan Wireframe Shell on TorusKnot
    const knotWireGeo = new THREE.TorusKnotGeometry(1.34, 0.39, 90, 16);
    const knotWireMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      wireframe: true,
      transparent: true,
      opacity: 0.18,
    });
    const knotWireMesh = new THREE.Mesh(knotWireGeo, knotWireMat);
    sculptureGroup.add(knotWireMesh);

    // Wireframe Icosahedron Cage
    const cageGeo = new THREE.IcosahedronGeometry(2.55, 1);
    const cageMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      wireframe: true,
      transparent: true,
      opacity: 0.25,
    });
    const cageMesh = new THREE.Mesh(cageGeo, cageMat);
    sculptureGroup.add(cageMesh);

    // Dual Orbital Rings
    const ring1Geo = new THREE.TorusGeometry(3.25, 0.024, 16, 128);
    const ring1Mat = new THREE.MeshBasicMaterial({
      color: 0xa855f7,
      transparent: true,
      opacity: 0.55,
    });
    const ring1 = new THREE.Mesh(ring1Geo, ring1Mat);
    ring1.rotation.x = Math.PI / 3;
    sculptureGroup.add(ring1);

    const ring2Geo = new THREE.TorusGeometry(3.7, 0.018, 16, 128);
    const ring2Mat = new THREE.MeshBasicMaterial({
      color: 0x22d3ee,
      transparent: true,
      opacity: 0.4,
    });
    const ring2 = new THREE.Mesh(ring2Geo, ring2Mat);
    ring2.rotation.y = Math.PI / 2.5;
    sculptureGroup.add(ring2);

    // Orbiting 3D Satellite Polyhedra
    const satGeo = new THREE.OctahedronGeometry(0.14, 0);
    const satMatCyan = new THREE.MeshStandardMaterial({
      color: 0x22d3ee,
      emissive: 0x22d3ee,
      emissiveIntensity: 0.8,
      metalness: 0.5,
      roughness: 0.2,
    });
    const satMatViolet = new THREE.MeshStandardMaterial({
      color: 0xa855f7,
      emissive: 0xa855f7,
      emissiveIntensity: 0.8,
      metalness: 0.5,
      roughness: 0.2,
    });

    const satellites: { mesh: THREE.Mesh; radius: number; speed: number; offset: number; yAmp: number }[] = [];
    for (let i = 0; i < 8; i++) {
      const sat = new THREE.Mesh(satGeo, i % 2 === 0 ? satMatCyan : satMatViolet);
      const angle = (i / 8) * Math.PI * 2;
      const radius = 2.9 + (i % 3) * 0.45;
      sat.position.set(Math.cos(angle) * radius, Math.sin(angle) * 0.8, Math.sin(angle) * radius);
      sculptureGroup.add(sat);
      satellites.push({
        mesh: sat,
        radius,
        speed: 0.45 + (i % 3) * 0.18,
        offset: angle,
        yAmp: 0.6 + (i % 2) * 0.5,
      });
    }

    // 3D Starfield Particle Galaxy
    const starCount = 1600;
    const positions = new Float32Array(starCount * 3);
    const colors = new Float32Array(starCount * 3);
    const palette = [
      new THREE.Color(0x22d3ee),
      new THREE.Color(0xa855f7),
      new THREE.Color(0x34d399),
      new THREE.Color(0xe2e8f0),
    ];

    for (let i = 0; i < starCount; i++) {
      const i3 = i * 3;
      positions[i3] = (Math.random() - 0.5) * 44;
      positions[i3 + 1] = (Math.random() - 0.5) * 38;
      positions[i3 + 2] = (Math.random() - 0.5) * 30 - 5;

      const c = palette[i % palette.length];
      colors[i3] = c.r;
      colors[i3 + 1] = c.g;
      colors[i3 + 2] = c.b;
    }

    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    starGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    const starMat = new THREE.PointsMaterial({
      size: 0.065,
      vertexColors: true,
      transparent: true,
      opacity: 0.82,
      blending: THREE.AdditiveBlending,
    });
    const stars = new THREE.Points(starGeo, starMat);
    scene.add(stars);

    // GSAP ScrollTrigger: Rolling & Orbital Choreography across the full page
    const scrollTl = gsap.timeline({
      scrollTrigger: {
        trigger: document.documentElement,
        start: 'top top',
        end: 'max',
        scrub: 1.2,
        invalidateOnRefresh: true,
      },
    });

    scrollTl
      .to(
        sculptureGroup.rotation,
        {
          x: Math.PI * 4.5,
          y: Math.PI * 6.0,
          z: Math.PI * 2.5,
          duration: 1,
          ease: 'none',
        },
        0
      )
      .to(
        sculptureGroup.position,
        {
          x: isMobile ? 0 : -3.8,
          y: -0.5,
          z: -2.2,
          duration: 0.35,
          ease: 'power1.inOut',
        },
        0
      )
      .to(
        sculptureGroup.position,
        {
          x: isMobile ? 0 : 3.6,
          y: 0.3,
          z: -1.5,
          duration: 0.35,
          ease: 'power1.inOut',
        },
        0.35
      )
      .to(
        sculptureGroup.position,
        {
          x: 0,
          y: -0.2,
          z: -2.8,
          duration: 0.3,
          ease: 'power1.inOut',
        },
        0.7
      )
      .to(
        stars.rotation,
        {
          y: Math.PI * 1.1,
          x: Math.PI * 0.28,
          duration: 1,
          ease: 'none',
        },
        0
      );

    // Mouse Parallax
    const pointer = { x: 0, y: 0, targetX: 0, targetY: 0 };
    const onPointerMove = (e: PointerEvent) => {
      pointer.targetX = (e.clientX / window.innerWidth - 0.5) * 2;
      pointer.targetY = -(e.clientY / window.innerHeight - 0.5) * 2;
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });

    const onResize = () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    };
    window.addEventListener('resize', onResize);

    const startTime = performance.now();
    let frameId = 0;

    const animate = () => {
      const t = (performance.now() - startTime) * 0.001;
      pointer.x += (pointer.targetX - pointer.x) * 0.05;
      pointer.y += (pointer.targetY - pointer.y) * 0.05;

      knotMesh.rotation.y = t * 0.32;
      knotMesh.rotation.x = t * 0.18;
      knotWireMesh.rotation.copy(knotMesh.rotation);
      cageMesh.rotation.y = -t * 0.18;
      cageMesh.rotation.z = t * 0.12;
      ring1.rotation.z = t * 0.35;
      ring2.rotation.x = -t * 0.25;

      for (const s of satellites) {
        const a = t * s.speed + s.offset;
        s.mesh.position.set(
          Math.cos(a) * s.radius,
          Math.sin(a * 1.4) * s.yAmp,
          Math.sin(a) * s.radius
        );
        s.mesh.rotation.x = t * 1.1;
        s.mesh.rotation.y = t * 0.9;
      }

      camera.position.x = pointer.x * 0.55;
      camera.position.y = pointer.y * 0.38;
      camera.lookAt(0, 0, 0);

      renderer.render(scene, camera);
      frameId = requestAnimationFrame(animate);
    };

    frameId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(frameId);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('resize', onResize);
      scrollTl.kill();
      knotGeo.dispose();
      knotMat.dispose();
      knotWireGeo.dispose();
      knotWireMat.dispose();
      cageGeo.dispose();
      cageMat.dispose();
      ring1Geo.dispose();
      ring1Mat.dispose();
      ring2Geo.dispose();
      ring2Mat.dispose();
      satGeo.dispose();
      satMatCyan.dispose();
      satMatViolet.dispose();
      starGeo.dispose();
      starMat.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      ref={mountRef}
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
      aria-hidden="true"
    >
      {/* Subtle Ambient Aurora Glows */}
      <div className="absolute -right-24 top-10 h-[520px] w-[520px] rounded-full bg-cyan-500/10 blur-[130px]" />
      <div className="absolute -left-24 bottom-10 h-[480px] w-[480px] rounded-full bg-violet-600/12 blur-[140px]" />
    </div>
  );
}
