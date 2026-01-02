import React from 'react';

interface ModalProps {
  title?: string;
  message?: string;
  onConfirm?: () => void;
  onCancel?: () => void;
  confirmLabel?: string;
  children?: React.ReactNode;
}

const Modal: React.FC<ModalProps> = ({ title, message, onConfirm, onCancel, confirmLabel = "OK", children }) => {
  return (
    <div 
        className="fixed inset-0 z-[100] flex items-center justify-center bg-white/60 backdrop-blur-[2px]"
        onClick={(e) => { if(onCancel) onCancel(); }}
    >
      <div 
        className="bg-white border-2 border-black p-6 w-[400px] max-w-[90vw] shadow-2xl flex flex-col gap-4"
        onClick={(e) => e.stopPropagation()}
      >
        {title && <h3 className="font-serif font-bold text-lg text-black border-b border-gray-100 pb-2">{title}</h3>}
        
        {message && <p className="font-sans text-sm text-gray-800 leading-relaxed">{message}</p>}
        
        {children}
        
        <div className="flex justify-end gap-3 pt-2">
          {onCancel && (
            <button 
              onClick={(e) => { e.stopPropagation(); onCancel(); }}
              className="px-4 py-1.5 text-xs uppercase tracking-wider font-bold border border-transparent hover:border-gray-300 transition-all text-gray-600 hover:text-black"
            >
              Cancel
            </button>
          )}
          {onConfirm && (
            <button 
              onClick={(e) => { e.stopPropagation(); onConfirm(); }}
              className="px-5 py-1.5 text-xs uppercase tracking-wider font-bold bg-black text-white border border-black hover:bg-gray-800 transition-all shadow-sm"
            >
              {confirmLabel}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default Modal;