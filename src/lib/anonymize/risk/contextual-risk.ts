import { combinationFactors, scoreEntityRisk } from "@/lib/anonymize/risk/risk-scoring";
import { RISK_DISCLAIMER, type DetectedEntity, type RiskAssessment, type RiskLevel } from "@/lib/anonymize/types";

function classify(score: number): RiskLevel {
  if (score >= 8) return "high";
  if (score >= 4) return "moderate";
  return "low";
}

export function assessRisk(originalEntities: DetectedEntity[], outputEntities: DetectedEntity[]): RiskAssessment {
  const remaining = scoreEntityRisk(outputEntities);
  const combinations = combinationFactors(originalEntities);
  const factors = [...combinations, ...remaining.factors].slice(0, 6);
  const score = remaining.score + combinations.reduce((sum, factor) => sum + factor.weight, 0);

  return {
    level: classify(score),
    score,
    factors,
    disclaimer: RISK_DISCLAIMER,
  };
}
