/**
 * Security & Input Validation Service
 * XSS Prevention, Input Sanitization, File Validation
 */

/**
 * Sanitize HTML - Prevent XSS
 */
export function sanitizeHTML(str: string): string {
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}

/**
 * Escape HTML entities
 */
export function escapeHTML(str: string): string {
  const map: Record<string, string> = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#039;',
  };
  return str.replace(/[&<>"']/g, char => map[char]);
}

/**
 * Validate email
 */
export function validateEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

/**
 * Validate URL
 */
export function validateURL(url: string): boolean {
  try {
    new URL(url);
    return true;
  } catch {
    return false;
  }
}

/**
 * Validate phone number
 */
export function validatePhone(phone: string): boolean {
  const phoneRegex = /^[+]?[(]?[0-9]{3}[)]?[-\s.]?[0-9]{3}[-\s.]?[0-9]{4,6}$/;
  return phoneRegex.test(phone.replace(/\s/g, ''));
}

/**
 * Validate password strength
 */
export interface PasswordStrength {
  score: number; // 0-4
  feedback: string[];
  isStrong: boolean;
}

export function validatePasswordStrength(password: string): PasswordStrength {
  const feedback: string[] = [];
  let score = 0;

  if (password.length >= 8) score++;
  else feedback.push('Mật khẩu phải ít nhất 8 ký tự');

  if (password.length >= 12) score++;

  if (/[a-z]/.test(password) && /[A-Z]/.test(password)) score++;
  else feedback.push('Cần cả chữ hoa và chữ thường');

  if (/\d/.test(password)) score++;
  else feedback.push('Cần ít nhất một chữ số');

  if (/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password)) score++;
  else feedback.push('Cần ít nhất một ký tự đặc biệt');

  return {
    score,
    feedback,
    isStrong: score >= 3,
  };
}

/**
 * File validation
 */
export interface FileValidationOptions {
  allowedTypes?: string[];
  maxSize?: number; // in bytes
  allowedExtensions?: string[];
}

export interface FileValidationResult {
  valid: boolean;
  errors: string[];
}

export function validateFile(
  file: File,
  options: FileValidationOptions = {}
): FileValidationResult {
  const errors: string[] = [];
  const {
    allowedTypes = ['application/pdf', 'image/jpeg', 'image/png', 'application/msword'],
    maxSize = 5 * 1024 * 1024, // 5MB
    allowedExtensions = ['pdf', 'jpg', 'jpeg', 'png', 'doc', 'docx'],
  } = options;

  // Check file type
  if (!allowedTypes.includes(file.type)) {
    errors.push(`Loại tệp không được phép. Chỉ chấp nhận: ${allowedTypes.join(', ')}`);
  }

  // Check file size
  if (file.size > maxSize) {
    errors.push(`Kích thước tệp vượt quá giới hạn ${(maxSize / 1024 / 1024).toFixed(1)}MB`);
  }

  // Check file extension
  const extension = file.name.split('.').pop()?.toLowerCase();
  if (extension && !allowedExtensions.includes(extension)) {
    errors.push(`Phần mở rộng tệp không được phép. Chỉ chấp nhận: ${allowedExtensions.join(', ')}`);
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}

/**
 * CSV validation
 */
export function validateCSV(file: File): FileValidationResult {
  const errors: string[] = [];

  if (file.type !== 'text/csv' && !file.name.endsWith('.csv')) {
    errors.push('Tệp phải là CSV');
  }

  if (file.size > 10 * 1024 * 1024) {
    errors.push('Tệp CSV quá lớn (tối đa 10MB)');
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}

/**
 * Input validation rules
 */
export interface ValidationRules {
  required?: boolean;
  minLength?: number;
  maxLength?: number;
  pattern?: RegExp;
  custom?: (value: any) => boolean | string;
}

export function validateInput(value: any, rules: ValidationRules): string[] {
  const errors: string[] = [];

  if (rules.required && (!value || (typeof value === 'string' && value.trim() === ''))) {
    errors.push('Trường này là bắt buộc');
  }

  if (value && typeof value === 'string') {
    if (rules.minLength && value.length < rules.minLength) {
      errors.push(`Tối thiểu ${rules.minLength} ký tự`);
    }

    if (rules.maxLength && value.length > rules.maxLength) {
      errors.push(`Tối đa ${rules.maxLength} ký tự`);
    }

    if (rules.pattern && !rules.pattern.test(value)) {
      errors.push('Định dạng không hợp lệ');
    }
  }

  if (rules.custom) {
    const result = rules.custom(value);
    if (typeof result === 'string') {
      errors.push(result);
    } else if (result === false) {
      errors.push('Giá trị không hợp lệ');
    }
  }

  return errors;
}

/**
 * Form validation
 */
export interface FormValidationRules {
  [fieldName: string]: ValidationRules;
}

export interface FormValidationResult {
  valid: boolean;
  errors: Record<string, string[]>;
}

export function validateForm(
  data: Record<string, any>,
  rules: FormValidationRules
): FormValidationResult {
  const errors: Record<string, string[]> = {};

  for (const [fieldName, fieldRules] of Object.entries(rules)) {
    const fieldErrors = validateInput(data[fieldName], fieldRules);
    if (fieldErrors.length > 0) {
      errors[fieldName] = fieldErrors;
    }
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

/**
 * Generate secure random token
 */
export function generateSecureToken(length: number = 32): string {
  const array = new Uint8Array(length);
  crypto.getRandomValues(array);
  return Array.from(array, byte => byte.toString(16).padStart(2, '0')).join('');
}

/**
 * Hash string (simple, not cryptographic)
 */
export function hashString(str: string): string {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = (hash << 5) - hash + char;
    hash = hash & hash; // Convert to 32-bit integer
  }
  return Math.abs(hash).toString(16);
}

/**
 * Rate limiting
 */
export class RateLimiter {
  private attempts: Map<string, number[]> = new Map();
  private maxAttempts: number;
  private windowMs: number;

  constructor(maxAttempts: number = 5, windowMs: number = 60000) {
    this.maxAttempts = maxAttempts;
    this.windowMs = windowMs;
  }

  /**
   * Check if action is allowed
   */
  isAllowed(key: string): boolean {
    const now = Date.now();
    const attempts = this.attempts.get(key) || [];

    // Remove old attempts
    const recentAttempts = attempts.filter(time => now - time < this.windowMs);

    if (recentAttempts.length >= this.maxAttempts) {
      return false;
    }

    recentAttempts.push(now);
    this.attempts.set(key, recentAttempts);

    return true;
  }

  /**
   * Get remaining attempts
   */
  getRemainingAttempts(key: string): number {
    const now = Date.now();
    const attempts = this.attempts.get(key) || [];
    const recentAttempts = attempts.filter(time => now - time < this.windowMs);
    return Math.max(0, this.maxAttempts - recentAttempts.length);
  }

  /**
   * Reset attempts
   */
  reset(key: string) {
    this.attempts.delete(key);
  }

  /**
   * Clear all
   */
  clear() {
    this.attempts.clear();
  }
}

/**
 * Content Security Policy helper
 */
export function setCSPHeaders() {
  const csp = [
    "default-src 'self'",
    "script-src 'self' 'unsafe-inline' 'unsafe-eval'",
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: https:",
    "font-src 'self' data:",
    "connect-src 'self' https:",
    "frame-ancestors 'none'",
    "base-uri 'self'",
    "form-action 'self'",
  ].join('; ');

  // Note: This would need to be set on the server
  console.log('CSP Header:', csp);
}
