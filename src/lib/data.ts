/* ------------------------------------------------------------------
   ALTURA — scenario data and content
   All figures are illustrative sample estimates for a simulated
   flood-affected restaurant in Chennai. Not real-world validated data.
------------------------------------------------------------------- */

export const inr = (n: number) => '₹' + Math.round(n).toLocaleString('en-IN');

export const BASELINE_BUDGET = 180_000;

export const DEMO_NOTE = 'Illustrative sample estimates. Final decisions stay with owners and professionals.';

/* ---------------------------- resources ---------------------------- */

export type ResourceKey =
  | 'partner'
  | 'supplier_alt'
  | 'temp_location'
  | 'transport'
  | 'equipment_rental'
  | 'equipment_borrow'
  | 'shared_kitchen'
  | 'outsourced_prep'
  | 'utilities';

export const RESOURCE_LABELS: Record<ResourceKey, string> = {
  partner: 'Partner restaurant',
  supplier_alt: 'Alternative supplier',
  temp_location: 'Temporary premises',
  transport: 'Transport network',
  equipment_rental: 'Rented replacement oven',
  equipment_borrow: 'Borrowed partner oven',
  shared_kitchen: 'Shared kitchen facility',
  outsourced_prep: 'Outsourced preparation kitchen',
  utilities: 'Utilities (power, gas, water)',
};

export const RESOURCE_FAILURE_TEXT: Record<ResourceKey, string> = {
  partner: 'Partner restaurant is unavailable',
  supplier_alt: 'Alternative supplier is unavailable',
  temp_location: 'Temporary premises are inaccessible',
  transport: 'Transport is disrupted',
  equipment_rental: 'Rented replacement oven has failed',
  equipment_borrow: 'Borrowed oven is out of reach',
  shared_kitchen: 'Shared kitchen is unavailable',
  outsourced_prep: 'Outsourcing kitchen is unavailable',
  utilities: 'Utilities are unavailable',
};

export type StressEventKey =
  | 'partnerDown'
  | 'supplierDown'
  | 'tempLocationDown'
  | 'transportDown'
  | 'equipmentFail';

export type Events = Record<StressEventKey, boolean>;

export const NO_EVENTS: Events = {
  partnerDown: false,
  supplierDown: false,
  tempLocationDown: false,
  transportDown: false,
  equipmentFail: false,
};

export type StressEventDef = {
  key: StressEventKey;
  title: string;
  subtitle: string;
  resourceLabel: string;
  scenario: string;
};

export const STRESS_EVENTS: StressEventDef[] = [
  {
    key: 'partnerDown',
    title: 'Partner restaurant unavailable',
    subtitle: 'The partner kitchen closes for renovations.',
    resourceLabel: 'Partner restaurant',
    scenario: 'Partner restaurant becomes unavailable',
  },
  {
    key: 'supplierDown',
    title: 'Alternative supplier unavailable',
    subtitle: 'The standby supplier cannot deliver stock.',
    resourceLabel: 'Alternative supplier',
    scenario: 'Alternative supplier becomes unavailable',
  },
  {
    key: 'tempLocationDown',
    title: 'Temporary location inaccessible',
    subtitle: 'The standby premises is flooded again.',
    resourceLabel: 'Temporary premises',
    scenario: 'Temporary location becomes inaccessible',
  },
  {
    key: 'transportDown',
    title: 'Transportation disrupted',
    subtitle: 'Roads are blocked and couriers stop service.',
    resourceLabel: 'Transport network',
    scenario: 'Transportation is disrupted',
  },
  {
    key: 'equipmentFail',
    title: 'Essential equipment fails',
    subtitle: 'The rented replacement oven breaks down.',
    resourceLabel: 'Rented replacement oven',
    scenario: 'Rented replacement oven fails',
  },
];

/* --------------------------- substitutions -------------------------- */

export type Alternative = {
  id: string;
  group: 'equipment' | 'kitchen';
  strategyId: 'S2' | 'S3';
  original: string;
  unavailable: string;
  name: string;
  shortName: string;
  cost: number;
  compatibility: number; // % fit with the original resource
  availability: 'available' | 'limited' | 'depends';
  etaDays: number;
  provides: ResourceKey;
  requires: ResourceKey[];
  category: 'equipment' | 'location' | 'services';
  description: string;
  feasibility: string;
  dependencies: string[];
  /** position on the stylised city map, 0–100 both axes */
  map: { x: number; y: number };
};

