/**
 * On-device vision engine: loads the MobileCLIP-S0 image encoder on request,
 * reports progress, and judges photos. Photos never leave the device.
 */
import { analyzePhotoTexture, evaluateZeroShotEmbedding } from './game-logic.js';
import { VISION_MODEL_ID, getDecodedVisionPrompts } from './vision-prompts.js';

export const TRANSFORMERS_URL = 'https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.8.1';
const MODEL_CACHE = 'transformers-cache';
/** Above this, running the model on every preview frame would freeze the viewfinder. */
const LIVE_PREVIEW_MAX_MS = 350;

export async function isModelCached() {
  try {
    if (!(await caches.has(MODEL_CACHE))) return false;
    const keys = await (await caches.open(MODEL_CACHE)).keys();
    return keys.some((r) => r.url.includes(VISION_MODEL_ID) && r.url.includes('/onnx/'));
  } catch {
    return false;
  }
}

/** WebGPU half precision needs both an adapter and the shader-f16 feature. */
async function supportsFp16WebGpu() {
  try {
    const adapter = await navigator.gpu?.requestAdapter();
    return Boolean(adapter?.features.has('shader-f16'));
  } catch {
    return false;
  }
}

export function createVisionEngine({ onChange } = {}) {
  let processor = null;
  let model = null;
  let RawImage = null;
  let loading = null;
  let lastInferenceMs = null;
  const state = { status: 'idle', progress: 0 }; // idle | loading | webgpu | wasm | failed

  const set = (patch) => {
    Object.assign(state, patch);
    onChange?.(state);
  };

  async function loadModel() {
    set({ status: 'loading', progress: 0 });
    try {
      const lib = await import(TRANSFORMERS_URL);
      lib.env.allowLocalModels = false;
      const progress_callback = (info) => {
        if (info?.status !== 'progress' || !info.file?.endsWith('.onnx') || !Number.isFinite(info.progress)) return;
        const pct = Math.min(99, Math.floor(info.progress));
        if (pct > state.progress) set({ progress: pct });
      };
      const nextProcessor = await lib.AutoProcessor.from_pretrained(VISION_MODEL_ID);
      const load = (device, dtype) =>
        lib.CLIPVisionModelWithProjection.from_pretrained(VISION_MODEL_ID, { device, dtype, progress_callback });

      let device = 'wasm';
      let nextModel = null;
      if (await supportsFp16WebGpu()) {
        try {
          nextModel = await load('webgpu', 'fp16');
          device = 'webgpu';
        } catch (err) {
          console.warn('WebGPU vision init failed, using WASM:', err);
          set({ progress: 0 });
        }
      }
      nextModel ??= await load('wasm', 'fp32');
      RawImage = lib.RawImage;
      processor = nextProcessor;
      model = nextModel;
      set({ status: device, progress: 100 });
      return true;
    } catch (err) {
      console.warn('Vision AI could not load:', err);
      set({ status: 'failed', progress: 0 });
      return false;
    }
  }

  function load() {
    if (model) return Promise.resolve(true);
    loading ??= loadModel().finally(() => {
      loading = null;
    });
    return loading;
  }

  /**
   * Judges a photo. Returns the zero-shot verdict, or `needsName: true` when no
   * model is available and the player should say what they found.
   */
  async function classify({ rgba48, dataUrl, waitMs = 0 }) {
    const texture = analyzePhotoTexture(rgba48, 48, 48);
    if (!texture.usable) {
      return { accepted: false, method: model ? 'ai' : 'named', reason: texture.reason, elKey: null };
    }
    if (!model && loading && waitMs > 0) {
      await Promise.race([loading, new Promise((r) => setTimeout(r, waitMs))]);
    }
    if (model) {
      try {
        const started = performance.now();
        const inputs = await processor(await RawImage.fromURL(dataUrl));
        const { image_embeds } = await model(inputs);
        lastInferenceMs = performance.now() - started;
        return evaluateZeroShotEmbedding(image_embeds.normalize().data, getDecodedVisionPrompts(), { texture });
      } catch (err) {
        console.warn('Vision AI inference failed:', err);
      }
    }
    return { accepted: false, needsName: true, method: 'named', elKey: null };
  }

  return {
    load,
    classify,
    get status() { return state.status; },
    get progress() { return state.progress; },
    get ready() { return Boolean(model); },
    /** WASM only qualifies once a real capture has shown the device is fast enough. */
    get canPreview() {
      return Boolean(model) && (state.status === 'webgpu' || (lastInferenceMs !== null && lastInferenceMs < LIVE_PREVIEW_MAX_MS));
    },
  };
}
