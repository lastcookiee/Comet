// Utility helper functions

// Generate OTP
const generateOTP = (length = 6) => {
  const digits = '0123456789';
  let otp = '';
  
  for (let i = 0; i < length; i++) {
    otp += digits[Math.floor(Math.random() * digits.length)];
  }
  
  return otp;
};

// Generate random string
const generateRandomString = (length = 32) => {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  let result = '';
  
  for (let i = 0; i < length; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  
  return result;
};

// Format file size
const formatFileSize = (bytes) => {
  if (bytes === 0) return '0 Bytes';
  
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
};

// Format duration (seconds to HH:MM:SS)
const formatDuration = (seconds) => {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const remainingSeconds = Math.floor(seconds % 60);
  
  if (hours > 0) {
    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${remainingSeconds.toString().padStart(2, '0')}`;
  }
  
  return `${minutes.toString().padStart(2, '0')}:${remainingSeconds.toString().padStart(2, '0')}`;
};

// Validate video file
const validateVideoFile = (file, userLimits) => {
  const errors = [];
  
  // Check file type
  const allowedTypes = ['video/mp4', 'video/mov', 'video/avi', 'video/mkv', 'video/webm'];
  if (!allowedTypes.includes(file.mimetype)) {
    errors.push('Invalid file type. Only MP4, MOV, AVI, MKV, and WebM files are allowed.');
  }
  
  // Check file size
  if (file.size > userLimits.maxVideoSize) {
    errors.push(`File size exceeds your plan limit of ${formatFileSize(userLimits.maxVideoSize)}`);
  }
  
  return {
    isValid: errors.length === 0,
    errors
  };
};

// Sanitize filename
const sanitizeFilename = (filename) => {
  return filename
    .replace(/[^a-zA-Z0-9.-]/g, '_')
    .replace(/_{2,}/g, '_')
    .replace(/^_|_$/g, '');
};

// Calculate video bitrate
const calculateBitrate = (fileSize, duration) => {
  if (!fileSize || !duration) return 0;
  
  // Convert file size to bits and duration to seconds
  const fileSizeBits = fileSize * 8;
  const bitrateKbps = Math.round((fileSizeBits / duration) / 1000);
  
  return bitrateKbps;
};

// Parse video resolution string
const parseResolution = (resolutionString) => {
  const match = resolutionString.match(/(\d+)x(\d+)/);
  if (match) {
    return {
      width: parseInt(match[1]),
      height: parseInt(match[2])
    };
  }
  
  // Handle standard resolution names
  const standardResolutions = {
    '480p': { width: 854, height: 480 },
    '720p': { width: 1280, height: 720 },
    '1080p': { width: 1920, height: 1080 },
    '1440p': { width: 2560, height: 1440 },
    '4k': { width: 3840, height: 2160 },
    '8k': { width: 7680, height: 4320 }
  };
  
  return standardResolutions[resolutionString.toLowerCase()] || { width: 1920, height: 1080 };
};

// Get video quality preset based on resolution
const getQualityPreset = (resolution) => {
  const { width, height } = typeof resolution === 'string' ? parseResolution(resolution) : resolution;
  const pixels = width * height;
  
  if (pixels <= 480 * 854) return 'low';
  if (pixels <= 720 * 1280) return 'medium';
  if (pixels <= 1080 * 1920) return 'high';
  if (pixels <= 1440 * 2560) return 'very_high';
  return 'ultra';
};

// Validate email format
const validateEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

// Validate password strength
const validatePassword = (password) => {
  const errors = [];
  
  if (password.length < 6) {
    errors.push('Password must be at least 6 characters long');
  }
  
  if (!/(?=.*[a-z])/.test(password)) {
    errors.push('Password must contain at least one lowercase letter');
  }
  
  if (!/(?=.*[A-Z])/.test(password)) {
    errors.push('Password must contain at least one uppercase letter');
  }
  
  if (!/(?=.*\d)/.test(password)) {
    errors.push('Password must contain at least one number');
  }
  
  return {
    isValid: errors.length === 0,
    errors,
    strength: errors.length === 0 ? 'strong' : errors.length <= 2 ? 'medium' : 'weak'
  };
};

// Rate limiting helper
const createRateLimitKey = (identifier, action) => {
  return `rate_limit:${action}:${identifier}`;
};

// Paginate results
const paginate = (query, page = 1, limit = 10) => {
  const offset = (page - 1) * limit;
  return query.skip(offset).limit(limit);
};

// Clean object (remove null/undefined values)
const cleanObject = (obj) => {
  const cleaned = {};
  
  for (const [key, value] of Object.entries(obj)) {
    if (value !== null && value !== undefined) {
      if (typeof value === 'object' && !Array.isArray(value)) {
        const cleanedNested = cleanObject(value);
        if (Object.keys(cleanedNested).length > 0) {
          cleaned[key] = cleanedNested;
        }
      } else {
        cleaned[key] = value;
      }
    }
  }
  
  return cleaned;
};

// Deep merge objects
const deepMerge = (target, source) => {
  const result = { ...target };
  
  for (const key in source) {
    if (source[key] && typeof source[key] === 'object' && !Array.isArray(source[key])) {
      result[key] = deepMerge(result[key] || {}, source[key]);
    } else {
      result[key] = source[key];
    }
  }
  
  return result;
};

// Escape regex special characters
const escapeRegex = (string) => {
  return string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
};

// Generate slug from string
const generateSlug = (text) => {
  return text
    .toLowerCase()
    .replace(/[^\w ]+/g, '')
    .replace(/ +/g, '-')
    .trim();
};

// Check if date is within range
const isDateWithinRange = (date, startDate, endDate) => {
  return date >= startDate && date <= endDate;
};

// Get start and end of month
const getMonthRange = (date = new Date()) => {
  const start = new Date(date.getFullYear(), date.getMonth(), 1);
  const end = new Date(date.getFullYear(), date.getMonth() + 1, 0, 23, 59, 59, 999);
  return { start, end };
};

// Retry function with exponential backoff
const retryWithBackoff = async (fn, maxRetries = 3, baseDelay = 1000) => {
  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      return await fn();
    } catch (error) {
      if (attempt === maxRetries) {
        throw error;
      }
      
      const delay = baseDelay * Math.pow(2, attempt - 1);
      await new Promise(resolve => setTimeout(resolve, delay));
    }
  }
};

module.exports = {
  generateOTP,
  generateRandomString,
  formatFileSize,
  formatDuration,
  validateVideoFile,
  sanitizeFilename,
  calculateBitrate,
  parseResolution,
  getQualityPreset,
  validateEmail,
  validatePassword,
  createRateLimitKey,
  paginate,
  cleanObject,
  deepMerge,
  escapeRegex,
  generateSlug,
  isDateWithinRange,
  getMonthRange,
  retryWithBackoff
};
