// src/pages/Graph/components/DependencyGraph.jsx
import { useCallback, useMemo } from 'react'
import ReactFlow, {
  Background,
  Controls,
  MiniMap,
  useNodesState,
  useEdgesState,
  addEdge,
  MarkerType,
} from 'reactflow'
import 'reactflow/dist/style.css'

import { MOCK_GRAPH } from '../../../mock/mockData'
import { cn }         from '../../../lib/cn'

// ─── CUSTOM NODE ──────────────────────────────────────────────
// Har file ek node hai — bugs count ke hisaab se color
function FileNode({ data }) {
  const hasBugs    = data.bugs > 0
  const isCritical = data.bugs >= 2

  return (
    <div className={cn(
      'px-4 py-3 rounded-xl border text-xs font-mono',
      'shadow-card transition-all duration-200',
      'min-w-[140px] text-center',
      isCritical
        ? 'bg-red-500/10 border-red-500/30 text-red-300'
        : hasBugs
        ? 'bg-yellow-500/10 border-yellow-500/30 text-yellow-300'
        : 'bg-surface-800 border-border-dark text-slate-300'
    )}>
      {/* File name */}
      <p className="font-semibold truncate max-w-[160px]">
        {data.label}
      </p>

      {/* Bug count badge */}
      {hasBugs && (
        <span className={cn(
          'inline-flex items-center gap-1 mt-1.5',
          'px-2 py-0.5 rounded-full text-2xs font-medium',
          isCritical
            ? 'bg-red-500/20 text-red-400'
            : 'bg-yellow-500/20 text-yellow-400'
        )}>
          {data.bugs} {data.bugs === 1 ? 'bug' : 'bugs'}
        </span>
      )}
    </div>
  )
}

// Node types register karo
const NODE_TYPES = { fileNode: FileNode }

// ─── EDGE STYLES ─────────────────────────────────────────────
const EDGE_STYLES = {
  import: { stroke: '#6366f1', strokeWidth: 1.5 },
  calls:  { stroke: '#3b82f6', strokeWidth: 1.5 },
  extends:{ stroke: '#22c55e', strokeWidth: 1.5 },
}

// ─── DEPENDENCY GRAPH ─────────────────────────────────────────
export default function DependencyGraph() {
  // Mock data ko React Flow format mein convert karo
  const initialNodes = useMemo(() =>
    MOCK_GRAPH.nodes.map((node) => ({
      ...node,
      type: 'fileNode',
    })),
  [])

  const initialEdges = useMemo(() =>
    MOCK_GRAPH.edges.map((edge) => ({
      ...edge,
      animated: edge.type === 'calls',
      style:    EDGE_STYLES[edge.type] || EDGE_STYLES.import,
      markerEnd: {
        type:  MarkerType.ArrowClosed,
        color: EDGE_STYLES[edge.type]?.stroke || '#6366f1',
      },
      label:     edge.type,
      labelStyle: {
        fontSize:   10,
        fill:       '#64748b',
        fontFamily: 'JetBrains Mono',
      },
      labelBgStyle: {
        fill:        '#0f172a',
        fillOpacity: 0.8,
      },
    })),
  [])

  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes)
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges)

  const onConnect = useCallback(
    (params) => setEdges((eds) => addEdge(params, eds)),
    [setEdges]
  )

  return (
    <div className="w-full h-full rounded-xl overflow-hidden
                    border border-border-dark bg-surface-950">
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        nodeTypes={NODE_TYPES}
        fitView
        fitViewOptions={{ padding: 0.2 }}
        minZoom={0.3}
        maxZoom={2}
        // Dark theme ke liye background
        style={{ background: '#080e1a' }}
      >
        {/* Grid background */}
        <Background
          color="#1e293b"
          gap={24}
          size={1}
        />

        {/* Zoom controls */}
        <Controls
          style={{
            background: '#1e293b',
            border:     '1px solid #0f172a',
            borderRadius: '12px',
          }}
        />

        {/* Mini map */}
        <MiniMap
          nodeColor={(node) => {
            if (node.data?.bugs >= 2) return '#ef4444'
            if (node.data?.bugs > 0)  return '#eab308'
            return '#334155'
          }}
          maskColor="rgba(8, 14, 26, 0.7)"
          style={{
            background:   '#0f172a',
            border:       '1px solid #1e293b',
            borderRadius: '12px',
          }}
        />
      </ReactFlow>
    </div>
  )
}