import { create } from 'zustand';

export type Role = 'Admin' | 'Evaluator';

export type User = {
  id: string;
  name: string;
  email: string;
  globalRole: 'SystemAdmin' | 'User';
};

export type Rfp = {
  id: string;
  title: string;
  description: string;
  status: 'Draft' | 'Active' | 'Closed';
  globalRfpWeight: number;
  globalDemoWeight: number;
  createdAt: string;
};

export type RfpEvaluator = {
  rfpId: string;
  userId: string;
  role: Role;
};

export type Vendor = {
  id: string;
  rfpId: string;
  name: string;
  contact: string;
  status: string;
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
  rfpScore: number; // 1.0, 0.5, 0.0
  demoScore: number; // 1.0, 0.5, 0.0
  comments: string;
};

interface EvaluationState {
  currentUserId: string;
  setCurrentUserId: (id: string) => void;
  
  currentRfpId: string;
  setCurrentRfpId: (id: string) => void;

  users: User[];
  rfps: Rfp[];
  rfpEvaluators: RfpEvaluator[];
  
  vendors: Vendor[];
  
  requirementGroups: RequirementGroup[];
  updateGroupWeightage: (groupId: string, weightage: number) => void;
  addGroup: (rfpId: string, name: string) => void;
  editGroup: (groupId: string, newName: string) => void;
  deleteGroup: (groupId: string) => void;
  
  requirements: Requirement[];
  
  updateGlobalWeights: (rfpId: string, rfpWeight: number, demoWeight: number) => void;

  scorecards: Scorecard[];
  updateScore: (rfpId: string, vendorId: string, requirementId: string, type: 'rfpScore' | 'demoScore', score: number, comments?: string) => void;
  updateComment: (rfpId: string, vendorId: string, requirementId: string, comments: string) => void;
  
  // Computed property helper for current user role on active RFP
  getCurrentUserRole: () => Role | null;
}

// Initial mock data setup

const MOCK_USERS: User[] = [
  { id: 'u1', name: 'Alice Admin', email: 'alice@example.com', globalRole: 'SystemAdmin' },
  { id: 'u2', name: 'Bob Evaluator', email: 'bob@example.com', globalRole: 'User' },
];

const MOCK_RFPS: Rfp[] = [
  { id: 'rfp1', title: 'HRIS Software Procurement 2026', description: 'Evaluation of new HR platforms', status: 'Active', globalRfpWeight: 40, globalDemoWeight: 60, createdAt: new Date().toISOString() },
  { id: 'rfp2', title: 'Cloud Infrastructure Provider', description: 'Selection for global cloud deployment', status: 'Active', globalRfpWeight: 50, globalDemoWeight: 50, createdAt: new Date().toISOString() },
];

const MOCK_RFP_EVALUATORS: RfpEvaluator[] = [
  { rfpId: 'rfp1', userId: 'u1', role: 'Admin' },
  { rfpId: 'rfp1', userId: 'u2', role: 'Evaluator' },
  { rfpId: 'rfp2', userId: 'u1', role: 'Admin' },
];

const MOCK_VENDORS: Vendor[] = [
  { id: 'v1', rfpId: 'rfp1', name: 'Workday HR', contact: 'sales@workday.com', status: 'Demo Completed' },
  { id: 'v2', rfpId: 'rfp1', name: 'BambooHR', contact: 'sales@bamboohr.com', status: 'Proposal Submitted' },
  { id: 'v3', rfpId: 'rfp2', name: 'AWS', contact: 'aws@amazon.com', status: 'Demo Completed' },
  { id: 'v4', rfpId: 'rfp2', name: 'Google Cloud', contact: 'gcp@google.com', status: 'Demo Completed' },
];

const MOCK_GROUPS: RequirementGroup[] = [
  // RFP 1
  { id: 'g1', rfpId: 'rfp1', name: 'Employee Self-Service', weightage: 50 },
  { id: 'g2', rfpId: 'rfp1', name: 'Payroll Integration', weightage: 50 },
  // RFP 2
  { id: 'g3', rfpId: 'rfp2', name: 'Scalability', weightage: 40 },
  { id: 'g4', rfpId: 'rfp2', name: 'Security', weightage: 60 },
];

const MOCK_REQUIREMENTS: Requirement[] = [
  // RFP 1 - ESS
  { id: 'r1', groupId: 'g1', code: 'ESS-1', title: 'Mobile App', description: 'Native mobile app for iOS and Android.', itemWeightage: 1 },
  { id: 'r2', groupId: 'g1', code: 'ESS-2', title: 'Time Off Requests', description: 'Easy workflow for time off.', itemWeightage: 1 },
  // RFP 1 - Payroll
  { id: 'r3', groupId: 'g2', code: 'PAY-1', title: 'API Support', description: 'REST API for custom integrations.', itemWeightage: 1 },
  
  // RFP 2 - Scalability
  { id: 'r4', groupId: 'g3', code: 'SCA-1', title: 'Auto-scaling', description: 'Compute auto-scaling.', itemWeightage: 1 },
  // RFP 2 - Security
  { id: 'r5', groupId: 'g4', code: 'SEC-1', title: 'KMS', description: 'Key management service.', itemWeightage: 1 },
];

