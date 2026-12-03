// @batpdf-manifest {"id":"ext.look-scanned","name":"仿纸质扫描件生成","version":"1.0.0","author":"官方扩展","category":"ilovepdf","summary":"将电子版或已签章PDF渲染为带真实纸面微倾斜、颗粒噪点与扫描边缘阴影的纯图像扫描件PDF。","capabilities":["四种一键纸张扫描风格与实时预览","倾斜度、噪点、柔化与对比度微调","纯图像输出不可选中文字并支持指定页码"],"inject":["document","slots","host"],"requirements":["需要本机 Python 3.10+"],"requiredDeps":["python-pdf"],"originNote":"该功能参考开源项目 lookscanned.io 的纯客户端纸质扫描件视觉模拟思路，结合本地图像处理管线实现为原生桌面插件。","originUrl":"https://github.com/rwv/lookscanned.io"}
// \0batpdf-sdk:lucide-react
var e = globalThis.__BATPDF_SDK__.lucideReact, t = e.RefreshCw, n = e.ScanLine, r = globalThis.__BATPDF_SDK__.React, i = r.useEffect, a = r.useState, o = r.useSyncExternalStore, s = globalThis.__BATPDF_SDK__.jsxRuntime, c = s.jsx, l = s.jsxs, u = "ext.look-scanned.modal", d = [
	{
		id: "office",
		label: "日常办公扫描",
		colorMode: "grayscale",
		rotateDeg: .9,
		blur: .5,
		noise: 8,
		contrast: 1.15,
		brightness: -4,
		dpi: 180,
		borderShadow: !0
	},
	{
		id: "bw-copy",
		label: "黑白高对比复印",
		colorMode: "grayscale",
		rotateDeg: 1.3,
		blur: .4,
		noise: 11,
		contrast: 1.38,
		brightness: -6,
		dpi: 180,
		borderShadow: !0
	},
	{
		id: "color-seal",
		label: "彩色红章合同",
		colorMode: "color",
		rotateDeg: .7,
		blur: .45,
		noise: 6,
		contrast: 1.08,
		brightness: -2,
		dpi: 200,
		borderShadow: !0
	},
	{
		id: "archive",
		label: "微泛黄纸质归档",
		colorMode: "sepia",
		rotateDeg: 1.5,
		blur: .75,
		noise: 13,
		contrast: 1.12,
		brightness: -5,
		dpi: 180,
		borderShadow: !0
	}
];
function f({ ctx: e }) {
	let t = o((t) => e.slots.subscribe(t), () => e.slots.getActiveToolModalId()), r = o((t) => e.document.subscribe(t), () => e.document.getSnapshot()), i = t === u;
	return r.isOpen ? /* @__PURE__ */ l("button", {
		type: "button",
		className: `toolbar-plugin-btn${i ? " is-active" : ""}`,
		title: "将电子版PDF转为含微倾斜、纸张噪点与不可编辑图片层的仿纸质扫描件",
		onClick: () => e.slots.openToolModal(i ? null : u),
		children: [/* @__PURE__ */ c(n, { size: 15 }), /* @__PURE__ */ c("span", { children: "仿扫描件" })]
	}) : null;
}
function p({ ctx: e, onClose: n }) {
	let r = o((t) => e.document.subscribe(t), () => e.document.getSnapshot()), [s, u] = a("office"), [f, p] = a("grayscale"), [m, h] = a(.9), [g, _] = a(.5), [v, y] = a(8), [b, x] = a(1.15), [S, C] = a(-4), [w, T] = a(180), [E, D] = a(!0), [O, k] = a(!1), [A, j] = a("all"), [M, N] = a("1-3"), [P, F] = a(""), [I, L] = a(!1), [R, z] = a(!1), [B, V] = a(null), H = (e) => {
		u(e.id), p(e.colorMode), h(e.rotateDeg), _(e.blur), y(e.noise), x(e.contrast), C(e.brightness), T(e.dpi), D(e.borderShadow);
	}, U = async () => {
		let t = e.document.getRawBytes();
		if (t) {
			L(!0), V(null);
			try {
				let n = await e.host.runPythonPdfTool({
					action: "preview-look-scanned",
					inputBytes: t,
					options: {
						pageNumber: r.currentPage,
						colorMode: f,
						rotateDeg: m,
						blur: g,
						noise: v,
						contrast: b,
						brightness: S,
						dpi: w,
						borderShadow: E
					}
				});
				if (!n.ok) {
					V(n.error || "生成仿扫描预览失败");
					return;
				}
				let i = n.data;
				i?.previewJpegDataUrl && F(i.previewJpegDataUrl);
			} catch (e) {
				V(e instanceof Error ? e.message : "生成仿扫描预览失败");
			} finally {
				L(!1);
			}
		}
	};
	i(() => {
		let e = window.setTimeout(() => {
			U();
		}, 240);
		return () => window.clearTimeout(e);
	}, [
		r.fingerprint,
		r.currentPage,
		f,
		m,
		g,
		v,
		b,
		S,
		E
	]);
	let W = async (t) => {
		let i = t === "replace" ? e.document.acquireHandle?.() : null, a = i ? e.document.getRawBytesFor?.(i) ?? e.document.getRawBytes() : e.document.getRawBytes();
		if (!a) return;
		let o = A === "current" ? String(r.currentPage) : A === "range" ? M.trim() : "";
		if (A === "range" && !o) V("请输入有效页码范围（如1-3或2, 5）");
		else {
			z(!0), V(null);
			try {
				let s = await e.host.runPythonPdfTool({
					action: "apply-look-scanned",
					inputBytes: a,
					options: {
						colorMode: f,
						rotateDeg: m,
						blur: g,
						noise: v,
						contrast: b,
						brightness: S,
						dpi: w,
						borderShadow: E,
						keepTextLayer: O,
						pages: o
					}
				});
				if (!s.ok || !s.outputBytes) {
					V(s.error || "生成仿扫描PDF失败");
					return;
				}
				let c = `${r.fileName.replace(/\.pdf$/i, "") || "document"}_scanned.pdf`;
				t === "save-as" ? await e.host.savePdfBytes(c, s.outputBytes) : t === "new-tab" ? (await e.document.openFromBytes(s.outputBytes, c, null), n()) : (e.document.commitToHandle && i ? await e.document.commitToHandle(i, s.outputBytes, void 0, { label: "生成仿扫描件" }) : await e.document.replaceDocumentBytes(s.outputBytes), n());
			} catch (e) {
				V(e instanceof Error ? e.message : "生成仿扫描PDF失败");
			} finally {
				z(!1);
			}
		}
	};
	return /* @__PURE__ */ l("div", {
		className: "tool-modal-stack",
		children: [
			/* @__PURE__ */ l("div", {
				style: {
					display: "flex",
					flexWrap: "wrap",
					gap: 6,
					alignItems: "center",
					justifyContent: "space-between"
				},
				children: [/* @__PURE__ */ c("div", {
					style: {
						display: "flex",
						flexWrap: "wrap",
						gap: 6
					},
					children: d.map((e) => /* @__PURE__ */ c("button", {
						type: "button",
						className: s === e.id ? "btn-primary-sm" : "btn-secondary-sm",
						onClick: () => H(e),
						children: e.label
					}, e.id))
				}), /* @__PURE__ */ l("button", {
					type: "button",
					className: "hub-btn",
					disabled: I,
					onClick: () => void U(),
					children: [/* @__PURE__ */ c(t, { size: 13 }), /* @__PURE__ */ c("span", { children: I ? "渲染预览中" : `刷新第${r.currentPage}页预览` })]
				})]
			}),
			/* @__PURE__ */ l("div", {
				style: {
					display: "grid",
					gridTemplateColumns: "minmax(220px, 1fr) minmax(240px, 1.05fr)",
					gap: 16,
					alignItems: "start"
				},
				children: [/* @__PURE__ */ l("div", {
					style: {
						background: "var(--bg-desk)",
						borderRadius: 10,
						padding: 12,
						minHeight: 300,
						display: "flex",
						flexDirection: "column",
						alignItems: "center",
						justifyContent: "center",
						border: "1px solid var(--border-subtle)"
					},
					children: [P ? /* @__PURE__ */ c("img", {
						src: P,
						alt: "仿纸质扫描效果图",
						style: {
							maxWidth: "100%",
							maxHeight: 330,
							borderRadius: 4,
							boxShadow: "var(--page-shadow)"
						}
					}) : I ? null : /* @__PURE__ */ c("span", {
						style: {
							fontSize: 12.5,
							color: "var(--text-muted)"
						},
						children: "等待预览"
					}), /* @__PURE__ */ c("span", {
						style: {
							marginTop: 8,
							fontSize: 11.5,
							color: "var(--text-muted)"
						},
						children: O ? "保留不可见检索文本层（视觉效果仍为纸质扫描件）" : "输出页面转为不可选中修改的纯图像PDF"
					})]
				}), /* @__PURE__ */ l("div", {
					className: "tool-modal-stack",
					style: { gap: 10 },
					children: [
						/* @__PURE__ */ l("div", {
							className: "tool-form-row",
							children: [/* @__PURE__ */ l("label", {
								className: "tool-field",
								children: [/* @__PURE__ */ c("span", { children: "纸面色彩风格" }), /* @__PURE__ */ l("select", {
									className: "tool-input",
									value: f,
									onChange: (e) => {
										u("custom"), p(e.target.value);
									},
									children: [
										/* @__PURE__ */ c("option", {
											value: "grayscale",
											children: "黑白复印件质感"
										}),
										/* @__PURE__ */ c("option", {
											value: "color",
											children: "彩色保留红章手写"
										}),
										/* @__PURE__ */ c("option", {
											value: "sepia",
											children: "微泛黄档案纸张"
										})
									]
								})]
							}), /* @__PURE__ */ l("label", {
								className: "tool-field",
								children: [/* @__PURE__ */ c("span", { children: "输出清晰度" }), /* @__PURE__ */ l("select", {
									className: "tool-input",
									value: w,
									onChange: (e) => T(Number(e.target.value)),
									children: [
										/* @__PURE__ */ c("option", {
											value: 150,
											children: "150 DPI（紧凑体积）"
										}),
										/* @__PURE__ */ c("option", {
											value: 180,
											children: "180 DPI（推荐均衡）"
										}),
										/* @__PURE__ */ c("option", {
											value: 240,
											children: "240 DPI（高清打印）"
										})
									]
								})]
							})]
						}),
						/* @__PURE__ */ l("label", {
							className: "tool-field",
							children: [/* @__PURE__ */ l("span", { children: [
								"纸张随机微倾斜 ±",
								m.toFixed(1),
								"°"
							] }), /* @__PURE__ */ c("input", {
								type: "range",
								min: 0,
								max: 3,
								step: .1,
								value: m,
								onChange: (e) => {
									u("custom"), h(Number(e.target.value));
								}
							})]
						}),
						/* @__PURE__ */ l("label", {
							className: "tool-field",
							children: [/* @__PURE__ */ l("span", { children: ["碳粉对比度 ", b.toFixed(2)] }), /* @__PURE__ */ c("input", {
								type: "range",
								min: .75,
								max: 1.6,
								step: .05,
								value: b,
								onChange: (e) => {
									u("custom"), x(Number(e.target.value));
								}
							})]
						}),
						/* @__PURE__ */ l("label", {
							className: "tool-field",
							children: [/* @__PURE__ */ l("span", { children: ["纸面颗粒噪点 ", v] }), /* @__PURE__ */ c("input", {
								type: "range",
								min: 0,
								max: 22,
								step: 1,
								value: v,
								onChange: (e) => {
									u("custom"), y(Number(e.target.value));
								}
							})]
						}),
						/* @__PURE__ */ l("label", {
							className: "tool-field",
							children: [/* @__PURE__ */ l("span", { children: ["光学柔化模糊 ", g.toFixed(2)] }), /* @__PURE__ */ c("input", {
								type: "range",
								min: 0,
								max: 1.8,
								step: .05,
								value: g,
								onChange: (e) => {
									u("custom"), _(Number(e.target.value));
								}
							})]
						}),
						/* @__PURE__ */ l("label", {
							className: "tool-checkbox-row",
							children: [/* @__PURE__ */ c("input", {
								type: "checkbox",
								checked: E,
								onChange: (e) => {
									u("custom"), D(e.target.checked);
								}
							}), /* @__PURE__ */ c("span", { children: "模拟扫描仪边框暗角与压边阴影" })]
						}),
						/* @__PURE__ */ l("label", {
							className: "tool-checkbox-row",
							children: [/* @__PURE__ */ c("input", {
								type: "checkbox",
								checked: O,
								onChange: (e) => k(e.target.checked)
							}), /* @__PURE__ */ c("span", { children: "保留原隐藏文字层（支持全文检索与复制）" })]
						}),
						/* @__PURE__ */ l("div", {
							className: "tool-field",
							children: [
								/* @__PURE__ */ c("span", { children: "转换页面范围" }),
								/* @__PURE__ */ l("div", {
									className: "tool-seg-group",
									children: [
										/* @__PURE__ */ c("button", {
											type: "button",
											className: `tool-seg-btn${A === "all" ? " is-active" : ""}`,
											onClick: () => j("all"),
											children: "全书转换"
										}),
										/* @__PURE__ */ l("button", {
											type: "button",
											className: `tool-seg-btn${A === "current" ? " is-active" : ""}`,
											onClick: () => j("current"),
											children: [
												"仅第",
												r.currentPage,
												"页"
											]
										}),
										/* @__PURE__ */ c("button", {
											type: "button",
											className: `tool-seg-btn${A === "range" ? " is-active" : ""}`,
											onClick: () => j("range"),
											children: "指定页码"
										})
									]
								}),
								A === "range" ? /* @__PURE__ */ c("input", {
									className: "tool-input",
									style: { marginTop: 6 },
									value: M,
									placeholder: "1-3, 5（未选页面保持原样）",
									onChange: (e) => N(e.target.value)
								}) : null
							]
						})
					]
				})]
			}),
			B ? /* @__PURE__ */ c("div", {
				className: "tool-error-banner",
				children: B
			}) : null,
			/* @__PURE__ */ l("div", {
				className: "tool-modal-actions",
				children: [
					/* @__PURE__ */ c("button", {
						type: "button",
						className: "hub-btn",
						onClick: n,
						children: "取消"
					}),
					/* @__PURE__ */ c("button", {
						type: "button",
						className: "hub-btn",
						disabled: R,
						onClick: () => void W("save-as"),
						children: "另存为扫描版PDF"
					}),
					/* @__PURE__ */ c("button", {
						type: "button",
						className: "hub-btn",
						disabled: R,
						onClick: () => void W("new-tab"),
						children: "在新标签页打开"
					}),
					/* @__PURE__ */ c("button", {
						type: "button",
						className: "hub-btn hub-btn-primary",
						disabled: R,
						onClick: () => void W("replace"),
						children: R ? "正在生成扫描版" : "替换当前文档"
					})
				]
			})
		]
	});
}
var m = {
	name: "ext.look-scanned",
	inject: [
		"document",
		"slots",
		"host"
	],
	apply(e) {
		e.slots.registerToolbarItem(e, {
			id: "ext.look-scanned.btn",
			pluginId: "ext.look-scanned",
			order: 61,
			label: "仿扫描件",
			placement: "ribbon",
			render: () => /* @__PURE__ */ c(f, { ctx: e })
		}), e.slots.registerToolModal(e, {
			id: u,
			pluginId: "ext.look-scanned",
			order: 61,
			title: "电子文档仿纸质扫描件",
			summary: "将电子版或已签章PDF渲染为带真实纸面倾斜、噪点与扫描边缘阴影的不可编辑扫描件PDF",
			requiresOpenDocument: !0,
			icon: /* @__PURE__ */ c(n, { size: 16 }),
			render: (t) => /* @__PURE__ */ c(p, {
				ctx: e,
				onClose: t
			})
		});
	}
}, h = m, g = {
	id: "ext.look-scanned",
	name: "仿纸质扫描件生成",
	version: "1.0.0",
	author: "官方扩展",
	category: "ilovepdf",
	defaultEnabled: !1,
	canDisable: !0,
	summary: "将电子版或已签章PDF渲染为带真实纸面微倾斜、颗粒噪点与扫描边缘阴影的纯图像扫描件PDF。",
	capabilities: [
		"四种一键纸张扫描风格与实时预览",
		"倾斜度、噪点、柔化与对比度微调",
		"纯图像输出不可选中文字并支持指定页码"
	],
	inject: [
		"document",
		"slots",
		"host"
	],
	requirements: ["需要本机 Python 3.10+"],
	requiredDeps: ["python-pdf"],
	originNote: "该功能参考开源项目 lookscanned.io 的纯客户端纸质扫描件视觉模拟思路，结合本地图像处理管线实现为原生桌面插件。",
	originUrl: "https://github.com/rwv/lookscanned.io",
	source: "marketplace",
	plugin: m
};
export { g as default, g as manifest, h as plugin };
