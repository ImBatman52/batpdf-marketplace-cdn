// @batpdf-manifest {"id":"ext.presentation-read-aloud","name":"幻灯片演示与语音朗读","version":"1.0.0","author":"官方扩展","category":"pdfexpert","summary":"提供深色全屏幻灯片演示、红点激光笔光标与定时轮播翻页，同时支持调用系统离线语音朗读当前页或选中文字。","capabilities":["全屏幻灯片演示与键盘快捷翻页","红点激光笔与多档定时自动轮播","系统离线语音朗读与读完自动翻页"],"inject":["document","slots","host"]}
// \0batpdf-sdk:lucide-react
var e = globalThis.__BATPDF_SDK__.lucideReact, t = e.ChevronLeft, n = e.ChevronRight, r = e.Crosshair, i = e.Maximize2, a = e.Minimize2, o = e.Pause, s = e.Play, c = e.Presentation, l = e.SkipBack, u = e.SkipForward, d = e.Square, f = e.Volume2, p = e.VolumeX, m = e.X, h = globalThis.__BATPDF_SDK__.React, g = h.useCallback, _ = h.useEffect, v = h.useRef, y = h.useState, b = h.useSyncExternalStore, x = globalThis.__BATPDF_SDK__.ReactDom.createPortal, S = globalThis.__BATPDF_SDK__.jsxRuntime, C = S.Fragment, w = S.jsx, T = S.jsxs, E = "ext.presentation-read-aloud", D = "ext.presentation-read-aloud.modal", O = [
	{
		rate: .75,
		label: "0.75x"
	},
	{
		rate: 1,
		label: "1.0x"
	},
	{
		rate: 1.25,
		label: "1.25x"
	},
	{
		rate: 1.5,
		label: "1.5x"
	},
	{
		rate: 2,
		label: "2.0x"
	}
], k = [
	{
		sec: 0,
		label: "手动翻页"
	},
	{
		sec: 3,
		label: "3秒"
	},
	{
		sec: 5,
		label: "5秒"
	},
	{
		sec: 10,
		label: "10秒"
	}
];
function A(e, t = 200) {
	let n = e.replace(/\r\n/g, "\n").replace(/[ \t]+/g, " ").trim();
	if (!n) return [];
	let r = n.split(/(?<=[。！？；.!?\n])\s*/), i = [], a = "", o = () => {
		let e = a.trim();
		e && i.push(e), a = "";
	};
	for (let e of r) {
		let n = e.trim();
		if (n) {
			if (n.length > t) {
				o();
				for (let e = 0; e < n.length; e += t) {
					let r = n.slice(e, e + t).trim();
					r && i.push(r);
				}
			} else a.length + n.length + 1 > t && o(), a = a ? `${a} ${n}` : n;
		}
	}
	return o(), i;
}
function j(e) {
	let t = (e) => {
		let t = (e.lang || "").toLowerCase();
		return t.startsWith("zh-cn") || t.startsWith("zh_cn") || t === "zh" ? 0 : t.startsWith("zh") ? 1 : t.startsWith("en") ? 2 : 3;
	};
	return [...e].sort((e, n) => {
		let r = t(e) - t(n);
		return r === 0 ? e.name.localeCompare(n.name) : r;
	});
}
var M = class {
	ctx;
	listeners = /* @__PURE__ */ new Set();
	runToken = 0;
	currentChunks = [];
	activeUtterance = null;
	voicesBound = !1;
	handleVoicesChanged = () => {
		this.refreshVoices();
	};
	state = {
		activeTab: "present",
		presenting: !1,
		slidePage: 1,
		laserEnabled: !1,
		autoPlaySec: 0,
		ttsStatus: "idle",
		ttsMode: "page",
		ttsPage: 1,
		ttsRate: 1,
		ttsVoiceURI: "",
		ttsAutoAdvance: !0,
		ttsSnippet: "",
		ttsChunkIndex: 0,
		ttsChunkTotal: 0,
		ttsError: null,
		voices: []
	};
	constructor(e) {
		if (this.ctx = e, this.refreshVoices(), typeof window < "u" && "speechSynthesis" in window) try {
			window.speechSynthesis.addEventListener?.("voiceschanged", this.handleVoicesChanged), this.voicesBound = !0;
		} catch {}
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
	setActiveTab(e) {
		this.setState({ activeTab: e });
	}
	refreshVoices() {
		if (typeof window < "u" && "speechSynthesis" in window) try {
			let e = window.speechSynthesis.getVoices();
			if (!Array.isArray(e) || e.length === 0) return;
			let t = j(e).map((e) => ({
				voiceURI: e.voiceURI,
				name: e.name,
				lang: e.lang
			})), n = t.some((e) => e.voiceURI === this.state.ttsVoiceURI);
			this.setState({
				voices: t,
				ttsVoiceURI: n ? this.state.ttsVoiceURI : t[0]?.voiceURI || ""
			});
		} catch {}
	}
	startPresentation(e) {
		let t = this.ctx.document.getSnapshot();
		if (!t.isOpen || t.pageCount <= 0) return;
		let n = Math.max(1, Math.min(t.pageCount, e ?? t.currentPage ?? 1));
		this.ctx.slots.openToolModal(null), this.setState({
			presenting: !0,
			slidePage: n
		});
	}
	stopPresentation() {
		if (!this.state.presenting) return;
		let e = this.state.slidePage;
		this.setState({
			presenting: !1,
			autoPlaySec: 0
		}), typeof document < "u" && document.fullscreenElement && document.exitFullscreen().catch(() => {});
		let t = this.ctx.document.getSnapshot();
		t.isOpen && e >= 1 && e <= t.pageCount && this.ctx.document.goToPage(e);
	}
	setSlidePage(e) {
		let t = this.ctx.document.getSnapshot();
		if (!t.isOpen || t.pageCount <= 0) return;
		let n = Math.max(1, Math.min(t.pageCount, Math.floor(e)));
		n !== this.state.slidePage && this.setState({ slidePage: n });
	}
	stepSlide(e) {
		this.setSlidePage(this.state.slidePage + e);
	}
	setLaserEnabled(e) {
		this.setState({ laserEnabled: e });
	}
	setAutoPlaySec(e) {
		this.setState({ autoPlaySec: e });
	}
	setTtsRate(e) {
		if (this.setState({ ttsRate: e }), this.state.ttsStatus === "speaking" && this.currentChunks.length > 0) {
			let e = this.state.ttsChunkIndex, t = ++this.runToken;
			this.cancelSpeechEngineOnly(), this.speakChunkAt(e, t);
		}
	}
	setTtsVoiceURI(e) {
		if (this.setState({ ttsVoiceURI: e }), this.state.ttsStatus === "speaking" && this.currentChunks.length > 0) {
			let e = this.state.ttsChunkIndex, t = ++this.runToken;
			this.cancelSpeechEngineOnly(), this.speakChunkAt(e, t);
		}
	}
	setTtsAutoAdvance(e) {
		this.setState({ ttsAutoAdvance: e });
	}
	cancelSpeechEngineOnly() {
		if (this.activeUtterance &&= (this.activeUtterance.onend = null, this.activeUtterance.onerror = null, null), typeof window < "u" && "speechSynthesis" in window) try {
			window.speechSynthesis.cancel();
		} catch {}
	}
	stopTts() {
		this.runToken += 1, this.currentChunks = [], this.cancelSpeechEngineOnly(), this.setState({
			ttsStatus: "idle",
			ttsChunkIndex: 0,
			ttsChunkTotal: 0,
			ttsSnippet: "",
			ttsError: null
		});
	}
	pauseTts() {
		if (this.state.ttsStatus === "speaking" && typeof window < "u" && "speechSynthesis" in window) try {
			window.speechSynthesis.pause(), this.setState({ ttsStatus: "paused" });
		} catch {
			this.stopTts();
		}
	}
	resumeTts() {
		if (this.state.ttsStatus === "paused" && typeof window < "u" && "speechSynthesis" in window) try {
			window.speechSynthesis.resume(), this.setState({ ttsStatus: "speaking" });
		} catch {
			let e = this.state.ttsChunkIndex, t = ++this.runToken;
			this.cancelSpeechEngineOnly(), this.speakChunkAt(e, t);
		}
	}
	async speakSelection(e) {
		if (typeof window > "u" || !("speechSynthesis" in window)) {
			this.setState({ ttsError: "当前运行环境不支持系统语音合成接口" });
			return;
		}
		this.refreshVoices();
		let t = e.trim();
		if (!t) {
			this.setState({ ttsError: "请先在页面中划选需要朗读的文字" });
			return;
		}
		let n = A(t);
		if (n.length === 0) {
			this.setState({ ttsError: "所选内容为空，无法开始朗读" });
			return;
		}
		let r = ++this.runToken;
		this.cancelSpeechEngineOnly(), this.currentChunks = n;
		let i = this.ctx.document.getSnapshot();
		this.setState({
			ttsMode: "selection",
			ttsPage: i.currentPage || 1,
			ttsStatus: "speaking",
			ttsChunkIndex: 0,
			ttsChunkTotal: n.length,
			ttsSnippet: n[0].slice(0, 72),
			ttsError: null
		}), this.speakChunkAt(0, r);
	}
	async speakPage(e) {
		if (typeof window > "u" || !("speechSynthesis" in window)) {
			this.setState({ ttsError: "当前运行环境不支持系统语音合成接口" });
			return;
		}
		this.refreshVoices();
		let t = this.ctx.document.getSnapshot();
		if (!t.isOpen || t.pageCount <= 0) {
			this.setState({ ttsError: "请先打开PDF文档后再启动朗读" });
			return;
		}
		let n = ++this.runToken;
		this.cancelSpeechEngineOnly();
		let r = Math.max(1, Math.min(t.pageCount, e ?? t.currentPage ?? 1));
		this.setState({
			ttsMode: "page",
			ttsPage: r,
			ttsError: null
		});
		let i = await this.ctx.document.extractPageText(r);
		if (n !== this.runToken) return;
		let a = A(i);
		if (a.length === 0) {
			if (this.state.ttsAutoAdvance && r < t.pageCount) {
				let e = r + 1;
				this.ctx.document.goToPage(e), await this.speakPage(e);
				return;
			}
			this.setState({
				ttsStatus: "idle",
				ttsChunkIndex: 0,
				ttsChunkTotal: 0,
				ttsSnippet: "",
				ttsError: `第${r}页未提取到可朗读文字，扫描页可先执行OCR识别`
			});
		} else this.currentChunks = a, this.setState({
			ttsStatus: "speaking",
			ttsPage: r,
			ttsChunkIndex: 0,
			ttsChunkTotal: a.length,
			ttsSnippet: a[0].slice(0, 72),
			ttsError: null
		}), this.speakChunkAt(0, n);
	}
	resolveSelectedVoice(e) {
		if (typeof window > "u" || !("speechSynthesis" in window)) return null;
		let t = window.speechSynthesis.getVoices();
		if (!Array.isArray(t) || t.length === 0) return null;
		if (this.state.ttsVoiceURI) {
			let e = t.find((e) => e.voiceURI === this.state.ttsVoiceURI);
			if (e) return e;
		}
		let n = /[\u4e00-\u9fff]/.test(e);
		return j(t).find((e) => n ? e.lang.toLowerCase().startsWith("zh") : e.lang.toLowerCase().startsWith("en")) ?? t[0] ?? null;
	}
	speakChunkAt(e, t) {
		if (t !== this.runToken || typeof window > "u" || !("speechSynthesis" in window)) return;
		if (e >= this.currentChunks.length) {
			let e = this.ctx.document.getSnapshot();
			if (this.state.ttsMode === "page" && this.state.ttsAutoAdvance && e.isOpen && this.state.ttsPage < e.pageCount) {
				let e = this.state.ttsPage + 1;
				this.ctx.document.goToPage(e), this.speakPage(e);
				return;
			}
			this.setState({
				ttsStatus: "idle",
				ttsChunkIndex: 0,
				ttsChunkTotal: 0,
				ttsSnippet: ""
			});
			return;
		}
		let n = this.currentChunks[e], r = new SpeechSynthesisUtterance(n), i = this.resolveSelectedVoice(n);
		i ? (r.voice = i, r.lang = i.lang) : /[\u4e00-\u9fff]/.test(n) && (r.lang = "zh-CN"), r.rate = this.state.ttsRate, r.onend = () => {
			t === this.runToken && this.speakChunkAt(e + 1, t);
		}, r.onerror = (e) => {
			if (t !== this.runToken) return;
			let n = e.error;
			n !== "canceled" && n !== "interrupted" && this.setState({
				ttsStatus: "idle",
				ttsError: "语音合成中断，请检查系统语音配置后重试"
			});
		}, this.activeUtterance = r, this.setState({
			ttsStatus: "speaking",
			ttsChunkIndex: e,
			ttsChunkTotal: this.currentChunks.length,
			ttsSnippet: n.slice(0, 72)
		});
		try {
			window.speechSynthesis.speak(r);
		} catch {
			this.setState({
				ttsStatus: "idle",
				ttsError: "无法调用系统语音引擎，请重试"
			});
		}
	}
	dispose() {
		if (this.stopTts(), this.state.presenting && this.stopPresentation(), this.voicesBound && typeof window < "u" && "speechSynthesis" in window) {
			try {
				window.speechSynthesis.removeEventListener?.("voiceschanged", this.handleVoicesChanged);
			} catch {}
			this.voicesBound = !1;
		}
	}
};
function N({ ctx: e, controller: o }) {
	let s = b((t) => e.document.subscribe(t), () => e.document.getSnapshot()), c = b((e) => o.subscribe(e), () => o.getSnapshot()), l = v(null), u = v(null), d = v(!1), [f, p] = y(!1), [h, S] = y(0), [C, E] = y(!1), [D, O] = y(null), [A, j] = y(!1), [M, N] = y(String(c.slidePage));
	_(() => {
		N(String(c.slidePage));
	}, [c.slidePage]), _(() => {
		if (!c.presenting || !s.isOpen) return;
		let e = l.current;
		d.current = !1;
		let t = () => {
			let e = !!document.fullscreenElement;
			p(e), e ? d.current = !0 : d.current && (d.current = !1, o.stopPresentation());
		};
		document.addEventListener("fullscreenchange", t), e && typeof e.requestFullscreen == "function" && !document.fullscreenElement && e.requestFullscreen().catch(() => {});
		let n = () => {
			S((e) => e + 1);
		};
		return window.addEventListener("resize", n), () => {
			document.removeEventListener("fullscreenchange", t), window.removeEventListener("resize", n);
		};
	}, [
		c.presenting,
		s.isOpen,
		o
	]), _(() => {
		c.presenting && (s.isOpen || o.stopPresentation());
	}, [
		c.presenting,
		s.isOpen,
		o
	]), _(() => {
		if (!c.presenting) return;
		let e = (e) => {
			let t = e.target;
			e.key === "Escape" ? (e.preventDefault(), e.stopPropagation(), o.stopPresentation()) : t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.tagName === "SELECT") || (e.key === "ArrowRight" || e.key === "ArrowDown" || e.key === "PageDown" || e.key === " " || e.key === "Enter" ? (e.preventDefault(), e.stopPropagation(), o.stepSlide(1)) : e.key === "ArrowLeft" || e.key === "ArrowUp" || e.key === "PageUp" || e.key === "Backspace" ? (e.preventDefault(), e.stopPropagation(), o.stepSlide(-1)) : e.key === "Home" ? (e.preventDefault(), e.stopPropagation(), o.setSlidePage(1)) : e.key === "End" ? (e.preventDefault(), e.stopPropagation(), o.setSlidePage(s.pageCount)) : (e.key === "l" || e.key === "L") && (e.preventDefault(), e.stopPropagation(), o.setLaserEnabled(!o.getSnapshot().laserEnabled)));
		};
		return window.addEventListener("keydown", e, !0), () => {
			window.removeEventListener("keydown", e, !0);
		};
	}, [
		c.presenting,
		s.pageCount,
		o
	]), _(() => {
		if (!c.presenting || c.autoPlaySec <= 0) return;
		let t = window.setInterval(() => {
			let t = o.getSnapshot(), n = e.document.getSnapshot().pageCount;
			t.slidePage >= n ? o.setAutoPlaySec(0) : o.setSlidePage(t.slidePage + 1);
		}, c.autoPlaySec * 1e3);
		return () => {
			window.clearInterval(t);
		};
	}, [
		c.presenting,
		c.autoPlaySec,
		o,
		e
	]), _(() => {
		if (!c.presenting || !s.isOpen) return;
		let t = e.document.getPdfProxy(), n = u.current;
		if (!t || !n) return;
		let r = !1, i = null;
		return E(!0), (async () => {
			try {
				let e = await t.getPage(Math.max(1, Math.min(t.numPages, c.slidePage)));
				if (r) return;
				let a = (((e.rotate || 0) + (s.pageRotationDelta || 0)) % 360 + 360) % 360, o = e.getViewport({
					scale: 1,
					rotation: a
				}), l = Math.max(320, window.innerWidth - 64), u = Math.max(240, window.innerHeight - 116), d = Math.min(l / Math.max(1, o.width), u / Math.max(1, o.height)), f = e.getViewport({
					scale: d,
					rotation: a
				}), p = Math.min(window.devicePixelRatio || 1, 2);
				n.width = Math.max(1, Math.round(f.width * p)), n.height = Math.max(1, Math.round(f.height * p)), n.style.width = `${Math.round(f.width)}px`, n.style.height = `${Math.round(f.height)}px`;
				let m = n.getContext("2d");
				if (!m) return;
				m.fillStyle = "#ffffff", m.fillRect(0, 0, n.width, n.height), i = e.render({
					canvasContext: m,
					canvas: n,
					viewport: f,
					transform: p === 1 ? void 0 : [
						p,
						0,
						0,
						p,
						0,
						0
					]
				}), await i.promise;
			} catch {} finally {
				r || E(!1);
			}
		})(), () => {
			r = !0;
			try {
				i?.cancel?.();
			} catch {}
		};
	}, [
		e,
		c.presenting,
		c.slidePage,
		s.isOpen,
		s.fingerprint,
		s.pageRotationDelta,
		h
	]);
	let F = g(() => {
		typeof document < "u" && (document.fullscreenElement ? (d.current = !1, document.exitFullscreen().catch(() => {})) : l.current?.requestFullscreen && l.current.requestFullscreen().catch(() => {}));
	}, []);
	if (!c.presenting || !s.isOpen || typeof document > "u") return null;
	let I = () => {
		let e = Number.parseInt(M, 10);
		Number.isFinite(e) ? o.setSlidePage(e) : N(String(c.slidePage));
	};
	return x(/* @__PURE__ */ T("div", {
		ref: l,
		role: "dialog",
		"aria-modal": "true",
		"aria-label": "幻灯片演示模式",
		style: {
			position: "fixed",
			inset: 0,
			zIndex: 9999,
			backgroundColor: "#0b0c0f",
			display: "flex",
			flexDirection: "column",
			alignItems: "center",
			justifyContent: "center",
			userSelect: "none",
			cursor: c.laserEnabled && !A ? "none" : "default"
		},
		onPointerMove: (e) => {
			c.laserEnabled && O({
				x: e.clientX,
				y: e.clientY
			});
		},
		onPointerLeave: () => {
			O(null);
		},
		onClick: (e) => {
			A || (e.clientX / Math.max(1, window.innerWidth) < .22 ? o.stepSlide(-1) : o.stepSlide(1));
		},
		children: [
			/* @__PURE__ */ w("div", {
				style: {
					position: "relative",
					display: "flex",
					alignItems: "center",
					justifyContent: "center",
					paddingBottom: 56
				},
				children: /* @__PURE__ */ w("canvas", {
					ref: u,
					style: {
						display: "block",
						borderRadius: 4,
						boxShadow: "0 22px 60px rgba(0, 0, 0, 0.65)",
						backgroundColor: "#ffffff",
						opacity: C ? .88 : 1,
						transition: "opacity 120ms ease"
					}
				})
			}),
			c.laserEnabled && D && !A ? /* @__PURE__ */ w("div", {
				"aria-hidden": "true",
				style: {
					position: "fixed",
					left: D.x,
					top: D.y,
					width: 14,
					height: 14,
					marginLeft: -7,
					marginTop: -7,
					borderRadius: "50%",
					backgroundColor: "#ef4444",
					boxShadow: "0 0 0 3px rgba(239, 68, 68, 0.35), 0 0 18px 6px rgba(239, 68, 68, 0.7)",
					pointerEvents: "none",
					zIndex: 10002
				}
			}) : null,
			/* @__PURE__ */ T("div", {
				onMouseEnter: () => j(!0),
				onMouseLeave: () => j(!1),
				onClick: (e) => e.stopPropagation(),
				style: {
					position: "fixed",
					bottom: 20,
					left: "50%",
					transform: "translateX(-50%)",
					display: "inline-flex",
					alignItems: "center",
					gap: 8,
					padding: "7px 12px",
					borderRadius: 999,
					backgroundColor: "rgba(20, 22, 26, 0.88)",
					border: "1px solid rgba(255, 255, 255, 0.14)",
					backdropFilter: "blur(10px)",
					color: "#f3f4f6",
					boxShadow: "0 10px 30px rgba(0, 0, 0, 0.45)",
					zIndex: 10001,
					cursor: "default",
					flexWrap: "wrap",
					maxWidth: "94vw"
				},
				children: [
					/* @__PURE__ */ w("button", {
						type: "button",
						disabled: c.slidePage <= 1,
						title: "上一页",
						onClick: () => o.stepSlide(-1),
						style: P(!1, c.slidePage <= 1),
						children: /* @__PURE__ */ w(t, { size: 15 })
					}),
					/* @__PURE__ */ T("div", {
						style: {
							display: "inline-flex",
							alignItems: "center",
							gap: 4,
							fontSize: 12.5
						},
						children: [
							/* @__PURE__ */ w("span", { children: "第" }),
							/* @__PURE__ */ w("input", {
								type: "text",
								inputMode: "numeric",
								value: M,
								"aria-label": "跳转页码",
								onChange: (e) => N(e.target.value),
								onBlur: I,
								onKeyDown: (e) => {
									e.key === "Enter" && (I(), e.currentTarget.blur());
								},
								style: {
									width: 42,
									height: 24,
									textAlign: "center",
									borderRadius: 5,
									border: "1px solid rgba(255, 255, 255, 0.22)",
									backgroundColor: "rgba(255, 255, 255, 0.08)",
									color: "#ffffff",
									fontSize: 12.5,
									outline: "none"
								}
							}),
							/* @__PURE__ */ T("span", { children: [
								"/",
								s.pageCount,
								"页"
							] })
						]
					}),
					/* @__PURE__ */ w("button", {
						type: "button",
						disabled: c.slidePage >= s.pageCount,
						title: "下一页",
						onClick: () => o.stepSlide(1),
						style: P(!1, c.slidePage >= s.pageCount),
						children: /* @__PURE__ */ w(n, { size: 15 })
					}),
					/* @__PURE__ */ w("span", { style: {
						width: 1,
						height: 16,
						backgroundColor: "rgba(255, 255, 255, 0.16)"
					} }),
					/* @__PURE__ */ T("button", {
						type: "button",
						title: "切换红点激光笔（快捷键L）",
						onClick: () => o.setLaserEnabled(!c.laserEnabled),
						style: P(c.laserEnabled, !1),
						children: [/* @__PURE__ */ w(r, { size: 14 }), /* @__PURE__ */ w("span", { children: "激光笔" })]
					}),
					/* @__PURE__ */ w("div", {
						style: {
							display: "inline-flex",
							alignItems: "center",
							gap: 3
						},
						children: k.map((e) => /* @__PURE__ */ w("button", {
							type: "button",
							onClick: () => o.setAutoPlaySec(e.sec),
							style: P(c.autoPlaySec === e.sec, !1),
							children: e.sec === 0 ? "手动" : e.label
						}, e.sec))
					}),
					/* @__PURE__ */ w("span", { style: {
						width: 1,
						height: 16,
						backgroundColor: "rgba(255, 255, 255, 0.16)"
					} }),
					/* @__PURE__ */ w("button", {
						type: "button",
						title: f ? "退出系统全屏" : "进入系统全屏",
						onClick: F,
						style: P(!1, !1),
						children: w(f ? a : i, { size: 14 })
					}),
					/* @__PURE__ */ T("button", {
						type: "button",
						title: "退出演示（快捷键Esc）",
						onClick: () => o.stopPresentation(),
						style: {
							...P(!1, !1),
							backgroundColor: "rgba(239, 68, 68, 0.2)",
							color: "#fecaca",
							border: "1px solid rgba(239, 68, 68, 0.4)"
						},
						children: [/* @__PURE__ */ w(m, { size: 14 }), /* @__PURE__ */ w("span", { children: "退出" })]
					})
				]
			})
		]
	}), document.body);
}
function P(e, t) {
	return {
		display: "inline-flex",
		alignItems: "center",
		gap: 4,
		height: 28,
		padding: "0 9px",
		borderRadius: 999,
		border: e ? "1px solid rgba(239, 68, 68, 0.7)" : "1px solid transparent",
		backgroundColor: e ? "rgba(239, 68, 68, 0.25)" : "rgba(255, 255, 255, 0.08)",
		color: t ? "rgba(255, 255, 255, 0.35)" : e ? "#fecaca" : "#f3f4f6",
		fontSize: 12,
		cursor: t ? "not-allowed" : "pointer",
		whiteSpace: "nowrap"
	};
}
function F({ ctx: e, controller: t }) {
	let n = b((t) => e.document.subscribe(t), () => e.document.getSnapshot()), r = b((e) => t.subscribe(e), () => t.getSnapshot()), i = b((t) => e.slots.subscribe(t), () => e.slots.getActiveToolModalId());
	if (_(() => {
		!n.isOpen && r.ttsStatus !== "idle" && t.stopTts();
	}, [
		n.isOpen,
		r.ttsStatus,
		t
	]), !n.isOpen) return null;
	let a = i === D, l = r.ttsStatus !== "idle";
	return /* @__PURE__ */ T("div", {
		style: {
			display: "inline-flex",
			alignItems: "center",
			gap: 4
		},
		children: [
			/* @__PURE__ */ T("button", {
				type: "button",
				className: `toolbar-plugin-btn${r.presenting ? " is-active" : ""}`,
				title: "从当前页进入全屏幻灯片演示",
				onClick: () => t.startPresentation(n.currentPage),
				children: [/* @__PURE__ */ w(c, { size: 15 }), /* @__PURE__ */ w("span", { children: "幻灯片演示" })]
			}),
			/* @__PURE__ */ T("button", {
				type: "button",
				className: `toolbar-plugin-btn${a || l ? " is-active" : ""}`,
				title: "打开幻灯片与语音朗读控制面板",
				onClick: () => {
					t.setActiveTab("tts"), e.slots.openToolModal(a ? null : D);
				},
				children: [w(l ? f : p, { size: 15 }), /* @__PURE__ */ w("span", { children: r.ttsStatus === "speaking" ? `朗读第${r.ttsPage}页` : r.ttsStatus === "paused" ? "朗读已暂停" : "语音朗读" })]
			}),
			l ? /* @__PURE__ */ T(C, { children: [/* @__PURE__ */ w("button", {
				type: "button",
				className: "icon-btn-sm",
				title: r.ttsStatus === "paused" ? "继续朗读" : "暂停朗读",
				onClick: () => r.ttsStatus === "paused" ? t.resumeTts() : t.pauseTts(),
				children: w(r.ttsStatus === "paused" ? s : o, { size: 13 })
			}), /* @__PURE__ */ w("button", {
				type: "button",
				className: "icon-btn-sm",
				title: "停止朗读",
				onClick: () => t.stopTts(),
				children: /* @__PURE__ */ w(d, { size: 12 })
			})] }) : null,
			/* @__PURE__ */ w(N, {
				ctx: e,
				controller: t
			})
		]
	});
}
function I({ ctx: e, controller: t, onClose: n }) {
	let r = b((t) => e.document.subscribe(t), () => e.document.getSnapshot()), i = b((e) => t.subscribe(e), () => t.getSnapshot()), [a, p] = y(String(r.currentPage || 1));
	_(() => {
		t.refreshVoices();
	}, [t]), _(() => {
		p(String(r.currentPage || 1));
	}, [r.currentPage, r.fingerprint]);
	let m = typeof window < "u" && "speechSynthesis" in window;
	return /* @__PURE__ */ T("div", {
		className: "tool-modal-stack",
		children: [/* @__PURE__ */ T("div", {
			className: "tool-seg-group",
			children: [/* @__PURE__ */ w("button", {
				type: "button",
				className: `tool-seg-btn${i.activeTab === "present" ? " is-active" : ""}`,
				onClick: () => t.setActiveTab("present"),
				children: "幻灯片演示播放"
			}), /* @__PURE__ */ w("button", {
				type: "button",
				className: `tool-seg-btn${i.activeTab === "tts" ? " is-active" : ""}`,
				onClick: () => t.setActiveTab("tts"),
				children: "语音朗读"
			})]
		}), i.activeTab === "present" ? /* @__PURE__ */ T("div", {
			className: "tool-modal-stack",
			style: { gap: 12 },
			children: [/* @__PURE__ */ T("div", {
				style: {
					padding: 14,
					borderRadius: 10,
					backgroundColor: "var(--bg-chrome)",
					border: "1px solid var(--border-subtle)",
					display: "flex",
					flexDirection: "column",
					gap: 12
				},
				children: [
					/* @__PURE__ */ T("div", {
						className: "tool-form-row",
						children: [/* @__PURE__ */ T("label", {
							className: "tool-field",
							style: { maxWidth: 180 },
							children: [/* @__PURE__ */ T("span", { children: [
								"起始演示页码（共",
								r.pageCount,
								"页）"
							] }), /* @__PURE__ */ w("input", {
								type: "number",
								className: "tool-input",
								min: 1,
								max: Math.max(1, r.pageCount),
								value: a,
								onChange: (e) => p(e.target.value)
							})]
						}), /* @__PURE__ */ T("div", {
							className: "tool-field",
							children: [/* @__PURE__ */ w("span", { children: "自动轮播间隔" }), /* @__PURE__ */ w("div", {
								className: "tool-seg-group",
								children: k.map((e) => /* @__PURE__ */ w("button", {
									type: "button",
									className: `tool-seg-btn${i.autoPlaySec === e.sec ? " is-active" : ""}`,
									onClick: () => t.setAutoPlaySec(e.sec),
									children: e.label
								}, e.sec))
							})]
						})]
					}),
					/* @__PURE__ */ T("label", {
						className: "tool-checkbox-row",
						children: [/* @__PURE__ */ w("input", {
							type: "checkbox",
							checked: i.laserEnabled,
							onChange: (e) => t.setLaserEnabled(e.target.checked)
						}), /* @__PURE__ */ w("span", { children: "进入演示后默认开启红色激光笔光标（播放中可按L键开关）" })]
					}),
					/* @__PURE__ */ w("div", {
						style: {
							fontSize: 12,
							color: "var(--text-muted)",
							lineHeight: 1.6
						},
						children: "演示期间可使用左右方向键、空格键翻页，按Esc键退出并同步停留在当前页。"
					})
				]
			}), /* @__PURE__ */ T("div", {
				className: "tool-modal-actions",
				children: [
					/* @__PURE__ */ w("button", {
						type: "button",
						className: "hub-btn",
						onClick: n,
						children: "关闭"
					}),
					/* @__PURE__ */ T("button", {
						type: "button",
						className: "hub-btn",
						onClick: () => t.startPresentation(1),
						children: [/* @__PURE__ */ w(l, { size: 14 }), /* @__PURE__ */ w("span", { children: "从第1页播放" })]
					}),
					/* @__PURE__ */ T("button", {
						type: "button",
						className: "hub-btn hub-btn-primary",
						onClick: () => {
							let e = Number.parseInt(a, 10);
							t.startPresentation(Number.isFinite(e) ? e : r.currentPage);
						},
						children: [/* @__PURE__ */ w(c, { size: 14 }), /* @__PURE__ */ w("span", { children: "开始全屏演示" })]
					})
				]
			})]
		}) : /* @__PURE__ */ T("div", {
			className: "tool-modal-stack",
			style: { gap: 12 },
			children: [
				m ? null : /* @__PURE__ */ w("div", {
					className: "tool-error-banner",
					children: "当前环境未提供系统语音合成接口，请在支持语音朗读的桌面客户端中使用。"
				}),
				/* @__PURE__ */ T("div", {
					style: {
						padding: 14,
						borderRadius: 10,
						backgroundColor: "var(--bg-chrome)",
						border: "1px solid var(--border-subtle)",
						display: "flex",
						flexDirection: "column",
						gap: 12
					},
					children: [
						/* @__PURE__ */ T("div", {
							className: "tool-form-row",
							children: [/* @__PURE__ */ T("label", {
								className: "tool-field",
								children: [/* @__PURE__ */ w("span", { children: "系统朗读音色" }), /* @__PURE__ */ w("select", {
									className: "tool-input",
									value: i.ttsVoiceURI,
									onChange: (e) => t.setTtsVoiceURI(e.target.value),
									children: i.voices.length === 0 ? /* @__PURE__ */ w("option", {
										value: "",
										children: "系统默认音色"
									}) : i.voices.map((e) => /* @__PURE__ */ T("option", {
										value: e.voiceURI,
										children: [
											e.name,
											" (",
											e.lang,
											")"
										]
									}, e.voiceURI))
								})]
							}), /* @__PURE__ */ T("div", {
								className: "tool-field",
								children: [/* @__PURE__ */ w("span", { children: "朗读语速" }), /* @__PURE__ */ w("div", {
									className: "tool-seg-group",
									children: O.map((e) => /* @__PURE__ */ w("button", {
										type: "button",
										className: `tool-seg-btn${i.ttsRate === e.rate ? " is-active" : ""}`,
										onClick: () => t.setTtsRate(e.rate),
										children: e.label
									}, e.rate))
								})]
							})]
						}),
						/* @__PURE__ */ T("label", {
							className: "tool-checkbox-row",
							children: [/* @__PURE__ */ w("input", {
								type: "checkbox",
								checked: i.ttsAutoAdvance,
								onChange: (e) => t.setTtsAutoAdvance(e.target.checked)
							}), /* @__PURE__ */ w("span", { children: "本页朗读结束后自动翻至下一页继续播放" })]
						}),
						i.ttsStatus === "idle" ? null : /* @__PURE__ */ T("div", {
							style: {
								padding: "10px 12px",
								borderRadius: 8,
								backgroundColor: "var(--bg-surface)",
								border: "1px solid var(--border-subtle)",
								display: "flex",
								flexDirection: "column",
								gap: 6
							},
							children: [/* @__PURE__ */ T("div", {
								style: {
									display: "flex",
									alignItems: "center",
									justifyContent: "space-between",
									fontSize: 12,
									color: "var(--text-secondary)"
								},
								children: [/* @__PURE__ */ w("span", { children: i.ttsMode === "selection" ? "正在朗读选中文字" : `正在朗读第${i.ttsPage}页共${r.pageCount}页` }), /* @__PURE__ */ T("span", { children: [
									"片段",
									Math.min(i.ttsChunkIndex + 1, Math.max(1, i.ttsChunkTotal)),
									"/",
									Math.max(1, i.ttsChunkTotal)
								] })]
							}), i.ttsSnippet ? /* @__PURE__ */ w("div", {
								style: {
									fontSize: 12.5,
									color: "var(--text-primary)",
									lineHeight: 1.5,
									overflow: "hidden",
									textOverflow: "ellipsis",
									whiteSpace: "nowrap"
								},
								children: i.ttsSnippet
							}) : null]
						})
					]
				}),
				i.ttsError ? /* @__PURE__ */ w("div", {
					className: "tool-error-banner",
					children: i.ttsError
				}) : null,
				/* @__PURE__ */ T("div", {
					className: "tool-modal-actions",
					children: [/* @__PURE__ */ w("button", {
						type: "button",
						className: "hub-btn",
						onClick: n,
						children: "关闭"
					}), i.ttsStatus === "idle" ? /* @__PURE__ */ T(C, { children: [/* @__PURE__ */ T("button", {
						type: "button",
						className: "hub-btn",
						disabled: !m,
						onClick: () => {
							let e = typeof window < "u" && window.getSelection()?.toString() || "";
							t.speakSelection(e);
						},
						children: [/* @__PURE__ */ w(f, { size: 14 }), /* @__PURE__ */ w("span", { children: "朗读选中文字" })]
					}), /* @__PURE__ */ T("button", {
						type: "button",
						className: "hub-btn hub-btn-primary",
						disabled: !m,
						onClick: () => void t.speakPage(r.currentPage),
						children: [/* @__PURE__ */ w(s, { size: 14 }), /* @__PURE__ */ T("span", { children: [
							"朗读当前第",
							r.currentPage,
							"页"
						] })]
					})] }) : /* @__PURE__ */ T(C, { children: [
						/* @__PURE__ */ T("button", {
							type: "button",
							className: "hub-btn",
							disabled: i.ttsMode !== "page" || i.ttsPage <= 1,
							onClick: () => void t.speakPage(Math.max(1, i.ttsPage - 1)),
							children: [/* @__PURE__ */ w(l, { size: 14 }), /* @__PURE__ */ w("span", { children: "上一页" })]
						}),
						/* @__PURE__ */ T("button", {
							type: "button",
							className: "hub-btn",
							onClick: () => i.ttsStatus === "paused" ? t.resumeTts() : t.pauseTts(),
							children: [w(i.ttsStatus === "paused" ? s : o, { size: 14 }), /* @__PURE__ */ w("span", { children: i.ttsStatus === "paused" ? "继续" : "暂停" })]
						}),
						/* @__PURE__ */ T("button", {
							type: "button",
							className: "hub-btn",
							disabled: i.ttsMode !== "page" || i.ttsPage >= r.pageCount,
							onClick: () => void t.speakPage(Math.min(r.pageCount, i.ttsPage + 1)),
							children: [/* @__PURE__ */ w(u, { size: 14 }), /* @__PURE__ */ w("span", { children: "下一页" })]
						}),
						/* @__PURE__ */ T("button", {
							type: "button",
							className: "hub-btn",
							onClick: () => t.stopTts(),
							children: [/* @__PURE__ */ w(d, { size: 13 }), /* @__PURE__ */ w("span", { children: "停止" })]
						})
					] })]
				})
			]
		})]
	});
}
var L = {
	name: E,
	inject: [
		"document",
		"slots",
		"host"
	],
	apply(e) {
		let t = new M(e);
		e.effect(() => () => {
			t.dispose();
		}), e.slots.registerToolbarItem(e, {
			id: `${E}.btn`,
			pluginId: E,
			order: 65,
			label: "演示与朗读",
			placement: "ribbon",
			render: () => /* @__PURE__ */ w(F, {
				ctx: e,
				controller: t
			})
		}), e.slots.registerToolModal(e, {
			id: D,
			pluginId: E,
			order: 65,
			title: "全屏幻灯片演示与语音朗读",
			summary: "支持全屏幻灯片演示、红点激光笔、定时轮播以及系统离线语音朗读",
			requiresOpenDocument: !0,
			icon: /* @__PURE__ */ w(c, { size: 16 }),
			render: (n) => /* @__PURE__ */ w(I, {
				ctx: e,
				controller: t,
				onClose: n
			})
		}), e.slots.registerContextMenuItem(e, {
			id: `${E}.ctx-speak-selection`,
			pluginId: E,
			group: "plugin",
			order: 50,
			scopes: ["selection"],
			label: "朗读选中文字",
			visible: (e) => !!(e.selectedText && e.selectedText.trim().length > 0),
			onSelect: (e) => {
				t.speakSelection(e.selectedText);
			}
		}), e.slots.registerContextMenuItem(e, {
			id: `${E}.ctx-present-page`,
			pluginId: E,
			group: "view",
			order: 51,
			scopes: ["page", "thumbnail"],
			label: "从当前页开始幻灯片演示",
			onSelect: (e) => {
				t.startPresentation(e.pageNumber);
			}
		});
	}
}, R = L, z = {
	id: "ext.presentation-read-aloud",
	name: "幻灯片演示与语音朗读",
	version: "1.0.0",
	author: "官方扩展",
	category: "pdfexpert",
	defaultEnabled: !1,
	canDisable: !0,
	summary: "提供深色全屏幻灯片演示、红点激光笔光标与定时轮播翻页，同时支持调用系统离线语音朗读当前页或选中文字。",
	capabilities: [
		"全屏幻灯片演示与键盘快捷翻页",
		"红点激光笔与多档定时自动轮播",
		"系统离线语音朗读与读完自动翻页"
	],
	inject: [
		"document",
		"slots",
		"host"
	],
	source: "marketplace",
	plugin: L
};
export { z as default, z as manifest, R as plugin };
