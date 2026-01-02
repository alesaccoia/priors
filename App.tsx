import React, { useState, useRef, useEffect, useMemo } from 'react';
import BayesNode from './components/BayesNode';
import PropertiesPanel from './components/PropertiesPanel';
import ContextMenu from './components/ContextMenu';
import Modal from './components/Modal';
import ToolbarButton from './components/ToolbarButton';
import AboutPage from './components/AboutPage';
import HelpPage from './components/HelpPage';
import CookieBanner from './components/CookieBanner';
import { Network, NodeData, Edge, ToolMode, Evidence, InferenceResult, Comment } from './types';
import { calculateInference, createDefaultCPT } from './services/inferenceService';
import { 
  Undo2, 
  Redo2, 
  MousePointer2, 
  Hand, 
  Plus, 
  ArrowRight, 
  MessageSquareText, 
  Trash2, 
  ChevronDown,
  Upload,
  Download,
  GripHorizontal
} from 'lucide-react';

const genId = () => Math.random().toString(36).substr(2, 9);

// --- Tutorial Data ---
const TUTORIALS: Record<string, Network> = {
  "Venture Success": {
    nodes: [
      {
        id: 'success',
        name: 'Venture Success',
        position: { x: 550, y: 100 },
        states: ['Success', 'Failure'],
        parents: [],
        cpt: { 'root': { 'Success': 0.2, 'Failure': 0.8 } }
      },
      {
        id: 'forecast',
        name: 'Expert Forecast',
        position: { x: 550, y: 350 },
        states: ['Good', 'Moderate', 'Poor'],
        parents: ['success'],
        cpt: {
          'success:Success': { 'Good': 0.4, 'Moderate': 0.4, 'Poor': 0.2 },
          'success:Failure': { 'Good': 0.1, 'Moderate': 0.3, 'Poor': 0.6 }
        }
      }
    ],
    edges: [
      { id: 'edge1', from: 'success', to: 'forecast' }
    ],
    comments: [
        {
            id: 'intro-text',
            text: "This section offers an informal introduction to GeNIe, similar to the light introduction to the C programming language offered by Brian Kerninghan and Dennis Ritchie in their milestone book (see Kernighan & Ritchie, 1988). We will show you how to create a simple Bayesian network model, how to save and load it, and how to perform Bayesian inference with it. Bayesian networks are just one of several powerful modeling tools implemented in GeNIe. Once you have made yourself familiar with GeNIe in this informal way, you can proceed with the Using GeNIe chapter, which offers a thorough introduction to various functional modules of GeNIe.\n\nWe will sketch the basic functionality of GeNIe on a simple example. While this example contains only two variables, it illustrates all basic concepts, which once understood can be used in building more complex models. Please keep in mind that the functionality covered in this section merely touches one functionality of GeNIe, Bayesian networks. It just gives you a taste of Bayesian modeling.\n\nConsider the following scenario:\n\nImagine a venture capitalist who considers a risky investment in a start-up company. A major source of uncertainty about her investment is the success of the company. She is aware of the fact that only around 20% of all start-up companies succeed. She can reduce this uncertainty somewhat by asking expert opinion. Her expert, however, is not perfect in his forecasts. Of all start-up companies that eventually succeed, he judges about 40% to be good prospects, 40% to be moderate prospects, and 20% to be poor prospects. Of all start-up companies that eventually fail, he judges about 10% to be good prospects, 30% to be moderate prospects, and 60% to be poor prospects.\n\nHow can our investor use the information from the expert? What is the chance for success if the expert judges the prospects for success to be good? What if he judges them to be poor?\n\nWe will create a Bayesian network that will allow us to determine the exact numerical implications of the expert's opinion on the investor's expectation of success of the venture. The Bayesian network will contain two nodes representing random variables: Success of the venture and Expert forecast.\n\nIf you have not already started GeNIe, start it now.\n\nThe Tools Menu shows a list of different types of nodes that you can create. These are also displayed as buttons on the Standard Toolbar.\n\nA. Let us create the node for the variable Success of the venture.",
            position: { x: 20, y: 20 }
        }
    ]
  },
  "Diseasitis": {
    nodes: [
      {
        id: 'disease',
        name: 'Diseasitis',
        position: { x: 415, y: 110 },
        states: ['Present', 'Absent'],
        parents: [],
        cpt: { 'root': { 'Present': 0.2, 'Absent': 0.8 } }
      },
      {
        id: 'test',
        name: 'Test Result',
        position: { x: 415, y: 357 },
        states: ['Black', 'Negative'],
        parents: ['disease'],
        cpt: {
          'disease:Present': { 'Black': 0.9, 'Negative': 0.1 },
          'disease:Absent': { 'Black': 0.3, 'Negative': 0.7 }
        }
      }
    ],
    edges: [
      { id: 'e1', from: 'disease', to: 'test' }
    ],
    comments: [
      {
        id: 'c1',
        text: "A nurse is screening a student population for a certain illness, Diseasitis.\n\nBased on prior epidemiological studies, you expect that around 20% of the students in a screening population like this one will actually have Diseasitis.",
        position: { x: 34, y: 104 }
      },
      {
        id: 'c2',
        text: "You are testing for the presence of the disease using a color-changing tongue depressor with a sensitive chemical strip.\n\nAmong students with Diseasitis, 90% turn the tongue depressor black.\n30% of the students without Diseasitis will also turn the tongue depressor black.",
        position: { x: 37, y: 347 }
      },
      {
        id: 'c3',
        text: "One of your students comes into the office, takes your test, and turns the tongue depressor black.\n\nGiven only that information, what is the probability that they have Diseasitis?\n\nTo solve: Set 'Test Result' to 'Black' and observe the 'Diseasitis' node.",
        position: { x: 645, y: 335 }
      }
    ]
  },
  "LessWrong Waterfall": {
    nodes: [
      {
        id: 'source',
        name: 'Stream Source',
        position: { x: 380, y: 50 },
        states: ['Blue', 'Red'],
        parents: [],
        cpt: { 'root': { 'Blue': 0.8, 'Red': 0.2 } }
      },
      {
        id: 'bottom',
        name: 'Reaches Bottom',
        position: { x: 380, y: 350 },
        states: ['True', 'False'],
        parents: ['source'],
        cpt: {
          'source:Blue': { 'True': 0.3, 'False': 0.7 },
          'source:Red': { 'True': 0.9, 'False': 0.1 }
        }
      }
    ],
    edges: [
      { id: 'e1', from: 'source', to: 'bottom' }
    ],
    comments: [
      {
        id: 'c1',
        text: "https://www.lesswrong.com/w/waterfall-diagram",
        position: { x: 50, y: 40 }
      },
      {
        id: 'c2',
        text: "Suppose that:\n\nImagine a waterfall with two streams of water at the top, a red stream and a blue stream. These streams separately approach the top of the waterfall, with some of the water from both streams being diverted along the way, and the remaining water falling into a shared pool below.\n\nAt the top of the waterfall, 20 gallons/second of red water are flowing down, and 80 gallons/second of blue water are coming down.\n\n90% of the red water makes it to the bottom.\n30% of the blue water makes it to the bottom.\n\nOf the purplish water that makes it to the bottom of the pool, how much was originally from the red stream and how much was originally from the blue stream?",
        position: { x: 650, y: 40 }
      },
      {
          id: 'c3',
          text: "To solve the riddle:\n\nSet 'Reaches Bottom' to 'True'.\n\nObserve the posterior probabilities in 'Stream Source'.",
          position: { x: 650, y: 400 }
      }
    ]
  },
  "Wet Grass": {
      nodes: [
          { id: 'cloudy', name: 'Cloudy', position: { x: 300, y: 50 }, states: ['True', 'False'], parents: [], cpt: { 'root': { 'True': 0.5, 'False': 0.5 } } },
          { id: 'sprinkler', name: 'Sprinkler', position: { x: 150, y: 200 }, states: ['True', 'False'], parents: ['cloudy'], cpt: { 'cloudy:True': {'True': 0.1, 'False': 0.9}, 'cloudy:False': {'True': 0.5, 'False': 0.5} } },
          { id: 'rain', name: 'Rain', position: { x: 450, y: 200 }, states: ['True', 'False'], parents: ['cloudy'], cpt: { 'cloudy:True': {'True': 0.8, 'False': 0.2}, 'cloudy:False': {'True': 0.2, 'False': 0.8} } },
          { id: 'wetgrass', name: 'Wet Grass', position: { x: 300, y: 400 }, states: ['True', 'False'], parents: ['sprinkler', 'rain'], cpt: { 
              'sprinkler:True|rain:True': {'True': 0.99, 'False': 0.01}, 
              'sprinkler:True|rain:False': {'True': 0.9, 'False': 0.1},
              'sprinkler:False|rain:True': {'True': 0.9, 'False': 0.1},
              'sprinkler:False|rain:False': {'True': 0.0, 'False': 1.0}
          } }
      ],
      edges: [
          { id: 'e1', from: 'cloudy', to: 'sprinkler' },
          { id: 'e2', from: 'cloudy', to: 'rain' },
          { id: 'e3', from: 'sprinkler', to: 'wetgrass' },
          { id: 'e4', from: 'rain', to: 'wetgrass' }
      ],
      comments: []
  },
  "Burglary Alarm": {
      nodes: [
          { id: 'burglary', name: 'Burglary', position: { x: 200, y: 50 }, states: ['True', 'False'], parents: [], cpt: { 'root': { 'True': 0.001, 'False': 0.999 } } },
          { id: 'earthquake', name: 'Earthquake', position: { x: 400, y: 50 }, states: ['True', 'False'], parents: [], cpt: { 'root': { 'True': 0.002, 'False': 0.998 } } },
          { id: 'alarm', name: 'Alarm', position: { x: 300, y: 200 }, states: ['True', 'False'], parents: ['burglary', 'earthquake'], cpt: {
              'burglary:True|earthquake:True': {'True': 0.95, 'False': 0.05},
              'burglary:True|earthquake:False': {'True': 0.94, 'False': 0.06},
              'burglary:False|earthquake:True': {'True': 0.29, 'False': 0.71},
              'burglary:False|earthquake:False': {'True': 0.001, 'False': 0.999}
          }},
          { id: 'johncalls', name: 'John Calls', position: { x: 150, y: 400 }, states: ['True', 'False'], parents: ['alarm'], cpt: {
              'alarm:True': {'True': 0.9, 'False': 0.1},
              'alarm:False': {'True': 0.05, 'False': 0.95}
          }},
          { id: 'marycalls', name: 'Mary Calls', position: { x: 450, y: 400 }, states: ['True', 'False'], parents: ['alarm'], cpt: {
              'alarm:True': {'True': 0.7, 'False': 0.3},
              'alarm:False': {'True': 0.01, 'False': 0.99}
          }}
      ],
      edges: [
          { id: 'e1', from: 'burglary', to: 'alarm' },
          { id: 'e2', from: 'earthquake', to: 'alarm' },
          { id: 'e3', from: 'alarm', to: 'johncalls' },
          { id: 'e4', from: 'alarm', to: 'marycalls' }
      ],
      comments: []
  }
};


