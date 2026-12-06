(globalThis.TURBOPACK || (globalThis.TURBOPACK = [])).push([typeof document === "object" ? document.currentScript : undefined,
"[project]/src/components/ArcCursor.tsx [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "default",
    ()=>ArcCursor
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/jsx-dev-runtime.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/index.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$store$2f$hooks$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/store/hooks.ts [app-client] (ecmascript)");
;
var _s = __turbopack_context__.k.signature();
'use client';
;
;
function ArcCursor() {
    _s();
    const cursorRef = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useRef"])(null);
    const customCursor = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$store$2f$hooks$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useAppSelector"])({
        "ArcCursor.useAppSelector[customCursor]": (s)=>s.theme.customCursor
    }["ArcCursor.useAppSelector[customCursor]"]);
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useEffect"])({
        "ArcCursor.useEffect": ()=>{
            if (!customCursor) return undefined;
            if (!window.matchMedia('(pointer: fine)').matches) return undefined;
            const cursor = cursorRef.current;
            if (!cursor) return undefined;
            const move = {
                "ArcCursor.useEffect.move": (event)=>{
                    var _target_closest;
                    cursor.style.transform = "translate(".concat(event.clientX, "px, ").concat(event.clientY, "px)");
                    cursor.dataset.visible = 'true';
                    const target = event.target;
                    cursor.dataset.locked = (target === null || target === void 0 ? void 0 : (_target_closest = target.closest) === null || _target_closest === void 0 ? void 0 : _target_closest.call(target, 'a, button, input, textarea, select, [role="button"]')) ? 'true' : 'false';
                }
            }["ArcCursor.useEffect.move"];
            const leave = {
                "ArcCursor.useEffect.leave": ()=>{
                    cursor.dataset.visible = 'false';
                }
            }["ArcCursor.useEffect.leave"];
            window.addEventListener('pointermove', move);
            document.documentElement.addEventListener('mouseleave', leave);
            return ({
                "ArcCursor.useEffect": ()=>{
                    window.removeEventListener('pointermove', move);
                    document.documentElement.removeEventListener('mouseleave', leave);
                }
            })["ArcCursor.useEffect"];
        }
    }["ArcCursor.useEffect"], [
        customCursor
    ]);
    if (!customCursor) return null;
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
        ref: cursorRef,
        className: "arc-cursor",
        "data-visible": "false",
        "data-locked": "false",
        "aria-hidden": "true",
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                className: "arc-cursor__core"
            }, void 0, false, {
                fileName: "[project]/src/components/ArcCursor.tsx",
                lineNumber: 49,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                className: "arc-cursor__ring"
            }, void 0, false, {
                fileName: "[project]/src/components/ArcCursor.tsx",
                lineNumber: 50,
                columnNumber: 7
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/src/components/ArcCursor.tsx",
        lineNumber: 42,
        columnNumber: 5
    }, this);
}
_s(ArcCursor, "ZJSVGQTKbBlBVtzRYQxfXwTigJo=", false, function() {
    return [
        __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$store$2f$hooks$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useAppSelector"]
    ];
});
_c = ArcCursor;
var _c;
__turbopack_context__.k.register(_c, "ArcCursor");
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/src/components/ArcCursor.tsx [app-client] (ecmascript, next/dynamic entry)", ((__turbopack_context__) => {

__turbopack_context__.n(__turbopack_context__.i("[project]/src/components/ArcCursor.tsx [app-client] (ecmascript)"));
}),
]);

//# sourceMappingURL=src_components_ArcCursor_tsx_bc69b87f._.js.map