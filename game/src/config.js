// Turkey Run — tuning constants for the whole game, in one place.

export const VIEW = { width: 1280, height: 800 };
export const GROUND_Y = 648;            // the dirt line the runners stand on
export const GRAVITY = 0.85;            // px per frame^2 pulling jumpers down
export const JUMP_VELOCITY = -17.5;     // the turkey's leap
export const START_SPEED = 6.2;         // world scroll speed at the gun
export const MAX_SPEED = 12.5;          // ... and at full panic
export const SPEED_RAMP = 0.0016;       // speed gained per frame
export const ESCAPE_DISTANCE = 1000;    // metres to the Freedom Forest fence gap
export const METRES_PER_PIXEL = 0.055;  // scroll pixels counted as metres
export const TURKEY_X = 300;            // the turkey's fixed screen x; the world moves
export const FARMER_START_GAP = 250;    // how far behind the farmer starts, in px
export const FARMER_MIN_GAP = 120;      // he never quite gives up...
export const FARMER_MAX_GAP = 430;      // ...but a clean run opens this much daylight
export const LIVES = 3;                 // stumbles the turkey can afford
export const CORN_SCORE = 25;           // points per corn cob gobbled
export const METRE_SCORE = 1;           // points per metre escaped
