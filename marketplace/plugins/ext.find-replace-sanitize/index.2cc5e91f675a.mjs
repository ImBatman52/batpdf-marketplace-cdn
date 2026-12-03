// @batpdf-manifest {"id":"ext.find-replace-sanitize","name":"查找替换、定稿与清理隐藏数据","version":"1.0.0","author":"官方扩展","category":"ilovepdf","summary":"支持先预览匹配上下文再原位替换PDF文字，提供批注表单平坦化定稿与元数据脚本附件脱敏清理。","capabilities":["预览匹配位置与PDF原位文字替换","批注表单平坦化与高清不可修改定稿","清理文档元数据、隐藏脚本与内嵌附件"],"inject":["document","slots","host"],"requirements":["需要本机 Python 3.10+"],"requiredDeps":["python-pdf"]}
// \0batpdf-sdk:lucide-react
var e = globalThis.__BATPDF_SDK__.lucideReact, t = e.FileCheck2, n = e.Lock, r = e.Replace, i = e.Search, a = e.ShieldCheck, o = globalThis.__BATPDF_SDK__.React, s = o.useEffect, c = o.useState, l = o.useSyncExternalStore;
// src/kernel/utils/platform.ts
function ee(e) {
	if (typeof e == "string" && e.trim()) return e.trim();
	if (typeof window < "u" && window.batpdfHost?.platform) return window.batpdfHost.platform;
	if (typeof navigator < "u") {
		let e = navigator.platform || navigator.userAgent || "";
		if (e) return e;
	}
	return typeof process < "u" && typeof process.platform == "string" ? process.platform : "linux";
}
function u(e) {
	let t = ee(e);
	return /darwin|mac/i.test(t) ? "platform-darwin" : /win/i.test(t) ? "platform-win32" : "platform-linux";
}
function d(e) {
	return u(e) === "platform-darwin";
}
function te(e, t) {
	return e ? d(t) ? e : e.replaceAll("⌘", "Ctrl+").replaceAll("⌃", "Ctrl+").replaceAll("⌥", "Alt+").replaceAll("⇧", "Shift+").replaceAll("⌫", "Del").replace(/\b(?:Command|Cmd)\+/g, "Ctrl+").replace(/\+\+/g, "+") : "";
}
// \0batpdf-sdk:react/jsx-runtime
var f = globalThis.__BATPDF_SDK__.jsxRuntime, p = f.jsx, m = f.jsxs, h = "ext.find-replace-sanitize", g = "ext.find-replace-sanitize.modal", _ = class {
	listeners = /* @__PURE__ */ new Set();
	state = {
		nonce: 0,
		tab: "replace",
		query: ""
	};
	subscribe(e) {
		return this.listeners.add(e), () => {
			this.listeners.delete(e);
		};
	}
	getSnapshot() {
		return this.state;
	}
	openWithQuery(e) {
		this.state = {
			nonce: this.state.nonce + 1,
			tab: "replace",
			query: e.trim()
		};
		for (let e of this.listeners) e();
	}
};
async function v(e, t, n, r) {
	return e.host.runPythonPdfTool({
		action: t,
		inputBytes: n,
		options: r
	});
}
function ne(e, t) {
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
function re(e) {
	if (!e) return "已完成隐藏数据清理";
	let t = [];
	return e.metadataFields && e.metadataFields > 0 && t.push(`元数据${e.metadataFields}项`), e.xmpRemoved && t.push("XMP信息"), e.attachmentsRemoved && e.attachmentsRemoved > 0 && t.push(`内嵌附件${e.attachmentsRemoved}个`), e.javascriptRemoved && e.javascriptRemoved > 0 && t.push(`隐藏脚本${e.javascriptRemoved}处`), e.hiddenLayersRemoved && e.hiddenLayersRemoved > 0 && t.push(`隐藏图层${e.hiddenLayersRemoved}个`), e.invisibleTextPages && e.invisibleTextPages > 0 && t.push(`不可见文字层${e.invisibleTextPages}页`), e.annotationsRemoved && e.annotationsRemoved > 0 && t.push(`页面批注${e.annotationsRemoved}处`), t.length === 0 ? "已执行文档结构重组与脱敏输出，未检出多余隐藏项" : `已清理${t.join("、")}`;
}
function y({ ctx: e }) {
	let t = l((t) => e.slots.subscribe(t), () => e.slots.getActiveToolModalId());
	if (!l((t) => e.document.subscribe(t), () => e.document.getSnapshot()).isOpen) return null;
	let n = t === g;
	return /* @__PURE__ */ m("button", {
		type: "button",
		className: `toolbar-plugin-btn${n ? " is-active" : ""}`,
		title: "全文查找替换、平坦化定稿与清理PDF隐藏数据",
		onClick: () => e.slots.openToolModal(n ? null : g),
		children: [/* @__PURE__ */ p(a, { size: 15 }), /* @__PURE__ */ p("span", { children: "替换定稿" })]
	});
}
function ie({ ctx: e, prefillStore: o, onClose: ee }) {
	let u = l((t) => e.document.subscribe(t), () => e.document.getSnapshot()), d = l((e) => o.subscribe(e), () => o.getSnapshot()), [f, h] = c("replace"), [g, _] = c(""), [y, ie] = c(""), [b, ae] = c(!1), [x, S] = c("all"), [C, oe] = c("1-5"), [w, T] = c(!1), [E, D] = c(null), [O, k] = c(!1), [A, j] = c(200), [M, N] = c("all"), [P, se] = c("1-5"), [F, I] = c(!0), [L, R] = c(!0), [z, B] = c(!0), [V, H] = c(!0), [U, W] = c(!0), [G, K] = c(!1), [q, J] = c(!1), [Y, X] = c(!1), [ce, Z] = c(null), [le, Q] = c(null);
	if (s(() => {
		d.nonce > 0 && (h(d.tab), d.query && (_(d.query), D(null)));
	}, [
		d.nonce,
		d.tab,
		d.query
	]), s(() => {
		D(null);
	}, [u.fingerprint]), !u.isOpen) return /* @__PURE__ */ p("p", {
		className: "sidebar-empty",
		children: "请先打开一个PDF文档后再进行查找替换、定稿或清理操作。"
	});
	let $ = (e, t) => {
		if (e === "all") return;
		if (e === "current") return [u.currentPage];
		let n = ne(t, u.pageCount);
		return n.length === 0 ? (Z(`请输入有效页码范围（共${u.pageCount}页，如1-3, 5）`), null) : n;
	}, ue = async () => {
		let t = g.trim();
		if (!t) {
			Z("请输入待查找的关键词或短语");
			return;
		}
		let n = $(x, C);
		if (n === null) return;
		let r = e.document.getRawBytes();
		if (r) {
			T(!0), Z(null), Q(null);
			try {
				let i = {
					mode: "find",
					query: t,
					caseSensitive: b
				};
				n && (i.pages = n);
				let a = await v(e, "find-replace-sanitize", r, i);
				if (!a?.ok) {
					Z(a?.error || "查找匹配内容失败");
					return;
				}
				let o = a.data ?? a.meta, s = Array.isArray(o?.matches) ? o.matches : [], c = Number(o?.totalMatches ?? s.reduce((e, t) => e + (t.count || 0), 0)), l = Number(o?.matchedPages ?? s.length);
				D({
					query: t,
					totalMatches: c,
					matchedPages: l,
					matches: s
				});
			} catch (e) {
				Z(e instanceof Error ? e.message : "查找匹配内容失败");
			} finally {
				T(!1);
			}
		}
	}, de = async (t) => {
		if (Y || w) return;
		Z(null), Q(null);
		let n = {}, r = "查找替换文字", i = "replaced";
		if (f === "replace") {
			let e = g.trim();
			if (!e) {
				Z("请输入待查找的关键词或短语");
				return;
			}
			let t = $(x, C);
			if (t === null) return;
			n.mode = "replace", n.query = e, n.replacement = y, n.caseSensitive = b, t && (n.pages = t), r = "PDF文字查找替换", i = "replaced";
		} else if (f === "flatten") {
			let e = $(M, P);
			if (e === null) return;
			n.mode = "flatten", n.rasterize = O, O && (n.dpi = A), e && (n.pages = e), r = O ? "转为不可修改定稿版" : "平坦化文档定稿", i = "final";
		} else {
			if (!F && !L && !z && !V && !U && !G && !q) {
				Z("请至少勾选一项待清理的隐藏数据");
				return;
			}
			n.mode = "sanitize", n.removeMetadata = F, n.removeXmp = L, n.removeAttachments = z, n.removeJavaScript = V, n.removeHiddenLayers = U, n.removeInvisibleText = G, n.removeAnnotations = q, r = "清理PDF隐藏数据", i = "sanitized";
		}
		let a = t ? null : e.document.acquireHandle(), o = a ? e.document.getRawBytesFor(a) : e.document.getRawBytes();
		if (o) {
			X(!0);
			try {
				let s = await v(e, "find-replace-sanitize", o, n);
				if (!s?.ok || !s.outputBytes) {
					Z(s?.error || "执行文档处理失败");
					return;
				}
				let c = s.data ?? s.meta, l = "";
				if (f === "replace") {
					let e = c, t = Number(e?.replacedCount ?? 0), n = Number(e?.affectedPages ?? 0);
					l = t > 0 ? `共替换${t}处（涉及${n}页）` : "未发现可替换的匹配文本";
				} else if (f === "flatten") {
					let e = c;
					l = O ? `已生成${e?.pageCount ?? u.pageCount}页${A}DPI不可修改定稿版` : `已平坦化${Number(e?.flattenedAnnots ?? 0)}处批注与${Number(e?.flattenedWidgets ?? 0)}个表单域`;
				} else l = re(c?.removedSummary);
				if (t) {
					let t = u.fileName.replace(/\.pdf$/i, "") || "document";
					await e.host.savePdfBytes(`${t}_${i}.pdf`, s.outputBytes) && Q(`已另存为新PDF，${l}`);
				} else await e.document.commitToHandle(a, s.outputBytes, void 0, { label: r }), Q(`${l}，可按${te("Command+Z", e.host.platform)}撤销`), f === "replace" && D(null);
			} catch (e) {
				Z(e instanceof Error ? e.message : "执行文档处理失败");
			} finally {
				X(!1);
			}
		}
	};
	return /* @__PURE__ */ m("div", {
		className: "tool-modal-stack",
		children: [
			/* @__PURE__ */ m("div", {
				className: "tool-seg-group",
				children: [
					/* @__PURE__ */ p("button", {
						type: "button",
						className: `tool-seg-btn${f === "replace" ? " is-active" : ""}`,
						onClick: () => {
							h("replace"), Z(null);
						},
						children: "查找替换"
					}),
					/* @__PURE__ */ p("button", {
						type: "button",
						className: `tool-seg-btn${f === "flatten" ? " is-active" : ""}`,
						onClick: () => {
							h("flatten"), Z(null);
						},
						children: "文档定稿"
					}),
					/* @__PURE__ */ p("button", {
						type: "button",
						className: `tool-seg-btn${f === "sanitize" ? " is-active" : ""}`,
						onClick: () => {
							h("sanitize"), Z(null);
						},
						children: "删除隐藏数据"
					})
				]
			}),
			f === "replace" ? /* @__PURE__ */ m("div", {
				className: "tool-modal-stack",
				style: { gap: 12 },
				children: [
					/* @__PURE__ */ m("div", {
						className: "tool-form-row",
						children: [/* @__PURE__ */ m("label", {
							className: "tool-field",
							children: [/* @__PURE__ */ p("span", { children: "查找内容" }), /* @__PURE__ */ p("input", {
								type: "text",
								className: "tool-input",
								placeholder: "输入待查找的文字或短语",
								value: g,
								onChange: (e) => {
									_(e.target.value), D(null);
								},
								onKeyDown: (e) => {
									e.key === "Enter" && (e.preventDefault(), ue());
								}
							})]
						}), /* @__PURE__ */ m("label", {
							className: "tool-field",
							children: [/* @__PURE__ */ p("span", { children: "替换为（留空表示删除匹配词）" }), /* @__PURE__ */ p("input", {
								type: "text",
								className: "tool-input",
								placeholder: "输入替换后的新文字",
								value: y,
								onChange: (e) => ie(e.target.value)
							})]
						})]
					}),
					/* @__PURE__ */ m("div", {
						style: {
							display: "flex",
							alignItems: "center",
							justifyContent: "space-between",
							gap: 10,
							flexWrap: "wrap"
						},
						children: [/* @__PURE__ */ m("label", {
							className: "tool-checkbox-row",
							children: [/* @__PURE__ */ p("input", {
								type: "checkbox",
								checked: b,
								onChange: (e) => {
									ae(e.target.checked), D(null);
								}
							}), /* @__PURE__ */ p("span", { children: "区分英文大小写" })]
						}), /* @__PURE__ */ m("button", {
							type: "button",
							className: "hub-btn",
							disabled: w || Y,
							onClick: () => void ue(),
							children: [/* @__PURE__ */ p(i, { size: 14 }), /* @__PURE__ */ p("span", { children: w ? "正在查找" : "先预览匹配位置" })]
						})]
					}),
					/* @__PURE__ */ m("div", {
						className: "tool-form-row",
						style: { alignItems: "flex-end" },
						children: [/* @__PURE__ */ m("div", {
							className: "tool-field",
							children: [/* @__PURE__ */ p("span", { children: "查找与替换范围" }), /* @__PURE__ */ m("div", {
								className: "tool-seg-group",
								children: [
									/* @__PURE__ */ p("button", {
										type: "button",
										className: `tool-seg-btn${x === "all" ? " is-active" : ""}`,
										onClick: () => S("all"),
										children: "全部页面"
									}),
									/* @__PURE__ */ m("button", {
										type: "button",
										className: `tool-seg-btn${x === "current" ? " is-active" : ""}`,
										onClick: () => S("current"),
										children: [
											"仅第",
											u.currentPage,
											"页"
										]
									}),
									/* @__PURE__ */ p("button", {
										type: "button",
										className: `tool-seg-btn${x === "range" ? " is-active" : ""}`,
										onClick: () => S("range"),
										children: "指定页码"
									})
								]
							})]
						}), x === "range" ? /* @__PURE__ */ m("label", {
							className: "tool-field",
							style: { maxWidth: 180 },
							children: [/* @__PURE__ */ m("span", { children: [
								"页码范围（共",
								u.pageCount,
								"页）"
							] }), /* @__PURE__ */ p("input", {
								type: "text",
								className: "tool-input",
								placeholder: "1-5, 8",
								value: C,
								onChange: (e) => oe(e.target.value)
							})]
						}) : null]
					}),
					E ? /* @__PURE__ */ m("div", {
						style: {
							padding: 12,
							borderRadius: 10,
							backgroundColor: "var(--bg-chrome)",
							border: "1px solid var(--border-subtle)",
							display: "flex",
							flexDirection: "column",
							gap: 8
						},
						children: [/* @__PURE__ */ p("div", {
							style: {
								fontSize: 12.5,
								fontWeight: 600,
								color: "var(--text-primary)"
							},
							children: E.totalMatches > 0 ? `在${E.matchedPages}个页面中找到${E.totalMatches}处匹配` : `未在指定范围内找到“${E.query}”`
						}), E.matches.length > 0 ? /* @__PURE__ */ p("div", {
							style: {
								display: "flex",
								flexDirection: "column",
								gap: 6,
								maxHeight: 190,
								overflowY: "auto"
							},
							children: E.matches.map((t) => /* @__PURE__ */ m("div", {
								className: "tool-option-card",
								style: {
									padding: "8px 10px",
									display: "flex",
									alignItems: "center",
									justifyContent: "space-between",
									gap: 8
								},
								children: [/* @__PURE__ */ m("div", {
									style: {
										minWidth: 0,
										flex: 1,
										display: "flex",
										flexDirection: "column",
										gap: 2
									},
									children: [/* @__PURE__ */ m("div", {
										style: {
											display: "flex",
											alignItems: "center",
											gap: 6,
											fontSize: 12
										},
										children: [/* @__PURE__ */ m("span", {
											style: {
												fontWeight: 600,
												color: "var(--text-primary)"
											},
											children: [
												"第",
												t.pageNumber,
												"页"
											]
										}), /* @__PURE__ */ m("span", {
											style: { color: "var(--text-muted)" },
											children: [
												"匹配",
												t.count,
												"处"
											]
										})]
									}), /* @__PURE__ */ p("div", {
										style: {
											fontSize: 12,
											color: "var(--text-secondary)",
											whiteSpace: "nowrap",
											overflow: "hidden",
											textOverflow: "ellipsis"
										},
										title: t.snippet,
										children: t.snippet
									})]
								}), /* @__PURE__ */ m("button", {
									type: "button",
									className: "hub-btn",
									style: {
										height: 26,
										fontSize: 12,
										padding: "0 9px"
									},
									onClick: () => e.document.goToPage(t.pageNumber),
									children: [
										"定位第",
										t.pageNumber,
										"页"
									]
								})]
							}, t.pageNumber))
						}) : null]
					}) : null
				]
			}) : f === "flatten" ? /* @__PURE__ */ m("div", {
				className: "tool-modal-stack",
				style: { gap: 12 },
				children: [
					/* @__PURE__ */ m("div", {
						style: {
							display: "grid",
							gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
							gap: 10
						},
						children: [/* @__PURE__ */ m("button", {
							type: "button",
							className: `tool-option-card${O ? "" : " is-selected"}`,
							style: {
								padding: 12,
								display: "flex",
								flexDirection: "column",
								alignItems: "flex-start",
								gap: 6,
								textAlign: "left",
								cursor: "pointer"
							},
							onClick: () => k(!1),
							children: [/* @__PURE__ */ m("div", {
								style: {
									display: "flex",
									alignItems: "center",
									gap: 6,
									fontWeight: 600,
									fontSize: 13
								},
								children: [/* @__PURE__ */ p(t, { size: 15 }), /* @__PURE__ */ p("span", { children: "标准平坦化定稿" })]
							}), /* @__PURE__ */ p("span", {
								style: {
									fontSize: 12,
									color: "var(--text-secondary)",
									lineHeight: 1.5
								},
								children: "将批注、图章与表单填写值合并写入正文图层并锁定，保持正文矢量清晰度与文本搜索能力。"
							})]
						}), /* @__PURE__ */ m("button", {
							type: "button",
							className: `tool-option-card${O ? " is-selected" : ""}`,
							style: {
								padding: 12,
								display: "flex",
								flexDirection: "column",
								alignItems: "flex-start",
								gap: 6,
								textAlign: "left",
								cursor: "pointer"
							},
							onClick: () => k(!0),
							children: [/* @__PURE__ */ m("div", {
								style: {
									display: "flex",
									alignItems: "center",
									gap: 6,
									fontWeight: 600,
									fontSize: 13
								},
								children: [/* @__PURE__ */ p(n, { size: 15 }), /* @__PURE__ */ p("span", { children: "高分辨率不可修改定稿版" })]
							}), /* @__PURE__ */ p("span", {
								style: {
									fontSize: 12,
									color: "var(--text-secondary)",
									lineHeight: 1.5
								},
								children: "将全部内容栅格化为高清图像定稿输出，防止文本被直接选中篡改，适合外发合同与档案留存。"
							})]
						})]
					}),
					O ? /* @__PURE__ */ m("div", {
						className: "tool-field",
						children: [/* @__PURE__ */ p("span", { children: "定稿渲染清晰度" }), /* @__PURE__ */ m("div", {
							className: "tool-seg-group",
							children: [/* @__PURE__ */ p("button", {
								type: "button",
								className: `tool-seg-btn${A === 150 ? " is-active" : ""}`,
								onClick: () => j(150),
								children: "150DPI（体积均衡）"
							}), /* @__PURE__ */ p("button", {
								type: "button",
								className: `tool-seg-btn${A === 200 ? " is-active" : ""}`,
								onClick: () => j(200),
								children: "200DPI（高清打印）"
							})]
						})]
					}) : null,
					/* @__PURE__ */ m("div", {
						className: "tool-form-row",
						style: { alignItems: "flex-end" },
						children: [/* @__PURE__ */ m("div", {
							className: "tool-field",
							children: [/* @__PURE__ */ p("span", { children: "定稿页面范围" }), /* @__PURE__ */ m("div", {
								className: "tool-seg-group",
								children: [
									/* @__PURE__ */ p("button", {
										type: "button",
										className: `tool-seg-btn${M === "all" ? " is-active" : ""}`,
										onClick: () => N("all"),
										children: "全部页面"
									}),
									/* @__PURE__ */ m("button", {
										type: "button",
										className: `tool-seg-btn${M === "current" ? " is-active" : ""}`,
										onClick: () => N("current"),
										children: [
											"仅第",
											u.currentPage,
											"页"
										]
									}),
									/* @__PURE__ */ p("button", {
										type: "button",
										className: `tool-seg-btn${M === "range" ? " is-active" : ""}`,
										onClick: () => N("range"),
										children: "指定页码"
									})
								]
							})]
						}), M === "range" ? /* @__PURE__ */ m("label", {
							className: "tool-field",
							style: { maxWidth: 180 },
							children: [/* @__PURE__ */ m("span", { children: [
								"页码范围（共",
								u.pageCount,
								"页）"
							] }), /* @__PURE__ */ p("input", {
								type: "text",
								className: "tool-input",
								placeholder: "1-5, 8",
								value: P,
								onChange: (e) => se(e.target.value)
							})]
						}) : null]
					})
				]
			}) : /* @__PURE__ */ m("div", {
				className: "tool-modal-stack",
				style: { gap: 10 },
				children: [/* @__PURE__ */ m("div", {
					style: {
						display: "flex",
						alignItems: "center",
						justifyContent: "space-between",
						gap: 8
					},
					children: [/* @__PURE__ */ p("span", {
						style: {
							fontSize: 12.5,
							color: "var(--text-secondary)"
						},
						children: "勾选需要从PDF中清除的隐藏信息项"
					}), /* @__PURE__ */ m("div", {
						style: {
							display: "inline-flex",
							gap: 6
						},
						children: [/* @__PURE__ */ p("button", {
							type: "button",
							className: "hub-btn",
							style: {
								height: 26,
								fontSize: 12,
								padding: "0 9px"
							},
							onClick: () => {
								I(!0), R(!0), B(!0), H(!0), W(!0), K(!1), J(!1);
							},
							children: "推荐脱敏项"
						}), /* @__PURE__ */ p("button", {
							type: "button",
							className: "hub-btn",
							style: {
								height: 26,
								fontSize: 12,
								padding: "0 9px"
							},
							onClick: () => {
								I(!0), R(!0), B(!0), H(!0), W(!0), K(!0), J(!0);
							},
							children: "全选清理"
						})]
					})]
				}), /* @__PURE__ */ m("div", {
					style: {
						padding: 12,
						borderRadius: 10,
						backgroundColor: "var(--bg-chrome)",
						border: "1px solid var(--border-subtle)",
						display: "flex",
						flexDirection: "column",
						gap: 9
					},
					children: [
						/* @__PURE__ */ m("label", {
							className: "tool-checkbox-row",
							children: [/* @__PURE__ */ p("input", {
								type: "checkbox",
								checked: F,
								onChange: (e) => I(e.target.checked)
							}), /* @__PURE__ */ p("span", { children: "清除基础文档元数据（作者、主题、关键词、创建程序与修改时间）" })]
						}),
						/* @__PURE__ */ m("label", {
							className: "tool-checkbox-row",
							children: [/* @__PURE__ */ p("input", {
								type: "checkbox",
								checked: L,
								onChange: (e) => R(e.target.checked)
							}), /* @__PURE__ */ p("span", { children: "清除XMP扩展元数据与历史修订记录" })]
						}),
						/* @__PURE__ */ m("label", {
							className: "tool-checkbox-row",
							children: [/* @__PURE__ */ p("input", {
								type: "checkbox",
								checked: z,
								onChange: (e) => B(e.target.checked)
							}), /* @__PURE__ */ p("span", { children: "清除文档内嵌附件文件" })]
						}),
						/* @__PURE__ */ m("label", {
							className: "tool-checkbox-row",
							children: [/* @__PURE__ */ p("input", {
								type: "checkbox",
								checked: V,
								onChange: (e) => H(e.target.checked)
							}), /* @__PURE__ */ p("span", { children: "清除隐藏JavaScript脚本与自动触发动作" })]
						}),
						/* @__PURE__ */ m("label", {
							className: "tool-checkbox-row",
							children: [/* @__PURE__ */ p("input", {
								type: "checkbox",
								checked: U,
								onChange: (e) => W(e.target.checked)
							}), /* @__PURE__ */ p("span", { children: "清除不可见隐藏图层（OCG关闭图层）" })]
						}),
						/* @__PURE__ */ m("label", {
							className: "tool-checkbox-row",
							children: [/* @__PURE__ */ p("input", {
								type: "checkbox",
								checked: G,
								onChange: (e) => K(e.target.checked)
							}), /* @__PURE__ */ p("span", { children: "清除不可见隐藏文字层（如扫描件OCR底文本）" })]
						}),
						/* @__PURE__ */ m("label", {
							className: "tool-checkbox-row",
							children: [/* @__PURE__ */ p("input", {
								type: "checkbox",
								checked: q,
								onChange: (e) => J(e.target.checked)
							}), /* @__PURE__ */ p("span", { children: "同步移除全部页面批注与高亮标记" })]
						})
					]
				})]
			}),
			ce ? /* @__PURE__ */ p("div", {
				className: "tool-error-banner",
				children: ce
			}) : null,
			le ? /* @__PURE__ */ p("div", {
				className: "tool-success-banner",
				children: le
			}) : null,
			/* @__PURE__ */ m("div", {
				className: "tool-modal-actions",
				children: [
					/* @__PURE__ */ p("button", {
						type: "button",
						className: "hub-btn",
						onClick: ee,
						children: "关闭"
					}),
					/* @__PURE__ */ p("button", {
						type: "button",
						className: "hub-btn",
						disabled: Y || w,
						onClick: () => void de(!0),
						children: f === "replace" ? "另存替换副本" : f === "flatten" ? "另存定稿PDF" : "另存脱敏副本"
					}),
					/* @__PURE__ */ m("button", {
						type: "button",
						className: "hub-btn hub-btn-primary",
						disabled: Y || w,
						onClick: () => void de(!1),
						children: [p(f === "replace" ? r : f === "flatten" ? t : a, { size: 14 }), /* @__PURE__ */ p("span", { children: Y ? "正在处理" : f === "replace" ? "执行原位替换" : f === "flatten" ? "应用文档定稿" : "执行脱敏清理" })]
					})
				]
			})
		]
	});
}
var b = {
	name: h,
	inject: [
		"document",
		"slots",
		"host"
	],
	apply(e) {
		let t = new _();
		e.slots.registerToolbarItem(e, {
			id: `${h}.btn`,
			pluginId: h,
			order: 68,
			label: "替换定稿",
			placement: "ribbon",
			render: () => /* @__PURE__ */ p(y, { ctx: e })
		}), e.slots.registerToolModal(e, {
			id: g,
			pluginId: h,
			order: 68,
			title: "查找替换、定稿与清理隐藏数据",
			summary: "支持PDF原位文字查找替换、批注表单平坦化定稿以及元数据与隐藏脚本脱敏清理",
			requiresOpenDocument: !0,
			icon: /* @__PURE__ */ p(a, { size: 16 }),
			render: (n) => /* @__PURE__ */ p(ie, {
				ctx: e,
				prefillStore: t,
				onClose: n
			})
		}), e.slots.registerContextMenuItem(e, {
			id: `${h}.ctx-replace-selection`,
			pluginId: h,
			group: "edit",
			order: 47,
			scopes: ["selection"],
			label: "查找并替换选中文字",
			visible: (e) => !!(e.selectedText && e.selectedText.trim().length > 0),
			onSelect: (n) => {
				t.openWithQuery(n.selectedText), e.slots.openToolModal(g);
			}
		});
	}
}, ae = b, x = {
	id: "ext.find-replace-sanitize",
	name: "查找替换、定稿与清理隐藏数据",
	version: "1.0.0",
	author: "官方扩展",
	category: "ilovepdf",
	defaultEnabled: !1,
	canDisable: !0,
	summary: "支持先预览匹配上下文再原位替换PDF文字，提供批注表单平坦化定稿与元数据脚本附件脱敏清理。",
	capabilities: [
		"预览匹配位置与PDF原位文字替换",
		"批注表单平坦化与高清不可修改定稿",
		"清理文档元数据、隐藏脚本与内嵌附件"
	],
	inject: [
		"document",
		"slots",
		"host"
	],
	requirements: ["需要本机 Python 3.10+"],
	requiredDeps: ["python-pdf"],
	source: "marketplace",
	plugin: b
};
export { x as default, x as manifest, ae as plugin };
