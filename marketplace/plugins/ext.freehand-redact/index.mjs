// @batpdf-manifest {"id":"ext.freehand-redact","name":"自由画笔与敏感涂黑","version":"1.1.0","author":"官方扩展","category":"pdfexpert","summary":"提供8色与调色盘自由画笔、宽幅荧光笔、矩形框、文本框与划词涂黑功能，支持Cmd/Ctrl+Z全局撤销并写入保存。","capabilities":["8色与调色盘画笔及矩形框","Cmd/Ctrl+Z全局撤销重做","划词与框选永久涂黑导出"],"inject":["document","slots","commands","host"],"requirements":["需要本机 Python 3.10+"],"requiredDeps":["python-pdf"]}
// \0batpdf-sdk:lucide-react
var e = globalThis.__BATPDF_SDK__.lucideReact, t = e.Check, n = e.Eraser, r = e.EyeOff, i = e.Highlighter, a = e.PenTool, o = e.RectangleHorizontal, s = e.Redo2, c = e.Square, l = e.Trash2, u = e.Type, d = e.Undo2, f = globalThis.__BATPDF_SDK__.pdfLib, p = f.LineCapStyle, m = f.PDFDocument, h = f.rgb, g = globalThis.__BATPDF_SDK__.React, _ = g.useEffect, v = g.useRef, y = g.useState, b = g.useSyncExternalStore, x = globalThis.__BATPDF_SDK__.utils.colorPalette.ColorPalettePicker, S = globalThis.__BATPDF_SDK__.jsxRuntime, C = S.Fragment, w = S.jsx, T = S.jsxs, E = [
	12,
	14,
	18,
	24
];
function D(e) {
	return e.activeTabId || e.fingerprint || "default";
}
function O(e) {
	return {
		strokes: e.strokes.map((e) => ({
			...e,
			points: e.points.map((e) => ({ ...e }))
		})),
		rects: e.rects.map((e) => ({
			...e,
			rect: { ...e.rect }
		})),
		texts: e.texts.map((e) => ({ ...e })),
		redactions: e.redactions.map((e) => ({
			...e,
			rect: { ...e.rect }
		}))
	};
}
var k = class {
	listeners = /* @__PURE__ */ new Set();
	draftsByDoc = /* @__PURE__ */ new Map();
	activeDocKey = "default";
	state = {
		mode: "idle",
		inkColor: "#DC2626",
		inkWidthPt: 2.4,
		highlightColor: "#F59E0B",
		rectColor: "#DC2626",
		textColor: "#111827",
		fontSizePt: 14,
		strokes: [],
		rects: [],
		texts: [],
		redactions: [],
		undoStack: [],
		redoStack: [],
		activeTextId: null,
		selectedItem: null,
		busy: !1,
		error: null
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
	captureUndoSnapshot() {
		let e = O(this.state);
		this.setState({
			undoStack: [...this.state.undoStack.slice(-39), e],
			redoStack: []
		});
	}
	addStroke(e) {
		let t = O(this.state);
		this.setState({
			strokes: [...this.state.strokes, e],
			undoStack: [...this.state.undoStack.slice(-39), t],
			redoStack: [],
			selectedItem: {
				kind: "ink",
				id: e.id
			},
			error: null
		});
	}
	addRect(e) {
		let t = O(this.state);
		this.setState({
			rects: [...this.state.rects, e],
			undoStack: [...this.state.undoStack.slice(-39), t],
			redoStack: [],
			selectedItem: {
				kind: "rect",
				id: e.id
			},
			error: null
		});
	}
	addText(e) {
		let t = O(this.state);
		this.setState({
			mode: "idle",
			texts: [...this.state.texts, e],
			undoStack: [...this.state.undoStack.slice(-39), t],
			redoStack: [],
			activeTextId: e.id,
			selectedItem: {
				kind: "text",
				id: e.id
			},
			error: null
		});
	}
	updateTextContent(e, t) {
		this.setState({ texts: this.state.texts.map((n) => n.id === e ? {
			...n,
			content: t
		} : n) });
	}
	updateTextStyle(e, t) {
		let n = O(this.state);
		this.setState({
			texts: this.state.texts.map((n) => n.id === e ? {
				...n,
				...t
			} : n),
			undoStack: [...this.state.undoStack.slice(-39), n],
			redoStack: []
		});
	}
	moveText(e, t, n) {
		this.setState({ texts: this.state.texts.map((r) => r.id === e ? {
			...r,
			x: t,
			y: n
		} : r) });
	}
	moveRect(e, t) {
		this.setState({ rects: this.state.rects.map((n) => n.id === e ? {
			...n,
			rect: t
		} : n) });
	}
	removeEmptyText(e) {
		let t = this.state.texts.find((t) => t.id === e);
		t && !t.content.trim() && this.setState({
			texts: this.state.texts.filter((t) => t.id !== e),
			undoStack: this.state.undoStack.slice(0, -1),
			activeTextId: this.state.activeTextId === e ? null : this.state.activeTextId,
			selectedItem: this.state.selectedItem?.kind === "text" && this.state.selectedItem.id === e ? null : this.state.selectedItem
		});
	}
	removeText(e) {
		if (!this.state.texts.some((t) => t.id === e)) return;
		let t = O(this.state);
		this.setState({
			texts: this.state.texts.filter((t) => t.id !== e),
			undoStack: [...this.state.undoStack.slice(-39), t],
			redoStack: [],
			activeTextId: this.state.activeTextId === e ? null : this.state.activeTextId,
			selectedItem: this.state.selectedItem?.kind === "text" && this.state.selectedItem.id === e ? null : this.state.selectedItem
		});
	}
	removeRect(e) {
		if (!this.state.rects.some((t) => t.id === e)) return;
		let t = O(this.state);
		this.setState({
			rects: this.state.rects.filter((t) => t.id !== e),
			undoStack: [...this.state.undoStack.slice(-39), t],
			redoStack: [],
			selectedItem: this.state.selectedItem?.kind === "rect" && this.state.selectedItem.id === e ? null : this.state.selectedItem
		});
	}
	removeStroke(e) {
		if (!this.state.strokes.some((t) => t.id === e)) return;
		let t = O(this.state);
		this.setState({
			strokes: this.state.strokes.filter((t) => t.id !== e),
			undoStack: [...this.state.undoStack.slice(-39), t],
			redoStack: [],
			selectedItem: this.state.selectedItem?.kind === "ink" && this.state.selectedItem.id === e ? null : this.state.selectedItem
		});
	}
	addRedactions(e) {
		if (e.length === 0) return;
		let t = O(this.state);
		this.setState({
			redactions: [...this.state.redactions, ...e],
			undoStack: [...this.state.undoStack.slice(-39), t],
			redoStack: [],
			selectedItem: {
				kind: "redact",
				id: e[e.length - 1].id
			},
			error: null
		});
	}
	removeRedaction(e) {
		if (!this.state.redactions.some((t) => t.id === e)) return;
		let t = O(this.state);
		this.setState({
			redactions: this.state.redactions.filter((t) => t.id !== e),
			undoStack: [...this.state.undoStack.slice(-39), t],
			redoStack: [],
			selectedItem: this.state.selectedItem?.kind === "redact" && this.state.selectedItem.id === e ? null : this.state.selectedItem
		});
	}
	deleteSelectedItem() {
		let e = this.state.selectedItem;
		return e ? (e.kind === "text" ? this.removeText(e.id) : e.kind === "rect" ? this.removeRect(e.id) : e.kind === "ink" ? this.removeStroke(e.id) : e.kind === "redact" && this.removeRedaction(e.id), !0) : !1;
	}
	undoLast() {
		let e = this.state.undoStack[this.state.undoStack.length - 1];
		if (!e) return;
		let t = O(this.state);
		this.setState({
			...O(e),
			undoStack: this.state.undoStack.slice(0, -1),
			redoStack: [...this.state.redoStack, t],
			activeTextId: null,
			selectedItem: null
		});
	}
	redoLast() {
		let e = this.state.redoStack[this.state.redoStack.length - 1];
		if (!e) return;
		let t = O(this.state);
		this.setState({
			...O(e),
			undoStack: [...this.state.undoStack, t],
			redoStack: this.state.redoStack.slice(0, -1),
			activeTextId: null,
			selectedItem: null
		});
	}
	clearDrafts() {
		this.draftsByDoc.delete(this.activeDocKey), this.setState({
			strokes: [],
			rects: [],
			texts: [],
			redactions: [],
			undoStack: [],
			redoStack: [],
			activeTextId: null,
			selectedItem: null,
			error: null
		});
	}
	finishBakeCurrentTab() {
		this.draftsByDoc.delete(this.activeDocKey), this.setState({
			mode: "idle",
			strokes: [],
			rects: [],
			texts: [],
			redactions: [],
			undoStack: [],
			redoStack: [],
			activeTextId: null,
			selectedItem: null,
			busy: !1,
			error: null
		});
	}
	initDocKey(e) {
		this.activeDocKey = e || "default";
	}
	syncDocKeyDuringBake(e) {
		let t = e || "default";
		t !== this.activeDocKey && (this.draftsByDoc.delete(this.activeDocKey), this.activeDocKey = t);
	}
	switchDocKey(e) {
		let t = e || "default";
		if (t === this.activeDocKey) return;
		this.state.strokes.length > 0 || this.state.rects.length > 0 || this.state.texts.length > 0 || this.state.redactions.length > 0 || this.state.undoStack.length > 0 || this.state.redoStack.length > 0 ? this.draftsByDoc.set(this.activeDocKey, {
			strokes: this.state.strokes,
			rects: this.state.rects,
			texts: this.state.texts,
			redactions: this.state.redactions,
			undoStack: this.state.undoStack,
			redoStack: this.state.redoStack
		}) : this.draftsByDoc.delete(this.activeDocKey), this.activeDocKey = t;
		let n = this.draftsByDoc.get(t);
		this.setState({
			mode: "idle",
			activeTextId: null,
			selectedItem: null,
			error: null,
			strokes: n?.strokes ?? [],
			rects: n?.rects ?? [],
			texts: n?.texts ?? [],
			redactions: n?.redactions ?? [],
			undoStack: n?.undoStack ?? [],
			redoStack: n?.redoStack ?? []
		});
	}
	resetAll() {
		this.draftsByDoc.clear(), this.activeDocKey = "default", this.setState({
			mode: "idle",
			strokes: [],
			rects: [],
			texts: [],
			redactions: [],
			undoStack: [],
			redoStack: [],
			activeTextId: null,
			selectedItem: null,
			busy: !1,
			error: null
		});
	}
};
function A(e) {
	let t = e.replace("#", ""), n = Number.parseInt(t, 16);
	return h((n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255);
}
function j(e, t, n) {
	let r = t.split("\n"), i = [];
	for (let t of r) {
		if (!t) {
			i.push("");
			continue;
		}
		let r = "";
		for (let a of t) {
			let t = r + a;
			r && e.measureText(t).width > n ? (i.push(r), r = a) : r = t;
		}
		r && i.push(r);
	}
	return i.length > 0 ? i : [""];
}
async function M(e, t, n, r) {
	if (!e.trim()) return null;
	let i = `${t}px -apple-system, BlinkMacSystemFont, "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", sans-serif`, a = document.createElement("canvas").getContext("2d");
	if (!a) return null;
	a.font = i;
	let o = Math.max(80, r), s = j(a, e.replace(/\s+$/g, ""), o), c = t * 1.38, l = 0;
	for (let e of s) {
		let t = a.measureText(e).width;
		t > l && (l = t);
	}
	let u = Math.max(16, Math.min(o, l) + 6), d = Math.max(c, s.length * c) + 6, f = document.createElement("canvas");
	f.width = Math.ceil(u * 3), f.height = Math.ceil(d * 3);
	let p = f.getContext("2d");
	return p ? (p.scale(3, 3), p.font = i, p.fillStyle = n, p.textBaseline = "top", s.forEach((e, t) => {
		p.fillText(e, 3, 3 + t * c);
	}), {
		pngBytes: await new Promise((e, t) => {
			f.toBlob((n) => {
				n ? n.arrayBuffer().then((t) => e(new Uint8Array(t))) : t(/* @__PURE__ */ Error("文本光栅化失败"));
			}, "image/png");
		}),
		widthPt: u,
		heightPt: d
	}) : null;
}
async function N(e, t, n) {
	if (e.points.length === 0) return null;
	let r = 1, i = 1, a = 0, o = 0;
	for (let t of e.points) t.x < r && (r = t.x), t.x > a && (a = t.x), t.y < i && (i = t.y), t.y > o && (o = t.y);
	let s = e.widthPt, c = Math.max(0, r * t - s), l = Math.max(0, i * n - s), u = Math.min(t, a * t + s), d = Math.min(n, o * n + s), f = Math.max(4, u - c), p = Math.max(4, d - l), m = document.createElement("canvas");
	m.width = Math.ceil(f * 2), m.height = Math.ceil(p * 2);
	let h = m.getContext("2d");
	if (!h) return null;
	if (h.scale(2, 2), h.strokeStyle = e.color, h.fillStyle = e.color, h.lineWidth = e.widthPt, h.lineCap = "round", h.lineJoin = "round", e.points.length === 1) {
		let r = e.points[0];
		h.beginPath(), h.arc(r.x * t - c, r.y * n - l, e.widthPt / 2, 0, Math.PI * 2), h.fill();
	} else h.beginPath(), e.points.forEach((e, r) => {
		let i = e.x * t - c, a = e.y * n - l;
		r === 0 ? h.moveTo(i, a) : h.lineTo(i, a);
	}), h.stroke();
	return {
		pngBytes: await new Promise((e, t) => {
			m.toBlob((n) => {
				n ? n.arrayBuffer().then((t) => e(new Uint8Array(t))) : t(/* @__PURE__ */ Error("荧光笔光栅化失败"));
			}, "image/png");
		}),
		x: c,
		y: n - d,
		width: f,
		height: p
	};
}
async function P(e, t) {
	let n = t.getSnapshot(), r = n.texts.filter((e) => e.content.trim().length > 0), i = n.strokes.length > 0 || n.rects.length > 0, a = i || r.length > 0, o = n.redactions.length > 0;
	if (!a && !o || n.busy) return;
	let s = e.document.acquireHandle?.(), c = s ? e.document.getRawBytesFor?.(s) ?? e.document.getRawBytes() : e.document.getRawBytes();
	if (!c) {
		t.setState({ error: "未能获取当前PDF原始数据。" });
		return;
	}
	let l = e.host ?? e.root?.host, u = !!(l?.applyPdfContentEdits && l.isElectron);
	t.setState({
		busy: !0,
		error: null,
		activeTextId: null,
		selectedItem: null
	});
	try {
		let a = c, d = /* @__PURE__ */ new Map();
		if (i || r.length > 0 && !u) {
			let e = await m.load(c), t = e.getPages();
			t.forEach((e, t) => {
				d.set(t + 1, e.getSize().height);
			});
			for (let r of n.strokes) {
				let n = t[r.pageNumber - 1];
				if (!n || r.points.length === 0) continue;
				let { width: i, height: a } = n.getSize();
				if (r.isHighlighter) {
					let t = await N(r, i, a);
					if (!t) continue;
					let o = await e.embedPng(t.pngBytes);
					n.drawImage(o, {
						x: t.x,
						y: t.y,
						width: t.width,
						height: t.height,
						opacity: r.opacity
					});
					continue;
				}
				let o = A(r.color);
				if (r.points.length === 1) {
					let e = r.points[0];
					n.drawCircle({
						x: e.x * i,
						y: a - e.y * a,
						size: r.widthPt * .5,
						color: o
					});
				} else for (let e = 1; e < r.points.length; e++) {
					let t = r.points[e - 1], s = r.points[e];
					n.drawLine({
						start: {
							x: t.x * i,
							y: a - t.y * a
						},
						end: {
							x: s.x * i,
							y: a - s.y * a
						},
						thickness: r.widthPt,
						color: o,
						lineCap: p.Round
					});
				}
			}
			for (let e of n.rects) {
				let n = t[e.pageNumber - 1];
				if (!n) continue;
				let { width: r, height: i } = n.getSize();
				n.drawRectangle({
					x: e.rect.x * r,
					y: i - (e.rect.y + e.rect.height) * i,
					width: e.rect.width * r,
					height: e.rect.height * i,
					borderColor: A(e.color),
					borderWidth: e.borderWidthPt
				});
			}
			if (!u) for (let n of r) {
				let r = t[n.pageNumber - 1];
				if (!r) continue;
				let { width: i, height: a } = r.getSize(), o = Math.max(80, (1 - n.x - .02) * i), s = await M(n.content, n.fontSizePt, n.color, Math.min(i * n.widthNorm, o));
				if (!s) continue;
				let c = await e.embedPng(s.pngBytes), l = n.x * i, u = a - n.y * a - s.heightPt;
				r.drawImage(c, {
					x: Math.max(0, l),
					y: Math.max(0, u),
					width: s.widthPt,
					height: s.heightPt
				});
			}
			a = new Uint8Array(await e.save());
		}
		if (r.length > 0 && u && l?.applyPdfContentEdits) {
			let t = e.document.getSnapshot().pageDimensions || [], n = r.map((e) => {
				let n = d.get(e.pageNumber) || t[e.pageNumber - 1]?.height || 841.89, r = Math.max(1, e.content.split("\n").length + Math.floor(e.content.length / 18)), i = Math.max(e.fontSizePt * 1.8, r * e.fontSizePt * 1.5 + 10);
				return {
					pageNumber: e.pageNumber,
					kind: "add",
					targetRect: {
						x: Math.max(0, Math.min(.95, e.x)),
						y: Math.max(0, Math.min(.95, e.y)),
						width: Math.max(.08, Math.min(e.widthNorm, .98 - e.x)),
						height: Math.max(.05, Math.min(.98 - e.y, i / Math.max(100, n)))
					},
					text: e.content,
					fontFamily: "sans",
					fontSizePt: e.fontSizePt,
					bold: !1,
					italic: !1,
					underline: !1,
					align: "left",
					colorHex: e.color,
					bgHex: null
				};
			}), i = await l.applyPdfContentEdits({
				inputBytes: a,
				textChanges: n,
				regionRedactions: []
			});
			if (!i.ok || !i.outputBytes) throw Error(i.error || "写入文本框文字到PDF失败。");
			a = i.outputBytes;
		}
		if (o) {
			if (!l?.runPythonPdfTool || !l.isElectron) throw Error("永久涂黑脱敏必须通过桌面端Python引擎彻底清除底层文字与像素，当前环境不可用，已中止操作以防假脱敏泄密。");
			let e = await l.runPythonPdfTool({
				action: "apply-redactions",
				inputBytes: a,
				options: { redactions: n.redactions.map((e) => ({
					pageNumber: e.pageNumber,
					rect: e.rect,
					fillHex: "#000000"
				})) }
			});
			if (!e.ok || !e.outputBytes) throw Error(e.error || "永久涂黑脱敏执行失败，底层文本可能未被清除，已中止保存。");
			a = e.outputBytes;
		}
		e.document.commitToHandle && s ? await e.document.commitToHandle(s, a, void 0, { label: o ? "永久涂黑脱敏" : "固化手绘批注" }) : await e.document.replaceDocumentBytes(a), t.finishBakeCurrentTab();
	} catch (e) {
		t.setState({
			busy: !1,
			error: e instanceof Error ? e.message : "固化批注与脱敏区域失败。"
		});
	}
}
function F({ item: e, scaledFontPx: t, store: n }) {
	let r = v(null), i = v(Date.now());
	return _(() => {
		i.current = Date.now();
		let e = requestAnimationFrame(() => {
			let e = r.current;
			if (e) {
				e.focus();
				let t = e.value.length;
				e.setSelectionRange(t, t);
			}
		});
		return () => cancelAnimationFrame(e);
	}, []), /* @__PURE__ */ T("div", {
		"data-annotate-interactive": "true",
		style: {
			display: "flex",
			alignItems: "flex-start",
			gap: 4
		},
		onPointerDown: (e) => e.stopPropagation(),
		onClick: (e) => e.stopPropagation(),
		children: [/* @__PURE__ */ w("textarea", {
			ref: r,
			rows: 2,
			placeholder: "输入文本内容",
			value: e.content,
			onChange: (t) => n.updateTextContent(e.id, t.target.value),
			onBlur: () => {
				Date.now() - i.current < 180 ? requestAnimationFrame(() => r.current?.focus()) : e.content.trim() ? n.getSnapshot().activeTextId === e.id && n.setState({ activeTextId: null }) : n.removeEmptyText(e.id);
			},
			onKeyDown: (t) => {
				(t.key === "Escape" || (t.metaKey || t.ctrlKey) && t.key === "Enter") && (t.stopPropagation(), e.content.trim() ? n.setState({ activeTextId: null }) : n.removeEmptyText(e.id));
			},
			style: {
				minWidth: 150,
				padding: "4px 6px",
				fontSize: t,
				lineHeight: 1.38,
				color: e.color,
				backgroundColor: "rgba(255, 255, 255, 0.94)",
				border: "1.5px solid var(--accent)",
				borderRadius: 4,
				outline: "none",
				resize: "both"
			}
		}), /* @__PURE__ */ w("button", {
			type: "button",
			title: "删除文本框",
			onMouseDown: (e) => e.preventDefault(),
			onClick: () => n.removeText(e.id),
			style: {
				width: 22,
				height: 22,
				borderRadius: 4,
				border: "1px solid var(--border-strong)",
				backgroundColor: "var(--bg-surface)",
				color: "var(--danger)",
				display: "inline-flex",
				alignItems: "center",
				justifyContent: "center",
				cursor: "pointer"
			},
			children: /* @__PURE__ */ w(l, { size: 12 })
		})]
	});
}
function I({ store: e, info: t }) {
	let n = b((t) => e.subscribe(t), () => e.getSnapshot()), [r, i] = y(null), [a, o] = y(null), s = v(null), c = v([]), u = v(null), d = n.strokes.filter((e) => e.pageNumber === t.pageNumber), f = n.rects.filter((e) => e.pageNumber === t.pageNumber), p = n.texts.filter((e) => e.pageNumber === t.pageNumber), m = n.redactions.filter((e) => e.pageNumber === t.pageNumber), h = n.mode !== "idle";
	if (!h && d.length === 0 && f.length === 0 && p.length === 0 && m.length === 0) return null;
	let g = (e) => {
		let t = e.currentTarget.getBoundingClientRect();
		return {
			x: Math.max(0, Math.min(1, (e.clientX - t.left) / t.width)),
			y: Math.max(0, Math.min(1, (e.clientY - t.top) / t.height))
		};
	}, _ = (t, n, r) => {
		if (t.button !== 0 || h) return;
		t.preventDefault(), t.stopPropagation(), e.setState({ selectedItem: {
			kind: n,
			id: r.id
		} });
		let i = u.current;
		if (!i) return;
		let a = i.getBoundingClientRect();
		if (a.width <= 0 || a.height <= 0) return;
		let o = t.clientX, s = t.clientY, c = n === "text" ? r.x : r.rect.x, l = n === "text" ? r.y : r.rect.y, d = !1, f = (t) => {
			let i = t.clientX - o, u = t.clientY - s;
			if (!d && Math.hypot(i, u) < 3) return;
			d || (d = !0, e.captureUndoSnapshot());
			let f = i / a.width, p = u / a.height;
			if (n === "text") e.moveText(r.id, Math.max(0, Math.min(.92, c + f)), Math.max(0, Math.min(.95, l + p)));
			else {
				let t = r;
				e.moveRect(r.id, {
					...t.rect,
					x: Math.max(0, Math.min(1 - t.rect.width, c + f)),
					y: Math.max(0, Math.min(1 - t.rect.height, l + p))
				});
			}
		}, p = () => {
			window.removeEventListener("pointermove", f), window.removeEventListener("pointerup", p), window.removeEventListener("pointercancel", p);
		};
		window.addEventListener("pointermove", f), window.addEventListener("pointerup", p), window.addEventListener("pointercancel", p);
	}, S = (r) => {
		if (r.button === 0) {
			if (n.mode === "ink" || n.mode === "highlight-pen") {
				r.stopPropagation(), r.currentTarget.setPointerCapture(r.pointerId);
				let e = g(r);
				c.current = [e], i([e]);
			} else if (n.mode === "redact" || n.mode === "rect") {
				r.stopPropagation(), r.currentTarget.setPointerCapture(r.pointerId);
				let e = g(r);
				s.current = e, o({
					x: e.x,
					y: e.y,
					width: 0,
					height: 0
				});
			} else if (n.mode === "text") {
				r.preventDefault(), r.stopPropagation();
				let i = g(r), a = `txt_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
				e.addText({
					id: a,
					pageNumber: t.pageNumber,
					x: Math.min(.84, i.x),
					y: Math.min(.92, i.y),
					widthNorm: Math.max(.24, Math.min(.45, .96 - i.x)),
					content: "",
					fontSizePt: n.fontSizePt,
					color: n.textColor
				});
			}
		}
	}, C = (e) => {
		if ((n.mode === "ink" || n.mode === "highlight-pen") && c.current.length > 0) {
			let t = g(e), n = c.current[c.current.length - 1];
			if (Math.hypot(t.x - n.x, t.y - n.y) < .002) return;
			let r = [...c.current, t];
			c.current = r, i(r);
		} else if ((n.mode === "redact" || n.mode === "rect") && s.current) {
			let t = g(e), n = s.current;
			o({
				x: Math.min(n.x, t.x),
				y: Math.min(n.y, t.y),
				width: Math.abs(t.x - n.x),
				height: Math.abs(t.y - n.y)
			});
		}
	}, D = () => {
		if ((n.mode === "ink" || n.mode === "highlight-pen") && c.current.length > 0) {
			let r = c.current;
			c.current = [], i(null);
			let a = n.mode === "highlight-pen";
			e.addStroke({
				id: `ink_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
				pageNumber: t.pageNumber,
				color: a ? n.highlightColor : n.inkColor,
				widthPt: a ? 14 : n.inkWidthPt,
				opacity: a ? .36 : 1,
				isHighlighter: a,
				points: r
			});
		} else if ((n.mode === "redact" || n.mode === "rect") && s.current) {
			let r = a;
			s.current = null, o(null), r && r.width > .01 && r.height > .008 && (n.mode === "redact" ? e.addRedactions([{
				id: `red_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
				pageNumber: t.pageNumber,
				rect: r
			}]) : e.addRect({
				id: `box_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
				pageNumber: t.pageNumber,
				color: n.rectColor,
				borderWidthPt: 2,
				rect: r
			}));
		}
	}, O = (e) => e.map((e) => `${(e.x * t.width).toFixed(1)},${(e.y * t.height).toFixed(1)}`).join(" "), k = n.mode === "highlight-pen", A = k ? n.highlightColor : n.inkColor, j = k ? 14 : n.inkWidthPt, M = k ? .36 : 1;
	return /* @__PURE__ */ T("div", {
		ref: u,
		style: {
			position: "absolute",
			inset: 0,
			zIndex: h ? 9 : 6,
			pointerEvents: h ? "auto" : "none",
			cursor: n.mode === "ink" || n.mode === "highlight-pen" || n.mode === "redact" || n.mode === "rect" ? "crosshair" : n.mode === "text" ? "text" : "default",
			touchAction: n.mode === "ink" || n.mode === "highlight-pen" || n.mode === "redact" || n.mode === "rect" ? "none" : "auto"
		},
		onPointerDown: S,
		onPointerMove: C,
		onPointerUp: D,
		onPointerCancel: D,
		children: [
			/* @__PURE__ */ T("svg", {
				width: t.width,
				height: t.height,
				viewBox: `0 0 ${Math.max(1, t.width)} ${Math.max(1, t.height)}`,
				style: {
					position: "absolute",
					inset: 0,
					width: "100%",
					height: "100%",
					pointerEvents: "none"
				},
				children: [d.map((r) => {
					let i = n.selectedItem?.kind === "ink" && n.selectedItem.id === r.id;
					return /* @__PURE__ */ T("g", {
						opacity: r.opacity,
						children: [
							i && r.points.length > 1 ? /* @__PURE__ */ w("polyline", {
								fill: "none",
								stroke: "var(--accent)",
								strokeWidth: r.widthPt * t.scale + 4,
								strokeLinecap: "round",
								strokeLinejoin: "round",
								opacity: .45,
								points: O(r.points)
							}) : null,
							r.points.length === 1 ? /* @__PURE__ */ w("circle", {
								"data-annotate-interactive": "true",
								cx: r.points[0].x * t.width,
								cy: r.points[0].y * t.height,
								r: Math.max(6, r.widthPt * t.scale / 2 + 3),
								fill: "transparent",
								style: {
									pointerEvents: h ? "none" : "auto",
									cursor: "pointer"
								},
								onPointerDown: (e) => e.stopPropagation(),
								onClick: (t) => {
									t.stopPropagation(), e.setState({ selectedItem: {
										kind: "ink",
										id: r.id
									} });
								}
							}) : /* @__PURE__ */ w("polyline", {
								"data-annotate-interactive": "true",
								fill: "none",
								stroke: "transparent",
								strokeWidth: Math.max(12, r.widthPt * t.scale + 8),
								strokeLinecap: "round",
								strokeLinejoin: "round",
								points: O(r.points),
								style: {
									pointerEvents: h ? "none" : "stroke",
									cursor: "pointer"
								},
								onPointerDown: (e) => e.stopPropagation(),
								onClick: (t) => {
									t.stopPropagation(), e.setState({ selectedItem: {
										kind: "ink",
										id: r.id
									} });
								}
							}),
							r.points.length === 1 ? /* @__PURE__ */ w("circle", {
								cx: r.points[0].x * t.width,
								cy: r.points[0].y * t.height,
								r: r.widthPt * t.scale / 2,
								fill: r.color,
								stroke: i ? "var(--accent)" : "none",
								strokeWidth: i ? 2 : 0
							}) : /* @__PURE__ */ w("polyline", {
								fill: "none",
								stroke: r.color,
								strokeWidth: r.widthPt * t.scale,
								strokeLinecap: "round",
								strokeLinejoin: "round",
								points: O(r.points)
							})
						]
					}, r.id);
				}), r && r.length > 0 ? /* @__PURE__ */ w("g", {
					opacity: M,
					children: r.length === 1 ? /* @__PURE__ */ w("circle", {
						cx: r[0].x * t.width,
						cy: r[0].y * t.height,
						r: j * t.scale / 2,
						fill: A
					}) : /* @__PURE__ */ w("polyline", {
						fill: "none",
						stroke: A,
						strokeWidth: j * t.scale,
						strokeLinecap: "round",
						strokeLinejoin: "round",
						points: O(r)
					})
				}) : null]
			}),
			f.map((r) => {
				let i = n.selectedItem?.kind === "rect" && n.selectedItem.id === r.id;
				return /* @__PURE__ */ w("div", {
					"data-annotate-interactive": "true",
					style: {
						position: "absolute",
						left: `${r.rect.x * 100}%`,
						top: `${r.rect.y * 100}%`,
						width: `${r.rect.width * 100}%`,
						height: `${r.rect.height * 100}%`,
						border: `${Math.max(1.5, r.borderWidthPt * t.scale)}px solid ${r.color}`,
						outline: i ? "2px solid var(--accent)" : "none",
						outlineOffset: 2,
						cursor: h ? "default" : "move",
						pointerEvents: "auto"
					},
					onPointerDown: (e) => {
						h ? e.stopPropagation() : _(e, "rect", r);
					},
					onClick: (t) => {
						t.stopPropagation(), e.setState({ selectedItem: {
							kind: "rect",
							id: r.id
						} });
					},
					children: h || i ? /* @__PURE__ */ w("button", {
						type: "button",
						title: "移除矩形框 (Delete)",
						"aria-label": "移除矩形框",
						onPointerDown: (e) => e.stopPropagation(),
						onClick: (t) => {
							t.stopPropagation(), e.removeRect(r.id);
						},
						style: {
							position: "absolute",
							top: -10,
							right: -10,
							width: 20,
							height: 20,
							borderRadius: 999,
							border: "1px solid #FFFFFF",
							backgroundColor: "#DC2626",
							color: "#FFFFFF",
							display: "inline-flex",
							alignItems: "center",
							justifyContent: "center",
							cursor: "pointer",
							padding: 0
						},
						children: /* @__PURE__ */ w(l, { size: 11 })
					}) : null
				}, r.id);
			}),
			m.map((t) => {
				let r = n.selectedItem?.kind === "redact" && n.selectedItem.id === t.id;
				return /* @__PURE__ */ w("div", {
					"data-annotate-interactive": "true",
					style: {
						position: "absolute",
						left: `${t.rect.x * 100}%`,
						top: `${t.rect.y * 100}%`,
						width: `${t.rect.width * 100}%`,
						height: `${t.rect.height * 100}%`,
						backgroundColor: "#000000",
						outline: r ? "2px solid var(--accent)" : "none",
						outlineOffset: 2,
						cursor: "pointer",
						pointerEvents: "auto"
					},
					onPointerDown: (e) => e.stopPropagation(),
					onClick: (n) => {
						n.stopPropagation(), e.setState({ selectedItem: {
							kind: "redact",
							id: t.id
						} });
					},
					children: h || r ? /* @__PURE__ */ w("button", {
						type: "button",
						title: "移除涂黑框 (Delete)",
						"aria-label": "移除涂黑框",
						onPointerDown: (e) => e.stopPropagation(),
						onClick: (n) => {
							n.stopPropagation(), e.removeRedaction(t.id);
						},
						style: {
							position: "absolute",
							top: -10,
							right: -10,
							width: 20,
							height: 20,
							borderRadius: 999,
							border: "1px solid #FFFFFF",
							backgroundColor: "#DC2626",
							color: "#FFFFFF",
							display: "inline-flex",
							alignItems: "center",
							justifyContent: "center",
							cursor: "pointer",
							padding: 0
						},
						children: /* @__PURE__ */ w(l, { size: 11 })
					}) : null
				}, t.id);
			}),
			a ? /* @__PURE__ */ w("div", { style: {
				position: "absolute",
				left: `${a.x * 100}%`,
				top: `${a.y * 100}%`,
				width: `${a.width * 100}%`,
				height: `${a.height * 100}%`,
				backgroundColor: n.mode === "redact" ? "rgba(0, 0, 0, 0.78)" : "transparent",
				border: n.mode === "redact" ? "1px dashed #FFFFFF" : `${Math.max(1.5, 2 * t.scale)}px dashed ${n.rectColor}`,
				pointerEvents: "none"
			} }) : null,
			p.map((r) => {
				let i = n.activeTextId === r.id, a = n.selectedItem?.kind === "text" && n.selectedItem.id === r.id, o = Math.max(10, r.fontSizePt * t.scale);
				return /* @__PURE__ */ w("div", {
					"data-annotate-interactive": "true",
					style: {
						position: "absolute",
						left: `${r.x * 100}%`,
						top: `${r.y * 100}%`,
						maxWidth: `${r.widthNorm * 100}%`,
						pointerEvents: "auto"
					},
					onPointerDown: (e) => {
						i ? e.stopPropagation() : _(e, "text", r);
					},
					onClick: (t) => {
						t.stopPropagation(), i || e.setState({ selectedItem: {
							kind: "text",
							id: r.id
						} });
					},
					onDoubleClick: (t) => {
						t.stopPropagation(), e.setState({
							activeTextId: r.id,
							selectedItem: {
								kind: "text",
								id: r.id
							}
						});
					},
					children: i ? /* @__PURE__ */ w(F, {
						item: r,
						scaledFontPx: o,
						store: e
					}) : /* @__PURE__ */ T("div", {
						style: {
							position: "relative",
							padding: "2px 5px",
							fontSize: o,
							lineHeight: 1.38,
							color: r.color,
							whiteSpace: "pre-wrap",
							wordBreak: "break-word",
							cursor: "move",
							border: a ? "1.5px solid var(--accent)" : h ? "1px dashed rgba(29, 78, 216, 0.45)" : "1px dashed transparent",
							borderRadius: 4,
							backgroundColor: a ? "rgba(255, 255, 255, 0.78)" : "transparent"
						},
						children: [r.content, a ? /* @__PURE__ */ T("div", {
							"data-annotate-interactive": "true",
							onPointerDown: (e) => e.stopPropagation(),
							onClick: (e) => e.stopPropagation(),
							style: {
								position: "absolute",
								top: -28,
								left: 0,
								display: "inline-flex",
								alignItems: "center",
								gap: 4,
								padding: "2px 6px",
								borderRadius: 6,
								backgroundColor: "var(--bg-surface)",
								border: "1px solid var(--border-subtle)",
								boxShadow: "0 4px 12px rgba(0,0,0,0.14)",
								whiteSpace: "nowrap",
								zIndex: 30
							},
							children: [
								/* @__PURE__ */ w(x, {
									compact: !0,
									value: r.color,
									ariaLabelPrefix: "文本框颜色",
									onChange: (t) => e.updateTextStyle(r.id, { color: t })
								}),
								/* @__PURE__ */ w("select", {
									className: "zoom-select tabular-nums",
									style: {
										height: 20,
										padding: "0 3px",
										fontSize: 11
									},
									"aria-label": "文本框字号",
									value: r.fontSizePt,
									onChange: (t) => e.updateTextStyle(r.id, { fontSizePt: Number(t.target.value) }),
									children: E.map((e) => /* @__PURE__ */ T("option", {
										value: e,
										children: [e, "pt"]
									}, e))
								}),
								/* @__PURE__ */ w("button", {
									type: "button",
									className: "icon-btn-sm annotation-delete-btn",
									style: {
										width: 20,
										height: 20
									},
									title: "删除文本框 (Delete)",
									"aria-label": "删除文本框",
									onClick: () => e.removeText(r.id),
									children: /* @__PURE__ */ w(l, { size: 11 })
								})
							]
						}) : null]
					})
				}, r.id);
			})
		]
	});
}
function L({ store: e, selection: t, clearSelection: n }) {
	return /* @__PURE__ */ T("button", {
		type: "button",
		className: "selection-text-btn",
		title: "用黑色遮罩涂黑选中文字区域",
		onMouseDown: (e) => e.preventDefault(),
		onClick: () => {
			let r = t.rects.map((e, n) => ({
				id: `red_sel_${Date.now()}_${n}_${Math.random().toString(36).slice(2, 5)}`,
				pageNumber: t.pageNumber,
				rect: e
			}));
			e.addRedactions(r), n();
		},
		children: [/* @__PURE__ */ w(r, { size: 14 }), /* @__PURE__ */ w("span", { children: "涂黑选区" })]
	});
}
function R({ ctx: e, store: r }) {
	let l = b((t) => e.document.subscribe(t), () => e.document.getSnapshot()), f = b((e) => r.subscribe(e), () => r.getSnapshot()), p = f.strokes.length + f.rects.length + f.texts.filter((e) => e.content.trim().length > 0).length + f.redactions.length, m = (e) => {
		r.setState({
			mode: f.mode === e ? "idle" : e,
			activeTextId: null,
			error: null
		});
	}, h = f.mode === "highlight-pen" ? f.highlightColor : f.mode === "rect" ? f.rectColor : f.mode === "text" ? f.textColor : f.inkColor, g = (e) => {
		r.setState(f.mode === "highlight-pen" ? { highlightColor: e } : f.mode === "rect" ? { rectColor: e } : f.mode === "text" ? { textColor: e } : { inkColor: e });
	};
	return /* @__PURE__ */ T("div", {
		style: {
			display: "inline-flex",
			alignItems: "center",
			gap: 4
		},
		children: [
			/* @__PURE__ */ T("button", {
				type: "button",
				className: `toolbar-plugin-btn${f.mode === "ink" ? " is-active" : ""}`,
				disabled: !l.isOpen || f.busy,
				title: "在页面上自由手绘涂鸦",
				onClick: () => m("ink"),
				children: [/* @__PURE__ */ w(a, { size: 14 }), /* @__PURE__ */ w("span", { children: "自由画笔" })]
			}),
			/* @__PURE__ */ T("button", {
				type: "button",
				className: `toolbar-plugin-btn${f.mode === "highlight-pen" ? " is-active" : ""}`,
				disabled: !l.isOpen || f.busy,
				title: "使用半透明宽笔刷手绘高亮重点",
				onClick: () => m("highlight-pen"),
				children: [/* @__PURE__ */ w(i, { size: 14 }), /* @__PURE__ */ w("span", { children: "荧光笔" })]
			}),
			/* @__PURE__ */ T("button", {
				type: "button",
				className: `toolbar-plugin-btn${f.mode === "rect" ? " is-active" : ""}`,
				disabled: !l.isOpen || f.busy,
				title: "拖拽绘制彩色矩形框标注图表或公式",
				onClick: () => m("rect"),
				children: [/* @__PURE__ */ w(o, { size: 14 }), /* @__PURE__ */ w("span", { children: "矩形框" })]
			}),
			/* @__PURE__ */ T("button", {
				type: "button",
				className: `toolbar-plugin-btn${f.mode === "text" ? " is-active" : ""}`,
				disabled: !l.isOpen || f.busy,
				title: "点击页面插入可编辑文本框",
				onClick: () => m("text"),
				children: [/* @__PURE__ */ w(u, { size: 14 }), /* @__PURE__ */ w("span", { children: "插入文本框" })]
			}),
			/* @__PURE__ */ T("button", {
				type: "button",
				className: `toolbar-plugin-btn${f.mode === "redact" ? " is-active" : ""}`,
				disabled: !l.isOpen || f.busy,
				title: "拖拽绘制永久涂黑脱敏遮罩（固化后彻底抹除文字与图像）",
				onClick: () => m("redact"),
				children: [/* @__PURE__ */ w(c, { size: 14 }), /* @__PURE__ */ w("span", { children: "永久涂黑" })]
			}),
			f.mode === "ink" || f.mode === "highlight-pen" || f.mode === "rect" || f.mode === "text" ? /* @__PURE__ */ T("div", {
				style: {
					display: "inline-flex",
					alignItems: "center",
					gap: 6,
					padding: "0 6px",
					flexShrink: 0,
					borderLeft: "1px solid var(--border-subtle)"
				},
				children: [/* @__PURE__ */ w(x, {
					value: h,
					ariaLabelPrefix: "画笔颜色",
					onChange: (e) => g(e)
				}), f.mode === "text" ? /* @__PURE__ */ w("select", {
					className: "zoom-select tabular-nums",
					style: {
						height: 24,
						padding: "0 4px",
						fontSize: 12
					},
					"aria-label": "文本框字号",
					value: f.fontSizePt,
					onChange: (e) => r.setState({ fontSizePt: Number(e.target.value) }),
					children: E.map((e) => /* @__PURE__ */ T("option", {
						value: e,
						children: [e, "pt"]
					}, e))
				}) : null]
			}) : null,
			f.undoStack.length > 0 || f.redoStack.length > 0 || p > 0 ? /* @__PURE__ */ T(C, { children: [
				/* @__PURE__ */ w("button", {
					type: "button",
					className: "icon-btn",
					disabled: f.busy || f.undoStack.length === 0,
					title: "撤销上一步",
					"aria-label": "撤销上一步",
					onClick: () => r.undoLast(),
					children: /* @__PURE__ */ w(d, { size: 14 })
				}),
				/* @__PURE__ */ w("button", {
					type: "button",
					className: "icon-btn",
					disabled: f.busy || f.redoStack.length === 0,
					title: "重做",
					"aria-label": "重做",
					onClick: () => r.redoLast(),
					children: /* @__PURE__ */ w(s, { size: 14 })
				}),
				p > 0 ? /* @__PURE__ */ T(C, { children: [
					/* @__PURE__ */ w("button", {
						type: "button",
						className: "icon-btn",
						disabled: f.busy,
						title: "清空待固化修改",
						"aria-label": "清空待固化修改",
						onClick: () => r.clearDrafts(),
						children: /* @__PURE__ */ w(n, { size: 14 })
					}),
					/* @__PURE__ */ T("button", {
						type: "button",
						className: "toolbar-plugin-btn is-active",
						disabled: !l.isOpen || f.busy,
						title: f.error || "将画笔、矩形框、文本框与涂黑遮罩永久写入PDF",
						onClick: () => void P(e, r),
						children: [
							/* @__PURE__ */ w(t, { size: 14 }),
							/* @__PURE__ */ w("span", { children: f.busy ? "固化中" : "固化到PDF" }),
							/* @__PURE__ */ w("span", {
								className: "toolbar-count tabular-nums",
								children: p
							})
						]
					}),
					f.error ? /* @__PURE__ */ w("button", {
						type: "button",
						className: "toolbar-plugin-btn",
						style: {
							color: "var(--danger)",
							borderColor: "var(--danger)"
						},
						title: f.error,
						onClick: () => r.setState({ error: null }),
						children: /* @__PURE__ */ w("span", { children: f.error })
					}) : null
				] }) : null
			] }) : null
		]
	});
}
var z = {
	name: "ext.freehand-redact",
	inject: [
		"document",
		"slots",
		"commands",
		"host"
	],
	apply(e) {
		let t = new k(), n = D(e.document.getSnapshot());
		t.initDocKey(n), e.commands.registerUndoHandler(e, {
			id: "ext.freehand-redact.undo",
			priority: 50,
			canUndo: () => t.getSnapshot().undoStack.length > 0,
			canRedo: () => t.getSnapshot().redoStack.length > 0,
			undo: () => (t.undoLast(), !0),
			redo: () => (t.redoLast(), !0)
		});
		let r = e.document.subscribe(() => {
			let r = D(e.document.getSnapshot());
			r !== n && (n = r, t.getSnapshot().busy ? t.syncDocKeyDuringBake(r) : t.switchDocKey(r));
		}), i = (e) => {
			let n = e.target;
			if (n && (n.tagName === "TEXTAREA" || n.tagName === "INPUT" || n.isContentEditable)) return;
			let r = t.getSnapshot();
			(e.key === "Delete" || e.key === "Backspace") && r.selectedItem ? (e.preventDefault(), t.deleteSelectedItem()) : e.key === "Escape" && (r.activeTextId || r.selectedItem || r.mode !== "idle") && t.setState({
				mode: "idle",
				activeTextId: null,
				selectedItem: null
			});
		}, a = (e) => {
			let n = t.getSnapshot();
			(n.selectedItem || n.activeTextId) && (e.target?.closest("[data-annotate-interactive=\"true\"]") || n.selectedItem && t.setState({ selectedItem: null }));
		};
		typeof window < "u" && (window.addEventListener("keydown", i), window.addEventListener("pointerdown", a)), e.effect(() => () => {
			r(), typeof window < "u" && (window.removeEventListener("keydown", i), window.removeEventListener("pointerdown", a)), t.resetAll();
		}), e.slots.registerToolbarItem(e, {
			id: "ext.freehand-redact.toolbar",
			pluginId: "ext.freehand-redact",
			order: 46,
			label: "画笔与脱敏",
			render: () => /* @__PURE__ */ w(R, {
				ctx: e,
				store: t
			})
		}), e.slots.registerSelectionAction(e, {
			id: "ext.freehand-redact.selection",
			pluginId: "ext.freehand-redact",
			order: 30,
			render: (e, n) => /* @__PURE__ */ w(L, {
				store: t,
				selection: e,
				clearSelection: n
			})
		}), e.slots.registerPageOverlay(e, {
			id: "ext.freehand-redact.overlay",
			pluginId: "ext.freehand-redact",
			order: 40,
			render: (e) => /* @__PURE__ */ w(I, {
				store: t,
				info: e
			})
		}), e.slots.registerContextMenuItem?.(e, {
			id: "ext.freehand-redact.menu.redact-selection",
			pluginId: "ext.freehand-redact",
			group: "edit",
			order: 40,
			scopes: ["selection"],
			danger: !0,
			label: "永久涂黑所选内容",
			visible: (e) => e.selectedText.trim().length > 0,
			onSelect: (e) => {
				let n = e.selectionRects ?? [];
				if (n.length === 0) return;
				let r = n.map((t, n) => ({
					id: `red_ctx_${Date.now()}_${n}_${Math.random().toString(36).slice(2, 5)}`,
					pageNumber: e.pageNumber,
					rect: t
				}));
				t.addRedactions(r), e.clearSelection?.();
			}
		}), e.slots.registerContextMenuItem?.(e, {
			id: "ext.freehand-redact.menu.draw",
			pluginId: "ext.freehand-redact",
			group: "edit",
			order: 41,
			scopes: ["page"],
			label: "开启自由画笔与涂黑",
			onSelect: (n) => {
				e.document.goToPage(n.pageNumber), t.setState({
					mode: "ink",
					activeTextId: null,
					error: null
				});
			}
		});
	}
}, B = z, V = {
	id: "ext.freehand-redact",
	name: "自由画笔与敏感涂黑",
	version: "1.1.0",
	author: "官方扩展",
	category: "pdfexpert",
	defaultEnabled: !1,
	canDisable: !0,
	summary: "提供8色与调色盘自由画笔、宽幅荧光笔、矩形框、文本框与划词涂黑功能，支持Cmd/Ctrl+Z全局撤销并写入保存。",
	capabilities: [
		"8色与调色盘画笔及矩形框",
		"Cmd/Ctrl+Z全局撤销重做",
		"划词与框选永久涂黑导出"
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
	plugin: z
};
export { V as default, V as manifest, B as plugin };
