"use client";

import React, { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { NexusCore } from "@/features/landing/NexusCore";

interface PrivacyGlobe3DProps {
  className?: string;
}

// Major telemetry hubs (lat, lon, label, risk/status)
const TELEMETRY_HUBS = [
  { name: "New Delhi (DPDPA Authority)", lat: 28.6139, lon: 77.209, color: 0x00f2fe, size: 0.045 },
  { name: "Mumbai (Financial Fiduciary Node)", lat: 19.076, lon: 72.8777, color: 0x38ef7d, size: 0.04 },
  { name: "Bengaluru (Tech Privacy Gateway)", lat: 12.9716, lon: 77.5946, color: 0x00c6ff, size: 0.042 },
  { name: "Hyderabad (Cyber Intelligence Hub)", lat: 17.385, lon: 78.4867, color: 0x00f2fe, size: 0.038 },
  { name: "Chennai (Cloud Infrastructure Node)", lat: 13.0827, lon: 80.2707, color: 0x38ef7d, size: 0.038 },
  { name: "Kolkata (Eastern Regulatory Point)", lat: 22.5726, lon: 88.3639, color: 0x00c6ff, size: 0.035 },
  { name: "Brussels (EU GDPR Adequacy Anchor)", lat: 50.8503, lon: 4.3517, color: 0x667eea, size: 0.035 },
  { name: "Singapore (Cross-Border Transfer Node)", lat: 1.3521, lon: 103.8198, color: 0x00f2fe, size: 0.035 },
  { name: "London (UK DPA Convergence)", lat: 51.5074, lon: -0.1278, color: 0x764ba2, size: 0.035 },
  { name: "San Francisco (US Privacy Corridor)", lat: 37.7749, lon: -122.4194, color: 0x4facfe, size: 0.035 },
];

function latLonToVector3(lat: number, lon: number, radius: number): THREE.Vector3 {
  const phi = (90 - lat) * (Math.PI / 180);
  const theta = (lon + 180) * (Math.PI / 180);
  const x = -(radius * Math.sin(phi) * Math.cos(theta));
  const z = radius * Math.sin(phi) * Math.sin(theta);
  const y = radius * Math.cos(phi);
  return new THREE.Vector3(x, y, z);
}

export function PrivacyGlobe3D({ className = "" }: PrivacyGlobe3DProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const [webglSupported, setWebglSupported] = useState<boolean>(true);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    // Check WebGL availability
    try {
      const testCanvas = document.createElement("canvas");
      const gl = testCanvas.getContext("webgl") || testCanvas.getContext("experimental-webgl");
      if (!gl) {
        setWebglSupported(false);
        return;
      }
    } catch {
      setWebglSupported(false);
      return;
    }

    const width = container.clientWidth || 480;
    const height = container.clientHeight || 480;

    // Scene, Camera, Renderer
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 1000);
    camera.position.z = 3.6;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(width, height);
      container.appendChild(renderer.domElement);
    } catch (e) {
      console.warn("WebGL not available for 3D Globe:", e);
      setWebglSupported(false);
      return;
    }

    // Globe Group
    const globeGroup = new THREE.Group();
    // Tilt globe slightly towards India
    globeGroup.rotation.x = 0.35;
    globeGroup.rotation.y = -1.2;
    scene.add(globeGroup);

    const radius = 1.25;

    // 1. Inner dark sphere for depth
    const sphereGeo = new THREE.SphereGeometry(radius * 0.98, 32, 32);
    const sphereMat = new THREE.MeshBasicMaterial({
      color: 0x050c18,
      transparent: true,
      opacity: 0.85,
    });
    const innerSphere = new THREE.Mesh(sphereGeo, sphereMat);
    globeGroup.add(innerSphere);

    // 2. Latitude & Longitude wireframe grid
    const gridGeo = new THREE.SphereGeometry(radius, 28, 28);
    const gridMat = new THREE.MeshBasicMaterial({
      color: 0x1e3a8a,
      wireframe: true,
      transparent: true,
      opacity: 0.18,
    });
    const gridMesh = new THREE.Mesh(gridGeo, gridMat);
    globeGroup.add(gridMesh);

    // 3. Globe surface particle cloud (representing data principals & fiduciaries)
    const particleCount = 1200;
    const particleGeo = new THREE.BufferGeometry();
    const positions = new Float32Array(particleCount * 3);
    const colors = new Float32Array(particleCount * 3);

    const baseColor1 = new THREE.Color(0x00f2fe);
    const baseColor2 = new THREE.Color(0x3b82f6);
    const baseColor3 = new THREE.Color(0x10b981);

    for (let i = 0; i < particleCount; i++) {
      // Fibonacci sphere distribution
      const k = i + 0.5;
      const phi = Math.acos(1 - (2 * k) / particleCount);
      const theta = Math.PI * (1 + Math.sqrt(5)) * k;

      const px = radius * Math.sin(phi) * Math.cos(theta);
      const py = radius * Math.cos(phi);
      const pz = radius * Math.sin(phi) * Math.sin(theta);

      positions[i * 3] = px;
      positions[i * 3 + 1] = py;
      positions[i * 3 + 2] = pz;

      // Color variation
      const c = Math.random() > 0.6 ? baseColor1 : (Math.random() > 0.3 ? baseColor2 : baseColor3);
      colors[i * 3] = c.r;
      colors[i * 3 + 1] = c.g;
      colors[i * 3 + 2] = c.b;
    }

    particleGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    particleGeo.setAttribute("color", new THREE.BufferAttribute(colors, 3));

    const particleMat = new THREE.PointsMaterial({
      size: 0.022,
      vertexColors: true,
      transparent: true,
      opacity: 0.75,
      blending: THREE.AdditiveBlending,
    });
    const pointsMesh = new THREE.Points(particleGeo, particleMat);
    globeGroup.add(pointsMesh);

    // 4. Telemetry Hubs & Pulsing Pins
    const hubObjects: { mesh: THREE.Mesh; hub: typeof TELEMETRY_HUBS[0] }[] = [];
    TELEMETRY_HUBS.forEach((hub) => {
      const pos = latLonToVector3(hub.lat, hub.lon, radius);
      const hubGeo = new THREE.SphereGeometry(hub.size, 16, 16);
      const hubMat = new THREE.MeshBasicMaterial({
        color: hub.color,
        transparent: true,
        opacity: 0.95,
      });
      const hubMesh = new THREE.Mesh(hubGeo, hubMat);
      hubMesh.position.copy(pos);
      globeGroup.add(hubMesh);
      hubObjects.push({ mesh: hubMesh, hub });

      // Outer ripple ring
      const ringGeo = new THREE.RingGeometry(hub.size * 1.2, hub.size * 2.2, 24);
      const ringMat = new THREE.MeshBasicMaterial({
        color: hub.color,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.4,
      });
      const ringMesh = new THREE.Mesh(ringGeo, ringMat);
      ringMesh.position.copy(pos.clone().multiplyScalar(1.005));
      ringMesh.lookAt(pos.clone().multiplyScalar(2));
      globeGroup.add(ringMesh);
    });

    // 5. Arcs connecting India hubs to international hubs (cross-border data flow)
    const arcLines: THREE.Line[] = [];
    const delhiPos = latLonToVector3(28.6139, 77.209, radius);
    
    [
      latLonToVector3(50.8503, 4.3517, radius),  // Brussels
      latLonToVector3(1.3521, 103.8198, radius), // Singapore
      latLonToVector3(51.5074, -0.1278, radius), // London
      latLonToVector3(12.9716, 77.5946, radius), // Bengaluru
      latLonToVector3(19.076, 72.8777, radius),  // Mumbai
    ].forEach((targetPos, idx) => {
      // Quadratic Bezier curve elevated above globe
      const mid = new THREE.Vector3().addVectors(delhiPos, targetPos).multiplyScalar(0.5);
      const elevation = 1.35 + (idx % 2) * 0.15;
      mid.normalize().multiplyScalar(elevation);

      const curve = new THREE.QuadraticBezierCurve3(delhiPos, mid, targetPos);
      const points = curve.getPoints(40);
      const arcGeo = new THREE.BufferGeometry().setFromPoints(points);
      const arcMat = new THREE.LineBasicMaterial({
        color: idx % 2 === 0 ? 0x00f2fe : 0x38ef7d,
        transparent: true,
        opacity: 0.35,
        linewidth: 1.5,
      });
      const arcLine = new THREE.Line(arcGeo, arcMat);
      globeGroup.add(arcLine);
      arcLines.push(arcLine);
    });

    // 6. Atmosphere glow sprite
    const canvas = document.createElement("canvas");
    canvas.width = 128;
    canvas.height = 128;
    const ctx = canvas.getContext("2d");
    if (ctx) {
      const grad = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
      grad.addColorStop(0, "rgba(0, 242, 254, 0.25)");
      grad.addColorStop(0.4, "rgba(59, 130, 246, 0.12)");
      grad.addColorStop(1, "rgba(5, 12, 24, 0)");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 128, 128);
    }
    const texture = new THREE.CanvasTexture(canvas);
    const spriteMat = new THREE.SpriteMaterial({
      map: texture,
      color: 0x00f2fe,
      transparent: true,
      opacity: 0.55,
      blending: THREE.AdditiveBlending,
    });
    const sprite = new THREE.Sprite(spriteMat);
    sprite.scale.set(radius * 3.4, radius * 3.4, 1);
    scene.add(sprite);

    // Interaction handling
    let isDragging = false;
    let prevMouseX = 0;
    let prevMouseY = 0;
    let autoRotate = true;

    const onPointerDown = (e: PointerEvent) => {
      isDragging = true;
      autoRotate = false;
      prevMouseX = e.clientX;
      prevMouseY = e.clientY;
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!isDragging) return;
      const deltaX = e.clientX - prevMouseX;
      const deltaY = e.clientY - prevMouseY;
      globeGroup.rotation.y += deltaX * 0.006;
      globeGroup.rotation.x += deltaY * 0.006;
      prevMouseX = e.clientX;
      prevMouseY = e.clientY;
    };

    const onPointerUp = () => {
      isDragging = false;
      setTimeout(() => {
        autoRotate = true;
      }, 2500);
    };

    const dom = renderer.domElement;
    dom.style.cursor = "grab";
    dom.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", onPointerUp);

    // Animation Loop
    let animId: number;
    let clock = new THREE.Clock();

    const animate = () => {
      animId = requestAnimationFrame(animate);
      const delta = clock.getDelta();
      const time = clock.getElapsedTime();

      if (autoRotate) {
        globeGroup.rotation.y += delta * 0.14;
      }

      // Pulse hubs
      hubObjects.forEach(({ mesh }, index) => {
        const s = 1 + Math.sin(time * 3 + index) * 0.2;
        mesh.scale.set(s, s, s);
      });

      // Pulse arcs
      arcLines.forEach((line, index) => {
        const mat = line.material as THREE.LineBasicMaterial;
        mat.opacity = 0.25 + Math.sin(time * 2 + index) * 0.15;
      });

      renderer.render(scene, camera);
    };

    animate();

    // Resize Observer
    const ro = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const w = entry.contentRect.width;
        const h = entry.contentRect.height;
        if (w > 0 && h > 0) {
          camera.aspect = w / h;
          camera.updateProjectionMatrix();
          renderer.setSize(w, h);
        }
      }
    });
    ro.observe(container);

    return () => {
      cancelAnimationFrame(animId);
      ro.disconnect();
      dom.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
      if (container.contains(dom)) {
        container.removeChild(dom);
      }
      renderer.dispose();
    };
  }, []);

  if (!webglSupported) {
    return <NexusCore className={className} />;
  }

  return (
    <div className={`relative flex flex-col items-center justify-center ${className}`}>
      {/* 3D WebGL Canvas Container */}
      <div
        ref={mountRef}
        className="relative h-[360px] w-full max-w-[500px] select-none touch-none sm:h-[440px] lg:h-[480px]"
        aria-label="Interactive 3D Privacy Intelligence Globe showing live telemetry nodes across India and global adequacy partners"
      />

      {/* Cyber Intelligence Overlay Badge */}
      <div className="pointer-events-none absolute bottom-3 left-4 right-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-cyan-500/25 bg-slate-950/80 px-4 py-2.5 backdrop-blur-md shadow-2xl shadow-cyan-950/50">
        <div className="flex items-center gap-2.5">
          <span className="relative flex h-2.5 w-2.5">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-cyan-400 opacity-75"></span>
            <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-cyan-500"></span>
          </span>
          <div>
            <p className="text-2xs font-semibold uppercase tracking-wider text-cyan-400">
              DPDP Act 2023 · Global Compliance Grid
            </p>
            <p className="text-xs font-mono font-medium text-slate-200">
              Telemetry: 8 Statutory Verification Corridors Active
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3 font-mono text-2xs text-slate-400">
          <span className="text-emerald-400">● 100% Real Crawler</span>
          <span className="text-cyan-400">● Zero Private IP Leaks</span>
        </div>
      </div>
    </div>
  );
}
