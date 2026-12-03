// @batpdf-manifest {"id":"ext.word-count","name":"精准字数统计","version":"1.0.0","author":"官方扩展","category":"pdfexpert","summary":"结合版面分栏与断词还原精确统计中英混排PDF字数、字符数、段落与逐页明细，支持排除页眉页脚与划选统计。","capabilities":["中英数字混合精准统计","过滤页眉页脚与角标水印","划选即时计数与CSV导出"],"inject":["document","slots","commands","host"]}
// \0rolldown/runtime.js
var e = Object.defineProperty, t = (e, t, n) => () => {
	if (n) throw n[0];
	try {
		return e && (t = e(e = 0)), t;
	} catch (e) {
		throw n = [e], e;
	}
}, n = (t, n) => {
	let r = Object.setPrototypeOf({}, null);
	for (var i in t) e(r, i, {
		get: t[i],
		enumerable: !0
	});
	return n & 1 || e(r, Symbol.toStringTag, { value: "Module" }), n & 2 ? r : Object.preventExtensions(r);
}, r = globalThis.__BATPDF_SDK__.lucideReact.AlignLeft, i = globalThis.__BATPDF_SDK__.pdfjsLib, a = i.GlobalWorkerOptions, o = i.getDocument, s = globalThis.__BATPDF_SDK__.React, c = s.useEffect, l = s.useState, u = s.useSyncExternalStore, d = globalThis.__BATPDF_SDK__.utils.pdfTextReflow.extractReflowedSelectionText, f = globalThis.__BATPDF_SDK__.utils.wordCountEngine, p = f.createEmptyMetrics, m = f.analyzeTextWordCount, h = f.parsePageRangeInput, g = f.analyzePdfDocumentWordCount, _ = globalThis.__BATPDF_SDK__.jsxRuntime, v = _.jsx, y = _.jsxs, b = /* @__PURE__ */ n({ default: () => x }), x, S = t((() => {
	x = globalThis.__BATPDF_SDK__?.pdfWorkerUrl || "./pdf.worker.min.mjs";
})), C = "ext.word-count.modal";
async function w() {
	typeof window > "u" || a.workerSrc || (a.workerSrc = (await Promise.resolve().then(() => (S(), b))).default);
}
function T() {
	if (typeof window > "u") return "";
	let e = window.getSelection();
	if (!e || e.isCollapsed || e.rangeCount === 0) return "";
	let t = e.anchorNode;
	return (t?.nodeType === Node.ELEMENT_NODE ? t : t?.parentElement ?? null)?.closest(".pdf-page-container") ? d(e) || e.toString().trim() : "";
}
function E(e) {
	let t = {
		counting: !1,
		report: null,
		error: null,
		externalName: null,
		externalCounting: !1,
		externalReport: null,
		externalError: null,
		sourceMode: "active",
		scope: "document",
		cleanNoise: !0,
		selectionText: ""
	}, n = null, r = null, i = /* @__PURE__ */ new Set(), a = () => {
		for (let e of i) e();
	}, s = (e) => {
		t = {
			...t,
			...e
		}, a();
	}, c = () => {
		let i = e.document.getSnapshot(), a = e.document.getPdfProxy();
		if (!i.isOpen || i.isLoading || !a || !i.fingerprint) {
			i.isOpen || (r?.abort(), r = null, n = null, (t.report || t.counting || t.error) && s({
				counting: !1,
				report: null,
				error: null
			}));
			return;
		}
		if (n === i.fingerprint && (t.counting || t.report)) return;
		r?.abort();
		let o = new AbortController();
		r = o, n = i.fingerprint, s({
			counting: !0,
			report: null,
			error: null,
			sourceMode: "active"
		}), g(a, i.fingerprint, o.signal).then((e) => {
			o.signal.aborted || n !== i.fingerprint || s({
				counting: !1,
				report: e,
				error: null
			});
		}).catch((e) => {
			o.signal.aborted || s({
				counting: !1,
				report: null,
				error: e instanceof Error ? e.message : "文档字数统计失败"
			});
		});
	}, l = e.document.subscribe(() => {
		c();
	});
	return c(), {
		subscribe: (e) => (i.add(e), () => {
			i.delete(e);
		}),
		getSnapshot: () => t,
		captureActiveSelection: () => {
			let e = T();
			e && s({ selectionText: e });
		},
		openFromToolbar: () => {
			let n = T();
			if (e.slots.getActiveToolModalId() === C) {
				e.slots.openToolModal(null);
				return;
			}
			let r = {
				scope: "document",
				sourceMode: e.document.getSnapshot().isOpen ? "active" : t.externalReport ? "external" : "active"
			};
			n && (r.selectionText = n), s(r), e.slots.openToolModal(C);
		},
		openForSelection: (t) => {
			s({
				selectionText: t,
				scope: "selection",
				sourceMode: "active"
			}), e.slots.openToolModal(C);
		},
		setScope: (e) => s({ scope: e }),
		setCleanNoise: (e) => s({ cleanNoise: e }),
		setSourceMode: (e) => s({ sourceMode: e }),
		pickAndCountExternalPdf: async () => {
			let n = await e.host.openPdfFromPicker();
			if (!n) return;
			s({
				externalName: n.name,
				externalCounting: !0,
				externalError: null,
				sourceMode: "external",
				scope: t.scope === "selection" ? "document" : t.scope
			});
			let r = null;
			try {
				await w();
				let e = typeof window < "u" ? new URL("./pdfjs/", window.location.href).href : void 0;
				r = o({
					data: n.bytes.slice(),
					...e ? {
						cMapUrl: `${e}cmaps/`,
						cMapPacked: !0,
						standardFontDataUrl: `${e}standard_fonts/`,
						wasmUrl: `${e}wasm/`,
						iccUrl: `${e}iccs/`
					} : {}
				});
				let t = await r.promise, i = await g(t, `${t.fingerprints?.[0] ?? n.name}-${n.bytes.byteLength}`);
				s({
					externalCounting: !1,
					externalReport: i,
					externalError: null,
					sourceMode: "external"
				});
			} catch (e) {
				s({
					externalCounting: !1,
					externalReport: null,
					externalError: e instanceof Error ? e.message : "读取外部PDF失败"
				});
			} finally {
				r && await r.destroy().catch(() => {});
			}
		},
		dispose: () => {
			l(), r?.abort(), r = null, i.clear();
		}
	};
}
function D({ ctx: e, store: t }) {
	let n = u((t) => e.document.subscribe(t), () => e.document.getSnapshot()), i = u(t.subscribe, t.getSnapshot), a = u((t) => e.slots.subscribe(t), () => e.slots.getActiveToolModalId()) === C, o = "字数";
	return n.isOpen && (i.counting && !i.report ? o = "统计中" : i.report && (o = `${(i.cleanNoise ? i.report.cleanTotal.totalWords : i.report.rawTotal.totalWords).toLocaleString()}字`)), /* @__PURE__ */ y("button", {
		type: "button",
		className: `toolbar-btn word-count-toolbar-btn${a ? " is-active" : ""}`,
		title: "字数统计",
		"aria-label": "字数统计",
		onMouseDown: () => t.captureActiveSelection(),
		onClick: () => t.openFromToolbar(),
		children: [/* @__PURE__ */ v(r, { size: 14 }), /* @__PURE__ */ v("span", {
			className: "tabular-nums",
			children: o
		})]
	});
}
function O({ selection: e, clearSelection: t, store: n }) {
	let i = typeof window < "u" ? window.getSelection() : null, a = (i && !i.isCollapsed ? d(i) : e.text) || e.text, o = m(a);
	return /* @__PURE__ */ y("button", {
		type: "button",
		className: "selection-text-btn tabular-nums",
		title: "查看划选文本详细字数统计",
		onClick: () => {
			n.openForSelection(a), t();
		},
		children: [/* @__PURE__ */ v(r, { size: 13 }), /* @__PURE__ */ y("span", { children: [o.totalWords.toLocaleString(), "字"] })]
	});
}
function k({ ctx: e, store: t, onClose: n }) {
	let r = u((t) => e.document.subscribe(t), () => e.document.getSnapshot()), i = u(t.subscribe, t.getSnapshot), [a, o] = l("1"), [s, d] = l(null);
	c(() => {
		r.isOpen && r.pageCount > 0 && o(`1~${r.pageCount}`);
	}, [
		r.isOpen,
		r.fingerprint,
		r.pageCount
	]);
	let f = i.sourceMode === "external" && (!!i.externalReport || i.externalCounting), g = f ? i.externalReport : r.isOpen ? i.report : null, _ = f ? i.externalCounting : i.counting, b = f ? i.externalError : i.error, x = f ? i.externalName || "外部文档" : r.isOpen ? r.fileName : "未打开文档", S = g && i.scope === "range" ? h(a, g.pageCount) : null, C = null;
	g && (i.scope === "current-page" ? C = /* @__PURE__ */ new Set([f ? 1 : Math.max(1, Math.min(g.pageCount, r.currentPage || 1))]) : i.scope === "range" && (C = S ?? /* @__PURE__ */ new Set()));
	let w = p(), T = 0;
	if (i.scope === "selection") w = m(i.selectionText);
	else if (g && (w = g.aggregate(C, i.cleanNoise), i.cleanNoise)) {
		let e = g.aggregate(C, !1);
		T = Math.max(0, e.totalWords - w.totalWords);
	}
	let E = g && i.scope !== "selection" ? g.pages.filter((e) => !C || C.has(e.pageNumber)) : [], D = async () => {
		let e = i.scope === "document" ? "整篇文档" : i.scope === "current-page" ? `第${f ? 1 : r.currentPage}页` : i.scope === "range" ? `页码区间${a}` : "当前划选", t = [
			`文档《${x}》${e}字数统计`,
			`总字数 ${w.totalWords.toLocaleString()}字`,
			`字符数不计空格 ${w.charsNoSpaces.toLocaleString()}`,
			`字符数含空格 ${w.charsWithSpaces.toLocaleString()}`,
			`中文汉字 ${w.cjkChars.toLocaleString()}`,
			`英文及外文词 ${w.latinWords.toLocaleString()}`,
			`独立数字词 ${w.numberTokens.toLocaleString()}`,
			`标点符号 ${w.punctuation.toLocaleString()}`,
			`段落与行数 ${w.paragraphs}段 ${w.lines}行`,
			`预计阅读时长 约${w.readingMinutes}分钟`
		];
		T > 0 && t.push(`已过滤页眉页脚与角标水印 ${T.toLocaleString()}词`);
		try {
			await navigator.clipboard.writeText(t.join("\n")), d("已复制统计摘要");
		} catch {
			d("复制失败，请检查剪贴板权限");
		}
	}, O = async () => {
		if (!g) return;
		let t = `\uFEFF${["页码,总字数,中文汉字,英文词数,独立数字词,标点符号,字符不计空格,字符含空格,已过滤", ...E.map((e) => {
			let t = i.cleanNoise ? e.clean : e.raw;
			return [
				e.pageNumber,
				t.totalWords,
				t.cjkChars,
				t.latinWords,
				t.numberTokens,
				t.punctuation,
				t.charsNoSpaces,
				t.charsWithSpaces,
				i.cleanNoise ? e.filteredWords : 0
			].join(",");
		})].join("\n")}`, n = new TextEncoder().encode(t), r = `${x.replace(/\.pdf$/i, "") || "document"}_字数统计.csv`;
		await e.host.saveBinaryFile(r, n, [{
			name: "CSV表格",
			extensions: ["csv"]
		}]) && d("已导出逐页CSV明细");
	};
	return /* @__PURE__ */ y("div", {
		className: "wc-modal-root",
		children: [
			/* @__PURE__ */ y("div", {
				className: "wc-controls-row",
				children: [/* @__PURE__ */ v("div", {
					className: "segmented-toggle",
					role: "group",
					"aria-label": "统计范围",
					children: [
						{
							id: "document",
							label: "整篇文档"
						},
						{
							id: "current-page",
							label: "当前页"
						},
						{
							id: "range",
							label: "页码区间"
						},
						{
							id: "selection",
							label: "当前划选"
						}
					].map((e) => /* @__PURE__ */ v("button", {
						type: "button",
						className: `segmented-btn${i.scope === e.id ? " is-active" : ""}`,
						onClick: () => t.setScope(e.id),
						children: e.label
					}, e.id))
				}), /* @__PURE__ */ y("div", {
					className: "wc-source-actions",
					children: [f && r.isOpen ? /* @__PURE__ */ v("button", {
						type: "button",
						className: "btn-ghost-sm",
						onClick: () => t.setSourceMode("active"),
						children: "切回当前文档"
					}) : null, /* @__PURE__ */ v("button", {
						type: "button",
						className: "btn-secondary-sm",
						disabled: i.externalCounting,
						onClick: () => void t.pickAndCountExternalPdf(),
						children: "统计外部PDF"
					})]
				})]
			}),
			/* @__PURE__ */ y("div", {
				className: "wc-subcontrols-row",
				children: [/* @__PURE__ */ y("label", {
					className: "checkbox-row wc-noise-toggle",
					children: [
						/* @__PURE__ */ v("input", {
							type: "checkbox",
							"aria-label": "排除页眉页脚与角标水印",
							checked: i.cleanNoise,
							onChange: (e) => t.setCleanNoise(e.target.checked)
						}),
						/* @__PURE__ */ v("span", { children: "排除页眉页脚与角标水印" }),
						T > 0 ? /* @__PURE__ */ y("span", {
							className: "wc-filtered-badge tabular-nums",
							children: [
								"已过滤",
								T.toLocaleString(),
								"词"
							]
						}) : null
					]
				}), /* @__PURE__ */ v("span", {
					className: "wc-doc-label",
					title: x,
					children: x
				})]
			}),
			i.scope === "range" ? /* @__PURE__ */ y("div", {
				className: "wc-range-row",
				children: [/* @__PURE__ */ v("input", {
					type: "text",
					className: "form-input wc-range-input",
					"aria-label": "页码区间",
					placeholder: "1~15, 18",
					value: a,
					onChange: (e) => o(e.target.value)
				}), g && !S ? /* @__PURE__ */ y("span", {
					className: "form-error-text",
					children: [
						"请输入有效页码或区间，共",
						g.pageCount,
						"页"
					]
				}) : null]
			}) : null,
			b ? /* @__PURE__ */ v("p", {
				className: "form-error-text",
				children: b
			}) : null,
			_ && !g ? /* @__PURE__ */ v("p", {
				className: "form-hint",
				children: "正在解析PDF文本图层并计算逐页字数，请稍候。"
			}) : null,
			i.scope === "selection" && !i.selectionText.trim() ? /* @__PURE__ */ v("p", {
				className: "form-hint",
				children: "当前尚未选中正文文本，可在页面划选文字后点击浮动字数按钮查看。"
			}) : null,
			/* @__PURE__ */ y("div", {
				className: "wc-hero-grid tabular-nums",
				children: [
					/* @__PURE__ */ y("div", {
						className: "wc-hero-cell",
						children: [/* @__PURE__ */ v("span", {
							className: "wc-metric-label",
							children: "总字数"
						}), /* @__PURE__ */ v("strong", {
							className: "wc-hero-value",
							children: w.totalWords.toLocaleString()
						})]
					}),
					/* @__PURE__ */ y("div", {
						className: "wc-hero-cell",
						children: [/* @__PURE__ */ v("span", {
							className: "wc-metric-label",
							children: "字符数不计空格"
						}), /* @__PURE__ */ v("strong", {
							className: "wc-hero-value",
							children: w.charsNoSpaces.toLocaleString()
						})]
					}),
					/* @__PURE__ */ y("div", {
						className: "wc-hero-cell",
						children: [/* @__PURE__ */ v("span", {
							className: "wc-metric-label",
							children: "字符数含空格"
						}), /* @__PURE__ */ v("strong", {
							className: "wc-hero-value",
							children: w.charsWithSpaces.toLocaleString()
						})]
					})
				]
			}),
			/* @__PURE__ */ y("div", {
				className: "wc-stat-grid tabular-nums",
				children: [
					/* @__PURE__ */ y("div", {
						className: "wc-stat-cell",
						children: [/* @__PURE__ */ v("span", {
							className: "wc-metric-label",
							children: "中文汉字"
						}), /* @__PURE__ */ v("span", {
							className: "wc-stat-value",
							children: w.cjkChars.toLocaleString()
						})]
					}),
					/* @__PURE__ */ y("div", {
						className: "wc-stat-cell",
						children: [/* @__PURE__ */ v("span", {
							className: "wc-metric-label",
							children: "英文及外文词"
						}), /* @__PURE__ */ v("span", {
							className: "wc-stat-value",
							children: w.latinWords.toLocaleString()
						})]
					}),
					/* @__PURE__ */ y("div", {
						className: "wc-stat-cell",
						children: [/* @__PURE__ */ v("span", {
							className: "wc-metric-label",
							children: "独立数字词"
						}), /* @__PURE__ */ v("span", {
							className: "wc-stat-value",
							children: w.numberTokens.toLocaleString()
						})]
					}),
					/* @__PURE__ */ y("div", {
						className: "wc-stat-cell",
						children: [/* @__PURE__ */ v("span", {
							className: "wc-metric-label",
							children: "标点符号"
						}), /* @__PURE__ */ v("span", {
							className: "wc-stat-value",
							children: w.punctuation.toLocaleString()
						})]
					}),
					/* @__PURE__ */ y("div", {
						className: "wc-stat-cell",
						children: [/* @__PURE__ */ v("span", {
							className: "wc-metric-label",
							children: "段落与行数"
						}), /* @__PURE__ */ y("span", {
							className: "wc-stat-value",
							children: [
								w.paragraphs.toLocaleString(),
								"段 / ",
								w.lines.toLocaleString(),
								"行"
							]
						})]
					}),
					/* @__PURE__ */ y("div", {
						className: "wc-stat-cell",
						children: [/* @__PURE__ */ v("span", {
							className: "wc-metric-label",
							children: "预计阅读时长"
						}), /* @__PURE__ */ y("span", {
							className: "wc-stat-value",
							children: [
								"约",
								w.readingMinutes.toLocaleString(),
								"分钟"
							]
						})]
					})
				]
			}),
			E.length > 0 ? /* @__PURE__ */ y("div", {
				className: "wc-table-section",
				children: [/* @__PURE__ */ y("div", {
					className: "wc-table-title-row",
					children: [/* @__PURE__ */ v("span", {
						className: "wc-table-heading",
						children: "逐页字数明细"
					}), /* @__PURE__ */ y("span", {
						className: "wc-table-count tabular-nums",
						children: [
							"共",
							E.length,
							"页"
						]
					})]
				}), /* @__PURE__ */ v("div", {
					className: "wc-table-wrap",
					children: /* @__PURE__ */ y("table", {
						className: "wc-table tabular-nums",
						children: [/* @__PURE__ */ v("thead", { children: /* @__PURE__ */ y("tr", { children: [
							/* @__PURE__ */ v("th", { children: "页码" }),
							/* @__PURE__ */ v("th", { children: "总字数" }),
							/* @__PURE__ */ v("th", { children: "中文汉字" }),
							/* @__PURE__ */ v("th", { children: "英文词数" }),
							/* @__PURE__ */ v("th", { children: "字符不计空格" }),
							/* @__PURE__ */ v("th", { children: "已过滤" })
						] }) }), /* @__PURE__ */ v("tbody", { children: E.map((t) => {
							let a = i.cleanNoise ? t.clean : t.raw, o = !f && r.isOpen;
							return /* @__PURE__ */ y("tr", {
								className: o ? "is-clickable" : void 0,
								onClick: () => {
									o && (e.document.goToPage(t.pageNumber, void 0, { instant: !0 }), n());
								},
								children: [
									/* @__PURE__ */ y("td", { children: [
										"第",
										t.pageNumber,
										"页"
									] }),
									/* @__PURE__ */ v("td", { children: a.totalWords.toLocaleString() }),
									/* @__PURE__ */ v("td", { children: a.cjkChars.toLocaleString() }),
									/* @__PURE__ */ v("td", { children: a.latinWords.toLocaleString() }),
									/* @__PURE__ */ v("td", { children: a.charsNoSpaces.toLocaleString() }),
									/* @__PURE__ */ v("td", { children: i.cleanNoise ? t.filteredWords.toLocaleString() : "0" })
								]
							}, t.pageNumber);
						}) })]
					})
				})]
			}) : null,
			/* @__PURE__ */ y("div", {
				className: "wc-footer-row",
				children: [/* @__PURE__ */ v("span", {
					className: "wc-footer-status",
					children: s ?? ""
				}), /* @__PURE__ */ y("div", {
					className: "wc-footer-actions",
					children: [/* @__PURE__ */ v("button", {
						type: "button",
						className: "btn-secondary-sm",
						onClick: () => void D(),
						children: "复制统计摘要"
					}), /* @__PURE__ */ v("button", {
						type: "button",
						className: "btn-primary wc-export-btn",
						disabled: !g || E.length === 0,
						onClick: () => void O(),
						children: "导出逐页CSV"
					})]
				})]
			})
		]
	});
}
var A = {
	name: "ext.word-count",
	inject: [
		"document",
		"slots",
		"commands",
		"host"
	],
	apply(e) {
		let t = E(e);
		e.slots.registerToolbarItem(e, {
			id: "ext.word-count.toolbar",
			pluginId: "ext.word-count",
			order: 15,
			placement: "primary",
			label: "字数统计",
			render: () => /* @__PURE__ */ v(D, {
				ctx: e,
				store: t
			})
		}), e.slots.registerSelectionAction(e, {
			id: "ext.word-count.selection",
			pluginId: "ext.word-count",
			order: 5,
			render: (e, n) => /* @__PURE__ */ v(O, {
				selection: e,
				clearSelection: n,
				store: t
			})
		}), e.slots.registerToolModal(e, {
			id: C,
			pluginId: "ext.word-count",
			order: 15,
			title: "字数统计",
			summary: "按Word与学术规范统计中文汉字、外文词数、字符与逐页明细",
			requiresOpenDocument: !1,
			icon: /* @__PURE__ */ v(r, { size: 16 }),
			render: (n) => /* @__PURE__ */ v(k, {
				ctx: e,
				store: t,
				onClose: n
			})
		}), e.commands.register(e, {
			id: "ext.word-count.toggle",
			pluginId: "ext.word-count",
			key: "w",
			metaOrCtrl: !0,
			alt: !0,
			description: "打开或关闭字数统计",
			handler: () => {
				let t = e.slots.getActiveToolModalId();
				e.slots.openToolModal(t === C ? null : C);
			}
		}), e.effect(() => () => {
			t.dispose();
		});
	}
}, j = A, M = {
	id: "ext.word-count",
	name: "精准字数统计",
	version: "1.0.0",
	author: "官方扩展",
	category: "pdfexpert",
	defaultEnabled: !1,
	canDisable: !0,
	summary: "结合版面分栏与断词还原精确统计中英混排PDF字数、字符数、段落与逐页明细，支持排除页眉页脚与划选统计。",
	capabilities: [
		"中英数字混合精准统计",
		"过滤页眉页脚与角标水印",
		"划选即时计数与CSV导出"
	],
	inject: [
		"document",
		"slots",
		"commands",
		"host"
	],
	source: "marketplace",
	plugin: A
};
export { M as default, M as manifest, j as plugin };
