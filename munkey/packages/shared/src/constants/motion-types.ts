import { DebateStage, MajorityRule, MotionType } from '../types';

export interface MotionConfig {
    label: string;
    requiresVote: boolean;
    majorityRule: MajorityRule;
    requiresTopic: boolean;
    requiresTime: boolean;
}

export const MOTION_CONFIGS: Record<MotionType, MotionConfig> = {
    set_agenda: { label: 'Set the Agenda', requiresVote: true, majorityRule: 'simple', requiresTopic: true, requiresTime: false },
    moderated_caucus: { label: 'Moderated Caucus', requiresVote: false, majorityRule: 'simple', requiresTopic: true, requiresTime: true },
    unmoderated_caucus: { label: 'Unmoderated Caucus', requiresVote: false, majorityRule: 'simple', requiresTopic: true, requiresTime: true },
    extend_caucus: { label: 'Extend Caucus', requiresVote: true, majorityRule: 'simple', requiresTopic: false, requiresTime: true },
    close_debate: { label: 'Close Debate', requiresVote: true, majorityRule: 'two_thirds', requiresTopic: false, requiresTime: false },
    suspend_meeting: { label: 'Suspend the Meeting', requiresVote: false, majorityRule: 'simple', requiresTopic: false, requiresTime: false },
    adjourn_meeting: { label: 'Adjourn the Meeting', requiresVote: false, majorityRule: 'simple', requiresTopic: false, requiresTime: false },
};

export const AVAILABLE_MOTIONS: Record<DebateStage, MotionType[]> = {
    roll_call: [],
    agenda_setting: ['set_agenda'],
    gsl: ['moderated_caucus', 'unmoderated_caucus', 'close_debate', 'suspend_meeting', 'adjourn_meeting'],
    moderated_caucus: ['extend_caucus', 'suspend_meeting', 'adjourn_meeting'],
    unmoderated_caucus: ['extend_caucus', 'suspend_meeting', 'adjourn_meeting'],
    voting: ['suspend_meeting', 'adjourn_meeting'],
    suspended: [],
    adjourned: [],
};
