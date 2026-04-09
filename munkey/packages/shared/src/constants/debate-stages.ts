import { DebateStage } from '../types';

export const DEBATE_STAGES: readonly DebateStage[] = [
    'roll_call',
    'agenda_setting',
    'gsl',
    'moderated_caucus',
    'unmoderated_caucus',
    'voting',
    'suspended',
    'adjourned',
] as const;

export const DEBATE_STAGE_LABELS: Record<DebateStage, string> = {
    roll_call: 'Roll Call',
    agenda_setting: 'Setting the Agenda',
    gsl: 'General Speakers\' List',
    moderated_caucus: 'Moderated Caucus',
    unmoderated_caucus: 'Unmoderated Caucus',
    voting: 'Voting Procedure',
    suspended: 'Suspended',
    adjourned: 'Adjourned',
};
