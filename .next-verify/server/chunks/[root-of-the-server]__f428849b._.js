module.exports = [
"[project]/.next-internal/server/app/api/admin/[collection]/route/actions.js [app-rsc] (server actions loader, ecmascript)", ((__turbopack_context__, module, exports) => {

}),
"[externals]/next/dist/compiled/next-server/app-route-turbo.runtime.dev.js [external] (next/dist/compiled/next-server/app-route-turbo.runtime.dev.js, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("next/dist/compiled/next-server/app-route-turbo.runtime.dev.js", () => require("next/dist/compiled/next-server/app-route-turbo.runtime.dev.js"));

module.exports = mod;
}),
"[externals]/next/dist/compiled/@opentelemetry/api [external] (next/dist/compiled/@opentelemetry/api, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("next/dist/compiled/@opentelemetry/api", () => require("next/dist/compiled/@opentelemetry/api"));

module.exports = mod;
}),
"[externals]/next/dist/compiled/next-server/app-page-turbo.runtime.dev.js [external] (next/dist/compiled/next-server/app-page-turbo.runtime.dev.js, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("next/dist/compiled/next-server/app-page-turbo.runtime.dev.js", () => require("next/dist/compiled/next-server/app-page-turbo.runtime.dev.js"));

module.exports = mod;
}),
"[externals]/next/dist/server/app-render/work-unit-async-storage.external.js [external] (next/dist/server/app-render/work-unit-async-storage.external.js, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("next/dist/server/app-render/work-unit-async-storage.external.js", () => require("next/dist/server/app-render/work-unit-async-storage.external.js"));

module.exports = mod;
}),
"[externals]/next/dist/server/app-render/work-async-storage.external.js [external] (next/dist/server/app-render/work-async-storage.external.js, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("next/dist/server/app-render/work-async-storage.external.js", () => require("next/dist/server/app-render/work-async-storage.external.js"));

module.exports = mod;
}),
"[externals]/next/dist/shared/lib/no-fallback-error.external.js [external] (next/dist/shared/lib/no-fallback-error.external.js, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("next/dist/shared/lib/no-fallback-error.external.js", () => require("next/dist/shared/lib/no-fallback-error.external.js"));

module.exports = mod;
}),
"[externals]/path [external] (path, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("path", () => require("path"));

module.exports = mod;
}),
"[externals]/crypto [external] (crypto, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("crypto", () => require("crypto"));

module.exports = mod;
}),
"[externals]/next/dist/server/app-render/after-task-async-storage.external.js [external] (next/dist/server/app-render/after-task-async-storage.external.js, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("next/dist/server/app-render/after-task-async-storage.external.js", () => require("next/dist/server/app-render/after-task-async-storage.external.js"));

module.exports = mod;
}),
"[externals]/next/dist/server/app-render/action-async-storage.external.js [external] (next/dist/server/app-render/action-async-storage.external.js, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("next/dist/server/app-render/action-async-storage.external.js", () => require("next/dist/server/app-render/action-async-storage.external.js"));

module.exports = mod;
}),
"[externals]/buffer [external] (buffer, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("buffer", () => require("buffer"));

module.exports = mod;
}),
"[externals]/stream [external] (stream, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("stream", () => require("stream"));

module.exports = mod;
}),
"[externals]/util [external] (util, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("util", () => require("util"));

module.exports = mod;
}),
"[externals]/fs [external] (fs, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("fs", () => require("fs"));