// Node dimensions
const NODE_W = 224; // w-56 (14rem * 16px)
const NODE_H = 130; 

// Storage Key
const STORAGE_KEY = 'priors_recents_v1';

interface SavedProject {
  id: string;
  name: string;
  date: number;
  network: Network;
  evidence: Evidence;
}

const getIntersection = (p1: {x:number, y:number}, p2: {x:number, y:number}) => {
  const dx = p2.x - p1.x;
  const dy = p2.y - p1.y;
  
  const hw = NODE_W / 2;
  const hh = NODE_H / 2;
  
  let tx = Infinity, ty = Infinity;
  
  if (dx !== 0) {
    tx = (dx > 0 ? hw : -hw) / dx;
  }
  
  if (dy !== 0) {
    ty = (dy > 0 ? hh : -hh) / dy;
  }
  
  const t = Math.min(Math.abs(tx), Math.abs(ty));
  
  return {
    x: p1.x + t * dx,
    y: p1.y + t * dy
  };
};

interface HistoryState {
    nodes: NodeData[];
    edges: Edge[];
    comments: Comment[];
}

interface DragState {
    type: 'NODE' | 'COMMENT';
    id: string;
    startX: number;
    startY: number;
    initialX: number;
    initialY: number;
}

type View = 'EDITOR' | 'ABOUT' | 'HELP';

