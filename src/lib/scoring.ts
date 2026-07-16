import { RequirementGroup, Requirement, Scorecard } from '../store/evaluationStore';

export function calculateVendorScores(
  vendorId: string,
  groups: RequirementGroup[],
  requirements: Requirement[],
  scorecards: Scorecard[],
  globalRfpWeight: number,
  globalDemoWeight: number
) {
  const rfpW = globalRfpWeight / 100;
  const demoW = globalDemoWeight / 100;

  // 1. Calculate Combined Score for each requirement
  const requirementScores: Record<string, number> = {};
  
  requirements.forEach(req => {
    const scoreRecord = scorecards.find(s => s.vendorId === vendorId && s.requirementId === req.id);
    if (scoreRecord) {
      requirementScores[req.id] = (scoreRecord.rfpScore * rfpW) + (scoreRecord.demoScore * demoW);
    } else {
      // If no score, treat as 0
      requirementScores[req.id] = 0;
    }
  });

  // 2. Calculate Group Scores
  const groupScores: Record<string, number> = {};
  let finalScore = 0;

  groups.forEach(group => {
    const groupReqs = requirements.filter(r => r.groupId === group.id);
    let totalWeight = 0;
    let weightedSum = 0;

    groupReqs.forEach(req => {
      totalWeight += req.itemWeightage;
      weightedSum += (requirementScores[req.id] || 0) * req.itemWeightage;
    });

    let groupScore = 0;
    if (totalWeight > 0) {
      groupScore = weightedSum / totalWeight;
    }
    
    groupScores[group.id] = groupScore;
    
    // 3. Final score aggregation
    finalScore += groupScore * (group.weightage / 100);
  });

  return {
    groupScores,
    finalScore
  };
}
