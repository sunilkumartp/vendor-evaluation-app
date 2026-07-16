import { create } from 'zustand';

// ──────────────────────────── Types ────────────────────────────

export type Role = 'Admin' | 'Evaluator';

export type User = {
  id: string;
  name: string;
  email: string;
  globalRole: 'SystemAdmin' | 'User';
  avatar?: string;
};

export type Rfp = {
  id: string;
  title: string;
  description: string;
  category: string; // e.g. "IT Software", "Construction", "Consulting"
  status: 'Draft' | 'Active' | 'Evaluation' | 'Closed';
  endDate: string;
  createdBy: string;
  createdAt: string;
};

export type Milestone = {
  id: string;
  rfpId: string;
  title: string;
  dueDate: string;
  status: 'Pending' | 'In Progress' | 'Completed';
};

export type EvaluationDimension = {
  id: string;
  rfpId: string;
  name: string;
  weight: number; // percentage, all dimensions per RFP sum to 100%
  order: number;
};

export type RfpEvaluator = {
  rfpId: string;
  userId: string;
  role: Role;
};

export type Vendor = {
  id: string;
  name: string;
  contact: string;
};

export type RfpVendor = {
  rfpId: string;
  vendorId: string;
  status: string; // "Invited", "Proposal Submitted", "Demo Completed", etc.
};

export type RequirementGroup = {
  id: string;
  rfpId: string;
  name: string;
  weightage: number; // percentage, e.g. 25
};

export type Requirement = {
  id: string;
  groupId: string;
  rfpId: string;
  code: string;
  title: string;
  description: string;
  itemWeightage: number; // relative weight within group
};

export type Scorecard = {
  id: string;
  rfpId: string;
  evaluatorId: string;
  vendorId: string;
  requirementId: string;
  dimensionScores: Record<string, number>; // { dimensionId: score (1.0, 0.5, 0.0) }
  comments: string;
};

// ──────────────────────────── Store Interface ────────────────────────────

interface EvaluationState {
  // Current context
  currentUserId: string;
  setCurrentUserId: (id: string) => void;
  currentRfpId: string;
  setCurrentRfpId: (id: string) => void;

  // Entity collections
  users: User[];
  rfps: Rfp[];
  milestones: Milestone[];
  evaluationDimensions: EvaluationDimension[];
  rfpEvaluators: RfpEvaluator[];
  vendors: Vendor[];
  rfpVendors: RfpVendor[];
  requirementGroups: RequirementGroup[];
  requirements: Requirement[];
  scorecards: Scorecard[];

  // ── RFP CRUD ──
  addRfp: (rfp: Omit<Rfp, 'id' | 'createdAt'>) => string;
  updateRfp: (id: string, partial: Partial<Rfp>) => void;
  deleteRfp: (id: string) => void;

  // ── Milestone CRUD ──
  addMilestone: (rfpId: string, title: string, dueDate: string) => void;
  updateMilestone: (id: string, partial: Partial<Milestone>) => void;
  deleteMilestone: (id: string) => void;

  // ── Evaluation Dimensions ──
  addDimension: (rfpId: string, name: string, weight: number) => void;
  updateDimension: (id: string, partial: Partial<EvaluationDimension>) => void;
  deleteDimension: (id: string) => void;

  // ── Team / Evaluators ──
  assignEvaluator: (rfpId: string, userId: string, role: Role) => void;
  removeEvaluator: (rfpId: string, userId: string) => void;

  // ── Vendor CRUD ──
  addVendor: (name: string, contact: string) => string;
  updateVendor: (id: string, partial: Partial<Vendor>) => void;
  deleteVendor: (id: string) => void;
  assignVendorToRfp: (rfpId: string, vendorId: string, status?: string) => void;
  removeVendorFromRfp: (rfpId: string, vendorId: string) => void;
  updateRfpVendorStatus: (rfpId: string, vendorId: string, status: string) => void;

  // ── Requirement Groups (Pillars) ──
  addGroup: (rfpId: string, name: string) => void;
  editGroup: (groupId: string, newName: string) => void;
  deleteGroup: (groupId: string) => void;
  updateGroupWeightage: (groupId: string, weightage: number) => void;

  // ── Requirements ──
  addRequirement: (req: Omit<Requirement, 'id'>) => void;
  updateRequirement: (id: string, partial: Partial<Requirement>) => void;
  deleteRequirement: (id: string) => void;