export const ALTERNATIVES: Alternative[] = [
  {
    id: 'rent_oven',
    group: 'equipment',
    strategyId: 'S2',
    original: 'Commercial kitchen equipment',
    unavailable: 'Industrial oven (water damaged)',
    name: 'Rent a replacement oven',
    shortName: 'Rent oven',
    cost: 18_000,
    compatibility: 92,
    availability: 'available',
    etaDays: 1,
    provides: 'equipment_rental',
    requires: [],
    category: 'equipment',
    description: 'A two-deck commercial oven on a weekly rental from a local equipment dealer. Fits the temporary location plan.',
    feasibility: 'Available within one day. Monthly rental is the largest single line in the temporary location plan.',
    dependencies: ['Temporary premises', 'Transport network'],
    map: { x: 26, y: 34 },
  },
  {
    id: 'borrow_oven',
    group: 'equipment',
    strategyId: 'S2',
    original: 'Commercial kitchen equipment',
    unavailable: 'Industrial oven (water damaged)',
    name: 'Borrow an oven from a partner kitchen',
    shortName: 'Borrow oven',
    cost: 6_000,
    compatibility: 70,
    availability: 'depends',
    etaDays: 2,
    provides: 'equipment_borrow',
    requires: ['partner'],
    category: 'equipment',
    description: 'A partner kitchen lends a spare oven during its off-peak hours. The lowest-cost option, but only works while the partner is operating.',
    feasibility: 'Cheap, but it fails if the partner restaurant becomes unavailable. Lower compatibility with the full menu.',
    dependencies: ['Partner restaurant', 'Transport network'],
    map: { x: 62, y: 68 },
  },
  {
    id: 'shared_kitchen',
    group: 'kitchen',
    strategyId: 'S3',
    original: 'Kitchen access',
    unavailable: 'Own kitchen closed by flood damage',
    name: 'Use a shared kitchen facility',
    shortName: 'Shared kitchen',
    cost: 22_000,
    compatibility: 100,
    availability: 'available',
    etaDays: 1,
    provides: 'shared_kitchen',
    requires: [],
    category: 'location',
    description: 'A licensed shared kitchen with hourly slots. Full menu compatibility and food-safety compliant.',
    feasibility: 'Ready in one day with hourly booking. Hourly cost grows if order volume rises.',
    dependencies: ['Alternative supplier', 'Transport network for delivery'],
    map: { x: 48, y: 24 },
  },
  {
    id: 'outsource_prep',
    group: 'kitchen',
    strategyId: 'S3',
    original: 'Kitchen access',
    unavailable: 'Own kitchen closed by flood damage',
    name: 'Outsource food preparation',
    shortName: 'Outsource prep',
    cost: 30_000,
    compatibility: 78,
    availability: 'limited',
    etaDays: 2,
    provides: 'outsourced_prep',
    requires: ['supplier_alt'],
    category: 'services',
    description: 'A cloud kitchen prepares the core menu while ALTURA keeps packaging, branding and delivery in-house.',
    feasibility: 'Works only while the alternative supplier can deliver ingredients. Margin is thinner per order.',
    dependencies: ['Alternative supplier'],
    map: { x: 74, y: 42 },
  },
];

export const defaultSubs: Record<'S2' | 'S3', string> = {
  S2: 'rent_oven',
  S3: 'shared_kitchen',
};

/* ---------------------------- strategies ---------------------------- */

export type StrategyId = 'S1' | 'S2' | 'S3' | 'S4';

export type CostCategory = 'repairs' | 'equipment' | 'location' | 'transport' | 'stock' | 'services';

export const COST_CATEGORY_LABELS: Record<CostCategory, string> = {
  repairs: 'Repairs & rebuild',
  equipment: 'Equipment',
  location: 'Location',
  transport: 'Transport & delivery',
  stock: 'Stock & supplies',
  services: 'Services & fees',
};

export type Strategy = {
  id: StrategyId;
  name: string;
  short: string;
  kind: string;
  baseCost: number;
  days: number;
  coverage: number; // % of normal operations restored
  risk: number; // 0..1, higher = riskier
  requires: ResourceKey[];
  substitutionGroup?: 'equipment' | 'kitchen';
  split: Record<CostCategory, number>;
  needs: string[];
  resources: string[];
  advantages: string[];
  risks: string[];
  constraints: string[];
  summary: string;
  /** 3D endpoint for the landing-page pathway visual */
  endpoint: [number, number, number];
  color: string;
};

