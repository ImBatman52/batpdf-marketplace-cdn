// @batpdf-manifest {"id":"ext.web-md-form-designer","name":"网页与Markdown直转PDF及表单模板设计","version":"1.0.0","author":"官方扩展","category":"pdfexpert","summary":"支持Markdown内容、HTTPS网页与本地文档按多套排版风格直转PDF，并提供页面交互式表单域与二维码拖拽设计器。","capabilities":["Markdown、HTTPS网页与本地文档零依赖直转PDF","在PDF页面直接框选绘制5类表单域与二维码","表单字段属性可视化编辑并支持Cmd/Ctrl+Z撤销"],"inject":["document","slots","host","commands"],"requirements":["表单写入需要本机 Python 3.10+"],"requiredDeps":["python-pdf"],"originNote":"该插件的网页与Markdown直转PDF基于Electron Chromium printToPDF实现，可视化表单域与二维码模板设计参考开源项目 pdfme/pdfme 改编实现。","originUrl":"https://github.com/pdfme/pdfme"}
// \0batpdf-sdk:lucide-react
var e = globalThis.__BATPDF_SDK__.lucideReact, t = e.CheckCircle2, n = e.CheckSquare, r = e.ChevronDown, i = e.ExternalLink, a = e.FileCode2, o = e.FolderOpen, s = e.Globe, c = e.LayoutTemplate, l = e.PenTool, u = e.QrCode, d = e.Save, f = e.Trash2, p = e.Type, m = e.Undo2, h = e.X, g = globalThis.__BATPDF_SDK__.React, _ = g.useRef, v = g.useState, y = g.useSyncExternalStore;
// src/kernel/utils/platform.ts
function b(e) {
	if (typeof e == "string" && e.trim()) return e.trim();
	if (typeof window < "u" && window.batpdfHost?.platform) return window.batpdfHost.platform;
	if (typeof navigator < "u") {
		let e = navigator.platform || navigator.userAgent || "";
		if (e) return e;
	}
	return typeof process < "u" && typeof process.platform == "string" ? process.platform : "linux";
}
function x(e) {
	let t = b(e);
	return /darwin|mac/i.test(t) ? "platform-darwin" : /win/i.test(t) ? "platform-win32" : "platform-linux";
}
function S(e) {
	return x(e) === "platform-darwin";
}
function C(e, t) {
	return e ? S(t) ? e : e.replaceAll("⌘", "Ctrl+").replaceAll("⌃", "Ctrl+").replaceAll("⌥", "Alt+").replaceAll("⇧", "Shift+").replaceAll("⌫", "Del").replace(/\b(?:Command|Cmd)\+/g, "Ctrl+").replace(/\+\+/g, "+") : "";
}
// \0batpdf-sdk:react/jsx-runtime
var w = globalThis.__BATPDF_SDK__.jsxRuntime, T = w.Fragment, E = w.jsx, D = w.jsxs, O = "ext.web-md-form-designer", k = "ext.web-md-form-designer.modal", A = "ext.web-md-form-designer.panel", j = "# 项目周报示例\n\n## 本周进展\n\n已完成文档审阅流程整理，并核对归档格式规范。\n\n| 模块 | 状态 | 备注 |\n| --- | --- | --- |\n| 接口联调 | 已完成 | 通过桌面端校验 |\n| 归档模板 | 进行中 | 待补充签章位置 |\n\n## 下周计划\n\n1. 补充表单模板字段说明\n2. 完成归档文件抽样复检\n", M = {
	text: {
		label: "文本输入框",
		shortLabel: "文本",
		accent: "#0284c7",
		fill: "rgba(14, 165, 233, 0.14)",
		defaultPrefix: "text_field"
	},
	checkbox: {
		label: "复选框",
		shortLabel: "勾选",
		accent: "#059669",
		fill: "rgba(16, 185, 129, 0.14)",
		defaultPrefix: "check_box"
	},
	dropdown: {
		label: "下拉选项",
		shortLabel: "下拉",
		accent: "#7c3aed",
		fill: "rgba(139, 92, 246, 0.14)",
		defaultPrefix: "select_field"
	},
	signature: {
		label: "签名框",
		shortLabel: "签名",
		accent: "#d97706",
		fill: "rgba(245, 158, 11, 0.16)",
		defaultPrefix: "signature_box"
	},
	qrcode: {
		label: "二维码",
		shortLabel: "二维码",
		accent: "#0f766e",
		fill: "rgba(20, 184, 166, 0.16)",
		defaultPrefix: "qr_code"
	}
}, N = [
	"text",
	"checkbox",
	"dropdown",
	"signature",
	"qrcode"
];
function P(e) {
	return !Number.isFinite(e) || e < 0 ? "0B" : e < 1024 ? `${e}B` : e < 1048576 ? `${(e / 1024).toFixed(1)}KB` : `${(e / 1048576).toFixed(2)}MB`;
}
function F(e) {
	return e.activeTabId || e.fingerprint || "default";
}
function I(e) {
	return e instanceof Uint8Array ? e : new Uint8Array(e);
}
function L(e) {
	return e.split(/[,，\n]+/).map((e) => e.trim()).filter(Boolean);
}
function R(e, t) {
	return e.replace(/[\\/:*?"<>|\r\n\t]+/g, "_").trim().slice(0, 48) || t;
}
function z({ type: e, size: t = 14 }) {
	return E(e === "text" ? p : e === "checkbox" ? n : e === "dropdown" ? r : e === "signature" ? l : u, { size: t });
}
var B = class {
	listeners = /* @__PURE__ */ new Set();
	buckets = /* @__PURE__ */ new Map();
	activeDocKey = "default";
	fieldSeq = 0;
	state = {
		overlayEnabled: !1,
		activeTool: "text",
		fields: [],
		selectedId: null,
		undoStack: [],
		redoStack: [],
		busy: !1,
		error: null,
		statusMsg: null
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
		this.state = {
			...this.state,
			...e
		};
		for (let e of this.listeners) e();
	}
	initDocKey(e) {
		this.activeDocKey = e || "default";
	}
	syncDocKeyDuringApply(e) {
		let t = e || "default";
		t !== this.activeDocKey && (this.buckets.delete(this.activeDocKey), this.activeDocKey = t);
	}
	switchDocKey(e) {
		let t = e || "default";
		if (t === this.activeDocKey) return;
		this.state.fields.length > 0 || this.state.undoStack.length > 0 ? this.buckets.set(this.activeDocKey, {
			fields: this.state.fields,
			selectedId: this.state.selectedId,
			undoStack: this.state.undoStack,
			redoStack: this.state.redoStack
		}) : this.buckets.delete(this.activeDocKey), this.activeDocKey = t;
		let n = this.buckets.get(t);
		this.setState({
			fields: n?.fields ?? [],
			selectedId: n?.selectedId ?? null,
			undoStack: n?.undoStack ?? [],
			redoStack: n?.redoStack ?? [],
			error: null,
			statusMsg: null
		});
	}
	addField(e, t, n) {
		let r = ++this.fieldSeq, i = M[e], a = {
			id: `fld_${Date.now()}_${r}`,
			type: e,
			pageNumber: t,
			rect: n,
			name: `${i.defaultPrefix}_${r}`,
			defaultValue: "",
			checked: !1,
			optionsText: e === "dropdown" ? "选项一, 选项二, 选项三" : "",
			qrContent: e === "qrcode" ? "https://github.com/ImBatman52/batpdf-reader" : "",
			fontSize: 11
		};
		return this.setState({
			undoStack: [...this.state.undoStack, this.state.fields],
			redoStack: [],
			fields: [...this.state.fields, a],
			selectedId: a.id,
			error: null,
			statusMsg: null
		}), a;
	}
	updateField(e, t) {
		this.setState({
			fields: this.state.fields.map((n) => n.id === e ? {
				...n,
				...t
			} : n),
			error: null
		});
	}
	removeField(e) {
		let t = this.state.fields.filter((t) => t.id !== e);
		t.length !== this.state.fields.length && this.setState({
			undoStack: [...this.state.undoStack, this.state.fields],
			redoStack: [],
			fields: t,
			selectedId: this.state.selectedId === e ? t[t.length - 1]?.id ?? null : this.state.selectedId
		});
	}
	clearFields() {
		this.state.fields.length !== 0 && this.setState({
			undoStack: [...this.state.undoStack, this.state.fields],
			redoStack: [],
			fields: [],
			selectedId: null,
			statusMsg: null
		});
	}
	undoLast() {
		let e = this.state.undoStack[this.state.undoStack.length - 1];
		e && this.setState({
			redoStack: [...this.state.redoStack, this.state.fields],
			undoStack: this.state.undoStack.slice(0, -1),
			fields: e,
			selectedId: e.some((e) => e.id === this.state.selectedId) ? this.state.selectedId : e[e.length - 1]?.id ?? null
		});
	}
	redoLast() {
		let e = this.state.redoStack[this.state.redoStack.length - 1];
		e && this.setState({
			undoStack: [...this.state.undoStack, this.state.fields],
			redoStack: this.state.redoStack.slice(0, -1),
			fields: e,
			selectedId: e.some((e) => e.id === this.state.selectedId) ? this.state.selectedId : e[e.length - 1]?.id ?? null
		});
	}
	finishCommit(e) {
		this.buckets.delete(this.activeDocKey), this.setState({
			overlayEnabled: !1,
			fields: [],
			selectedId: null,
			undoStack: [],
			redoStack: [],
			busy: !1,
			error: null,
			statusMsg: `已写入${e}个表单域与二维码到当前PDF，可按${C("Command+Z")}撤销`
		});
	}
	resetAll() {
		this.buckets.clear(), this.activeDocKey = "default", this.setState({
			overlayEnabled: !1,
			activeTool: "text",
			fields: [],
			selectedId: null,
			undoStack: [],
			redoStack: [],
			busy: !1,
			error: null,
			statusMsg: null
		});
	}
};
async function V(e, t, n) {
	let r = n.map((e, t) => ({
		id: e.id,
		fieldType: e.type,
		type: e.type,
		kind: e.type,
		pageNumber: e.pageNumber,
		rect: e.rect,
		name: e.name.trim() || `${M[e.type].defaultPrefix}_${t + 1}`,
		label: e.name.trim() || `${M[e.type].defaultPrefix}_${t + 1}`,
		defaultValue: e.type === "checkbox" ? e.checked ? "true" : "false" : e.defaultValue,
		checked: e.type === "checkbox" ? e.checked : void 0,
		value: e.type === "qrcode" ? e.qrContent : e.defaultValue,
		qrContent: e.type === "qrcode" ? e.qrContent : void 0,
		options: e.type === "dropdown" ? L(e.optionsText) : void 0,
		fontSize: Math.max(6, Math.min(48, Math.round(e.fontSize || 11)))
	}));
	return e.host.runPythonPdfTool({
		action: "design-form-fields",
		inputBytes: t,
		options: {
			mode: "apply-fields",
			fields: r
		}
	});
}
async function H(e, t) {
	let n = t.getSnapshot();
	if (n.busy || n.fields.length === 0) return;
	let r = e.document.acquireHandle(), i = e.document.getRawBytesFor(r) ?? e.document.getRawBytes();
	if (!i) t.setState({ error: "请先打开一份PDF文档后再写入表单域" });
	else if (!e.host.isElectron) t.setState({ error: "表单域与二维码写入依赖本机Python 3.10+引擎，请在桌面客户端中运行。" });
	else {
		t.setState({
			busy: !0,
			error: null,
			statusMsg: null
		});
		try {
			let a = await V(e, i, n.fields);
			if (!a.ok || !a.outputBytes) {
				t.setState({
					busy: !1,
					error: a.error || "写入表单域与二维码失败"
				});
				return;
			}
			await e.document.commitToHandle(r, a.outputBytes, void 0, { label: "写入表单域与二维码" }), t.finishCommit(n.fields.length);
		} catch (e) {
			t.setState({
				busy: !1,
				error: e instanceof Error ? e.message : "写入表单域出现异常"
			});
		}
	}
}
function U({ ctx: e, store: t, info: n }) {
	let r = y((e) => t.subscribe(e), () => t.getSnapshot()), i = _(null), [a, o] = v(null), s = r.fields.filter((e) => e.pageNumber === n.pageNumber), c = r.overlayEnabled && r.activeTool !== "idle";
	if (!c && s.length === 0) return null;
	let l = (e) => {
		let t = e.currentTarget.getBoundingClientRect();
		return {
			x: Math.max(0, Math.min(1, (e.clientX - t.left) / Math.max(1, t.width))),
			y: Math.max(0, Math.min(1, (e.clientY - t.top) / Math.max(1, t.height)))
		};
	}, u = r.activeTool === "idle" ? M.text : M[r.activeTool];
	return /* @__PURE__ */ D("div", {
		style: {
			position: "absolute",
			inset: 0,
			zIndex: c ? 10 : 7,
			pointerEvents: c ? "auto" : "none",
			cursor: c ? "crosshair" : "default",
			touchAction: c ? "none" : "auto"
		},
		onPointerDown: (e) => {
			if (!c || e.button !== 0) return;
			e.stopPropagation(), e.currentTarget.setPointerCapture(e.pointerId);
			let t = l(e);
			i.current = t, o({
				x: t.x,
				y: t.y,
				width: 0,
				height: 0
			});
		},
		onPointerMove: (e) => {
			let t = i.current;
			if (!t) return;
			let n = l(e);
			o({
				x: Math.min(t.x, n.x),
				y: Math.min(t.y, n.y),
				width: Math.abs(n.x - t.x),
				height: Math.abs(n.y - t.y)
			});
		},
		onPointerUp: () => {
			if (!i.current) return;
			let e = a;
			i.current = null, o(null), e && e.width >= .01 && e.height >= .008 && r.activeTool !== "idle" && t.addField(r.activeTool, n.pageNumber, e);
		},
		onPointerCancel: () => {
			i.current = null, o(null);
		},
		children: [s.map((n) => {
			let i = M[n.type], a = r.selectedId === n.id;
			return /* @__PURE__ */ D("div", {
				style: {
					position: "absolute",
					left: `${n.rect.x * 100}%`,
					top: `${n.rect.y * 100}%`,
					width: `${n.rect.width * 100}%`,
					height: `${n.rect.height * 100}%`,
					backgroundColor: i.fill,
					border: `${a ? 2 : 1.5}px ${a ? "solid" : "dashed"} ${i.accent}`,
					borderRadius: 4,
					boxSizing: "border-box",
					pointerEvents: "auto",
					cursor: "pointer",
					display: "flex",
					alignItems: "center",
					justifyContent: "center",
					boxShadow: a ? `0 0 0 2px ${i.fill}` : "none"
				},
				onPointerDown: (e) => {
					e.stopPropagation();
				},
				onClick: (r) => {
					r.stopPropagation(), t.setState({ selectedId: n.id }), e.slots.setActiveSidebarPanel(A), e.slots.setSidebarOpen(!0);
				},
				children: [
					/* @__PURE__ */ D("div", {
						style: {
							position: "absolute",
							left: -1,
							top: -20,
							height: 18,
							padding: "0 6px",
							borderRadius: "4px 4px 0 0",
							backgroundColor: i.accent,
							color: "#ffffff",
							fontSize: 10.5,
							fontWeight: 600,
							display: "inline-flex",
							alignItems: "center",
							gap: 4,
							whiteSpace: "nowrap",
							maxWidth: 160,
							overflow: "hidden",
							textOverflow: "ellipsis"
						},
						children: [/* @__PURE__ */ E("span", { children: i.shortLabel }), /* @__PURE__ */ E("span", {
							style: { opacity: .9 },
							children: n.name
						})]
					}),
					/* @__PURE__ */ D("div", {
						style: {
							display: "inline-flex",
							alignItems: "center",
							gap: 4,
							fontSize: 11,
							color: i.accent,
							fontWeight: 600,
							opacity: .9,
							padding: "0 4px",
							overflow: "hidden",
							whiteSpace: "nowrap",
							textOverflow: "ellipsis",
							pointerEvents: "none"
						},
						children: [/* @__PURE__ */ E(z, {
							type: n.type,
							size: 13
						}), /* @__PURE__ */ E("span", { children: n.type === "checkbox" ? n.checked ? "默认已勾选" : "复选框" : n.type === "qrcode" ? n.qrContent || "二维码" : n.type === "signature" ? "签名区域" : n.defaultValue || i.label })]
					}),
					/* @__PURE__ */ E("button", {
						type: "button",
						title: "删除此表单域",
						style: {
							position: "absolute",
							top: -9,
							right: -9,
							width: 18,
							height: 18,
							borderRadius: 999,
							border: "1px solid #ffffff",
							backgroundColor: "#dc2626",
							color: "#ffffff",
							display: "inline-flex",
							alignItems: "center",
							justifyContent: "center",
							cursor: "pointer",
							padding: 0,
							boxShadow: "0 1px 3px rgba(0, 0, 0, 0.25)"
						},
						onPointerDown: (e) => {
							e.stopPropagation();
						},
						onClick: (e) => {
							e.stopPropagation(), t.removeField(n.id);
						},
						children: /* @__PURE__ */ E(h, { size: 11 })
					})
				]
			}, n.id);
		}), a && a.width > .002 && a.height > .002 ? /* @__PURE__ */ E("div", { style: {
			position: "absolute",
			left: `${a.x * 100}%`,
			top: `${a.y * 100}%`,
			width: `${a.width * 100}%`,
			height: `${a.height * 100}%`,
			border: `2px dashed ${u.accent}`,
			backgroundColor: u.fill,
			borderRadius: 4,
			boxSizing: "border-box",
			pointerEvents: "none"
		} }) : null]
	});
}
function W({ ctx: e, store: n, compact: r = !1, onStartDrawOnPage: i }) {
	let a = y((t) => e.document.subscribe(t), () => e.document.getSnapshot()), o = y((e) => n.subscribe(e), () => n.getSnapshot()), s = o.fields.find((e) => e.id === o.selectedId) ?? null;
	return a.isOpen ? /* @__PURE__ */ D("div", {
		style: {
			display: "flex",
			flexDirection: "column",
			gap: 10
		},
		children: [
			/* @__PURE__ */ D("div", {
				className: "tool-option-card",
				style: {
					padding: "10px 12px",
					display: "flex",
					alignItems: "center",
					justifyContent: "space-between",
					gap: 8,
					flexWrap: "wrap"
				},
				children: [/* @__PURE__ */ D("label", {
					className: "tool-checkbox-row",
					style: {
						fontWeight: 600,
						color: "var(--text-primary)"
					},
					children: [/* @__PURE__ */ E("input", {
						type: "checkbox",
						checked: o.overlayEnabled,
						onChange: (e) => {
							let t = e.target.checked;
							n.setState({
								overlayEnabled: t,
								activeTool: t && o.activeTool === "idle" ? "text" : o.activeTool
							});
						}
					}), /* @__PURE__ */ E("span", { children: "开启页面拖拽绘制层" })]
				}), i ? /* @__PURE__ */ E("button", {
					type: "button",
					className: "hub-btn hub-btn-primary",
					style: {
						height: 28,
						fontSize: 12,
						padding: "0 10px"
					},
					onClick: i,
					children: /* @__PURE__ */ E("span", { children: "收起弹窗并在页面绘制" })
				}) : /* @__PURE__ */ E("span", {
					style: {
						fontSize: 11.5,
						color: "var(--text-muted)"
					},
					children: o.overlayEnabled && o.activeTool !== "idle" ? "在任意PDF页面拖拽即可放框" : "开启后可直接在页面框选"
				})]
			}),
			/* @__PURE__ */ D("div", {
				style: {
					display: "flex",
					flexDirection: "column",
					gap: 6
				},
				children: [/* @__PURE__ */ E("div", {
					style: {
						fontSize: 12,
						fontWeight: 600,
						color: "var(--text-secondary)"
					},
					children: "选择待绘制字段类型"
				}), /* @__PURE__ */ E("div", {
					style: {
						display: "flex",
						flexWrap: "wrap",
						gap: 6
					},
					children: N.map((e) => {
						let t = M[e], r = o.overlayEnabled && o.activeTool === e;
						return /* @__PURE__ */ D("button", {
							type: "button",
							className: `hub-btn${r ? " hub-btn-primary" : ""}`,
							style: {
								height: 30,
								fontSize: 12,
								padding: "0 10px"
							},
							onClick: () => n.setState({
								overlayEnabled: !0,
								activeTool: r ? "idle" : e
							}),
							children: [/* @__PURE__ */ E(z, {
								type: e,
								size: 13
							}), /* @__PURE__ */ E("span", { children: t.label })]
						}, e);
					})
				})]
			}),
			/* @__PURE__ */ D("div", {
				style: {
					display: "flex",
					flexDirection: "column",
					gap: 6
				},
				children: [/* @__PURE__ */ D("div", {
					style: {
						display: "flex",
						alignItems: "center",
						justifyContent: "space-between",
						gap: 6,
						fontSize: 12,
						color: "var(--text-secondary)"
					},
					children: [/* @__PURE__ */ D("span", {
						style: { fontWeight: 600 },
						children: [
							"待写入字段（共",
							o.fields.length,
							"个）"
						]
					}), /* @__PURE__ */ D("div", {
						style: {
							display: "inline-flex",
							gap: 5
						},
						children: [/* @__PURE__ */ D("button", {
							type: "button",
							className: "hub-btn",
							style: {
								height: 24,
								fontSize: 11.5,
								padding: "0 7px"
							},
							disabled: o.undoStack.length === 0 || o.busy,
							onClick: () => n.undoLast(),
							children: [/* @__PURE__ */ E(m, { size: 12 }), /* @__PURE__ */ E("span", { children: "撤销" })]
						}), /* @__PURE__ */ E("button", {
							type: "button",
							className: "hub-btn",
							style: {
								height: 24,
								fontSize: 11.5,
								padding: "0 7px"
							},
							disabled: o.fields.length === 0 || o.busy,
							onClick: () => n.clearFields(),
							children: /* @__PURE__ */ E("span", { children: "清空" })
						})]
					})]
				}), o.fields.length === 0 ? /* @__PURE__ */ E("div", {
					className: "tool-option-card",
					style: {
						padding: "12px",
						fontSize: 12,
						color: "var(--text-muted)",
						textAlign: "center"
					},
					children: "选择上方字段类型后，在PDF页面拖拽框选即可添加草稿字段框。"
				}) : /* @__PURE__ */ E("div", {
					style: {
						display: "flex",
						flexDirection: "column",
						gap: 5,
						maxHeight: r ? 150 : 140,
						overflowY: "auto",
						paddingRight: 2
					},
					children: o.fields.map((t) => {
						let r = M[t.type];
						return /* @__PURE__ */ D("div", {
							className: `tool-option-card${t.id === o.selectedId ? " is-selected" : ""}`,
							style: {
								padding: "6px 9px",
								display: "flex",
								alignItems: "center",
								justifyContent: "space-between",
								gap: 8,
								cursor: "pointer"
							},
							onClick: () => {
								n.setState({ selectedId: t.id }), e.document.goToPage(t.pageNumber, t.rect.y, { centerIfNeeded: !0 });
							},
							children: [/* @__PURE__ */ D("div", {
								style: {
									display: "flex",
									alignItems: "center",
									gap: 6,
									minWidth: 0,
									flex: 1
								},
								children: [
									/* @__PURE__ */ E("span", {
										style: {
											fontSize: 10.5,
											fontWeight: 600,
											padding: "1px 6px",
											borderRadius: 999,
											backgroundColor: r.fill,
											color: r.accent,
											whiteSpace: "nowrap"
										},
										children: r.shortLabel
									}),
									/* @__PURE__ */ E("span", {
										style: {
											fontSize: 12.5,
											fontWeight: 500,
											color: "var(--text-primary)",
											whiteSpace: "nowrap",
											overflow: "hidden",
											textOverflow: "ellipsis"
										},
										children: t.name
									}),
									/* @__PURE__ */ D("span", {
										style: {
											fontSize: 11.5,
											color: "var(--text-muted)",
											whiteSpace: "nowrap"
										},
										children: [
											"第",
											t.pageNumber,
											"页"
										]
									})
								]
							}), /* @__PURE__ */ E("button", {
								type: "button",
								className: "icon-btn-sm",
								title: "移除该字段",
								onClick: (e) => {
									e.stopPropagation(), n.removeField(t.id);
								},
								children: /* @__PURE__ */ E(f, { size: 12 })
							})]
						}, t.id);
					})
				})]
			}),
			s ? /* @__PURE__ */ D("div", {
				className: "tool-option-card",
				style: {
					padding: "10px 12px",
					display: "flex",
					flexDirection: "column",
					gap: 9
				},
				children: [
					/* @__PURE__ */ E("div", {
						style: {
							display: "flex",
							alignItems: "center",
							justifyContent: "space-between",
							gap: 6
						},
						children: /* @__PURE__ */ D("span", {
							style: {
								fontSize: 12.5,
								fontWeight: 600,
								color: "var(--text-primary)"
							},
							children: [
								"字段属性（",
								M[s.type].label,
								"，第",
								s.pageNumber,
								"页）"
							]
						})
					}),
					/* @__PURE__ */ D("div", {
						className: "tool-form-row",
						children: [/* @__PURE__ */ D("label", {
							className: "tool-field",
							style: { minWidth: 120 },
							children: [/* @__PURE__ */ E("span", { children: "字段名称" }), /* @__PURE__ */ E("input", {
								type: "text",
								className: "tool-input",
								value: s.name,
								placeholder: "例如 applicant_name",
								onChange: (e) => n.updateField(s.id, { name: e.target.value })
							})]
						}), /* @__PURE__ */ D("label", {
							className: "tool-field",
							style: {
								minWidth: 80,
								maxWidth: 104
							},
							children: [/* @__PURE__ */ E("span", { children: "字号（pt）" }), /* @__PURE__ */ E("input", {
								type: "number",
								min: 6,
								max: 48,
								className: "tool-input",
								value: s.fontSize,
								onChange: (e) => n.updateField(s.id, { fontSize: Math.max(6, Math.min(48, Number.parseInt(e.target.value, 10) || 11)) })
							})]
						})]
					}),
					s.type === "checkbox" ? /* @__PURE__ */ D("label", {
						className: "tool-checkbox-row",
						children: [/* @__PURE__ */ E("input", {
							type: "checkbox",
							checked: s.checked,
							onChange: (e) => n.updateField(s.id, { checked: e.target.checked })
						}), /* @__PURE__ */ E("span", { children: "默认设为勾选状态" })]
					}) : null,
					s.type === "text" || s.type === "signature" ? /* @__PURE__ */ D("label", {
						className: "tool-field",
						children: [/* @__PURE__ */ E("span", { children: s.type === "signature" ? "签名提示或默认文字" : "默认值" }), /* @__PURE__ */ E("input", {
							type: "text",
							className: "tool-input",
							value: s.defaultValue,
							placeholder: s.type === "signature" ? "留空则生成空白签名框" : "可选，预填默认内容",
							onChange: (e) => n.updateField(s.id, { defaultValue: e.target.value })
						})]
					}) : null,
					s.type === "dropdown" ? /* @__PURE__ */ D(T, { children: [/* @__PURE__ */ D("label", {
						className: "tool-field",
						children: [/* @__PURE__ */ E("span", { children: "下拉选项（逗号分隔）" }), /* @__PURE__ */ E("input", {
							type: "text",
							className: "tool-input",
							value: s.optionsText,
							placeholder: "选项一, 选项二, 选项三",
							onChange: (e) => n.updateField(s.id, { optionsText: e.target.value })
						})]
					}), /* @__PURE__ */ D("label", {
						className: "tool-field",
						children: [/* @__PURE__ */ E("span", { children: "默认选中值" }), /* @__PURE__ */ E("input", {
							type: "text",
							className: "tool-input",
							value: s.defaultValue,
							placeholder: "留空则默认第一项",
							onChange: (e) => n.updateField(s.id, { defaultValue: e.target.value })
						})]
					})] }) : null,
					s.type === "qrcode" ? /* @__PURE__ */ D("label", {
						className: "tool-field",
						children: [/* @__PURE__ */ E("span", { children: "二维码内容或链接" }), /* @__PURE__ */ E("input", {
							type: "text",
							className: "tool-input",
							value: s.qrContent,
							placeholder: "https://example.com/verify",
							onChange: (e) => n.updateField(s.id, { qrContent: e.target.value })
						})]
					}) : null
				]
			}) : null,
			o.error ? /* @__PURE__ */ E("div", {
				className: "tool-error-banner",
				children: o.error
			}) : null,
			o.statusMsg ? /* @__PURE__ */ E("div", {
				className: "tool-success-banner",
				children: o.statusMsg
			}) : null,
			/* @__PURE__ */ D("button", {
				type: "button",
				className: "hub-btn hub-btn-primary",
				style: {
					width: "100%",
					justifyContent: "center"
				},
				disabled: o.busy || o.fields.length === 0,
				onClick: () => void H(e, n),
				children: [/* @__PURE__ */ E(t, { size: 14 }), /* @__PURE__ */ E("span", { children: o.busy ? "正在写入表单域" : "写入当前PDF（支持撤销）" })]
			})
		]
	}) : /* @__PURE__ */ E("div", {
		className: "tool-option-card",
		style: {
			padding: "18px 14px",
			fontSize: 12.5,
			color: "var(--text-muted)",
			textAlign: "center"
		},
		children: "请先打开一份PDF文档后再在页面上拖拽设计表单域与二维码。"
	});
}
function G({ ctx: e, store: t }) {
	return /* @__PURE__ */ D("div", {
		style: {
			display: "flex",
			flexDirection: "column",
			height: "100%",
			padding: 12,
			gap: 10,
			boxSizing: "border-box",
			overflowY: "auto"
		},
		children: [/* @__PURE__ */ D("div", {
			style: {
				display: "flex",
				alignItems: "center",
				justifyContent: "space-between",
				gap: 8
			},
			children: [/* @__PURE__ */ E("span", {
				style: {
					fontSize: 13,
					fontWeight: 600,
					color: "var(--text-primary)"
				},
				children: "表单域与二维码设计器"
			}), /* @__PURE__ */ E("button", {
				type: "button",
				className: "hub-btn",
				style: {
					height: 26,
					fontSize: 11.5,
					padding: "0 8px"
				},
				onClick: () => e.slots.openToolModal(k),
				children: /* @__PURE__ */ E("span", { children: "网页转PDF" })
			})]
		}), /* @__PURE__ */ E(W, {
			ctx: e,
			store: t,
			compact: !0
		})]
	});
}
function K({ ctx: e, store: t }) {
	let n = y((t) => e.slots.subscribe(t), () => e.slots.getActiveToolModalId()), r = y((e) => t.subscribe(e), () => t.getSnapshot());
	return /* @__PURE__ */ D("button", {
		type: "button",
		className: `toolbar-plugin-btn${n === k || r.overlayEnabled ? " is-active" : ""}`,
		title: "将网页、HTML或Markdown直接生成PDF，或在当前PDF上设计表单域与二维码",
		onClick: () => e.slots.openToolModal(n === k ? null : k),
		children: [/* @__PURE__ */ E(c, { size: 15 }), /* @__PURE__ */ E("span", { children: "网页与表单" })]
	});
}
function q({ ctx: e, store: t, onClose: n }) {
	let [r, c] = v("web-md"), [l, u] = v("markdown"), [f, p] = v(""), [m, h] = v(""), [g, _] = v(null), [y, b] = v(""), [x, S] = v("clean"), [C, w] = v("A4"), [T, O] = v(!1), [k, M] = v(14), [N, F] = v(!0), [L, z] = v(!1), [B, V] = v(null), [H, U] = v(null), [G, K] = v(null), q = () => {
		let t = e.host;
		if (typeof t.renderHtmlToPdf == "function") return t.renderHtmlToPdf.bind(t);
		let n = typeof window < "u" ? window.batpdfHost : void 0;
		return typeof n?.renderHtmlToPdf == "function" ? n.renderHtmlToPdf.bind(n) : null;
	}, J = async () => {
		V(null), U(null);
		let t = (await e.host.pickMultipleFiles({
			accept: ".md,.markdown,.html,.htm,text/markdown,text/html",
			extensions: [
				"md",
				"markdown",
				"html",
				"htm"
			],
			title: "选择本地Markdown或HTML文件"
		}))[0];
		if (!t) return;
		let n = new TextDecoder("utf-8").decode(t.bytes), r = /\.html?$/i.test(t.name);
		_({
			name: t.name,
			sourceType: r ? "html" : "markdown",
			content: n
		}), u("file"), y.trim() || b(t.name.replace(/\.(md|markdown|html|htm)$/i, ""));
	}, Y = async (t) => {
		V(null), U(null);
		let r = q();
		if (!e.host.isElectron || !r) {
			V("当前运行在浏览器网页模式或宿主尚未提供桌面打印接口，网页与Markdown直转PDF需在Electron桌面客户端中使用。");
			return;
		}
		let i, a = y.trim();
		if (l === "markdown") {
			if (!f.trim()) {
				V("请先输入或粘贴Markdown文档内容");
				return;
			}
			i = {
				sourceType: "markdown",
				content: f,
				title: y.trim() || "Markdown文档",
				theme: x,
				pageSize: C,
				landscape: T,
				marginMm: Math.max(0, Math.min(50, k)),
				printBackground: N
			}, a ||= "Markdown文档";
		} else if (l === "url") {
			let e = m.trim();
			if (!/^https?:\/\/\S+/i.test(e)) {
				V("请输入以https://或http://开头的有效网页链接");
				return;
			}
			i = {
				sourceType: "url",
				url: e,
				title: y.trim() || void 0,
				theme: x,
				pageSize: C,
				landscape: T,
				marginMm: Math.max(0, Math.min(50, k)),
				printBackground: N
			};
			try {
				let t = new URL(e);
				a = a || t.hostname || "网页文档";
			} catch {
				a ||= "网页文档";
			}
		} else {
			if (!g || !g.content.trim()) {
				V("请先导入本地.md或.html文件");
				return;
			}
			i = {
				sourceType: g.sourceType,
				content: g.content,
				title: y.trim() || g.name.replace(/\.(md|markdown|html|htm)$/i, ""),
				theme: x,
				pageSize: C,
				landscape: T,
				marginMm: Math.max(0, Math.min(50, k)),
				printBackground: N
			}, a = a || g.name.replace(/\.(md|markdown|html|htm)$/i, "") || "本地文档";
		}
		z(!0);
		try {
			let o = await r(i), s = o?.bytes ?? o?.outputBytes;
			if (!o?.ok || !s) {
				V(o?.error || "网页或Markdown转换PDF失败");
				return;
			}
			let c = I(s), l = typeof o.fileName == "string" ? o.fileName.trim() : "", u = R(o.title || a, "导出文档"), d = l ? l.toLowerCase().endsWith(".pdf") ? l : `${l}.pdf` : `${u}.pdf`;
			K({
				bytes: c,
				fileName: d,
				pageCount: typeof o.pageCount == "number" ? o.pageCount : null
			}), t === "open" ? (await e.document.openFromBytes(c, d, null, {
				activate: !0,
				recordRecent: !1,
				markDirty: !0
			}), n()) : await e.host.savePdfBytes(d, c) && U(`已生成并保存PDF文件 ${d}`);
		} catch (e) {
			V(e instanceof Error ? e.message : "PDF生成过程出现异常");
		} finally {
			z(!1);
		}
	};
	return /* @__PURE__ */ D("div", {
		className: "tool-modal-stack",
		children: [/* @__PURE__ */ D("div", {
			className: "tool-seg-group",
			children: [/* @__PURE__ */ E("button", {
				type: "button",
				className: `tool-seg-btn${r === "web-md" ? " is-active" : ""}`,
				onClick: () => c("web-md"),
				children: "网页与Markdown直转PDF"
			}), /* @__PURE__ */ E("button", {
				type: "button",
				className: `tool-seg-btn${r === "form-designer" ? " is-active" : ""}`,
				onClick: () => c("form-designer"),
				children: "可视化表单域与二维码设计器"
			})]
		}), r === "web-md" ? /* @__PURE__ */ D("div", {
			className: "tool-modal-stack",
			style: { gap: 12 },
			children: [
				e.host.isElectron ? null : /* @__PURE__ */ E("div", {
					className: "tool-error-banner",
					children: "当前处于浏览器网页模式，网页与Markdown直转PDF需依赖Electron桌面端内置排版引擎运行。"
				}),
				/* @__PURE__ */ D("div", {
					style: {
						display: "flex",
						alignItems: "center",
						justifyContent: "space-between",
						gap: 8,
						flexWrap: "wrap"
					},
					children: [/* @__PURE__ */ D("div", {
						className: "tool-seg-group",
						children: [
							/* @__PURE__ */ E("button", {
								type: "button",
								className: `tool-seg-btn${l === "markdown" ? " is-active" : ""}`,
								onClick: () => {
									u("markdown"), V(null);
								},
								children: "Markdown撰写与粘贴"
							}),
							/* @__PURE__ */ E("button", {
								type: "button",
								className: `tool-seg-btn${l === "url" ? " is-active" : ""}`,
								onClick: () => {
									u("url"), V(null);
								},
								children: "网页链接（HTTPS）"
							}),
							/* @__PURE__ */ E("button", {
								type: "button",
								className: `tool-seg-btn${l === "file" ? " is-active" : ""}`,
								onClick: () => {
									u("file"), V(null);
								},
								children: "导入本地.md与.html文件"
							})
						]
					}), l === "markdown" ? /* @__PURE__ */ D("button", {
						type: "button",
						className: "hub-btn",
						style: {
							height: 28,
							fontSize: 12,
							padding: "0 9px"
						},
						onClick: () => {
							p(j), y.trim() || b("项目周报示例");
						},
						children: [/* @__PURE__ */ E(a, { size: 13 }), /* @__PURE__ */ E("span", { children: "填入示例Markdown" })]
					}) : null]
				}),
				l === "markdown" ? /* @__PURE__ */ D("label", {
					className: "tool-field",
					children: [/* @__PURE__ */ E("span", { children: "Markdown正文内容" }), /* @__PURE__ */ E("textarea", {
						className: "tool-input",
						rows: 7,
						style: {
							fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace",
							fontSize: 12.5,
							minHeight: 145
						},
						placeholder: "在此撰写或粘贴Markdown文本，支持标题、表格、代码块与引用",
						value: f,
						onChange: (e) => p(e.target.value)
					})]
				}) : l === "url" ? /* @__PURE__ */ D("label", {
					className: "tool-field",
					children: [/* @__PURE__ */ E("span", { children: "目标网页地址（HTTPS）" }), /* @__PURE__ */ D("div", {
						style: {
							display: "flex",
							alignItems: "center",
							gap: 8
						},
						children: [/* @__PURE__ */ E(s, {
							size: 15,
							style: {
								color: "var(--text-muted)",
								flexShrink: 0
							}
						}), /* @__PURE__ */ E("input", {
							type: "url",
							className: "tool-input",
							placeholder: "https://example.com/article",
							value: m,
							onChange: (e) => h(e.target.value)
						})]
					})]
				}) : /* @__PURE__ */ D("div", {
					className: "tool-modal-stack",
					style: { gap: 8 },
					children: [/* @__PURE__ */ D("div", {
						className: "tool-option-card",
						style: {
							padding: "10px 12px",
							display: "flex",
							alignItems: "center",
							justifyContent: "space-between",
							gap: 10,
							flexWrap: "wrap"
						},
						children: [/* @__PURE__ */ E("div", {
							style: {
								fontSize: 12.5,
								color: "var(--text-secondary)"
							},
							children: g ? `已载入 ${g.name}（${g.sourceType === "html" ? "HTML" : "Markdown"}，共${g.content.length}字符）` : "尚未选择本地.md或.html文件"
						}), /* @__PURE__ */ D("button", {
							type: "button",
							className: "hub-btn",
							style: {
								height: 28,
								fontSize: 12,
								padding: "0 10px"
							},
							onClick: () => void J(),
							children: [/* @__PURE__ */ E(o, { size: 13 }), /* @__PURE__ */ E("span", { children: "选择本地文件" })]
						})]
					}), g ? /* @__PURE__ */ E("textarea", {
						className: "tool-input",
						rows: 5,
						style: {
							fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace",
							fontSize: 12
						},
						value: g.content,
						onChange: (e) => _((t) => t ? {
							...t,
							content: e.target.value
						} : null)
					}) : null]
				}),
				/* @__PURE__ */ D("div", {
					className: "tool-option-card",
					style: {
						padding: "12px",
						display: "flex",
						flexDirection: "column",
						gap: 10
					},
					children: [
						/* @__PURE__ */ D("div", {
							className: "tool-form-row",
							children: [/* @__PURE__ */ D("label", {
								className: "tool-field",
								style: { minWidth: 160 },
								children: [/* @__PURE__ */ E("span", { children: "文档标题（可选）" }), /* @__PURE__ */ E("input", {
									type: "text",
									className: "tool-input",
									placeholder: "用于页眉与默认PDF文件名",
									value: y,
									onChange: (e) => b(e.target.value)
								})]
							}), /* @__PURE__ */ D("div", {
								className: "tool-field",
								style: { minWidth: 210 },
								children: [/* @__PURE__ */ E("span", { children: "排版风格" }), /* @__PURE__ */ E("div", {
									className: "tool-seg-group",
									children: [
										["clean", "极简文档"],
										["academic", "学术论文"],
										["report", "商务报告"]
									].map(([e, t]) => /* @__PURE__ */ E("button", {
										type: "button",
										className: `tool-seg-btn${x === e ? " is-active" : ""}`,
										onClick: () => S(e),
										children: t
									}, e))
								})]
							})]
						}),
						/* @__PURE__ */ D("div", {
							className: "tool-form-row",
							style: { alignItems: "flex-end" },
							children: [
								/* @__PURE__ */ D("div", {
									className: "tool-field",
									style: { minWidth: 170 },
									children: [/* @__PURE__ */ E("span", { children: "纸张规格" }), /* @__PURE__ */ E("div", {
										className: "tool-seg-group",
										children: [
											"A4",
											"Letter",
											"A5"
										].map((e) => /* @__PURE__ */ E("button", {
											type: "button",
											className: `tool-seg-btn${C === e ? " is-active" : ""}`,
											onClick: () => w(e),
											children: e
										}, e))
									})]
								}),
								/* @__PURE__ */ D("div", {
									className: "tool-field",
									style: { minWidth: 120 },
									children: [/* @__PURE__ */ E("span", { children: "页面方向" }), /* @__PURE__ */ D("div", {
										className: "tool-seg-group",
										children: [/* @__PURE__ */ E("button", {
											type: "button",
											className: `tool-seg-btn${T ? "" : " is-active"}`,
											onClick: () => O(!1),
											children: "纵向"
										}), /* @__PURE__ */ E("button", {
											type: "button",
											className: `tool-seg-btn${T ? " is-active" : ""}`,
											onClick: () => O(!0),
											children: "横向"
										})]
									})]
								}),
								/* @__PURE__ */ D("label", {
									className: "tool-field",
									style: {
										minWidth: 96,
										maxWidth: 118
									},
									children: [/* @__PURE__ */ E("span", { children: "页边距（mm）" }), /* @__PURE__ */ E("input", {
										type: "number",
										min: 0,
										max: 50,
										className: "tool-input",
										value: k,
										onChange: (e) => M(Math.max(0, Math.min(50, Number.parseInt(e.target.value, 10) || 14)))
									})]
								})
							]
						}),
						/* @__PURE__ */ D("label", {
							className: "tool-checkbox-row",
							children: [/* @__PURE__ */ E("input", {
								type: "checkbox",
								checked: N,
								onChange: (e) => F(e.target.checked)
							}), /* @__PURE__ */ E("span", { children: "保留页面背景色、表格底纹与代码块阴影" })]
						})
					]
				}),
				B ? /* @__PURE__ */ E("div", {
					className: "tool-error-banner",
					children: B
				}) : null,
				H ? /* @__PURE__ */ E("div", {
					className: "tool-success-banner",
					children: H
				}) : null,
				G ? /* @__PURE__ */ D("div", {
					className: "tool-option-card",
					style: {
						padding: "10px 12px",
						display: "flex",
						alignItems: "center",
						justifyContent: "space-between",
						gap: 8,
						flexWrap: "wrap",
						borderColor: "rgba(5, 150, 105, 0.35)"
					},
					children: [/* @__PURE__ */ D("span", {
						style: {
							fontSize: 12.5,
							color: "var(--success)",
							fontWeight: 600
						},
						children: [
							"已生成 ",
							G.fileName,
							"（",
							P(G.bytes.byteLength),
							G.pageCount ? `，共${G.pageCount}页` : "",
							"）"
						]
					}), /* @__PURE__ */ D("div", {
						style: {
							display: "flex",
							gap: 6
						},
						children: [/* @__PURE__ */ D("button", {
							type: "button",
							className: "hub-btn hub-btn-primary",
							style: {
								height: 28,
								fontSize: 12,
								padding: "0 9px"
							},
							onClick: async () => {
								await e.document.openFromBytes(G.bytes, G.fileName, null, {
									activate: !0,
									recordRecent: !1,
									markDirty: !0
								}), n();
							},
							children: [/* @__PURE__ */ E(i, { size: 12 }), /* @__PURE__ */ E("span", { children: "在新标签页打开" })]
						}), /* @__PURE__ */ D("button", {
							type: "button",
							className: "hub-btn",
							style: {
								height: 28,
								fontSize: 12,
								padding: "0 9px"
							},
							onClick: async () => {
								await e.host.savePdfBytes(G.fileName, G.bytes) && U(`已保存 ${G.fileName}`);
							},
							children: [/* @__PURE__ */ E(d, { size: 12 }), /* @__PURE__ */ E("span", { children: "另存副本" })]
						})]
					})]
				}) : null,
				/* @__PURE__ */ D("div", {
					className: "tool-modal-actions",
					children: [
						/* @__PURE__ */ E("button", {
							type: "button",
							className: "hub-btn",
							onClick: n,
							children: "关闭"
						}),
						/* @__PURE__ */ D("button", {
							type: "button",
							className: "hub-btn",
							disabled: L,
							onClick: () => void Y("save"),
							children: [/* @__PURE__ */ E(d, { size: 14 }), /* @__PURE__ */ E("span", { children: L ? "正在生成PDF" : "生成并另存为PDF" })]
						}),
						/* @__PURE__ */ D("button", {
							type: "button",
							className: "hub-btn hub-btn-primary",
							disabled: L,
							onClick: () => void Y("open"),
							children: [/* @__PURE__ */ E(i, { size: 14 }), /* @__PURE__ */ E("span", { children: L ? "正在生成PDF" : "生成并在新标签页打开" })]
						})
					]
				})
			]
		}) : /* @__PURE__ */ D("div", {
			className: "tool-modal-stack",
			style: { gap: 10 },
			children: [/* @__PURE__ */ E(W, {
				ctx: e,
				store: t,
				onStartDrawOnPage: () => {
					let r = t.getSnapshot();
					t.setState({
						overlayEnabled: !0,
						activeTool: r.activeTool === "idle" ? "text" : r.activeTool
					}), e.slots.setActiveSidebarPanel(A), e.slots.setSidebarOpen(!0), n();
				}
			}), /* @__PURE__ */ E("div", {
				className: "tool-modal-actions",
				children: /* @__PURE__ */ E("button", {
					type: "button",
					className: "hub-btn",
					onClick: n,
					children: "关闭"
				})
			})]
		})]
	});
}
var J = {
	name: O,
	inject: [
		"document",
		"slots",
		"host",
		"commands"
	],
	apply(e) {
		let t = new B(), n = F(e.document.getSnapshot());
		t.initDocKey(n), e.commands?.registerUndoHandler?.(e, {
			id: `${O}.undo`,
			priority: 54,
			canUndo: () => t.getSnapshot().undoStack.length > 0,
			canRedo: () => t.getSnapshot().redoStack.length > 0,
			undo: () => (t.undoLast(), !0),
			redo: () => (t.redoLast(), !0)
		});
		let r = e.document.subscribe(() => {
			let r = F(e.document.getSnapshot());
			r !== n && (n = r, t.getSnapshot().busy ? t.syncDocKeyDuringApply(r) : t.switchDocKey(r));
		}), i = (e) => {
			if (e.key !== "Escape") return;
			let n = e.target;
			if (n && (n.tagName === "INPUT" || n.tagName === "TEXTAREA")) return;
			let r = t.getSnapshot();
			r.overlayEnabled && r.activeTool !== "idle" && t.setState({ activeTool: "idle" });
		};
		typeof window < "u" && window.addEventListener("keydown", i), e.effect(() => () => {
			r(), typeof window < "u" && window.removeEventListener("keydown", i), t.resetAll();
		}), e.slots.registerToolbarItem(e, {
			id: `${O}.btn`,
			pluginId: O,
			order: 75,
			label: "网页与表单",
			placement: "ribbon",
			render: () => /* @__PURE__ */ E(K, {
				ctx: e,
				store: t
			})
		}), e.slots.registerSidebarPanel(e, {
			id: A,
			pluginId: O,
			order: 75,
			title: "表单设计",
			icon: /* @__PURE__ */ E(c, { size: 15 }),
			render: () => /* @__PURE__ */ E(G, {
				ctx: e,
				store: t
			})
		}), e.slots.registerToolModal(e, {
			id: k,
			pluginId: O,
			order: 75,
			title: "网页与Markdown直转PDF及表单模板设计",
			summary: "将Markdown、HTML或网页链接直接转为PDF，并支持在当前PDF页面上可视化绘制表单域与二维码",
			requiresOpenDocument: !1,
			icon: /* @__PURE__ */ E(c, { size: 16 }),
			render: (n) => /* @__PURE__ */ E(q, {
				ctx: e,
				store: t,
				onClose: n
			})
		}), e.slots.registerPageOverlay(e, {
			id: `${O}.overlay`,
			pluginId: O,
			order: 45,
			render: (n) => /* @__PURE__ */ E(U, {
				ctx: e,
				store: t,
				info: n
			})
		});
	}
}, Y = J, X = {
	id: "ext.web-md-form-designer",
	name: "网页与Markdown直转PDF及表单模板设计",
	version: "1.0.0",
	author: "官方扩展",
	category: "pdfexpert",
	defaultEnabled: !1,
	canDisable: !0,
	summary: "支持Markdown内容、HTTPS网页与本地文档按多套排版风格直转PDF，并提供页面交互式表单域与二维码拖拽设计器。",
	capabilities: [
		"Markdown、HTTPS网页与本地文档零依赖直转PDF",
		"在PDF页面直接框选绘制5类表单域与二维码",
		"表单字段属性可视化编辑并支持Cmd/Ctrl+Z撤销"
	],
	inject: [
		"document",
		"slots",
		"host",
		"commands"
	],
	requirements: ["表单写入需要本机 Python 3.10+"],
	requiredDeps: ["python-pdf"],
	originNote: "该插件的网页与Markdown直转PDF基于Electron Chromium printToPDF实现，可视化表单域与二维码模板设计参考开源项目 pdfme/pdfme 改编实现。",
	originUrl: "https://github.com/pdfme/pdfme",
	source: "marketplace",
	plugin: J
};
export { X as default, X as manifest, Y as plugin };