  // ── User CRUD ──
  addUser: (user: Omit<User, 'id'>) => void;
  updateUser: (id: string, partial: Partial<User>) => void;
  deleteUser: (id: string) => void;

  // ── Scoring ──
  updateDimensionScore: (rfpId: string, vendorId: string, requirementId: string, dimensionId: string, score: number) => void;
  updateComment: (rfpId: string, vendorId: string, requirementId: string, comments: string) => void;

  // ── Import ──
  importVendors: (data: Array<{ name: string; contact: string }>) => void;
  importRequirements: (rfpId: string, groupId: string, data: Array<{ code: string; title: string; description: string; itemWeightage: number }>) => void;

  // ── Computed helpers ──
  getCurrentUserRole: () => Role | null;
}

// ──────────────────────────── Mock Data ────────────────────────────

const MOCK_USERS: User[] = [
  { id: 'u1', name: 'Alice Admin', email: 'alice@example.com', globalRole: 'SystemAdmin' },
  { id: 'u2', name: 'Bob Evaluator', email: 'bob@example.com', globalRole: 'User' },
  { id: 'u3', name: 'Carol Manager', email: 'carol@example.com', globalRole: 'User' },
];

const MOCK_RFPS: Rfp[] = [
  {
    id: 'rfp1',
    title: 'HRIS Software Procurement 2026',
    description: 'Evaluation of new HR Information System platforms for enterprise deployment.',
    category: 'IT Software',
    status: 'Active',
    endDate: '2026-09-30',
    createdBy: 'u1',
    createdAt: '2026-07-01T00:00:00.000Z',
  },
  {
    id: 'rfp2',
    title: 'Cloud Infrastructure Provider',
    description: 'Selection of cloud infrastructure provider for global deployment.',
    category: 'IT Infrastructure',
    status: 'Evaluation',
    endDate: '2026-08-15',
    createdBy: 'u1',
    createdAt: '2026-06-15T00:00:00.000Z',
  },
  {
    id: 'rfp3',
    title: 'Office Renovation Contractor',
    description: 'Procurement of construction contractor for headquarters renovation.',
    category: 'Construction',
    status: 'Draft',
    endDate: '2026-12-01',
    createdBy: 'u1',
    createdAt: '2026-07-10T00:00:00.000Z',
  },
];

const MOCK_MILESTONES: Milestone[] = [
  { id: 'ms1', rfpId: 'rfp1', title: 'RFP Published', dueDate: '2026-07-01', status: 'Completed' },
  { id: 'ms2', rfpId: 'rfp1', title: 'Proposal Submission Deadline', dueDate: '2026-07-31', status: 'Completed' },
  { id: 'ms3', rfpId: 'rfp1', title: 'Vendor Demos', dueDate: '2026-08-15', status: 'In Progress' },
  { id: 'ms4', rfpId: 'rfp1', title: 'Final Selection', dueDate: '2026-09-30', status: 'Pending' },
  { id: 'ms5', rfpId: 'rfp2', title: 'Technical Evaluation', dueDate: '2026-07-20', status: 'Completed' },
  { id: 'ms6', rfpId: 'rfp2', title: 'POC Deployment', dueDate: '2026-08-01', status: 'In Progress' },
  { id: 'ms7', rfpId: 'rfp2', title: 'Final Decision', dueDate: '2026-08-15', status: 'Pending' },
];

const MOCK_DIMENSIONS: EvaluationDimension[] = [
  // RFP 1 — IT Software: RFP Response + Demo + POC
  { id: 'dim1', rfpId: 'rfp1', name: 'RFP Response', weight: 40, order: 1 },
  { id: 'dim2', rfpId: 'rfp1', name: 'Live Demo', weight: 35, order: 2 },
  { id: 'dim3', rfpId: 'rfp1', name: 'POC Results', weight: 25, order: 3 },
  // RFP 2 — Infrastructure: Technical + Price + Support
  { id: 'dim4', rfpId: 'rfp2', name: 'Technical Capability', weight: 50, order: 1 },
  { id: 'dim5', rfpId: 'rfp2', name: 'Pricing', weight: 30, order: 2 },
  { id: 'dim6', rfpId: 'rfp2', name: 'Support & SLA', weight: 20, order: 3 },
  // RFP 3 — Construction: Technical + Price + Site Visit
  { id: 'dim7', rfpId: 'rfp3', name: 'Technical Proposal', weight: 50, order: 1 },
  { id: 'dim8', rfpId: 'rfp3', name: 'Price Bid', weight: 30, order: 2 },
  { id: 'dim9', rfpId: 'rfp3', name: 'Site Visit', weight: 20, order: 3 },
];