export const STRATEGIES: Strategy[] = [
  {
    id: 'S1',
    name: 'Repair the damaged premises',
    short: 'Repair premises',
    kind: 'Original plan',
    baseCost: 240_000,
    days: 21,
    coverage: 100,
    risk: 0.55,
    requires: [],
    split: { repairs: 185_000, equipment: 35_000, location: 0, transport: 0, stock: 20_000, services: 0 },
    needs: ['Repair crew', 'Electrical safety check', 'Insurance survey'],
    resources: ['Repair crew', 'Electrician', 'Replacement equipment supplier'],
    advantages: ['Restores the full menu and dine-in experience', 'No new location to explain to customers', 'Insurance claim can offset part of the cost'],
    risks: ['Longest time to first revenue (21 days)', 'Final repair cost can rise after inspection', 'Customers may stay away after reopening'],
    constraints: ['Exceeds the current recovery budget', 'Work cannot start until the premises is declared safe'],
    summary: 'Rebuild the original kitchen and dining room. The most complete option and the most expensive one.',
    endpoint: [-5.2, 2.4, -3.2],
    color: '#B87954',
  },
  {
    id: 'S2',
    name: 'Temporarily operate from another location',
    short: 'Temporary location',
    kind: 'Relocate',
    baseCost: 117_000,
    days: 7,
    coverage: 75,
    risk: 0.35,
    requires: ['temp_location', 'transport', 'utilities'],
    substitutionGroup: 'equipment',
    split: { repairs: 0, equipment: 0, location: 70_000, transport: 22_000, stock: 20_000, services: 5_000 },
    needs: ['Standby premises', 'Replacement oven', 'Transport for equipment and stock'],
    resources: ['Standby shop unit', 'Equipment rental', 'Transport network'],
    advantages: ['Reaches 75% of normal operations in about a week', 'Keeps the full menu and dine-in service', 'Buys time while the original premises is repaired'],
    risks: ['Rent and deposits use most of the budget', 'New location needs a small relaunch', 'Depends on a working transport network'],
    constraints: ['Standby premises must be accessible', 'Fits the budget only with a low-cost equipment option'],
    summary: 'Move the kitchen and a small dining area into a standby unit nearby.',
    endpoint: [4.8, 2.6, -2.8],
    color: '#C8AE78',
  },
  {
    id: 'S3',
    name: 'Shift to online orders and local delivery',
    short: 'Online + delivery',
    kind: 'Digital pivot',
    baseCost: 46_000,
    days: 3,
    coverage: 40,
    risk: 0.4,
    requires: ['supplier_alt', 'transport'],
    substitutionGroup: 'kitchen',
    split: { repairs: 0, equipment: 0, location: 0, transport: 12_000, stock: 18_000, services: 16_000 },
    needs: ['Shared kitchen slot', 'Alternative supplier', 'Delivery riders', 'Packaging'],
    resources: ['Shared kitchen', 'Alternative supplier', 'Local delivery network'],
    advantages: ['Fastest low-cost route to revenue (about 3 days)', 'Keeps the brand visible with regular customers', 'Can run alongside longer repairs'],
    risks: ['Only 40% of normal revenue base is covered', 'Packaging and platform fees reduce margin', 'Depends on the alternative supplier and delivery'],
    constraints: ['Requires an alternative supplier', 'Delivery network must stay open'],
    summary: 'Cook from a shared kitchen and sell through delivery apps and pre-orders.',
    endpoint: [-4.6, 2.2, 3.6],
    color: '#9BAC8A',
  },
  {
    id: 'S4',
    name: 'Partner with another operating restaurant',
    short: 'Partner restaurant',
    kind: 'Partnership',
    baseCost: 42_000,
    days: 2,
    coverage: 55,
    risk: 0.45,
    requires: ['partner', 'transport'],
    substitutionGroup: undefined,
    split: { repairs: 0, equipment: 0, location: 22_000, transport: 8_000, stock: 12_000, services: 0 },
    needs: ['Partner kitchen capacity', 'Transport for stock', 'Shared menu agreement'],
    resources: ['Partner restaurant kitchen', 'Transport network'],
    advantages: ['Lowest cost and fastest start (about 2 days)', 'No rent or equipment purchase', 'Uses the partner’s existing staff and licence'],
    risks: ['Fully dependent on one partner', 'Menu and brand control are shared', 'Capacity ends when the partner gets busy'],
    constraints: ['The partner must stay operational', 'Transport must be available'],
    summary: 'Use a partner restaurant’s spare kitchen capacity and share the margin.',
    endpoint: [0.4, 2.8, 5.2],
    color: '#D76A58',
  },
];

