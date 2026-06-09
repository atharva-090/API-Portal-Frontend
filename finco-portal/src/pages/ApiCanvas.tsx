import { useCallback, useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  ReactFlow,
  Background,
  Controls,
  MiniMap,
  addEdge,
  useNodesState,
  useEdgesState,
  BaseEdge,
  getSmoothStepPath,
  EdgeLabelRenderer,
  type Connection,
  type Node,
  type Edge,
  type EdgeProps,
  Panel,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import { ArrowLeft, Save, Play, Send, X } from 'lucide-react';
import { flowApi, apiApi, nodeExecutionApi } from '@/lib/api';
import type { NodeExecutionData } from '@/lib/types';
import WebhookNode from '@/components/canvas/nodes/WebhookNode';
import HttpRequestNode from '@/components/canvas/nodes/HttpRequestNode';
import RespondNode from '@/components/canvas/nodes/RespondNode';
import NodeConfigPanel from '@/components/canvas/NodeConfigPanel';
import WebhookConfigPanel from '@/components/canvas/WebhookConfigPanel';
import HttpRequestConfigPanel from '@/components/canvas/HttpRequestConfigPanel';

const nodeTypes = {
  webhook: WebhookNode,
  httpRequest: HttpRequestNode,
  respond: RespondNode,
};

const defaultEdgeOptions = {
  animated: true,
  style: { stroke: '#c7d2de', strokeWidth: 2 },
  type: 'deletable' as const,
};

const defaultWebhookNode: Node = {
  id: 'webhook-1',
  type: 'webhook',
  position: { x: 100, y: 200 },
  data: { label: 'Webhook', method: 'POST', url: '/v1/webhook', environment: 'sandbox' },
};

const defaultRespondNode: Node = {
  id: 'respond-1',
  type: 'respond',
  position: { x: 800, y: 200 },
  data: { label: 'Respond to Webhook', statusCode: 200, contentType: 'application/json' },
};

/* ─── Custom edge with delete button ─── */
function DeletableEdge({ id, sourceX, sourceY, targetX, targetY, sourcePosition, targetPosition, style, markerEnd }: EdgeProps) {
  const [btnHovered, setBtnHovered] = useState(false);
  const [edgePath, labelX, labelY] = getSmoothStepPath({ sourceX, sourceY, targetX, targetY, sourcePosition, targetPosition });
  return (
    <>
      <BaseEdge path={edgePath} markerEnd={markerEnd} style={style} />
      <EdgeLabelRenderer>
        <div
          style={{
            position: 'absolute',
            transform: `translate(-50%, -50%) translate(${labelX}px,${labelY}px)`,
            pointerEvents: 'all',
          }}
          className="nodrag nopan"
        >
          <button
            onMouseEnter={() => setBtnHovered(true)}
            onMouseLeave={() => setBtnHovered(false)}
            onClick={(e) => {
              e.stopPropagation();
              window.dispatchEvent(new CustomEvent('delete-edge', { detail: { edgeId: id } }));
            }}
            style={{
              width: 16, height: 16, borderRadius: '50%',
              backgroundColor: btnHovered ? '#ef4444' : '#d1d5db',
              color: btnHovered ? '#fff' : '#6b7280',
              border: '1.5px solid #fff',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              cursor: 'pointer', padding: 0, lineHeight: 1,
              boxShadow: '0 1px 4px rgba(0,0,0,0.12)',
              transition: 'background-color 0.15s, color 0.15s',
            }}
          >
            <X size={9} />
          </button>
        </div>
      </EdgeLabelRenderer>
    </>
  );
}

const edgeTypes = { deletable: DeletableEdge };

/* ─── Helper: get all ancestor node outputs for expression tokens ─── */
function getAncestorOutputs(
  nodeId: string,
  nodes: Node[],
  edges: Edge[],
  nodeOutputs: Record<string, Record<string, unknown>>,
): Array<{ nodeId: string; nodeLabel: string; nodeType: string; data: Record<string, unknown> }> {
  const result: Array<{ nodeId: string; nodeLabel: string; nodeType: string; data: Record<string, unknown> }> = [];
  const visited = new Set<string>();

  function walk(currentId: string) {
    const incomingEdges = edges.filter(e => e.target === currentId);
    for (const edge of incomingEdges) {
      if (visited.has(edge.source)) continue;
      visited.add(edge.source);
      const srcNode = nodes.find(n => n.id === edge.source);
      if (!srcNode) continue;
      const output = nodeOutputs[edge.source];
      if (output && Object.keys(output).length > 0) {
        result.push({
          nodeId: edge.source,
          nodeLabel: (srcNode.data as Record<string, unknown>).label as string || edge.source,
          nodeType: srcNode.type || 'unknown',
          data: output,
        });
      }
      walk(edge.source);
    }
  }
  walk(nodeId);
  return result;
}

/* ─── Helper: topological sort of nodes by edges ─── */
function topoSort(nodes: Node[], edges: Edge[]): Node[] {
  const inDegree: Record<string, number> = {};
  const adj: Record<string, string[]> = {};
  for (const n of nodes) { inDegree[n.id] = 0; adj[n.id] = []; }
  for (const e of edges) {
    if (adj[e.source]) adj[e.source].push(e.target);
    inDegree[e.target] = (inDegree[e.target] || 0) + 1;
  }
  const queue = nodes.filter(n => inDegree[n.id] === 0).map(n => n.id);
  const sorted: string[] = [];
  while (queue.length) {
    const id = queue.shift()!;
    sorted.push(id);
    for (const next of (adj[id] || [])) {
      inDegree[next]--;
      if (inDegree[next] === 0) queue.push(next);
    }
  }
  return sorted.map(id => nodes.find(n => n.id === id)!).filter(Boolean);
}

export default function ApiCanvas() {
  const { vendorId, id: apiId } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [nodes, setNodes, onNodesChange] = useNodesState([defaultWebhookNode, defaultRespondNode]);
  const [edges, setEdges, onEdgesChange] = useEdgesState([] as Edge[]);
  const [selectedNode, setSelectedNode] = useState<Node | null>(null);
  const [simulationRunning, setSimulationRunning] = useState(false);
  // nodeOutputs: keyed by node_id, stores the output data after execution
  const [nodeOutputs, setNodeOutputs] = useState<Record<string, Record<string, unknown>>>({});

  const { data: api } = useQuery({
    queryKey: ['api', apiId],
    queryFn: () => apiApi.get(apiId!),
    enabled: Boolean(apiId),
  });

  const { data: flow } = useQuery({
    queryKey: ['flow', apiId],
    queryFn: () => flowApi.get(apiId!),
    enabled: Boolean(apiId),
  });

  // Load all node execution data for this API
  const { data: executionDataList = [] } = useQuery({
    queryKey: ['node-executions', apiId],
    queryFn: () => nodeExecutionApi.list(apiId!),
    enabled: Boolean(apiId),
  });

  // Populate nodeOutputs from DB on load
  useEffect(() => {
    if (executionDataList.length > 0) {
      const outputs: Record<string, Record<string, unknown>> = {};
      for (const ed of executionDataList) {
        if (ed.output_data && Object.keys(ed.output_data).length > 0) {
          outputs[ed.node_id] = ed.output_data;
        }
      }
      setNodeOutputs(prev => ({ ...prev, ...outputs }));
    }
  }, [executionDataList]);

  useEffect(() => {
    if (flow && flow.nodes && (flow.nodes as Node[]).length > 0) {
      setNodes(flow.nodes as Node[]);
      // Ensure all loaded edges use the deletable edge type
      const loadedEdges = (flow.edges as Edge[]).map(e => ({ ...e, type: 'deletable' }));
      setEdges(loadedEdges);
    }
  }, [flow, setNodes, setEdges]);

  const saveMutation = useMutation({
    mutationFn: () => flowApi.save(apiId!, { nodes, edges }),
  });

  const onConnect = useCallback((params: Connection) => {
    setEdges(eds => addEdge({ ...params, ...defaultEdgeOptions }, eds));
  }, [setEdges]);

  // Delete edge by id (triggered from custom edge button)
  const deleteEdge = useCallback((edgeId: string) => {
    setEdges(eds => eds.filter(e => e.id !== edgeId));
  }, [setEdges]);

  // Listen for custom delete-edge events from edge buttons
  useEffect(() => {
    const handler = (e: Event) => {
      const edgeId = (e as CustomEvent).detail.edgeId;
      deleteEdge(edgeId);
    };
    window.addEventListener('delete-edge', handler);
    return () => window.removeEventListener('delete-edge', handler);
  }, [deleteEdge]);

  // Listen for custom delete-node events from node hover buttons — see below after deleteNode

  // Delete selected node (protect webhook and respond nodes)
  const deleteNode = useCallback((nodeId: string) => {
    const node = nodes.find(n => n.id === nodeId);
    if (!node) return;
    // Don't allow deleting webhook or respond nodes
    if (node.type === 'webhook' || node.type === 'respond') return;
    setNodes(nds => nds.filter(n => n.id !== nodeId));
    setEdges(eds => eds.filter(e => e.source !== nodeId && e.target !== nodeId));
    if (selectedNode?.id === nodeId) setSelectedNode(null);
  }, [nodes, setNodes, setEdges, selectedNode]);

  // Listen for custom delete-node events from node hover buttons
  useEffect(() => {
    const handler = (e: Event) => {
      const nodeId = (e as CustomEvent).detail.nodeId;
      deleteNode(nodeId);
    };
    window.addEventListener('delete-node', handler);
    return () => window.removeEventListener('delete-node', handler);
  }, [deleteNode]);

  // Keyboard delete handler
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Delete' || e.key === 'Backspace') {
        // Don't trigger if user is typing in an input/textarea
        const tag = (e.target as HTMLElement).tagName;
        if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
        if (selectedNode) {
          deleteNode(selectedNode.id);
        }
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [selectedNode, deleteNode]);

  const onNodeDoubleClick = useCallback((_: React.MouseEvent, node: Node) => {
    setSelectedNode(node);
  }, []);

  const onNodeClick = useCallback((_: React.MouseEvent, node: Node) => {
    // Mark node as selected for delete key support
    setSelectedNode(node);
  }, []);

  const onPaneClick = useCallback(() => {
    setSelectedNode(null);
  }, []);

  const addNode = (type: string) => {
    const id = `${type}-${Date.now()}`;
    const labels: Record<string, string> = {
      httpRequest: 'HTTP Request',
    };
    const newNode: Node = {
      id,
      type,
      position: { x: 300 + Math.random() * 200, y: 150 + Math.random() * 100 },
      data: {
        label: labels[type] || type,
        ...(type === 'httpRequest' ? { method: 'POST', url: '', statusCode: 200, delay: 500 } : {}),
      },
    };
    setNodes(nds => [...nds, newNode]);
  };

  const updateNodeData = (nodeId: string, data: Record<string, unknown>) => {
    setNodes(nds => nds.map(n => n.id === nodeId ? { ...n, data: { ...n.data, ...data } } : n));
    if (selectedNode?.id === nodeId) {
      setSelectedNode(prev => prev ? { ...prev, data: { ...prev.data, ...data } } : null);
    }
  };

  // ── Execute a single node ──
  // Fetches output from node_execution_data table (set in backend/pgAdmin)
  // Falls back to node's simulatedResponse field if no DB data
  const executeNode = async (nodeId: string) => {
    const node = nodes.find(n => n.id === nodeId);
    if (!node) return;

    // Set running status
    setNodes(nds => nds.map(n => n.id === nodeId ? { ...n, data: { ...n.data, _status: 'running' } } : n));

    try {
      // Try to fetch execution data from DB
      let output: Record<string, unknown> = {};
      let statusCode = 200;
      let delayMs = 500;

      const dbData = executionDataList.find((ed: NodeExecutionData) => ed.node_id === nodeId);
      if (dbData && dbData.output_data && Object.keys(dbData.output_data).length > 0) {
        output = dbData.output_data;
        statusCode = dbData.status_code || 200;
        delayMs = dbData.delay_ms || 500;
      } else {
        // Fallback: try to fetch fresh from API
        try {
          const freshData = await nodeExecutionApi.get(apiId!, nodeId);
          if (freshData && freshData.output_data && Object.keys(freshData.output_data).length > 0) {
            output = freshData.output_data;
            statusCode = freshData.status_code || 200;
            delayMs = freshData.delay_ms || 500;
          }
        } catch {
          // No DB data — fall back to node's simulatedResponse
          const nd = node.data as Record<string, unknown>;
          if (nd.simulatedResponse) {
            try { output = JSON.parse(nd.simulatedResponse as string); } catch { output = { raw: nd.simulatedResponse }; }
          }
          if (nd.responseBody) {
            try { output = JSON.parse(nd.responseBody as string); } catch { output = { raw: nd.responseBody }; }
          }
          statusCode = (nd.statusCode as number) || 200;
          delayMs = (nd.delay as number) || 500;
        }
      }

      // Simulate delay
      await new Promise(r => setTimeout(r, delayMs));

      // Store output
      setNodeOutputs(prev => ({ ...prev, [nodeId]: output }));

      // Set success/error status
      const status = statusCode >= 200 && statusCode < 400 ? 'success' : 'error';
      setNodes(nds => nds.map(n => n.id === nodeId ? { ...n, data: { ...n.data, _status: status } } : n));

      // Clear status after 3s
      setTimeout(() => {
        setNodes(nds => nds.map(n => n.id === nodeId ? { ...n, data: { ...n.data, _status: undefined } } : n));
      }, 3000);

      // Refresh execution data cache
      queryClient.invalidateQueries({ queryKey: ['node-executions', apiId] });

    } catch {
      setNodes(nds => nds.map(n => n.id === nodeId ? { ...n, data: { ...n.data, _status: 'error' } } : n));
      setTimeout(() => {
        setNodes(nds => nds.map(n => n.id === nodeId ? { ...n, data: { ...n.data, _status: undefined } } : n));
      }, 3000);
    }
  };

  // ── Run full simulation (all nodes in order) ──
  const runSimulation = async () => {
    setSimulationRunning(true);
    setNodeOutputs({});

    // Refresh execution data from DB
    await queryClient.invalidateQueries({ queryKey: ['node-executions', apiId] });

    const sorted = topoSort(nodes, edges);
    for (const node of sorted) {
      await executeNode(node.id);
      // Small gap between nodes
      await new Promise(r => setTimeout(r, 200));
    }
    setSimulationRunning(false);
  };

  // ── Get input data for a node (from predecessor outputs) ──
  const getInputForNode = (nodeId: string): Record<string, unknown> | null => {
    const incomingEdge = edges.find(e => e.target === nodeId);
    if (!incomingEdge) return null;
    if (nodeOutputs[incomingEdge.source]) return nodeOutputs[incomingEdge.source];
    const sourceNode = nodes.find(n => n.id === incomingEdge.source);
    if (!sourceNode) return null;
    const srcData = sourceNode.data as Record<string, unknown>;
    return { method: srcData.method, url: srcData.url, label: srcData.label };
  };

  // ── Get ancestor outputs for expression drag-drop ──
  const getAncestorsForNode = (nodeId: string) => {
    return getAncestorOutputs(nodeId, nodes, edges, nodeOutputs);
  };

  const paletteItems = [
    { type: 'httpRequest', label: 'HTTP Request', icon: Send, color: '#f97316' },
  ];

  return (
    <div style={{ height: '100vh', width: '100vw', display: 'flex', flexDirection: 'column', backgroundColor: '#f8f9fb' }}>

      {/* Top toolbar */}
      <div style={{
        height: 52, backgroundColor: '#ffffff', borderBottom: '1px solid #e8ecf1',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '0 16px', flexShrink: 0, zIndex: 10,
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <button
            onClick={() => navigate(`/service-management/${vendorId}/apis/${apiId}`)}
            style={{
              display: 'flex', alignItems: 'center', gap: 6,
              fontSize: 13, color: '#6b7280', background: 'none', border: 'none', cursor: 'pointer',
            }}
          >
            <ArrowLeft size={16} /> Back
          </button>
          <div style={{ width: 1, height: 24, backgroundColor: '#e8ecf1' }} />
          <span style={{ fontSize: 14, fontWeight: 600, color: '#1a2332' }}>
            {api?.api_name || 'Service Flow'}
          </span>
          <span style={{
            fontSize: 10, fontWeight: 600, color: '#6b7280',
            backgroundColor: '#f1f5f9', padding: '3px 10px', borderRadius: 4,
          }}>
            Draft
          </span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <button
            onClick={runSimulation}
            disabled={simulationRunning}
            style={{
              display: 'flex', alignItems: 'center', gap: 6,
              padding: '7px 16px', fontSize: 12, fontWeight: 600,
              backgroundColor: '#22c55e', color: '#fff',
              border: 'none', borderRadius: 8, cursor: 'pointer',
              opacity: simulationRunning ? 0.6 : 1,
            }}
          >
            <Play size={13} /> {simulationRunning ? 'Running...' : 'Run Simulation'}
          </button>
          <button
            onClick={() => saveMutation.mutate()}
            style={{
              display: 'flex', alignItems: 'center', gap: 6,
              padding: '7px 16px', fontSize: 12, fontWeight: 600,
              backgroundColor: '#3b5998', color: '#fff',
              border: 'none', borderRadius: 8, cursor: 'pointer',
            }}
          >
            <Save size={13} /> Save
          </button>
        </div>
      </div>

      {/* Canvas area */}
      <div style={{ flex: 1, position: 'relative' }}>
        <ReactFlow
          nodes={nodes}
          edges={edges}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          onConnect={onConnect}
          onNodeDoubleClick={onNodeDoubleClick}
          onNodeClick={onNodeClick}
          onPaneClick={onPaneClick}
          nodeTypes={nodeTypes}
          edgeTypes={edgeTypes}
          defaultEdgeOptions={defaultEdgeOptions}
          fitView
          style={{ backgroundColor: '#f8f9fb' }}
        >
          <Background gap={24} size={1} color="#dfe4ea" />
          <Controls style={{ backgroundColor: '#ffffff', borderColor: '#e8ecf1', borderRadius: 8 }} />
          <MiniMap
            style={{ backgroundColor: '#ffffff', borderColor: '#e8ecf1' }}
            maskColor="rgba(248,249,251,0.8)"
            nodeColor={(n) => {
              if (n.type === 'webhook') return '#7c3aed';
              if (n.type === 'httpRequest') return '#f97316';
              if (n.type === 'respond') return '#22c55e';
              return '#9ca3af';
            }}
          />

          {/* Node palette */}
          <Panel position="top-left">
            <div style={{
              backgroundColor: '#ffffff', borderRadius: 12,
              border: '1px solid #e8ecf1', padding: 12,
              boxShadow: '0 4px 16px rgba(0,0,0,0.06)',
              minWidth: 160,
            }}>
              <div style={{
                fontSize: 10, fontWeight: 700, color: '#9ca3af',
                textTransform: 'uppercase', letterSpacing: 1,
                marginBottom: 10, paddingLeft: 4,
              }}>
                Add Node
              </div>
              {paletteItems.map(item => (
                <button
                  key={item.type}
                  onClick={() => addNode(item.type)}
                  style={{
                    display: 'flex', alignItems: 'center', gap: 10,
                    width: '100%', padding: '8px 10px', fontSize: 12,
                    fontWeight: 500, color: '#374151',
                    backgroundColor: 'transparent', border: 'none',
                    borderRadius: 8, cursor: 'pointer', textAlign: 'left',
                    transition: 'background-color 0.15s',
                  }}
                  onMouseEnter={e => (e.currentTarget.style.backgroundColor = '#f1f5f9')}
                  onMouseLeave={e => (e.currentTarget.style.backgroundColor = 'transparent')}
                >
                  <div style={{
                    width: 28, height: 28, borderRadius: 8,
                    backgroundColor: '#f8f9fb', border: `1px solid ${item.color}40`,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                  }}>
                    <item.icon size={14} color={item.color} />
                  </div>
                  {item.label}
                </button>
              ))}
            </div>
          </Panel>
        </ReactFlow>

        {/* Node config panels */}
        {selectedNode && selectedNode.type === 'webhook' && (
          <WebhookConfigPanel
            nodeLabel={(selectedNode.data as Record<string, unknown>).label as string}
            data={selectedNode.data as Record<string, unknown>}
            onUpdate={(data) => updateNodeData(selectedNode.id, data)}
            onClose={() => setSelectedNode(null)}
          />
        )}
        {selectedNode && selectedNode.type === 'httpRequest' && (
          <HttpRequestConfigPanel
            node={selectedNode}
            inputData={getInputForNode(selectedNode.id)}
            outputData={nodeOutputs[selectedNode.id] || null}
            ancestorOutputs={getAncestorsForNode(selectedNode.id)}
            onUpdate={(data) => updateNodeData(selectedNode.id, data)}
            onExecute={() => executeNode(selectedNode.id)}
            onClose={() => setSelectedNode(null)}
          />
        )}
        {selectedNode && selectedNode.type !== 'webhook' && selectedNode.type !== 'httpRequest' && (
          <NodeConfigPanel
            node={selectedNode}
            inputData={getInputForNode(selectedNode.id)}
            outputData={nodeOutputs[selectedNode.id] || null}
            ancestorOutputs={getAncestorsForNode(selectedNode.id)}
            onUpdate={(data) => updateNodeData(selectedNode.id, data)}
            onExecute={() => executeNode(selectedNode.id)}
            onClose={() => setSelectedNode(null)}
          />
        )}
      </div>
    </div>
  );
}
