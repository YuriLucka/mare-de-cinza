(function() {
	// src/arte/pixel.js
	const R = {
		stone: "0a1218 12212a 1d343c 335054 60756a a39a78",
		cobble: "090f15 0f1b23 182a31 2a4044 4f5f56 8a8062",
		mud: "0b0f12 151a1b 232826 3a3a30 5c533d 8d7850",
		wood: "0c0d11 1a1719 2c2423 473529 6e4d31 a3753f",
		bone: "161d22 2c3a3d 526060 8a8f80 c4bd9c efe4bf",
		oil: "1a1410 36270f 5f4213 94681a cc9726 f2c94c",
		flesh: "10191d 1d2f32 33504e 567468 8b9c80 c5c59a",
		rust: "140d10 2b1515 4c2019 7c321d b34f26 e0803a",
		sangue: "0b0306 24050a 450a12 6e0e18 a3141f d8302c",
		bronze: "0c1716 16302c 26504a 4a7462 8d8f52 dcb95a",
		cloth: "0a0e16 101a26 1b2b3b 2d4352 50666a 8a9384",
		water: "0a1a22 0f2a33 184450 2b6a70 68a08c e0c070",
		sal: "1a2330 39475a 6f7f8c a9b2b0 dcd9c8 fff8e6",
		aurora: "1c1f33 3a3350 6e4a5e a86a62 dd9a70 f7d49a",
		mar: "0a1826 102c42 1b4d66 3a8794 86c9c0 e6fae6",
		contra: "0b0a1c 1b1738 2b2456 3f3478 544894 6a60ac",
		kraken: "07110f 10241f 1e4236 35644b 5f8f60 a9c07a",
		nacar: "14121f 2c2942 514f70 85869c bdbfc0 f5ecd6",
		abismo: "0b0a1c 17132f 2a214c 46366c 765688 c295a6",
		afogado: "0d141c 1c2b38 34505a 5a7f80 93b0a0 d3dcc0",
		sky: "0c1d27 12303a 1d4850 37666a 6d8e80 b9b48c"
	};
	for (const [k, c] of Object.entries({
		ink: "060a0f",
		hot: "fff3c0",
		fire: "ffc64a",
		ember: "f0802a",
		win: "d98a32",
		eye: "a8f0d8"
	})) R[k] = Array(6).fill(c).join(" ");
	const names = Object.keys(R);
	const M = {};
	const RGB = [null];
	names.forEach((n, i) => {
		M[n] = i + 1;
		RGB.push(R[n].split(" ").map((h) => [
			0,
			2,
			4
		].map((j) => parseInt(h.substr(j, 2), 16))));
	});
	const BAY = [
		0,
		8,
		2,
		10,
		12,
		4,
		14,
		6,
		3,
		11,
		1,
		9,
		15,
		7,
		13,
		5
	].map((v) => (v + .5) / 16 - .5);
	const H = (x, y = 0, s = 0) => {
		let n = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(s, 982451653);
		n = Math.imul(n ^ n >>> 13, 0x4bf19f61);
		return ((n ^ n >>> 16) >>> 0) / 4294967296;
	};
	var Buf = class {
		constructor(w, h) {
			this.w = w;
			this.h = h;
			this.m = new Uint8Array(w * h);
			this.b = new Float32Array(w * h);
			this.ox = 0;
			this.oy = 0;
		}
		p(x, y, m, b = 0) {
			x = Math.round(x + this.ox);
			y = Math.round(y + this.oy);
			if (x < 0 || y < 0 || x >= this.w || y >= this.h) return;
			const i = y * this.w + x;
			this.m[i] = M[m];
			this.b[i] = b;
		}
		tint(x, y, d) {
			x = Math.round(x + this.ox);
			y = Math.round(y + this.oy);
			if (x >= 0 && y >= 0 && x < this.w && y < this.h) this.b[y * this.w + x] += d;
		}
		rect(x, y, w, h, m, b = 0) {
			for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.p(x + i, y + j, m, b);
		}
		ell(cx, cy, rx, ry, m, b = 0, v = 1.1) {
			for (let y = -Math.ceil(ry); y <= ry; y++) for (let x = -Math.ceil(rx); x <= rx; x++) {
				const n = x / rx, k = y / ry;
				if (n * n + k * k <= 1.02) this.p(cx + x, cy + y, m, b - (n * .45 + k * .8) * v);
			}
		}
		shade(cx, cy, rx, ry, d = -1.3) {
			for (let y = -ry; y <= ry; y++) for (let x = -rx; x <= rx; x++) if ((x / rx) ** 2 + (y / ry) ** 2 <= 1) this.tint(cx + x, cy + y, d);
		}
		poly(a, m, b = 0) {
			const f = typeof b == "function" ? b : () => b, ys = a.map((p) => p[1]);
			for (let y = Math.floor(Math.min(...ys)); y <= Math.max(...ys); y++) {
				const xs = [];
				a.forEach((p, i) => {
					const q = a[(i + 1) % a.length], Y = y + .01;
					if (p[1] <= Y != q[1] <= Y) xs.push(p[0] + (Y - p[1]) / (q[1] - p[1]) * (q[0] - p[0]));
				});
				xs.sort((p, q) => p - q);
				for (let i = 0; i + 1 < xs.length; i += 2) for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) this.p(x, y, m, f(x, y));
			}
		}
		line(x0, y0, x1, y1, t, m, b = 0) {
			const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1)), o = (t - 1) / 2;
			for (let i = 0; i <= n; i++) {
				const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
				for (let j = 0; j < t; j++) for (let k = 0; k < t; k++) this.p(x + k - o, y + j - o, m, b + (t > 1 ? j == 0 ? .5 : j == t - 1 ? -.6 : 0 : 0));
			}
		}
		chain(pts, m = "stone") {
			for (let i = 0; i + 1 < pts.length; i++) {
				const [a, b] = pts[i], [c, d] = pts[i + 1], n = Math.max(1, Math.round(Math.hypot(c - a, d - b)));
				for (let k = 0; k < n; k++) {
					const x = a + (c - a) * k / n, y = b + (d - b) * k / n;
					if (k % 3 < 2) this.p(x, y, m, 1.4);
					if (k % 3 == 0) this.p(x, y + 1, m, .3);
				}
			}
		}
		copy(o) {
			this.m.set(o.m);
			this.b.set(o.b);
		}
		cola(o, x) {
			for (let y = 0; y < this.h; y++) {
				this.m.set(o.m.subarray(y * o.w, (y + 1) * o.w), y * this.w + x);
				this.b.set(o.b.subarray(y * o.w, (y + 1) * o.w), y * this.w + x);
			}
		}
		estende(m) {
			if (!m) return;
			const W = this.w;
			for (let y = 0; y < this.h; y++) {
				const r = y * W;
				for (let k = 0; k < m; k++) {
					const e = r + m - 1 - k, d = r + W - m + k, a = r + m + k, z = r + W - m - 1 - k, q = (k + 1) / m * 1.6;
					this.m[e] = this.m[a];
					this.b[e] = this.b[a] - q;
					this.m[d] = this.m[z];
					this.b[d] = this.b[z] - q;
				}
			}
		}
		spr(x, y, f, o = {}) {
			const t = o.grande ? TMG : TMP, P = o.grande ? 126 : 90;
			t.m.fill(0);
			t.b.fill(0);
			t.ox = 90;
			t.oy = P;
			f(t);
			const X = Math.round(x + this.ox), Y = Math.round(y + this.oy), sy = o.sy ?? 1, W = t.w, c = o.claro || 0;
			const at = (i, j) => i < 0 || j < 0 || i >= W || j >= t.h ? 0 : t.m[j * W + i];
			for (let dj = -P; dj < 20; dj++) {
				const j = P + Math.round(dj / sy), y2 = Y + dj;
				if (j < 0 || j >= t.h || y2 < 0 || y2 >= this.h) continue;
				for (let i = 0; i < W; i++) {
					const x2 = X + (o.flip ? 90 - i : i - 90);
					if (x2 < 0 || x2 >= this.w) continue;
					if (o.falha && BAY[(y2 & 3) * 4 + (x2 & 3)] + .5 < o.falha) continue;
					const k = j * W + i, m = t.m[k], z = y2 * this.w + x2;
					if (m) {
						this.m[z] = m;
						this.b[z] = t.b[k] + c + (at(i, j - 1) ? at(i, j + 1) ? 0 : -.45 : .45);
					} else if (at(i + 1, j) || at(i - 1, j) || at(i, j + 1) || at(i, j - 1)) this.m[z] = M.ink;
				}
			}
		}
	};
	const TMP = new Buf(180, 110);
	const TMG = new Buf(180, 146);
	let IM = null;
	let LZ = /* @__PURE__ */ new Float32Array(14400);
	function paint(g, b, amb, ls, feixe) {
		const LW = b.w >> 1;
		if (!IM || IM.width !== b.w) IM = g.createImageData(b.w, b.h);
		if (LZ.length !== LW * 90) LZ = new Float32Array(LW * 90);
		const d = IM.data;
		LZ.fill(amb);
		for (const [a, c, r, p] of ls) {
			if (!(r > 0) || !p) continue;
			const y0 = Math.max(0, Math.floor((c - r / 1.25) / 2)), y1 = Math.min(90, Math.ceil((c + r / 1.25) / 2) + 1), x0 = Math.max(0, Math.floor((a - r) / 2)), x1 = Math.min(LW, Math.ceil((a + r) / 2) + 1), r2 = r * r;
			for (let y = y0; y < y1; y++) {
				const dy = (y * 2 - c) * 1.25, o = y * LW;
				if (Math.abs(dy) < r) for (let x = x0; x < x1; x++) {
					const dx = x * 2 - a, q = dx * dx + dy * dy;
					if (q < r2) LZ[o + x] += (1 - Math.sqrt(q) / r) * p;
				}
			}
		}
		if (feixe) {
			const { x: X, y: Y, a, w, f } = feixe, c = Math.cos(a), s = Math.sin(a), T = Math.tan(w);
			for (let y = 42; y < 90; y++) for (let x = 0; x < LW; x++) {
				const dx = x * 2 - X, dy = (y * 2 - Y) * 1.8, u = dx * c + dy * s;
				if (u > 0) {
					const v = Math.abs(dy * c - dx * s) / (u * T + 6);
					if (v < 1) LZ[y * LW + x] += f * (1 - v * v) * (1 - u / 520);
				}
			}
		}
		for (let y = 0, i = 0; y < b.h; y++) for (let x = 0; x < b.w; x++, i++) {
			const z = LZ[(y >> 1) * LW + (x >> 1)], l = Math.max(0, Math.min(5, Math.floor((z > .66 ? .66 + (z - .66) * .38 : z) * 5 + b.b[i] + BAY[(y & 3) * 4 + (x & 3)] * .95 + .3))), c = RGB[b.m[i] || 1][l];
			d[i * 4] = c[0];
			d[i * 4 + 1] = c[1];
			d[i * 4 + 2] = c[2];
			d[i * 4 + 3] = 255;
		}
		const T = g.getTransform();
		g.putImageData(IM, T.e, T.f);
	}
	// src/arte/hud.js
	const rain = (g, t, n, w, h, cor = ["#2b6a7088", "#68a08c99"]) => {
		for (let i = 0; i < n; i++) {
			const sp = 150 + H(i, 1) * 80, y = (H(i, 2) * h + t * sp) % (h + 12) - 6, x = (H(i, 3) * w - y * .25 + w) % w | 0;
			g.fillStyle = i % 3 ? cor[0] : cor[1];
			g.fillRect(x, y | 0, 1, 3);
			g.fillRect(x - 1, (y | 0) + 3, 1, 2);
		}
	};
	// src/arte/cenario.js
	const ceu = (b, x0, x1, y1, lx, ly, m = "sky") => {
		for (let y = 0; y < y1; y++) for (let x = x0; x < x1; x++) {
			const r = Math.hypot(x - lx, (y - ly) * 1.2), n = Math.sin(x * .045 + Math.sin(y * .16) * 2) * Math.sin(y * .24 + x * .013) + Math.sin(x * .11 - y * .2) * .3;
			b.p(x, y, m, .5 + y / y1 * .9 - r / 150 + (n > .5 ? -1.1 : n > .35 ? .8 : 0));
		}
		for (let y = -10; y <= 10; y++) for (let x = -10; x <= 10; x++) if (x * x + y * y < 96) {
			const n = Math.sin((lx + x) * .045 + Math.sin((ly + y) * .16) * 2) * Math.sin((ly + y) * .24 + (lx + x) * .013);
			b.p(lx + x, ly + y, n > .5 ? m : "bone", n > .5 ? 1.6 : 2.6 - (H(x >> 2, y >> 2, 3) > .7 ? 1.2 : 0));
		}
	};
	// src/arte/titulo.js
	const FAROL = {
		x: 258,
		y: 30
	};
	/** Fundo parado, montado uma vez. luaX: onde a lua fica no céu. */
	function titulo(luaX = 184) {
		const b = new Buf(320, 180);
		ceu(b, 0, 320, 112, luaX, 28, "sky");
		for (let i = 0, x = -6; x < 168; i++) {
			const w = 11 + H(i, 8) * 13, h = 10 + H(i, 9) * 22, torto = (H(i, 4) - .5) * 8, base = 112;
			b.poly([
				[x, base],
				[x + torto * .3, base - h],
				[x + w / 2 + torto, base - h - 9],
				[x + w + torto * .3, base - h],
				[x + w, base]
			], "cloth", (X, Y) => -.9 + (X < x + w / 2 ? .25 : -.35) - (Y < base - h ? .25 : 0));
			if (H(i, 3) > .72) b.rect(x + w / 2 - 1, base - h + 4, 2, 3, "win");
			x += w - 2;
		}
		b.poly([
			[96, 112],
			[98, 52],
			[104, 40],
			[110, 52],
			[112, 112]
		], "cloth", (X) => -1 + (X < 104 ? .3 : -.3));
		b.rect(101, 58, 6, 7, "ink");
		b.rect(103, 61, 2, 3, "win", -.4);
		for (let y = 110; y < 180; y++) for (let x = 0; x < 320; x++) {
			const fundo = (y - 110) / 70, faixa = Math.sin(x * .06 + y * .9) * .4 + Math.sin(x * .013 - y * .31) * .5;
			const lua = Math.abs(x - luaX + Math.sin(y * 1.3) * (y - 110) * .12) < 4 + (y - 110) * .25 && H(x >> 1, y, 8) > .35 ? 1.6 - fundo : 0;
			b.p(x, y, "mar", -1.1 + fundo * .5 + (faixa > .62 ? .7 : 0) + (H(x >> 2, y, 3) > .97 ? .8 : 0) + lua);
		}
		for (const [x, h, a] of [
			[
				146,
				34,
				-.18
			],
			[
				176,
				22,
				.25
			],
			[
				196,
				28,
				-.08
			]
		]) {
			b.line(x, 122, x + Math.sin(a) * h, 122 - h, 1, "wood", -.8);
			b.line(x - 6 + Math.sin(a) * h * .7, 122 - h * .7, x + 6 + Math.sin(a) * h * .7, 122 - h * .7, 1, "wood", -1);
			b.poly([
				[x + Math.sin(a) * h * .65, 122 - h * .66],
				[x + 7 + Math.sin(a) * h * .4, 122 - h * .35],
				[x + Math.sin(a) * h * .3, 122 - h * .3]
			], "cloth", -.6);
		}
		b.poly([
			[204, 180],
			[214, 132],
			[226, 116],
			[240, 104],
			[262, 98],
			[290, 102],
			[320, 96],
			[320, 180]
		], "stone", (x, y) => (H(x / 5 | 0, y / 4 | 0) - .5) * 1.4 - (x - 250) * .012 - (y - 100) * .008);
		for (let i = 0; i < 26; i++) {
			const x = 210 + H(i, 2) * 110, y = 110 + H(i, 5) * 66;
			b.line(x, y, x + 6 + H(i, 7) * 8, y + 3, 1, "stone", -1.4);
		}
		const x = FAROL.x, base = 100, w = 12;
		b.poly([
			[x - w, base],
			[x - w * .6, 42],
			[x + w * .6, 42],
			[x + w, base]
		], "bone", (X, Y) => -.1 - (X - x) / w * .9 + (Math.floor((Y - base + 300) / 12) % 2 ? -1.25 : 0));
		b.rect(x - 3, 86, 6, 14, "ink");
		for (const y of [56, 70]) b.rect(x - 1, y, 3, 5, "ink");
		b.rect(x - 10, 39, 21, 3, "stone", 1);
		for (let i = -9; i < 11; i += 3) b.rect(x + i, 35, 1, 4, "stone", .4);
		b.rect(x - 7, 22, 15, 15, "ink");
		for (const k of [
			-7,
			-2,
			3,
			7
		]) b.rect(x + k, 22, 1, 15, "bronze", .8);
		b.poly([
			[x - 10, 22],
			[x + 11, 22],
			[x, 10]
		], "rust", (X) => .5 - (X - x) * .1);
		b.rect(x, 6, 1, 4, "rust", .6);
		for (let i = 0; i < 40; i++) {
			const px = 206 + H(i, 11) * 20 + i * .4, py = 134 + i * 1.1;
			b.p(px, py, "mar", 1.6);
		}
		return b;
	}
	/** Copia o fundo e põe o que mexe: brilho da água, a lâmpada e a espuma. Devolve as luzes. */
	function quadroDoTitulo(b, fundo, t, facho, lua = 184) {
		b.copy(fundo);
		for (let i = 0; i < 70; i++) {
			const y = 114 + H(i, 1) * 64, x = (H(i, 2) * 360 + t * (6 + H(i, 3) * 10)) % 360 - 20, l = 3 + H(i, 4) * 6;
			if (Math.sin(t * 2 + i) > .2) b.rect(x, y, l, 1, "mar", 1.2);
		}
		const lampada = .6 + Math.sin(t * 9) * .15 + facho * 1.2;
		b.rect(FAROL.x - 6, 24, 13, 12, "fire", 0);
		b.rect(FAROL.x - 3, 27, 7, 6, "hot");
		for (let i = 0; i < 18; i++) {
			const k = (t * .6 + H(i, 7)) % 1, x = 206 + H(i, 8) * 30 - k * 10, y = 128 + H(i, 9) * 40;
			if (k < .5) b.p(x, y, "mar", 1.8 - k * 3);
		}
		return [
			[
				FAROL.x,
				FAROL.y,
				40 + facho * 70,
				lampada
			],
			[
				lua,
				28,
				110,
				.42
			],
			[
				lua,
				150,
				60,
				.18
			],
			[
				104,
				62,
				18,
				.25
			]
		];
	}
	// mock/menu.ts
	const LUA = 214;
	const q = new URLSearchParams(location.search);
	const PARADO = q.has("t");
	const fundo = titulo(LUA);
	const b = new Buf(320, 180);
	const g = document.getElementById("cena").getContext("2d");
	const CICLO = 9;
	/** Relâmpago: dois clarões curtos e o resto do céu apagando. 0 a 1. */
	const clarao = (t) => {
		const k = t % CICLO;
		return k < .08 ? 1 : k < .16 ? .25 : k < .24 ? .85 : k < .7 ? Math.max(0, .6 - (k - .24) * 1.3) : 0;
	};
	/** O farol engasga: às vezes a chama quase some e o facho não sai. */
	const engasga = (t) => H(Math.floor(t * 5), 17) > .9 || t % 13 > 6 && t % 13 < 6.5;
	function facho(t) {
		const a = t * .75, lado = Math.sin(a), frente = Math.cos(a), x = FAROL.x, y = FAROL.y;
		if (frente >= .97) return;
		const ponta = x + lado * 420, abre = 10 + Math.abs(frente) * 26, k = .46 * (1 - Math.abs(frente) * .5) * (frente < 0 ? .5 : 1);
		const gr = g.createLinearGradient(x, y, ponta, y);
		gr.addColorStop(0, `rgba(255,230,160,${k})`);
		gr.addColorStop(1, "rgba(255,230,160,0)");
		g.fillStyle = gr;
		g.beginPath();
		g.moveTo(x, y - 2);
		g.lineTo(ponta, y - abre - 10);
		g.lineTo(ponta, y + abre - 4);
		g.lineTo(x, y + 2);
		g.fill();
	}
	/** O que dorme no fundo, de pé atrás da cidade afogada: só o relâmpago mostra. Pinta só onde é céu. */
	const mascara = (() => {
		const c = document.createElement("canvas");
		c.width = 320;
		c.height = 180;
		const m = c.getContext("2d");
		m.fillStyle = "#fff";
		m.beginPath();
		const cx = 160, topo = 40, base = 112;
		m.moveTo(114, base);
		m.lineTo(116, 74);
		m.lineTo(124, 56);
		m.lineTo(132, 66);
		m.lineTo(140, 78);
		m.quadraticCurveTo(143, topo, cx, 37);
		m.quadraticCurveTo(177, topo, 180, 78);
		m.lineTo(188, 64);
		m.lineTo(198, 54);
		m.lineTo(205, 72);
		m.lineTo(208, base);
		m.closePath();
		m.fill();
		const d = m.getImageData(0, 0, 320, 180).data, out = [];
		for (let k = 0; k < 57600; k++) if (d[k * 4 + 3] > 127) out.push(k);
		return out;
	})();
	const CEU = fundo.m[1605];
	function silhueta(k) {
		if (k <= 0) return;
		for (const i of mascara) if (b.m[i] === CEU) b.b[i] = -3;
	}
	/** Os olhos acendem um instante depois do clarão. */
	function olhos(k) {
		if (k > .2) {
			g.fillStyle = `rgba(210,40,30,${Math.min(1, (k - .2) * 1.6)})`;
			g.fillRect(153, 52, 2, 1);
			g.fillRect(165, 52, 2, 1);
		}
	}
	/** Neblina rente ao mar, andando devagar. */
	function neblina(t) {
		for (let i = 0; i < 5; i++) {
			const y = 100 + i * 7, x = (t * (3 + i) + i * 90) % 480 - 160, w = 220;
			const gr = g.createLinearGradient(x, 0, x + w, 0);
			gr.addColorStop(0, "rgba(150,175,170,0)");
			gr.addColorStop(.5, `rgba(150,175,170,${.07 + i * .012})`);
			gr.addColorStop(1, "rgba(150,175,170,0)");
			g.fillStyle = gr;
			const h = 6 + i;
			for (let r = 0; r < h; r++) {
				g.globalAlpha = Math.sin((r + .5) / h * Math.PI);
				g.fillRect(x, y + r, w, 1);
			}
			g.globalAlpha = 1;
		}
	}
	function quadro(t) {
		const ofusca = Math.max(0, (Math.cos(t * .75) - .9) / .1), c = clarao(t), morre = engasga(t);
		const luzes = quadroDoTitulo(b, fundo, t, morre ? 0 : ofusca, LUA);
		if (morre) {
			b.rect(FAROL.x - 6, 24, 13, 12, "fire", -1.6);
			luzes[0][3] = .12;
			luzes[0][2] = 22;
		}
		silhueta(c);
		g.setTransform(1, 0, 0, 1, 0, 0);
		paint(g, b, .2 + c * .5, luzes);
		olhos(c);
		if (!morre) facho(t);
		neblina(t);
		if (ofusca && !morre) {
			g.fillStyle = `rgba(255,236,190,${ofusca * .3})`;
			g.fillRect(0, 0, 320, 180);
		}
		if (c) {
			g.fillStyle = `rgba(200,215,230,${c * .06})`;
			g.fillRect(0, 0, 320, 180);
		}
		rain(g, t, 70, 320, 180);
	}
	const chama = document.createElement("canvas");
	chama.width = 7;
	chama.height = 10;
	const gc = chama.getContext("2d");
	function chamaQuadro(t) {
		gc.clearRect(0, 0, 7, 10);
		const s = Math.round(Math.sin(t * 13) + Math.sin(t * 7.3));
		const px = (x, y, c) => {
			gc.fillStyle = c;
			gc.fillRect(x, y, 1, 1);
		};
		for (const [x, y] of [
			[3, 1 + (s > 0 ? 0 : 1)],
			[2, 3],
			[3, 3],
			[4, 3],
			[2, 4],
			[3, 4],
			[4, 4],
			[1, 5],
			[2, 5],
			[3, 5],
			[4, 5],
			[5, 5],
			[1, 6],
			[2, 6],
			[3, 6],
			[4, 6],
			[5, 6],
			[2, 7],
			[3, 7],
			[4, 7]
		]) px(x + (y < 4 ? s * .5 : 0) | 0, y, "#e8742a");
		for (const [x, y] of [
			[3, 4],
			[2, 5],
			[3, 5],
			[4, 5],
			[3, 6]
		]) px(x, y, "#ffd36a");
		px(3, 6, "#fff3c4");
		gc.fillStyle = "#5a3a24";
		gc.fillRect(2, 8, 3, 2);
	}
	const marcas = [...document.querySelectorAll("canvas.chama")];
	const itens = [...document.querySelector("nav").querySelectorAll("button")];
	const marca = (i) => itens.forEach((x, j) => x.classList.toggle("sel", j === i));
	addEventListener("keydown", (e) => {
		const i = itens.findIndex((x) => x.classList.contains("sel"));
		if (e.key === "ArrowDown" || e.key === "s") {
			marca((i + 1) % itens.length);
			e.preventDefault();
		}
		if (e.key === "ArrowUp" || e.key === "w") {
			marca((i - 1 + itens.length) % itens.length);
			e.preventDefault();
		}
	});
	document.getElementById("sem-salvo").addEventListener("change", (e) => {
		const sem = e.target.checked;
		itens[0].hidden = sem;
		marca(sem ? 1 : 0);
	});
	document.getElementById("entra").addEventListener("click", () => {
		const r = document.getElementById("titulo");
		r.classList.remove("entra");
		r.offsetWidth;
		r.classList.add("entra");
	});
	const t0 = performance.now();
	function laco() {
		const t = PARADO ? Number(q.get("t")) : (performance.now() - t0) / 1e3;
		quadro(t);
		chamaQuadro(t);
		for (const m of marcas) {
			const x = m.getContext("2d");
			x.clearRect(0, 0, 7, 10);
			x.drawImage(chama, 0, 0);
		}
		document.documentElement.style.setProperty("--facho", String(t * .75 / (Math.PI * 2) % 1));
		if (!PARADO) requestAnimationFrame(laco);
	}
	if (PARADO) document.getElementById("titulo").classList.remove("entra");
	laco();
})();