const generateInitialScores = () => {
  const scores: Scorecard[] = [];
  const deterministicRfp = [1.0, 0.5, 1.0, 0.0, 0.5, 1.0];
  const deterministicDemo = [1.0, 1.0, 0.5, 1.0, 0.0, 0.5];

  // Helper to generate scores for a specific RFP
  const addScoresForRfp = (rfpId: string) => {
    const rfpVendors = MOCK_VENDORS.filter(v => v.rfpId === rfpId);
    const rfpGroups = MOCK_GROUPS.filter(g => g.rfpId === rfpId);
    const rfpReqs = MOCK_REQUIREMENTS.filter(r => rfpGroups.some(g => g.id === r.groupId));

    rfpVendors.forEach((vendor, vIndex) => {
      rfpReqs.forEach((req, rIndex) => {
        const rfpIndex = (rIndex + vIndex) % deterministicRfp.length;
        const demoIndex = (rIndex + vIndex * 2) % deterministicDemo.length;

        scores.push({
          id: `sc_${vendor.id}_${req.id}`,
          rfpId,
          evaluatorId: 'u1', // Admin
          vendorId: vendor.id,
          requirementId: req.id,
          rfpScore: deterministicRfp[rfpIndex],
          demoScore: deterministicDemo[demoIndex],
          comments: '',
        });
      });
    });
  };

  addScoresForRfp('rfp1');
  addScoresForRfp('rfp2');

  return scores;
};

export const useEvaluationStore = create<EvaluationState>((set, get) => ({
  currentUserId: 'u1', // Default to Alice Admin
  setCurrentUserId: (id) => set({ currentUserId: id }),
  
  currentRfpId: 'rfp1',
  setCurrentRfpId: (id) => set({ currentRfpId: id }),

  users: MOCK_USERS,
  rfps: MOCK_RFPS,
  rfpEvaluators: MOCK_RFP_EVALUATORS,
  
  vendors: MOCK_VENDORS,
  
  requirementGroups: MOCK_GROUPS,
  updateGroupWeightage: (groupId, weightage) => set((state) => ({
    requirementGroups: state.requirementGroups.map(g => 
      g.id === groupId ? { ...g, weightage } : g
    )
  })),
  
  addGroup: (rfpId, name) => set((state) => ({
    requirementGroups: [...state.requirementGroups, { id: `g${Date.now()}`, rfpId, name, weightage: 0 }]
  })),
  
  editGroup: (groupId, newName) => set((state) => ({
    requirementGroups: state.requirementGroups.map(g => 
      g.id === groupId ? { ...g, name: newName } : g
    )
  })),
  
  deleteGroup: (groupId) => set((state) => ({
    requirementGroups: state.requirementGroups.filter(g => g.id !== groupId)
  })),

  requirements: MOCK_REQUIREMENTS,

  updateGlobalWeights: (rfpId, rfpWeight, demoWeight) => set((state) => ({
    rfps: state.rfps.map(r => 
      r.id === rfpId ? { ...r, globalRfpWeight: rfpWeight, globalDemoWeight: demoWeight } : r
    )
  })),

  scorecards: generateInitialScores(),
  
  updateScore: (rfpId, vendorId, requirementId, type, score, comments) => set((state) => {
    const evaluatorId = state.currentUserId;
    const existingIndex = state.scorecards.findIndex(s => s.vendorId === vendorId && s.requirementId === requirementId && s.evaluatorId === evaluatorId);
    
    if (existingIndex >= 0) {
      const newScorecards = [...state.scorecards];
      newScorecards[existingIndex] = {
        ...newScorecards[existingIndex],
        [type]: score,
        ...(comments !== undefined ? { comments } : {})
      };
      return { scorecards: newScorecards };
    }
    
    const newScorecard: Scorecard = {
      id: `sc_${vendorId}_${requirementId}_${Date.now()}`,
      rfpId,
      evaluatorId,
      vendorId,
      requirementId,
      rfpScore: type === 'rfpScore' ? score : 0,
      demoScore: type === 'demoScore' ? score : 0,
      comments: comments || '',
    };
    return { scorecards: [...state.scorecards, newScorecard] };
  }),

  updateComment: (rfpId, vendorId, requirementId, comments) => set((state) => {
    const evaluatorId = state.currentUserId;
    const existingIndex = state.scorecards.findIndex(s => s.vendorId === vendorId && s.requirementId === requirementId && s.evaluatorId === evaluatorId);
    if (existingIndex >= 0) {
      const newScorecards = [...state.scorecards];
      newScorecards[existingIndex] = {
        ...newScorecards[existingIndex],
        comments
      };
      return { scorecards: newScorecards };
    }
    return state;
  }),
  
  getCurrentUserRole: () => {
    const { currentUserId, currentRfpId, rfpEvaluators, users } = get();
    const user = users.find(u => u.id === currentUserId);
    if (user?.globalRole === 'SystemAdmin') return 'Admin'; // Admins have global access
    
    const rfpRole = rfpEvaluators.find(e => e.rfpId === currentRfpId && e.userId === currentUserId);
    return rfpRole ? rfpRole.role : null;
  }
}));
