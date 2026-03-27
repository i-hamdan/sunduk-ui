// AppConfig.js (create this file in your project root or src folder)

let BACKEND_URL = 'https://1227-2401-4900-8822-4a25-3de7-d466-9c1b-268.ngrok-free.app'; // default fallback

export const setBackendUrl = (url) => {
  if (url) {
    BACKEND_URL = url;
    console.log('  Backend URL configured:', BACKEND_URL);
  }
};

export const getBackendUrl = () => {
  return BACKEND_URL;
};

export default {
  setBackendUrl,
  getBackendUrl,
};