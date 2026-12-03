// @batpdf-manifest {"id":"ext.table-extractor","name":"表格结构化提取导出","version":"1.0.0","author":"官方扩展","category":"ilovepdf","summary":"自动识别当前页、指定页码或全书中的结构化表格，支持单元格在线编辑与跨页续表合并，一键导出Excel、CSV与Markdown。","capabilities":["按当前页、页码范围或全书识别结构化表格","交互式预览支持单元格修改与合并跨页续表","导出xlsx表格、UTF8带BOM兼容CSV与Markdown"],"inject":["document","slots","host"],"requirements":["需要本机 Python 3.10+"],"requiredDeps":["python-pdf"]}
// \0batpdf-sdk:lucide-react
var e = globalThis.__BATPDF_SDK__.lucideReact, t = e.Check, n = e.CheckSquare, r = e.Copy, i = e.Download, a = e.FileSpreadsheet, o = e.Search, s = e.Square, c = e.Table2, l = globalThis.__BATPDF_SDK__.React, u = l.useMemo, d = l.useState, f = l.useSyncExternalStore, p = globalThis.__BATPDF_SDK__.jsxRuntime, m = p.jsx, h = p.jsxs, g = "ext.table-extractor", _ = "ext.table-extractor.modal", v = "ext.table-extractor.panel";
function y(e) {
	if (e.length === 0) return [];
	let t = e.reduce((e, t) => Math.max(e, t.length), 0);
	return e.map((e) => {
		let n = e.map((e) => String(e ?? ""));
		for (; n.length < t;) n.push("");
		return n;
	});
}
function b(e) {
	if (e.length <= 1) return e;
	let t = [...e].sort((e, t) => e.pageNumber === t.pageNumber ? e.tableIndex - t.tableIndex : e.pageNumber - t.pageNumber), n = [];
	for (let e of t) {
		let t = y(e.rows), r = t[0]?.length ?? e.colCount, i = n[n.length - 1];
		if (i && r > 0 && i.colCount === r && e.pageNumber - i.pageNumber <= 1 && t.length > 0) {
			let e = (i.rows[0] || []).map((e) => e.trim()).join("\0"), n = t[0].map((e) => e.trim()).join("\0"), r = e && n === e ? t.slice(1) : t, a = [...i.rows, ...r];
			i.rows = a, i.rowCount = a.length;
		} else n.push({
			...e,
			colCount: r,
			rowCount: t.length,
			rows: t
		});
	}
	return n;
}
function x(e, t) {
	let n = [];
	for (let r of e) {
		let e = y(r.rows);
		if (e.length === 0) continue;
		let i = e[0].length;
		if (i === 0) continue;
		let a = (e) => e.replace(/\r?\n/g, " ").replace(/\|/g, "\\|").trim();
		if (n.push(`### 第${r.pageNumber}页表格${r.tableIndex + 1}`), n.push(""), t) {
			n.push(`| ${e[0].map(a).join(" | ")} |`), n.push(`| ${e[0].map(() => "---").join(" | ")} |`);
			for (let t = 1; t < e.length; t++) n.push(`| ${e[t].map(a).join(" | ")} |`);
		} else {
			let t = Array.from({ length: i }, (e, t) => `列${t + 1}`);
			n.push(`| ${t.join(" | ")} |`), n.push(`| ${t.map(() => "---").join(" | ")} |`);
			for (let t of e) n.push(`| ${t.map(a).join(" | ")} |`);
		}
		n.push("");
	}
	return n.join("\n").trim() + "\n";
}
function S(e) {
	let t = [], n = (e) => {
		let t = e.replace(/\r?\n/g, " ");
		return /[",\n]/.test(t) ? `"${t.replace(/"/g, "\"\"")}"` : t;
	};
	e.forEach((e, r) => {
		r > 0 && t.push("");
		for (let r of e.rows) t.push(r.map(n).join(","));
	});
	let r = "﻿" + t.join("\r\n") + "\r\n";
	return new TextEncoder().encode(r);
}
function C({ ctx: e, compact: c = !1, onClose: l }) {
	let p = f((t) => e.document.subscribe(t), () => e.document.getSnapshot()), [g, _] = d("current"), [v, C] = d("1-5"), [w, T] = d(!1), [E, D] = d(!1), [O, k] = d([]), [A, j] = d([]), [M, N] = d(""), [P, F] = d(!0), [I, L] = d(!1), [R, z] = d(!1), [B, V] = d(""), [H, U] = d(null), W = async () => {
		let t = e.document.getRawBytes();
		if (!t) return;
		T(!0), U(null), V("");
		let n = g === "current" ? [p.currentPage] : g === "range" ? v.trim() : "";
		try {
			let r = await e.host.runPythonPdfTool({
				action: "detect-tables",
				inputBytes: t,
				options: { pages: n }
			});
			if (!r.ok) {
				U(r.error || "表格识别失败");
				return;
			}
			let i = r.data, a = Array.isArray(i?.tables) ? i.tables.map((e, t) => ({
				...e,
				id: e.id || `tbl-p${e.pageNumber}-${t}`,
				tableIndex: typeof e.tableIndex == "number" ? e.tableIndex : t,
				rows: y(Array.isArray(e.rows) ? e.rows : [])
			})) : [];
			k(a), j(a.map((e) => e.id)), N(a[0]?.id || ""), V(a.length > 0 ? `共识别到${a.length}张结构化表格` : "所选页面范围内未检测到结构化表格");
		} catch (e) {
			U(e instanceof Error ? e.message : "表格识别失败");
		} finally {
			T(!1);
		}
	}, G = u(() => {
		let e = O.filter((e) => A.includes(e.id)), t = e.length > 0 ? e : O;
		return I ? b(t) : t;
	}, [
		O,
		A,
		I
	]), K = u(() => O.find((e) => e.id === M) ?? O[0] ?? null, [O, M]), q = (e) => {
		j((t) => t.includes(e) ? t.filter((t) => t !== e) : [...t, e]);
	}, J = (e, t, n, r) => {
		k((i) => i.map((i) => {
			if (i.id !== e) return i;
			let a = i.rows.map((e, i) => i === t ? e.map((e, t) => t === n ? r : e) : e);
			return {
				...i,
				rows: a
			};
		}));
	}, Y = p.fileName ? p.fileName.replace(/\.pdf$/i, "") : "tables", X = async (t) => {
		if (G.length === 0) U("请先识别并勾选至少一张表格");
		else {
			D(!0), U(null), V("");
			try {
				if (t === "markdown") {
					let t = x(G, P), n = new TextEncoder().encode(t);
					await e.host.saveBinaryFile(`${Y}_tables.md`, n, [{
						name: "Markdown",
						extensions: ["md"]
					}]) && V(`已导出 ${Y}_tables.md`);
					return;
				}
				let n = G.map((e, t) => ({
					pageNumber: e.pageNumber,
					title: `第${e.pageNumber}页表格${t + 1}`,
					sheetName: `P${e.pageNumber}_T${t + 1}`,
					rows: e.rows
				})), r = e.document.getRawBytes(), i = await e.host.runPythonPdfTool({
					action: "export-tables",
					inputBytes: r ?? /* @__PURE__ */ new Uint8Array(),
					options: {
						format: t,
						tables: n,
						mergeContinuationTables: I
					}
				});
				if (i.ok && i.outputBytes) {
					let n = t === "xlsx" ? "xlsx" : "csv", r = t === "xlsx" ? "Excel Workbook" : "CSV File";
					await e.host.saveBinaryFile(`${Y}_tables.${n}`, i.outputBytes, [{
						name: r,
						extensions: [n]
					}]) && V(`已导出 ${Y}_tables.${n}`);
					return;
				}
				if (t === "csv") {
					let t = S(G);
					await e.host.saveBinaryFile(`${Y}_tables.csv`, t, [{
						name: "CSV File",
						extensions: ["csv"]
					}]) && V(`已导出 ${Y}_tables.csv`);
					return;
				}
				U(i.error || "导出Excel文件失败");
			} catch (e) {
				U(e instanceof Error ? e.message : "导出表格失败");
			} finally {
				D(!1);
			}
		}
	}, Z = async () => {
		if (G.length === 0) {
			U("请先识别并勾选至少一张表格");
			return;
		}
		let e = x(G, P);
		try {
			await navigator.clipboard.writeText(e), z(!0), V("Markdown表格已复制到剪贴板"), window.setTimeout(() => z(!1), 1600);
		} catch {
			V("剪贴板写入受限，请改用导出Markdown文件");
		}
	};
	return /* @__PURE__ */ h("div", {
		className: "tool-modal-stack",
		style: {
			display: "flex",
			flexDirection: "column",
			gap: c ? 10 : 14
		},
		children: [
			/* @__PURE__ */ h("div", {
				style: {
					display: "flex",
					gap: 8,
					flexWrap: "wrap",
					alignItems: "center"
				},
				children: [
					/* @__PURE__ */ h("div", {
						className: "tool-seg-group",
						style: {
							flex: 1,
							minWidth: 210
						},
						children: [
							/* @__PURE__ */ h("button", {
								type: "button",
								className: `tool-seg-btn${g === "current" ? " is-active" : ""}`,
								onClick: () => _("current"),
								children: [
									"当前第",
									p.currentPage,
									"页"
								]
							}),
							/* @__PURE__ */ m("button", {
								type: "button",
								className: `tool-seg-btn${g === "range" ? " is-active" : ""}`,
								onClick: () => _("range"),
								children: "指定页码"
							}),
							/* @__PURE__ */ m("button", {
								type: "button",
								className: `tool-seg-btn${g === "all" ? " is-active" : ""}`,
								onClick: () => _("all"),
								children: "全书扫描"
							})
						]
					}),
					g === "range" ? /* @__PURE__ */ m("input", {
						type: "text",
						className: "form-input",
						style: { width: 140 },
						placeholder: "1-5, 8",
						value: v,
						onChange: (e) => C(e.target.value)
					}) : null,
					/* @__PURE__ */ h("button", {
						type: "button",
						className: "hub-btn hub-btn-primary",
						disabled: !p.isOpen || w,
						onClick: () => void W(),
						children: [/* @__PURE__ */ m(o, { size: 14 }), /* @__PURE__ */ m("span", { children: w ? "识别中" : "识别表格" })]
					})
				]
			}),
			/* @__PURE__ */ h("div", {
				style: {
					display: "flex",
					gap: 14,
					flexWrap: "wrap",
					fontSize: 12.5
				},
				children: [/* @__PURE__ */ h("label", {
					style: {
						display: "inline-flex",
						alignItems: "center",
						gap: 6,
						cursor: "pointer"
					},
					children: [/* @__PURE__ */ m("input", {
						type: "checkbox",
						checked: P,
						onChange: (e) => F(e.target.checked)
					}), /* @__PURE__ */ m("span", { children: "首行作为表头" })]
				}), /* @__PURE__ */ h("label", {
					style: {
						display: "inline-flex",
						alignItems: "center",
						gap: 6,
						cursor: "pointer"
					},
					children: [/* @__PURE__ */ m("input", {
						type: "checkbox",
						checked: I,
						onChange: (e) => L(e.target.checked)
					}), /* @__PURE__ */ m("span", { children: "合并跨页续表" })]
				})]
			}),
			O.length > 0 ? /* @__PURE__ */ h("div", {
				style: {
					display: "flex",
					flexDirection: "column",
					gap: 10
				},
				children: [/* @__PURE__ */ m("div", {
					style: {
						display: "flex",
						gap: 6,
						flexWrap: "wrap",
						maxHeight: 110,
						overflowY: "auto",
						padding: 6,
						borderRadius: 8,
						border: "1px solid var(--border-subtle)",
						backgroundColor: "var(--bg-chrome)"
					},
					children: O.map((t) => {
						let r = A.includes(t.id), i = K?.id === t.id;
						return /* @__PURE__ */ h("div", {
							style: {
								display: "inline-flex",
								alignItems: "center",
								gap: 5,
								padding: "4px 8px",
								borderRadius: 6,
								border: i ? "1px solid var(--accent)" : "1px solid var(--border-subtle)",
								backgroundColor: i ? "var(--accent-tint)" : "var(--bg-surface)",
								fontSize: 12
							},
							children: [/* @__PURE__ */ m("button", {
								type: "button",
								style: {
									border: "none",
									background: "transparent",
									padding: 0,
									display: "inline-flex",
									cursor: "pointer",
									color: "var(--accent)"
								},
								"aria-label": "勾选导出该表格",
								onClick: () => q(t.id),
								children: m(r ? n : s, { size: 14 })
							}), /* @__PURE__ */ h("button", {
								type: "button",
								style: {
									border: "none",
									background: "transparent",
									padding: 0,
									cursor: "pointer",
									color: "var(--text-primary)",
									fontWeight: i ? 600 : 400
								},
								onClick: () => {
									N(t.id), e.document.goToPage(t.pageNumber, t.bbox?.y, { instant: !0 });
								},
								children: [
									"第",
									t.pageNumber,
									"页 · ",
									t.rowCount,
									"×",
									t.colCount
								]
							})]
						}, t.id);
					})
				}), K ? /* @__PURE__ */ m("div", {
					style: {
						border: "1px solid var(--border-subtle)",
						borderRadius: 8,
						overflow: "auto",
						maxHeight: c ? 220 : 280,
						backgroundColor: "var(--bg-surface)"
					},
					children: /* @__PURE__ */ m("table", {
						style: {
							width: "100%",
							borderCollapse: "collapse",
							fontSize: 12
						},
						children: /* @__PURE__ */ m("tbody", { children: K.rows.map((e, t) => /* @__PURE__ */ m("tr", {
							style: { backgroundColor: P && t === 0 ? "var(--bg-chrome)" : "transparent" },
							children: e.map((e, n) => /* @__PURE__ */ m("td", {
								style: {
									border: "1px solid var(--border-subtle)",
									padding: 2,
									minWidth: 72
								},
								children: /* @__PURE__ */ m("input", {
									type: "text",
									value: e,
									"aria-label": `第${t + 1}行第${n + 1}列`,
									onChange: (e) => J(K.id, t, n, e.target.value),
									style: {
										width: "100%",
										border: "none",
										background: "transparent",
										padding: "4px 6px",
										fontSize: 12,
										fontWeight: P && t === 0 ? 600 : 400,
										color: "var(--text-primary)",
										outline: "none"
									}
								})
							}, n))
						}, t)) })
					})
				}) : null]
			}) : null,
			H ? /* @__PURE__ */ m("div", {
				className: "tool-error-banner",
				children: H
			}) : null,
			B ? /* @__PURE__ */ m("p", {
				style: {
					margin: 0,
					fontSize: 12.5,
					color: "var(--text-secondary)"
				},
				children: B
			}) : null,
			/* @__PURE__ */ h("div", {
				style: {
					display: "flex",
					justifyContent: "flex-end",
					gap: 8,
					flexWrap: "wrap"
				},
				children: [
					l ? /* @__PURE__ */ m("button", {
						type: "button",
						className: "btn-secondary-sm",
						onClick: l,
						children: "关闭"
					}) : null,
					/* @__PURE__ */ h("button", {
						type: "button",
						className: "btn-secondary-sm",
						disabled: G.length === 0 || E,
						onClick: () => void Z(),
						children: [m(R ? t : r, { size: 13 }), /* @__PURE__ */ m("span", { children: R ? "已复制" : "复制Markdown" })]
					}),
					/* @__PURE__ */ h("button", {
						type: "button",
						className: "btn-secondary-sm",
						disabled: G.length === 0 || E,
						onClick: () => void X("markdown"),
						children: [/* @__PURE__ */ m(i, { size: 13 }), /* @__PURE__ */ m("span", { children: "导出MD" })]
					}),
					/* @__PURE__ */ h("button", {
						type: "button",
						className: "btn-secondary-sm",
						disabled: G.length === 0 || E,
						onClick: () => void X("csv"),
						children: [/* @__PURE__ */ m(i, { size: 13 }), /* @__PURE__ */ m("span", { children: "导出CSV" })]
					}),
					/* @__PURE__ */ h("button", {
						type: "button",
						className: "btn-primary-sm",
						disabled: G.length === 0 || E,
						onClick: () => void X("xlsx"),
						children: [/* @__PURE__ */ m(a, { size: 13 }), /* @__PURE__ */ m("span", { children: "导出Excel" })]
					})
				]
			})
		]
	});
}
function w({ ctx: e }) {
	let t = f((t) => e.slots.subscribe(t), () => e.slots.getActiveToolModalId()), n = f((t) => e.document.subscribe(t), () => e.document.getSnapshot()), r = t === _ || t === `${g}:${_}`;
	return /* @__PURE__ */ h("button", {
		type: "button",
		className: `toolbar-plugin-btn${r ? " is-active" : ""}`,
		disabled: !n.isOpen,
		title: "识别PDF页面中的表格并导出Excel、CSV或Markdown",
		onClick: () => e.slots.openToolModal(r ? null : _),
		children: [/* @__PURE__ */ m(c, { size: 15 }), /* @__PURE__ */ m("span", { children: "提取表格" })]
	});
}
var T = {
	name: g,
	inject: [
		"document",
		"slots",
		"host"
	],
	apply(e) {
		e.slots.registerToolbarItem(e, {
			id: "ext.table-extractor.btn",
			pluginId: g,
			order: 63,
			placement: "ribbon",
			label: "提取表格",
			render: () => /* @__PURE__ */ m(w, { ctx: e })
		}), e.slots.registerSidebarPanel(e, {
			id: v,
			pluginId: g,
			order: 63,
			title: "表格提取",
			icon: /* @__PURE__ */ m(c, { size: 15 }),
			render: () => /* @__PURE__ */ m(C, {
				ctx: e,
				compact: !0
			})
		}), e.slots.registerToolModal(e, {
			id: _,
			pluginId: g,
			order: 63,
			title: "表格结构化提取导出",
			summary: "检测当前页、指定页码或全书表格，在线微调单元格并合并跨页续表，一键导出Excel、CSV或Markdown。",
			requiresOpenDocument: !0,
			icon: /* @__PURE__ */ m(c, { size: 16 }),
			render: (t) => /* @__PURE__ */ m(C, {
				ctx: e,
				onClose: t
			})
		}), e.slots.registerContextMenuItem?.(e, {
			id: "ext.table-extractor.menu.extract",
			pluginId: g,
			group: "plugin",
			order: 25,
			scopes: ["thumbnail", "page"],
			label: "提取本页表格",
			onSelect: (t) => {
				e.document.goToPage(t.pageNumber), e.slots.openToolModal(_);
			}
		});
	}
}, E = T, D = {
	id: "ext.table-extractor",
	name: "表格结构化提取导出",
	version: "1.0.0",
	author: "官方扩展",
	category: "ilovepdf",
	defaultEnabled: !1,
	canDisable: !0,
	summary: "自动识别当前页、指定页码或全书中的结构化表格，支持单元格在线编辑与跨页续表合并，一键导出Excel、CSV与Markdown。",
	capabilities: [
		"按当前页、页码范围或全书识别结构化表格",
		"交互式预览支持单元格修改与合并跨页续表",
		"导出xlsx表格、UTF8带BOM兼容CSV与Markdown"
	],
	inject: [
		"document",
		"slots",
		"host"
	],
	requirements: ["需要本机 Python 3.10+"],
	requiredDeps: ["python-pdf"],
	source: "marketplace",
	plugin: T
};
export { D as default, D as manifest, E as plugin };
