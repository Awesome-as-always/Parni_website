import { env, isDev, isLoggingEnabled } from './env';

/**
 * Logging is disabled by default for a cleaner console experience.
 * To enable logging, set ENABLE_LOGS=true in your .env file
 * or use the npm scripts:
 * - npm run logs:on  (to enable logging)
 * - npm run logs:off (to disable logging)
 * - npm run toggle-logs (to toggle logging on/off)
 */

/**
 * Simple logger utility for consistent logging
 */
export const logger = {
  /**
   * Log an informational message
   * @param message The message to log
   */
  info: (message: string) => {
    if (isLoggingEnabled) {
      console.log(`[INFO] ${message}`);
    }
  },
  
  /**
   * Log a debug message
   * @param message The message to log
   */
  debug: (message: string) => {
    if (isLoggingEnabled) {
      console.log(`[DEBUG] ${message}`);
    }
  },
  
  /**
   * Log a warning message
   * @param message The message to log
   */
  warn: (message: string) => {
    if (isLoggingEnabled) {
      console.warn(`[WARN] ${message}`);
    }
  },
  
  /**
   * Log an error message
   * @param message The message to log
   */
  error: (message: string) => {
    if (isLoggingEnabled) {
      // Only log errors if logging is enabled
      console.error(`[ERROR] ${message}`);
    }
  }
}; 