import { onActivate, s } from '../lib/dom';
import { STAGE_LABEL, ZONE_LABEL, type CompanyModel } from '../model';
import type { Selection } from '../state';
import type { FlowStep, SystemNode, ZoneId } from '../types';

const VIEW = { width: 928, height: 440 } as const;
const NODE = { width: 140, height: 56 } as const;

const ZONE_COLUMNS: Record<ZoneId, { readonly x: number; readonly width: number }> = {
  external: { x: 0, width: 180 },
  dmz: { x: 196, width: 180 },
  internal: { x: 392, width: 320 },
  partner: { x: 728, width: 200 },
};

type Side = 'left' | 'right' | 'top' | 'bottom';
interface Point {
  readonly x: number;
  readonly y: number;
}
interface Route {
  readonly d: string;
  readonly badge: Point;
}

function sidesBetween(a: Point, b: Point): readonly [Side, Side] {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  if (Math.abs(dx) > NODE.width / 2 + 8) return dx > 0 ? ['right', 'left'] : ['left', 'right'];
  return dy > 0 ? ['bottom', 'top'] : ['top', 'bottom'];
}

function computePorts(model: CompanyModel): Map<string, { point: Point; side: Side }> {
  interface PortRequest {
    readonly key: string;
    readonly node: SystemNode<string>;
    readonly side: Side;
    readonly sortKey: number;
    readonly order: number;
  }
  const groups = new Map<string, PortRequest[]>();
  model.flows.forEach((flow, order) => {
    const from = model.node(flow.from);
    const to = model.node(flow.to);
    const [fromSide, toSide] = sidesBetween(from.at, to.at);
    const push = (node: SystemNode<string>, other: SystemNode<string>, side: Side, end: 'from' | 'to') => {
      const horizontalSide = side === 'left' || side === 'right';
      const request: PortRequest = {
        key: `${flow.id}:${end}`,
        node,
        side,
        sortKey: horizontalSide ? other.at.y : other.at.x,
        order,
      };
      const groupKey = `${node.id}:${side}`;
      groups.set(groupKey, [...(groups.get(groupKey) ?? []), request]);
    };
    push(from, to, fromSide, 'from');
    push(to, from, toSide, 'to');
  });

  const ports = new Map<string, { point: Point; side: Side }>();
  for (const requests of groups.values()) {
    requests.sort((a, b) => a.sortKey - b.sortKey || a.order - b.order);
    const n = requests.length;
    requests.forEach((req, i) => {
      const horizontalSide = req.side === 'left' || req.side === 'right';
      const length = horizontalSide ? NODE.height : NODE.width;
      const gap = Math.min(horizontalSide ? 24 : 32, (length - 8) / n);
      const offset = (i - (n - 1) / 2) * gap;
      const { x, y } = req.node.at;
      const point: Point =
        req.side === 'right'
          ? { x: x + NODE.width / 2, y: y + offset }
          : req.side === 'left'
            ? { x: x - NODE.width / 2, y: y + offset }
            : req.side === 'top'
              ? { x: x + offset, y: y - NODE.height / 2 }
              : { x: x + offset, y: y + NODE.height / 2 };
      ports.set(req.key, { point, side: req.side });
    });
  }
  return ports;
}

function routeBetween(a: Point, b: Point, horizontal: boolean): Route {
  if (horizontal) {
    if (Math.abs(a.y - b.y) < 0.5) {
      return { d: `M${a.x},${a.y} H${b.x}`, badge: { x: (a.x + b.x) / 2, y: a.y } };
    }
    const midX = (a.x + b.x) / 2;
    return { d: `M${a.x},${a.y} H${midX} V${b.y} H${b.x}`, badge: { x: (midX + b.x) / 2, y: b.y } };
  }
  if (Math.abs(a.x - b.x) < 0.5) {
    return { d: `M${a.x},${a.y} V${b.y}`, badge: { x: a.x, y: (a.y + b.y) / 2 } };
  }
  const midY = (a.y + b.y) / 2;
  return { d: `M${a.x},${a.y} V${midY} H${b.x} V${b.y}`, badge: { x: b.x, y: (midY + b.y) / 2 } };
}

export interface Diagram {
  readonly element: SVGSVGElement;
  update(selection: Selection): void;
}

