
export function setupControls({ joystick, runButton, jumpButton, canvas }) {
  const state = {
    x: 0,
    y: 0,
    running: false,
    jumping: false,
    cameraX: 0
  };

  let dragging = false;
  let startX = 0;
  let startY = 0;

  joystick.addEventListener("pointerdown", (event) => {
    dragging = true;
    joystick.setPointerCapture(event.pointerId);
    startX = event.clientX;
    startY = event.clientY;
  });

  joystick.addEventListener("pointermove", (event) => {
    if (!dragging) return;

    const dx = event.clientX - startX;
    const dy = event.clientY - startY;
    const distance = Math.min(45, Math.hypot(dx, dy));
    const angle = Math.atan2(dy, dx);

    state.x = Math.cos(angle) * distance / 45;
    state.y = Math.sin(angle) * distance / 45;
  });

  function stopJoystick() {
    dragging = false;
    state.x = 0;
    state.y = 0;
  }

  joystick.addEventListener("pointerup", stopJoystick);
  joystick.addEventListener("pointercancel", stopJoystick);

  runButton.addEventListener("pointerdown", () => {
    state.running = true;
  });

  ["pointerup", "pointercancel", "pointerleave"].forEach(event => {
    runButton.addEventListener(event, () => {
      state.running = false;
    });
  });

  jumpButton.addEventListener("click", () => {
    state.jumping = true;
  });

  canvas.addEventListener("pointerdown", event => {
    if (event.clientX > window.innerWidth / 2) {
      state.cameraX = event.clientX;
    }
  });

  canvas.addEventListener("pointermove", event => {
    if (event.buttons && event.clientX > window.innerWidth / 2) {
      state.cameraX = event.clientX;
    }
  });

  return state;
}
