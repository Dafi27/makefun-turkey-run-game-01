// Keyboard and mouse input: one object, edge-triggered presses the game reads each frame.

export function createInput(canvas) {
  const input = {
    left: false,
    right: false,
    jumpPressed: false,
    slideHeld: false,
    jumpQueued: false,
    anyPressed: false,
    mouseX: 0,
    mouseY: 0,
    mouseClicked: false,
    clickX: 0,
    clickY: 0,
  };

  const keyMap = {
    ArrowUp: 'jump',
    KeyW: 'jump',
    Space: 'jump',
    ArrowDown: 'slide',
    KeyS: 'slide',
    ArrowLeft: 'left',
    ArrowRight: 'right',
    KeyA: 'left',
    KeyD: 'right',
  };

  function press(action) {
    input.anyPressed = true;
    if (action === 'jump') {
      input.jumpPressed = true;
      input.jumpQueued = true;
    }
    if (action === 'slide') input.slideHeld = true;
    if (action === 'left') input.left = true;
    if (action === 'right') input.right = true;
  }

  function release(action) {
    if (action === 'slide') input.slideHeld = false;
    if (action === 'left') input.left = false;
    if (action === 'right') input.right = false;
  }

  window.addEventListener('keydown', (event) => {
    const action = keyMap[event.code];
    if (!action) return;
    event.preventDefault();
    if (!event.repeat) press(action);
  });
  window.addEventListener('keyup', (event) => {
    const action = keyMap[event.code];
    if (action) release(action);
  });

  function canvasPos(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * canvas.width,
      y: ((event.clientY - rect.top) / rect.height) * canvas.height,
    };
  }

  canvas.addEventListener('pointerdown', (event) => {
    const pos = canvasPos(event);
    input.mouseX = pos.x;
    input.mouseY = pos.y;
    input.mouseClicked = true;
    input.clickX = pos.x;
    input.clickY = pos.y;
    input.jumpQueued = true;
    input.anyPressed = true;
  });
  canvas.addEventListener('pointermove', (event) => {
    const pos = canvasPos(event);
    input.mouseX = pos.x;
    input.mouseY = pos.y;
  });

  // The game loop calls this after reading the frame's input.
  input.endFrame = function endFrame() {
    input.jumpPressed = false;
    input.mouseClicked = false;
    input.anyPressed = false;
  };

  return input;
}
