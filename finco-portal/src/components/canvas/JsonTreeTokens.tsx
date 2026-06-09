import { useState } from 'react';
import { ChevronDown, ChevronRight, GripVertical } from 'lucide-react';

/* ─── Types ─── */
interface JsonTreeProps {
  nodeLabel: string;
  data: unknown;
  basePath?: string;
  depth?: number;
}

/* ─── Type badge colors ─── */
const TYPE_COLORS: Record<string, { bg: string; text: string; label: string }> = {
  string: { bg: '#dbeafe', text: '#1e40af', label: 'T' },
  number: { bg: '#fef3c7', text: '#92400e', label: '#' },
  boolean: { bg: '#ede9fe', text: '#6d28d9', label: 'B' },
  object: { bg: '#e0e7ff', text: '#4338ca', label: '{}' },
  array: { bg: '#fce7f3', text: '#be185d', label: '[]' },
};

function getTypeBadge(val: unknown) {
  if (val === null || val === undefined) return { bg: '#f3f4f6', text: '#6b7280', label: 'N' };
  if (Array.isArray(val)) return TYPE_COLORS.array;
  return TYPE_COLORS[typeof val] || { bg: '#f3f4f6', text: '#6b7280', label: '?' };
}

function formatValue(val: unknown): string {
  if (val === null) return 'null';
  if (val === undefined) return 'undefined';
  if (typeof val === 'string') return val.length > 40 ? val.slice(0, 40) + '…' : val;
  if (typeof val === 'boolean') return val ? 'true' : 'false';
  if (typeof val === 'number') return String(val);
  if (Array.isArray(val)) return `${val.length} item${val.length !== 1 ? 's' : ''}`;
  if (typeof val === 'object') return `${Object.keys(val).length} key${Object.keys(val).length !== 1 ? 's' : ''}`;
  return String(val);
}

function isExpandable(val: unknown): boolean {
  if (val === null || val === undefined) return false;
  if (Array.isArray(val)) return val.length > 0;
  if (typeof val === 'object') return Object.keys(val as object).length > 0;
  return false;
}

/* ─── Draggable token for a single key ─── */
function DraggableKey({ keyName, expression, value }: { keyName: string; expression: string; value: unknown }) {
  const badge = getTypeBadge(value);
  const expandable = isExpandable(value);

  return (
    <span
      draggable
      onDragStart={e => {
        e.dataTransfer.setData('text/plain', expression);
        e.dataTransfer.effectAllowed = 'copy';
        e.stopPropagation();
      }}
      style={{
        display: 'inline-flex', alignItems: 'center', gap: 5,
        padding: '2px 0', cursor: 'grab', userSelect: 'none',
      }}
      title={`Drag: ${expression}`}
    >
      <GripVertical size={9} color="#d1d5db" style={{ flexShrink: 0 }} />
      <span style={{
        display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
        width: 16, height: 16, borderRadius: 3, fontSize: 8, fontWeight: 700,
        backgroundColor: badge.bg, color: badge.text, flexShrink: 0,
      }}>
        {badge.label}
      </span>
      <span style={{ fontSize: 12, fontWeight: 500, color: '#1a2332', fontFamily: 'monospace' }}>
        {keyName}
      </span>
      {!expandable && (
        <span style={{ fontSize: 11, color: '#9ca3af', marginLeft: 4, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: 120 }}>
          {formatValue(value)}
        </span>
      )}
    </span>
  );
}

/* ─── Recursive tree node ─── */
function TreeNode({ keyName, value, nodeLabel, path, depth }: {
  keyName: string;
  value: unknown;
  nodeLabel: string;
  path: string;
  depth: number;
}) {
  const [expanded, setExpanded] = useState(depth < 2);
  const expandable = isExpandable(value);
  const expression = `{{ $node["${nodeLabel}"].data.${path} }}`;

  const children = expandable
    ? Array.isArray(value)
      ? (value as unknown[]).map((item, i) => ({ key: String(i), value: item }))
      : Object.entries(value as Record<string, unknown>).map(([k, v]) => ({ key: k, value: v }))
    : [];

  return (
    <div style={{ paddingLeft: depth > 0 ? 16 : 0 }}>
      <div
        style={{
          display: 'flex', alignItems: 'center', gap: 2,
          padding: '3px 0', borderRadius: 4,
          transition: 'background-color 0.1s',
        }}
        onMouseEnter={e => (e.currentTarget.style.backgroundColor = '#f8f9fb')}
        onMouseLeave={e => (e.currentTarget.style.backgroundColor = 'transparent')}
      >
        {/* Expand/collapse toggle */}
        {expandable ? (
          <button
            onClick={() => setExpanded(!expanded)}
            style={{
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              width: 16, height: 16, padding: 0,
              background: 'none', border: 'none', cursor: 'pointer',
              color: '#9ca3af', flexShrink: 0,
            }}
          >
            {expanded ? <ChevronDown size={12} /> : <ChevronRight size={12} />}
          </button>
        ) : (
          <div style={{ width: 16, flexShrink: 0 }} />
        )}

        <DraggableKey keyName={keyName} expression={expression} value={value} />

        {expandable && !expanded && (
          <span style={{ fontSize: 10, color: '#9ca3af', marginLeft: 4 }}>
            {formatValue(value)}
          </span>
        )}
      </div>

      {/* Children */}
      {expandable && expanded && (
        <div>
          {children.map(child => (
            <TreeNode
              key={child.key}
              keyName={child.key}
              value={child.value}
              nodeLabel={nodeLabel}
              path={`${path}.${child.key}`}
              depth={depth + 1}
            />
          ))}
        </div>
      )}
    </div>
  );
}

/* ─── Main export: renders a full tree for one ancestor node ─── */
export default function JsonTreeTokens({ nodeLabel, data, basePath, depth = 0 }: JsonTreeProps) {
  if (data === null || data === undefined) return null;
  if (typeof data !== 'object') return null;

  const entries = Array.isArray(data)
    ? data.map((item, i) => ({ key: String(i), value: item }))
    : Object.entries(data as Record<string, unknown>).map(([k, v]) => ({ key: k, value: v }));

  return (
    <div>
      {entries.map(entry => (
        <TreeNode
          key={entry.key}
          keyName={entry.key}
          value={entry.value}
          nodeLabel={nodeLabel}
          path={basePath ? `${basePath}.${entry.key}` : entry.key}
          depth={depth}
        />
      ))}
    </div>
  );
}
