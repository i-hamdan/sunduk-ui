// AppConfig.js (create this file in your project root or src folder)

let BACKEND_URL = 'https://wallet.sundukpay.com'; // default fallback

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