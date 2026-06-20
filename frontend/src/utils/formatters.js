/**
 * Formats a number to a fixed decimal length.
 * @param {number} val - Value to format
 * @param {number} decimals - Number of decimal places
 * @returns {string} Formatted number string
 */
export const formatNumber = (val, decimals = 2) => {
  if (val === null || val === undefined || isNaN(val)) return "N/A";
  return Number(val).toLocaleString(undefined, {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
};

/**
 * Formats a ratio [0, 1] or percentage [0, 100] as a percentage string.
 * @param {number} val - Value to format
 * @param {boolean} isRatio - True if input is 0-1, False if 0-100
 * @returns {string} Formatted percentage
 */
export const formatPercent = (val, isRatio = false) => {
  if (val === null || val === undefined || isNaN(val)) return "N/A";
  const num = isRatio ? val * 100 : val;
  return `${formatNumber(num, 1)}%`;
};

/**
 * Formats population density numbers with thousands separators and unit.
 * @param {number} val - Population density (persons/km2)
 * @returns {string} Formatted population string
 */
export const formatPopDensity = (val) => {
  if (val === null || val === undefined || isNaN(val)) return "N/A";
  return `${formatNumber(val, 0)} per km²`;
};

/**
 * Formats distance values with unit.
 * @param {number} val - Distance in km
 * @returns {string} Formatted distance string
 */
export const formatDistance = (val) => {
  if (val === null || val === undefined || isNaN(val)) return "N/A";
  if (val < 1) {
    return `${formatNumber(val * 1000, 0)} m`;
  }
  return `${formatNumber(val, 2)} km`;
};

/**
 * Formats Land Surface Temperature (LST) with Celsius unit.
 * Supports both normalized [0-1] (requires denormalization range 15-50) and raw.
 * @param {number} val - Temperature value
 * @param {boolean} isNormalized - True if the input temperature is normalized [0, 1]
 * @returns {string} Formatted temperature string
 */
export const formatTemperature = (val, isNormalized = false) => {
  if (val === null || val === undefined || isNaN(val)) return "N/A";
  let temp = val;
  if (isNormalized) {
    // Denormalize from [0, 1] -> [15, 50]
    temp = val * (50.0 - 15.0) + 15.0;
  }
  return `${formatNumber(temp, 1)}°C`;
};

/**
 * Formats PM2.5 concentrations with unit.
 * Supports both normalized [0-1] (range 0-300) and raw.
 * @param {number} val - PM2.5 value
 * @param {boolean} isNormalized - True if input is normalized
 * @returns {string} Formatted PM2.5 string
 */
export const formatPM25 = (val, isNormalized = false) => {
  if (val === null || val === undefined || isNaN(val)) return "N/A";
  let rawVal = val;
  if (isNormalized) {
    // Denormalize from [0, 1] -> [0, 300]
    rawVal = val * 300.0;
  }
  return `${formatNumber(rawVal, 1)} µg/m³`;
};

/**
 * Formats NO2 concentration with unit.
 * Supports both normalized [0-1] (range 0-200) and raw.
 * @param {number} val - NO2 value
 * @param {boolean} isNormalized - True if input is normalized
 * @returns {string} Formatted NO2 string
 */
export const formatNO2 = (val, isNormalized = false) => {
  if (val === null || val === undefined || isNaN(val)) return "N/A";
  let rawVal = val;
  if (isNormalized) {
    // Denormalize from [0, 1] -> [0, 200]
    rawVal = val * 200.0;
  }
  return `${formatNumber(rawVal, 1)} µmol/m²`;
};
