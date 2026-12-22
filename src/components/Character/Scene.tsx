import { useEffect, useRef } from "react";
import * as THREE from "three";
import setCharacter from "./utils/character";
import setLighting from "./utils/lighting";
import { useLoading } from "../../context/LoadingProvider";
import handleResize from "./utils/resizeUtils";
import {
  handleMouseMove,
  handleTouchEnd,
  handleTouchMove,
  createLookAtState,
  updateCursorLookAt,
} from "./utils/mouseUtils";
import setAnimations from "./utils/animationUtils";
import { setProgress } from "../Loading";
import { clearCharTimelineInterval } from "../utils/GsapScroll";

const Scene = () => {
  const canvasDiv = useRef<HTMLDivElement | null>(null);
  const hoverDivRef = useRef<HTMLDivElement>(null);
  const { setLoading } = useLoading();

  useEffect(() => {
    let isMounted = true;
    if (canvasDiv.current) {
      const rect = canvasDiv.current.getBoundingClientRect();
      const container = { width: rect.width, height: rect.height };
      const aspect = container.width / container.height;
      const scene = new THREE.Scene();

      const renderer = new THREE.WebGLRenderer({
        alpha: true,
        antialias: true,
      });
      renderer.setSize(container.width, container.height);
      renderer.setPixelRatio(window.devicePixelRatio);
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1;
      canvasDiv.current.appendChild(renderer.domElement);

      const camera = new THREE.PerspectiveCamera(14.5, aspect, 0.1, 1000);
      camera.position.z = 10;
      camera.position.set(0, 13.1, 24.7);
      camera.zoom = 1.1;
      camera.updateProjectionMatrix();

      const canvasElement = canvasDiv.current;
      
      let characterObj: THREE.Object3D | null = null;
      let chestBone: THREE.Object3D | null = null;
      let headBone: THREE.Object3D | null = null;
      let screenLight: THREE.Object3D | null = null;
      let mixer: THREE.AnimationMixer;

      const clock = new THREE.Clock();

      const light = setLighting(scene);
      const progress = setProgress((value) => setLoading(value));
      const { loadCharacter } = setCharacter(renderer, scene, camera);

      let handleResizeCallback: (() => void) | null = null;
      let hoverCleanup: (() => void) | undefined;
      let introTimer: ReturnType<typeof setTimeout> | undefined;
      let blinkTimer: ReturnType<typeof setTimeout> | undefined;

      loadCharacter()
        .then((gltf) => {
          if (!isMounted) return;
          if (gltf) {
            const animations = setAnimations(gltf);
            if (hoverDivRef.current) {
              hoverCleanup = animations.hover(gltf, hoverDivRef.current);
            }
            mixer = animations.mixer;
            characterObj = gltf.scene;
            scene.add(characterObj);
            headBone = characterObj.getObjectByName("spine006") || null;
            chestBone = characterObj.getObjectByName("spine003") || null;
            screenLight = characterObj.getObjectByName("screenlight") || null;
            progress.loaded().then(() => {
              if (!isMounted) return;
              introTimer = setTimeout(() => {
                if (!isMounted) return;
                light.turnOnLights();
                blinkTimer = animations.startIntro();
              }, 2500);
            });
            handleResizeCallback = () => {
              if (canvasElement && characterObj) {
                handleResize(renderer, camera, { current: canvasElement }, characterObj);
              }
            };
            window.addEventListener("resize", handleResizeCallback);
          } else {
            progress.clear();
          }
        })
        .catch((err) => {
          console.error("Failed to initialize 3D character:", err);
          if (isMounted) {
            progress.clear();
          }
        });

      let mouse = { x: 0, y: 0 };
      const lookAtState = createLookAtState();
      const savedChestQuat = new THREE.Quaternion();
      const savedHeadQuat = new THREE.Quaternion();
      let hasSavedChest = false;
      let hasSavedHead = false;

      const onMouseMove = (event: MouseEvent) => {
        handleMouseMove(event, (x, y) => (mouse = { x, y }));
      };
      let debounce: ReturnType<typeof setTimeout> | undefined;
      const onTouchMove = (e: TouchEvent) => {
        handleTouchMove(e, (x, y) => (mouse = { x, y }));
      };
      let activeTouchEl: HTMLElement | null = null;
      const onTouchStart = (event: TouchEvent) => {
        const element = event.target as HTMLElement | null;
        if (activeTouchEl) {
          activeTouchEl.removeEventListener("touchmove", onTouchMove);
          activeTouchEl = null;
        }
        clearTimeout(debounce);
        debounce = setTimeout(() => {
          if (element) {
            activeTouchEl = element;
            element.addEventListener("touchmove", onTouchMove, { passive: true });
          }
        }, 200);
      };

      const onTouchEnd = () => {
        clearTimeout(debounce);
        if (activeTouchEl) {
          activeTouchEl.removeEventListener("touchmove", onTouchMove);
          activeTouchEl = null;
        }
        handleTouchEnd((x, y) => {
          if (!isMounted) return;
          mouse = { x, y };
        });
      };

      document.addEventListener("mousemove", onMouseMove);
      const landingDiv = document.getElementById("landingDiv");
      if (landingDiv) {
        landingDiv.addEventListener("touchstart", onTouchStart, { passive: true });
        landingDiv.addEventListener("touchend", onTouchEnd);
      }

      let animationFrameId: number;
      let elapsedTime = 0;
      const animate = () => {
        if (!isMounted) return;
        animationFrameId = requestAnimationFrame(animate);
        const delta = clock.getDelta();
        elapsedTime += delta;

        // 1. Restore pure animated base pose so look-at offsets never accumulate
        if (chestBone && hasSavedChest) {
          chestBone.quaternion.copy(savedChestQuat);
        }
        if (headBone && hasSavedHead) {
          headBone.quaternion.copy(savedHeadQuat);
        }

        // 2. Advance GLTF animations first
        if (mixer) {
          mixer.update(delta);
        }

        // 3. Snapshot animated pose before layering cursor look-at
        if (chestBone) {
          savedChestQuat.copy(chestBone.quaternion);
          hasSavedChest = true;
        }
        if (headBone) {
          savedHeadQuat.copy(headBone.quaternion);
          hasSavedHead = true;
        }

        if (characterObj) {
          // Natural idle breathing movement
          characterObj.position.y = Math.sin(elapsedTime * 1.5) * 0.08;
        }

        // 4. Layer smooth, frame-rate independent head & subtle torso look-at on top
        if (headBone) {
          updateCursorLookAt(
            headBone,
            chestBone,
            camera,
            mouse.x,
            mouse.y,
            delta,
            lookAtState,
            10
          );
          if (screenLight) {
            light.setPointLight(screenLight);
          }
        }
        renderer.render(scene, camera);
      };
      animate();
      return () => {
        isMounted = false;
        progress.cancel();
        clearTimeout(debounce);
        if (introTimer) clearTimeout(introTimer);
        if (blinkTimer) clearTimeout(blinkTimer);
        hoverCleanup?.();
        if (activeTouchEl) {
          activeTouchEl.removeEventListener("touchmove", onTouchMove);
          activeTouchEl = null;
        }
        light.dispose();
        clearCharTimelineInterval();
        scene.clear();
        renderer.dispose();
        cancelAnimationFrame(animationFrameId);
        if (handleResizeCallback) {
          window.removeEventListener("resize", handleResizeCallback);
        }
        if (canvasElement && canvasElement.contains(renderer.domElement)) {
          canvasElement.removeChild(renderer.domElement);
        }
        document.removeEventListener("mousemove", onMouseMove);
        if (landingDiv) {
          landingDiv.removeEventListener("touchstart", onTouchStart);
          landingDiv.removeEventListener("touchend", onTouchEnd);
        }
      };
    }
  }, [setLoading]);

  return (
    <>
      <div className="character-container">
        <div className="character-model" ref={canvasDiv}>
          <div className="character-rim"></div>
          <div className="character-hover" ref={hoverDivRef}></div>
        </div>
      </div>
    </>
  );
};

export default Scene;
