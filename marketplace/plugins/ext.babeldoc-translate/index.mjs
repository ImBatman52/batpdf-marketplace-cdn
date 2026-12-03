// @batpdf-manifest {"id":"ext.babeldoc-translate","name":"双语对照译排","version":"1.0.0","author":"官方扩展","category":"updf-ai","summary":"翻译PDF文档时保留原始多栏排版、公式与图表位置，支持左右并排、逐页交替与纯译文PDF一键生成。","capabilities":["保留公式表格与多栏版面结构","并排、交替与纯译文三种输出版式","内置推理内容清洗与多协议兼容"],"inject":["document","slots","host","ai"],"requirements":["需要配置本程序基座AI","需要本机 uv 引擎","需要本机 Python 3.10+"],"requiredDeps":["base-ai","uv","python-pdf"],"originNote":"该插件基于开源项目 funstory-ai/BabelDOC 接入版面解析与双语重排引擎，并搭配内置本地版面对照回退管线。","originUrl":"https://github.com/funstory-ai/BabelDOC"}
// \0batpdf-sdk:lucide-react
var e = globalThis.__BATPDF_SDK__.lucideReact, t = e.Languages, n = e.Settings2, r = e.Sparkles, i = e.Square, a = globalThis.__BATPDF_SDK__.React, o = a.useEffect, s = a.useState, c = a.useSyncExternalStore, l = globalThis.__BATPDF_SDK__.jsxRuntime, u = l.jsx, d = l.jsxs;
// src/plugins/updf-ai/aiSharedUi.tsx
function f({ ctx: e, role: t, selectedProfileId: r, onSelectProfileId: i }) {
	let a = c((t) => e.ai.subscribe(t), () => e.ai.getSnapshot());
	if (a.profiles.length === 0) return null;
	let o = e.ai.resolveProfile(t, r || void 0);
	return /* @__PURE__ */ d("div", {
		"data-ai-model-bar": "true",
		style: {
			display: "flex",
			alignItems: "center",
			gap: 6,
			flexShrink: 0
		},
		children: [/* @__PURE__ */ d("select", {
			className: "ai-select",
			"aria-label": "当前使用模型",
			style: {
				height: 27,
				flex: 1,
				minWidth: 0,
				fontSize: "12px",
				padding: "0 6px"
			},
			value: r,
			onChange: (e) => i(e.target.value),
			children: [/* @__PURE__ */ u("option", {
				value: "",
				children: o ? `默认路由 (${o.model})` : "默认路由"
			}), a.profiles.map((e) => /* @__PURE__ */ d("option", {
				value: e.id,
				children: [
					e.name,
					" (",
					e.model,
					")"
				]
			}, e.id))]
		}), /* @__PURE__ */ u("button", {
			type: "button",
			className: "icon-btn-sm",
			title: "配置或测速模型接口",
			"aria-label": "配置或测速模型接口",
			onClick: () => e.ai.openConfigPanel(),
			children: /* @__PURE__ */ u(n, { size: 13 })
		})]
	});
}
// src/plugins/updf-ai/babeldocPlugin.tsx
var p = "ext.babeldoc-translate.modal", m = [
	{
		code: "en",
		label: "英语 (English)"
	},
	{
		code: "ja",
		label: "日语"
	},
	{
		code: "ko",
		label: "韩语"
	},
	{
		code: "fr",
		label: "法语"
	},
	{
		code: "de",
		label: "德语"
	},
	{
		code: "es",
		label: "西班牙语"
	},
	{
		code: "zh",
		label: "中文"
	}
], h = [
	{
		code: "zh",
		label: "简体中文"
	},
	{
		code: "en",
		label: "英语 (English)"
	},
	{
		code: "ja",
		label: "日语"
	},
	{
		code: "zh-TW",
		label: "繁体中文"
	}
];
function g({ ctx: e }) {
	let n = c((t) => e.slots.subscribe(t), () => e.slots.getActiveToolModalId()), r = c((t) => e.document.subscribe(t), () => e.document.getSnapshot()), i = n === p;
	return r.isOpen ? /* @__PURE__ */ d("button", {
		type: "button",
		className: `toolbar-plugin-btn${i ? " is-active" : ""}`,
		title: "使用BabelDOC保留公式与图表排版生成双语对照PDF",
		onClick: () => e.slots.openToolModal(i ? null : p),
		children: [/* @__PURE__ */ u(t, { size: 15 }), /* @__PURE__ */ u("span", { children: "双语译排" })]
	}) : null;
}
function _({ ctx: e, onClose: t }) {
	let n = c((t) => e.document.subscribe(t), () => e.document.getSnapshot()), [a, l] = s(""), p = c((t) => e.ai.subscribe(t), () => e.ai.resolveProfile("translate", a || void 0)), [g, _] = s("en"), [v, y] = s("zh"), [b, x] = s("bilingual"), [S, C] = s("serif"), [w, T] = s(""), [E, D] = s(!1), [O, k] = s(!1), [A, j] = s(!1), [M, N] = s(null), [P, F] = s(null), [I, L] = s(null), [R, z] = s(null);
	o(() => {
		let t = e.host.subscribeBabelDocProgress((e) => {
			N(e);
		});
		return () => t();
	}, [e]);
	let B = async () => {
		await e.host.cancelBabelDocTranslate();
	}, V = async (t) => {
		let r = e.document.getRawBytes();
		if (!r) {
			F("当前文档尚未加载完成");
			return;
		}
		let i = p;
		if (i?.needsReauth) {
			F("当前大模型密钥需要重新授权，请先在模型配置中重新保存密钥");
			return;
		}
		let a = p && p.authMode !== "none" && p.protocol !== "ollama" && !/^https?:\/\/(127\.0\.0\.1|localhost)/i.test(p.baseUrl || "");
		if (!p || !p.baseUrl || a && !(p?.apiKey || i?.hasApiKey)) F("请先在模型配置中设置可用的大模型接口与密钥，再启动双语译排");
		else {
			j(!0), F(null), L(null), z(null), N({
				stage: "preparing",
				percent: 5,
				message: t === "force-builtin" ? "正在启动内置PyMuPDF双语对照排版引擎" : "准备启动BabelDOC版面解析与无思考翻译网关"
			});
			try {
				let i = {
					inputBytes: r,
					inputPath: n.filePath ?? void 0,
					fileName: n.fileName,
					langIn: g,
					langOut: v,
					pages: w.trim() || void 0,
					providerId: p.id,
					baseUrl: p.baseUrl.trim(),
					apiKey: p.apiKey || (p.authMode === "none" ? "ollama" : ""),
					model: p.model,
					protocol: p.protocol,
					authMode: p.authMode,
					customHeaders: p.customHeaders,
					disableThinking: !0,
					outputMode: b,
					fontFamily: S,
					ignoreCache: E,
					keepRichTextStyle: O,
					fallbackPolicy: t
				}, a = await e.host.runBabelDocTranslate(i);
				if (a.fallbackAvailable && t === "ask") {
					L({ reason: a.fallbackReason || a.error || "本机未检测到babeldoc命令行或原生执行失败，可改用内置PyMuPDF双语对照引擎继续排版" });
					return;
				}
				if (!a.ok || !a.outputBytes) {
					F(a.error || "双语翻译未能生成输出PDF");
					return;
				}
				let o = a.bilingualFileName || (b === "mono" ? `${n.fileName.replace(/\.pdf$/i, "")}.${v}.mono.pdf` : `${n.fileName.replace(/\.pdf$/i, "")}.${v}.dual.pdf`);
				z({
					engine: a.engine === "babeldoc" ? "BabelDOC原生版面保留引擎" : "内置PyMuPDF对照排版引擎",
					fileName: o,
					bytes: a.outputBytes
				}), await e.document.openFromBytes(a.outputBytes, o, null);
			} catch (e) {
				F(e instanceof Error ? e.message : "双语翻译执行失败");
			} finally {
				j(!1);
			}
		}
	}, H = () => V("ask");
	return /* @__PURE__ */ d("div", {
		className: "tool-modal-stack",
		children: [
			/* @__PURE__ */ d("div", {
				style: {
					display: "flex",
					flexDirection: "column",
					gap: 6,
					padding: "10px 12px",
					borderRadius: 8,
					background: "var(--bg-desk)",
					fontSize: 12.5
				},
				children: [/* @__PURE__ */ d("div", {
					style: {
						display: "flex",
						justifyContent: "space-between",
						alignItems: "center"
					},
					children: [/* @__PURE__ */ u("span", {
						style: { color: p ? "var(--text-secondary)" : "#b91c1c" },
						children: p ? "当前译排模型（自动隔离模型思考前缀并适配全协议）" : "尚未配置可用大模型接口"
					}), /* @__PURE__ */ u("button", {
						type: "button",
						className: "hub-btn",
						onClick: () => {
							t(), e.ai.openConfigPanel();
						},
						children: "模型设置"
					})]
				}), /* @__PURE__ */ u(f, {
					ctx: e,
					role: "translate",
					selectedProfileId: a,
					onSelectProfileId: l
				})]
			}),
			/* @__PURE__ */ d("div", {
				className: "tool-form-row",
				children: [
					/* @__PURE__ */ d("label", {
						className: "tool-field",
						children: [/* @__PURE__ */ u("span", { children: "原文语言" }), /* @__PURE__ */ u("select", {
							className: "tool-input",
							value: g,
							onChange: (e) => _(e.target.value),
							children: m.map((e) => /* @__PURE__ */ u("option", {
								value: e.code,
								children: e.label
							}, e.code))
						})]
					}),
					/* @__PURE__ */ d("label", {
						className: "tool-field",
						children: [/* @__PURE__ */ u("span", { children: "目标译文语言" }), /* @__PURE__ */ u("select", {
							className: "tool-input",
							value: v,
							onChange: (e) => y(e.target.value),
							children: h.map((e) => /* @__PURE__ */ u("option", {
								value: e.code,
								children: e.label
							}, e.code))
						})]
					}),
					/* @__PURE__ */ d("label", {
						className: "tool-field",
						children: [/* @__PURE__ */ u("span", { children: "译文字体风格" }), /* @__PURE__ */ d("select", {
							className: "tool-input",
							value: S,
							onChange: (e) => C(e.target.value),
							children: [
								/* @__PURE__ */ u("option", {
									value: "serif",
									children: "衬线学术宋体（推荐）"
								}),
								/* @__PURE__ */ u("option", {
									value: "sans-serif",
									children: "现代无衬线黑体"
								}),
								/* @__PURE__ */ u("option", {
									value: "auto",
									children: "跟随原文档匹配"
								})
							]
						})]
					})
				]
			}),
			/* @__PURE__ */ d("div", {
				className: "tool-field",
				children: [/* @__PURE__ */ u("span", { children: "对照版式" }), /* @__PURE__ */ d("div", {
					className: "tool-seg-group",
					children: [
						/* @__PURE__ */ u("button", {
							type: "button",
							className: `tool-seg-btn${b === "bilingual" ? " is-active" : ""}`,
							onClick: () => x("bilingual"),
							children: "左右并排对照（双倍宽幅）"
						}),
						/* @__PURE__ */ u("button", {
							type: "button",
							className: `tool-seg-btn${b === "bilingual-alt" ? " is-active" : ""}`,
							onClick: () => x("bilingual-alt"),
							children: "原宽逐页交替（字号更大）"
						}),
						/* @__PURE__ */ u("button", {
							type: "button",
							className: `tool-seg-btn${b === "mono" ? " is-active" : ""}`,
							onClick: () => x("mono"),
							children: "纯译文原版式"
						})
					]
				})]
			}),
			/* @__PURE__ */ d("div", {
				className: "tool-field",
				children: [/* @__PURE__ */ d("div", {
					style: {
						display: "flex",
						justifyContent: "space-between",
						alignItems: "center",
						marginBottom: 4
					},
					children: [/* @__PURE__ */ d("span", { children: [
						"指定页码范围（共",
						n.pageCount,
						"页，留空译全书）"
					] }), /* @__PURE__ */ d("div", {
						style: {
							display: "flex",
							gap: 6
						},
						children: [
							/* @__PURE__ */ d("button", {
								type: "button",
								className: "hub-btn",
								style: {
									fontSize: 11.5,
									padding: "2px 8px"
								},
								onClick: () => T(String(n.currentPage)),
								children: [
									"仅当前第",
									n.currentPage,
									"页"
								]
							}),
							n.pageCount > 1 ? /* @__PURE__ */ d("button", {
								type: "button",
								className: "hub-btn",
								style: {
									fontSize: 11.5,
									padding: "2px 8px"
								},
								onClick: () => T(`1-${Math.min(3, n.pageCount)}`),
								children: [
									"前",
									Math.min(3, n.pageCount),
									"页"
								]
							}) : null,
							w ? /* @__PURE__ */ u("button", {
								type: "button",
								className: "hub-btn",
								style: {
									fontSize: 11.5,
									padding: "2px 8px"
								},
								onClick: () => T(""),
								children: "全书"
							}) : null
						]
					})]
				}), /* @__PURE__ */ u("input", {
					className: "tool-input",
					type: "text",
					value: w,
					onChange: (e) => T(e.target.value),
					placeholder: "1或1-3，输入页码后仅输出所选页面"
				})]
			}),
			/* @__PURE__ */ d("div", {
				style: {
					display: "flex",
					flexWrap: "wrap",
					gap: 16
				},
				children: [/* @__PURE__ */ d("label", {
					className: "tool-checkbox-row",
					children: [/* @__PURE__ */ u("input", {
						type: "checkbox",
						checked: E,
						onChange: (e) => D(e.target.checked)
					}), /* @__PURE__ */ u("span", { children: "忽略旧缓存强制重译" })]
				}), /* @__PURE__ */ d("label", {
					className: "tool-checkbox-row",
					children: [/* @__PURE__ */ u("input", {
						type: "checkbox",
						checked: O,
						onChange: (e) => k(e.target.checked)
					}), /* @__PURE__ */ u("span", { children: "保留词级富文本局部字重（默认关闭以保障中文通顺）" })]
				})]
			}),
			M && (A || R) ? /* @__PURE__ */ d("div", {
				style: {
					background: "var(--bg-desk)",
					borderRadius: 8,
					padding: "10px 12px",
					fontSize: 12.5
				},
				children: [/* @__PURE__ */ d("div", {
					style: {
						display: "flex",
						justifyContent: "space-between",
						marginBottom: 6
					},
					children: [/* @__PURE__ */ u("span", { children: M.message }), /* @__PURE__ */ d("span", {
						className: "tabular-nums",
						children: [M.percent, "%"]
					})]
				}), /* @__PURE__ */ u("div", {
					style: {
						height: 6,
						borderRadius: 999,
						background: "var(--border-subtle)",
						overflow: "hidden"
					},
					children: /* @__PURE__ */ u("div", { style: {
						width: `${M.percent}%`,
						height: "100%",
						background: "var(--accent)",
						transition: "width 0.2s ease"
					} })
				})]
			}) : null,
			P ? /* @__PURE__ */ u("div", {
				className: "tool-error-banner",
				children: P
			}) : null,
			I ? /* @__PURE__ */ d("div", {
				className: "tool-warning-banner",
				style: {
					display: "flex",
					flexDirection: "column",
					gap: 8,
					padding: "10px 12px",
					borderRadius: 8,
					border: "1px solid #f59e0b",
					background: "#fffbeb",
					color: "#92400e",
					fontSize: 12.5
				},
				children: [/* @__PURE__ */ u("span", { children: I.reason }), /* @__PURE__ */ d("div", {
					style: {
						display: "flex",
						gap: 8,
						justifyContent: "flex-end"
					},
					children: [/* @__PURE__ */ u("button", {
						type: "button",
						className: "hub-btn",
						onClick: () => L(null),
						children: "取消"
					}), /* @__PURE__ */ u("button", {
						type: "button",
						className: "hub-btn hub-btn-primary",
						disabled: A,
						onClick: () => void V("force-builtin"),
						children: "改用内置PyMuPDF对照引擎"
					})]
				})]
			}) : null,
			R ? /* @__PURE__ */ d("div", {
				className: "tool-success-banner",
				style: {
					display: "flex",
					justifyContent: "space-between",
					alignItems: "center"
				},
				children: [/* @__PURE__ */ d("span", { children: [
					"已通过",
					R.engine,
					"在新标签页打开译本 ",
					R.fileName
				] }), /* @__PURE__ */ u("button", {
					type: "button",
					className: "hub-btn",
					onClick: () => void e.host.savePdfBytes(R.fileName, R.bytes),
					children: "另存到文件夹"
				})]
			}) : null,
			/* @__PURE__ */ d("div", {
				className: "tool-modal-actions",
				children: [A ? /* @__PURE__ */ d("button", {
					type: "button",
					className: "hub-btn",
					onClick: () => void B(),
					children: [/* @__PURE__ */ u(i, { size: 12 }), /* @__PURE__ */ u("span", { children: "停止翻译" })]
				}) : /* @__PURE__ */ u("button", {
					type: "button",
					className: "hub-btn",
					onClick: t,
					children: "关闭"
				}), /* @__PURE__ */ d("button", {
					type: "button",
					className: "hub-btn hub-btn-primary",
					disabled: A,
					onClick: () => void H(),
					children: [/* @__PURE__ */ u(r, { size: 14 }), /* @__PURE__ */ u("span", { children: A ? "正在识别版面并翻译" : "开始保留版面翻译" })]
				})]
			})
		]
	});
}
var v = {
	name: "ext.babeldoc-translate",
	inject: [
		"document",
		"slots",
		"host",
		"ai"
	],
	apply(e) {
		e.slots.registerToolbarItem(e, {
			id: "ext.babeldoc-translate.btn",
			pluginId: "ext.babeldoc-translate",
			order: 74,
			label: "双语译排",
			placement: "ribbon",
			render: () => /* @__PURE__ */ u(g, { ctx: e })
		}), e.slots.registerToolModal(e, {
			id: p,
			pluginId: "ext.babeldoc-translate",
			order: 74,
			title: "BabelDOC双语译排",
			summary: "集成funstory-ai/BabelDOC版面保留引擎，精准保留学术公式、表格与双栏结构输出双语对照PDF",
			requiresOpenDocument: !0,
			icon: /* @__PURE__ */ u(t, { size: 16 }),
			render: (t) => /* @__PURE__ */ u(_, {
				ctx: e,
				onClose: t
			})
		});
	}
}, y = v, b = {
	id: "ext.babeldoc-translate",
	name: "双语对照译排",
	version: "1.0.0",
	author: "官方扩展",
	category: "updf-ai",
	defaultEnabled: !1,
	canDisable: !0,
	summary: "翻译PDF文档时保留原始多栏排版、公式与图表位置，支持左右并排、逐页交替与纯译文PDF一键生成。",
	capabilities: [
		"保留公式表格与多栏版面结构",
		"并排、交替与纯译文三种输出版式",
		"内置推理内容清洗与多协议兼容"
	],
	inject: [
		"document",
		"slots",
		"host",
		"ai"
	],
	requirements: [
		"需要配置本程序基座AI",
		"需要本机 uv 引擎",
		"需要本机 Python 3.10+"
	],
	requiredDeps: [
		"base-ai",
		"uv",
		"python-pdf"
	],
	originNote: "该插件基于开源项目 funstory-ai/BabelDOC 接入版面解析与双语重排引擎，并搭配内置本地版面对照回退管线。",
	originUrl: "https://github.com/funstory-ai/BabelDOC",
	source: "marketplace",
	plugin: v
};
export { b as default, b as manifest, y as plugin };
