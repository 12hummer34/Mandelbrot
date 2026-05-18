use wasm_bindgen::prelude::*;

#[wasm_bindgen]
pub fn mandelbrot_escape(cx: f64, cy: f64, max_iter: u32) -> u32 {
    let mut x = 0.0_f64;
    let mut y = 0.0_f64;
    let mut iter = 0_u32;

    while x * x + y * y <= 4.0 && iter < max_iter {
        let xt = x * x - y * y + cx;
        y = 2.0 * x * y + cy;
        x = xt;
        iter += 1;
    }

    iter
}

#[wasm_bindgen]
pub fn decay_intensity(age_seconds: f64, half_life_seconds: f64, weight: f64) -> f64 {
    if half_life_seconds <= 0.0 {
        return 0.0;
    }

    let decay = 0.5_f64.powf(age_seconds / half_life_seconds);
    weight * decay
}

#[wasm_bindgen]
pub fn color_band(value: f64) -> u8 {
    let clamped = value.clamp(0.0, 1.0);
    (clamped * 255.0).round() as u8
}
