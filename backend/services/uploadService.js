const fs = require('fs');
const { cloudinary, hasCloudinary } = require('../config/cloudinary');

/**
 * Takes an array of multer file objects (disk storage) and returns
 * public URLs - uploads to Cloudinary if configured, otherwise serves
 * the locally saved file from /uploads.
 */
const persistFiles = async (files = [], req) => {
  if (!files || files.length === 0) return [];

  if (hasCloudinary) {
    const uploads = await Promise.all(
      files.map(async (file) => {
        const resourceType = file.mimetype.startsWith('video') ? 'video' : 'image';
        const result = await cloudinary.uploader.upload(file.path, {
          folder: 'local-marketplace',
          resource_type: resourceType,
        });
        fs.unlink(file.path, () => {});
        return { url: result.secure_url, type: resourceType };
      })
    );
    return uploads;
  }

  // Local fallback - serve from /uploads static route
  const protocol = req.protocol;
  const host = req.get('host');
  return files.map((file) => ({
    url: `${protocol}://${host}/uploads/${file.filename}`,
    type: file.mimetype.startsWith('video') ? 'video' : 'image',
  }));
};

module.exports = { persistFiles };
