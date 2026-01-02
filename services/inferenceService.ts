import { NodeData, Evidence, InferenceResult } from '../types';

/**
 * A simple Exact Inference engine using joint probability distribution enumeration.
 * Suitable for small networks (decision modeling tutorials).
 */

// Helper to generate the key for the CPT based on parent assignments
export const getCPTKey = (node: NodeData, parentAssignments: { [id: string]: string }): string => {
  if (node.parents.length === 0) return 'root';
  
  // Sort parents to ensure consistent key generation
  // We assume the stored CPT keys follow the order of node.parents
  return node.parents.map(parentId => {
    return `${parentId}:${parentAssignments[parentId]}`;
  }).join('|');
};

export const calculateInference = (nodes: NodeData[], evidence: Evidence): InferenceResult => {
  // 1. Initialize results
  const result: InferenceResult = {};
  nodes.forEach(node => {
    result[node.id] = {};
    node.states.forEach(state => {
      result[node.id][state] = 0;
    });
  });

  // 2. Identify all variables and their possible states
  // We will iterate through every "Possible World" (combination of states)
  // Total complexity: O(Product of state_counts). 
  // Fine for tutorial models (e.g., < 15 nodes).
  
  // Create a recursive enumerator
  const nodeIds = nodes.map(n => n.id);
  const assignments: { [id: string]: string } = {};

  const enumerateWorlds = (index: number) => {
    if (index === nodeIds.length) {
      // Base case: We have a full assignment for all variables (a "World")
      
      // 2a. Check if this world is consistent with Evidence
      let consistent = true;
      for (const [id, state] of Object.entries(evidence)) {
        if (state && assignments[id] !== state) {
          consistent = false;
          break;
        }
      }

      if (consistent) {
        // 2b. Calculate Joint Probability of this World: P(x1, x2, ... xn)
        // P(World) = Product( P(Node_i | Parents_i) )
        let worldProb = 1.0;
        
        for (const node of nodes) {
            const parentKey = getCPTKey(node, assignments);
            const conditionalProb = node.cpt[parentKey]?.[assignments[node.id]] ?? (1.0 / node.states.length);
            worldProb *= conditionalProb;
        }

        // 2c. Add this probability to the marginal sums for each node's current assignment
        for (const node of nodes) {
          const stateInWorld = assignments[node.id];
          result[node.id][stateInWorld] += worldProb;
        }
      }
      return;
    }

    const currentNodeId = nodeIds[index];
    const currentNode = nodes.find(n => n.id === currentNodeId)!;

    for (const state of currentNode.states) {
      assignments[currentNodeId] = state;
      enumerateWorlds(index + 1);
    }
  };

  enumerateWorlds(0);

  // 3. Normalize the results
  // Since we filtered by evidence, sum of probs might not be 1. We normalize P(X|E).
  nodes.forEach(node => {
    let sum = 0;
    node.states.forEach(state => {
      sum += result[node.id][state];
    });

    if (sum > 0) {
      node.states.forEach(state => {
        result[node.id][state] /= sum;
      });
    } else {
      // Impossible evidence case, or unconnected graph parts causing zero prob (unlikely with valid CPTs)
      node.states.forEach(state => {
        result[node.id][state] = 0;
      });
    }
  });

  return result;
};

// Helper to initialize a default CPT when a node structure changes
export const createDefaultCPT = (node: NodeData, allNodes: NodeData[]): any => {
    if (node.parents.length === 0) {
        const prob = 1.0 / node.states.length;
        const dist: any = {};
        node.states.forEach(s => dist[s] = prob);
        return { 'root': dist };
    }

    const parents = allNodes.filter(n => node.parents.includes(n.id));
    // Sort parents by ID to match key generation order logic (if we enforce sorting there)
    // Here we rely on the `node.parents` array order.
    
    const cpt: any = {};
    
    const permuteParents = (idx: number, currentKeyParts: string[]) => {
        if (idx === parents.length) {
            const key = currentKeyParts.join('|');
            const prob = 1.0 / node.states.length;
            const dist: any = {};
            node.states.forEach(s => dist[s] = prob);
            cpt[key] = dist;
            return;
        }

        const parent = parents[idx];
        parent.states.forEach(state => {
            permuteParents(idx + 1, [...currentKeyParts, `${parent.id}:${state}`]);
        });
    };

    permuteParents(0, []);
    return cpt;
};
