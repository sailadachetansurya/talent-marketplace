const multer = require('multer');
const { uploadBuffer } = require('../utils/cloudinary');

const storage = multer.memoryStorage();

const upload = multer({
  storage,
  limits: {
    fileSize: 10 * 1024 * 1024,
    files: 6
  }
});

const uploadPortfolioFiles = async (req, res, next) => {
  try {
    const files = Array.isArray(req.files) ? req.files : [];
    if (!files.length) {
      req.uploadedFileUrls = [];
      return next();
    }

    const folder = 'talent-marketplace/portfolio';
    const uploadedFileUrls = await Promise.all(
      files.map((file) => uploadBuffer(file.buffer, folder, file.originalname))
    );

    req.uploadedFileUrls = uploadedFileUrls;
    return next();
  } catch (error) {
    return res.status(500).json({ error: `Upload failed: ${error.message}` });
  }
};

module.exports = {
  upload,
  uploadPortfolioFiles
};