import { memo, useCallback, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Background,
  BackgroundVariant,
  Controls,
  Handle,
  MarkerType,
  Position,
  ReactFlow,
  type Edge,
  type Node,
  type NodeProps,
  type NodeTypes,
} from '@xyflow/react';
import { ArrowRight, CircleAlert, Flame, Network, RotateCcw, Waves, Zap } from 'lucide-react';
import { useAppStore } from '../../store/AppStore';
import { GRAPH_EDGES, GRAPH_NODES } from '../../lib/data';
import {
  affectedOperationLabels,
  computeGraph,
  downstreamOf,
  totalAvailableOps,
  type NodeState,
} from '../../lib/engine';
import { DashNote, PageHeader, Panel, PanelHead, dashBtn } from './ui';
import { SimBadge } from '../ui/Primitives';

type MapData = {
  label: string;
  sub: string;
  kind: string;
  note: string;
  essential: boolean;
  state: NodeState;
  simulated: boolean;
  selected: boolean;
  dim: boolean;
};

type MapFlowNode = Node<MapData, 'map'>;

const KIND_ICON: Record<string, string> = {
  operation: 'OPERATION',
  equipment: 'EQUIPMENT',
  resource: 'RESOURCE',
  inventory: 'INVENTORY',
  supplier: 'SUPPLIER',
  logistics: 'LOGISTICS',
};

const STATE_DOT: Record<NodeState, string> = {
  ok: 'bg-[#5F8A54]',
  risk: 'bg-[#D9952F]',
  down: 'bg-coral',
};

const STATE_LABEL: Record<NodeState, string> = {
  ok: 'Operational',
  risk: 'At risk',
  down: 'Unavailable',
};

const MapNode = memo(function MapNode({ data }: NodeProps<MapFlowNode>) {
  const state = data.state;
  const shell =
    state === 'ok'
      ? 'border-[#6F8F5E]/50 bg-[#EEF3E8]'
      : state === 'risk'
        ? 'border-[#E5A044]/60 bg-[#F7ECD6]'
        : 'border-coral/60 bg-[#F7E3DE]';
  const dot =
    state === 'ok'
      ? 'bg-[#5F8A54]'
      : state === 'risk'
        ? 'bg-[#D9952F]'
        : 'bg-coral';
  return (
    <div
      className={`relative w-[178px] rounded-xl border px-3 py-2.5 shadow-[0_6px_18px_-10px_rgba(27,29,25,0.35)] backdrop-blur-sm transition-all duration-300 ${shell} ${
        data.dim ? 'opacity-35' : 'opacity-100'
      } ${data.selected ? 'ring-2 ring-champagne ring-offset-2 ring-offset-[#EDE8DC]' : ''}`}
    >
      <Handle type="target" position={Position.Left} />
      <Handle type="source" position={Position.Right} />
      <div className="flex items-center justify-between gap-2">
        <span className="font-mono text-[8px] uppercase tracking-[0.16em] text-ink/45">{KIND_ICON[data.kind] ?? data.kind}</span>
        <span className={`h-2 w-2 shrink-0 rounded-full ${dot}`} />
      </div>
      <p className="mt-1 text-[13px] font-semibold leading-tight text-ink">{data.label}</p>
      <p className="mt-0.5 truncate text-[10px] text-ink/55">{data.sub}</p>
      <div className="mt-1.5 flex items-center gap-1.5">
        {data.essential && (
          <span className="rounded-full border border-ink/15 bg-white/60 px-1.5 py-0.5 font-mono text-[8px] uppercase tracking-[0.12em] text-ink/60">Essential</span>
        )}
        {data.simulated && (
          <span className="rounded-full border border-coral/40 bg-coral/15 px-1.5 py-0.5 font-mono text-[8px] uppercase tracking-[0.12em] text-[#A2382E]">Simulated failure</span>
        )}
      </div>
    </div>
  );
});

const nodeTypes: NodeTypes = { map: MapNode };