export function createDiagram(model: CompanyModel, onSelectStep: (flowId: string) => void): Diagram {
  const ports = computePorts(model);

  const zones = (Object.keys(ZONE_COLUMNS) as ZoneId[]).map((zone) => {
    const col = ZONE_COLUMNS[zone];
    return s(
      'g',
      { class: `zone zone-${zone}` },
      s('rect', { x: col.x, y: 0, width: col.width, height: VIEW.height, rx: 6 }),
      s('text', { class: 'zone-label', x: col.x + 14, y: 26 }, ZONE_LABEL[zone]),
    );
  });

  const flowGroups = new Map<string, SVGGElement>();
  const flows = model.flows.map((flow: FlowStep<string, string>) => {
    const from = ports.get(`${flow.id}:from`);
    const to = ports.get(`${flow.id}:to`);
    if (!from || !to) throw new Error(`연결점을 찾지 못했어요: ${flow.id}`);
    const horizontal = from.side === 'left' || from.side === 'right';
    const route = routeBetween(from.point, to.point, horizontal);
    const step = model.stepNumber(flow);

    const group = s(
      'g',
      {
        class: 'flow',
        'data-flow': flow.id,
        tabindex: 0,
        role: 'button',
        'aria-label': `${step}단계 ${flow.title}: ${model.route(flow)}, ${STAGE_LABEL[flow.stage]}`,
        on: onActivate(() => onSelectStep(flow.id)),
      },
      s('path', { class: 'flow-hl', d: route.d, pathLength: 1 }),
      s('path', { class: 'flow-hit', d: route.d }),
      s('path', { class: 'flow-line', d: route.d, 'marker-end': 'url(#arrow)' }),
      s(
        'g',
        { class: 'flow-badge', transform: `translate(${route.badge.x} ${route.badge.y})` },
        s('circle', { r: 10 }),
        s('text', { 'text-anchor': 'middle', 'dominant-baseline': 'central' }, step),
      ),
    );
    flowGroups.set(flow.id, group);
    return group;
  });

  const nodeGroups = new Map<string, SVGGElement>();
  const nodes = model.company.nodes.map((node) => {
    const x = node.at.x - NODE.width / 2;
    const y = node.at.y - NODE.height / 2;
    const group = s(
      'g',
      { class: 'node', 'data-node': node.id },
      s('rect', { x, y, width: NODE.width, height: NODE.height, rx: 4 }),
      s('text', { class: 'node-label', x: node.at.x, y: node.at.y - 6, 'text-anchor': 'middle' }, node.label),
      s('text', { class: 'node-detail', x: node.at.x, y: node.at.y + 14, 'text-anchor': 'middle' }, node.detail),
    );
    nodeGroups.set(node.id, group);
    return group;
  });

  const svg = s(
    'svg',
    {
      class: 'diagram',
      viewBox: `0 0 ${VIEW.width} ${VIEW.height}`,
      role: 'group',
      'aria-label': `${model.company.name} 개인정보 흐름도`,
    },
    s(
      'defs',
      {},
      s(
        'marker',
        { id: 'arrow', viewBox: '0 0 10 10', refX: 9, refY: 5, markerWidth: 7, markerHeight: 7, orient: 'auto-start-reverse' },
        s('path', { d: 'M0,0 L10,5 L0,10 z' }),
      ),
      s(
        'marker',
        { id: 'arrow-on', viewBox: '0 0 10 10', refX: 9, refY: 5, markerWidth: 6, markerHeight: 6, orient: 'auto-start-reverse' },
        s('path', { d: 'M0,0 L10,5 L0,10 z' }),
      ),
    ),
    zones,
    s('g', { class: 'flows' }, flows),
    s('g', { class: 'nodes' }, nodes),
  );

  return {
    element: svg,
    update(selection) {
      const lit = model.highlightedFlows(selection);
      const active = lit.size > 0;
      const litNodes = new Set<string>();
      for (const flowId of lit) {
        const flow = model.flow(flowId);
        if (flow) litNodes.add(flow.from).add(flow.to);
      }
      for (const [id, group] of flowGroups) {
        group.classList.toggle('is-on', lit.has(id));
        group.classList.toggle('is-dim', active && !lit.has(id));
        group.setAttribute('aria-pressed', String(selection.kind === 'step' && selection.id === id));
      }
      for (const [id, group] of nodeGroups) {
        group.classList.toggle('is-on', litNodes.has(id));
        group.classList.toggle('is-dim', active && !litNodes.has(id));
      }
    },
  };
}
