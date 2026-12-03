// @batpdf-manifest {"id":"ext.pdf-crop-margins","name":"智能裁切白边","version":"1.0.0","author":"官方扩展","category":"ilovepdf","summary":"扫描非白像素正文边缘并自动跳过孤立边角页码，提供红线预览，一键裁去多余白边放大阅读面积。","capabilities":["红线预览白边裁剪边界与省空间比例","支持全书统一、单页或指定页码裁切","支持Cmd/Ctrl+Z即时撤销或另存副本"],"inject":["document","slots","host"],"requirements":["需要本机 Python 3.10+"],"requiredDeps":["python-pdf"],"originNote":"该插件的白边边缘检测与孤立页码剔除逻辑参考开源项目 pdfCropMargins 实现。","originUrl":"https://github.com/abarker/pdfCropMargins"}
var e = globalThis.__BATPDF_SDK__.lucideReact.Crop, t = globalThis.__BATPDF_SDK__.React, n = t.useEffect, r = t.useState, i = t.useSyncExternalStore;
// src/kernel/utils/platform.ts
function a(e) {
	if (typeof e == "string" && e.trim()) return e.trim();
	if (typeof window < "u" && window.batpdfHost?.platform) return window.batpdfHost.platform;
	if (typeof navigator < "u") {
		let e = navigator.platform || navigator.userAgent || "";
		if (e) return e;
	}
	return typeof process < "u" && typeof process.platform == "string" ? process.platform : "linux";
}
function o(e) {
	let t = a(e);
	return /darwin|mac/i.test(t) ? "platform-darwin" : /win/i.test(t) ? "platform-win32" : "platform-linux";
}
function s(e) {
	return o(e) === "platform-darwin";
}
function c(e, t) {
	return e ? s(t) ? e : e.replaceAll("⌘", "Ctrl+").replaceAll("⌃", "Ctrl+").replaceAll("⌥", "Alt+").replaceAll("⇧", "Shift+").replaceAll("⌫", "Del").replace(/\b(?:Command|Cmd)\+/g, "Ctrl+").replace(/\+\+/g, "+") : "";
}
// \0batpdf-sdk:react/jsx-runtime
var l = globalThis.__BATPDF_SDK__.jsxRuntime, u = l.jsx, d = l.jsxs, f = "ext.pdf-crop-margins.modal";
function p(e, t) {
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
function m({ ctx: t }) {
	let n = i((e) => t.slots.subscribe(e), () => t.slots.getActiveToolModalId()), r = i((e) => t.document.subscribe(e), () => t.document.getSnapshot()), a = n === f;
	return r.isOpen ? /* @__PURE__ */ d("button", {
		type: "button",
		className: `toolbar-plugin-btn${a ? " is-active" : ""}`,
		title: "自动检测页面有效内容边界并裁切多余白边",
		onClick: () => t.slots.openToolModal(a ? null : f),
		children: [/* @__PURE__ */ u(e, { size: 15 }), /* @__PURE__ */ u("span", { children: "切白边" })]
	}) : null;
}
function h({ ctx: e, onClose: t }) {
	let a = i((t) => e.document.subscribe(t), () => e.document.getSnapshot()), [o, s] = r(14), [l, f] = r("uniform"), [m, h] = r(!0), [g, _] = r("all"), [v, y] = r("1-3"), [b, x] = r(null), [S, C] = r(!1), [w, T] = r(!1), [E, D] = r(null), O = async () => {
		let t = e.document.getRawBytes();
		if (t) {
			C(!0), D(null);
			try {
				let n = await e.host.runPythonPdfTool({
					action: "preview-crop",
					inputBytes: t,
					options: {
						pageNumber: a.currentPage,
						paddingPt: o,
						mode: l,
						ignorePageNumbers: m
					}
				});
				if (!n.ok) {
					D(n.error || "预览白边分析失败");
					return;
				}
				x(n.data);
			} catch (e) {
				D(e instanceof Error ? e.message : "预览白边分析失败");
			} finally {
				C(!1);
			}
		}
	};
	n(() => {
		let e = window.setTimeout(() => {
			O();
		}, 260);
		return () => window.clearTimeout(e);
	}, [
		a.fingerprint,
		a.currentPage,
		o,
		l,
		m
	]);
	let k = async (n) => {
		let r = n ? null : e.document.acquireHandle?.(), i = r ? e.document.getRawBytesFor?.(r) ?? e.document.getRawBytes() : e.document.getRawBytes();
		if (!i) return;
		let s;
		if (g === "current") s = [a.currentPage];
		else if (g === "range" && (s = p(v, a.pageCount), s.length === 0)) {
			D("请输入有效页码范围（如1-5或2, 4）");
			return;
		}
		T(!0), D(null);
		try {
			let c = await e.host.runPythonPdfTool({
				action: "crop-margins",
				inputBytes: i,
				options: {
					paddingPt: o,
					mode: l,
					ignorePageNumbers: m,
					pageNumbers: s
				}
			});
			if (!c.ok || !c.outputBytes) {
				D(c.error || "白边裁切失败");
				return;
			}
			if (n) {
				let t = a.fileName.replace(/\.pdf$/i, "") || "document";
				await e.host.savePdfBytes(`${t}_cropped.pdf`, c.outputBytes);
			} else e.document.commitToHandle && r ? await e.document.commitToHandle(r, c.outputBytes, void 0, { label: "切白边" }) : await e.document.replaceDocumentBytes(c.outputBytes), t();
		} catch (e) {
			D(e instanceof Error ? e.message : "白边裁切失败");
		} finally {
			T(!1);
		}
	};
	return /* @__PURE__ */ d("div", {
		className: "tool-modal-stack",
		children: [
			/* @__PURE__ */ d("div", {
				className: "tool-form-row",
				children: [
					/* @__PURE__ */ d("div", {
						className: "tool-field",
						children: [/* @__PURE__ */ u("span", { children: "裁切模式" }), /* @__PURE__ */ d("div", {
							className: "tool-seg-group",
							children: [/* @__PURE__ */ u("button", {
								type: "button",
								className: `tool-seg-btn${l === "uniform" ? " is-active" : ""}`,
								onClick: () => f("uniform"),
								children: "全书统一边距（推荐）"
							}), /* @__PURE__ */ u("button", {
								type: "button",
								className: `tool-seg-btn${l === "per-page" ? " is-active" : ""}`,
								onClick: () => f("per-page"),
								children: "逐页自适应紧凑裁切"
							})]
						})]
					}),
					/* @__PURE__ */ d("label", {
						className: "tool-field",
						style: { maxWidth: 160 },
						children: [/* @__PURE__ */ d("span", { children: [
							"保留安全留白",
							o,
							"pt"
						] }), /* @__PURE__ */ u("input", {
							type: "range",
							min: 0,
							max: 48,
							step: 2,
							value: o,
							onChange: (e) => s(Number(e.target.value))
						})]
					}),
					/* @__PURE__ */ d("label", {
						className: "tool-checkbox-row",
						style: {
							alignSelf: "flex-end",
							paddingBottom: 6
						},
						children: [/* @__PURE__ */ u("input", {
							type: "checkbox",
							checked: m,
							onChange: (e) => h(e.target.checked)
						}), /* @__PURE__ */ u("span", { children: "自动跳过孤立边角页码" })]
					}),
					/* @__PURE__ */ u("button", {
						type: "button",
						className: "hub-btn",
						style: { alignSelf: "flex-end" },
						disabled: S,
						onClick: () => void O(),
						children: S ? "分析中" : "刷新第" + a.currentPage + "页预览"
					})
				]
			}),
			/* @__PURE__ */ d("div", {
				className: "tool-form-row",
				children: [/* @__PURE__ */ d("div", {
					className: "tool-field",
					children: [/* @__PURE__ */ u("span", { children: "应用页面范围" }), /* @__PURE__ */ d("div", {
						className: "tool-seg-group",
						children: [
							/* @__PURE__ */ u("button", {
								type: "button",
								className: `tool-seg-btn${g === "all" ? " is-active" : ""}`,
								onClick: () => _("all"),
								children: "全部页面"
							}),
							/* @__PURE__ */ d("button", {
								type: "button",
								className: `tool-seg-btn${g === "current" ? " is-active" : ""}`,
								onClick: () => _("current"),
								children: [
									"仅第",
									a.currentPage,
									"页"
								]
							}),
							/* @__PURE__ */ u("button", {
								type: "button",
								className: `tool-seg-btn${g === "range" ? " is-active" : ""}`,
								onClick: () => _("range"),
								children: "指定页码"
							})
						]
					})]
				}), g === "range" ? /* @__PURE__ */ d("label", {
					className: "tool-field",
					style: { maxWidth: 200 },
					children: [/* @__PURE__ */ d("span", { children: [
						"页码范围（共",
						a.pageCount,
						"页）"
					] }), /* @__PURE__ */ u("input", {
						className: "tool-input",
						value: v,
						placeholder: "1-5, 8",
						onChange: (e) => y(e.target.value)
					})]
				}) : null]
			}),
			b ? /* @__PURE__ */ d("div", {
				style: {
					display: "flex",
					gap: 16,
					alignItems: "center",
					justifyContent: "center",
					background: "var(--bg-desk)",
					borderRadius: 10,
					padding: 14
				},
				children: [/* @__PURE__ */ d("div", {
					style: {
						position: "relative",
						display: "inline-block",
						maxHeight: 340,
						borderRadius: 6,
						overflow: "hidden",
						boxShadow: "var(--page-shadow)"
					},
					children: [/* @__PURE__ */ u("img", {
						src: b.previewPngDataUrl,
						alt: "裁切预览",
						style: {
							display: "block",
							maxHeight: 330,
							width: "auto"
						}
					}), /* @__PURE__ */ u("div", { style: {
						position: "absolute",
						left: `${b.cropNorm.x * 100}%`,
						top: `${b.cropNorm.y * 100}%`,
						width: `${b.cropNorm.width * 100}%`,
						height: `${b.cropNorm.height * 100}%`,
						border: "2px dashed #dc2626",
						background: "rgba(220, 38, 38, 0.06)",
						boxSizing: "border-box",
						pointerEvents: "none"
					} })]
				}), /* @__PURE__ */ d("div", {
					style: {
						fontSize: 12.5,
						color: "var(--text-secondary)",
						maxWidth: 210
					},
					children: [
						/* @__PURE__ */ u("p", {
							style: { margin: "0 0 8px" },
							children: "红色虚线框内为保留后的阅读区域，空白区域将被安全裁剪，正文文字与矢量图形零损。"
						}),
						/* @__PURE__ */ d("p", {
							style: {
								margin: 0,
								fontWeight: 600,
								color: "var(--text-primary)"
							},
							children: [
								"预计缩减版面面积约",
								b.savedPercent,
								"%"
							]
						}),
						/* @__PURE__ */ d("p", {
							style: {
								margin: "6px 0 0",
								fontSize: 11.5,
								color: "var(--text-muted)"
							},
							children: [
								"应用到当前文档后，随时可通过",
								c("Command+Z", e.host.platform),
								"撤销恢复原始尺寸。"
							]
						})
					]
				})]
			}) : null,
			E ? /* @__PURE__ */ u("div", {
				className: "tool-error-banner",
				children: E
			}) : null,
			/* @__PURE__ */ d("div", {
				className: "tool-modal-actions",
				children: [
					/* @__PURE__ */ u("button", {
						type: "button",
						className: "hub-btn",
						onClick: t,
						children: "取消"
					}),
					/* @__PURE__ */ u("button", {
						type: "button",
						className: "hub-btn",
						disabled: w,
						onClick: () => void k(!0),
						children: "另存为裁剪版PDF"
					}),
					/* @__PURE__ */ u("button", {
						type: "button",
						className: "hub-btn hub-btn-primary",
						disabled: w,
						onClick: () => void k(!1),
						children: w ? "正在裁剪页面" : "应用到当前文档"
					})
				]
			})
		]
	});
}
var g = {
	name: "ext.pdf-crop-margins",
	inject: [
		"document",
		"slots",
		"host"
	],
	apply(t) {
		t.slots.registerToolbarItem(t, {
			id: "ext.pdf-crop-margins.btn",
			pluginId: "ext.pdf-crop-margins",
			order: 62,
			label: "切白边",
			placement: "ribbon",
			render: () => /* @__PURE__ */ u(m, { ctx: t })
		}), t.slots.registerToolModal(t, {
			id: f,
			pluginId: "ext.pdf-crop-margins",
			order: 62,
			title: "智能切白边",
			summary: "自动检测PDF正文边缘并裁掉多余白边，放大文档与电子书屏幕可读面积",
			requiresOpenDocument: !0,
			icon: /* @__PURE__ */ u(e, { size: 16 }),
			render: (e) => /* @__PURE__ */ u(h, {
				ctx: t,
				onClose: e
			})
		}), t.slots.registerContextMenuItem?.(t, {
			id: "ext.pdf-crop-margins.menu.crop",
			pluginId: "ext.pdf-crop-margins",
			group: "plugin",
			order: 20,
			scopes: ["thumbnail", "page"],
			label: "智能裁切白边",
			onSelect: (e) => {
				t.document.goToPage(e.pageNumber), t.slots.openToolModal(f);
			}
		});
	}
}, _ = g, v = {
	id: "ext.pdf-crop-margins",
	name: "智能裁切白边",
	version: "1.0.0",
	author: "官方扩展",
	category: "ilovepdf",
	defaultEnabled: !1,
	canDisable: !0,
	summary: "扫描非白像素正文边缘并自动跳过孤立边角页码，提供红线预览，一键裁去多余白边放大阅读面积。",
	capabilities: [
		"红线预览白边裁剪边界与省空间比例",
		"支持全书统一、单页或指定页码裁切",
		"支持Cmd/Ctrl+Z即时撤销或另存副本"
	],
	inject: [
		"document",
		"slots",
		"host"
	],
	requirements: ["需要本机 Python 3.10+"],
	requiredDeps: ["python-pdf"],
	originNote: "该插件的白边边缘检测与孤立页码剔除逻辑参考开源项目 pdfCropMargins 实现。",
	originUrl: "https://github.com/abarker/pdfCropMargins",
	source: "marketplace",
	plugin: g
};
export { v as default, v as manifest, _ as plugin };
