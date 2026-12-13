// Extracted ONLY LPU Campus Map geometry, buildings B, road graph N/E, and Dijkstra route(a, b)
// from LPU Touch Campus Map prototype.html (repurposed for 2 A.M. SafeLink).

export const MAP_WIDTH = 735;
export const MAP_HEIGHT = 1536;
export const S1 = 1.25204;
export const S2 = 1.04958;

export const ROAD_NODES = {
  G: [430, 1425],
  a: [472, 1395],
  b: [455, 1335],
  c: [405, 1262],
  d: [350, 1215],
  e: [335, 1150],
  f: [325, 1060],
  g: [315, 975],
  h: [303, 935],
  i: [310, 890],
  j: [322, 830],
  k: [335, 795],
  p1: [125, 660],
  p2: [200, 655],
  p3: [290, 655],
  p4: [360, 670],
  p5: [430, 690],
  p6: [485, 725],
  p7: [525, 750],
  p8: [548, 790],
  p9: [560, 830],
  q1: [380, 915],
  q2: [445, 890],
  q3: [500, 880],
  q4: [560, 880],
  q5: [600, 835],
  n1: [395, 650],
  f1: [395, 600],
  n2: [362, 560],
  n3: [375, 520],
  n4: [400, 480],
  n5: [372, 440],
  n6: [325, 370],
  n6b: [300, 300],
  n7: [275, 230],
  n8: [210, 110],
  n9: [150, 40],
  f2: [455, 565],
  e1: [455, 470],
  e2: [500, 500],
  e3: [535, 560],
  l1: [178, 600],
  l2: [185, 545],
  l3: [160, 480],
  l4: [110, 400],
  l5: [60, 320],
  l6: [20, 238],
  rb: [108, 240],
  r1: [165, 175],
  w1: [350, 1280],
  w2: [310, 1292],
  w3: [335, 1345],
  w4: [345, 1400],
  w5: [390, 1430],
  m1: [380, 1030],
  m2: [400, 1100],
  t1: [345, 1078],
  t2: [405, 1078],
  t3: [465, 1020],
  t4: [462, 960],
  t5: [455, 930],
};

export const ROAD_EDGES =
  'G-a a-b b-c c-d d-e e-f f-g g-h h-i i-j j-k k-p4 p1-p2 p2-p3 p3-p4 p4-p5 p5-p6 p6-p7 p7-p8 p8-p9 h-q1 q1-q2 q2-q3 q3-q4 q4-q5 q5-p9 p5-n1 n1-f1 f1-n2 n2-n3 n3-n4 n4-n5 n5-n6 n6-n6b n6b-n7 n7-n8 n8-n9 f1-f2 n4-e1 e1-e2 e2-e3 p1-l1 l1-l2 l2-l3 l3-l4 l4-l5 l5-l6 l6-rb rb-r1 r1-n8 c-w1 w1-w2 w2-w3 w3-w4 w4-w5 w5-G g-m1 f-m1 e-m2 f-m2 f-t1 t1-t2 t2-t3 t3-t4 t4-t5 t5-q2'
    .split(' ')
    .map((x) => x.split('-'));

