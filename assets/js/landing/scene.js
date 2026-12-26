// Wafer and package share one stage: the wafer (WebGL) hands over to the package (2D canvas) while the die is attached.
import { createWafer } from "./wafer.js";
import { createPackage } from "./package.js";
export function createScene(waferCanvas, packCanvas, box, fallback) {
  const wafer = createWafer(waferCanvas, box), pack = createPackage(packCanvas, box);
  let packed = false;
  return {
    gl: !!wafer,
    resize() { wafer?.resize(); pack.resize(); },
    pace(ms) { wafer?.pace(ms); },
    draw(v) {
      const out = Math.min(1, v.attach * 2.4);
      waferCanvas.style.opacity = fallback.style.opacity = 1 - out;
      if (out < 1) wafer?.draw({ ...v, tiltY: v.tiltY + Math.PI * v.thin, size: v.size * (1 - .15 * v.dice) * (1 + .5 * out) });
      if (v.attach > 0) { pack.draw({ ...v, yaw: (v.tiltY - .16) * .8 + .16 * Math.sin((v.spin + .35) * 6) }); packed = true; } else if (packed) { pack.clear(); packed = false; }
    },
    dispose() { wafer?.dispose(); },
  };
}
