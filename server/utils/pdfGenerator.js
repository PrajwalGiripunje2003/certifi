const PDFDocument = require('pdfkit');

/**
 * Format a Date object to a readable string: "01 January 2025"
 */
const formatDate = (date) => {
  return new Date(date).toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  });
};

/**
 * Generate a professional internship completion certificate as a PDF buffer
 * @param {Object} cert - Certificate data from MongoDB
 * @returns {Promise<Buffer>} PDF file as a buffer
 */
const generateCertificatePDF = (cert) => {
  return new Promise((resolve, reject) => {
    try {
      const doc = new PDFDocument({
        size: 'A4',
        layout: 'landscape',
        margin: 0,
      });

      const buffers = [];
      doc.on('data', (chunk) => buffers.push(chunk));
      doc.on('end', () => resolve(Buffer.concat(buffers)));
      doc.on('error', reject);

      const W = 841.89; // A4 landscape width in points
      const H = 595.28; // A4 landscape height in points

      // ─── Background ─────────────────────────────────────────────────────────
      doc.rect(0, 0, W, H).fill('#0a0a1a');

      // Gold outer border
      doc
        .rect(20, 20, W - 40, H - 40)
        .lineWidth(3)
        .stroke('#c9a84c');

      // Inner subtle border
      doc
        .rect(30, 30, W - 60, H - 60)
        .lineWidth(1)
        .stroke('#8a6f2e');

      // Decorative corner accents
      const cornerSize = 40;
      const corners = [
        [40, 40], [W - 40 - cornerSize, 40],
        [40, H - 40 - cornerSize], [W - 40 - cornerSize, H - 40 - cornerSize],
      ];
      corners.forEach(([cx, cy]) => {
        doc.rect(cx, cy, cornerSize, cornerSize).lineWidth(1.5).stroke('#c9a84c');
        doc.rect(cx + 5, cy + 5, cornerSize - 10, cornerSize - 10).lineWidth(0.5).stroke('#8a6f2e');
      });

      // ─── Header Section ──────────────────────────────────────────────────────
      doc
        .font('Helvetica-Bold')
        .fontSize(11)
        .fillColor('#c9a84c')
        .text('CERTIFICATE OF INTERNSHIP COMPLETION', 0, 75, { align: 'center', characterSpacing: 4 });

      // Divider line under header label
      doc
        .moveTo(W / 2 - 180, 98)
        .lineTo(W / 2 + 180, 98)
        .lineWidth(0.8)
        .stroke('#c9a84c');

      // ─── Main Title ──────────────────────────────────────────────────────────
      doc
        .font('Helvetica-Bold')
        .fontSize(52)
        .fillColor('#ffffff')
        .text('Certificate', 0, 115, { align: 'center' });

      doc
        .font('Helvetica')
        .fontSize(18)
        .fillColor('#c9a84c')
        .text('of Achievement', 0, 172, { align: 'center', characterSpacing: 2 });

      // ─── Presented To ────────────────────────────────────────────────────────
      doc
        .font('Helvetica')
        .fontSize(13)
        .fillColor('#a0a0b0')
        .text('This is to proudly certify that', 0, 220, { align: 'center' });

      // Student name
      doc
        .font('Helvetica-Bold')
        .fontSize(34)
        .fillColor('#ffffff')
        .text(cert.studentName, 0, 245, { align: 'center' });

      // Underline under name
      const nameWidth = doc.widthOfString(cert.studentName, { fontSize: 34 });
      const nameX = (W - nameWidth) / 2;
      doc
        .moveTo(nameX, 285)
        .lineTo(nameX + nameWidth, 285)
        .lineWidth(1.5)
        .stroke('#c9a84c');

      // ─── Completion Text ─────────────────────────────────────────────────────
      doc
        .font('Helvetica')
        .fontSize(13)
        .fillColor('#a0a0b0')
        .text('has successfully completed the internship program in', 0, 298, { align: 'center' });

      doc
        .font('Helvetica-Bold')
        .fontSize(22)
        .fillColor('#c9a84c')
        .text(cert.domain, 0, 320, { align: 'center' });

      doc
        .font('Helvetica')
        .fontSize(12)
        .fillColor('#a0a0b0')
        .text(
          `from  ${formatDate(cert.startDate)}  to  ${formatDate(cert.endDate)}`,
          0,
          352,
          { align: 'center' }
        );

      // ─── Divider ─────────────────────────────────────────────────────────────
      doc
        .moveTo(W / 2 - 200, 380)
        .lineTo(W / 2 + 200, 380)
        .lineWidth(0.5)
        .stroke('#4a4a6a');

      // ─── Footer Row ──────────────────────────────────────────────────────────
      const footerY = 410;

      // Certificate ID (left)
      doc
        .font('Helvetica')
        .fontSize(9)
        .fillColor('#606080')
        .text('CERTIFICATE ID', 80, footerY, { characterSpacing: 2 });
      doc
        .font('Helvetica-Bold')
        .fontSize(11)
        .fillColor('#c9a84c')
        .text(cert.certificateId, 80, footerY + 15);

      // Official seal (center)
      doc
        .circle(W / 2, footerY + 18, 30)
        .lineWidth(1.5)
        .stroke('#c9a84c');
      doc
        .font('Helvetica-Bold')
        .fontSize(7)
        .fillColor('#c9a84c')
        .text('OFFICIAL', W / 2 - 15, footerY + 10, { characterSpacing: 1 });
      doc
        .font('Helvetica-Bold')
        .fontSize(7)
        .fillColor('#c9a84c')
        .text('SEAL', W / 2 - 8, footerY + 22, { characterSpacing: 1 });

      // Issue date (right)
      doc
        .font('Helvetica')
        .fontSize(9)
        .fillColor('#606080')
        .text('ISSUED ON', W - 200, footerY, { characterSpacing: 2, width: 120, align: 'right' });
      doc
        .font('Helvetica-Bold')
        .fontSize(11)
        .fillColor('#c9a84c')
        .text(formatDate(cert.createdAt), W - 200, footerY + 15, { width: 120, align: 'right' });

      // ─── Verification URL ─────────────────────────────────────────────────────
      doc
        .font('Helvetica')
        .fontSize(8)
        .fillColor('#404060')
        .text(`Verify at: your-domain.com/verify/${cert.certificateId}`, 0, H - 48, { align: 'center' });

      doc.end();
    } catch (error) {
      reject(error);
    }
  });
};

module.exports = { generateCertificatePDF };
