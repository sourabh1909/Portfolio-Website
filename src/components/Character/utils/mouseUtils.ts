import * as THREE from "three";

export interface LookAtState {
  headYaw: number;
  headPitch: number;
  chestYaw: number;
  chestPitch: number;
}

export const createLookAtState = (): LookAtState => ({
  headYaw: 0,
  headPitch: -0.14,
  chestYaw: 0,
  chestPitch: 0,
});

const UP_AXIS = new THREE.Vector3(0, 1, 0);
const RIGHT_AXIS = new THREE.Vector3(1, 0, 0);
const _eyeWorldPos = new THREE.Vector3();
const _eyeNdc = new THREE.Vector3();
const _yawQuat = new THREE.Quaternion();
const _pitchQuat = new THREE.Quaternion();
const _offsetQuat = new THREE.Quaternion();

// Base correction cancels the rig's +7.5 deg downward resting pitch (spine -> spine006)
// so the character faces level at the viewer when the cursor is on his eyes.
const NEUTRAL_HEAD_PITCH = -0.14;
const MAX_HEAD_YAW = 0.52;
const MAX_HEAD_PITCH_UP = 0.34;
const MAX_HEAD_PITCH_DOWN = 0.32;
const MAX_CHEST_YAW = 0.14;
const MAX_CHEST_PITCH = 0.08;

export const handleMouseMove = (
  event: MouseEvent,
  setMousePosition: (x: number, y: number) => void
) => {
  const mouseX = (event.clientX / window.innerWidth) * 2 - 1;
  const mouseY = -(event.clientY / window.innerHeight) * 2 + 1;
  setMousePosition(mouseX, mouseY);
};

export const handleTouchMove = (
  event: TouchEvent,
  setMousePosition: (x: number, y: number) => void
) => {
  if (!event.touches.length) return;
  const mouseX = (event.touches[0].clientX / window.innerWidth) * 2 - 1;
  const mouseY = -(event.touches[0].clientY / window.innerHeight) * 2 + 1;
  setMousePosition(mouseX, mouseY);
};

export const handleTouchEnd = (
  setMousePosition: (
    x: number,
    y: number,
    interpolationX: number,
    interpolationY: number
  ) => void
) => {
  setTimeout(() => {
    setMousePosition(0, 0, 0.03, 0.03);
    setTimeout(() => {
      setMousePosition(0, 0, 0.1, 0.2);
    }, 1000);
  }, 2000);
};

/**
 * Updates and applies cursor-synced look-at rotations onto the head and chest bones
 * AFTER mixer.update(delta), so clamped animations never overwrite or fight tracking.
 */
export const updateCursorLookAt = (
  headBone: THREE.Object3D | null,
  chestBone: THREE.Object3D | null,
  camera: THREE.PerspectiveCamera,
  mouseX: number,
  mouseY: number,
  delta: number,
  state: LookAtState,
  smoothing: number = 10
) => {
  if (!headBone) return;

  const isHero = window.scrollY < 200;
  let targetHeadYaw = 0;
  let targetHeadPitch = 0;
  let targetChestYaw = 0;
  let targetChestPitch = 0;

  if (isHero) {
    // Project the character's actual eye midpoint into screen NDC so looking at
    // forehead / ears / corners tracks relative to his real face position.
    headBone.updateWorldMatrix(true, false);
    _eyeWorldPos.set(0, 1.2, 0.8).applyMatrix4(headBone.matrixWorld);
    _eyeNdc.copy(_eyeWorldPos).project(camera);

    const dx = THREE.MathUtils.clamp(mouseX - _eyeNdc.x, -1.2, 1.2);
    const dy = THREE.MathUtils.clamp(mouseY - _eyeNdc.y, -1.2, 1.2);

    // +Y rotates face screen-right; -X tilts face UP toward cursor above eyes.
    targetHeadYaw = THREE.MathUtils.clamp(dx * 0.52, -MAX_HEAD_YAW, MAX_HEAD_YAW);
    targetHeadPitch =
      NEUTRAL_HEAD_PITCH +
      THREE.MathUtils.clamp(
        -dy * 0.42,
        -MAX_HEAD_PITCH_UP,
        MAX_HEAD_PITCH_DOWN
      );

    targetChestYaw = THREE.MathUtils.clamp(
      dx * 0.16,
      -MAX_CHEST_YAW,
      MAX_CHEST_YAW
    );
    targetChestPitch = THREE.MathUtils.clamp(
      -dy * 0.09,
      -MAX_CHEST_PITCH,
      MAX_CHEST_PITCH
    );
  } else if (window.innerWidth > 1024) {
    // Keep gaze aimed straight/slightly down at the monitor screen in What I Do.
    targetHeadYaw = 0.04;
    targetHeadPitch = 0.16;
  }

  // Frame-rate independent damping tuned to match Cursor.tsx smoothing speed.
  const clampedDelta = Math.min(0.05, Math.max(0, delta));
  const factor = isHero
    ? 1 - Math.exp(-smoothing * clampedDelta)
    : 1 - Math.exp(-2.5 * clampedDelta);

  state.headYaw = THREE.MathUtils.lerp(state.headYaw, targetHeadYaw, factor);
  state.headPitch = THREE.MathUtils.lerp(state.headPitch, targetHeadPitch, factor);
  state.chestYaw = THREE.MathUtils.lerp(state.chestYaw, targetChestYaw, factor);
  state.chestPitch = THREE.MathUtils.lerp(
    state.chestPitch,
    targetChestPitch,
    factor
  );

  if (chestBone) {
    _yawQuat.setFromAxisAngle(UP_AXIS, state.chestYaw);
    _pitchQuat.setFromAxisAngle(RIGHT_AXIS, state.chestPitch);
    _offsetQuat.multiplyQuaternions(_yawQuat, _pitchQuat);
    chestBone.quaternion.multiply(_offsetQuat);
  }

  _yawQuat.setFromAxisAngle(UP_AXIS, state.headYaw);
  _pitchQuat.setFromAxisAngle(RIGHT_AXIS, state.headPitch);
  _offsetQuat.multiplyQuaternions(_yawQuat, _pitchQuat);
  headBone.quaternion.multiply(_offsetQuat);
};
