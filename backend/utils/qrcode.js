const QRCode = require('qrcode');

/**
 * Generates a QR code as a base64 data URL that, when scanned,
 * opens the Product Journey page for the given product.
 * @param {string} productId
 * @returns {Promise<string>} data URL (image/png;base64)
 */
const generateProductQRCode = async (productId) => {
  const baseUrl = process.env.CLIENT_URL || 'http://localhost:3000';
  const journeyUrl = `${baseUrl}/journey/${productId}`;
  const dataUrl = await QRCode.toDataURL(journeyUrl, {
    width: 400,
    margin: 2,
    color: { dark: '#1a1a2e', light: '#ffffff' },
  });
  return { dataUrl, journeyUrl };
};

module.exports = { generateProductQRCode };
