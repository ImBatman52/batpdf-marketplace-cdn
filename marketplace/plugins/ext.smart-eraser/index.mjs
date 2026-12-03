// @batpdf-manifest {"id":"ext.smart-eraser","name":"内容擦除与查找隐藏","version":"1.0.0","author":"官方扩展","category":"pdfexpert","summary":"提供纸张底色智能擦除与永久黑色隐藏双模式，支持划词、框选与全书正则查找匹配后批量彻底清除底层图文。","capabilities":["空白擦除自动采样并贴合纸张底色","全文检索与邮箱手机IP网址一键查找标记","彻底清除底层文字图像并支持Cmd/Ctrl+Z撤销"],"inject":["document","slots","commands","host"],"requirements":["需要本机 Python 3.10+"],"requiredDeps":["python-pdf"]}
// \0batpdf-sdk:lucide-react
var e = globalThis.__BATPDF_SDK__.lucideReact, t = e.Check, n = e.ChevronLeft, r = e.ChevronRight, i = e.Eraser, a = e.EyeOff, o = e.Search, s = e.Trash2, c = e.X, l = globalThis.__BATPDF_SDK__.pdfjsLib.Util, u = globalThis.__BATPDF_SDK__.React, d = u.useMemo, f = u.useRef, p = u.useState, m = u.useSyncExternalStore;
// src/kernel/utils/platform.ts
function h(e) {
	if (typeof e == "string" && e.trim()) return e.trim();
	if (typeof window < "u" && window.batpdfHost?.platform) return window.batpdfHost.platform;
	if (typeof navigator < "u") {
		let e = navigator.platform || navigator.userAgent || "";
		if (e) return e;
	}
	return typeof process < "u" && typeof process.platform == "string" ? process.platform : "linux";
}
function g(e) {
	let t = h(e);
	return /darwin|mac/i.test(t) ? "platform-darwin" : /win/i.test(t) ? "platform-win32" : "platform-linux";
}
function _(e) {
	return g(e) === "platform-darwin";
}
function v(e, t) {
	return e ? _(t) ? e : e.replaceAll("⌘", "Ctrl+").replaceAll("⌃", "Ctrl+").replaceAll("⌥", "Alt+").replaceAll("⇧", "Shift+").replaceAll("⌫", "Del").replace(/\b(?:Command|Cmd)\+/g, "Ctrl+").replace(/\+\+/g, "+") : "";
}
// \0batpdf-sdk:react/jsx-runtime
var y = globalThis.__BATPDF_SDK__.jsxRuntime, b = y.jsx, x = y.jsxs, S = "ext.smart-eraser.panel", C = [
	{
		id: "email",
		label: "邮箱",
		regexSource: "[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\\.[A-Za-z]{2,}",
		flags: "g"
	},
	{
		id: "phone",
		label: "手机号",
		regexSource: "(?:\\+?86[-\\s]?)?1[3-9]\\d{9}|\\d{3}[-.\\s]\\d{3,4}[-.\\s]\\d{4}",
		flags: "g"
	},
	{
		id: "ip",
		label: "IP地址",
		regexSource: "\\b(?:\\d{1,3}\\.){3}\\d{1,3}\\b",
		flags: "g"
	},
	{
		id: "url",
		label: "网址",
		regexSource: "https?:\\/\\/[^\\s<>()]+",
		flags: "gi"
	}
];
function w(e) {
	return e.activeTabId || e.fingerprint || "default";
}
var T = class {
	listeners = /* @__PURE__ */ new Set();
	buckets = /* @__PURE__ */ new Map();
	activeDocKey = "default";
	state = {
		armedMode: "idle",
		preferredMode: "erase",
		matchPaperColor: !0,
		marks: [],
		undoStack: [],
		redoStack: [],
		searchQuery: "",
		searchHits: [],
		activeHitIndex: -1,
		searching: !1,
		searchExpanded: !0,
		busy: !1,
		error: null,
		statusMsg: null
	};
	subscribe(e) {
		return this.listeners.add(e), () => {
			this.listeners.delete(e);
		};
	}
	getSnapshot() {
		return this.state;
	}
	setState(e) {
		this.state = {
			...this.state,
			...e
		};
		for (let e of this.listeners) e();
	}
	initDocKey(e) {
		this.activeDocKey = e || "default";
	}
	syncDocKeyDuringApply(e) {
		let t = e || "default";
		t !== this.activeDocKey && (this.buckets.delete(this.activeDocKey), this.activeDocKey = t);
	}
	switchDocKey(e) {
		let t = e || "default";
		if (t === this.activeDocKey) return;
		this.state.marks.length > 0 || this.state.undoStack.length > 0 ? this.buckets.set(this.activeDocKey, {
			marks: this.state.marks,
			undoStack: this.state.undoStack,
			redoStack: this.state.redoStack
		}) : this.buckets.delete(this.activeDocKey), this.activeDocKey = t;
		let n = this.buckets.get(t);
		this.setState({
			armedMode: "idle",
			marks: n?.marks ?? [],
			undoStack: n?.undoStack ?? [],
			redoStack: n?.redoStack ?? [],
			searchHits: [],
			activeHitIndex: -1,
			error: null,
			statusMsg: null
		});
	}
	addMarks(e) {
		e.length !== 0 && this.setState({
			undoStack: [...this.state.undoStack, this.state.marks],
			redoStack: [],
			marks: [...this.state.marks, ...e],
			error: null,
			statusMsg: null
		});
	}
	removeMark(e) {
		let t = this.state.marks.filter((t) => t.id !== e);
		t.length !== this.state.marks.length && this.setState({
			undoStack: [...this.state.undoStack, this.state.marks],
			redoStack: [],
			marks: t
		});
	}
	clearMarks() {
		this.state.marks.length !== 0 && this.setState({
			undoStack: [...this.state.undoStack, this.state.marks],
			redoStack: [],
			marks: [],
			statusMsg: null
		});
	}
	undoLast() {
		let e = this.state.undoStack[this.state.undoStack.length - 1];
		e && this.setState({
			redoStack: [...this.state.redoStack, this.state.marks],
			undoStack: this.state.undoStack.slice(0, -1),
			marks: e
		});
	}
	redoLast() {
		let e = this.state.redoStack[this.state.redoStack.length - 1];
		e && this.setState({
			undoStack: [...this.state.undoStack, this.state.marks],
			redoStack: this.state.redoStack.slice(0, -1),
			marks: e
		});
	}
	finishApplyCurrentTab(e) {
		this.buckets.delete(this.activeDocKey), this.setState({
			armedMode: "idle",
			marks: [],
			undoStack: [],
			redoStack: [],
			searchHits: [],
			activeHitIndex: -1,
			busy: !1,
			error: null,
			statusMsg: `已永久应用${e}处内容清理，可按${v("Command+Z")}撤销`
		});
	}
	resetAll() {
		this.buckets.clear(), this.activeDocKey = "default", this.setState({
			armedMode: "idle",
			marks: [],
			undoStack: [],
			redoStack: [],
			searchQuery: "",
			searchHits: [],
			activeHitIndex: -1,
			searching: !1,
			busy: !1,
			error: null,
			statusMsg: null
		});
	}
};
function E(e) {
	if (e.length <= 1) return e;
	let t = [];
	for (let n of e) {
		let e = !1;
		for (let r of t) {
			let t = r[0], i = Math.max(t.height, n.height) * .65;
			if (Math.abs(t.y - n.y) <= i) {
				r.push(n), e = !0;
				break;
			}
		}
		e || t.push([n]);
	}
	return t.map((e) => {
		let t = 1, n = 1, r = 0, i = 0;
		for (let a of e) t = Math.min(t, a.x), n = Math.min(n, a.y), r = Math.max(r, a.x + a.width), i = Math.max(i, a.y + a.height);
		return {
			x: Math.max(0, t),
			y: Math.max(0, n),
			width: Math.max(.004, Math.min(1 - t, r - t)),
			height: Math.max(.008, Math.min(1 - n, i - n))
		};
	});
}
function D(e, t, n) {
	let r = e.filter((e) => e.charEnd > t && e.charStart < n);
	return r.length === 0 ? [] : E(r.map((e) => {
		let r = Math.max(1, e.str.length), i = Math.max(0, t - e.charStart), a = Math.min(r, n - e.charStart), o = e.x + i / r * e.width, s = Math.max(.006, e.width * ((a - i) / r));
		return {
			x: Math.max(0, Math.min(.995, o)),
			y: e.y,
			width: Math.min(1 - Math.max(0, o), s),
			height: e.height
		};
	}));
}
async function O(e, t) {
	let n = e.document.getPdfProxy();
	if (!n) return [];
	let r = t.query.trim();
	if (!r) return [];
	let i = e.document.getSnapshot().pageRotationDelta || 0, a = n.numPages, o = null;
	if (t.isRegex) o = new RegExp(r, t.regexFlags || "gi");
	else if (r.startsWith("/") && r.lastIndexOf("/") > 1) {
		let e = r.lastIndexOf("/"), t = r.slice(1, e), n = r.slice(e + 1) || "gi";
		o = new RegExp(t, n.includes("g") ? n : `${n}g`);
	}
	let s = r.toLowerCase(), c = [];
	for (let e = 1; e <= a; e++) {
		let t = await n.getPage(e), r = (((t.rotate || 0) + i) % 360 + 360) % 360, a = t.getViewport({
			scale: 1,
			rotation: r
		}), u = a.width || 1, d = a.height || 1, f = await t.getTextContent(), p = "", m = [];
		for (let e of f.items) {
			if (!("str" in e)) continue;
			let t = e.str;
			if (t.length > 0) {
				let n = l.transform(a.transform, e.transform), r = Math.abs(n[1]) > Math.abs(n[0]) * 1.4, i = Math.max(8, e.height || Math.hypot(n[2], n[3]) || Math.hypot(n[0], n[1]) || 12), o = Math.max(4, e.width || i * t.length * .5), s, c, f, h;
				r ? (s = (n[4] - i * .85) / u, c = Math.min(n[5], n[5] - o) / d, f = i * 1.15 / u, h = o / d) : (s = n[4] / u, c = (n[5] - i * .88) / d, f = o / u, h = i * 1.15 / d);
				let g = Math.max(0, Math.min(.995, s)), _ = Math.max(0, Math.min(.995, c)), v = Math.max(.005, Math.min(1 - g, f)), y = Math.max(.012, Math.min(1 - _, h)), b = p.length;
				p += t, m.push({
					str: t,
					charStart: b,
					charEnd: p.length,
					x: g,
					y: _,
					width: v,
					height: y
				});
			}
			if ("hasEOL" in e && e.hasEOL && p.length > 0) {
				let e = p[p.length - 1];
				e && !/\s/.test(e) && !/[\u4e00-\u9fff\u3000-\u303f\uff00-\uffef]/.test(e) && (p += " ");
			}
		}
		if (p) {
			if (o) {
				o.lastIndex = 0;
				let t, n = 0;
				for (; (t = o.exec(p)) !== null;) {
					if (!t[0]) {
						o.lastIndex++;
						continue;
					}
					let r = t.index, i = r + t[0].length, a = D(m, r, i);
					if (a.length > 0) {
						let t = Math.max(0, r - 24), o = Math.min(p.length, i + 42);
						c.push({
							id: `hit_${e}_${n++}_${r}`,
							pageNumber: e,
							rects: a,
							primaryRect: a[0],
							prefix: p.slice(t, r),
							matchText: p.slice(r, i),
							suffix: p.slice(i, o)
						});
					}
				}
			} else {
				let t = p.toLowerCase(), n = 0, r, i = 0;
				for (; (r = t.indexOf(s, n)) !== -1;) {
					let t = r + s.length, a = D(m, r, t);
					if (a.length > 0) {
						let n = Math.max(0, r - 24), o = Math.min(p.length, t + 42);
						c.push({
							id: `hit_${e}_${i++}_${r}`,
							pageNumber: e,
							rects: a,
							primaryRect: a[0],
							prefix: p.slice(n, r),
							matchText: p.slice(r, t),
							suffix: p.slice(t, o)
						});
					}
					n = Math.max(r + 1, t);
				}
			}
		}
	}
	return c;
}
async function k(e, t) {
	let n = t.getSnapshot();
	if (n.busy || n.marks.length === 0) return;
	let r = e.document.acquireHandle?.(), i = r ? e.document.getRawBytesFor?.(r) ?? e.document.getRawBytes() : e.document.getRawBytes();
	if (i) {
		if (!e.host.runPythonPdfTool || !e.host.isElectron) t.setState({ error: "永久擦除与隐藏需通过桌面端Python引擎彻底清理底层文本与图像，当前环境不可用。" });
		else {
			t.setState({
				busy: !0,
				error: null,
				statusMsg: null
			});
			try {
				let a = n.marks.map((e) => ({
					pageNumber: e.pageNumber,
					rect: e.rect,
					mode: e.mode,
					matchPaperColor: e.mode === "erase" && n.matchPaperColor
				})), o = await e.host.runPythonPdfTool({
					action: "apply-smart-erase",
					inputBytes: i,
					options: {
						items: a,
						matchPaperColor: n.matchPaperColor
					}
				});
				if (!o?.ok || !o?.outputBytes) {
					t.setState({
						busy: !1,
						error: o?.error || "永久擦除与隐藏应用失败"
					});
					return;
				}
				e.document.commitToHandle && r ? await e.document.commitToHandle(r, o.outputBytes, void 0, { label: "擦除与隐藏" }) : await e.document.replaceDocumentBytes(o.outputBytes), t.finishApplyCurrentTab(a.length);
			} catch (e) {
				t.setState({
					busy: !1,
					error: e instanceof Error ? e.message : "永久擦除与隐藏应用失败"
				});
			}
		}
	}
}
function A({ store: e, info: t }) {
	let n = m((t) => e.subscribe(t), () => e.getSnapshot()), r = f(null), [i, a] = p(null), o = n.marks.filter((e) => e.pageNumber === t.pageNumber), s = n.searchHits.filter((e) => e.pageNumber === t.pageNumber), l = n.activeHitIndex >= 0 ? n.searchHits[n.activeHitIndex] : null, u = n.armedMode !== "idle";
	if (!u && o.length === 0 && s.length === 0) return null;
	let d = (e) => {
		let t = e.currentTarget.getBoundingClientRect();
		return {
			x: Math.max(0, Math.min(1, (e.clientX - t.left) / Math.max(1, t.width))),
			y: Math.max(0, Math.min(1, (e.clientY - t.top) / Math.max(1, t.height)))
		};
	};
	return /* @__PURE__ */ x("div", {
		style: {
			position: "absolute",
			inset: 0,
			zIndex: u ? 9 : 6,
			pointerEvents: u ? "auto" : "none",
			cursor: u ? "crosshair" : "default",
			touchAction: u ? "none" : "auto"
		},
		onPointerDown: (e) => {
			if (!u || e.button !== 0) return;
			e.stopPropagation(), e.currentTarget.setPointerCapture(e.pointerId);
			let t = d(e);
			r.current = t, a({
				x: t.x,
				y: t.y,
				width: 0,
				height: 0
			});
		},
		onPointerMove: (e) => {
			let t = r.current;
			if (!t) return;
			let n = d(e);
			a({
				x: Math.min(t.x, n.x),
				y: Math.min(t.y, n.y),
				width: Math.abs(n.x - t.x),
				height: Math.abs(n.y - t.y)
			});
		},
		onPointerUp: () => {
			if (!r.current) return;
			let o = i;
			r.current = null, a(null), o && o.width >= .008 && o.height >= .006 && n.armedMode !== "idle" && e.addMarks([{
				id: `er_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
				pageNumber: t.pageNumber,
				rect: o,
				mode: n.armedMode,
				label: n.armedMode === "erase" ? "区域擦除" : "黑色隐藏"
			}]);
		},
		onPointerCancel: () => {
			r.current = null, a(null);
		},
		children: [
			s.map((e) => {
				let t = l?.id === e.id;
				return e.rects.map((n, r) => /* @__PURE__ */ b("div", { style: {
					position: "absolute",
					left: `${n.x * 100}%`,
					top: `${n.y * 100}%`,
					width: `${n.width * 100}%`,
					height: `${n.height * 100}%`,
					backgroundColor: t ? "rgba(250, 204, 21, 0.44)" : "rgba(250, 204, 21, 0.24)",
					border: t ? "1.5px solid #d97706" : "1px solid rgba(217, 119, 6, 0.45)",
					borderRadius: 2,
					pointerEvents: "none",
					boxSizing: "border-box"
				} }, `${e.id}_${r}`));
			}),
			o.map((t) => {
				let n = t.mode === "erase";
				return /* @__PURE__ */ b("div", {
					style: {
						position: "absolute",
						left: `${t.rect.x * 100}%`,
						top: `${t.rect.y * 100}%`,
						width: `${t.rect.width * 100}%`,
						height: `${t.rect.height * 100}%`,
						backgroundColor: n ? "rgba(255, 255, 255, 0.94)" : "rgba(17, 24, 39, 0.92)",
						border: n ? "1.5px dashed #0284c7" : "1.5px solid #111827",
						boxSizing: "border-box",
						pointerEvents: "auto",
						borderRadius: 2
					},
					onPointerDown: (e) => e.stopPropagation(),
					children: /* @__PURE__ */ b("button", {
						type: "button",
						title: "移除此标记",
						"aria-label": "移除此标记",
						onClick: (n) => {
							n.stopPropagation(), e.removeMark(t.id);
						},
						style: {
							position: "absolute",
							top: -9,
							right: -9,
							width: 18,
							height: 18,
							borderRadius: 999,
							border: "1px solid #ffffff",
							backgroundColor: n ? "#0284c7" : "#dc2626",
							color: "#ffffff",
							display: "inline-flex",
							alignItems: "center",
							justifyContent: "center",
							cursor: "pointer",
							padding: 0,
							fontSize: 11,
							lineHeight: 1
						},
						children: /* @__PURE__ */ b(c, { size: 10 })
					})
				}, t.id);
			}),
			i ? /* @__PURE__ */ b("div", { style: {
				position: "absolute",
				left: `${i.x * 100}%`,
				top: `${i.y * 100}%`,
				width: `${i.width * 100}%`,
				height: `${i.height * 100}%`,
				backgroundColor: n.armedMode === "erase" ? "rgba(255, 255, 255, 0.85)" : "rgba(17, 24, 39, 0.82)",
				border: n.armedMode === "erase" ? "1.5px dashed #0284c7" : "1.5px dashed #ffffff",
				boxSizing: "border-box",
				pointerEvents: "none"
			} }) : null
		]
	});
}
function j({ ctx: e, store: l }) {
	let u = m((t) => e.document.subscribe(t), () => e.document.getSnapshot()), p = m((e) => l.subscribe(e), () => l.getSnapshot()), h = f(null), g = d(() => {
		let e = /* @__PURE__ */ new Map();
		return p.searchHits.forEach((t, n) => {
			let r = e.get(t.pageNumber) ?? [];
			r.push({
				hit: t,
				index: n
			}), e.set(t.pageNumber, r);
		}), Array.from(e.entries()).sort((e, t) => e[0] - t[0]);
	}, [p.searchHits]), _ = (t) => {
		let n = p.searchHits[t];
		n && (l.setState({ activeHitIndex: t }), e.document.goToPage(n.pageNumber, n.primaryRect.y, {
			focusRatioY: n.primaryRect.y,
			matchHeightRatio: n.primaryRect.height,
			centerIfNeeded: !0
		}));
	}, v = async (t, n = !1, r = "gi") => {
		let i = (t ?? p.searchQuery).trim();
		if (!i) l.setState({
			searchHits: [],
			activeHitIndex: -1,
			searching: !1
		});
		else {
			l.setState({
				searching: !0,
				error: null,
				searchQuery: t ?? p.searchQuery
			});
			try {
				let t = await O(e, {
					query: i,
					isRegex: n,
					regexFlags: r
				});
				l.setState({
					searchHits: t,
					activeHitIndex: t.length > 0 ? 0 : -1,
					searching: !1
				}), t.length > 0 && e.document.goToPage(t[0].pageNumber, t[0].primaryRect.y, {
					focusRatioY: t[0].primaryRect.y,
					matchHeightRatio: t[0].primaryRect.height,
					centerIfNeeded: !0
				});
			} catch (e) {
				l.setState({
					searching: !1,
					error: e instanceof Error ? e.message : "检索文档文本失败"
				});
			}
		}
	}, y = (e, t) => {
		let n = e.rects.map((n, r) => ({
			id: `er_hit_${e.id}_${r}_${Date.now()}`,
			pageNumber: e.pageNumber,
			rect: n,
			mode: t,
			label: e.matchText.slice(0, 24)
		}));
		l.addMarks(n);
	}, S = (e) => {
		if (p.searchHits.length === 0) return;
		let t = Date.now(), n = [];
		for (let r of p.searchHits) r.rects.forEach((i, a) => {
			n.push({
				id: `er_all_${r.id}_${a}_${t}`,
				pageNumber: r.pageNumber,
				rect: i,
				mode: e,
				label: r.matchText.slice(0, 24)
			});
		});
		l.addMarks(n);
	};
	return u.isOpen ? /* @__PURE__ */ x("div", {
		style: {
			display: "flex",
			flexDirection: "column",
			height: "100%",
			padding: 12,
			gap: 12,
			boxSizing: "border-box",
			overflow: "hidden"
		},
		children: [/* @__PURE__ */ x("div", {
			style: {
				display: "flex",
				flexDirection: "column",
				gap: 8,
				flex: 1,
				minHeight: 0
			},
			children: [
				/* @__PURE__ */ x("div", {
					style: {
						display: "flex",
						alignItems: "center",
						justifyContent: "space-between",
						gap: 6
					},
					children: [
						/* @__PURE__ */ x("div", {
							style: {
								display: "inline-flex",
								alignItems: "center",
								gap: 4
							},
							children: [/* @__PURE__ */ b("button", {
								type: "button",
								className: "icon-btn-sm",
								disabled: p.searchHits.length === 0,
								title: "上一处匹配",
								onClick: () => {
									if (p.searchHits.length === 0) return;
									let e = p.activeHitIndex <= 0 ? p.searchHits.length - 1 : p.activeHitIndex - 1;
									_(e);
								},
								children: /* @__PURE__ */ b(n, { size: 14 })
							}), /* @__PURE__ */ b("button", {
								type: "button",
								className: "icon-btn-sm",
								disabled: p.searchHits.length === 0,
								title: "下一处匹配",
								onClick: () => {
									if (p.searchHits.length === 0) return;
									let e = p.activeHitIndex >= p.searchHits.length - 1 ? 0 : p.activeHitIndex + 1;
									_(e);
								},
								children: /* @__PURE__ */ b(r, { size: 14 })
							})]
						}),
						/* @__PURE__ */ b("span", {
							style: {
								fontSize: 12.5,
								fontWeight: 600,
								color: "var(--text-primary)"
							},
							children: p.searching ? "正在检索" : p.searchHits.length > 0 ? `已找到${p.searchHits.length}处` : "查找并标记"
						}),
						p.searchHits.length > 0 || p.searchQuery ? /* @__PURE__ */ b("button", {
							type: "button",
							className: "icon-btn-sm",
							title: "清空检索结果",
							onClick: () => l.setState({
								searchQuery: "",
								searchHits: [],
								activeHitIndex: -1
							}),
							children: /* @__PURE__ */ b(c, { size: 14 })
						}) : /* @__PURE__ */ b("span", { style: { width: 22 } })
					]
				}),
				p.searchExpanded ? /* @__PURE__ */ x("div", {
					style: {
						display: "flex",
						flexDirection: "column",
						gap: 6
					},
					children: [/* @__PURE__ */ x("div", {
						style: {
							display: "flex",
							gap: 6
						},
						children: [/* @__PURE__ */ b("input", {
							ref: h,
							type: "text",
							className: "tool-input",
							style: {
								minHeight: 30,
								fontSize: 12.5
							},
							placeholder: "输入关键词或 /正则/",
							value: p.searchQuery,
							onChange: (e) => l.setState({ searchQuery: e.target.value }),
							onKeyDown: (e) => {
								e.key === "Enter" && (e.preventDefault(), v());
							}
						}), /* @__PURE__ */ x("button", {
							type: "button",
							className: "hub-btn",
							style: {
								height: 30,
								padding: "0 10px",
								fontSize: 12
							},
							disabled: p.searching,
							onClick: () => void v(),
							children: [/* @__PURE__ */ b(o, { size: 13 }), /* @__PURE__ */ b("span", { children: "查找" })]
						})]
					}), /* @__PURE__ */ x("div", {
						style: {
							display: "flex",
							flexWrap: "wrap",
							gap: 5,
							alignItems: "center"
						},
						children: [/* @__PURE__ */ b("span", {
							style: {
								fontSize: 11.5,
								color: "var(--text-muted)"
							},
							children: "常见敏感项"
						}), C.map((e) => /* @__PURE__ */ b("button", {
							type: "button",
							className: "hub-btn",
							style: {
								height: 22,
								padding: "0 7px",
								fontSize: 11
							},
							disabled: p.searching,
							onClick: () => {
								let t = `/${e.regexSource}/${e.flags}`;
								v(t, !0, e.flags);
							},
							children: e.label
						}, e.id))]
					})]
				}) : null,
				p.searchHits.length > 0 ? /* @__PURE__ */ x("div", {
					style: {
						display: "flex",
						gap: 6
					},
					children: [/* @__PURE__ */ b("button", {
						type: "button",
						className: "hub-btn",
						style: {
							flex: 1,
							height: 28,
							fontSize: 12
						},
						onClick: () => S("erase"),
						children: "全部标记为擦除"
					}), /* @__PURE__ */ b("button", {
						type: "button",
						className: "hub-btn",
						style: {
							flex: 1,
							height: 28,
							fontSize: 12
						},
						onClick: () => S("blackout"),
						children: "全部标记为隐藏"
					})]
				}) : null,
				/* @__PURE__ */ b("div", {
					style: {
						flex: 1,
						minHeight: 80,
						overflowY: "auto",
						display: "flex",
						flexDirection: "column",
						gap: 8,
						paddingRight: 2
					},
					children: g.map(([e, t]) => /* @__PURE__ */ x("div", {
						style: {
							borderRadius: 8,
							border: "1px solid var(--border-subtle)",
							backgroundColor: "var(--bg-chrome)",
							overflow: "hidden"
						},
						children: [/* @__PURE__ */ x("div", {
							style: {
								display: "flex",
								alignItems: "center",
								justifyContent: "space-between",
								padding: "5px 10px",
								fontSize: 11.5,
								color: "var(--text-secondary)",
								borderBottom: "1px solid var(--border-subtle)"
							},
							children: [/* @__PURE__ */ x("span", { children: ["页面", e] }), /* @__PURE__ */ x("span", { children: [t.length, "个项目"] })]
						}), t.map(({ hit: e, index: t }) => /* @__PURE__ */ x("div", {
							style: {
								padding: "8px 10px",
								borderTop: "1px solid var(--border-subtle)",
								backgroundColor: t === p.activeHitIndex ? "var(--accent-tint)" : "var(--bg-surface)",
								cursor: "pointer",
								display: "flex",
								flexDirection: "column",
								gap: 6
							},
							onClick: () => _(t),
							children: [/* @__PURE__ */ x("div", {
								style: {
									fontSize: 12,
									lineHeight: 1.45,
									color: "var(--text-primary)",
									wordBreak: "break-word"
								},
								children: [
									/* @__PURE__ */ b("span", { children: e.prefix }),
									/* @__PURE__ */ b("mark", {
										style: {
											backgroundColor: "#fde047",
											color: "#111827",
											padding: "0 2px",
											borderRadius: 2,
											fontWeight: 600
										},
										children: e.matchText
									}),
									/* @__PURE__ */ b("span", { children: e.suffix })
								]
							}), /* @__PURE__ */ b("div", {
								style: {
									display: "flex",
									justifyContent: "flex-end",
									gap: 6
								},
								children: /* @__PURE__ */ b("button", {
									type: "button",
									className: "hub-btn",
									style: {
										height: 23,
										padding: "0 8px",
										fontSize: 11.5
									},
									onClick: (t) => {
										t.stopPropagation(), y(e, p.preferredMode);
									},
									children: "标记本处"
								})
							})]
						}, e.id))]
					}, e))
				})
			]
		}), /* @__PURE__ */ x("div", {
			style: {
				display: "flex",
				flexDirection: "column",
				gap: 8,
				borderTop: "1px solid var(--border-subtle)",
				paddingTop: 10
			},
			children: [
				/* @__PURE__ */ b("div", {
					style: {
						fontSize: 12.5,
						fontWeight: 600,
						color: "var(--text-primary)"
					},
					children: "隐藏工具"
				}),
				/* @__PURE__ */ x("button", {
					type: "button",
					className: `tool-option-card${p.armedMode === "erase" ? " is-selected" : ""}`,
					style: {
						display: "flex",
						alignItems: "flex-start",
						gap: 10,
						padding: "10px 12px",
						textAlign: "left",
						cursor: "pointer",
						border: p.armedMode === "erase" ? "1.5px solid #0284c7" : "1px solid var(--border-subtle)"
					},
					onClick: () => l.setState({
						armedMode: p.armedMode === "erase" ? "idle" : "erase",
						preferredMode: "erase"
					}),
					children: [/* @__PURE__ */ b(i, {
						size: 16,
						style: {
							marginTop: 2,
							flexShrink: 0
						}
					}), /* @__PURE__ */ x("div", {
						style: {
							display: "flex",
							flexDirection: "column",
							gap: 2
						},
						children: [/* @__PURE__ */ b("span", {
							style: {
								fontSize: 13,
								fontWeight: 600,
								color: "var(--text-primary)"
							},
							children: "擦除"
						}), /* @__PURE__ */ b("span", {
							style: {
								fontSize: 11.5,
								color: "var(--text-secondary)",
								lineHeight: 1.4
							},
							children: "使用空白区块移除选定内容，自动贴合纸张底色"
						})]
					})]
				}),
				/* @__PURE__ */ x("button", {
					type: "button",
					className: `tool-option-card${p.armedMode === "blackout" ? " is-selected" : ""}`,
					style: {
						display: "flex",
						alignItems: "flex-start",
						gap: 10,
						padding: "10px 12px",
						textAlign: "left",
						cursor: "pointer",
						border: p.armedMode === "blackout" ? "1.5px solid #0284c7" : "1px solid var(--border-subtle)"
					},
					onClick: () => l.setState({
						armedMode: p.armedMode === "blackout" ? "idle" : "blackout",
						preferredMode: "blackout"
					}),
					children: [/* @__PURE__ */ b(a, {
						size: 16,
						style: {
							marginTop: 2,
							flexShrink: 0
						}
					}), /* @__PURE__ */ x("div", {
						style: {
							display: "flex",
							flexDirection: "column",
							gap: 2
						},
						children: [/* @__PURE__ */ b("span", {
							style: {
								fontSize: 13,
								fontWeight: 600,
								color: "var(--text-primary)"
							},
							children: "隐藏"
						}), /* @__PURE__ */ b("span", {
							style: {
								fontSize: 11.5,
								color: "var(--text-secondary)",
								lineHeight: 1.4
							},
							children: "使用黑色区块替换选定敏感内容，彻底移除底层图文"
						})]
					})]
				}),
				/* @__PURE__ */ x("button", {
					type: "button",
					className: "hub-btn",
					style: {
						width: "100%",
						justifyContent: "center",
						height: 32
					},
					onClick: () => {
						l.setState({ searchExpanded: !0 }), requestAnimationFrame(() => h.current?.focus());
					},
					children: [/* @__PURE__ */ b(o, { size: 13 }), /* @__PURE__ */ b("span", { children: "查找并标记" })]
				}),
				/* @__PURE__ */ x("label", {
					className: "tool-checkbox-row",
					style: { fontSize: 12 },
					children: [/* @__PURE__ */ b("input", {
						type: "checkbox",
						checked: p.matchPaperColor,
						onChange: (e) => l.setState({ matchPaperColor: e.target.checked })
					}), /* @__PURE__ */ b("span", { children: "擦除时自动采样并贴合纸张底色" })]
				}),
				p.error ? /* @__PURE__ */ b("div", {
					className: "tool-error-banner",
					children: p.error
				}) : null,
				p.statusMsg ? /* @__PURE__ */ b("div", {
					className: "tool-success-banner",
					children: p.statusMsg
				}) : null,
				/* @__PURE__ */ x("div", {
					style: {
						display: "flex",
						alignItems: "center",
						justifyContent: "space-between",
						gap: 8,
						paddingTop: 4
					},
					children: [/* @__PURE__ */ x("span", {
						style: {
							fontSize: 12,
							color: "var(--text-secondary)"
						},
						children: [
							"待处理",
							p.marks.length,
							"处"
						]
					}), /* @__PURE__ */ x("div", {
						style: {
							display: "inline-flex",
							gap: 6
						},
						children: [p.marks.length > 0 ? /* @__PURE__ */ x("button", {
							type: "button",
							className: "hub-btn",
							style: {
								height: 30,
								padding: "0 9px",
								fontSize: 12
							},
							disabled: p.busy,
							onClick: () => l.clearMarks(),
							children: [/* @__PURE__ */ b(s, { size: 12 }), /* @__PURE__ */ b("span", { children: "清空标记" })]
						}) : null, /* @__PURE__ */ x("button", {
							type: "button",
							className: "hub-btn hub-btn-primary",
							style: {
								height: 30,
								padding: "0 12px",
								fontSize: 12.5
							},
							disabled: p.busy || p.marks.length === 0,
							onClick: () => void k(e, l),
							children: [/* @__PURE__ */ b(t, { size: 13 }), /* @__PURE__ */ b("span", { children: p.busy ? "正在应用" : "立即永久应用" })]
						})]
					})]
				})
			]
		})]
	}) : /* @__PURE__ */ b("div", {
		style: {
			padding: 16,
			fontSize: 13,
			color: "var(--text-muted)"
		},
		children: "请先打开一份PDF文档后再使用擦除与隐藏工具。"
	});
}
function M({ ctx: e, store: t }) {
	let n = m((t) => e.document.subscribe(t), () => e.document.getSnapshot()), r = m((t) => e.slots.subscribe(t), () => e.slots.isSidebarOpen()), a = m((t) => e.slots.subscribe(t), () => e.slots.getActiveSidebarPanelId()), o = m((e) => t.subscribe(e), () => t.getSnapshot());
	return n.isOpen ? /* @__PURE__ */ x("button", {
		type: "button",
		className: `toolbar-plugin-btn${r && a === S || o.armedMode !== "idle" ? " is-active" : ""}`,
		title: "打开擦除与查找隐藏面板",
		onClick: () => {
			r && a === S ? (e.slots.setSidebarOpen(!1), o.armedMode !== "idle" && t.setState({ armedMode: "idle" })) : (e.slots.setActiveSidebarPanel(S), e.slots.setSidebarOpen(!0));
		},
		children: [
			/* @__PURE__ */ b(i, { size: 15 }),
			/* @__PURE__ */ b("span", { children: "擦除隐藏" }),
			o.marks.length > 0 ? /* @__PURE__ */ b("span", {
				className: "toolbar-count tabular-nums",
				children: o.marks.length
			}) : null
		]
	}) : null;
}
function N({ ctx: e, store: t, selection: n, clearSelection: r }) {
	return /* @__PURE__ */ x("button", {
		type: "button",
		className: "selection-text-btn",
		title: "用空白区块擦除选中文字区域",
		onMouseDown: (e) => e.preventDefault(),
		onClick: () => {
			let i = Date.now(), a = n.rects.map((e, t) => ({
				id: `er_sel_${i}_${t}`,
				pageNumber: n.pageNumber,
				rect: e,
				mode: "erase",
				label: n.text.trim().slice(0, 20)
			}));
			t.addMarks(a), r(), e.slots.setActiveSidebarPanel(S), e.slots.setSidebarOpen(!0);
		},
		children: [/* @__PURE__ */ b(i, { size: 14 }), /* @__PURE__ */ b("span", { children: "擦除" })]
	});
}
var P = {
	name: "ext.smart-eraser",
	inject: [
		"document",
		"slots",
		"commands",
		"host"
	],
	apply(e) {
		let t = new T(), n = w(e.document.getSnapshot());
		t.initDocKey(n), e.commands.registerUndoHandler(e, {
			id: "ext.smart-eraser.undo",
			priority: 52,
			canUndo: () => t.getSnapshot().undoStack.length > 0,
			canRedo: () => t.getSnapshot().redoStack.length > 0,
			undo: () => (t.undoLast(), !0),
			redo: () => (t.redoLast(), !0)
		});
		let r = e.document.subscribe(() => {
			let r = w(e.document.getSnapshot());
			r !== n && (n = r, t.getSnapshot().busy ? t.syncDocKeyDuringApply(r) : t.switchDocKey(r));
		}), a = (e) => {
			if (e.key !== "Escape") return;
			let n = e.target;
			(!n || n.tagName !== "INPUT" && n.tagName !== "TEXTAREA") && t.getSnapshot().armedMode !== "idle" && t.setState({ armedMode: "idle" });
		};
		typeof window < "u" && window.addEventListener("keydown", a), e.effect(() => () => {
			r(), typeof window < "u" && window.removeEventListener("keydown", a), t.resetAll();
		}), e.slots.registerSidebarPanel(e, {
			id: S,
			pluginId: "ext.smart-eraser",
			order: 48,
			title: "擦除",
			icon: /* @__PURE__ */ b(i, { size: 15 }),
			render: () => /* @__PURE__ */ b(j, {
				ctx: e,
				store: t
			})
		}), e.slots.registerToolbarItem(e, {
			id: "ext.smart-eraser.btn",
			pluginId: "ext.smart-eraser",
			order: 48,
			label: "擦除隐藏",
			placement: "ribbon",
			render: () => /* @__PURE__ */ b(M, {
				ctx: e,
				store: t
			})
		}), e.slots.registerPageOverlay(e, {
			id: "ext.smart-eraser.overlay",
			pluginId: "ext.smart-eraser",
			order: 42,
			render: (e) => /* @__PURE__ */ b(A, {
				store: t,
				info: e
			})
		}), e.slots.registerSelectionAction(e, {
			id: "ext.smart-eraser.selection",
			pluginId: "ext.smart-eraser",
			order: 32,
			render: (n, r) => /* @__PURE__ */ b(N, {
				ctx: e,
				store: t,
				selection: n,
				clearSelection: r
			})
		});
		let o = e.slots.registerContextMenuItem;
		typeof o == "function" && (o.call(e.slots, e, {
			id: "ext.smart-eraser.ctx-erase-selection",
			pluginId: "ext.smart-eraser",
			group: "edit",
			order: 40,
			scopes: ["selection"],
			label: "擦除所选内容",
			visible: (e) => !!(e.selectionRects && e.selectionRects.length > 0),
			onSelect: (n) => {
				let r = n.selectionRects ?? [];
				if (r.length === 0) return;
				let i = Date.now();
				t.addMarks(r.map((e, t) => ({
					id: `er_ctx_${i}_${t}`,
					pageNumber: n.pageNumber,
					rect: e,
					mode: "erase",
					label: (n.selectedText || "").trim().slice(0, 20)
				}))), n.clearSelection?.(), e.slots.setActiveSidebarPanel(S), e.slots.setSidebarOpen(!0);
			}
		}), o.call(e.slots, e, {
			id: "ext.smart-eraser.ctx-blackout-selection",
			pluginId: "ext.smart-eraser",
			group: "edit",
			order: 41,
			scopes: ["selection"],
			label: "黑色隐藏所选内容",
			visible: (e) => !!(e.selectionRects && e.selectionRects.length > 0),
			onSelect: (n) => {
				let r = n.selectionRects ?? [];
				if (r.length === 0) return;
				let i = Date.now();
				t.addMarks(r.map((e, t) => ({
					id: `er_blk_${i}_${t}`,
					pageNumber: n.pageNumber,
					rect: e,
					mode: "blackout",
					label: (n.selectedText || "").trim().slice(0, 20)
				}))), n.clearSelection?.(), e.slots.setActiveSidebarPanel(S), e.slots.setSidebarOpen(!0);
			}
		}), o.call(e.slots, e, {
			id: "ext.smart-eraser.ctx-arm-eraser",
			pluginId: "ext.smart-eraser",
			group: "plugin",
			order: 43,
			scopes: ["page"],
			label: "开启区域橡皮擦",
			onSelect: () => {
				t.setState({
					armedMode: "erase",
					preferredMode: "erase"
				}), e.slots.setActiveSidebarPanel(S), e.slots.setSidebarOpen(!0);
			}
		}));
	}
}, F = P, I = {
	id: "ext.smart-eraser",
	name: "内容擦除与查找隐藏",
	version: "1.0.0",
	author: "官方扩展",
	category: "pdfexpert",
	defaultEnabled: !1,
	canDisable: !0,
	summary: "提供纸张底色智能擦除与永久黑色隐藏双模式，支持划词、框选与全书正则查找匹配后批量彻底清除底层图文。",
	capabilities: [
		"空白擦除自动采样并贴合纸张底色",
		"全文检索与邮箱手机IP网址一键查找标记",
		"彻底清除底层文字图像并支持Cmd/Ctrl+Z撤销"
	],
	inject: [
		"document",
		"slots",
		"commands",
		"host"
	],
	requirements: ["需要本机 Python 3.10+"],
	requiredDeps: ["python-pdf"],
	source: "marketplace",
	plugin: P
};
export { I as default, I as manifest, F as plugin };