/* -------------------------- dependency graph ------------------------ */

export type GraphNodeData = {
  label: string;
  sub: string;
  kind: 'operation' | 'equipment' | 'resource' | 'inventory' | 'supplier' | 'logistics';
  base: 'ok' | 'risk' | 'down';
  note: string;
  /** event or simulated-failure key that can take this node down */
  eventKey?: StressEventKey;
  essential?: boolean;
};

export const GRAPH_NODES: { id: string; data: GraphNodeData; position: { x: number; y: number } }[] = [
  { id: 'restaurant', data: { label: 'Restaurant operations', sub: 'Kayal Kitchen', kind: 'operation', base: 'ok', essential: true, note: 'The full business: kitchen, dine-in and orders. Everything below feeds it.' }, position: { x: 0, y: 190 } },

  { id: 'kitchen', data: { label: 'Kitchen operations', sub: 'Core production', kind: 'operation', base: 'risk', essential: true, note: 'Turns stock into menu items. Without it, dine-in and delivery stop.' }, position: { x: 250, y: 30 } },
  { id: 'dinein', data: { label: 'Dine-in service', sub: 'Front of house', kind: 'operation', base: 'down', note: 'Flood water entered the dining room. Closed until premises is safe.' }, position: { x: 250, y: 190 } },
  { id: 'online', data: { label: 'Online orders', sub: 'Delivery channel', kind: 'operation', base: 'risk', note: 'Can restart in 3 days from a shared kitchen with a delivery partner.' }, position: { x: 250, y: 350 } },

  { id: 'cooking', data: { label: 'Cooking equipment', sub: 'Oven · range · fryer', kind: 'equipment', base: 'down', note: 'Industrial oven and range took water damage. Replacement or rental needed to restart.' }, position: { x: 500, y: 0 } },
  { id: 'prep', data: { label: 'Food prep & storage', sub: 'Cold room · prep tables', kind: 'equipment', base: 'risk', note: 'Cold room lost power for 9 hours. Stock must be replaced before prep restarts.' }, position: { x: 500, y: 140 } },
  { id: 'pos', data: { label: 'POS & billing', sub: 'Payments', kind: 'equipment', base: 'ok', note: 'Cloud POS still works. Can be used at a temporary counter or for online orders.' }, position: { x: 500, y: 280 } },
  { id: 'dispatch', data: { label: 'Order dispatch', sub: 'Packing & handover', kind: 'operation', base: 'ok', note: 'Handover point for delivery riders. Limited by the delivery network.' }, position: { x: 500, y: 420 } },

  { id: 'power', data: { label: 'Electricity', sub: 'Supply restored', kind: 'resource', base: 'ok', essential: true, note: 'Main supply is back. A safety certificate is needed before equipment runs.' }, position: { x: 760, y: -60 } },
  { id: 'gas', data: { label: 'Gas supply', sub: 'Commercial LPG', kind: 'resource', base: 'ok', note: 'Cylinder supply is available within 24 hours at a new location.' }, position: { x: 760, y: 40 } },
  { id: 'water', data: { label: 'Water & drainage', sub: 'Municipal line', kind: 'resource', base: 'ok', note: 'Supply works. Flood water drained from the street on day 1.' }, position: { x: 760, y: 140 } },

  { id: 'inventory', data: { label: 'Raw material inventory', sub: 'Stock on hand', kind: 'inventory', base: 'down', essential: true, note: 'About ₹32,000 of stock was lost: produce, dairy, dry goods and packaging.' }, position: { x: 760, y: 270 } },
  { id: 'staff', data: { label: 'Staff availability', sub: '6 of 8 available', kind: 'resource', base: 'risk', note: 'Two staff members live in a flooded area. The rest can work at a new location.' }, position: { x: 760, y: 380 } },
  { id: 'delivery', data: { label: 'Delivery network', sub: 'Local riders', kind: 'logistics', base: 'ok', eventKey: 'transportDown', note: 'Third-party riders and two own bikes. Stops during road closures.' }, position: { x: 760, y: 490 } },

  { id: 'supplierA', data: { label: 'Regular supplier', sub: 'Unavailable', kind: 'supplier', base: 'down', note: 'The main wholesaler is cut off by waterlogged roads.' }, position: { x: 1020, y: 200 } },
  { id: 'supplierB', data: { label: 'Alternative supplier', sub: 'Standby wholesaler', kind: 'supplier', base: 'ok', eventKey: 'supplierDown', essential: true, note: 'A smaller wholesaler 6 km away can deliver within 24 hours.' }, position: { x: 1020, y: 300 } },
  { id: 'transport', data: { label: 'Transportation', sub: 'Roads & couriers', kind: 'logistics', base: 'ok', eventKey: 'transportDown', essential: true, note: 'Used to move equipment, stock and orders. A disruption hits three strategies.' }, position: { x: 1020, y: 420 } },
  { id: 'partner', data: { label: 'Partner restaurant', sub: 'Spare kitchen capacity', kind: 'supplier', base: 'ok', eventKey: 'partnerDown', essential: true, note: 'A nearby restaurant with free kitchen slots. Strategy 4 depends on it fully.' }, position: { x: 1020, y: 540 } },
];

