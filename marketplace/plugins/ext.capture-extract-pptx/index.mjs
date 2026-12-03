// @batpdf-manifest {"id":"ext.capture-extract-pptx","name":"区域截图取字、提图与转PPT","version":"1.0.0","author":"官方扩展","category":"ilovepdf","summary":"框选PDF任意区域复制高清截图或调用本程序基座AI识别文字，并支持批量打包提取全部原图及导出PPTX演示文稿与TXT纯文本。","capabilities":["页面拖拽框选高清截图、保存PNG与基座AI取字","批量提取文档全部内嵌原图打包ZIP下载","PDF转为带演讲者备注的PPTX演示文稿与TXT纯文本"],"inject":["document","slots","host","ai"],"requirements":["需要本机 Python 3.10+","需要配置本程序基座AI"],"requiredDeps":["python-pdf","base-ai"]}
// \0batpdf-sdk:lucide-react
var e = globalThis.__BATPDF_SDK__.lucideReact, t = e.Camera, n = e.Check, r = e.Copy, i = e.Download, a = e.FileText, o = e.Images, s = e.Presentation, c = e.ScanText, l = e.Settings2, u = e.X, d = globalThis.__BATPDF_SDK__.React, f = d.useRef, p = d.useState, m = d.useSyncExternalStore, h = globalThis.__BATPDF_SDK__.jsxRuntime, g = h.jsx, _ = h.jsxs, v = "ext.capture-extract-pptx", y = "ext.capture-extract-pptx.modal";
function b(e) {
	let t = "", n = 32768;
	for (let r = 0; r < e.length; r += n) t += String.fromCharCode(...e.subarray(r, r + n));
	return btoa(t);
}
function x(e) {
	return !Number.isFinite(e) || e <= 0 ? "0 B" : e < 1024 ? `${e} B` : e < 1048576 ? `${(e / 1024).toFixed(1)} KB` : `${(e / 1048576).toFixed(2)} MB`;
}
var S = class {
	listeners = /* @__PURE__ */ new Set();
	state = {
		armed: !1,
		capturing: !1,
		selection: null,
		ocrLoading: !1,
		ocrText: "",
		ocrError: null,
		toast: null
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
		let t = this.state.selection?.previewUrl;
		t && t !== (e.selection === void 0 ? t : e.selection?.previewUrl) && t.startsWith("blob:") && URL.revokeObjectURL(t), this.state = {
			...this.state,
			...e
		};
		for (let e of this.listeners) e();
	}
	clearSelection() {
		this.setState({
			selection: null,
			ocrLoading: !1,
			ocrText: "",
			ocrError: null,
			toast: null
		});
	}
	dispose() {
		this.state.selection?.previewUrl?.startsWith("blob:") && URL.revokeObjectURL(this.state.selection.previewUrl), this.listeners.clear();
	}
};
async function C(e, t, n) {
	let r = e.document.getPdfProxy(), i = e.document.getSnapshot().pageRotationDelta || 0;
	if (r) {
		let e = await r.getPage(t);
		try {
			let r = (((e.rotate || 0) + i) % 360 + 360) % 360, a = e.getViewport({
				scale: 1,
				rotation: r
			}), o = Math.max(1, a.width * n.width), s = Math.max(1, a.height * n.height), c = Math.min(3.5, Math.max(2.2, 1800 / Math.max(o, s))), l = Math.max(1, Math.min(3600, Math.round(o * c))), u = Math.max(1, Math.min(3600, Math.round(s * c))), d = l / o, f = a.width * n.x * d, p = a.height * n.y * d, m = document.createElement("canvas");
			m.width = l, m.height = u;
			let h = m.getContext("2d", { alpha: !1 });
			if (!h) throw Error("画布上下文不可用");
			h.fillStyle = "#FFFFFF", h.fillRect(0, 0, l, u);
			let g = e.getViewport({
				scale: 1,
				rotation: r
			});
			await e.render({
				canvasContext: h,
				canvas: m,
				viewport: g,
				background: "rgb(255,255,255)",
				transform: [
					d,
					0,
					0,
					d,
					-f,
					-p
				]
			}).promise;
			let _ = await new Promise((e) => m.toBlob((t) => e(t), "image/png"));
			if (!_) throw Error("编码截图PNG失败");
			return {
				pageNumber: t,
				rect: n,
				pngBytes: new Uint8Array(await _.arrayBuffer()),
				previewUrl: URL.createObjectURL(_),
				pixelWidth: l,
				pixelHeight: u
			};
		} finally {
			try {
				e.cleanup();
			} catch {}
		}
	}
	let a = document.querySelector(`.pdf-page-container[data-page-number="${t}"] canvas.pdf-page-canvas`);
	if (!a || a.width <= 0 || a.height <= 0) throw Error("当前页面画布尚未完成渲染，请稍后再试");
	let o = Math.round(n.x * a.width), s = Math.round(n.y * a.height), c = Math.max(1, Math.round(n.width * a.width)), l = Math.max(1, Math.round(n.height * a.height)), u = document.createElement("canvas");
	u.width = c, u.height = l;
	let d = u.getContext("2d", { alpha: !1 });
	if (!d) throw Error("画布上下文不可用");
	d.fillStyle = "#FFFFFF", d.fillRect(0, 0, c, l), d.drawImage(a, o, s, c, l, 0, 0, c, l);
	let f = await new Promise((e) => u.toBlob((t) => e(t), "image/png"));
	if (!f) throw Error("编码截图PNG失败");
	return {
		pageNumber: t,
		rect: n,
		pngBytes: new Uint8Array(await f.arrayBuffer()),
		previewUrl: URL.createObjectURL(f),
		pixelWidth: c,
		pixelHeight: l
	};
}
async function w(e, t) {
	let n = t.getSnapshot();
	if (n.selection && !n.ocrLoading) {
		if (!e.ai.isConfigured()) t.setState({ ocrError: "尚未配置本程序基座AI，请先点击前往配置后再识别图中文字。" });
		else {
			t.setState({
				ocrLoading: !0,
				ocrError: null,
				ocrText: "",
				toast: null
			});
			try {
				let r = b(n.selection.pngBytes), i = await e.ai.complete({
					role: "vision",
					preferFastNoThink: !0,
					maxTokens: 2048,
					messages: [{
						role: "system",
						content: "你是高精度OCR图文识别助手。请忠实提取图片中的全部文字、数字、公式或表格内容，保持原有段落与换行结构，直接输出识别到的正文，不添加额外解释语。"
					}, {
						role: "user",
						content: [{
							type: "text",
							text: "请准确识别这张PDF区域截图中的全部文字内容并直接输出。"
						}, {
							type: "image",
							mimeType: "image/png",
							base64Data: r
						}]
					}]
				});
				t.setState({
					ocrLoading: !1,
					ocrText: i.text.trim(),
					ocrError: null
				});
			} catch (e) {
				t.setState({
					ocrLoading: !1,
					ocrError: e instanceof Error ? e.message : "AI识别图中文字失败"
				});
			}
		}
	}
}
function T({ ctx: e, store: n, info: a }) {
	let o = m((e) => n.subscribe(e), () => n.getSnapshot()), s = m((t) => e.ai.subscribe(t), () => e.ai.getSnapshot()), d = f(null), [h, v] = p(null), y = o.selection?.pageNumber === a.pageNumber;
	if (!o.armed && !y) return null;
	let b = (e) => {
		let t = e.currentTarget.getBoundingClientRect();
		return {
			x: Math.max(0, Math.min(1, (e.clientX - t.left) / Math.max(1, t.width))),
			y: Math.max(0, Math.min(1, (e.clientY - t.top) / Math.max(1, t.height)))
		};
	}, x = h ?? (y ? o.selection.rect : null), S = e.document.getSnapshot().fileName.replace(/\.pdf$/i, "") || "document", T = async () => {
		let t = n.getSnapshot().selection;
		if (!t) return;
		let r = await e.host.copyImageToClipboard(t.pngBytes);
		n.setState({ toast: r ? "高清截图已复制到剪贴板" : "剪贴板写入图片受限，请改用保存PNG" });
	}, E = async () => {
		let t = n.getSnapshot().selection;
		if (!t) return;
		let r = `${S}_第${t.pageNumber}页截图.png`;
		await e.host.saveBinaryFile(r, t.pngBytes, [{
			name: "PNG图片",
			extensions: ["png"]
		}]) && n.setState({ toast: `已保存 ${r}` });
	}, D = async () => {
		let t = n.getSnapshot().ocrText;
		if (!t) return;
		let r = await e.host.writeRichClipboard({ text: t });
		n.setState({ toast: r ? "识别文字已复制到剪贴板" : "复制文字失败" });
	}, O = x ? x.y + x.height > .72 : !1;
	return /* @__PURE__ */ _("div", {
		style: {
			position: "absolute",
			inset: 0,
			zIndex: o.armed || y ? 12 : 6,
			pointerEvents: o.armed ? "auto" : "none",
			cursor: o.armed ? "crosshair" : "default",
			touchAction: o.armed ? "none" : "auto"
		},
		onPointerDown: (e) => {
			if (!o.armed || e.button !== 0) return;
			e.stopPropagation(), e.currentTarget.setPointerCapture(e.pointerId);
			let t = b(e);
			d.current = t, n.clearSelection(), v({
				x: t.x,
				y: t.y,
				width: 0,
				height: 0
			});
		},
		onPointerMove: (e) => {
			let t = d.current;
			if (!t) return;
			let n = b(e);
			v({
				x: Math.min(t.x, n.x),
				y: Math.min(t.y, n.y),
				width: Math.abs(n.x - t.x),
				height: Math.abs(n.y - t.y)
			});
		},
		onPointerUp: async () => {
			if (!d.current) return;
			let t = h;
			if (d.current = null, v(null), !(!t || t.width < .012 || t.height < .012)) {
				n.setState({
					capturing: !0,
					ocrError: null,
					toast: null
				});
				try {
					let r = await C(e, a.pageNumber, t);
					n.setState({
						capturing: !1,
						selection: r
					});
				} catch (e) {
					n.setState({
						capturing: !1,
						ocrError: e instanceof Error ? e.message : "区域截图失败"
					});
				}
			}
		},
		onPointerCancel: () => {
			d.current = null, v(null);
		},
		children: [
			o.armed && !x && a.pageNumber === e.document.getSnapshot().currentPage ? /* @__PURE__ */ _("div", {
				onPointerDown: (e) => e.stopPropagation(),
				style: {
					position: "absolute",
					top: 10,
					left: "50%",
					transform: "translateX(-50%)",
					pointerEvents: "auto",
					display: "inline-flex",
					alignItems: "center",
					gap: 8,
					padding: "5px 12px",
					borderRadius: 999,
					backgroundColor: "rgba(15, 23, 42, 0.88)",
					color: "#FFFFFF",
					fontSize: 11.5,
					boxShadow: "0 4px 16px rgba(0,0,0,0.25)",
					whiteSpace: "nowrap"
				},
				children: [
					/* @__PURE__ */ g(t, { size: 12 }),
					/* @__PURE__ */ g("span", { children: "按住左键拖拽框选PDF区域即可高清截图或AI取字" }),
					/* @__PURE__ */ g("button", {
						type: "button",
						onClick: () => n.setState({ armed: !1 }),
						style: {
							border: "none",
							borderRadius: 999,
							padding: "2px 8px",
							backgroundColor: "rgba(255,255,255,0.18)",
							color: "#FFFFFF",
							fontSize: 11,
							cursor: "pointer"
						},
						children: "退出框选"
					})
				]
			}) : null,
			x ? /* @__PURE__ */ g("div", { style: {
				position: "absolute",
				left: `${x.x * 100}%`,
				top: `${x.y * 100}%`,
				width: `${x.width * 100}%`,
				height: `${x.height * 100}%`,
				border: "2px solid #2563EB",
				backgroundColor: "rgba(37, 99, 235, 0.08)",
				boxShadow: "0 0 0 9999px rgba(15, 23, 42, 0.22)",
				boxSizing: "border-box",
				pointerEvents: "none"
			} }) : null,
			y && o.selection && !h ? /* @__PURE__ */ _("div", {
				onPointerDown: (e) => e.stopPropagation(),
				style: {
					position: "absolute",
					left: `${Math.min(72, Math.max(2, o.selection.rect.x * 100))}%`,
					top: O ? `${Math.max(2, o.selection.rect.y * 100 - 2)}%` : `${Math.min(94, (o.selection.rect.y + o.selection.rect.height) * 100 + 1.5)}%`,
					transform: O ? "translateY(-100%)" : "none",
					pointerEvents: "auto",
					zIndex: 20,
					display: "flex",
					flexDirection: "column",
					gap: 6,
					maxWidth: Math.min(390, Math.max(280, a.width - 24))
				},
				children: [
					/* @__PURE__ */ _("div", {
						style: {
							display: "inline-flex",
							alignItems: "center",
							flexWrap: "wrap",
							gap: 5,
							padding: "5px 8px",
							borderRadius: 8,
							backgroundColor: "var(--bg-surface)",
							border: "1px solid var(--border-strong)",
							boxShadow: "0 8px 24px rgba(15, 23, 42, 0.22)"
						},
						children: [
							/* @__PURE__ */ _("button", {
								type: "button",
								className: "btn-secondary-sm",
								style: {
									height: 26,
									padding: "0 8px",
									fontSize: 11.5
								},
								onClick: () => void T(),
								children: [/* @__PURE__ */ g(r, { size: 12 }), /* @__PURE__ */ g("span", { children: "复制截图" })]
							}),
							/* @__PURE__ */ _("button", {
								type: "button",
								className: "btn-secondary-sm",
								style: {
									height: 26,
									padding: "0 8px",
									fontSize: 11.5
								},
								onClick: () => void E(),
								children: [/* @__PURE__ */ g(i, { size: 12 }), /* @__PURE__ */ g("span", { children: "保存PNG" })]
							}),
							/* @__PURE__ */ _("button", {
								type: "button",
								className: "btn-primary-sm",
								style: {
									height: 26,
									padding: "0 8px",
									fontSize: 11.5
								},
								disabled: o.ocrLoading,
								onClick: () => void w(e, n),
								children: [/* @__PURE__ */ g(c, { size: 12 }), /* @__PURE__ */ g("span", { children: o.ocrLoading ? "AI识别中" : "AI识别文字" })]
							}),
							/* @__PURE__ */ g("button", {
								type: "button",
								className: "btn-ghost-sm",
								style: {
									height: 26,
									padding: "0 6px"
								},
								title: "关闭本次框选",
								"aria-label": "关闭本次框选",
								onClick: () => n.clearSelection(),
								children: /* @__PURE__ */ g(u, { size: 13 })
							})
						]
					}),
					o.toast ? /* @__PURE__ */ g("div", {
						style: {
							padding: "5px 9px",
							borderRadius: 6,
							backgroundColor: "var(--bg-surface)",
							border: "1px solid rgba(5, 150, 105, 0.35)",
							color: "var(--success)",
							fontSize: 11.5,
							boxShadow: "0 4px 12px rgba(0,0,0,0.12)"
						},
						children: o.toast
					}) : null,
					o.ocrError ? /* @__PURE__ */ _("div", {
						style: {
							padding: "7px 10px",
							borderRadius: 8,
							backgroundColor: "var(--bg-surface)",
							border: "1px solid rgba(220, 38, 38, 0.35)",
							color: "var(--danger)",
							fontSize: 12,
							display: "flex",
							flexDirection: "column",
							gap: 6,
							boxShadow: "0 6px 18px rgba(0,0,0,0.16)"
						},
						children: [/* @__PURE__ */ g("span", { children: o.ocrError }), s.isConfigured ? null : /* @__PURE__ */ _("button", {
							type: "button",
							className: "btn-primary-sm",
							style: {
								alignSelf: "flex-start",
								height: 24,
								fontSize: 11.5
							},
							onClick: () => e.ai.openConfigPanel(),
							children: [/* @__PURE__ */ g(l, { size: 12 }), /* @__PURE__ */ g("span", { children: "去配置基座AI" })]
						})]
					}) : null,
					o.ocrText ? /* @__PURE__ */ _("div", {
						style: {
							padding: 8,
							borderRadius: 8,
							backgroundColor: "var(--bg-surface)",
							border: "1px solid var(--border-strong)",
							boxShadow: "0 8px 24px rgba(15, 23, 42, 0.22)",
							display: "flex",
							flexDirection: "column",
							gap: 6
						},
						children: [/* @__PURE__ */ _("div", {
							style: {
								display: "flex",
								justifyContent: "space-between",
								alignItems: "center"
							},
							children: [/* @__PURE__ */ g("span", {
								style: {
									fontSize: 11.5,
									fontWeight: 600,
									color: "var(--text-primary)"
								},
								children: "AI识别结果"
							}), /* @__PURE__ */ _("button", {
								type: "button",
								className: "btn-primary-sm",
								style: {
									height: 22,
									padding: "0 8px",
									fontSize: 11
								},
								onClick: () => void D(),
								children: [/* @__PURE__ */ g(r, { size: 11 }), /* @__PURE__ */ g("span", { children: "一键复制文字" })]
							})]
						}), /* @__PURE__ */ g("textarea", {
							className: "tool-input",
							rows: 4,
							style: {
								fontSize: 12,
								minHeight: 72
							},
							value: o.ocrText,
							onChange: (e) => n.setState({ ocrText: e.target.value })
						})]
					}) : null
				]
			}) : null
		]
	});
}
function E({ ctx: e, store: u, onClose: d }) {
	let f = m((t) => e.document.subscribe(t), () => e.document.getSnapshot()), h = m((t) => e.ai.subscribe(t), () => e.ai.getSnapshot()), v = m((e) => u.subscribe(e), () => u.getSnapshot()), [y, b] = p("capture"), [S, C] = p("all"), [T, E] = p("1-5"), [D, O] = p(64), [k, A] = p(180), [j, M] = p("page-fit"), [N, P] = p(null), [F, I] = p(null), [L, R] = p(null), [z, B] = p(""), [V, H] = p(!1), U = f.fileName.replace(/\.pdf$/i, "") || "document", W = e.ai.resolveProfile("vision"), G = () => {
		if (S === "current") return [f.currentPage];
		if (S === "range") return T.trim() || void 0;
	}, K = async () => {
		let t = e.document.getRawBytes();
		if (t && !N) {
			if (!e.host.isElectron) I("批量提取原图需要桌面端本地Python PDF引擎支持");
			else {
				P("images"), I(null), R(null);
				try {
					let n = G(), r = await e.host.runPythonPdfTool({
						action: "export-images-pptx",
						inputBytes: t,
						options: {
							mode: "extract-images",
							...n ? { pages: n } : {},
							minSizePx: D
						}
					});
					if (!r?.ok) {
						I(r?.error || "提取文档原图失败");
						return;
					}
					let i = r.data ?? r.meta ?? {}, a = i.imageCount ?? 0;
					if (a === 0 || !r.outputBytes) {
						R("所选页面范围内未找到符合尺寸要求的内嵌原图");
						return;
					}
					let o = `${U}_原图合集.zip`;
					await e.host.saveBinaryFile(o, r.outputBytes, [{
						name: "ZIP压缩包",
						extensions: ["zip"]
					}]) && R(`已导出 ${o}（共提取${a}张原图，总计${x(i.totalBytes ?? r.outputBytes.byteLength)}）`);
				} catch (e) {
					I(e instanceof Error ? e.message : "提取文档原图失败");
				} finally {
					P(null);
				}
			}
		}
	}, q = async () => {
		let t = e.document.getRawBytes();
		if (t && !N) {
			if (!e.host.isElectron) I("导出PPT演示文稿需要桌面端本地Python PDF引擎支持");
			else {
				P("pptx"), I(null), R(null);
				try {
					let n = G(), r = await e.host.runPythonPdfTool({
						action: "export-images-pptx",
						inputBytes: t,
						options: {
							mode: "pdf-to-pptx",
							dpi: k,
							aspectMode: j,
							...n ? { pages: n } : {}
						}
					});
					if (!r?.ok || !r?.outputBytes) {
						I(r?.error || "导出PPT演示文稿失败");
						return;
					}
					let i = r.data ?? r.meta ?? {}, a = `${U}.pptx`;
					await e.host.saveBinaryFile(a, r.outputBytes, [{
						name: "PowerPoint演示文稿",
						extensions: ["pptx"]
					}]) && R(`已保存 ${a}（共${i.slideCount ?? f.pageCount}页幻灯片，已附带每页演讲者备注文本）`);
				} catch (e) {
					I(e instanceof Error ? e.message : "导出PPT演示文稿失败");
				} finally {
					P(null);
				}
			}
		}
	}, J = async () => {
		let t = e.document.getRawBytes();
		if (t && !N) {
			if (!e.host.isElectron) I("批量导出纯文本需要桌面端本地Python PDF引擎支持");
			else {
				P("txt"), I(null), R(null);
				try {
					let n = G(), r = await e.host.runPythonPdfTool({
						action: "export-images-pptx",
						inputBytes: t,
						options: {
							mode: "pdf-to-txt",
							...n ? { pages: n } : {}
						}
					});
					if (!r?.ok || !r?.outputBytes) {
						I(r?.error || "导出纯文本失败");
						return;
					}
					let i = r.data ?? r.meta ?? {};
					typeof i.text == "string" && B(i.text);
					let a = `${U}.txt`;
					await e.host.saveBinaryFile(a, r.outputBytes, [{
						name: "纯文本文档",
						extensions: ["txt"]
					}]) && R(`已保存 ${a}（共提取${i.pageCount ?? f.pageCount}页，约${i.charCount ?? 0}个字符）`);
				} catch (e) {
					I(e instanceof Error ? e.message : "导出纯文本失败");
				} finally {
					P(null);
				}
			}
		}
	}, Y = () => /* @__PURE__ */ _("div", {
		style: {
			display: "flex",
			gap: 8,
			flexWrap: "wrap",
			alignItems: "center"
		},
		children: [/* @__PURE__ */ _("div", {
			className: "tool-seg-group",
			children: [
				/* @__PURE__ */ _("button", {
					type: "button",
					className: `tool-seg-btn${S === "all" ? " is-active" : ""}`,
					onClick: () => C("all"),
					children: [
						"全书（共",
						f.pageCount,
						"页）"
					]
				}),
				/* @__PURE__ */ _("button", {
					type: "button",
					className: `tool-seg-btn${S === "current" ? " is-active" : ""}`,
					onClick: () => C("current"),
					children: [
						"仅第",
						f.currentPage,
						"页"
					]
				}),
				/* @__PURE__ */ g("button", {
					type: "button",
					className: `tool-seg-btn${S === "range" ? " is-active" : ""}`,
					onClick: () => C("range"),
					children: "指定页码"
				})
			]
		}), S === "range" ? /* @__PURE__ */ g("input", {
			type: "text",
			className: "tool-input",
			style: { width: 136 },
			value: T,
			placeholder: "1-5, 8",
			onChange: (e) => E(e.target.value)
		}) : null]
	});
	return /* @__PURE__ */ _("div", {
		className: "tool-modal-stack",
		children: [
			/* @__PURE__ */ _("div", {
				className: "tool-seg-group",
				style: { alignSelf: "flex-start" },
				children: [
					/* @__PURE__ */ g("button", {
						type: "button",
						className: `tool-seg-btn${y === "capture" ? " is-active" : ""}`,
						onClick: () => b("capture"),
						children: "区域截图与AI取字"
					}),
					/* @__PURE__ */ g("button", {
						type: "button",
						className: `tool-seg-btn${y === "images" ? " is-active" : ""}`,
						onClick: () => b("images"),
						children: "批量提取全部原图"
					}),
					/* @__PURE__ */ g("button", {
						type: "button",
						className: `tool-seg-btn${y === "export" ? " is-active" : ""}`,
						onClick: () => b("export"),
						children: "转PPT与纯文本"
					})
				]
			}),
			y === "capture" ? /* @__PURE__ */ _("div", {
				className: "tool-modal-stack",
				style: { gap: 12 },
				children: [
					/* @__PURE__ */ _("div", {
						style: {
							display: "flex",
							justifyContent: "space-between",
							alignItems: "center",
							gap: 12,
							padding: "12px 14px",
							borderRadius: 8,
							border: "1px solid var(--border-subtle)",
							backgroundColor: "var(--bg-chrome)",
							flexWrap: "wrap"
						},
						children: [/* @__PURE__ */ _("div", {
							style: {
								display: "flex",
								flexDirection: "column",
								gap: 3
							},
							children: [/* @__PURE__ */ g("span", {
								style: {
									fontSize: 13.5,
									fontWeight: 600,
									color: "var(--text-primary)"
								},
								children: v.armed ? "页面框选截图已激活" : "高精度页面框选截图"
							}), /* @__PURE__ */ g("span", {
								style: {
									fontSize: 12,
									color: "var(--text-secondary)"
								},
								children: "拖拽框选任意公式、图表或段落，支持直接复制高清截图、保存PNG与基座AI识图取字。"
							})]
						}), /* @__PURE__ */ _("button", {
							type: "button",
							className: v.armed ? "btn-secondary-sm" : "btn-primary-sm",
							onClick: () => {
								let e = !v.armed;
								u.setState({ armed: e }), e && d();
							},
							children: [/* @__PURE__ */ g(t, { size: 13 }), /* @__PURE__ */ g("span", { children: v.armed ? "退出框选模式" : "开始框选页面区域" })]
						})]
					}),
					/* @__PURE__ */ _("div", {
						style: {
							display: "flex",
							justifyContent: "space-between",
							alignItems: "center",
							gap: 8,
							fontSize: 12,
							color: "var(--text-secondary)",
							padding: "8px 10px",
							borderRadius: 8,
							border: "1px solid var(--border-subtle)",
							backgroundColor: "var(--bg-surface)",
							flexWrap: "wrap"
						},
						children: [/* @__PURE__ */ g("span", { children: h.isConfigured && W ? `AI识图取字将调用本程序基座AI ${W.name}（${W.model}）` : "尚未配置本程序基座AI，高清截图与保存PNG可离线使用，AI识别文字需先配置基座AI。" }), /* @__PURE__ */ _("button", {
							type: "button",
							className: "btn-ghost-sm",
							onClick: () => e.ai.openConfigPanel(),
							children: [/* @__PURE__ */ g(l, { size: 12 }), /* @__PURE__ */ g("span", { children: h.isConfigured ? "基座AI设置" : "去配置基座AI" })]
						})]
					}),
					v.selection ? /* @__PURE__ */ _("div", {
						style: {
							border: "1px solid var(--border-subtle)",
							borderRadius: 8,
							padding: 12,
							backgroundColor: "var(--bg-surface)",
							display: "flex",
							flexDirection: "column",
							gap: 10
						},
						children: [
							/* @__PURE__ */ _("div", {
								style: {
									display: "flex",
									justifyContent: "space-between",
									alignItems: "center",
									gap: 8
								},
								children: [/* @__PURE__ */ _("span", {
									className: "tabular-nums",
									style: {
										fontSize: 12.5,
										fontWeight: 600
									},
									children: [
										"最近截图（第",
										v.selection.pageNumber,
										"页 ",
										v.selection.pixelWidth,
										"×",
										v.selection.pixelHeight,
										"px）"
									]
								}), /* @__PURE__ */ _("div", {
									style: {
										display: "flex",
										gap: 6
									},
									children: [
										/* @__PURE__ */ _("button", {
											type: "button",
											className: "btn-secondary-sm",
											onClick: async () => {
												let t = await e.host.copyImageToClipboard(v.selection.pngBytes);
												R(t ? "截图已复制到剪贴板" : "复制截图失败");
											},
											children: [/* @__PURE__ */ g(r, { size: 12 }), /* @__PURE__ */ g("span", { children: "复制截图" })]
										}),
										/* @__PURE__ */ _("button", {
											type: "button",
											className: "btn-secondary-sm",
											onClick: async () => {
												let t = `${U}_第${v.selection.pageNumber}页截图.png`;
												await e.host.saveBinaryFile(t, v.selection.pngBytes, [{
													name: "PNG图片",
													extensions: ["png"]
												}]) && R(`已保存 ${t}`);
											},
											children: [/* @__PURE__ */ g(i, { size: 12 }), /* @__PURE__ */ g("span", { children: "保存PNG" })]
										}),
										/* @__PURE__ */ _("button", {
											type: "button",
											className: "btn-primary-sm",
											disabled: v.ocrLoading,
											onClick: () => void w(e, u),
											children: [/* @__PURE__ */ g(c, { size: 12 }), /* @__PURE__ */ g("span", { children: v.ocrLoading ? "识别中" : "AI取字" })]
										})
									]
								})]
							}),
							/* @__PURE__ */ g("div", {
								style: {
									textAlign: "center",
									backgroundColor: "var(--bg-desk)",
									borderRadius: 6,
									padding: 8
								},
								children: /* @__PURE__ */ g("img", {
									src: v.selection.previewUrl,
									alt: "区域截图预览",
									style: {
										maxWidth: "100%",
										maxHeight: 180,
										borderRadius: 4
									}
								})
							}),
							v.ocrText ? /* @__PURE__ */ _("div", {
								style: {
									display: "flex",
									flexDirection: "column",
									gap: 6
								},
								children: [/* @__PURE__ */ _("div", {
									style: {
										display: "flex",
										justifyContent: "space-between",
										alignItems: "center"
									},
									children: [/* @__PURE__ */ g("span", {
										style: {
											fontSize: 12,
											fontWeight: 600
										},
										children: "AI识别文字"
									}), /* @__PURE__ */ _("button", {
										type: "button",
										className: "btn-ghost-sm",
										onClick: async () => {
											await e.host.writeRichClipboard({ text: v.ocrText }) && R("已复制识别文字");
										},
										children: [/* @__PURE__ */ g(r, { size: 12 }), /* @__PURE__ */ g("span", { children: "复制文字" })]
									})]
								}), /* @__PURE__ */ g("textarea", {
									className: "tool-input",
									rows: 3,
									value: v.ocrText,
									onChange: (e) => u.setState({ ocrText: e.target.value })
								})]
							}) : null
						]
					}) : null
				]
			}) : null,
			y === "images" ? /* @__PURE__ */ _("div", {
				className: "tool-modal-stack",
				style: { gap: 12 },
				children: [
					/* @__PURE__ */ _("div", {
						className: "tool-field",
						children: [/* @__PURE__ */ g("span", { children: "提取范围" }), Y()]
					}),
					/* @__PURE__ */ _("div", {
						className: "tool-field",
						children: [/* @__PURE__ */ g("span", { children: "过滤微小装饰图（宽高下限）" }), /* @__PURE__ */ g("div", {
							className: "tool-seg-group",
							children: [
								{
									val: 0,
									label: "全部原图 (0px)"
								},
								{
									val: 64,
									label: "跳过图标 (64px)"
								},
								{
									val: 160,
									label: "仅正文插图 (160px)"
								}
							].map((e) => /* @__PURE__ */ g("button", {
								type: "button",
								className: `tool-seg-btn${D === e.val ? " is-active" : ""}`,
								onClick: () => O(e.val),
								children: e.label
							}, e.val))
						})]
					}),
					/* @__PURE__ */ _("div", {
						style: {
							padding: "12px 14px",
							borderRadius: 8,
							border: "1px solid var(--border-subtle)",
							backgroundColor: "var(--bg-chrome)",
							display: "flex",
							justifyContent: "space-between",
							alignItems: "center",
							gap: 12,
							flexWrap: "wrap"
						},
						children: [/* @__PURE__ */ g("span", {
							style: {
								fontSize: 12.5,
								color: "var(--text-secondary)"
							},
							children: "直接无损提取PDF内嵌的原始位图并自动去重，打包为单个ZIP压缩包保存到本地。"
						}), /* @__PURE__ */ _("button", {
							type: "button",
							className: "btn-primary-sm",
							disabled: !!N,
							onClick: () => void K(),
							children: [/* @__PURE__ */ g(o, { size: 13 }), /* @__PURE__ */ g("span", { children: N === "images" ? "正在提取原图" : "提取全部原图 (.zip)" })]
						})]
					})
				]
			}) : null,
			y === "export" ? /* @__PURE__ */ _("div", {
				className: "tool-modal-stack",
				style: { gap: 12 },
				children: [
					/* @__PURE__ */ _("div", {
						className: "tool-field",
						children: [/* @__PURE__ */ g("span", { children: "导出页面范围" }), Y()]
					}),
					/* @__PURE__ */ _("div", {
						style: {
							border: "1px solid var(--border-subtle)",
							borderRadius: 8,
							padding: 12,
							backgroundColor: "var(--bg-chrome)",
							display: "flex",
							flexDirection: "column",
							gap: 10
						},
						children: [
							/* @__PURE__ */ _("div", {
								style: {
									display: "flex",
									alignItems: "center",
									gap: 6,
									fontWeight: 600,
									fontSize: 13.5
								},
								children: [/* @__PURE__ */ g(s, {
									size: 15,
									style: { color: "var(--accent)" }
								}), /* @__PURE__ */ g("span", { children: "导出为 PowerPoint 演示文稿 (.pptx)" })]
							}),
							/* @__PURE__ */ _("div", {
								className: "tool-form-row",
								children: [/* @__PURE__ */ _("label", {
									className: "tool-field",
									children: [/* @__PURE__ */ g("span", { children: "幻灯片清晰度" }), /* @__PURE__ */ _("select", {
										className: "tool-input",
										value: k,
										onChange: (e) => A(Number(e.target.value)),
										children: [
											/* @__PURE__ */ g("option", {
												value: 150,
												children: "150 DPI（文件较小）"
											}),
											/* @__PURE__ */ g("option", {
												value: 180,
												children: "180 DPI（推荐均衡）"
											}),
											/* @__PURE__ */ g("option", {
												value: 220,
												children: "220 DPI（高清投影）"
											})
										]
									})]
								}), /* @__PURE__ */ _("label", {
									className: "tool-field",
									children: [/* @__PURE__ */ g("span", { children: "幻灯片画幅比例" }), /* @__PURE__ */ _("select", {
										className: "tool-input",
										value: j,
										onChange: (e) => M(e.target.value),
										children: [/* @__PURE__ */ g("option", {
											value: "page-fit",
											children: "保持原PDF页面比例"
										}), /* @__PURE__ */ g("option", {
											value: "16:9",
											children: "16比9宽屏居中排版"
										})]
									})]
								})]
							}),
							/* @__PURE__ */ _("div", {
								style: {
									display: "flex",
									justifyContent: "space-between",
									alignItems: "center",
									gap: 10,
									flexWrap: "wrap"
								},
								children: [/* @__PURE__ */ g("span", {
									style: {
										fontSize: 12,
										color: "var(--text-secondary)"
									},
									children: "自动将每页原文写入对应幻灯片演讲者备注，在PowerPoint、Keynote与WPS中均可直接检索文本。"
								}), /* @__PURE__ */ _("button", {
									type: "button",
									className: "btn-primary-sm",
									disabled: !!N,
									onClick: () => void q(),
									children: [/* @__PURE__ */ g(s, { size: 13 }), /* @__PURE__ */ g("span", { children: N === "pptx" ? "正在生成PPTX" : "导出为PPT (.pptx)" })]
								})]
							})
						]
					}),
					/* @__PURE__ */ g("div", {
						style: {
							border: "1px solid var(--border-subtle)",
							borderRadius: 8,
							padding: 12,
							backgroundColor: "var(--bg-chrome)",
							display: "flex",
							flexDirection: "column",
							gap: 8
						},
						children: /* @__PURE__ */ _("div", {
							style: {
								display: "flex",
								justifyContent: "space-between",
								alignItems: "center",
								gap: 10,
								flexWrap: "wrap"
							},
							children: [/* @__PURE__ */ _("div", {
								style: {
									display: "flex",
									flexDirection: "column",
									gap: 2
								},
								children: [/* @__PURE__ */ _("div", {
									style: {
										display: "flex",
										alignItems: "center",
										gap: 6,
										fontWeight: 600,
										fontSize: 13.5
									},
									children: [/* @__PURE__ */ g(a, {
										size: 15,
										style: { color: "var(--accent)" }
									}), /* @__PURE__ */ g("span", { children: "导出为纯文本 (.txt)" })]
								}), /* @__PURE__ */ g("span", {
									style: {
										fontSize: 12,
										color: "var(--text-secondary)"
									},
									children: "按页顺序提取UTF8纯文本并保留分页标记，便于快速检索或二次编辑。"
								})]
							}), /* @__PURE__ */ _("div", {
								style: {
									display: "flex",
									gap: 6
								},
								children: [z ? /* @__PURE__ */ _("button", {
									type: "button",
									className: "btn-secondary-sm",
									onClick: async () => {
										await e.host.writeRichClipboard({ text: z }) && (H(!0), window.setTimeout(() => H(!1), 1500));
									},
									children: [g(V ? n : r, { size: 12 }), /* @__PURE__ */ g("span", { children: V ? "已复制" : "复制文本" })]
								}) : null, /* @__PURE__ */ _("button", {
									type: "button",
									className: "btn-secondary-sm",
									disabled: !!N,
									onClick: () => void J(),
									children: [/* @__PURE__ */ g(i, { size: 13 }), /* @__PURE__ */ g("span", { children: N === "txt" ? "正在提取文本" : "导出纯文本 (.txt)" })]
								})]
							})]
						})
					})
				]
			}) : null,
			F ? /* @__PURE__ */ g("div", {
				className: "tool-error-banner",
				children: F
			}) : null,
			L ? /* @__PURE__ */ g("div", {
				className: "tool-success-banner",
				children: L
			}) : null,
			/* @__PURE__ */ g("div", {
				className: "tool-modal-actions",
				children: /* @__PURE__ */ g("button", {
					type: "button",
					className: "hub-btn",
					onClick: d,
					children: "关闭"
				})
			})
		]
	});
}
function D({ ctx: e, store: n }) {
	let r = m((t) => e.slots.subscribe(t), () => e.slots.getActiveToolModalId()), i = m((t) => e.document.subscribe(t), () => e.document.getSnapshot()), a = m((e) => n.subscribe(e), () => n.getSnapshot());
	return i.isOpen ? /* @__PURE__ */ _("button", {
		type: "button",
		className: `toolbar-plugin-btn${r === y || a.armed ? " is-active" : ""}`,
		title: "区域框选截图与AI取字，批量提取全部原图，以及导出PPT与纯文本",
		onClick: () => e.slots.openToolModal(r === y ? null : y),
		children: [/* @__PURE__ */ g(t, { size: 15 }), /* @__PURE__ */ g("span", { children: a.armed ? "框选截图中" : "截图与转PPT" })]
	}) : null;
}
var O = {
	name: v,
	inject: [
		"document",
		"slots",
		"host",
		"ai"
	],
	apply(e) {
		let n = new S(), r = (e) => {
			let t = n.getSnapshot();
			(t.armed || t.selection) && e.key === "Escape" && (t.selection ? (e.preventDefault(), n.clearSelection()) : t.armed && n.setState({ armed: !1 }));
		};
		typeof window < "u" && window.addEventListener("keydown", r);
		let i = e.document.subscribe(() => {
			e.document.getSnapshot().isOpen || n.setState({
				armed: !1,
				selection: null,
				ocrText: "",
				ocrError: null,
				toast: null
			});
		});
		e.effect(() => () => {
			i(), typeof window < "u" && window.removeEventListener("keydown", r), n.dispose();
		}), e.slots.registerToolbarItem(e, {
			id: `${v}.btn`,
			pluginId: v,
			order: 82,
			placement: "ribbon",
			label: "截图与转PPT",
			render: () => /* @__PURE__ */ g(D, {
				ctx: e,
				store: n
			})
		}), e.slots.registerPageOverlay(e, {
			id: `${v}.overlay`,
			pluginId: v,
			order: 29,
			render: (t) => /* @__PURE__ */ g(T, {
				ctx: e,
				store: n,
				info: t
			})
		}), e.slots.registerToolModal(e, {
			id: y,
			pluginId: v,
			order: 82,
			title: "区域截图取字、提图与转PPT",
			summary: "框选PDF页面复制高清截图或调用基座AI识别文字，并批量提取全部原图或导出PPTX与TXT",
			requiresOpenDocument: !0,
			icon: /* @__PURE__ */ g(t, { size: 16 }),
			render: (t) => /* @__PURE__ */ g(E, {
				ctx: e,
				store: n,
				onClose: t
			})
		}), e.slots.registerContextMenuItem?.(e, {
			id: `${v}.menu.capture`,
			pluginId: v,
			group: "plugin",
			order: 32,
			scopes: ["page"],
			label: () => n.getSnapshot().armed ? "退出区域框选截图" : "框选区域截图与AI取字",
			onSelect: () => {
				let e = !n.getSnapshot().armed;
				n.setState({ armed: e }), e || n.clearSelection();
			}
		});
	}
}, k = O, A = {
	id: "ext.capture-extract-pptx",
	name: "区域截图取字、提图与转PPT",
	version: "1.0.0",
	author: "官方扩展",
	category: "ilovepdf",
	defaultEnabled: !1,
	canDisable: !0,
	summary: "框选PDF任意区域复制高清截图或调用本程序基座AI识别文字，并支持批量打包提取全部原图及导出PPTX演示文稿与TXT纯文本。",
	capabilities: [
		"页面拖拽框选高清截图、保存PNG与基座AI取字",
		"批量提取文档全部内嵌原图打包ZIP下载",
		"PDF转为带演讲者备注的PPTX演示文稿与TXT纯文本"
	],
	inject: [
		"document",
		"slots",
		"host",
		"ai"
	],
	requirements: ["需要本机 Python 3.10+", "需要配置本程序基座AI"],
	requiredDeps: ["python-pdf", "base-ai"],
	source: "marketplace",
	plugin: O
};
export { A as default, A as manifest, k as plugin };
