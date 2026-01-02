import React, { useEffect, useRef } from 'react';

interface ContextMenuProps {
  x: number;
  y: number;
  nodeName: string;
  states: string[];
  currentEvidence: string | null;
  onSetEvidence: (state: string) => void;
  onClearEvidence: () => void;
  onClose: () => void;
}

const ContextMenu: React.FC<ContextMenuProps> = ({ 
  x, y, nodeName, states, currentEvidence, onSetEvidence, onClearEvidence, onClose 
}) => {
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        onClose();
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [onClose]);

  return (
    <div 
      ref={menuRef}
      className="fixed z-50 bg-white border border-black shadow-none min-w-[140px]"
      style={{ left: x, top: y }}
    >
      <div className="px-3 py-1.5 border-b border-gray-200 bg-gray-50 text-[10px] uppercase tracking-wider text-gray-500 font-sans">
        Evidence
      </div>
      
      {states.map(state => (
        <button
          key={state}
          onClick={() => { onSetEvidence(state); onClose(); }}
          className="w-full text-left px-4 py-1.5 text-sm hover:bg-gray-100 flex items-center justify-between group font-sans"
        >
          <span className={currentEvidence === state ? 'font-bold text-red-800' : 'text-black'}>
            {state}
          </span>
          {currentEvidence === state && (
            <span className="text-red-800 font-bold">✓</span>
          )}
        </button>
      ))}

      {currentEvidence && (
        <>
          <div className="border-t border-gray-200 my-1"></div>
          <button
            onClick={() => { onClearEvidence(); onClose(); }}
            className="w-full text-left px-4 py-1.5 text-xs text-gray-500 hover:text-red-700 hover:bg-gray-50"
          >
            Clear
          </button>
        </>
      )}
    </div>
  );
};

export default ContextMenu;