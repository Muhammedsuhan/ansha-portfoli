import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';

export default function ThreeCanvas() {
  const containerRef = useRef(null);
  const mouseRef = useRef({ x: 0, y: 0 });

  useEffect(() => {
    if (!containerRef.current) return;

    // 1. Scene Setup
    const scene = new THREE.Scene();

    // 2. Camera Setup (Soft focus perspective)
    const camera = new THREE.PerspectiveCamera(
      45,
      containerRef.current.clientWidth / containerRef.current.clientHeight,
      0.1,
      100
    );
    camera.position.z = 10;

    // 3. Renderer Setup (Alpha true for background bleed, antialiasing active)
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(containerRef.current.clientWidth, containerRef.current.clientHeight);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    containerRef.current.appendChild(renderer.domElement);

    // 4. Lighting System (Luxury studio glow)
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.4);
    scene.add(ambientLight);

    // Dynamic blue point light (crystal glow)
    const pointLight = new THREE.PointLight(0x5b8cff, 8, 30);
    pointLight.position.set(2, 3, 4);
    scene.add(pointLight);

    // Purple fill light
    const fillLight = new THREE.PointLight(0xa85bff, 5, 20);
    fillLight.position.set(-3, -2, 2);
    scene.add(fillLight);

    // Soft directional light for shadows
    const dirLight = new THREE.DirectionalLight(0xffffff, 1.2);
    dirLight.position.set(5, 8, 5);
    dirLight.castShadow = true;
    dirLight.shadow.mapSize.width = 1024;
    dirLight.shadow.mapSize.height = 1024;
    scene.add(dirLight);

    // 5. High-End Physical Materials
    const crystalMaterial = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      roughness: 0.05,
      metalness: 0.1,
      transmission: 0.95, // Frosted glass light transmission
      thickness: 1.5,     // Thickness of refraction
      ior: 1.55,          // Index of refraction
      clearcoat: 1.0,
      clearcoatRoughness: 0.1,
      side: THREE.DoubleSide,
      transparent: true
    });

    const metallicMaterial = new THREE.MeshPhysicalMaterial({
      color: 0x5b8cff,
      roughness: 0.15,
      metalness: 0.95,   // High metal reflectivity
      clearcoat: 0.8,
      clearcoatRoughness: 0.1
    });

    const glassSphereMaterial = new THREE.MeshPhysicalMaterial({
      color: 0xa85bff,
      roughness: 0.1,
      metalness: 0.05,
      transmission: 0.9,
      thickness: 1.0,
      ior: 1.45,
      clearcoat: 0.5,
      transparent: true
    });

    // 6. Geometries & Meshes Group
    const objectsGroup = new THREE.Group();
    scene.add(objectsGroup);

    // Main Crystal (Octahedron)
    const crystalGeo = new THREE.OctahedronGeometry(1.6, 0);
    const mainCrystal = new THREE.Mesh(crystalGeo, crystalMaterial);
    mainCrystal.castShadow = true;
    mainCrystal.receiveShadow = true;
    objectsGroup.add(mainCrystal);

    // Metallic Torus (Outer Ring)
    const ringGeo = new THREE.TorusGeometry(2.4, 0.12, 16, 100);
    const metalRing = new THREE.Mesh(ringGeo, metallicMaterial);
    metalRing.rotation.x = Math.PI / 3;
    metalRing.castShadow = true;
    objectsGroup.add(metalRing);

    // Smaller Glass Sphere (Floating)
    const sphereGeo = new THREE.SphereGeometry(0.5, 32, 32);
    const glassSphere = new THREE.Mesh(sphereGeo, glassSphereMaterial);
    glassSphere.position.set(-2.8, 1.8, -1);
    glassSphere.castShadow = true;
    objectsGroup.add(glassSphere);

    // Smaller Octahedron (Floating right)
    const smallCrystalGeo = new THREE.OctahedronGeometry(0.4, 0);
    const smallCrystal = new THREE.Mesh(smallCrystalGeo, crystalMaterial);
    smallCrystal.position.set(2.8, -1.8, 0.5);
    smallCrystal.castShadow = true;
    objectsGroup.add(smallCrystal);

    // 7. Event Listeners (Mouse & Resize)
    const handleMouseMove = (e) => {
      // Normalise coordinates to -1 to +1
      mouseRef.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      mouseRef.current.y = -(e.clientY / window.innerHeight) * 2 + 1;
    };

    const handleResize = () => {
      if (!containerRef.current) return;
      const width = containerRef.current.clientWidth;
      const height = containerRef.current.clientHeight;

      camera.aspect = width / height;
      camera.updateProjectionMatrix();

      renderer.setSize(width, height);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('resize', handleResize);

    // 8. Animation Loop (60-120fps with RequestAnimationFrame)
    const clock = new THREE.Clock();
    let animId;

    const tick = () => {
      const elapsedTime = clock.getElapsedTime();

      // Slow idle rotations
      mainCrystal.rotation.y = elapsedTime * 0.15;
      mainCrystal.rotation.x = elapsedTime * 0.08;

      metalRing.rotation.z = -elapsedTime * 0.1;
      metalRing.rotation.y = Math.sin(elapsedTime * 0.2) * 0.4;

      // Sinusoidal floating heights
      glassSphere.position.y = 1.8 + Math.sin(elapsedTime * 1.5) * 0.3;
      glassSphere.position.x = -2.8 + Math.cos(elapsedTime * 0.8) * 0.2;
      
      smallCrystal.position.y = -1.8 + Math.cos(elapsedTime * 1.2) * 0.25;

      // Mouse movements tilt the overall objects group (spring-lag effect)
      const targetX = mouseRef.current.x * 0.8;
      const targetY = mouseRef.current.y * 0.8;
      
      objectsGroup.rotation.y += (targetX - objectsGroup.rotation.y) * 0.05;
      objectsGroup.rotation.x += (-targetY - objectsGroup.rotation.x) * 0.05;

      // Dynamic light movements
      pointLight.position.x = 2 + Math.sin(elapsedTime) * 2;
      pointLight.position.y = 3 + Math.cos(elapsedTime * 1.5) * 2;

      // Render camera frame
      renderer.render(scene, camera);
      animId = requestAnimationFrame(tick);
    };
    tick();

    // 9. Cleanup on Unmount
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('resize', handleResize);
      cancelAnimationFrame(animId);
      
      if (containerRef.current && renderer.domElement) {
        containerRef.current.removeChild(renderer.domElement);
      }

      // Dispose resources
      crystalGeo.dispose();
      ringGeo.dispose();
      sphereGeo.dispose();
      smallCrystalGeo.dispose();
      crystalMaterial.dispose();
      metallicMaterial.dispose();
      glassSphereMaterial.dispose();
      renderer.dispose();
    };
  }, []);

  return (
    <div 
      ref={containerRef} 
      className="absolute inset-0 w-full h-full pointer-events-none z-0 overflow-hidden"
    />
  );
}
