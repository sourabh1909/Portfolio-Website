import * as THREE from "three";
import { useRef, useMemo, useState, useEffect } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Environment } from "@react-three/drei";
import { EffectComposer, N8AO } from "@react-three/postprocessing";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  BallCollider,
  Physics,
  RigidBody,
  CylinderCollider,
  RapierRigidBody,
} from "@react-three/rapier";

const SKILL_NAMES = [
  "Python",
  "SQL",
  "JavaScript",
  "Java",
  "React",
  "Node.js",
  "Express.js",
  "FastAPI",
  "PostgreSQL",
  "SQLite",
  "SQLAlchemy",
  "PyTorch",
  "Scikit-learn",
  "RAG",
  "Streamlit",
  "Tailwind",
  "NumPy",
  "Pandas",
  "Matplotlib",
  "Plotly",
  "HTML",
  "CSS",
  "REST APIs",
  "EJS",
  "WebRTC",
  "Git",
  "GitHub",
  "Gemini API",
];

function createTechCanvasTexture(name: string): THREE.Texture {
  // 2:1 equirectangular canvas avoids pole pinching and mirrors the badge on
  // both front (x=256) and back (x=768) of the equator so spheres always read cleanly.
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 512;
  const ctx = canvas.getContext("2d")!;

  const bgGrad = ctx.createLinearGradient(0, 0, 0, 512);
  bgGrad.addColorStop(0, "#cbd5e1");
  bgGrad.addColorStop(0.22, "#f8fafc");
  bgGrad.addColorStop(0.5, "#ffffff");
  bgGrad.addColorStop(0.78, "#f8fafc");
  bgGrad.addColorStop(1, "#cbd5e1");
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, 1024, 512);

  // Subtle equatorial band keeps visual contrast without pole distortion.
  ctx.fillStyle = "rgba(148, 163, 184, 0.14)";
  ctx.fillRect(0, 118, 1024, 2);
  ctx.fillRect(0, 392, 1024, 2);

  const drawBadge = (centerX: number) => {
    ctx.save();
    ctx.translate(centerX, 232);
    ctx.scale(0.82, 0.82);

  if (name === "Python") {
    ctx.scale(2.2, 2.2);
    // Blue snake
    ctx.fillStyle = "#3776AB";
    ctx.beginPath();
    ctx.arc(-10, -10, 15, Math.PI, Math.PI * 1.5);
    ctx.arc(10, -10, 15, Math.PI * 1.5, 0);
    ctx.lineTo(25, 10);
    ctx.arc(10, 10, 15, 0, Math.PI * 0.5);
    ctx.lineTo(-5, 25);
    ctx.arc(-10, 10, 15, Math.PI * 0.5, Math.PI);
    ctx.fill();
    
    // Yellow snake (rotated 180 degrees)
    ctx.fillStyle = "#FFD43B";
    ctx.beginPath();
    ctx.arc(10, 10, 15, 0, Math.PI * 0.5);
    ctx.arc(-10, 10, 15, Math.PI * 0.5, Math.PI);
    ctx.lineTo(-25, -10);
    ctx.arc(-10, -10, 15, Math.PI, Math.PI * 1.5);
    ctx.lineTo(5, -25);
    ctx.arc(10, -10, 15, Math.PI * 1.5, 0);
    ctx.fill();
    
    // Eyes
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.arc(-10, -20, 3, 0, Math.PI * 2);
    ctx.arc(10, 20, 3, 0, Math.PI * 2);
    ctx.fill();
  } else if (name === "SQL") {
    ctx.fillStyle = "#00758F";
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 6;
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.ellipse(0, -40 + i * 40, 70, 25, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      if (i < 2) {
        ctx.fillRect(-70, -40 + i * 40, 140, 40);
      }
    }
  } else if (name === "JavaScript") {
    ctx.fillStyle = "#F7DF1E";
    ctx.beginPath();
    ctx.rect(-80, -80, 160, 160);
    ctx.fill();
    ctx.fillStyle = "#000000";
    ctx.font = "bold 90px system-ui, sans-serif";
    ctx.textAlign = "right";
    ctx.fillText("JS", 70, 60);
  } else if (name === "React") {
    ctx.strokeStyle = "#61DAFB";
    ctx.lineWidth = 8;
    ctx.save();
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.ellipse(0, 0, 30, 85, (i * Math.PI) / 3, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
    ctx.fillStyle = "#61DAFB";
    ctx.beginPath();
    ctx.arc(0, 0, 14, 0, Math.PI * 2);
    ctx.fill();
  } else if (name === "PyTorch") {
    ctx.fillStyle = "#EE4C2C";
    ctx.beginPath();
    ctx.moveTo(0, -90);
    ctx.bezierCurveTo(-50, -30, -70, 20, -30, 60);
    ctx.bezierCurveTo(0, 90, 60, 70, 60, 20);
    ctx.bezierCurveTo(60, -20, 30, -50, 0, -90);
    ctx.fill();
  } else if (name === "Scikit-learn") {
    ctx.fillStyle = "#F8991D";
    ctx.beginPath();
    ctx.arc(-40, -20, 45, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#3776AB";
    ctx.beginPath();
    ctx.arc(40, -20, 45, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#5cb85c";
    ctx.beginPath();
    ctx.arc(0, 35, 45, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 32px system-ui";
    ctx.textAlign = "center";
    ctx.fillText("sk", 0, 5);
  } else if (name === "Express.js") {
    ctx.fillStyle = "#333333";
    ctx.beginPath();
    ctx.arc(0, 0, 80, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#ffffff";
    ctx.font = "300 90px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("ex", 0, 30);
  } else if (name === "FastAPI") {
    ctx.fillStyle = "#009688";
    ctx.beginPath();
    ctx.arc(0, 0, 80, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.moveTo(8, -55);
    ctx.lineTo(-34, 8);
    ctx.lineTo(-2, 8);
    ctx.lineTo(-10, 55);
    ctx.lineTo(34, -8);
    ctx.lineTo(2, -8);
    ctx.closePath();
    ctx.fill();
  } else if (name === "Java") {
    ctx.fillStyle = "#5382A1";
    ctx.beginPath();
    ctx.arc(0, 0, 80, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#F89820";
    ctx.font = "bold 54px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("Java", 0, 18);
  } else if (name === "Node.js") {
    ctx.fillStyle = "#339933";
    ctx.beginPath();
    for (let i = 0; i < 6; i++) {
      const angle = (Math.PI / 3) * i - Math.PI / 2;
      const x = Math.cos(angle) * 82;
      const y = Math.sin(angle) * 82;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 40px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("Node", 0, 14);
  } else if (name === "Tailwind") {
    ctx.strokeStyle = "#38BDF8";
    ctx.lineWidth = 18;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(-68, -14);
    ctx.quadraticCurveTo(-34, -52, 0, -14);
    ctx.quadraticCurveTo(34, 24, 68, -14);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-68, 28);
    ctx.quadraticCurveTo(-34, -10, 0, 28);
    ctx.quadraticCurveTo(34, 66, 68, 28);
    ctx.stroke();
  } else if (name === "SQLAlchemy") {
    ctx.fillStyle = "#D71F00";
    ctx.beginPath();
    ctx.roundRect(-80, -56, 160, 112, 18);
    ctx.fill();
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 46px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("SQLA", 0, 16);
  } else if (name === "RAG") {
    ctx.fillStyle = "#0F172A";
    ctx.beginPath();
    ctx.arc(0, 0, 80, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#22D3EE";
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.arc(0, 0, 68, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = "#22D3EE";
    ctx.font = "900 50px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("RAG", 0, 18);
  } else if (name === "PostgreSQL") {
    ctx.fillStyle = "#336791";
    ctx.beginPath();
    ctx.arc(0, 0, 80, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 52px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("PG", 0, 18);
  } else if (name === "SQLite") {
    ctx.fillStyle = "#003B57";
    ctx.beginPath();
    ctx.roundRect(-75, -60, 150, 120, 20);
    ctx.fill();
    ctx.fillStyle = "#68B5E8";
    ctx.font = "bold 46px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("SQLite", 0, 16);
  } else if (name === "Streamlit") {
    ctx.fillStyle = "#FF4B4B";
    ctx.beginPath();
    ctx.moveTo(0, -80);
    ctx.lineTo(-70, 40);
    ctx.lineTo(70, 40);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.arc(0, 0, 15, 0, Math.PI * 2);
    ctx.fill();
  } else if (name === "NumPy") {
    ctx.fillStyle = "#013243";
    ctx.beginPath();
    ctx.rect(-80, -80, 160, 160);
    ctx.fill();
    ctx.fillStyle = "#4ea5cd";
    ctx.font = "bold 70px system-ui";
    ctx.textAlign = "center";
    ctx.fillText("NP", 0, 25);
  } else if (name === "Pandas") {
    ctx.fillStyle = "#15045C";
    ctx.fillRect(-60, -60, 30, 120);
    ctx.fillRect(-15, -90, 30, 150);
    ctx.fillRect(30, -30, 30, 90);
  } else if (name === "Matplotlib") {
    ctx.strokeStyle = "#11557C";
    ctx.lineWidth = 12;
    ctx.beginPath();
    ctx.moveTo(-90, 50);
    ctx.bezierCurveTo(-45, -90, 0, 90, 90, -50);
    ctx.stroke();
    ctx.fillStyle = "#E34F26";
    ctx.beginPath(); ctx.arc(-90, 50, 14, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#F8991D";
    ctx.beginPath(); ctx.arc(0, 5, 14, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#5cb85c";
    ctx.beginPath(); ctx.arc(90, -50, 14, 0, Math.PI * 2); ctx.fill();
  } else if (name === "Plotly") {
    ctx.fillStyle = "#3F4F75";
    ctx.fillRect(-70, 20, 25, 50);
    ctx.fillStyle = "#6B7D9E";
    ctx.fillRect(-35, -20, 25, 90);
    ctx.fillStyle = "#93A5C4";
    ctx.fillRect(0, -60, 25, 130);
    ctx.fillStyle = "#3F4F75";
    ctx.fillRect(35, 0, 25, 70);
  } else if (name === "HTML") {
    ctx.fillStyle = "#E34F26";
    ctx.beginPath();
    ctx.moveTo(-60, -80);
    ctx.lineTo(60, -80);
    ctx.lineTo(48, 50);
    ctx.lineTo(0, 70);
    ctx.lineTo(-48, 50);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#ffffff";
    ctx.font = "900 80px system-ui";
    ctx.textAlign = "center";
    ctx.fillText("5", 0, 20);
  } else if (name === "CSS") {
    ctx.fillStyle = "#1572B6";
    ctx.beginPath();
    ctx.moveTo(-60, -80);
    ctx.lineTo(60, -80);
    ctx.lineTo(48, 50);
    ctx.lineTo(0, 70);
    ctx.lineTo(-48, 50);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#ffffff";
    ctx.font = "900 80px system-ui";
    ctx.textAlign = "center";
    ctx.fillText("3", 0, 20);
  } else if (name === "REST APIs") {
    ctx.strokeStyle = "#009688";
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.arc(0, 0, 70, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = "#009688";
    ctx.font = "900 45px system-ui";
    ctx.textAlign = "center";
    ctx.fillText("API", 0, 16);
  } else if (name === "EJS") {
    ctx.fillStyle = "#B4CA65";
    ctx.beginPath();
    ctx.arc(0, 0, 80, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 65px system-ui";
    ctx.textAlign = "center";
    ctx.fillText("<% %>", 0, 22);
  } else if (name === "WebRTC") {
    ctx.fillStyle = "#333333";
    ctx.beginPath(); ctx.arc(-30, -10, 45, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#009688";
    ctx.beginPath(); ctx.arc(30, 20, 45, 0, Math.PI * 2); ctx.fill();
  } else if (name === "Git") {
    ctx.fillStyle = "#F05032";
    ctx.beginPath();
    ctx.moveTo(0, -90);
    ctx.lineTo(90, 0);
    ctx.lineTo(0, 90);
    ctx.lineTo(-90, 0);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#ffffff";
    ctx.beginPath(); ctx.arc(0, -30, 12, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(0, 30, 12, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(30, 0, 12, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(0, -30); ctx.lineTo(0, 30);
    ctx.moveTo(0, 0); ctx.lineTo(30, 0);
    ctx.stroke();
  } else if (name === "GitHub") {
    ctx.fillStyle = "#181717";
    ctx.beginPath();
    ctx.arc(0, 0, 80, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 45px system-ui";
    ctx.textAlign = "center";
    ctx.fillText("Git", 0, -10);
    ctx.fillText("Hub", 0, 35);
  } else if (name === "Gemini API") {
    const sparkleGrad = ctx.createLinearGradient(-80, -80, 80, 80);
    sparkleGrad.addColorStop(0, "#1A73E8");
    sparkleGrad.addColorStop(0.5, "#8AB4F8");
    sparkleGrad.addColorStop(1, "#E8F0FE");
    ctx.fillStyle = sparkleGrad;
    ctx.beginPath();
    ctx.moveTo(0, -90);
    ctx.quadraticCurveTo(0, 0, 90, 0);
    ctx.quadraticCurveTo(0, 0, 0, 90);
    ctx.quadraticCurveTo(0, 0, -90, 0);
    ctx.quadraticCurveTo(0, 0, 0, -90);
    ctx.fill();
  }

    ctx.restore();

    ctx.fillStyle = "#1e293b";
    ctx.font = "bold 28px system-ui, -apple-system, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(name.toUpperCase(), centerX, 360);
  };

  drawBadge(256);
  drawBadge(768);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

const sphereGeometry = new THREE.SphereGeometry(1, 28, 28);

const spheres = [...Array(30)].map(() => ({
  scale: [0.7, 1, 0.8, 1, 1][Math.floor(Math.random() * 5)],
  materialIndex: Math.floor(Math.random() * SKILL_NAMES.length),
}));

type SphereProps = {
  scale: number;
  r?: typeof THREE.MathUtils.randFloatSpread;
  material: THREE.MeshPhysicalMaterial;
  isActive: boolean;
};

function SphereGeo({
  scale,
  r = THREE.MathUtils.randFloatSpread,
  material,
  isActive,
}: SphereProps) {
  const api = useRef<RapierRigidBody | null>(null);
  const impulseVec = useMemo(() => new THREE.Vector3(), []);

  useFrame((_state, delta) => {
    if (!isActive || !api.current) return;
    const clampedDelta = Math.min(0.1, delta);
    const pos = api.current.translation();
    impulseVec.set(pos.x, pos.y, pos.z).normalize();
    impulseVec.set(
      impulseVec.x * -50 * clampedDelta * scale,
      impulseVec.y * -150 * clampedDelta * scale,
      impulseVec.z * -50 * clampedDelta * scale
    );

    api.current.applyImpulse(impulseVec, true);
  });

  return (
    <RigidBody
      linearDamping={0.75}
      angularDamping={0.15}
      friction={0.2}
      position={[r(20), r(20) - 25, r(20) - 10]}
      ref={api}
      colliders={false}
    >
      <BallCollider args={[scale]} />
      <CylinderCollider
        rotation={[Math.PI / 2, 0, 0]}
        position={[0, 0, 1.2 * scale]}
        args={[0.15 * scale, 0.275 * scale]}
      />
      <mesh
        castShadow
        receiveShadow
        scale={scale}
        geometry={sphereGeometry}
        material={material}
        rotation={[0.3, 1, 1]}
      />
    </RigidBody>
  );
}

type PointerProps = {
  isActive: boolean;
};

function Pointer({ isActive }: PointerProps) {
  const ref = useRef<RapierRigidBody>(null);
  const vec = useMemo(() => new THREE.Vector3(), []);
  const target = useMemo(() => new THREE.Vector3(), []);

  useFrame(({ pointer, viewport }) => {
    if (!isActive || !ref.current) return;
    target.set(
      (pointer.x * viewport.width) / 2,
      (pointer.y * viewport.height) / 2,
      0
    );
    vec.lerp(target, 0.2);
    ref.current.setNextKinematicTranslation(vec);
  });

  return (
    <RigidBody
      position={[100, 100, 100]}
      type="kinematicPosition"
      colliders={false}
      ref={ref}
    >
      <BallCollider args={[2]} />
    </RigidBody>
  );
}

const TechStack = () => {
  const [isActive, setIsActive] = useState(false);
  const sectionRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const timers: {
      intervals: ReturnType<typeof setInterval>[];
      timeouts: ReturnType<typeof setTimeout>[];
    } = { intervals: [], timeouts: [] };

    const handleScroll = () => {
      const sectionEl = sectionRef.current;
      if (!sectionEl) return;
      const rect = sectionEl.getBoundingClientRect();
      setIsActive(rect.top < window.innerHeight * 1.1 && rect.bottom > 0);
    };

    const headerLinks = document.querySelectorAll(".header a");
    const clickHandlers: { element: HTMLAnchorElement; handler: () => void }[] = [];

    headerLinks.forEach((elem) => {
      const element = elem as HTMLAnchorElement;
      const handler = () => {
        const interval = setInterval(handleScroll, 50);
        timers.intervals.push(interval);
        const timeout = setTimeout(() => {
          clearInterval(interval);
        }, 1200);
        timers.timeouts.push(timeout);
      };
      element.addEventListener("click", handler);
      clickHandlers.push({ element, handler });
    });

    handleScroll();
    // Recalculate pinned ScrollTrigger spacing once the lazy 100vh TechStack mounts.
    ScrollTrigger.refresh();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", handleScroll);
      clickHandlers.forEach(({ element, handler }) => {
        element.removeEventListener("click", handler);
      });
      timers.intervals.forEach(clearInterval);
      timers.timeouts.forEach(clearTimeout);
    };
  }, []);

  const { textures, materials } = useMemo(() => {
    const createdTextures = SKILL_NAMES.map((name) =>
      createTechCanvasTexture(name)
    );
    const createdMaterials = createdTextures.map(
      (texture) =>
        new THREE.MeshPhysicalMaterial({
          map: texture,
          emissive: "#ffffff",
          emissiveMap: texture,
          emissiveIntensity: 0.3,
          metalness: 0.5,
          roughness: 1,
          clearcoat: 0.1,
        })
    );
    return { textures: createdTextures, materials: createdMaterials };
  }, []);

  useEffect(() => {
    return () => {
      textures.forEach((t) => t.dispose());
      materials.forEach((m) => m.dispose());
    };
  }, [textures, materials]);

  return (
    <div className="techstack" ref={sectionRef}>
      <h2> My Techstack</h2>

      <Canvas
        shadows
        gl={{ alpha: true, stencil: false, depth: false, antialias: false }}
        camera={{ position: [0, 0, 20], fov: 32.5, near: 1, far: 100 }}
        onCreated={(state) => (state.gl.toneMappingExposure = 1.5)}
        className="tech-canvas"
      >
        <ambientLight intensity={1} />
        <spotLight
          position={[20, 20, 25]}
          penumbra={1}
          angle={0.2}
          color="white"
          castShadow
          shadow-mapSize={[512, 512]}
        />
        <directionalLight position={[0, 5, -4]} intensity={2} />
        <Physics gravity={[0, 0, 0]}>
          <Pointer isActive={isActive} />
          {spheres.map((props, i) => (
            <SphereGeo
              key={i}
              scale={props.scale}
              material={materials[props.materialIndex]}
              isActive={isActive}
            />
          ))}
        </Physics>
        <Environment
          files="/models/char_enviorment.hdr"
          environmentIntensity={0.5}
          environmentRotation={[0, 4, 2]}
        />
        <EffectComposer enableNormalPass={false}>
          <N8AO color="#0f002c" aoRadius={2} intensity={1.15} />
        </EffectComposer>
      </Canvas>
    </div>
  );
};

export default TechStack;
