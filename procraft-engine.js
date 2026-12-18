/* Optional ProCraft WebAssembly stroke engine for DrawMaster.
   Pointer Events stay in app.js; this module only creates stamps and paints them. */
(() => {
  "use strict";
  let wasm = null;
  let failure = null;
  const ready = import("./procraft-wasm/pkg/drawmaster_procraft_wasm.js")
    .then(async module => {
      await module.default();
      wasm = module;
      return true;
    })
    .catch(error => {
      failure = error;
      console.info("ProCraft WASM is unavailable; DrawMaster's native browser brush remains active.", error);
      return false;
    });

  function pointerCode(pointerType, eraser) {
    if (pointerType === "pen") return eraser ? 2 : 1;
    if (pointerType === "touch") return 0;
    return 3;
  }

  const api = {
    ready,
    get isReady() { return !!wasm; },
    get status() { return wasm ? "ready" : failure ? "fallback" : "loading"; },
    get errorMessage() { return failure?.message || null; },
    get revision() { return wasm?.procraft_revision?.() || null; },

    createStroke(diameter, pointerType, smoothing, eraser) {
      if (!wasm) return null;
      return new wasm.ProCraftStroke(
        Number(diameter) || 6,
        pointerCode(pointerType, eraser),
        Number.isFinite(Number(smoothing)) ? Number(smoothing) : 0.18
      );
    },

    addSample(builder, point) {
      if (!wasm || !builder || !point) return [];
      const radians = Math.PI / 180;
      const tiltX = (Number(point.tiltX) || 0) * radians;
      const tiltY = (Number(point.tiltY) || 0) * radians;
      const tx = Math.tan(tiltX);
      const ty = Math.tan(tiltY);
      const tilt = Math.atan(Math.hypot(tx, ty));
      const azimuth = Math.atan2(tx, ty);
      const pressure = Number.isFinite(point.pressure) ? point.pressure : 0.5;
      const stamps = builder.add_sample(
        point.x, point.y, pressure, tilt, azimuth, 0,
        Number.isFinite(point.time) ? point.time : performance.now()
      );
      return Array.from(stamps);
    },

    finishStroke(builder) {
      return wasm && builder ? Array.from(builder.finish()) : [];
    },

    renderStamps(context, stroke) {
      if (!wasm || stroke?.engine !== "procraft" ||
          !Array.isArray(stroke.procraftStamps) ||
          stroke.procraftStamps.length === 0 ||
          stroke.procraftStamps.length % 7 !== 0) return false;

      const stamps = stroke.procraftStamps;
      const opacity = Number.isFinite(stroke.opacity) ? stroke.opacity : 1;
      const layerAlpha = context.globalAlpha;
      context.save();
      context.fillStyle = stroke.color || "#263754";
      for (let i = 0; i < stamps.length; i += 7) {
        const x = stamps[i], y = stamps[i + 1], radius = stamps[i + 2];
        const alpha = stamps[i + 3], angle = stamps[i + 4];
        const roundness = stamps[i + 5], taper = stamps[i + 6];
        if (![x, y, radius, alpha, angle, roundness, taper].every(Number.isFinite)) continue;
        if (radius <= 0 || alpha <= 0 || taper <= 0 || roundness <= 0) continue;
        context.globalAlpha = layerAlpha * opacity * Math.max(0, Math.min(1, alpha));
        context.translate(x, y);
        context.rotate(angle);
        context.beginPath();
        context.ellipse(0, 0, radius * taper, radius * taper * roundness, 0, 0, Math.PI * 2);
        context.fill();
        context.rotate(-angle);
        context.translate(-x, -y);
      }
      context.restore();
      return true;
    }
  };

  window.DrawMasterProCraft = api;
})();
