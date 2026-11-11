import Config from 'react-native-config';

const BASE_URL = Config.API_BASE_URL?.trim();
const TIMEOUT_MS = 30000;

function getEndpoint(path) {
  if (!BASE_URL) throw new Error('The detection server is not configured. Add API_BASE_URL to .env.');
  return `${BASE_URL.replace(/\/$/, '')}${path}`;
}

async function readResponse(response) {
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const message = data.error || (response.status >= 500 ? 'The detection server is temporarily unavailable.' : 'The detection server rejected this request.');
    throw new Error(message);
  }
  return data;
}

export async function checkApiHealth() {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 8000);
  try {
    const data = await fetch(getEndpoint('/'), { signal: controller.signal }).then(readResponse);
    return { online: true, message: data.message || 'Detection service online.' };
  } catch (error) {
    if (error.name === 'AbortError') return { online: false, message: 'The detection server did not respond. Start it and check that your phone can reach the server address.' };
    if (error.message === 'Network request failed') return { online: false, message: 'Unable to reach the detection server. Start it and connect your phone to the same Wi-Fi network.' };
    return { online: false, message: error.message };
  } finally {
    clearTimeout(timer);
  }
}

export async function predictImage(asset) {
  if (!asset?.uri) throw new Error('Choose an image before analyzing.');

  const health = await checkApiHealth();
  if (!health.online) {
    throw new Error(`Detection server is offline or unreachable. ${health.message}`);
  }

  const body = new FormData();
  const fileName = asset.fileName || `scan-${Date.now()}.jpg`;

  body.append('file', { uri: asset.uri, name: fileName, type: asset.type || asset.mimeType || 'image/jpeg' });
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const response = await fetch(getEndpoint('/predict'), { method: 'POST', body, signal: controller.signal });
    return normalisePrediction(await readResponse(response));
  } catch (error) {
    if (error.name === 'AbortError') throw new Error('Image analysis did not finish within 30 seconds. Check the detection server or try a smaller photo.');
    if (error.message === 'Network request failed') throw new Error('The detection server became unreachable during image upload. Check that it is running and your phone can reach it.');
    throw error;
  } finally { clearTimeout(timer); }
}

// Adapts the actual Flask response without requiring any backend change.
function normalisePrediction(data) {
  const boundingBoxes = Array.isArray(data.boundingBoxes) ? data.boundingBoxes : [];
  const sourceItems = Array.isArray(data.detectedItems) && data.detectedItems.length
    ? data.detectedItems
    : boundingBoxes;
  const detectedItems = sourceItems
    .filter(item => item?.label)
    .map(item => ({
      label: item.label,
      confidence: Number(item.confidence) || 0,
      recommendedBin: item.recommendedBin || 'General waste bin',
    }));
  const top = detectedItems.reduce((best, item) => !best || Number(item.confidence) > Number(best.confidence) ? item : best, null);
  const confidence = Number(top?.confidence ?? data.confidence ?? 0);
  return {
    detectedClass: top?.label || data.class || 'No item detected',
    confidence: Number.isFinite(confidence) ? Math.max(0, Math.min(1, confidence)) : 0,
    recommendedBin: top?.recommendedBin || data.recommendedBin || data.bin || 'General waste bin',
    detectedItems,
    boundingBoxes,
    summary: data.summary || 'Prediction complete.',
  };
}
