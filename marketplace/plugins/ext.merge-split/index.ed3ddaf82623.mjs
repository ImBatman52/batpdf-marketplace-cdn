// @batpdf-manifest {"id":"ext.merge-split","name":"合并拆分PDF","version":"1.0.0","author":"官方扩展","category":"ilovepdf","summary":"支持多文件拖拽排序与页码范围挑选合并，以及按目录章节、页码范围或固定间隔拆分PDF。","capabilities":["拖拽排序与按页合并PDF","按目录章节自动拆分","页码范围与固定间隔拆分"],"inject":["document","slots","host"]}
// \0batpdf-sdk:lucide-react
var e = globalThis.__BATPDF_SDK__.lucideReact, t = e.ArrowDown, n = e.ArrowUp, r = e.BookOpen, i = e.FilePlus2, a = e.Files, o = e.FolderOpen, s = e.GripVertical, ee = e.Scissors, te = e.Trash2, c = globalThis.__BATPDF_SDK__.pdfLib.PDFDocument, l = globalThis.__BATPDF_SDK__.React, u = l.useState, d = l.useSyncExternalStore, f = globalThis.__BATPDF_SDK__.jsxRuntime, p = f.jsx, m = f.jsxs, h = "ext.merge-split.modal";
function g(e) {
	return e < 1024 ? `${e}B` : e < 1048576 ? `${(e / 1024).toFixed(1)}KB` : `${(e / 1048576).toFixed(2)}MB`;
}
function ne(e) {
	return e.replace(/\.pdf$/i, "") || "文档";
}
function re(e) {
	return e.replace(/[\\/:*?"<>|\r\n\t]+/g, "_").replace(/\s+/g, "").slice(0, 28) || "章节";
}
function _(e, t) {
	let n = e.replace(/[，、\s]+/g, ",").replace(/^,+|,+$/g, "");
	if (!n) throw Error("请输入页码范围，如1-3,5");
	let r = [], i = n.split(",").filter(Boolean);
	for (let e of i) if (e.includes("-")) {
		let n = e.split("-");
		if (n.length !== 2 || !n[0] || !n[1]) throw Error(`页码区间格式无效(${e})`);
		let i = Number.parseInt(n[0], 10), a = Number.parseInt(n[1], 10);
		if (!Number.isInteger(i) || !Number.isInteger(a) || i < 1 || a < 1 || i > t || a > t) throw Error(`页码超出1至${t}范围(${e})`);
		if (i <= a) for (let e = i; e <= a; e++) r.push(e);
		else for (let e = i; e >= a; e--) r.push(e);
	} else {
		let n = Number.parseInt(e, 10);
		if (!Number.isInteger(n) || n < 1 || n > t) throw Error(`页码超出1至${t}范围(${e})`);
		r.push(n);
	}
	if (r.length === 0) throw Error("未解析出有效页码");
	return r;
}
function ie(e, t) {
	let n = e.filter((e) => typeof e.pageNumber == "number" && e.pageNumber >= 1 && e.pageNumber <= t).sort((e, t) => e.pageNumber - t.pageNumber), r = [];
	for (let e of n) {
		let t = r[r.length - 1];
		t && t.startPage === e.pageNumber || r.push({
			title: e.title || `第${e.pageNumber}页`,
			startPage: e.pageNumber
		});
	}
	if (r.length === 0) return [];
	let i = [];
	r[0].startPage > 1 && i.push({
		title: "前置页面",
		startPage: 1,
		endPage: r[0].startPage - 1
	});
	for (let e = 0; e < r.length; e++) {
		let n = r[e].startPage, a = e + 1 < r.length ? r[e + 1].startPage - 1 : t;
		a >= n && i.push({
			title: r[e].title,
			startPage: n,
			endPage: a
		});
	}
	return i;
}
async function v(e) {
	try {
		return (await c.load(e, { ignoreEncryption: !1 })).getPageCount();
	} catch {
		return null;
	}
}
function y({ ctx: e }) {
	let t = d((t) => e.slots.subscribe(t), () => e.slots.getActiveToolModalId()) === h;
	return /* @__PURE__ */ m("button", {
		type: "button",
		className: `toolbar-plugin-btn${t ? " is-active" : ""}`,
		title: "合并多个PDF或按页码拆分提取",
		onClick: () => e.slots.openToolModal(t ? null : h),
		children: [/* @__PURE__ */ p(a, { size: 15 }), /* @__PURE__ */ p("span", { children: "合并拆分" })]
	});
}
function b({ ctx: e, onClose: l }) {
	let f = d((t) => e.document.subscribe(t), () => e.document.getSnapshot()), [h, y] = u("merge"), [b, x] = u([]), [S, C] = u("合并文档.pdf"), [w, T] = u(!1), [ae, E] = u(null), [D, O] = u(null), [k, A] = u(null), [j, M] = u(null), [N, P] = u(null), [F, oe] = u(f.isOpen ? "current" : "picked"), [I, se] = u(null), [L, R] = u("range"), [z, B] = u("1-3,5"), [V, ce] = u("1"), [H, U] = u(!1), [W, G] = u(null), [K, le] = u(null), [q, J] = u([]), ue = async () => {
		E(null), O(null);
		let t = await e.host.pickMultipleFiles({
			accept: ".pdf,application/pdf",
			extensions: ["pdf"],
			title: "选择要合并的PDF文件"
		});
		if (t.length === 0) return;
		let n = [];
		for (let e of t) {
			let t = await v(e.bytes);
			n.push({
				id: `merge_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
				name: e.name,
				bytes: e.bytes,
				pageCount: t,
				pageRange: ""
			});
		}
		x((e) => [...e, ...n]);
	}, de = async () => {
		E(null), O(null);
		let t = e.document.getRawBytes();
		if (!f.isOpen || !t) {
			E("当前没有已打开的PDF文档");
			return;
		}
		let n = await v(t);
		x((e) => [...e, {
			id: `merge_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
			name: f.fileName || "当前文档.pdf",
			bytes: t.slice(),
			pageCount: n,
			pageRange: ""
		}]);
	}, Y = (e, t) => {
		e === t || t < 0 || t >= b.length || x((n) => {
			let r = [...n], [i] = r.splice(e, 1);
			return r.splice(t, 0, i), r;
		});
	}, fe = (e, t) => {
		x((n) => n.map((n) => n.id === e ? {
			...n,
			pageRange: t
		} : n));
	}, pe = (e) => {
		x((t) => t.filter((t) => t.id !== e));
	}, X = (() => {
		let e = 0, t = 0, n = !1;
		for (let r of b) {
			if (t += r.bytes.byteLength, r.pageCount === null) {
				n = !0;
				continue;
			}
			let i = r.pageRange.trim();
			if (!i) e += r.pageCount;
			else try {
				e += _(i, r.pageCount).length;
			} catch {
				n = !0;
			}
		}
		return {
			totalPages: e,
			totalBytes: t,
			hasUnknown: n
		};
	})(), me = async () => {
		if (b.length < 2) throw Error("请至少添加2个PDF文件后再合并");
		if (A(null), e.host.isElectron) {
			let t = await e.host.runPythonPdfTool({
				action: "merge-pdfs",
				inputBytes: b[0].bytes,
				options: { files: b.map((e) => ({
					name: e.name,
					bytes: e.bytes,
					pageRange: e.pageRange.trim()
				})) }
			});
			if (!t.ok || !t.outputBytes) throw Error(t.error || "合并PDF失败");
			return t.data?.hasSignatures && A("注意 参与合并的源文件包含数字签名，合并后的新文件不会保留原有数字签名效力。"), t.outputBytes;
		}
		let t = await c.create();
		for (let e of b) {
			let n;
			try {
				n = await c.load(e.bytes);
			} catch {
				throw Error(`无法解析文件${e.name}，请确认未设置打开密码`);
			}
			let r = n.getPageCount(), i = e.pageRange.trim(), a = i ? _(i, r).map((e) => e - 1) : n.getPageIndices(), o = await t.copyPages(n, a);
			for (let e of o) t.addPage(e);
		}
		return t.save();
	}, he = async () => {
		E(null), O(null), T(!0);
		try {
			let t = await me(), n = (S.trim() || "合并文档").replace(/\.pdf$/i, "") + ".pdf";
			await e.document.openFromBytes(t, n, null), l();
		} catch (e) {
			E(e instanceof Error ? e.message : "合并PDF失败");
		} finally {
			T(!1);
		}
	}, ge = async () => {
		E(null), O(null), T(!0);
		try {
			let t = await me(), n = (S.trim() || "合并文档").replace(/\.pdf$/i, "") + ".pdf";
			await e.host.saveBinaryFile(n, t, [{
				name: "PDF文件",
				extensions: ["pdf"]
			}]) && O(`已保存${n} (${g(t.byteLength)})`);
		} catch (e) {
			E(e instanceof Error ? e.message : "合并并保存PDF失败");
		} finally {
			T(!1);
		}
	}, _e = async () => {
		G(null), J([]);
		let t = (await e.host.pickMultipleFiles({
			accept: ".pdf,application/pdf",
			extensions: ["pdf"],
			title: "选择要拆分的PDF文件"
		}))[0];
		if (!t) return;
		let n = await v(t.bytes);
		n === null ? G(`无法解析文件${t.name}，请确认未加密且格式有效`) : (oe("picked"), se({
			name: t.name,
			bytes: t.bytes,
			pageCount: n
		}), L === "outline" && R("range"));
	}, Z = (() => {
		if (F === "current" && f.isOpen) {
			let t = e.document.getRawBytes();
			if (t) return {
				name: f.fileName || "当前文档.pdf",
				bytes: t,
				pageCount: f.pageCount
			};
		}
		return I;
	})(), ve = F === "current" && f.isOpen && f.outline.length > 0, Q = ve && Z ? ie(f.outline, Z.pageCount) : [], $ = (e) => {
		if (!Z) return;
		let t = Z.pageCount;
		if (e === "first5") {
			B(t <= 1 ? "1" : `1-${Math.min(5, t)}`);
			return;
		}
		let n = [];
		for (let r = e === "odd" ? 1 : 2; r <= t; r += 2) n.push(r);
		B(n.join(","));
	}, ye = async () => {
		if (G(null), le(null), J([]), !Z) G("请先选择待拆分的PDF文件或打开一份文档");
		else {
			U(!0);
			try {
				let t = Z.pageCount, n = ne(Z.name), r = [];
				if (L === "range") {
					let e = _(z, t);
					r.push({
						name: `${n}_提取${e.length}页.pdf`,
						pages: e,
						rangeLabel: `共${e.length}页`
					});
				} else if (L === "chunk") {
					let e = Number.parseInt(V, 10);
					if (!Number.isInteger(e) || e < 1) throw Error("每份页数须为大于0的整数");
					let i = 1;
					for (let a = 1; a <= t; a += e) {
						let o = Math.min(t, a + e - 1), s = [];
						for (let e = a; e <= o; e++) s.push(e);
						r.push({
							name: `${n}_第${i}份_第${a}至${o}页.pdf`,
							pages: s,
							rangeLabel: a === o ? `第${a}页` : `第${a}至${o}页`
						}), i++;
					}
				} else {
					if (Q.length === 0) throw Error("当前文档一级目录未包含有效页码定位");
					for (let e = 0; e < Q.length; e++) {
						let t = Q[e], i = [];
						for (let e = t.startPage; e <= t.endPage; e++) i.push(e);
						r.push({
							name: `${n}_${e + 1}_${re(t.title)}.pdf`,
							pages: i,
							rangeLabel: t.startPage === t.endPage ? `${t.title} (第${t.startPage}页)` : `${t.title} (第${t.startPage}至${t.endPage}页)`
						});
					}
				}
				if (e.host.isElectron) {
					let t = await e.host.runPythonPdfTool({
						action: "split-pdf",
						inputBytes: Z.bytes,
						options: { parts: r }
					});
					if (!t.ok) throw Error(t.error || "拆分PDF失败");
					let n = t.data ?? {};
					if (n.hasSignatures && le("注意 原文档包含数字签名，拆分出的PDF副本不会保留原数字签名效力。"), Array.isArray(n.parts)) {
						J(n.parts.map((e, t) => ({
							id: `part_${Date.now()}_${t}`,
							name: e.name,
							bytes: e.bytes instanceof Uint8Array ? e.bytes : new Uint8Array(e.bytes),
							pageCount: e.pageCount,
							rangeLabel: e.rangeLabel
						})));
						return;
					}
				}
				let i = await c.load(Z.bytes), a = [];
				for (let e = 0; e < r.length; e++) {
					let t = r[e], n = await c.create(), o = await n.copyPages(i, t.pages.map((e) => e - 1));
					for (let e of o) n.addPage(e);
					let s = await n.save();
					a.push({
						id: `part_${Date.now()}_${e}`,
						name: t.name,
						bytes: s,
						pageCount: t.pages.length,
						rangeLabel: t.rangeLabel
					});
				}
				J(a);
			} catch (e) {
				G(e instanceof Error ? e.message : "拆分PDF失败");
			} finally {
				U(!1);
			}
		}
	}, be = async () => {
		for (let t of q) await e.host.saveBinaryFile(t.name, t.bytes, [{
			name: "PDF文件",
			extensions: ["pdf"]
		}]);
	};
	return /* @__PURE__ */ m("div", {
		style: {
			display: "flex",
			flexDirection: "column",
			gap: 16
		},
		children: [/* @__PURE__ */ m("div", {
			className: "segmented-toggle",
			style: { alignSelf: "flex-start" },
			children: [/* @__PURE__ */ m("button", {
				type: "button",
				className: `segmented-btn${h === "merge" ? " is-active" : ""}`,
				onClick: () => y("merge"),
				children: [/* @__PURE__ */ p(a, { size: 14 }), /* @__PURE__ */ p("span", { children: "合并多个PDF" })]
			}), /* @__PURE__ */ m("button", {
				type: "button",
				className: `segmented-btn${h === "split" ? " is-active" : ""}`,
				onClick: () => y("split"),
				children: [/* @__PURE__ */ p(ee, { size: 14 }), /* @__PURE__ */ p("span", { children: "拆分与提取PDF" })]
			})]
		}), h === "merge" ? /* @__PURE__ */ m("div", {
			style: {
				display: "flex",
				flexDirection: "column",
				gap: 14
			},
			children: [
				/* @__PURE__ */ m("div", {
					style: {
						display: "flex",
						flexWrap: "wrap",
						gap: 8,
						alignItems: "center"
					},
					children: [
						/* @__PURE__ */ m("button", {
							type: "button",
							className: "btn-secondary-sm",
							onClick: () => void ue(),
							children: [/* @__PURE__ */ p(i, { size: 14 }), /* @__PURE__ */ p("span", { children: "添加本地PDF" })]
						}),
						f.isOpen ? /* @__PURE__ */ m("button", {
							type: "button",
							className: "btn-secondary-sm",
							onClick: () => void de(),
							children: [/* @__PURE__ */ p(o, { size: 14 }), /* @__PURE__ */ p("span", { children: "加入当前文档" })]
						}) : null,
						/* @__PURE__ */ p("span", {
							className: "form-hint",
							children: "支持拖拽排序，至少需要2个文件"
						})
					]
				}),
				/* @__PURE__ */ p("div", {
					style: {
						border: "1px solid var(--border-subtle)",
						borderRadius: 8,
						backgroundColor: "var(--bg-chrome)",
						maxHeight: 260,
						overflowY: "auto"
					},
					children: b.length === 0 ? /* @__PURE__ */ p("p", {
						className: "sidebar-empty",
						style: { margin: "18px 14px" },
						children: "点击上方按钮选择2份及以上PDF文件，可拖拽行调整顺序或为单个文件指定页码。"
					}) : b.map((e, r) => {
						let i = N === r && j !== r;
						return /* @__PURE__ */ m("div", {
							draggable: !0,
							onDragStart: (e) => {
								M(r), e.dataTransfer.effectAllowed = "move", e.dataTransfer.setData("text/plain", String(r));
							},
							onDragOver: (e) => {
								e.preventDefault(), e.dataTransfer.dropEffect = "move", N !== r && P(r);
							},
							onDragLeave: () => {
								N === r && P(null);
							},
							onDrop: (e) => {
								e.preventDefault(), j !== null && Y(j, r), M(null), P(null);
							},
							onDragEnd: () => {
								M(null), P(null);
							},
							style: {
								display: "flex",
								alignItems: "center",
								justifyContent: "space-between",
								gap: 10,
								padding: "9px 12px",
								borderBottom: r < b.length - 1 ? "1px solid var(--border-subtle)" : "none",
								backgroundColor: i ? "var(--accent-tint)" : "transparent",
								opacity: j === r ? .55 : 1,
								cursor: "grab"
							},
							children: [
								/* @__PURE__ */ p(s, {
									size: 14,
									style: {
										color: "var(--text-muted)",
										flexShrink: 0
									}
								}),
								/* @__PURE__ */ m("div", {
									style: {
										minWidth: 0,
										flex: 1
									},
									children: [/* @__PURE__ */ m("div", {
										style: {
											fontSize: "var(--text-sm)",
											fontWeight: 500,
											color: "var(--text-primary)",
											overflow: "hidden",
											textOverflow: "ellipsis",
											whiteSpace: "nowrap"
										},
										children: [
											r + 1,
											". ",
											e.name
										]
									}), /* @__PURE__ */ m("div", {
										className: "form-hint tabular-nums",
										children: [
											e.pageCount === null ? "未读取页数" : `共${e.pageCount}页`,
											" ·",
											" ",
											g(e.bytes.byteLength)
										]
									})]
								}),
								/* @__PURE__ */ p("input", {
									type: "text",
									className: "form-input tabular-nums",
									style: {
										width: 116,
										height: 28,
										fontSize: 12
									},
									value: e.pageRange,
									onChange: (t) => fe(e.id, t.target.value),
									placeholder: "全部页或1-5,8",
									title: "留空默认合并全部页，支持1-5, 8格式"
								}),
								/* @__PURE__ */ m("div", {
									style: {
										display: "flex",
										alignItems: "center",
										gap: 4
									},
									children: [
										/* @__PURE__ */ p("button", {
											type: "button",
											className: "icon-btn-sm",
											disabled: r === 0,
											title: "上移",
											"aria-label": "上移",
											onClick: () => Y(r, r - 1),
											children: /* @__PURE__ */ p(n, { size: 14 })
										}),
										/* @__PURE__ */ p("button", {
											type: "button",
											className: "icon-btn-sm",
											disabled: r === b.length - 1,
											title: "下移",
											"aria-label": "下移",
											onClick: () => Y(r, r + 1),
											children: /* @__PURE__ */ p(t, { size: 14 })
										}),
										/* @__PURE__ */ p("button", {
											type: "button",
											className: "icon-btn-sm annotation-delete-btn",
											title: "移除",
											"aria-label": "移除",
											onClick: () => pe(e.id),
											children: /* @__PURE__ */ p(te, { size: 14 })
										})
									]
								})
							]
						}, e.id);
					})
				}),
				b.length > 0 ? /* @__PURE__ */ m("div", {
					className: "ai-test-banner tabular-nums",
					style: {
						backgroundColor: "var(--bg-chrome)",
						color: "var(--text-secondary)"
					},
					children: [
						"已加入",
						b.length,
						"个文件，预计合并",
						X.hasUnknown ? `约${X.totalPages}` : X.totalPages,
						"页，原始总体积",
						g(X.totalBytes)
					]
				}) : null,
				/* @__PURE__ */ m("div", {
					className: "form-field",
					children: [/* @__PURE__ */ p("label", {
						className: "form-label",
						htmlFor: "merge-output-name",
						children: "输出文件名"
					}), /* @__PURE__ */ p("input", {
						id: "merge-output-name",
						type: "text",
						className: "form-input",
						value: S,
						onChange: (e) => C(e.target.value),
						placeholder: "合并文档.pdf"
					})]
				}),
				ae ? /* @__PURE__ */ p("div", {
					className: "ai-test-banner is-err",
					children: ae
				}) : null,
				k ? /* @__PURE__ */ p("div", {
					className: "ai-test-banner is-err",
					children: k
				}) : null,
				D ? /* @__PURE__ */ p("div", {
					className: "ai-test-banner is-ok",
					children: D
				}) : null,
				/* @__PURE__ */ m("div", {
					style: {
						display: "flex",
						justifyContent: "flex-end",
						gap: 8
					},
					children: [/* @__PURE__ */ p("button", {
						type: "button",
						className: "btn-secondary-sm",
						disabled: w || b.length < 2,
						onClick: () => void ge(),
						children: w ? "正在合并" : "另存合并文件"
					}), /* @__PURE__ */ p("button", {
						type: "button",
						className: "btn-primary",
						disabled: w || b.length < 2,
						onClick: () => void he(),
						children: w ? "正在合并" : "打开查看"
					})]
				})
			]
		}) : /* @__PURE__ */ m("div", {
			style: {
				display: "flex",
				flexDirection: "column",
				gap: 14
			},
			children: [
				/* @__PURE__ */ m("div", {
					style: {
						display: "flex",
						flexWrap: "wrap",
						gap: 8,
						alignItems: "center"
					},
					children: [f.isOpen ? /* @__PURE__ */ p("button", {
						type: "button",
						className: "btn-secondary-sm",
						style: F === "current" ? {
							borderColor: "var(--accent)",
							backgroundColor: "var(--accent-tint)",
							color: "var(--accent)"
						} : void 0,
						onClick: () => {
							oe("current"), J([]), G(null);
						},
						children: /* @__PURE__ */ p("span", { children: "使用当前文档" })
					}) : null, /* @__PURE__ */ m("button", {
						type: "button",
						className: "btn-secondary-sm",
						style: F === "picked" && I ? {
							borderColor: "var(--accent)",
							backgroundColor: "var(--accent-tint)",
							color: "var(--accent)"
						} : void 0,
						onClick: () => void _e(),
						children: [/* @__PURE__ */ p(o, { size: 14 }), /* @__PURE__ */ p("span", { children: "选择本地PDF" })]
					})]
				}),
				Z ? /* @__PURE__ */ m("div", {
					className: "ai-test-banner tabular-nums",
					style: {
						backgroundColor: "var(--bg-chrome)",
						color: "var(--text-secondary)"
					},
					children: [
						"当前待处理文件",
						Z.name,
						"，共",
						Z.pageCount,
						"页"
					]
				}) : /* @__PURE__ */ p("div", {
					className: "form-hint",
					children: "请选择一份本地PDF文件或先打开文档。"
				}),
				/* @__PURE__ */ m("div", {
					className: "segmented-toggle",
					style: { alignSelf: "flex-start" },
					children: [
						/* @__PURE__ */ p("button", {
							type: "button",
							className: `segmented-btn${L === "range" ? " is-active" : ""}`,
							onClick: () => {
								R("range"), J([]);
							},
							children: "按页码范围提取"
						}),
						/* @__PURE__ */ p("button", {
							type: "button",
							className: `segmented-btn${L === "chunk" ? " is-active" : ""}`,
							onClick: () => {
								R("chunk"), J([]);
							},
							children: "按固定页数拆分"
						}),
						ve ? /* @__PURE__ */ m("button", {
							type: "button",
							className: `segmented-btn${L === "outline" ? " is-active" : ""}`,
							onClick: () => {
								R("outline"), J([]);
							},
							children: [/* @__PURE__ */ p(r, { size: 13 }), /* @__PURE__ */ p("span", { children: "按目录章节拆分" })]
						}) : null
					]
				}),
				L === "range" ? /* @__PURE__ */ m("div", {
					className: "form-field",
					children: [
						/* @__PURE__ */ m("div", {
							className: "section-header-row",
							children: [/* @__PURE__ */ p("label", {
								className: "form-label",
								htmlFor: "split-range-input",
								children: "页码范围"
							}), /* @__PURE__ */ m("div", {
								style: {
									display: "flex",
									gap: 4
								},
								children: [
									/* @__PURE__ */ p("button", {
										type: "button",
										className: "btn-ghost-sm",
										disabled: !Z,
										onClick: () => $("odd"),
										children: "奇数页"
									}),
									/* @__PURE__ */ p("button", {
										type: "button",
										className: "btn-ghost-sm",
										disabled: !Z || Z.pageCount < 2,
										onClick: () => $("even"),
										children: "偶数页"
									}),
									/* @__PURE__ */ p("button", {
										type: "button",
										className: "btn-ghost-sm",
										disabled: !Z,
										onClick: () => $("first5"),
										children: "前5页"
									})
								]
							})]
						}),
						/* @__PURE__ */ p("input", {
							id: "split-range-input",
							type: "text",
							className: "form-input tabular-nums",
							value: z,
							onChange: (e) => B(e.target.value),
							placeholder: "1-3,5"
						}),
						/* @__PURE__ */ p("p", {
							className: "form-hint",
							children: "多段用英文逗号分隔，连续页码用短横线连接。"
						})
					]
				}) : L === "chunk" ? /* @__PURE__ */ m("div", {
					className: "form-field",
					children: [
						/* @__PURE__ */ p("label", {
							className: "form-label",
							htmlFor: "split-chunk-input",
							children: "每份包含页数"
						}),
						/* @__PURE__ */ p("input", {
							id: "split-chunk-input",
							type: "number",
							min: 1,
							max: Z?.pageCount || 999,
							className: "form-input tabular-nums",
							value: V,
							onChange: (e) => ce(e.target.value)
						}),
						Z ? /* @__PURE__ */ m("p", {
							className: "form-hint tabular-nums",
							children: [
								"预计拆分为",
								Math.ceil(Z.pageCount / Math.max(1, Number.parseInt(V, 10) || 1)),
								"个文件"
							]
						}) : null
					]
				}) : /* @__PURE__ */ m("div", {
					className: "ai-test-banner tabular-nums",
					style: {
						backgroundColor: "var(--bg-chrome)",
						color: "var(--text-secondary)"
					},
					children: [
						"检测到",
						f.outline.length,
						"条一级书签，将按边界拆分为",
						Q.length,
						"份章节PDF"
					]
				}),
				W ? /* @__PURE__ */ p("div", {
					className: "ai-test-banner is-err",
					children: W
				}) : null,
				K ? /* @__PURE__ */ p("div", {
					className: "ai-test-banner is-err",
					children: K
				}) : null,
				/* @__PURE__ */ p("div", {
					style: {
						display: "flex",
						justifyContent: "flex-end",
						gap: 8
					},
					children: /* @__PURE__ */ p("button", {
						type: "button",
						className: "btn-primary",
						disabled: H || !Z,
						onClick: () => void ye(),
						children: H ? "正在处理" : "开始提取拆分"
					})
				}),
				q.length > 0 ? /* @__PURE__ */ m("div", {
					style: {
						border: "1px solid var(--border-subtle)",
						borderRadius: 8,
						backgroundColor: "var(--bg-chrome)",
						padding: "10px 12px",
						display: "flex",
						flexDirection: "column",
						gap: 8
					},
					children: [/* @__PURE__ */ m("div", {
						className: "section-header-row",
						style: { marginBottom: 4 },
						children: [/* @__PURE__ */ m("span", {
							className: "form-label",
							children: [
								"已生成",
								q.length,
								"个文件"
							]
						}), q.length > 1 ? /* @__PURE__ */ p("button", {
							type: "button",
							className: "btn-ghost-sm",
							onClick: () => void be(),
							children: "依次另存全部"
						}) : null]
					}), /* @__PURE__ */ p("div", {
						style: {
							maxHeight: 170,
							overflowY: "auto",
							display: "flex",
							flexDirection: "column",
							gap: 6
						},
						children: q.map((t) => /* @__PURE__ */ m("div", {
							style: {
								display: "flex",
								alignItems: "center",
								justifyContent: "space-between",
								gap: 8,
								padding: "6px 8px",
								borderRadius: 6,
								backgroundColor: "var(--bg-surface)",
								border: "1px solid var(--border-subtle)"
							},
							children: [/* @__PURE__ */ m("div", {
								style: {
									minWidth: 0,
									flex: 1
								},
								children: [/* @__PURE__ */ p("div", {
									style: {
										fontSize: "var(--text-sm)",
										color: "var(--text-primary)",
										overflow: "hidden",
										textOverflow: "ellipsis",
										whiteSpace: "nowrap"
									},
									children: t.name
								}), /* @__PURE__ */ m("div", {
									className: "form-hint tabular-nums",
									children: [
										t.rangeLabel,
										" · ",
										g(t.bytes.byteLength)
									]
								})]
							}), /* @__PURE__ */ m("div", {
								style: {
									display: "flex",
									gap: 6
								},
								children: [/* @__PURE__ */ p("button", {
									type: "button",
									className: "btn-ghost-sm",
									onClick: async () => {
										await e.document.openFromBytes(t.bytes, t.name, null), l();
									},
									children: "打开查看"
								}), /* @__PURE__ */ p("button", {
									type: "button",
									className: "btn-secondary-sm",
									onClick: () => void e.host.saveBinaryFile(t.name, t.bytes, [{
										name: "PDF文件",
										extensions: ["pdf"]
									}]),
									children: "另存为"
								})]
							})]
						}, t.id))
					})]
				}) : null
			]
		})]
	});
}
var x = {
	name: "ext.merge-split",
	inject: [
		"document",
		"slots",
		"host"
	],
	apply(e) {
		e.slots.registerToolModal(e, {
			id: h,
			pluginId: "ext.merge-split",
			order: 10,
			title: "PDF合并与拆分",
			summary: "合并多份PDF或按页码范围与目录章节提取页面",
			requiresOpenDocument: !1,
			icon: /* @__PURE__ */ p(a, { size: 16 }),
			render: (t) => /* @__PURE__ */ p(b, {
				ctx: e,
				onClose: t
			})
		}), e.slots.registerToolbarItem(e, {
			id: "ext.merge-split.toolbar",
			pluginId: "ext.merge-split",
			order: 40,
			label: "合并拆分",
			render: () => /* @__PURE__ */ p(y, { ctx: e })
		});
	}
}, S = x, C = {
	id: "ext.merge-split",
	name: "合并拆分PDF",
	version: "1.0.0",
	author: "官方扩展",
	category: "ilovepdf",
	defaultEnabled: !1,
	canDisable: !0,
	summary: "支持多文件拖拽排序与页码范围挑选合并，以及按目录章节、页码范围或固定间隔拆分PDF。",
	capabilities: [
		"拖拽排序与按页合并PDF",
		"按目录章节自动拆分",
		"页码范围与固定间隔拆分"
	],
	inject: [
		"document",
		"slots",
		"host"
	],
	source: "marketplace",
	plugin: x
};
export { C as default, C as manifest, S as plugin };
