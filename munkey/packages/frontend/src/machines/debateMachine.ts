import { setup, assign } from 'xstate';
import type { DebateState, DebateStage, SpeakerQueueState, TimerState, Motion, MotionType } from '@munkey/shared';

interface DebateMachineContext {
    committeeId: string;
    stage: DebateStage;
    previousStage?: DebateStage;
    currentTopic?: string;
    quorumMet: boolean;
    speakerQueue: SpeakerQueueState;
    timerState: TimerState;
    activeMotions: Motion[];
}

type DebateMachineEvent =
    | { type: 'COMPLETE_ROLL_CALL' }
    | { type: 'SET_AGENDA'; topic: string }
    | { type: 'START_MOD_CAUCUS'; totalTime: number; speakingTime: number }
    | { type: 'START_UNMOD_CAUCUS'; totalTime: number }
    | { type: 'END_CAUCUS' }
    | { type: 'CLOSE_DEBATE' }
    | { type: 'START_VOTING' }
    | { type: 'COMPLETE_VOTING' }
    | { type: 'SUSPEND' }
    | { type: 'RESUME' }
    | { type: 'ADJOURN' }
    | { type: 'SYNC'; state: DebateState };

const defaultTimer: TimerState = {
    speech: { status: 'idle', durationSeconds: 120 },
    caucus: { status: 'idle', durationSeconds: 600 },
};

const defaultQueue: SpeakerQueueState = {
    queueType: 'gsl',
    speakers: [],
    currentSpeakerIndex: 0,
};

export const debateMachine = setup({
    types: {
        context: {} as DebateMachineContext,
        events: {} as DebateMachineEvent,
    },
    guards: {
        quorumMet: ({ context }) => context.quorumMet,
        topicSelected: ({ context }) => !!context.currentTopic,
    },
}).createMachine({
    id: 'debate',
    initial: 'roll_call',
    context: {
        committeeId: '',
        stage: 'roll_call',
        quorumMet: false,
        speakerQueue: defaultQueue,
        timerState: defaultTimer,
        activeMotions: [],
    },
    on: {
        SYNC: {
            actions: assign(({ event }) => ({
                stage: event.state.stage,
                previousStage: event.state.previousStage,
                currentTopic: event.state.currentTopic,
                quorumMet: event.state.quorumMet,
                speakerQueue: event.state.speakerQueue,
                timerState: event.state.timerState,
                activeMotions: event.state.activeMotions,
            })),
        },
    },
    states: {
        roll_call: {
            on: {
                COMPLETE_ROLL_CALL: {
                    target: 'agenda_setting',
                    guard: 'quorumMet',
                    actions: assign({ stage: 'agenda_setting', previousStage: 'roll_call' }),
                },
            },
        },
        agenda_setting: {
            on: {
                SET_AGENDA: {
                    target: 'gsl',
                    actions: assign(({ event }) => ({
                        stage: 'gsl' as DebateStage,
                        previousStage: 'agenda_setting' as DebateStage,
                        currentTopic: event.topic,
                    })),
                },
            },
        },
        gsl: {
            on: {
                START_MOD_CAUCUS: {
                    target: 'moderated_caucus',
                    actions: assign({ stage: 'moderated_caucus', previousStage: 'gsl' }),
                },
                START_UNMOD_CAUCUS: {
                    target: 'unmoderated_caucus',
                    actions: assign({ stage: 'unmoderated_caucus', previousStage: 'gsl' }),
                },
                CLOSE_DEBATE: { target: 'voting', actions: assign({ stage: 'voting', previousStage: 'gsl' }) },
                SUSPEND: { target: 'suspended', actions: assign({ stage: 'suspended', previousStage: 'gsl' }) },
                ADJOURN: { target: 'adjourned', actions: assign({ stage: 'adjourned', previousStage: 'gsl' }) },
            },
        },
        moderated_caucus: {
            on: {
                END_CAUCUS: { target: 'gsl', actions: assign({ stage: 'gsl', previousStage: 'moderated_caucus' }) },
                SUSPEND: { target: 'suspended', actions: assign({ stage: 'suspended', previousStage: 'moderated_caucus' }) },
            },
        },
        unmoderated_caucus: {
            on: {
                END_CAUCUS: { target: 'gsl', actions: assign({ stage: 'gsl', previousStage: 'unmoderated_caucus' }) },
                SUSPEND: { target: 'suspended', actions: assign({ stage: 'suspended', previousStage: 'unmoderated_caucus' }) },
            },
        },
        voting: {
            on: {
                COMPLETE_VOTING: { target: 'gsl', actions: assign({ stage: 'gsl', previousStage: 'voting' }) },
            },
        },
        suspended: {
            on: {
                RESUME: {
                    target: 'gsl', // simplified — real impl restores from snapshot
                    actions: assign(({ context }) => ({
                        stage: (context.previousStage ?? 'gsl') as DebateStage,
                    })),
                },
                ADJOURN: { target: 'adjourned', actions: assign({ stage: 'adjourned' }) },
            },
        },
        adjourned: { type: 'final' },
    },
});
