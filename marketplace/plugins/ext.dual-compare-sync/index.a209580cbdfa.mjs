// @batpdf-manifest {"id":"ext.dual-compare-sync","name":"双文档并排同步对照","version":"1.0.0","author":"官方扩展","category":"pdfexpert","summary":"在当前窗口右侧开启第二阅读窗格对照已打开标签或外部PDF，支持同步翻页滚动锁定、页码偏移与本页文本差异速览。","capabilities":["同窗口左右分栏对照任意标签或外部PDF","同步翻页与滚动锁定支持双语页码偏移","本页正文增删差异速览与独立缩放切换"],"inject":["document","slots","host","commands"]}
// \0rolldown/runtime.js
var e = Object.defineProperty, t = (t, n) => {
	let r = Object.setPrototypeOf({}, null);
	for (var i in t) e(r, i, {
		get: t[i],
		enumerable: !0
	});
	return n & 1 || e(r, Symbol.toStringTag, { value: "Module" }), n & 2 ? r : Object.preventExtensions(r);
}, n = globalThis.__BATPDF_SDK__.lucideReact, r = n.ArrowLeftRight, i = n.Columns2, a = n.FileDiff, o = n.FolderOpen, s = n.Lock, c = n.RefreshCw, l = n.Unlock, u = n.X, d = /* @__PURE__ */ t({
	AbortException: () => p,
	AnnotationEditorLayer: () => m,
	AnnotationEditorParamsType: () => h,
	AnnotationEditorType: () => g,
	AnnotationEditorUIManager: () => _,
	AnnotationLayer: () => v,
	AnnotationMode: () => y,
	AnnotationType: () => b,
	CSSConstants: () => x,
	ColorPicker: () => S,
	DOMSVGFactory: () => C,
	DrawLayer: () => w,
	FeatureTest: () => T,
	GlobalWorkerOptions: () => E,
	ImageKind: () => D,
	InvalidPDFException: () => O,
	MathClamp: () => k,
	OPS: () => A,
	OutputScale: () => j,
	PDFDataRangeTransport: () => M,
	PDFDateString: () => N,
	PDFWorker: () => P,
	PasswordException: () => F,
	PasswordResponses: () => ee,
	PermissionFlag: () => te,
	PixelsPerInch: () => ne,
	RenderingCancelledException: () => re,
	ResponseException: () => ie,
	SignatureExtractor: () => ae,
	SupportedImageMimeTypes: () => oe,
	TextLayer: () => se,
	TextLayerImages: () => ce,
	TouchManager: () => le,
	Util: () => ue,
	VerbosityLevel: () => de,
	XfaLayer: () => fe,
	applyOpacity: () => pe,
	build: () => me,
	createValidAbsoluteUrl: () => he,
	fetchData: () => ge,
	findContrastColor: () => _e,
	getDocument: () => ve,
	getFilenameFromUrl: () => ye,
	getPdfFilenameFromUrl: () => be,
	getRGB: () => xe,
	getRGBA: () => Se,
	getUuid: () => Ce,
	isDataScheme: () => we,
	isPdfFile: () => Te,
	isValidExplicitDest: () => Ee,
	makeArr: () => De,
	makeMap: () => Oe,
	makeObj: () => ke,
	makeSet: () => Ae,
	noContextMenu: () => je,
	normalizeUnicode: () => Me,
	renderRichText: () => Ne,
	setLayerDimensions: () => Pe,
	shadow: () => Fe,
	stopEvent: () => Ie,
	updateUrlHash: () => Le,
	version: () => Re
}), f = globalThis.__BATPDF_SDK__.pdfjsLib, p = f.AbortException, m = f.AnnotationEditorLayer, h = f.AnnotationEditorParamsType, g = f.AnnotationEditorType, _ = f.AnnotationEditorUIManager, v = f.AnnotationLayer, y = f.AnnotationMode, b = f.AnnotationType, x = f.CSSConstants, S = f.ColorPicker, C = f.DOMSVGFactory, w = f.DrawLayer, T = f.FeatureTest, E = f.GlobalWorkerOptions, D = f.ImageKind, O = f.InvalidPDFException, k = f.MathClamp, A = f.OPS, j = f.OutputScale, M = f.PDFDataRangeTransport, N = f.PDFDateString, P = f.PDFWorker, F = f.PasswordException, ee = f.PasswordResponses, te = f.PermissionFlag, ne = f.PixelsPerInch, re = f.RenderingCancelledException, ie = f.ResponseException, ae = f.SignatureExtractor, oe = f.SupportedImageMimeTypes, se = f.TextLayer, ce = f.TextLayerImages, le = f.TouchManager, ue = f.Util, de = f.VerbosityLevel, fe = f.XfaLayer, pe = f.applyOpacity, me = f.build, he = f.createValidAbsoluteUrl, ge = f.fetchData, _e = f.findContrastColor, ve = f.getDocument, ye = f.getFilenameFromUrl, be = f.getPdfFilenameFromUrl, xe = f.getRGB, Se = f.getRGBA, Ce = f.getUuid, we = f.isDataScheme, Te = f.isPdfFile, Ee = f.isValidExplicitDest, De = f.makeArr, Oe = f.makeMap, ke = f.makeObj, Ae = f.makeSet, je = f.noContextMenu, Me = f.normalizeUnicode, Ne = f.renderRichText, Pe = f.setLayerDimensions, Fe = f.shadow, Ie = f.stopEvent, Le = f.updateUrlHash, Re = f.version, I = globalThis.__BATPDF_SDK__.React, L = I.useEffect, R = I.useMemo, z = I.useRef, B = I.useState, V = I.useSyncExternalStore, H = globalThis.__BATPDF_SDK__.jsxRuntime, U = H.jsx, W = H.jsxs, G = "ext.dual-compare-sync", ze = "ext.dual-compare-sync.modal", K = "ext.dual-compare-sync.split";
function q(e) {
	if (!e) return;
	let t = e;
	typeof t.destroy == "function" ? t.destroy().catch(() => {}) : e.cleanup?.();
}
var Be = class {
	listeners = /* @__PURE__ */ new Set();
	state = {
		sourceMode: "tab",
		selectedTabId: null,
		externalName: null,
		externalBytes: null,
		externalProxy: null,
		externalPageCount: 0,
		syncLocked: !0,
		zoomLocked: !0,
		independentScale: 1,
		pageOffset: 0,
		rightCurrentPage: 1,
		diffOpen: !1
	};
	subscribe(e) {
		return this.listeners.add(e), () => {
			this.listeners.delete(e);
		};
	}
	notify() {
		for (let e of this.listeners) e();
	}
	getState() {
		return this.state;
	}
	patch(e) {
		let t = this.state.externalProxy;
		this.state = {
			...this.state,
			...e
		}, e.externalProxy !== void 0 && t && t !== e.externalProxy && q(t), this.notify();
	}
	dispose() {
		q(this.state.externalProxy), this.state = {
			...this.state,
			externalProxy: null,
			externalBytes: null
		}, this.listeners.clear();
	}
};
function J(e, t) {
	return t <= 0 ? 1 : Math.max(1, Math.min(t, Math.round(e)));
}
async function Y(e) {
	let t = globalThis.__BATPDF_SDK__, n = t?.pdfjsLib ?? d;
	n.GlobalWorkerOptions && !n.GlobalWorkerOptions.workerSrc && (n.GlobalWorkerOptions.workerSrc = t?.pdfWorkerUrl || "./pdf.worker.min.mjs");
	let r = typeof window < "u" ? new URL("./pdfjs/", window.location.href).href : void 0;
	return n.getDocument({
		data: e.slice(),
		...r ? {
			cMapUrl: `${r}cmaps/`,
			cMapPacked: !0,
			standardFontDataUrl: `${r}standard_fonts/`,
			wasmUrl: `${r}wasm/`,
			iccUrl: `${r}iccs/`
		} : {}
	}).promise;
}
async function X(e, t) {
	let n = J(t, e.numPages), r = await e.getPage(n);
	try {
		let e = await r.getTextContent(), t = /* @__PURE__ */ new Map();
		for (let n of e.items) {
			if (!("str" in n) || typeof n.str != "string") continue;
			let e = n.str;
			if (!e.trim()) continue;
			let r = Math.round((n.transform?.[5] ?? 0) / 3) * 3, i = n.transform?.[4] ?? 0, a = t.get(r) ?? [];
			a.push({
				x: i,
				str: e
			}), t.set(r, a);
		}
		return Array.from(t.entries()).sort((e, t) => t[0] - e[0]).map(([, e]) => e.sort((e, t) => e.x - t.x).map((e) => e.str).join(" ").replace(/\s+/g, " ").trim()).filter(Boolean).join("\n");
	} finally {
		r.cleanup();
	}
}
function Z(e) {
	return e.split(/\r?\n/).flatMap((e) => e.split(/(?<=[。！？.!?;；])\s+/)).map((e) => e.replace(/\s+/g, " ").trim()).filter((e) => e.length > 0);
}
function Ve(e, t) {
	let n = Z(e).slice(0, 160), r = Z(t).slice(0, 160), i = n.length, a = r.length, o = Array.from({ length: i + 1 }, () => Array(a + 1).fill(0));
	for (let e = i - 1; e >= 0; e--) for (let t = a - 1; t >= 0; t--) n[e] === r[t] ? o[e][t] = o[e + 1][t + 1] + 1 : o[e][t] = Math.max(o[e + 1][t], o[e][t + 1]);
	let s = [], c = 0, l = 0;
	for (; c < i && l < a;) n[c] === r[l] ? (c++, l++) : o[c + 1][l] >= o[c][l + 1] ? (s.push({
		kind: "removed",
		text: n[c]
	}), c++) : (s.push({
		kind: "added",
		text: r[l]
	}), l++);
	for (; c < i;) s.push({
		kind: "removed",
		text: n[c]
	}), c++;
	for (; l < a;) s.push({
		kind: "added",
		text: r[l]
	}), l++;
	return s;
}
function He({ proxy: e, pageNumber: t, scale: n, width: r, height: i, shouldRender: a }) {
	let o = z(null);
	return L(() => {
		let r = o.current;
		if (!a || !r) return;
		let i = !1, s = null;
		return e.getPage(t).then((e) => {
			if (i) {
				e.cleanup();
				return;
			}
			let t = Math.min(window.devicePixelRatio || 1, 2), a = e.getViewport({ scale: n }), o = e.getViewport({ scale: n * t });
			r.width = Math.max(1, Math.floor(o.width)), r.height = Math.max(1, Math.floor(o.height)), r.style.width = `${Math.round(a.width)}px`, r.style.height = `${Math.round(a.height)}px`;
			let c = r.getContext("2d");
			c ? (s = e.render({
				canvasContext: c,
				canvas: r,
				viewport: o
			}), s.promise.catch(() => {}).finally(() => {
				e.cleanup();
			})) : e.cleanup();
		}), () => {
			if (i = !0, s) try {
				s.cancel();
			} catch {}
		};
	}, [
		e,
		t,
		n,
		a
	]), /* @__PURE__ */ U("div", {
		"data-compare-page": t,
		style: {
			position: "relative",
			width: Math.round(r),
			height: Math.round(i),
			backgroundColor: "#ffffff",
			boxShadow: "var(--page-shadow)",
			borderRadius: 2,
			overflow: "hidden",
			flexShrink: 0
		},
		children: a ? /* @__PURE__ */ U("canvas", {
			ref: o,
			style: {
				display: "block",
				width: "100%",
				height: "100%"
			}
		}) : null
	});
}
function Ue(e, t) {
	if (!t) return null;
	let n = e.document;
	return n.getTabPdfProxy?.(t) ?? n.getTabSessionInfo?.(t)?.pdfProxy ?? null;
}
function We(e, t) {
	if (!t) return null;
	let n = e.document;
	return n.getTabRawBytes ? n.getTabRawBytes(t) : n.listOpenTabsWithBytes?.().find((e) => e.id === t)?.bytes ?? null;
}
function Ge({ ctx: e, store: t }) {
	let n = V((t) => e.document.subscribe(t), () => e.document.getSnapshot()), r = V((e) => t.subscribe(e), () => t.getState()), [d, f] = B(null), [p, m] = B([]), [h, g] = B(!1), [_, v] = B([]), [y, b] = B(null), [x, S] = B(""), C = z(null), w = z(0), T = R(() => n.tabs.filter((e) => e.id !== n.activeTabId), [n.tabs, n.activeTabId]);
	L(() => {
		r.sourceMode === "tab" && !r.selectedTabId && T.length > 0 && t.patch({ selectedTabId: T[0].id });
	}, [
		r.sourceMode,
		r.selectedTabId,
		T,
		t
	]);
	let E = r.sourceMode === "tab" ? Ue(e, r.selectedTabId) : null;
	L(() => {
		if (r.sourceMode !== "tab" || !r.selectedTabId || E) {
			f((e) => (q(e), null));
			return;
		}
		let t = We(e, r.selectedTabId);
		if (!t) return;
		let n = !1;
		return Y(t).then((e) => {
			n ? q(e) : f((t) => (q(t), e));
		}).catch(() => {}), () => {
			n = !0;
		};
	}, [
		e,
		r.sourceMode,
		r.selectedTabId,
		E
	]);
	let D = r.sourceMode === "external" ? r.externalProxy : E ?? d, O = D?.numPages ?? 0, k = r.zoomLocked ? n.scale : r.independentScale;
	L(() => {
		if (!D) {
			m([]);
			return;
		}
		let e = !1, t = D.numPages;
		return D.getPage(1).then(async (n) => {
			if (e) {
				n.cleanup();
				return;
			}
			let r = n.getViewport({ scale: 1 });
			n.cleanup();
			let i = Array.from({ length: t }, () => ({
				width: r.width || 595,
				height: r.height || 842
			}));
			m(i);
			let a = Math.min(t, 80);
			for (let t = 2; t <= a; t++) {
				if (e) return;
				try {
					let e = await D.getPage(t), n = e.getViewport({ scale: 1 });
					e.cleanup(), i[t - 1] = {
						width: n.width || 595,
						height: n.height || 842
					};
				} catch {}
			}
			e || m([...i]);
		}), () => {
			e = !0;
		};
	}, [D]);
	let A = (e, n = 0) => {
		let r = C.current;
		if (!r || O <= 0) return;
		let i = J(e, O), a = r.querySelector(`[data-compare-page="${i}"]`);
		if (!a) return;
		w.current = performance.now() + 140;
		let o = Math.max(0, Math.min(1, n)) * a.offsetHeight;
		r.scrollTop = Math.max(0, a.offsetTop - 16 + o), t.patch({ rightCurrentPage: i });
	};
	L(() => {
		if (!r.syncLocked || !D) return;
		let e = J(n.currentPage + r.pageOffset, D.numPages);
		A(e, 0);
	}, [
		n.currentPage,
		r.pageOffset,
		r.syncLocked,
		D
	]), L(() => {
		if (!r.syncLocked || !D) return;
		let t = e.document;
		if (typeof t.onViewportScroll == "function") return t.onViewportScroll((e) => {
			if (performance.now() < w.current) return;
			let t = J(e.currentPage + r.pageOffset, D.numPages);
			A(t, 0);
		});
	}, [
		e,
		r.syncLocked,
		r.pageOffset,
		D
	]);
	let j = async () => {
		S("");
		let i = await e.host.openPdfFromPicker();
		if (i) try {
			let e = await Y(i.bytes);
			t.patch({
				sourceMode: "external",
				externalName: i.name,
				externalBytes: i.bytes,
				externalProxy: e,
				externalPageCount: e.numPages,
				rightCurrentPage: J(n.currentPage + r.pageOffset, e.numPages)
			});
		} catch (e) {
			S(e instanceof Error ? e.message : "无法解析所选PDF文件");
		}
	}, M = async () => {
		if (n.isOpen && D) {
			g(!0), S("");
			try {
				let i = n.currentPage, a = J(r.rightCurrentPage, D.numPages), [o, s] = await Promise.all([e.document.extractPageText(i), X(D, a)]), c = Ve(o, s);
				v(c), b({
					left: i,
					right: a
				}), t.patch({ diffOpen: !0 });
			} catch (e) {
				S(e instanceof Error ? e.message : "提取页面文本对比失败");
			} finally {
				g(!1);
			}
		}
	}, N = () => {
		let i = C.current;
		if (!i || !D || performance.now() < w.current) return;
		let a = i.scrollTop + i.clientHeight * .35, o = r.rightCurrentPage, s = i.querySelectorAll("[data-compare-page]");
		for (let e of s) {
			let t = e.offsetTop, n = t + e.offsetHeight;
			if (a >= t && a <= n + 16) {
				let t = Number(e.dataset.comparePage || 1);
				if (Number.isFinite(t)) {
					o = t;
					break;
				}
			}
		}
		if (o !== r.rightCurrentPage && (t.patch({ rightCurrentPage: o }), r.syncLocked)) {
			let t = J(o - r.pageOffset, n.pageCount);
			t !== n.currentPage && (w.current = performance.now() + 140, e.document.goToPage(t, void 0, { instant: !0 }));
		}
	}, P = _.filter((e) => e.kind === "added").length, F = _.filter((e) => e.kind === "removed").length;
	return /* @__PURE__ */ W("div", {
		style: {
			display: "flex",
			flexDirection: "column",
			height: "100%",
			width: "100%",
			backgroundColor: "var(--bg-desk)",
			borderLeft: "1px solid var(--border-subtle)",
			minWidth: 0
		},
		children: [
			/* @__PURE__ */ W("div", {
				style: {
					display: "flex",
					alignItems: "center",
					justifyContent: "space-between",
					gap: 6,
					padding: "8px 10px",
					backgroundColor: "var(--bg-chrome)",
					borderBottom: "1px solid var(--border-subtle)",
					flexWrap: "wrap"
				},
				children: [/* @__PURE__ */ W("div", {
					style: {
						display: "flex",
						alignItems: "center",
						gap: 6,
						minWidth: 0,
						flex: 1
					},
					children: [/* @__PURE__ */ W("select", {
						className: "form-input",
						"aria-label": "选择对照文档来源",
						style: {
							height: 28,
							fontSize: 12,
							maxWidth: 220
						},
						value: r.sourceMode === "external" ? "__external__" : r.selectedTabId || "",
						onChange: (e) => {
							let n = e.target.value;
							n === "__external__" ? j() : n && t.patch({
								sourceMode: "tab",
								selectedTabId: n
							});
						},
						children: [
							T.length === 0 && !r.externalName ? /* @__PURE__ */ U("option", {
								value: "",
								children: "选择已打开标签或外部PDF"
							}) : null,
							T.map((e) => /* @__PURE__ */ W("option", {
								value: e.id,
								children: ["标签 ", e.fileName]
							}, e.id)),
							r.externalName ? /* @__PURE__ */ W("option", {
								value: "__external__",
								children: ["外部 ", r.externalName]
							}) : null
						]
					}), /* @__PURE__ */ W("button", {
						type: "button",
						className: "btn-secondary-sm",
						style: { height: 28 },
						title: "打开外部PDF进行对照",
						onClick: () => void j(),
						children: [/* @__PURE__ */ U(o, { size: 13 }), /* @__PURE__ */ U("span", { children: "打开PDF" })]
					})]
				}), /* @__PURE__ */ W("div", {
					style: {
						display: "flex",
						alignItems: "center",
						gap: 4,
						flexWrap: "wrap"
					},
					children: [
						/* @__PURE__ */ W("button", {
							type: "button",
							className: r.syncLocked ? "btn-primary-sm" : "btn-secondary-sm",
							style: { height: 28 },
							title: "同步翻页与滚动锁定",
							onClick: () => t.patch({ syncLocked: !r.syncLocked }),
							children: [U(r.syncLocked ? s : l, { size: 13 }), /* @__PURE__ */ U("span", { children: "同步锁定" })]
						}),
						/* @__PURE__ */ W("div", {
							style: {
								display: "inline-flex",
								alignItems: "center",
								gap: 2,
								border: "1px solid var(--border-subtle)",
								borderRadius: 6,
								padding: "0 4px",
								height: 28,
								backgroundColor: "var(--bg-surface)",
								fontSize: 12
							},
							title: "设置双语或修订版页码偏移",
							children: [
								/* @__PURE__ */ U("span", {
									style: {
										color: "var(--text-muted)",
										paddingRight: 2
									},
									children: "偏移"
								}),
								/* @__PURE__ */ U("button", {
									type: "button",
									className: "icon-btn-sm",
									style: {
										width: 20,
										height: 20
									},
									onClick: () => t.patch({ pageOffset: Math.max(-50, r.pageOffset - 1) }),
									children: "-"
								}),
								/* @__PURE__ */ U("span", {
									className: "tabular-nums",
									style: {
										minWidth: 26,
										textAlign: "center",
										fontWeight: 600
									},
									children: r.pageOffset >= 0 ? `+${r.pageOffset}` : r.pageOffset
								}),
								/* @__PURE__ */ U("button", {
									type: "button",
									className: "icon-btn-sm",
									style: {
										width: 20,
										height: 20
									},
									onClick: () => t.patch({ pageOffset: Math.min(50, r.pageOffset + 1) }),
									children: "+"
								})
							]
						}),
						/* @__PURE__ */ U("button", {
							type: "button",
							className: r.zoomLocked ? "btn-primary-sm" : "btn-secondary-sm",
							style: { height: 28 },
							title: "缩放比例同步或独立缩放",
							onClick: () => t.patch({ zoomLocked: !r.zoomLocked }),
							children: /* @__PURE__ */ U("span", { children: r.zoomLocked ? "缩放同步" : `${Math.round(k * 100)}%` })
						}),
						r.zoomLocked ? null : /* @__PURE__ */ W("div", {
							style: {
								display: "inline-flex",
								gap: 2
							},
							children: [/* @__PURE__ */ U("button", {
								type: "button",
								className: "btn-secondary-sm",
								style: {
									height: 28,
									padding: "0 7px"
								},
								onClick: () => t.patch({ independentScale: Math.max(.4, Number((r.independentScale - .15).toFixed(2))) }),
								children: "-"
							}), /* @__PURE__ */ U("button", {
								type: "button",
								className: "btn-secondary-sm",
								style: {
									height: 28,
									padding: "0 7px"
								},
								onClick: () => t.patch({ independentScale: Math.min(3, Number((r.independentScale + .15).toFixed(2))) }),
								children: "+"
							})]
						}),
						/* @__PURE__ */ W("button", {
							type: "button",
							className: r.diffOpen ? "btn-primary-sm" : "btn-secondary-sm",
							style: { height: 28 },
							disabled: !D || h,
							onClick: () => {
								r.diffOpen ? t.patch({ diffOpen: !1 }) : M();
							},
							children: [/* @__PURE__ */ U(a, { size: 13 }), /* @__PURE__ */ U("span", { children: h ? "比对中" : "本页文本差异速览" })]
						}),
						/* @__PURE__ */ U("button", {
							type: "button",
							className: "icon-btn-sm",
							title: "关闭并排对照",
							"aria-label": "关闭并排对照",
							onClick: () => {
								e.slots.setSplitWorkspace?.(null);
							},
							children: /* @__PURE__ */ U(u, { size: 14 })
						})
					]
				})]
			}),
			x ? /* @__PURE__ */ U("div", {
				className: "tool-error-banner",
				style: { margin: "8px 10px 0" },
				children: x
			}) : null,
			r.diffOpen ? /* @__PURE__ */ W("div", {
				style: {
					maxHeight: 210,
					overflowY: "auto",
					backgroundColor: "var(--bg-surface)",
					borderBottom: "1px solid var(--border-subtle)",
					padding: "10px 12px",
					display: "flex",
					flexDirection: "column",
					gap: 6
				},
				children: [/* @__PURE__ */ W("div", {
					style: {
						display: "flex",
						alignItems: "center",
						justifyContent: "space-between",
						gap: 8
					},
					children: [/* @__PURE__ */ U("span", {
						style: {
							fontSize: 12.5,
							fontWeight: 600,
							color: "var(--text-primary)"
						},
						children: y ? `左侧第${y.left}页与右侧第${y.right}页文本差异` : "本页文本差异速览"
					}), /* @__PURE__ */ W("div", {
						style: {
							display: "flex",
							alignItems: "center",
							gap: 8
						},
						children: [/* @__PURE__ */ U("span", {
							style: {
								fontSize: 12,
								color: "var(--text-secondary)"
							},
							children: _.length === 0 ? "两页正文文本完全一致" : `新增${P}处 · 删减${F}处`
						}), /* @__PURE__ */ W("button", {
							type: "button",
							className: "btn-secondary-sm",
							style: { height: 24 },
							onClick: () => void M(),
							children: [/* @__PURE__ */ U(c, { size: 12 }), /* @__PURE__ */ U("span", { children: "重算" })]
						})]
					})]
				}), _.slice(0, 40).map((e, t) => /* @__PURE__ */ W("div", {
					style: {
						fontSize: 12,
						lineHeight: 1.5,
						padding: "4px 8px",
						borderRadius: 5,
						backgroundColor: e.kind === "added" ? "rgba(16, 185, 129, 0.12)" : "rgba(220, 38, 38, 0.1)",
						color: "var(--text-primary)"
					},
					children: [/* @__PURE__ */ U("strong", {
						style: { marginRight: 6 },
						children: e.kind === "added" ? "新增" : "删减"
					}), /* @__PURE__ */ U("span", { children: e.text })]
				}, t))]
			}) : null,
			/* @__PURE__ */ U("div", {
				ref: C,
				onScroll: N,
				style: {
					flex: 1,
					minHeight: 0,
					overflow: "auto",
					padding: "16px 20px",
					display: "flex",
					flexDirection: "column",
					alignItems: "center",
					gap: 14
				},
				children: D ? p.map((e, t) => {
					let n = t + 1, i = Math.abs(n - r.rightCurrentPage) <= 2;
					return /* @__PURE__ */ U(He, {
						proxy: D,
						pageNumber: n,
						scale: k,
						width: e.width * k,
						height: e.height * k,
						shouldRender: i
					}, n);
				}) : /* @__PURE__ */ W("div", {
					style: {
						margin: "auto",
						maxWidth: 340,
						textAlign: "center",
						display: "flex",
						flexDirection: "column",
						alignItems: "center",
						gap: 10,
						color: "var(--text-secondary)",
						fontSize: 13
					},
					children: [
						/* @__PURE__ */ U(i, {
							size: 28,
							style: { color: "var(--text-muted)" }
						}),
						/* @__PURE__ */ U("div", { children: "请选择另一个已打开标签页，或打开外部PDF文件进行双文档并排同步对照。" }),
						/* @__PURE__ */ W("button", {
							type: "button",
							className: "btn-primary-sm",
							onClick: () => void j(),
							children: [/* @__PURE__ */ U(o, { size: 14 }), /* @__PURE__ */ U("span", { children: "选择对照PDF文件" })]
						})
					]
				})
			}),
			D ? /* @__PURE__ */ W("div", {
				style: {
					display: "flex",
					alignItems: "center",
					justifyContent: "space-between",
					padding: "6px 12px",
					borderTop: "1px solid var(--border-subtle)",
					backgroundColor: "var(--bg-chrome)",
					fontSize: 12,
					color: "var(--text-secondary)"
				},
				children: [/* @__PURE__ */ W("span", {
					className: "tabular-nums",
					children: [
						"右侧第",
						r.rightCurrentPage,
						"页，共",
						O,
						"页"
					]
				}), /* @__PURE__ */ U("span", { children: r.syncLocked ? "同步翻页与滚动锁定已开启" : "独立自由滚动" })]
			}) : null
		]
	});
}
function Ke({ ctx: e, store: t, openSplit: n, onClose: i }) {
	let a = V((t) => e.document.subscribe(t), () => e.document.getSnapshot()), s = V((e) => t.subscribe(e), () => t.getState()), c = R(() => a.tabs.filter((e) => e.id !== a.activeTabId), [a.tabs, a.activeTabId]), [l, u] = B(""), d = async () => {
		let n = await e.host.openPdfFromPicker();
		if (n) try {
			let e = await Y(n.bytes);
			t.patch({
				sourceMode: "external",
				externalName: n.name,
				externalBytes: n.bytes,
				externalProxy: e,
				externalPageCount: e.numPages,
				rightCurrentPage: J(a.currentPage + s.pageOffset, e.numPages)
			}), u(`已加载对照文档 ${n.name}`);
		} catch (e) {
			u(e instanceof Error ? e.message : "加载对照文档失败");
		}
	};
	return /* @__PURE__ */ W("div", {
		className: "tool-modal-stack",
		style: {
			display: "flex",
			flexDirection: "column",
			gap: 14
		},
		children: [
			/* @__PURE__ */ W("div", {
				className: "form-group",
				children: [/* @__PURE__ */ U("span", {
					className: "form-label",
					children: "选择右侧对照文档"
				}), /* @__PURE__ */ W("div", {
					style: {
						display: "flex",
						gap: 8,
						flexWrap: "wrap"
					},
					children: [/* @__PURE__ */ W("select", {
						className: "form-input",
						style: {
							flex: 1,
							minWidth: 220
						},
						value: s.sourceMode === "external" ? "__external__" : s.selectedTabId || "",
						onChange: (e) => {
							let n = e.target.value;
							n && n !== "__external__" && t.patch({
								sourceMode: "tab",
								selectedTabId: n
							});
						},
						children: [
							c.length === 0 ? /* @__PURE__ */ U("option", {
								value: "",
								children: "当前无其他打开标签，可打开外部PDF"
							}) : null,
							c.map((e) => /* @__PURE__ */ W("option", {
								value: e.id,
								children: [
									e.fileName,
									"（共",
									e.pageCount,
									"页）"
								]
							}, e.id)),
							s.externalName ? /* @__PURE__ */ W("option", {
								value: "__external__",
								children: ["外部文件 ", s.externalName]
							}) : null
						]
					}), /* @__PURE__ */ W("button", {
						type: "button",
						className: "btn-secondary-sm",
						onClick: () => void d(),
						children: [/* @__PURE__ */ U(o, { size: 14 }), /* @__PURE__ */ U("span", { children: "选取外部PDF" })]
					})]
				})]
			}),
			/* @__PURE__ */ W("div", {
				style: {
					display: "grid",
					gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
					gap: 10
				},
				children: [/* @__PURE__ */ W("label", {
					className: "tool-checkbox-row",
					style: {
						display: "flex",
						alignItems: "center",
						gap: 6,
						fontSize: 13
					},
					children: [/* @__PURE__ */ U("input", {
						type: "checkbox",
						checked: s.syncLocked,
						onChange: (e) => t.patch({ syncLocked: e.target.checked })
					}), /* @__PURE__ */ U("span", { children: "同步翻页与滚动锁定" })]
				}), /* @__PURE__ */ W("label", {
					className: "tool-checkbox-row",
					style: {
						display: "flex",
						alignItems: "center",
						gap: 6,
						fontSize: 13
					},
					children: [/* @__PURE__ */ U("input", {
						type: "checkbox",
						checked: s.zoomLocked,
						onChange: (e) => t.patch({ zoomLocked: e.target.checked })
					}), /* @__PURE__ */ U("span", { children: "两侧缩放比例保持一致" })]
				})]
			}),
			/* @__PURE__ */ W("div", {
				className: "form-group",
				children: [/* @__PURE__ */ U("span", {
					className: "form-label",
					children: "双语或修订版页码偏移（右侧页码等于左侧页码加偏移量）"
				}), /* @__PURE__ */ U("div", {
					style: {
						display: "flex",
						gap: 6,
						flexWrap: "wrap",
						alignItems: "center"
					},
					children: [
						-2,
						-1,
						0,
						1,
						2
					].map((e) => /* @__PURE__ */ U("button", {
						type: "button",
						className: s.pageOffset === e ? "btn-primary-sm" : "btn-secondary-sm",
						onClick: () => t.patch({ pageOffset: e }),
						children: e >= 0 ? `+${e}` : e
					}, e))
				})]
			}),
			l ? /* @__PURE__ */ U("p", {
				style: {
					margin: 0,
					fontSize: 12.5,
					color: "var(--text-secondary)"
				},
				children: l
			}) : null,
			/* @__PURE__ */ W("div", {
				style: {
					display: "flex",
					justifyContent: "flex-end",
					gap: 8
				},
				children: [/* @__PURE__ */ U("button", {
					type: "button",
					className: "btn-secondary-sm",
					onClick: i,
					children: "取消"
				}), /* @__PURE__ */ W("button", {
					type: "button",
					className: "btn-primary-sm",
					onClick: () => {
						n(), i();
					},
					children: [/* @__PURE__ */ U(r, { size: 14 }), /* @__PURE__ */ U("span", { children: "开启并排同步对照" })]
				})]
			})
		]
	});
}
function qe({ ctx: e, toggleSplit: t }) {
	let n = V((t) => e.document.subscribe(t), () => e.document.getSnapshot()), r = V((t) => e.slots.subscribe(t), () => e.slots.getSplitWorkspace?.() ?? null);
	return /* @__PURE__ */ W("button", {
		type: "button",
		className: `toolbar-plugin-btn${r && (r.id === K || r.id === `${G}:${K}`) ? " is-active" : ""}`,
		disabled: !n.isOpen,
		title: "开启或关闭双文档并排同步对照窗格",
		onClick: t,
		children: [/* @__PURE__ */ U(i, { size: 15 }), /* @__PURE__ */ U("span", { children: "并排对照" })]
	});
}
var Q = {
	name: G,
	inject: [
		"document",
		"slots",
		"host",
		"commands"
	],
	apply(e) {
		let t = new Be(), n = () => e.slots, r = () => {
			n().setSplitWorkspace?.({
				id: K,
				pluginId: G,
				title: "双文档并排对照",
				render: () => /* @__PURE__ */ U(Ge, {
					ctx: e,
					store: t
				})
			});
		}, a = () => {
			let e = n(), t = e.getSplitWorkspace?.();
			t && (t.id === K || t.pluginId === G) ? e.setSplitWorkspace?.(null) : r();
		};
		e.effect(() => () => {
			let e = n(), r = e.getSplitWorkspace?.();
			r && (r.id === K || r.pluginId === G) && e.setSplitWorkspace?.(null), t.dispose();
		}), e.slots.registerToolbarItem(e, {
			id: "ext.dual-compare-sync.btn",
			pluginId: G,
			order: 46,
			placement: "ribbon",
			label: "并排对照",
			render: () => /* @__PURE__ */ U(qe, {
				ctx: e,
				toggleSplit: a
			})
		}), e.slots.registerToolModal(e, {
			id: ze,
			pluginId: G,
			order: 46,
			title: "双文档并排同步对照",
			summary: "在当前窗口右侧开启对照阅读窗格，支持同步翻页与滚动锁定、页码偏移及本页文本差异速览。",
			requiresOpenDocument: !0,
			icon: /* @__PURE__ */ U(i, { size: 16 }),
			render: (n) => /* @__PURE__ */ U(Ke, {
				ctx: e,
				store: t,
				openSplit: r,
				onClose: n
			})
		}), e.commands.register(e, {
			id: "ext.dual-compare-sync.toggle",
			pluginId: G,
			key: "d",
			alt: !0,
			shift: !0,
			description: "切换双文档并排同步对照窗格",
			handler: () => {
				e.document.getSnapshot().isOpen && a();
			}
		});
	}
}, Je = Q, $ = {
	id: "ext.dual-compare-sync",
	name: "双文档并排同步对照",
	version: "1.0.0",
	author: "官方扩展",
	category: "pdfexpert",
	defaultEnabled: !1,
	canDisable: !0,
	summary: "在当前窗口右侧开启第二阅读窗格对照已打开标签或外部PDF，支持同步翻页滚动锁定、页码偏移与本页文本差异速览。",
	capabilities: [
		"同窗口左右分栏对照任意标签或外部PDF",
		"同步翻页与滚动锁定支持双语页码偏移",
		"本页正文增删差异速览与独立缩放切换"
	],
	inject: [
		"document",
		"slots",
		"host",
		"commands"
	],
	source: "marketplace",
	plugin: Q
};
export { $ as default, $ as manifest, Je as plugin };
