/**
 * Local Express dev server that calls service layer directly.
 * Bypasses Middy/Lambda entirely for local development.
 *
 * Usage: node --import tsx src/local-server.ts
 */
import express, { type Request, type Response, type NextFunction } from 'express';
import cors from 'cors';
import jwt from 'jsonwebtoken';
import { v4 as uuid } from 'uuid';
import type { Role, Tier, User } from '@munkey/shared';

// Services
import { ConferenceService } from './services/conference-service.js';
import { RollCallService } from './services/rollcall-service.js';
import { SpeakerService } from './services/speaker-service.js';
import { MotionService } from './services/motion-service.js';
import { VotingService } from './services/voting-service.js';
import { ResolutionService } from './services/resolution-service.js';
import { DebateService } from './services/debate-service.js';
import { DynamoCommitteeRepo } from './repositories/dynamodb/dynamo-committee-repo.js';

const app = express();
const PORT = 3200;
const LOCAL_JWT_SECRET = 'munkey-local-dev-secret-do-not-use-in-prod';

app.use(cors({ origin: '*', credentials: true }));
app.use(express.json());

/** Extract a route param as string (Express 5 types params as string | string[]) */
function p(val: string | string[] | undefined): string {
    if (Array.isArray(val)) return val[0] ?? '';
    return val ?? '';
}

// ─── In-memory user store ─────────────────────────────────────────────
interface LocalUser { userId: string; email: string; name: string; password: string; role: Role; tier: Tier }
const localUsers = new Map<string, LocalUser>();

function generateToken(user: LocalUser): string {
    return jwt.sign(
        { sub: user.userId, email: user.email, name: user.name, 'custom:role': user.role, 'custom:tier': user.tier },
        LOCAL_JWT_SECRET,
        { expiresIn: '24h' },
    );
}

// ─── Auth middleware for local dev ────────────────────────────────────
interface AuthRequest extends Request {
    auth?: { userId: string; email: string; role: Role; tier: Tier };
}

function localAuth(req: AuthRequest, res: Response, next: NextFunction) {
    const authHeader = req.headers.authorization;
    if (!authHeader?.startsWith('Bearer ')) {
        return res.status(401).json({ error: { code: 'UNAUTHORIZED', message: 'Missing token' } });
    }
    try {
        const decoded = jwt.verify(authHeader.slice(7), LOCAL_JWT_SECRET) as any;
        req.auth = { userId: decoded.sub, email: decoded.email, role: decoded['custom:role'], tier: decoded['custom:tier'] };
        next();
    } catch {
        return res.status(401).json({ error: { code: 'UNAUTHORIZED', message: 'Invalid token' } });
    }
}

// Error wrapper
function wrap(fn: (req: AuthRequest, res: Response) => Promise<void>) {
    return async (req: AuthRequest, res: Response) => {
        try {
            await fn(req, res);
        } catch (err: any) {
            const status = err.statusCode ?? 500;
            const code = err.code ?? 'INTERNAL_ERROR';
            console.error(`[ERROR] ${req.method} ${req.path}:`, err.message);
            res.status(status).json({ error: { code, message: err.message } });
        }
    };
}

// ─── Service instances ────────────────────────────────────────────────
const conferenceService = new ConferenceService();
const rollCallService = new RollCallService();
const speakerService = new SpeakerService();
const motionService = new MotionService();
const votingService = new VotingService();
const resolutionService = new ResolutionService();
const debateService = new DebateService();
const committeeRepo = new DynamoCommitteeRepo();

// ─── Seed demo users on startup ───────────────────────────────────────
const seedUsers: LocalUser[] = [
    { userId: 'user-demo-chair', email: 'chair@demo.com', name: 'Demo Chair', password: 'demo1234', role: 'chair', tier: 'free' },
    { userId: 'user-demo-admin', email: 'admin@demo.com', name: 'Demo Admin', password: 'demo1234', role: 'admin', tier: 'premium' },
    { userId: 'user-demo-delegate', email: 'delegate@demo.com', name: 'Demo Delegate', password: 'demo1234', role: 'delegate', tier: 'free' },
];
seedUsers.forEach((u) => { localUsers.set(u.email, u); console.log(`[SEED] ${u.email} / ${u.password} (${u.role})`); });

