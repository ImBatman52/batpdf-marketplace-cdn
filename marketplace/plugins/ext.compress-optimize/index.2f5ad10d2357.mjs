// @batpdf-manifest {"id":"ext.compress-optimize","name":"体积压缩优化","version":"1.0.0","author":"官方扩展","category":"ilovepdf","summary":"调用本地Ghostscript按三档质量压缩PDF，支持黑白灰度转换、清理冗余元数据与压缩率对比。","capabilities":["三档压缩与黑白灰度转换","冗余元数据清理与对象流压缩","体积对比条与直接应用导出"],"inject":["document","slots","host"],"requirements":["需要本机 Ghostscript"],"requiredDeps":["ghostscript"]}
// \0batpdf-sdk:lucide-react
var e = globalThis.__BATPDF_SDK__.lucideReact, t = e.FolderOpen, n = e.Minimize2, r = globalThis.__BATPDF_SDK__.pdfLib.PDFDocument, i = globalThis.__BATPDF_SDK__.React, a = i.useState, o = i.useSyncExternalStore, s = globalThis.__BATPDF_SDK__.jsxRuntime, c = s.Fragment, l = s.jsx, u = s.jsxs, d = "ext.compress-optimize.modal", f = [
	{
		value: "printer",
		label: "轻度印刷级",
		desc: "保留较高图像清晰度，适合打印输出与长期归档"
	},
	{
		value: "ebook",
		label: "均衡电子书级",
		desc: "平衡文件体积与屏幕显示效果，适合日常传阅"
	},
	{
		value: "screen",
		label: "高倍瘦身级",
		desc: "显著减小图像分辨率与体积，适合快速分享发送"
	}
];
function p(e) {
	return e < 1024 ? `${e}B` : e < 1048576 ? `${(e / 1024).toFixed(1)}KB` : `${(e / 1048576).toFixed(2)}MB`;
}
function m({ ctx: e }) {
	let t = o((t) => e.slots.subscribe(t), () => e.slots.getActiveToolModalId()) === d;
	return /* @__PURE__ */ u("button", {
		type: "button",
		className: `toolbar-plugin-btn${t ? " is-active" : ""}`,
		title: "压缩PDF文件体积",
		onClick: () => e.slots.openToolModal(t ? null : d),
		children: [/* @__PURE__ */ l(n, { size: 15 }), /* @__PURE__ */ l("span", { children: "压缩" })]
	});
}
function h({ ctx: e, onClose: n }) {
	let i = o((t) => e.document.subscribe(t), () => e.document.getSnapshot()), [s, d] = a(i.isOpen ? "current" : "picked"), [m, h] = a(null), [g, _] = a("ebook"), [v, y] = a(!1), [b, x] = a(!1), [S, C] = a(!1), [w, T] = a(null), [E, D] = a(null), [O, k] = a(null), A = async () => {
		T(null), D(null);
		let t = (await e.host.pickMultipleFiles({
			accept: ".pdf,application/pdf",
			extensions: ["pdf"],
			title: "选择要压缩的PDF文件"
		}))[0];
		t && (d("picked"), h({
			name: t.name,
			bytes: t.bytes
		}));
	}, j = (() => {
		if (s === "current" && i.isOpen) {
			let t = e.document.getRawBytes();
			if (t) return {
				name: i.fileName || "当前文档.pdf",
				bytes: t
			};
		}
		return m;
	})(), M = async () => {
		T(null), D(null);
		let t = s === "current" && i.isOpen ? e.document.acquireHandle?.() : null, n = t ? e.document.getRawBytesFor?.(t) ?? e.document.getRawBytes() : j?.bytes ?? null;
		if (!n || !j) T("请先打开一份PDF文档或选择本地文件");
		else {
			k(t ?? null), C(!0);
			try {
				let t = await e.host.runNativePdfTool({
					action: "compress",
					inputBytes: n,
					options: {
						quality: g,
						grayscale: v
					}
				});
				if (!t.ok || !t.outputBytes) {
					T(t.error || "压缩失败，请确认本机已安装Ghostscript");
					return;
				}
				let i = t.outputBytes;
				if (b) {
					let e = await r.load(i);
					e.setTitle(""), e.setAuthor(""), e.setSubject(""), e.setKeywords([]), e.setCreator(""), e.setProducer(""), i = await e.save({ useObjectStreams: !0 });
				}
				D({
					fileName: j.name,
					beforeBytes: n.byteLength,
					afterBytes: i.byteLength,
					outputBytes: i
				});
			} catch (e) {
				T(e instanceof Error ? e.message : "压缩过程出现异常");
			} finally {
				C(!1);
			}
		}
	}, N = !E || E.beforeBytes <= 0 ? 0 : Math.round((E.beforeBytes - E.afterBytes) / E.beforeBytes * 100), P = !E || E.beforeBytes <= 0 ? 100 : Math.max(4, Math.min(100, Math.round(E.afterBytes / E.beforeBytes * 100))), F = E ? `${E.fileName.replace(/\.pdf$/i, "") || "文档"}_已压缩.pdf` : "已压缩文档.pdf";
	return /* @__PURE__ */ u("div", {
		style: {
			display: "flex",
			flexDirection: "column",
			gap: 14
		},
		children: [
			/* @__PURE__ */ u("div", {
				style: {
					display: "flex",
					flexWrap: "wrap",
					gap: 8,
					alignItems: "center"
				},
				children: [i.isOpen ? /* @__PURE__ */ l("button", {
					type: "button",
					className: "btn-secondary-sm",
					style: s === "current" ? {
						borderColor: "var(--accent)",
						backgroundColor: "var(--accent-tint)",
						color: "var(--accent)"
					} : void 0,
					onClick: () => {
						d("current"), D(null), T(null);
					},
					children: "使用当前文档"
				}) : null, /* @__PURE__ */ u("button", {
					type: "button",
					className: "btn-secondary-sm",
					style: s === "picked" && m ? {
						borderColor: "var(--accent)",
						backgroundColor: "var(--accent-tint)",
						color: "var(--accent)"
					} : void 0,
					onClick: () => void A(),
					children: [/* @__PURE__ */ l(t, { size: 14 }), /* @__PURE__ */ l("span", { children: "选择本地PDF" })]
				})]
			}),
			j ? /* @__PURE__ */ u("div", {
				className: "ai-test-banner tabular-nums",
				style: {
					backgroundColor: "var(--bg-chrome)",
					color: "var(--text-secondary)"
				},
				children: [
					"待压缩文件",
					j.name,
					"，原始体积",
					p(j.bytes.byteLength)
				]
			}) : /* @__PURE__ */ l("div", {
				className: "form-hint",
				children: "请先打开文档或选择一份本地PDF文件。"
			}),
			/* @__PURE__ */ u("div", {
				className: "form-field",
				children: [/* @__PURE__ */ l("span", {
					className: "form-label",
					children: "选择压缩档位"
				}), /* @__PURE__ */ l("div", {
					style: {
						display: "flex",
						flexDirection: "column",
						gap: 8
					},
					children: f.map((e) => {
						let t = g === e.value;
						return /* @__PURE__ */ u("button", {
							type: "button",
							onClick: () => _(e.value),
							style: {
								textAlign: "left",
								padding: "10px 12px",
								borderRadius: 8,
								border: `1px solid ${t ? "var(--accent)" : "var(--border-subtle)"}`,
								backgroundColor: t ? "var(--accent-tint)" : "var(--bg-chrome)",
								cursor: "pointer",
								display: "flex",
								flexDirection: "column",
								gap: 2
							},
							children: [/* @__PURE__ */ u("span", {
								style: {
									fontSize: "var(--text-sm)",
									fontWeight: 600,
									color: t ? "var(--accent)" : "var(--text-primary)"
								},
								children: [
									e.label,
									" (",
									e.value,
									")"
								]
							}), /* @__PURE__ */ l("span", {
								className: "form-hint",
								children: e.desc
							})]
						}, e.value);
					})
				})]
			}),
			/* @__PURE__ */ u("div", {
				style: {
					display: "flex",
					flexDirection: "column",
					gap: 8
				},
				children: [/* @__PURE__ */ u("label", {
					className: "checkbox-row",
					children: [/* @__PURE__ */ l("input", {
						type: "checkbox",
						checked: v,
						onChange: (e) => y(e.target.checked)
					}), /* @__PURE__ */ l("span", { children: "转为黑白灰度（进一步缩减彩色扫描件体积）" })]
				}), /* @__PURE__ */ u("label", {
					className: "checkbox-row",
					children: [/* @__PURE__ */ l("input", {
						type: "checkbox",
						checked: b,
						onChange: (e) => x(e.target.checked)
					}), /* @__PURE__ */ l("span", { children: "清理文档冗余元数据（移除标题、作者与生成工具信息并压缩对象流）" })]
				})]
			}),
			w ? /* @__PURE__ */ l("div", {
				className: "ai-test-banner is-err",
				children: w
			}) : null,
			E ? /* @__PURE__ */ u("div", {
				style: {
					padding: "12px 14px",
					borderRadius: 8,
					border: "1px solid var(--border-subtle)",
					backgroundColor: "var(--bg-chrome)",
					display: "flex",
					flexDirection: "column",
					gap: 10
				},
				children: [/* @__PURE__ */ u("div", {
					className: "tabular-nums",
					style: {
						display: "flex",
						alignItems: "center",
						justifyContent: "space-between",
						fontSize: "var(--text-sm)",
						fontWeight: 600,
						color: N >= 0 ? "var(--success)" : "var(--text-primary)"
					},
					children: [/* @__PURE__ */ u("span", { children: [
						"体积由",
						p(E.beforeBytes),
						"降至",
						p(E.afterBytes)
					] }), /* @__PURE__ */ l("span", { children: N >= 0 ? `缩减${N}%` : `增加${Math.abs(N)}%` })]
				}), /* @__PURE__ */ u("div", {
					style: {
						display: "flex",
						flexDirection: "column",
						gap: 6
					},
					children: [/* @__PURE__ */ u("div", {
						style: {
							display: "flex",
							alignItems: "center",
							gap: 8
						},
						children: [
							/* @__PURE__ */ l("span", {
								className: "form-hint",
								style: {
									width: 44,
									flexShrink: 0
								},
								children: "压缩前"
							}),
							/* @__PURE__ */ l("div", {
								style: {
									flex: 1,
									height: 8,
									borderRadius: 999,
									backgroundColor: "var(--border-subtle)",
									overflow: "hidden"
								},
								children: /* @__PURE__ */ l("div", { style: {
									width: "100%",
									height: "100%",
									backgroundColor: "var(--text-muted)",
									opacity: .45
								} })
							}),
							/* @__PURE__ */ l("span", {
								className: "form-hint tabular-nums",
								style: {
									width: 64,
									textAlign: "right"
								},
								children: p(E.beforeBytes)
							})
						]
					}), /* @__PURE__ */ u("div", {
						style: {
							display: "flex",
							alignItems: "center",
							gap: 8
						},
						children: [
							/* @__PURE__ */ l("span", {
								className: "form-hint",
								style: {
									width: 44,
									flexShrink: 0
								},
								children: "压缩后"
							}),
							/* @__PURE__ */ l("div", {
								style: {
									flex: 1,
									height: 8,
									borderRadius: 999,
									backgroundColor: "var(--border-subtle)",
									overflow: "hidden"
								},
								children: /* @__PURE__ */ l("div", { style: {
									width: `${P}%`,
									height: "100%",
									borderRadius: 999,
									backgroundColor: N > 0 ? "var(--success)" : "var(--accent)",
									transition: "width 240ms var(--ease-out)"
								} })
							}),
							/* @__PURE__ */ l("span", {
								className: "form-hint tabular-nums",
								style: {
									width: 64,
									textAlign: "right"
								},
								children: p(E.afterBytes)
							})
						]
					})]
				})]
			}) : null,
			/* @__PURE__ */ u("div", {
				style: {
					display: "flex",
					justifyContent: "flex-end",
					gap: 8,
					flexWrap: "wrap"
				},
				children: [E ? /* @__PURE__ */ u(c, { children: [s === "current" && i.isOpen ? /* @__PURE__ */ l("button", {
					type: "button",
					className: "btn-secondary-sm",
					onClick: async () => {
						e.document.commitToHandle && O ? await e.document.commitToHandle(O, E.outputBytes, void 0, { label: "PDF体积压缩" }) : await e.document.replaceDocumentBytes(E.outputBytes), n();
					},
					children: "替换当前文档"
				}) : /* @__PURE__ */ l("button", {
					type: "button",
					className: "btn-secondary-sm",
					onClick: async () => {
						await e.document.openFromBytes(E.outputBytes, F, null), n();
					},
					children: "打开查看"
				}), /* @__PURE__ */ l("button", {
					type: "button",
					className: "btn-secondary-sm",
					onClick: () => void e.host.saveBinaryFile(F, E.outputBytes, [{
						name: "PDF文件",
						extensions: ["pdf"]
					}]),
					children: "另存压缩版"
				})] }) : null, /* @__PURE__ */ l("button", {
					type: "button",
					className: "btn-primary",
					disabled: S || !j,
					onClick: () => void M(),
					children: S ? "正在压缩" : E ? "重新压缩" : "开始压缩"
				})]
			})
		]
	});
}
var g = {
	name: "ext.compress-optimize",
	inject: [
		"document",
		"slots",
		"host"
	],
	apply(e) {
		e.slots.registerToolModal(e, {
			id: d,
			pluginId: "ext.compress-optimize",
			order: 20,
			title: "PDF压缩优化",
			summary: "按印刷、电子书与瘦身档位减小体积并支持灰度转换",
			requiresOpenDocument: !1,
			icon: /* @__PURE__ */ l(n, { size: 16 }),
			render: (t) => /* @__PURE__ */ l(h, {
				ctx: e,
				onClose: t
			})
		}), e.slots.registerToolbarItem(e, {
			id: "ext.compress-optimize.toolbar",
			pluginId: "ext.compress-optimize",
			order: 42,
			label: "压缩",
			render: () => /* @__PURE__ */ l(m, { ctx: e })
		});
	}
}, _ = g, v = {
	id: "ext.compress-optimize",
	name: "体积压缩优化",
	version: "1.0.0",
	author: "官方扩展",
	category: "ilovepdf",
	defaultEnabled: !1,
	canDisable: !0,
	summary: "调用本地Ghostscript按三档质量压缩PDF，支持黑白灰度转换、清理冗余元数据与压缩率对比。",
	capabilities: [
		"三档压缩与黑白灰度转换",
		"冗余元数据清理与对象流压缩",
		"体积对比条与直接应用导出"
	],
	inject: [
		"document",
		"slots",
		"host"
	],
	requirements: ["需要本机 Ghostscript"],
	requiredDeps: ["ghostscript"],
	source: "marketplace",
	plugin: g
};
export { v as default, v as manifest, _ as plugin };
