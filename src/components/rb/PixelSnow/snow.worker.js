// Kar motorunu OffscreenCanvas üzerinde ana iş parçacığının dışında çalıştırır (bkz. snowEngine.js).
// Mesajlar: { type: 'init', canvas, settings, reduce } bir kez; sonra { type: <motor yöntemi>, args: [...] }.
import { createSnowEngine } from './snowEngine';

let engine = null;

self.onmessage = ({ data }) => {
  if (data.type === 'init') {
    try {
      engine = createSnowEngine(data.canvas, data.settings, data.reduce);
    } catch {
      engine = null;
    }
    // WebGL2 bu ortamda OffscreenCanvas'ta yoksa ana iş parçacığı kendi tuvaline geri döner.
    self.postMessage({ type: engine ? 'ready' : 'fail' });
    return;
  }
  if (!engine) return;
  engine[data.type]?.(...(data.args || []));
  if (data.type === 'destroy') engine = null;
};
