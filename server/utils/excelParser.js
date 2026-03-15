const XLSX = require('xlsx');

/**
 * Parse an Excel file and return an array of certificate records
 * Expected columns: CertificateID, StudentName, Domain, StartDate, EndDate
 * @param {string} filePath - Absolute path to the Excel file
 * @returns {{ records: Array, errors: Array }} Parsed records and any row-level errors
 */
const parseExcelFile = (filePath) => {
  const workbook = XLSX.readFile(filePath);
  const sheetName = workbook.SheetNames[0];
  const worksheet = workbook.Sheets[sheetName];

  // Convert sheet to JSON with header row
  const rawData = XLSX.utils.sheet_to_json(worksheet, { defval: '' });

  if (!rawData || rawData.length === 0) {
    throw new Error('Excel file is empty or has no data rows');
  }

  const records = [];
  const errors = [];

  rawData.forEach((row, index) => {
    const rowNum = index + 2; // Account for header row

    // Normalize key names (case-insensitive, trim spaces)
    const normalized = {};
    Object.keys(row).forEach((key) => {
      normalized[key.trim().toLowerCase().replace(/\s+/g, '')] = row[key];
    });

    const certId = String(normalized['certificateid'] || '').trim().toUpperCase();
    const studentName = String(normalized['studentname'] || '').trim();
    const domain = String(normalized['domain'] || '').trim();
    const startDateRaw = normalized['startdate'];
    const endDateRaw = normalized['enddate'];

    // Validate required fields
    if (!certId || !studentName || !domain || !startDateRaw || !endDateRaw) {
      errors.push(`Row ${rowNum}: Missing required fields (CertificateID, StudentName, Domain, StartDate, EndDate)`);
      return;
    }

    // Parse dates — handles Excel serial numbers and string dates
    const startDate = parseDate(startDateRaw);
    const endDate = parseDate(endDateRaw);

    if (!startDate) {
      errors.push(`Row ${rowNum}: Invalid StartDate format for "${certId}"`);
      return;
    }

    if (!endDate) {
      errors.push(`Row ${rowNum}: Invalid EndDate format for "${certId}"`);
      return;
    }

    if (endDate <= startDate) {
      errors.push(`Row ${rowNum}: EndDate must be after StartDate for "${certId}"`);
      return;
    }

    records.push({ certificateId: certId, studentName, domain, startDate, endDate });
  });

  return { records, errors };
};

/**
 * Parse a date value from Excel (serial number or string)
 * @param {any} value - Raw date value from Excel
 * @returns {Date|null}
 */
const parseDate = (value) => {
  if (!value) return null;

  // Excel serial number
  if (typeof value === 'number') {
    const date = XLSX.SSF.parse_date_code(value);
    if (date) return new Date(date.y, date.m - 1, date.d);
  }

  // String date: DD-MM-YYYY, MM/DD/YYYY, YYYY-MM-DD, etc.
  const str = String(value).trim();
  
  // Try DD-MM-YYYY
  const ddmmyyyy = str.match(/^(\d{2})-(\d{2})-(\d{4})$/);
  if (ddmmyyyy) {
    return new Date(`${ddmmyyyy[3]}-${ddmmyyyy[2]}-${ddmmyyyy[1]}`);
  }

  // Try standard JS Date parsing
  const d = new Date(str);
  return isNaN(d.getTime()) ? null : d;
};

module.exports = { parseExcelFile };
