//! Narrow JavaScript/WASM bridge to ProCraft's platform-independent stroke builder.
//!
//! The browser remains responsible for DOM pointer delivery and canvas rendering. This crate
//! only converts validated browser samples into ProCraft brush stamps; it is not an input-event
//! controller or a renderer.

use procraft_engine::{
    brush::Brush,
    geom::Vec2,
    input::{Pointer, Sample},
    stroke::{Stamp, StrokeBuilder},
};
use wasm_bindgen::prelude::*;

const POINTER_FINGER: u8 = 0;
const POINTER_STYLUS: u8 = 1;
const POINTER_STYLUS_ERASER: u8 = 2;
const POINTER_MOUSE: u8 = 3;

/// The pinned upstream engine revision used by this adapter.
#[wasm_bindgen]
pub fn procraft_revision() -> String {
    "b87e46843b9886d3769586dd6bd41aaba6deb9cd".to_owned()
}

/// A ProCraft round-pen stroke. Input positions are in the canvas' backing-store coordinate
/// system, not CSS pixels. Angles are radians and time is a monotonic millisecond timestamp.
#[wasm_bindgen]
pub struct ProCraftStroke {
    builder: StrokeBuilder,
}

#[wasm_bindgen]
impl ProCraftStroke {
    /// Create a stroke using ProCraft's standard round pen.
    ///
    /// Pointer kinds: 0 finger, 1 stylus, 2 stylus eraser, 3 mouse. Unknown kinds safely use mouse.
    #[wasm_bindgen(constructor)]
    pub fn new(diameter: f32, pointer_kind: u8, smoothing: f32) -> ProCraftStroke {
        let pointer = match pointer_kind {
            POINTER_FINGER => Pointer::Finger,
            POINTER_STYLUS => Pointer::Stylus,
            POINTER_STYLUS_ERASER => Pointer::StylusEraser,
            POINTER_MOUSE => Pointer::Mouse,
            _ => Pointer::Mouse,
        };
        let mut brush = Brush::round_pen();
        if smoothing.is_finite() {
            brush.streamline = smoothing.clamp(0.0, 1.0);
        }
        ProCraftStroke {
            builder: StrokeBuilder::new(brush, diameter, pointer),
        }
    }

    /// Add one browser input sample. The returned Float32Array is a sequence of 7-float stamps:
    /// x, y, radius, alpha, angle, roundness, taper.
    ///
    /// Non-finite input is ignored. Pressure is clamped to 0..1. For finger and mouse input,
    /// ProCraft's pointer type controls whether pressure is used.
    pub fn add_sample(
        &mut self,
        x: f32,
        y: f32,
        pressure: f32,
        tilt: f32,
        azimuth: f32,
        roll: f32,
        time_ms: f64,
    ) -> Vec<f32> {
        if ![x, y, pressure, tilt, azimuth, roll].iter().all(|value| value.is_finite())
            || !time_ms.is_finite()
        {
            return Vec::new();
        }

        let mut sample = Sample::at(
            Vec2::new(x, y),
            pressure.clamp(0.0, 1.0),
            time_ms.max(0.0),
        );
        sample.tilt = tilt;
        sample.azimuth = azimuth;
        sample.roll = roll;

        pack_stamps(self.builder.add(std::slice::from_ref(&sample)))
    }

    /// Finish the stroke and return its complete, final stamp sequence. Call this once on pointer
    /// up; replace the preview's incremental stamp list with this final sequence to apply taper.
    pub fn finish(&mut self) -> Vec<f32> {
        pack_stamps(self.builder.finish())
    }
}

fn pack_stamps(stamps: Vec<Stamp>) -> Vec<f32> {
    let mut packed = Vec::with_capacity(stamps.len().saturating_mul(7));
    for stamp in stamps {
        packed.extend_from_slice(&[
            stamp.center.x,
            stamp.center.y,
            stamp.radius.max(0.0),
            stamp.alpha.clamp(0.0, 1.0),
            stamp.angle,
            stamp.roundness.clamp(0.0, 1.0),
            stamp.taper.clamp(0.0, 1.0),
        ]);
    }
    packed
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn round_pen_accepts_mouse_samples_and_finishes_a_stroke() {
        let mut stroke = ProCraftStroke::new(8.0, POINTER_MOUSE, 0.18);
        let _preview = stroke.add_sample(10.0, 10.0, 0.5, 0.0, 0.0, 0.0, 1.0);
        let _preview = stroke.add_sample(40.0, 24.0, 0.5, 0.0, 0.0, 0.0, 17.0);
        let final_stamps = stroke.finish();

        assert!(!final_stamps.is_empty());
        assert_eq!(final_stamps.len() % 7, 0);
        assert!(final_stamps.iter().all(|value| value.is_finite()));
    }

    #[test]
    fn stylus_pressure_is_accepted_and_invalid_samples_are_ignored() {
        let mut stroke = ProCraftStroke::new(10.0, POINTER_STYLUS, 0.18);
        assert!(stroke
            .add_sample(f32::NAN, 10.0, 0.8, 0.0, 0.0, 0.0, 1.0)
            .is_empty());

        let _preview = stroke.add_sample(12.0, 12.0, 0.8, 0.2, 0.4, 0.0, 2.0);
        let final_stamps = stroke.finish();

        assert!(!final_stamps.is_empty());
        assert_eq!(final_stamps.len() % 7, 0);
    }

    #[test]
    fn finger_input_uses_the_finger_pointer_profile() {
        let mut stroke = ProCraftStroke::new(6.0, POINTER_FINGER, 0.18);
        let _preview = stroke.add_sample(2.0, 3.0, 1.0, 0.0, 0.0, 0.0, 1.0);
        assert!(!stroke.finish().is_empty());
    }
}
