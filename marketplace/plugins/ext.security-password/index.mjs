// @batpdf-manifest {"id":"ext.security-password","name":"密码加密与解锁","version":"1.0.0","author":"官方扩展","category":"ilovepdf","summary":"支持256位AES双密码加密与打印复制权限控制、随机强密码生成、密码解锁以及元数据查看清理。","capabilities":["256位AES加密与权限限制","随机强密码与输入密码解锁","PDF元数据查看编辑与一键清理"],"inject":["document","slots","host"],"requirements":["需要本机 Python 3.10+"],"requiredDeps":["python-pdf"]}
// \0batpdf-sdk:lucide-react
var e = globalThis.__BATPDF_SDK__.lucideReact, t = e.Check, n = e.Copy, r = e.Eye, i = e.EyeOff, a = e.FileText, o = e.FolderOpen, s = e.KeyRound, c = e.Lock, ee = e.RefreshCw, te = e.Trash2, ne = e.Unlock, re = globalThis.__BATPDF_SDK__.pdfLib.PDFDocument, l = globalThis.__BATPDF_SDK__.React, ie = l.useEffect, u = l.useState, ae = l.useSyncExternalStore, d = globalThis.__BATPDF_SDK__.jsxRuntime, oe = d.Fragment, f = d.jsx, p = d.jsxs, m = "ext.security-password.modal", h = {
	title: "",
	author: "",
	subject: "",
	keywords: "",
	creator: "",
	producer: ""
};
function se(e) {
	if (!e) return {
		label: "未输入",
		percent: 0,
		color: "var(--border-strong)"
	};
	let t = 0;
	return e.length >= 8 && t++, e.length >= 12 && t++, /[a-z]/.test(e) && /[A-Z]/.test(e) && t++, /\d/.test(e) && t++, /[^a-zA-Z0-9]/.test(e) && t++, t <= 1 ? {
		label: "较弱",
		percent: 25,
		color: "var(--danger)"
	} : t === 2 ? {
		label: "一般",
		percent: 50,
		color: "#D97706"
	} : t === 3 || t === 4 ? {
		label: "较强",
		percent: 75,
		color: "var(--accent)"
	} : {
		label: "高强度",
		percent: 100,
		color: "var(--success)"
	};
}
function ce(e = 16) {
	let t = new Uint32Array(e);
	crypto.getRandomValues(t);
	let n = "";
	for (let r = 0; r < e; r++) n += "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789!@#$%&*?"[t[r] % 65];
	return n;
}
function g({ ctx: e }) {
	let t = ae((t) => e.slots.subscribe(t), () => e.slots.getActiveToolModalId()) === m;
	return /* @__PURE__ */ p("button", {
		type: "button",
		className: `toolbar-plugin-btn${t ? " is-active" : ""}`,
		title: "PDF密码加密保护、解锁与元数据清理",
		onClick: () => e.slots.openToolModal(t ? null : m),
		children: [/* @__PURE__ */ f(c, { size: 15 }), /* @__PURE__ */ f("span", { children: "加密解锁" })]
	});
}
function _({ ctx: e, onClose: l }) {
	let d = ae((t) => e.document.subscribe(t), () => e.document.getSnapshot()), [m, g] = u("encrypt"), [_, v] = u(d.isOpen ? "current" : "picked"), [y, b] = u(null), [x, S] = u(""), [C, w] = u(""), [T, le] = u(""), [E, ue] = u(!0), [D, de] = u(!0), [O, fe] = u(!0), [k, pe] = u(!1), [me, A] = u(!1), [he, j] = u(!1), [M, N] = u(null), [P, F] = u(null), [I, ge] = u(null), [L, _e] = u(""), [R, ve] = u(!1), [z, ye] = u(!1), [be, B] = u(null), [V, H] = u(null), [U, xe] = u(d.isOpen ? "current" : "picked"), [W, Se] = u(null), [G, K] = u(h), [Ce, we] = u(!0), [q, Te] = u(!1), [Ee, J] = u(null), [De, Y] = u(null), X = (() => {
		if (_ === "current" && d.isOpen) {
			let t = e.document.getRawBytes();
			if (t) return {
				name: d.fileName || "当前文档.pdf",
				bytes: t
			};
		}
		return y;
	})(), Z = (() => {
		if (U === "current" && d.isOpen) {
			let t = e.document.getRawBytes();
			if (t) return {
				name: d.fileName || "当前文档.pdf",
				bytes: t
			};
		}
		return W;
	})();
	ie(() => {
		if (m !== "metadata") return;
		let t = !1, n = U === "current" && d.isOpen ? e.document.getRawBytes() : W?.bytes ?? null;
		if (!n) K(h);
		else return (async () => {
			try {
				if (e.host.isElectron) {
					let r = await e.host.runPythonPdfTool({
						action: "inspect-security",
						inputBytes: n
					});
					if (!t && r.ok) {
						let e = r.data?.metadata || {};
						K({
							title: e.title ?? "",
							author: e.author ?? "",
							subject: e.subject ?? "",
							keywords: e.keywords ?? "",
							creator: e.creator ?? "",
							producer: e.producer ?? ""
						}), J(null);
						return;
					}
				}
				let r = await re.load(n, { updateMetadata: !1 });
				if (t) return;
				K({
					title: r.getTitle() ?? "",
					author: r.getAuthor() ?? "",
					subject: r.getSubject() ?? "",
					keywords: r.getKeywords() ?? "",
					creator: r.getCreator() ?? "",
					producer: r.getProducer() ?? ""
				}), J(null);
			} catch {
				t || J("无法读取该PDF的元数据信息");
			}
		})(), () => {
			t = !0;
		};
	}, [
		e,
		m,
		U,
		d.isOpen,
		d.fingerprint,
		W
	]);
	let Oe = async () => {
		N(null), F(null);
		let t = (await e.host.pickMultipleFiles({
			accept: ".pdf,application/pdf",
			extensions: ["pdf"],
			title: "选择需要加密的PDF文件"
		}))[0];
		t && (v("picked"), b({
			name: t.name,
			bytes: t.bytes
		}));
	}, ke = () => {
		let e = ce(16);
		S(e), w(e), pe(!0), A(!1);
	}, Ae = async () => {
		x && (await navigator.clipboard.writeText(x), A(!0), setTimeout(() => A(!1), 1800));
	}, je = async () => {
		if (N(null), F(null), !X) N("请先打开PDF文档或选择本地文件");
		else if (!x) N("请设置打开文档密码");
		else if (x !== C) N("两次输入的打开密码不一致");
		else {
			j(!0);
			try {
				let t, n;
				if (e.host.isElectron) {
					let r = await e.host.runPythonPdfTool({
						action: "encrypt-pdf",
						inputBytes: X.bytes,
						options: {
							userPassword: x,
							ownerPassword: T || x,
							allowPrint: E,
							allowCopy: D,
							allowModify: O
						}
					});
					r.ok && r.outputBytes ? t = r.outputBytes : n = r.error;
				}
				if (!t) {
					let r = await e.host.runNativePdfTool({
						action: "encrypt",
						inputBytes: X.bytes,
						options: {
							userPassword: x,
							ownerPassword: T || x,
							allowPrint: E,
							allowCopy: D,
							allowModify: O
						}
					});
					r.ok && r.outputBytes ? t = r.outputBytes : n ||= r.error;
				}
				if (!t) {
					N(n || "PDF AES-256加密失败");
					return;
				}
				let r = `${X.name.replace(/\.pdf$/i, "") || "文档"}_已加密.pdf`;
				await e.host.saveBinaryFile(r, t, [{
					name: "PDF文件",
					extensions: ["pdf"]
				}]) && F(`已生成并保存AES-256加密文件${r}`);
			} catch (e) {
				N(e instanceof Error ? e.message : "PDF加密出现异常");
			} finally {
				j(!1);
			}
		}
	}, Me = async () => {
		B(null), H(null);
		let t = (await e.host.pickMultipleFiles({
			accept: ".pdf,application/pdf",
			extensions: ["pdf"],
			title: "选择需要解锁的加密PDF"
		}))[0];
		t && ge({
			name: t.name,
			bytes: t.bytes
		});
	}, Ne = async () => {
		if (B(null), H(null), !I) B("请先选择待解锁的PDF文件");
		else {
			ye(!0);
			try {
				let t, n;
				if (e.host.isElectron) {
					let r = await e.host.runPythonPdfTool({
						action: "decrypt-pdf",
						inputBytes: I.bytes,
						options: { password: L }
					});
					r.ok && r.outputBytes ? t = r.outputBytes : n = r.error;
				}
				if (!t && !/密码错误/.test(n || "")) {
					let r = await e.host.runNativePdfTool({
						action: "decrypt",
						inputBytes: I.bytes,
						options: { password: L }
					});
					r.ok && r.outputBytes ? t = r.outputBytes : n ||= r.error;
				}
				if (!t) {
					B(n || "解锁失败，请检查文档密码是否正确");
					return;
				}
				let r = `${I.name.replace(/\.pdf$/i, "") || "文档"}_已解锁.pdf`;
				H({
					name: r,
					bytes: t
				});
			} catch (e) {
				B(e instanceof Error ? e.message : "PDF解锁出现异常");
			} finally {
				ye(!1);
			}
		}
	}, Pe = async () => {
		J(null), Y(null);
		let t = (await e.host.pickMultipleFiles({
			accept: ".pdf,application/pdf",
			extensions: ["pdf"],
			title: "选择要查看或清理元数据的PDF文件"
		}))[0];
		t && (xe("picked"), Se({
			name: t.name,
			bytes: t.bytes
		}));
	}, Q = async (t, n, r = !1) => {
		J(null), Y(null);
		let i = U === "current" && d.isOpen, a = i ? e.document.acquireHandle?.() : null, o = a ? e.document.getRawBytesFor?.(a) ?? e.document.getRawBytes() : Z?.bytes ?? null;
		if (!o || !Z) {
			J("请先打开PDF文档或选择本地文件");
			return;
		}
		let s = n ?? G;
		Te(!0);
		try {
			let n;
			if (e.host.isElectron) {
				let t = await e.host.runPythonPdfTool({
					action: "update-metadata",
					inputBytes: o,
					options: {
						scrubMetadata: r || Ce && Object.values(s).every((e) => !e.trim()),
						metadata: {
							title: s.title.trim(),
							author: s.author.trim(),
							subject: s.subject.trim(),
							keywords: s.keywords.trim(),
							creator: s.creator.trim(),
							producer: s.producer.trim()
						}
					}
				});
				t.ok && t.outputBytes && (n = t.outputBytes);
			}
			if (!n) {
				let e = await re.load(o, { updateMetadata: !1 });
				e.setTitle(s.title.trim()), e.setAuthor(s.author.trim()), e.setSubject(s.subject.trim());
				let t = s.keywords.split(/[,，;；\s]+/).map((e) => e.trim()).filter(Boolean);
				e.setKeywords(t), e.setCreator(s.creator.trim()), e.setProducer(s.producer.trim()), n = await e.save({ useObjectStreams: !0 });
			}
			if (t === "apply" && i) e.document.commitToHandle && a ? await e.document.commitToHandle(a, n, void 0, { label: "更新文档元数据" }) : await e.document.replaceDocumentBytes(n), Y("已将元数据更新应用到当前文档");
			else {
				let t = `${Z.name.replace(/\.pdf$/i, "") || "文档"}_元数据已更新.pdf`;
				await e.host.saveBinaryFile(t, n, [{
					name: "PDF文件",
					extensions: ["pdf"]
				}]) && Y(`已保存${t}`);
			}
		} catch (e) {
			J(e instanceof Error ? e.message : "写入PDF元数据失败");
		} finally {
			Te(!1);
		}
	}, $ = se(x);
	return /* @__PURE__ */ p("div", {
		style: {
			display: "flex",
			flexDirection: "column",
			gap: 14
		},
		children: [/* @__PURE__ */ p("div", {
			className: "segmented-toggle",
			style: { alignSelf: "flex-start" },
			children: [
				/* @__PURE__ */ p("button", {
					type: "button",
					className: `segmented-btn${m === "encrypt" ? " is-active" : ""}`,
					onClick: () => g("encrypt"),
					children: [/* @__PURE__ */ f(c, { size: 14 }), /* @__PURE__ */ f("span", { children: "密码加密保护" })]
				}),
				/* @__PURE__ */ p("button", {
					type: "button",
					className: `segmented-btn${m === "decrypt" ? " is-active" : ""}`,
					onClick: () => g("decrypt"),
					children: [/* @__PURE__ */ f(ne, { size: 14 }), /* @__PURE__ */ f("span", { children: "PDF密码解锁" })]
				}),
				/* @__PURE__ */ p("button", {
					type: "button",
					className: `segmented-btn${m === "metadata" ? " is-active" : ""}`,
					onClick: () => g("metadata"),
					children: [/* @__PURE__ */ f(a, { size: 14 }), /* @__PURE__ */ f("span", { children: "元数据查看与清理" })]
				})
			]
		}), m === "encrypt" ? /* @__PURE__ */ p("div", {
			style: {
				display: "flex",
				flexDirection: "column",
				gap: 12
			},
			children: [
				/* @__PURE__ */ p("div", {
					style: {
						display: "flex",
						flexWrap: "wrap",
						gap: 8,
						alignItems: "center"
					},
					children: [d.isOpen ? /* @__PURE__ */ f("button", {
						type: "button",
						className: "btn-secondary-sm",
						style: _ === "current" ? {
							borderColor: "var(--accent)",
							backgroundColor: "var(--accent-tint)",
							color: "var(--accent)"
						} : void 0,
						onClick: () => {
							v("current"), N(null), F(null);
						},
						children: "使用当前文档"
					}) : null, /* @__PURE__ */ p("button", {
						type: "button",
						className: "btn-secondary-sm",
						style: _ === "picked" && y ? {
							borderColor: "var(--accent)",
							backgroundColor: "var(--accent-tint)",
							color: "var(--accent)"
						} : void 0,
						onClick: () => void Oe(),
						children: [/* @__PURE__ */ f(o, { size: 14 }), /* @__PURE__ */ f("span", { children: "选择本地PDF" })]
					})]
				}),
				X ? /* @__PURE__ */ p("div", {
					className: "ai-test-banner",
					style: {
						backgroundColor: "var(--bg-chrome)",
						color: "var(--text-secondary)"
					},
					children: ["待加密文件", X.name]
				}) : /* @__PURE__ */ f("div", {
					className: "form-hint",
					children: "请选择本地PDF或先在阅读器中打开文档。"
				}),
				/* @__PURE__ */ p("div", {
					className: "form-field",
					children: [
						/* @__PURE__ */ p("div", {
							className: "section-header-row",
							children: [/* @__PURE__ */ f("label", {
								className: "form-label",
								htmlFor: "enc-user-pwd",
								children: "打开密码"
							}), /* @__PURE__ */ p("div", {
								style: {
									display: "flex",
									gap: 4
								},
								children: [/* @__PURE__ */ p("button", {
									type: "button",
									className: "btn-ghost-sm",
									onClick: ke,
									children: [/* @__PURE__ */ f(ee, { size: 13 }), /* @__PURE__ */ f("span", { children: "随机生成强密码" })]
								}), /* @__PURE__ */ p("button", {
									type: "button",
									className: "btn-ghost-sm",
									disabled: !x,
									onClick: () => void Ae(),
									children: [f(me ? t : n, { size: 13 }), /* @__PURE__ */ f("span", { children: me ? "已复制" : "复制密码" })]
								})]
							})]
						}),
						/* @__PURE__ */ p("div", {
							className: "input-with-action",
							children: [/* @__PURE__ */ f("input", {
								id: "enc-user-pwd",
								type: k ? "text" : "password",
								className: "form-input",
								value: x,
								onChange: (e) => S(e.target.value),
								placeholder: "输入打开文件所需密码"
							}), /* @__PURE__ */ f("button", {
								type: "button",
								className: "icon-btn",
								title: k ? "隐藏密码" : "显示密码",
								"aria-label": k ? "隐藏密码" : "显示密码",
								onClick: () => pe((e) => !e),
								children: f(k ? i : r, { size: 15 })
							})]
						}),
						x ? /* @__PURE__ */ p("div", {
							style: {
								display: "flex",
								alignItems: "center",
								gap: 8,
								marginTop: 2
							},
							children: [/* @__PURE__ */ f("div", {
								style: {
									flex: 1,
									height: 6,
									borderRadius: 999,
									backgroundColor: "var(--border-subtle)",
									overflow: "hidden"
								},
								children: /* @__PURE__ */ f("div", { style: {
									width: `${$.percent}%`,
									height: "100%",
									backgroundColor: $.color,
									transition: "width 180ms var(--ease-out)"
								} })
							}), /* @__PURE__ */ p("span", {
								className: "form-hint",
								style: {
									color: $.color,
									fontWeight: 600
								},
								children: ["密码强度", $.label]
							})]
						}) : null
					]
				}),
				/* @__PURE__ */ p("div", {
					className: "form-row-2",
					children: [/* @__PURE__ */ p("div", {
						className: "form-field",
						children: [/* @__PURE__ */ f("label", {
							className: "form-label",
							htmlFor: "enc-confirm-pwd",
							children: "确认打开密码"
						}), /* @__PURE__ */ f("input", {
							id: "enc-confirm-pwd",
							type: k ? "text" : "password",
							className: "form-input",
							value: C,
							onChange: (e) => w(e.target.value),
							placeholder: "再次输入打开密码"
						})]
					}), /* @__PURE__ */ p("div", {
						className: "form-field",
						children: [/* @__PURE__ */ f("label", {
							className: "form-label",
							htmlFor: "enc-owner-pwd",
							children: "权限密码（可选）"
						}), /* @__PURE__ */ f("input", {
							id: "enc-owner-pwd",
							type: k ? "text" : "password",
							className: "form-input",
							value: T,
							onChange: (e) => le(e.target.value),
							placeholder: "留空时默认与打开密码相同"
						})]
					})]
				}),
				/* @__PURE__ */ p("div", {
					className: "form-field",
					children: [
						/* @__PURE__ */ f("span", {
							className: "form-label",
							children: "文档使用权限"
						}),
						/* @__PURE__ */ p("div", {
							style: {
								display: "flex",
								gap: 16,
								flexWrap: "wrap"
							},
							children: [
								/* @__PURE__ */ p("label", {
									className: "checkbox-row",
									children: [/* @__PURE__ */ f("input", {
										type: "checkbox",
										checked: E,
										onChange: (e) => ue(e.target.checked)
									}), /* @__PURE__ */ f("span", { children: "允许打印" })]
								}),
								/* @__PURE__ */ p("label", {
									className: "checkbox-row",
									children: [/* @__PURE__ */ f("input", {
										type: "checkbox",
										checked: D,
										onChange: (e) => de(e.target.checked)
									}), /* @__PURE__ */ f("span", { children: "允许复制内容" })]
								}),
								/* @__PURE__ */ p("label", {
									className: "checkbox-row",
									children: [/* @__PURE__ */ f("input", {
										type: "checkbox",
										checked: O,
										onChange: (e) => fe(e.target.checked)
									}), /* @__PURE__ */ f("span", { children: "允许修改批注" })]
								})
							]
						}),
						/* @__PURE__ */ f("p", {
							className: "form-hint",
							children: "采用256位AES高强度加密保护，请妥善保管密码。"
						})
					]
				}),
				M ? /* @__PURE__ */ f("div", {
					className: "ai-test-banner is-err",
					children: M
				}) : null,
				P ? /* @__PURE__ */ f("div", {
					className: "ai-test-banner is-ok",
					children: P
				}) : null,
				/* @__PURE__ */ f("div", {
					style: {
						display: "flex",
						justifyContent: "flex-end",
						gap: 8
					},
					children: /* @__PURE__ */ f("button", {
						type: "button",
						className: "btn-primary",
						disabled: he || !X,
						onClick: () => void je(),
						children: he ? "正在加密" : "加密并另存为"
					})
				})
			]
		}) : m === "decrypt" ? /* @__PURE__ */ p("div", {
			style: {
				display: "flex",
				flexDirection: "column",
				gap: 12
			},
			children: [
				/* @__PURE__ */ p("div", {
					style: {
						display: "flex",
						gap: 8,
						alignItems: "center"
					},
					children: [/* @__PURE__ */ p("button", {
						type: "button",
						className: "btn-secondary-sm",
						onClick: () => void Me(),
						children: [/* @__PURE__ */ f(o, { size: 14 }), /* @__PURE__ */ f("span", { children: "选择加密PDF" })]
					}), I ? /* @__PURE__ */ f("span", {
						className: "form-hint",
						children: I.name
					}) : /* @__PURE__ */ f("span", {
						className: "form-hint",
						children: "支持解密受口令保护的PDF文件"
					})]
				}),
				/* @__PURE__ */ p("div", {
					className: "form-field",
					children: [/* @__PURE__ */ f("label", {
						className: "form-label",
						htmlFor: "dec-pwd",
						children: "文档密码"
					}), /* @__PURE__ */ p("div", {
						className: "input-with-action",
						children: [/* @__PURE__ */ f("input", {
							id: "dec-pwd",
							type: R ? "text" : "password",
							className: "form-input",
							value: L,
							onChange: (e) => _e(e.target.value),
							placeholder: "输入PDF打开密码或权限密码"
						}), /* @__PURE__ */ f("button", {
							type: "button",
							className: "icon-btn",
							title: R ? "隐藏密码" : "显示密码",
							"aria-label": R ? "隐藏密码" : "显示密码",
							onClick: () => ve((e) => !e),
							children: f(R ? i : r, { size: 15 })
						})]
					})]
				}),
				be ? /* @__PURE__ */ f("div", {
					className: "ai-test-banner is-err",
					children: be
				}) : null,
				V ? /* @__PURE__ */ p("div", {
					className: "ai-test-banner is-ok",
					children: ["已成功移除密码保护", V.name]
				}) : null,
				/* @__PURE__ */ p("div", {
					style: {
						display: "flex",
						justifyContent: "flex-end",
						gap: 8,
						flexWrap: "wrap"
					},
					children: [V ? /* @__PURE__ */ p(oe, { children: [/* @__PURE__ */ f("button", {
						type: "button",
						className: "btn-secondary-sm",
						onClick: async () => {
							await e.document.openFromBytes(V.bytes, V.name, null), l();
						},
						children: "在阅读器中打开"
					}), /* @__PURE__ */ f("button", {
						type: "button",
						className: "btn-secondary-sm",
						onClick: () => void e.host.saveBinaryFile(V.name, V.bytes, [{
							name: "PDF文件",
							extensions: ["pdf"]
						}]),
						children: "另存解锁文件"
					})] }) : null, /* @__PURE__ */ f("button", {
						type: "button",
						className: "btn-primary",
						disabled: z || !I,
						onClick: () => void Ne(),
						children: z ? "正在解锁" : "立即解锁"
					})]
				})
			]
		}) : /* @__PURE__ */ p("div", {
			style: {
				display: "flex",
				flexDirection: "column",
				gap: 12
			},
			children: [
				/* @__PURE__ */ p("div", {
					style: {
						display: "flex",
						flexWrap: "wrap",
						gap: 8,
						alignItems: "center"
					},
					children: [
						d.isOpen ? /* @__PURE__ */ f("button", {
							type: "button",
							className: "btn-secondary-sm",
							style: U === "current" ? {
								borderColor: "var(--accent)",
								backgroundColor: "var(--accent-tint)",
								color: "var(--accent)"
							} : void 0,
							onClick: () => {
								xe("current"), J(null), Y(null);
							},
							children: "使用当前文档"
						}) : null,
						/* @__PURE__ */ p("button", {
							type: "button",
							className: "btn-secondary-sm",
							style: U === "picked" && W ? {
								borderColor: "var(--accent)",
								backgroundColor: "var(--accent-tint)",
								color: "var(--accent)"
							} : void 0,
							onClick: () => void Pe(),
							children: [/* @__PURE__ */ f(o, { size: 14 }), /* @__PURE__ */ f("span", { children: "选择本地PDF" })]
						}),
						Z ? /* @__PURE__ */ f("span", {
							className: "form-hint",
							children: Z.name
						}) : /* @__PURE__ */ f("span", {
							className: "form-hint",
							children: "请选择一份PDF文档查看或清理元数据"
						})
					]
				}),
				/* @__PURE__ */ p("div", {
					className: "form-row-2",
					children: [/* @__PURE__ */ p("div", {
						className: "form-field",
						children: [/* @__PURE__ */ f("label", {
							className: "form-label",
							htmlFor: "meta-title",
							children: "文档标题 (Title)"
						}), /* @__PURE__ */ f("input", {
							id: "meta-title",
							type: "text",
							className: "form-input",
							value: G.title,
							onChange: (e) => K((t) => ({
								...t,
								title: e.target.value
							}))
						})]
					}), /* @__PURE__ */ p("div", {
						className: "form-field",
						children: [/* @__PURE__ */ f("label", {
							className: "form-label",
							htmlFor: "meta-author",
							children: "作者 (Author)"
						}), /* @__PURE__ */ f("input", {
							id: "meta-author",
							type: "text",
							className: "form-input",
							value: G.author,
							onChange: (e) => K((t) => ({
								...t,
								author: e.target.value
							}))
						})]
					})]
				}),
				/* @__PURE__ */ p("div", {
					className: "form-row-2",
					children: [/* @__PURE__ */ p("div", {
						className: "form-field",
						children: [/* @__PURE__ */ f("label", {
							className: "form-label",
							htmlFor: "meta-subject",
							children: "主题 (Subject)"
						}), /* @__PURE__ */ f("input", {
							id: "meta-subject",
							type: "text",
							className: "form-input",
							value: G.subject,
							onChange: (e) => K((t) => ({
								...t,
								subject: e.target.value
							}))
						})]
					}), /* @__PURE__ */ p("div", {
						className: "form-field",
						children: [/* @__PURE__ */ f("label", {
							className: "form-label",
							htmlFor: "meta-keywords",
							children: "关键词 (Keywords)"
						}), /* @__PURE__ */ f("input", {
							id: "meta-keywords",
							type: "text",
							className: "form-input",
							value: G.keywords,
							onChange: (e) => K((t) => ({
								...t,
								keywords: e.target.value
							}))
						})]
					})]
				}),
				/* @__PURE__ */ p("div", {
					className: "form-row-2",
					children: [/* @__PURE__ */ p("div", {
						className: "form-field",
						children: [/* @__PURE__ */ f("label", {
							className: "form-label",
							htmlFor: "meta-creator",
							children: "创建工具 (Creator)"
						}), /* @__PURE__ */ f("input", {
							id: "meta-creator",
							type: "text",
							className: "form-input",
							value: G.creator,
							onChange: (e) => K((t) => ({
								...t,
								creator: e.target.value
							}))
						})]
					}), /* @__PURE__ */ p("div", {
						className: "form-field",
						children: [/* @__PURE__ */ f("label", {
							className: "form-label",
							htmlFor: "meta-producer",
							children: "生成程序 (Producer)"
						}), /* @__PURE__ */ f("input", {
							id: "meta-producer",
							type: "text",
							className: "form-input",
							value: G.producer,
							onChange: (e) => K((t) => ({
								...t,
								producer: e.target.value
							}))
						})]
					})]
				}),
				Ee ? /* @__PURE__ */ f("div", {
					className: "ai-test-banner is-err",
					children: Ee
				}) : null,
				De ? /* @__PURE__ */ f("div", {
					className: "ai-test-banner is-ok",
					children: De
				}) : null,
				/* @__PURE__ */ p("div", {
					style: {
						display: "flex",
						justifyContent: "space-between",
						alignItems: "center",
						gap: 8,
						flexWrap: "wrap"
					},
					children: [/* @__PURE__ */ p("button", {
						type: "button",
						className: "btn-secondary-sm",
						disabled: q || !Z,
						onClick: () => {
							K(h), we(!0), Y(null), U === "current" && d.isOpen && Q("apply", h, !0);
						},
						children: [/* @__PURE__ */ f(te, { size: 14 }), /* @__PURE__ */ f("span", { children: "一键彻底清理元数据" })]
					}), /* @__PURE__ */ p("div", {
						style: {
							display: "flex",
							gap: 8,
							flexWrap: "wrap"
						},
						children: [/* @__PURE__ */ p("button", {
							type: "button",
							className: "btn-secondary-sm",
							disabled: q || !Z,
							onClick: () => void Q("save"),
							children: [/* @__PURE__ */ f(s, { size: 14 }), /* @__PURE__ */ f("span", { children: "另存为新文件" })]
						}), U === "current" && d.isOpen ? /* @__PURE__ */ f("button", {
							type: "button",
							className: "btn-primary",
							disabled: q,
							onClick: () => void Q("apply"),
							children: q ? "正在保存" : "应用到当前文档"
						}) : null]
					})]
				})
			]
		})]
	});
}
var v = {
	name: "ext.security-password",
	inject: [
		"document",
		"slots",
		"host"
	],
	apply(e) {
		e.slots.registerToolModal(e, {
			id: m,
			pluginId: "ext.security-password",
			order: 40,
			title: "PDF加密与解锁",
			summary: "设置打开密码与权限限制、解密文档或清理敏感元数据",
			requiresOpenDocument: !1,
			icon: /* @__PURE__ */ f(c, { size: 16 }),
			render: (t) => /* @__PURE__ */ f(_, {
				ctx: e,
				onClose: t
			})
		}), e.slots.registerToolbarItem(e, {
			id: "ext.security-password.toolbar",
			pluginId: "ext.security-password",
			order: 46,
			label: "加密解锁",
			render: () => /* @__PURE__ */ f(g, { ctx: e })
		});
	}
}, y = v, b = {
	id: "ext.security-password",
	name: "密码加密与解锁",
	version: "1.0.0",
	author: "官方扩展",
	category: "ilovepdf",
	defaultEnabled: !1,
	canDisable: !0,
	summary: "支持256位AES双密码加密与打印复制权限控制、随机强密码生成、密码解锁以及元数据查看清理。",
	capabilities: [
		"256位AES加密与权限限制",
		"随机强密码与输入密码解锁",
		"PDF元数据查看编辑与一键清理"
	],
	inject: [
		"document",
		"slots",
		"host"
	],
	requirements: ["需要本机 Python 3.10+"],
	requiredDeps: ["python-pdf"],
	source: "marketplace",
	plugin: v
};
export { b as default, b as manifest, y as plugin };