export default function DependencyMapper() {
  const { events, activeEvents, toggleEvent } = useAppStore();
  const [selectedId, setSelectedId] = useState<string | null>('cooking');
  const [simulated, setSimulated] = useState<string[]>([]);

  const graph = useMemo(() => computeGraph(events, simulated), [events, simulated]);
  const ops = totalAvailableOps(graph);
  const downCount = GRAPH_NODES.filter((n) => graph[n.id]?.state === 'down').length;

  const related = useMemo(() => {
    if (!selectedId) return null;
    const set = downstreamOf(selectedId);
    set.add(selectedId);
    return set;
  }, [selectedId]);

  const nodes: MapFlowNode[] = useMemo(
    () =>
      GRAPH_NODES.map((n) => ({
        id: n.id,
        type: 'map' as const,
        position: n.position,
        draggable: false,
        selectable: false,
        data: {
          label: n.data.label,
          sub: n.data.sub,
          kind: n.data.kind,
          note: n.data.note,
          essential: !!n.data.essential,
          state: graph[n.id]?.state ?? n.data.base,
          simulated: !!graph[n.id]?.simulated,
          selected: n.id === selectedId,
          dim: related ? !related.has(n.id) : false,
        },
      })),
    [graph, selectedId, related],
  );

  const edges: Edge[] = useMemo(
    () =>
      GRAPH_EDGES.map((e) => {
        const targetDown = graph[e.target]?.state === 'down';
        const onPath = related ? related.has(e.source) && related.has(e.target) : false;
        const color = targetDown ? '#D76A58' : onPath ? '#B87954' : '#9AA394';
        return {
          id: e.id,
          source: e.source,
          target: e.target,
          type: 'smoothstep',
          animated: targetDown && !!e.critical,
          style: {
            stroke: color,
            strokeWidth: e.critical ? 1.9 : 1.2,
            opacity: related && !onPath ? 0.22 : 0.9,
          },
          markerEnd: { type: MarkerType.ArrowClosed, color, width: 14, height: 14 },
        };
      }),
    [graph, related],
  );

  const selected = useMemo(() => {
    if (!selectedId) return null;
    const def = GRAPH_NODES.find((n) => n.id === selectedId);
    if (!def) return null;
    return { def, visual: graph[selectedId] };
  }, [selectedId, graph]);

  const impactOps = useMemo(() => {
    if (!selectedId) return [];
    const list = simulated.includes(selectedId) ? simulated : [...simulated, selectedId];
    return affectedOperationLabels(list, events);
  }, [selectedId, simulated, events]);

  const eventDriven = selected?.def.data.eventKey ? !!events[selected.def.data.eventKey] : false;
  const isSim = selectedId ? simulated.includes(selectedId) : false;

  const simulate = useCallback((id: string) => {
    setSimulated((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));
  }, []);

  const onNodeClick = useCallback((_: React.MouseEvent, node: Node) => setSelectedId(node.id), []);

  const simEventChips = useMemo(() => {
    const ev = activeEvents.map((k) => {
      const def = { partnerDown: 'Partner restaurant unavailable', supplierDown: 'Alternative supplier unavailable', tempLocationDown: 'Temporary location inaccessible', transportDown: 'Transport disrupted', equipmentFail: 'Rented oven failed' }[k];
      return { id: `ev-${k}`, label: def, onRemove: () => toggleEvent(k) };
    });
    const sim = simulated.map((id) => {
      const def = GRAPH_NODES.find((n) => n.id === id);
      return { id: `sim-${id}`, label: `${def?.data.label ?? id} (simulated)`, onRemove: () => simulate(id) };
    });
    return [...ev, ...sim];
  }, [activeEvents, simulated, toggleEvent, simulate]);

  return (
    <div>
      <PageHeader
        eyebrow="Module 02 · Dependency Mapper"
        title="See what one failed resource takes down with it."
        desc="Eighteen linked nodes cover operations, equipment, suppliers, stock and transport. Click any node to trace what depends on it, then simulate its failure to see every operation that stops."
        right={
          <>
            <SimBadge dark />
            <span className="rounded-full border border-ink/12 bg-white/50 px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.16em] text-ink/60">
              {ops.up} of {ops.total} operations available
            </span>
          </>
        }
      />

      <div className="mb-4 flex flex-wrap items-center gap-2.5">
        <div className="flex flex-wrap items-center gap-3 rounded-xl border border-ink/10 bg-white/55 px-4 py-2.5 text-xs">
          {(['ok', 'risk', 'down'] as NodeState[]).map((s) => (
            <span key={s} className="inline-flex items-center gap-1.5 text-ink/65">
              <span className={`h-2 w-2 rounded-full ${STATE_DOT[s]}`} />
              {STATE_LABEL[s]}
            </span>
          ))}
        </div>
        <span className="rounded-full border border-coral/35 bg-coral/10 px-3 py-1.5 text-xs text-[#A2382E]">
          {downCount} of {GRAPH_NODES.length} nodes unavailable
        </span>
        {simulated.length > 0 && (
          <button type="button" className={dashBtn.ghost} onClick={() => setSimulated([])}>
            <RotateCcw size={13} /> Clear simulated failures
          </button>
        )}
        <Link to="/app/stress" className={`${dashBtn.primary} ml-auto`}>
          <Zap size={14} /> Stress test the plan
        </Link>
      </div>

      {simEventChips.length > 0 && (
        <div className="mb-4 flex flex-wrap items-center gap-2">
          <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-ink/50">Active constraints</span>
          {simEventChips.map((c) => (
            <span key={c.id} className="inline-flex items-center gap-2 rounded-full border border-coral/40 bg-coral/10 px-3 py-1 text-[11px] font-medium text-[#A2382E]">
              {c.label}
              <button type="button" onClick={c.onRemove} aria-label={`Remove ${c.label}`} className="transition hover:text-ink">
                ×
              </button>
            </span>
          ))}
        </div>
      )}

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_360px]">
        <Panel className="overflow-hidden">
          <PanelHead
            title="Crisis dependency map"
            eyebrow="Click a node · drag the canvas · scroll to zoom"
            action={
              <span className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-copper">
                <Network size={12} /> 18 nodes · 20 links
              </span>
            }
          />
          <div className="h-[560px] w-full bg-[radial-gradient(circle_at_30%_20%,rgba(200,174,120,0.16),transparent_55%),radial-gradient(circle_at_80%_80%,rgba(53,75,57,0.14),transparent_50%)] sm:h-[640px]">
            <ReactFlow
              nodes={nodes}
              edges={edges}
              nodeTypes={nodeTypes}
              onNodeClick={onNodeClick}
              onPaneClick={() => setSelectedId(null)}
              fitView
              fitViewOptions={{ padding: 0.16 }}
              minZoom={0.3}
              maxZoom={1.5}
              nodesDraggable={false}
              nodesConnectable={false}
              elementsSelectable={false}
              panOnScroll
              proOptions={{ hideAttribution: true }}
            >
              <Background variant={BackgroundVariant.Dots} gap={22} size={1.2} color="rgba(27,29,25,0.18)" />
              <Controls showInteractive={false} position="bottom-right" />
            </ReactFlow>
          </div>
        </Panel>

        <aside className="min-w-0 space-y-5 xl:sticky xl:top-20 xl:self-start">
          <Panel dark>
            <PanelHead dark title="What happens if this fails?" eyebrow="Failure analysis" />
            <div className="p-5">
              {selected ? (
                <>
                  <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-champagne/80">{KIND_ICON[selected.def.data.kind]}</p>
                  <h3 className="mt-1.5 text-xl font-medium leading-tight text-ivory">{selected.def.data.label}</h3>
                  <div className="mt-2.5 flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.05] px-2.5 py-1 text-[11px] text-ivory/75">
                      <span className={`h-1.5 w-1.5 rounded-full ${STATE_DOT[selected.visual?.state ?? 'ok']}`} />
                      {STATE_LABEL[selected.visual?.state ?? 'ok']}
                      {selected.visual?.simulated && ' · simulated'}
                    </span>
                    {selected.def.data.essential && (
                      <span className="rounded-full border border-champagne/40 bg-champagne/10 px-2.5 py-1 text-[11px] text-champagne">Essential node</span>
                    )}
                  </div>
                  <p className="mt-3 text-sm leading-relaxed text-ivory/65">{selected.def.data.note}</p>

                  <div className="mt-5 rounded-xl border border-white/10 bg-white/[0.04] p-3.5">
                    <p className="font-mono text-[9px] uppercase tracking-[0.16em] text-champagne/80">Operations that stop</p>
                    {impactOps.length ? (
                      <ul className="mt-2 space-y-1.5">
                        {impactOps.map((o) => (
                          <li key={o} className="flex items-center gap-2 text-xs text-ivory/80">
                            <CircleAlert size={12} className="shrink-0 text-[#F09A8A]" /> {o}
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="mt-2 text-xs leading-relaxed text-ivory/60">
                        No critical operation stops right now. This node is already unavailable or its impact is absorbed elsewhere.
                      </p>
                    )}
                    {selected.def.data.kind !== 'operation' && impactOps.length > 0 && (
                      <p className="mt-2.5 text-[11px] leading-relaxed text-ivory/45">
                        Restart needs: a working replacement, a re-link on the map, or an alternative from the Resource Substitution module.
                      </p>
                    )}
                  </div>

                  {eventDriven && (
                    <p className="mt-3 rounded-lg border border-coral/40 bg-coral/10 px-3 py-2 text-[11px] leading-relaxed text-[#F09A8A]">
                      A stress-test constraint holds this node down. Remove the constraint to bring it back.
                    </p>
                  )}

                  <div className="mt-4 flex flex-col gap-2">
                    {selected.def.data.kind !== 'operation' && (
                      <button
                        type="button"
                        onClick={() => simulate(selected.def.id)}
                        className="inline-flex items-center justify-center gap-2 rounded-full bg-champagne px-4 py-2.5 text-[13px] font-semibold text-obsidian transition hover:bg-[#D8C08C] active:scale-[0.97]"
                      >
                        {isSim ? <RotateCcw size={14} /> : <Flame size={14} />}
                        {isSim ? 'Restore this resource' : 'Simulate failure here'}
                      </button>
                    )}
                    <Link
                      to="/app/substitution"
                      className="inline-flex items-center justify-center gap-2 rounded-full border border-white/15 px-4 py-2.5 text-[13px] font-medium text-ivory/85 transition hover:border-champagne/50 hover:text-champagne"
                    >
                      Find a substitute <ArrowRight size={14} />
                    </Link>
                  </div>
                </>
              ) : (
                <div className="flex items-start gap-3">
                  <span className="mt-0.5 grid h-9 w-9 shrink-0 place-items-center rounded-full border border-champagne/40 bg-champagne/10 text-champagne">
                    <Waves size={16} />
                  </span>
                  <div>
                    <p className="text-sm font-medium text-ivory">Select a node on the map</p>
                    <p className="mt-1.5 text-xs leading-relaxed text-ivory/55">
                      Every node shows its state, its note and the operations that depend on it.
                    </p>
                  </div>
                </div>
              )}
            </div>
          </Panel>

          <Panel>
            <PanelHead title="How the simulation works" eyebrow="Rules, not guesses" />
            <div className="space-y-2.5 p-5 text-xs leading-relaxed text-ink/65">
              <p>A simulated failure marks the chosen node and every node downstream of it as unavailable. Nothing is guessed: the map below is the same rule the strategy engine uses.</p>
              <p className="flex items-start gap-2 rounded-lg border border-ink/10 bg-white/50 px-3 py-2.5">
                <CircleAlert size={14} className="mt-0.5 shrink-0 text-copper" />
                Dependency arrows point from the operation to the resource it needs. Red arrows mark broken critical links.
              </p>
            </div>
          </Panel>
        </aside>
      </div>

      <DashNote />
    </div>
  );
}
