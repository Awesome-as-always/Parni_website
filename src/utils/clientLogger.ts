/**
 * Client-side logger utility
 * 
 * This provides a consistent logging interface for client-side components
 * with environment-aware logging levels.
 */

export const clientLogger = {
  /**
   * Debug level logging - only shown in development
   */
  debug: (...args: any[]) => {
    if (process.env.NODE_ENV !== 'production') {
      // Only log in development
      console.debug('[DEBUG]', ...args);
    }
  },
  
  /**
   * Info level logging - only shown in development
   */
  info: (...args: any[]) => {
    if (process.env.NODE_ENV !== 'production') {
      console.info('[INFO]', ...args);
    }
  },
  
  /**
   * Warning level logging - shown in all environments
   */
  warn: (...args: any[]) => {
    console.warn('[WARN]', ...args);
  },
  
  /**
   * Error level logging - shown in all environments
   */
  error: (...args: any[]) => {
    console.error('[ERROR]', ...args);
  }
}; 