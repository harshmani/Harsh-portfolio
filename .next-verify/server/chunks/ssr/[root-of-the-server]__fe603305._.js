module.exports = [
"[externals]/crypto [external] (crypto, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("crypto", () => require("crypto"));

module.exports = mod;
}),
"[externals]/fs [external] (fs, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("fs", () => require("fs"));

module.exports = mod;
}),
"[project]/src/lib/server/encryption.ts [app-rsc] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "decryptJson",
    ()=>decryptJson,
    "encryptJson",
    ()=>encryptJson
]);
var __TURBOPACK__imported__module__$5b$externals$5d2f$crypto__$5b$external$5d$__$28$crypto$2c$__cjs$29$__ = __turbopack_context__.i("[externals]/crypto [external] (crypto, cjs)");
;
const ALG = 'aes-256-gcm';
const IV_LENGTH = 12;
function getKey() {
    const hex = process.env.ENCRYPTION_KEY;
    if (!hex || hex.length !== 64) {
        throw new Error('ENCRYPTION_KEY must be a 64-character hex string (32 bytes).');
    }
    return Buffer.from(hex, 'hex');
}
function encryptJson(value) {
    const iv = __TURBOPACK__imported__module__$5b$externals$5d2f$crypto__$5b$external$5d$__$28$crypto$2c$__cjs$29$__["default"].randomBytes(IV_LENGTH);
    const cipher = __TURBOPACK__imported__module__$5b$externals$5d2f$crypto__$5b$external$5d$__$28$crypto$2c$__cjs$29$__["default"].createCipheriv(ALG, getKey(), iv);
    const plaintext = Buffer.from(JSON.stringify(value), 'utf8');
    const encrypted = Buffer.concat([
        cipher.update(plaintext),
        cipher.final()
    ]);
    const tag = cipher.getAuthTag();
    const payload = {
        v: 1,
        alg: ALG,
        iv: iv.toString('base64'),
        tag: tag.toString('base64'),
        data: encrypted.toString('base64')
    };
    return JSON.stringify(payload);
}
function decryptJson(payload) {
    const parsed = typeof payload === 'string' ? JSON.parse(payload) : payload;
    const iv = Buffer.from(parsed.iv, 'base64');
    const tag = Buffer.from(parsed.tag, 'base64');
    const data = Buffer.from(parsed.data, 'base64');
    const decipher = __TURBOPACK__imported__module__$5b$externals$5d2f$crypto__$5b$external$5d$__$28$crypto$2c$__cjs$29$__["default"].createDecipheriv(ALG, getKey(), iv);
    decipher.setAuthTag(tag);
    const decrypted = Buffer.concat([
        decipher.update(data),
        decipher.final()
    ]);
    return JSON.parse(decrypted.toString('utf8'));
}
}),
"[project]/src/lib/server/ensureEnv.ts [app-rsc] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "ensureServerEnv",
    ()=>ensureServerEnv
]);
var __TURBOPACK__imported__module__$5b$externals$5d2f$fs__$5b$external$5d$__$28$fs$2c$__cjs$29$__ = __turbopack_context__.i("[externals]/fs [external] (fs, cjs)");
var __TURBOPACK__imported__module__$5b$externals$5d2f$path__$5b$external$5d$__$28$path$2c$__cjs$29$__ = __turbopack_context__.i("[externals]/path [external] (path, cjs)");
var __TURBOPACK__imported__module__$5b$externals$5d2f$crypto__$5b$external$5d$__$28$crypto$2c$__cjs$29$__ = __turbopack_context__.i("[externals]/crypto [external] (crypto, cjs)");
;
;
;
let ensured = false;
function ensureServerEnv() {
    if (ensured) return;
    ensured = true;
    if (process.env.ENCRYPTION_KEY && process.env.JWT_SECRET) {
        return;
    }
    const root = process.cwd();
    const envLocalPath = __TURBOPACK__imported__module__$5b$externals$5d2f$path__$5b$external$5d$__$28$path$2c$__cjs$29$__["default"].join(root, '.env.local');
    if (__TURBOPACK__imported__module__$5b$externals$5d2f$fs__$5b$external$5d$__$28$fs$2c$__cjs$29$__["default"].existsSync(envLocalPath)) {
        const raw = __TURBOPACK__imported__module__$5b$externals$5d2f$fs__$5b$external$5d$__$28$fs$2c$__cjs$29$__["default"].readFileSync(envLocalPath, 'utf8');
        for (const line of raw.split(/\r?\n/)){
            const trimmed = line.trim();
            if (!trimmed || trimmed.startsWith('#')) continue;
            const eq = trimmed.indexOf('=');
            if (eq === -1) continue;
            const k = trimmed.slice(0, eq).trim();
            const v = trimmed.slice(eq + 1).trim();
            if (!(k in process.env)) {
                process.env[k] = v;
            }
        }
    }
    if (!process.env.ENCRYPTION_KEY || !process.env.JWT_SECRET) {
        const encryptionKey = process.env.ENCRYPTION_KEY || __TURBOPACK__imported__module__$5b$externals$5d2f$crypto__$5b$external$5d$__$28$crypto$2c$__cjs$29$__["default"].randomBytes(32).toString('hex');
        const jwtSecret = process.env.JWT_SECRET || __TURBOPACK__imported__module__$5b$externals$5d2f$crypto__$5b$external$5d$__$28$crypto$2c$__cjs$29$__["default"].randomBytes(48).toString('hex');
        process.env.ENCRYPTION_KEY = encryptionKey;
        process.env.JWT_SECRET = jwtSecret;
        if (!process.env.ADMIN_USERNAME) process.env.ADMIN_USERNAME = 'admin';
        if (!process.env.ADMIN_PASSWORD && !process.env.ADMIN_PASSWORD_HASH) {
            process.env.ADMIN_PASSWORD = 'changeme';
        }
        if (!__TURBOPACK__imported__module__$5b$externals$5d2f$fs__$5b$external$5d$__$28$fs$2c$__cjs$29$__["default"].existsSync(envLocalPath)) {
            __TURBOPACK__imported__module__$5b$externals$5d2f$fs__$5b$external$5d$__$28$fs$2c$__cjs$29$__["default"].writeFileSync(envLocalPath, [
                `ENCRYPTION_KEY=${encryptionKey}`,
                `JWT_SECRET=${jwtSecret}`,
                `ADMIN_USERNAME=${process.env.ADMIN_USERNAME}`,
                `ADMIN_PASSWORD=${process.env.ADMIN_PASSWORD || 'changeme'}`,
                'NEXT_PUBLIC_SITE_URL=http://localhost:3000',
                ''
            ].join('\n'), 'utf8');
        }
    }
}
}),
"[project]/src/lib/defaults.ts [app-rsc] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "DEFAULT_ABOUT_LABELS",
    ()=>DEFAULT_ABOUT_LABELS,
    "DEFAULT_ANALYTICS",
    ()=>DEFAULT_ANALYTICS,
    "DEFAULT_FOOTER_CONFIG",
    ()=>DEFAULT_FOOTER_CONFIG,
    "DEFAULT_HERO_LABELS",
    ()=>DEFAULT_HERO_LABELS,
    "DEFAULT_RESUME_TRACKS",
    ()=>DEFAULT_RESUME_TRACKS,
    "DEFAULT_SECTION_HEADINGS",
    ()=>DEFAULT_SECTION_HEADINGS,
    "DEFAULT_SECTION_ORDER",
    ()=>DEFAULT_SECTION_ORDER,
    "DEFAULT_SECTION_VISIBILITY",
    ()=>DEFAULT_SECTION_VISIBILITY,
    "DEFAULT_SEO_CONFIG",
    ()=>DEFAULT_SEO_CONFIG,
    "DEFAULT_SITE_META",
    ()=>DEFAULT_SITE_META
]);
const DEFAULT_SECTION_VISIBILITY = {
    hero: true,
    about: true,
    achievements: true,
    skills: true,
    experience: true,
    projects: true,
    anime: true,
    novels: true,
    contact: true
};
const DEFAULT_SECTION_ORDER = [
    'about',
    'achievements',
    'skills',
    'experience',
    'projects',
    'anime',
    'novels',
    'contact'
];
const DEFAULT_ANALYTICS = {
    pageViews: 0,
    resumeDownloads: 0,
    novelReads: {},
    projectClicks: {},
    updatedAt: ''
};
const DEFAULT_SECTION_HEADINGS = {
    about: {
        filmStripLabel: 'SEC // 01 · ORIGIN ARC & PHILOSOPHY',
        eyebrow: 'Origin Arc // プロフィール',
        title: 'Builder Profile & Philosophy',
        kicker: 'A software engineer shaped by architectural thinking, distributed system patterns, and the relentless drive to ship high-stakes systems.'
    },
    achievements: {
        filmStripLabel: 'SEC // 02 · PRODUCTION WINS & TELEMETRY',
        eyebrow: 'Power Telemetry // 実績',
        title: 'Production Scale & Impact',
        kicker: 'Measured milestones achieved across mission-critical enterprise systems — payroll engines, real-time sync, database optimization, and high-throughput streaming.'
    },
    skills: {
        filmStripLabel: 'SEC // 03 · ARSENAL & TECH STACK',
        eyebrow: 'Loadout // スキルセット',
        title: 'Technical Arsenal & Stack',
        kicker: 'Languages, distributed frameworks, cloud architectures, and databases leveraged across production builds.'
    },
    experience: {
        filmStripLabel: 'SEC // 04 · CAREER TIMELINE',
        eyebrow: 'Career Timeline // 経歴ログ',
        title: 'Battle-Tested Experience',
        kicker: 'Track record of architecting, scaling, and maintaining mission-critical platforms across tech enterprises.'
    },
    projects: {
        filmStripLabel: 'SEC // 05 · SHIPPED PLATFORMS & BUILDS',
        eyebrow: 'Architected Platforms // 開発プロジェクト',
        title: 'Featured Systems & Projects',
        kicker: 'Production platforms, distributed modules, and high-performance business applications engineered from scratch.'
    },
    anime: {
        filmStripLabel: 'SEC // 06 · ANIME VAULT & STORY CANON',
        eyebrow: 'Anime Vault // 世界観',
        title: 'Watched Series & Canon',
        kicker: 'Curated database of masterclass anime series, manga adaptations, and psychological epics that fuel my engineering mindset and creative architecture.'
    },
    novels: {
        filmStripLabel: 'SEC // 07 · NOVEL CODEX & MANUSCRIPTS',
        eyebrow: 'Novel Codex // 小説',
        title: 'Story Ideas & Original Manuscripts',
        kicker: 'Original light-novel concepts, cyberpunk thrillers, and philosophical sci-fi — stored page by page as encrypted JSON. Open a title to read the manuscript.'
    },
    contact: {
        filmStripLabel: 'SEC // 08 · TRANSMISSION LINK',
        eyebrow: 'Transmission Link // 連絡窓口',
        title: 'Initiate Direct Uplink',
        kicker: 'Available for full-time software engineering roles, high-scale architecture consulting, and product engineering initiatives.'
    }
};
const DEFAULT_HERO_LABELS = {
    jpBadge: '// 新世紀・開発',
    experienceLabel: 'Engineering',
    systemUptimeLabel: 'System Uptime',
    animeLoggedLabel: 'Anime Logged',
    resumeButtonLabel: 'Download CV',
    projectsButtonLabel: 'Projects',
    animeButtonLabel: 'Anime Vault',
    scrollCueLabel: 'Explore Profile',
    portraitHudTop: 'ARCHITECT // LVL.99',
    portraitHudBottom: 'FULL-STACK DEV',
    portraitCornerTag: 'OTAKU BUILDER',
    portraitOverlayLabel: 'Creator Profile',
    portraitOverlayNote: 'Building scalable, mission-critical systems with anime-tier dedication and focus.'
};
const DEFAULT_ABOUT_LABELS = {
    ethosBadge: 'ENGINEERING ETHOS',
    specialtyLabel: 'SPECIALTY: DISTRIBUTED ARCHITECTURE & ERP',
    levelTag: '// LVL.99 BUILDER',
    academicBadge: 'Academic Foundation',
    classOfLabel: 'CLASS OF'
};
const DEFAULT_FOOTER_CONFIG = {
    copyrightNote: 'All systems operational.',
    statusText: 'STATUS // 200 OK'
};
const DEFAULT_SITE_META = {
    siteTitle: 'Harsh Mani Singh — Software Engineer',
    siteDescription: 'Harsh Mani Singh — Full-Stack Software Engineer. ERP, HRMS, and real-time platforms.'
};
const DEFAULT_SEO_CONFIG = {
    canonicalBaseUrl: '',
    robotsEnabled: true,
    robotsRules: [
        {
            userAgent: '*',
            allow: [
                '/'
            ],
            disallow: [
                '/admin',
                '/admin/',
                '/api',
                '/api/'
            ]
        }
    ],
    robotsIncludeSitemap: true,
    robotsIncludeYmlSitemap: true,
    sitemapEnabled: true,
    sitemapIncludeHome: true,
    sitemapIncludeResume: true,
    sitemapIncludeProjects: true,
    sitemapIncludeNovels: true,
    sitemapIncludeNotes: true,
    sitemapExcludedPaths: [],
    sitemapExtraUrls: [],
    testingFactor: {
        lastRunAt: '',
        targetUrls: [
            '/',
            '/resume',
            '/notes',
            '/notes/note-ffmpeg-rtsp-recovery',
            '/projects/proj-cctv',
            '/novels/novel-emotional-oxygen'
        ]
    }
};
const DEFAULT_RESUME_TRACKS = [
    {
        slug: 'fullstack',
        label: 'Full-Stack & Real-Time',
        headline: 'Full-Stack Software Engineer (Next.js · React · Node.js · ASP.NET)',
        summary: 'Full-stack engineer shipping low-latency React/Next.js interfaces, adaptive FFmpeg/RTSP streaming pipelines, and enterprise ERP/HRMS platforms with 99.9% production reliability.',
        featuredSkillCategories: [
            'frontend',
            'backend',
            'realtime',
            'Frontend',
            'Backend'
        ],
        featuredProjectIds: [
            'proj-cctv',
            'proj-payroll',
            'proj-apimgr'
        ],
        accentNote: 'Tailored for Full-Stack Product & Real-Time Platform teams'
    },
    {
        slug: 'backend',
        label: 'Backend & ERP / .NET',
        headline: 'Backend & Systems Engineer (ASP.NET C# · SQL Server · Node.js)',
        summary: 'Systems-focused backend engineer designing transactional SQL Server synchronization engines, zero-drift ERP-HRMS replication, automated 500+ workforce payroll batches, and resilient API gateways.',
        featuredSkillCategories: [
            'backend',
            'database',
            'systems',
            'Backend',
            'Database',
            'DevOps'
        ],
        featuredProjectIds: [
            'proj-updatedb',
            'proj-payroll',
            'proj-apimgr',
            'proj-support'
        ],
        accentNote: 'Tailored for Backend Architecture, ERP/FinTech & Distributed Systems roles'
    }
];
}),
"[project]/src/lib/server/store.ts [app-rsc] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "COLLECTIONS",
    ()=>COLLECTIONS,
    "bootstrapFromSeed",
    ()=>bootstrapFromSeed,
    "getPublicContent",
    ()=>getPublicContent,
    "getRevisions",
    ()=>getRevisions,
    "invalidate",
    ()=>invalidate,
    "readThrough",
    ()=>readThrough,
    "recordAnalyticsEvent",
    ()=>recordAnalyticsEvent,
    "restoreRevision",
    ()=>restoreRevision,
    "writeEncrypted",
    ()=>writeEncrypted
]);
var __TURBOPACK__imported__module__$5b$externals$5d2f$crypto__$5b$external$5d$__$28$crypto$2c$__cjs$29$__ = __turbopack_context__.i("[externals]/crypto [external] (crypto, cjs)");
var __TURBOPACK__imported__module__$5b$externals$5d2f$fs__$5b$external$5d$__$28$fs$2c$__cjs$29$__ = __turbopack_context__.i("[externals]/fs [external] (fs, cjs)");
var __TURBOPACK__imported__module__$5b$externals$5d2f$path__$5b$external$5d$__$28$path$2c$__cjs$29$__ = __turbopack_context__.i("[externals]/path [external] (path, cjs)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$server$2f$encryption$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/server/encryption.ts [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$server$2f$ensureEnv$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/server/ensureEnv.ts [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$defaults$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/defaults.ts [app-rsc] (ecmascript)");
;
;
;
;
;
;
const DATA_DIR = __TURBOPACK__imported__module__$5b$externals$5d2f$path__$5b$external$5d$__$28$path$2c$__cjs$29$__["default"].join(process.cwd(), 'data');
const SEED_DIR = __TURBOPACK__imported__module__$5b$externals$5d2f$path__$5b$external$5d$__$28$path$2c$__cjs$29$__["default"].join(process.cwd(), 'seed');
const COLLECTIONS = [
    'profile',
    'skills',
    'experience',
    'projects',
    'achievements',
    'anime',
    'novels',
    'notes',
    'messages',
    'analytics'
];
const CACHE_TTL_MS = 30_000;
const globalForStore = globalThis;
const cache = globalForStore.__portfolioCache ?? new Map();
globalForStore.__portfolioCache = cache;
function encPath(name) {
    return __TURBOPACK__imported__module__$5b$externals$5d2f$path__$5b$external$5d$__$28$path$2c$__cjs$29$__["default"].join(DATA_DIR, `${name}.enc`);
}
function seedPath(name) {
    return __TURBOPACK__imported__module__$5b$externals$5d2f$path__$5b$external$5d$__$28$path$2c$__cjs$29$__["default"].join(SEED_DIR, `${name}.json`);
}
function bootstrapFromSeed() {
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$server$2f$ensureEnv$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["ensureServerEnv"])();
    if (!__TURBOPACK__imported__module__$5b$externals$5d2f$fs__$5b$external$5d$__$28$fs$2c$__cjs$29$__["default"].existsSync(DATA_DIR)) __TURBOPACK__imported__module__$5b$externals$5d2f$fs__$5b$external$5d$__$28$fs$2c$__cjs$29$__["default"].mkdirSync(DATA_DIR, {
        recursive: true
    });
    for (const name of COLLECTIONS){
        if (__TURBOPACK__imported__module__$5b$externals$5d2f$fs__$5b$external$5d$__$28$fs$2c$__cjs$29$__["default"].existsSync(encPath(name))) continue;
        if (__TURBOPACK__imported__module__$5b$externals$5d2f$fs__$5b$external$5d$__$28$fs$2c$__cjs$29$__["default"].existsSync(seedPath(name))) {
            const seed = JSON.parse(__TURBOPACK__imported__module__$5b$externals$5d2f$fs__$5b$external$5d$__$28$fs$2c$__cjs$29$__["default"].readFileSync(seedPath(name), 'utf8'));
            writeEncrypted(name, seed);
        } else if (name === 'notes') {
            writeEncrypted('notes', []);
        } else if (name === 'messages') {
            writeEncrypted('messages', []);
        } else if (name === 'analytics') {
            writeEncrypted('analytics', {
                ...__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$defaults$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["DEFAULT_ANALYTICS"]
            });
        }
    }
    globalForStore.__portfolioBootstrapped = true;
}
function readThrough(name) {
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$server$2f$ensureEnv$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["ensureServerEnv"])();
    if (!globalForStore.__portfolioBootstrapped || !__TURBOPACK__imported__module__$5b$externals$5d2f$fs__$5b$external$5d$__$28$fs$2c$__cjs$29$__["default"].existsSync(encPath(name))) {
        bootstrapFromSeed();
    }
    const hit = cache.get(name);
    if (hit && Date.now() - hit.at < CACHE_TTL_MS) {
        return hit.value;
    }
    const raw = __TURBOPACK__imported__module__$5b$externals$5d2f$fs__$5b$external$5d$__$28$fs$2c$__cjs$29$__["default"].readFileSync(encPath(name), 'utf8');
    const value = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$server$2f$encryption$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["decryptJson"])(raw);
    cache.set(name, {
        value,
        at: Date.now()
    });
    return value;
}
const MAX_REVISIONS = 5;
const REVISIONS_FILE = __TURBOPACK__imported__module__$5b$externals$5d2f$path__$5b$external$5d$__$28$path$2c$__cjs$29$__["default"].join(DATA_DIR, 'revisions.enc');
const TRACKED_REVISION_COLLECTIONS = [
    'profile',
    'skills',
    'experience',
    'projects',
    'achievements',
    'anime',
    'novels',
    'notes'
];
function summarizeSnapshot(collection, data) {
    if (Array.isArray(data)) {
        return `${collection} (${data.length} items)`;
    }
    if (collection === 'skills' && data && typeof data === 'object' && 'categories' in data) {
        const cats = data.categories || [];
        return `skills (${cats.length} categories)`;
    }
    if (collection === 'anime' && data && typeof data === 'object' && 'watchedAnime' in data) {
        const watched = data.watchedAnime || [];
        return `anime (${watched.length} entries)`;
    }
    return `${collection} snapshot`;
}
function getRevisions() {
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$server$2f$ensureEnv$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["ensureServerEnv"])();
    if (!__TURBOPACK__imported__module__$5b$externals$5d2f$fs__$5b$external$5d$__$28$fs$2c$__cjs$29$__["default"].existsSync(REVISIONS_FILE)) return [];
    try {
        const raw = __TURBOPACK__imported__module__$5b$externals$5d2f$fs__$5b$external$5d$__$28$fs$2c$__cjs$29$__["default"].readFileSync(REVISIONS_FILE, 'utf8');
        const list = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$server$2f$encryption$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["decryptJson"])(raw);
        return Array.isArray(list) ? list : [];
    } catch  {
        return [];
    }
}
function saveRevisionsList(list) {
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$server$2f$ensureEnv$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["ensureServerEnv"])();
    if (!__TURBOPACK__imported__module__$5b$externals$5d2f$fs__$5b$external$5d$__$28$fs$2c$__cjs$29$__["default"].existsSync(DATA_DIR)) __TURBOPACK__imported__module__$5b$externals$5d2f$fs__$5b$external$5d$__$28$fs$2c$__cjs$29$__["default"].mkdirSync(DATA_DIR, {
        recursive: true
    });
    __TURBOPACK__imported__module__$5b$externals$5d2f$fs__$5b$external$5d$__$28$fs$2c$__cjs$29$__["default"].writeFileSync(REVISIONS_FILE, (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$server$2f$encryption$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["encryptJson"])(list.slice(0, MAX_REVISIONS)), 'utf8');
}
function recordPreWriteSnapshot(name, prevValue, summary) {
    const existing = getRevisions();
    const snap = {
        id: __TURBOPACK__imported__module__$5b$externals$5d2f$crypto__$5b$external$5d$__$28$crypto$2c$__cjs$29$__["default"].randomUUID(),
        collection: name,
        savedAt: new Date().toISOString(),
        summary: summary || summarizeSnapshot(name, prevValue),
        data: prevValue
    };
    saveRevisionsList([
        snap,
        ...existing
    ].slice(0, MAX_REVISIONS));
}
function restoreRevision(id) {
    const list = getRevisions();
    const target = list.find((r)=>r.id === id);
    if (!target) return null;
    if (__TURBOPACK__imported__module__$5b$externals$5d2f$fs__$5b$external$5d$__$28$fs$2c$__cjs$29$__["default"].existsSync(encPath(target.collection))) {
        try {
            const currentRaw = __TURBOPACK__imported__module__$5b$externals$5d2f$fs__$5b$external$5d$__$28$fs$2c$__cjs$29$__["default"].readFileSync(encPath(target.collection), 'utf8');
            const currentVal = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$server$2f$encryption$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["decryptJson"])(currentRaw);
            recordPreWriteSnapshot(target.collection, currentVal, `Before restoring ${target.collection}`);
        } catch  {
        // Ignore if unreadable
        }
    }
    writeEncrypted(target.collection, target.data, {
        skipHistory: true
    });
    return {
        restoredCollection: target.collection,
        revision: target
    };
}
function writeEncrypted(name, value, options) {
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$server$2f$ensureEnv$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["ensureServerEnv"])();
    if (!__TURBOPACK__imported__module__$5b$externals$5d2f$fs__$5b$external$5d$__$28$fs$2c$__cjs$29$__["default"].existsSync(DATA_DIR)) __TURBOPACK__imported__module__$5b$externals$5d2f$fs__$5b$external$5d$__$28$fs$2c$__cjs$29$__["default"].mkdirSync(DATA_DIR, {
        recursive: true
    });
    if (!options?.skipHistory && TRACKED_REVISION_COLLECTIONS.includes(name) && __TURBOPACK__imported__module__$5b$externals$5d2f$fs__$5b$external$5d$__$28$fs$2c$__cjs$29$__["default"].existsSync(encPath(name))) {
        try {
            const prevRaw = __TURBOPACK__imported__module__$5b$externals$5d2f$fs__$5b$external$5d$__$28$fs$2c$__cjs$29$__["default"].readFileSync(encPath(name), 'utf8');
            const prevVal = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$server$2f$encryption$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["decryptJson"])(prevRaw);
            if (JSON.stringify(prevVal) !== JSON.stringify(value)) {
                recordPreWriteSnapshot(name, prevVal, options?.summary);
            }
        } catch  {
        // Ignore snapshot failure so primary save still succeeds
        }
    }
    __TURBOPACK__imported__module__$5b$externals$5d2f$fs__$5b$external$5d$__$28$fs$2c$__cjs$29$__["default"].writeFileSync(encPath(name), (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$server$2f$encryption$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["encryptJson"])(value), 'utf8');
    cache.set(name, {
        value,
        at: Date.now()
    });
}
function invalidate(name) {
    if (name) cache.delete(name);
    else cache.clear();
}
function getPublicContent() {
    return {
        profile: readThrough('profile'),
        skills: readThrough('skills'),
        experience: readThrough('experience'),
        projects: readThrough('projects'),
        achievements: readThrough('achievements'),
        anime: readThrough('anime'),
        novels: readThrough('novels'),
        notes: readThrough('notes')
    };
}
function recordAnalyticsEvent(type, id) {
    const current = {
        ...__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$defaults$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["DEFAULT_ANALYTICS"],
        ...readThrough('analytics') || {}
    };
    if (type === 'view') current.pageViews += 1;
    if (type === 'resume') current.resumeDownloads += 1;
    if (type === 'novel' && id) {
        current.novelReads = {
            ...current.novelReads,
            [id]: (current.novelReads?.[id] || 0) + 1
        };
    }
    if (type === 'project' && id) {
        current.projectClicks = {
            ...current.projectClicks,
            [id]: (current.projectClicks?.[id] || 0) + 1
        };
    }
    current.updatedAt = new Date().toISOString();
    writeEncrypted('analytics', current);
    return current;
}
}),
"[project]/src/app/opengraph-image.tsx [app-rsc] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "alt",
    ()=>alt,
    "contentType",
    ()=>contentType,
    "default",
    ()=>OgImage,
    "dynamic",
    ()=>dynamic,
    "runtime",
    ()=>runtime,
    "size",
    ()=>size
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/server/route-modules/app-page/vendored/rsc/react-jsx-dev-runtime.js [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$og$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/og.js [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$server$2f$store$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/server/store.ts [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$defaults$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/defaults.ts [app-rsc] (ecmascript)");
;
;
;
;
const runtime = 'nodejs';
const dynamic = 'force-dynamic';
const alt = 'Harsh Mani Singh — Full-Stack Software Engineer';
const size = {
    width: 1200,
    height: 630
};
const contentType = 'image/png';
function OgImage() {
    let name = 'HARSH MANI SINGH';
    let title = 'Full-Stack Software Engineer';
    let tagline = __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$defaults$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["DEFAULT_SITE_META"].siteDescription;
    let exp = '2+ Yrs';
    let uptime = '99.9%';
    let location = 'India';
    try {
        const profile = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$server$2f$store$2e$ts__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["readThrough"])('profile');
        if (profile) {
            name = profile.name || name;
            title = profile.title || title;
            tagline = profile.tagline || tagline;
            exp = profile.experienceYears || exp;
            uptime = profile.systemUptime || uptime;
            location = profile.location || location;
        }
    } catch  {
    // Fallback to defaults
    }
    return new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$og$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["ImageResponse"](/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
        style: {
            width: '100%',
            height: '100%',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            padding: '60px 68px',
            background: 'linear-gradient(135deg, #07090e 0%, #101729 55%, #160c1b 100%)',
            color: '#f8fafc',
            fontFamily: 'system-ui, sans-serif',
            border: '2px solid rgba(255,45,85,0.28)'
        },
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                style: {
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between'
                },
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        style: {
                            display: 'flex',
                            alignItems: 'center',
                            gap: '12px',
                            padding: '10px 20px',
                            borderRadius: '999px',
                            background: 'rgba(255,45,85,0.14)',
                            border: '1px solid rgba(255,45,85,0.45)',
                            fontSize: '20px',
                            fontWeight: 700,
                            color: '#ff6b81',
                            letterSpacing: '0.08em'
                        },
                        children: "HARSH.DEV // PORTFOLIO"
                    }, void 0, false, {
                        fileName: "[project]/src/app/opengraph-image.tsx",
                        lineNumber: 50,
                        columnNumber: 11
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        style: {
                            display: 'flex',
                            alignItems: 'center',
                            gap: '10px',
                            fontSize: '20px',
                            color: '#34d399',
                            fontWeight: 600
                        },
                        children: `AVAILABLE FOR ROLES // ${location}`
                    }, void 0, false, {
                        fileName: "[project]/src/app/opengraph-image.tsx",
                        lineNumber: 67,
                        columnNumber: 11
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/src/app/opengraph-image.tsx",
                lineNumber: 49,
                columnNumber: 9
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                style: {
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '16px'
                },
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        style: {
                            fontSize: '68px',
                            fontWeight: 900,
                            lineHeight: 1.05,
                            letterSpacing: '-0.03em',
                            color: '#ffffff'
                        },
                        children: name
                    }, void 0, false, {
                        fileName: "[project]/src/app/opengraph-image.tsx",
                        lineNumber: 82,
                        columnNumber: 11
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        style: {
                            fontSize: '30px',
                            fontWeight: 700,
                            color: '#00f0ff',
                            letterSpacing: '0.02em'
                        },
                        children: title
                    }, void 0, false, {
                        fileName: "[project]/src/app/opengraph-image.tsx",
                        lineNumber: 93,
                        columnNumber: 11
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        style: {
                            fontSize: '23px',
                            color: '#cbd5e1',
                            lineHeight: 1.45,
                            maxWidth: '960px'
                        },
                        children: tagline.length > 145 ? `${tagline.slice(0, 142)}...` : tagline
                    }, void 0, false, {
                        fileName: "[project]/src/app/opengraph-image.tsx",
                        lineNumber: 103,
                        columnNumber: 11
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/src/app/opengraph-image.tsx",
                lineNumber: 81,
                columnNumber: 9
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                style: {
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    borderTop: '1px solid rgba(255,255,255,0.14)',
                    paddingTop: '24px'
                },
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        style: {
                            display: 'flex',
                            gap: '40px'
                        },
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                style: {
                                    display: 'flex',
                                    flexDirection: 'column'
                                },
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                        style: {
                                            fontSize: '15px',
                                            color: '#94a3b8'
                                        },
                                        children: "EXPERIENCE"
                                    }, void 0, false, {
                                        fileName: "[project]/src/app/opengraph-image.tsx",
                                        lineNumber: 126,
                                        columnNumber: 15
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                        style: {
                                            fontSize: '28px',
                                            fontWeight: 800,
                                            color: '#ff2d55'
                                        },
                                        children: exp
                                    }, void 0, false, {
                                        fileName: "[project]/src/app/opengraph-image.tsx",
                                        lineNumber: 127,
                                        columnNumber: 15
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/src/app/opengraph-image.tsx",
                                lineNumber: 125,
                                columnNumber: 13
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                style: {
                                    display: 'flex',
                                    flexDirection: 'column'
                                },
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                        style: {
                                            fontSize: '15px',
                                            color: '#94a3b8'
                                        },
                                        children: "UPTIME SLA"
                                    }, void 0, false, {
                                        fileName: "[project]/src/app/opengraph-image.tsx",
                                        lineNumber: 130,
                                        columnNumber: 15
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                        style: {
                                            fontSize: '28px',
                                            fontWeight: 800,
                                            color: '#00f0ff'
                                        },
                                        children: uptime
                                    }, void 0, false, {
                                        fileName: "[project]/src/app/opengraph-image.tsx",
                                        lineNumber: 131,
                                        columnNumber: 15
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/src/app/opengraph-image.tsx",
                                lineNumber: 129,
                                columnNumber: 13
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                style: {
                                    display: 'flex',
                                    flexDirection: 'column'
                                },
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                        style: {
                                            fontSize: '15px',
                                            color: '#94a3b8'
                                        },
                                        children: "STACK"
                                    }, void 0, false, {
                                        fileName: "[project]/src/app/opengraph-image.tsx",
                                        lineNumber: 134,
                                        columnNumber: 15
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                        style: {
                                            fontSize: '28px',
                                            fontWeight: 800,
                                            color: '#a855f7'
                                        },
                                        children: "Next.js / Node / ASP.NET"
                                    }, void 0, false, {
                                        fileName: "[project]/src/app/opengraph-image.tsx",
                                        lineNumber: 135,
                                        columnNumber: 15
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/src/app/opengraph-image.tsx",
                                lineNumber: 133,
                                columnNumber: 13
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/src/app/opengraph-image.tsx",
                        lineNumber: 124,
                        columnNumber: 11
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$rsc$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        style: {
                            fontSize: '20px',
                            color: '#94a3b8',
                            fontWeight: 600
                        },
                        children: "ERP / HRMS / Real-Time Systems"
                    }, void 0, false, {
                        fileName: "[project]/src/app/opengraph-image.tsx",
                        lineNumber: 140,
                        columnNumber: 11
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/src/app/opengraph-image.tsx",
                lineNumber: 115,
                columnNumber: 9
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/src/app/opengraph-image.tsx",
        lineNumber: 35,
        columnNumber: 7
    }, this), {
        ...size
    });
}
}),
"[project]/src/app/opengraph-image--metadata.js [app-rsc] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "default",
    ()=>__TURBOPACK__default__export__
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$opengraph$2d$image$2e$tsx__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/app/opengraph-image.tsx [app-rsc] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$lib$2f$metadata$2f$get$2d$metadata$2d$route$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/lib/metadata/get-metadata-route.js [app-rsc] (ecmascript)");
;
;
const imageModule = {
    alt: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$opengraph$2d$image$2e$tsx__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["alt"],
    contentType: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$opengraph$2d$image$2e$tsx__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["contentType"],
    dynamic: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$opengraph$2d$image$2e$tsx__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["dynamic"],
    runtime: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$opengraph$2d$image$2e$tsx__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["runtime"],
    size: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$app$2f$opengraph$2d$image$2e$tsx__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["size"]
};
async function __TURBOPACK__default__export__(props) {
    const { __metadata_id__: _, ...params } = await props.params;
    const imageUrl = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$lib$2f$metadata$2f$get$2d$metadata$2d$route$2e$js__$5b$app$2d$rsc$5d$__$28$ecmascript$29$__["fillMetadataSegment"])("/", params, "opengraph-image");
    const { generateImageMetadata } = imageModule;
    function getImageMetadata(imageMetadata, idParam) {
        const data = {
            alt: imageMetadata.alt,
            type: imageMetadata.contentType || 'image/png',
            url: imageUrl + (idParam ? '/' + idParam : '') + "?c23f87db8b052777"
        };
        const { size } = imageMetadata;
        if (size) {
            data.width = size.width;
            data.height = size.height;
        }
        return data;
    }
    if (generateImageMetadata) {
        const imageMetadataArray = await generateImageMetadata({
            params
        });
        return imageMetadataArray.map((imageMetadata, index)=>{
            const idParam = (imageMetadata.id || index) + '';
            return getImageMetadata(imageMetadata, idParam);
        });
    } else {
        return [
            getImageMetadata(imageModule, '')
        ];
    }
}
}),
];

//# sourceMappingURL=%5Broot-of-the-server%5D__fe603305._.js.map