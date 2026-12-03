// @batpdf-manifest {"id":"ext.page-organizer","name":"页面编排工作台","version":"1.0.0","author":"官方扩展","category":"pdfexpert","summary":"支持缩略图拖拽重排、奇偶反选、批量旋转复制删除、插入空白页及合并外部PDF页面。","capabilities":["拖拽重排与单页批量处理","奇偶反选与页面复制","提取所选页与插入外部PDF"],"inject":["document","slots","host"]}
var e = globalThis.__BATPDF_SDK__.pdfjsLib.getDocument, t = globalThis.__BATPDF_SDK__.lucideReact, n = t.ArrowLeft, r = t.ArrowRight, i = t.CheckSquare, a = t.CopyPlus, o = t.Download, s = t.FilePlus2, c = t.FolderPlus, l = t.LayoutGrid, u = t.RotateCcw, d = t.RotateCw, f = t.Square, p = t.Trash2, m = globalThis.__BATPDF_SDK__.pdfLib, h = m.PDFDocument, g = m.degrees, _ = globalThis.__BATPDF_SDK__.React, v = _.useEffect, y = _.useRef, b = _.useState, x = _.useSyncExternalStore, S = globalThis.__BATPDF_SDK__.jsxRuntime, C = S.jsx, w = S.jsxs;
// src/plugins/pdfexpert/pageOrganizerPlugin.tsx
function T(e) {
	return `${e}_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
}
function E(e) {
	return Array.from({ length: e }, (e, t) => {
		let n = t + 1;
		return {
			key: T(`src_${n}`),
			kind: "source",
			sourceId: "main",
			sourcePageNumber: n,
			extraRotation: 0,
			selected: !1,
			thumbKey: `main:${n}`
		};
	});
}
async function D(t, n, r) {
	let i = [];
	if (typeof document > "u") return i;
	let a = typeof window < "u" ? new URL("./pdfjs/", window.location.href).href : void 0, o = e({
		data: t.slice(),
		...a ? {
			cMapUrl: `${a}cmaps/`,
			cMapPacked: !0,
			standardFontDataUrl: `${a}standard_fonts/`,
			wasmUrl: `${a}wasm/`,
			iccUrl: `${a}iccs/`
		} : {}
	});
	try {
		let e = await o.promise, t = Math.min(r, e.numPages);
		for (let r = 1; r <= t; r++) try {
			let t = await e.getPage(r), a = t.getViewport({ scale: .32 }), o = document.createElement("canvas");
			o.width = Math.max(1, Math.floor(a.width)), o.height = Math.max(1, Math.floor(a.height));
			let s = o.getContext("2d");
			if (!s) continue;
			await t.render({
				canvasContext: s,
				canvas: o,
				viewport: a
			}).promise;
			let c = await new Promise((e) => {
				o.toBlob((t) => e(t), "image/png");
			});
			if (!c) continue;
			i.push({
				thumbKey: `${n}:${r}`,
				url: URL.createObjectURL(c)
			});
		} catch {}
	} finally {
		await o.destroy().catch(() => {});
	}
	return i;
}
async function O(e, t, n, r, i, a) {
	if (!e.host.isElectron) return null;
	let o = Array.from(n.keys()), s = /* @__PURE__ */ new Map(), c = [];
	o.forEach((e) => {
		let t = n.get(e);
		t && (s.set(e, c.length), c.push({
			name: t.name,
			bytes: t.bytes
		}));
	});
	let l = r.map((e) => ({
		kind: e.kind,
		sourceIndex: e.kind === "source" && e.sourceId && e.sourceId !== "main" ? s.get(e.sourceId) ?? -1 : -1,
		pageNumber: e.sourcePageNumber ?? 1,
		extraRotation: e.extraRotation || 0
	})), u = await e.host.runPythonPdfTool({
		action: "organize-pages",
		inputBytes: t,
		options: {
			operations: l,
			files: c,
			blankWidth: i,
			blankHeight: a
		}
	});
	if (!u.ok || !u.outputBytes) throw Error(u.error || "Python 页面编排失败");
	return {
		bytes: u.outputBytes,
		hasSignatures: !!(u.data ?? {}).hasSignatures
	};
}
async function k(e, t, n, r, i, a) {
	let o = await O(e, t, n, r, i, a);
	if (o) return o;
	let s = await h.load(t), c = /* @__PURE__ */ new Map([["main", s]]), l = await h.create();
	for (let e of r) if (e.kind === "source" && e.sourcePageNumber) {
		let t = e.sourceId || "main", r = c.get(t);
		if (!r) {
			let e = n.get(t);
			if (!e) continue;
			r = await h.load(e.bytes), c.set(t, r);
		}
		let [i] = await l.copyPages(r, [e.sourcePageNumber - 1]), a = i.getRotation().angle || 0;
		e.extraRotation % 360 != 0 && i.setRotation(g(((a + e.extraRotation) % 360 + 360) % 360)), l.addPage(i);
	} else {
		let t = l.addPage([i, a]);
		e.extraRotation % 360 != 0 && t.setRotation(g((e.extraRotation % 360 + 360) % 360));
	}
	return {
		bytes: await l.save(),
		hasSignatures: !1
	};
}
function A({ ctx: e, onClose: t }) {
	let l = x((t) => e.document.subscribe(t), () => e.document.getSnapshot()), [m, g] = b(() => l.isOpen ? E(l.pageCount) : []), [_, S] = b({}), [O, A] = b(null), [j, M] = b(null), [N, P] = b(null), [F, I] = b(!1), [L, R] = b(!1), [z, B] = b(null), [V, H] = b(null), U = y(/* @__PURE__ */ new Map()), W = y(/* @__PURE__ */ new Map()), G = y(!0);
	if (v(() => (G.current = !0, () => {
		G.current = !1;
		for (let e of U.current.values()) URL.revokeObjectURL(e);
		U.current.clear();
	}), []), v(() => {
		if (W.current.clear(), g(l.isOpen ? E(l.pageCount) : []), P(null), B(null), H(null), R(!1), l.isOpen && e.host.isElectron) {
			let t = e.document.getRawBytes();
			if (t) {
				let n = !1;
				return e.host.runPythonPdfTool({
					action: "inspect-security",
					inputBytes: t
				}).then((e) => {
					!n && e.ok && e.data?.hasSignatures && R(!0);
				}).catch(() => {}), () => {
					n = !0;
				};
			}
		}
	}, [
		e,
		l.fingerprint,
		l.pageCount,
		l.isOpen
	]), v(() => {
		if (!l.isOpen || l.pageCount <= 0) return;
		let t = !1;
		for (let [e, t] of U.current.entries()) e.startsWith("main:") && (URL.revokeObjectURL(t), U.current.delete(e));
		S((e) => {
			let t = {};
			for (let [n, r] of Object.entries(e)) n.startsWith("main:") || (t[n] = r);
			return t;
		});
		async function n() {
			let n = Array.from({ length: l.pageCount }, (e, t) => t + 1);
			for (let r = 0; r < n.length; r += 3) {
				if (t) return;
				let i = n.slice(r, r + 3), a = await Promise.all(i.map(async (t) => {
					try {
						let n = await e.document.renderPageToPngBytes(t, .32);
						if (!n) return {
							pageNumber: t,
							url: null
						};
						let r = new Uint8Array(n.byteLength);
						r.set(n);
						let i = new Blob([r.buffer], { type: "image/png" });
						return {
							pageNumber: t,
							url: URL.createObjectURL(i)
						};
					} catch {
						return {
							pageNumber: t,
							url: null
						};
					}
				}));
				if (t) {
					for (let e of a) e.url && URL.revokeObjectURL(e.url);
					return;
				}
				let o = {};
				for (let e of a) if (e.url) {
					let t = `main:${e.pageNumber}`;
					U.current.set(t, e.url), o[t] = e.url;
				}
				Object.keys(o).length > 0 && S((e) => ({
					...e,
					...o
				}));
			}
		}
		return n(), () => {
			t = !0;
		};
	}, [
		e,
		l.fingerprint,
		l.isOpen,
		l.pageCount
	]), !l.isOpen) return /* @__PURE__ */ C("p", {
		className: "sidebar-empty",
		children: "请先打开一个PDF文档后再进行页面编排。"
	});
	let K = l.basePageWidth || 595.28, q = l.basePageHeight || 841.89, J = m.filter((e) => e.selected), Y = m.length > 0 && J.length === m.length, X = (e, t) => {
		let n = !!t?.shiftKey, r = !!(t?.metaKey || t?.ctrlKey);
		n && N ? g((t) => {
			let n = t.findIndex((e) => e.key === N), i = t.findIndex((t) => t.key === e);
			if (n === -1 || i === -1) return t.map((t) => t.key === e ? {
				...t,
				selected: !t.selected
			} : t);
			let a = Math.min(n, i), o = Math.max(n, i);
			return t.map((e, t) => {
				let n = t >= a && t <= o;
				return {
					...e,
					selected: r && e.selected || n
				};
			});
		}) : (P(e), g((t) => t.map((t) => t.key === e ? {
			...t,
			selected: !t.selected
		} : t)));
	}, ee = () => {
		let e = !Y;
		g((t) => t.map((t) => ({
			...t,
			selected: e
		})));
	}, te = () => {
		g((e) => e.map((e, t) => ({
			...e,
			selected: (t + 1) % 2 == 1
		})));
	}, ne = () => {
		g((e) => e.map((e, t) => ({
			...e,
			selected: (t + 1) % 2 == 0
		})));
	}, re = () => {
		g((e) => e.map((e) => ({
			...e,
			selected: !e.selected
		})));
	}, ie = (e, t = 90) => {
		g((n) => n.map((n) => n.key === e ? {
			...n,
			extraRotation: ((n.extraRotation + t) % 360 + 360) % 360
		} : n));
	}, Z = (e) => {
		J.length !== 0 && g((t) => t.map((t) => t.selected ? {
			...t,
			extraRotation: ((t.extraRotation + e) % 360 + 360) % 360
		} : t));
	}, Q = (e, t) => {
		let n = e + t;
		n < 0 || n >= m.length || g((t) => {
			let r = [...t], [i] = r.splice(e, 1);
			return r.splice(n, 0, i), r;
		});
	}, ae = (e, t) => {
		e !== t && g((n) => {
			let r = n.findIndex((t) => t.key === e), i = n.findIndex((e) => e.key === t);
			if (r === -1 || i === -1) return n;
			let a = [...n], [o] = a.splice(r, 1);
			return a.splice(i, 0, o), a;
		});
	}, oe = (e) => {
		let t = m[e];
		if (!t) return;
		let n = {
			...t,
			key: T("dup"),
			selected: !1
		};
		H(null), g((t) => {
			let r = [...t];
			return r.splice(e + 1, 0, n), r;
		});
	}, se = () => {
		J.length !== 0 && (H(null), g((e) => {
			let t = [];
			for (let n of e) t.push(n), n.selected && t.push({
				...n,
				key: T("dup"),
				selected: !1
			});
			return t;
		}), B(`已复制选中的${J.length}页。`));
	}, ce = (e) => {
		m.length <= 1 ? H("文档至少需要保留1页，无法全部删除。") : (H(null), g((t) => t.filter((t) => t.key !== e)));
	}, le = () => {
		J.length !== 0 && (m.length - J.length < 1 ? H("文档至少需要保留1页，无法全部删除。") : (H(null), g((e) => e.filter((e) => !e.selected)), B(`已删除选中的${J.length}页。`)));
	}, $ = (e) => {
		let t = {
			key: T("blank"),
			kind: "blank",
			extraRotation: 0,
			selected: !1
		};
		H(null), g((n) => {
			if (e === null || e < 0 || e >= n.length) return [...n, t];
			let r = [...n];
			return r.splice(e + 1, 0, t), r;
		});
	}, ue = async () => {
		if (F) return;
		H(null), B(null);
		let t = await e.host.pickMultipleFiles({
			title: "选择要插入的PDF文档",
			accept: ".pdf,application/pdf",
			extensions: ["pdf"],
			filters: [{
				name: "PDF文档",
				extensions: ["pdf"]
			}]
		});
		if (t.length !== 0) {
			I(!0);
			try {
				let e = [], n = [];
				for (let r of t) {
					let t = (await h.load(r.bytes)).getPageCount();
					if (t <= 0) continue;
					let i = T("extpdf");
					W.current.set(i, {
						name: r.name,
						bytes: r.bytes
					}), n.push({
						sourceId: i,
						bytes: r.bytes,
						pageCount: t
					});
					for (let n = 1; n <= t; n++) e.push({
						key: T(`ext_${n}`),
						kind: "source",
						sourceId: i,
						sourceLabel: r.name,
						sourcePageNumber: n,
						extraRotation: 0,
						selected: !1,
						thumbKey: `${i}:${n}`
					});
				}
				if (e.length > 0) {
					g((t) => {
						let n = -1;
						if (t.forEach((e, t) => {
							e.selected && (n = t);
						}), n === -1) return [...t, ...e];
						let r = [...t];
						return r.splice(n + 1, 0, ...e), r;
					}), B(`已从外部PDF插入${e.length}页。`);
					for (let e of n) D(e.bytes, e.sourceId, e.pageCount).then((e) => {
						if (!G.current) {
							for (let t of e) URL.revokeObjectURL(t.url);
							return;
						}
						let t = {};
						for (let n of e) U.current.set(n.thumbKey, n.url), t[n.thumbKey] = n.url;
						Object.keys(t).length > 0 && S((e) => ({
							...e,
							...t
						}));
					});
				}
			} catch (e) {
				H(e instanceof Error ? e.message : "读取外部PDF失败。");
			} finally {
				I(!1);
			}
		}
	}, de = () => {
		W.current.clear(), g(E(l.pageCount)), B(null), H(null);
	}, fe = async () => {
		if (J.length === 0 || F) return;
		let t = e.document.getRawBytes();
		if (!t) H("未能获取当前PDF原始数据。");
		else {
			I(!0), H(null), B(null);
			try {
				let { bytes: n } = await k(e, t, W.current, J, K, q), r = l.fileName.replace(/\.pdf$/i, "") || "document";
				await e.host.saveBinaryFile(`${r}_extracted.pdf`, n, [{
					name: "PDF文档",
					extensions: ["pdf"]
				}]) && B(`已成功导出选中的${J.length}页。`);
			} catch (e) {
				H(e instanceof Error ? e.message : "提取页面失败。");
			} finally {
				I(!1);
			}
		}
	}, pe = async () => {
		if (m.length === 0 || F) return;
		let n = e.document.acquireHandle?.(), r = n ? e.document.getRawBytesFor?.(n) ?? e.document.getRawBytes() : e.document.getRawBytes();
		if (!r) H("未能获取当前PDF原始数据。");
		else {
			I(!0), H(null), B(null);
			try {
				let { bytes: i } = await k(e, r, W.current, m, K, q), a = /* @__PURE__ */ new Map();
				m.forEach((e, t) => {
					e.kind !== "source" || typeof e.sourcePageNumber != "number" || e.sourceId && e.sourceId !== "main" || a.has(e.sourcePageNumber) || a.set(e.sourcePageNumber, t + 1);
				}), e.document.commitToHandle && n ? await e.document.commitToHandle(n, i, void 0, {
					label: "页面编排调整",
					pageMap: a
				}) : await e.document.replaceDocumentBytes(i), t();
			} catch (e) {
				H(e instanceof Error ? e.message : "应用页面编排失败。");
			} finally {
				I(!1);
			}
		}
	};
	return /* @__PURE__ */ w("div", {
		style: {
			display: "flex",
			flexDirection: "column",
			gap: 12
		},
		children: [
			/* @__PURE__ */ w("div", {
				style: {
					display: "flex",
					flexWrap: "wrap",
					alignItems: "center",
					justifyContent: "space-between",
					gap: 8,
					paddingBottom: 10,
					borderBottom: "1px solid var(--border-subtle)"
				},
				children: [/* @__PURE__ */ w("div", {
					style: {
						display: "flex",
						alignItems: "center",
						gap: 6,
						flexWrap: "wrap"
					},
					children: [
						/* @__PURE__ */ w("button", {
							type: "button",
							className: "btn-secondary-sm",
							disabled: F,
							onClick: ee,
							children: [C(Y ? i : f, { size: 14 }), /* @__PURE__ */ C("span", { children: Y ? "取消全选" : "全选" })]
						}),
						/* @__PURE__ */ C("button", {
							type: "button",
							className: "btn-secondary-sm",
							disabled: F,
							onClick: te,
							children: /* @__PURE__ */ C("span", { children: "选奇数页" })
						}),
						/* @__PURE__ */ C("button", {
							type: "button",
							className: "btn-secondary-sm",
							disabled: F,
							onClick: ne,
							children: /* @__PURE__ */ C("span", { children: "选偶数页" })
						}),
						/* @__PURE__ */ C("button", {
							type: "button",
							className: "btn-secondary-sm",
							disabled: F,
							onClick: re,
							children: /* @__PURE__ */ C("span", { children: "反选" })
						}),
						/* @__PURE__ */ w("button", {
							type: "button",
							className: "btn-secondary-sm",
							disabled: F,
							onClick: () => $(null),
							children: [/* @__PURE__ */ C(s, { size: 14 }), /* @__PURE__ */ C("span", { children: "插入空白页" })]
						}),
						/* @__PURE__ */ w("button", {
							type: "button",
							className: "btn-secondary-sm",
							disabled: F,
							onClick: () => void ue(),
							children: [/* @__PURE__ */ C(c, { size: 14 }), /* @__PURE__ */ C("span", { children: "插入外部PDF" })]
						}),
						/* @__PURE__ */ w("button", {
							type: "button",
							className: "btn-secondary-sm",
							disabled: F,
							onClick: de,
							children: [/* @__PURE__ */ C(u, { size: 14 }), /* @__PURE__ */ C("span", { children: "重置" })]
						})
					]
				}), /* @__PURE__ */ w("div", {
					style: {
						display: "flex",
						alignItems: "center",
						gap: 10
					},
					children: [/* @__PURE__ */ w("span", {
						className: "form-hint tabular-nums",
						children: [
							"共",
							m.length,
							"页 已选",
							J.length,
							"页"
						]
					}), /* @__PURE__ */ C("button", {
						type: "button",
						className: "btn-primary",
						style: {
							height: 32,
							padding: "0 14px",
							fontSize: 13
						},
						disabled: F || m.length === 0,
						onClick: () => void pe(),
						children: F ? "正在应用" : "应用到当前文档"
					})]
				})]
			}),
			J.length > 0 ? /* @__PURE__ */ w("div", {
				style: {
					display: "flex",
					flexWrap: "wrap",
					alignItems: "center",
					gap: 6,
					padding: "8px 10px",
					borderRadius: 8,
					backgroundColor: "var(--bg-chrome)",
					border: "1px solid var(--border-subtle)"
				},
				children: [
					/* @__PURE__ */ w("span", {
						className: "form-label tabular-nums",
						children: [
							"已选",
							J.length,
							"页批量操作"
						]
					}),
					/* @__PURE__ */ w("button", {
						type: "button",
						className: "btn-secondary-sm",
						disabled: F,
						onClick: () => Z(-90),
						children: [/* @__PURE__ */ C(u, { size: 13 }), /* @__PURE__ */ C("span", { children: "批量左旋" })]
					}),
					/* @__PURE__ */ w("button", {
						type: "button",
						className: "btn-secondary-sm",
						disabled: F,
						onClick: () => Z(90),
						children: [/* @__PURE__ */ C(d, { size: 13 }), /* @__PURE__ */ C("span", { children: "批量右旋" })]
					}),
					/* @__PURE__ */ w("button", {
						type: "button",
						className: "btn-secondary-sm",
						disabled: F,
						onClick: se,
						children: [/* @__PURE__ */ C(a, { size: 13 }), /* @__PURE__ */ C("span", { children: "复制选中页" })]
					}),
					/* @__PURE__ */ w("button", {
						type: "button",
						className: "btn-secondary-sm",
						disabled: F,
						onClick: () => void fe(),
						children: [/* @__PURE__ */ C(o, { size: 13 }), /* @__PURE__ */ C("span", { children: "提取选中页" })]
					}),
					/* @__PURE__ */ w("button", {
						type: "button",
						className: "btn-secondary-sm",
						style: { color: "var(--danger)" },
						disabled: F || m.length - J.length < 1,
						onClick: le,
						children: [/* @__PURE__ */ C(p, { size: 13 }), /* @__PURE__ */ C("span", { children: "批量删除" })]
					})
				]
			}) : null,
			L ? /* @__PURE__ */ C("div", {
				className: "ai-test-banner is-err",
				children: "检测到当前文档带有数字签名，直接应用页面调整将会使原有签名失效，建议先另存为副本。"
			}) : null,
			V ? /* @__PURE__ */ C("p", {
				className: "form-error-text",
				children: V
			}) : null,
			z ? /* @__PURE__ */ C("p", {
				className: "form-hint",
				style: { color: "var(--success)" },
				children: z
			}) : null,
			/* @__PURE__ */ C("div", {
				style: {
					display: "grid",
					gridTemplateColumns: "repeat(auto-fill, minmax(162px, 1fr))",
					gap: 12,
					maxHeight: "54vh",
					overflowY: "auto",
					padding: 4
				},
				children: m.map((e, t) => {
					let o = e.kind === "source" && e.thumbKey ? _[e.thumbKey] : void 0;
					return /* @__PURE__ */ w("div", {
						draggable: !F,
						onDragStart: (t) => {
							A(e.key), t.dataTransfer.effectAllowed = "move", t.dataTransfer.setData("text/plain", e.key);
						},
						onDragOver: (t) => {
							t.preventDefault(), t.dataTransfer.dropEffect = "move", j !== e.key && M(e.key);
						},
						onDragLeave: () => {
							j === e.key && M(null);
						},
						onDrop: (t) => {
							t.preventDefault();
							let n = O || t.dataTransfer.getData("text/plain");
							n && ae(n, e.key), A(null), M(null);
						},
						onDragEnd: () => {
							A(null), M(null);
						},
						style: {
							display: "flex",
							flexDirection: "column",
							gap: 8,
							padding: 10,
							borderRadius: 8,
							cursor: F ? "default" : "grab",
							opacity: O === e.key ? .5 : 1,
							backgroundColor: e.selected ? "var(--accent-tint)" : "var(--bg-chrome)",
							border: j === e.key && O !== e.key ? "2px dashed var(--accent)" : e.selected ? "1px solid var(--accent)" : "1px solid var(--border-subtle)"
						},
						children: [
							/* @__PURE__ */ w("div", {
								style: {
									display: "flex",
									alignItems: "center",
									justifyContent: "space-between",
									gap: 6
								},
								children: [/* @__PURE__ */ w("button", {
									type: "button",
									className: "btn-ghost-sm",
									style: {
										padding: "0 4px",
										color: "var(--text-primary)"
									},
									onClick: (t) => X(e.key, t),
									children: [e.selected ? /* @__PURE__ */ C(i, {
										size: 14,
										color: "var(--accent)"
									}) : /* @__PURE__ */ C(f, {
										size: 14,
										color: "var(--text-muted)"
									}), /* @__PURE__ */ C("span", {
										className: "tabular-nums",
										children: e.kind === "blank" ? `第${t + 1}位 空白` : e.sourceId && e.sourceId !== "main" ? `外第${e.sourcePageNumber}页` : `第${e.sourcePageNumber}页`
									})]
								}), e.extraRotation > 0 ? /* @__PURE__ */ w("span", {
									className: "form-hint tabular-nums",
									style: { fontSize: 12 },
									children: [e.extraRotation, "度"]
								}) : null]
							}),
							/* @__PURE__ */ C("div", {
								onClick: (t) => X(e.key, t),
								style: {
									height: 164,
									borderRadius: 6,
									backgroundColor: "#FFFFFF",
									border: "1px solid var(--border-subtle)",
									display: "flex",
									alignItems: "center",
									justifyContent: "center",
									overflow: "hidden",
									cursor: "pointer"
								},
								children: e.kind === "blank" ? /* @__PURE__ */ C("span", {
									style: {
										fontSize: 12,
										color: "#6C7687",
										transform: `rotate(${e.extraRotation}deg)`,
										transition: "transform 150ms ease"
									},
									children: "空白页"
								}) : o ? /* @__PURE__ */ C("img", {
									src: o,
									alt: `第${t + 1}页缩略图`,
									draggable: !1,
									style: {
										maxWidth: "92%",
										maxHeight: "92%",
										objectFit: "contain",
										transform: `rotate(${e.extraRotation}deg)`,
										transition: "transform 150ms ease"
									}
								}) : null
							}),
							/* @__PURE__ */ w("div", {
								style: {
									display: "flex",
									alignItems: "center",
									justifyContent: "space-between",
									gap: 2
								},
								children: [
									/* @__PURE__ */ C("button", {
										type: "button",
										className: "icon-btn-sm",
										disabled: F || t === 0,
										title: "向前移动",
										"aria-label": "向前移动",
										onClick: () => Q(t, -1),
										children: /* @__PURE__ */ C(n, { size: 13 })
									}),
									/* @__PURE__ */ C("button", {
										type: "button",
										className: "icon-btn-sm",
										disabled: F || t === m.length - 1,
										title: "向后移动",
										"aria-label": "向后移动",
										onClick: () => Q(t, 1),
										children: /* @__PURE__ */ C(r, { size: 13 })
									}),
									/* @__PURE__ */ C("button", {
										type: "button",
										className: "icon-btn-sm",
										disabled: F,
										title: "旋转90度",
										"aria-label": "旋转90度",
										onClick: () => ie(e.key, 90),
										children: /* @__PURE__ */ C(d, { size: 13 })
									}),
									/* @__PURE__ */ C("button", {
										type: "button",
										className: "icon-btn-sm",
										disabled: F,
										title: "复制页面",
										"aria-label": "复制页面",
										onClick: () => oe(t),
										children: /* @__PURE__ */ C(a, { size: 13 })
									}),
									/* @__PURE__ */ C("button", {
										type: "button",
										className: "icon-btn-sm",
										disabled: F,
										title: "在此页后插入空白页",
										"aria-label": "在此页后插入空白页",
										onClick: () => $(t),
										children: /* @__PURE__ */ C(s, { size: 13 })
									}),
									/* @__PURE__ */ C("button", {
										type: "button",
										className: "icon-btn-sm annotation-delete-btn",
										disabled: F || m.length <= 1,
										title: "删除页面",
										"aria-label": "删除页面",
										onClick: () => ce(e.key),
										children: /* @__PURE__ */ C(p, { size: 13 })
									})
								]
							})
						]
					}, e.key);
				})
			})
		]
	});
}
function j({ ctx: e }) {
	return /* @__PURE__ */ w("button", {
		type: "button",
		className: "toolbar-plugin-btn",
		disabled: !x((t) => e.document.subscribe(t), () => e.document.getSnapshot()).isOpen,
		title: "页面排序、拖拽、复制、插入外部PDF与提取",
		onClick: () => e.slots.openToolModal("ext.page-organizer.modal"),
		children: [/* @__PURE__ */ C(l, { size: 15 }), /* @__PURE__ */ C("span", { children: "页面编排" })]
	});
}
var M = {
	name: "ext.page-organizer",
	inject: [
		"document",
		"slots",
		"host"
	],
	apply(e) {
		e.slots.registerToolbarItem(e, {
			id: "ext.page-organizer.toolbar",
			pluginId: "ext.page-organizer",
			order: 42,
			label: "页面编排",
			render: () => /* @__PURE__ */ C(j, { ctx: e })
		}), e.slots.registerToolModal(e, {
			id: "ext.page-organizer.modal",
			pluginId: "ext.page-organizer",
			order: 20,
			title: "页面编排",
			summary: "支持拖拽排序、页面复制、批量旋转删除、插入外部PDF与提取页面",
			requiresOpenDocument: !0,
			icon: /* @__PURE__ */ C(l, { size: 16 }),
			render: (t) => /* @__PURE__ */ C(A, {
				ctx: e,
				onClose: t
			})
		});
	}
}, N = M, P = {
	id: "ext.page-organizer",
	name: "页面编排工作台",
	version: "1.0.0",
	author: "官方扩展",
	category: "pdfexpert",
	defaultEnabled: !1,
	canDisable: !0,
	summary: "支持缩略图拖拽重排、奇偶反选、批量旋转复制删除、插入空白页及合并外部PDF页面。",
	capabilities: [
		"拖拽重排与单页批量处理",
		"奇偶反选与页面复制",
		"提取所选页与插入外部PDF"
	],
	inject: [
		"document",
		"slots",
		"host"
	],
	source: "marketplace",
	plugin: M
};
export { P as default, P as manifest, N as plugin };