// ═══════════════════════════════════════════════════════════════════════
// AUTH (public — no token required)
// ═══════════════════════════════════════════════════════════════════════

app.post('/api/auth/register', wrap(async (req, res) => {
    const { name, email, password } = req.body;
    if (!name || !email || !password) {
        return void res.status(400).json({ error: { code: 'VALIDATION_ERROR', message: 'Name, email, and password required' } });
    }
    if (localUsers.has(email)) {
        return void res.status(409).json({ error: { code: 'CONFLICT', message: 'User already exists' } });
    }
    const userId = `user-${uuid()}`;
    const user: LocalUser = { userId, email, name, password, role: 'chair', tier: 'free' };
    localUsers.set(email, user);
    console.log(`[AUTH] Registered: ${email} → ${userId}`);
    res.status(201).json({ message: 'Registration successful', userId });
}));

app.post('/api/auth/login', wrap(async (req, res) => {
    const { email, password } = req.body;
    const user = localUsers.get(email);
    if (!user || user.password !== password) {
        return void res.status(401).json({ error: { code: 'AUTH_ERROR', message: 'Invalid credentials' } });
    }
    const token = generateToken(user);
    console.log(`[AUTH] Login: ${email}`);
    res.json({
        user: { userId: user.userId, email: user.email, name: user.name, role: user.role },
        tier: user.tier,
        accessToken: token,
    });
}));

app.post('/api/auth/join', wrap(async (req, res) => {
    // Simplified join — creates a session-scoped delegate
    const { pin, countryName, displayName } = req.body;
    // For local dev, just return a mock response
    res.json({ committeeId: 'local-committee', conferenceId: 'local-conf', committeeName: 'Test Committee', delegateId: `del-${uuid()}` });
}));

// ═══════════════════════════════════════════════════════════════════════
// CONFERENCES (authenticated)
// ═══════════════════════════════════════════════════════════════════════

app.post('/api/conferences', localAuth, wrap(async (req: AuthRequest, res) => {
    const conf = await conferenceService.create({ ...req.body, createdBy: req.auth!.userId });
    res.status(201).json(conf);
}));

app.get('/api/conferences/:id', localAuth, wrap(async (req, res) => {
    const conf = await conferenceService.getById(p(req.params.id));
    res.json(conf);
}));

app.put('/api/conferences/:id', localAuth, wrap(async (req, res) => {
    const conf = await conferenceService.update({ ...req.body, conferenceId: p(req.params.id) });
    res.json(conf);
}));

app.get('/api/conferences/:id/dashboard', localAuth, wrap(async (req, res) => {
    const conf = await conferenceService.getById(p(req.params.id));
    const committees = await committeeRepo.listByConference(p(req.params.id));
    res.json({ conference: conf, committees });
}));

app.post('/api/conferences/:id/committees', localAuth, wrap(async (req: AuthRequest, res) => {
    const committee = await conferenceService.addCommittee(p(req.params.id), { ...req.body, chairUserId: req.auth!.userId });
    res.status(201).json(committee);
}));

// User's conferences list
app.get('/api/conferences', localAuth, wrap(async (req: AuthRequest, res) => {
    const conferences = await conferenceService.listByUser(req.auth!.userId);
    res.json({ conferences });
}));

app.get('/api/user/conferences', localAuth, wrap(async (req: AuthRequest, res) => {
    const conferences = await conferenceService.listByUser(req.auth!.userId);
    res.json(conferences);
}));

// ═══════════════════════════════════════════════════════════════════════
// COMMITTEES
// ═══════════════════════════════════════════════════════════════════════

app.get('/api/committees/:id/state', localAuth, wrap(async (req, res) => {
    // Return a full DebateState with all required fields
    const defaultState = {
        committeeId: p(req.params.id),
        stage: 'roll_call',
        quorumMet: false,
        currentTopic: undefined,
        speakerQueue: {
            queueType: 'gsl',
            speakers: [],
            currentSpeakerIndex: -1,
        },
        activeMotions: [],
        timerState: {
            speech: { status: 'idle', durationSeconds: 120 },
            caucus: { status: 'idle', durationSeconds: 600 },
        },
        updatedAt: new Date().toISOString(),
    };
    res.json(defaultState);
}));