const MOCK_RFP_EVALUATORS: RfpEvaluator[] = [
  { rfpId: 'rfp1', userId: 'u1', role: 'Admin' },
  { rfpId: 'rfp1', userId: 'u2', role: 'Evaluator' },
  { rfpId: 'rfp1', userId: 'u3', role: 'Evaluator' },
  { rfpId: 'rfp2', userId: 'u1', role: 'Admin' },
  { rfpId: 'rfp2', userId: 'u3', role: 'Evaluator' },
  { rfpId: 'rfp3', userId: 'u1', role: 'Admin' },
];

const MOCK_VENDORS: Vendor[] = [
  { id: 'v1', name: 'Workday HR', contact: 'sales@workday.com' },
  { id: 'v2', name: 'BambooHR', contact: 'sales@bamboohr.com' },
  { id: 'v3', name: 'AWS', contact: 'aws@amazon.com' },
  { id: 'v4', name: 'Google Cloud', contact: 'gcp@google.com' },
  { id: 'v5', name: 'Azure', contact: 'azure@microsoft.com' },
  { id: 'v6', name: 'BuildCorp', contact: 'info@buildcorp.com' },
];

const MOCK_RFP_VENDORS: RfpVendor[] = [
  { rfpId: 'rfp1', vendorId: 'v1', status: 'Demo Completed' },
  { rfpId: 'rfp1', vendorId: 'v2', status: 'Proposal Submitted' },
  { rfpId: 'rfp2', vendorId: 'v3', status: 'Demo Completed' },
  { rfpId: 'rfp2', vendorId: 'v4', status: 'Demo Completed' },
  { rfpId: 'rfp2', vendorId: 'v5', status: 'Proposal Submitted' },
  { rfpId: 'rfp3', vendorId: 'v6', status: 'Invited' },
];

const MOCK_GROUPS: RequirementGroup[] = [
  { id: 'g1', rfpId: 'rfp1', name: 'Employee Self-Service', weightage: 40 },
  { id: 'g2', rfpId: 'rfp1', name: 'Payroll Integration', weightage: 35 },
  { id: 'g3', rfpId: 'rfp1', name: 'Reporting & Analytics', weightage: 25 },
  { id: 'g4', rfpId: 'rfp2', name: 'Scalability', weightage: 40 },
  { id: 'g5', rfpId: 'rfp2', name: 'Security & Compliance', weightage: 60 },
];

const MOCK_REQUIREMENTS: Requirement[] = [
  { id: 'r1', groupId: 'g1', rfpId: 'rfp1', code: 'ESS-1', title: 'Mobile App', description: 'Native mobile app for iOS and Android.', itemWeightage: 2 },
  { id: 'r2', groupId: 'g1', rfpId: 'rfp1', code: 'ESS-2', title: 'Time Off Requests', description: 'Easy workflow for time off management.', itemWeightage: 1 },
  { id: 'r3', groupId: 'g1', rfpId: 'rfp1', code: 'ESS-3', title: 'Employee Directory', description: 'Searchable org-wide employee directory.', itemWeightage: 1 },
  { id: 'r4', groupId: 'g2', rfpId: 'rfp1', code: 'PAY-1', title: 'API Integration', description: 'REST API for custom payroll integrations.', itemWeightage: 2 },
  { id: 'r5', groupId: 'g2', rfpId: 'rfp1', code: 'PAY-2', title: 'Multi-currency', description: 'Support for multi-currency payroll.', itemWeightage: 1 },
  { id: 'r6', groupId: 'g3', rfpId: 'rfp1', code: 'RPT-1', title: 'Custom Dashboards', description: 'User-configurable dashboards.', itemWeightage: 1 },
  { id: 'r7', groupId: 'g4', rfpId: 'rfp2', code: 'SCA-1', title: 'Auto-scaling', description: 'Compute auto-scaling capabilities.', itemWeightage: 2 },
  { id: 'r8', groupId: 'g4', rfpId: 'rfp2', code: 'SCA-2', title: 'Global Regions', description: 'Availability in multiple global regions.', itemWeightage: 1 },
  { id: 'r9', groupId: 'g5', rfpId: 'rfp2', code: 'SEC-1', title: 'KMS', description: 'Key management service.', itemWeightage: 2 },
  { id: 'r10', groupId: 'g5', rfpId: 'rfp2', code: 'SEC-2', title: 'SOC2 Compliance', description: 'SOC2 Type II certification.', itemWeightage: 2 },
];

