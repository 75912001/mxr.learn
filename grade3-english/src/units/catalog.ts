import type { KnowledgePoint, UnitDefinition } from '../types/curriculum';
import { TERM1_UNITS } from './term1Units';
import { TERM2_UNITS } from './term2Units';

export const GRADE3_ENGLISH_UNITS: UnitDefinition[] = [...TERM1_UNITS, ...TERM2_UNITS];

export function getUnitById(unitId: string): UnitDefinition | undefined {
  return GRADE3_ENGLISH_UNITS.find((u) => u.id === unitId);
}

export function getKnowledgePointById(kpId: string): {
  unit: UnitDefinition;
  kp: KnowledgePoint;
} | null {
  for (const unit of GRADE3_ENGLISH_UNITS) {
    const kp = unit.knowledgePoints.find((k) => k.id === kpId);
    if (kp) return { unit, kp };
  }
  return null;
}

export function getAllKnowledgePoints(): KnowledgePoint[] {
  return GRADE3_ENGLISH_UNITS.flatMap((u) => u.knowledgePoints);
}