module.exports = mod;
}),
"[project]/src/lib/server/ensureEnv.ts [app-route] (ecmascript)", ((__turbopack_context__) => {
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
"[project]/src/lib/server/auth.ts [app-route] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "AUTH_COOKIE_NAME",
    ()=>AUTH_COOKIE_NAME,
    "getAuthenticatedAdmin",
    ()=>getAuthenticatedAdmin,
    "getPasswordHash",
    ()=>getPasswordHash,
    "signAdminToken",
    ()=>signAdminToken,
    "verifyAdminCredentials",
    ()=>verifyAdminCredentials,
    "verifyToken",
    ()=>verifyToken
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$bcryptjs$2f$index$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/bcryptjs/index.js [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$jsonwebtoken$2f$index$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/jsonwebtoken/index.js [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$headers$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/headers.js [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$server$2f$ensureEnv$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/server/ensureEnv.ts [app-route] (ecmascript)");
;
;
;
;
const AUTH_COOKIE_NAME = 'directors_cut_token';
const globalForAuth = globalThis;
function getPasswordHash() {
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$server$2f$ensureEnv$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["ensureServerEnv"])();
    if (process.env.ADMIN_PASSWORD_HASH) {
        return process.env.ADMIN_PASSWORD_HASH;
    }
    if (!globalForAuth.__adminPasswordHash) {
        globalForAuth.__adminPasswordHash = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$bcryptjs$2f$index$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["default"].hashSync(process.env.ADMIN_PASSWORD || 'changeme', 10);
    }
    return globalForAuth.__adminPasswordHash;
}
async function verifyAdminCredentials(username, password) {
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$server$2f$ensureEnv$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["ensureServerEnv"])();
    const expectedUser = process.env.ADMIN_USERNAME || 'admin';
    if (username !== expectedUser || !password) return false;
    return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$bcryptjs$2f$index$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["default"].compare(password, getPasswordHash());
}
function signAdminToken(username) {
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$server$2f$ensureEnv$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["ensureServerEnv"])();
    const secret = process.env.JWT_SECRET;
    if (!secret) throw new Error('JWT_SECRET is not configured.');
    return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$jsonwebtoken$2f$index$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["default"].sign({
        sub: username,
        role: 'admin'
    }, secret, {
        expiresIn: '12h'
    });
}
function verifyToken(token) {
    if (!token) return null;
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$server$2f$ensureEnv$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["ensureServerEnv"])();
    const secret = process.env.JWT_SECRET;
    if (!secret) return null;
    try {
        return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$jsonwebtoken$2f$index$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["default"].verify(token, secret);
    } catch  {
        return null;
    }
}
async function getAuthenticatedAdmin(req) {
    if (req) {
        const header = req.headers.get('authorization') || '';
        if (header.startsWith('Bearer ')) {
            const user = verifyToken(header.slice(7));
            if (user) return user;
        }
        const cookieToken = req.cookies.get(AUTH_COOKIE_NAME)?.value;
        if (cookieToken) {
            const user = verifyToken(cookieToken);
            if (user) return user;
        }
        return null;
    }
    const cookieStore = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$headers$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["cookies"])();
    const cookieToken = cookieStore.get(AUTH_COOKIE_NAME)?.value;
    return verifyToken(cookieToken);
}
}),
"[project]/src/lib/server/normalize.ts [app-route] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "normalizeAnimePayload",
    ()=>normalizeAnimePayload
]);
var __TURBOPACK__imported__module__$5b$externals$5d2f$crypto__$5b$external$5d$__$28$crypto$2c$__cjs$29$__ = __turbopack_context__.i("[externals]/crypto [external] (crypto, cjs)");
;
function normalizeAnimePayload(value) {
    const anime = value && typeof value === 'object' ? value : {};
    const source = Array.isArray(anime.watchedAnime) ? anime.watchedAnime : Array.isArray(anime.watchingNow) ? anime.watchingNow : [];
    const watchedAnime = source.map((item)=>{
        const entry = typeof item === 'string' ? {
            title: item
        } : item || {};
        const title = String(entry.title || '').trim();
        if (!title) return null;
        return {
            id: entry.id || __TURBOPACK__imported__module__$5b$externals$5d2f$crypto__$5b$external$5d$__$28$crypto$2c$__cjs$29$__["default"].randomUUID(),
            title,
            jpTitle: String(entry.jpTitle || '').trim(),
            status: String(entry.status || 'Completed').trim(),
            year: String(entry.year || '').trim(),
            rating: entry.rating === undefined || entry.rating === '' ? '' : String(entry.rating),
            genre: Array.isArray(entry.genre) ? entry.genre.map((g)=>String(g)) : typeof entry.genre === 'string' && entry.genre.trim() ? entry.genre.split(',').map((s)=>s.trim()).filter(Boolean) : [],
            note: String(entry.note || entry.review || '').trim(),
            poster: String(entry.poster || '').trim(),
            episodes: String(entry.episodes || '').trim(),
            favorite: Boolean(entry.favorite)
        };
    }).filter((item)=>item !== null);
    const chapters = Array.isArray(anime.chapters) ? anime.chapters.map((ch)=>({
            id: ch.id || __TURBOPACK__imported__module__$5b$externals$5d2f$crypto__$5b$external$5d$__$28$crypto$2c$__cjs$29$__["default"].randomUUID(),
            title: String(ch.title || '').trim(),
            icon: String(ch.icon || 'sparkles').trim(),
            note: String(ch.note || '').trim(),
            shows: Array.isArray(ch.shows) ? ch.shows.map((s)=>String(s)) : []
        })) : [];
    return {
        kicker: String(anime.kicker || '').trim(),
        watchedAnime,
        chapters
    };
}
}),
"[project]/src/lib/server/rateLimit.ts [app-route] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "checkRateLimit",
    ()=>checkRateLimit
]);
const globalForRate = globalThis;
const buckets = globalForRate.__rateBuckets ?? new Map();
globalForRate.__rateBuckets = buckets;
function checkRateLimit(req, keyPrefix, maxRequests = 40, windowMs = 15 * 60 * 1000) {
    const forwarded = req.headers.get('x-forwarded-for');
    const ip = forwarded ? forwarded.split(',')[0].trim() : 'local';
    const key = `${keyPrefix}:${ip}`;
    const now = Date.now();
    const entry = buckets.get(key);
    if (!entry || now > entry.resetAt) {
        buckets.set(key, {
            count: 1,
            resetAt: now + windowMs
        });
        return {
            allowed: true,
            retryAfterSec: 0
        };
    }
    if (entry.count >= maxRequests) {
        return {
            allowed: false,
            retryAfterSec: Math.max(1, Math.ceil((entry.resetAt - now) / 1000))
        };
    }
    entry.count += 1;
    return {
        allowed: true,
        retryAfterSec: 0
    };
}
}),
"[project]/src/lib/server/encryption.ts [app-route] (ecmascript)", ((__turbopack_context__) => {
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
"[project]/src/lib/defaults.ts [app-route] (ecmascript)", ((__turbopack_context__) => {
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
"[project]/src/lib/server/store.ts [app-route] (ecmascript)", ((__turbopack_context__) => {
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
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$server$2f$encryption$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/server/encryption.ts [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$server$2f$ensureEnv$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/server/ensureEnv.ts [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$defaults$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/defaults.ts [app-route] (ecmascript)");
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
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$server$2f$ensureEnv$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["ensureServerEnv"])();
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
                ...__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$defaults$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["DEFAULT_ANALYTICS"]
            });
        }
    }
    globalForStore.__portfolioBootstrapped = true;
}
function readThrough(name) {
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$server$2f$ensureEnv$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["ensureServerEnv"])();
    if (!globalForStore.__portfolioBootstrapped || !__TURBOPACK__imported__module__$5b$externals$5d2f$fs__$5b$external$5d$__$28$fs$2c$__cjs$29$__["default"].existsSync(encPath(name))) {
        bootstrapFromSeed();
    }
    const hit = cache.get(name);
    if (hit && Date.now() - hit.at < CACHE_TTL_MS) {
        return hit.value;
    }
    const raw = __TURBOPACK__imported__module__$5b$externals$5d2f$fs__$5b$external$5d$__$28$fs$2c$__cjs$29$__["default"].readFileSync(encPath(name), 'utf8');
    const value = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$server$2f$encryption$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["decryptJson"])(raw);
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
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$server$2f$ensureEnv$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["ensureServerEnv"])();
    if (!__TURBOPACK__imported__module__$5b$externals$5d2f$fs__$5b$external$5d$__$28$fs$2c$__cjs$29$__["default"].existsSync(REVISIONS_FILE)) return [];
    try {
        const raw = __TURBOPACK__imported__module__$5b$externals$5d2f$fs__$5b$external$5d$__$28$fs$2c$__cjs$29$__["default"].readFileSync(REVISIONS_FILE, 'utf8');
        const list = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$server$2f$encryption$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["decryptJson"])(raw);
        return Array.isArray(list) ? list : [];
    } catch  {
        return [];
    }
}
function saveRevisionsList(list) {
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$server$2f$ensureEnv$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["ensureServerEnv"])();
    if (!__TURBOPACK__imported__module__$5b$externals$5d2f$fs__$5b$external$5d$__$28$fs$2c$__cjs$29$__["default"].existsSync(DATA_DIR)) __TURBOPACK__imported__module__$5b$externals$5d2f$fs__$5b$external$5d$__$28$fs$2c$__cjs$29$__["default"].mkdirSync(DATA_DIR, {
        recursive: true
    });
    __TURBOPACK__imported__module__$5b$externals$5d2f$fs__$5b$external$5d$__$28$fs$2c$__cjs$29$__["default"].writeFileSync(REVISIONS_FILE, (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$server$2f$encryption$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["encryptJson"])(list.slice(0, MAX_REVISIONS)), 'utf8');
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
            const currentVal = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$server$2f$encryption$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["decryptJson"])(currentRaw);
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
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$server$2f$ensureEnv$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["ensureServerEnv"])();
    if (!__TURBOPACK__imported__module__$5b$externals$5d2f$fs__$5b$external$5d$__$28$fs$2c$__cjs$29$__["default"].existsSync(DATA_DIR)) __TURBOPACK__imported__module__$5b$externals$5d2f$fs__$5b$external$5d$__$28$fs$2c$__cjs$29$__["default"].mkdirSync(DATA_DIR, {
        recursive: true
    });
    if (!options?.skipHistory && TRACKED_REVISION_COLLECTIONS.includes(name) && __TURBOPACK__imported__module__$5b$externals$5d2f$fs__$5b$external$5d$__$28$fs$2c$__cjs$29$__["default"].existsSync(encPath(name))) {
        try {
            const prevRaw = __TURBOPACK__imported__module__$5b$externals$5d2f$fs__$5b$external$5d$__$28$fs$2c$__cjs$29$__["default"].readFileSync(encPath(name), 'utf8');
            const prevVal = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$server$2f$encryption$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["decryptJson"])(prevRaw);
            if (JSON.stringify(prevVal) !== JSON.stringify(value)) {
                recordPreWriteSnapshot(name, prevVal, options?.summary);
            }
        } catch  {
        // Ignore snapshot failure so primary save still succeeds
        }
    }
    __TURBOPACK__imported__module__$5b$externals$5d2f$fs__$5b$external$5d$__$28$fs$2c$__cjs$29$__["default"].writeFileSync(encPath(name), (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$server$2f$encryption$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["encryptJson"])(value), 'utf8');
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
        ...__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$defaults$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["DEFAULT_ANALYTICS"],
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
"[project]/src/app/api/admin/[collection]/route.ts [app-route] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "PUT",
    ()=>PUT
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$cache$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/cache.js [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/server.js [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$server$2f$auth$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/server/auth.ts [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$server$2f$normalize$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/server/normalize.ts [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$server$2f$rateLimit$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/server/rateLimit.ts [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$server$2f$store$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/server/store.ts [app-route] (ecmascript)");
;
;
;
;
;
;
const ALLOWED = [
    'profile',
    'skills',
    'experience',
    'projects',
    'achievements',
    'anime',
    'novels',
    'notes'
];
async function PUT(req, context) {
    const user = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$server$2f$auth$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["getAuthenticatedAdmin"])(req);
    if (!user) {
        return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
            error: 'Authentication required.'
        }, {
            status: 401
        });
    }
    const limit = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$server$2f$rateLimit$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["checkRateLimit"])(req, 'admin-write', 80, 15 * 60 * 1000);
    if (!limit.allowed) {
        return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
            error: 'Rate limit exceeded.'
        }, {
            status: 429
        });
    }
    const { collection } = await context.params;
    if (!ALLOWED.includes(collection)) {
        return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
            error: 'Unknown collection.'
        }, {
            status: 404
        });
    }
    try {
        const body = await req.json();
        const col = collection;
        const data = col === 'anime' ? (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$server$2f$normalize$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["normalizeAnimePayload"])(body) : body;
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$server$2f$store$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["writeEncrypted"])(col, data);
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$cache$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["revalidatePath"])('/');
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$cache$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["revalidatePath"])('/resume');
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$cache$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["revalidatePath"])('/projects/[id]', 'page');
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$cache$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["revalidatePath"])('/novels/[id]', 'page');
        return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
            ok: true,
            collection: col,
            data: (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$server$2f$store$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["readThrough"])(col)
        });
    } catch (err) {
        console.error(err);
        return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
            error: 'Save failed.'
        }, {
            status: 500
        });
    }
}
}),
];

//# sourceMappingURL=%5Broot-of-the-server%5D__f428849b._.js.map