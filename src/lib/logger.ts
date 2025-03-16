const DEBUG = process.env.NODE_ENV === 'development';

/**
 * Logging is disabled by default for a cleaner console experience.
 * To enable logging, set ENABLE_LOGS=true in your .env file
 * or use the npm scripts:
 * - npm run logs:on  (to enable logging)
 * - npm run logs:off (to disable logging)
 * - npm run toggle-logs (to toggle logging on/off)
 */
const LOGGING_ENABLED = process.env.ENABLE_LOGS === 'true';

/**
 * Simple logger utility for consistent logging
 */
export const logger = {
  /**
   * Log an informational message
   * @param message The message to log
   */
  info: (message: string) => {
    if (process.env.ENABLE_LOGS === 'true') {
      console.log(`[INFO] ${message}`);
    }
  },
  
  /**
   * Log a debug message
   * @param message The message to log
   */
  debug: (message: string) => {
    if (process.env.ENABLE_LOGS === 'true') {
      console.log(`[DEBUG] ${message}`);
    }
  },
  
  /**
   * Log a warning message
   * @param message The message to log
   */
  warn: (message: string) => {
    if (process.env.ENABLE_LOGS === 'true') {
      console.warn(`[WARN] ${message}`);
    }
  },
  
  /**
   * Log an error message
   * @param message The message to log
   */
  error: (message: string) => {
    // Always log errors, regardless of ENABLE_LOGS setting
    console.error(`[ERROR] ${message}`);
  }
}; 