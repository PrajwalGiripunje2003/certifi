const express = require('express');
const router = express.Router();
const {
  uploadCertificates,
  getAllCertificates,
  getCertificateById,
  deleteCertificate,
  downloadCertificate,
  getCertificateStats,
} = require('../controllers/certificateController');
const { protect, adminOnly } = require('../middleware/auth');
const upload = require('../middleware/upload');

// Admin routes (protected)
router.get('/stats', protect, adminOnly, getCertificateStats);
router.get('/', protect, adminOnly, getAllCertificates);
router.post('/upload', protect, adminOnly, upload.single('file'), uploadCertificates);
router.delete('/:id', protect, adminOnly, deleteCertificate);

// Public routes
router.get('/:certificateId/download', downloadCertificate);
router.get('/:certificateId', getCertificateById);

module.exports = router;
