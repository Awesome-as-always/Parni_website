/**
 * Global type declarations
 */

// Extend the Window interface to include Prism
interface Window {
  Prism?: {
    highlightElement: (element: Element) => void;
  };
} 