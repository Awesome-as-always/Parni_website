import React, { useState } from 'react';
import { List } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import styles from './Navigation.module.css';

interface NavigationProps {
  type: 'toc' | 'chat';
  isOpen?: boolean;
  onToggle?: () => void;
  children?: React.ReactNode;
}

export const Navigation: React.FC<NavigationProps> = ({
  type,
  isOpen = false,
  onToggle,
  children
}) => {
  const [localIsOpen, setLocalIsOpen] = useState(isOpen);
  const isControlled = typeof onToggle === 'function';
  
  const handleToggle = () => {
    if (isControlled) {
      onToggle?.();
    } else {
      setLocalIsOpen(!localIsOpen);
    }
  };

  const currentIsOpen = isControlled ? isOpen : localIsOpen;
  
  return (
    <div className={styles['navigation-container']}>
      <button
        onClick={handleToggle}
        className={`${styles['nav-button']} ${currentIsOpen ? styles.active : ''}`}
        aria-label={`Toggle ${type}`}
      >
        <List className="w-5 h-5" />
      </button>
      
      <AnimatePresence>
        {currentIsOpen && (
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ type: 'spring', stiffness: 300, damping: 30 }}
            className={styles['nav-panel']}
          >
            {children}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}; 