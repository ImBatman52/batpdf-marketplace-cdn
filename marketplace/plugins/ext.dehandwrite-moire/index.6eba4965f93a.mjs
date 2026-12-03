// @batpdf-manifest {"id":"ext.dehandwrite-moire","name":"去手写字与去拍屏摩尔纹","version":"1.0.0","author":"官方扩展","category":"ilovepdf","summary":"清除试卷讲义中的红蓝彩色及浅灰铅笔手写笔迹，或滤除手机翻拍屏幕产生的摩尔纹，提供前后对比预览并支持撤销。","capabilities":["蓝红笔迹、全彩手写与铅笔浅痕三种清除模式","拍屏摩尔纹滤除与清晰度强度滑块微调","弹窗左右前后对比预览并支持单页、范围或全书应用"],"inject":["document","slots","host"],"requirements":["需要本机 Python 3.10+"],"requiredDeps":["python-pdf"]}
// \0batpdf-sdk:lucide-react
var e = globalThis.__BATPDF_SDK__.lucideReact, t = e.ChevronLeft, n = e.ChevronRight, r = e.Eraser, i = e.RefreshCw, a = e.Sparkles, o = globalThis.__BATPDF_SDK__.React, s = o.useEffect, c = o.useRef, l = o.useState, u = o.useSyncExternalStore;
// src/kernel/utils/platform.ts
function d(e) {
	if (typeof e == "string" && e.trim()) return e.trim();
	if (typeof window < "u" && window.batpdfHost?.platform) return window.batpdfHost.platform;
	if (typeof navigator < "u") {
		let e = navigator.platform || navigator.userAgent || "";
		if (e) return e;
	}
	return typeof process < "u" && typeof process.platform == "string" ? process.platform : "linux";
}
function f(e) {
	let t = d(e);
	return /darwin|mac/i.test(t) ? "platform-darwin" : /win/i.test(t) ? "platform-win32" : "platform-linux";
}
function p(e) {
	return f(e) === "platform-darwin";
}
function m(e, t) {
	return e ? p(t) ? e : e.replaceAll("⌘", "Ctrl+").replaceAll("⌃", "Ctrl+").replaceAll("⌥", "Alt+").replaceAll("⇧", "Shift+").replaceAll("⌫", "Del").replace(/\b(?:Command|Cmd)\+/g, "Ctrl+").replace(/\+\+/g, "+") : "";
}
// \0batpdf-sdk:react/jsx-runtime
var h = globalThis.__BATPDF_SDK__.jsxRuntime, g = h.jsx, _ = h.jsxs, v = "ext.dehandwrite-moire", y = "ext.dehandwrite-moire.modal", b = [
	{
		id: "blue-red",
		label: "蓝红手写与批改",
		desc: "针对蓝墨水、红笔批改与红蓝荧光笔还原白底，保留黑色印刷正文"
	},
	{
		id: "all-color",
		label: "全部彩色笔迹",
		desc: "清除蓝红绿紫等各类彩色手写字迹与彩笔勾画，保留黑白打印字迹"
	},
	{
		id: "pencil-faint",
		label: "铅笔与浅灰字迹",
		desc: "弱化浅色铅笔书写与淡灰手写痕迹，同时保留清晰深色印刷字"
	}
];
function x({ ctx: e, onClose: r }) {
	let o = u((t) => e.document.subscribe(t), () => e.document.getSnapshot()), [d, f] = l("dehandwrite"), [p, h] = l("blue-red"), [v, y] = l(.65), [x, S] = l(200), [C, w] = l("current"), [T, E] = l("1-5"), [D, O] = l(Math.max(1, o.currentPage)), [k, A] = l(""), [j, M] = l(""), [N, P] = l(!1), [F, I] = l(!1), [L, R] = l(null), [z, B] = l(null), V = c(0);
	s(() => {
		O(Math.max(1, Math.min(Math.max(1, o.pageCount), o.currentPage)));
	}, [
		o.fingerprint,
		o.currentPage,
		o.pageCount
	]);
	let H = async (t = D) => {
		let n = e.document.getRawBytes();
		if (!n) return;
		if (!e.host.isElectron) {
			R("去手写字与去摩尔纹需要桌面端本地Python与OpenCV图像处理引擎");
			return;
		}
		let r = ++V.current;
		P(!0), R(null);
		try {
			let i = await e.host.runPythonPdfTool({
				action: "dehandwrite-moire",
				inputBytes: n,
				options: {
					mode: d,
					...d === "dehandwrite" ? { target: p } : {},
					strength: v,
					dpi: 150,
					previewPage: t
				}
			});
			if (r !== V.current) return;
			if (!i?.ok) {
				R(i?.error || "生成前后对比预览失败");
				return;
			}
			let a = i.data ?? i.meta ?? {}, o = a.originalPngDataUrl || (a.originalPngBase64 ? `data:image/png;base64,${a.originalPngBase64}` : ""), s = a.processedPngDataUrl || (a.processedPngBase64 ? `data:image/png;base64,${a.processedPngBase64}` : "");
			o && A(o), s && M(s);
		} catch (e) {
			if (r !== V.current) return;
			R(e instanceof Error ? e.message : "生成前后对比预览失败");
		} finally {
			r === V.current && P(!1);
		}
	};
	s(() => {
		if (!o.isOpen || !e.host.isElectron) return;
		let t = window.setTimeout(() => {
			H(D);
		}, 260);
		return () => window.clearTimeout(t);
	}, [
		o.fingerprint,
		D,
		d,
		p,
		v
	]);
	let U = async (t) => {
		if (F || !o.isOpen) return;
		if (!e.host.isElectron) {
			R("去手写字与去摩尔纹需要桌面端本地Python图像处理引擎");
			return;
		}
		let n = C === "current" ? [o.currentPage] : C === "range" ? T.trim() : void 0;
		if (C === "range" && !n) {
			R("请输入有效页码范围（如1-5或2, 6）");
			return;
		}
		let i = t === "replace" ? e.document.acquireHandle() : null, a = i ? e.document.getRawBytesFor(i) ?? e.document.getRawBytes() : e.document.getRawBytes();
		if (a) {
			I(!0), R(null), B(null);
			try {
				let s = await e.host.runPythonPdfTool({
					action: "dehandwrite-moire",
					inputBytes: a,
					options: {
						mode: d,
						...d === "dehandwrite" ? { target: p } : {},
						strength: v,
						dpi: x,
						...n ? { pages: n } : {}
					}
				});
				if (!s?.ok || !s?.outputBytes) {
					R(s?.error || "图像处理执行失败");
					return;
				}
				let c = s.data ?? s.meta ?? {}, l = `${o.fileName.replace(/\.pdf$/i, "") || "document"}_${d === "dehandwrite" ? "去手写" : "去摩尔纹"}.pdf`;
				t === "save-as" ? await e.host.savePdfBytes(l, s.outputBytes) && B(`已另存为 ${l}（处理${c.processedPages ?? 1}页）`) : t === "new-tab" ? (await e.document.openFromBytes(s.outputBytes, l, null), r()) : (await e.document.commitToHandle(i, s.outputBytes, void 0, { label: d === "dehandwrite" ? "去除手写字迹" : "去除拍屏摩尔纹" }), B(`已处理${c.processedPages ?? 1}页并写入当前文档，可按${m("Command+Z")}撤销`), r());
			} catch (e) {
				R(e instanceof Error ? e.message : "图像处理执行失败");
			} finally {
				I(!1);
			}
		}
	};
	return /* @__PURE__ */ _("div", {
		className: "tool-modal-stack",
		children: [
			/* @__PURE__ */ _("div", {
				style: {
					display: "flex",
					justifyContent: "space-between",
					alignItems: "center",
					gap: 10,
					flexWrap: "wrap"
				},
				children: [/* @__PURE__ */ _("div", {
					className: "tool-seg-group",
					children: [/* @__PURE__ */ g("button", {
						type: "button",
						className: `tool-seg-btn${d === "dehandwrite" ? " is-active" : ""}`,
						onClick: () => f("dehandwrite"),
						children: "试卷与讲义去手写字"
					}), /* @__PURE__ */ g("button", {
						type: "button",
						className: `tool-seg-btn${d === "demoire" ? " is-active" : ""}`,
						onClick: () => f("demoire"),
						children: "去拍屏摩尔纹"
					})]
				}), /* @__PURE__ */ _("div", {
					style: {
						display: "inline-flex",
						alignItems: "center",
						gap: 6
					},
					children: [
						/* @__PURE__ */ g("button", {
							type: "button",
							className: "btn-secondary-sm",
							style: {
								height: 26,
								padding: "0 6px"
							},
							disabled: D <= 1 || N,
							"aria-label": "预览上一页",
							onClick: () => O((e) => Math.max(1, e - 1)),
							children: /* @__PURE__ */ g(t, { size: 13 })
						}),
						/* @__PURE__ */ _("span", {
							className: "tabular-nums",
							style: {
								fontSize: 12,
								color: "var(--text-secondary)"
							},
							children: [
								"预览第",
								D,
								"/",
								Math.max(1, o.pageCount),
								"页"
							]
						}),
						/* @__PURE__ */ g("button", {
							type: "button",
							className: "btn-secondary-sm",
							style: {
								height: 26,
								padding: "0 6px"
							},
							disabled: D >= o.pageCount || N,
							"aria-label": "预览下一页",
							onClick: () => O((e) => Math.min(o.pageCount, e + 1)),
							children: /* @__PURE__ */ g(n, { size: 13 })
						}),
						/* @__PURE__ */ _("button", {
							type: "button",
							className: "btn-secondary-sm",
							style: { height: 26 },
							disabled: N,
							onClick: () => void H(D),
							children: [/* @__PURE__ */ g(i, { size: 12 }), /* @__PURE__ */ g("span", { children: N ? "预览渲染中" : "刷新对比" })]
						})
					]
				})]
			}),
			/* @__PURE__ */ _("div", {
				style: {
					display: "grid",
					gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
					gap: 12
				},
				children: [/* @__PURE__ */ _("div", {
					style: {
						border: "1px solid var(--border-subtle)",
						borderRadius: 10,
						backgroundColor: "var(--bg-desk)",
						padding: 10,
						display: "flex",
						flexDirection: "column",
						alignItems: "center",
						gap: 6,
						minHeight: 240,
						justifyContent: "center"
					},
					children: [/* @__PURE__ */ _("span", {
						style: {
							fontSize: 11.5,
							fontWeight: 600,
							color: "var(--text-secondary)"
						},
						children: [
							"处理前原页（第",
							D,
							"页）"
						]
					}), k ? /* @__PURE__ */ g("img", {
						src: k,
						alt: "处理前原页预览",
						style: {
							maxWidth: "100%",
							maxHeight: 250,
							borderRadius: 4,
							boxShadow: "var(--page-shadow)"
						}
					}) : /* @__PURE__ */ g("span", {
						style: {
							fontSize: 12,
							color: "var(--text-muted)"
						},
						children: N ? "正在加载原页预览…" : "等待预览"
					})]
				}), /* @__PURE__ */ _("div", {
					style: {
						border: "1px solid var(--accent)",
						borderRadius: 10,
						backgroundColor: "var(--bg-desk)",
						padding: 10,
						display: "flex",
						flexDirection: "column",
						alignItems: "center",
						gap: 6,
						minHeight: 240,
						justifyContent: "center"
					},
					children: [/* @__PURE__ */ g("span", {
						style: {
							fontSize: 11.5,
							fontWeight: 600,
							color: "var(--accent)"
						},
						children: d === "dehandwrite" ? "去手写处理后效果" : "去拍屏摩尔纹后效果"
					}), j ? /* @__PURE__ */ g("img", {
						src: j,
						alt: "处理后效果预览",
						style: {
							maxWidth: "100%",
							maxHeight: 250,
							borderRadius: 4,
							boxShadow: "var(--page-shadow)"
						}
					}) : /* @__PURE__ */ g("span", {
						style: {
							fontSize: 12,
							color: "var(--text-muted)"
						},
						children: N ? "正在计算清洗效果…" : "等待预览"
					})]
				})]
			}),
			d === "dehandwrite" ? /* @__PURE__ */ _("div", {
				className: "tool-field",
				children: [/* @__PURE__ */ g("span", { children: "识别清除目标" }), /* @__PURE__ */ g("div", {
					style: {
						display: "grid",
						gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
						gap: 8
					},
					children: b.map((e) => /* @__PURE__ */ _("button", {
						type: "button",
						className: `tool-option-card${p === e.id ? " is-selected" : ""}`,
						style: {
							padding: "8px 10px",
							textAlign: "left",
							cursor: "pointer"
						},
						onClick: () => h(e.id),
						children: [/* @__PURE__ */ g("div", {
							style: {
								fontSize: 12.5,
								fontWeight: 600
							},
							children: e.label
						}), /* @__PURE__ */ g("div", {
							style: {
								fontSize: 11,
								color: "var(--text-muted)",
								marginTop: 3,
								lineHeight: 1.45
							},
							children: e.desc
						})]
					}, e.id))
				})]
			}) : null,
			/* @__PURE__ */ _("div", {
				className: "tool-form-row",
				children: [/* @__PURE__ */ _("label", {
					className: "tool-field",
					children: [/* @__PURE__ */ _("span", { children: [
						d === "dehandwrite" ? "手写清除强度" : "摩尔纹滤除强度",
						" ",
						Math.round(v * 100),
						"%"
					] }), /* @__PURE__ */ g("input", {
						type: "range",
						min: .2,
						max: 1,
						step: .05,
						value: v,
						onChange: (e) => y(Number(e.target.value))
					})]
				}), /* @__PURE__ */ _("label", {
					className: "tool-field",
					style: { maxWidth: 210 },
					children: [/* @__PURE__ */ g("span", { children: "输出渲染清晰度" }), /* @__PURE__ */ _("select", {
						className: "tool-input",
						value: x,
						onChange: (e) => S(Number(e.target.value)),
						children: [
							/* @__PURE__ */ g("option", {
								value: 150,
								children: "150 DPI（处理较快）"
							}),
							/* @__PURE__ */ g("option", {
								value: 200,
								children: "200 DPI（推荐均衡）"
							}),
							/* @__PURE__ */ g("option", {
								value: 260,
								children: "260 DPI（高清打印）"
							})
						]
					})]
				})]
			}),
			/* @__PURE__ */ _("div", {
				className: "tool-field",
				children: [/* @__PURE__ */ g("span", { children: "应用页面范围" }), /* @__PURE__ */ _("div", {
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
								className: `tool-seg-btn${C === "current" ? " is-active" : ""}`,
								onClick: () => w("current"),
								children: [
									"仅当前第",
									o.currentPage,
									"页"
								]
							}),
							/* @__PURE__ */ g("button", {
								type: "button",
								className: `tool-seg-btn${C === "range" ? " is-active" : ""}`,
								onClick: () => w("range"),
								children: "指定页码范围"
							}),
							/* @__PURE__ */ _("button", {
								type: "button",
								className: `tool-seg-btn${C === "all" ? " is-active" : ""}`,
								onClick: () => w("all"),
								children: [
									"全书全部页面（共",
									o.pageCount,
									"页）"
								]
							})
						]
					}), C === "range" ? /* @__PURE__ */ g("input", {
						type: "text",
						className: "tool-input",
						style: { width: 148 },
						placeholder: "1-5, 8",
						value: T,
						onChange: (e) => E(e.target.value)
					}) : null]
				})]
			}),
			L ? /* @__PURE__ */ g("div", {
				className: "tool-error-banner",
				children: L
			}) : null,
			z ? /* @__PURE__ */ g("div", {
				className: "tool-success-banner",
				children: z
			}) : null,
			/* @__PURE__ */ _("div", {
				className: "tool-modal-actions",
				children: [
					/* @__PURE__ */ g("button", {
						type: "button",
						className: "hub-btn",
						onClick: r,
						children: "取消"
					}),
					/* @__PURE__ */ g("button", {
						type: "button",
						className: "hub-btn",
						disabled: F,
						onClick: () => void U("save-as"),
						children: "另存为PDF"
					}),
					/* @__PURE__ */ g("button", {
						type: "button",
						className: "hub-btn",
						disabled: F,
						onClick: () => void U("new-tab"),
						children: "在新标签页打开"
					}),
					/* @__PURE__ */ _("button", {
						type: "button",
						className: "hub-btn hub-btn-primary",
						disabled: F,
						onClick: () => void U("replace"),
						children: [/* @__PURE__ */ g(a, { size: 13 }), /* @__PURE__ */ g("span", { children: F ? "正在处理页面" : "应用到当前文档" })]
					})
				]
			})
		]
	});
}
function S({ ctx: e }) {
	let t = u((t) => e.slots.subscribe(t), () => e.slots.getActiveToolModalId());
	if (!u((t) => e.document.subscribe(t), () => e.document.getSnapshot()).isOpen) return null;
	let n = t === y;
	return /* @__PURE__ */ _("button", {
		type: "button",
		className: `toolbar-plugin-btn${n ? " is-active" : ""}`,
		title: "一键还原试卷讲义手写笔迹，并消除手机拍屏产生的彩色摩尔纹",
		onClick: () => e.slots.openToolModal(n ? null : y),
		children: [/* @__PURE__ */ g(r, { size: 15 }), /* @__PURE__ */ g("span", { children: "去手写去纹" })]
	});
}
var C = {
	name: v,
	inject: [
		"document",
		"slots",
		"host"
	],
	apply(e) {
		e.slots.registerToolbarItem(e, {
			id: `${v}.btn`,
			pluginId: v,
			order: 83,
			placement: "ribbon",
			label: "去手写去纹",
			render: () => /* @__PURE__ */ g(S, { ctx: e })
		}), e.slots.registerToolModal(e, {
			id: y,
			pluginId: v,
			order: 83,
			title: "去手写字与去拍屏摩尔纹",
			summary: "清除试卷讲义中的红蓝彩色及浅灰手写笔迹，或消除翻拍屏幕产生的摩尔纹，支持前后对比预览与撤销",
			requiresOpenDocument: !0,
			icon: /* @__PURE__ */ g(r, { size: 16 }),
			render: (t) => /* @__PURE__ */ g(x, {
				ctx: e,
				onClose: t
			})
		}), e.slots.registerContextMenuItem?.(e, {
			id: `${v}.menu.open`,
			pluginId: v,
			group: "plugin",
			order: 33,
			scopes: ["page", "thumbnail"],
			label: "去手写字与去拍屏摩尔纹",
			onSelect: (t) => {
				e.document.goToPage(t.pageNumber), e.slots.openToolModal(y);
			}
		});
	}
}, w = C, T = {
	id: "ext.dehandwrite-moire",
	name: "去手写字与去拍屏摩尔纹",
	version: "1.0.0",
	author: "官方扩展",
	category: "ilovepdf",
	defaultEnabled: !1,
	canDisable: !0,
	summary: "清除试卷讲义中的红蓝彩色及浅灰铅笔手写笔迹，或滤除手机翻拍屏幕产生的摩尔纹，提供前后对比预览并支持撤销。",
	capabilities: [
		"蓝红笔迹、全彩手写与铅笔浅痕三种清除模式",
		"拍屏摩尔纹滤除与清晰度强度滑块微调",
		"弹窗左右前后对比预览并支持单页、范围或全书应用"
	],
	inject: [
		"document",
		"slots",
		"host"
	],
	requirements: ["需要本机 Python 3.10+"],
	requiredDeps: ["python-pdf"],
	source: "marketplace",
	plugin: C
};
export { T as default, T as manifest, w as plugin };