export const RAW_BUILDINGS = [
  [2, 'Campus Café', 286, 1318],
  [3, 'Auditorium', 301, 1245],
  [4, 'LIT Engineering', 296, 1192],
  [5, 'LIT Pharmacy', 290, 1384],
  [8, 'Shri Baldev Raj Mittal Hospital', 289, 1166],
  [9, 'Girls Hostel 1', 404, 1141],
  [10, 'Girls Hostel 2', 461, 1096],
  [11, 'Girls Hostel 3', 417, 1062],
  [12, 'Girls Hostel 4', 363, 1108],
  [13, 'LIT Polytechnic', 278, 1062],
  [14, 'Business Block', 276, 989],
  [15, 'Lovely Mall', 363, 1035],
  [16, 'Hotel Mgt', 415, 999],
  [17, 'Mall - II', 361, 942],
  [18, 'Education', 459, 917],
  [19, 'Auditorium', 523, 865],
  [20, 'ILSB', 583, 794],
  [21, 'Girls Hostel 5', 567, 684],
  [22, 'Girls Hostel 6', 546, 709],
  [23, 'Auditorium', 452, 768],
  [24, 'Auditorium', 484, 768],
  [25, 'Engineering', 432, 711],
  [26, 'Engineering', 399, 717],
  [27, 'Engineering', 368, 740],
  [28, 'Engineering', 337, 758],
  [29, 'Engineering', 307, 781],
  [30, 'Chancellor Office', 273, 795],
  [31, 'Administrative Block', 243, 808],
  [32, 'Administrative Block', 230, 768],
  [33, 'Engineering', 208, 740],
  [34, 'Engineering', 183, 703],
  [35, 'Engineering', 276, 722],
  [36, 'Engineering', 246, 685],
  [37, 'Engineering', 295, 685],
  [38, 'Engineering', 343, 693],
  [39, 'STP', 361, 626],
  [40, 'Store', 343, 581],
  [41, 'Staff Residence', 417, 618],
  [42, 'Staff Residence', 473, 584],
  [43, 'Boys Hostel 1', 512, 470],
  [46, 'Boys Hostel 3', 464, 365],
  [47, 'Boys Hostel 4', 412, 292],
  [51, 'Boys Hostel 5', 190, 460],
  [52, 'Boys Hostel 6', 140, 383],
  [53, 'Academic Block 1', 122, 313],
  [54, 'Academic Block 2', 75, 297],
  [55, 'Academic Block 3', 55, 252],
  [101, 'Gurdwara', 218, 505],
  [102, 'Charitable Hospital', 265, 100],
  [103, 'Khel Complex', 600, 430],
];

export const MEDICAL_IDS = [8, 102];
export const BOYS_HOSTEL_IDS = [52, 51, 47, 46, 43];
export const GIRLS_HOSTEL_IDS = [9, 10, 11, 12, 21, 22];
export const LATE_NIGHT_HUB_IDS = [28, 2];

export const OPEN_NIGHT_GATES = [
  {
    id: 'gate',
    nodeKey: 'G',
    shortLabel: 'Main Gate',
    fullName: 'Main Gate · Control Room',
    badge: '24/7 OPEN',
    x: ROAD_NODES.G[0],
    y: ROAD_NODES.G[1],
  },
  {
    id: 'gate1',
    nodeKey: 't3',
    shortLabel: 'Gate 1',
    fullName: 'Gate 1 · Girls Hostel Side',
    badge: '24/7 OPEN',
    x: ROAD_NODES.t3[0],
    y: ROAD_NODES.t3[1],
  },
  {
    id: 'gate2',
    nodeKey: 'n6b',
    shortLabel: 'Gate 2',
    fullName: 'Gate 2 · Boys Hostel East Entrance',
    badge: '24/7 OPEN',
    x: ROAD_NODES.n6b[0],
    y: ROAD_NODES.n6b[1],
  },
];

export const QUICK_PICK_DESTINATIONS = [
  { id: '8', label: 'Hospital' },
  { id: 'gate', label: 'Main Gate' },
  { id: 'gate2', label: 'Gate 2' },
  { id: '2', label: '24/7 Canteen' },
  { id: '28', label: 'Block 28' },
];

export const SAFELINK_TAGS = {
  52: 'BH-6',
  51: 'BH-5',
  47: 'BH-4',
  46: 'BH-3',
  43: 'BH-1',
  9: 'GH-1',
  10: 'GH-2',
  11: 'GH-3',
  12: 'GH-4',
  21: 'GH-5',
  22: 'GH-6',
  8: 'Hospital',
  102: 'Charitable Hospital',
  28: 'Block 28',
  2: '24/7 Canteen',
};

