// @batpdf-manifest {"id":"ext.scan-enhancer","name":"扫描件清晰增强与高精度OCR","version":"1.0.0","author":"官方扩展","category":"ilovepdf","summary":"对灰暗模糊扫描版书籍进行背景漂白、字体锐化与灰度重排，并在macOS上结合Apple Vision按行级基线重建高精度可搜索文本层，支持多书批量处理。","capabilities":["局部背景漂白与字体锐化","Apple Vision行级高精度OCR（仅限macOS，Windows支持图像增强）","彩页封面保护与多书批量队列"],"inject":["document","slots","host","commands"],"requirements":["需要本机 Python 3.10+","仅限 macOS Apple Vision（Windows 可用图像增强）"],"requiredDeps":["python-pdf"]}
// \0batpdf-sdk:lucide-react
var e = globalThis.__BATPDF_SDK__.lucideReact, t = e.Check, n = e.FolderOpen, r = e.Image, i = e.Layers, a = e.Play, o = e.Plus, s = e.RefreshCw, c = e.ScanText, l = e.Sliders, u = e.Square, d = e.Trash2, f = globalThis.__BATPDF_SDK__.React, p = f.useEffect, m = f.useState, h = f.useSyncExternalStore;
// src/kernel/utils/platform.ts
function g(e) {
	if (typeof e == "string" && e.trim()) return e.trim();
	if (typeof window < "u" && window.batpdfHost?.platform) return window.batpdfHost.platform;
	if (typeof navigator < "u") {
		let e = navigator.platform || navigator.userAgent || "";
		if (e) return e;
	}
	return typeof process < "u" && typeof process.platform == "string" ? process.platform : "linux";
}
function _(e) {
	let t = g(e);
	return /darwin|mac/i.test(t) ? "platform-darwin" : /win/i.test(t) ? "platform-win32" : "platform-linux";
}
function v(e) {
	return _(e) === "platform-darwin";
}
function y(e) {
	return _(e) === "platform-win32";
}
// \0batpdf-sdk:react/jsx-runtime
var b = globalThis.__BATPDF_SDK__.jsxRuntime, x = b.jsx, S = b.jsxs, C = "ext.scan-enhancer.modal", w = {
	standard: {
		label: "标准书籍增强",
		desc: "灰黄底飘白与16级灰度抗锯齿锐化",
		blackPt: 75,
		whitePt: 230,
		sharpAmount: .6,
		gamma: 1.15
	},
	"strong-bleach": {
		label: "深灰黄底强力漂白",
		desc: "针对暗影厚纸张、透墨与重度旧扫描件",
		blackPt: 88,
		whitePt: 220,
		sharpAmount: .75,
		gamma: 1.22
	},
	"faint-ink": {
		label: "浅印细字加深",
		desc: "针对油墨偏淡、字迹发虚的早期铅印扫件",
		blackPt: 58,
		whitePt: 236,
		sharpAmount: .7,
		gamma: 1.35
	}
}, T = {
	"en-US": ["en-US"],
	"zh-en": [
		"zh-Hans",
		"zh-Hant",
		"en-US"
	],
	euro: [
		"en-US",
		"de-DE",
		"fr-FR"
	]
};
function E(e) {
	return `${e.replace(/\.pdf$/i, "")}_enhanced_ocr.pdf`;
}
function D(e) {
	return !e || e <= 0 ? "0KB" : e < 1048576 ? `${(e / 1024).toFixed(0)}KB` : `${(e / 1048576).toFixed(1)}MB`;
}
function O(e, t) {
	let n = e.replace(/[，、\s]+/g, ",").replace(/^,+|,+$/g, "");
	if (!n) return [];
	let r = /* @__PURE__ */ new Set();
	for (let e of n.split(",").filter(Boolean)) {
		let n = e.match(/^(\d+)(?:[-至](\d+))$/);
		if (n) {
			let e = Number.parseInt(n[1], 10), i = Number.parseInt(n[2], 10), a = Math.max(1, Math.min(e, i)), o = Math.min(t, Math.max(e, i));
			for (let e = a; e <= o; e++) r.add(e);
		} else {
			let n = Number.parseInt(e, 10);
			Number.isInteger(n) && n >= 1 && n <= t && r.add(n);
		}
	}
	return Array.from(r).sort((e, t) => e - t);
}
function k(e) {
	let t = v(e.host.platform), n = {
		sourceScope: "current",
		currentPageScope: "all",
		rangeInput: "1至20",
		overwriteOutputPath: null,
		batchQueue: [],
		mode: t ? "enhance-and-ocr" : "enhance-only",
		presetId: "standard",
		dpi: 300,
		blackPt: 75,
		whitePt: 230,
		sharpAmount: .6,
		gamma: 1.15,
		coverMode: "first",
		customCoverInput: "1",
		ocrLangPreset: "en-US",
		previewPage: 1,
		previewLoading: !1,
		previewResult: null,
		running: !1,
		progress: null,
		outputs: [],
		memoryOutputBytes: null,
		statusMessage: null,
		errorMessage: null
	}, r = null, i = /* @__PURE__ */ new Set(), a = () => {
		for (let e of i) e();
	}, o = (e) => {
		n = {
			...n,
			...e
		}, a();
	}, s = e.host.subscribeScanEnhanceProgress((e) => {
		o({ progress: e });
	}), c = e.document.subscribe(() => {
		let t = e.document.getSnapshot();
		t.isOpen && t.fingerprint && t.fingerprint !== r ? (r = t.fingerprint, o({
			previewPage: Math.max(1, Math.min(t.pageCount || 1, t.currentPage || 1)),
			overwriteOutputPath: t.filePath ? E(t.filePath) : null,
			previewResult: null
		})) : !t.isOpen && r && (r = null, o({
			overwriteOutputPath: null,
			previewResult: null
		}));
	});
	return {
		getSnapshot: () => n,
		subscribe: (e) => (i.add(e), () => {
			i.delete(e);
		}),
		setState: o,
		applyPreset: (e) => {
			if (e === "custom") {
				o({ presetId: "custom" });
				return;
			}
			let t = w[e];
			o({
				presetId: e,
				blackPt: t.blackPt,
				whitePt: t.whitePt,
				sharpAmount: t.sharpAmount,
				gamma: t.gamma
			});
		},
		addBooksToQueue: async () => {
			let t = await e.host.pickPdfPaths();
			if (t.length === 0) return;
			let r = new Set(n.batchQueue.map((e) => e.inputPath)), i = [];
			for (let e of t) r.has(e.path) || i.push({
				id: `${e.path}_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
				name: e.name,
				inputPath: e.path,
				outputPath: E(e.path),
				sizeBytes: e.sizeBytes
			});
			i.length > 0 && o({
				sourceScope: "batch",
				batchQueue: [...n.batchQueue, ...i],
				errorMessage: null,
				statusMessage: `已加入${i.length}本PDF到批处理队列`
			});
		},
		chooseBatchItemOutput: async (t) => {
			let r = await e.host.chooseSavePdfPath(t.outputPath);
			r && o({ batchQueue: n.batchQueue.map((e) => e.id === t.id ? {
				...e,
				outputPath: r
			} : e) });
		},
		chooseCurrentDocOutput: async () => {
			let t = e.document.getSnapshot(), n = t.filePath ? E(t.filePath) : `${(t.fileName || "document").replace(/\.pdf$/i, "")}_enhanced_ocr.pdf`, r = await e.host.chooseSavePdfPath(n);
			r && o({ overwriteOutputPath: r });
		},
		runSinglePagePreview: async () => {
			if (n.previewLoading || n.running) return;
			if (!t && n.mode !== "enhance-only") {
				o({
					mode: "enhance-only",
					errorMessage: "Apple Vision OCR 仅支持 macOS；当前系统已自动切回纯图像漂白锐化模式，如需文字识别请使用“格式转换与OCR识别”插件。"
				});
				return;
			}
			let r = e.document.getSnapshot(), i = (n.sourceScope === "batch" || !r.isOpen) && n.batchQueue.length > 0, a = !i && r.isOpen ? e.document.getRawBytes() : null, s = i ? n.batchQueue[0].inputPath : !a && r.filePath && !r.filePath.includes(".asar") ? r.filePath : null;
			if (!s && !a) {
				o({ errorMessage: "请先打开一个PDF文档或添加文件到批处理队列" });
				return;
			}
			let c = i ? 9999 : r.pageCount || 1, l = Math.max(1, Math.min(c, n.previewPage || 1)), u = O(n.customCoverInput, c), d = n.coverMode === "first" ? l === 1 : n.coverMode === "first-last" ? l === 1 || !i && l === c : n.coverMode === "custom" && u.includes(l);
			o({
				previewLoading: !0,
				errorMessage: null,
				statusMessage: null
			});
			let f = await e.host.previewScanEnhancement({
				inputPath: s ?? void 0,
				inputBytes: a ?? void 0,
				pageNumber: l,
				mode: n.mode,
				dpi: n.dpi,
				blackPt: n.blackPt,
				whitePt: n.whitePt,
				sharpAmount: n.sharpAmount,
				gamma: n.gamma,
				isCoverPage: d,
				ocrLangs: T[n.ocrLangPreset]
			});
			o(f.ok ? {
				previewLoading: !1,
				previewResult: f,
				statusMessage: `已完成第${f.pageNumber ?? l}页效果预览，用时${f.elapsedSec ?? 0}秒`
			} : {
				previewLoading: !1,
				errorMessage: f.error || "单页效果预览失败"
			});
		},
		runProcessingJob: async () => {
			if (n.running || n.previewLoading) return;
			if (!t && n.mode !== "enhance-only") {
				o({
					mode: "enhance-only",
					errorMessage: "Apple Vision OCR 仅支持 macOS；当前系统已自动切回纯图像漂白锐化模式，如需文字识别请使用“格式转换与OCR识别”插件。"
				});
				return;
			}
			let r = e.document.getSnapshot(), i = O(n.customCoverInput, Math.max(1, r.pageCount || 9999)), a = T[n.ocrLangPreset];
			o({
				running: !0,
				progress: null,
				outputs: [],
				memoryOutputBytes: null,
				errorMessage: null,
				statusMessage: null
			});
			try {
				if (n.sourceScope === "batch") {
					if (n.batchQueue.length === 0) {
						o({
							running: !1,
							errorMessage: "批处理队列为空，请先选择PDF文件"
						});
						return;
					}
					let t = await e.host.runScanEnhancement({
						books: n.batchQueue.map((e) => ({
							inputPath: e.inputPath,
							outputPath: e.outputPath
						})),
						mode: n.mode,
						dpi: n.dpi,
						blackPt: n.blackPt,
						whitePt: n.whitePt,
						sharpAmount: n.sharpAmount,
						gamma: n.gamma,
						coverMode: n.coverMode,
						customCoverPages: i,
						ocrLangs: a
					});
					if (!t.ok) {
						o({
							running: !1,
							errorMessage: t.cancelled ? void 0 : t.error || "批处理失败",
							statusMessage: t.cancelled ? "已中止批处理任务" : null
						});
						return;
					}
					o({
						running: !1,
						outputs: t.outputs ?? [],
						statusMessage: `已完成${t.outputs?.length ?? 0}本PDF的清晰化增强与OCR文本重建`
					});
					return;
				}
				if (!r.isOpen) {
					o({
						running: !1,
						errorMessage: "当前没有打开的PDF文档"
					});
					return;
				}
				let t = null;
				if (n.currentPageScope === "range") {
					let e = O(n.rangeInput, r.pageCount || 1);
					if (e.length === 0) {
						o({
							running: !1,
							errorMessage: "请输入有效页码范围（如1至20或1-20）"
						});
						return;
					}
					t = e.map((e) => e - 1);
				}
				let s = e.document.acquireHandle?.(), c = r.filePath && !r.filePath.includes(".asar") ? r.filePath : null, l = s ? e.document.getRawBytesFor?.(s) ?? e.document.getRawBytes() : e.document.getRawBytes(), u = n.overwriteOutputPath ?? (c ? E(c) : void 0), d = await e.host.runScanEnhancement({
					...!l && c && u ? { books: [{
						inputPath: c,
						outputPath: u
					}] } : {
						inputBytes: l ?? void 0,
						...u ? { outputPath: u } : {}
					},
					mode: n.mode,
					dpi: n.dpi,
					blackPt: n.blackPt,
					whitePt: n.whitePt,
					sharpAmount: n.sharpAmount,
					gamma: n.gamma,
					coverMode: n.coverMode,
					customCoverPages: i,
					pageIndices: t,
					ocrLangs: a
				});
				if (!d.ok) {
					o({
						running: !1,
						errorMessage: d.cancelled ? void 0 : d.error || "处理失败",
						statusMessage: d.cancelled ? "已中止处理任务" : null
					});
					return;
				}
				if (d.outputBytes && (!d.outputs || d.outputs.length === 0)) {
					let t = `${(r.fileName || "document").replace(/\.pdf$/i, "")}_enhanced_ocr.pdf`;
					e.document.commitToHandle && s ? await e.document.commitToHandle(s, d.outputBytes, t, { label: "扫描件清晰增强" }) : await e.document.replaceDocumentBytes(d.outputBytes, t), o({
						running: !1,
						memoryOutputBytes: d.outputBytes,
						statusMessage: "处理完成并已更新当前阅读文档，可点击工具栏导出保存"
					});
					return;
				}
				o({
					running: !1,
					outputs: d.outputs ?? [],
					statusMessage: "处理完成，可直接在下方打开阅读或定位文件位置"
				});
			} catch (e) {
				o({
					running: !1,
					errorMessage: e instanceof Error ? e.message : "扫描件增强处理异常"
				});
			}
		},
		cancelJob: () => void e.host.cancelScanEnhancement(),
		openOutputInTab: async (t, n) => {
			let r = await e.host.openRecentFile(t.outputPath);
			r ? (n && e.document.getSnapshot().isOpen ? await e.document.openFromBytes(r.bytes, r.name, r.path, { replaceActiveTab: !0 }) : await e.document.openFromBytes(r.bytes, r.name, r.path, { activate: !0 }), e.slots.openToolModal(null)) : o({ errorMessage: `未能读取输出文件 ${t.fileName}` });
		},
		dispose: () => {
			s(), c(), i.clear();
		}
	};
}
function A({ ctx: e, controller: t }) {
	let n = h(t.subscribe, t.getSnapshot), r = n.running && n.progress && n.progress.totalPages > 0 ? Math.round(n.progress.completedPages / n.progress.totalPages * 100) : null;
	return /* @__PURE__ */ S("button", {
		type: "button",
		className: `toolbar-btn${n.running ? " is-active" : ""}`,
		"aria-label": "扫描增强工作台",
		title: "打开扫描件清晰增强与高精度OCR工作台",
		onClick: () => e.slots.openToolModal(C),
		children: [/* @__PURE__ */ x(c, { size: 14 }), /* @__PURE__ */ x("span", { children: r === null ? "扫描增强" : `增强 ${r}%` })]
	});
}
function j({ ctx: e, controller: c, onClose: f }) {
	let g = h((t) => e.document.subscribe(t), () => e.document.getSnapshot()), _ = h(c.subscribe, c.getSnapshot), [b, C] = m(_.presetId === "custom"), w = v(e.host.platform), T = y(e.host.platform) ? "在文件资源管理器中显示" : w ? "在访达中显示" : "在文件管理器中显示";
	p(() => {
		!g.isOpen && _.batchQueue.length > 0 && _.sourceScope === "current" && c.setState({ sourceScope: "batch" });
	}, [
		c,
		g.isOpen,
		_.batchQueue.length,
		_.sourceScope
	]);
	let E = _.progress && _.progress.totalPages > 0 ? Math.round(_.progress.completedPages / _.progress.totalPages * 100) : 0;
	return /* @__PURE__ */ S("div", {
		className: "scan-enhancer-modal",
		children: [
			/* @__PURE__ */ S("div", {
				className: "scan-enhancer-head-row",
				children: [/* @__PURE__ */ S("div", {
					className: "segmented-tabs",
					role: "tablist",
					"aria-label": "输入文档来源",
					children: [/* @__PURE__ */ S("button", {
						type: "button",
						role: "tab",
						"aria-selected": _.sourceScope === "current",
						className: `segmented-tab${_.sourceScope === "current" ? " is-active" : ""}`,
						onClick: () => c.setState({ sourceScope: "current" }),
						children: [/* @__PURE__ */ x(i, { size: 13 }), /* @__PURE__ */ x("span", { children: "处理当前文档" })]
					}), /* @__PURE__ */ S("button", {
						type: "button",
						role: "tab",
						"aria-selected": _.sourceScope === "batch",
						className: `segmented-tab${_.sourceScope === "batch" ? " is-active" : ""}`,
						onClick: () => c.setState({ sourceScope: "batch" }),
						children: [/* @__PURE__ */ x(n, { size: 13 }), /* @__PURE__ */ S("span", { children: [
							"多书批量队列 (",
							_.batchQueue.length,
							")"
						] })]
					})]
				}), /* @__PURE__ */ x("span", {
					className: "scan-enhancer-engine-tag",
					children: w ? "OpenCV 背景漂白锐化 · Apple Vision 高精度OCR" : "OpenCV 背景漂白锐化（Apple Vision OCR 仅限 macOS）"
				})]
			}),
			_.statusMessage ? /* @__PURE__ */ x("div", {
				className: "img-studio-banner is-success",
				children: _.statusMessage
			}) : null,
			_.errorMessage ? /* @__PURE__ */ x("div", {
				className: "img-studio-banner is-error",
				children: _.errorMessage
			}) : null,
			_.sourceScope === "current" ? /* @__PURE__ */ x("div", {
				className: "scan-section-card",
				children: g.isOpen ? /* @__PURE__ */ S("div", {
					className: "scan-current-doc-grid",
					children: [/* @__PURE__ */ S("div", {
						className: "scan-current-doc-meta",
						children: [
							/* @__PURE__ */ x("div", {
								className: "scan-control-title",
								children: g.fileName
							}),
							/* @__PURE__ */ S("div", {
								className: "scan-muted-note tabular-nums",
								children: [
									"共",
									g.pageCount,
									"页 · 当前位于第",
									g.currentPage,
									"页"
								]
							}),
							/* @__PURE__ */ S("div", {
								className: "scan-muted-note scan-path-line",
								children: [
									"输出路径",
									" ",
									_.overwriteOutputPath || "处理后自动更新当前阅读文档"
								]
							})
						]
					}), /* @__PURE__ */ S("div", {
						className: "scan-current-doc-actions",
						children: [
							/* @__PURE__ */ S("select", {
								className: "toolbar-select",
								"aria-label": "页面处理范围",
								value: _.currentPageScope,
								onChange: (e) => c.setState({ currentPageScope: e.target.value }),
								children: [/* @__PURE__ */ S("option", {
									value: "all",
									children: [
										"全部",
										g.pageCount,
										"页"
									]
								}), /* @__PURE__ */ x("option", {
									value: "range",
									children: "指定页码范围"
								})]
							}),
							_.currentPageScope === "range" ? /* @__PURE__ */ x("input", {
								type: "text",
								className: "text-input scan-range-input",
								placeholder: "1至20, 25",
								value: _.rangeInput,
								onChange: (e) => c.setState({ rangeInput: e.target.value })
							}) : null,
							/* @__PURE__ */ x("button", {
								type: "button",
								className: "btn-ghost-sm",
								onClick: () => void c.chooseCurrentDocOutput(),
								children: /* @__PURE__ */ x("span", { children: "选择输出位置" })
							})
						]
					})]
				}) : /* @__PURE__ */ S("div", {
					className: "scan-empty-inline",
					children: [/* @__PURE__ */ x("span", { children: "当前尚未打开PDF，请在左上角打开文档或切换到多书批量队列添加扫描件。" }), /* @__PURE__ */ S("button", {
						type: "button",
						className: "btn-primary-sm",
						onClick: () => void c.addBooksToQueue(),
						children: [/* @__PURE__ */ x(o, { size: 13 }), /* @__PURE__ */ x("span", { children: "添加本地PDF批量增强" })]
					})]
				})
			}) : /* @__PURE__ */ S("div", {
				className: "scan-section-card",
				children: [/* @__PURE__ */ S("div", {
					className: "scan-batch-head",
					children: [/* @__PURE__ */ x("div", {
						className: "scan-control-title",
						children: "待处理扫描版PDF队列"
					}), /* @__PURE__ */ S("div", {
						className: "img-studio-btn-group",
						children: [/* @__PURE__ */ S("button", {
							type: "button",
							className: "btn-primary-sm",
							disabled: _.running,
							onClick: () => void c.addBooksToQueue(),
							children: [/* @__PURE__ */ x(o, { size: 13 }), /* @__PURE__ */ x("span", { children: "添加PDF书籍" })]
						}), _.batchQueue.length > 0 ? /* @__PURE__ */ x("button", {
							type: "button",
							className: "btn-ghost-sm",
							disabled: _.running,
							onClick: () => c.setState({ batchQueue: [] }),
							children: /* @__PURE__ */ x("span", { children: "清空队列" })
						}) : null]
					})]
				}), _.batchQueue.length === 0 ? /* @__PURE__ */ x("div", {
					className: "scan-empty-inline",
					children: /* @__PURE__ */ x("span", { children: "一次可选多本泛黄模糊扫描版PDF，逐本输出 `_enhanced_ocr.pdf` 到原目录。" })
				}) : /* @__PURE__ */ x("div", {
					className: "scan-queue-list",
					children: _.batchQueue.map((e) => /* @__PURE__ */ S("div", {
						className: "scan-queue-row",
						children: [/* @__PURE__ */ S("div", {
							className: "scan-queue-info",
							children: [/* @__PURE__ */ S("div", {
								className: "scan-queue-name",
								children: [
									e.name,
									" · ",
									D(e.sizeBytes)
								]
							}), /* @__PURE__ */ S("div", {
								className: "scan-muted-note scan-path-line",
								children: ["输出至 ", e.outputPath]
							})]
						}), /* @__PURE__ */ S("div", {
							className: "img-studio-btn-group",
							children: [/* @__PURE__ */ x("button", {
								type: "button",
								className: "btn-ghost-sm",
								disabled: _.running,
								onClick: () => void c.chooseBatchItemOutput(e),
								children: /* @__PURE__ */ x("span", { children: "改存位置" })
							}), /* @__PURE__ */ x("button", {
								type: "button",
								className: "btn-ghost-sm",
								disabled: _.running,
								"aria-label": "从队列移除",
								onClick: () => c.setState({ batchQueue: _.batchQueue.filter((t) => t.id !== e.id) }),
								children: /* @__PURE__ */ x(d, { size: 13 })
							})]
						})]
					}, e.id))
				})]
			}),
			/* @__PURE__ */ S("div", {
				className: "scan-params-grid",
				children: [/* @__PURE__ */ S("div", {
					className: "scan-section-card",
					children: [
						/* @__PURE__ */ x("div", {
							className: "scan-control-title",
							children: "增强方案与识别模式"
						}),
						/* @__PURE__ */ S("label", {
							className: "scan-field-row",
							children: [/* @__PURE__ */ x("span", { children: "处理方式" }), /* @__PURE__ */ S("select", {
								className: "toolbar-select",
								"aria-label": "扫描增强处理方式",
								value: _.mode,
								onChange: (e) => c.setState({ mode: e.target.value }),
								children: [
									/* @__PURE__ */ x("option", {
										value: "enhance-and-ocr",
										disabled: !w,
										children: w ? "画面漂白锐化并重建OCR（推荐）" : "画面漂白锐化并重建OCR（仅限 macOS Apple Vision）"
									}),
									/* @__PURE__ */ x("option", {
										value: "ocr-only",
										disabled: !w,
										children: w ? "保留原图画面并仅重建Apple Vision OCR" : "保留原图画面并仅重建Apple Vision OCR（仅限 macOS）"
									}),
									/* @__PURE__ */ x("option", {
										value: "enhance-only",
										children: w ? "仅做画面漂白与字体边缘锐化" : "仅做画面漂白与字体边缘锐化（Windows 可用）"
									})
								]
							})]
						}),
						w ? null : /* @__PURE__ */ x("div", {
							className: "scan-muted-note",
							style: { marginTop: -2 },
							children: "Apple Vision OCR 仅支持 macOS；当前系统可直接使用本地 OpenCV 漂白锐化，如需 OCR 可在插件市场安装“格式转换与OCR识别”。"
						}),
						/* @__PURE__ */ S("label", {
							className: "scan-field-row",
							children: [/* @__PURE__ */ x("span", { children: "增强预设" }), /* @__PURE__ */ S("select", {
								className: "toolbar-select",
								"aria-label": "扫描增强预设",
								value: _.presetId,
								onChange: (e) => {
									let t = e.target.value;
									c.applyPreset(t), C(t === "custom");
								},
								children: [
									/* @__PURE__ */ x("option", {
										value: "standard",
										children: "标准书籍增强（白底纯化与16级抗锯齿）"
									}),
									/* @__PURE__ */ x("option", {
										value: "strong-bleach",
										children: "深灰黄底强力漂白（透墨重阴影）"
									}),
									/* @__PURE__ */ x("option", {
										value: "faint-ink",
										children: "浅印细字加深（字迹发淡旧书）"
									}),
									/* @__PURE__ */ x("option", {
										value: "custom",
										children: "自定义微调参数"
									})
								]
							})]
						}),
						/* @__PURE__ */ S("label", {
							className: "scan-field-row",
							children: [/* @__PURE__ */ x("span", { children: "渲染精度" }), /* @__PURE__ */ S("select", {
								className: "toolbar-select",
								"aria-label": "渲染DPI清晰度",
								value: _.dpi,
								onChange: (e) => c.setState({ dpi: Number(e.target.value) }),
								children: [
									/* @__PURE__ */ x("option", {
										value: 240,
										children: "240DPI 轻量快速"
									}),
									/* @__PURE__ */ x("option", {
										value: 300,
										children: "300DPI 出版高清（推荐）"
									}),
									/* @__PURE__ */ x("option", {
										value: 360,
										children: "360DPI 超精细扫描件"
									})
								]
							})]
						})
					]
				}), /* @__PURE__ */ S("div", {
					className: "scan-section-card",
					children: [
						/* @__PURE__ */ x("div", {
							className: "scan-control-title",
							children: "彩页保护与OCR识别语种"
						}),
						/* @__PURE__ */ S("label", {
							className: "scan-field-row",
							children: [/* @__PURE__ */ x("span", { children: "封面与彩页" }), /* @__PURE__ */ S("select", {
								className: "toolbar-select",
								"aria-label": "彩页保留策略",
								value: _.coverMode,
								onChange: (e) => c.setState({ coverMode: e.target.value }),
								children: [
									/* @__PURE__ */ x("option", {
										value: "first",
										children: "保留第1页彩色封面"
									}),
									/* @__PURE__ */ x("option", {
										value: "first-last",
										children: "保留首尾页彩色封皮"
									}),
									/* @__PURE__ */ x("option", {
										value: "none",
										children: "全部页面统一灰度漂白"
									}),
									/* @__PURE__ */ x("option", {
										value: "custom",
										children: "指定保留彩页页码"
									})
								]
							})]
						}),
						_.coverMode === "custom" ? /* @__PURE__ */ S("label", {
							className: "scan-field-row",
							children: [/* @__PURE__ */ x("span", { children: "彩页页码" }), /* @__PURE__ */ x("input", {
								type: "text",
								className: "text-input",
								placeholder: "1, 205, 206",
								value: _.customCoverInput,
								onChange: (e) => c.setState({ customCoverInput: e.target.value })
							})]
						}) : null,
						/* @__PURE__ */ S("label", {
							className: "scan-field-row",
							children: [/* @__PURE__ */ x("span", { children: "识别语种" }), /* @__PURE__ */ S("select", {
								className: "toolbar-select",
								"aria-label": "OCR识别语种",
								value: _.ocrLangPreset,
								onChange: (e) => c.setState({ ocrLangPreset: e.target.value }),
								children: [
									/* @__PURE__ */ x("option", {
										value: "en-US",
										children: "英文文献与法学学术优先"
									}),
									/* @__PURE__ */ x("option", {
										value: "zh-en",
										children: "简体与繁体中文混排英文"
									}),
									/* @__PURE__ */ x("option", {
										value: "euro",
										children: "英德法多语种学术专著"
									})
								]
							})]
						}),
						/* @__PURE__ */ x("div", {
							className: "scan-toggle-custom-row",
							children: /* @__PURE__ */ S("button", {
								type: "button",
								className: "btn-ghost-sm",
								onClick: () => C((e) => !e),
								children: [/* @__PURE__ */ x(l, { size: 13 }), /* @__PURE__ */ x("span", { children: b ? "收起微调参数" : "展开微调滑块" })]
							})
						})
					]
				})]
			}),
			b ? /* @__PURE__ */ S("div", {
				className: "scan-section-card scan-sliders-grid",
				children: [
					/* @__PURE__ */ S("label", {
						className: "img-slider-row",
						children: [/* @__PURE__ */ S("span", {
							className: "tabular-nums",
							children: ["黑场加深阈值 ", _.blackPt]
						}), /* @__PURE__ */ x("input", {
							type: "range",
							min: 30,
							max: 120,
							value: _.blackPt,
							onChange: (e) => c.setState({
								presetId: "custom",
								blackPt: Number(e.target.value)
							})
						})]
					}),
					/* @__PURE__ */ S("label", {
						className: "img-slider-row",
						children: [/* @__PURE__ */ S("span", {
							className: "tabular-nums",
							children: ["白场漂白阈值 ", _.whitePt]
						}), /* @__PURE__ */ x("input", {
							type: "range",
							min: 190,
							max: 250,
							value: _.whitePt,
							onChange: (e) => c.setState({
								presetId: "custom",
								whitePt: Number(e.target.value)
							})
						})]
					}),
					/* @__PURE__ */ S("label", {
						className: "img-slider-row",
						children: [/* @__PURE__ */ S("span", {
							className: "tabular-nums",
							children: ["字迹边缘锐化 ", _.sharpAmount.toFixed(2)]
						}), /* @__PURE__ */ x("input", {
							type: "range",
							min: 0,
							max: 120,
							value: Math.round(_.sharpAmount * 100),
							onChange: (e) => c.setState({
								presetId: "custom",
								sharpAmount: Number(e.target.value) / 100
							})
						})]
					}),
					/* @__PURE__ */ S("label", {
						className: "img-slider-row",
						children: [/* @__PURE__ */ S("span", {
							className: "tabular-nums",
							children: ["笔画对比伽马 ", _.gamma.toFixed(2)]
						}), /* @__PURE__ */ x("input", {
							type: "range",
							min: 85,
							max: 160,
							value: Math.round(_.gamma * 100),
							onChange: (e) => c.setState({
								presetId: "custom",
								gamma: Number(e.target.value) / 100
							})
						})]
					})
				]
			}) : null,
			/* @__PURE__ */ S("div", {
				className: "scan-section-card",
				children: [/* @__PURE__ */ S("div", {
					className: "scan-preview-head",
					children: [/* @__PURE__ */ S("div", {
						className: "img-studio-btn-group",
						children: [/* @__PURE__ */ x("span", {
							className: "scan-control-title",
							children: "单页前后对比与OCR抽检"
						}), /* @__PURE__ */ S("label", {
							className: "img-studio-format-pill",
							children: [/* @__PURE__ */ x("span", { children: "页码" }), /* @__PURE__ */ x("input", {
								type: "number",
								min: 1,
								max: Math.max(1, g.isOpen ? g.pageCount : 9999),
								className: "text-input scan-page-num-input tabular-nums",
								value: _.previewPage,
								onChange: (e) => c.setState({ previewPage: Math.max(1, Number(e.target.value) || 1) })
							})]
						})]
					}), /* @__PURE__ */ S("button", {
						type: "button",
						className: "btn-ghost-sm",
						disabled: _.previewLoading || _.running,
						onClick: () => void c.runSinglePagePreview(),
						children: [/* @__PURE__ */ x(r, { size: 13 }), /* @__PURE__ */ x("span", { children: _.previewLoading ? "正在渲染对比…" : "预览单页效果" })]
					})]
				}), _.previewResult?.ok ? /* @__PURE__ */ S("div", {
					className: "scan-preview-body",
					children: [/* @__PURE__ */ S("div", {
						className: "scan-preview-grid",
						children: [/* @__PURE__ */ S("div", {
							className: "scan-preview-pane",
							children: [/* @__PURE__ */ S("div", {
								className: "scan-preview-label",
								children: [
									"原扫描页面（第",
									_.previewResult.pageNumber,
									"页）"
								]
							}), /* @__PURE__ */ x("img", {
								src: _.previewResult.originalPngDataUrl,
								alt: "原始页面预览",
								className: "scan-preview-img"
							})]
						}), /* @__PURE__ */ S("div", {
							className: "scan-preview-pane",
							children: [/* @__PURE__ */ x("div", {
								className: "scan-preview-label",
								children: "漂白锐化后画面"
							}), /* @__PURE__ */ x("img", {
								src: _.previewResult.enhancedPngDataUrl,
								alt: "增强后页面预览",
								className: "scan-preview-img"
							})]
						})]
					}), _.mode === "enhance-only" ? null : /* @__PURE__ */ S("div", {
						className: "scan-ocr-sample",
						children: [/* @__PURE__ */ S("div", {
							className: "scan-preview-label tabular-nums",
							children: [
								"Apple Vision 识别结果 · 共",
								_.previewResult.wordCount ?? 0,
								"词"
							]
						}), /* @__PURE__ */ x("pre", {
							className: "scan-ocr-pre",
							children: _.previewResult.ocrText || "该页未检测到可识别文字"
						})]
					})]
				}) : null]
			}),
			_.running && _.progress ? /* @__PURE__ */ S("div", {
				className: "scan-section-card",
				children: [/* @__PURE__ */ S("div", {
					className: "scan-progress-top",
					children: [/* @__PURE__ */ x("span", {
						className: "scan-control-title",
						children: _.progress.stage === "preparing-env" ? _.progress.message || "正在初始化视觉增强运行环境" : _.progress.stage === "assembling" ? `正在合成与压缩PDF · ${_.progress.bookName}` : `正在处理 ${_.progress.bookName}（第${_.progress.bookIndex + 1} / ${_.progress.totalBooks}本）`
					}), /* @__PURE__ */ x("span", {
						className: "scan-muted-note tabular-nums",
						children: _.progress.totalPages > 0 ? `${_.progress.completedPages}/${_.progress.totalPages}页 (${E}%) · ${_.progress.elapsedSec}秒` : "请稍候"
					})]
				}), /* @__PURE__ */ x("div", {
					className: "scan-progress-track",
					children: /* @__PURE__ */ x("div", {
						className: "scan-progress-fill",
						style: { width: `${_.progress.totalPages > 0 ? E : 18}%` }
					})
				})]
			}) : null,
			_.outputs.length > 0 ? /* @__PURE__ */ S("div", {
				className: "scan-section-card",
				children: [/* @__PURE__ */ x("div", {
					className: "scan-control-title",
					children: "已生成的增强与OCR文档"
				}), /* @__PURE__ */ x("div", {
					className: "scan-queue-list",
					children: _.outputs.map((t) => /* @__PURE__ */ S("div", {
						className: "scan-queue-row",
						children: [/* @__PURE__ */ S("div", {
							className: "scan-queue-info",
							children: [/* @__PURE__ */ S("div", {
								className: "scan-queue-name tabular-nums",
								children: [
									t.fileName,
									" · ",
									t.pageCount,
									"页 · ",
									D(t.sizeBytes),
									" · 用时",
									t.elapsedSec,
									"秒"
								]
							}), /* @__PURE__ */ x("div", {
								className: "scan-muted-note scan-path-line",
								children: t.outputPath
							})]
						}), /* @__PURE__ */ S("div", {
							className: "img-studio-btn-group",
							children: [
								/* @__PURE__ */ x("button", {
									type: "button",
									className: "btn-primary-sm",
									onClick: () => void c.openOutputInTab(t, !1),
									children: /* @__PURE__ */ x("span", { children: "在新标签页打开" })
								}),
								g.isOpen ? /* @__PURE__ */ S("button", {
									type: "button",
									className: "btn-ghost-sm",
									onClick: () => void c.openOutputInTab(t, !0),
									children: [/* @__PURE__ */ x(s, { size: 12 }), /* @__PURE__ */ x("span", { children: "替换当前阅读页" })]
								}) : null,
								/* @__PURE__ */ x("button", {
									type: "button",
									className: "btn-ghost-sm",
									onClick: () => void e.host.revealInFinder(t.outputPath),
									children: /* @__PURE__ */ x("span", { children: T })
								})
							]
						})]
					}, t.outputPath))
				})]
			}) : null,
			/* @__PURE__ */ S("div", {
				className: "scan-footer-bar",
				children: [/* @__PURE__ */ x("div", {
					className: "scan-muted-note",
					children: _.mode === "enhance-only" ? "本地完成背景漂白、字体锐化与灰度重排，直接生成高对比度清晰扫描版PDF。" : "行级基线对齐词框与隐形文字层直接嵌入输出PDF，支持正文精确划词与全文搜索。"
				}), /* @__PURE__ */ S("div", {
					className: "img-studio-btn-group",
					children: [_.running ? /* @__PURE__ */ S("button", {
						type: "button",
						className: "btn-ghost-sm",
						onClick: () => c.cancelJob(),
						children: [/* @__PURE__ */ x(u, { size: 13 }), /* @__PURE__ */ x("span", { children: "中止处理" })]
					}) : /* @__PURE__ */ S("button", {
						type: "button",
						className: "btn-primary-sm",
						disabled: _.sourceScope === "current" && !g.isOpen || _.sourceScope === "batch" && _.batchQueue.length === 0,
						onClick: () => void c.runProcessingJob(),
						children: [/* @__PURE__ */ x(a, { size: 13 }), /* @__PURE__ */ x("span", { children: _.mode === "enhance-only" ? _.sourceScope === "batch" ? `开始批量清晰增强 (${_.batchQueue.length}本)` : "开始图像清晰增强" : _.sourceScope === "batch" ? `开始批量增强并识别 (${_.batchQueue.length}本)` : "开始增强并重建OCR文本层" })]
					}), /* @__PURE__ */ S("button", {
						type: "button",
						className: "btn-ghost-sm",
						onClick: f,
						children: [/* @__PURE__ */ x(t, { size: 13 }), /* @__PURE__ */ x("span", { children: "关闭" })]
					})]
				})]
			})
		]
	});
}
var M = {
	name: "ext.scan-enhancer",
	inject: [
		"document",
		"slots",
		"host",
		"commands"
	],
	apply(e) {
		let t = k(e);
		e.effect(() => () => {
			t.dispose();
		}), e.slots.registerToolbarItem(e, {
			id: "ext.scan-enhancer.toolbar",
			pluginId: "ext.scan-enhancer",
			order: 26,
			placement: "primary",
			label: "扫描增强",
			render: () => /* @__PURE__ */ x(A, {
				ctx: e,
				controller: t
			})
		}), e.slots.registerToolModal(e, {
			id: C,
			pluginId: "ext.scan-enhancer",
			order: 22,
			title: "扫描件清晰增强与高精度OCR",
			summary: v(e.host.platform) ? "本地背景漂白锐化与16级灰度重排，结合Apple Vision按行重建高精度可搜索文本层" : "本地背景漂白锐化与16级灰度重排（Apple Vision OCR 仅支持 macOS）",
			requiresOpenDocument: !1,
			icon: /* @__PURE__ */ x(c, { size: 18 }),
			render: (n) => /* @__PURE__ */ x(j, {
				ctx: e,
				controller: t,
				onClose: n
			})
		}), e.commands.register(e, {
			id: "ext.scan-enhancer.open",
			pluginId: "ext.scan-enhancer",
			key: "e",
			metaOrCtrl: !0,
			shift: !0,
			description: "打开扫描件清晰增强与高精度OCR工作台",
			handler: () => {
				e.slots.openToolModal(C);
			}
		});
	}
}, N = M, P = {
	id: "ext.scan-enhancer",
	name: "扫描件清晰增强与高精度OCR",
	version: "1.0.0",
	author: "官方扩展",
	category: "ilovepdf",
	defaultEnabled: !1,
	canDisable: !0,
	summary: "对灰暗模糊扫描版书籍进行背景漂白、字体锐化与灰度重排，并在macOS上结合Apple Vision按行级基线重建高精度可搜索文本层，支持多书批量处理。",
	capabilities: [
		"局部背景漂白与字体锐化",
		"Apple Vision行级高精度OCR（仅限macOS，Windows支持图像增强）",
		"彩页封面保护与多书批量队列"
	],
	inject: [
		"document",
		"slots",
		"host",
		"commands"
	],
	requirements: ["需要本机 Python 3.10+", "仅限 macOS Apple Vision（Windows 可用图像增强）"],
	requiredDeps: ["python-pdf"],
	source: "marketplace",
	plugin: M
};
export { P as default, P as manifest, N as plugin };
