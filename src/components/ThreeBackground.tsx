'use client';

import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';

interface ThreeBackgroundProps {
  weatherId?: number | null;
  isDay?: boolean;
}

export default function ThreeBackground({ weatherId = null, isDay = true }: ThreeBackgroundProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const animationRef = useRef<number | null>(null);
  const particlesRef = useRef<THREE.Points | null>(null);
  const cloudsRef = useRef<THREE.Group | null>(null);
  const lightningRef = useRef<THREE.PointLight | null>(null);
  const [darkMode, setDarkMode] = useState(false);

  // Default/ambient mode when no weather data
  const isDefault = weatherId === null || weatherId === undefined;
  
  const isThunderstorm = !isDefault && weatherId >= 200 && weatherId < 300;
  const isDrizzle = !isDefault && weatherId >= 300 && weatherId < 400;
  const isRain = !isDefault && weatherId >= 500 && weatherId < 600;
  const isSnow = !isDefault && weatherId >= 600 && weatherId < 700;
  const isMist = !isDefault && weatherId >= 700 && weatherId < 800;
  const isClear = !isDefault && weatherId === 800;
  const isCloudy = !isDefault && weatherId > 800;

  useEffect(() => {
    const checkDarkMode = () => {
      setDarkMode(document.documentElement.classList.contains('dark'));
    };
    checkDarkMode();
    
    const observer = new MutationObserver(checkDarkMode);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!containerRef.current) return;

    const scene = new THREE.Scene();
    sceneRef.current = scene;

    const camera = new THREE.PerspectiveCamera(
      75,
      window.innerWidth / window.innerHeight,
      0.1,
      1000
    );
    camera.position.z = 50;
    cameraRef.current = camera;

    const renderer = new THREE.WebGLRenderer({ 
      alpha: true, 
      antialias: true,
      powerPreference: 'high-performance'
    });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    containerRef.current.appendChild(renderer.domElement);
    rendererRef.current = renderer;

    const ambientLight = new THREE.AmbientLight(0xffffff, 0.5);
    scene.add(ambientLight);

    const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
    directionalLight.position.set(50, 50, 50);
    scene.add(directionalLight);

    const handleResize = () => {
      if (!cameraRef.current || !rendererRef.current) return;
      cameraRef.current.aspect = window.innerWidth / window.innerHeight;
      cameraRef.current.updateProjectionMatrix();
      rendererRef.current.setSize(window.innerWidth, window.innerHeight);
    };
    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
      if (rendererRef.current && containerRef.current) {
        containerRef.current.removeChild(rendererRef.current.domElement);
        rendererRef.current.dispose();
      }
    };
  }, []);

  useEffect(() => {
    if (!sceneRef.current || !cameraRef.current || !rendererRef.current) return;

    const scene = sceneRef.current;
    const camera = cameraRef.current;
    const renderer = rendererRef.current;

    if (particlesRef.current) {
      scene.remove(particlesRef.current);
      particlesRef.current.geometry.dispose();
      (particlesRef.current.material as THREE.Material).dispose();
      particlesRef.current = null;
    }
    if (cloudsRef.current) {
      scene.remove(cloudsRef.current);
      cloudsRef.current.traverse((child: THREE.Object3D) => {
        if (child instanceof THREE.Mesh) {
          child.geometry.dispose();
          (child.material as THREE.Material).dispose();
        }
      });
      cloudsRef.current = null;
    }
    if (lightningRef.current) {
      scene.remove(lightningRef.current);
      lightningRef.current = null;
    }

    const getBackgroundColor = () => {
      if (darkMode) {
        // Default ambient background - deep space blue with subtle purple
        if (isDefault) return new THREE.Color(0x0f0f1a);
        if (!isDay) return new THREE.Color(0x0a0a1a);
        if (isThunderstorm) return new THREE.Color(0x1a1a2e);
        if (isRain || isDrizzle) return new THREE.Color(0x2d3436);
        if (isSnow) return new THREE.Color(0x3d4f5f);
        if (isMist) return new THREE.Color(0x4a5568);
        if (isClear) return new THREE.Color(0x1a365d);
        if (isCloudy) return new THREE.Color(0x2d3748);
        return new THREE.Color(0x1a365d);
      } else {
        // Default ambient background - soft warm gradient
        if (isDefault) return new THREE.Color(0xfef3e2);
        if (isThunderstorm) return new THREE.Color(0x94a3b8);
        if (isRain || isDrizzle) return new THREE.Color(0xbfdbfe);
        if (isSnow) return new THREE.Color(0xeff6ff);
        if (isMist) return new THREE.Color(0xe5e7eb);
        if (isClear) return new THREE.Color(0x7dd3fc);
        if (isCloudy) return new THREE.Color(0xbae6fd);
        return new THREE.Color(0xfed7aa);
      }
    };

    scene.background = getBackgroundColor();

    const createParticles = () => {
      let particleCount = 0;
      let particleColor = 0xffffff;
      let particleSize = 0.5;
      let velocityY = -0.5;
      let velocityX = 0;

      if (isDefault) {
        // Ambient floating particles - gentle, calming effect
        particleCount = 150;
        particleColor = darkMode ? 0xff7a00 : 0xff9a40; // Orange accent particles
        particleSize = 0.25;
        velocityY = 0.015; // Very slow upward drift
        velocityX = 0.01;
      } else if (isRain || isDrizzle || isThunderstorm) {
        particleCount = isThunderstorm ? 2000 : isRain ? 1500 : 800;
        particleColor = 0x4da6ff;
        particleSize = isThunderstorm ? 0.15 : 0.1;
        velocityY = isThunderstorm ? -2 : isRain ? -1.5 : -0.8;
        velocityX = isThunderstorm ? 0.3 : 0.1;
      } else if (isSnow) {
        particleCount = 1000;
        particleColor = 0xffffff;
        particleSize = 0.3;
        velocityY = -0.2;
        velocityX = 0.05;
      } else if (isMist) {
        particleCount = 500;
        particleColor = darkMode ? 0x9ca3af : 0x6b7280;
        particleSize = 1;
        velocityY = 0;
        velocityX = 0.02;
      } else if (isClear || isCloudy) {
        particleCount = 200;
        particleColor = darkMode ? 0xffffff : 0xff7a00;
        particleSize = 0.2;
        velocityY = 0.02;
        velocityX = 0.01;
      }

      if (particleCount > 0) {
        const geometry = new THREE.BufferGeometry();
        const positions = new Float32Array(particleCount * 3);
        const velocities = new Float32Array(particleCount * 3);

        for (let i = 0; i < particleCount; i++) {
          positions[i * 3] = (Math.random() - 0.5) * 200;
          positions[i * 3 + 1] = (Math.random() - 0.5) * 200;
          positions[i * 3 + 2] = (Math.random() - 0.5) * 100;

          velocities[i * 3] = velocityX * (Math.random() - 0.5);
          velocities[i * 3 + 1] = velocityY * (0.5 + Math.random() * 0.5);
          velocities[i * 3 + 2] = 0;
        }

        geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        geometry.setAttribute('velocity', new THREE.BufferAttribute(velocities, 3));

        const material = new THREE.PointsMaterial({
          color: particleColor,
          size: particleSize,
          transparent: true,
          opacity: isSnow ? 0.9 : isMist ? 0.3 : 0.7,
          blending: THREE.AdditiveBlending,
        });

        const particles = new THREE.Points(geometry, material);
        scene.add(particles);
        particlesRef.current = particles;
      }
    };

    const createClouds = () => {
      if (!isCloudy && !isRain && !isDrizzle && !isThunderstorm) return;

      const cloudGroup = new THREE.Group();
      const cloudCount = isThunderstorm ? 8 : isCloudy ? 6 : 4;

      for (let i = 0; i < cloudCount; i++) {
        const cloud = new THREE.Group();
        const cloudColor = darkMode 
          ? (isThunderstorm ? 0x2d3748 : 0x4a5568)
          : (isThunderstorm ? 0x64748b : 0xffffff);

        const sphereCount = 5 + Math.floor(Math.random() * 5);
        for (let j = 0; j < sphereCount; j++) {
          const geometry = new THREE.SphereGeometry(
            3 + Math.random() * 4,
            16,
            16
          );
          const material = new THREE.MeshPhongMaterial({
            color: cloudColor,
            transparent: true,
            opacity: darkMode ? 0.6 : 0.8,
            flatShading: true,
          });
          const sphere = new THREE.Mesh(geometry, material);
          sphere.position.set(
            (Math.random() - 0.5) * 15,
            (Math.random() - 0.5) * 5,
            (Math.random() - 0.5) * 5
          );
          cloud.add(sphere);
        }

        cloud.position.set(
          (Math.random() - 0.5) * 150,
          20 + Math.random() * 30,
          -20 - Math.random() * 30
        );
        cloud.userData = { 
          speed: 0.02 + Math.random() * 0.03,
          initialX: cloud.position.x 
        };
        cloudGroup.add(cloud);
      }

      scene.add(cloudGroup);
      cloudsRef.current = cloudGroup;
    };

    const createLightning = () => {
      if (!isThunderstorm) return;

      const lightning = new THREE.PointLight(0xffffff, 0, 100);
      lightning.position.set(0, 50, 0);
      scene.add(lightning);
      lightningRef.current = lightning;
    };

    const createCelestialBody = () => {
      if (!isClear) return;

      const geometry = new THREE.SphereGeometry(isDay ? 8 : 5, 32, 32);
      const material = new THREE.MeshBasicMaterial({
        color: isDay ? 0xffdd00 : 0xf5f5dc,
      });
      const celestial = new THREE.Mesh(geometry, material);
      celestial.position.set(60, 40, -50);

      const glowGeometry = new THREE.SphereGeometry(isDay ? 12 : 7, 32, 32);
      const glowMaterial = new THREE.MeshBasicMaterial({
        color: isDay ? 0xffaa00 : 0xaaaaff,
        transparent: true,
        opacity: 0.3,
      });
      const glow = new THREE.Mesh(glowGeometry, glowMaterial);
      glow.position.copy(celestial.position);

      scene.add(celestial);
      scene.add(glow);
    };

    createParticles();
    createClouds();
    createLightning();
    createCelestialBody();

    let time = 0;
    let lightningTimer = 0;

    const animate = () => {
      time += 0.01;
      lightningTimer += 0.016;

      if (particlesRef.current) {
        const positions = particlesRef.current.geometry.attributes.position.array as Float32Array;
        const velocities = particlesRef.current.geometry.attributes.velocity.array as Float32Array;

        for (let i = 0; i < positions.length / 3; i++) {
          positions[i * 3] += velocities[i * 3];
          positions[i * 3 + 1] += velocities[i * 3 + 1];

          if (positions[i * 3 + 1] < -100) {
            positions[i * 3 + 1] = 100;
            positions[i * 3] = (Math.random() - 0.5) * 200;
          }
          if (positions[i * 3 + 1] > 100) {
            positions[i * 3 + 1] = -100;
          }
          if (positions[i * 3] > 100) {
            positions[i * 3] = -100;
          }
          if (positions[i * 3] < -100) {
            positions[i * 3] = 100;
          }

          if (isDefault) {
            // Gentle floating motion for ambient particles
            positions[i * 3 + 1] += Math.sin(time * 0.5 + i * 0.3) * 0.015;
            positions[i * 3] += Math.cos(time * 0.3 + i * 0.2) * 0.01;
            positions[i * 3 + 2] += Math.sin(time * 0.4 + i * 0.1) * 0.005;
          } else if (isClear || isCloudy) {
            positions[i * 3 + 1] += Math.sin(time + i) * 0.01;
            positions[i * 3] += Math.cos(time + i * 0.5) * 0.01;
          }

          if (isSnow) {
            positions[i * 3] += Math.sin(time * 2 + i) * 0.02;
          }
        }

        particlesRef.current.geometry.attributes.position.needsUpdate = true;
      }

      if (cloudsRef.current) {
        cloudsRef.current.children.forEach((cloud: THREE.Object3D) => {
          cloud.position.x += cloud.userData.speed;
          if (cloud.position.x > 100) {
            cloud.position.x = -100;
          }
          cloud.position.y += Math.sin(time + cloud.userData.initialX) * 0.01;
        });
      }

      if (lightningRef.current && isThunderstorm) {
        if (lightningTimer > 2 + Math.random() * 5) {
          lightningRef.current.intensity = 2;
          lightningRef.current.position.set(
            (Math.random() - 0.5) * 100,
            50,
            (Math.random() - 0.5) * 50
          );
          setTimeout(() => {
            if (lightningRef.current) lightningRef.current.intensity = 0;
          }, 100);
          setTimeout(() => {
            if (lightningRef.current) lightningRef.current.intensity = 1.5;
          }, 150);
          setTimeout(() => {
            if (lightningRef.current) lightningRef.current.intensity = 0;
          }, 200);
          lightningTimer = 0;
        }
      }

      camera.position.x = Math.sin(time * 0.1) * 2;
      camera.position.y = Math.cos(time * 0.1) * 2;

      renderer.render(scene, camera);
      animationRef.current = requestAnimationFrame(animate);
    };

    animate();

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [weatherId, isDay, darkMode, isDefault, isThunderstorm, isDrizzle, isRain, isSnow, isMist, isClear, isCloudy]);

  return (
    <div 
      ref={containerRef} 
      className="fixed inset-0 -z-10 pointer-events-none"
      style={{ background: 'transparent' }}
    />
  );
}