function categorizeBuilding(id) {
  if (MEDICAL_IDS.includes(id)) return 'medical';
  if (BOYS_HOSTEL_IDS.includes(id)) return 'boys_hostel';
  if (GIRLS_HOSTEL_IDS.includes(id)) return 'girls_hostel';
  if (LATE_NIGHT_HUB_IDS.includes(id)) return 'night_hub';
  return 'academic';
}

export const BUILDINGS = {};
RAW_BUILDINGS.forEach(([id, nm, x, y, w = 36, h = 28]) => {
  let bn = null;
  let bd = 1e9;
  for (const k in ROAD_NODES) {
    const d = Math.hypot(ROAD_NODES[k][0] - x, ROAD_NODES[k][1] - y);
    if (d < bd) {
      bd = d;
      bn = k;
    }
  }
  BUILDINGS[String(id)] = {
    id,
    nm,
    x,
    y,
    w,
    h,
    rn: bn,
    category: categorizeBuilding(id),
    shortTag: SAFELINK_TAGS[id] || null,
  };
});

export function toGraphKey(placeId) {
  const key = String(placeId || '52');
  const gate = OPEN_NIGHT_GATES.find((g) => g.id === key);
  if (gate) return gate.nodeKey;
  if (BUILDINGS[key]) return `#${key}`;
  return '#52';
}

export function getPoint(k) {
  if (k && k[0] === '#') {
    const b = BUILDINGS[k.slice(1)];
    return b ? [b.x, b.y] : [ROAD_NODES.G[0], ROAD_NODES.G[1]];
  }
  return ROAD_NODES[k] || [ROAD_NODES.G[0], ROAD_NODES.G[1]];
}

const ADJACENCY = {};
function addEdge(a, b) {
  const pa = getPoint(a);
  const pb = getPoint(b);
  const d = Math.hypot(pa[0] - pb[0], pa[1] - pb[1]);
  if (!ADJACENCY[a]) ADJACENCY[a] = [];
  if (!ADJACENCY[b]) ADJACENCY[b] = [];
  ADJACENCY[a].push([b, d]);
  ADJACENCY[b].push([a, d]);
}

ROAD_EDGES.forEach(([a, b]) => addEdge(a, b));
Object.keys(BUILDINGS).forEach((id) => addEdge('#' + id, BUILDINGS[id].rn));

// Exact Dijkstra shortest-path routing over LPU road network N/E
export function route(a, b) {
  if (!a || !b) return { keys: [], px: 0 };
  if (a === b) return { keys: [a], px: 0 };
  const D = { [a]: 0 };
  const prev = {};
  const Q = new Set([a]);
  const done = new Set();

  while (Q.size) {
    let u = null;
    Q.forEach((k) => {
      if (u == null || D[k] < D[u]) u = k;
    });
    Q.delete(u);
    if (u === b) break;
    done.add(u);
    (ADJACENCY[u] || []).forEach(([v, w]) => {
      if (done.has(v)) return;
      if (D[v] == null || D[u] + w < D[v]) {
        D[v] = D[u] + w;
        prev[v] = u;
        Q.add(v);
      }
    });
  }

  const p = [];
  let c = b;
  while (c) {
    p.unshift(c);
    c = prev[c];
    if (p.length > 200) break;
  }
  return { keys: p, px: D[b] || 0 };
}

export function measureRoute(fromIdOrKey, toIdOrKey) {
  const fromKey =
    fromIdOrKey.startsWith('#') || ROAD_NODES[fromIdOrKey]
      ? fromIdOrKey
      : toGraphKey(fromIdOrKey);
  const toKey =
    toIdOrKey.startsWith('#') || ROAD_NODES[toIdOrKey]
      ? toIdOrKey
      : toGraphKey(toIdOrKey);

  const r = route(fromKey, toKey);
  const pts = r.keys.map(getPoint);
  const meters = pts.reduce((s, p, i) => {
    if (!i) return 0;
    const prevP = pts[i - 1];
    const scale = (p[1] + prevP[1]) / 2 > 970 ? S1 : S2;
    return s + Math.hypot(p[0] - prevP[0], p[1] - prevP[1]) * scale;
  }, 0);
  const walkMins = meters <= 5 ? 0 : Math.max(1, Math.round(meters / 80));
  const responderMins = meters <= 5 ? 0 : Math.max(2, Math.round(meters / 230) + 1);
  return {
    keys: r.keys,
    pts,
    meters,
    walkMins,
    responderMins,
    hospitalMins: walkMins,
  };
}

