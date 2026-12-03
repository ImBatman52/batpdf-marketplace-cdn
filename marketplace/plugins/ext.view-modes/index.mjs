// @batpdf-manifest {"id":"ext.view-modes","name":"阅读视图与旋转控制","version":"1.0.0","author":"官方扩展","category":"pdfexpert","summary":"提供单双页切换、左右旋转90度、三档自动滚屏、横向阅读标尺以及全屏专注阅读控制。","capabilities":["单双页视图与左右旋转90度","三档变速自动滚屏","横向阅读标尺与全屏切换"],"inject":["document","slots","commands"]}
// \0batpdf-sdk:lucide-react
var e = globalThis.__BATPDF_SDK__.lucideReact, t = e.Columns2, n = e.File, r = e.Maximize2, i = e.Minimize2, a = e.Pause, o = e.Play, s = e.RotateCcw, c = e.RotateCw, l = e.ScanLine, u = globalThis.__BATPDF_SDK__.React, d = u.useEffect, f = u.useRef, p = u.useState, m = u.useSyncExternalStore, h = globalThis.__BATPDF_SDK__.ReactDom.createPortal, g = globalThis.__BATPDF_SDK__.jsxRuntime, _ = g.Fragment, v = g.jsx, y = g.jsxs, b = {
	slow: 36,
	medium: 72,
	fast: 128
}, x = {
	slow: "慢",
	medium: "中",
	fast: "快"
};
function S() {
	typeof document < "u" && (document.fullscreenElement ? document.exitFullscreen().catch(() => {}) : document.documentElement.requestFullscreen?.().catch(() => {}));
}
function C({ active: e, currentPage: t, pageCount: n }) {
	let [r, i] = p(null);
	if (d(() => {
		if (!e || typeof document > "u") {
			i(null);
			return;
		}
		let t = (e) => {
			let t = document.querySelector(".pdf-viewport");
			if (!t) {
				i(null);
				return;
			}
			let n = t.getBoundingClientRect();
			i(e.clientX >= n.left && e.clientX <= n.right && e.clientY >= n.top && e.clientY <= n.bottom ? {
				visible: !0,
				top: e.clientY,
				left: n.left,
				width: n.width,
				vpTop: n.top,
				vpBottom: n.bottom
			} : (e) => e ? {
				...e,
				visible: !1
			} : null);
		}, n = () => {
			i((e) => e ? {
				...e,
				visible: !1
			} : null);
		};
		return window.addEventListener("mousemove", t, { passive: !0 }), document.addEventListener("mouseleave", n), () => {
			window.removeEventListener("mousemove", t), document.removeEventListener("mouseleave", n);
		};
	}, [e]), !e || !r || !r.visible || typeof document > "u") return null;
	let a = Math.max(r.vpTop, Math.min(r.vpBottom - 28, r.top - 14)), o = n > 0 ? Math.max(0, Math.min(100, t / n * 100)) : 0;
	return h(/* @__PURE__ */ y(_, { children: [/* @__PURE__ */ v("div", {
		"aria-hidden": "true",
		style: {
			position: "fixed",
			left: r.left,
			top: r.vpTop,
			width: r.width,
			height: 2,
			backgroundColor: "transparent",
			pointerEvents: "none",
			zIndex: 28
		},
		children: /* @__PURE__ */ v("div", { style: {
			width: `${o}%`,
			height: "100%",
			backgroundColor: "var(--accent)",
			opacity: .65,
			transition: "width 160ms ease-out"
		} })
	}), /* @__PURE__ */ v("div", {
		"aria-hidden": "true",
		style: {
			position: "fixed",
			left: r.left,
			top: a,
			width: r.width,
			height: 28,
			pointerEvents: "none",
			zIndex: 28,
			background: "linear-gradient(180deg, rgba(29, 78, 216, 0.04) 0%, rgba(29, 78, 216, 0.11) 50%, rgba(29, 78, 216, 0.04) 100%)",
			borderTop: "1px solid rgba(29, 78, 216, 0.22)",
			borderBottom: "1px solid rgba(29, 78, 216, 0.22)"
		}
	})] }), document.body);
}
function w({ ctx: e }) {
	let u = m((t) => e.document.subscribe(t), () => e.document.getSnapshot()), [h, g] = p(() => typeof document < "u" && !!document.fullscreenElement), [_, w] = p(!1), [T, E] = p("medium"), [D, O] = p(!1), k = f(!1), A = f(0);
	d(() => {
		if (typeof document > "u") return;
		let e = () => {
			g(!!document.fullscreenElement);
		};
		return document.addEventListener("fullscreenchange", e), () => {
			document.removeEventListener("fullscreenchange", e);
		};
	}, []), d(() => {
		u.isOpen || w(!1);
	}, [u.isOpen]), d(() => {
		if (!_ || !u.isOpen || typeof window > "u") return;
		let t = () => {
			k.current = !0;
		}, n = () => {
			k.current = !1;
		};
		window.addEventListener("pointerdown", t, !0), window.addEventListener("pointerup", n, !0), window.addEventListener("pointercancel", n, !0), window.addEventListener("blur", n);
		let r = 0, i = performance.now();
		A.current = 0;
		let a = (t) => {
			let n = Math.min(.05, Math.max(0, (t - i) / 1e3));
			i = t;
			let o = window.getSelection(), s = !!(o && !o.isCollapsed && o.toString().length > 0), c = e.slots.getActiveView();
			if (!k.current && !s && c === "reader") {
				let e = document.querySelector(".pdf-viewport");
				if (e) {
					let t = Math.max(0, e.scrollHeight - e.clientHeight);
					if (e.scrollTop >= t - 1) {
						w(!1);
						return;
					}
					A.current += b[T] * n;
					let r = Math.floor(A.current);
					r >= 1 && (A.current -= r, e.scrollTop = Math.min(t, e.scrollTop + r));
				}
			}
			r = window.requestAnimationFrame(a);
		};
		return r = window.requestAnimationFrame(a), () => {
			window.cancelAnimationFrame(r), window.removeEventListener("pointerdown", t, !0), window.removeEventListener("pointerup", n, !0), window.removeEventListener("pointercancel", n, !0), window.removeEventListener("blur", n);
		};
	}, [
		e,
		_,
		T,
		u.isOpen
	]);
	let j = u.viewMode === "two-page", M = !!u.coverPageAlone, N = u.pageRotationDelta ? `当前已旋转${u.pageRotationDelta}度` : "";
	return /* @__PURE__ */ y("div", {
		style: {
			display: "inline-flex",
			alignItems: "center",
			gap: 4
		},
		children: [
			/* @__PURE__ */ y("div", {
				className: "segmented-toggle",
				role: "group",
				"aria-label": "页面视图模式",
				children: [/* @__PURE__ */ y("button", {
					type: "button",
					className: `segmented-btn${j ? "" : " is-active"}`,
					disabled: !u.isOpen,
					title: "单页连续",
					onClick: () => e.document.setViewMode("single"),
					children: [/* @__PURE__ */ v(n, { size: 13 }), /* @__PURE__ */ v("span", { children: "单页连续" })]
				}), /* @__PURE__ */ y("button", {
					type: "button",
					className: `segmented-btn${j ? " is-active" : ""}`,
					disabled: !u.isOpen,
					title: "双页并排",
					onClick: () => e.document.setViewMode("two-page"),
					children: [/* @__PURE__ */ v(t, { size: 13 }), /* @__PURE__ */ v("span", { children: "双页并排" })]
				})]
			}),
			j ? /* @__PURE__ */ v("button", {
				type: "button",
				className: `toolbar-plugin-btn${M ? " is-active" : ""}`,
				disabled: !u.isOpen,
				title: "双页模式下第1页封面单独成页显示",
				onClick: () => e.document.toggleCoverPageAlone?.(),
				children: /* @__PURE__ */ v("span", { children: "封面单独" })
			}) : null,
			/* @__PURE__ */ v("button", {
				type: "button",
				className: "icon-btn",
				disabled: !u.isOpen,
				title: N ? `左旋90度 ${N}` : "左旋90度",
				"aria-label": "左旋90度",
				onClick: () => e.document.rotateView(-90),
				children: /* @__PURE__ */ v(s, { size: 15 })
			}),
			/* @__PURE__ */ v("button", {
				type: "button",
				className: "icon-btn",
				disabled: !u.isOpen,
				title: N ? `右旋90度 ${N}` : "右旋90度",
				"aria-label": "右旋90度",
				onClick: () => e.document.rotateView(90),
				children: /* @__PURE__ */ v(c, { size: 15 })
			}),
			/* @__PURE__ */ y("button", {
				type: "button",
				className: `toolbar-plugin-btn${_ ? " is-active" : ""}`,
				disabled: !u.isOpen,
				title: _ ? "暂停自动滚屏" : "开启平滑自动滚屏",
				onClick: () => w((e) => !e),
				children: [v(_ ? a : o, { size: 14 }), /* @__PURE__ */ v("span", { children: "自动滚屏" })]
			}),
			_ ? /* @__PURE__ */ v("div", {
				className: "segmented-toggle",
				role: "group",
				"aria-label": "自动滚屏速度",
				children: [
					"slow",
					"medium",
					"fast"
				].map((e) => /* @__PURE__ */ v("button", {
					type: "button",
					className: `segmented-btn${T === e ? " is-active" : ""}`,
					title: `滚屏速度${x[e]}`,
					onClick: () => E(e),
					children: /* @__PURE__ */ v("span", { children: x[e] })
				}, e))
			}) : null,
			/* @__PURE__ */ y("button", {
				type: "button",
				className: `toolbar-plugin-btn${D ? " is-active" : ""}`,
				disabled: !u.isOpen,
				title: "开启或关闭水平阅读标尺引导带",
				onClick: () => O((e) => !e),
				children: [/* @__PURE__ */ v(l, { size: 14 }), /* @__PURE__ */ v("span", { children: "阅读标尺" })]
			}),
			/* @__PURE__ */ y("button", {
				type: "button",
				className: `toolbar-plugin-btn${h ? " is-active" : ""}`,
				title: h ? "退出全屏" : "全屏阅读",
				"aria-label": h ? "退出全屏" : "全屏阅读",
				onClick: S,
				children: [v(h ? i : r, { size: 14 }), /* @__PURE__ */ v("span", { children: h ? "退出全屏" : "全屏阅读" })]
			}),
			/* @__PURE__ */ v(C, {
				active: D && u.isOpen,
				currentPage: u.currentPage,
				pageCount: u.pageCount
			})
		]
	});
}
var T = {
	name: "ext.view-modes",
	inject: [
		"document",
		"slots",
		"commands"
	],
	apply(e) {
		e.slots.registerToolbarItem(e, {
			id: "ext.view-modes.toolbar",
			pluginId: "ext.view-modes",
			order: 40,
			label: "视图与旋转",
			render: () => /* @__PURE__ */ v(w, { ctx: e })
		}), e.commands.register(e, {
			id: "ext.view-modes.rotate-left",
			pluginId: "ext.view-modes",
			key: "l",
			alt: !0,
			description: "向左旋转90度",
			handler: () => {
				e.document.getSnapshot().isOpen && e.document.rotateView(-90);
			}
		}), e.commands.register(e, {
			id: "ext.view-modes.rotate-right",
			pluginId: "ext.view-modes",
			key: "r",
			alt: !0,
			description: "向右旋转90度",
			handler: () => {
				e.document.getSnapshot().isOpen && e.document.rotateView(90);
			}
		}), e.commands.register(e, {
			id: "ext.view-modes.fullscreen",
			pluginId: "ext.view-modes",
			key: "f",
			metaOrCtrl: !0,
			alt: !0,
			description: "切换全屏阅读",
			handler: () => S()
		});
	}
}, E = T, D = {
	id: "ext.view-modes",
	name: "阅读视图与旋转控制",
	version: "1.0.0",
	author: "官方扩展",
	category: "pdfexpert",
	defaultEnabled: !1,
	canDisable: !0,
	summary: "提供单双页切换、左右旋转90度、三档自动滚屏、横向阅读标尺以及全屏专注阅读控制。",
	capabilities: [
		"单双页视图与左右旋转90度",
		"三档变速自动滚屏",
		"横向阅读标尺与全屏切换"
	],
	inject: [
		"document",
		"slots",
		"commands"
	],
	source: "marketplace",
	plugin: T
};
export { D as default, D as manifest, E as plugin };
