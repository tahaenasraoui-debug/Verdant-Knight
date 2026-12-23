/**
 * Live In-App Field Lens Viewfinder (WebRTC getUserMedia) with instant file/camera fallback.
 * Safely manages stream lifecycles, live preview classification, and centered square capture.
 */

let activeStream = null;
let previewInterval = null;

export function stopActiveLensStream() {
  if (previewInterval) {
    clearInterval(previewInterval);
    previewInterval = null;
  }
  if (activeStream) {
    try {
      activeStream.getTracks().forEach((tr) => tr.stop());
    } catch (err) {}
    activeStream = null;
  }
}

export async function openLiveLensModal({
  modalBox,
  openModal,
  closeModal,
  onCaptureDataUrl,
  onChooseFileFallback,
  classifyPreviewFrame,
  sfx,
}) {
  if (!modalBox) return;
  stopActiveLensStream();

  modalBox.innerHTML = `<div class="lens-modal">
    <div class="panel-head" style="margin-bottom:8px;">
      <h2 id="modalTitle" class="pixel-h" style="font-size:1.3rem;">Field Lens Viewfinder</h2>
      <span class="hud-font muted-note" id="lensStatusTag" style="font-size:11px;">INITIALIZING</span>
    </div>
    <div class="lens-modal-stage">
      <video id="lensVideo" autoplay playsinline muted></video>
      <div class="lens-reticle" aria-hidden="true"></div>
      <div class="lens-fallback-msg hidden" id="lensFallbackMsg"></div>
    </div>
    <div class="hud-chip hud-font" id="lensPreviewTag" style="justify-content:center;width:100%;margin:8px 0;">Point camera at bark, leaves, stones, blooms, or fungi</div>
    <div style="display:grid;gap:8px;">
      <button type="button" class="px-btn green block" id="btnLensCapture" disabled>Capture Specimen</button>
      <div style="display:flex;gap:8px;">
        <button type="button" class="px-btn wood" id="btnLensFallback" style="flex:2;">Upload / System Camera</button>
        <button type="button" class="px-btn ghost" id="btnLensClose" style="flex:1;">Close</button>
      </div>
    </div>
  </div>`;

  const videoEl = modalBox.querySelector('#lensVideo');
  const captureBtn = modalBox.querySelector('#btnLensCapture');
  const fallbackBtn = modalBox.querySelector('#btnLensFallback');
  const closeBtn = modalBox.querySelector('#btnLensClose');
  const statusEl = modalBox.querySelector('#lensStatusTag');
  const previewEl = modalBox.querySelector('#lensPreviewTag');
  const msgEl = modalBox.querySelector('#lensFallbackMsg');
  const reticleEl = modalBox.querySelector('.lens-reticle');
  let previewBusy = false;

  const shutdown = () => {
    stopActiveLensStream();
    previewBusy = false;
    if (videoEl) videoEl.srcObject = null;
  };

  closeBtn.addEventListener('click', () => {
    sfx?.click?.();
    shutdown();
    closeModal();
  });

  fallbackBtn.addEventListener('click', () => {
    sfx?.click?.();
    shutdown();
    closeModal();
    onChooseFileFallback?.();
  });

  openModal();

  const canCamera =
    typeof navigator !== 'undefined' &&
    Boolean(navigator.mediaDevices) &&
    typeof navigator.mediaDevices.getUserMedia === 'function';

  if (!canCamera) {
    statusEl.textContent = 'NO LIVE FEED';
    msgEl.textContent = 'This browser has no live camera view. Use Upload / System Camera below.';
    msgEl.classList.remove('hidden');
    return;
  }

  try {
    activeStream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: { ideal: 'environment' }, width: { ideal: 640 }, height: { ideal: 640 } },
      audio: false,
    });
    // The viewfinder may have been closed while the permission prompt was open.
    if (!modalBox.contains(videoEl)) {
      stopActiveLensStream();
      return;
    }
    videoEl.srcObject = activeStream;
    await videoEl.play().catch(() => {});
    statusEl.textContent = 'LIVE VIEW';
    captureBtn.disabled = false;
  } catch (err) {
    statusEl.textContent = 'PERMISSION / NO CAM';
    msgEl.textContent = 'The camera is blocked or missing. Allow it in your browser settings, or use Upload / System Camera below.';
    msgEl.classList.remove('hidden');
    shutdown();
    return;
  }

  const grabSquareDataUrl = (size = 512) => {
    if (!videoEl || !videoEl.videoWidth || !videoEl.videoHeight) return null;
    const vw = videoEl.videoWidth;
    const vh = videoEl.videoHeight;
    const side = Math.min(vw, vh);
    const sx = (vw - side) / 2;
    const sy = (vh - side) / 2;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(videoEl, sx, sy, side, side, 0, 0, size, size);
    return { canvas, dataUrl: canvas.toDataURL('image/jpeg', 0.85) };
  };

  if (typeof classifyPreviewFrame === 'function') {
    previewInterval = setInterval(async () => {
      if (previewBusy || !activeStream || !videoEl.videoWidth) return;
      previewBusy = true;
      try {
        const snap = grabSquareDataUrl(256);
        if (!snap) return;
        const guess = await classifyPreviewFrame(snap.canvas, snap.dataUrl);
        if (guess && previewEl && modalBox.contains(previewEl)) {
          const accepted = typeof guess === 'object' ? Boolean(guess.accepted) : true;
          const text = typeof guess === 'object' ? guess.text : String(guess);
          if (text) previewEl.textContent = text;
          if (reticleEl) {
            reticleEl.classList.toggle('locked', accepted);
            reticleEl.classList.toggle('rejected', !accepted);
          }
        }
      } catch (err) {
      } finally {
        previewBusy = false;
      }
    }, 1100);
  }

  captureBtn.addEventListener('click', () => {
    const snap = grabSquareDataUrl();
    if (!snap) return;
    sfx?.find?.();
    shutdown();
    closeModal();
    onCaptureDataUrl?.(snap.dataUrl);
  });
}
