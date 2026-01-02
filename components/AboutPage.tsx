import React from 'react';
import { ArrowLeft } from 'lucide-react';

interface AboutPageProps {
  onBack: () => void;
}

const AboutPage: React.FC<AboutPageProps> = ({ onBack }) => {
  return (
    <div className="flex-1 overflow-y-auto bg-white">
      <div className="max-w-3xl mx-auto px-8 py-12">
        <button 
          onClick={onBack}
          className="group flex items-center text-sm font-bold text-gray-500 hover:text-black mb-8 transition-colors uppercase tracking-wider"
        >
          <ArrowLeft size={16} className="mr-2 group-hover:-translate-x-1 transition-transform" />
          Back to Model
        </button>

        <div className="space-y-12 font-serif text-sm leading-relaxed text-gray-800">
          <section>
            <p className="mb-4">
              Priors is a lightweight, web-based tool for <strong>Exact Bayesian Inference</strong>. It allows you to model uncertainty, define causal structures, and see mathematically precise consequences.
            </p>
          </section>

          <section>
           <p className="mb-4">
              This project is deeply inspired by the work of <strong>Judea Pearl</strong> (author of <em>The Book of Why</em>).
            </p>
            <p className="mb-4">
              Pearl taught us that data alone is dumb. To find the truth, we need to climb the "Ladder of Causation"—moving beyond simple observation ("seeing X") to intervention ("doing X"). To do that, we must be willing to visualize our assumptions—our priors—and update them rigorously when evidence changes.
            </p>
            <p>
              This tool is a sandbox for that process.
            </p>
          </section>

          <section>
            <h2 className="font-sans font-bold text-sm uppercase tracking-widest text-gray-500 mb-4 border-b border-gray-200 pb-2">Who makes this?</h2>
            <p className="mb-4">
              I am Alessandro Saccoia(<a href="https://alessandrosaccoia.com" target="_blank" rel="noopener noreferrer" className="underline hover:text-black hover:bg-yellow-100 decoration-1 underline-offset-2">alessandrosaccoia.com</a>).
            </p>
            <p>
              I built Priors because I wanted a modern, accessible alternative to the clunky desktop software of the 1990s. I use it to visualize my own beliefs, test decision paths for my work at <a href="https://thembi.ai" target="_blank" rel="noopener noreferrer" className="underline hover:text-black hover:bg-yellow-100 decoration-1 underline-offset-2">Thembi.ai</a>, and teach students how to think probabilistically.
            </p>
          </section>

          <section>
            <h2 className="font-sans font-bold text-xs uppercase tracking-widest text-gray-500 mb-4 border-b border-gray-200 pb-2">Open Source</h2>
            <p>
              Priors is open-source (MIT License). If you want to inspect the math, fork the code, or contribute, the <a href="https://github.com/alesaccoia/priors" target="_blank" rel="noopener noreferrer" className="underline hover:text-black hover:bg-yellow-100 decoration-1 underline-offset-2">repository is open</a>.
            </p>
          </section>
        </div>
        
        <div className="mt-16 pt-8 border-t border-gray-200 flex justify-center">
            <button 
                onClick={onBack}
                className="bg-black text-white px-8 py-3 text-sm font-sans font-bold uppercase tracking-wider hover:bg-gray-800 transition-colors"
            >
                Start Modeling
            </button>
        </div>
      </div>
    </div>
  );
};

export default AboutPage;