import React from 'react';
import { ArrowLeft, MousePointer2, GripHorizontal, ChevronDown, Plus, ArrowRight } from 'lucide-react';

interface HelpPageProps {
  onBack: () => void;
}

const HelpPage: React.FC<HelpPageProps> = ({ onBack }) => {
  return (
    <div className="flex-1 overflow-y-auto bg-white">
      <div className="max-w-4xl mx-auto px-8 py-12">
        <button 
          onClick={onBack}
          className="group flex items-center text-sm font-bold text-gray-500 hover:text-black mb-8 transition-colors uppercase tracking-wider"
        >
          <ArrowLeft size={16} className="mr-2 group-hover:-translate-x-1 transition-transform" />
          Back to Model
        </button>

        <h1 className="font-serif text-4xl font-bold text-black mb-8">User Guide</h1>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-12 font-sans text-sm text-gray-800 leading-relaxed">
          
          {/* Column 1: Basics */}
          <div className="space-y-8">
            <section>
              <h3 className="font-bold text-lg mb-3 pb-2 border-b border-black">The Basics</h3>
              <p className="mb-4">
                Priors is a workspace for building <strong>Bayesian Networks</strong>. A network consists of nodes (variables) and edges (dependencies).
              </p>
              <ul className="space-y-4">
                <li className="flex gap-3">
                   <div className="shrink-0 mt-0.5"><Plus size={16} /></div>
                   <div>
                     <strong>Add Nodes</strong>
                     <p className="text-gray-600">Use the toolbar or standard menu to add a new variable. It defaults to a boolean (True/False).</p>
                   </div>
                </li>
                <li className="flex gap-3">
                   <div className="shrink-0 mt-0.5"><ArrowRight size={16} /></div>
                   <div>
                     <strong>Connect</strong>
                     <p className="text-gray-600">Select the connect tool. Click a <em>Parent</em>, then click a <em>Child</em>. This defines a causal link.</p>
                   </div>
                </li>
                <li className="flex gap-3">
                   <div className="shrink-0 mt-0.5"><GripHorizontal size={16} /></div>
                   <div>
                     <strong>Move</strong>
                     <p className="text-gray-600">Drag nodes using the grip handle in the center of the node header.</p>
                   </div>
                </li>
              </ul>
            </section>
          </div>

          {/* Column 2: Probabilities */}
          <div className="space-y-8">
             <section>
              <h3 className="font-bold text-lg mb-3 pb-2 border-b border-black">Defining Probabilities</h3>
              <p className="mb-4">
                The heart of a Bayesian network is the <strong>Conditional Probability Table (CPT)</strong>.
              </p>
              <p className="mb-4">
                Click any node to open the <strong>Properties Panel</strong> on the right.
              </p>
              <ul className="list-disc pl-4 space-y-2 text-gray-600">
                <li>
                  <strong className="text-black">Definition Tab:</strong> Rename the node, add/remove states (e.g., High, Medium, Low), and edit the probabilities.
                </li>
                <li>
                  <strong className="text-black">The Math:</strong> Rows in the CPT represent combinations of parent states. Each row must sum to 100%. If it doesn't, a "Fix" button will appear to normalize it automatically.
                </li>
              </ul>
            </section>

            <section>
              <h3 className="font-bold text-lg mb-3 pb-2 border-b border-black">Exact Inference</h3>
              <p className="mb-2">
                Priors calculates the exact posterior probability for every node in the network based on the "Evidence" you provide.
              </p>
              <p className="text-gray-600">
                It uses a rigorous variable elimination/enumeration algorithm. No approximations, no Monte Carlo simulations.
              </p>
            </section>
          </div>

          {/* Column 3: Evidence & Shortcuts */}
          <div className="space-y-8">
            <section>
              <h3 className="font-bold text-lg mb-3 pb-2 border-b border-black">Setting Evidence</h3>
              <p className="mb-4">
                "Evidence" is what you know to be true (an observation).
              </p>
              <div className="bg-gray-50 p-4 rounded border border-gray-200 space-y-3">
                 <div className="flex gap-3 items-center">
                    <div className="w-6 h-6 bg-white border border-gray-300 rounded flex items-center justify-center text-xs font-serif font-bold cursor-pointer hover:border-black">T</div>
                    <span className="text-gray-600">Double-click a bar in the chart.</span>
                 </div>
                 <div className="flex gap-3 items-center">
                    <ChevronDown size={16} className="text-gray-500" />
                    <span className="text-gray-600">Click the arrow in the node header.</span>
                 </div>
              </div>
              <p className="mt-4 text-gray-600 text-xs">
                Nodes with evidence turn <span className="text-red-800 font-bold">Red</span>. Probabilities propagate instantly to all connected nodes.
              </p>
            </section>

            <section>
              <h3 className="font-bold text-lg mb-3 pb-2 border-b border-black">Shortcuts</h3>
              <table className="w-full text-left">
                  <tbody>
                      <tr className="border-b border-gray-100">
                          <td className="py-2 text-gray-500">Undo</td>
                          <td className="py-2 font-mono text-xs text-right">Ctrl + Z</td>
                      </tr>
                      <tr className="border-b border-gray-100">
                          <td className="py-2 text-gray-500">Redo</td>
                          <td className="py-2 font-mono text-xs text-right">Ctrl + Shift + Z</td>
                      </tr>
                      <tr className="border-b border-gray-100">
                          <td className="py-2 text-gray-500">Delete Node/Edge</td>
                          <td className="py-2 font-mono text-xs text-right">Del / Backspace</td>
                      </tr>
                      <tr>
                          <td className="py-2 text-gray-500">Pan Canvas</td>
                          <td className="py-2 font-mono text-xs text-right">Space + Drag</td>
                      </tr>
                  </tbody>
              </table>
            </section>
          </div>

        </div>
      </div>
    </div>
  );
};

export default HelpPage;