export function formatDistance(m) {
  if (!Number.isFinite(m) || m <= 0) return '0 m';
  return m >= 1000 ? `${(m / 1000).toFixed(2)} km` : `${Math.round(m)} m`;
}

export function formatBuildingTitle(id) {
  const key = String(id);
  if (key === 'gate') return 'Main Gate (G) · Control Room';
  if (key === 'gate1') return 'Gate 1 · Girls Hostel Night Gate';
  if (key === 'gate2') return 'Gate 2 · Boys Hostel Night Gate';
  const b = BUILDINGS[key];
  if (!b) return 'LPU Campus Location';
  if (+b.id >= 100) return b.nm;
  const padded = ('0' + b.id).slice(-2);
  const suffix = b.shortTag && !b.nm.includes(b.shortTag) ? ` (${b.shortTag})` : '';
  return `Block ${padded} · ${b.nm}${suffix}`;
}

export function formatShortPlaceName(id) {
  const key = String(id);
  const gate = OPEN_NIGHT_GATES.find((g) => g.id === key);
  if (gate) return gate.shortLabel;
  const b = BUILDINGS[key];
  if (!b) return 'LPU Location';
  if (b.shortTag && b.nm.includes('Hostel')) return `${b.nm} (${b.shortTag})`;
  if (+b.id >= 100) return b.nm;
  return `${b.nm} (Block ${b.id})`;
}

export function getPlaceCoords(id) {
  const key = String(id);
  const gate = OPEN_NIGHT_GATES.find((g) => g.id === key);
  if (gate) return [gate.x, gate.y];
  const b = BUILDINGS[key];
  return b ? [b.x, b.y] : [ROAD_NODES.G[0], ROAD_NODES.G[1]];
}

export const ALL_CAMPUS_PLACES = [
  ...OPEN_NIGHT_GATES.map((g) => ({
    id: g.id,
    label: g.fullName,
    shortLabel: g.shortLabel,
    searchText: `${g.shortLabel} ${g.fullName} night gate`.toLowerCase(),
    isGate: true,
  })),
  ...Object.values(BUILDINGS).map((b) => ({
    id: String(b.id),
    label: formatBuildingTitle(b.id),
    shortLabel: formatShortPlaceName(b.id),
    searchText: `${('0' + b.id).slice(-2)} ${b.id} block ${b.id} ${b.nm} ${b.shortTag || ''}`.toLowerCase(),
    isGate: false,
  })),
];

