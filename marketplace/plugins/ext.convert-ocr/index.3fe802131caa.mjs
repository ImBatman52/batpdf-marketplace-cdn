// @batpdf-manifest {"id":"ext.convert-ocr","name":"格式转换与OCR识别","version":"1.0.0","author":"官方扩展","category":"ilovepdf","summary":"支持多图按版式留白合成PDF、高清PNG与Word导出，以及6语种Tesseract连续批处理和AI视觉OCR。","capabilities":["多图排版与高DPI导出PNG","PDF转Word与Markdown","连续范围Tesseract与AI视觉OCR"],"inject":["document","slots","host","ai","annotations"],"requirements":["需要本机 Tesseract OCR","需要本机 Pandoc 与 pdftotext","需要配置本程序基座AI"],"requiredDeps":["tesseract","pandoc","poppler","base-ai"]}
// \0batpdf-sdk:lucide-react
var e = globalThis.__BATPDF_SDK__.lucideReact, t = e.ArrowDown, n = e.ArrowUp, r = e.Check, i = e.Copy, a = e.FileImage, o = e.FileOutput, s = e.FileText, c = e.FolderOpen, l = e.GripVertical, ee = e.ImagePlus, te = e.MessageSquarePlus, u = e.ScanText, ne = e.Settings, re = e.Trash2, ie = globalThis.__BATPDF_SDK__.pdfLib.PDFDocument, d = globalThis.__BATPDF_SDK__.React, ae = d.useEffect, f = d.useRef, p = d.useState, m = d.useSyncExternalStore, h = globalThis.__BATPDF_SDK__.jsxRuntime, g = h.jsx, _ = h.jsxs, v = "ext.convert-ocr.modal", oe = {
	144: 2,
	216: 3,
	300: 300 / 72
}, se = {
	none: 0,
	standard: 28,
	wide: 56
}, ce = [
	{
		value: "chi_sim+eng",
		label: "简体中文与英文 (chi_sim+eng)"
	},
	{
		value: "chi_tra+eng",
		label: "繁体中文与英文 (chi_tra+eng)"
	},
	{
		value: "eng",
		label: "英文 (eng)"
	},
	{
		value: "jpn",
		label: "日文 (jpn)"
	},
	{
		value: "fra",
		label: "法文 (fra)"
	},
	{
		value: "deu",
		label: "德文 (deu)"
	}
];
function le(e) {
	return e < 1024 ? `${e}B` : e < 1048576 ? `${(e / 1024).toFixed(1)}KB` : `${(e / 1048576).toFixed(2)}MB`;
}
function ue(e, t) {
	let n = e.replace(/[，、\s]+/g, ",").replace(/^,+|,+$/g, "");
	if (!n) throw Error("请输入页码范围，如1-3,5");
	let r = /* @__PURE__ */ new Set(), i = [], a = n.split(",").filter(Boolean);
	for (let e of a) if (e.includes("-")) {
		let n = e.split("-");
		if (n.length !== 2 || !n[0] || !n[1]) throw Error(`页码区间格式无效(${e})`);
		let a = Number.parseInt(n[0], 10), o = Number.parseInt(n[1], 10);
		if (!Number.isInteger(a) || !Number.isInteger(o) || a < 1 || o < 1 || a > t || o > t) throw Error(`页码超出1至${t}范围(${e})`);
		let s = Math.min(a, o), c = Math.max(a, o);
		for (let e = s; e <= c; e++) r.has(e) || (r.add(e), i.push(e));
	} else {
		let n = Number.parseInt(e, 10);
		if (!Number.isInteger(n) || n < 1 || n > t) throw Error(`页码超出1至${t}范围(${e})`);
		r.has(n) || (r.add(n), i.push(n));
	}
	if (i.length === 0) throw Error("未解析出有效页码");
	return i;
}
function de(e) {
	let t = 32768, n = "";
	for (let r = 0; r < e.length; r += t) {
		let i = e.subarray(r, r + t);
		n += String.fromCharCode(...i);
	}
	return btoa(n);
}
function fe(e, t) {
	if (t.length >= 8 && t[0] === 137 && t[1] === 80 && t[2] === 78 && t[3] === 71) return "png";
	if (t.length >= 3 && t[0] === 255 && t[1] === 216 && t[2] === 255) return "jpg";
	let n = e.toLowerCase();
	return n.endsWith(".png") ? "png" : n.endsWith(".jpg") || n.endsWith(".jpeg") ? "jpg" : "other";
}
function y(e) {
	let t = e.toLowerCase();
	return t.endsWith(".png") ? "image/png" : t.endsWith(".jpg") || t.endsWith(".jpeg") ? "image/jpeg" : t.endsWith(".webp") ? "image/webp" : "image/png";
}
async function b(e, t) {
	let n = new Uint8Array(e.byteLength);
	n.set(e);
	let r = new Blob([n.buffer], { type: t }), i = URL.createObjectURL(r);
	try {
		let e = await new Promise((e, t) => {
			let n = new Image();
			n.onload = () => e(n), n.onerror = () => t(/* @__PURE__ */ Error("无法解码图片文件")), n.src = i;
		}), t = document.createElement("canvas");
		t.width = e.naturalWidth || e.width, t.height = e.naturalHeight || e.height;
		let n = t.getContext("2d");
		if (!n) throw Error("当前环境不支持HTML5画布");
		n.drawImage(e, 0, 0);
		let r = await new Promise((e, n) => {
			t.toBlob((t) => {
				t ? e(t) : n(/* @__PURE__ */ Error("图片转换为PNG失败"));
			}, "image/png");
		});
		return new Uint8Array(await r.arrayBuffer());
	} finally {
		URL.revokeObjectURL(i);
	}
}
function pe(e, t) {
	return `# ${e}\n\n${t.replace(/\r\n/g, "\n").replace(/\f/g, "\n\n---\n\n").replace(/\n{3,}/g, "\n\n").trim()}\n`;
}
function x({ ctx: e }) {
	let t = m((t) => e.slots.subscribe(t), () => e.slots.getActiveToolModalId()) === v;
	return /* @__PURE__ */ _("button", {
		type: "button",
		className: `toolbar-plugin-btn${t ? " is-active" : ""}`,
		title: "PDF格式导出、图片合成PDF与OCR文字识别",
		onClick: () => e.slots.openToolModal(t ? null : v),
		children: [/* @__PURE__ */ g(u, { size: 15 }), /* @__PURE__ */ g("span", { children: "转换OCR" })]
	});
}
function S({ ctx: e, onClose: d }) {
	let h = m((t) => e.document.subscribe(t), () => e.document.getSnapshot()), v = m((t) => e.ai.subscribe(t), () => e.ai.isConfigured()), [x, S] = p("export"), [C, w] = p(h.isOpen ? "current" : "picked"), [T, me] = p(null), [E, he] = p(h.isOpen ? "png" : "docx"), [D, ge] = p("144"), [O, _e] = p("current"), [ve, ye] = p("1-3"), [be, k] = p(!1), [xe, A] = p(null), [Se, j] = p(null), [Ce, M] = p(null), N = f(!1), [P, F] = p([]), I = f(/* @__PURE__ */ new Set()), [L, R] = p(null), [z, B] = p(null), [V, we] = p("original"), [Te, Ee] = p("standard"), [De, Oe] = p("图片合成文档.pdf"), [H, U] = p(!1), [ke, W] = p(null), [Ae, G] = p(null), [K, je] = p("single"), [q, Me] = p(h.isOpen ? h.currentPage : 1), [Ne, Pe] = p("1-3"), [J, Fe] = p("tesseract"), [Ie, Le] = p("chi_sim+eng"), [Re, ze] = p(!1), [Be, Ve] = p(null), [He, Y] = p(null), [Ue, X] = p(null), [Z, We] = p(""), [Ge, Ke] = p(!1), Q = f(!1);
	ae(() => {
		h.isOpen && Me((e) => Math.min(Math.max(1, e), h.pageCount));
	}, [h.isOpen, h.pageCount]), ae(() => () => {
		for (let e of I.current) URL.revokeObjectURL(e);
		I.current.clear();
	}, []);
	let $ = (() => {
		if (C === "current" && h.isOpen) {
			let t = e.document.getRawBytes();
			if (t) return {
				name: h.fileName || "当前文档.pdf",
				bytes: t
			};
		}
		return T;
	})(), qe = async () => {
		j(null), M(null);
		let t = (await e.host.pickMultipleFiles({
			accept: ".pdf,application/pdf",
			extensions: ["pdf"],
			title: "选择待导出转换的PDF文件"
		}))[0];
		t && (w("picked"), me({
			name: t.name,
			bytes: t.bytes
		}), E === "png" && he("docx"));
	}, Je = async () => {
		if (j(null), M(null), A(null), E === "png") {
			if (!h.isOpen || C !== "current") {
				j("导出PNG图片需要先打开PDF并选择当前文档");
				return;
			}
			let t = (h.fileName || "文档").replace(/\.pdf$/i, "") || "文档", n = oe[D], r;
			try {
				r = O === "current" ? [h.currentPage] : O === "all" ? Array.from({ length: h.pageCount }, (e, t) => t + 1) : ue(ve, h.pageCount);
			} catch (e) {
				j(e instanceof Error ? e.message : "页码范围无效");
				return;
			}
			k(!0), N.current = !1;
			try {
				let i = 0;
				for (let a = 0; a < r.length && !N.current; a++) {
					let o = r[a];
					r.length > 1 && A(`正在按${D}DPI渲染并导出第${o}页（进度${a + 1}/${r.length}）`);
					let s = await e.document.renderPageToPngBytes(o, n);
					if (!s) throw Error(`第${o}页渲染失败`);
					let c = `${t}_第${o}页_${D}DPI.png`;
					await e.host.saveBinaryFile(c, s, [{
						name: "PNG图片",
						extensions: ["png"]
					}]) && i++;
				}
				M(N.current ? `已停止批量导出，共保存${i}张PNG图片` : `已完成导出，共保存${i}张${D}DPI高清PNG图片`);
			} catch (e) {
				j(e instanceof Error ? e.message : "导出PNG图片失败");
			} finally {
				k(!1), A(null);
			}
			return;
		}
		if (!$) {
			j("请先打开PDF文档或选择本地PDF文件");
			return;
		}
		let t = $.name.replace(/\.pdf$/i, "") || "文档";
		k(!0);
		try {
			if (E === "docx") {
				let n = await e.host.runNativePdfTool({
					action: "pdf-to-docx",
					inputBytes: $.bytes
				});
				if (!n.ok || !n.outputBytes) {
					j(n.error || "转换为Word文档失败，请确认本机已安装pdftotext与pandoc");
					return;
				}
				let r = `${t}.docx`;
				await e.host.saveBinaryFile(r, n.outputBytes, [{
					name: "Word文档",
					extensions: ["docx"]
				}]) && M(`已导出${r}`);
			} else {
				let n = await e.host.runNativePdfTool({
					action: "pdf-to-text",
					inputBytes: $.bytes
				});
				if (!n.ok || typeof n.outputText != "string") {
					j(n.error || "提取文本失败，请确认本机已安装pdftotext");
					return;
				}
				let r = E === "md" ? pe(t, n.outputText) : n.outputText, i = E === "md" ? "md" : "txt", a = `${t}.${i}`, o = new TextEncoder().encode(r);
				await e.host.saveBinaryFile(a, o, [{
					name: E === "md" ? "Markdown文档" : "纯文本文件",
					extensions: [i]
				}]) && M(`已导出${a}`);
			}
		} catch (e) {
			j(e instanceof Error ? e.message : "转换导出过程出现异常");
		} finally {
			k(!1);
		}
	}, Ye = async () => {
		W(null), G(null);
		let t = await e.host.pickMultipleFiles({
			accept: "image/png,image/jpeg,image/webp,.png,.jpg,.jpeg,.webp",
			extensions: [
				"png",
				"jpg",
				"jpeg",
				"webp"
			],
			title: "选择PNG、JPG或WebP图片"
		});
		if (t.length === 0) return;
		let n = t.map((e) => {
			let t = new Uint8Array(e.bytes.byteLength);
			t.set(e.bytes);
			let n = new Blob([t.buffer], { type: y(e.name) }), r = URL.createObjectURL(n);
			return I.current.add(r), {
				id: `img_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
				name: e.name,
				bytes: e.bytes,
				previewUrl: r
			};
		});
		F((e) => [...e, ...n]);
	}, Xe = (e, t) => {
		e === t || t < 0 || t >= P.length || F((n) => {
			let r = [...n], [i] = r.splice(e, 1);
			return r.splice(t, 0, i), r;
		});
	}, Ze = (e) => {
		F((t) => {
			let n = t.find((t) => t.id === e);
			return n && (URL.revokeObjectURL(n.previewUrl), I.current.delete(n.previewUrl)), t.filter((t) => t.id !== e);
		});
	}, Qe = async () => {
		if (P.length === 0) throw Error("请至少添加1张图片");
		let e = se[Te], t = await ie.create();
		for (let n of P) {
			let r = fe(n.name, n.bytes), i;
			if (r === "jpg") try {
				i = await t.embedJpg(n.bytes);
			} catch {
				let e = await b(n.bytes, y(n.name));
				i = await t.embedPng(e);
			}
			else if (r === "png") try {
				i = await t.embedPng(n.bytes);
			} catch {
				let e = await b(n.bytes, y(n.name));
				i = await t.embedPng(e);
			}
			else {
				let e = await b(n.bytes, y(n.name));
				i = await t.embedPng(e);
			}
			if (V === "original") t.addPage([i.width + e * 2, i.height + e * 2]).drawImage(i, {
				x: e,
				y: e,
				width: i.width,
				height: i.height
			});
			else {
				let n = V === "a4-portrait" ? 595.28 : 841.89, r = V === "a4-portrait" ? 841.89 : 595.28, a = Math.max(40, n - e * 2), o = Math.max(40, r - e * 2), s = Math.min(a / i.width, o / i.height), c = i.width * s, l = i.height * s;
				t.addPage([n, r]).drawImage(i, {
					x: (n - c) / 2,
					y: (r - l) / 2,
					width: c,
					height: l
				});
			}
		}
		return t.save();
	}, $e = async () => {
		W(null), G(null), U(!0);
		try {
			let t = await Qe(), n = (De.trim() || "图片合成文档").replace(/\.pdf$/i, "") + ".pdf";
			await e.host.saveBinaryFile(n, t, [{
				name: "PDF文件",
				extensions: ["pdf"]
			}]) && G(`已保存${n}(共${P.length}页)`);
		} catch (e) {
			W(e instanceof Error ? e.message : "图片合成PDF失败");
		} finally {
			U(!1);
		}
	}, et = async () => {
		W(null), G(null), U(!0);
		try {
			let t = await Qe(), n = (De.trim() || "图片合成文档").replace(/\.pdf$/i, "") + ".pdf";
			await e.document.openFromBytes(t, n, null), d();
		} catch (e) {
			W(e instanceof Error ? e.message : "图片合成PDF失败");
		} finally {
			U(!1);
		}
	}, tt = async () => {
		if (Y(null), X(null), Ve(null), !h.isOpen) {
			Y("请先打开一份PDF文档后再执行OCR识别");
			return;
		}
		if (J === "vision" && !v) {
			Y("尚未配置AI模型，请先在AI模型底座中添加支持视觉能力的接口");
			return;
		}
		let t;
		try {
			if (K === "single") {
				let e = Math.min(Math.max(1, Math.floor(q) || 1), h.pageCount);
				Me(e), t = [e];
			} else t = ue(Ne, h.pageCount);
		} catch (e) {
			Y(e instanceof Error ? e.message : "页码范围无效");
			return;
		}
		ze(!0), Q.current = !1;
		let n = [];
		try {
			for (let r = 0; r < t.length && !Q.current; r++) {
				let i = t[r];
				Ve(t.length > 1 ? `正在识别第${i}页（进度${r + 1}/${t.length}）` : `正在识别第${i}页`);
				let a = await e.document.renderPageToPngBytes(i, 2);
				if (!a) throw Error(`第${i}页渲染为图片失败`);
				let o = "";
				if (J === "tesseract") {
					let t = await e.host.runNativePdfTool({
						action: "ocr-image",
						inputBytes: a,
						options: { lang: Ie }
					});
					if (!t.ok || typeof t.outputText != "string") throw Error(t.error || "离线OCR识别失败，请确认本机已安装tesseract与对应语言包");
					o = t.outputText.trim();
				} else {
					let t = de(a);
					o = (await e.ai.complete({
						role: "vision",
						messages: [{
							role: "user",
							content: [{
								type: "text",
								text: "请精确识别并完整提取这张PDF页面图像中的所有文字内容。保留原有段落结构与表格层次，使用Markdown格式整理输出，不要附加解释性前后缀。"
							}, {
								type: "image",
								mimeType: "image/png",
								base64Data: t
							}]
						}]
					})).text.trim();
				}
				n.push(t.length > 1 ? `## 第${i}页\n\n${o}` : o);
			}
			We(n.join("\n\n")), X(Q.current ? `已停止批量识别，已完成${n.length}页文字提取` : t.length > 1 ? `已完成${n.length}页批量OCR文字识别` : `已完成第${t[0]}页OCR文字识别`);
		} catch (e) {
			n.length > 0 && We(n.join("\n\n")), Y(e instanceof Error ? e.message : "OCR文字识别失败");
		} finally {
			ze(!1), Ve(null);
		}
	}, nt = async () => {
		Z && (await navigator.clipboard.writeText(Z), Ke(!0), setTimeout(() => Ke(!1), 1800));
	}, rt = async (t) => {
		if (!Z) return;
		let n = `${(h.fileName || "文档").replace(/\.pdf$/i, "") || "文档"}_${K === "single" ? `第${q}页OCR` : "批量OCR"}.${t}`, r = new TextEncoder().encode(Z);
		await e.host.saveBinaryFile(n, r, [{
			name: t === "md" ? "Markdown文档" : "纯文本文件",
			extensions: [t]
		}]) && X(`已导出${n}`);
	};
	return /* @__PURE__ */ _("div", {
		style: {
			display: "flex",
			flexDirection: "column",
			gap: 14
		},
		children: [/* @__PURE__ */ _("div", {
			className: "segmented-toggle",
			style: { alignSelf: "flex-start" },
			children: [
				/* @__PURE__ */ _("button", {
					type: "button",
					className: `segmented-btn${x === "export" ? " is-active" : ""}`,
					onClick: () => S("export"),
					children: [/* @__PURE__ */ g(o, { size: 14 }), /* @__PURE__ */ g("span", { children: "PDF导出转换" })]
				}),
				/* @__PURE__ */ _("button", {
					type: "button",
					className: `segmented-btn${x === "images2pdf" ? " is-active" : ""}`,
					onClick: () => S("images2pdf"),
					children: [/* @__PURE__ */ g(ee, { size: 14 }), /* @__PURE__ */ g("span", { children: "图片合成PDF" })]
				}),
				/* @__PURE__ */ _("button", {
					type: "button",
					className: `segmented-btn${x === "ocr" ? " is-active" : ""}`,
					onClick: () => S("ocr"),
					children: [/* @__PURE__ */ g(u, { size: 14 }), /* @__PURE__ */ g("span", { children: "OCR文字识别" })]
				})
			]
		}), x === "export" ? /* @__PURE__ */ _("div", {
			style: {
				display: "flex",
				flexDirection: "column",
				gap: 12
			},
			children: [
				/* @__PURE__ */ _("div", {
					style: {
						display: "flex",
						flexWrap: "wrap",
						gap: 8,
						alignItems: "center"
					},
					children: [
						h.isOpen ? /* @__PURE__ */ g("button", {
							type: "button",
							className: "btn-secondary-sm",
							style: C === "current" ? {
								borderColor: "var(--accent)",
								backgroundColor: "var(--accent-tint)",
								color: "var(--accent)"
							} : void 0,
							onClick: () => {
								w("current"), j(null), M(null);
							},
							children: "使用当前文档"
						}) : null,
						/* @__PURE__ */ _("button", {
							type: "button",
							className: "btn-secondary-sm",
							style: C === "picked" && T ? {
								borderColor: "var(--accent)",
								backgroundColor: "var(--accent-tint)",
								color: "var(--accent)"
							} : void 0,
							onClick: () => void qe(),
							children: [/* @__PURE__ */ g(c, { size: 14 }), /* @__PURE__ */ g("span", { children: "选择本地PDF" })]
						}),
						C === "picked" && T ? /* @__PURE__ */ g("span", {
							className: "form-hint",
							children: T.name
						}) : h.isOpen && C === "current" ? /* @__PURE__ */ _("span", {
							className: "form-hint tabular-nums",
							children: [
								h.fileName,
								"(第",
								h.currentPage,
								"页共",
								h.pageCount,
								"页)"
							]
						}) : /* @__PURE__ */ g("span", {
							className: "form-hint",
							children: "请选择一份本地PDF或打开文档"
						})
					]
				}),
				/* @__PURE__ */ _("div", {
					className: "form-field",
					children: [/* @__PURE__ */ g("label", {
						className: "form-label",
						htmlFor: "export-format-select",
						children: "目标导出格式"
					}), /* @__PURE__ */ _("select", {
						id: "export-format-select",
						className: "ai-select",
						value: E,
						onChange: (e) => he(e.target.value),
						children: [
							/* @__PURE__ */ g("option", {
								value: "png",
								disabled: !h.isOpen || C !== "current",
								children: "导出为高清PNG图片（需当前打开文档）"
							}),
							/* @__PURE__ */ g("option", {
								value: "docx",
								children: "转换为Word文档 (.docx)"
							}),
							/* @__PURE__ */ g("option", {
								value: "md",
								children: "转换为Markdown文档 (.md)"
							}),
							/* @__PURE__ */ g("option", {
								value: "txt",
								children: "转换为纯文本文件 (.txt)"
							})
						]
					})]
				}),
				E === "png" ? /* @__PURE__ */ _("div", {
					style: {
						display: "flex",
						flexDirection: "column",
						gap: 10
					},
					children: [/* @__PURE__ */ _("div", {
						className: "form-row-2",
						children: [/* @__PURE__ */ _("div", {
							className: "form-field",
							children: [/* @__PURE__ */ g("label", {
								className: "form-label",
								htmlFor: "png-dpi-select",
								children: "图片清晰度"
							}), /* @__PURE__ */ _("select", {
								id: "png-dpi-select",
								className: "ai-select",
								value: D,
								onChange: (e) => ge(e.target.value),
								children: [
									/* @__PURE__ */ g("option", {
										value: "144",
										children: "144 DPI 标准"
									}),
									/* @__PURE__ */ g("option", {
										value: "216",
										children: "216 DPI 高清"
									}),
									/* @__PURE__ */ g("option", {
										value: "300",
										children: "300 DPI 印刷级"
									})
								]
							})]
						}), /* @__PURE__ */ _("div", {
							className: "form-field",
							children: [/* @__PURE__ */ g("label", {
								className: "form-label",
								htmlFor: "png-scope-select",
								children: "导出页码范围"
							}), /* @__PURE__ */ _("select", {
								id: "png-scope-select",
								className: "ai-select",
								value: O,
								onChange: (e) => _e(e.target.value),
								children: [
									/* @__PURE__ */ g("option", {
										value: "current",
										children: "当前页"
									}),
									/* @__PURE__ */ g("option", {
										value: "range",
										children: "指定范围"
									}),
									/* @__PURE__ */ g("option", {
										value: "all",
										children: "全部页面"
									})
								]
							})]
						})]
					}), O === "range" ? /* @__PURE__ */ _("div", {
						className: "form-field",
						children: [/* @__PURE__ */ g("label", {
							className: "form-label",
							htmlFor: "png-range-input",
							children: "页码范围"
						}), /* @__PURE__ */ g("input", {
							id: "png-range-input",
							type: "text",
							className: "form-input tabular-nums",
							value: ve,
							onChange: (e) => ye(e.target.value),
							placeholder: "1-3,5"
						})]
					}) : null]
				}) : null,
				xe ? /* @__PURE__ */ _("div", {
					className: "ai-test-banner tabular-nums",
					style: {
						backgroundColor: "var(--bg-chrome)",
						color: "var(--text-secondary)",
						display: "flex",
						alignItems: "center",
						justifyContent: "space-between"
					},
					children: [/* @__PURE__ */ g("span", { children: xe }), /* @__PURE__ */ g("button", {
						type: "button",
						className: "btn-ghost-sm",
						onClick: () => {
							N.current = !0;
						},
						children: "停止"
					})]
				}) : null,
				Se ? /* @__PURE__ */ g("div", {
					className: "ai-test-banner is-err",
					children: Se
				}) : null,
				Ce ? /* @__PURE__ */ g("div", {
					className: "ai-test-banner is-ok",
					children: Ce
				}) : null,
				/* @__PURE__ */ g("div", {
					style: {
						display: "flex",
						justifyContent: "flex-end",
						gap: 8
					},
					children: /* @__PURE__ */ g("button", {
						type: "button",
						className: "btn-primary",
						disabled: be,
						onClick: () => void Je(),
						children: be ? "正在导出" : "开始导出转换"
					})
				})
			]
		}) : x === "images2pdf" ? /* @__PURE__ */ _("div", {
			style: {
				display: "flex",
				flexDirection: "column",
				gap: 12
			},
			children: [
				/* @__PURE__ */ _("div", {
					style: {
						display: "flex",
						gap: 8,
						alignItems: "center",
						flexWrap: "wrap"
					},
					children: [/* @__PURE__ */ _("button", {
						type: "button",
						className: "btn-secondary-sm",
						onClick: () => void Ye(),
						children: [/* @__PURE__ */ g(a, { size: 14 }), /* @__PURE__ */ g("span", { children: "选择图片文件" })]
					}), /* @__PURE__ */ _("span", {
						className: "form-hint",
						children: [
							"支持拖拽调整顺序，已添加",
							P.length,
							"张图片"
						]
					})]
				}),
				/* @__PURE__ */ g("div", {
					style: {
						border: "1px solid var(--border-subtle)",
						borderRadius: 8,
						backgroundColor: "var(--bg-chrome)",
						maxHeight: 200,
						overflowY: "auto"
					},
					children: P.length === 0 ? /* @__PURE__ */ g("p", {
						className: "sidebar-empty",
						style: { margin: "18px 14px" },
						children: "点击上方按钮选择多张PNG、JPG或WebP图片，可拖拽行排序后合成为PDF。"
					}) : P.map((e, r) => {
						let i = z === r && L !== r;
						return /* @__PURE__ */ _("div", {
							draggable: !0,
							onDragStart: (e) => {
								R(r), e.dataTransfer.effectAllowed = "move", e.dataTransfer.setData("text/plain", String(r));
							},
							onDragOver: (e) => {
								e.preventDefault(), e.dataTransfer.dropEffect = "move", z !== r && B(r);
							},
							onDragLeave: () => {
								z === r && B(null);
							},
							onDrop: (e) => {
								e.preventDefault(), L !== null && Xe(L, r), R(null), B(null);
							},
							onDragEnd: () => {
								R(null), B(null);
							},
							style: {
								display: "flex",
								alignItems: "center",
								justifyContent: "space-between",
								gap: 10,
								padding: "8px 12px",
								borderBottom: r < P.length - 1 ? "1px solid var(--border-subtle)" : "none",
								backgroundColor: i ? "var(--accent-tint)" : "transparent",
								opacity: L === r ? .55 : 1,
								cursor: "grab"
							},
							children: [
								/* @__PURE__ */ g(l, {
									size: 14,
									style: {
										color: "var(--text-muted)",
										flexShrink: 0
									}
								}),
								/* @__PURE__ */ _("div", {
									style: {
										display: "flex",
										alignItems: "center",
										gap: 10,
										minWidth: 0,
										flex: 1
									},
									children: [/* @__PURE__ */ g("img", {
										src: e.previewUrl,
										alt: e.name,
										style: {
											width: 32,
											height: 32,
											objectFit: "cover",
											borderRadius: 4,
											border: "1px solid var(--border-subtle)",
											flexShrink: 0
										}
									}), /* @__PURE__ */ _("div", {
										style: { minWidth: 0 },
										children: [/* @__PURE__ */ _("div", {
											style: {
												fontSize: "var(--text-sm)",
												color: "var(--text-primary)",
												overflow: "hidden",
												textOverflow: "ellipsis",
												whiteSpace: "nowrap"
											},
											children: [
												r + 1,
												". ",
												e.name
											]
										}), /* @__PURE__ */ g("div", {
											className: "form-hint tabular-nums",
											children: le(e.bytes.byteLength)
										})]
									})]
								}),
								/* @__PURE__ */ _("div", {
									style: {
										display: "flex",
										alignItems: "center",
										gap: 4
									},
									children: [
										/* @__PURE__ */ g("button", {
											type: "button",
											className: "icon-btn-sm",
											disabled: r === 0,
											title: "上移",
											"aria-label": "上移",
											onClick: () => Xe(r, r - 1),
											children: /* @__PURE__ */ g(n, { size: 14 })
										}),
										/* @__PURE__ */ g("button", {
											type: "button",
											className: "icon-btn-sm",
											disabled: r === P.length - 1,
											title: "下移",
											"aria-label": "下移",
											onClick: () => Xe(r, r + 1),
											children: /* @__PURE__ */ g(t, { size: 14 })
										}),
										/* @__PURE__ */ g("button", {
											type: "button",
											className: "icon-btn-sm annotation-delete-btn",
											title: "移除",
											"aria-label": "移除",
											onClick: () => Ze(e.id),
											children: /* @__PURE__ */ g(re, { size: 14 })
										})
									]
								})
							]
						}, e.id);
					})
				}),
				/* @__PURE__ */ _("div", {
					className: "form-row-2",
					children: [/* @__PURE__ */ _("div", {
						className: "form-field",
						children: [/* @__PURE__ */ g("label", {
							className: "form-label",
							htmlFor: "img-layout-select",
							children: "页面板式"
						}), /* @__PURE__ */ _("select", {
							id: "img-layout-select",
							className: "ai-select",
							value: V,
							onChange: (e) => we(e.target.value),
							children: [
								/* @__PURE__ */ g("option", {
									value: "original",
									children: "原图尺寸"
								}),
								/* @__PURE__ */ g("option", {
									value: "a4-portrait",
									children: "纵向A4"
								}),
								/* @__PURE__ */ g("option", {
									value: "a4-landscape",
									children: "横向A4"
								})
							]
						})]
					}), /* @__PURE__ */ _("div", {
						className: "form-field",
						children: [/* @__PURE__ */ g("label", {
							className: "form-label",
							htmlFor: "img-margin-select",
							children: "页面留白"
						}), /* @__PURE__ */ _("select", {
							id: "img-margin-select",
							className: "ai-select",
							value: Te,
							onChange: (e) => Ee(e.target.value),
							children: [
								/* @__PURE__ */ g("option", {
									value: "none",
									children: "无边距"
								}),
								/* @__PURE__ */ g("option", {
									value: "standard",
									children: "标准留白"
								}),
								/* @__PURE__ */ g("option", {
									value: "wide",
									children: "宽留白"
								})
							]
						})]
					})]
				}),
				/* @__PURE__ */ _("div", {
					className: "form-field",
					children: [/* @__PURE__ */ g("label", {
						className: "form-label",
						htmlFor: "img-output-name",
						children: "输出文件名"
					}), /* @__PURE__ */ g("input", {
						id: "img-output-name",
						type: "text",
						className: "form-input",
						value: De,
						onChange: (e) => Oe(e.target.value)
					})]
				}),
				ke ? /* @__PURE__ */ g("div", {
					className: "ai-test-banner is-err",
					children: ke
				}) : null,
				Ae ? /* @__PURE__ */ g("div", {
					className: "ai-test-banner is-ok",
					children: Ae
				}) : null,
				/* @__PURE__ */ _("div", {
					style: {
						display: "flex",
						justifyContent: "flex-end",
						gap: 8
					},
					children: [/* @__PURE__ */ g("button", {
						type: "button",
						className: "btn-secondary-sm",
						disabled: H || P.length === 0,
						onClick: () => void $e(),
						children: H ? "正在合成" : "另存PDF"
					}), /* @__PURE__ */ g("button", {
						type: "button",
						className: "btn-primary",
						disabled: H || P.length === 0,
						onClick: () => void et(),
						children: H ? "正在合成" : "合成并打开查看"
					})]
				})
			]
		}) : /* @__PURE__ */ _("div", {
			style: {
				display: "flex",
				flexDirection: "column",
				gap: 12
			},
			children: [
				h.isOpen ? null : /* @__PURE__ */ _("div", {
					className: "ai-test-banner",
					style: {
						backgroundColor: "var(--bg-chrome)",
						color: "var(--text-secondary)",
						display: "flex",
						alignItems: "center",
						justifyContent: "space-between",
						gap: 10
					},
					children: [/* @__PURE__ */ g("span", { children: "OCR识别针对当前已打开的PDF页面执行，请先打开一份文档。" }), /* @__PURE__ */ g("button", {
						type: "button",
						className: "btn-secondary-sm",
						onClick: async () => {
							let t = await e.host.openPdfFromPicker();
							t && await e.document.openFromBytes(t.bytes, t.name, t.path);
						},
						children: "打开PDF"
					})]
				}),
				/* @__PURE__ */ g("div", {
					className: "form-field",
					children: /* @__PURE__ */ _("div", {
						className: "section-header-row",
						children: [/* @__PURE__ */ g("span", {
							className: "form-label",
							children: "识别页面范围"
						}), /* @__PURE__ */ _("div", {
							className: "segmented-toggle",
							children: [/* @__PURE__ */ g("button", {
								type: "button",
								className: `segmented-btn${K === "single" ? " is-active" : ""}`,
								onClick: () => je("single"),
								children: "当前页"
							}), /* @__PURE__ */ g("button", {
								type: "button",
								className: `segmented-btn${K === "range" ? " is-active" : ""}`,
								onClick: () => je("range"),
								children: "页码范围"
							})]
						})]
					})
				}),
				/* @__PURE__ */ _("div", {
					className: "form-row-2",
					children: [K === "single" ? /* @__PURE__ */ _("div", {
						className: "form-field",
						children: [/* @__PURE__ */ _("label", {
							className: "form-label",
							htmlFor: "ocr-page-num",
							children: ["目标页码", h.isOpen ? `(共${h.pageCount}页)` : ""]
						}), /* @__PURE__ */ g("input", {
							id: "ocr-page-num",
							type: "number",
							min: 1,
							max: h.isOpen ? h.pageCount : 1,
							disabled: !h.isOpen,
							className: "form-input tabular-nums",
							value: q,
							onChange: (e) => Me(Math.max(1, Number.parseInt(e.target.value, 10) || 1))
						})]
					}) : /* @__PURE__ */ _("div", {
						className: "form-field",
						children: [/* @__PURE__ */ _("label", {
							className: "form-label",
							htmlFor: "ocr-range-input",
							children: ["页码范围", h.isOpen ? `(共${h.pageCount}页)` : ""]
						}), /* @__PURE__ */ g("input", {
							id: "ocr-range-input",
							type: "text",
							disabled: !h.isOpen,
							className: "form-input tabular-nums",
							value: Ne,
							onChange: (e) => Pe(e.target.value),
							placeholder: "1-3,5"
						})]
					}), /* @__PURE__ */ _("div", {
						className: "form-field",
						children: [/* @__PURE__ */ g("label", {
							className: "form-label",
							htmlFor: "ocr-engine-select",
							children: "识别引擎"
						}), /* @__PURE__ */ _("select", {
							id: "ocr-engine-select",
							className: "ai-select",
							value: J,
							onChange: (e) => {
								Fe(e.target.value), Y(null);
							},
							children: [/* @__PURE__ */ g("option", {
								value: "tesseract",
								children: "离线Tesseract识别"
							}), /* @__PURE__ */ g("option", {
								value: "vision",
								children: "AI视觉模型高精度识别"
							})]
						})]
					})]
				}),
				J === "tesseract" ? /* @__PURE__ */ _("div", {
					className: "form-field",
					children: [/* @__PURE__ */ g("label", {
						className: "form-label",
						htmlFor: "ocr-lang-select",
						children: "识别语言包"
					}), /* @__PURE__ */ g("select", {
						id: "ocr-lang-select",
						className: "ai-select",
						value: Ie,
						onChange: (e) => Le(e.target.value),
						children: ce.map((e) => /* @__PURE__ */ g("option", {
							value: e.value,
							children: e.label
						}, e.value))
					})]
				}) : v ? /* @__PURE__ */ g("p", {
					className: "form-hint",
					children: "将使用AI模型底座中的视觉路由或默认模型识别页面图像文字。"
				}) : /* @__PURE__ */ _("div", {
					style: {
						padding: "12px 14px",
						borderRadius: 8,
						border: "1px solid var(--border-strong)",
						backgroundColor: "var(--bg-chrome)",
						display: "flex",
						alignItems: "center",
						justifyContent: "space-between",
						gap: 12
					},
					children: [/* @__PURE__ */ g("div", {
						style: {
							fontSize: "var(--text-sm)",
							color: "var(--text-secondary)",
							lineHeight: 1.5
						},
						children: "尚未配置AI模型，请在AI模型底座中添加支持视觉理解的模型后使用。"
					}), /* @__PURE__ */ _("button", {
						type: "button",
						className: "btn-secondary-sm",
						onClick: () => {
							d(), e.ai.openConfigPanel();
						},
						children: [/* @__PURE__ */ g(ne, { size: 14 }), /* @__PURE__ */ g("span", { children: "配置AI模型" })]
					})]
				}),
				Be ? /* @__PURE__ */ _("div", {
					className: "ai-test-banner tabular-nums",
					style: {
						backgroundColor: "var(--bg-chrome)",
						color: "var(--text-secondary)",
						display: "flex",
						alignItems: "center",
						justifyContent: "space-between"
					},
					children: [/* @__PURE__ */ g("span", { children: Be }), /* @__PURE__ */ g("button", {
						type: "button",
						className: "btn-ghost-sm",
						onClick: () => {
							Q.current = !0;
						},
						children: "停止识别"
					})]
				}) : null,
				He ? /* @__PURE__ */ g("div", {
					className: "ai-test-banner is-err",
					children: He
				}) : null,
				Ue ? /* @__PURE__ */ g("div", {
					className: "ai-test-banner is-ok",
					children: Ue
				}) : null,
				/* @__PURE__ */ g("div", {
					style: {
						display: "flex",
						justifyContent: "flex-end",
						gap: 8
					},
					children: /* @__PURE__ */ g("button", {
						type: "button",
						className: "btn-primary",
						disabled: Re || !h.isOpen || J === "vision" && !v,
						onClick: () => void tt(),
						children: Re ? "正在识别" : K === "single" ? `识别第${q}页文字` : "批量识别选定页码"
					})
				}),
				Z ? /* @__PURE__ */ _("div", {
					className: "form-field",
					children: [/* @__PURE__ */ _("div", {
						className: "section-header-row",
						style: { flexWrap: "wrap" },
						children: [/* @__PURE__ */ g("span", {
							className: "form-label",
							children: "识别结果"
						}), /* @__PURE__ */ _("div", {
							style: {
								display: "flex",
								gap: 6,
								flexWrap: "wrap"
							},
							children: [
								/* @__PURE__ */ _("button", {
									type: "button",
									className: "btn-ghost-sm",
									onClick: () => void nt(),
									children: [g(Ge ? r : i, { size: 14 }), /* @__PURE__ */ g("span", { children: Ge ? "已复制" : "复制" })]
								}),
								/* @__PURE__ */ _("button", {
									type: "button",
									className: "btn-secondary-sm",
									onClick: () => void rt("md"),
									children: [/* @__PURE__ */ g(s, { size: 14 }), /* @__PURE__ */ g("span", { children: "导出为Markdown" })]
								}),
								/* @__PURE__ */ _("button", {
									type: "button",
									className: "btn-secondary-sm",
									onClick: () => void rt("txt"),
									children: [/* @__PURE__ */ g(s, { size: 14 }), /* @__PURE__ */ g("span", { children: "导出为TXT" })]
								}),
								h.isOpen ? /* @__PURE__ */ _("button", {
									type: "button",
									className: "btn-secondary-sm",
									onClick: () => {
										if (!Z.trim() || !h.isOpen) return;
										let t = K === "single" ? q : h.currentPage;
										e.annotations?.addNote({
											pageNumber: t,
											x: .88,
											y: .14,
											content: Z.trim(),
											quote: `OCR文字识别第${t}页`
										}), X(`已保存为第${t}页批注`);
									},
									children: [/* @__PURE__ */ g(te, { size: 14 }), /* @__PURE__ */ g("span", { children: "保存为当前页批注" })]
								}) : null
							]
						})]
					}), /* @__PURE__ */ g("textarea", {
						className: "note-popover-textarea",
						rows: 7,
						value: Z,
						onChange: (e) => We(e.target.value)
					})]
				}) : null
			]
		})]
	});
}
var C = {
	name: "ext.convert-ocr",
	inject: [
		"document",
		"slots",
		"host",
		"ai",
		"annotations"
	],
	apply(e) {
		e.slots.registerToolModal(e, {
			id: v,
			pluginId: "ext.convert-ocr",
			order: 50,
			title: "格式转换与OCR",
			summary: "PDF转Word、图片合成PDF以及离线或AI视觉OCR识别",
			requiresOpenDocument: !1,
			icon: /* @__PURE__ */ g(u, { size: 16 }),
			render: (t) => /* @__PURE__ */ g(S, {
				ctx: e,
				onClose: t
			})
		}), e.slots.registerToolbarItem(e, {
			id: "ext.convert-ocr.toolbar",
			pluginId: "ext.convert-ocr",
			order: 48,
			label: "转换OCR",
			render: () => /* @__PURE__ */ g(x, { ctx: e })
		});
	}
}, w = C, T = {
	id: "ext.convert-ocr",
	name: "格式转换与OCR识别",
	version: "1.0.0",
	author: "官方扩展",
	category: "ilovepdf",
	defaultEnabled: !1,
	canDisable: !0,
	summary: "支持多图按版式留白合成PDF、高清PNG与Word导出，以及6语种Tesseract连续批处理和AI视觉OCR。",
	capabilities: [
		"多图排版与高DPI导出PNG",
		"PDF转Word与Markdown",
		"连续范围Tesseract与AI视觉OCR"
	],
	inject: [
		"document",
		"slots",
		"host",
		"ai",
		"annotations"
	],
	requirements: [
		"需要本机 Tesseract OCR",
		"需要本机 Pandoc 与 pdftotext",
		"需要配置本程序基座AI"
	],
	requiredDeps: [
		"tesseract",
		"pandoc",
		"poppler",
		"base-ai"
	],
	source: "marketplace",
	plugin: C
};
export { T as default, T as manifest, w as plugin };
