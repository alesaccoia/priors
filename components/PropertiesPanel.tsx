import React, { useState, useEffect } from 'react';
import { NodeData, Network, InferenceResult } from '../types';
import { BarChart, Bar, XAxis, YAxis, ResponsiveContainer, Cell, Tooltip } from 'recharts';

interface PropertiesPanelProps {
  node: NodeData | null | undefined;
  network: Network;
  inference: InferenceResult;
  evidence: string | null;
  onUpdateNode: (node: NodeData) => void;
  onClose: () => void;
}

const PropertiesPanel: React.FC<PropertiesPanelProps> = ({ node, network, inference, evidence, onUpdateNode, onClose }) => {
  const [localNode, setLocalNode] = useState<NodeData | null>(node || null);
  const [activeTab, setActiveTab] = useState<'Definition' | 'Value'>('Definition');

  useEffect(() => {
    setLocalNode(node || null);
  }, [node]);

  if (!localNode || !node) {
      return (
        <div className="w-96 bg-white border-l border-gray-200 flex flex-col h-full overflow-hidden shrink-0 z-30 p-8 text-center text-gray-500 text-sm font-sans justify-center">
            <p>Select a node to view and edit its properties.</p>
        </div>
      );
  }

  const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const updated = { ...localNode, name: e.target.value };
    setLocalNode(updated);
    onUpdateNode(updated);
  };

  const handleStateChange = (idx: number, newVal: string) => {
    const newStates = [...localNode.states];
    newStates[idx] = newVal;
    const updated = { ...localNode, states: newStates };
    
    const oldStateName = localNode.states[idx];
    const newCPT = { ...updated.cpt };
    
    Object.keys(newCPT).forEach(parentKey => {
      const dist = { ...newCPT[parentKey] };
      if (dist[oldStateName] !== undefined) {
        dist[newVal] = dist[oldStateName];
        delete dist[oldStateName];
      }
      newCPT[parentKey] = dist;
    });
    updated.cpt = newCPT;

    setLocalNode(updated);
    onUpdateNode(updated);
  };

  const addState = () => {
    const newStateName = `State${localNode.states.length + 1}`;
    const updated = { ...localNode, states: [...localNode.states, newStateName] };
    const newCPT = { ...updated.cpt };
    Object.keys(newCPT).forEach(key => {
        newCPT[key] = { ...newCPT[key], [newStateName]: 0 };
    });
    updated.cpt = newCPT;
    setLocalNode(updated);
    onUpdateNode(updated);
  };

  const removeState = (idx: number) => {
    if (localNode.states.length <= 2) return; 
    const stateToRemove = localNode.states[idx];
    const newStates = localNode.states.filter((_, i) => i !== idx);
    const updated = { ...localNode, states: newStates };
    const newCPT = { ...updated.cpt };
    Object.keys(newCPT).forEach(key => {
        const dist = { ...newCPT[key] };
        delete dist[stateToRemove];
        newCPT[key] = dist;
    });
    updated.cpt = newCPT;
    setLocalNode(updated);
    onUpdateNode(updated);
  };

  const handleProbChange = (parentKey: string, state: string, valStr: string) => {
    // If empty, just don't update the underlying model yet to allow typing, 
    // but we need the UI to reflect empty. 
    // React controlled inputs are tricky with number conversion. 
    // Here we will update if it is a valid partial number.
    
    if (valStr === '') {
         // We can't set NaN to the model, so we skip update or set to 0 temporary?
         // Let's set to 0 but keep focus. The best way in this simplified architecture 
         // is to handle valid inputs.
         return; 
    }

    const percentage = parseFloat(valStr);
    if (isNaN(percentage)) return;
    
    // Allow any input, but clamping logic usually happens on blur.
    // Here we just store the raw value / 100.
    const prob = percentage / 100;

    const newCPT = { ...localNode.cpt };
    newCPT[parentKey] = { ...newCPT[parentKey], [state]: prob };
    const updated = { ...localNode, cpt: newCPT };
    setLocalNode(updated);
    onUpdateNode(updated);
  };

  const normalizeCPT = (parentKey: string) => {
    const newCPT = { ...localNode.cpt };
    const dist = { ...newCPT[parentKey] };
    const states = localNode.states;
    const values = states.map(s => dist[s] as number);
    const total = values.reduce((a, b) => a + b, 0);

    if (total === 0) return;

    const rawNormalized = values.map(v => v / total);
    
    // Rounding logic to ensure sum is exactly 1 (for 100%)
    let decimals = 4; // internal precision
    let rounded = rawNormalized.map(v => parseFloat(v.toFixed(decimals)));
    let roundedSum = rounded.reduce((a, b) => a + b, 0);
    
    const diff = 1.0 - roundedSum;
    
    if (Math.abs(diff) > 0.000001) {
        let maxIdx = 0;
        let maxVal = -1;
        rawNormalized.forEach((v, i) => {
            if (v > maxVal) { maxVal = v; maxIdx = i; }
        });
        rounded[maxIdx] = parseFloat((rounded[maxIdx] + diff).toFixed(decimals));
    }

    states.forEach((s, i) => {
        dist[s] = rounded[i];
    });

    newCPT[parentKey] = dist;
    const updated = { ...localNode, cpt: newCPT };
    setLocalNode(updated);
    onUpdateNode(updated);
  };

  const renderCPT = () => {
    const parentNodes = network.nodes.filter(n => localNode.parents.includes(n.id));
    const parentsOrdered = localNode.parents.map(pid => parentNodes.find(p => p.id === pid)!);

    return (
      <div className="overflow-x-auto mt-4 pb-4">
        <table className="w-full text-xs text-left text-black border-collapse font-mono">
          <thead className="border-b border-black">
            <tr>
              {parentsOrdered.map(p => (
                <th key={p.id} className="px-2 py-1 font-normal text-gray-600 border-r border-gray-300">{p.name}</th>
              ))}
              {localNode.states.map(s => (
                <th key={s} className="px-2 py-1 font-bold text-black border-r border-gray-300 last:border-0 min-w-[70px] bg-gray-50">{s} %</th>
              ))}
              <th className="px-2 py-1 w-14 text-gray-400 text-center">Total</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {Object.keys(localNode.cpt).sort().map(parentKey => {
              const parentLabels = parentKey === 'root' 
                ? [] 
                : parentKey.split('|').map(part => part.split(':')[1]);
              const rowSum = (Object.values(localNode.cpt[parentKey]) as number[]).reduce((a,b) => a+b, 0);
              const rowSumPercent = parseFloat((rowSum * 100).toFixed(1)); // Display logic
              
              // Valid if sum is approx 1 (100%)
              const isValid = Math.abs(rowSum - 1.0) < 0.001;

              return (
                <tr key={parentKey}>
                  {parentLabels.map((label, i) => (
                    <td key={i} className="px-2 py-1 border-r border-gray-300 text-gray-600 bg-gray-50">{label}</td>
                  ))}
                   {parentKey === 'root' && parentsOrdered.length > 0 && <td colSpan={parentsOrdered.length}>Error</td>}
                  {localNode.states.map(state => {
                    // Convert internal (0-1) to percentage (0-100) for display
                    // Use a slightly loose rounding for display to avoid ugly floats like 33.33333330001
                    const rawVal = localNode.cpt[parentKey][state];
                    // If rawVal is 0.3333, we want 33.33. 
                    const displayVal = parseFloat((rawVal * 100).toFixed(2));
                    
                    return (
                      <td key={state} className="px-1 py-1 border-r border-gray-300 last:border-0 p-0">
                        <input 
                          type="number" step="0.01" min="0" max="100"
                          value={displayVal}
                          onChange={(e) => handleProbChange(parentKey, state, e.target.value)}
                          className="w-full px-1 py-1 text-right border border-transparent hover:border-gray-300 focus:border-black focus:bg-yellow-50 focus:ring-0 outline-none transition-colors"
                        />
                      </td>
                    );
                  })}
                  <td className={`px-2 py-1 text-center font-bold ${isValid ? 'text-gray-400' : 'text-red-600'}`}>
                    {rowSumPercent}%
                    {!isValid && (
                      <button onClick={() => normalizeCPT(parentKey)} className="ml-1 text-[9px] underline text-blue-600 block mx-auto hover:text-blue-800">Fix</button>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    );
  };

  const renderValueTab = () => {
    const data = localNode.states.map(state => ({
      name: state,
      value: inference[node!.id] ? inference[node!.id][state] : 0
    }));

    return (
      <div className="space-y-6 pt-2 h-full flex flex-col">
        <div className="relative h-64 w-full shrink-0">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart layout="vertical" data={data} margin={{ top: 10, right: 45, left: 10, bottom: 10 }}>
              <XAxis type="number" hide domain={[0, 1]} />
              <YAxis 
                type="category" 
                dataKey="name" 
                width={80} 
                tick={{fontSize: 11, fill: '#000', fontFamily: 'sans-serif'}} 
                axisLine={false} 
                tickLine={false} 
                interval={0}
              />
              <Bar dataKey="value" barSize={24}>
                {data.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={evidence === entry.name ? '#991B1B' : '#4B5563'} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
           {/* Text Overlay for Bar Chart */}
            <div className="absolute right-0 top-0 bottom-0 flex flex-col justify-between pointer-events-none py-3" style={{right: '10px'}}>
             {data.map((d, i) => (
                <div key={i} className="h-[24px] flex items-center justify-end" style={{ marginBottom: i < data.length -1 ? 'calc(100% / ' + data.length + ' - 24px)' : 0 }}>
                    <span className={`text-xs font-mono ${evidence === d.name ? 'text-red-800 font-bold' : 'text-gray-600'}`}>
                        {(d.value * 100).toFixed(2)}%
                    </span>
                </div>
             ))}
            </div>
        </div>

        <div className="mt-4 border-t border-black pt-4">
          <table className="w-full text-sm">
            <tbody className="divide-y divide-gray-100">
              {data.map(d => (
                <tr key={d.name}>
                  <td className={`px-2 py-2 ${evidence === d.name ? 'font-bold text-red-900' : 'text-black'}`}>
                    {d.name}
                  </td>
                  <td className="px-2 py-2 text-right font-mono text-black">
                    {(d.value * 100).toFixed(2)}%
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  };

  return (
    <div className="w-96 bg-white border-l border-black flex flex-col h-full overflow-hidden shrink-0 shadow-xl z-30">
      <div className="border-b border-black">
        <div className="p-4 flex justify-between items-center pb-2">
          <h2 className="font-serif font-bold text-lg text-black truncate pr-4">{localNode.name}</h2>
          {/* No close button */}
        </div>
        <div className="flex px-4 gap-6 text-sm">
          <button 
            onClick={() => setActiveTab('Definition')}
            className={`pb-2 border-b-2 transition-colors ${activeTab === 'Definition' ? 'border-black text-black' : 'border-transparent text-gray-500 hover:text-gray-800'}`}
          >
            Definition
          </button>
          <button 
            onClick={() => setActiveTab('Value')}
            className={`pb-2 border-b-2 transition-colors ${activeTab === 'Value' ? 'border-black text-black' : 'border-transparent text-gray-500 hover:text-gray-800'}`}
          >
            Value
          </button>
        </div>
      </div>

      <div className="p-4 flex-1 overflow-y-auto">
        {activeTab === 'Definition' ? (
          <div className="space-y-6">
            <div>
              <label className="block text-xs uppercase tracking-wider text-gray-500 mb-1">Name</label>
              <input 
                type="text" 
                value={localNode.name} 
                onChange={handleNameChange}
                className="w-full px-2 py-1 border-b border-gray-300 focus:border-black outline-none font-serif text-lg"
              />
            </div>

            <div>
              <div className="flex justify-between items-center mb-2">
                <label className="block text-xs uppercase tracking-wider text-gray-500">States</label>
                <button onClick={addState} className="text-xs text-blue-800 hover:underline">+ Add State</button>
              </div>
              <div className="space-y-1">
                {localNode.states.map((state, idx) => (
                  <div key={idx} className="flex gap-2 items-center">
                    <input 
                      type="text" 
                      value={state}
                      onChange={(e) => handleStateChange(idx, e.target.value)}
                      className="flex-1 px-2 py-1 text-sm border border-gray-300 focus:border-black outline-none"
                    />
                    <button 
                      onClick={() => removeState(idx)} 
                      disabled={localNode.states.length <= 2}
                      className="text-gray-400 hover:text-red-600"
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs uppercase tracking-wider text-gray-500">Conditional Probabilities (0-100%)</label>
              {renderCPT()}
            </div>
          </div>
        ) : (
          renderValueTab()
        )}
      </div>
    </div>
  );
};

export default PropertiesPanel;