// Generate 3–5 simple numbered step-by-step landmark directions from Dijkstra path
export function buildStepByStepDirections(fromId, toId, keys) {
  const fromName = formatShortPlaceName(fromId);
  const toName = formatShortPlaceName(toId);
  if (String(fromId) === String(toId)) {
    return [`You are already at ${toName}.`];
  }

  const steps = [`Start at ${fromName}`];
  const passedLandmarks = [];
  const usedLabels = new Set([fromName, toName]);

  // Check intermediate road nodes for gate milestones & closest notable campus landmarks
  keys.slice(1, -1).forEach((nodeKey) => {
    const gate = OPEN_NIGHT_GATES.find((g) => g.nodeKey === nodeKey);
    if (gate && !usedLabels.has(gate.shortLabel)) {
      passedLandmarks.push(`Head along ${gate.shortLabel} Campus Road`);
      usedLabels.add(gate.shortLabel);
      return;
    }
    const [nx, ny] = getPoint(nodeKey);
    let nearest = null;
    let bestD = 90;
    Object.values(BUILDINGS).forEach((b) => {
      if (String(b.id) === String(fromId) || String(b.id) === String(toId)) return;
      const d = Math.hypot(b.x - nx, b.y - ny);
      if (d < bestD) {
        bestD = d;
        nearest = b;
      }
    });
    if (nearest) {
      const label = nearest.shortTag ? `${nearest.shortTag} (Blk ${nearest.id})` : `Block ${nearest.id}`;
      if (!usedLabels.has(label)) {
        passedLandmarks.push(`Continue past ${label}`);
        usedLabels.add(label);
      }
    }
  });

  if (passedLandmarks.length === 0) {
    steps.push('Follow the main campus road toward your destination');
  } else {
    // Keep 1 to 3 cleanest milestone steps so total stays 3–5 clear steps
    const stepIndices =
      passedLandmarks.length <= 2
        ? passedLandmarks
        : [passedLandmarks[0], passedLandmarks[Math.floor(passedLandmarks.length / 2)]];
    stepIndices.forEach((s) => steps.push(s));
  }

  steps.push(`Arrive at ${toName}`);
  return steps;
}

export function getNearestOpenGate(placeId) {
  const targetKey = toGraphKey(placeId);
  let bestGate = OPEN_NIGHT_GATES[0];
  let bestMeasure = measureRoute('G', targetKey);

  OPEN_NIGHT_GATES.forEach((gate) => {
    const m = measureRoute(gate.nodeKey, targetKey);
    if (m.meters < bestMeasure.meters) {
      bestGate = gate;
      bestMeasure = m;
    }
  });

  return { gate: bestGate, measure: bestMeasure };
}

export function resolveBlockIdFromHint(hint) {
  if (!hint) return '52';
  const h = String(hint).toUpperCase();
  if (h.includes('MAIN GATE')) return 'gate';
  if (h.includes('GATE 1')) return 'gate1';
  if (h.includes('GATE 2') && !h.includes('BH-')) return 'gate2';
  if (h.includes('BH-6') || h.includes('BOYS HOSTEL 6') || h === '52') return '52';
  if (h.includes('BH-5') || h.includes('BOYS HOSTEL 5') || h === '51') return '51';
  if (h.includes('BH-4') || h.includes('BOYS HOSTEL 4') || h === '47') return '47';
  if (h.includes('BH-3') || h.includes('BOYS HOSTEL 3') || h === '46') return '46';
  if (h.includes('BH-1') || h.includes('BOYS HOSTEL 1') || h === '43') return '43';
  if (h.includes('GH-1') || h.includes('GIRLS HOSTEL 1') || h === '9') return '9';
  if (h.includes('GH-2') || h.includes('GIRLS HOSTEL 2') || h === '10') return '10';
  if (h.includes('GH-3') || h.includes('GIRLS HOSTEL 3') || h === '11') return '11';
  if (h.includes('GH-4') || h.includes('GIRLS HOSTEL 4') || h === '12') return '12';
  if (h.includes('GH-5') || h.includes('GIRLS HOSTEL 5') || h === '21') return '21';
  if (h.includes('GH-6') || h.includes('GIRLS HOSTEL 6') || h === '22') return '22';
  if (h.includes('BLOCK 28') || h.includes('28 PLAZA') || h === '28') return '28';
  if (h.includes('CANTEEN') || h.includes('CAFÉ') || h.includes('CAFE') || h === '2') return '2';
  if (h.includes('MITTAL') || h.includes('HOSPITAL') || h === '8') return '8';
  if (h.includes('CHARITABLE') || h === '102') return '102';
  const blockMatch = h.match(/\b(\d{1,3})\b/);
  if (blockMatch && BUILDINGS[blockMatch[1]]) return blockMatch[1];
  return '52';
}