app.post('/api/committees/:id/transition', localAuth, wrap(async (req, res) => {
    await debateService.transition(p(req.params.id), req.body.from, req.body.to, req.body.context);
    res.json({ success: true });
}));

app.post('/api/committees/:id/timer', localAuth, wrap(async (req, res) => {
    const { action, timer, adjustment } = req.body;
    // Return acknowledgment — actual timer state is managed client-side
    res.json({ success: true, action, timer, adjustment });
}));

// ═══════════════════════════════════════════════════════════════════════
// ROLL CALL
// ═══════════════════════════════════════════════════════════════════════

app.get('/api/committees/:id/rollcall', localAuth, wrap(async (req, res) => {
    const delegates = await rollCallService.getAttendance(p(req.params.id));
    res.json(delegates);
}));

app.put('/api/committees/:id/rollcall/:delegateId', localAuth, wrap(async (req, res) => {
    await rollCallService.updateAttendance(p(req.params.id), p(req.params.delegateId), req.body.status);
    res.json({ success: true });
}));

app.post('/api/committees/:id/rollcall/set-all', localAuth, wrap(async (req, res) => {
    await rollCallService.setAll(p(req.params.id), req.body.status);
    res.json({ success: true });
}));

app.post('/api/committees/:id/rollcall/reset', localAuth, wrap(async (req, res) => {
    await rollCallService.reset(p(req.params.id));
    res.json({ success: true });
}));

app.post('/api/committees/:id/rollcall/complete', localAuth, wrap(async (req, res) => {
    const quorum = await rollCallService.completeRollCall(p(req.params.id));
    res.json(quorum);
}));

// ═══════════════════════════════════════════════════════════════════════
// SPEAKERS
// ═══════════════════════════════════════════════════════════════════════

app.post('/api/committees/:id/speakers', localAuth, wrap(async (req, res) => {
    await speakerService.addSpeaker(p(req.params.id), req.body.delegateId, req.body.countryName);
    res.json({ success: true });
}));

app.post('/api/committees/:id/speakers/next', localAuth, wrap(async (req, res) => {
    const queue = await speakerService.nextSpeaker(p(req.params.id));
    res.json(queue);
}));

app.delete('/api/committees/:id/speakers/:delegateId', localAuth, wrap(async (req, res) => {
    await speakerService.removeSpeaker(p(req.params.id), p(req.params.delegateId));
    res.json({ success: true });
}));

app.put('/api/committees/:id/speakers/reorder', localAuth, wrap(async (req, res) => {
    await speakerService.reorder(p(req.params.id), req.body.orderedDelegateIds);
    res.json({ success: true });
}));

// ═══════════════════════════════════════════════════════════════════════
// MOTIONS
// ═══════════════════════════════════════════════════════════════════════

app.post('/api/committees/:id/motions', localAuth, wrap(async (req, res) => {
    const motion = await motionService.submit(p(req.params.id), req.body);
    res.status(201).json(motion);
}));

app.get('/api/committees/:id/motions/pending', localAuth, wrap(async (req, res) => {
    const motions = await motionService.listPending(p(req.params.id));
    res.json(motions);
}));

app.get('/api/committees/:id/motions/available', localAuth, wrap(async (req, res) => {
    const types = await motionService.getAvailable(p(req.params.id));
    res.json(types);
}));

app.post('/api/committees/:id/motions/:motionId/approve', localAuth, wrap(async (req, res) => {
    await motionService.approve(p(req.params.id), p(req.params.motionId));
    res.json({ success: true });
}));

app.post('/api/committees/:id/motions/:motionId/deny', localAuth, wrap(async (req, res) => {
    await motionService.deny(p(req.params.id), p(req.params.motionId));
    res.json({ success: true });
}));

// ═══════════════════════════════════════════════════════════════════════
// VOTING
// ═══════════════════════════════════════════════════════════════════════

app.post('/api/committees/:id/votes', localAuth, wrap(async (req, res) => {
    const vote = await votingService.initiate(p(req.params.id), req.body.subject, req.body.majorityRule);
    res.status(201).json(vote);
}));

app.post('/api/committees/:id/votes/:voteId/cast', localAuth, wrap(async (req, res) => {
    await votingService.cast(p(req.params.voteId), req.body.delegateId, req.body.choice);
    res.json({ success: true });
}));

