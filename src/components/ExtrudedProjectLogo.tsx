import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { SVGLoader } from 'three/examples/jsm/loaders/SVGLoader.js';

interface ExtrudedProjectLogoProps {
  svgSrc: string;
  visible: boolean;
  accentColor?: string;
  className?: string;
}

const CSS_EXTRUSION_LAYERS = 18;

function detectSoftwareWebGL(): boolean {
  try {
    const gl = document.createElement('canvas').getContext('webgl2');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) ?? '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

function buildStrokeRibbonShapes(
  points: THREE.Vector2[],
  halfWidth: number,
  closed: boolean
): THREE.Shape[] {
  if (points.length < 2) return [];
  const leftPts: THREE.Vector2[] = [];
  const rightPts: THREE.Vector2[] = [];

  for (let i = 0; i < points.length; i++) {
    const prev = points[i === 0 ? (closed ? points.length - 1 : 0) : i - 1];
    const next = points[i === points.length - 1 ? (closed ? 0 : points.length - 1) : i + 1];
    const dir = new THREE.Vector2().subVectors(next, prev);
    if (dir.lengthSq() < 1e-8) continue;
    dir.normalize();
    const normal = new THREE.Vector2(-dir.y, dir.x).multiplyScalar(halfWidth);
    leftPts.push(new THREE.Vector2().addVectors(points[i], normal));
    rightPts.push(new THREE.Vector2().subVectors(points[i], normal));
  }

  if (leftPts.length < 2) return [];

  const shape = new THREE.Shape();
  shape.moveTo(leftPts[0].x, leftPts[0].y);
  for (let i = 1; i < leftPts.length; i++) {
    shape.lineTo(leftPts[i].x, leftPts[i].y);
  }
  for (let i = rightPts.length - 1; i >= 0; i--) {
    shape.lineTo(rightPts[i].x, rightPts[i].y);
  }
  shape.closePath();
  return [shape];
}

export function ExtrudedProjectLogo({
  svgSrc,
  visible,
  accentColor = '#2563eb',
  className = '',
}: ExtrudedProjectLogoProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const visibleRef = useRef(visible);
  const pointerNormRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const renderReadyRef = useRef(false);
  const resumeLoopRef = useRef<(() => void) | null>(null);

  const [svgAvailable, setSvgAvailable] = useState(false);
  const [useCssFallback, setUseCssFallback] = useState(false);

  visibleRef.current = visible;

  // Track subtle global pointer position while visible so 3D extrusion shifts perspective gently
  useEffect(() => {
    if (!visible) {
      pointerNormRef.current = { x: 0, y: 0 };
      return;
    }
    const onMove = (e: PointerEvent) => {
      const nx = (e.clientX / Math.max(1, window.innerWidth)) * 2 - 1;
      const ny = (e.clientY / Math.max(1, window.innerHeight)) * 2 - 1;
      pointerNormRef.current = { x: nx, y: ny };
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  }, [visible]);

  useEffect(() => {
    if (visible && resumeLoopRef.current) {
      resumeLoopRef.current();
    }
  }, [visible]);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount || !svgSrc) {
      setSvgAvailable(false);
      return;
    }

    let cancelled = false;
    setSvgAvailable(false);
    setUseCssFallback(false);
    renderReadyRef.current = false;

    let renderer: THREE.WebGLRenderer | null = null;
    let envTarget: THREE.WebGLRenderTarget | null = null;
    let rafId = 0;
    let ro: ResizeObserver | null = null;
    const geometries: THREE.BufferGeometry[] = [];
    const materials: THREE.Material[] = [];

    const setupScene = async () => {
      let svgText = '';
      try {
        const res = await fetch(svgSrc);
        if (!res.ok) return;
        svgText = await res.text();
        if (!svgText || !/<svg[\s>]/i.test(svgText)) return;
      } catch {
        return;
      }

      if (cancelled || !mountRef.current) return;

      const loader = new SVGLoader();
      const svgData = loader.parse(svgText);
      const shapesWithColor: Array<{ shape: THREE.Shape; isStroke: boolean }> = [];

      svgData.paths.forEach((path) => {
        const style = (path.userData?.style ?? {}) as {
          fill?: string;
          stroke?: string;
          strokeWidth?: number | string;
        };
        const fill = style.fill;
        const stroke = style.stroke;

        if (fill !== 'none') {
          const filledShapes = SVGLoader.createShapes(path);
          filledShapes.forEach((shape) => {
            shapesWithColor.push({ shape, isStroke: false });
          });
        }

        if (
          (fill === 'none' || !fill) &&
          stroke &&
          stroke !== 'none'
        ) {
          const strokeWidth = Math.max(1.5, Number(style.strokeWidth) || 3);
          path.subPaths.forEach((subPath) => {
            const pts = subPath.getPoints(20);
            const ribbonShapes = buildStrokeRibbonShapes(
              pts,
              strokeWidth * 0.5,
              Boolean((subPath as unknown as { autoClose?: boolean }).autoClose)
            );
            ribbonShapes.forEach((shape) => {
              shapesWithColor.push({ shape, isStroke: true });
            });
          });
        }
      });

      setSvgAvailable(true);

      if (shapesWithColor.length === 0) {
        setUseCssFallback(true);
        return;
      }

      const isSoftwareGl = detectSoftwareWebGL();
      try {
        renderer = new THREE.WebGLRenderer({
          alpha: true,
          antialias: !isSoftwareGl,
          powerPreference: 'high-performance',
        });
      } catch {
        setUseCssFallback(true);
        return;
      }

      if (cancelled) {
        renderer.dispose();
        return;
      }

      const width = Math.max(200, mount.clientWidth || window.innerWidth);
      const height = Math.max(200, mount.clientHeight || window.innerHeight);

      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.18;
      renderer.setClearColor(0x000000, 0);
      renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
      renderer.setSize(width, height, false);
      renderer.domElement.style.width = '100%';
      renderer.domElement.style.height = '100%';
      renderer.domElement.style.display = 'block';
      renderer.domElement.style.pointerEvents = 'none';

      mount.innerHTML = '';
      mount.appendChild(renderer.domElement);

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 100);
      camera.position.set(0, 0, 7.6);

      const pmremGenerator = new THREE.PMREMGenerator(renderer);
      const roomEnv = new RoomEnvironment();
      envTarget = pmremGenerator.fromScene(roomEnv, 0.04);
      scene.environment = envTarget.texture;
      roomEnv.dispose();
      pmremGenerator.dispose();

      // Studio lighting calibrated for translucent frosted sapphire glass extrusion
      const hemi = new THREE.HemisphereLight(0xe0f2fe, 0x0f172a, 1.1);
      scene.add(hemi);

      const keyLight = new THREE.DirectionalLight(0xffffff, 2.3);
      keyLight.position.set(4.5, 6.0, 7.5);
      scene.add(keyLight);

      const rimLight = new THREE.DirectionalLight(new THREE.Color(accentColor), 2.1);
      rimLight.position.set(-5.5, -2.5, -4.0);
      scene.add(rimLight);

      const fillLight = new THREE.DirectionalLight(0x93c5fd, 1.1);
      fillLight.position.set(-4.0, 3.5, 5.0);
      scene.add(fillLight);

      const rootGroup = new THREE.Group();
      const logoGroup = new THREE.Group();

      // Compute raw SVG bounds first so extrusion depth & bevel scale cleanly regardless of SVG units
      const tempGroup = new THREE.Group();
      shapesWithColor.forEach(({ shape }) => {
        const g = new THREE.ShapeGeometry(shape);
        tempGroup.add(new THREE.Mesh(g));
      });
      const rawBox = new THREE.Box3().setFromObject(tempGroup);
      tempGroup.traverse((obj) => {
        if ((obj as THREE.Mesh).isMesh) (obj as THREE.Mesh).geometry.dispose();
      });

      const rawSize = new THREE.Vector3();
      const rawCenter = new THREE.Vector3();
      rawBox.getSize(rawSize);
      rawBox.getCenter(rawCenter);
      const maxSpan = Math.max(rawSize.x, rawSize.y, 1);
      const normScale = 3.9 / maxSpan;
      const extrudeDepth = 0.13 / normScale;
      const bevelSize = 0.007 / normScale;

      const glassMaterial = new THREE.MeshPhysicalMaterial({
        color: new THREE.Color('#dbeafe'),
        emissive: new THREE.Color(accentColor),
        emissiveIntensity: 0.2,
        transparent: true,
        opacity: 0.16,
        roughness: 0.12,
        metalness: 0.06,
        clearcoat: 1.0,
        clearcoatRoughness: 0.08,
        ior: 1.5,
        envMapIntensity: 0.9,
        depthWrite: false,
        side: THREE.DoubleSide,
      });
      materials.push(glassMaterial);

      const edgeMaterial = new THREE.LineBasicMaterial({
        color: 0x93c5fd,
        transparent: true,
        opacity: 0.22,
        depthWrite: false,
      });
      materials.push(edgeMaterial);

      shapesWithColor.forEach(({ shape, isStroke }) => {
        const geo = new THREE.ExtrudeGeometry(shape, {
          depth: isStroke ? extrudeDepth * 0.85 : extrudeDepth,
          bevelEnabled: true,
          bevelThickness: bevelSize,
          bevelSize,
          bevelSegments: 2,
          curveSegments: 16,
        });
        geometries.push(geo);

        const mesh = new THREE.Mesh(geo, glassMaterial);
        mesh.renderOrder = 1;
        logoGroup.add(mesh);

        const edgeGeo = new THREE.EdgesGeometry(geo, 22);
        geometries.push(edgeGeo);
        const lines = new THREE.LineSegments(edgeGeo, edgeMaterial);
        lines.renderOrder = 2;
        logoGroup.add(lines);
      });

      // Center & flip Y (SVG Y-down -> Three.js Y-up)
      logoGroup.position.set(-rawCenter.x * normScale, rawCenter.y * normScale, (-extrudeDepth * 0.5) * normScale);
      logoGroup.scale.set(normScale, -normScale, normScale);
      rootGroup.add(logoGroup);

      // Architectural 3/4 oblique angle showing strong 3D extrusion depth
      rootGroup.rotation.set(-0.2, 0.38, 0);
      scene.add(rootGroup);

      renderReadyRef.current = true;

      let curRotX = -0.2;
      let curRotY = 0.38;
      let curScale = 0.9;
      let elapsed = 0;
      let lastTime = performance.now();
      let isRunning = false;

      const handleResize = () => {
        if (!renderer || !mountRef.current) return;
        const w = Math.max(200, mountRef.current.clientWidth);
        const h = Math.max(200, mountRef.current.clientHeight);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h, false);
        renderer.render(scene, camera);
      };

      ro = new ResizeObserver(handleResize);
      ro.observe(mount);

      const renderFrame = (now: number) => {
        if (cancelled || !renderer) {
          isRunning = false;
          return;
        }
        const dt = Math.min(0.05, Math.max(0.004, (now - lastTime) / 1000));
        lastTime = now;
        elapsed += dt;

        const isShown = visibleRef.current;
        const targetRotX = -0.18 - pointerNormRef.current.y * 0.16 + Math.sin(elapsed * 0.9) * 0.04;
        const targetRotY = 0.38 + pointerNormRef.current.x * 0.24 + Math.cos(elapsed * 0.7) * 0.08;
        const targetScale = isShown ? 1.0 : 0.92;

        curRotX = THREE.MathUtils.damp(curRotX, targetRotX, 6.5, dt);
        curRotY = THREE.MathUtils.damp(curRotY, targetRotY, 6.5, dt);
        curScale = THREE.MathUtils.damp(curScale, targetScale, 8, dt);

        rootGroup.rotation.set(curRotX, curRotY, 0);
        rootGroup.scale.setScalar(curScale);

        renderer.render(scene, camera);

        if (isShown || Math.abs(curScale - targetScale) > 0.004) {
          rafId = requestAnimationFrame(renderFrame);
        } else {
          isRunning = false;
          rafId = 0;
        }
      };

      const ensureRunning = () => {
        if (cancelled || isRunning) return;
        isRunning = true;
        lastTime = performance.now();
        rafId = requestAnimationFrame(renderFrame);
      };

      resumeLoopRef.current = ensureRunning;
      renderer.render(scene, camera);
      if (visibleRef.current) {
        ensureRunning();
      }
    };

    void setupScene();

    return () => {
      cancelled = true;
      resumeLoopRef.current = null;
      if (rafId) cancelAnimationFrame(rafId);
      if (ro) ro.disconnect();
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
      if (envTarget) envTarget.dispose();
      if (renderer) {
        renderer.dispose();
        if (renderer.domElement.parentNode === mount) {
          mount.removeChild(renderer.domElement);
        }
      }
    };
  }, [svgSrc, accentColor]);

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 overflow-hidden transition-opacity duration-300 ease-out ${
        visible && svgAvailable ? 'opacity-100' : 'opacity-0'
      } ${className}`}
    >
      {/* Ambient sapphire glow behind the 3D extruded mark */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 50% 50%, rgba(37, 99, 235, 0.11) 0%, rgba(37, 99, 235, 0.03) 38%, transparent 68%)',
        }}
      />

      {/* WebGL Three.js canvas container */}
      <div
        ref={mountRef}
        className={`pointer-events-none absolute inset-0 ${useCssFallback ? 'hidden' : 'block'}`}
      />

      {/* CSS preserve-3d stacked extrusion fallback if SVG contains no vector paths */}
      {useCssFallback && svgAvailable && (
        <div
          className="pointer-events-none absolute inset-0 flex items-center justify-center"
          style={{ perspective: '1000px' }}
        >
          <div
            className="relative h-[48%] w-[48%]"
            style={{
              transformStyle: 'preserve-3d',
              transform: 'rotateX(12deg) rotateY(-22deg)',
            }}
          >
            {Array.from({ length: CSS_EXTRUSION_LAYERS }, (_, idx) => {
              const z = (idx - CSS_EXTRUSION_LAYERS / 2) * 1.0;
              const isFront = idx === CSS_EXTRUSION_LAYERS - 1;
              return (
                <img
                  key={idx}
                  src={svgSrc}
                  alt=""
                  draggable={false}
                  className="pointer-events-none absolute inset-0 h-full w-full object-contain"
                  style={{
                    transform: `translateZ(${z}px)`,
                    opacity: isFront ? 0.16 : 0.025,
                    filter: isFront
                      ? 'brightness(1.3) drop-shadow(0 0 12px rgba(96, 165, 250, 0.35))'
                      : 'brightness(0.85) saturate(1.3)',
                  }}
                />
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
