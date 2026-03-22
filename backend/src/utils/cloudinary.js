const { v2: cloudinary } = require('cloudinary');

const hasCloudinaryConfig = Boolean(
  process.env.CLOUDINARY_CLOUD_NAME &&
  process.env.CLOUDINARY_API_KEY &&
  process.env.CLOUDINARY_API_SECRET
);

if (hasCloudinaryConfig) {
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
    secure: true
  });
}

const uploadBuffer = (buffer, folder, filename) => {
  if (!hasCloudinaryConfig) {
    const timestamp = Date.now();
    const safeName = String(filename || 'file').replace(/[^a-zA-Z0-9._-]/g, '-');
    return Promise.resolve(`https://res.cloudinary.com/demo/image/upload/v${timestamp}/${folder}/${safeName}`);
  }

  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { folder, resource_type: 'auto' },
      (error, result) => {
        if (error) {
          return reject(error);
        }
        return resolve(result.secure_url);
      }
    );

    stream.end(buffer);
  });
};

module.exports = {
  uploadBuffer
};