// Welcome page integration of Lens, MIT © 2026 DayDreamInAReverie.
import { createGlassSystem } from './lens/runtime.js';
import { createLensSurface } from './lens/internal/lens-surface.js';

const stage = document.querySelector('.home-lens .hp-wrapper');
const background = document.querySelector('.home-page-background');

if (stage && background) {
  const image = new Image();
  const source = getComputedStyle(background).backgroundImage.match(/^url\(["']?(.*?)["']?\)$/)?.[1];
  image.crossOrigin = 'anonymous';
  image.onload = () => {
    const canvas = document.createElement('canvas');
    canvas.dataset.lgViewport = 'fixed';
    try {
      // Keep the existing links and dropdown handlers on the glass surfaces.
      for (const element of stage.querySelectorAll('.home-glass-nav, .main-button')) {
        const isButton = element.matches('.main-button');
        const surface = createLensSurface({
          kind: isButton ? 'button' : 'panel',
          motion: isButton ? 'press' : 'none',
        });
        element.classList.add('lg-surface');
        Object.assign(element.dataset, surface.element.dataset);
      }

      stage.prepend(canvas);
      const system = createGlassSystem(stage, {
        canvas,
        material: { refraction: 0.82, blur: 0.12, dispersion: 0.22, tint: 0.08 },
        motion: false,
        elasticity: 0.35,
        audio: { enabled: false, storage: null },
        artwork(ctx, { width, height }) {
          // Match the fixed CSS wallpaper's centered cover crop and overlay.
          const scale = Math.max(width / image.naturalWidth, height / image.naturalHeight);
          const w = image.naturalWidth * scale;
          const h = image.naturalHeight * scale;
          ctx.drawImage(image, (width - w) / 2, (height - h) / 2, w, h);
          const shade = ctx.createLinearGradient(0, 0, 0, height);
          shade.addColorStop(0, 'rgba(9,21,35,.12)');
          shade.addColorStop(0.35, 'rgba(9,21,35,.08)');
          shade.addColorStop(1, 'rgba(9,21,35,.5)');
          ctx.fillStyle = shade;
          ctx.fillRect(0, 0, width, height);
        },
      });
      window.addEventListener('pagehide', event => {
        if (!event.persisted) system.destroy();
      });
    } catch (error) {
      canvas.remove();
      stage.classList.remove('webgl-ready');
      stage.classList.add('fallback');
      console.warn('Lens enhancement unavailable. Using CSS glass.', error);
    }
  };
  if (source) image.src = source;
}
