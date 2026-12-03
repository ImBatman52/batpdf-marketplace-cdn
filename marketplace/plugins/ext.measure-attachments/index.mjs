// @batpdf-manifest {"id":"ext.measure-attachments","name":"标尺测量与PDF附件管理","version":"1.0.0","author":"官方扩展","category":"pdfexpert","summary":"在PDF页面按真实纸张物理尺寸与图纸比例离线测量距离、折线周长和多边形面积，并查看、提取、嵌入或删除PDF内嵌附件。","capabilities":["两点距离、折线周长与多边形面积离线测量","支持mm、cm、inch、pt单位与自定义图纸比例","查看提取、本地嵌入与删除PDF内嵌附件"],"inject":["document","slots","host"],"requirements":["需要本机 Python 3.10+"],"requiredDeps":["python-pdf"]}
// \0batpdf-sdk:lucide-react
var e = globalThis.__BATPDF_SDK__.lucideReact, t = e.Check, n = e.Copy, r = e.Download, i = e.Paperclip, a = e.Plus, o = e.RefreshCw, s = e.Ruler, c = e.Trash2, l = e.X, u = globalThis.__BATPDF_SDK__.React, d = u.useEffect, f = u.useMemo, p = u.useState, m = u.useSyncExternalStore, h = globalThis.__BATPDF_SDK__.jsxRuntime, g = h.Fragment, _ = h.jsx, v = h.jsxs, y = "ext.measure-attachments", b = "ext.measure-attachments.modal", x = [
	1,
	50,
	100,
	200
], S = 20971520;
function C(e) {
	let t = "", n = 32768;
	for (let r = 0; r < e.length; r += n) t += String.fromCharCode(...e.subarray(r, r + n));
	return btoa(t);
}
function w(e) {
	return !Number.isFinite(e) || e < 0 ? "0 B" : e < 1024 ? `${e} B` : e < 1048576 ? `${(e / 1024).toFixed(1)} KB` : `${(e / 1048576).toFixed(2)} MB`;
}
function T(e, t) {
	let n = e.document.getSnapshot(), r = n.pageDimensions?.[t - 1];
	return r && r.width > 0 && r.height > 0 ? {
		widthPt: r.width,
		heightPt: r.height
	} : {
		widthPt: n.basePageWidth > 0 ? n.basePageWidth : 595.28,
		heightPt: n.basePageHeight > 0 ? n.basePageHeight : 841.89
	};
}
function E(e, t) {
	return t === "mm" ? 25.4 / 72 * e : t === "cm" ? 2.54 / 72 * e : t === "inch" ? e / 72 : e;
}
function D(e, t) {
	let n = E(1, t);
	return e * n * n;
}
function O(e) {
	return e === "inch" ? "in" : e;
}
function k(e, t, n, r, i, a) {
	let o = Number.isFinite(a) && a > 0 ? a : 1, s = e.map((e) => ({
		x: e.x * n * o,
		y: e.y * r * o
	})), c = 0;
	for (let e = 1; e < s.length; e++) c += Math.hypot(s[e].x - s[e - 1].x, s[e].y - s[e - 1].y);
	if (t === "area" && s.length >= 3) {
		let e = Math.hypot(s[0].x - s[s.length - 1].x, s[0].y - s[s.length - 1].y), t = c + e, n = 0;
		for (let e = 0; e < s.length; e++) {
			let t = s[(e + 1) % s.length];
			n += s[e].x * t.y - t.x * s[e].y;
		}
		let r = D(Math.abs(n) * .5, i), a = E(t, i), o = O(i);
		return {
			primaryText: `${r.toFixed(i === "inch" || i === "cm" ? 2 : 1)} ${o}²`,
			secondaryText: `周长 ${a.toFixed(1)} ${o}`,
			lengthVal: a,
			areaVal: r
		};
	}
	let l = E(c, i), u = O(i);
	return {
		primaryText: `${l.toFixed(i === "inch" ? 2 : 1)} ${u}`,
		lengthVal: l
	};
}
function A(e) {
	return e === "distance" ? "两点距离" : e === "polyline" ? "折线周长" : "多边形面积";
}
function j(e) {
	return e === "distance" ? "#0284C7" : e === "polyline" ? "#7C3AED" : "#059669";
}
var M = class {
	listeners = /* @__PURE__ */ new Set();
	buckets = /* @__PURE__ */ new Map();
	activeDocKey = "default";
	state = {
		enabled: !1,
		toolMode: "distance",
		unit: "mm",
		scaleDenom: 1,
		items: [],
		draftPage: null,
		draftPoints: [],
		hoverPoint: null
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
	switchDocKey(e) {
		let t = e || "default";
		t !== this.activeDocKey && (this.state.items.length > 0 ? this.buckets.set(this.activeDocKey, this.state.items) : this.buckets.delete(this.activeDocKey), this.activeDocKey = t, this.setState({
			items: this.buckets.get(t) ?? [],
			draftPage: null,
			draftPoints: [],
			hoverPoint: null
		}));
	}
	cancelDraft() {
		(this.state.draftPoints.length !== 0 || this.state.draftPage) && this.setState({
			draftPage: null,
			draftPoints: [],
			hoverPoint: null
		});
	}
	popDraftPoint() {
		this.state.draftPoints.length <= 1 ? this.cancelDraft() : this.setState({ draftPoints: this.state.draftPoints.slice(0, -1) });
	}
	commitDraft() {
		let { draftPage: e, draftPoints: t, toolMode: n } = this.state;
		if (!e || t.length < (n === "area" ? 3 : 2)) {
			this.cancelDraft();
			return;
		}
		let r = {
			id: `ms_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
			pageNumber: e,
			kind: n,
			points: [...t],
			createdAt: Date.now()
		};
		this.setState({
			items: [...this.state.items, r],
			draftPage: null,
			draftPoints: [],
			hoverPoint: null
		});
	}
	addPointOnPage(e, t) {
		let { toolMode: n, draftPage: r, draftPoints: i } = this.state;
		if (r !== null && r !== e) this.setState({
			draftPage: e,
			draftPoints: [t],
			hoverPoint: t
		});
		else if (n === "distance") {
			if (i.length === 0) this.setState({
				draftPage: e,
				draftPoints: [t],
				hoverPoint: t
			});
			else {
				let n = {
					id: `ms_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
					pageNumber: e,
					kind: "distance",
					points: [i[0], t],
					createdAt: Date.now()
				};
				this.setState({
					items: [...this.state.items, n],
					draftPage: null,
					draftPoints: [],
					hoverPoint: null
				});
			}
		} else {
			if (n === "area" && i.length >= 3) {
				let e = i[0];
				if (Math.hypot(t.x - e.x, t.y - e.y) <= .018) {
					this.commitDraft();
					return;
				}
			}
			this.setState({
				draftPage: e,
				draftPoints: [...i, t],
				hoverPoint: t
			});
		}
	}
	removeItem(e) {
		this.setState({ items: this.state.items.filter((t) => t.id !== e) });
	}
	clearItems() {
		this.setState({
			items: [],
			draftPage: null,
			draftPoints: [],
			hoverPoint: null
		});
	}
	dispose() {
		this.buckets.clear(), this.listeners.clear();
	}
};
function N(e, t) {
	if (e.length === 0) return {
		x: .5,
		y: .5
	};
	if (t === "area") {
		let t = e.reduce((e, t) => ({
			x: e.x + t.x,
			y: e.y + t.y
		}), {
			x: 0,
			y: 0
		});
		return {
			x: t.x / e.length,
			y: t.y / e.length
		};
	}
	return e.length === 2 ? {
		x: (e[0].x + e[1].x) / 2,
		y: (e[0].y + e[1].y) / 2
	} : e[e.length - 1];
}
function P({ ctx: e, store: t, info: n }) {
	let r = m((e) => t.subscribe(e), () => t.getSnapshot()), i = r.items.filter((e) => e.pageNumber === n.pageNumber), a = r.draftPage === n.pageNumber && r.draftPoints.length > 0;
	if (!r.enabled && i.length === 0) return null;
	let { widthPt: o, heightPt: c } = T(e, n.pageNumber), u = Math.max(1, n.width), d = Math.max(1, n.height), f = (e) => {
		let t = e.currentTarget.getBoundingClientRect();
		return {
			x: Math.max(0, Math.min(1, (e.clientX - t.left) / Math.max(1, t.width))),
			y: Math.max(0, Math.min(1, (e.clientY - t.top) / Math.max(1, t.height)))
		};
	}, p = a && r.hoverPoint ? [...r.draftPoints, r.hoverPoint] : r.draftPoints, h = a && p.length >= 2 ? k(p, r.toolMode, o, c, r.unit, r.scaleDenom) : null, g = p.length > 0 ? N(p, r.toolMode) : null;
	return /* @__PURE__ */ v("div", {
		style: {
			position: "absolute",
			inset: 0,
			zIndex: r.enabled ? 11 : 6,
			pointerEvents: r.enabled ? "auto" : "none",
			cursor: r.enabled ? "crosshair" : "default",
			userSelect: "none"
		},
		onPointerDown: (e) => {
			if (!r.enabled || e.button !== 0) return;
			e.stopPropagation();
			let i = f(e);
			t.addPointOnPage(n.pageNumber, i);
		},
		onPointerMove: (e) => {
			r.enabled && r.draftPage === n.pageNumber && r.draftPoints.length !== 0 && t.setState({ hoverPoint: f(e) });
		},
		onDoubleClick: (e) => {
			r.enabled && (r.toolMode === "polyline" || r.toolMode === "area") && (e.stopPropagation(), t.commitDraft());
		},
		children: [
			/* @__PURE__ */ v("svg", {
				width: u,
				height: d,
				viewBox: `0 0 ${u} ${d}`,
				style: {
					position: "absolute",
					inset: 0,
					pointerEvents: "none",
					overflow: "visible"
				},
				children: [i.map((e) => {
					let t = j(e.kind), n = e.points.map((e) => `${(e.x * u).toFixed(1)},${(e.y * d).toFixed(1)}`).join(" ");
					return /* @__PURE__ */ v("g", { children: [e.kind === "area" ? /* @__PURE__ */ _("polygon", {
						points: n,
						fill: `${t}26`,
						stroke: t,
						strokeWidth: 2,
						strokeLinejoin: "round"
					}) : /* @__PURE__ */ _("polyline", {
						points: n,
						fill: "none",
						stroke: t,
						strokeWidth: 2,
						strokeLinecap: "round",
						strokeLinejoin: "round"
					}), e.points.map((e, n) => /* @__PURE__ */ _("circle", {
						cx: e.x * u,
						cy: e.y * d,
						r: 3.5,
						fill: "#FFFFFF",
						stroke: t,
						strokeWidth: 2
					}, n))] }, e.id);
				}), a ? /* @__PURE__ */ v("g", { children: [r.toolMode === "area" && p.length >= 3 ? /* @__PURE__ */ _("polygon", {
					points: p.map((e) => `${(e.x * u).toFixed(1)},${(e.y * d).toFixed(1)}`).join(" "),
					fill: `${j(r.toolMode)}1E`,
					stroke: j(r.toolMode),
					strokeWidth: 1.8,
					strokeDasharray: "5 4"
				}) : /* @__PURE__ */ _("polyline", {
					points: p.map((e) => `${(e.x * u).toFixed(1)},${(e.y * d).toFixed(1)}`).join(" "),
					fill: "none",
					stroke: j(r.toolMode),
					strokeWidth: 1.8,
					strokeDasharray: "5 4"
				}), r.draftPoints.map((e, t) => /* @__PURE__ */ _("circle", {
					cx: e.x * u,
					cy: e.y * d,
					r: t === 0 && r.toolMode === "area" && r.draftPoints.length >= 3 ? 5.5 : 3.5,
					fill: "#FFFFFF",
					stroke: j(r.toolMode),
					strokeWidth: 2
				}, t))] }) : null]
			}),
			i.map((e) => {
				let n = N(e.points, e.kind), i = k(e.points, e.kind, o, c, r.unit, r.scaleDenom), a = j(e.kind);
				return /* @__PURE__ */ v("div", {
					onPointerDown: (e) => e.stopPropagation(),
					style: {
						position: "absolute",
						left: `${n.x * 100}%`,
						top: `${n.y * 100}%`,
						transform: "translate(-50%, -125%)",
						pointerEvents: "auto",
						display: "inline-flex",
						alignItems: "center",
						gap: 5,
						padding: "2px 7px",
						borderRadius: 6,
						backgroundColor: "rgba(255, 255, 255, 0.96)",
						border: `1.2px solid ${a}`,
						boxShadow: "0 2px 8px rgba(15, 23, 42, 0.14)",
						color: "#0F172A",
						fontSize: 11.5,
						fontWeight: 600,
						whiteSpace: "nowrap"
					},
					children: [
						/* @__PURE__ */ _("span", {
							className: "tabular-nums",
							children: i.primaryText
						}),
						i.secondaryText ? /* @__PURE__ */ _("span", {
							className: "tabular-nums",
							style: {
								fontSize: 10.5,
								fontWeight: 400,
								color: "#475569"
							},
							children: i.secondaryText
						}) : null,
						/* @__PURE__ */ _("button", {
							type: "button",
							title: "删除此条测量",
							"aria-label": "删除此条测量",
							onClick: (n) => {
								n.stopPropagation(), t.removeItem(e.id);
							},
							style: {
								border: "none",
								background: "transparent",
								color: "#64748B",
								padding: 0,
								display: "inline-flex",
								cursor: "pointer"
							},
							children: /* @__PURE__ */ _(l, { size: 11 })
						})
					]
				}, `lbl_${e.id}`);
			}),
			a && h && g ? /* @__PURE__ */ v("div", {
				style: {
					position: "absolute",
					left: `${g.x * 100}%`,
					top: `${g.y * 100}%`,
					transform: "translate(-50%, -135%)",
					pointerEvents: "none",
					padding: "2px 7px",
					borderRadius: 6,
					backgroundColor: "#0F172A",
					color: "#FFFFFF",
					fontSize: 11.5,
					fontWeight: 600,
					whiteSpace: "nowrap",
					boxShadow: "0 3px 10px rgba(0,0,0,0.22)"
				},
				children: [/* @__PURE__ */ _("span", {
					className: "tabular-nums",
					children: h.primaryText
				}), r.toolMode === "distance" ? null : /* @__PURE__ */ _("span", {
					style: {
						marginLeft: 5,
						fontWeight: 400,
						opacity: .85
					},
					children: "双击或按Enter结束"
				})]
			}) : null,
			r.enabled && n.pageNumber === e.document.getSnapshot().currentPage ? /* @__PURE__ */ v("div", {
				onPointerDown: (e) => e.stopPropagation(),
				style: {
					position: "absolute",
					top: 10,
					left: "50%",
					transform: "translateX(-50%)",
					pointerEvents: "auto",
					display: "inline-flex",
					alignItems: "center",
					gap: 6,
					padding: "4px 10px",
					borderRadius: 999,
					backgroundColor: "rgba(15, 23, 42, 0.88)",
					color: "#FFFFFF",
					fontSize: 11.5,
					boxShadow: "0 4px 16px rgba(0, 0, 0, 0.24)",
					whiteSpace: "nowrap"
				},
				children: [
					/* @__PURE__ */ _(s, { size: 12 }),
					/* @__PURE__ */ v("span", { children: [
						A(r.toolMode),
						"（",
						O(r.unit),
						" 比例1比",
						r.scaleDenom,
						"）"
					] }),
					a && r.toolMode !== "distance" ? /* @__PURE__ */ _("button", {
						type: "button",
						onClick: () => t.commitDraft(),
						style: {
							border: "none",
							borderRadius: 999,
							padding: "2px 8px",
							backgroundColor: "#2563EB",
							color: "#FFFFFF",
							fontSize: 11,
							cursor: "pointer"
						},
						children: "完成测量"
					}) : null,
					/* @__PURE__ */ _("button", {
						type: "button",
						onClick: () => e.slots.openToolModal(b),
						style: {
							border: "1px solid rgba(255,255,255,0.28)",
							borderRadius: 999,
							padding: "2px 7px",
							background: "transparent",
							color: "#FFFFFF",
							fontSize: 11,
							cursor: "pointer"
						},
						children: "设置"
					}),
					/* @__PURE__ */ _("button", {
						type: "button",
						onClick: () => t.setState({
							enabled: !1,
							draftPage: null,
							draftPoints: [],
							hoverPoint: null
						}),
						style: {
							border: "none",
							borderRadius: 999,
							padding: "2px 7px",
							backgroundColor: "rgba(255,255,255,0.16)",
							color: "#FFFFFF",
							fontSize: 11,
							cursor: "pointer"
						},
						children: "退出标尺"
					})
				]
			}) : null
		]
	});
}
function F({ ctx: e, store: l, initialTab: u, onClose: h }) {
	let y = m((t) => e.document.subscribe(t), () => e.document.getSnapshot()), b = m((e) => l.subscribe(e), () => l.getSnapshot()), [D, O] = p(u), [M, N] = p(String(b.scaleDenom)), [P, F] = p(null), [I, L] = p([]), [R, z] = p(!1), [B, V] = p(!1), [H, U] = p(""), [W, G] = p(null), [K, q] = p(null), J = T(e, y.currentPage), Y = E(J.widthPt, "mm").toFixed(1), X = E(J.heightPt, "mm").toFixed(1), Z = async () => {
		let t = e.document.getRawBytes();
		if (t && e.host.isElectron) {
			z(!0), G(null);
			try {
				let n = await e.host.runPythonPdfTool({
					action: "attachments",
					inputBytes: t,
					options: { mode: "list" }
				});
				if (!n?.ok) {
					G(n?.error || "读取PDF内嵌附件失败");
					return;
				}
				let r = n.data ?? n.meta ?? {};
				L(Array.isArray(r.attachments) ? r.attachments : []);
			} catch (e) {
				G(e instanceof Error ? e.message : "读取PDF内嵌附件失败");
			} finally {
				z(!1);
			}
		}
	};
	d(() => {
		D === "attachments" && y.isOpen && e.host.isElectron && Z();
	}, [
		D,
		y.fingerprint,
		y.revision
	]);
	let Q = async (t) => {
		let n = e.document.getRawBytes();
		if (n && !B) {
			V(!0), G(null), q(null);
			try {
				let r = await e.host.runPythonPdfTool({
					action: "attachments",
					inputBytes: n,
					options: {
						mode: "extract",
						name: t.name
					}
				});
				if (!r?.ok || !r?.outputBytes) {
					G(r?.error || "提取附件失败");
					return;
				}
				let i = (r.data ?? r.meta ?? {}).fileName || t.filename || t.name;
				await e.host.saveBinaryFile(i, r.outputBytes) && q(`已提取并保存附件 ${i}`);
			} catch (e) {
				G(e instanceof Error ? e.message : "提取附件失败");
			} finally {
				V(!1);
			}
		}
	}, ee = async () => {
		if (B || !y.isOpen) return;
		G(null), q(null);
		let t = await e.host.pickMultipleFiles({
			title: "选择要嵌入PDF的本地文件",
			accept: "*/*"
		});
		if (!t || t.length === 0) return;
		let n = e.document.acquireHandle(), r = n ? e.document.getRawBytesFor(n) ?? e.document.getRawBytes() : e.document.getRawBytes();
		if (!r) return;
		let i = r;
		V(!0);
		try {
			let r = 0;
			for (let n of t) {
				if (n.bytes.byteLength > S) {
					G(`文件“${n.name}”超过20MB上限，已跳过`);
					continue;
				}
				let t = await e.host.runPythonPdfTool({
					action: "attachments",
					inputBytes: i,
					options: {
						mode: "add",
						filename: n.name,
						bytesBase64: C(n.bytes),
						desc: H.trim()
					}
				});
				if (!t?.ok || !t?.outputBytes) {
					G(t?.error || `嵌入附件“${n.name}”失败`);
					break;
				}
				i = t.outputBytes, r += 1;
			}
			r > 0 && (await e.document.commitToHandle(n, i, void 0, { label: `添加${r}个PDF附件` }), U(""), q(`已嵌入${r}个附件到当前PDF，可按撤销恢复`), await Z());
		} catch (e) {
			G(e instanceof Error ? e.message : "嵌入附件失败");
		} finally {
			V(!1);
		}
	}, te = async (t) => {
		if (B || !y.isOpen) return;
		let n = e.document.acquireHandle(), r = n ? e.document.getRawBytesFor(n) ?? e.document.getRawBytes() : e.document.getRawBytes();
		if (r) {
			V(!0), G(null), q(null);
			try {
				let i = await e.host.runPythonPdfTool({
					action: "attachments",
					inputBytes: r,
					options: {
						mode: "delete",
						name: t.name
					}
				});
				if (!i?.ok || !i?.outputBytes) {
					G(i?.error || "删除附件失败");
					return;
				}
				await e.document.commitToHandle(n, i.outputBytes, void 0, { label: "删除PDF附件" }), q(`已从当前PDF删除附件 ${t.filename || t.name}`), await Z();
			} catch (e) {
				G(e instanceof Error ? e.message : "删除附件失败");
			} finally {
				V(!1);
			}
		}
	}, $ = f(() => b.items.map((t) => {
		let { widthPt: n, heightPt: r } = T(e, t.pageNumber);
		return {
			item: t,
			metrics: k(t.points, t.kind, n, r, b.unit, b.scaleDenom)
		};
	}), [
		e,
		b.items,
		b.unit,
		b.scaleDenom
	]), ne = async () => {
		if ($.length === 0) return;
		let t = $.map(({ item: e, metrics: t }, n) => `${n + 1}. 第${e.pageNumber}页 ${A(e.kind)} ${t.primaryText}${t.secondaryText ? `（${t.secondaryText}）` : ""}`);
		await e.host.writeRichClipboard({ text: t.join("\n") }) && (F("all"), window.setTimeout(() => F(null), 1500));
	}, re = (e) => {
		let t = Math.max(.01, Math.min(1e5, e));
		l.setState({ scaleDenom: t }), N(String(t));
	};
	return /* @__PURE__ */ v("div", {
		className: "tool-modal-stack",
		children: [
			/* @__PURE__ */ v("div", {
				style: {
					display: "flex",
					justifyContent: "space-between",
					alignItems: "center",
					gap: 10,
					flexWrap: "wrap"
				},
				children: [/* @__PURE__ */ v("div", {
					className: "tool-seg-group",
					children: [/* @__PURE__ */ _("button", {
						type: "button",
						className: `tool-seg-btn${D === "measure" ? " is-active" : ""}`,
						onClick: () => O("measure"),
						children: "标尺测量（纯本地离线）"
					}), /* @__PURE__ */ _("button", {
						type: "button",
						className: `tool-seg-btn${D === "attachments" ? " is-active" : ""}`,
						onClick: () => O("attachments"),
						children: "PDF附件管理"
					})]
				}), /* @__PURE__ */ v("span", {
					className: "tabular-nums",
					style: {
						fontSize: 12,
						color: "var(--text-muted)"
					},
					children: [
						"第",
						y.currentPage,
						"页尺寸 ",
						Y,
						" × ",
						X,
						" mm"
					]
				})]
			}),
			D === "measure" ? /* @__PURE__ */ v("div", {
				className: "tool-modal-stack",
				style: { gap: 12 },
				children: [
					/* @__PURE__ */ v("div", {
						style: {
							display: "flex",
							alignItems: "center",
							justifyContent: "space-between",
							gap: 10,
							padding: "10px 12px",
							borderRadius: 8,
							border: "1px solid var(--border-subtle)",
							backgroundColor: "var(--bg-chrome)",
							flexWrap: "wrap"
						},
						children: [/* @__PURE__ */ v("div", {
							style: {
								display: "flex",
								flexDirection: "column",
								gap: 2
							},
							children: [/* @__PURE__ */ _("span", {
								style: {
									fontSize: 13,
									fontWeight: 600,
									color: "var(--text-primary)"
								},
								children: b.enabled ? "页面标尺测量已开启" : "页面标尺测量未开启"
							}), /* @__PURE__ */ _("span", {
								style: {
									fontSize: 12,
									color: "var(--text-secondary)"
								},
								children: "开启后可直接在PDF页面点击取点，自动按真实纸张物理尺寸与图纸比例换算。"
							})]
						}), /* @__PURE__ */ v("button", {
							type: "button",
							className: b.enabled ? "btn-secondary-sm" : "btn-primary-sm",
							onClick: () => {
								let e = !b.enabled;
								l.setState({
									enabled: e,
									draftPage: null,
									draftPoints: [],
									hoverPoint: null
								}), e && h();
							},
							children: [/* @__PURE__ */ _(s, { size: 13 }), /* @__PURE__ */ _("span", { children: b.enabled ? "关闭测量模式" : "开启并前往页面测量" })]
						})]
					}),
					/* @__PURE__ */ v("div", {
						className: "tool-form-row",
						children: [/* @__PURE__ */ v("div", {
							className: "tool-field",
							children: [/* @__PURE__ */ _("span", { children: "测量模式" }), /* @__PURE__ */ _("div", {
								className: "tool-seg-group",
								children: [
									{
										id: "distance",
										label: "两点距离"
									},
									{
										id: "polyline",
										label: "折线周长"
									},
									{
										id: "area",
										label: "多边形面积"
									}
								].map((e) => /* @__PURE__ */ _("button", {
									type: "button",
									className: `tool-seg-btn${b.toolMode === e.id ? " is-active" : ""}`,
									onClick: () => l.setState({
										toolMode: e.id,
										draftPage: null,
										draftPoints: [],
										hoverPoint: null
									}),
									children: e.label
								}, e.id))
							})]
						}), /* @__PURE__ */ v("div", {
							className: "tool-field",
							style: { maxWidth: 230 },
							children: [/* @__PURE__ */ _("span", { children: "显示单位" }), /* @__PURE__ */ _("div", {
								className: "tool-seg-group",
								children: [
									"mm",
									"cm",
									"inch",
									"pt"
								].map((e) => /* @__PURE__ */ _("button", {
									type: "button",
									className: `tool-seg-btn${b.unit === e ? " is-active" : ""}`,
									onClick: () => l.setState({ unit: e }),
									children: e
								}, e))
							})]
						})]
					}),
					/* @__PURE__ */ v("div", {
						className: "tool-field",
						children: [/* @__PURE__ */ _("span", { children: "图纸比例尺" }), /* @__PURE__ */ v("div", {
							style: {
								display: "flex",
								gap: 6,
								flexWrap: "wrap",
								alignItems: "center"
							},
							children: [x.map((e) => /* @__PURE__ */ v("button", {
								type: "button",
								className: b.scaleDenom === e ? "btn-primary-sm" : "btn-secondary-sm",
								onClick: () => re(e),
								children: ["1比", e]
							}, e)), /* @__PURE__ */ v("div", {
								style: {
									display: "inline-flex",
									alignItems: "center",
									gap: 6,
									marginLeft: 4
								},
								children: [/* @__PURE__ */ _("span", {
									style: {
										fontSize: 12,
										color: "var(--text-secondary)"
									},
									children: "自定义比例1比"
								}), /* @__PURE__ */ _("input", {
									type: "number",
									min: .01,
									step: 1,
									className: "tool-input tabular-nums",
									style: {
										width: 92,
										minHeight: 28,
										padding: "3px 8px"
									},
									value: M,
									onChange: (e) => {
										N(e.target.value);
										let t = Number(e.target.value);
										Number.isFinite(t) && t > 0 && l.setState({ scaleDenom: t });
									}
								})]
							})]
						})]
					}),
					/* @__PURE__ */ v("div", {
						className: "tool-field",
						children: [/* @__PURE__ */ v("div", {
							style: {
								display: "flex",
								justifyContent: "space-between",
								alignItems: "center"
							},
							children: [/* @__PURE__ */ v("span", { children: [
								"已记录测量结果（共",
								$.length,
								"条）"
							] }), $.length > 0 ? /* @__PURE__ */ v("div", {
								style: {
									display: "flex",
									gap: 6
								},
								children: [/* @__PURE__ */ v("button", {
									type: "button",
									className: "btn-ghost-sm",
									onClick: () => void ne(),
									children: [_(P === "all" ? t : n, { size: 12 }), /* @__PURE__ */ _("span", { children: P === "all" ? "已复制" : "复制全部" })]
								}), /* @__PURE__ */ v("button", {
									type: "button",
									className: "btn-ghost-sm",
									onClick: () => l.clearItems(),
									children: [/* @__PURE__ */ _(c, { size: 12 }), /* @__PURE__ */ _("span", { children: "清空全部" })]
								})]
							}) : null]
						}), $.length === 0 ? /* @__PURE__ */ _("div", {
							style: {
								padding: "18px 12px",
								borderRadius: 8,
								border: "1px dashed var(--border-strong)",
								textAlign: "center",
								color: "var(--text-muted)",
								fontSize: 12.5
							},
							children: "暂未记录测量标注。开启标尺模式后在页面直接点击取点即可测量距离、周长与面积。"
						}) : /* @__PURE__ */ _("div", {
							style: {
								border: "1px solid var(--border-subtle)",
								borderRadius: 8,
								maxHeight: 200,
								overflowY: "auto",
								backgroundColor: "var(--bg-surface)"
							},
							children: $.map(({ item: r, metrics: i }) => /* @__PURE__ */ v("div", {
								style: {
									display: "flex",
									alignItems: "center",
									justifyContent: "space-between",
									gap: 8,
									padding: "8px 10px",
									borderBottom: "1px solid var(--border-subtle)",
									fontSize: 12.5
								},
								children: [/* @__PURE__ */ v("div", {
									style: {
										display: "flex",
										alignItems: "center",
										gap: 8,
										flexWrap: "wrap"
									},
									children: [
										/* @__PURE__ */ v("button", {
											type: "button",
											className: "btn-ghost-sm tabular-nums",
											style: {
												height: 22,
												padding: "0 6px",
												backgroundColor: "var(--accent-tint)",
												color: "var(--accent)"
											},
											onClick: () => {
												e.document.goToPage(r.pageNumber), h();
											},
											children: [
												"第",
												r.pageNumber,
												"页"
											]
										}),
										/* @__PURE__ */ _("span", {
											style: {
												fontSize: 11,
												padding: "1px 6px",
												borderRadius: 4,
												color: "#FFFFFF",
												backgroundColor: j(r.kind)
											},
											children: A(r.kind)
										}),
										/* @__PURE__ */ _("strong", {
											className: "tabular-nums",
											style: { color: "var(--text-primary)" },
											children: i.primaryText
										}),
										i.secondaryText ? /* @__PURE__ */ _("span", {
											className: "tabular-nums",
											style: {
												color: "var(--text-muted)",
												fontSize: 11.5
											},
											children: i.secondaryText
										}) : null
									]
								}), /* @__PURE__ */ v("div", {
									style: {
										display: "flex",
										gap: 4
									},
									children: [/* @__PURE__ */ _("button", {
										type: "button",
										className: "btn-ghost-sm",
										title: "复制数值",
										onClick: () => {
											e.host.writeRichClipboard({ text: i.primaryText }), F(r.id), window.setTimeout(() => F(null), 1200);
										},
										children: _(P === r.id ? t : n, { size: 12 })
									}), /* @__PURE__ */ _("button", {
										type: "button",
										className: "btn-ghost-sm",
										title: "删除",
										onClick: () => l.removeItem(r.id),
										children: /* @__PURE__ */ _(c, { size: 12 })
									})]
								})]
							}, r.id))
						})]
					})
				]
			}) : /* @__PURE__ */ _("div", {
				className: "tool-modal-stack",
				style: { gap: 12 },
				children: e.host.isElectron ? /* @__PURE__ */ v(g, { children: [
					/* @__PURE__ */ v("div", {
						style: {
							display: "flex",
							gap: 8,
							alignItems: "center",
							flexWrap: "wrap",
							padding: "10px 12px",
							borderRadius: 8,
							border: "1px solid var(--border-subtle)",
							backgroundColor: "var(--bg-chrome)"
						},
						children: [
							/* @__PURE__ */ _("input", {
								type: "text",
								className: "tool-input",
								style: {
									flex: 1,
									minWidth: 180
								},
								placeholder: "新附件备注说明（可选，单文件上限20MB）",
								value: H,
								onChange: (e) => U(e.target.value)
							}),
							/* @__PURE__ */ v("button", {
								type: "button",
								className: "btn-primary-sm",
								disabled: B,
								onClick: () => void ee(),
								children: [/* @__PURE__ */ _(a, { size: 13 }), /* @__PURE__ */ _("span", { children: B ? "正在写入" : "嵌入本地文件" })]
							}),
							/* @__PURE__ */ v("button", {
								type: "button",
								className: "btn-secondary-sm",
								disabled: R || B,
								onClick: () => void Z(),
								children: [/* @__PURE__ */ _(o, { size: 13 }), /* @__PURE__ */ _("span", { children: "刷新列表" })]
							})
						]
					}),
					R ? /* @__PURE__ */ _("div", {
						style: {
							textAlign: "center",
							padding: 20,
							fontSize: 12.5,
							color: "var(--text-muted)"
						},
						children: "正在扫描PDF内嵌附件…"
					}) : I.length === 0 ? /* @__PURE__ */ _("div", {
						style: {
							padding: "22px 14px",
							borderRadius: 8,
							border: "1px dashed var(--border-strong)",
							textAlign: "center",
							color: "var(--text-muted)",
							fontSize: 12.5
						},
						children: "当前PDF不包含内嵌附件，可点击上方按钮将文档、表格或压缩包直接打包进PDF。"
					}) : /* @__PURE__ */ _("div", {
						style: {
							border: "1px solid var(--border-subtle)",
							borderRadius: 8,
							maxHeight: 260,
							overflowY: "auto",
							backgroundColor: "var(--bg-surface)"
						},
						children: I.map((e) => /* @__PURE__ */ v("div", {
							style: {
								display: "flex",
								alignItems: "center",
								justifyContent: "space-between",
								gap: 10,
								padding: "9px 12px",
								borderBottom: "1px solid var(--border-subtle)"
							},
							children: [/* @__PURE__ */ v("div", {
								style: {
									display: "flex",
									flexDirection: "column",
									gap: 2,
									minWidth: 0
								},
								children: [/* @__PURE__ */ v("div", {
									style: {
										display: "flex",
										alignItems: "center",
										gap: 6
									},
									children: [
										/* @__PURE__ */ _(i, {
											size: 13,
											style: {
												color: "var(--accent)",
												flexShrink: 0
											}
										}),
										/* @__PURE__ */ _("span", {
											style: {
												fontSize: 13,
												fontWeight: 600,
												color: "var(--text-primary)",
												overflow: "hidden",
												textOverflow: "ellipsis",
												whiteSpace: "nowrap"
											},
											children: e.filename || e.name
										}),
										/* @__PURE__ */ _("span", {
											className: "tabular-nums",
											style: {
												fontSize: 11.5,
												color: "var(--text-muted)"
											},
											children: w(e.size)
										})
									]
								}), e.desc ? /* @__PURE__ */ _("span", {
									style: {
										fontSize: 11.5,
										color: "var(--text-secondary)",
										paddingLeft: 19
									},
									children: e.desc
								}) : null]
							}), /* @__PURE__ */ v("div", {
								style: {
									display: "flex",
									gap: 6,
									flexShrink: 0
								},
								children: [/* @__PURE__ */ v("button", {
									type: "button",
									className: "btn-secondary-sm",
									disabled: B,
									onClick: () => void Q(e),
									children: [/* @__PURE__ */ _(r, { size: 12 }), /* @__PURE__ */ _("span", { children: "提取保存" })]
								}), /* @__PURE__ */ _("button", {
									type: "button",
									className: "btn-ghost-sm",
									disabled: B,
									title: "从PDF删除附件",
									onClick: () => void te(e),
									children: /* @__PURE__ */ _(c, { size: 13 })
								})]
							})]
						}, e.name))
					}),
					W ? /* @__PURE__ */ _("div", {
						className: "tool-error-banner",
						children: W
					}) : null,
					K ? /* @__PURE__ */ _("div", {
						className: "tool-success-banner",
						children: K
					}) : null
				] }) : /* @__PURE__ */ _("div", {
					className: "tool-error-banner",
					children: "读写PDF内嵌附件需要桌面端本地Python处理引擎，当前浏览器环境仅支持标尺测量功能。"
				})
			}),
			/* @__PURE__ */ _("div", {
				className: "tool-modal-actions",
				children: /* @__PURE__ */ _("button", {
					type: "button",
					className: "hub-btn",
					onClick: h,
					children: "关闭"
				})
			})
		]
	});
}
function I({ ctx: e, store: t, onBeforeOpen: n }) {
	let r = m((t) => e.slots.subscribe(t), () => e.slots.getActiveToolModalId()), i = m((t) => e.document.subscribe(t), () => e.document.getSnapshot()), a = m((e) => t.subscribe(e), () => t.getSnapshot());
	return i.isOpen ? /* @__PURE__ */ v("button", {
		type: "button",
		className: `toolbar-plugin-btn${r === b || a.enabled ? " is-active" : ""}`,
		title: "测量PDF页面真实物理距离周长面积，并管理内嵌附件",
		onClick: () => {
			r !== b && n(), e.slots.openToolModal(r === b ? null : b);
		},
		children: [/* @__PURE__ */ _(s, { size: 15 }), /* @__PURE__ */ _("span", { children: a.enabled ? "标尺测量中" : "标尺与附件" })]
	}) : null;
}
var L = {
	name: y,
	inject: [
		"document",
		"slots",
		"host"
	],
	apply(e) {
		let t = new M(), n = "measure", r = () => {
			let n = e.document.getSnapshot();
			t.switchDocKey(n.activeTabId || n.fingerprint || "default");
		};
		r();
		let i = e.document.subscribe(r), a = (e) => {
			let n = t.getSnapshot();
			n.enabled && (e.key === "Escape" ? n.draftPoints.length > 0 ? (e.preventDefault(), t.cancelDraft()) : t.setState({ enabled: !1 }) : e.key === "Enter" && n.draftPoints.length >= 2 ? (e.preventDefault(), t.commitDraft()) : e.key === "Backspace" && n.draftPoints.length > 0 && (e.preventDefault(), t.popDraftPoint()));
		};
		typeof window < "u" && window.addEventListener("keydown", a), e.effect(() => () => {
			i(), typeof window < "u" && window.removeEventListener("keydown", a), t.dispose();
		}), e.slots.registerToolbarItem(e, {
			id: `${y}.btn`,
			pluginId: y,
			order: 81,
			placement: "ribbon",
			label: "标尺与附件",
			render: () => /* @__PURE__ */ _(I, {
				ctx: e,
				store: t,
				onBeforeOpen: () => {
					n = "measure";
				}
			})
		}), e.slots.registerPageOverlay(e, {
			id: `${y}.overlay`,
			pluginId: y,
			order: 28,
			render: (n) => /* @__PURE__ */ _(P, {
				ctx: e,
				store: t,
				info: n
			})
		}), e.slots.registerToolModal(e, {
			id: b,
			pluginId: y,
			order: 81,
			title: "标尺测量与PDF附件管理",
			summary: "在PDF页面直接测量物理距离、折线周长与多边形面积，并查看提取或嵌入PDF内嵌附件",
			requiresOpenDocument: !0,
			icon: /* @__PURE__ */ _(s, { size: 16 }),
			render: (r) => /* @__PURE__ */ _(F, {
				ctx: e,
				store: t,
				initialTab: n,
				onClose: r
			})
		}), e.slots.registerContextMenuItem?.(e, {
			id: `${y}.menu.measure`,
			pluginId: y,
			group: "plugin",
			order: 30,
			scopes: ["page"],
			label: () => t.getSnapshot().enabled ? "退出标尺测量模式" : "开启页面标尺测量",
			onSelect: () => {
				let e = t.getSnapshot();
				t.setState({
					enabled: !e.enabled,
					draftPage: null,
					draftPoints: [],
					hoverPoint: null
				});
			}
		}), e.slots.registerContextMenuItem?.(e, {
			id: `${y}.menu.attachments`,
			pluginId: y,
			group: "plugin",
			order: 31,
			scopes: ["page"],
			label: "管理PDF内嵌附件",
			onSelect: () => {
				n = "attachments", e.slots.openToolModal(b);
			}
		});
	}
}, R = L, z = {
	id: "ext.measure-attachments",
	name: "标尺测量与PDF附件管理",
	version: "1.0.0",
	author: "官方扩展",
	category: "pdfexpert",
	defaultEnabled: !1,
	canDisable: !0,
	summary: "在PDF页面按真实纸张物理尺寸与图纸比例离线测量距离、折线周长和多边形面积，并查看、提取、嵌入或删除PDF内嵌附件。",
	capabilities: [
		"两点距离、折线周长与多边形面积离线测量",
		"支持mm、cm、inch、pt单位与自定义图纸比例",
		"查看提取、本地嵌入与删除PDF内嵌附件"
	],
	inject: [
		"document",
		"slots",
		"host"
	],
	requirements: ["需要本机 Python 3.10+"],
	requiredDeps: ["python-pdf"],
	source: "marketplace",
	plugin: L
};
export { z as default, z as manifest, R as plugin };
