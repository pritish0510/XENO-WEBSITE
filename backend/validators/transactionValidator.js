/**
 * Phone validation using country configuration.
 * Strips non-digit characters before validating length.
 */
export function validatePhone(phone, countryCode, phoneRules) {
  const errors = [];
  if (!phone || String(phone).trim() === '') {
    errors.push('Phone number is empty');
    return errors;
  }

  const digitsOnly = String(phone).replace(/\D/g, '');
  const rule = phoneRules[countryCode];

  if (!rule) {
    errors.push(`Invalid or unsupported country code: ${countryCode}`);
    return errors;
  }

  if (digitsOnly.length !== rule.digits) {
    errors.push(
      `Phone number must be ${rule.digits} digits for ${rule.label} (${countryCode}), got ${digitsOnly.length}`
    );
  }

  return errors;
}

/**
 * Validate date against predefined formats.
 * Returns true if date matches any allowed format and is a valid calendar date.
 */
export function validateDate(dateStr, allowedFormats) {
  const errors = [];
  if (!dateStr || String(dateStr).trim() === '') {
    errors.push('Date is empty');
    return errors;
  }

  const str = String(dateStr).trim();
  let matched = false;

  for (const format of allowedFormats) {
    if (matchesFormat(str, format) && isValidCalendarDate(str, format)) {
      matched = true;
      break;
    }
  }

  if (!matched) {
    errors.push(
      `Invalid date format. Allowed: ${allowedFormats.join(', ')}`
    );
  }

  return errors;
}

/** Check if string matches format pattern (structure only) */
function matchesFormat(str, format) {
  const patterns = {
    'YYYY-MM-DD': /^\d{4}-\d{2}-\d{2}$/,
    'DD/MM/YYYY': /^\d{2}\/\d{2}\/\d{4}$/,
    'MM-DD-YYYY': /^\d{2}-\d{2}-\d{4}$/,
  };
  return patterns[format]?.test(str) ?? false;
}

/** Parse and validate calendar date for a given format */
function isValidCalendarDate(str, format) {
  let year, month, day;

  if (format === 'YYYY-MM-DD') {
    [year, month, day] = str.split('-').map(Number);
  } else if (format === 'DD/MM/YYYY') {
    [day, month, year] = str.split('/').map(Number);
  } else if (format === 'MM-DD-YYYY') {
    [month, day, year] = str.split('-').map(Number);
  } else {
    return false;
  }

  const date = new Date(year, month - 1, day);
  return (
    date.getFullYear() === year &&
    date.getMonth() === month - 1 &&
    date.getDate() === day
  );
}

/**
 * Validate payment method against allowed values.
 */
export function validatePayment(method, allowedMethods) {
  const errors = [];
  if (!method || String(method).trim() === '') {
    errors.push('Payment method is empty');
    return errors;
  }

  const normalized = String(method).trim().toUpperCase();
  if (!allowedMethods.includes(normalized)) {
    errors.push(
      `Invalid payment method: ${method}. Allowed: ${allowedMethods.join(', ')}`
    );
  }

  return errors;
}

/**
 * Validate country code exists in phone rules config.
 */
export function validateCountryCode(code, phoneRules) {
  const errors = [];
  if (!code || String(code).trim() === '') {
    errors.push('Country code is empty');
    return errors;
  }

  const normalized = String(code).trim().toUpperCase();
  if (!phoneRules[normalized]) {
    errors.push(`Invalid country code: ${code}`);
  }

  return errors;
}

/**
 * Validate numeric fields: must be numbers, no negatives for quantity/amount/price.
 */
export function validateNumericFields(row, numericFields) {
  const errors = [];

  for (const field of numericFields) {
    const value = row[field];
    if (value === undefined || value === null || String(value).trim() === '') {
      errors.push(`${field} is empty or missing`);
      continue;
    }

    const num = Number(value);
    if (Number.isNaN(num)) {
      errors.push(`${field} must be a valid number, got "${value}"`);
      continue;
    }

    if (num < 0) {
      errors.push(`${field} cannot be negative (${num})`);
    }
  }

  return errors;
}

/**
 * Check required fields and empty values.
 */
export function validateRequiredFields(row, requiredFields) {
  const errors = [];

  for (const field of requiredFields) {
    const value = row[field];
    if (value === undefined || value === null || String(value).trim() === '') {
      errors.push(`Required field "${field}" is missing or empty`);
    }
  }

  return errors;
}

/**
 * Detect duplicate order IDs across all rows.
 * Returns a Set of duplicate order IDs.
 */
export function findDuplicateOrderIds(rows) {
  const seen = new Map();
  const duplicates = new Set();

  for (const row of rows) {
    const orderId = String(row.order_id || '').trim();
    if (!orderId) continue;

    if (seen.has(orderId)) {
      duplicates.add(orderId);
    } else {
      seen.set(orderId, true);
    }
  }

  return duplicates;
}
