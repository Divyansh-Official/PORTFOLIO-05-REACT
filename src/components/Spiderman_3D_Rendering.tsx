import { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import {
  Environment,
  Float,
  Html,
  OrbitControls,
  PerspectiveCamera,
  useFBX,
} from '@react-three/drei';
import * as THREE from 'three';

interface FbxSpiderStageProps {
  modelPath: string;
  className?: string;
}

function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReduced(media.matches);

    update();
    media.addEventListener('change', update);

    return () => {
      media.removeEventListener('change', update);
    };
  }, []);

  return reduced;
}

function useModelAvailability(modelPath: string) {
  const [status, setStatus] = useState<'checking' | 'ready' | 'missing'>('checking');

  useEffect(() => {
    let active = true;

    const checkModel = async () => {
      try {
        const response = await fetch(modelPath, {
          method: 'HEAD',
          cache: 'no-store',
        });

        if (!active) return;
        setStatus(response.ok ? 'ready' : 'missing');
      } catch {
        if (!active) return;
        setStatus('missing');
      }
    };

    checkModel();

    return () => {
      active = false;
    };
  }, [modelPath]);

  return status;
}

function Loader() {
  return (
    <Html center>
      <div className="rounded-full border border-white/15 bg-slate-950/85 px-4 py-2 text-xs font-semibold uppercase tracking-[0.22em] text-cyan-100 shadow-[0_0_30px_rgba(34,211,238,0.18)] backdrop-blur-md">
        Loading 3D Model...
      </div>
    </Html>
  );
}

function MissingModel() {
  return (
    <div className="flex h-full w-full items-center justify-center rounded-[2rem] border border-red-500/20 bg-slate-950/90 text-center">
      <div className="px-6">
        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-red-400">
          Model Not Found
        </p>
        <p className="mt-3 text-sm text-slate-300">
          Make sure the FBX file exists at:
        </p>
        <p className="mt-2 rounded-lg bg-black/30 px-3 py-2 text-xs text-cyan-300">
          /3D/Spiderman.fbx
        </p>
      </div>
    </div>
  );
}

function SpiderModel({ modelPath }: { modelPath: string }) {
  const groupRef = useRef<THREE.Object3D>(null);
  const fbx = useFBX(modelPath);
  const reducedMotion = usePrefersReducedMotion();

  const model = useMemo(() => {
    const cloned = fbx.clone(true);

    cloned.traverse((child) => {
      if (child instanceof THREE.Mesh) {
        child.castShadow = true;
        child.receiveShadow = true;

        if (Array.isArray(child.material)) {
          child.material = child.material.map((material) => material.clone());
        } else if (child.material) {
          child.material = child.material.clone();
        }
      }
    });

    const box = new THREE.Box3().setFromObject(cloned);
    const center = box.getCenter(new THREE.Vector3());
    const size = box.getSize(new THREE.Vector3());

    const maxDim = Math.max(size.x, size.y, size.z) || 1;
    const scale = 2.6 / maxDim;

    cloned.position.sub(center);
    cloned.position.y -= size.y * scale * 0.42;
    cloned.scale.setScalar(scale);
    cloned.rotation.y = Math.PI * 0.12;

    return cloned;
  }, [fbx]);

  useFrame((state) => {
    if (!groupRef.current || reducedMotion) return;

    const t = state.clock.getElapsedTime();
    groupRef.current.rotation.y = Math.PI * 0.12 + Math.sin(t * 0.7) * 0.18;
    groupRef.current.rotation.x = Math.sin(t * 0.45) * 0.04;
  });

  return <primitive ref={groupRef} object={model} />;
}

export default function FbxSpiderStage({
  modelPath,
  className = '',
}: FbxSpiderStageProps) {
  const modelStatus = useModelAvailability(modelPath);

  if (modelStatus === 'missing') {
    return <MissingModel />;
  }

  return (
    <div
      className={`relative h-[26rem] w-full max-w-[30rem] overflow-hidden rounded-[2rem] border border-white/15 bg-[radial-gradient(circle_at_top,rgba(34,211,238,0.12),rgba(15,23,42,0.88)_45%,rgba(2,6,23,0.98))] shadow-[0_30px_120px_rgba(0,0,0,0.55)] backdrop-blur-xl ${className}`}
    >
      <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(135deg,rgba(255,255,255,0.14),transparent_35%,rgba(59,130,246,0.06)_70%,rgba(239,68,68,0.08))]" />

      <div className="pointer-events-none absolute inset-x-6 top-4 z-10 flex items-center justify-between text-[10px] font-semibold uppercase tracking-[0.22em] text-white/70">
        <span>3D Showcase</span>
        <span>FBX Spider-Man</span>
      </div>

      <Canvas dpr={[1, 1.75]} gl={{ antialias: true, alpha: true }} shadows>
        <PerspectiveCamera makeDefault position={[0, 1.15, 5.6]} fov={32} />

        <color attach="background" args={['#000000']} />
        <fog attach="fog" args={['#020617', 7, 14]} />

        <ambientLight intensity={1.15} color="#bfe6ff" />

        <directionalLight
          position={[4, 8, 5]}
          intensity={2.6}
          color="#ffffff"
          castShadow
          shadow-mapSize-width={1024}
          shadow-mapSize-height={1024}
        />

        <spotLight
          position={[-5, 6, 4]}
          intensity={45}
          angle={0.28}
          penumbra={0.8}
          color="#60a5fa"
        />

        <pointLight position={[0, 1.5, 3]} intensity={14} color="#38bdf8" />
        <pointLight position={[1.5, 0.8, -2]} intensity={10} color="#ef4444" />

        <Suspense fallback={<Loader />}>
          <Float speed={1.4} rotationIntensity={0.18} floatIntensity={0.35} enabled>
            <group position={[0, -1.4, 0]}>
              <SpiderModel modelPath={modelPath} />
            </group>
          </Float>

          <Environment preset="city" />
        </Suspense>

        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.95, 0]} receiveShadow>
          <circleGeometry args={[3.2, 64]} />
          <shadowMaterial transparent opacity={0.26} />
        </mesh>

        <OrbitControls
          enablePan={false}
          enableZoom={false}
          minPolarAngle={Math.PI / 2.2}
          maxPolarAngle={Math.PI / 1.95}
          autoRotate
          autoRotateSpeed={0.8}
        />
      </Canvas>

      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-[linear-gradient(to_top,rgba(2,6,23,0.95),transparent)]" />
    </div>
  );
}