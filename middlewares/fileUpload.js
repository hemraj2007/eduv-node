const multer = require("multer");
const path = require('path');
const fs = require('fs');

// Ensure upload directories exist
const uploadsDir = path.join(__dirname, '../uploads');
const bannerUploadsDir = path.join(__dirname, '../uploads/banners');
const sliderUploadsDir = path.join(__dirname, '../uploads/sliders');
const documentsUploadsDir = path.join(__dirname, '../uploads/documents');

if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}
if (!fs.existsSync(bannerUploadsDir)) {
  fs.mkdirSync(bannerUploadsDir, { recursive: true });
}
if (!fs.existsSync(sliderUploadsDir)) {
  fs.mkdirSync(sliderUploadsDir, { recursive: true });
}
if (!fs.existsSync(documentsUploadsDir)) {
  fs.mkdirSync(documentsUploadsDir, { recursive: true });
}

// Default image storage for general uploads
const imageStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads'); // make sure this folder exists
  },
  filename: (req, file, cb) => {
    cb(null, file.fieldname + '_' + Date.now() + path.extname(file.originalname));
  }
});

// Banner image storage
const bannerStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, bannerUploadsDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, 'banner-' + uniqueSuffix + path.extname(file.originalname));
  }
});

// Slider image storage
const sliderStorage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, sliderUploadsDir);
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    const extension = path.extname(file.originalname);
    cb(null, 'slider-' + uniqueSuffix + extension);
  }
});

// Document storage for PDF uploads
const documentStorage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, documentsUploadsDir);
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    const extension = path.extname(file.originalname);
    cb(null, 'document-' + uniqueSuffix + extension);
  }
});

// File filter for slider images
const sliderFileFilter = (req, file, cb) => {
  const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];
  
  if (allowedTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error('Invalid file type. Only JPEG, PNG, GIF, and WebP images are allowed.'), false);
  }
};

// File filter for PDF documents
const documentFileFilter = (req, file, cb) => {
  if (file.mimetype === 'application/pdf') {
    cb(null, true);
  } else {
    cb(new Error('Invalid file type. Only PDF documents are allowed.'), false);
  }
};

// File filter for mixed uploads
const fileFilter = (req, file, cb) => {
  if (file.fieldname === 'image') {
    // For image uploads
    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];
    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Invalid image type. Only JPEG, PNG, GIF, and WebP images are allowed.'), false);
    }
  } else if (file.fieldname === 'documents') {
    // For document uploads
    if (file.mimetype === 'application/pdf') {
      cb(null, true);
    } else {
      cb(new Error('Invalid document type. Only PDF documents are allowed.'), false);
    }
  } else {
    cb(null, true);
  }
};

const fileUpload = multer({
  storage: imageStorage,
  fileFilter: fileFilter
});

// For handling multiple file types in a single request
const multiUpload = multer({
  storage: multer.diskStorage({
    destination: function (req, file, cb) {
      if (file.fieldname === 'image') {
        cb(null, uploadsDir);
      } else if (file.fieldname === 'documents') {
        cb(null, documentsUploadsDir);
      } else {
        cb(null, uploadsDir);
      }
    },
    filename: function (req, file, cb) {
      const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
      const extension = path.extname(file.originalname);
      if (file.fieldname === 'image') {
        cb(null, 'image-' + uniqueSuffix + extension);
      } else if (file.fieldname === 'documents') {
        cb(null, 'document-' + uniqueSuffix + extension);
      } else {
        cb(null, file.fieldname + '-' + uniqueSuffix + extension);
      }
    }
  }),
  fileFilter: fileFilter
});

const bannerUpload = multer({ storage: bannerStorage });

const sliderUpload = multer({
  storage: sliderStorage,
  fileFilter: sliderFileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024 // 5MB limit
  }
});

const documentUpload = multer({
  storage: documentStorage,
  fileFilter: documentFileFilter
});

// Error handling middleware for multer
const handleMulterError = (error, req, res, next) => {
  if (error instanceof multer.MulterError) {
    if (error.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({
        success: false,
        message: 'File too large. Maximum size is 5MB.'
      });
    }
  }
  
  if (error.message.includes('Invalid file type')) {
    return res.status(400).json({
      success: false,
      message: error.message
    });
  }
  
  next(error);
};

module.exports = { fileUpload, bannerUpload, sliderUpload, documentUpload, multiUpload, handleMulterError };
