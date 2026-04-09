import { DebateStage, MotionType } from '../types';
import { AVAILABLE_MOTIONS } from '../constants/motion-types';

/**
 * BR-4: Context-aware motion availability.
 * Returns which motion types are available for the given debate stage.
 */
export function getAvailableMotions(stage: DebateStage): MotionType[] {
    return AVAILABLE_MOTIONS[stage] ?? [];
}
