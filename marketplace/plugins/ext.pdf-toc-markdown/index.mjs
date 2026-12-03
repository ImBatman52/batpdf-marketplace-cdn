// @batpdf-manifest {"id":"ext.pdf-toc-markdown","name":"目录生成与文档对比","version":"1.0.0","author":"官方扩展","category":"pdfexpert","summary":"按正文字号层级重建大纲书签并写回PDF，支持AI校对目录层级、提取Markdown文档以及逐页对比两版PDF文字差异。","capabilities":["字号层级自动生成与AI润色书签目录","按全书或页码范围提取干净Markdown","双版本PDF逐页差异高亮对比"],"inject":["document","slots","host","ai"],"requirements":["需要本机 Python 3.10+"],"requiredDeps":["python-pdf"],"originNote":"该插件的字号层级目录重建、Markdown提取与双版本文本比对功能综合参考了 pdf.tocgen、PyMuPDF4LLM 与 pdf-diff 开源项目。","originUrl":"https://github.com/Krasjet/pdf.tocgen"}
// \0batpdf-sdk:lucide-react
var e = globalThis.__BATPDF_SDK__.lucideReact, t = e.BookMarked, n = e.Copy, r = e.Download, i = e.FileDiff, a = e.ListTree, o = e.Plus, s = e.Sparkles, c = e.Trash2, l = globalThis.__BATPDF_SDK__.React, u = l.useEffect, d = l.useState, f = l.useSyncExternalStore, p = globalThis.__BATPDF_SDK__.jsxRuntime, m = p.jsx, h = p.jsxs, g = "ext.pdf-toc-markdown.modal";
function _(e, t) {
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
function v({ ctx: e }) {
	let n = f((t) => e.slots.subscribe(t), () => e.slots.getActiveToolModalId()), r = f((t) => e.document.subscribe(t), () => e.document.getSnapshot()), i = n === g;
	return r.isOpen ? /* @__PURE__ */ h("button", {
		type: "button",
		className: `toolbar-plugin-btn${i ? " is-active" : ""}`,
		title: "按字体层级识别生成书签目录、导出Markdown与对比两份PDF差异",
		onClick: () => e.slots.openToolModal(i ? null : g),
		children: [/* @__PURE__ */ m(t, { size: 15 }), /* @__PURE__ */ m("span", { children: "目录与对比" })]
	}) : null;
}
function y({ ctx: e, onClose: t }) {
	let l = f((t) => e.document.subscribe(t), () => e.document.getSnapshot()), [p, g] = d("toc"), [v, y] = d(!1), [b, x] = d(null), [S, C] = d(null), [w, T] = d([]), [E, D] = d(""), [O, k] = d(""), [A, j] = d(""), [M, N] = d(null), [P, F] = d(null), I = async (t = !1) => {
		let n = e.document.getRawBytes();
		if (n) {
			y(!0), x(null), C(null);
			try {
				let r = await e.host.runPythonPdfTool({
					action: "extract-toc",
					inputBytes: n,
					options: { forceHeuristic: t }
				});
				if (!r.ok) {
					x(r.error || "目录提取失败");
					return;
				}
				let i = r.data, a = Array.isArray(i.items) ? i.items : [];
				T(a), D(i.source === "existing" ? "已读取文档既有书签目录" : `已按字体层级智能识别${a.length}条目录候选`);
			} catch (e) {
				x(e instanceof Error ? e.message : "目录提取失败");
			} finally {
				y(!1);
			}
		}
	};
	u(() => {
		p === "toc" && w.length === 0 && I(!1);
	}, [l.fingerprint, p]);
	let L = async () => {
		let t = e.document, n = await t.acquireHandle?.(), r = n ? await t.getRawBytesFor?.(n) ?? e.document.getRawBytes() : e.document.getRawBytes();
		if (r) {
			y(!0), x(null);
			try {
				let i = await e.host.runPythonPdfTool({
					action: "apply-toc",
					inputBytes: r,
					options: { items: w }
				});
				if (!i.ok || !i.outputBytes) {
					x(i.error || "写入PDF书签失败");
					return;
				}
				n && t.commitToHandle ? await t.commitToHandle(n, i.outputBytes) : await e.document.replaceDocumentBytes(i.outputBytes), C(`已写入${w.length}条大纲书签并刷新左侧目录树`);
			} catch (e) {
				x(e instanceof Error ? e.message : "写入PDF书签失败");
			} finally {
				y(!1);
			}
		}
	}, R = async () => {
		if (w.length !== 0) {
			if (!e.ai.isConfigured()) x("请先在模型配置中添加可用AI模型后再润色目录层级");
			else {
				y(!0), x(null), C(null);
				try {
					let t = w.slice(0, 120).map((e) => ({
						level: e.level,
						title: e.title,
						page: e.page
					})), n = (await e.ai.complete({
						role: "general",
						temperature: .1,
						maxTokens: 2048,
						preferFastNoThink: !0,
						expectJson: !0,
						messages: [{
							role: "system",
							content: "Clean and normalize this PDF table of contents JSON array. Fix OCR spacing/broken words in titles, organize logical heading levels (1, 2, or 3), remove obvious running headers/page-number noise, and keep original valid page numbers intact. Output strictly a JSON array: [{\"level\":1,\"title\":\"...\",\"page\":1}]"
						}, {
							role: "user",
							content: JSON.stringify(t)
						}]
					})).text.match(/\[[\s\S]*\]/);
					if (!n) {
						x("AI未返回有效的JSON目录数组，请直接微调或重试");
						return;
					}
					let r = JSON.parse(n[0]).filter((e) => e && typeof e.title == "string" && e.title.trim()).map((e) => ({
						level: Math.max(1, Math.min(3, Math.floor(Number(e.level) || 1))),
						title: String(e.title).trim(),
						page: Math.max(1, Math.min(l.pageCount || 9999, Math.floor(Number(e.page) || 1)))
					}));
					if (r.length === 0) {
						x("润色结果为空，已保留原目录清单");
						return;
					}
					T(r), D(`已使用AI校对并整理${r.length}条目录层级`);
				} catch (e) {
					x(e instanceof Error ? e.message : "AI润色目录层级失败");
				} finally {
					y(!1);
				}
			}
		}
	}, z = async () => {
		let t = e.document.getRawBytes();
		if (!t) return;
		let n;
		if (A.trim() && (n = _(A, l.pageCount), n.length === 0)) x("Markdown页码范围无效（支持1-5, 8格式）");
		else {
			y(!0), x(null);
			try {
				let r = await e.host.runPythonPdfTool({
					action: "extract-markdown",
					inputBytes: t,
					options: n ? { pageNumbers: n } : void 0
				});
				if (!r.ok) {
					x(r.error || "提取Markdown失败");
					return;
				}
				k(r.data.markdown || "");
			} catch (e) {
				x(e instanceof Error ? e.message : "提取Markdown失败");
			} finally {
				y(!1);
			}
		}
	}, B = async () => {
		let t = e.document.getRawBytes();
		if (!t) return;
		let n = await e.host.openPdfFromPicker();
		if (n) {
			N({
				name: n.name,
				bytes: n.bytes
			}), y(!0), x(null);
			try {
				let r = await e.host.runPythonPdfTool({
					action: "diff-pdfs",
					inputBytes: t,
					compareBytes: n.bytes
				});
				if (!r.ok) {
					x(r.error || "文档差异比对失败");
					return;
				}
				F(r.data);
			} catch (e) {
				x(e instanceof Error ? e.message : "文档差异比对失败");
			} finally {
				y(!1);
			}
		}
	};
	return /* @__PURE__ */ h("div", {
		className: "tool-modal-stack",
		children: [
			/* @__PURE__ */ h("div", {
				className: "tool-seg-group",
				children: [
					/* @__PURE__ */ h("button", {
						type: "button",
						className: `tool-seg-btn${p === "toc" ? " is-active" : ""}`,
						onClick: () => g("toc"),
						children: [/* @__PURE__ */ m(a, {
							size: 14,
							style: {
								marginRight: 4,
								verticalAlign: "-2px"
							}
						}), "智能生成书签目录"]
					}),
					/* @__PURE__ */ m("button", {
						type: "button",
						className: `tool-seg-btn${p === "markdown" ? " is-active" : ""}`,
						onClick: () => g("markdown"),
						children: "导出结构化Markdown"
					}),
					/* @__PURE__ */ h("button", {
						type: "button",
						className: `tool-seg-btn${p === "diff" ? " is-active" : ""}`,
						onClick: () => g("diff"),
						children: [/* @__PURE__ */ m(i, {
							size: 14,
							style: {
								marginRight: 4,
								verticalAlign: "-2px"
							}
						}), "两份PDF差异比对"]
					})
				]
			}),
			p === "toc" ? /* @__PURE__ */ h("div", {
				className: "tool-modal-stack",
				children: [
					/* @__PURE__ */ h("div", {
						style: {
							display: "flex",
							justifyContent: "space-between",
							alignItems: "center",
							gap: 8,
							flexWrap: "wrap"
						},
						children: [/* @__PURE__ */ m("span", {
							style: {
								fontSize: 12.5,
								color: "var(--text-secondary)"
							},
							children: E || "点击右侧按字号重新扫描章节"
						}), /* @__PURE__ */ h("div", {
							style: {
								display: "flex",
								gap: 6,
								flexWrap: "wrap"
							},
							children: [
								/* @__PURE__ */ m("button", {
									type: "button",
									className: "hub-btn",
									disabled: v,
									onClick: () => void I(!0),
									children: "按字号重算章节"
								}),
								/* @__PURE__ */ h("button", {
									type: "button",
									className: "hub-btn",
									disabled: v || w.length === 0,
									onClick: () => void R(),
									children: [/* @__PURE__ */ m(s, { size: 13 }), " AI润色目录层级"]
								}),
								/* @__PURE__ */ h("button", {
									type: "button",
									className: "hub-btn",
									onClick: () => T((e) => [...e, {
										level: 1,
										title: "新章节标题",
										page: l.currentPage
									}]),
									children: [/* @__PURE__ */ m(o, { size: 14 }), " 新增一条"]
								})
							]
						})]
					}),
					/* @__PURE__ */ m("div", {
						style: {
							maxHeight: 290,
							overflowY: "auto",
							border: "1px solid var(--border-subtle)",
							borderRadius: 8,
							padding: 8
						},
						children: w.length === 0 ? /* @__PURE__ */ m("div", {
							style: {
								padding: 20,
								textAlign: "center",
								color: "var(--text-muted)",
								fontSize: 13
							},
							children: "未发现书签，请点击上方按钮按字号重算或手动新增。"
						}) : w.map((t, n) => /* @__PURE__ */ h("div", {
							style: {
								display: "flex",
								gap: 6,
								alignItems: "center",
								marginBottom: 6
							},
							children: [
								/* @__PURE__ */ h("select", {
									className: "tool-input",
									style: { width: 76 },
									value: t.level,
									onChange: (e) => {
										let t = Number(e.target.value);
										T((e) => e.map((e, r) => r === n ? {
											...e,
											level: t
										} : e));
									},
									children: [
										/* @__PURE__ */ m("option", {
											value: 1,
											children: "一级"
										}),
										/* @__PURE__ */ m("option", {
											value: 2,
											children: "二级"
										}),
										/* @__PURE__ */ m("option", {
											value: 3,
											children: "三级"
										})
									]
								}),
								/* @__PURE__ */ m("input", {
									className: "tool-input",
									style: { flex: 1 },
									value: t.title,
									onChange: (e) => {
										let t = e.target.value;
										T((e) => e.map((e, r) => r === n ? {
											...e,
											title: t
										} : e));
									}
								}),
								/* @__PURE__ */ m("input", {
									className: "tool-input",
									style: { width: 68 },
									type: "number",
									min: 1,
									max: l.pageCount || 9999,
									value: t.page,
									onChange: (e) => {
										let t = Number(e.target.value) || 1;
										T((e) => e.map((e, r) => r === n ? {
											...e,
											page: t
										} : e));
									}
								}),
								/* @__PURE__ */ m("button", {
									type: "button",
									className: "hub-btn",
									title: `跳转正文到第${t.page}页预览位置`,
									onClick: () => e.document.goToPage(Math.max(1, Math.min(l.pageCount || 1, t.page)), void 0, { instant: !0 }),
									children: "跳转"
								}),
								/* @__PURE__ */ m("button", {
									type: "button",
									className: "hub-btn",
									"aria-label": "删除目录项",
									onClick: () => T((e) => e.filter((e, t) => t !== n)),
									children: /* @__PURE__ */ m(c, { size: 14 })
								})
							]
						}, n))
					}),
					/* @__PURE__ */ m("div", {
						className: "tool-modal-actions",
						children: /* @__PURE__ */ m("button", {
							type: "button",
							className: "hub-btn hub-btn-primary",
							disabled: v || w.length === 0,
							onClick: () => void L(),
							children: "写入PDF大纲并支持撤销"
						})
					})
				]
			}) : null,
			p === "markdown" ? /* @__PURE__ */ h("div", {
				className: "tool-modal-stack",
				children: [
					/* @__PURE__ */ h("div", {
						style: {
							display: "flex",
							gap: 8,
							justifyContent: "space-between",
							alignItems: "center",
							flexWrap: "wrap"
						},
						children: [/* @__PURE__ */ m("span", {
							style: {
								fontSize: 12.5,
								color: "var(--text-secondary)"
							},
							children: "按字体层级自动区分主副标题、修复连字符并标注页码锚点"
						}), /* @__PURE__ */ h("div", {
							style: {
								display: "flex",
								gap: 6,
								alignItems: "center"
							},
							children: [/* @__PURE__ */ m("input", {
								className: "tool-input tabular-nums",
								style: { width: 150 },
								"aria-label": "提取页码范围",
								placeholder: "全书或如 1-5, 8",
								value: A,
								onChange: (e) => j(e.target.value)
							}), /* @__PURE__ */ m("button", {
								type: "button",
								className: "hub-btn hub-btn-primary",
								disabled: v,
								onClick: () => void z(),
								children: v ? "提取排版中" : A.trim() ? "提取指定页Markdown" : "提取整篇Markdown"
							})]
						})]
					}),
					/* @__PURE__ */ m("textarea", {
						className: "tool-input",
						rows: 12,
						readOnly: !0,
						value: O,
						placeholder: "点击右上角按钮即可提取面向大模型和知识库的Markdown文档",
						style: {
							fontFamily: "monospace",
							fontSize: 12
						}
					}),
					O ? /* @__PURE__ */ h("div", {
						className: "tool-modal-actions",
						children: [/* @__PURE__ */ h("button", {
							type: "button",
							className: "hub-btn",
							onClick: () => {
								e.host.writeRichClipboard({ text: O }), C("已复制完整Markdown内容到剪贴板");
							},
							children: [/* @__PURE__ */ m(n, { size: 14 }), " 复制全文"]
						}), /* @__PURE__ */ h("button", {
							type: "button",
							className: "hub-btn hub-btn-primary",
							onClick: () => {
								let t = l.fileName.replace(/\.pdf$/i, "") || "document";
								e.host.saveBinaryFile(`${t}.md`, new TextEncoder().encode(O), [{
									name: "Markdown",
									extensions: ["md"]
								}]);
							},
							children: [/* @__PURE__ */ m(r, { size: 14 }), " 保存为Markdown文件"]
						})]
					}) : null
				]
			}) : null,
			p === "diff" ? /* @__PURE__ */ h("div", {
				className: "tool-modal-stack",
				children: [/* @__PURE__ */ h("div", {
					style: {
						display: "flex",
						gap: 10,
						alignItems: "center",
						justifyContent: "space-between"
					},
					children: [/* @__PURE__ */ h("div", {
						style: { fontSize: 13 },
						children: [
							"当前基准文档 ",
							/* @__PURE__ */ m("strong", { children: l.fileName }),
							M ? /* @__PURE__ */ h("span", {
								style: {
									marginLeft: 10,
									color: "var(--text-secondary)"
								},
								children: ["对比目标 ", M.name]
							}) : null
						]
					}), /* @__PURE__ */ m("button", {
						type: "button",
						className: "hub-btn hub-btn-primary",
						disabled: v,
						onClick: () => void B(),
						children: v ? "正在比对" : "选择对比版PDF并分析差异"
					})]
				}), P ? /* @__PURE__ */ h("div", {
					style: {
						maxHeight: 310,
						overflowY: "auto",
						border: "1px solid var(--border-subtle)",
						borderRadius: 8,
						padding: 12
					},
					children: [/* @__PURE__ */ h("div", {
						style: {
							fontSize: 13,
							fontWeight: 600,
							marginBottom: 10
						},
						children: [
							"共发现",
							P.changedPages,
							"页存在增删变化（新增",
							P.addedTotal,
							"处，删减",
							P.removedTotal,
							"处）"
						]
					}), P.diffs.length === 0 ? /* @__PURE__ */ m("div", {
						style: {
							fontSize: 13,
							color: "var(--text-muted)"
						},
						children: "两份文档逐页正文文本完全一致。"
					}) : P.diffs.map((n) => /* @__PURE__ */ h("div", {
						style: {
							marginBottom: 12,
							paddingBottom: 10,
							borderBottom: "1px solid var(--border-subtle)"
						},
						children: [
							/* @__PURE__ */ h("div", {
								style: {
									display: "flex",
									justifyContent: "space-between",
									marginBottom: 6
								},
								children: [/* @__PURE__ */ h("strong", { children: [
									"第",
									n.pageNumber,
									"页"
								] }), /* @__PURE__ */ m("button", {
									type: "button",
									className: "hub-btn",
									onClick: () => {
										e.document.goToPage(n.pageNumber), t();
									},
									children: "跳至该页"
								})]
							}),
							n.removed.map((e, t) => /* @__PURE__ */ h("div", {
								style: {
									fontSize: 12,
									color: "#b91c1c",
									background: "rgba(220,38,38,0.08)",
									padding: "2px 6px",
									borderRadius: 4,
									marginBottom: 2
								},
								children: ["删去 ", e]
							}, `r-${t}`)),
							n.added.map((e, t) => /* @__PURE__ */ h("div", {
								style: {
									fontSize: 12,
									color: "#047857",
									background: "rgba(5,150,105,0.08)",
									padding: "2px 6px",
									borderRadius: 4,
									marginBottom: 2
								},
								children: ["新增 ", e]
							}, `a-${t}`))
						]
					}, n.pageNumber))]
				}) : null]
			}) : null,
			b ? /* @__PURE__ */ m("div", {
				className: "tool-error-banner",
				children: b
			}) : null,
			S ? /* @__PURE__ */ m("div", {
				className: "tool-success-banner",
				children: S
			}) : null
		]
	});
}
var b = {
	name: "ext.pdf-toc-markdown",
	inject: [
		"document",
		"slots",
		"host",
		"ai"
	],
	apply(e) {
		e.slots.registerToolbarItem(e, {
			id: "ext.pdf-toc-markdown.btn",
			pluginId: "ext.pdf-toc-markdown",
			order: 64,
			label: "目录与对比",
			placement: "ribbon",
			render: () => /* @__PURE__ */ m(v, { ctx: e })
		}), e.slots.registerToolModal(e, {
			id: g,
			pluginId: "ext.pdf-toc-markdown",
			order: 64,
			title: "目录生成与论文对比",
			summary: "从正文字体层级自动重建PDF书签目录、导出LLM友好Markdown并比对修回稿差异",
			requiresOpenDocument: !0,
			icon: /* @__PURE__ */ m(t, { size: 16 }),
			render: (t) => /* @__PURE__ */ m(y, {
				ctx: e,
				onClose: t
			})
		});
	}
}, x = b, S = {
	id: "ext.pdf-toc-markdown",
	name: "目录生成与文档对比",
	version: "1.0.0",
	author: "官方扩展",
	category: "pdfexpert",
	defaultEnabled: !1,
	canDisable: !0,
	summary: "按正文字号层级重建大纲书签并写回PDF，支持AI校对目录层级、提取Markdown文档以及逐页对比两版PDF文字差异。",
	capabilities: [
		"字号层级自动生成与AI润色书签目录",
		"按全书或页码范围提取干净Markdown",
		"双版本PDF逐页差异高亮对比"
	],
	inject: [
		"document",
		"slots",
		"host",
		"ai"
	],
	requirements: ["需要本机 Python 3.10+"],
	requiredDeps: ["python-pdf"],
	originNote: "该插件的字号层级目录重建、Markdown提取与双版本文本比对功能综合参考了 pdf.tocgen、PyMuPDF4LLM 与 pdf-diff 开源项目。",
	originUrl: "https://github.com/Krasjet/pdf.tocgen",
	source: "marketplace",
	plugin: b
};
export { S as default, S as manifest, x as plugin };
