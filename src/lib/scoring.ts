import { RequirementGroup, Requirement, Scorecard, EvaluationDimension } from '../store/evaluationStore';

/**
 * Generalized multi-dimension scoring engine.
 *
 * Formula:
 *   RequirementScore = Σ (DimensionScore_d × DimensionWeight_d%)
 *   PillarScore      = Σ (ReqScore_r × ReqWeight_r) / Σ ReqWeight_r
 *   FinalScore       = Σ (PillarScore_p × PillarWeight_p%)
 */
export function calculateVendorScores(
  vendorId: string,
  groups: RequirementGroup[],
  requirements: Requirement[],
  scorecards: Scorecard[],
  dimensions: EvaluationDimension[],
) {
  // Normalize dimension weights (they should sum to 100, but let's be safe)
  const totalDimWeight = dimensions.reduce((acc, d) => acc + d.weight, 0) || 1;

  // 1. Calculate combined score for each requirement
  const requirementScores: Record<string, number> = {};
  const requirementDimensionBreakdown: Record<string, Record<string, { score: number; weight: number; contribution: number }>> = {};

  requirements.forEach((req) => {
    const scoreRecord = scorecards.find(
      (s) => s.vendorId === vendorId && s.requirementId === req.id,
    );

    let combinedScore = 0;
    const dimBreakdown: Record<string, { score: number; weight: number; contribution: number }> = {};

    dimensions.forEach((dim) => {
      const rawScore = scoreRecord?.dimensionScores?.[dim.id] ?? 0;
      const normalizedWeight = dim.weight / totalDimWeight;
      const contribution = rawScore * normalizedWeight;
      combinedScore += contribution;
      dimBreakdown[dim.id] = {
        score: rawScore,
        weight: dim.weight,
        contribution,
      };
    });

    requirementScores[req.id] = combinedScore;
    requirementDimensionBreakdown[req.id] = dimBreakdown;
  });

  // 2. Calculate group (pillar) scores
  const groupScores: Record<string, number> = {};
  const groupBreakdown: Record<string, { reqId: string; reqTitle: string; reqWeight: number; score: number; contribution: number }[]> = {};
  let finalScore = 0;

  groups.forEach((group) => {
    const groupReqs = requirements.filter((r) => r.groupId === group.id);
    let totalWeight = 0;
    let weightedSum = 0;
    const breakdown: { reqId: string; reqTitle: string; reqWeight: number; score: number; contribution: number }[] = [];

    groupReqs.forEach((req) => {
      const reqScore = requirementScores[req.id] || 0;
      totalWeight += req.itemWeightage;
      weightedSum += reqScore * req.itemWeightage;
      breakdown.push({
        reqId: req.id,
        reqTitle: req.title,
        reqWeight: req.itemWeightage,
        score: reqScore,
        contribution: reqScore * req.itemWeightage,
      });
    });

    const groupScore = totalWeight > 0 ? weightedSum / totalWeight : 0;
    groupScores[group.id] = groupScore;
    groupBreakdown[group.id] = breakdown;

    // 3. Final score aggregation
    finalScore += groupScore * (group.weightage / 100);
  });

  return {
    groupScores,
    groupBreakdown,
    requirementScores,
    requirementDimensionBreakdown,
    finalScore,
  };
}
