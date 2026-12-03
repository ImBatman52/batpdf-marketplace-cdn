// @batpdf-manifest {"id":"ext.page-resize","name":"页面尺寸重设与页码样式","version":"1.0.0","author":"官方扩展","category":"pdfexpert","summary":"支持将全部或指定PDF页面重设为标准纸张规格或自定义毫米尺寸，并可从任意页起设置数字或罗马逻辑页码。","capabilities":["全书或选定页重设标准纸张尺寸","支持等比缩放或居中留白保持原比例","缩略图右键快捷设置数字与罗马逻辑页码"],"inject":["document","slots","host","commands"],"requirements":["需要本机 Python 3.10+"],"requiredDeps":["python-pdf"]}
// \0batpdf-sdk:lucide-react
var e = globalThis.__BATPDF_SDK__.lucideReact, t = e.Hash, n = e.Maximize2, r = e.Scaling, i = globalThis.__BATPDF_SDK__.pdfLib, a = i.PDFArray, o = i.PDFDict, s = i.PDFDocument, c = i.PDFName, l = i.PDFNumber, u = i.PDFString, d = globalThis.__BATPDF_SDK__.React, f = d.useEffect, p = d.useState, m = d.useSyncExternalStore;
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
var y = globalThis.__BATPDF_SDK__.jsxRuntime, b = y.jsx, x = y.jsxs, S = "ext.page-resize", C = "ext.page-resize.modal", w = 72 / 25.4, T = {
	A4: {
		w: 210,
		h: 297,
		label: "A4 (210×297毫米)"
	},
	A3: {
		w: 297,
		h: 420,
		label: "A3 (297×420毫米)"
	},
	A5: {
		w: 148,
		h: 210,
		label: "A5 (148×210毫米)"
	},
	B5: {
		w: 176,
		h: 250,
		label: "B5 (176×250毫米)"
	},
	Letter: {
		w: 215.9,
		h: 279.4,
		label: "US Letter (216×279毫米)"
	},
	Legal: {
		w: 215.9,
		h: 355.6,
		label: "Legal (216×356毫米)"
	}
}, E = [
	{
		value: "D",
		title: "阿拉伯数字",
		sample: "1, 2, 3, 4"
	},
	{
		value: "r",
		title: "小写罗马数字",
		sample: "i, ii, iii, iv"
	},
	{
		value: "R",
		title: "大写罗马数字",
		sample: "I, II, III, IV"
	},
	{
		value: "A",
		title: "大写字母",
		sample: "A, B, C, D"
	},
	{
		value: "a",
		title: "小写字母",
		sample: "a, b, c, d"
	},
	{
		value: "none",
		title: "仅保留前缀或无编号",
		sample: "无数字序号"
	}
], D = class {
	listeners = /* @__PURE__ */ new Set();
	state = {
		nonce: 0,
		selectedPages: [],
		anchorPage: 1
	};
	subscribe(e) {
		return this.listeners.add(e), () => {
			this.listeners.delete(e);
		};
	}
	getSnapshot() {
		return this.state;
	}
	setContext(e, t) {
		this.state = {
			nonce: this.state.nonce + 1,
			selectedPages: [...e].sort((e, t) => e - t),
			anchorPage: t
		};
		for (let e of this.listeners) e();
	}
};
function O(e) {
	let t = Array.from(new Set(e)).sort((e, t) => e - t);
	if (t.length === 0) return "";
	let n = [], r = t[0], i = t[0];
	for (let e = 1; e < t.length; e++) t[e] === i + 1 || (n.push(r === i ? `${r}` : `${r}-${i}`), r = t[e]), i = t[e];
	return n.push(r === i ? `${r}` : `${r}-${i}`), n.join(", ");
}
function k(e, t) {
	let n = /* @__PURE__ */ new Set();
	for (let r of e.split(/[,，\s]+/)) {
		let e = r.trim();
		if (!e) continue;
		let i = e.match(/^(\d+)\s*[-~到至]\s*(\d+)$/);
		if (i) {
			let e = Math.max(1, Math.min(t, Number(i[1]))), r = Math.max(1, Math.min(t, Number(i[2])));
			for (let t = Math.min(e, r); t <= Math.max(e, r); t++) n.add(t);
		} else if (/^\d+$/.test(e)) {
			let r = Number(e);
			r >= 1 && r <= t && n.add(r);
		}
	}
	return Array.from(n).sort((e, t) => e - t);
}
function A(e, t) {
	if (e <= 0) return String(e);
	let n = [
		[1e3, "m"],
		[900, "cm"],
		[500, "d"],
		[400, "cd"],
		[100, "c"],
		[90, "xc"],
		[50, "l"],
		[40, "xl"],
		[10, "x"],
		[9, "ix"],
		[5, "v"],
		[4, "iv"],
		[1, "i"]
	], r = e, i = "";
	for (let [e, t] of n) for (; r >= e;) i += t, r -= e;
	return t ? i.toUpperCase() : i;
}
function j(e, t) {
	if (e <= 0) return String(e);
	let n = t ? 65 : 97, r = (e - 1) % 26, i = Math.floor((e - 1) / 26) + 1;
	return String.fromCharCode(n + r).repeat(i);
}
function M(e, t, n, r) {
	let i = Math.max(1, n) + r, a = "";
	return e === "D" ? a = String(i) : e === "r" ? a = A(i, !1) : e === "R" ? a = A(i, !0) : e === "A" ? a = j(i, !0) : e === "a" && (a = j(i, !1)), `${t}${a}` || "空白标签";
}
async function N(e, t) {
	let n = await s.load(e), r = await s.create(), i = n.getPageCount(), a = t.pages === "all" ? new Set(Array.from({ length: i }, (e, t) => t + 1)) : new Set(t.pages), o = t.preset === "Custom" ? Math.max(10, t.widthMm) : T[t.preset].w, c = t.preset === "Custom" ? Math.max(10, t.heightMm) : T[t.preset].h;
	for (let e = 0; e < i; e++) {
		let i = e + 1;
		if (!a.has(i)) {
			let [t] = await r.copyPages(n, [e]);
			r.addPage(t);
			continue;
		}
		let s = n.getPage(e), { width: l, height: u } = s.getSize(), d = Math.max(1, l), f = Math.max(1, u), p, m;
		t.orientation === "portrait" ? (p = Math.min(o, c), m = Math.max(o, c)) : t.orientation === "landscape" || d > f ? (p = Math.max(o, c), m = Math.min(o, c)) : (p = Math.min(o, c), m = Math.max(o, c));
		let h = p * w, g = m * w, _ = Math.min(Math.max(0, t.marginMm) * w, Math.max(0, Math.min(h, g) * .45)), v = Math.max(1, h - _ * 2), y = Math.max(1, g - _ * 2), b = r.addPage([h, g]), x = await r.embedPage(s), S = d, C = f;
		if (t.scaleContent) {
			let e = Math.min(v / d, y / f);
			S = d * e, C = f * e;
		}
		let T = _ + (v - S) / 2, E = _ + (y - C) / 2;
		b.drawPage(x, {
			x: T,
			y: E,
			width: S,
			height: C
		});
	}
	return await r.save();
}
async function P(e, t) {
	let n = await s.load(e), r = n.getPageCount(), i = Math.max(0, Math.min(r - 1, t.startPage - 1)), d = /* @__PURE__ */ new Map(), f = n.catalog.lookupMaybe(c.of("PageLabels"), o)?.lookupMaybe(c.of("Nums"), a);
	if (f) for (let e = 0; e + 1 < f.size(); e += 2) {
		let t = f.get(e), n = f.lookupMaybe(e + 1, o);
		if (!(t instanceof l) || !n) continue;
		let i = t.asNumber();
		if (i < 0 || i >= r) continue;
		let a = n.lookupMaybe(c.of("S"), c)?.asString().replace(/^\//, "") ?? "", s = n.lookupMaybe(c.of("P"), u)?.asString() ?? "", p = n.lookupMaybe(c.of("St"), l)?.asNumber() ?? 1;
		d.set(i, {
			startpage: i,
			style: a,
			prefix: s,
			firstpagenum: Math.max(1, p)
		});
	}
	i > 0 && !d.has(0) && d.set(0, {
		startpage: 0,
		style: "D",
		prefix: "",
		firstpagenum: 1
	}), d.set(i, {
		startpage: i,
		style: t.style === "none" ? "" : t.style,
		prefix: t.prefix,
		firstpagenum: Math.max(1, t.firstNumber)
	});
	let p = Array.from(d.values()).sort((e, t) => e.startpage - t.startpage), m = n.context.obj([]);
	for (let e of p) {
		m.push(l.of(e.startpage));
		let t = n.context.obj({});
		e.style && t.set(c.of("S"), c.of(e.style)), e.prefix && t.set(c.of("P"), u.of(e.prefix)), e.firstpagenum !== 1 && t.set(c.of("St"), l.of(e.firstpagenum)), m.push(t);
	}
	let h = n.context.obj({ Nums: m });
	return n.catalog.set(c.of("PageLabels"), h), await n.save();
}
async function F(e, t, n) {
	let r = e.document, i = await r.acquireHandle?.(), a = i ? await r.getRawBytesFor?.(i) ?? e.document.getRawBytes() : e.document.getRawBytes();
	if (!a) return {
		ok: !1,
		error: "未能获取当前PDF文档数据"
	};
	let o;
	if (e.host.isElectron && e.host.runPythonPdfTool) {
		let n = await e.host.runPythonPdfTool({
			action: "set-page-labels",
			inputBytes: a,
			options: t
		});
		if (n.ok && n.outputBytes) o = n.outputBytes;
		else if (n.error && !n.error.includes("Unknown action")) return {
			ok: !1,
			error: n.error
		};
	}
	return o ||= await P(a, t), r.commitToHandle && i ? await r.commitToHandle(i, o, void 0, { label: n }) : await e.document.replaceDocumentBytes(o), { ok: !0 };
}
function I({ ctx: e, contextStore: r, onClose: i }) {
	let a = m((t) => e.document.subscribe(t), () => e.document.getSnapshot()), o = m((e) => r.subscribe(e), () => r.getSnapshot()), [s, c] = p("all"), [l, u] = p("1"), [d, h] = p("A4"), [g, _] = p("210"), [y, S] = p("297"), [C, w] = p("auto"), [D, A] = p(!0), [j, P] = p("0"), [I, L] = p("1"), [R, z] = p("D"), [B, V] = p(""), [H, U] = p("1"), [W, G] = p(null), [K, q] = p(null), [J, Y] = p(null);
	if (f(() => {
		a.isOpen && (o.nonce > 0 && o.selectedPages.length > 0 ? (o.selectedPages.length >= a.pageCount ? c("all") : (c("selected"), u(O(o.selectedPages))), L(String(Math.max(1, Math.min(a.pageCount, o.anchorPage || o.selectedPages[0]))))) : (u(String(a.currentPage)), L(String(a.currentPage))));
	}, [
		o.nonce,
		o.selectedPages,
		o.anchorPage,
		a.isOpen,
		a.pageCount,
		a.currentPage
	]), !a.isOpen) return /* @__PURE__ */ b("p", {
		className: "sidebar-empty",
		children: "请先打开一个PDF文档后再调整页面大小或页码样式。"
	});
	let X = a.pageDimensions?.[a.currentPage - 1], Z = X ? `${Math.round(X.width / 72 * 25.4)}×${Math.round(X.height / 72 * 25.4)}毫米` : "未知尺寸", Q = (e) => {
		h(e), e !== "Custom" && (_(String(T[e].w)), S(String(T[e].h)));
	}, $ = async () => {
		if (W) return;
		let t = "all";
		if (s === "current") t = [a.currentPage];
		else if (s === "selected") {
			let e = k(l, a.pageCount);
			if (e.length === 0) {
				Y("请输入有效页码范围（如1-3或2, 5）。");
				return;
			}
			t = e;
		}
		let n = Math.max(10, Math.min(5e3, Number(g) || 210)), r = Math.max(10, Math.min(5e3, Number(y) || 297)), i = Math.max(0, Math.min(80, Number(j) || 0)), o = e.document, c = await o.acquireHandle?.(), u = c ? await o.getRawBytesFor?.(c) ?? e.document.getRawBytes() : e.document.getRawBytes();
		if (!u) Y("未能获取当前PDF原始字节数据。");
		else {
			G("resize"), Y(null), q(null);
			try {
				let s;
				if (e.host.isElectron && e.host.runPythonPdfTool) {
					let a = await e.host.runPythonPdfTool({
						action: "resize-pages",
						inputBytes: u,
						options: {
							pages: t,
							preset: d,
							widthMm: n,
							heightMm: r,
							orientation: C,
							scaleContent: D,
							marginMm: i
						}
					});
					if (a.ok && a.outputBytes) s = a.outputBytes;
					else if (a.error && !a.error.includes("Unknown action")) throw Error(a.error);
				}
				s ||= await N(u, {
					pages: t,
					preset: d,
					widthMm: n,
					heightMm: r,
					orientation: C,
					scaleContent: D,
					marginMm: i
				}), o.commitToHandle && c ? await o.commitToHandle(c, s, void 0, { label: "页面尺寸重设" }) : await e.document.replaceDocumentBytes(s);
				let l = t === "all" ? `全部${a.pageCount}页` : `${t.length}页`;
				q(`已重设${l}尺寸，可用${v("Command+Z", e.host.platform)}撤销。`);
			} catch (e) {
				Y(e instanceof Error ? e.message : "页面尺寸重设失败。");
			} finally {
				G(null);
			}
		}
	}, ee = async () => {
		if (W) return;
		let t = Math.max(1, Math.min(a.pageCount, Math.floor(Number(I) || 1))), n = Math.max(1, Math.floor(Number(H) || 1));
		G("labels"), Y(null), q(null);
		try {
			let r = await F(e, {
				startPage: t,
				style: R,
				prefix: B,
				firstNumber: n
			}, "设置逻辑页码样式");
			if (!r.ok) {
				Y(r.error || "设置逻辑页码失败。");
				return;
			}
			let i = [
				0,
				1,
				2
			].map((e) => M(R, B, n, e)).join("、");
			q(`已从第${t}页开始标记为 ${i}，可用${v("Command+Z", e.host.platform)}撤销。`);
		} catch (e) {
			Y(e instanceof Error ? e.message : "设置逻辑页码失败。");
		} finally {
			G(null);
		}
	}, te = Math.max(1, Math.min(a.pageCount, Math.floor(Number(I) || 1))), ne = Math.max(1, Math.floor(Number(H) || 1)), re = [
		0,
		1,
		2,
		3
	].map((e) => M(R, B, ne, e));
	return /* @__PURE__ */ x("div", {
		style: {
			display: "flex",
			flexDirection: "column",
			gap: 16
		},
		children: [
			/* @__PURE__ */ x("div", {
				style: {
					padding: 14,
					borderRadius: 10,
					backgroundColor: "var(--bg-chrome)",
					border: "1px solid var(--border-subtle)",
					display: "flex",
					flexDirection: "column",
					gap: 12
				},
				children: [
					/* @__PURE__ */ x("div", {
						style: {
							display: "flex",
							alignItems: "center",
							justifyContent: "space-between",
							gap: 8
						},
						children: [/* @__PURE__ */ x("div", {
							style: {
								display: "flex",
								alignItems: "center",
								gap: 8
							},
							children: [/* @__PURE__ */ b(n, {
								size: 15,
								color: "var(--accent)"
							}), /* @__PURE__ */ b("span", {
								style: {
									fontWeight: 600,
									fontSize: 13.5,
									color: "var(--text-primary)"
								},
								children: "页面重设大小"
							})]
						}), /* @__PURE__ */ x("span", {
							className: "form-hint tabular-nums",
							children: [
								"当前第",
								a.currentPage,
								"页约为 ",
								Z
							]
						})]
					}),
					/* @__PURE__ */ x("div", {
						style: {
							display: "flex",
							flexWrap: "wrap",
							gap: 6,
							alignItems: "center"
						},
						children: [
							/* @__PURE__ */ b("span", {
								className: "form-label",
								style: { minWidth: 68 },
								children: "适用页面"
							}),
							/* @__PURE__ */ x("button", {
								type: "button",
								className: s === "all" ? "btn-primary-sm" : "btn-secondary-sm",
								disabled: W !== null,
								onClick: () => c("all"),
								children: [
									"全部页面 (",
									a.pageCount,
									"页)"
								]
							}),
							/* @__PURE__ */ x("button", {
								type: "button",
								className: s === "current" ? "btn-primary-sm" : "btn-secondary-sm",
								disabled: W !== null,
								onClick: () => c("current"),
								children: [
									"仅第",
									a.currentPage,
									"页"
								]
							}),
							/* @__PURE__ */ b("button", {
								type: "button",
								className: s === "selected" ? "btn-primary-sm" : "btn-secondary-sm",
								disabled: W !== null,
								onClick: () => c("selected"),
								children: "指定页码"
							}),
							s === "selected" ? /* @__PURE__ */ b("input", {
								type: "text",
								className: "tool-input",
								style: {
									width: 160,
									height: 30,
									fontSize: 12.5
								},
								placeholder: "1-3, 5",
								value: l,
								onChange: (e) => u(e.target.value)
							}) : null
						]
					}),
					/* @__PURE__ */ x("div", {
						style: {
							display: "flex",
							flexWrap: "wrap",
							gap: 6,
							alignItems: "center"
						},
						children: [
							/* @__PURE__ */ b("span", {
								className: "form-label",
								style: { minWidth: 68 },
								children: "目标规格"
							}),
							Object.keys(T).map((e) => /* @__PURE__ */ b("button", {
								type: "button",
								className: d === e ? "btn-primary-sm" : "btn-secondary-sm",
								disabled: W !== null,
								onClick: () => Q(e),
								children: T[e].label
							}, e)),
							/* @__PURE__ */ b("button", {
								type: "button",
								className: d === "Custom" ? "btn-primary-sm" : "btn-secondary-sm",
								disabled: W !== null,
								onClick: () => Q("Custom"),
								children: "自定义毫米尺寸"
							})
						]
					}),
					d === "Custom" ? /* @__PURE__ */ x("div", {
						style: {
							display: "flex",
							flexWrap: "wrap",
							gap: 10,
							alignItems: "center"
						},
						children: [
							/* @__PURE__ */ b("span", {
								className: "form-label",
								style: { minWidth: 68 },
								children: "自定义尺寸"
							}),
							/* @__PURE__ */ x("label", {
								style: {
									display: "flex",
									alignItems: "center",
									gap: 6,
									fontSize: 12.5
								},
								children: [/* @__PURE__ */ b("span", { children: "宽(毫米)" }), /* @__PURE__ */ b("input", {
									type: "number",
									className: "tool-input",
									style: {
										width: 88,
										height: 30
									},
									min: 10,
									max: 5e3,
									step: .1,
									value: g,
									onChange: (e) => _(e.target.value)
								})]
							}),
							/* @__PURE__ */ x("label", {
								style: {
									display: "flex",
									alignItems: "center",
									gap: 6,
									fontSize: 12.5
								},
								children: [/* @__PURE__ */ b("span", { children: "高(毫米)" }), /* @__PURE__ */ b("input", {
									type: "number",
									className: "tool-input",
									style: {
										width: 88,
										height: 30
									},
									min: 10,
									max: 5e3,
									step: .1,
									value: y,
									onChange: (e) => S(e.target.value)
								})]
							})
						]
					}) : null,
					/* @__PURE__ */ x("div", {
						style: {
							display: "flex",
							flexWrap: "wrap",
							gap: 14,
							alignItems: "center"
						},
						children: [/* @__PURE__ */ x("div", {
							style: {
								display: "flex",
								alignItems: "center",
								gap: 6
							},
							children: [/* @__PURE__ */ b("span", {
								className: "form-label",
								style: { minWidth: 68 },
								children: "页面方向"
							}), [
								["auto", "自动匹配原页"],
								["portrait", "纵向"],
								["landscape", "横向"]
							].map(([e, t]) => /* @__PURE__ */ b("button", {
								type: "button",
								className: C === e ? "btn-primary-sm" : "btn-secondary-sm",
								disabled: W !== null,
								onClick: () => w(e),
								children: t
							}, e))]
						}), /* @__PURE__ */ x("label", {
							style: {
								display: "flex",
								alignItems: "center",
								gap: 6,
								fontSize: 12.5
							},
							children: [/* @__PURE__ */ b("span", { children: "内边距(毫米)" }), /* @__PURE__ */ b("input", {
								type: "number",
								className: "tool-input",
								style: {
									width: 72,
									height: 30
								},
								min: 0,
								max: 80,
								step: 1,
								value: j,
								onChange: (e) => P(e.target.value)
							})]
						})]
					}),
					/* @__PURE__ */ x("div", {
						style: {
							display: "flex",
							flexWrap: "wrap",
							gap: 8,
							alignItems: "center",
							justifyContent: "space-between"
						},
						children: [/* @__PURE__ */ x("div", {
							style: {
								display: "flex",
								flexWrap: "wrap",
								gap: 6,
								alignItems: "center"
							},
							children: [
								/* @__PURE__ */ b("span", {
									className: "form-label",
									style: { minWidth: 68 },
									children: "内容排版"
								}),
								/* @__PURE__ */ b("button", {
									type: "button",
									className: D ? "btn-primary-sm" : "btn-secondary-sm",
									disabled: W !== null,
									onClick: () => A(!0),
									children: "等比缩放页面内容"
								}),
								/* @__PURE__ */ b("button", {
									type: "button",
									className: D ? "btn-secondary-sm" : "btn-primary-sm",
									disabled: W !== null,
									onClick: () => A(!1),
									children: "居中留白保持原比例"
								})
							]
						}), /* @__PURE__ */ b("button", {
							type: "button",
							className: "btn-primary",
							style: {
								height: 32,
								padding: "0 14px",
								fontSize: 13
							},
							disabled: W !== null,
							onClick: () => void $(),
							children: W === "resize" ? "正在重设大小" : "应用页面重设"
						})]
					})
				]
			}),
			/* @__PURE__ */ x("div", {
				style: {
					padding: 14,
					borderRadius: 10,
					backgroundColor: "var(--bg-chrome)",
					border: "1px solid var(--border-subtle)",
					display: "flex",
					flexDirection: "column",
					gap: 12
				},
				children: [
					/* @__PURE__ */ x("div", {
						style: {
							display: "flex",
							alignItems: "center",
							justifyContent: "space-between",
							gap: 8
						},
						children: [/* @__PURE__ */ x("div", {
							style: {
								display: "flex",
								alignItems: "center",
								gap: 8
							},
							children: [/* @__PURE__ */ b(t, {
								size: 15,
								color: "var(--accent)"
							}), /* @__PURE__ */ b("span", {
								style: {
									fontWeight: 600,
									fontSize: 13.5,
									color: "var(--text-primary)"
								},
								children: "逻辑页码编排"
							})]
						}), /* @__PURE__ */ x("span", {
							className: "form-hint tabular-nums",
							children: [
								"第",
								te,
								"页起将显示为 ",
								re.join("、")
							]
						})]
					}),
					/* @__PURE__ */ x("div", {
						style: {
							display: "flex",
							flexWrap: "wrap",
							gap: 10,
							alignItems: "center"
						},
						children: [
							/* @__PURE__ */ x("label", {
								style: {
									display: "flex",
									alignItems: "center",
									gap: 6,
									fontSize: 12.5
								},
								children: [/* @__PURE__ */ b("span", { children: "起始物理页" }), /* @__PURE__ */ b("input", {
									type: "number",
									className: "tool-input",
									style: {
										width: 76,
										height: 30
									},
									min: 1,
									max: a.pageCount,
									value: I,
									onChange: (e) => L(e.target.value)
								})]
							}),
							/* @__PURE__ */ x("label", {
								style: {
									display: "flex",
									alignItems: "center",
									gap: 6,
									fontSize: 12.5
								},
								children: [/* @__PURE__ */ b("span", { children: "起始编号" }), /* @__PURE__ */ b("input", {
									type: "number",
									className: "tool-input",
									style: {
										width: 76,
										height: 30
									},
									min: 1,
									value: H,
									onChange: (e) => U(e.target.value)
								})]
							}),
							/* @__PURE__ */ x("label", {
								style: {
									display: "flex",
									alignItems: "center",
									gap: 6,
									fontSize: 12.5
								},
								children: [/* @__PURE__ */ b("span", { children: "自定义前缀" }), /* @__PURE__ */ b("input", {
									type: "text",
									className: "tool-input",
									style: {
										width: 120,
										height: 30
									},
									placeholder: "附录-",
									value: B,
									onChange: (e) => V(e.target.value)
								})]
							})
						]
					}),
					/* @__PURE__ */ x("div", {
						style: {
							display: "flex",
							flexWrap: "wrap",
							gap: 6,
							alignItems: "center",
							justifyContent: "space-between"
						},
						children: [/* @__PURE__ */ b("div", {
							style: {
								display: "flex",
								flexWrap: "wrap",
								gap: 6,
								alignItems: "center"
							},
							children: E.map((e) => /* @__PURE__ */ x("button", {
								type: "button",
								className: R === e.value ? "btn-primary-sm" : "btn-secondary-sm",
								disabled: W !== null,
								title: e.title,
								onClick: () => z(e.value),
								children: [
									e.title,
									" (",
									e.sample,
									")"
								]
							}, e.value))
						}), /* @__PURE__ */ b("button", {
							type: "button",
							className: "btn-secondary",
							style: {
								height: 32,
								padding: "0 14px",
								fontSize: 13
							},
							disabled: W !== null,
							onClick: () => void ee(),
							children: W === "labels" ? "正在写入页码" : "应用逻辑页码"
						})]
					})
				]
			}),
			J ? /* @__PURE__ */ b("p", {
				className: "form-error-text",
				children: J
			}) : null,
			K ? /* @__PURE__ */ b("p", {
				className: "form-hint",
				style: { color: "var(--success)" },
				children: K
			}) : null,
			/* @__PURE__ */ b("div", {
				style: {
					display: "flex",
					justifyContent: "flex-end"
				},
				children: /* @__PURE__ */ b("button", {
					type: "button",
					className: "btn-secondary-sm",
					onClick: i,
					children: "关闭"
				})
			})
		]
	});
}
function L({ ctx: e }) {
	let t = m((t) => e.slots.subscribe(t), () => e.slots.getActiveToolModalId()), n = m((t) => e.document.subscribe(t), () => e.document.getSnapshot()), i = t === C || t === `${S}:${C}`;
	return /* @__PURE__ */ x("button", {
		type: "button",
		className: `toolbar-plugin-btn${i ? " is-active" : ""}`,
		disabled: !n.isOpen,
		title: "调整PDF页面纸张规格与逻辑页码样式",
		onClick: () => e.slots.openToolModal(i ? null : C),
		children: [/* @__PURE__ */ b(r, { size: 15 }), /* @__PURE__ */ b("span", { children: "页面重设" })]
	});
}
var R = {
	name: S,
	inject: [
		"document",
		"slots",
		"host",
		"commands"
	],
	apply(e) {
		let t = new D();
		e.slots.registerToolbarItem(e, {
			id: "ext.page-resize.toolbar",
			pluginId: S,
			order: 43,
			placement: "ribbon",
			label: "页面重设",
			render: () => /* @__PURE__ */ b(L, { ctx: e })
		}), e.slots.registerToolModal(e, {
			id: C,
			pluginId: S,
			order: 21,
			title: "页面重设大小与逻辑页码",
			summary: "支持将全部或指定页面重设为A4、A3、B5、Letter等规格，并可从任意页起设置数字或罗马逻辑页码",
			requiresOpenDocument: !0,
			icon: /* @__PURE__ */ b(r, { size: 16 }),
			render: (n) => /* @__PURE__ */ b(I, {
				ctx: e,
				contextStore: t,
				onClose: n
			})
		});
		let n = e.slots.registerContextMenuItem;
		n?.(e, {
			id: "ext.page-resize.menu.resize",
			pluginId: S,
			group: "plugin",
			order: 15,
			scopes: ["thumbnail", "page"],
			label: "页面重设大小",
			onSelect: (n) => {
				t.setContext(Array.isArray(n.selectedPages) && n.selectedPages.length > 0 ? n.selectedPages : [n.pageNumber], n.pageNumber), e.slots.openToolModal(C);
			}
		}), n?.(e, {
			id: "ext.page-resize.menu.label-decimal",
			pluginId: S,
			group: "organize",
			order: 40,
			scopes: ["thumbnail"],
			label: "从此页开始标记为 1, 2, 3",
			onSelect: async (t) => {
				await F(e, {
					startPage: t.pageNumber,
					style: "D",
					prefix: "",
					firstNumber: 1
				}, "从此页开始标记为 1, 2, 3");
			}
		}), n?.(e, {
			id: "ext.page-resize.menu.label-roman",
			pluginId: S,
			group: "organize",
			order: 41,
			scopes: ["thumbnail"],
			label: "从此页开始标记为 i, ii, iii",
			onSelect: async (t) => {
				await F(e, {
					startPage: t.pageNumber,
					style: "r",
					prefix: "",
					firstNumber: 1
				}, "从此页开始标记为 i, ii, iii");
			}
		});
	}
}, z = R, B = {
	id: "ext.page-resize",
	name: "页面尺寸重设与页码样式",
	version: "1.0.0",
	author: "官方扩展",
	category: "pdfexpert",
	defaultEnabled: !1,
	canDisable: !0,
	summary: "支持将全部或指定PDF页面重设为标准纸张规格或自定义毫米尺寸，并可从任意页起设置数字或罗马逻辑页码。",
	capabilities: [
		"全书或选定页重设标准纸张尺寸",
		"支持等比缩放或居中留白保持原比例",
		"缩略图右键快捷设置数字与罗马逻辑页码"
	],
	inject: [
		"document",
		"slots",
		"host",
		"commands"
	],
	requirements: ["需要本机 Python 3.10+"],
	requiredDeps: ["python-pdf"],
	source: "marketplace",
	plugin: R
};
export { B as default, B as manifest, z as plugin };