export const GRAPH_EDGES: { id: string; source: string; target: string; critical?: boolean }[] = [
  { id: 'e1', source: 'restaurant', target: 'kitchen', critical: true },
  { id: 'e2', source: 'restaurant', target: 'dinein' },
  { id: 'e3', source: 'restaurant', target: 'online' },
  { id: 'e4', source: 'kitchen', target: 'cooking', critical: true },
  { id: 'e5', source: 'kitchen', target: 'prep', critical: true },
  { id: 'e6', source: 'dinein', target: 'pos' },
  { id: 'e7', source: 'online', target: 'dispatch' },
  { id: 'e8', source: 'cooking', target: 'power', critical: true },
  { id: 'e9', source: 'cooking', target: 'gas' },
  { id: 'e10', source: 'prep', target: 'water' },
  { id: 'e11', source: 'prep', target: 'inventory', critical: true },
  { id: 'e12', source: 'kitchen', target: 'staff' },
  { id: 'e13', source: 'dispatch', target: 'delivery', critical: true },
  { id: 'e14', source: 'cooking', target: 'supplierA' },
  { id: 'e15', source: 'inventory', target: 'supplierA' },
  { id: 'e16', source: 'inventory', target: 'supplierB', critical: true },
  { id: 'e17', source: 'supplierA', target: 'transport' },
  { id: 'e18', source: 'supplierB', target: 'transport' },
  { id: 'e19', source: 'delivery', target: 'transport' },
  { id: 'e20', source: 'online', target: 'partner' },
];

/* --------------------------- landing content ------------------------ */

export const CHALLENGES = [
  { n: '01', title: 'Damaged equipment', text: 'An oven, a range and a cold room fail on the same night. There is no spare and no clear starting point.', stat: '1 night', span: 'lg:col-span-3 lg:row-span-2' },
  { n: '02', title: 'Lost inventory', text: 'Stock worth ₹32,000 is spoiled. Cash is already tight, and stock must be bought again before any sale.', stat: '₹32,000 lost', span: 'lg:col-span-3' },
  { n: '03', title: 'Unavailable suppliers', text: 'The regular wholesaler is cut off. A second supplier exists, but nobody has checked if it can deliver.', stat: '1 of 2 routes open', span: 'lg:col-span-2' },
  { n: '04', title: 'Limited funds', text: 'The owner has ₹1.8 lakh. The full repair costs more than that. Every choice spends the same small reserve.', stat: '₹1.8L available', span: 'lg:col-span-2' },
  { n: '05', title: 'No clear alternatives', text: 'Rent, borrow, share a kitchen, or partner. Each option has a different cost, speed and risk.', stat: '4 possible paths', span: 'lg:col-span-2' },
  { n: '06', title: 'Outdated decisions', text: 'A plan made on day one is wrong on day three. When a partner drops out, the plan must change at once.', stat: 'Plans age fast', span: 'lg:col-span-6 lg:row-span-2' },
];

