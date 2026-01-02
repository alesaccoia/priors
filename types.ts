
export interface Position {
  x: number;
  y: number;
}

// Map key is a combination of parent states (e.g., "Success:True|Weather:Sunny")
// Value is the probability distribution for the node's states given that parent config
export interface CPT {
  [parentConfigKey: string]: {
    [state: string]: number;
  };
}

export interface NodeData {
  id: string;
  name: string;
  position: Position;
  states: string[];
  parents: string[]; // IDs of parent nodes
  cpt: CPT;
}

export interface Comment {
  id: string;
  text: string;
  position: Position;
}

export interface Edge {
  id: string;
  from: string;
  to: string;
}

export interface Network {
  nodes: NodeData[];
  edges: Edge[];
  comments: Comment[];
}

export interface Evidence {
  [nodeId: string]: string | null; // nodeId -> stateName (or null if no evidence)
}

export interface InferenceResult {
  [nodeId: string]: {
    [state: string]: number; // Posterior probability
  };
}

export enum ToolMode {
  SELECT = 'SELECT',
  NODE = 'NODE',
  CONNECT = 'CONNECT',
  PAN = 'PAN',
  COMMENT = 'COMMENT',
}
