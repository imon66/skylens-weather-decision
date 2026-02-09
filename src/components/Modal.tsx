'use client';

import { useEffect, useCallback } from 'react';
import { X } from 'lucide-react';

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
}

export default function Modal({ isOpen, onClose, title, children }: ModalProps) {
  // Handle escape key
  const handleEscape = useCallback((e: KeyboardEvent) => {
    if (e.key === 'Escape') {
      onClose();
    }
  }, [onClose]);

  useEffect(() => {
    if (isOpen) {
      document.addEventListener('keydown', handleEscape);
      document.body.style.overflow = 'hidden';
    }
    return () => {
      document.removeEventListener('keydown', handleEscape);
      document.body.style.overflow = 'unset';
    };
  }, [isOpen, handleEscape]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-black/60 backdrop-blur-sm animate-fade-in"
        onClick={onClose}
      />
      
      {/* Modal Content - Full width on mobile, slides up from bottom */}
      <div className="relative w-full sm:max-w-lg md:max-w-2xl max-h-[85vh] sm:max-h-[90vh] overflow-auto neu-card rounded-t-2xl sm:rounded-2xl animate-slide-up sm:animate-scale-in">
        {/* Header - Compact on mobile */}
        <div className="sticky top-0 z-10 flex items-center justify-between p-3 sm:p-4 md:p-6 pb-2 sm:pb-3 md:pb-4 border-b border-gray-200 dark:border-gray-700 rounded-t-2xl bg-white/95 dark:bg-[#0f0f0f]/95 backdrop-blur-xl">
          {/* Drag handle for mobile */}
          <div className="absolute top-1.5 left-1/2 -translate-x-1/2 w-10 h-1 bg-gray-300 dark:bg-gray-600 rounded-full sm:hidden" />
          
          <h2 className="text-base sm:text-lg md:text-2xl font-bold gradient-text mt-1 sm:mt-0">{title}</h2>
          <button
            onClick={onClose}
            className="p-1.5 sm:p-2 rounded-lg sm:rounded-xl neu-button hover:text-[#FF7A00] transition-colors"
          >
            <X className="w-4 h-4 sm:w-5 sm:h-5" />
          </button>
        </div>
        
        {/* Body - Compact padding on mobile */}
        <div className="p-3 sm:p-4 md:p-6">
          {children}
        </div>
      </div>
    </div>
  );
}
