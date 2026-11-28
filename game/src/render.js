// Everything the player sees, drawn on one canvas: a farm at golden hour, the
// turkey and the farmer as flat cartoon figures with running legs, the oven,
// the swinging carving knife, crates and corn, and the three screens (title,
// caught, escaped) around the run. render.js only reads the world; world.js
// owns every rule.

import { ESCAPE_DISTANCE, GROUND_Y, TURKEY_X, VIEW } from './config.js';
import { OBSTACLE_KINDS } from './world.js';

const SKY_TOP = '#f7b733';
const SKY_BOTTOM = '#fde9c8';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawSky(ctx, frame) {
  const g = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
  g.addColorStop(0, SKY_TOP);
  g.addColorStop(1, SKY_BOTTOM);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW.width, GROUND_Y);
  // Sun, low and big.
  ctx.fillStyle = '#fff3b0';
  ctx.beginPath(); ctx.arc(1090, 130, 62, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ffe66d';
  ctx.beginPath(); ctx.arc(1090, 130, 48, 0, Math.PI * 2); ctx.fill();
  // Clouds drifting slowly against the scroll.
  ctx.fillStyle = 'rgba(255,255,255,.85)';
  for (let i = 0; i < 4; i++) {
    const cx = ((i * 360 + 140 - frame * 0.35) % (VIEW.width + 260) + VIEW.width + 260) % (VIEW.width + 260) - 130;
    const cy = 70 + (i % 3) * 52;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 62, 20, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + 38, cy + 5, 44, 15, 0, 0, Math.PI * 2);
    ctx.ellipse(cx - 42, cy + 6, 40, 13, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawBarn(ctx, scrollX) {
  // A red barn and silo parallax past, far behind the fence.
  const bx = VIEW.width - ((scrollX * 0.25) % (VIEW.width + 700)) + 350;
  ctx.fillStyle = '#b3392e';
  ctx.fillRect(bx, GROUND_Y - 240, 230, 240);
  ctx.fillStyle = '#8e2a21';
  ctx.beginPath();
  ctx.moveTo(bx - 18, GROUND_Y - 240); ctx.lineTo(bx + 115, GROUND_Y - 330); ctx.lineTo(bx + 248, GROUND_Y - 240);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#f5e9d3';
  ctx.fillRect(bx + 82, GROUND_Y - 130, 66, 130);
  ctx.strokeStyle = '#8e2a21'; ctx.lineWidth = 6;
  ctx.strokeRect(bx + 82, GROUND_Y - 130, 66, 130);
  ctx.beginPath(); ctx.moveTo(bx + 82, GROUND_Y - 130); ctx.lineTo(bx + 148, GROUND_Y); ctx.moveTo(bx + 148, GROUND_Y - 130); ctx.lineTo(bx + 82, GROUND_Y); ctx.stroke();
  ctx.fillStyle = '#c0c6cc';
  ctx.fillRect(bx + 290, GROUND_Y - 300, 74, 300);
  ctx.fillStyle = '#9aa1a8';
  ctx.beginPath(); ctx.arc(bx + 327, GROUND_Y - 300, 37, Math.PI, 0); ctx.fill();
}

function drawGround(ctx, scrollX) {
  ctx.fillStyle = '#8a5a2b';
  ctx.fillRect(0, GROUND_Y, VIEW.width, VIEW.height - GROUND_Y);
  ctx.fillStyle = '#a06a35';
  ctx.fillRect(0, GROUND_Y, VIEW.width, 14);
  // Dirt speckles scrolling at full speed sell the run.
  ctx.fillStyle = 'rgba(60,35,10,.35)';
  for (let i = 0; i < 26; i++) {
    const x = ((i * 173 + 40 - scrollX) % (VIEW.width + 60) + VIEW.width + 60) % (VIEW.width + 60) - 30;
    const y = GROUND_Y + 34 + (i * 37) % 110;
    ctx.fillRect(x, y, 16 + (i % 3) * 7, 4);
  }
  // The fence the turkey must outrun, posts scrolling at half speed.
  ctx.fillStyle = '#d9c9a3';
  const postGap = 92;
  const off = -((scrollX * 0.55) % postGap);
  for (let x = off; x < VIEW.width + postGap; x += postGap) {
    ctx.fillRect(x, GROUND_Y - 96, 13, 96);
  }
  ctx.fillRect(0, GROUND_Y - 84, VIEW.width, 9);
  ctx.fillRect(0, GROUND_Y - 44, VIEW.width, 9);
}

function drawTurkey(ctx, world) {
  const t = world.turkey;
  const x = TURKEY_X;
  const y = t.y;
  const ducking = t.ducking;
  const bob = world.state === 'playing' && y >= GROUND_Y && !ducking ? Math.sin(t.runPhase) * 3 : 0;
  const bodyY = y - (ducking ? 40 : 62) + bob;
  ctx.save();
  if (world.frame < world.invincibleUntil && Math.floor(world.frame / 5) % 2 === 0 && world.state === 'playing') {
    ctx.globalAlpha = 0.45; // stumble grace flicker
  }
  // Legs, scissoring as it runs.
  ctx.strokeStyle = '#e8862e';
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  if (y >= GROUND_Y && !ducking) {
    const s = Math.sin(t.runPhase) * 17;
    ctx.beginPath(); ctx.moveTo(x - 6, y - 18); ctx.lineTo(x - 6 + s, y); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x + 12, y - 18); ctx.lineTo(x + 12 - s, y); ctx.stroke();
  } else {
    ctx.beginPath(); ctx.moveTo(x - 6, y - 14); ctx.lineTo(x - 2, y); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x + 12, y - 14); ctx.lineTo(x + 18, y); ctx.stroke();
  }
  // Tail feathers, fanned up behind the body.
  const featherCols = ['#5d3a1a', '#96622c', '#7a4a21', '#96622c', '#5d3a1a'];
  for (let i = 0; i < 5; i++) {
    const ang = Math.PI * (0.78 + i * 0.16) + (ducking ? 0.3 : 0); // from up-left to left-down
    const fx = x - 16 + Math.cos(ang) * 30;
    const fy = bodyY - 8 + Math.sin(ang) * 30;
    ctx.save();
    ctx.translate(fx, fy);
    ctx.rotate(ang + Math.PI / 2);
    ctx.fillStyle = featherCols[i];
    ctx.beginPath(); ctx.ellipse(0, 0, 11, 27, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#c89b62';
    ctx.beginPath(); ctx.ellipse(0, -14, 6, 9, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
  // Body.
  ctx.fillStyle = '#8a5a2b';
  ctx.beginPath(); ctx.ellipse(x, bodyY, ducking ? 52 : 46, ducking ? 26 : 34, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#a06a35';
  ctx.beginPath(); ctx.ellipse(x + 6, bodyY + 6, 34, 22, 0, 0, Math.PI * 2); ctx.fill();
  // Wing.
  ctx.fillStyle = '#6e4520';
  ctx.beginPath(); ctx.ellipse(x - 2, bodyY + 2, 24, 14, -0.3, 0, Math.PI * 2); ctx.fill();
  // Neck and head, stretched forward when ducking.
  const headX = x + (ducking ? 58 : 40);
  const headY = bodyY - (ducking ? 6 : 30);
  ctx.strokeStyle = '#8a5a2b';
  ctx.lineWidth = 13;
  ctx.beginPath(); ctx.moveTo(x + 26, bodyY - 8); ctx.lineTo(headX - 6, headY + 6); ctx.stroke();
  ctx.fillStyle = '#96622c';
  ctx.beginPath(); ctx.arc(headX, headY, 17, 0, Math.PI * 2); ctx.fill();
  // Wattle and beak.
  ctx.fillStyle = '#d23b2e';
  ctx.beginPath(); ctx.ellipse(headX + 6, headY + 10, 5, 9, 0.3, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#f2a007';
  ctx.beginPath();
  ctx.moveTo(headX + 14, headY - 2); ctx.lineTo(headX + 32, headY + 3); ctx.lineTo(headX + 14, headY + 8);
  ctx.closePath(); ctx.fill();
  // Eye (blinks shut now and then).
  ctx.fillStyle = '#14100c';
  if (t.blink > 6) { ctx.beginPath(); ctx.arc(headX + 4, headY - 4, 3.4, 0, Math.PI * 2); ctx.fill(); }
  else ctx.fillRect(headX, headY - 5, 8, 2.4);
  ctx.restore();
}

function drawFarmer(ctx, world) {
  const x = TURKEY_X - world.farmerGap;
  const y = GROUND_Y;
  if (x < -120) return;
  const s = Math.sin(world.farmerPhase) * 15;
  // Legs in overalls.
  ctx.strokeStyle = '#33548a';
  ctx.lineWidth = 11;
  ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x - 4, y - 62); ctx.lineTo(x - 4 + s, y); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + 14, y - 62); ctx.lineTo(x + 14 - s, y); ctx.stroke();
  // Boots.
  ctx.fillStyle = '#3a2a16';
  ctx.fillRect(x - 12 + s, y - 8, 20, 8);
  ctx.fillRect(x + 6 - s, y - 8, 20, 8);
  // Body: overalls and a plaid shirt.
  ctx.fillStyle = '#33548a';
  roundRect(ctx, x - 22, y - 128, 56, 70, 8); ctx.fill();
  ctx.fillStyle = '#c23b2e';
  roundRect(ctx, x - 26, y - 152, 64, 34, 8); ctx.fill();
  // Reaching arm, grabbing for the turkey.
  ctx.strokeStyle = '#c23b2e';
  ctx.lineWidth = 10;
  ctx.beginPath(); ctx.moveTo(x + 26, y - 140); ctx.lineTo(x + 62, y - 118 + Math.sin(world.farmerPhase * 0.7) * 6); ctx.stroke();
  ctx.fillStyle = '#e8b98a';
  ctx.beginPath(); ctx.arc(x + 66, y - 116 + Math.sin(world.farmerPhase * 0.7) * 6, 8, 0, Math.PI * 2); ctx.fill();
  // Head, straw hat, determined scowl.
  ctx.fillStyle = '#e8b98a';
  ctx.beginPath(); ctx.arc(x + 4, y - 172, 21, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#e8c832';
  ctx.fillRect(x - 26, y - 188, 60, 8);
  roundRect(ctx, x - 13, y - 208, 34, 22, 5); ctx.fill();
  ctx.strokeStyle = '#14100c';
  ctx.lineWidth = 2.6;
  ctx.beginPath(); ctx.moveTo(x - 4, y - 176); ctx.lineTo(x + 4, y - 173); ctx.moveTo(x + 16, y - 176); ctx.lineTo(x + 8, y - 173); ctx.stroke();
  ctx.beginPath(); ctx.arc(x + 6, y - 158, 6, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke();
}

function drawOven(ctx, ob) {
  const spec = OBSTACLE_KINDS.oven;
  const x = ob.x, y = GROUND_Y - spec.height;
  ctx.fillStyle = '#4a4f57';
  roundRect(ctx, x, y, spec.width, spec.height, 8); ctx.fill();
  ctx.fillStyle = '#2c2f34';
  roundRect(ctx, x + 12, y + 26, spec.width - 24, 40, 6); ctx.fill();
  // Firelight in the oven window.
  const flick = 0.75 + Math.random() * 0.001; // steady glow; kept deterministic-looking
  ctx.fillStyle = '#ff7b24';
  ctx.globalAlpha = 0.85;
  ctx.beginPath(); ctx.ellipse(x + spec.width / 2, y + 52, 22, 11, 0, 0, Math.PI * 2); ctx.fill();
  ctx.globalAlpha = 1;
  ctx.fillStyle = '#787f88';
  ctx.fillRect(x, y + 8, spec.width, 8);
  for (let i = 0; i < 3; i++) {
    ctx.fillStyle = '#22252a';
    ctx.beginPath(); ctx.arc(x + 22 + i * 26, y + 12, 4.5, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = '#c8ccd2';
  ctx.fillRect(x + 14, y + 30, spec.width - 28, 5);
  void flick;
}

function drawKnife(ctx, ob, frame) {
  const x = ob.x + 15;
  const sway = Math.sin(frame * 0.06 + ob.x * 0.01) * 0.16;
  // The branch it hangs from.
  ctx.strokeStyle = '#5d3a1a';
  ctx.lineWidth = 13;
  ctx.beginPath(); ctx.moveTo(x - 90, GROUND_Y - 262); ctx.quadraticCurveTo(x, GROUND_Y - 282, x + 110, GROUND_Y - 258); ctx.stroke();
  ctx.save();
  ctx.translate(x, GROUND_Y - 258);
  ctx.rotate(sway);
  // String, handle, and the long carving blade pointing down.
  ctx.strokeStyle = '#333';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 34); ctx.stroke();
  ctx.fillStyle = '#7a4a21';
  roundRect(ctx, -7, 34, 14, 40, 6); ctx.fill();
  ctx.fillStyle = '#d7dde3';
  ctx.beginPath();
  ctx.moveTo(-8, 74); ctx.lineTo(9, 74); ctx.lineTo(9, 138); ctx.quadraticCurveTo(9, 168, -2, 178); ctx.quadraticCurveTo(-8, 150, -8, 120);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,.55)';
  ctx.fillRect(-4, 80, 4, 84);
  ctx.restore();
}

function drawCrate(ctx, ob) {
  const spec = OBSTACLE_KINDS.crate;
  const x = ob.x, y = GROUND_Y - spec.height;
  ctx.fillStyle = '#b5853f';
  roundRect(ctx, x, y, spec.width, spec.height, 5); ctx.fill();
  ctx.strokeStyle = '#8a5a2b';
  ctx.lineWidth = 6;
  ctx.strokeRect(x + 5, y + 5, spec.width - 10, spec.height - 10);
  ctx.beginPath();
  ctx.moveTo(x + 5, y + 5); ctx.lineTo(x + spec.width - 5, y + spec.height - 5);
  ctx.moveTo(x + spec.width - 5, y + 5); ctx.lineTo(x + 5, y + spec.height - 5);
  ctx.stroke();
  ctx.fillStyle = '#8a5a2b';
  ctx.font = '800 17px Trebuchet MS, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('FEED', x + spec.width / 2, y + spec.height / 2 + 6);
}

function drawCorn(ctx, corn) {
  const { x, y } = corn;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(-0.5);
  ctx.fillStyle = '#3f7d2c';
  ctx.beginPath(); ctx.ellipse(-8, 8, 12, 5, -0.7, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(8, 8, 12, 5, 0.7, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#f7c531';
  ctx.beginPath(); ctx.ellipse(0, 0, 9, 17, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#e8a90c';
  for (let r = -1; r <= 1; r++) for (let cix = -1; cix <= 1; cix++) {
    ctx.beginPath(); ctx.arc(cix * 5, r * 8, 1.7, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

function drawHud(ctx, world) {
  // Score card, top left.
  ctx.fillStyle = 'rgba(20,14,8,.72)';
  roundRect(ctx, 18, 16, 300, 92, 10); ctx.fill();
  ctx.fillStyle = '#ffd23e';
  ctx.font = '800 30px Trebuchet MS, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(`SCORE ${Math.floor(world.score)}`, 36, 54);
  ctx.fillStyle = '#f5e9d3';
  ctx.font = '700 21px Trebuchet MS, sans-serif';
  ctx.fillText(`🌽 × ${world.cornEaten}`, 36, 88);
  // Lives, top right as turkey heads.
  ctx.fillStyle = 'rgba(20,14,8,.72)';
  roundRect(ctx, VIEW.width - 218, 16, 200, 52, 10); ctx.fill();
  ctx.fillStyle = '#f5e9d3';
  ctx.font = '800 21px Trebuchet MS, sans-serif';
  ctx.fillText('LIVES', VIEW.width - 198, 50);
  for (let i = 0; i < 3; i++) {
    ctx.fillStyle = i < world.lives ? '#e8862e' : 'rgba(255,255,255,.25)';
    ctx.beginPath(); ctx.arc(VIEW.width - 108 + i * 34, 42, 11, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = i < world.lives ? '#f2a007' : 'rgba(255,255,255,.25)';
    ctx.beginPath();
    const hx = VIEW.width - 108 + i * 34;
    ctx.moveTo(hx + 8, 38); ctx.lineTo(hx + 18, 42); ctx.lineTo(hx + 8, 46); ctx.closePath(); ctx.fill();
  }
  // The road to freedom, top centre: a progress bar with a forest at the end.
  const barW = 430, barX = (VIEW.width - barW) / 2, barY = 20;
  ctx.fillStyle = 'rgba(20,14,8,.72)';
  roundRect(ctx, barX - 12, barY - 4, barW + 24, 62, 10); ctx.fill();
  ctx.fillStyle = '#5d3a1a';
  roundRect(ctx, barX, barY + 18, barW, 14, 7); ctx.fill();
  ctx.fillStyle = '#7dd87d';
  const fill = Math.min(1, world.distanceM / ESCAPE_DISTANCE);
  if (fill > 0) { roundRect(ctx, barX, barY + 18, barW * fill, 14, 7); ctx.fill(); }
  ctx.fillStyle = '#f5e9d3';
  ctx.font = '800 19px Trebuchet MS, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(`${Math.floor(world.distanceM)} m of ${ESCAPE_DISTANCE} m to Freedom Forest 🌲`, VIEW.width / 2, barY + 12);
  // Farmer closeness warning.
  if (world.farmerGap < 190 && world.state === 'playing') {
    ctx.fillStyle = '#ff5a47';
    ctx.font = '900 24px Trebuchet MS, sans-serif';
    ctx.fillText("HE'S RIGHT BEHIND YOU!", VIEW.width / 2, 116);
  }
  if (world.stumbleFlash > 0) {
    ctx.fillStyle = `rgba(210,40,20,${world.stumbleFlash / 26})`;
    ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  }
}

function banner(ctx, title, titleColour, lines, button) {
  ctx.fillStyle = 'rgba(24,15,7,.55)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.fillStyle = '#fdf6e3';
  roundRect(ctx, VIEW.width / 2 - 400, 96, 800, 424, 18); ctx.fill();
  ctx.strokeStyle = '#5b3a1e';
  ctx.lineWidth = 5;
  roundRect(ctx, VIEW.width / 2 - 400, 96, 800, 424, 18); ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = titleColour;
  ctx.font = '900 64px Trebuchet MS, sans-serif';
  ctx.fillText(title, VIEW.width / 2, 196);
  ctx.fillStyle = '#43301c';
  ctx.font = '600 25px Trebuchet MS, sans-serif';
  lines.forEach((line, i) => ctx.fillText(line, VIEW.width / 2, 258 + i * 38));
  ctx.fillStyle = '#b3231b';
  roundRect(ctx, VIEW.width / 2 - 170, 428, 340, 62, 12); ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = '800 27px Trebuchet MS, sans-serif';
  ctx.fillText(button, VIEW.width / 2, 468);
}

/** Draw the whole scene for the world's current state. */
export function drawWorld(ctx, world, scrollX) {
  drawSky(ctx, world.frame);
  drawBarn(ctx, scrollX);
  drawGround(ctx, scrollX);
  for (const corn of world.corns) drawCorn(ctx, corn);
  for (const ob of world.obstacles) {
    if (ob.kind === 'oven') drawOven(ctx, ob);
    else if (ob.kind === 'knife') drawKnife(ctx, ob, world.frame);
    else drawCrate(ctx, ob);
  }
  drawFarmer(ctx, world);
  drawTurkey(ctx, world);
  if (world.state !== 'title') drawHud(ctx, world);

  if (world.state === 'title') {
    banner(ctx, '🦃 TURKEY RUN', '#b3231b', [
      'Thanksgiving is coming — and you are the main course.',
      'Outrun the farmer for 1,000 m to Freedom Forest.',
      'Jump the ovens and crates. Duck the carving knives.',
      'Grab corn for points. Three stumbles and you are caught!',
    ], 'CLICK OR PRESS ENTER');
  } else if (world.state === 'caught') {
    banner(ctx, 'CAUGHT!', '#b3231b', [
      `The farmer got his Thanksgiving dinner at ${Math.floor(world.distanceM)} m.`,
      `Final score: ${world.finalScore}   ·   Corn gobbled: ${world.cornEaten}`,
      'So close to Freedom Forest. Run it back?',
    ], 'RUN AGAIN — ENTER');
  } else if (world.state === 'escaped') {
    banner(ctx, '🎉 ESCAPED!', '#2e7d32', [
      `1,000 m! The turkey reached Freedom Forest, free and feathered.`,
      `Final score: ${world.finalScore}   ·   Corn gobbled: ${world.cornEaten}`,
      'No turkey on that table this Thanksgiving.',
    ], 'RUN AGAIN — ENTER');
  }
}