app.post('/api/committees/:id/votes/:voteId/close', localAuth, wrap(async (req, res) => {
    const result = await votingService.close(p(req.params.id), p(req.params.voteId));
    res.json(result);
}));

app.post('/api/votes/:id/cast', localAuth, wrap(async (req, res) => {
    await votingService.cast(p(req.params.id), req.body.delegateId, req.body.choice);
    res.json({ success: true });
}));

app.post('/api/votes/:id/close', localAuth, wrap(async (req, res) => {
    const result = await votingService.close(req.body.committeeId, p(req.params.id));
    res.json(result);
}));

app.post('/api/votes/:id/override', localAuth, wrap(async (req, res) => {
    const result = await votingService.override(req.body.committeeId, p(req.params.id), req.body.yes, req.body.no, req.body.abstain);
    res.json(result);
}));

// ═══════════════════════════════════════════════════════════════════════
// RESOLUTIONS
// ═══════════════════════════════════════════════════════════════════════

app.post('/api/committees/:id/resolutions', localAuth, wrap(async (req, res) => {
    const resolution = await resolutionService.create(p(req.params.id), req.body.authorDelegateId, req.body.content);
    res.status(201).json(resolution);
}));

app.put('/api/resolutions/:id', localAuth, wrap(async (req, res) => {
    await resolutionService.update(req.body.committeeId, p(req.params.id), req.body.content);
    res.json({ success: true });
}));

app.post('/api/resolutions/:id/submit', localAuth, wrap(async (req, res) => {
    await resolutionService.submit(req.body.committeeId, p(req.params.id));
    res.json({ success: true });
}));

app.post('/api/resolutions/:id/approve', localAuth, wrap(async (req, res) => {
    await resolutionService.approve(req.body.committeeId, p(req.params.id));
    res.json({ success: true });
}));

app.post('/api/resolutions/:id/amendments', localAuth, wrap(async (req, res) => {
    // Amendment handling — stub for local dev
    res.status(201).json({ success: true });
}));

app.post('/api/resolutions/:id/validate', localAuth, wrap(async (req, res) => {
    const result = await resolutionService.validate(req.body.committeeId, p(req.params.id));
    res.json(result);
}));

// ═══════════════════════════════════════════════════════════════════════
// LOG / ANALYTICS / EXPORT (stubs for local dev)
// ═══════════════════════════════════════════════════════════════════════

app.get('/api/committees/:id/log', localAuth, wrap(async (req, res) => {
    res.json({ events: [] });
}));

app.get('/api/committees/:id/analytics', localAuth, wrap(async (req, res) => {
    res.json({ byType: {} });
}));

app.get('/api/committees/:id/export/debate-log', localAuth, wrap(async (req, res) => {
    res.json({ url: '#' });
}));

app.get('/api/resolutions/:id/export', localAuth, wrap(async (req, res) => {
    res.json({ url: '#' });
}));

// AI (stubs)
app.post('/api/ai/query', localAuth, wrap(async (req, res) => {
    res.json({ response: 'AI features require AWS Bedrock. Not available in local dev mode.' });
}));

app.post('/api/ai/script', localAuth, wrap(async (req, res) => {
    res.json({ script: 'AI script generation requires AWS Bedrock. Not available in local dev mode.' });
}));

// Press (stubs)
app.post('/api/committees/:id/press/article', localAuth, wrap(async (req, res) => {
    res.status(201).json({ success: true });
}));

app.post('/api/committees/:id/press/breaking', localAuth, wrap(async (req, res) => {
    res.status(201).json({ success: true });
}));

// ═══════════════════════════════════════════════════════════════════════
// START
// ═══════════════════════════════════════════════════════════════════════

app.listen(PORT, () => {
    console.log(`\n🔑 MUN-key Local Dev Server`);
    console.log(`   API:      http://localhost:${PORT}`);
    console.log(`   DynamoDB: ${process.env.DYNAMODB_ENDPOINT ?? 'AWS default'}`);
    console.log(`   Auth:     Local JWT (no Cognito)`);
    console.log(`\n   Register → Login → Create Conference → Add Committee → Share PIN\n`);
});
