(globalThis.TURBOPACK || (globalThis.TURBOPACK = [])).push([typeof document === "object" ? document.currentScript : undefined,
"[project]/src/components/SiteToast.tsx [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "SiteToastProvider",
    ()=>SiteToastProvider,
    "useSiteToast",
    ()=>useSiteToast
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/jsx-dev-runtime.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/index.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$framer$2d$motion$2f$dist$2f$es$2f$components$2f$AnimatePresence$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/framer-motion/dist/es/components/AnimatePresence/index.mjs [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$framer$2d$motion$2f$dist$2f$es$2f$render$2f$components$2f$motion$2f$proxy$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/framer-motion/dist/es/render/components/motion/proxy.mjs [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$circle$2d$check$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__CheckCircle2$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/circle-check.mjs [app-client] (ecmascript) <export default as CheckCircle2>");
;
var _s = __turbopack_context__.k.signature(), _s1 = __turbopack_context__.k.signature();
'use client';
;
;
;
const ToastContext = /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["createContext"])({
    showToast: ()=>{}
});
function useSiteToast() {
    _s();
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useContext"])(ToastContext);
}
_s(useSiteToast, "gDsCjeeItUuvgOWf1v4qoK9RF6k=");
function SiteToastProvider(param) {
    let { children } = param;
    _s1();
    const [toast, setToast] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(null);
    const showToast = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "SiteToastProvider.useCallback[showToast]": (text)=>{
            const id = Date.now();
            setToast({
                id,
                text
            });
            setTimeout({
                "SiteToastProvider.useCallback[showToast]": ()=>{
                    setToast({
                        "SiteToastProvider.useCallback[showToast]": (cur)=>(cur === null || cur === void 0 ? void 0 : cur.id) === id ? null : cur
                    }["SiteToastProvider.useCallback[showToast]"]);
                }
            }["SiteToastProvider.useCallback[showToast]"], 2600);
        }
    }["SiteToastProvider.useCallback[showToast]"], []);
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(ToastContext.Provider, {
        value: {
            showToast
        },
        children: [
            children,
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$framer$2d$motion$2f$dist$2f$es$2f$components$2f$AnimatePresence$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["AnimatePresence"], {
                children: toast && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$framer$2d$motion$2f$dist$2f$es$2f$render$2f$components$2f$motion$2f$proxy$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["motion"].div, {
                    initial: {
                        opacity: 0,
                        y: 16,
                        scale: 0.96
                    },
                    animate: {
                        opacity: 1,
                        y: 0,
                        scale: 1
                    },
                    exit: {
                        opacity: 0,
                        y: 12,
                        scale: 0.96
                    },
                    transition: {
                        duration: 0.2
                    },
                    className: "fixed bottom-20 sm:bottom-6 left-1/2 -translate-x-1/2 z-[60] flex items-center gap-2 rounded-full border border-[var(--line-glow)] bg-[var(--bg-elevated)]/95 backdrop-blur-xl px-4 py-2 text-xs font-mono font-bold text-[var(--text)] shadow-2xl",
                    role: "status",
                    "aria-live": "polite",
                    children: [
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$circle$2d$check$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__CheckCircle2$3e$__["CheckCircle2"], {
                            size: 14,
                            className: "text-emerald-500 shrink-0"
                        }, void 0, false, {
                            fileName: "[project]/src/components/SiteToast.tsx",
                            lineNumber: 43,
                            columnNumber: 13
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                            children: toast.text
                        }, void 0, false, {
                            fileName: "[project]/src/components/SiteToast.tsx",
                            lineNumber: 44,
                            columnNumber: 13
                        }, this)
                    ]
                }, toast.id, true, {
                    fileName: "[project]/src/components/SiteToast.tsx",
                    lineNumber: 33,
                    columnNumber: 11
                }, this)
            }, void 0, false, {
                fileName: "[project]/src/components/SiteToast.tsx",
                lineNumber: 31,
                columnNumber: 7
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/src/components/SiteToast.tsx",
        lineNumber: 29,
        columnNumber: 5
    }, this);
}
_s1(SiteToastProvider, "dlWCeXeNjKL8pUj7+jqv6dh9cjM=");
_c = SiteToastProvider;
var _c;
__turbopack_context__.k.register(_c, "SiteToastProvider");
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/src/store/features/authSlice.ts [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "default",
    ()=>__TURBOPACK__default__export__,
    "hydrateAuth",
    ()=>hydrateAuth,
    "logout",
    ()=>logout,
    "setCredentials",
    ()=>setCredentials
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$reduxjs$2f$toolkit$2f$dist$2f$redux$2d$toolkit$2e$modern$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$locals$3e$__ = __turbopack_context__.i("[project]/node_modules/@reduxjs/toolkit/dist/redux-toolkit.modern.mjs [app-client] (ecmascript) <locals>");
'use client';
;
const KEY = 'directors-cut-token';
const initialState = {
    token: null,
    username: null,
    hydrated: false
};
const authSlice = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$reduxjs$2f$toolkit$2f$dist$2f$redux$2d$toolkit$2e$modern$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$locals$3e$__["createSlice"])({
    name: 'auth',
    initialState,
    reducers: {
        hydrateAuth (state) {
            if ("TURBOPACK compile-time falsy", 0) //TURBOPACK unreachable
            ;
            state.token = localStorage.getItem(KEY);
            state.hydrated = true;
        },
        setCredentials (state, action) {
            state.token = action.payload.token;
            state.username = action.payload.username;
            state.hydrated = true;
            if ("TURBOPACK compile-time truthy", 1) {
                localStorage.setItem(KEY, action.payload.token);
            }
        },
        logout (state) {
            state.token = null;
            state.username = null;
            state.hydrated = true;
            if ("TURBOPACK compile-time truthy", 1) {
                localStorage.removeItem(KEY);
            }
        }
    }
});
const { hydrateAuth, setCredentials, logout } = authSlice.actions;
const __TURBOPACK__default__export__ = authSlice.reducer;
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/src/store/features/themeSlice.ts [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "applyFxDefaults",
    ()=>applyFxDefaults,
    "applyTheme",
    ()=>applyTheme,
    "clearOverride",
    ()=>clearOverride,
    "default",
    ()=>__TURBOPACK__default__export__,
    "hydrateTheme",
    ()=>hydrateTheme,
    "isNightHour",
    ()=>isNightHour,
    "setTheme",
    ()=>setTheme,
    "setThemeSchedule",
    ()=>setThemeSchedule,
    "syncAutoTheme",
    ()=>syncAutoTheme,
    "toggleCustomCursor",
    ()=>toggleCustomCursor,
    "toggleLowFx",
    ()=>toggleLowFx,
    "toggleTheme",
    ()=>toggleTheme
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$reduxjs$2f$toolkit$2f$dist$2f$redux$2d$toolkit$2e$modern$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$locals$3e$__ = __turbopack_context__.i("[project]/node_modules/@reduxjs/toolkit/dist/redux-toolkit.modern.mjs [app-client] (ecmascript) <locals>");
'use client';
;
const KEY = 'anime-portfolio-theme';
const OVERRIDE_KEY = 'anime-portfolio-theme-override';
const LOW_FX_KEY = 'anime-portfolio-low-fx';
const CURSOR_KEY = 'anime-portfolio-custom-cursor';
function isNightHour() {
    let start = arguments.length > 0 && arguments[0] !== void 0 ? arguments[0] : 19, end = arguments.length > 1 && arguments[1] !== void 0 ? arguments[1] : 8;
    const h = new Date().getHours();
    if (start > end) {
        return h >= start || h < end;
    }
    return h >= start && h < end;
}
const initialState = {
    mode: 'night',
    isManualOverride: false,
    schedule: {
        nightStartHour: 19,
        nightEndHour: 8
    },
    lowFx: false,
    customCursor: true
};
const themeSlice = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$reduxjs$2f$toolkit$2f$dist$2f$redux$2d$toolkit$2e$modern$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$locals$3e$__["createSlice"])({
    name: 'theme',
    initialState,
    reducers: {
        hydrateTheme (state) {
            if ("TURBOPACK compile-time falsy", 0) //TURBOPACK unreachable
            ;
            const override = localStorage.getItem(OVERRIDE_KEY);
            if (override === 'night' || override === 'daybreak') {
                state.mode = override;
                state.isManualOverride = true;
            } else {
                state.isManualOverride = false;
                state.mode = isNightHour(state.schedule.nightStartHour, state.schedule.nightEndHour) ? 'night' : 'daybreak';
            }
            document.documentElement.setAttribute('data-theme', state.mode);
            const storedLowFx = localStorage.getItem(LOW_FX_KEY);
            if (storedLowFx === 'true' || storedLowFx === 'false') {
                state.lowFx = storedLowFx === 'true';
            } else if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
                state.lowFx = true;
            }
            const storedCursor = localStorage.getItem(CURSOR_KEY);
            if (storedCursor === 'true' || storedCursor === 'false') {
                state.customCursor = storedCursor === 'true';
            }
            document.documentElement.setAttribute('data-custom-cursor', state.customCursor ? 'true' : 'false');
        },
        applyFxDefaults (state, action) {
            if ("TURBOPACK compile-time falsy", 0) //TURBOPACK unreachable
            ;
            if (action.payload.defaultLowFx !== undefined && localStorage.getItem(LOW_FX_KEY) === null) {
                state.lowFx = Boolean(action.payload.defaultLowFx);
            }
            if (action.payload.enableCustomCursor !== undefined && localStorage.getItem(CURSOR_KEY) === null) {
                state.customCursor = action.payload.enableCustomCursor !== false;
                document.documentElement.setAttribute('data-custom-cursor', state.customCursor ? 'true' : 'false');
            }
        },
        toggleLowFx (state) {
            state.lowFx = !state.lowFx;
            if ("TURBOPACK compile-time truthy", 1) {
                localStorage.setItem(LOW_FX_KEY, String(state.lowFx));
            }
        },
        toggleCustomCursor (state) {
            state.customCursor = !state.customCursor;
            if ("TURBOPACK compile-time truthy", 1) {
                localStorage.setItem(CURSOR_KEY, String(state.customCursor));
                document.documentElement.setAttribute('data-custom-cursor', state.customCursor ? 'true' : 'false');
            }
        },
        toggleTheme (state) {
            state.mode = state.mode === 'daybreak' ? 'night' : 'daybreak';
            state.isManualOverride = true;
            if ("TURBOPACK compile-time truthy", 1) {
                localStorage.setItem(OVERRIDE_KEY, state.mode);
                localStorage.setItem(KEY, state.mode);
                document.documentElement.setAttribute('data-theme', state.mode);
            }
        },
        setTheme (state, action) {
            state.mode = action.payload;
            state.isManualOverride = true;
            if ("TURBOPACK compile-time truthy", 1) {
                localStorage.setItem(OVERRIDE_KEY, state.mode);
                localStorage.setItem(KEY, state.mode);
                document.documentElement.setAttribute('data-theme', state.mode);
            }
        },
        setThemeSchedule (state, action) {
            var _action_payload_nightStartHour;
            const start = (_action_payload_nightStartHour = action.payload.nightStartHour) !== null && _action_payload_nightStartHour !== void 0 ? _action_payload_nightStartHour : state.schedule.nightStartHour;
            var _action_payload_nightEndHour;
            const end = (_action_payload_nightEndHour = action.payload.nightEndHour) !== null && _action_payload_nightEndHour !== void 0 ? _action_payload_nightEndHour : state.schedule.nightEndHour;
            state.schedule = {
                nightStartHour: start,
                nightEndHour: end
            };
            if (!state.isManualOverride) {
                const auto = isNightHour(start, end) ? 'night' : 'daybreak';
                if (state.mode !== auto) {
                    state.mode = auto;
                    if ("TURBOPACK compile-time truthy", 1) {
                        localStorage.setItem(KEY, auto);
                        document.documentElement.setAttribute('data-theme', auto);
                    }
                }
            }
        },
        syncAutoTheme (state) {
            if ("TURBOPACK compile-time falsy", 0) //TURBOPACK unreachable
            ;
            const override = localStorage.getItem(OVERRIDE_KEY);
            if (override) return;
            const auto = isNightHour(state.schedule.nightStartHour, state.schedule.nightEndHour) ? 'night' : 'daybreak';
            if (state.mode !== auto) {
                state.mode = auto;
                localStorage.setItem(KEY, auto);
                document.documentElement.setAttribute('data-theme', auto);
            }
        },
        clearOverride (state) {
            state.isManualOverride = false;
            if ("TURBOPACK compile-time truthy", 1) {
                localStorage.removeItem(OVERRIDE_KEY);
            }
            const auto = isNightHour(state.schedule.nightStartHour, state.schedule.nightEndHour) ? 'night' : 'daybreak';
            state.mode = auto;
            if ("TURBOPACK compile-time truthy", 1) {
                localStorage.setItem(KEY, auto);
                document.documentElement.setAttribute('data-theme', auto);
            }
        },
        applyTheme (state) {
            if ("TURBOPACK compile-time truthy", 1) {
                document.documentElement.setAttribute('data-theme', state.mode);
            }
        }
    }
});
const { hydrateTheme, applyFxDefaults, toggleLowFx, toggleCustomCursor, toggleTheme, setTheme, setThemeSchedule, syncAutoTheme, clearOverride, applyTheme } = themeSlice.actions;
const __TURBOPACK__default__export__ = themeSlice.reducer;
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/src/store/hooks.ts [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "useAppDispatch",
    ()=>useAppDispatch,
    "useAppSelector",
    ()=>useAppSelector
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$react$2d$redux$2f$dist$2f$react$2d$redux$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/react-redux/dist/react-redux.mjs [app-client] (ecmascript)");
;
const useAppDispatch = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$react$2d$redux$2f$dist$2f$react$2d$redux$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useDispatch"];
const useAppSelector = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$react$2d$redux$2f$dist$2f$react$2d$redux$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useSelector"];
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/src/store/features/contentSlice.ts [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "default",
    ()=>__TURBOPACK__default__export__,
    "fetchContent",
    ()=>fetchContent,
    "setContent",
    ()=>setContent
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$reduxjs$2f$toolkit$2f$dist$2f$redux$2d$toolkit$2e$modern$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$locals$3e$__ = __turbopack_context__.i("[project]/node_modules/@reduxjs/toolkit/dist/redux-toolkit.modern.mjs [app-client] (ecmascript) <locals>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$axios$2f$lib$2f$axios$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/axios/lib/axios.js [app-client] (ecmascript)");
'use client';
;
;
const initialState = {
    status: 'idle',
    error: null,
    profile: null,
    skills: {
        categories: []
    },
    experience: [],
    projects: [],
    achievements: [],
    anime: {
        kicker: '',
        watchedAnime: [],
        chapters: []
    },
    novels: []
};
const fetchContent = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$reduxjs$2f$toolkit$2f$dist$2f$redux$2d$toolkit$2e$modern$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$locals$3e$__["createAsyncThunk"])('content/fetch', async ()=>{
    const { data } = await __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$axios$2f$lib$2f$axios$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"].get('/api/content');
    return data;
});
const contentSlice = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$reduxjs$2f$toolkit$2f$dist$2f$redux$2d$toolkit$2e$modern$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$locals$3e$__["createSlice"])({
    name: 'content',
    initialState,
    reducers: {
        setContent (_state, action) {
            return {
                ...action.payload,
                status: 'succeeded',
                error: null
            };
        }
    },
    extraReducers: (builder)=>{
        builder.addCase(fetchContent.pending, (state)=>{
            state.status = 'loading';
        }).addCase(fetchContent.fulfilled, (state, action)=>{
            state.profile = action.payload.profile;
            state.skills = action.payload.skills;
            state.experience = action.payload.experience;
            state.projects = action.payload.projects;
            state.achievements = action.payload.achievements;
            state.anime = action.payload.anime;
            state.novels = action.payload.novels;
            state.status = 'succeeded';
            state.error = null;
        }).addCase(fetchContent.rejected, (state, action)=>{
            state.status = 'failed';
            state.error = action.error.message || 'Failed to fetch content';
        });
    }
});
const { setContent } = contentSlice.actions;
const __TURBOPACK__default__export__ = contentSlice.reducer;
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/src/store/store.ts [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "store",
    ()=>store
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$reduxjs$2f$toolkit$2f$dist$2f$redux$2d$toolkit$2e$modern$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$locals$3e$__ = __turbopack_context__.i("[project]/node_modules/@reduxjs/toolkit/dist/redux-toolkit.modern.mjs [app-client] (ecmascript) <locals>");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$store$2f$features$2f$themeSlice$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/store/features/themeSlice.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$store$2f$features$2f$contentSlice$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/store/features/contentSlice.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$store$2f$features$2f$authSlice$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/store/features/authSlice.ts [app-client] (ecmascript)");
;
;
;
;
const store = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$reduxjs$2f$toolkit$2f$dist$2f$redux$2d$toolkit$2e$modern$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$locals$3e$__["configureStore"])({
    reducer: {
        theme: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$store$2f$features$2f$themeSlice$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"],
        content: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$store$2f$features$2f$contentSlice$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"],
        auth: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$store$2f$features$2f$authSlice$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"]
    }
});
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/src/components/Providers.tsx [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "default",
    ()=>Providers
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/jsx-dev-runtime.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$shared$2f$lib$2f$app$2d$dynamic$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/shared/lib/app-dynamic.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/index.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$react$2d$redux$2f$dist$2f$react$2d$redux$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/react-redux/dist/react-redux.mjs [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$components$2f$SiteToast$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/components/SiteToast.tsx [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$store$2f$features$2f$authSlice$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/store/features/authSlice.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$store$2f$features$2f$themeSlice$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/store/features/themeSlice.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$store$2f$hooks$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/store/hooks.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$store$2f$store$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/store/store.ts [app-client] (ecmascript)");
;
;
var _s = __turbopack_context__.k.signature();
'use client';
;
;
;
;
;
;
;
;
const ArcCursor = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$shared$2f$lib$2f$app$2d$dynamic$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"])(()=>__turbopack_context__.A("[project]/src/components/ArcCursor.tsx [app-client] (ecmascript, next/dynamic entry, async loader)"), {
    loadableGenerated: {
        modules: [
            "[project]/src/components/ArcCursor.tsx [app-client] (ecmascript, next/dynamic entry)"
        ]
    },
    ssr: false
});
_c = ArcCursor;
function hexToRgba(hex) {
    let alpha = arguments.length > 1 && arguments[1] !== void 0 ? arguments[1] : 1;
    if (!hex || typeof hex !== 'string' || !hex.startsWith('#')) return hex || '';
    const c = hex.replace('#', '');
    const r = parseInt(c.substring(0, 2), 16) || 0;
    const g = parseInt(c.substring(2, 4), 16) || 0;
    const b = parseInt(c.substring(4, 6), 16) || 0;
    return "rgba(".concat(r, ", ").concat(g, ", ").concat(b, ", ").concat(alpha, ")");
}
function ThemeConfigBridge(param) {
    let { children } = param;
    _s();
    const dispatch = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$store$2f$hooks$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useAppDispatch"])();
    const profile = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$store$2f$hooks$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useAppSelector"])({
        "ThemeConfigBridge.useAppSelector[profile]": (s)=>s.content.profile
    }["ThemeConfigBridge.useAppSelector[profile]"]);
    const themeConfig = profile === null || profile === void 0 ? void 0 : profile.themeConfig;
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useEffect"])({
        "ThemeConfigBridge.useEffect": ()=>{
            dispatch((0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$store$2f$features$2f$themeSlice$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["hydrateTheme"])());
            dispatch((0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$store$2f$features$2f$authSlice$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["hydrateAuth"])());
        }
    }["ThemeConfigBridge.useEffect"], [
        dispatch
    ]);
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useEffect"])({
        "ThemeConfigBridge.useEffect": ()=>{
            if (!themeConfig) return;
            if (themeConfig.nightStartHour !== undefined || themeConfig.nightEndHour !== undefined) {
                dispatch((0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$store$2f$features$2f$themeSlice$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["setThemeSchedule"])({
                    nightStartHour: themeConfig.nightStartHour,
                    nightEndHour: themeConfig.nightEndHour
                }));
            }
            dispatch((0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$store$2f$features$2f$themeSlice$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["applyFxDefaults"])({
                defaultLowFx: themeConfig.defaultLowFx,
                enableCustomCursor: themeConfig.enableCustomCursor
            }));
        }
    }["ThemeConfigBridge.useEffect"], [
        themeConfig,
        themeConfig === null || themeConfig === void 0 ? void 0 : themeConfig.nightStartHour,
        themeConfig === null || themeConfig === void 0 ? void 0 : themeConfig.nightEndHour,
        themeConfig === null || themeConfig === void 0 ? void 0 : themeConfig.defaultLowFx,
        themeConfig === null || themeConfig === void 0 ? void 0 : themeConfig.enableCustomCursor,
        dispatch
    ]);
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useEffect"])({
        "ThemeConfigBridge.useEffect": ()=>{
            var _themeConfig_accentColor, _themeConfig_secondaryColor, _themeConfig_tertiaryColor;
            if (!themeConfig) return;
            const root = document.documentElement;
            // Migrate the former default neon palette into Abyss while preserving
            // any palette that was deliberately selected in the admin profile.
            const legacyDefault = ((_themeConfig_accentColor = themeConfig.accentColor) === null || _themeConfig_accentColor === void 0 ? void 0 : _themeConfig_accentColor.toLowerCase()) === '#e11d48' && ((_themeConfig_secondaryColor = themeConfig.secondaryColor) === null || _themeConfig_secondaryColor === void 0 ? void 0 : _themeConfig_secondaryColor.toLowerCase()) === '#0284c7' && ((_themeConfig_tertiaryColor = themeConfig.tertiaryColor) === null || _themeConfig_tertiaryColor === void 0 ? void 0 : _themeConfig_tertiaryColor.toLowerCase()) === '#7c3aed';
            const accent = legacyDefault ? '#7dd5d1' : themeConfig.accentColor;
            const secondary = legacyDefault ? '#bdcbd0' : themeConfig.secondaryColor;
            const tertiary = legacyDefault ? '#718b91' : themeConfig.tertiaryColor;
            if (accent) {
                root.style.setProperty('--accent', accent);
                root.style.setProperty('--accent-soft', hexToRgba(accent, 0.15));
                root.style.setProperty('--accent-glow', hexToRgba(accent, 0.35));
            }
            if (secondary) {
                root.style.setProperty('--secondary', secondary);
                root.style.setProperty('--secondary-soft', hexToRgba(secondary, 0.15));
            }
            if (tertiary) {
                root.style.setProperty('--tertiary', tertiary);
                root.style.setProperty('--tertiary-soft', hexToRgba(tertiary, 0.15));
            }
        }
    }["ThemeConfigBridge.useEffect"], [
        themeConfig
    ]);
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$components$2f$SiteToast$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["SiteToastProvider"], {
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(ArcCursor, {}, void 0, false, {
                fileName: "[project]/src/components/Providers.tsx",
                lineNumber: 89,
                columnNumber: 7
            }, this),
            children
        ]
    }, void 0, true, {
        fileName: "[project]/src/components/Providers.tsx",
        lineNumber: 88,
        columnNumber: 5
    }, this);
}
_s(ThemeConfigBridge, "OpNKZLcm3jC8e+gUpUhCpfxW/JU=", false, function() {
    return [
        __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$store$2f$hooks$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useAppDispatch"],
        __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$store$2f$hooks$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useAppSelector"]
    ];
});
_c1 = ThemeConfigBridge;
function Providers(param) {
    let { children } = param;
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$react$2d$redux$2f$dist$2f$react$2d$redux$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Provider"], {
        store: __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$store$2f$store$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["store"],
        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(ThemeConfigBridge, {
            children: children
        }, void 0, false, {
            fileName: "[project]/src/components/Providers.tsx",
            lineNumber: 98,
            columnNumber: 7
        }, this)
    }, void 0, false, {
        fileName: "[project]/src/components/Providers.tsx",
        lineNumber: 97,
        columnNumber: 5
    }, this);
}
_c2 = Providers;
var _c, _c1, _c2;
__turbopack_context__.k.register(_c, "ArcCursor");
__turbopack_context__.k.register(_c1, "ThemeConfigBridge");
__turbopack_context__.k.register(_c2, "Providers");
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/src/hooks/useSafeReducedMotion.ts [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "useSafeReducedMotion",
    ()=>useSafeReducedMotion
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/index.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$framer$2d$motion$2f$dist$2f$es$2f$utils$2f$reduced$2d$motion$2f$use$2d$reduced$2d$motion$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/framer-motion/dist/es/utils/reduced-motion/use-reduced-motion.mjs [app-client] (ecmascript)");
var _s = __turbopack_context__.k.signature();
'use client';
;
;
function useSafeReducedMotion() {
    _s();
    const prefersReduced = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$framer$2d$motion$2f$dist$2f$es$2f$utils$2f$reduced$2d$motion$2f$use$2d$reduced$2d$motion$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useReducedMotion"])();
    const [mounted, setMounted] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(false);
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useEffect"])({
        "useSafeReducedMotion.useEffect": ()=>{
            setMounted(true);
        }
    }["useSafeReducedMotion.useEffect"], []);
    return mounted ? Boolean(prefersReduced) : false;
}
_s(useSafeReducedMotion, "ADyUf2tmmHod6h6i2xj7Q1QAlO8=", false, function() {
    return [
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$framer$2d$motion$2f$dist$2f$es$2f$utils$2f$reduced$2d$motion$2f$use$2d$reduced$2d$motion$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useReducedMotion"]
    ];
});
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/src/components/InkEffects.tsx [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "default",
    ()=>InkEffects
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/jsx-dev-runtime.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/index.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$navigation$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/navigation.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$hooks$2f$useSafeReducedMotion$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/hooks/useSafeReducedMotion.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$store$2f$hooks$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/store/hooks.ts [app-client] (ecmascript)");
;
var _s = __turbopack_context__.k.signature();
'use client';
;
;
;
;
function InkEffects(param) {
    let { children } = param;
    _s();
    const pathname = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$navigation$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["usePathname"])();
    const reduceMotion = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$hooks$2f$useSafeReducedMotion$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useSafeReducedMotion"])();
    const lowFx = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$store$2f$hooks$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useAppSelector"])({
        "InkEffects.useAppSelector[lowFx]": (state)=>state.theme.lowFx
    }["InkEffects.useAppSelector[lowFx]"]);
    const canvasRef = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useRef"])(null);
    const [showIntroDrop, setShowIntroDrop] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(false);
    const isAdmin = pathname.startsWith('/admin');
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useEffect"])({
        "InkEffects.useEffect": ()=>{
            if (isAdmin || reduceMotion) return;
            setShowIntroDrop(true);
            const timer = window.setTimeout({
                "InkEffects.useEffect.timer": ()=>setShowIntroDrop(false)
            }["InkEffects.useEffect.timer"], 560);
            return ({
                "InkEffects.useEffect": ()=>window.clearTimeout(timer)
            })["InkEffects.useEffect"];
        }
    }["InkEffects.useEffect"], [
        isAdmin,
        pathname,
        reduceMotion
    ]);
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useEffect"])({
        "InkEffects.useEffect": ()=>{
            const canvas = canvasRef.current;
            const context = canvas === null || canvas === void 0 ? void 0 : canvas.getContext('2d', {
                alpha: true
            });
            if (!canvas || !context || isAdmin || reduceMotion) return;
            const particles = [];
            const impacts = [];
            let frame = 0;
            let lastPointerAt = 0;
            let width = 0;
            let height = 0;
            let pixelRatio = 1;
            let lastFrameAt = 0;
            let paused = document.hidden;
            const distortionTimers = new Map();
            const previousFilters = new Map();
            const lastPulseAt = new WeakMap();
            const contactTimers = new Map();
            let lastContactAt = 0;
            const distortionTarget = 'main section, main h1, main h2, main h3, main p, main img, main video, main article, main blockquote, main a, main [role="button"], main [class*="card"], main button, main input, main textarea, main select, header a, header button, footer a, footer button';
            const clearDistortion = {
                "InkEffects.useEffect.clearDistortion": (element)=>{
                    const timer = distortionTimers.get(element);
                    if (timer !== undefined) window.clearTimeout(timer);
                    distortionTimers.delete(element);
                    element.style.filter = previousFilters.get(element) || '';
                    previousFilters.delete(element);
                }
            }["InkEffects.useEffect.clearDistortion"];
            const disturb = {
                "InkEffects.useEffect.disturb": (target)=>{
                    const element = target instanceof Element ? target.closest(distortionTarget) : null;
                    if (!element) return;
                    if (!previousFilters.has(element)) previousFilters.set(element, element.style.filter);
                    element.style.filter = 'url(#ink-water-distortion)';
                    const now = performance.now();
                    if (now - (lastPulseAt.get(element) || 0) > 150) {
                        const pulse = document.getElementById('ink-water-pulse');
                        try {
                            pulse === null || pulse === void 0 ? void 0 : pulse.beginElement();
                        } catch (e) {}
                        lastPulseAt.set(element, now);
                    }
                    const existingTimer = distortionTimers.get(element);
                    if (existingTimer !== undefined) window.clearTimeout(existingTimer);
                    const timer = window.setTimeout({
                        "InkEffects.useEffect.disturb.timer": ()=>clearDistortion(element)
                    }["InkEffects.useEffect.disturb.timer"], 720);
                    distortionTimers.delete(element);
                    distortionTimers.set(element, timer);
                    while(distortionTimers.size > 10){
                        const oldest = distortionTimers.keys().next().value;
                        if (!oldest) break;
                        clearDistortion(oldest);
                    }
                }
            }["InkEffects.useEffect.disturb"];
            const getColors = {
                "InkEffects.useEffect.getColors": ()=>{
                    const styles = getComputedStyle(document.documentElement);
                    return [
                        styles.getPropertyValue('--accent').trim(),
                        styles.getPropertyValue('--secondary').trim()
                    ].filter(Boolean);
                }
            }["InkEffects.useEffect.getColors"];
            const showContactRipple = {
                "InkEffects.useEffect.showContactRipple": function(x, y, touch) {
                    let intro = arguments.length > 3 && arguments[3] !== void 0 ? arguments[3] : false;
                    const now = performance.now();
                    if (!intro && now - lastContactAt < (touch ? 150 : 90)) return;
                    lastContactAt = now;
                    const ripple = document.createElement('span');
                    ripple.className = "ink-water-contact".concat(intro ? ' ink-water-contact--intro' : '').concat(lowFx ? ' ink-water-contact--calm' : '');
                    ripple.style.left = "".concat(x, "px");
                    ripple.style.top = "".concat(y, "px");
                    ripple.style.setProperty('--ink-contact-color', getColors()[0] || '#e11d48');
                    document.body.appendChild(ripple);
                    const timer = window.setTimeout({
                        "InkEffects.useEffect.showContactRipple.timer": ()=>{
                            ripple.remove();
                            contactTimers.delete(ripple);
                        }
                    }["InkEffects.useEffect.showContactRipple.timer"], intro ? 1800 : 1200);
                    contactTimers.set(ripple, timer);
                    while(contactTimers.size > 14){
                        const oldest = contactTimers.keys().next().value;
                        if (!oldest) break;
                        window.clearTimeout(contactTimers.get(oldest));
                        oldest.remove();
                        contactTimers.delete(oldest);
                    }
                }
            }["InkEffects.useEffect.showContactRipple"];
            const resize = {
                "InkEffects.useEffect.resize": ()=>{
                    width = window.innerWidth;
                    height = window.innerHeight;
                    pixelRatio = Math.min(window.devicePixelRatio || 1, 1.5);
                    canvas.width = Math.round(width * pixelRatio);
                    canvas.height = Math.round(height * pixelRatio);
                    canvas.style.width = "".concat(width, "px");
                    canvas.style.height = "".concat(height, "px");
                    context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
                }
            }["InkEffects.useEffect.resize"];
            const spawn = {
                "InkEffects.useEffect.spawn": function(x, y, touch) {
                    let intro = arguments.length > 3 && arguments[3] !== void 0 ? arguments[3] : false;
                    const colors = getColors();
                    if (!colors.length) return;
                    impacts.push({
                        x,
                        y,
                        age: 0,
                        life: intro ? 1650 : touch ? 850 : 1050,
                        color: colors[Math.floor(Math.random() * colors.length)],
                        seed: Math.random() * Math.PI * 2
                    });
                    const count = intro ? lowFx ? 18 : 34 : touch ? lowFx ? 8 : 15 : lowFx ? 6 : 10;
                    for(let index = 0; index < count && particles.length < 320; index += 1){
                        const angle = Math.random() * Math.PI * 2;
                        const speed = 0.12 + Math.random() * (touch ? 0.62 : 0.48);
                        particles.push({
                            x: x + Math.cos(angle) * (2 + Math.random() * 7),
                            y: y + Math.sin(angle) * (2 + Math.random() * 7),
                            vx: Math.cos(angle) * speed,
                            vy: Math.sin(angle) * speed,
                            age: 0,
                            life: 850 + Math.random() * 850,
                            radius: intro ? 8 + Math.random() * (lowFx ? 12 : 18) : 5 + Math.random() * (lowFx ? 8 : 12),
                            color: colors[Math.floor(Math.random() * colors.length)]
                        });
                    }
                    if (!paused && !frame) frame = requestAnimationFrame(draw);
                }
            }["InkEffects.useEffect.spawn"];
            const draw = {
                "InkEffects.useEffect.draw": (time)=>{
                    frame = 0;
                    if (paused) return;
                    const delta = Math.min(34, lastFrameAt ? time - lastFrameAt : 16);
                    lastFrameAt = time;
                    context.clearRect(0, 0, width, height);
                    context.save();
                    context.globalCompositeOperation = 'screen';
                    for(let index = impacts.length - 1; index >= 0; index -= 1){
                        const impact = impacts[index];
                        impact.age += delta;
                        const progress = Math.min(impact.age / impact.life, 1);
                        const envelope = Math.sin(Math.PI * progress) ** 0.8;
                        if (progress >= 1) {
                            impacts.splice(index, 1);
                            continue;
                        }
                        for(let ring = 0; ring < 3; ring += 1){
                            const phase = (progress + ring * 0.13) % 1;
                            const radius = 9 + phase * touchRadius(impact.life);
                            context.beginPath();
                            for(let point = 0; point <= 40; point += 1){
                                const angle = point / 40 * Math.PI * 2;
                                const irregularity = 1 + 0.055 * Math.sin(angle * 5 + impact.seed + progress * 2.4) + 0.025 * Math.sin(angle * 9 - impact.seed);
                                const px = impact.x + Math.cos(angle) * radius * irregularity;
                                const py = impact.y + Math.sin(angle) * radius * irregularity * 0.82;
                                if (point === 0) context.moveTo(px, py);
                                else context.lineTo(px, py);
                            }
                            context.closePath();
                            context.strokeStyle = impact.color;
                            context.globalAlpha = envelope * (1 - ring * 0.25) * (lowFx ? 0.23 : 0.36);
                            context.lineWidth = ring === 0 ? 1.15 : 0.8;
                            context.shadowColor = impact.color;
                            context.shadowBlur = 9;
                            context.stroke();
                        }
                    }
                    context.shadowBlur = 13;
                    particles.forEach({
                        "InkEffects.useEffect.draw": (particle)=>{
                            particle.age += delta;
                            const fade = Math.max(0, 1 - particle.age / particle.life);
                            particle.vx += Math.sin(time * 0.0012 + particle.y * 0.014) * 0.006;
                            particle.vy += Math.cos(time * 0.001 + particle.x * 0.013) * 0.006;
                            particle.x += particle.vx * delta;
                            particle.y += particle.vy * delta;
                            particle.vx *= 0.992;
                            particle.vy *= 0.992;
                            const radius = particle.radius * (0.75 + (1 - fade) * 1.45);
                            const angleOffset = time * 0.00035 + particle.x * 0.008;
                            context.save();
                            context.translate(particle.x, particle.y);
                            context.rotate(angleOffset);
                            context.beginPath();
                            for(let point = 0; point <= 28; point += 1){
                                const angle = point / 28 * Math.PI * 2;
                                const edge = 1 + 0.17 * Math.sin(angle * 3 + particle.age * 0.002 + particle.y) + 0.08 * Math.sin(angle * 5 - particle.age * 0.0015 + particle.x);
                                const px = Math.cos(angle) * radius * edge;
                                const py = Math.sin(angle) * radius * edge * 0.78;
                                if (point === 0) context.moveTo(px, py);
                                else context.lineTo(px, py);
                            }
                            context.closePath();
                            const gradient = context.createRadialGradient(-radius * 0.18, -radius * 0.18, 0, 0, 0, radius * 1.25);
                            gradient.addColorStop(0, particle.color);
                            gradient.addColorStop(0.38, particle.color);
                            gradient.addColorStop(1, 'transparent');
                            context.fillStyle = gradient;
                            context.globalAlpha = fade * (lowFx ? 0.29 : 0.44);
                            context.shadowColor = particle.color;
                            context.shadowBlur = radius * 0.6;
                            context.fill();
                            context.restore();
                        }
                    }["InkEffects.useEffect.draw"]);
                    context.restore();
                    for(let index = particles.length - 1; index >= 0; index -= 1){
                        if (particles[index].age >= particles[index].life) particles.splice(index, 1);
                    }
                    if (particles.length || impacts.length) frame = requestAnimationFrame(draw);
                    else lastFrameAt = 0;
                }
            }["InkEffects.useEffect.draw"];
            const onPointer = {
                "InkEffects.useEffect.onPointer": (event)=>{
                    const now = performance.now();
                    const isTouch = event.pointerType === 'touch';
                    if (event.pointerType !== 'mouse' && !isTouch) return;
                    if (isTouch && event.type === 'pointermove' && event.buttons === 0) return;
                    if (now - lastPointerAt < (isTouch ? 85 : 38)) return;
                    lastPointerAt = now;
                    disturb(event.target);
                    showContactRipple(event.clientX, event.clientY, isTouch);
                    spawn(event.clientX, event.clientY, isTouch);
                }
            }["InkEffects.useEffect.onPointer"];
            const onVisibilityChange = {
                "InkEffects.useEffect.onVisibilityChange": ()=>{
                    paused = document.hidden;
                    if (paused && frame) {
                        cancelAnimationFrame(frame);
                        frame = 0;
                        lastFrameAt = 0;
                    } else if (!paused && (particles.length || impacts.length) && !frame) {
                        frame = requestAnimationFrame(draw);
                    }
                }
            }["InkEffects.useEffect.onVisibilityChange"];
            resize();
            const introTimer = window.setTimeout({
                "InkEffects.useEffect.introTimer": ()=>{
                    if (!paused) {
                        showContactRipple(width * 0.5, height * 0.06, false, true);
                        spawn(width * 0.5, height * 0.06, false, true);
                    }
                }
            }["InkEffects.useEffect.introTimer"], 520);
            window.addEventListener('resize', resize, {
                passive: true
            });
            window.addEventListener('pointermove', onPointer, {
                passive: true
            });
            window.addEventListener('pointerdown', onPointer, {
                passive: true
            });
            document.addEventListener('visibilitychange', onVisibilityChange);
            return ({
                "InkEffects.useEffect": ()=>{
                    window.clearTimeout(introTimer);
                    window.removeEventListener('resize', resize);
                    window.removeEventListener('pointermove', onPointer);
                    window.removeEventListener('pointerdown', onPointer);
                    document.removeEventListener('visibilitychange', onVisibilityChange);
                    distortionTimers.forEach({
                        "InkEffects.useEffect": (timer, element)=>{
                            window.clearTimeout(timer);
                            element.style.filter = previousFilters.get(element) || '';
                        }
                    }["InkEffects.useEffect"]);
                    distortionTimers.clear();
                    previousFilters.clear();
                    contactTimers.forEach({
                        "InkEffects.useEffect": (timer, ripple)=>{
                            window.clearTimeout(timer);
                            ripple.remove();
                        }
                    }["InkEffects.useEffect"]);
                    contactTimers.clear();
                    if (frame) cancelAnimationFrame(frame);
                    particles.length = 0;
                    impacts.length = 0;
                }
            })["InkEffects.useEffect"];
        }
    }["InkEffects.useEffect"], [
        isAdmin,
        lowFx,
        reduceMotion,
        pathname
    ]);
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Fragment"], {
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "ink-site-content".concat(!isAdmin && !reduceMotion ? ' ink-site-content--arrival' : ''),
                children: children
            }, void 0, false, {
                fileName: "[project]/src/components/InkEffects.tsx",
                lineNumber: 299,
                columnNumber: 7
            }, this),
            !isAdmin && !reduceMotion && showIntroDrop && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                className: "ink-onload-drop",
                "aria-hidden": "true"
            }, void 0, false, {
                fileName: "[project]/src/components/InkEffects.tsx",
                lineNumber: 303,
                columnNumber: 9
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("svg", {
                className: "ink-filter-definitions",
                "aria-hidden": "true",
                focusable: "false",
                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("defs", {
                    children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("filter", {
                        id: "ink-water-distortion",
                        x: "-8%",
                        y: "-8%",
                        width: "116%",
                        height: "116%",
                        colorInterpolationFilters: "sRGB",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("feTurbulence", {
                                type: "fractalNoise",
                                baseFrequency: "0.018 0.026",
                                numOctaves: "1",
                                seed: "8",
                                result: "waterNoise"
                            }, void 0, false, {
                                fileName: "[project]/src/components/InkEffects.tsx",
                                lineNumber: 308,
                                columnNumber: 13
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("feDisplacementMap", {
                                in: "SourceGraphic",
                                in2: "waterNoise",
                                scale: "8",
                                xChannelSelector: "R",
                                yChannelSelector: "G",
                                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("animate", {
                                    id: "ink-water-pulse",
                                    attributeName: "scale",
                                    values: "8;18;7;0",
                                    keyTimes: "0;0.24;0.64;1",
                                    dur: "720ms",
                                    begin: "indefinite",
                                    fill: "freeze"
                                }, void 0, false, {
                                    fileName: "[project]/src/components/InkEffects.tsx",
                                    lineNumber: 310,
                                    columnNumber: 15
                                }, this)
                            }, void 0, false, {
                                fileName: "[project]/src/components/InkEffects.tsx",
                                lineNumber: 309,
                                columnNumber: 13
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/src/components/InkEffects.tsx",
                        lineNumber: 307,
                        columnNumber: 11
                    }, this)
                }, void 0, false, {
                    fileName: "[project]/src/components/InkEffects.tsx",
                    lineNumber: 306,
                    columnNumber: 9
                }, this)
            }, void 0, false, {
                fileName: "[project]/src/components/InkEffects.tsx",
                lineNumber: 305,
                columnNumber: 7
            }, this),
            !isAdmin && !reduceMotion && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("canvas", {
                ref: canvasRef,
                className: "ink-interaction-canvas",
                "aria-hidden": "true"
            }, void 0, false, {
                fileName: "[project]/src/components/InkEffects.tsx",
                lineNumber: 316,
                columnNumber: 9
            }, this)
        ]
    }, void 0, true);
}
_s(InkEffects, "1gyIpCMNta9/5W1HL7hqPjmBdIE=", false, function() {
    return [
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$navigation$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["usePathname"],
        __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$hooks$2f$useSafeReducedMotion$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useSafeReducedMotion"],
        __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$store$2f$hooks$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useAppSelector"]
    ];
});
_c = InkEffects;
function touchRadius(life) {
    if (life > 1400) return 220;
    return life > 900 ? 104 : 78;
}
var _c;
__turbopack_context__.k.register(_c, "InkEffects");
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
]);

//# sourceMappingURL=src_36f2459d._.js.map