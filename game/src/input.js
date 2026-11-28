// Keyboard and pointer input, gathered into one small object the game reads:
// jump (Space / ArrowUp / W / click), duck (ArrowDown / S, held), and confirm
// (Enter / Space / click) for starting and restarting.

export function createInput(canvas) {
  const input = {
    jumpPressed: false,   // edge-triggered: true for one frame after a press
    duckHeld: false,
    confirmPressed: false,
    consumeJump() { const v = this.jumpPressed; this.jumpPressed = false; return v; },
    consumeConfirm() { const v = this.confirmPressed; this.confirmPressed = false; return v; },
  };

  const press = () => { input.jumpPressed = true; input.confirmPressed = true; };
  window.addEventListener('keydown', (e) => {
    if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW') {
      if (!e.repeat) press();
      e.preventDefault();
    } else if (e.code === 'Enter') {
      if (!e.repeat) input.confirmPressed = true;
    } else if (e.code === 'ArrowDown' || e.code === 'KeyS') {
      input.duckHeld = true;
      e.preventDefault();
    }
  });
  window.addEventListener('keyup', (e) => {
    if (e.code === 'ArrowDown' || e.code === 'KeyS') input.duckHeld = false;
  });
  canvas.addEventListener('pointerdown', press);
  return input;
}