// --- App Component ---

const App: React.FC = () => {
  // --- State ---
  const [network, setNetwork] = useState<Network>(() => JSON.parse(JSON.stringify(TUTORIALS["Diseasitis"])));
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const [selectedEdgeId, setSelectedEdgeId] = useState<string | null>(null);
  const [selectedCommentId, setSelectedCommentId] = useState<string | null>(null);
  const [evidence, setEvidence] = useState<Evidence>({});
  const [mode, setMode] = useState<ToolMode>(ToolMode.SELECT);
  const [viewOffset, setViewOffset] = useState({ x: 0, y: 0 });
  const [currentView, setCurrentView] = useState<View>('EDITOR');
  
  // History
  const [past, setPast] = useState<HistoryState[]>([]);
  const [future, setFuture] = useState<HistoryState[]>([]);

  // Menus & Modals
  const [contextMenu, setContextMenu] = useState<{ x: number, y: number, nodeId: string } | null>(null);
  const [tutorialMenuOpen, setTutorialMenuOpen] = useState(false);
  const [modal, setModal] = useState<{ 
      type: 'generic' | 'save' | 'open', 
      title?: string, 
      message?: string, 
      onConfirm?: () => void, 
      onCancel?: () => void, 
      confirmLabel?: string 
  } | null>(null);
  
  // Save/Load specific state
  const [saveName, setSaveName] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Interaction state
  const [dragState, setDragState] = useState<DragState | null>(null);
  const [panState, setPanState] = useState<{ startX: number, startY: number, initialOffsetX: number, initialOffsetY: number } | null>(null);
  const [connectStart, setConnectStart] = useState<string | null>(null);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });

  const canvasRef = useRef<HTMLDivElement>(null);

  // --- Logic ---

  const inferenceResults: InferenceResult = useMemo(() => {
    return calculateInference(network.nodes, evidence);
  }, [network.nodes, network.edges, evidence]);

  // History Helper
  const saveToHistory = () => {
      setPast(prev => [...prev, { 
          nodes: JSON.parse(JSON.stringify(network.nodes)), 
          edges: JSON.parse(JSON.stringify(network.edges)), 
          comments: JSON.parse(JSON.stringify(network.comments || [])) 
      }]);
      setFuture([]);
  };

  const undo = () => {
      if (past.length === 0) return;
      const previous = past[past.length - 1];
      const newPast = past.slice(0, past.length - 1);
      
      setFuture(prev => [{ 
          nodes: network.nodes, 
          edges: network.edges, 
          comments: network.comments 
      }, ...prev]);
      
      setPast(newPast);
      setNetwork({ ...previous });
      
      // Clear selections to avoid bugs
      setSelectedNodeId(null);
      setSelectedEdgeId(null);
      setSelectedCommentId(null);
  };

  const redo = () => {
      if (future.length === 0) return;
      const next = future[0];
      const newFuture = future.slice(1);

      setPast(prev => [...prev, { 
          nodes: network.nodes, 
          edges: network.edges, 
          comments: network.comments 
      }]);

      setFuture(newFuture);
      setNetwork({ ...next });

      setSelectedNodeId(null);
      setSelectedEdgeId(null);
      setSelectedCommentId(null);
  };

  const addNode = () => {
    saveToHistory();
    const id = genId();
    // Center new node in current view
    const centerX = -viewOffset.x + (canvasRef.current?.clientWidth || 800) / 2 - 100;
    const centerY = -viewOffset.y + (canvasRef.current?.clientHeight || 600) / 2 - 50;

    const newNode: NodeData = {
      id,
      name: `Node ${network.nodes.length + 1}`,
      position: { x: centerX, y: centerY },
      states: ['True', 'False'],
      parents: [],
      cpt: {} 
    };
    newNode.cpt = createDefaultCPT(newNode, network.nodes);

    setNetwork(prev => ({ ...prev, nodes: [...prev.nodes, newNode] }));
    setMode(ToolMode.SELECT);
    setSelectedNodeId(id);
    setSelectedEdgeId(null);
  };

  const addComment = (x: number, y: number) => {
      saveToHistory();
      const id = genId();
      const newComment: Comment = {
          id,
          text: "",
          position: { x, y }
      };
      setNetwork(prev => ({ ...prev, comments: [...(prev.comments || []), newComment] }));
      setSelectedCommentId(id);
      setMode(ToolMode.SELECT);
  };

  const updateComment = (id: string, text: string) => {
      setNetwork(prev => ({
          ...prev,
          comments: prev.comments.map(c => c.id === id ? { ...c, text } : c)
      }));
  };
  
  const handleCommentBlur = () => {
      saveToHistory();
  };

  const connectNodes = (sourceId: string, targetId: string) => {
    if (sourceId === targetId) return;
    if (network.edges.find(e => e.from === sourceId && e.to === targetId)) return;
    if (wouldCreateCycle(sourceId, targetId)) {
        setModal({
            type: 'generic',
            title: "Error",
            message: "Cycles are not allowed in Bayesian Networks.",
            onConfirm: () => setModal(null),
            confirmLabel: "OK"
        });
        return;
    }

    saveToHistory();
    const newEdge: Edge = { id: genId(), from: sourceId, to: targetId };
    
    const updatedNodes = network.nodes.map(node => {
      if (node.id === targetId) {
        const newParents = [...node.parents, sourceId];
        const updatedNode = { ...node, parents: newParents };
        updatedNode.cpt = createDefaultCPT(updatedNode, network.nodes);
        return updatedNode;
      }
      return node;
    });

    setNetwork({ ...network, nodes: updatedNodes, edges: [...network.edges, newEdge] });
  };

  const wouldCreateCycle = (sourceId: string, targetId: string): boolean => {
    const visited = new Set<string>();
    const stack = [sourceId];
    while (stack.length > 0) {
      const curr = stack.pop()!;
      if (curr === targetId) return true;
      if (!visited.has(curr)) {
        visited.add(curr);
        const outgoing = network.edges.filter(e => e.from === curr).map(e => e.to);
        stack.push(...outgoing);
      }
    }
    return false;
  };

  const updateNode = (updatedNode: NodeData) => {
    setNetwork(prev => ({
      ...prev,
      nodes: prev.nodes.map(n => n.id === updatedNode.id ? updatedNode : n)
    }));
  };

  const handleDelete = () => {
    if (currentView !== 'EDITOR') return;
    
    saveToHistory();
    if (selectedNodeId) {
        const newEdges = network.edges.filter(e => e.from !== selectedNodeId && e.to !== selectedNodeId);
        let newNodes = network.nodes.filter(n => n.id !== selectedNodeId);
        
        newNodes = newNodes.map(node => {
          if (node.parents.includes(selectedNodeId)) {
            const newParents = node.parents.filter(p => p !== selectedNodeId);
            const updatedNode = { ...node, parents: newParents };
            updatedNode.cpt = createDefaultCPT(updatedNode, newNodes);
            return updatedNode;
          }
          return node;
        });

        setNetwork({ ...network, nodes: newNodes, edges: newEdges });
        setSelectedNodeId(null);
        
        const newEvidence = { ...evidence };
        delete newEvidence[selectedNodeId];
        setEvidence(newEvidence);

    } else if (selectedEdgeId) {
        const edge = network.edges.find(e => e.id === selectedEdgeId);
        if (edge) {
            const newEdges = network.edges.filter(e => e.id !== selectedEdgeId);
            const targetNode = network.nodes.find(n => n.id === edge.to);
            let newNodes = network.nodes;
            
            if (targetNode) {
                newNodes = newNodes.map(node => {
                    if (node.id === edge.to) {
                        const newParents = node.parents.filter(p => p !== edge.from);
                        const updated = { ...node, parents: newParents };
                        updated.cpt = createDefaultCPT(updated, newNodes);
                        return updated;
                    }
                    return node;
                });
            }
            setNetwork({ ...network, nodes: newNodes, edges: newEdges });
            setSelectedEdgeId(null);
        }
    } else if (selectedCommentId) {
        setNetwork(prev => ({
            ...prev,
            comments: prev.comments.filter(c => c.id !== selectedCommentId)
        }));
        setSelectedCommentId(null);
    }
  };

  // Keyboard Delete
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
        if (currentView !== 'EDITOR') return;
        
        if (e.key === 'Delete' || e.key === 'Backspace') {
            if (document.activeElement?.tagName !== 'INPUT' && document.activeElement?.tagName !== 'TEXTAREA') { 
                handleDelete();
            }
        }
        // Undo/Redo Shortcuts
        if ((e.ctrlKey || e.metaKey) && e.key === 'z') {
            e.preventDefault();
            if (e.shiftKey) {
                redo();
            } else {
                undo();
            }
        }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedNodeId, selectedEdgeId, selectedCommentId, network, past, future, currentView]);

  const handleNew = () => {
    setCurrentView('EDITOR');
    const performAction = () => {
        setNetwork({ nodes: [], edges: [], comments: [] });
        setEvidence({});
        setSelectedNodeId(null);
        setSelectedEdgeId(null);
        setSelectedCommentId(null);
        setPast([]);
        setFuture([]);
        setModal(null);
        setViewOffset({x: 0, y: 0});
    };

    if (network.nodes.length > 0) {
        setModal({
            type: 'generic',
            title: "Start New?",
            message: "All unsaved changes to the current network will be lost.",
            confirmLabel: "Start New",
            onConfirm: performAction,
            onCancel: () => setModal(null)
        });
    } else {
        performAction();
    }
  };

  const handleLoadTutorial = (name: string) => {
    setCurrentView('EDITOR');
    const performAction = () => {
        const data = JSON.parse(JSON.stringify(TUTORIALS[name]));
        if(!data.comments) data.comments = [];
        setNetwork(data);
        setEvidence({});
        setSelectedNodeId(null);
        setSelectedEdgeId(null);
        setSelectedCommentId(null);
        setPast([]);
        setFuture([]);
        setTutorialMenuOpen(false);
        setModal(null);
        setViewOffset({x: 0, y: 0});
    };

    if (network.nodes.length > 0) {
        setTutorialMenuOpen(false); // Close menu
        setModal({
            type: 'generic',
            title: `Load ${name}?`,
            message: "Unsaved changes to the current network will be lost.",
            confirmLabel: "Load",
            onConfirm: performAction,
            onCancel: () => setModal(null)
        });
    } else {
        performAction();
    }
  };

  // --- File / Save / Load Logic ---

  const getRecentFiles = (): SavedProject[] => {
      try {
          const raw = localStorage.getItem(STORAGE_KEY);
          return raw ? JSON.parse(raw) : [];
      } catch (e) { return []; }
  };

  const handleSaveModal = () => {
      setSaveName("My Network " + new Date().toLocaleDateString());
      setModal({ type: 'save', title: 'Save Network' });
  };

  const handleOpenModal = () => {
      setModal({ type: 'open', title: 'Open Network' });
  };

  const performSaveLocal = () => {
      if (!saveName.trim()) return;
      const project: SavedProject = {
          id: genId(),
          name: saveName,
          date: Date.now(),
          network: network,
          evidence: evidence
      };

      const recents = getRecentFiles();
      // Add to top, keep max 5
      const updated = [project, ...recents].slice(0, 5);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      
      setModal(null);
  };

  const performDownload = () => {
      const dataStr = JSON.stringify({ network, evidence, name: saveName, version: "1.0" }, null, 2);
      const blob = new Blob([dataStr], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = (saveName || "bayes_network") + ".json";
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      setModal(null);
  };

  const handleLoadFile = (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file) return;

      const reader = new FileReader();
      reader.onload = (event) => {
          try {
              const data = JSON.parse(event.target?.result as string);
              if (data.network && data.network.nodes) {
                  setNetwork(data.network);
                  setEvidence(data.evidence || {});
                  setSelectedNodeId(null);
                  setSelectedEdgeId(null);
                  setSelectedCommentId(null);
                  setPast([]);
                  setFuture([]);
                  setModal(null);
                  setViewOffset({x: 0, y: 0});
                  setCurrentView('EDITOR');
              } else {
                  alert("Invalid file format");
              }
          } catch (err) {
              alert("Error reading file");
          }
      };
      reader.readAsText(file);
  };

  const loadFromRecent = (project: SavedProject) => {
      setNetwork(project.network);
      setEvidence(project.evidence);
      setSelectedNodeId(null);
      setSelectedEdgeId(null);
      setSelectedCommentId(null);
      setPast([]);
      setFuture([]);
      setModal(null);
      setViewOffset({x: 0, y: 0});
      setCurrentView('EDITOR');
  };

  // --- Handlers ---

  const handleCanvasMouseDown = (e: React.MouseEvent) => {
      // Panning Logic
      if (mode === ToolMode.PAN) {
          setPanState({
              startX: e.clientX,
              startY: e.clientY,
              initialOffsetX: viewOffset.x,
              initialOffsetY: viewOffset.y
          });
          return;
      }
  };

  const handleCanvasMouseMove = (e: React.MouseEvent) => {
    const rect = canvasRef.current?.getBoundingClientRect();
    if (rect) {
      // Actual mouse pos relative to canvas element
      const rawX = e.clientX - rect.left;
      const rawY = e.clientY - rect.top;
      
      // Mouse pos in World Coordinates
      setMousePos({ x: rawX - viewOffset.x, y: rawY - viewOffset.y });
      
      // Handle Dragging
      if (dragState) {
        const dx = e.clientX - dragState.startX;
        const dy = e.clientY - dragState.startY;
        
        if (dragState.type === 'NODE') {
            const newNodes = network.nodes.map(n => {
            if (n.id === dragState.id) {
                return {
                ...n,
                position: {
                    x: dragState.initialX + dx,
                    y: dragState.initialY + dy
                }
                };
            }
            return n;
            });
            setNetwork(prev => ({ ...prev, nodes: newNodes }));
        } else if (dragState.type === 'COMMENT') {
            const newComments = network.comments.map(c => {
                if (c.id === dragState.id) {
                    return {
                        ...c,
                        position: {
                            x: dragState.initialX + dx,
                            y: dragState.initialY + dy
                        }
                    };
                }
                return c;
            });
            setNetwork(prev => ({ ...prev, comments: newComments }));
        }
      }
      
      // Handle Canvas Panning
      if (panState) {
          const dx = e.clientX - panState.startX;
          const dy = e.clientY - panState.startY;
          setViewOffset({
              x: panState.initialOffsetX + dx,
              y: panState.initialOffsetY + dy
          });
      }
    }
  };

  const handleCanvasMouseUp = () => {
    if (dragState) {
        saveToHistory();
    }
    setDragState(null);
    setPanState(null);
  };

  const handleNodeDragStart = (e: React.MouseEvent, id: string) => {
    if (mode === ToolMode.PAN) return; 

    e.stopPropagation(); 
    const node = network.nodes.find(n => n.id === id);
    if(node) {
        saveToHistory();
        setSelectedNodeId(id); 
        setDragState({
            type: 'NODE',
            id,
            startX: e.clientX,
            startY: e.clientY,
            initialX: node.position.x,
            initialY: node.position.y
        });
    }
  };

  const handleCommentDragStart = (e: React.MouseEvent, id: string) => {
    if (mode === ToolMode.PAN) return;
    e.stopPropagation();
    const comment = network.comments.find(c => c.id === id);
    if (comment) {
        saveToHistory();
        setSelectedCommentId(id);
        setSelectedNodeId(null);
        setSelectedEdgeId(null);
        setDragState({
            type: 'COMMENT',
            id,
            startX: e.clientX,
            startY: e.clientY,
            initialX: comment.position.x,
            initialY: comment.position.y
        });
    }
  };

  const handleNodeSelect = (id: string) => {
      if (mode === ToolMode.PAN) return;

      if (mode === ToolMode.CONNECT) {
        if (!connectStart) {
            setConnectStart(id);
        } else {
            connectNodes(connectStart, id);
            setConnectStart(null);
            setMode(ToolMode.SELECT); 
        }
      } else {
          setSelectedNodeId(id);
          setSelectedEdgeId(null);
          setSelectedCommentId(null);
      }
  };

  const handleOpenEvidenceMenu = (e: React.MouseEvent, id: string) => {
      e.stopPropagation();
      const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
      setContextMenu({
          x: rect.left,
          y: rect.bottom + 5,
          nodeId: id
      });
  };

  const handleCanvasClick = (e: React.MouseEvent) => {
    if (e.target === canvasRef.current) {
        setContextMenu(null);
        setTutorialMenuOpen(false);
        
        if (mode === ToolMode.COMMENT) {
            const rect = canvasRef.current.getBoundingClientRect();
            addComment(e.clientX - rect.left - viewOffset.x, e.clientY - rect.top - viewOffset.y);
        } else if (mode === ToolMode.CONNECT) {
            setConnectStart(null);
        } else {
            setSelectedNodeId(null);
            setSelectedEdgeId(null);
            setSelectedCommentId(null);
        }
    }
  };

  const updateEvidence = (id: string, state: string | null) => {
    setEvidence(prev => {
        const next = { ...prev };
        if (state === null) delete next[id];
        else next[id] = state;
        return next;
    });
  };

  // --- Render Helpers ---

  const renderConnections = () => {
    return (
      <svg className="absolute inset-0 w-full h-full pointer-events-none overflow-visible">
        <defs>
          <marker id="arrowhead" markerWidth="8" markerHeight="6" refX="7" refY="3" orient="auto">
            <polygon points="0 0, 8 3, 0 6" fill="#111" />
          </marker>
          <marker id="arrowhead-selected" markerWidth="8" markerHeight="6" refX="7" refY="3" orient="auto">
            <polygon points="0 0, 8 3, 0 6" fill="#000" />
          </marker>
        </defs>
        
        <g transform={`translate(${viewOffset.x}, ${viewOffset.y})`}>
            {network.edges.map(edge => {
            const source = network.nodes.find(n => n.id === edge.from);
            const target = network.nodes.find(n => n.id === edge.to);
            if (!source || !target) return null;

            const cx1 = source.position.x + (NODE_W / 2); 
            const cy1 = source.position.y + (NODE_H / 2); 
            const cx2 = target.position.x + (NODE_W / 2);
            const cy2 = target.position.y + (NODE_H / 2);

            // Start from exact center of source (occluded by node)
            const start = { x: cx1, y: cy1 }; 
            
            // End at intersection of target boundary
            const end = getIntersection({x: cx2, y: cy2}, {x: cx1, y: cy1});

            const isSelected = selectedEdgeId === edge.id;
            
            return (
                <g key={edge.id} className={`pointer-events-auto cursor-pointer ${mode === ToolMode.PAN ? 'pointer-events-none' : ''}`} onClick={(e) => { e.stopPropagation(); setSelectedEdgeId(edge.id); setSelectedNodeId(null); setSelectedCommentId(null); }}>
                {/* Invisible fat line for easier clicking */}
                <line x1={start.x} y1={start.y} x2={end.x} y2={end.y} stroke="transparent" strokeWidth="15" />
                {/* Visible line */}
                <line 
                    x1={start.x} y1={start.y} x2={end.x} y2={end.y} 
                    stroke={isSelected ? "#000" : "#555"} 
                    strokeWidth={isSelected ? "2" : "1"} 
                    markerEnd={isSelected ? "url(#arrowhead-selected)" : "url(#arrowhead)"} 
                />
                </g>
            );
            })}
            {connectStart && mode === ToolMode.CONNECT && (
            <line 
                x1={network.nodes.find(n => n.id === connectStart)!.position.x + (NODE_W / 2)}
                y1={network.nodes.find(n => n.id === connectStart)!.position.y + (NODE_H / 2)}
                x2={mousePos.x}
                y2={mousePos.y}
                stroke="#000" 
                strokeWidth="1" 
                strokeDasharray="4,4" 
            />
            )}
        </g>
      </svg>
    );
  };

  const contextMenuNode = contextMenu ? network.nodes.find(n => n.id === contextMenu.nodeId) : null;
  const propertiesNode = selectedNodeId ? network.nodes.find(n => n.id === selectedNodeId) : null;

  return (
    <div className="flex h-screen w-screen flex-col overflow-hidden text-gray-900 font-sans bg-white">
      
      {/* Modals */}
      {modal && (
        <Modal 
            title={modal.title} 
            message={modal.message}
            onConfirm={modal.type === 'generic' ? modal.onConfirm : undefined}
            onCancel={() => setModal(null)}
            confirmLabel={modal.confirmLabel}
        >
            {modal.type === 'save' && (
                <div className="flex flex-col gap-4">
                    <div>
                        <label className="block text-xs font-bold text-gray-500 mb-1">Project Name</label>
                        <input 
                            type="text" 
                            value={saveName} 
                            onChange={(e) => setSaveName(e.target.value)}
                            className="w-full border border-gray-300 px-2 py-1.5 focus:border-black outline-none font-serif"
                        />
                    </div>
                    <div className="flex justify-between items-center pt-2">
                        <button onClick={performSaveLocal} className="bg-black text-white px-4 py-2 text-xs font-bold uppercase hover:bg-gray-800">
                            Save to Local
                        </button>
                        <span className="text-gray-400 text-xs">or</span>
                        <button onClick={performDownload} className="text-black border border-black px-4 py-2 text-xs font-bold uppercase hover:bg-gray-50">
                            Download JSON
                        </button>
                    </div>
                </div>
            )}
            {modal.type === 'open' && (
                <div className="flex flex-col gap-4">
                     <div className="border-b border-gray-200 pb-4">
                         <input 
                            type="file" 
                            accept=".json" 
                            ref={fileInputRef} 
                            style={{ display: 'none' }} 
                            onChange={handleLoadFile} 
                         />
                         <button 
                            onClick={() => fileInputRef.current?.click()}
                            className="w-full border border-dashed border-gray-400 text-gray-600 hover:border-black hover:text-black py-4 text-sm flex flex-col items-center gap-1"
                         >
                            <Upload className="w-5 h-5 mb-1" />
                            Upload from Disk
                         </button>
                     </div>
                     <div>
                         <label className="block text-xs font-bold text-gray-500 mb-2">Recent Files</label>
                         <div className="flex flex-col gap-1 max-h-40 overflow-y-auto">
                            {getRecentFiles().length === 0 ? (
                                <p className="text-gray-400 text-xs italic">No recent files found.</p>
                            ) : (
                                getRecentFiles().map((f, i) => (
                                    <button 
                                        key={f.id + i} 
                                        onClick={() => loadFromRecent(f)}
                                        className="text-left text-sm px-2 py-1.5 hover:bg-gray-100 flex justify-between items-center group"
                                    >
                                        <span className="font-serif">{f.name}</span>
                                        <span className="text-[10px] text-gray-400 group-hover:text-gray-600">
                                            {new Date(f.date).toLocaleDateString()}
                                        </span>
                                    </button>
                                ))
                            )}
                         </div>
                     </div>
                </div>
            )}
        </Modal>
      )}

      {contextMenu && contextMenuNode && (
        <ContextMenu
          x={contextMenu.x}
          y={contextMenu.y}
          nodeName={contextMenuNode.name}
          states={contextMenuNode.states}
          currentEvidence={evidence[contextMenuNode.id] || null}
          onSetEvidence={(state) => updateEvidence(contextMenuNode.id, state)}
          onClearEvidence={() => updateEvidence(contextMenuNode.id, null)}
          onClose={() => setContextMenu(null)}
        />
      )}

      {/* Header (Menu Bar) */}
      <header className="h-10 border-b border-gray-200 flex items-center justify-between px-4 bg-white z-30 relative shrink-0">
        <div className="flex items-center gap-6">
          <button 
            onClick={() => setCurrentView('EDITOR')}
            className="text-lg font-serif font-bold tracking-tight hover:text-gray-700"
          >
            Priors
          </button>
          
          <div className="flex gap-4 text-xs relative text-gray-600">
             <button onClick={handleNew} className="hover:text-black hover:underline">New</button>
             <button onClick={handleSaveModal} className="hover:text-black hover:underline">Save</button>
             <button onClick={handleOpenModal} className="hover:text-black hover:underline">Open</button>
             
             <div className="relative">
                 <button onClick={(e) => { e.stopPropagation(); setTutorialMenuOpen(!tutorialMenuOpen); }} className="hover:text-black hover:underline flex items-center gap-1">
                    Tutorials
                    <ChevronDown className="w-3 h-3" />
                 </button>
                 {tutorialMenuOpen && (
                    <div className="absolute top-full left-0 mt-1 w-48 bg-white border border-gray-200 shadow-md py-1 z-50">
                        {Object.keys(TUTORIALS).map(name => (
                            <button 
                                key={name}
                                onClick={() => handleLoadTutorial(name)}
                                className="block w-full text-left px-4 py-2 text-sm hover:bg-gray-50 text-gray-700"
                            >
                                {name}
                            </button>
                        ))}
                    </div>
                 )}
             </div>
             
             <button onClick={() => setCurrentView('ABOUT')} className={`hover:text-black hover:underline ${currentView === 'ABOUT' ? 'font-bold text-black' : ''}`}>About</button>
             <button onClick={() => setCurrentView('HELP')} className={`hover:text-black hover:underline ${currentView === 'HELP' ? 'font-bold text-black' : ''}`}>Help</button>
          </div>
        </div>

        <div className="flex items-center gap-4 text-xs">
             {currentView === 'EDITOR' && (selectedNodeId || selectedEdgeId || selectedCommentId) && (
                <button onClick={handleDelete} className="text-red-700 hover:text-red-900 font-medium flex items-center gap-1">
                    <Trash2 className="w-3.5 h-3.5" />
                    Delete
                </button>
             )}
        </div>
      </header>

      {/* Main Content Area */}
      {currentView === 'EDITOR' ? (
        <>
            <div className="flex-1 flex overflow-hidden relative">
                <div 
                ref={canvasRef}
                className={`flex-1 relative overflow-hidden bg-white ${
                    mode === ToolMode.CONNECT ? 'cursor-crosshair' : 
                    mode === ToolMode.PAN ? (panState ? 'cursor-grabbing' : 'cursor-grab') : 
                    mode === ToolMode.COMMENT ? 'cursor-text' : 
                    'cursor-default'
                }`}
                onMouseDown={handleCanvasMouseDown}
                onMouseMove={handleCanvasMouseMove}
                onMouseUp={handleCanvasMouseUp}
                onClick={handleCanvasClick}
                onContextMenu={(e) => { e.preventDefault(); setContextMenu(null); }}
                style={{
                    backgroundImage: 'radial-gradient(#e5e5e5 1px, transparent 1px)',
                    backgroundSize: '20px 20px',
                    backgroundPosition: `${viewOffset.x}px ${viewOffset.y}px`
                }}
                >
                {renderConnections()}

                <div 
                    style={{ transform: `translate(${viewOffset.x}px, ${viewOffset.y}px)` }} 
                    className={`absolute inset-0 pointer-events-none`}
                >
                    {/* Nodes */}
                    {network.nodes.map(node => (
                        <div key={node.id} className={mode === ToolMode.PAN ? "pointer-events-none" : "pointer-events-auto"}>
                            <BayesNode 
                            node={node} 
                            selected={selectedNodeId === node.id}
                            evidence={evidence[node.id] || null}
                            inference={inferenceResults}
                            onSelect={handleNodeSelect}
                            onSetEvidence={updateEvidence}
                            onDragStart={handleNodeDragStart}
                            onOpenProperties={() => { /* no-op */ }}
                            onOpenEvidenceMenu={handleOpenEvidenceMenu}
                            />
                        </div>
                    ))}

                    {/* Comments */}
                    {network.comments?.map(comment => (
                        <div 
                            key={comment.id}
                            className={`absolute flex flex-col min-w-[150px] max-w-[350px] rounded transition-all group ${selectedCommentId === comment.id ? 'bg-white border border-black shadow-lg z-20' : 'bg-transparent border border-transparent hover:border-gray-300 z-10'} ${mode === ToolMode.PAN ? "pointer-events-none" : "pointer-events-auto"}`}
                            style={{ left: comment.position.x, top: comment.position.y }}
                            onClick={(e) => { e.stopPropagation(); setSelectedCommentId(comment.id); setSelectedNodeId(null); setSelectedEdgeId(null); }}
                        >
                            {/* Drag Handle */}
                            <div 
                                onMouseDown={(e) => handleCommentDragStart(e, comment.id)}
                                className={`h-4 w-full cursor-grab active:cursor-grabbing flex items-center justify-center rounded-t transition-opacity ${selectedCommentId === comment.id ? 'bg-gray-100 border-b border-gray-200 opacity-100' : 'bg-transparent opacity-0 group-hover:opacity-100'}`}
                            >
                                <GripHorizontal size={10} className="text-gray-400" />
                            </div>
                            
                            <div className="grid place-items-stretch">
                                {/* Hidden div to control height */}
                                <div className="col-start-1 row-start-1 invisible p-2 font-sans text-xs leading-tight whitespace-pre-wrap break-words min-h-[40px]">
                                    {comment.text || "Type note..."} {comment.text && " "}
                                </div>
                                
                                <textarea 
                                    value={comment.text}
                                    onChange={(e) => updateComment(comment.id, e.target.value)}
                                    onBlur={handleCommentBlur}
                                    autoFocus={selectedCommentId === comment.id && comment.text === ""}
                                    className={`col-start-1 row-start-1 bg-transparent font-sans text-xs text-gray-800 resize-none outline-none overflow-hidden h-full w-full p-2 leading-tight ${selectedCommentId !== comment.id ? 'cursor-pointer' : ''}`}
                                    placeholder={selectedCommentId === comment.id ? "Type note..." : ""}
                                    readOnly={mode === ToolMode.PAN}
                                />
                            </div>
                        </div>
                    ))}
                </div>
                </div>
                
                {/* Floating Toolbar */}
                <div className="absolute bottom-6 left-6 flex items-center bg-white p-1 rounded-lg shadow-[0_2px_10px_rgba(0,0,0,0.1)] border border-gray-200 z-50 gap-1.5">
                    <ToolbarButton 
                        onClick={undo}
                        isDisabled={past.length === 0}
                        label="Undo (Ctrl+Z)"
                        icon={<Undo2 size={16} />}
                    />
                    <ToolbarButton 
                        onClick={redo}
                        isDisabled={future.length === 0}
                        label="Redo (Ctrl+Shift+Z)"
                        icon={<Redo2 size={16} />}
                    />
                    <div className="w-px h-6 bg-gray-200 mx-0.5"></div>
                    <ToolbarButton 
                        label="Pointer"
                        onClick={() => setMode(ToolMode.SELECT)}
                        isActive={mode === ToolMode.SELECT}
                        icon={<MousePointer2 size={16} />}
                    />
                    <ToolbarButton 
                        label="Pan"
                        onClick={() => setMode(ToolMode.PAN)}
                        isActive={mode === ToolMode.PAN}
                        icon={<Hand size={16} />}
                    />
                    <ToolbarButton 
                        label="Add Node"
                        text="Add Node"
                        onClick={addNode}
                        icon={<Plus size={16} />}
                    />
                    <ToolbarButton 
                        label="Connect"
                        onClick={() => setMode(ToolMode.CONNECT)}
                        isActive={mode === ToolMode.CONNECT}
                        icon={<ArrowRight size={16} />}
                    />
                    <ToolbarButton 
                        label="Add Comment"
                        onClick={() => setMode(ToolMode.COMMENT)}
                        isActive={mode === ToolMode.COMMENT}
                        icon={<MessageSquareText size={16} />}
                    />
                </div>

                <PropertiesPanel 
                    node={propertiesNode || null} 
                    network={network} 
                    inference={inferenceResults}
                    evidence={propertiesNode ? (evidence[propertiesNode.id] || null) : null}
                    onUpdateNode={updateNode} 
                    onClose={() => {}}
                />
            </div>
            {/* Footer - Only visible in Editor */}
            <footer className="h-6 bg-white border-t border-gray-200 flex items-center justify-end px-4 text-[10px] text-gray-500 shrink-0 z-40 gap-4">
                <span>&copy; 2026 Alessandro Saccoia &mdash; <a href="https://alessandrosaccoia.com" target="_blank" className="hover:text-black hover:underline">alessandrosaccoia.com</a></span>
                <a href="http://github.com/alesaccoia/priors" target="_blank" className="text-gray-400 hover:text-black transition-colors" title="View on GitHub">
                    <svg viewBox="0 0 24 24" className="w-3.5 h-3.5" fill="currentColor">
                        <path fillRule="evenodd" clipRule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" />
                    </svg>
                </a>
            </footer>
        </>
      ) : currentView === 'ABOUT' ? (
        <AboutPage onBack={() => setCurrentView('EDITOR')} />
      ) : (
        <HelpPage onBack={() => setCurrentView('EDITOR')} />
      )}
      <CookieBanner />
    </div>
  );
};

export default App;