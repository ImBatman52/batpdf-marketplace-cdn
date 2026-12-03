// @batpdf-manifest {"id":"ext.hover-portal","name":"悬停预览与跨页传送门","version":"1.0.0","author":"官方扩展","category":"pdfexpert","summary":"悬停内部链接或按Alt点击图表公式与引文编号即可离线弹出高清预览浮窗，支持将任意页面钉入右侧传送门分栏并按文档保存M1至M6位置标记。","capabilities":["内部链接与图表公式引文悬停高清预览","右侧跨页传送门独立缩放与一键返回","M1至M6文档位置标记与Alt快捷键跳转"],"inject":["document","slots","commands","host"],"originNote":"该插件的悬停预览浮窗、跨页传送门分栏与阅读位置标记参考开源项目 ahrm/sioyek 与 MuiseDestiny/zotero-reference 实现。","originUrl":"https://github.com/ahrm/sioyek"}
// \0batpdf-sdk:lucide-react
var e = globalThis.__BATPDF_SDK__.lucideReact, t = e.ArrowLeft, n = e.Bookmark, r = e.ChevronLeft, i = e.ChevronRight, a = e.Compass, o = e.Crosshair, s = e.Eye, c = e.EyeOff, l = e.Maximize2, u = e.Pin, d = e.Search, f = e.Trash2, p = e.X, m = e.ZoomIn, h = e.ZoomOut, g = globalThis.__BATPDF_SDK__.React, _ = g.useEffect, v = g.useMemo, y = g.useRef, b = g.useState, x = g.useSyncExternalStore, S = globalThis.__BATPDF_SDK__.ReactDom.createPortal, C = globalThis.__BATPDF_SDK__.jsxRuntime, w = C.Fragment, T = C.jsx, E = C.jsxs, D = "ext.hover-portal", O = "ext.hover-portal.modal", k = "ext.hover-portal.split", A = "batpdf.hover-portal.marks.v1";
function j(e, t, n) {
	return Math.max(t, Math.min(n, e));
}
function M(e, t) {
	return t <= 0 ? 1 : Math.max(1, Math.min(t, Math.round(e)));
}
function N(e) {
	return e.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
function P(e) {
	let t = e.replace(/\s+/g, " ").trim();
	if (!t || t.length > 160) return null;
	let n = t.match(/(?:\b(?:Figures?|Figs?\.?)\s*([A-Za-z]?\d+(?:[.-]\d+)?)|\u9644?\u56fe\s*([A-Za-z]?\d+(?:[.-]\d+)?))/i);
	if (n) {
		let e = (n[1] || n[2] || "").trim();
		if (e) return {
			kind: "figure",
			number: e,
			raw: n[0].trim(),
			cacheKey: `fig:${e.toLowerCase()}`,
			displayLabel: `图${e}`
		};
	}
	let r = t.match(/(?:\b(?:Tables?|Tabs?\.?)\s*([A-Za-z]?\d+(?:[.-]\d+)?)|\u8868\s*([A-Za-z]?\d+(?:[.-]\d+)?))/i);
	if (r) {
		let e = (r[1] || r[2] || "").trim();
		if (e) return {
			kind: "table",
			number: e,
			raw: r[0].trim(),
			cacheKey: `tbl:${e.toLowerCase()}`,
			displayLabel: `表${e}`
		};
	}
	let i = t.match(/(?:\b(?:Equations?|Eqs?\.?)\s*\(?([A-Za-z]?\d+(?:[.-]\d+)?)\)?|(?:公式|式)\s*[(\uff08]?\s*([A-Za-z]?\d+(?:[.-]\d+)?)\s*[)\uff09]?)/i);
	if (i) {
		let e = (i[1] || i[2] || "").trim();
		if (e) return {
			kind: "equation",
			number: e,
			raw: i[0].trim(),
			cacheKey: `eq:${e.toLowerCase()}`,
			displayLabel: `公式(${e})`
		};
	}
	let a = t.match(/\[\s*(\d{1,4})(?:\s*[-–,，]\s*\d{1,4})*\s*\]/);
	if (a) {
		let e = a[1].trim();
		if (e) return {
			kind: "citation",
			number: e,
			raw: `[${e}]`,
			cacheKey: `cite:${e}`,
			displayLabel: `参考文献[${e}]`
		};
	}
	return null;
}
var F = class {
	listeners = /* @__PURE__ */ new Set();
	linkCache = /* @__PURE__ */ new Map();
	linkPending = /* @__PURE__ */ new Map();
	pageLinesCache = /* @__PURE__ */ new Map();
	resolvedRefCache = /* @__PURE__ */ new Map();
	lastScrollRatioY = 0;
	hideTimer = null;
	toastTimer = null;
	toastSeq = 0;
	hoverInsideCard = !1;
	state = {
		hoverEnabled: !0,
		preview: null,
		portal: null,
		marksByDoc: {},
		toast: null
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
	loadMarks(e) {
		try {
			let t = e.host.readStorage(A);
			if (!t) return;
			let n = JSON.parse(t);
			if (!n || typeof n != "object") return;
			let r = {};
			for (let [e, t] of Object.entries(n)) {
				if (!t || typeof t != "object") continue;
				let n = {};
				for (let [e, r] of Object.entries(t)) {
					let t = Number.parseInt(e, 10);
					t >= 1 && t <= 6 && r && typeof r.pageNumber == "number" && Number.isFinite(r.pageNumber) && (n[t] = {
						slot: t,
						pageNumber: Math.max(1, Math.round(r.pageNumber)),
						offsetRatioY: j(Number(r.offsetRatioY) || 0, 0, .95),
						label: typeof r.label == "string" ? r.label : `第${Math.round(r.pageNumber)}页`,
						savedAt: typeof r.savedAt == "number" ? r.savedAt : Date.now()
					});
				}
				r[e] = n;
			}
			this.state = {
				...this.state,
				marksByDoc: r
			}, this.notify();
		} catch {}
	}
	persistMarks(e) {
		try {
			e.host.writeStorage(A, JSON.stringify(this.state.marksByDoc));
		} catch {}
	}
	setLastScrollRatioY(e) {
		this.lastScrollRatioY = j(e, 0, .95);
	}
	getLastScrollRatioY() {
		return this.lastScrollRatioY;
	}
	showToast(e) {
		this.toastTimer && clearTimeout(this.toastTimer);
		let t = ++this.toastSeq;
		this.state = {
			...this.state,
			toast: {
				id: t,
				text: e
			}
		}, this.notify(), this.toastTimer = setTimeout(() => {
			this.state.toast?.id === t && (this.state = {
				...this.state,
				toast: null
			}, this.notify()), this.toastTimer = null;
		}, 2200);
	}
	toggleHoverEnabled() {
		let e = !this.state.hoverEnabled;
		this.clearHideTimer(), this.state = {
			...this.state,
			hoverEnabled: e,
			preview: e ? this.state.preview : null
		}, this.notify();
	}
	setHoverEnabled(e) {
		this.state.hoverEnabled !== e && (this.clearHideTimer(), this.state = {
			...this.state,
			hoverEnabled: e,
			preview: e ? this.state.preview : null
		}, this.notify());
	}
	setPreview(e) {
		this.clearHideTimer(), this.state = {
			...this.state,
			preview: e
		}, this.notify();
	}
	patchPreview(e) {
		this.state.preview && (this.state = {
			...this.state,
			preview: {
				...this.state.preview,
				...e
			}
		}, this.notify());
	}
	setHoverInsideCard(e) {
		this.hoverInsideCard = e, e ? this.clearHideTimer() : this.state.preview && !this.state.preview.pinnedOpen && this.scheduleHidePreview(240);
	}
	scheduleHidePreview(e = 260) {
		!this.state.preview || this.state.preview.pinnedOpen || this.hoverInsideCard || (this.clearHideTimer(), this.hideTimer = setTimeout(() => {
			this.hideTimer = null, !this.hoverInsideCard && this.state.preview && !this.state.preview.pinnedOpen && (this.state = {
				...this.state,
				preview: null
			}, this.notify());
		}, e));
	}
	clearHideTimer() {
		this.hideTimer &&= (clearTimeout(this.hideTimer), null);
	}
	setPortal(e) {
		this.state = {
			...this.state,
			portal: e
		}, this.notify();
	}
	patchPortal(e) {
		this.state.portal && (this.state = {
			...this.state,
			portal: {
				...this.state.portal,
				...e
			}
		}, this.notify());
	}
	setMark(e, t, n, r, i, a) {
		if (!t || n < 1 || n > 6) return;
		let o = this.state.marksByDoc[t] ?? {}, s = {
			slot: n,
			pageNumber: Math.max(1, Math.round(r)),
			offsetRatioY: j(i, 0, .95),
			label: a?.trim() || o[n]?.label || `第${Math.round(r)}页`,
			savedAt: Date.now()
		};
		this.state = {
			...this.state,
			marksByDoc: {
				...this.state.marksByDoc,
				[t]: {
					...o,
					[n]: s
				}
			}
		}, this.persistMarks(e), this.notify();
	}
	updateMarkLabel(e, t, n, r) {
		let i = this.state.marksByDoc[t], a = i?.[n];
		a && (this.state = {
			...this.state,
			marksByDoc: {
				...this.state.marksByDoc,
				[t]: {
					...i,
					[n]: {
						...a,
						label: r
					}
				}
			}
		}, this.persistMarks(e), this.notify());
	}
	removeMark(e, t, n) {
		let r = this.state.marksByDoc[t];
		if (!r?.[n]) return;
		let i = { ...r };
		delete i[n], this.state = {
			...this.state,
			marksByDoc: {
				...this.state.marksByDoc,
				[t]: i
			}
		}, this.persistMarks(e), this.notify();
	}
	getCachedLinks(e) {
		return this.linkCache.get(e);
	}
	async ensurePageLinks(e, t, n, r) {
		let i = `${t}:${n}:r${r}`, a = this.linkCache.get(i);
		if (a) return a;
		let o = this.linkPending.get(i);
		if (o) return o;
		let s = (async () => {
			try {
				let t = await e.getPage(n);
				try {
					let e = (((t.rotate || 0) + r) % 360 + 360) % 360, a = t.getViewport({
						scale: 1,
						rotation: e
					}), o = a.width || 1, s = a.height || 1, c = await t.getAnnotations({ intent: "display" }), l = [];
					for (let e = 0; e < c.length; e++) {
						let t = c[e];
						if (t?.subtype !== "Link" || !t.dest || !Array.isArray(t.rect) || t.rect.length < 4) continue;
						let [r, i] = a.convertToViewportPoint(t.rect[0], t.rect[1]), [u, d] = a.convertToViewportPoint(t.rect[2], t.rect[3]), f = Math.min(r, u) / o, p = Math.min(i, d) / s, m = Math.abs(u - r) / o, h = Math.abs(d - i) / s;
						m <= 0 || h <= 0 || l.push({
							id: t.id || `hp_lnk_${n}_${e}`,
							rect: {
								x: j(f, 0, 1),
								y: j(p, 0, 1),
								width: j(m, 0, 1),
								height: j(h, 0, 1)
							},
							dest: t.dest
						});
					}
					if (this.linkCache.size > 160) {
						let e = this.linkCache.keys().next().value;
						e && this.linkCache.delete(e);
					}
					return this.linkCache.set(i, l), l;
				} finally {
					t.cleanup();
				}
			} catch {
				return [];
			} finally {
				this.linkPending.delete(i);
			}
		})();
		return this.linkPending.set(i, s), s;
	}
	async resolvePdfDest(e, t) {
		try {
			let n = t;
			if (typeof n == "string" && (n = await e.getDestination(n)), !Array.isArray(n) || n.length === 0) return null;
			let r = null, i = n[0];
			if (typeof i == "object" && i ? r = await e.getPageIndex(i) + 1 : typeof i == "number" && (r = i + 1), !r || r < 1 || r > e.numPages) return null;
			let a = 0, o = n[1] && typeof n[1] == "object" ? n[1].name : "", s = o === "XYZ" && typeof n[3] == "number" ? n[3] : (o === "FitH" || o === "FitBH") && typeof n[2] == "number" ? n[2] : null;
			if (s !== null) {
				let t = await e.getPage(r);
				try {
					let e = t.getViewport({ scale: 1 }), [, n] = e.convertToViewportPoint(0, s);
					e.height > 0 && (a = j(n / e.height, 0, .92));
				} finally {
					t.cleanup();
				}
			}
			return {
				pageNumber: r,
				offsetRatioY: a,
				label: `内部链接 第${r}页`
			};
		} catch {
			return null;
		}
	}
	async getPageLines(e, t, n) {
		let r = `${t}:${n}`, i = this.pageLinesCache.get(r);
		if (i) return i;
		try {
			let t = await e.getPage(n);
			try {
				let e = t.getViewport({ scale: 1 }), n = await t.getTextContent(), i = /* @__PURE__ */ new Map();
				for (let t of n.items) {
					if (!("str" in t) || typeof t.str != "string") continue;
					let n = t.str.trim();
					if (!n) continue;
					let r = t.transform?.[4] ?? 0, [, a] = e.convertToViewportPoint(r, t.transform?.[5] ?? 0), o = e.height > 0 ? j(a / e.height, 0, .96) : 0, s = Math.round(a / 4) * 4, c = i.get(s) ?? [];
					c.push({
						x: r,
						str: n,
						ratioY: o
					}), i.set(s, c);
				}
				let a = Array.from(i.entries()).sort((e, t) => e[0] - t[0]).map(([, e]) => {
					let t = e.sort((e, t) => e.x - t.x);
					return {
						text: t.map((e) => e.str).join(" ").replace(/\s+/g, " ").trim(),
						ratioY: t[0]?.ratioY ?? 0
					};
				}).filter((e) => e.text.length > 0);
				if (this.pageLinesCache.size > 220) {
					let e = this.pageLinesCache.keys().next().value;
					e && this.pageLinesCache.delete(e);
				}
				return this.pageLinesCache.set(r, a), a;
			} finally {
				t.cleanup();
			}
		} catch {
			return [];
		}
	}
	async resolveCrossRef(e, t, n, r) {
		let i = `${t}:${n.cacheKey}`;
		if (this.resolvedRefCache.has(i)) return this.resolvedRefCache.get(i) ?? null;
		let a = e.numPages, o = N(n.number), s = null;
		if (n.kind === "citation") {
			let n = Math.max(1, a - Math.min(a, 30) + 1), i = RegExp(`^\\[\\s*${o}\\s*\\]`), c = RegExp(`^${o}\\.\\s+[A-Za-z\\u4e00-\\u9fff]`), l = RegExp(`\\[\\s*${o}\\s*\\]`), u = !1;
			for (let o = a; o >= n; o--) {
				let n = await this.getPageLines(e, t, o), d = n.some((e) => /^(?:references|bibliography|works cited|参考文献)\b/i.test(e.text));
				d && (u = !0);
				for (let e of n) {
					let t = 0;
					i.test(e.text) ? t = d || u || o >= a - 8 ? 100 : 80 : c.test(e.text) && (d || o >= a - 8) ? t = 88 : l.test(e.text) && o !== r && e.text.length > 24 && (t = 45), t > 0 && (!s || t > s.score) && (s = {
						pageNumber: o,
						offsetRatioY: j(e.ratioY - .04, 0, .9),
						score: t
					});
				}
				if (s && s.score >= 95) break;
			}
		} else if (n.kind === "figure" || n.kind === "table") {
			let i = n.kind === "figure", c = RegExp(i ? `^(?:(?:Figure|Fig\\.?)\\s*${o}|\\u9644?\\u56fe\\s*${o})(?:\\s*[:.\\uff1a\\u3001\\s]|$)` : `^(?:(?:Table|Tab\\.?)\\s*${o}|\\u8868\\s*${o})(?:\\s*[:.\\uff1a\\u3001\\s]|$)`, "i"), l = RegExp(i ? `(?:(?:Figure|Fig\\.?)\\s*${o}|\\u9644?\\u56fe\\s*${o})\\b` : `(?:(?:Table|Tab\\.?)\\s*${o}|\\u8868\\s*${o})\\b`, "i"), u = [];
			for (let e = 0; e < a; e++) r + e <= a && u.push(r + e), e > 0 && r - e >= 1 && u.push(r - e);
			let d = Math.min(u.length, 60);
			for (let n = 0; n < d; n++) {
				let a = u[n], o = await this.getPageLines(e, t, a);
				for (let e of o) {
					let t = 0;
					c.test(e.text) ? t = a === r ? 85 : 100 : l.test(e.text) && a !== r && (t = 35), t > 0 && (!s || t > s.score) && (s = {
						pageNumber: a,
						offsetRatioY: j(e.ratioY - (i ? .22 : .06), 0, .85),
						score: t
					});
				}
				if (s && s.score >= 100) break;
			}
		} else if (n.kind === "equation") {
			let n = RegExp(`[(\\uff08]\\s*${o}\\s*[)\\uff09]\\s*$`), i = RegExp(`(?:(?:Equation|Eq\\.?)\\s*\\(?${o}\\)?|(?:公式|式)\\s*[(\\uff08]?${o}[)\\uff09]?)`, "i"), c = [];
			for (let e = 0; e < a; e++) r - e >= 1 && c.push(r - e), e > 0 && r + e <= a && c.push(r + e);
			let l = Math.min(c.length, 60);
			for (let a = 0; a < l; a++) {
				let o = c[a], l = await this.getPageLines(e, t, o);
				for (let e of l) {
					let t = 0;
					n.test(e.text) ? t = o === r ? 85 : 100 : i.test(e.text) && o !== r && (t = 40), t > 0 && (!s || t > s.score) && (s = {
						pageNumber: o,
						offsetRatioY: j(e.ratioY - .1, 0, .88),
						score: t
					});
				}
				if (s && s.score >= 100) break;
			}
		}
		let c = s ? {
			pageNumber: s.pageNumber,
			offsetRatioY: s.offsetRatioY,
			label: `${n.displayLabel} 第${s.pageNumber}页`
		} : null;
		if (this.resolvedRefCache.size > 120) {
			let e = this.resolvedRefCache.keys().next().value;
			e && this.resolvedRefCache.delete(e);
		}
		return this.resolvedRefCache.set(i, c), c;
	}
	dispose() {
		this.clearHideTimer(), this.toastTimer &&= (clearTimeout(this.toastTimer), null), this.linkCache.clear(), this.linkPending.clear(), this.pageLinesCache.clear(), this.resolvedRefCache.clear(), this.listeners.clear();
	}
};
function I({ proxy: e, pageNumber: t, scale: n, focusRatioY: r, scrollContainerRef: i }) {
	let a = y(null), [o, s] = b({
		width: 420,
		height: 594
	}), [c, l] = b(!0);
	return _(() => {
		let o = a.current;
		if (!o) return;
		let c = !1, u = null;
		return l(!0), e.getPage(M(t, e.numPages)).then(async (e) => {
			if (c) e.cleanup();
			else try {
				let t = Math.min(window.devicePixelRatio || 1, 2), a = e.getViewport({ scale: n }), d = e.getViewport({ scale: n * t }), f = Math.max(1, Math.round(a.width)), p = Math.max(1, Math.round(a.height));
				s({
					width: f,
					height: p
				}), o.width = Math.max(1, Math.floor(d.width)), o.height = Math.max(1, Math.floor(d.height)), o.style.width = `${f}px`, o.style.height = `${p}px`;
				let m = o.getContext("2d", { alpha: !1 });
				if (!m) return;
				if (m.fillStyle = "#ffffff", m.fillRect(0, 0, o.width, o.height), u = e.render({
					canvasContext: m,
					canvas: o,
					viewport: d,
					background: "rgb(255,255,255)"
				}), await u.promise, !c) {
					l(!1);
					let e = i?.current;
					e && r > .01 ? e.scrollTop = Math.max(0, p * r - e.clientHeight * .16) : e && (e.scrollTop = 0);
				}
			} catch {} finally {
				e.cleanup();
			}
		}).catch(() => {
			c || l(!1);
		}), () => {
			if (c = !0, u) try {
				u.cancel();
			} catch {}
		};
	}, [
		e,
		t,
		n,
		r,
		i
	]), /* @__PURE__ */ E("div", {
		style: {
			position: "relative",
			width: o.width,
			height: o.height,
			backgroundColor: "#ffffff",
			boxShadow: "var(--page-shadow)",
			borderRadius: 2,
			overflow: "hidden",
			flexShrink: 0,
			margin: "0 auto"
		},
		children: [/* @__PURE__ */ T("canvas", {
			ref: a,
			style: {
				display: "block",
				width: "100%",
				height: "100%"
			}
		}), c ? /* @__PURE__ */ E("div", {
			style: {
				position: "absolute",
				inset: 0,
				display: "flex",
				alignItems: "center",
				justifyContent: "center",
				backgroundColor: "rgba(255, 255, 255, 0.55)",
				color: "#525257",
				fontSize: 12
			},
			children: [
				"正在渲染第",
				t,
				"页"
			]
		}) : null]
	});
}
function L({ ctx: e, store: t, openPortal: n }) {
	let o = x((e) => t.subscribe(e), () => t.getState()), c = x((t) => e.document.subscribe(t), () => e.document.getSnapshot()), l = y(null), d = o.preview, f = e.document.getPdfProxy();
	if (!d || !c.isOpen || !f || d.fingerprint !== c.fingerprint || typeof document > "u") return null;
	let g = typeof window < "u" ? window.innerWidth : 1280, _ = typeof window < "u" ? window.innerHeight : 800, v = d.clientX + 16;
	v + 480 + 14 > g && (v = Math.max(14, d.clientX - 480 - 16));
	let b = d.clientY + 16;
	return b + 360 + 14 > _ && (b = Math.max(14, d.clientY - 360 - 16)), S(/* @__PURE__ */ E("div", {
		"data-hover-portal-preview": "true",
		onMouseEnter: () => t.setHoverInsideCard(!0),
		onMouseLeave: () => t.setHoverInsideCard(!1),
		onMouseDown: (e) => e.stopPropagation(),
		style: {
			position: "fixed",
			left: v,
			top: b,
			width: 480,
			height: 360,
			zIndex: 1200,
			display: "flex",
			flexDirection: "column",
			backgroundColor: "var(--bg-surface)",
			border: "1px solid var(--border-strong)",
			borderRadius: 8,
			boxShadow: "var(--popover-shadow)",
			overflow: "hidden"
		},
		children: [
			/* @__PURE__ */ E("div", {
				style: {
					display: "flex",
					alignItems: "center",
					justifyContent: "space-between",
					gap: 6,
					padding: "6px 8px",
					backgroundColor: "var(--bg-chrome)",
					borderBottom: "1px solid var(--border-subtle)",
					flexShrink: 0
				},
				children: [/* @__PURE__ */ E("div", {
					style: {
						display: "inline-flex",
						alignItems: "center",
						gap: 6,
						minWidth: 0,
						fontSize: 12,
						fontWeight: 600,
						color: "var(--text-primary)"
					},
					children: [/* @__PURE__ */ T(s, {
						size: 13,
						style: { flexShrink: 0 }
					}), /* @__PURE__ */ T("span", {
						style: {
							overflow: "hidden",
							textOverflow: "ellipsis",
							whiteSpace: "nowrap"
						},
						children: d.label
					})]
				}), /* @__PURE__ */ E("div", {
					style: {
						display: "inline-flex",
						alignItems: "center",
						gap: 3,
						flexShrink: 0
					},
					children: [
						/* @__PURE__ */ T("button", {
							type: "button",
							className: "icon-btn-sm",
							title: "上一页",
							disabled: d.targetPage <= 1,
							onClick: () => t.patchPreview({
								targetPage: M(d.targetPage - 1, c.pageCount),
								targetRatioY: 0,
								label: `预览 第${M(d.targetPage - 1, c.pageCount)}页`,
								pinnedOpen: !0
							}),
							children: /* @__PURE__ */ T(r, { size: 13 })
						}),
						/* @__PURE__ */ T("button", {
							type: "button",
							className: "icon-btn-sm",
							title: "下一页",
							disabled: d.targetPage >= c.pageCount,
							onClick: () => t.patchPreview({
								targetPage: M(d.targetPage + 1, c.pageCount),
								targetRatioY: 0,
								label: `预览 第${M(d.targetPage + 1, c.pageCount)}页`,
								pinnedOpen: !0
							}),
							children: /* @__PURE__ */ T(i, { size: 13 })
						}),
						/* @__PURE__ */ T("button", {
							type: "button",
							className: "icon-btn-sm",
							title: "缩小预览",
							onClick: () => t.patchPreview({
								zoom: j(Number((d.zoom - .15).toFixed(2)), .7, 2.4),
								pinnedOpen: !0
							}),
							children: /* @__PURE__ */ T(h, { size: 13 })
						}),
						/* @__PURE__ */ E("span", {
							className: "tabular-nums",
							style: {
								fontSize: 11,
								color: "var(--text-muted)",
								minWidth: 34,
								textAlign: "center"
							},
							children: [Math.round(d.zoom * 100), "%"]
						}),
						/* @__PURE__ */ T("button", {
							type: "button",
							className: "icon-btn-sm",
							title: "放大预览",
							onClick: () => t.patchPreview({
								zoom: j(Number((d.zoom + .15).toFixed(2)), .7, 2.4),
								pinnedOpen: !0
							}),
							children: /* @__PURE__ */ T(m, { size: 13 })
						}),
						/* @__PURE__ */ T("button", {
							type: "button",
							className: "icon-btn-sm",
							title: "关闭浮窗",
							"aria-label": "关闭浮窗",
							onClick: () => t.setPreview(null),
							children: /* @__PURE__ */ T(p, { size: 13 })
						})
					]
				})]
			}),
			/* @__PURE__ */ T("div", {
				ref: l,
				style: {
					flex: 1,
					minHeight: 0,
					overflow: "auto",
					padding: 10,
					backgroundColor: "var(--bg-desk)"
				},
				children: /* @__PURE__ */ T(I, {
					proxy: f,
					pageNumber: d.targetPage,
					scale: d.zoom * .78,
					focusRatioY: d.targetRatioY,
					scrollContainerRef: l
				})
			}),
			/* @__PURE__ */ E("div", {
				style: {
					display: "flex",
					alignItems: "center",
					justifyContent: "space-between",
					gap: 6,
					padding: "6px 8px",
					backgroundColor: "var(--bg-chrome)",
					borderTop: "1px solid var(--border-subtle)",
					flexShrink: 0
				},
				children: [/* @__PURE__ */ E("span", {
					className: "tabular-nums",
					style: {
						fontSize: 11.5,
						color: "var(--text-muted)"
					},
					children: [
						"目标 第",
						d.targetPage,
						"页 共",
						c.pageCount,
						"页"
					]
				}), /* @__PURE__ */ E("div", {
					style: {
						display: "inline-flex",
						alignItems: "center",
						gap: 6
					},
					children: [/* @__PURE__ */ E("button", {
						type: "button",
						className: "btn-secondary-sm",
						style: {
							height: 26,
							fontSize: 12
						},
						onClick: () => {
							n(d.targetPage, d.targetRatioY, d.label), t.setPreview(null);
						},
						children: [/* @__PURE__ */ T(u, { size: 12 }), /* @__PURE__ */ T("span", { children: "钉入传送门" })]
					}), /* @__PURE__ */ E("button", {
						type: "button",
						className: "btn-primary-sm",
						style: {
							height: 26,
							fontSize: 12
						},
						onClick: () => {
							e.document.goToPage(d.targetPage, d.targetRatioY, {
								instant: !0,
								focusRatioY: .22
							}), t.setPreview(null);
						},
						children: [/* @__PURE__ */ T(a, { size: 12 }), /* @__PURE__ */ T("span", { children: "跳转此页" })]
					})]
				})]
			})
		]
	}), document.body);
}
function R({ store: e }) {
	let t = x((t) => e.subscribe(t), () => e.getState());
	return !t.toast || typeof document > "u" ? null : S(/* @__PURE__ */ T("div", {
		role: "status",
		style: {
			position: "fixed",
			bottom: 22,
			left: "50%",
			transform: "translateX(-50%)",
			zIndex: 1300,
			padding: "7px 14px",
			borderRadius: 999,
			backgroundColor: "var(--accent)",
			color: "var(--accent-fg)",
			fontSize: 12.5,
			fontWeight: 500,
			boxShadow: "var(--popover-shadow)",
			pointerEvents: "none"
		},
		children: t.toast.text
	}), document.body);
}
function z({ ctx: e, store: n }) {
	let r = x((t) => e.document.subscribe(t), () => e.document.getSnapshot()), i = x((e) => n.subscribe(e), () => n.getState()), o = y(null), [s, c] = b("1"), [d, f] = b(460), p = i.portal, g = e.document.getPdfProxy();
	_(() => {
		let e = o.current;
		if (!e || typeof ResizeObserver > "u") return;
		let t = new ResizeObserver((e) => {
			let t = e[0]?.contentRect.width;
			t && t > 120 && f(t);
		});
		return t.observe(e), () => t.disconnect();
	}, []), _(() => {
		p && c(String(p.pageNumber));
	}, [p?.pageNumber]);
	let S = M(p?.pageNumber ?? r.currentPage, r.pageCount || 1), C = r.pageDimensions[S - 1]?.width || r.basePageWidth || 595, w = v(() => p ? p.fitWidth ? j((d - 36) / C, .45, 2.5) : j(p.zoom, .45, 3) : 1, [
		p,
		d,
		C
	]);
	if (!r.isOpen || !g) return /* @__PURE__ */ T("div", {
		style: {
			padding: 20,
			fontSize: 13,
			color: "var(--text-muted)"
		},
		children: "请先打开PDF文档后再使用跨页传送门。"
	});
	let D = M(p?.returnPage ?? r.currentPage, r.pageCount), O = p?.returnRatioY ?? 0;
	return /* @__PURE__ */ E("div", {
		style: {
			display: "flex",
			flexDirection: "column",
			height: "100%",
			width: "100%",
			backgroundColor: "var(--bg-desk)",
			minWidth: 0
		},
		children: [
			/* @__PURE__ */ E("div", {
				style: {
					display: "flex",
					alignItems: "center",
					justifyContent: "space-between",
					gap: 6,
					padding: "7px 10px",
					backgroundColor: "var(--bg-chrome)",
					borderBottom: "1px solid var(--border-subtle)",
					flexWrap: "wrap"
				},
				children: [/* @__PURE__ */ E("div", {
					style: {
						display: "inline-flex",
						alignItems: "center",
						gap: 4
					},
					children: [
						/* @__PURE__ */ T("button", {
							type: "button",
							className: "btn-secondary-sm",
							style: {
								height: 26,
								padding: "0 7px",
								fontSize: 12
							},
							disabled: S <= 1,
							title: "传送门前移一页",
							onClick: () => n.patchPortal({
								pageNumber: M(S - 1, r.pageCount),
								offsetRatioY: 0,
								label: `第${M(S - 1, r.pageCount)}页`
							}),
							children: "-1"
						}),
						/* @__PURE__ */ E("form", {
							style: {
								display: "inline-flex",
								alignItems: "center",
								gap: 4
							},
							onSubmit: (e) => {
								e.preventDefault();
								let t = Number.parseInt(s, 10);
								if (Number.isFinite(t)) {
									let e = M(t, r.pageCount);
									n.patchPortal({
										pageNumber: e,
										offsetRatioY: 0,
										label: `第${e}页`
									});
								}
							},
							children: [/* @__PURE__ */ T("input", {
								type: "text",
								className: "form-input tabular-nums",
								"aria-label": "传送门页码",
								value: s,
								onChange: (e) => c(e.target.value),
								style: {
									width: 46,
									height: 26,
									textAlign: "center",
									padding: "0 4px",
									fontSize: 12
								}
							}), /* @__PURE__ */ E("span", {
								className: "tabular-nums",
								style: {
									fontSize: 12,
									color: "var(--text-muted)"
								},
								children: ["/", r.pageCount]
							})]
						}),
						/* @__PURE__ */ T("button", {
							type: "button",
							className: "btn-secondary-sm",
							style: {
								height: 26,
								padding: "0 7px",
								fontSize: 12
							},
							disabled: S >= r.pageCount,
							title: "传送门后移一页",
							onClick: () => n.patchPortal({
								pageNumber: M(S + 1, r.pageCount),
								offsetRatioY: 0,
								label: `第${M(S + 1, r.pageCount)}页`
							}),
							children: "+1"
						})
					]
				}), /* @__PURE__ */ E("div", {
					style: {
						display: "inline-flex",
						alignItems: "center",
						gap: 4
					},
					children: [
						/* @__PURE__ */ T("button", {
							type: "button",
							className: "icon-btn-sm",
							title: "缩小传送门视图",
							onClick: () => n.patchPortal({
								fitWidth: !1,
								zoom: j(Number((w - .15).toFixed(2)), .45, 3)
							}),
							children: /* @__PURE__ */ T(h, { size: 13 })
						}),
						/* @__PURE__ */ E("span", {
							className: "tabular-nums",
							style: {
								fontSize: 11.5,
								color: "var(--text-secondary)",
								minWidth: 38,
								textAlign: "center"
							},
							children: [Math.round(w * 100), "%"]
						}),
						/* @__PURE__ */ T("button", {
							type: "button",
							className: "icon-btn-sm",
							title: "放大传送门视图",
							onClick: () => n.patchPortal({
								fitWidth: !1,
								zoom: j(Number((w + .15).toFixed(2)), .45, 3)
							}),
							children: /* @__PURE__ */ T(m, { size: 13 })
						}),
						/* @__PURE__ */ E("button", {
							type: "button",
							className: p?.fitWidth ? "btn-primary-sm" : "btn-secondary-sm",
							style: {
								height: 26,
								padding: "0 7px",
								fontSize: 11.5
							},
							title: "按窗格宽度自适应缩放",
							onClick: () => n.patchPortal({ fitWidth: !(p?.fitWidth ?? !0) }),
							children: [/* @__PURE__ */ T(l, { size: 11 }), /* @__PURE__ */ T("span", { children: "适宽" })]
						})
					]
				})]
			}),
			/* @__PURE__ */ E("div", {
				style: {
					display: "flex",
					alignItems: "center",
					justifyContent: "space-between",
					gap: 6,
					padding: "5px 10px",
					backgroundColor: "var(--bg-surface)",
					borderBottom: "1px solid var(--border-subtle)",
					fontSize: 12,
					flexWrap: "wrap"
				},
				children: [/* @__PURE__ */ E("span", {
					style: {
						color: "var(--text-secondary)",
						fontWeight: 500
					},
					children: ["已钉入 ", p?.label || `第${S}页`]
				}), /* @__PURE__ */ E("div", {
					style: {
						display: "inline-flex",
						alignItems: "center",
						gap: 6
					},
					children: [
						/* @__PURE__ */ E("button", {
							type: "button",
							className: "btn-ghost-sm",
							style: {
								height: 24,
								fontSize: 11.5,
								padding: "0 6px"
							},
							title: "将主阅读区当前页更新到右侧传送门",
							onClick: () => n.patchPortal({
								fingerprint: r.fingerprint,
								pageNumber: r.currentPage,
								offsetRatioY: n.getLastScrollRatioY(),
								label: `第${r.currentPage}页`
							}),
							children: [/* @__PURE__ */ T(u, { size: 12 }), /* @__PURE__ */ T("span", { children: "同步主阅读页" })]
						}),
						/* @__PURE__ */ E("button", {
							type: "button",
							className: "btn-ghost-sm",
							style: {
								height: 24,
								fontSize: 11.5,
								padding: "0 6px"
							},
							title: "主视口跳转至传送门所在页",
							onClick: () => e.document.goToPage(S, p?.offsetRatioY ?? 0, {
								instant: !0,
								focusRatioY: .2
							}),
							children: [/* @__PURE__ */ T(a, { size: 12 }), /* @__PURE__ */ T("span", { children: "主视口跳转至此" })]
						}),
						/* @__PURE__ */ E("button", {
							type: "button",
							className: "btn-secondary-sm",
							style: {
								height: 24,
								fontSize: 11.5,
								padding: "0 7px"
							},
							title: `返回钉入前的第${D}页`,
							onClick: () => {
								e.document.goToPage(D, O, {
									instant: !0,
									focusRatioY: .2
								}), n.showToast(`已返回第${D}页`);
							},
							children: [/* @__PURE__ */ T(t, { size: 12 }), /* @__PURE__ */ E("span", { children: [
								"返回第",
								D,
								"页"
							] })]
						})
					]
				})]
			}),
			/* @__PURE__ */ T("div", {
				ref: o,
				style: {
					flex: 1,
					minHeight: 0,
					overflow: "auto",
					padding: 16
				},
				children: /* @__PURE__ */ T(I, {
					proxy: g,
					pageNumber: S,
					scale: w,
					focusRatioY: p?.offsetRatioY ?? 0,
					scrollContainerRef: o
				})
			})
		]
	});
}
function B({ ctx: e, store: t, info: n }) {
	let r = x((t) => e.document.subscribe(t), () => e.document.getSnapshot()), i = x((e) => t.subscribe(e), () => t.getState()), [a, o] = b([]);
	_(() => {
		if (!i.hoverEnabled || !r.isOpen || !n.isVisible) {
			o([]);
			return;
		}
		let a = e.document.getPdfProxy();
		if (!a) return;
		let s = !1;
		return t.ensurePageLinks(a, r.fingerprint, n.pageNumber, r.pageRotationDelta).then((e) => {
			s || o(e);
		}), () => {
			s = !0;
		};
	}, [
		e,
		t,
		i.hoverEnabled,
		r.isOpen,
		r.fingerprint,
		r.pageRotationDelta,
		n.pageNumber,
		n.isVisible
	]);
	let s = i.marksByDoc[r.fingerprint] ?? {}, c = v(() => Object.values(s).filter((e) => e.pageNumber === n.pageNumber).sort((e, t) => e.slot - t.slot), [s, n.pageNumber]);
	return !i.hoverEnabled && c.length === 0 ? null : /* @__PURE__ */ E("div", {
		style: {
			position: "absolute",
			inset: 0,
			pointerEvents: "none",
			zIndex: 5
		},
		children: [i.hoverEnabled ? a.map((e) => /* @__PURE__ */ T("div", { style: {
			position: "absolute",
			left: `${e.rect.x * 100}%`,
			top: `${e.rect.y * 100}%`,
			width: `${e.rect.width * 100}%`,
			height: `${e.rect.height * 100}%`,
			borderBottom: "1px dashed rgba(37, 99, 235, 0.45)",
			borderRadius: 1,
			pointerEvents: "none",
			boxSizing: "border-box"
		} }, e.id)) : null, c.map((e) => /* @__PURE__ */ E("div", {
			title: `位置标记M${e.slot} ${e.label}`,
			style: {
				position: "absolute",
				right: 6,
				top: `${j(e.offsetRatioY * 100, 1, 92)}%`,
				padding: "2px 6px",
				borderRadius: 4,
				backgroundColor: "var(--accent)",
				color: "var(--accent-fg)",
				fontSize: 10.5,
				fontWeight: 600,
				letterSpacing: "0.02em",
				boxShadow: "0 2px 6px rgba(0,0,0,0.18)",
				pointerEvents: "none"
			},
			children: ["M", e.slot]
		}, e.slot))]
	});
}
function V({ ctx: e, store: t, openPortal: n, onClose: r }) {
	let i = x((t) => e.document.subscribe(t), () => e.document.getSnapshot()), c = x((e) => t.subscribe(e), () => t.getState()), [l, p] = b(""), [m, h] = b(!1), [g, _] = b(null), [v, y] = b(null), S = c.marksByDoc[i.fingerprint] ?? {}, C = async () => {
		let n = e.document.getPdfProxy();
		if (!n) return;
		let r = P(l);
		if (!r) _("请输入标准交叉引用格式，例如 Figure 3、Table 2、图1、公式(4) 或 [12]"), y(null);
		else {
			h(!0), _(null), y(null);
			try {
				let e = await t.resolveCrossRef(n, i.fingerprint, r, i.currentPage);
				e ? (y(e), _(`已定位至 ${e.label}`)) : _(`未在文档中定位到 ${r.displayLabel} 对应的图表、公式或参考文献位置`);
			} finally {
				h(!1);
			}
		}
	};
	return /* @__PURE__ */ E("div", {
		style: {
			display: "flex",
			flexDirection: "column",
			gap: 16
		},
		children: [
			/* @__PURE__ */ E("div", {
				style: {
					padding: 12,
					borderRadius: 8,
					border: "1px solid var(--border-subtle)",
					backgroundColor: "var(--bg-chrome)",
					display: "flex",
					flexDirection: "column",
					gap: 10
				},
				children: [
					/* @__PURE__ */ E("div", {
						style: {
							display: "flex",
							alignItems: "center",
							justifyContent: "space-between",
							gap: 10,
							flexWrap: "wrap"
						},
						children: [/* @__PURE__ */ E("label", {
							style: {
								display: "inline-flex",
								alignItems: "center",
								gap: 8,
								fontSize: 13,
								fontWeight: 600,
								color: "var(--text-primary)",
								cursor: "pointer"
							},
							children: [/* @__PURE__ */ T("input", {
								type: "checkbox",
								checked: c.hoverEnabled,
								onChange: (e) => t.setHoverEnabled(e.target.checked)
							}), /* @__PURE__ */ T("span", { children: "启用悬停浮窗预览（悬停内部链接或按住Alt点击图表、公式与引文编号）" })]
						}), /* @__PURE__ */ E("button", {
							type: "button",
							className: "btn-secondary-sm",
							onClick: () => {
								n(i.currentPage, t.getLastScrollRatioY(), `第${i.currentPage}页`), r();
							},
							children: [/* @__PURE__ */ T(u, { size: 13 }), /* @__PURE__ */ E("span", { children: [
								"将当前第",
								i.currentPage,
								"页钉入传送门"
							] })]
						})]
					}),
					/* @__PURE__ */ E("div", {
						style: {
							display: "flex",
							gap: 8,
							alignItems: "center"
						},
						children: [/* @__PURE__ */ T("input", {
							type: "text",
							className: "form-input",
							style: { flex: 1 },
							placeholder: "输入引用定位，例如 Figure 2、Table 1、图3、公式(5) 或 [12]",
							value: l,
							onChange: (e) => p(e.target.value),
							onKeyDown: (e) => {
								e.key === "Enter" && C();
							}
						}), /* @__PURE__ */ E("button", {
							type: "button",
							className: "btn-primary-sm",
							disabled: m || !l.trim(),
							onClick: () => void C(),
							children: [/* @__PURE__ */ T(d, { size: 13 }), /* @__PURE__ */ T("span", { children: m ? "检索中" : "定位引用" })]
						})]
					}),
					g ? /* @__PURE__ */ E("div", {
						style: {
							display: "flex",
							alignItems: "center",
							justifyContent: "space-between",
							gap: 8,
							flexWrap: "wrap",
							fontSize: 12.5,
							color: v ? "var(--text-primary)" : "var(--text-muted)"
						},
						children: [/* @__PURE__ */ T("span", { children: g }), v ? /* @__PURE__ */ E("div", {
							style: {
								display: "inline-flex",
								gap: 6
							},
							children: [
								/* @__PURE__ */ E("button", {
									type: "button",
									className: "btn-secondary-sm",
									onClick: () => {
										t.setPreview({
											fingerprint: i.fingerprint,
											sourcePage: i.currentPage,
											targetPage: v.pageNumber,
											targetRatioY: v.offsetRatioY,
											label: v.label,
											clientX: Math.round((window.innerWidth - 480) / 2),
											clientY: 110,
											zoom: 1.35,
											pinnedOpen: !0
										}), r();
									},
									children: [/* @__PURE__ */ T(s, { size: 12 }), /* @__PURE__ */ T("span", { children: "浮窗预览" })]
								}),
								/* @__PURE__ */ E("button", {
									type: "button",
									className: "btn-secondary-sm",
									onClick: () => {
										n(v.pageNumber, v.offsetRatioY, v.label), r();
									},
									children: [/* @__PURE__ */ T(u, { size: 12 }), /* @__PURE__ */ T("span", { children: "钉入传送门" })]
								}),
								/* @__PURE__ */ E("button", {
									type: "button",
									className: "btn-primary-sm",
									onClick: () => {
										e.document.goToPage(v.pageNumber, v.offsetRatioY, {
											instant: !0,
											focusRatioY: .22
										}), r();
									},
									children: [/* @__PURE__ */ T(a, { size: 12 }), /* @__PURE__ */ T("span", { children: "跳转此页" })]
								})
							]
						}) : null]
					}) : null
				]
			}),
			/* @__PURE__ */ E("div", {
				style: {
					display: "flex",
					flexDirection: "column",
					gap: 8
				},
				children: [/* @__PURE__ */ E("div", {
					style: {
						display: "flex",
						alignItems: "center",
						justifyContent: "space-between",
						gap: 8
					},
					children: [/* @__PURE__ */ T("span", {
						className: "form-label",
						style: { margin: 0 },
						children: "文档位置标记（按文档指纹自动保存）"
					}), /* @__PURE__ */ T("span", {
						style: {
							fontSize: 11.5,
							color: "var(--text-muted)"
						},
						children: "快捷键Alt+Shift+1至6落标，Alt+1至6跳转"
					})]
				}), /* @__PURE__ */ T("div", {
					style: {
						display: "grid",
						gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
						gap: 8
					},
					children: [
						1,
						2,
						3,
						4,
						5,
						6
					].map((a) => {
						let s = S[a];
						return /* @__PURE__ */ E("div", {
							style: {
								padding: 10,
								borderRadius: 7,
								border: "1px solid var(--border-subtle)",
								backgroundColor: "var(--bg-surface)",
								display: "flex",
								flexDirection: "column",
								gap: 8
							},
							children: [/* @__PURE__ */ E("div", {
								style: {
									display: "flex",
									alignItems: "center",
									justifyContent: "space-between",
									gap: 6
								},
								children: [/* @__PURE__ */ E("div", {
									style: {
										display: "inline-flex",
										alignItems: "center",
										gap: 6
									},
									children: [/* @__PURE__ */ E("span", {
										className: "tabular-nums",
										style: {
											display: "inline-flex",
											alignItems: "center",
											justifyContent: "center",
											minWidth: 28,
											height: 20,
											padding: "0 6px",
											borderRadius: 4,
											backgroundColor: s ? "var(--accent)" : "var(--bg-hover)",
											color: s ? "var(--accent-fg)" : "var(--text-muted)",
											fontSize: 11.5,
											fontWeight: 600
										},
										children: ["M", a]
									}), /* @__PURE__ */ T("span", {
										className: "tabular-nums",
										style: {
											fontSize: 12,
											color: "var(--text-secondary)"
										},
										children: s ? `第${s.pageNumber}页` : "未设置"
									})]
								}), /* @__PURE__ */ E("button", {
									type: "button",
									className: "btn-secondary-sm",
									style: {
										height: 24,
										padding: "0 7px",
										fontSize: 11.5
									},
									onClick: () => {
										t.setMark(e, i.fingerprint, a, i.currentPage, t.getLastScrollRatioY()), t.showToast(`已将第${i.currentPage}页存入标记M${a}`);
									},
									children: [/* @__PURE__ */ T(o, { size: 11 }), /* @__PURE__ */ T("span", { children: "落标当前页" })]
								})]
							}), s ? /* @__PURE__ */ E(w, { children: [/* @__PURE__ */ T("input", {
								type: "text",
								className: "form-input",
								"aria-label": `标记M${a}备注`,
								value: s.label,
								placeholder: "输入位置备注",
								style: {
									height: 28,
									fontSize: 12
								},
								onChange: (n) => t.updateMarkLabel(e, i.fingerprint, a, n.target.value)
							}), /* @__PURE__ */ E("div", {
								style: {
									display: "flex",
									alignItems: "center",
									justifyContent: "space-between",
									gap: 6
								},
								children: [/* @__PURE__ */ E("div", {
									style: {
										display: "inline-flex",
										gap: 5
									},
									children: [/* @__PURE__ */ T("button", {
										type: "button",
										className: "btn-primary-sm",
										style: {
											height: 24,
											padding: "0 8px",
											fontSize: 11.5
										},
										onClick: () => {
											e.document.goToPage(s.pageNumber, s.offsetRatioY, {
												instant: !0,
												focusRatioY: .2
											}), r();
										},
										children: "跳转"
									}), /* @__PURE__ */ T("button", {
										type: "button",
										className: "btn-secondary-sm",
										style: {
											height: 24,
											padding: "0 8px",
											fontSize: 11.5
										},
										onClick: () => {
											n(s.pageNumber, s.offsetRatioY, `M${a} ${s.label}`), r();
										},
										children: "钉入传送门"
									})]
								}), /* @__PURE__ */ T("button", {
									type: "button",
									className: "icon-btn-sm",
									title: `清除标记M${a}`,
									onClick: () => t.removeMark(e, i.fingerprint, a),
									children: /* @__PURE__ */ T(f, { size: 12 })
								})]
							})] }) : /* @__PURE__ */ E("p", {
								style: {
									margin: 0,
									fontSize: 11.5,
									color: "var(--text-muted)"
								},
								children: [
									"按 Alt+Shift+",
									a,
									" 可快速记录当前阅读页与滚动位置"
								]
							})]
						}, a);
					})
				})]
			}),
			/* @__PURE__ */ T("div", {
				style: {
					display: "flex",
					justifyContent: "flex-end"
				},
				children: /* @__PURE__ */ T("button", {
					type: "button",
					className: "btn-secondary-sm",
					onClick: r,
					children: "关闭"
				})
			})
		]
	});
}
function H({ ctx: e, store: t, togglePortal: r, openPortal: i }) {
	let a = x((t) => e.document.subscribe(t), () => e.document.getSnapshot()), o = x((e) => t.subscribe(e), () => t.getState()), l = x((t) => e.slots.subscribe(t), () => e.slots.getSplitWorkspace()), d = x((t) => e.slots.subscribe(t), () => e.slots.getActiveToolModalId()), f = !(!l || l.id !== k && l.pluginId !== D), p = Object.keys(o.marksByDoc[a.fingerprint] ?? {}).length;
	return /* @__PURE__ */ E(w, { children: [
		/* @__PURE__ */ E("div", {
			style: {
				display: "inline-flex",
				alignItems: "center",
				gap: 4
			},
			children: [
				/* @__PURE__ */ E("button", {
					type: "button",
					className: `toolbar-plugin-btn${o.hoverEnabled ? " is-active" : ""}`,
					disabled: !a.isOpen,
					title: "开关内部链接与交叉引用悬停预览浮窗",
					onClick: () => t.toggleHoverEnabled(),
					children: [T(o.hoverEnabled ? s : c, { size: 15 }), /* @__PURE__ */ T("span", { children: "悬停预览" })]
				}),
				/* @__PURE__ */ E("button", {
					type: "button",
					className: `toolbar-plugin-btn${f ? " is-active" : ""}`,
					disabled: !a.isOpen,
					title: "在右侧开启或关闭跨页传送门分栏",
					onClick: r,
					children: [/* @__PURE__ */ T(u, { size: 15 }), /* @__PURE__ */ T("span", { children: "传送门" })]
				}),
				/* @__PURE__ */ E("button", {
					type: "button",
					className: `toolbar-plugin-btn${d === O ? " is-active" : ""}`,
					disabled: !a.isOpen,
					title: "管理M1至M6位置标记与交叉引用预览",
					onClick: () => e.slots.openToolModal(d === O ? null : O),
					children: [/* @__PURE__ */ T(n, { size: 15 }), /* @__PURE__ */ E("span", { children: ["标记", p > 0 ? `(${p})` : ""] })]
				})
			]
		}),
		/* @__PURE__ */ T(L, {
			ctx: e,
			store: t,
			openPortal: i
		}),
		/* @__PURE__ */ T(R, { store: t })
	] });
}
var U = {
	name: D,
	inject: [
		"document",
		"slots",
		"commands",
		"host"
	],
	apply(e) {
		let t = new F();
		t.loadMarks(e);
		let n = (n, r = 0, i) => {
			let a = e.document.getSnapshot();
			if (!a.isOpen) return;
			let o = M(n, a.pageCount), s = t.getState().portal, c = s && s.fingerprint === a.fingerprint ? s.returnPage : a.currentPage, l = s && s.fingerprint === a.fingerprint ? s.returnRatioY : t.getLastScrollRatioY();
			t.setPortal({
				fingerprint: a.fingerprint,
				pageNumber: o,
				offsetRatioY: j(r, 0, .92),
				zoom: s?.zoom ?? 1,
				fitWidth: s?.fitWidth ?? !0,
				label: i || `第${o}页`,
				returnPage: c,
				returnRatioY: l
			}), e.slots.setSplitWorkspace({
				id: k,
				pluginId: D,
				title: "跨页传送门",
				render: () => /* @__PURE__ */ T(z, {
					ctx: e,
					store: t
				})
			});
		}, r = () => {
			let r = e.slots.getSplitWorkspace();
			if (r && (r.id === k || r.pluginId === D)) {
				e.slots.setSplitWorkspace(null);
				return;
			}
			let i = e.document.getSnapshot();
			if (!i.isOpen) return;
			let a = t.getState().portal;
			a && a.fingerprint === i.fingerprint ? n(a.pageNumber, a.offsetRatioY, a.label) : n(i.currentPage, t.getLastScrollRatioY(), `第${i.currentPage}页`);
		};
		e.effect(() => e.document.onViewportScroll((e) => {
			t.setLastScrollRatioY(e.scrollRatioY);
		}));
		let i = e.document.getSnapshot().fingerprint;
		e.effect(() => e.document.subscribe(() => {
			let n = e.document.getSnapshot();
			n.fingerprint !== i && (i = n.fingerprint, t.setPreview(null));
		})), e.effect(() => {
			if (typeof document > "u") return () => {};
			let n = null, r = "", i = 0, a = () => {
				n &&= (clearTimeout(n), null);
			}, o = (e) => {
				if (!(e instanceof Element)) return null;
				let t = e.closest(".pdf-page-container[data-page-number]");
				if (!t) return null;
				let n = Number.parseInt(t.dataset.pageNumber || "", 10);
				return !Number.isFinite(n) || n < 1 ? null : {
					container: t,
					pageNumber: n
				};
			}, s = async (n, r, a, o, s, c, l) => {
				let u = e.document.getSnapshot(), d = e.document.getPdfProxy();
				if (!u.isOpen || !d) return;
				let f = n.getBoundingClientRect();
				if (f.width <= 0 || f.height <= 0) return;
				let p = (o - f.left) / f.width, m = (s - f.top) / f.height, h = await t.ensurePageLinks(d, u.fingerprint, r, u.pageRotationDelta);
				if (l === i) {
					for (let e = h.length - 1; e >= 0; e--) {
						let n = h[e], a = n.rect.width < .016 ? .005 : .002, f = n.rect.height < .016 ? .004 : .002;
						if (p >= n.rect.x - a && p <= n.rect.x + n.rect.width + a && m >= n.rect.y - f && m <= n.rect.y + n.rect.height + f) {
							let e = await t.resolvePdfDest(d, n.dest);
							if (l !== i || !e) return;
							t.setPreview({
								fingerprint: u.fingerprint,
								sourcePage: r,
								targetPage: e.pageNumber,
								targetRatioY: e.offsetRatioY,
								label: e.label,
								clientX: o,
								clientY: s,
								zoom: 1.35,
								pinnedOpen: c
							});
							return;
						}
					}
					if (a instanceof HTMLElement && a.closest(".textLayer")) {
						let e = P(a.textContent || "");
						if (e) {
							let n = await t.resolveCrossRef(d, u.fingerprint, e, r);
							if (l !== i || !n) return;
							t.setPreview({
								fingerprint: u.fingerprint,
								sourcePage: r,
								targetPage: n.pageNumber,
								targetRatioY: n.offsetRatioY,
								label: n.label,
								clientX: o,
								clientY: s,
								zoom: 1.35,
								pinnedOpen: c
							});
						}
					}
				}
			}, c = (c) => {
				if (!t.getState().hoverEnabled || c.buttons !== 0 || c.target instanceof Element && c.target.closest("[data-hover-portal-preview=\"true\"]")) {
					a();
					return;
				}
				let l = o(c.target);
				if (!l) {
					a(), r = "", t.scheduleHidePreview(240);
					return;
				}
				let u = e.document.getSnapshot(), d = l.container.getBoundingClientRect(), f = (c.clientX - d.left) / (d.width || 1), p = (c.clientY - d.top) / (d.height || 1), m = `${u.fingerprint}:${l.pageNumber}:r${u.pageRotationDelta}`, h = t.getCachedLinks(m) ?? [], g = "", _ = 240;
				for (let e = h.length - 1; e >= 0; e--) {
					let t = h[e];
					if (f >= t.rect.x - .004 && f <= t.rect.x + t.rect.width + .004 && p >= t.rect.y - .004 && p <= t.rect.y + t.rect.height + .004) {
						g = `lnk:${l.pageNumber}:${t.id}`, _ = 220;
						break;
					}
				}
				if (!g && c.target instanceof HTMLElement && c.target.closest(".textLayer")) {
					let e = P(c.target.textContent || "");
					e && (g = `ref:${l.pageNumber}:${e.cacheKey}`, _ = 360);
				}
				if (!g) {
					a(), r = "", t.scheduleHidePreview(260);
					return;
				}
				if (g === r) return;
				r = g, a();
				let v = ++i, { clientX: y, clientY: b, target: x } = c;
				n = setTimeout(() => {
					n = null, s(l.container, l.pageNumber, x, y, b, !1, v);
				}, _);
			}, l = (n) => {
				if (!n.altKey) return;
				let r = o(n.target);
				if (!r) return;
				let c = n.target instanceof HTMLElement ? n.target : null, l = c && c.closest(".textLayer") && P(c.textContent || "") !== null, u = e.document.getSnapshot(), d = r.container.getBoundingClientRect(), f = (n.clientX - d.left) / (d.width || 1), p = (n.clientY - d.top) / (d.height || 1), m = `${u.fingerprint}:${r.pageNumber}:r${u.pageRotationDelta}`, h = (t.getCachedLinks(m) ?? []).some((e) => f >= e.rect.x - .005 && f <= e.rect.x + e.rect.width + .005 && p >= e.rect.y - .005 && p <= e.rect.y + e.rect.height + .005);
				if (!l && !h) return;
				n.preventDefault(), n.stopPropagation(), a();
				let g = ++i;
				s(r.container, r.pageNumber, n.target, n.clientX, n.clientY, !0, g);
			}, u = (n) => {
				if (n.key === "Escape" && t.getState().preview) t.setPreview(null);
				else if (n.altKey && !n.metaKey && !n.ctrlKey) {
					let r = n.target;
					if (r && (r.tagName === "INPUT" || r.tagName === "TEXTAREA" || r.tagName === "SELECT" || r.isContentEditable)) return;
					let i = /^Digit([1-6])$/.exec(n.code || "");
					if (i && n.key !== i[1]) {
						let r = Number.parseInt(i[1], 10), a = e.document.getSnapshot();
						if (!a.isOpen) return;
						if (n.preventDefault(), n.shiftKey) t.setMark(e, a.fingerprint, r, a.currentPage, t.getLastScrollRatioY()), t.showToast(`已在第${a.currentPage}页设置标记M${r}`);
						else {
							let n = t.getState().marksByDoc[a.fingerprint]?.[r];
							if (!n) {
								t.showToast(`当前文档尚未设置标记M${r}，按Alt+Shift+${r}落标`);
								return;
							}
							e.document.goToPage(n.pageNumber, n.offsetRatioY, {
								instant: !0,
								focusRatioY: .2
							}), t.showToast(`已跳转至标记M${r} 第${n.pageNumber}页`);
						}
					}
				}
			};
			return window.addEventListener("mousemove", c, { passive: !0 }), window.addEventListener("click", l, !0), window.addEventListener("keydown", u), () => {
				a(), window.removeEventListener("mousemove", c), window.removeEventListener("click", l, !0), window.removeEventListener("keydown", u);
			};
		}), e.effect(() => () => {
			e.slots.clearSplitWorkspaceForPlugin(D), t.dispose();
		}), e.slots.registerToolbarItem(e, {
			id: "ext.hover-portal.ribbon",
			pluginId: D,
			order: 47,
			placement: "ribbon",
			label: "悬停预览与传送门",
			render: () => /* @__PURE__ */ T(H, {
				ctx: e,
				store: t,
				togglePortal: r,
				openPortal: n
			})
		}), e.slots.registerPageOverlay(e, {
			id: "ext.hover-portal.overlay",
			pluginId: D,
			order: 15,
			render: (n) => /* @__PURE__ */ T(B, {
				ctx: e,
				store: t,
				info: n
			})
		}), e.slots.registerToolModal(e, {
			id: O,
			pluginId: D,
			order: 47,
			title: "悬停预览、传送门与位置标记",
			summary: "悬停预览内部链接与交叉引用，将图表或参考文献钉入右侧传送门，并按文档保存M1至M6阅读位置标记。",
			requiresOpenDocument: !0,
			icon: /* @__PURE__ */ T(a, { size: 16 }),
			render: (r) => /* @__PURE__ */ T(V, {
				ctx: e,
				store: t,
				openPortal: n,
				onClose: r
			})
		}), e.slots.registerContextMenuItem(e, {
			id: "ext.hover-portal.menu.preview-ref",
			pluginId: D,
			group: "view",
			order: 12,
			scopes: ["selection"],
			label: "浮窗预览目标位置",
			visible: (e) => P(e.selectedText) !== null,
			onSelect: async (n) => {
				let r = e.document.getSnapshot(), i = e.document.getPdfProxy();
				if (!r.isOpen || !i) return;
				let a = P(n.selectedText);
				if (!a) return;
				let o = await t.resolveCrossRef(i, r.fingerprint, a, n.pageNumber);
				o ? (t.setPreview({
					fingerprint: r.fingerprint,
					sourcePage: n.pageNumber,
					targetPage: o.pageNumber,
					targetRatioY: o.offsetRatioY,
					label: o.label,
					clientX: Math.round((window.innerWidth - 480) / 2),
					clientY: 100,
					zoom: 1.35,
					pinnedOpen: !0
				}), n.clearSelection?.()) : t.showToast(`未找到 ${a.displayLabel} 对应的目标位置`);
			}
		}), e.slots.registerContextMenuItem(e, {
			id: "ext.hover-portal.menu.pin-portal",
			pluginId: D,
			group: "view",
			order: 13,
			scopes: ["page", "thumbnail"],
			label: "将当前页钉入右侧传送门",
			onSelect: (e) => {
				n(e.pageNumber, 0, `第${e.pageNumber}页`);
			}
		});
		for (let n = 1; n <= 6; n++) {
			let r = n;
			e.commands.register(e, {
				id: `ext.hover-portal.mark-jump-${r}`,
				pluginId: D,
				key: String(r),
				alt: !0,
				description: `跳转至文档位置标记M${r}`,
				handler: () => {
					let n = e.document.getSnapshot();
					if (!n.isOpen) return;
					let i = t.getState().marksByDoc[n.fingerprint]?.[r];
					i ? (e.document.goToPage(i.pageNumber, i.offsetRatioY, {
						instant: !0,
						focusRatioY: .2
					}), t.showToast(`已跳转至标记M${r} 第${i.pageNumber}页`)) : t.showToast(`当前文档尚未设置标记M${r}，按Alt+Shift+${r}落标`);
				}
			}), e.commands.register(e, {
				id: `ext.hover-portal.mark-set-${r}`,
				pluginId: D,
				key: String(r),
				alt: !0,
				shift: !0,
				description: `在当前页放置位置标记M${r}`,
				handler: () => {
					let n = e.document.getSnapshot();
					n.isOpen && (t.setMark(e, n.fingerprint, r, n.currentPage, t.getLastScrollRatioY()), t.showToast(`已在第${n.currentPage}页设置标记M${r}`));
				}
			});
		}
	}
}, W = U, G = {
	id: "ext.hover-portal",
	name: "悬停预览与跨页传送门",
	version: "1.0.0",
	author: "官方扩展",
	category: "pdfexpert",
	defaultEnabled: !1,
	canDisable: !0,
	summary: "悬停内部链接或按Alt点击图表公式与引文编号即可离线弹出高清预览浮窗，支持将任意页面钉入右侧传送门分栏并按文档保存M1至M6位置标记。",
	capabilities: [
		"内部链接与图表公式引文悬停高清预览",
		"右侧跨页传送门独立缩放与一键返回",
		"M1至M6文档位置标记与Alt快捷键跳转"
	],
	inject: [
		"document",
		"slots",
		"commands",
		"host"
	],
	originNote: "该插件的悬停预览浮窗、跨页传送门分栏与阅读位置标记参考开源项目 ahrm/sioyek 与 MuiseDestiny/zotero-reference 实现。",
	originUrl: "https://github.com/ahrm/sioyek",
	source: "marketplace",
	plugin: U
};
export { G as default, G as manifest, W as plugin };
