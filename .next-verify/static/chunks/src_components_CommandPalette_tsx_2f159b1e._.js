(globalThis.TURBOPACK || (globalThis.TURBOPACK = [])).push([typeof document === "object" ? document.currentScript : undefined,
"[project]/src/components/CommandPalette.tsx [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "default",
    ()=>CommandPalette
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/jsx-dev-runtime.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/index.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$framer$2d$motion$2f$dist$2f$es$2f$components$2f$AnimatePresence$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/framer-motion/dist/es/components/AnimatePresence/index.mjs [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$framer$2d$motion$2f$dist$2f$es$2f$render$2f$components$2f$motion$2f$proxy$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/framer-motion/dist/es/render/components/motion/proxy.mjs [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$navigation$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/navigation.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$book$2d$open$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__BookOpen$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/book-open.mjs [app-client] (ecmascript) <export default as BookOpen>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$code$2d$xml$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Code2$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/code-xml.mjs [app-client] (ecmascript) <export default as Code2>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$download$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Download$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/download.mjs [app-client] (ecmascript) <export default as Download>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$film$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Film$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/film.mjs [app-client] (ecmascript) <export default as Film>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$layers$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Layers$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/layers.mjs [app-client] (ecmascript) <export default as Layers>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$moon$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Moon$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/moon.mjs [app-client] (ecmascript) <export default as Moon>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$search$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Search$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/search.mjs [app-client] (ecmascript) <export default as Search>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$sparkles$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Sparkles$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/sparkles.mjs [app-client] (ecmascript) <export default as Sparkles>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$sun$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Sun$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/sun.mjs [app-client] (ecmascript) <export default as Sun>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$terminal$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Terminal$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/terminal.mjs [app-client] (ecmascript) <export default as Terminal>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$x$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__X$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/x.mjs [app-client] (ecmascript) <export default as X>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$zap$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Zap$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/zap.mjs [app-client] (ecmascript) <export default as Zap>");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$store$2f$hooks$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/store/hooks.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$store$2f$features$2f$themeSlice$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/store/features/themeSlice.ts [app-client] (ecmascript)");
;
var _s = __turbopack_context__.k.signature();
'use client';
;
;
;
;
;
;
function CommandPalette(param) {
    let { open, onClose, content } = param;
    _s();
    const [query, setQuery] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])('');
    const [activeIndex, setActiveIndex] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(0);
    const router = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$navigation$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useRouter"])();
    const dispatch = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$store$2f$hooks$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useAppDispatch"])();
    const mode = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$store$2f$hooks$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useAppSelector"])({
        "CommandPalette.useAppSelector[mode]": (s)=>s.theme.mode
    }["CommandPalette.useAppSelector[mode]"]);
    const lowFx = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$store$2f$hooks$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useAppSelector"])({
        "CommandPalette.useAppSelector[lowFx]": (s)=>s.theme.lowFx
    }["CommandPalette.useAppSelector[lowFx]"]);
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useEffect"])({
        "CommandPalette.useEffect": ()=>{
            if (open) {
                setQuery('');
                setActiveIndex(0);
            }
        }
    }["CommandPalette.useEffect"], [
        open
    ]);
    const items = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMemo"])({
        "CommandPalette.useMemo[items]": ()=>{
            var _content_skills, _content_anime;
            const list = [];
            const jump = {
                "CommandPalette.useMemo[items].jump": (hash)=>{
                    onClose();
                    const el = document.getElementById(hash);
                    if (el) el.scrollIntoView({
                        behavior: 'smooth',
                        block: 'start'
                    });
                    else router.push("/#".concat(hash));
                }
            }["CommandPalette.useMemo[items].jump"];
            const sections = [
                {
                    id: 'about',
                    label: 'About & Philosophy',
                    sub: 'Origin arc & education'
                },
                {
                    id: 'achievements',
                    label: 'Production Telemetry',
                    sub: 'Measured impact metrics'
                },
                {
                    id: 'skills',
                    label: 'Technical Arsenal',
                    sub: 'Stacks, databases & tools'
                },
                {
                    id: 'experience',
                    label: 'Career Timeline',
                    sub: 'Work experience history'
                },
                {
                    id: 'projects',
                    label: 'Featured Projects',
                    sub: 'Platforms & modules'
                },
                {
                    id: 'anime',
                    label: 'Anime Vault',
                    sub: 'Watched series & canon arcs'
                },
                {
                    id: 'novels',
                    label: 'Novel Codex',
                    sub: 'Original manuscripts'
                },
                {
                    id: 'contact',
                    label: 'Direct Uplink',
                    sub: 'Email, socials & inquiry form'
                }
            ];
            sections.forEach({
                "CommandPalette.useMemo[items]": (s)=>{
                    list.push({
                        id: "sec-".concat(s.id),
                        group: 'Sections',
                        title: s.label,
                        subtitle: s.sub,
                        icon: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$sparkles$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Sparkles$3e$__["Sparkles"], {
                            size: 14,
                            className: "text-[var(--accent)]"
                        }, void 0, false, {
                            fileName: "[project]/src/components/CommandPalette.tsx",
                            lineNumber: 83,
                            columnNumber: 15
                        }, this),
                        onSelect: {
                            "CommandPalette.useMemo[items]": ()=>jump(s.id)
                        }["CommandPalette.useMemo[items]"]
                    });
                }
            }["CommandPalette.useMemo[items]"]);
            list.push({
                id: 'act-cv',
                group: 'Actions',
                title: 'Download Resume PDF',
                subtitle: 'Harsh_Mani_Singh_Resume.pdf',
                icon: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$download$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Download$3e$__["Download"], {
                    size: 14,
                    className: "text-[var(--secondary)]"
                }, void 0, false, {
                    fileName: "[project]/src/components/CommandPalette.tsx",
                    lineNumber: 94,
                    columnNumber: 15
                }, this),
                onSelect: {
                    "CommandPalette.useMemo[items]": ()=>{
                        onClose();
                        window.location.href = '/api/resume';
                    }
                }["CommandPalette.useMemo[items]"]
            }, {
                id: 'act-web-resume',
                group: 'Actions',
                title: 'Live Synced Web Resume (Print / PDF)',
                subtitle: '/resume',
                icon: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$book$2d$open$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__BookOpen$3e$__["BookOpen"], {
                    size: 14,
                    className: "text-[var(--accent)]"
                }, void 0, false, {
                    fileName: "[project]/src/components/CommandPalette.tsx",
                    lineNumber: 105,
                    columnNumber: 15
                }, this),
                onSelect: {
                    "CommandPalette.useMemo[items]": ()=>{
                        onClose();
                        router.push('/resume');
                    }
                }["CommandPalette.useMemo[items]"]
            }, {
                id: 'act-notes',
                group: 'Actions',
                title: 'Technical Notes & Engineering Blog',
                subtitle: '/notes',
                icon: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$book$2d$open$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__BookOpen$3e$__["BookOpen"], {
                    size: 14,
                    className: "text-[var(--secondary)]"
                }, void 0, false, {
                    fileName: "[project]/src/components/CommandPalette.tsx",
                    lineNumber: 116,
                    columnNumber: 15
                }, this),
                onSelect: {
                    "CommandPalette.useMemo[items]": ()=>{
                        onClose();
                        router.push('/notes');
                    }
                }["CommandPalette.useMemo[items]"]
            }, {
                id: 'act-theme',
                group: 'Actions',
                title: mode === 'night' ? 'Switch to Daybreak Mode' : 'Switch to Night Mode',
                subtitle: 'Toggle light / dark color scheme',
                icon: mode === 'night' ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$sun$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Sun$3e$__["Sun"], {
                    size: 14
                }, void 0, false, {
                    fileName: "[project]/src/components/CommandPalette.tsx",
                    lineNumber: 127,
                    columnNumber: 34
                }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$moon$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Moon$3e$__["Moon"], {
                    size: 14
                }, void 0, false, {
                    fileName: "[project]/src/components/CommandPalette.tsx",
                    lineNumber: 127,
                    columnNumber: 54
                }, this),
                onSelect: {
                    "CommandPalette.useMemo[items]": ()=>{
                        dispatch((0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$store$2f$features$2f$themeSlice$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toggleTheme"])());
                        onClose();
                    }
                }["CommandPalette.useMemo[items]"]
            }, {
                id: 'act-fx',
                group: 'Actions',
                title: lowFx ? 'Enable Ink & Water Effects' : 'Reduce Ink & Water Effects',
                subtitle: 'Toggle scroll reveals and pointer ripples',
                icon: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$zap$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Zap$3e$__["Zap"], {
                    size: 14,
                    className: "text-amber-400"
                }, void 0, false, {
                    fileName: "[project]/src/components/CommandPalette.tsx",
                    lineNumber: 138,
                    columnNumber: 15
                }, this),
                onSelect: {
                    "CommandPalette.useMemo[items]": ()=>{
                        dispatch((0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$store$2f$features$2f$themeSlice$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toggleLowFx"])());
                        onClose();
                    }
                }["CommandPalette.useMemo[items]"]
            }, {
                id: 'act-admin',
                group: 'Actions',
                title: 'Open Admin Console',
                subtitle: '/admin',
                icon: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$terminal$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Terminal$3e$__["Terminal"], {
                    size: 14,
                    className: "text-[var(--accent)]"
                }, void 0, false, {
                    fileName: "[project]/src/components/CommandPalette.tsx",
                    lineNumber: 149,
                    columnNumber: 15
                }, this),
                onSelect: {
                    "CommandPalette.useMemo[items]": ()=>{
                        onClose();
                        router.push('/admin');
                    }
                }["CommandPalette.useMemo[items]"]
            });
            (content.projects || []).filter({
                "CommandPalette.useMemo[items]": (p)=>p.visible !== false
            }["CommandPalette.useMemo[items]"]).forEach({
                "CommandPalette.useMemo[items]": (p)=>{
                    var _p_tech;
                    list.push({
                        id: "proj-".concat(p.id),
                        group: 'Projects',
                        title: p.title,
                        subtitle: (_p_tech = p.tech) === null || _p_tech === void 0 ? void 0 : _p_tech.join(' · '),
                        icon: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$code$2d$xml$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Code2$3e$__["Code2"], {
                            size: 14,
                            className: "text-[var(--secondary)]"
                        }, void 0, false, {
                            fileName: "[project]/src/components/CommandPalette.tsx",
                            lineNumber: 165,
                            columnNumber: 17
                        }, this),
                        onSelect: {
                            "CommandPalette.useMemo[items]": ()=>jump('projects')
                        }["CommandPalette.useMemo[items]"]
                    });
                }
            }["CommandPalette.useMemo[items]"]);
            (content.notes || []).filter({
                "CommandPalette.useMemo[items]": (n)=>n.visible !== false
            }["CommandPalette.useMemo[items]"]).forEach({
                "CommandPalette.useMemo[items]": (n)=>{
                    list.push({
                        id: "note-".concat(n.id),
                        group: 'Engineering Notes',
                        title: n.title,
                        subtitle: (n.tags || []).join(' · '),
                        icon: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$book$2d$open$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__BookOpen$3e$__["BookOpen"], {
                            size: 14,
                            className: "text-[var(--secondary)]"
                        }, void 0, false, {
                            fileName: "[project]/src/components/CommandPalette.tsx",
                            lineNumber: 178,
                            columnNumber: 17
                        }, this),
                        onSelect: {
                            "CommandPalette.useMemo[items]": ()=>{
                                onClose();
                                router.push("/notes/".concat(encodeURIComponent(n.id)));
                            }
                        }["CommandPalette.useMemo[items]"]
                    });
                }
            }["CommandPalette.useMemo[items]"]);
            (content.novels || []).filter({
                "CommandPalette.useMemo[items]": (n)=>n.visible !== false
            }["CommandPalette.useMemo[items]"]).forEach({
                "CommandPalette.useMemo[items]": (n)=>{
                    var _n_pages;
                    list.push({
                        id: "novel-".concat(n.id),
                        group: 'Novels',
                        title: n.title,
                        subtitle: "".concat(((_n_pages = n.pages) === null || _n_pages === void 0 ? void 0 : _n_pages.length) || 0, " pages · ").concat(n.status),
                        icon: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$book$2d$open$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__BookOpen$3e$__["BookOpen"], {
                            size: 14,
                            className: "text-[var(--accent)]"
                        }, void 0, false, {
                            fileName: "[project]/src/components/CommandPalette.tsx",
                            lineNumber: 194,
                            columnNumber: 17
                        }, this),
                        onSelect: {
                            "CommandPalette.useMemo[items]": ()=>{
                                onClose();
                                router.push("/novels/".concat(n.id));
                            }
                        }["CommandPalette.useMemo[items]"]
                    });
                }
            }["CommandPalette.useMemo[items]"]);
            (((_content_skills = content.skills) === null || _content_skills === void 0 ? void 0 : _content_skills.categories) || []).forEach({
                "CommandPalette.useMemo[items]": (cat)=>{
                    var _cat_items;
                    list.push({
                        id: "skill-".concat(cat.id),
                        group: 'Skills',
                        title: cat.name,
                        subtitle: (_cat_items = cat.items) === null || _cat_items === void 0 ? void 0 : _cat_items.slice(0, 6).join(', '),
                        icon: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$layers$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Layers$3e$__["Layers"], {
                            size: 14,
                            className: "text-[var(--tertiary)]"
                        }, void 0, false, {
                            fileName: "[project]/src/components/CommandPalette.tsx",
                            lineNumber: 208,
                            columnNumber: 15
                        }, this),
                        onSelect: {
                            "CommandPalette.useMemo[items]": ()=>jump('skills')
                        }["CommandPalette.useMemo[items]"]
                    });
                }
            }["CommandPalette.useMemo[items]"]);
            (((_content_anime = content.anime) === null || _content_anime === void 0 ? void 0 : _content_anime.watchedAnime) || []).slice(0, 20).forEach({
                "CommandPalette.useMemo[items]": (a)=>{
                    list.push({
                        id: "anime-".concat(a.id),
                        group: 'Anime Vault',
                        title: a.title,
                        subtitle: "".concat(a.status || 'Completed', " · ★ ").concat(a.rating || '—'),
                        icon: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$film$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Film$3e$__["Film"], {
                            size: 14,
                            className: "text-pink-400"
                        }, void 0, false, {
                            fileName: "[project]/src/components/CommandPalette.tsx",
                            lineNumber: 219,
                            columnNumber: 15
                        }, this),
                        onSelect: {
                            "CommandPalette.useMemo[items]": ()=>jump('anime')
                        }["CommandPalette.useMemo[items]"]
                    });
                }
            }["CommandPalette.useMemo[items]"]);
            return list;
        }
    }["CommandPalette.useMemo[items]"], [
        content,
        dispatch,
        lowFx,
        mode,
        onClose,
        router
    ]);
    const filtered = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMemo"])({
        "CommandPalette.useMemo[filtered]": ()=>{
            const q = query.trim().toLowerCase();
            if (!q) return items.slice(0, 14);
            return items.filter({
                "CommandPalette.useMemo[filtered]": (it)=>it.title.toLowerCase().includes(q) || (it.subtitle || '').toLowerCase().includes(q) || it.group.toLowerCase().includes(q)
            }["CommandPalette.useMemo[filtered]"]).slice(0, 16);
        }
    }["CommandPalette.useMemo[filtered]"], [
        items,
        query
    ]);
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useEffect"])({
        "CommandPalette.useEffect": ()=>{
            setActiveIndex(0);
        }
    }["CommandPalette.useEffect"], [
        query
    ]);
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useEffect"])({
        "CommandPalette.useEffect": ()=>{
            if (!open) return;
            const onKey = {
                "CommandPalette.useEffect.onKey": (e)=>{
                    if (e.key === 'Escape') {
                        e.preventDefault();
                        onClose();
                    } else if (e.key === 'ArrowDown') {
                        e.preventDefault();
                        setActiveIndex({
                            "CommandPalette.useEffect.onKey": (i)=>filtered.length ? (i + 1) % filtered.length : 0
                        }["CommandPalette.useEffect.onKey"]);
                    } else if (e.key === 'ArrowUp') {
                        e.preventDefault();
                        setActiveIndex({
                            "CommandPalette.useEffect.onKey": (i)=>filtered.length ? (i - 1 + filtered.length) % filtered.length : 0
                        }["CommandPalette.useEffect.onKey"]);
                    } else if (e.key === 'Enter' && filtered[activeIndex]) {
                        e.preventDefault();
                        filtered[activeIndex].onSelect();
                    }
                }
            }["CommandPalette.useEffect.onKey"];
            window.addEventListener('keydown', onKey);
            return ({
                "CommandPalette.useEffect": ()=>window.removeEventListener('keydown', onKey)
            })["CommandPalette.useEffect"];
        }
    }["CommandPalette.useEffect"], [
        open,
        filtered,
        activeIndex,
        onClose
    ]);
    if (!open) return null;
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$framer$2d$motion$2f$dist$2f$es$2f$components$2f$AnimatePresence$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["AnimatePresence"], {
        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$framer$2d$motion$2f$dist$2f$es$2f$render$2f$components$2f$motion$2f$proxy$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["motion"].div, {
            initial: {
                opacity: 0
            },
            animate: {
                opacity: 1
            },
            exit: {
                opacity: 0
            },
            className: "fixed inset-0 z-50 flex items-start justify-center bg-black/60 backdrop-blur-sm px-4 pt-16 sm:pt-24",
            onClick: onClose,
            children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$framer$2d$motion$2f$dist$2f$es$2f$render$2f$components$2f$motion$2f$proxy$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["motion"].div, {
                initial: {
                    opacity: 0,
                    scale: 0.96,
                    y: -12
                },
                animate: {
                    opacity: 1,
                    scale: 1,
                    y: 0
                },
                exit: {
                    opacity: 0,
                    scale: 0.96,
                    y: -12
                },
                transition: {
                    duration: 0.18
                },
                className: "w-full max-w-xl overflow-hidden rounded-2xl border border-[var(--line)] bg-[var(--bg-elevated)] shadow-2xl",
                onClick: (e)=>e.stopPropagation(),
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "flex items-center gap-3 border-b border-[var(--line)] px-4 py-3",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$search$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Search$3e$__["Search"], {
                                size: 16,
                                className: "text-[var(--accent)] shrink-0"
                            }, void 0, false, {
                                fileName: "[project]/src/components/CommandPalette.tsx",
                                lineNumber: 287,
                                columnNumber: 13
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("input", {
                                autoFocus: true,
                                type: "text",
                                value: query,
                                onChange: (e)=>setQuery(e.target.value),
                                placeholder: "Jump to section, project, skill, novel, or action...",
                                className: "w-full bg-transparent text-sm text-[var(--text)] placeholder:text-[var(--muted)] focus:outline-none border-none"
                            }, void 0, false, {
                                fileName: "[project]/src/components/CommandPalette.tsx",
                                lineNumber: 288,
                                columnNumber: 13
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                type: "button",
                                onClick: onClose,
                                "aria-label": "Close command palette",
                                className: "rounded-lg p-1 text-[var(--muted)] hover:text-[var(--text)]",
                                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$x$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__X$3e$__["X"], {
                                    size: 16
                                }, void 0, false, {
                                    fileName: "[project]/src/components/CommandPalette.tsx",
                                    lineNumber: 302,
                                    columnNumber: 15
                                }, this)
                            }, void 0, false, {
                                fileName: "[project]/src/components/CommandPalette.tsx",
                                lineNumber: 296,
                                columnNumber: 13
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/src/components/CommandPalette.tsx",
                        lineNumber: 286,
                        columnNumber: 11
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "max-h-[60vh] overflow-y-auto p-2 space-y-1",
                        children: filtered.length === 0 ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                            className: "py-10 text-center text-xs font-mono text-[var(--muted)]",
                            children: "No matching items found."
                        }, void 0, false, {
                            fileName: "[project]/src/components/CommandPalette.tsx",
                            lineNumber: 308,
                            columnNumber: 15
                        }, this) : filtered.map((item, idx)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                type: "button",
                                onClick: item.onSelect,
                                onMouseEnter: ()=>setActiveIndex(idx),
                                className: "flex w-full items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-left transition-colors ".concat(idx === activeIndex ? 'bg-[var(--accent-soft)] text-[var(--text)]' : 'text-[var(--text-secondary)] hover:bg-[var(--surface)]'),
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                        className: "flex items-center gap-3 min-w-0",
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                className: "flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[var(--line)] bg-[var(--surface)]",
                                                children: item.icon
                                            }, void 0, false, {
                                                fileName: "[project]/src/components/CommandPalette.tsx",
                                                lineNumber: 325,
                                                columnNumber: 21
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                className: "min-w-0",
                                                children: [
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                                        className: "text-xs sm:text-sm font-bold text-[var(--text)] truncate",
                                                        children: item.title
                                                    }, void 0, false, {
                                                        fileName: "[project]/src/components/CommandPalette.tsx",
                                                        lineNumber: 329,
                                                        columnNumber: 23
                                                    }, this),
                                                    item.subtitle && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                                        className: "text-[11px] font-mono text-[var(--muted)] truncate",
                                                        children: item.subtitle
                                                    }, void 0, false, {
                                                        fileName: "[project]/src/components/CommandPalette.tsx",
                                                        lineNumber: 333,
                                                        columnNumber: 25
                                                    }, this)
                                                ]
                                            }, void 0, true, {
                                                fileName: "[project]/src/components/CommandPalette.tsx",
                                                lineNumber: 328,
                                                columnNumber: 21
                                            }, this)
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/src/components/CommandPalette.tsx",
                                        lineNumber: 324,
                                        columnNumber: 19
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                        className: "shrink-0 rounded-md border border-[var(--line)] bg-[var(--surface)] px-2 py-0.5 font-mono text-[10px] text-[var(--muted)]",
                                        children: item.group
                                    }, void 0, false, {
                                        fileName: "[project]/src/components/CommandPalette.tsx",
                                        lineNumber: 339,
                                        columnNumber: 19
                                    }, this)
                                ]
                            }, item.id, true, {
                                fileName: "[project]/src/components/CommandPalette.tsx",
                                lineNumber: 313,
                                columnNumber: 17
                            }, this))
                    }, void 0, false, {
                        fileName: "[project]/src/components/CommandPalette.tsx",
                        lineNumber: 306,
                        columnNumber: 11
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "hidden sm:flex items-center justify-between border-t border-[var(--line)] px-4 py-2 text-[10px] font-mono text-[var(--muted)]",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                children: "↑↓ navigate · ↵ select"
                            }, void 0, false, {
                                fileName: "[project]/src/components/CommandPalette.tsx",
                                lineNumber: 348,
                                columnNumber: 13
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                children: "ESC to close"
                            }, void 0, false, {
                                fileName: "[project]/src/components/CommandPalette.tsx",
                                lineNumber: 349,
                                columnNumber: 13
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/src/components/CommandPalette.tsx",
                        lineNumber: 347,
                        columnNumber: 11
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/src/components/CommandPalette.tsx",
                lineNumber: 278,
                columnNumber: 9
            }, this)
        }, void 0, false, {
            fileName: "[project]/src/components/CommandPalette.tsx",
            lineNumber: 271,
            columnNumber: 7
        }, this)
    }, void 0, false, {
        fileName: "[project]/src/components/CommandPalette.tsx",
        lineNumber: 270,
        columnNumber: 5
    }, this);
}
_s(CommandPalette, "ceTO6+ZdQxSWeNOkbIVJSj7HTNw=", false, function() {
    return [
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$navigation$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useRouter"],
        __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$store$2f$hooks$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useAppDispatch"],
        __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$store$2f$hooks$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useAppSelector"],
        __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$store$2f$hooks$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useAppSelector"]
    ];
});
_c = CommandPalette;
var _c;
__turbopack_context__.k.register(_c, "CommandPalette");
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/src/components/CommandPalette.tsx [app-client] (ecmascript, next/dynamic entry)", ((__turbopack_context__) => {

__turbopack_context__.n(__turbopack_context__.i("[project]/src/components/CommandPalette.tsx [app-client] (ecmascript)"));
}),
]);

//# sourceMappingURL=src_components_CommandPalette_tsx_2f159b1e._.js.map