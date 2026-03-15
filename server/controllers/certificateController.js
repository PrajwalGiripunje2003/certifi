const fs = require('fs');
const path = require('path');
const Certificate = require('../models/Certificate');
const { parseExcelFile } = require('../utils/excelParser');
const { generateCertificatePDF } = require('../utils/pdfGenerator');

/**
 * @desc   Upload Excel file and bulk insert certificate records
 * @route  POST /api/certificates/upload
 * @access Private (Admin only)
 */
const uploadCertificates = async (req, res, next) => {
  if (!req.file) {
    return res.status(400).json({ success: false, message: 'No file uploaded' });
  }

  const filePath = req.file.path;

  try {
    // Parse Excel file
    const { records, errors: parseErrors } = parseExcelFile(filePath);

    if (records.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'No valid records found in file',
        errors: parseErrors,
      });
    }

    // Add uploadedBy reference
    const recordsWithUser = records.map((r) => ({
      ...r,
      uploadedBy: req.user._id,
    }));

    // Bulk insert with ordered: false to continue on duplicate errors
    let inserted = 0;
    const insertErrors = [];

    for (const record of recordsWithUser) {
      try {
        await Certificate.create(record);
        inserted++;
      } catch (err) {
        if (err.code === 11000) {
          insertErrors.push(`Certificate ID "${record.certificateId}" already exists — skipped`);
        } else {
          insertErrors.push(`Failed to insert "${record.certificateId}": ${err.message}`);
        }
      }
    }

    // Clean up uploaded file
    fs.unlink(filePath, () => {});

    res.status(201).json({
      success: true,
      message: `Upload complete: ${inserted} record(s) inserted`,
      data: { inserted, skipped: insertErrors.length },
      parseErrors,
      insertErrors,
    });
  } catch (error) {
    // Clean up file on error
    fs.unlink(filePath, () => {});
    next(error);
  }
};

/**
 * @desc   Get all certificates (admin view, with pagination & search)
 * @route  GET /api/certificates
 * @access Private (Admin only)
 */
const getAllCertificates = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const search = req.query.search || '';
    const skip = (page - 1) * limit;

    // Build search filter
    const filter = search
      ? {
          $or: [
            { certificateId: { $regex: search, $options: 'i' } },
            { studentName: { $regex: search, $options: 'i' } },
            { domain: { $regex: search, $options: 'i' } },
          ],
        }
      : {};

    const [certificates, total] = await Promise.all([
      Certificate.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
      Certificate.countDocuments(filter),
    ]);

    res.status(200).json({
      success: true,
      data: certificates,
      pagination: {
        total,
        page,
        pages: Math.ceil(total / limit),
        limit,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc   Get a single certificate by certificateId (public search)
 * @route  GET /api/certificates/:certificateId
 * @access Public
 */
const getCertificateById = async (req, res, next) => {
  try {
    const cert = await Certificate.findOne({
      certificateId: req.params.certificateId.trim().toUpperCase(),
    });

    if (!cert) {
      return res.status(404).json({ success: false, message: 'Certificate not found' });
    }

    res.status(200).json({ success: true, data: cert });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc   Delete a certificate by MongoDB _id
 * @route  DELETE /api/certificates/:id
 * @access Private (Admin only)
 */
const deleteCertificate = async (req, res, next) => {
  try {
    const cert = await Certificate.findByIdAndDelete(req.params.id);

    if (!cert) {
      return res.status(404).json({ success: false, message: 'Certificate not found' });
    }

    res.status(200).json({ success: true, message: 'Certificate deleted successfully' });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc   Download certificate as PDF
 * @route  GET /api/certificates/:certificateId/download
 * @access Public
 */
const downloadCertificate = async (req, res, next) => {
  try {
    const cert = await Certificate.findOne({
      certificateId: req.params.certificateId.trim().toUpperCase(),
    });

    if (!cert) {
      return res.status(404).json({ success: false, message: 'Certificate not found' });
    }

    const pdfBuffer = await generateCertificatePDF(cert);

    res.set({
      'Content-Type': 'application/pdf',
      'Content-Disposition': `attachment; filename="certificate-${cert.certificateId}.pdf"`,
      'Content-Length': pdfBuffer.length,
    });

    res.end(pdfBuffer);
  } catch (error) {
    next(error);
  }
};

/**
 * @desc   Get total certificate stats (admin dashboard)
 * @route  GET /api/certificates/stats
 * @access Private (Admin only)
 */
const getCertificateStats = async (req, res, next) => {
  try {
    const total = await Certificate.countDocuments();
    const thisMonth = await Certificate.countDocuments({
      createdAt: { $gte: new Date(new Date().getFullYear(), new Date().getMonth(), 1) },
    });

    // Get domain distribution
    const domainStats = await Certificate.aggregate([
      { $group: { _id: '$domain', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 5 },
    ]);

    res.status(200).json({
      success: true,
      data: { total, thisMonth, domainStats },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  uploadCertificates,
  getAllCertificates,
  getCertificateById,
  deleteCertificate,
  downloadCertificate,
  getCertificateStats,
};