const generateInitialScores = (): Scorecard[] => {
  const scores: Scorecard[] = [];
  const scoreValues = [1.0, 0.5, 1.0, 0.0, 0.5, 1.0, 0.5, 0.0];

  // Generate scores for RFP 1
  const rfp1Vendors = ['v1', 'v2'];
  const rfp1Reqs = ['r1', 'r2', 'r3', 'r4', 'r5', 'r6'];
  const rfp1Dims = ['dim1', 'dim2', 'dim3'];

  rfp1Vendors.forEach((vid, vIdx) => {
    rfp1Reqs.forEach((rid, rIdx) => {
      const dimScores: Record<string, number> = {};
      rfp1Dims.forEach((did, dIdx) => {
        dimScores[did] = scoreValues[(vIdx + rIdx + dIdx) % scoreValues.length];
      });
      scores.push({
        id: `sc_${vid}_${rid}`,
        rfpId: 'rfp1',
        evaluatorId: 'u1',
        vendorId: vid,
        requirementId: rid,
        dimensionScores: dimScores,
        comments: '',
      });
    });
  });

  // Generate scores for RFP 2
  const rfp2Vendors = ['v3', 'v4', 'v5'];
  const rfp2Reqs = ['r7', 'r8', 'r9', 'r10'];
  const rfp2Dims = ['dim4', 'dim5', 'dim6'];

  rfp2Vendors.forEach((vid, vIdx) => {
    rfp2Reqs.forEach((rid, rIdx) => {
      const dimScores: Record<string, number> = {};
      rfp2Dims.forEach((did, dIdx) => {
        dimScores[did] = scoreValues[(vIdx + rIdx + dIdx + 2) % scoreValues.length];
      });
      scores.push({
        id: `sc_${vid}_${rid}`,
        rfpId: 'rfp2',
        evaluatorId: 'u1',
        vendorId: vid,
        requirementId: rid,
        dimensionScores: dimScores,
        comments: '',
      });
    });
  });

  return scores;
};

// ──────────────────────────── Zustand Store ────────────────────────────

