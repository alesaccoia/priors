import React from 'react';

interface ToolbarButtonProps {
  onClick: () => void;
  isActive?: boolean;
  isDisabled?: boolean;
  label: string; // Tooltip
  text?: string; // Visible text
  icon: React.ReactNode;
  primary?: boolean;
}

const ToolbarButton: React.FC<ToolbarButtonProps> = ({ 
  onClick, 
  isActive = false, 
  isDisabled = false, 
  label, 
  text,
  icon,
  primary = false
}) => {
  return (
    <div className="relative group flex flex-col items-center">
      <button
        onClick={onClick}
        disabled={isDisabled}
        className={`
          flex items-center justify-center gap-2 px-2 py-1.5 rounded transition-all border
          ${isDisabled ? 'opacity-30 cursor-not-allowed bg-gray-50 border-gray-200' : 'cursor-pointer'}
          ${isActive 
            ? 'bg-gray-800 text-white border-gray-800 shadow-inner' 
            : 'text-gray-700 bg-white hover:bg-gray-50 border-gray-300 shadow-sm hover:border-gray-400'
          }
          ${primary && !isActive ? 'ring-1 ring-gray-200' : ''}
        `}
        title={label}
      >
        <div className="w-4 h-4 flex items-center justify-center">
          {icon}
        </div>
        {text && (
          <span className="text-[11px] font-medium leading-none font-sans whitespace-nowrap">{text}</span>
        )}
      </button>
      
      {/* Tooltip - Only show if no text label is present */}
      {!text && (
        <div className="absolute bottom-full mb-2 hidden group-hover:flex flex-col items-center z-50 pointer-events-none">
          <div className="bg-black text-white text-[10px] py-1 px-2 rounded shadow-lg whitespace-nowrap font-sans">
            {label}
          </div>
          <div className="w-2 h-2 bg-black rotate-45 -mt-1"></div>
        </div>
      )}
    </div>
  );
};

export default ToolbarButton;