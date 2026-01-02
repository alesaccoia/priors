import React, { useCallback } from 'react';
import { NodeData, InferenceResult } from '../types';
import { BarChart, Bar, XAxis, YAxis, ResponsiveContainer, Cell } from 'recharts';
import { GripHorizontal, ChevronDown } from 'lucide-react';

interface BayesNodeProps {
  node: NodeData;
  selected: boolean;
  inference: InferenceResult;
  evidence: string | null;
  onSelect: (id: string) => void;
  onSetEvidence: (id: string, state: string | null) => void;
  onDragStart: (e: React.MouseEvent, id: string) => void;
  onOpenProperties: (id: string) => void;
  onOpenEvidenceMenu: (e: React.MouseEvent, id: string) => void;
}

const BayesNode: React.FC<BayesNodeProps> = ({ 
  node, 
  selected, 
  inference, 
  evidence, 
  onSelect, 
  onSetEvidence,
  onDragStart,
  onOpenProperties,
  onOpenEvidenceMenu
}) => {
  
  const data = node.states.map(state => ({
    name: state,
    probability: inference[node.id] ? inference[node.id][state] : 0,
  }));

  const handleBarDoubleClick = useCallback((state: string) => {
    onSetEvidence(node.id, state);
  }, [node.id, onSetEvidence]);

  return (
    <div
      className={`absolute flex flex-col w-56 bg-white select-none overflow-hidden transition-none ${
        selected ? 'border-2 border-black z-20' : 'border border-gray-400 hover:border-black z-10'
      }`}
      style={{
        left: node.position.x,
        top: node.position.y,
        boxShadow: 'none'
      }}
      onClick={(e) => {
        e.stopPropagation();
        onSelect(node.id);
      }}
    >
      {/* Header */}
      <div className={`px-2 py-1 h-7 text-xs border-b flex justify-between items-center gap-2 ${evidence ? 'bg-red-50 border-red-200' : 'bg-gray-50 border-gray-200'}`}>
        
        {/* Title */}
        <span className={`truncate font-serif flex-1 text-left ${evidence ? 'text-red-900 font-bold' : 'text-black font-semibold'}`}>{node.name}</span>
        
        <div className="flex items-center gap-1">
            {/* Drag Handle */}
            <div 
                onMouseDown={(e) => { e.stopPropagation(); onDragStart(e, node.id); }}
                className="cursor-grab active:cursor-grabbing text-gray-400 hover:text-black p-0.5"
                title="Drag Node"
            >
                <GripHorizontal size={14} />
            </div>

            {/* Evidence Button */}
            <button 
                onClick={(e) => onOpenEvidenceMenu(e, node.id)}
                onMouseDown={(e) => e.stopPropagation()} 
                className={`p-0.5 rounded hover:bg-gray-200 transition-colors ${evidence ? 'text-red-600' : 'text-gray-500'}`}
                title="Set Evidence"
            >
                <ChevronDown size={14} />
            </button>
        </div>
      </div>

      {/* Body / Chart */}
      <div className="p-1.5 bg-white">
        <div className="h-20 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart layout="vertical" data={data} margin={{ top: 0, right: 40, left: 0, bottom: 0 }}>
              <XAxis type="number" hide domain={[0, 1]} />
              <YAxis 
                type="category" 
                dataKey="name" 
                width={65} 
                tick={{ fontSize: 9, fill: '#000', fontFamily: 'sans-serif' }} 
                interval={0}
              />
              <Bar 
                dataKey="probability" 
                barSize={12} 
                onDoubleClick={(d) => handleBarDoubleClick(d.name)}
              >
                {data.map((entry, index) => (
                  <Cell 
                    key={`cell-${index}`} 
                    fill={evidence === entry.name ? '#991B1B' : '#4B5563'} 
                    style={{ cursor: 'inherit' }}
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
        
        {/* Text Overlay */}
        <div className="absolute right-2 top-8 bottom-1.5 flex flex-col justify-between pointer-events-none space-y-1">
             {data.map((d, i) => (
               <div key={i} className={`text-[9px] font-mono leading-[12px] ${evidence === d.name ? 'text-red-800 font-bold' : 'text-gray-600'}`} style={{ marginTop: i === 0 ? 4 : 5 }}>
                  {(d.probability * 100).toFixed(2)}%
               </div>
             ))}
        </div>
      </div>
    </div>
  );
};

export default React.memo(BayesNode);