export const useEvaluationStore = create<EvaluationState>((set, get) => ({
  // ── Current context ──
  currentUserId: 'u1',
  setCurrentUserId: (id) => set({ currentUserId: id }),
  currentRfpId: 'rfp1',
  setCurrentRfpId: (id) => set({ currentRfpId: id }),

  // ── Entity collections ──
  users: MOCK_USERS,
  rfps: MOCK_RFPS,
  milestones: MOCK_MILESTONES,
  evaluationDimensions: MOCK_DIMENSIONS,
  rfpEvaluators: MOCK_RFP_EVALUATORS,
  vendors: MOCK_VENDORS,
  rfpVendors: MOCK_RFP_VENDORS,
  requirementGroups: MOCK_GROUPS,
  requirements: MOCK_REQUIREMENTS,
  scorecards: generateInitialScores(),

  // ── RFP CRUD ──
  addRfp: (rfp) => {
    const id = `rfp_${Date.now()}`;
    set((s) => ({
      rfps: [...s.rfps, { ...rfp, id, createdAt: new Date().toISOString() }],
    }));
    return id;
  },
  updateRfp: (id, partial) =>
    set((s) => ({ rfps: s.rfps.map((r) => (r.id === id ? { ...r, ...partial } : r)) })),
  deleteRfp: (id) =>
    set((s) => ({
      rfps: s.rfps.filter((r) => r.id !== id),
      milestones: s.milestones.filter((m) => m.rfpId !== id),
      evaluationDimensions: s.evaluationDimensions.filter((d) => d.rfpId !== id),
      rfpEvaluators: s.rfpEvaluators.filter((e) => e.rfpId !== id),
      rfpVendors: s.rfpVendors.filter((v) => v.rfpId !== id),
      requirementGroups: s.requirementGroups.filter((g) => g.rfpId !== id),
      requirements: s.requirements.filter((r) => r.rfpId !== id),
      scorecards: s.scorecards.filter((sc) => sc.rfpId !== id),
    })),

  // ── Milestone CRUD ──
  addMilestone: (rfpId, title, dueDate) =>
    set((s) => ({
      milestones: [
        ...s.milestones,
        { id: `ms_${Date.now()}`, rfpId, title, dueDate, status: 'Pending' },
      ],
    })),
  updateMilestone: (id, partial) =>
    set((s) => ({
      milestones: s.milestones.map((m) => (m.id === id ? { ...m, ...partial } : m)),
    })),
  deleteMilestone: (id) =>
    set((s) => ({ milestones: s.milestones.filter((m) => m.id !== id) })),

  // ── Evaluation Dimensions ──
  addDimension: (rfpId, name, weight) =>
    set((s) => {
      const existing = s.evaluationDimensions.filter((d) => d.rfpId === rfpId);
      return {
        evaluationDimensions: [
          ...s.evaluationDimensions,
          { id: `dim_${Date.now()}`, rfpId, name, weight, order: existing.length + 1 },
        ],
      };
    }),
  updateDimension: (id, partial) =>
    set((s) => ({
      evaluationDimensions: s.evaluationDimensions.map((d) =>
        d.id === id ? { ...d, ...partial } : d,
      ),
    })),
  deleteDimension: (id) =>
    set((s) => ({
      evaluationDimensions: s.evaluationDimensions.filter((d) => d.id !== id),
    })),

  // ── Team / Evaluators ──
  assignEvaluator: (rfpId, userId, role) =>
    set((s) => {
      const exists = s.rfpEvaluators.find(
        (e) => e.rfpId === rfpId && e.userId === userId,
      );
      if (exists) {
        return {
          rfpEvaluators: s.rfpEvaluators.map((e) =>
            e.rfpId === rfpId && e.userId === userId ? { ...e, role } : e,
          ),
        };
      }
      return { rfpEvaluators: [...s.rfpEvaluators, { rfpId, userId, role }] };
    }),
  removeEvaluator: (rfpId, userId) =>
    set((s) => ({
      rfpEvaluators: s.rfpEvaluators.filter(
        (e) => !(e.rfpId === rfpId && e.userId === userId),
      ),
    })),

  // ── Vendor CRUD ──
  addVendor: (name, contact) => {
    const id = `v_${Date.now()}`;
    set((s) => ({ vendors: [...s.vendors, { id, name, contact }] }));
    return id;
  },
  updateVendor: (id, partial) =>
    set((s) => ({
      vendors: s.vendors.map((v) => (v.id === id ? { ...v, ...partial } : v)),
    })),
  deleteVendor: (id) =>
    set((s) => ({
      vendors: s.vendors.filter((v) => v.id !== id),
      rfpVendors: s.rfpVendors.filter((rv) => rv.vendorId !== id),
      scorecards: s.scorecards.filter((sc) => sc.vendorId !== id),
    })),
  assignVendorToRfp: (rfpId, vendorId, status = 'Invited') =>
    set((s) => {
      const exists = s.rfpVendors.find(
        (rv) => rv.rfpId === rfpId && rv.vendorId === vendorId,
      );
      if (exists) return s;
      return { rfpVendors: [...s.rfpVendors, { rfpId, vendorId, status }] };
    }),
  removeVendorFromRfp: (rfpId, vendorId) =>
    set((s) => ({
      rfpVendors: s.rfpVendors.filter(
        (rv) => !(rv.rfpId === rfpId && rv.vendorId === vendorId),
      ),
    })),
  updateRfpVendorStatus: (rfpId, vendorId, status) =>
    set((s) => ({
      rfpVendors: s.rfpVendors.map((rv) =>
        rv.rfpId === rfpId && rv.vendorId === vendorId ? { ...rv, status } : rv,
      ),
    })),

  // ── Requirement Groups (Pillars) ──
  addGroup: (rfpId, name) =>
    set((s) => ({
      requirementGroups: [
        ...s.requirementGroups,
        { id: `g_${Date.now()}`, rfpId, name, weightage: 0 },
      ],
    })),
  editGroup: (groupId, newName) =>
    set((s) => ({
      requirementGroups: s.requirementGroups.map((g) =>
        g.id === groupId ? { ...g, name: newName } : g,
      ),
    })),
  deleteGroup: (groupId) =>
    set((s) => ({
      requirementGroups: s.requirementGroups.filter((g) => g.id !== groupId),
      requirements: s.requirements.filter((r) => r.groupId !== groupId),
    })),
  updateGroupWeightage: (groupId, weightage) =>
    set((s) => ({
      requirementGroups: s.requirementGroups.map((g) =>
        g.id === groupId ? { ...g, weightage } : g,
      ),
    })),

  // ── Requirements ──
  addRequirement: (req) =>
    set((s) => ({
      requirements: [...s.requirements, { ...req, id: `r_${Date.now()}` }],
    })),
  updateRequirement: (id, partial) =>
    set((s) => ({
      requirements: s.requirements.map((r) => (r.id === id ? { ...r, ...partial } : r)),
    })),
  deleteRequirement: (id) =>
    set((s) => ({
      requirements: s.requirements.filter((r) => r.id !== id),
      scorecards: s.scorecards.filter((sc) => sc.requirementId !== id),
    })),

  // ── User CRUD ──
  addUser: (user) =>
    set((s) => ({ users: [...s.users, { ...user, id: `u_${Date.now()}` }] })),
  updateUser: (id, partial) =>
    set((s) => ({
      users: s.users.map((u) => (u.id === id ? { ...u, ...partial } : u)),
    })),
  deleteUser: (id) =>
    set((s) => ({
      users: s.users.filter((u) => u.id !== id),
      rfpEvaluators: s.rfpEvaluators.filter((e) => e.userId !== id),
    })),

  // ── Scoring ──
  updateDimensionScore: (rfpId, vendorId, requirementId, dimensionId, score) =>
    set((s) => {
      const evaluatorId = s.currentUserId;
      const idx = s.scorecards.findIndex(
        (sc) =>
          sc.vendorId === vendorId &&
          sc.requirementId === requirementId &&
          sc.evaluatorId === evaluatorId,
      );
      if (idx >= 0) {
        const updated = [...s.scorecards];
        updated[idx] = {
          ...updated[idx],
          dimensionScores: { ...updated[idx].dimensionScores, [dimensionId]: score },
        };
        return { scorecards: updated };
      }
      return {
        scorecards: [
          ...s.scorecards,
          {
            id: `sc_${vendorId}_${requirementId}_${Date.now()}`,
            rfpId,
            evaluatorId,
            vendorId,
            requirementId,
            dimensionScores: { [dimensionId]: score },
            comments: '',
          },
        ],
      };
    }),

  updateComment: (rfpId, vendorId, requirementId, comments) =>
    set((s) => {
      const evaluatorId = s.currentUserId;
      const idx = s.scorecards.findIndex(
        (sc) =>
          sc.vendorId === vendorId &&
          sc.requirementId === requirementId &&
          sc.evaluatorId === evaluatorId,
      );
      if (idx >= 0) {
        const updated = [...s.scorecards];
        updated[idx] = { ...updated[idx], comments };
        return { scorecards: updated };
      }
      return {
        scorecards: [
          ...s.scorecards,
          {
            id: `sc_${vendorId}_${requirementId}_${Date.now()}`,
            rfpId,
            evaluatorId,
            vendorId,
            requirementId,
            dimensionScores: {},
            comments,
          },
        ],
      };
    }),

  // ── Import ──
  importVendors: (data) =>
    set((s) => ({
      vendors: [
        ...s.vendors,
        ...data.map((d, i) => ({
          id: `v_imp_${Date.now()}_${i}`,
          name: d.name,
          contact: d.contact,
        })),
      ],
    })),
  importRequirements: (rfpId, groupId, data) =>
    set((s) => ({
      requirements: [
        ...s.requirements,
        ...data.map((d, i) => ({
          id: `r_imp_${Date.now()}_${i}`,
          groupId,
          rfpId,
          code: d.code,
          title: d.title,
          description: d.description,
          itemWeightage: d.itemWeightage,
        })),
      ],
    })),

  // ── Computed helpers ──
  getCurrentUserRole: () => {
    const { currentUserId, currentRfpId, rfpEvaluators, users } = get();
    const user = users.find((u) => u.id === currentUserId);
    if (user?.globalRole === 'SystemAdmin') return 'Admin';
    const rfpRole = rfpEvaluators.find(
      (e) => e.rfpId === currentRfpId && e.userId === currentUserId,
    );
    return rfpRole ? rfpRole.role : null;
  },
}));
