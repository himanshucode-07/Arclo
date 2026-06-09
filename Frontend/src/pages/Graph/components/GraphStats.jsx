// src/pages/Graph/components/GraphStats.jsx
import { useMemo } from 'react'
import { GitBranch, FileCode, AlertTriangle, Link } from 'lucide-react'
import { MOCK_GRAPH } from '../../../mock/mockData'
import { cn }         from '../../../lib/cn'

export default function GraphStats() {
  const stats = useMemo(() => {
    const nodes = MOCK_GRAPH.nodes
    const edges = MOCK_GRAPH.edges

    // Most connected node — sabse zyada edges
    const connectionCount = {}
    edges.forEach((e) => {
      connectionCount[e.source] = (connectionCount[e.source] || 0) + 1
      connectionCount[e.target] = (connectionCount[e.target] || 0) + 1
    })
    const mostConnected = Object.entries(connectionCount)
      .sort((a, b) => b[1] - a[1])[0]

    // Buggy files
    const buggyFiles = nodes.filter((n) => n.data.bugs > 0).length

    return {
      totalFiles:     nodes.length,
      totalEdges:     edges.length,
      buggyFiles,
      mostConnected:  mostConnected
        ? mostConnected[0].split('/').pop()
        : '—',
    }
  }, [])

  const ITEMS = [
    {
      icon:  FileCode,
      label: 'Total Files',
      value: stats.totalFiles,
      color: 'text-blue-400 bg-blue-500/10',
    },
    {
      icon:  Link,
      label: 'Connections',
      value: stats.totalEdges,
      color: 'text-primary-400 bg-primary-500/10',
    },
    {
      icon:  AlertTriangle,
      label: 'Buggy Files',
      value: stats.buggyFiles,
      color: 'text-yellow-400 bg-yellow-500/10',
    },
    {
      icon:  GitBranch,
      label: 'Most Connected',
      value: stats.mostConnected,
      color: 'text-green-400 bg-green-500/10',
      isText: true,
    },
  ]

  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
      {ITEMS.map((item) => {
        const Icon = item.icon
        return (
          <div
            key={item.label}
            className="bg-surface-900 border border-border-dark
                       rounded-xl p-4 flex items-center gap-3"
          >
            <div className={cn(
              'w-8 h-8 rounded-lg flex items-center justify-center shrink-0',
              item.color
            )}>
              <Icon size={15} />
            </div>
            <div className="min-w-0">
              <p className="text-2xs text-slate-500">{item.label}</p>
              <p className={cn(
                'font-bold text-slate-200',
                item.isText
                  ? 'text-xs font-mono truncate'
                  : 'text-base'
              )}>
                {item.value}
              </p>
            </div>
          </div>
        )
      })}
    </div>
  )
}