export const PIPELINE = [
  { n: '01', title: 'Crisis input', text: 'Owner adds photos, bills and a short incident note.', tag: 'Input' },
  { n: '02', title: 'Operational analysis', text: 'AI reads the inputs and structures assets, stock and operations.', tag: 'AI reads' },
  { n: '03', title: 'Dependency mapping', text: 'The engine links equipment, suppliers, stock and operations.', tag: 'Model' },
  { n: '04', title: 'Constraint evaluation', text: 'Rules test funds, time, access and availability.', tag: 'Rules decide' },
  { n: '05', title: 'Multiple strategies', text: 'Four recovery paths are costed and compared side by side.', tag: 'Options' },
  { n: '06', title: 'Dynamic re-evaluation', text: 'When a constraint changes, the engine recalculates at once.', tag: 'Live' },
  { n: '07', title: 'Updated recommendations', text: 'The owner sees the best valid path and the reason behind it.', tag: 'Output' },
];

export const DIFFERENTIATORS = [
  { title: 'Rules decide, not guesses', text: 'A language model reads the mess. A deterministic rule engine checks what is truly feasible. Every recommendation can be traced.', icon: 'Scale' },
  { title: 'Built around dependencies', text: 'Most tools list damage. ALTURA maps what depends on what, so one failed resource shows every operation it stops.', icon: 'Network' },
  { title: 'Plans that survive change', text: 'A recovery plan is not a one-time report. When a partner drops out or funds fall, the plan recalculates in seconds.', icon: 'RefreshCw' },
  { title: 'Written for small owners', text: 'Plain language, Indian rupees and a reason for every number. Built for a restaurant owner on a phone, at night, in a crisis.', icon: 'Store' },
  { title: 'Local resources, first', text: 'Rentals, shared kitchens, partner kitchens and standby suppliers. Recovery uses what exists nearby, not what must be bought.', icon: 'MapPin' },
];

export const ROADMAP = [
  { phase: 'Phase 01', title: 'Foundation', period: 'Months 1–2', items: ['Owner intake and document scan', 'Business profile and local resource list', 'Rule engine for budget and time limits'] },
  { phase: 'Phase 02', title: 'Dependency engine', period: 'Months 3–4', items: ['Interactive dependency map', 'Failure impact along each dependency', 'Minimum viable operations check'] },
  { phase: 'Phase 03', title: 'Recovery intelligence', period: 'Months 5–7', items: ['Strategy generator with 4+ paths', 'Budget optimiser and substitutions', 'Live stress tester and re-ranking'] },
  { phase: 'Phase 04', title: 'Deployment', period: 'Months 8–9', items: ['Pilot with 20 restaurants and cafés', 'Recovery organisation dashboard', 'Tamil and English interface'] },
];

export const EXPANSION = [
  { title: 'Grocery & retail', text: 'Same engine, different resource list: cold chain, shelves, POS and delivery.' },
  { title: 'Fire, power & supply crises', text: 'New crisis types plug into the same constraint rules and dependency map.' },
  { title: 'New cities', text: 'Local resource directories and language packs, starting with Chennai and Coimbatore.' },
];

export const TEAM = [
  { name: 'Kayalvizhi J', role: 'Team lead · product & rules engine' },
  { name: 'Yashaswini M', role: 'Experience design · front end' },
  { name: 'Aarthi L', role: 'Data & dependency modelling' },
  { name: 'Harini S', role: 'Research · validation & documentation' },
];

export const DEMO_STEPS = [
  { title: 'Overview', path: '/app' },
  { title: 'Crisis Scanner', path: '/app/scanner' },
  { title: 'Dependency Mapper', path: '/app/dependencies' },
  { title: 'Recovery Strategies', path: '/app/strategies' },
  { title: 'Survival Budget', path: '/app/budget' },
  { title: 'Resource Substitution', path: '/app/substitution' },
  { title: 'Stress Tester', path: '/app/stress' },
  { title: 'Scenario Compare', path: '/app/compare' },
  { title: 'Cost Catalogue', path: '/app/catalogue' },
  { title: 'Reports', path: '/app/reports' },
  { title: 'Settings', path: '/app/settings' },
];
