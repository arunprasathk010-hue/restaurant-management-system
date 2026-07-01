import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';

const ThreeHeroModel = () => {
  const containerRef = useRef(null);

  useEffect(() => {
    if (!containerRef.current) return;

    const width = containerRef.current.clientWidth;
    const height = containerRef.current.clientHeight;

    // 1. Scene setup
    const scene = new THREE.Scene();
    
    // 2. Camera setup
    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
    camera.position.z = 8;

    // 3. Renderer setup
    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    containerRef.current.appendChild(renderer.domElement);

    // 4. Object: Glowing Premium Culinary Abstract Sculpture (Reflective Chrome & Glass)
    const group = new THREE.Group();
    scene.add(group);

    // Central Chrome Sculpture (smooth torus knot representing gourmet synergy)
    const sculptureGeo = new THREE.TorusKnotGeometry(1.1, 0.32, 250, 32, 2, 3);
    const chromeMaterial = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      roughness: 0.06,
      metalness: 0.98,
      clearcoat: 1.0,
      clearcoatRoughness: 0.05,
      reflectivity: 1.0
    });
    const mainSculpture = new THREE.Mesh(sculptureGeo, chromeMaterial);
    group.add(mainSculpture);

    // Orbiting glass sphere
    const orb1Geo = new THREE.SphereGeometry(0.32, 64, 64);
    const glassMaterial = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.35,
      roughness: 0.04,
      metalness: 0.05,
      transmission: 0.95, // glass-like light refraction
      ior: 1.52,
      thickness: 1.2,
      clearcoat: 1.0
    });
    const orb1 = new THREE.Mesh(orb1Geo, glassMaterial);
    orb1.position.set(2.2, 0.8, 0.5);
    group.add(orb1);

    // Orbiting secondary chrome sphere
    const orb2Geo = new THREE.SphereGeometry(0.22, 48, 48);
    const orb2 = new THREE.Mesh(orb2Geo, chromeMaterial);
    orb2.position.set(-2.2, -0.8, -0.5);
    group.add(orb2);

    // 5. Lighting: Studio Ambient and Spotlights
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.55);
    scene.add(ambientLight);

    const pointLight1 = new THREE.PointLight(0xffffff, 3.5, 60); // Bright white studio key light
    pointLight1.position.set(6, 6, 6);
    scene.add(pointLight1);

    const pointLight2 = new THREE.PointLight(0xf1f5f9, 2.0, 60); // Soft cold white fill light
    pointLight2.position.set(-6, -6, 6);
    scene.add(pointLight2);

    const dirLight = new THREE.DirectionalLight(0xffffff, 1.8); // Specular highlight generator
    dirLight.position.set(0, 8, 4);
    scene.add(dirLight);

    // 6. Interactive cursor tracking
    let targetX = 0;
    let targetY = 0;
    let currentX = 0;
    let currentY = 0;

    const handleMouseMove = (e) => {
      const rect = renderer.domElement.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      
      targetX = ((x / width) - 0.5) * 2;
      targetY = -((y / height) - 0.5) * 2;
    };

    window.addEventListener('mousemove', handleMouseMove);

    // 7. Animation Loop
    let animationFrameId;
    const animate = () => {
      const time = Date.now() * 0.001;

      // Slow rotation of central sculpture
      mainSculpture.rotation.y += 0.003;
      mainSculpture.rotation.x += 0.002;

      // Elegant orbits
      orb1.position.x = Math.cos(time * 0.7) * 2.3;
      orb1.position.z = Math.sin(time * 0.7) * 2.3;
      orb1.position.y = Math.sin(time * 1.1) * 0.5;

      orb2.position.x = -Math.cos(time * 0.5) * 2.0;
      orb2.position.z = -Math.sin(time * 0.5) * 2.0;
      orb2.position.y = -Math.sin(time * 0.8) * 0.4;

      // Smooth interpolation for cursor tilt (inertia)
      currentX += (targetX - currentX) * 0.08;
      currentY += (targetY - currentY) * 0.08;

      group.rotation.y = currentX * 0.7;
      group.rotation.x = currentY * 0.7;
      
      // Gentle floating animation
      group.position.y = Math.sin(time * 0.8) * 0.12;

      renderer.render(scene, camera);
      animationFrameId = requestAnimationFrame(animate);
    };

    animate();

    // 8. Resize Handler
    const handleResize = () => {
      if (!containerRef.current) return;
      const w = containerRef.current.clientWidth;
      const h = containerRef.current.clientHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };

    window.addEventListener('resize', handleResize);

    // Clean up WebGL assets to avoid memory leaks
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('resize', handleResize);
      cancelAnimationFrame(animationFrameId);
      if (containerRef.current && renderer.domElement) {
        containerRef.current.removeChild(renderer.domElement);
      }
      sculptureGeo.dispose();
      orb1Geo.dispose();
      orb2Geo.dispose();
      chromeMaterial.dispose();
      glassMaterial.dispose();
      renderer.dispose();
    };
  }, []);

  return (
    <div 
      ref={containerRef} 
      className="w-full h-[350px] md:h-[450px] relative flex justify-center items-center cursor-grab active:cursor-grabbing"
    />
  );
};

export default ThreeHeroModel;
