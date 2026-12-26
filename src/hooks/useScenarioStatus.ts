import { useMemo } from 'react';
import { useApp } from '../context/AppContext';
import { DEFAULT_WEIGHTS, WEIGHT_PRESETS } from '../utils/scoring';
import type { ParameterKey } from '../types/mar';

const BASELINE_PRESET = WEIGHT_PRESETS.find((p) => p.id === 'balanced');
const BASELINE_RATIO = BASELINE_PRESET?.physicalRatio ?? 60;

export interface ScenarioStatus {
  /** True when weights or ratio deviate from the "Default Seimbang" baseline. */
  isModified: boolean;
  weightsChanged: boolean;
  ratioChanged: boolean;
  /** Human-readable scenario name shown in badges. */
  label: string;
  ratioLabel: string;
  baselineRatio: number;
}

/**
 * Pure UI-derived status of the MCDA scenario (read-only; does not alter scoring logic).
 */
export function useScenarioStatus(): ScenarioStatus {
  const { weights, physicalRatio, activePresetId } = useApp();

  return useMemo(() => {
    const keys = Object.keys(DEFAULT_WEIGHTS) as ParameterKey[];
    const weightsChanged = keys.some((k) => weights[k] !== DEFAULT_WEIGHTS[k]);
    const ratioChanged = physicalRatio !== BASELINE_RATIO;
    const isModified = weightsChanged || ratioChanged;
    const preset = WEIGHT_PRESETS.find((p) => p.id === activePresetId);

    const label = !isModified
      ? 'Default Seimbang'
      : preset && preset.id !== 'balanced'
      ? preset.name
      : 'Bobot Kustom';

    return {
      isModified,
      weightsChanged,
      ratioChanged,
      label,
      ratioLabel: `${physicalRatio}:${100 - physicalRatio}`,
      baselineRatio: BASELINE_RATIO,
    };
  }, [weights, physicalRatio, activePresetId]);
}
