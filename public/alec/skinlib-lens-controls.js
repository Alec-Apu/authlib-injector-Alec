import { createComponent } from './lens/components.js';
import { createGlassSystem } from './lens/runtime.js';
import { createLensSurface } from './lens/internal/lens-surface.js';
import { opticalSelection } from './lens/internal/optics.js';
import { addOpticalRim } from './lens/optical-components.js';

const { currentUid } = JSON.parse(document.getElementById('blessing-extra').textContent);
const library = document.querySelector('.skinlib-list .content-wrapper');
let controls;

// Blessing listens for query strings in popstate and writes the resulting URL itself.
function applyFilter(name, value) {
  const params = new URLSearchParams(location.search);
  if (value === null) params.delete(name);
  else params.set(name, value);
  params.set('page', '1');

  // The native handler calls decodeURIComponent again after reading this field.
  const keyword = params.get('keyword');
  if (keyword) params.set('keyword', encodeURIComponent(keyword));
  const event = new PopStateEvent('popstate', { state: params.toString() });
  // Batch the filter and page reset to avoid requesting the previous page first.
  const dispatch = () => window.dispatchEvent(event);
  if (window.ReactDOM?.unstable_batchedUpdates) window.ReactDOM.unstable_batchedUpdates(dispatch);
  else dispatch();
}

function drawBackground(ctx, { width, height }) {
  const dark = document.body.classList.contains('dark-mode');
  const gradient = ctx.createLinearGradient(0, 0, width, height);
  gradient.addColorStop(0, dark ? '#262626' : '#f5f5f5');
  gradient.addColorStop(1, dark ? '#191919' : '#ffffff');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, width, height);
}

function createUploaderToggle(label) {
  const { element } = createLensSurface({
    tag: 'button', className: 'lg-choice', kind: 'chip', motion: 'tether',
  });
  element.type = 'button';
  element.textContent = label;
  addOpticalRim(element);
  element.addEventListener('click', () => {
    const active = element.getAttribute('aria-pressed') === 'true';
    applyFilter('uploader', active ? null : currentUid);
  });
  return element;
}

function mount(toolbar, buttons) {
  const [likes, time, mine] = buttons;
  const host = document.createElement('div');
  host.className = 'skinlib-lens-controls';
  const dock = createComponent('dock', {
    label: library.querySelector('h1').textContent,
    value: likes.classList.contains('active') ? 'likes' : 'time',
    options: [
      { value: 'likes', label: likes.textContent },
      { value: 'time', label: time.textContent },
    ],
    onChange: value => applyFilter('sort', value),
  });
  dock.element.querySelectorAll('.lg-icon').forEach(icon => icon.remove());
  host.append(dock.element);
  const toggle = currentUid ? createUploaderToggle(mine.textContent) : null;
  if (toggle) host.append(toggle);
  toolbar.after(host);

  const system = createGlassSystem(host, {
    material: 'clear',
    motion: false,
    elasticity: 0.3,
    audio: { enabled: false, storage: null },
    artwork: drawBackground,
  });

  // Keep the native reset action reachable when a search or filter is active.
  const reset = document.createElement('button');
  const resetAction = buttons[buttons.length - 1];
  reset.type = 'button';
  reset.className = 'btn skinlib-reset';
  reset.title = resetAction.textContent;
  reset.setAttribute('aria-label', resetAction.textContent);
  reset.textContent = '×';
  reset.addEventListener('click', () => resetAction.click());
  library.querySelector('.input-group-append').prepend(reset);
  toolbar.classList.add('skinlib-native-toolbar');

  return {
    host,
    system,
    sync() {
      const sort = likes.classList.contains('active') ? 'likes' : 'time';
      if (dock.value !== sort) dock.setValue(sort);
      if (toggle) {
        const active = mine.classList.contains('active');
        if (toggle.getAttribute('aria-pressed') !== String(active)) {
          opticalSelection(toggle, active, 'gold', toggle.hasAttribute('aria-pressed'));
          toggle.setAttribute('aria-pressed', String(active));
        }
      }
      const params = new URLSearchParams(location.search);
      reset.hidden = !params.get('keyword') && !params.get('uploader') &&
        (params.get('filter') || 'skin') === 'skin' && sort === 'time';
    },
    destroy() {
      system.destroy();
      dock.destroy();
      host.remove();
      reset.remove();
      toolbar.classList.remove('skinlib-native-toolbar');
    },
  };
}

function updateControls() {
  if (!controls?.host.isConnected) {
    const toolbar = library.querySelector('.form-group .btn-group');
    const buttons = toolbar?.querySelectorAll('button');
    // The first React render has only the two sort options and Reset, even after login.
    if (!buttons || buttons.length !== (currentUid ? 4 : 3)) return;
    controls?.destroy();
    controls = mount(toolbar, buttons);
  }
  controls.sync();
}

const observer = new MutationObserver(updateControls);
observer.observe(library, { childList: true, subtree: true });
const themeObserver = new MutationObserver(() => controls?.system.setScene('aurora'));
themeObserver.observe(document.body, { attributes: true, attributeFilter: ['class'] });
window.addEventListener('pagehide', event => {
  if (event.persisted) return;
  observer.disconnect();
  themeObserver.disconnect();
  controls?.destroy();
});
updateControls();
