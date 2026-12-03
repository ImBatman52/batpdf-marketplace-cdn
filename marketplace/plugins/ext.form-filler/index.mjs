// @batpdf-manifest {"id":"ext.form-filler","name":"PDF表单填写与高亮","version":"1.0.0","author":"官方扩展","category":"pdfexpert","summary":"自动检测文档中的AcroForm交互式表单域并在页面上蓝色高亮显示，支持逐项填写写回与定稿平坦化。","capabilities":["页面蓝色高亮显示交互式表单域","支持文本、勾选与下拉表单项填写","写回当前文档或一键定稿平坦化"],"inject":["document","slots","host"],"requirements":["需要本机 Python 3.10+"],"requiredDeps":["python-pdf"]}
// \0batpdf-sdk:lucide-react
var e = globalThis.__BATPDF_SDK__.lucideReact, t = e.Check, n = e.CheckSquare, r = e.Eye, i = e.EyeOff, a = e.FormInput, o = e.RefreshCw, s = globalThis.__BATPDF_SDK__.React, c = s.useEffect, l = s.useMemo, u = s.useRef, d = s.useState, f = s.useSyncExternalStore;
// src/kernel/utils/platform.ts
function p(e) {
	if (typeof e == "string" && e.trim()) return e.trim();
	if (typeof window < "u" && window.batpdfHost?.platform) return window.batpdfHost.platform;
	if (typeof navigator < "u") {
		let e = navigator.platform || navigator.userAgent || "";
		if (e) return e;
	}
	return typeof process < "u" && typeof process.platform == "string" ? process.platform : "linux";
}
function m(e) {
	let t = p(e);
	return /darwin|mac/i.test(t) ? "platform-darwin" : /win/i.test(t) ? "platform-win32" : "platform-linux";
}
function h(e) {
	return m(e) === "platform-darwin";
}
function g(e, t) {
	return e ? h(t) ? e : e.replaceAll("⌘", "Ctrl+").replaceAll("⌃", "Ctrl+").replaceAll("⌥", "Alt+").replaceAll("⇧", "Shift+").replaceAll("⌫", "Del").replace(/\b(?:Command|Cmd)\+/g, "Ctrl+").replace(/\+\+/g, "+") : "";
}
// \0batpdf-sdk:react/jsx-runtime
var _ = globalThis.__BATPDF_SDK__.jsxRuntime, v = _.Fragment, y = _.jsx, b = _.jsxs, x = "ext.form-filler", S = "ext.form-filler.modal";
async function C(e, t, n, r) {
	return e.host.runPythonPdfTool({
		action: t,
		inputBytes: n,
		options: r
	});
}
function w(e) {
	return e.fingerprint ? `${e.fingerprint}#${e.revision}` : "";
}
function T(e) {
	return e.fieldType === "checkbox" || e.fieldType === "radio" ? !!e.checked : e.value ?? "";
}
function E(e, t) {
	let n = (t % 360 + 360) % 360;
	return n === 90 ? {
		x: Math.max(0, 1 - e.y - e.height),
		y: e.x,
		width: e.height,
		height: e.width
	} : n === 180 ? {
		x: Math.max(0, 1 - e.x - e.width),
		y: Math.max(0, 1 - e.y - e.height),
		width: e.width,
		height: e.height
	} : n === 270 ? {
		x: e.y,
		y: Math.max(0, 1 - e.x - e.width),
		width: e.height,
		height: e.width
	} : e;
}
var D = {
	text: "文本框",
	checkbox: "复选框",
	radio: "单选框",
	choice: "下拉列表"
}, O = class {
	ctx;
	listeners = /* @__PURE__ */ new Set();
	scanSeq = 0;
	state = {
		docKey: "",
		scanned: !1,
		loading: !1,
		saving: !1,
		highlightEnabled: !0,
		fields: [],
		draftValues: {},
		focusedFieldId: null,
		focusNonce: 0,
		errorMsg: null,
		statusMsg: null
	};
	constructor(e) {
		this.ctx = e;
	}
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
	syncDocumentKey(e) {
		e !== this.state.docKey && (this.scanSeq += 1, this.setState({
			docKey: e,
			scanned: !1,
			loading: !1,
			fields: [],
			draftValues: {},
			focusedFieldId: null,
			errorMsg: null,
			statusMsg: null
		}));
	}
	setHighlightEnabled(e) {
		this.setState({ highlightEnabled: e }), e && !this.state.scanned && !this.state.loading && this.scanFields();
	}
	focusField(e) {
		this.setState({
			focusedFieldId: e,
			focusNonce: this.state.focusNonce + 1
		});
	}
	updateFieldValue(e, t) {
		if (e.readonly) return;
		let n = { ...this.state.draftValues };
		if (e.fieldType === "radio" && t === !0) for (let t of this.state.fields) t.fieldType === "radio" && t.name === e.name && (n[t.id] = t.id === e.id);
		else n[e.id] = t;
		this.setState({
			draftValues: n,
			errorMsg: null,
			statusMsg: null
		});
	}
	resetDrafts() {
		let e = {};
		for (let t of this.state.fields) e[t.id] = T(t);
		this.setState({
			draftValues: e,
			errorMsg: null,
			statusMsg: null
		});
	}
	getDirtyFields() {
		return this.state.fields.filter((e) => {
			if (e.readonly) return !1;
			let t = this.state.draftValues[e.id];
			return t !== void 0 && t !== T(e);
		});
	}
	async scanFields(e) {
		let t = this.ctx.document.getSnapshot(), n = w(t);
		if (!t.isOpen || !n) {
			this.syncDocumentKey("");
			return;
		}
		let r = this.ctx.document.getRawBytes();
		if (!r) return;
		let i = ++this.scanSeq;
		this.setState({
			docKey: n,
			loading: !0,
			errorMsg: null,
			...e?.preserveStatus ? {} : { statusMsg: null }
		});
		try {
			let t = await C(this.ctx, "form-fields", r, { mode: "list" });
			if (i !== this.scanSeq) return;
			if (!t?.ok) {
				this.setState({
					loading: !1,
					scanned: !e?.silent,
					errorMsg: e?.silent ? null : t?.error || "检测PDF表单域失败"
				});
				return;
			}
			let n = t.data ?? t.meta, a = Array.isArray(n?.fields) ? n.fields : [], o = {};
			for (let e of a) o[e.id] = T(e);
			this.setState({
				loading: !1,
				scanned: !0,
				fields: a,
				draftValues: o,
				errorMsg: null
			});
		} catch (t) {
			if (i !== this.scanSeq) return;
			this.setState({
				loading: !1,
				scanned: !e?.silent,
				errorMsg: e?.silent ? null : t instanceof Error ? t.message : "检测PDF表单域失败"
			});
		}
	}
	async applyFormValues(e) {
		if (this.state.saving || this.state.loading) return;
		let t = this.ctx.document.getSnapshot();
		if (!t.isOpen) return;
		let n = this.getDirtyFields();
		if (n.length === 0 && !e.flatten) {
			this.setState({ errorMsg: "尚未修改任何表单项，请先填写内容或勾选定稿平坦化" });
			return;
		}
		let r = new Set(n.map((e) => e.id)), i = new Set(n.filter((e) => e.fieldType === "radio").map((e) => e.name)), a = {}, o = /* @__PURE__ */ new Map();
		for (let e of this.state.fields) o.set(e.name, (o.get(e.name) || 0) + 1);
		for (let e of this.state.fields) {
			if (e.readonly || !r.has(e.id) && !(e.fieldType === "radio" && i.has(e.name))) continue;
			let t = this.state.draftValues[e.id];
			t !== void 0 && ((o.get(e.name) || 0) === 1 && e.name && (a[e.name] = t), a[e.id] = t);
		}
		let s = e.saveAsNew ? null : this.ctx.document.acquireHandle(), c = s ? this.ctx.document.getRawBytesFor(s) : this.ctx.document.getRawBytes();
		if (c) {
			this.setState({
				saving: !0,
				errorMsg: null,
				statusMsg: null
			});
			try {
				let n = await C(this.ctx, "form-fields", c, {
					mode: "fill",
					values: a,
					flatten: e.flatten
				});
				if (!n?.ok || !n.outputBytes) {
					this.setState({
						saving: !1,
						errorMsg: n?.error || "写入表单内容失败"
					});
					return;
				}
				let r = Number((n.data ?? n.meta)?.updatedCount ?? 0);
				if (e.saveAsNew) {
					let i = t.fileName.replace(/\.pdf$/i, "") || "document", a = e.flatten ? "filled_final" : "filled", o = await this.ctx.host.savePdfBytes(`${i}_${a}.pdf`, n.outputBytes);
					this.setState({
						saving: !1,
						statusMsg: o ? `已导出表单副本，更新${r}个表单域${e.flatten ? "并定稿平坦化" : ""}` : null
					});
				} else {
					await this.ctx.document.commitToHandle(s, n.outputBytes, void 0, { label: e.flatten ? "填写表单并定稿" : "填写PDF表单" });
					let t = w(this.ctx.document.getSnapshot());
					this.setState({
						docKey: t,
						saving: !1,
						statusMsg: `已写入${r}个表单域${e.flatten ? "并定稿锁定" : ""}，可按${g("Command+Z", this.ctx.host.platform)}撤销`
					}), await this.scanFields({ preserveStatus: !0 });
				}
			} catch (e) {
				this.setState({
					saving: !1,
					errorMsg: e instanceof Error ? e.message : "写入表单内容失败"
				});
			}
		}
	}
	dispose() {
		this.scanSeq += 1, this.listeners.clear();
	}
};
function k({ ctx: e, store: n, info: r }) {
	let i = f((t) => e.document.subscribe(t), () => e.document.getSnapshot()), a = f((e) => n.subscribe(e), () => n.getSnapshot()), o = l(() => a.fields.filter((e) => e.pageNumber === r.pageNumber), [a.fields, r.pageNumber]);
	return !a.highlightEnabled || o.length === 0 ? null : /* @__PURE__ */ y("div", {
		style: {
			position: "absolute",
			inset: 0,
			pointerEvents: "none",
			zIndex: 18
		},
		children: o.map((o) => {
			let s = E(o.rect, i.pageRotationDelta || 0), c = a.draftValues[o.id], l = !o.readonly && c !== void 0 && c !== T(o), u = a.focusedFieldId === o.id;
			return /* @__PURE__ */ y("button", {
				type: "button",
				title: `${o.label || o.name || D[o.fieldType]}（${D[o.fieldType]}${o.readonly ? "，只读" : "，点击填写"}）`,
				onClick: (t) => {
					t.preventDefault(), t.stopPropagation(), o.readonly || o.fieldType !== "checkbox" && o.fieldType !== "radio" || n.updateFieldValue(o, o.fieldType === "radio" || !(c ?? o.checked)), n.focusField(o.id), e.slots.openToolModal(S);
				},
				style: {
					position: "absolute",
					left: `${s.x * 100}%`,
					top: `${s.y * 100}%`,
					width: `${Math.max(.012, s.width) * 100}%`,
					height: `${Math.max(.012, s.height) * 100}%`,
					pointerEvents: "auto",
					cursor: o.readonly ? "default" : "pointer",
					padding: "0 3px",
					margin: 0,
					boxSizing: "border-box",
					borderRadius: 3,
					border: u ? "2px solid #1d4ed8" : l ? "1.5px solid #0284c7" : "1.5px solid rgba(37, 99, 235, 0.58)",
					backgroundColor: u ? "rgba(37, 99, 235, 0.24)" : l ? "rgba(14, 165, 233, 0.22)" : "rgba(37, 99, 235, 0.13)",
					boxShadow: u ? "0 0 0 2px rgba(37, 99, 235, 0.22)" : "none",
					display: "flex",
					alignItems: "center",
					justifyContent: o.fieldType === "checkbox" || o.fieldType === "radio" ? "center" : "flex-start",
					overflow: "hidden",
					color: "#1e3a8a",
					fontSize: Math.max(9, Math.min(13, Math.round(s.height * r.height * .6))),
					lineHeight: 1,
					textAlign: "left",
					whiteSpace: "nowrap",
					textOverflow: "ellipsis",
					transition: "background-color 120ms ease, border-color 120ms ease"
				},
				children: o.fieldType === "checkbox" || o.fieldType === "radio" ? c ? /* @__PURE__ */ y(t, { size: Math.max(10, Math.min(14, Math.round(s.height * r.height * .72))) }) : null : l && typeof c == "string" && c ? /* @__PURE__ */ y("span", {
					style: {
						overflow: "hidden",
						textOverflow: "ellipsis"
					},
					children: c
				}) : null
			}, o.id);
		})
	});
}
function A({ ctx: e, store: t }) {
	let n = f((t) => e.document.subscribe(t), () => e.document.getSnapshot()), o = f((e) => t.subscribe(e), () => t.getSnapshot()), s = f((t) => e.slots.subscribe(t), () => e.slots.getActiveToolModalId()), l = w(n);
	if (c(() => {
		let e = t.getSnapshot().docKey;
		t.syncDocumentKey(l), n.isOpen && l && l !== e && t.getSnapshot().highlightEnabled && t.scanFields({ silent: !0 });
	}, [
		n.isOpen,
		l,
		t
	]), !n.isOpen) return null;
	let u = s === S, d = o.fields.length;
	return /* @__PURE__ */ b("div", {
		style: {
			display: "inline-flex",
			alignItems: "center",
			gap: 4
		},
		children: [/* @__PURE__ */ b("button", {
			type: "button",
			className: `toolbar-plugin-btn${u ? " is-active" : ""}`,
			title: "识别并填写PDF交互式表单域",
			onClick: () => {
				!o.scanned && !o.loading && t.scanFields(), e.slots.openToolModal(u ? null : S);
			},
			children: [/* @__PURE__ */ y(a, { size: 15 }), /* @__PURE__ */ y("span", { children: d > 0 ? `表单填写(${d})` : "表单填写" })]
		}), /* @__PURE__ */ b("button", {
			type: "button",
			className: `toolbar-plugin-btn${o.highlightEnabled ? " is-active" : ""}`,
			title: "在页面上高亮显示可填写的PDF表单域",
			onClick: () => t.setHighlightEnabled(!o.highlightEnabled),
			children: [y(o.highlightEnabled ? r : i, { size: 14 }), /* @__PURE__ */ y("span", { children: "高亮表单域" })]
		})]
	});
}
function j({ ctx: e, store: t, onClose: r }) {
	let i = f((t) => e.document.subscribe(t), () => e.document.getSnapshot()), a = f((e) => t.subscribe(e), () => t.getSnapshot()), [s, l] = d("all"), [p, m] = d(!1), h = u({});
	if (c(() => {
		i.isOpen && !a.scanned && !a.loading && t.scanFields();
	}, [
		i.isOpen,
		a.scanned,
		a.loading,
		t
	]), c(() => {
		if (!a.focusedFieldId) return;
		let e = a.fields.find((e) => e.id === a.focusedFieldId);
		e && s === "current" && e.pageNumber !== i.currentPage && l("all");
		let t = window.setTimeout(() => {
			let e = a.focusedFieldId ? h.current[a.focusedFieldId] : null;
			e && (e.scrollIntoView({
				behavior: "smooth",
				block: "center"
			}), e.querySelector("input, select")?.focus());
		}, 60);
		return () => window.clearTimeout(t);
	}, [
		a.focusedFieldId,
		a.focusNonce,
		a.fields,
		s,
		i.currentPage
	]), !i.isOpen) return /* @__PURE__ */ y("p", {
		className: "sidebar-empty",
		children: "请先打开一个PDF文档后再检测或填写表单。"
	});
	let g = s === "current" ? a.fields.filter((e) => e.pageNumber === i.currentPage) : a.fields, _ = t.getDirtyFields().length;
	return /* @__PURE__ */ b("div", {
		className: "tool-modal-stack",
		children: [
			/* @__PURE__ */ b("div", {
				style: {
					display: "flex",
					alignItems: "center",
					justifyContent: "space-between",
					gap: 10,
					flexWrap: "wrap"
				},
				children: [/* @__PURE__ */ b("div", {
					className: "tool-seg-group",
					children: [/* @__PURE__ */ b("button", {
						type: "button",
						className: `tool-seg-btn${s === "all" ? " is-active" : ""}`,
						onClick: () => l("all"),
						children: [
							"全部表单域（",
							a.fields.length,
							"）"
						]
					}), /* @__PURE__ */ b("button", {
						type: "button",
						className: `tool-seg-btn${s === "current" ? " is-active" : ""}`,
						onClick: () => l("current"),
						children: [
							"仅第",
							i.currentPage,
							"页"
						]
					})]
				}), /* @__PURE__ */ b("div", {
					style: {
						display: "inline-flex",
						alignItems: "center",
						gap: 8
					},
					children: [/* @__PURE__ */ b("label", {
						className: "tool-checkbox-row",
						children: [/* @__PURE__ */ y("input", {
							type: "checkbox",
							checked: a.highlightEnabled,
							onChange: (e) => t.setHighlightEnabled(e.target.checked)
						}), /* @__PURE__ */ y("span", { children: "高亮表单域" })]
					}), /* @__PURE__ */ b("button", {
						type: "button",
						className: "hub-btn",
						style: {
							height: 30,
							fontSize: 12.5
						},
						disabled: a.loading || a.saving,
						onClick: () => void t.scanFields(),
						children: [/* @__PURE__ */ y(o, { size: 13 }), /* @__PURE__ */ y("span", { children: a.loading ? "正在检测" : "重新检测" })]
					})]
				})]
			}),
			a.loading ? /* @__PURE__ */ y("div", {
				style: {
					padding: "26px 16px",
					borderRadius: 10,
					backgroundColor: "var(--bg-chrome)",
					border: "1px solid var(--border-subtle)",
					textAlign: "center",
					color: "var(--text-secondary)",
					fontSize: 13
				},
				children: "正在扫描当前文档中的交互式PDF表单域"
			}) : a.fields.length === 0 ? /* @__PURE__ */ y("div", {
				style: {
					padding: "24px 16px",
					borderRadius: 10,
					backgroundColor: "var(--bg-chrome)",
					border: "1px solid var(--border-subtle)",
					textAlign: "center",
					color: "var(--text-secondary)",
					fontSize: 13,
					lineHeight: 1.6
				},
				children: "当前PDF未检测到AcroForm交互式表单域。静态表格文档可使用“PDF内容直接编辑”在页面上直接录入文字。"
			}) : g.length === 0 ? /* @__PURE__ */ b("div", {
				style: {
					padding: "20px 16px",
					borderRadius: 10,
					backgroundColor: "var(--bg-chrome)",
					border: "1px solid var(--border-subtle)",
					textAlign: "center",
					color: "var(--text-secondary)",
					fontSize: 13
				},
				children: [
					"当前第",
					i.currentPage,
					"页不含表单域，可切换至“全部表单域”查看其余页面。"
				]
			}) : /* @__PURE__ */ y("div", {
				style: {
					display: "flex",
					flexDirection: "column",
					gap: 8,
					maxHeight: 340,
					overflowY: "auto",
					paddingRight: 2
				},
				children: g.map((n) => {
					let r = a.draftValues[n.id] ?? T(n), i = a.focusedFieldId === n.id, o = !n.readonly && r !== T(n), s = n.label || n.name || `表单项${n.id}`;
					return /* @__PURE__ */ b("div", {
						ref: (e) => {
							h.current[n.id] = e;
						},
						className: `tool-option-card${i ? " is-selected" : ""}`,
						style: {
							padding: "10px 12px",
							display: "flex",
							flexDirection: "column",
							gap: 8
						},
						onClick: () => t.focusField(n.id),
						children: [/* @__PURE__ */ b("div", {
							style: {
								display: "flex",
								alignItems: "center",
								justifyContent: "space-between",
								gap: 8,
								flexWrap: "wrap"
							},
							children: [/* @__PURE__ */ b("div", {
								style: {
									display: "flex",
									alignItems: "center",
									gap: 6,
									flexWrap: "wrap"
								},
								children: [
									/* @__PURE__ */ y("span", {
										style: {
											fontSize: 13,
											fontWeight: 600,
											color: "var(--text-primary)"
										},
										children: s
									}),
									/* @__PURE__ */ y("span", {
										style: {
											fontSize: 11,
											padding: "1px 7px",
											borderRadius: 999,
											backgroundColor: "rgba(37, 99, 235, 0.12)",
											color: "#1d4ed8",
											fontWeight: 500
										},
										children: D[n.fieldType]
									}),
									/* @__PURE__ */ b("span", {
										style: {
											fontSize: 11.5,
											color: "var(--text-muted)"
										},
										children: [
											"第",
											n.pageNumber,
											"页"
										]
									}),
									n.readonly ? /* @__PURE__ */ y("span", {
										style: {
											fontSize: 11,
											padding: "1px 6px",
											borderRadius: 4,
											backgroundColor: "var(--bg-hover)",
											color: "var(--text-muted)"
										},
										children: "只读"
									}) : null,
									o ? /* @__PURE__ */ y("span", {
										style: {
											fontSize: 11,
											padding: "1px 6px",
											borderRadius: 4,
											backgroundColor: "rgba(5, 150, 105, 0.12)",
											color: "var(--success)"
										},
										children: "已修改"
									}) : null
								]
							}), /* @__PURE__ */ b("button", {
								type: "button",
								className: "hub-btn",
								style: {
									height: 24,
									fontSize: 11.5,
									padding: "0 8px"
								},
								onClick: (r) => {
									r.stopPropagation(), t.focusField(n.id), e.document.goToPage(n.pageNumber);
								},
								children: [
									"定位第",
									n.pageNumber,
									"页"
								]
							})]
						}), n.fieldType === "checkbox" ? /* @__PURE__ */ b("label", {
							className: "tool-checkbox-row",
							children: [/* @__PURE__ */ y("input", {
								type: "checkbox",
								disabled: n.readonly,
								checked: !!r,
								onChange: (e) => t.updateFieldValue(n, e.target.checked)
							}), /* @__PURE__ */ y("span", { children: r ? "已勾选" : "未勾选" })]
						}) : n.fieldType === "radio" ? /* @__PURE__ */ b("label", {
							className: "tool-checkbox-row",
							children: [/* @__PURE__ */ y("input", {
								type: "radio",
								name: `wps-form-radio-${n.name}`,
								disabled: n.readonly,
								checked: !!r,
								onChange: () => t.updateFieldValue(n, !0)
							}), /* @__PURE__ */ b("span", { children: [r ? "已选中该单选项" : "选择该单选项", n.value ? `（${n.value}）` : ""] })]
						}) : n.fieldType === "choice" && n.options.length > 0 ? /* @__PURE__ */ b("select", {
							className: "tool-input",
							disabled: n.readonly,
							value: String(r),
							onChange: (e) => t.updateFieldValue(n, e.target.value),
							children: [n.options.includes(String(r)) ? null : /* @__PURE__ */ y("option", {
								value: String(r),
								children: String(r) || "请选择选项"
							}), n.options.map((e) => /* @__PURE__ */ y("option", {
								value: e,
								children: e
							}, e))]
						}) : /* @__PURE__ */ y("input", {
							type: "text",
							className: "tool-input",
							disabled: n.readonly,
							placeholder: n.readonly ? "只读文本域" : "输入表单内容",
							value: String(r),
							onChange: (e) => t.updateFieldValue(n, e.target.value)
						})]
					}, n.id);
				})
			}),
			a.fields.length > 0 ? /* @__PURE__ */ b("div", {
				style: {
					display: "flex",
					alignItems: "center",
					justifyContent: "space-between",
					gap: 10,
					flexWrap: "wrap"
				},
				children: [/* @__PURE__ */ b("label", {
					className: "tool-checkbox-row",
					children: [/* @__PURE__ */ y("input", {
						type: "checkbox",
						checked: p,
						onChange: (e) => m(e.target.checked)
					}), /* @__PURE__ */ y("span", { children: "填写并定稿平坦化（锁定表单内容不再可编辑）" })]
				}), _ > 0 ? /* @__PURE__ */ b("button", {
					type: "button",
					className: "hub-btn",
					style: {
						height: 26,
						fontSize: 12,
						padding: "0 9px"
					},
					onClick: () => t.resetDrafts(),
					children: [
						"还原未保存修改（",
						_,
						"项）"
					]
				}) : null]
			}) : null,
			a.errorMsg ? /* @__PURE__ */ y("div", {
				className: "tool-error-banner",
				children: a.errorMsg
			}) : null,
			a.statusMsg ? /* @__PURE__ */ y("div", {
				className: "tool-success-banner",
				children: a.statusMsg
			}) : null,
			/* @__PURE__ */ b("div", {
				className: "tool-modal-actions",
				children: [/* @__PURE__ */ y("button", {
					type: "button",
					className: "hub-btn",
					onClick: r,
					children: "关闭"
				}), a.fields.length > 0 ? /* @__PURE__ */ b(v, { children: [/* @__PURE__ */ y("button", {
					type: "button",
					className: "hub-btn",
					disabled: a.saving || a.loading,
					onClick: () => void t.applyFormValues({
						flatten: p,
						saveAsNew: !0
					}),
					children: "另存填写副本"
				}), /* @__PURE__ */ b("button", {
					type: "button",
					className: "hub-btn hub-btn-primary",
					disabled: a.saving || a.loading,
					onClick: () => void t.applyFormValues({
						flatten: p,
						saveAsNew: !1
					}),
					children: [/* @__PURE__ */ y(n, { size: 14 }), /* @__PURE__ */ y("span", { children: a.saving ? "正在写入" : p ? "写入并定稿平坦化" : "写入当前文档" })]
				})] }) : null]
			})
		]
	});
}
var M = {
	name: x,
	inject: [
		"document",
		"slots",
		"host"
	],
	apply(e) {
		let t = new O(e);
		e.effect(() => () => {
			t.dispose();
		}), e.slots.registerToolbarItem(e, {
			id: `${x}.btn`,
			pluginId: x,
			order: 69,
			label: "表单填写",
			placement: "ribbon",
			render: () => /* @__PURE__ */ y(A, {
				ctx: e,
				store: t
			})
		}), e.slots.registerPageOverlay(e, {
			id: `${x}.overlay`,
			pluginId: x,
			order: 36,
			render: (n) => /* @__PURE__ */ y(k, {
				ctx: e,
				store: t,
				info: n
			})
		}), e.slots.registerToolModal(e, {
			id: S,
			pluginId: x,
			order: 69,
			title: "PDF表单填写与高亮",
			summary: "自动识别文档中的交互式表单域并在页面上蓝色高亮显示，支持逐项填写与定稿平坦化",
			requiresOpenDocument: !0,
			icon: /* @__PURE__ */ y(a, { size: 16 }),
			render: (n) => /* @__PURE__ */ y(j, {
				ctx: e,
				store: t,
				onClose: n
			})
		}), e.slots.registerContextMenuItem(e, {
			id: `${x}.ctx-open`,
			pluginId: x,
			group: "edit",
			order: 48,
			scopes: ["page"],
			label: "识别并填写PDF表单域",
			onSelect: () => {
				e.slots.openToolModal(S);
			}
		});
	}
}, N = M, P = {
	id: "ext.form-filler",
	name: "PDF表单填写与高亮",
	version: "1.0.0",
	author: "官方扩展",
	category: "pdfexpert",
	defaultEnabled: !1,
	canDisable: !0,
	summary: "自动检测文档中的AcroForm交互式表单域并在页面上蓝色高亮显示，支持逐项填写写回与定稿平坦化。",
	capabilities: [
		"页面蓝色高亮显示交互式表单域",
		"支持文本、勾选与下拉表单项填写",
		"写回当前文档或一键定稿平坦化"
	],
	inject: [
		"document",
		"slots",
		"host"
	],
	requirements: ["需要本机 Python 3.10+"],
	requiredDeps: ["python-pdf"],
	source: "marketplace",
	plugin: M
};
export { P as default, P as manifest, N as plugin };
