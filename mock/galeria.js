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
	// src/arte/bichos.js
	function lampadeiro$1(b, t, e, k) {
		const s = Math.sin(t * 2) * 1.2, ergue = e === "prepara" ? k * 9 : e === "golpe" ? -5 : 0, anda = e === "persegue" ? s * 2 : 0, apagado = e === "atordoado";
		b.line(-4, -10, -6 + anda, -2, 3, "oil", -.5);
		b.line(4, -10, 5 - anda, -2, 3, "oil", -.9);
		b.rect(-9 + anda, -2, 6, 2, "wood", -.2);
		b.rect(3 - anda, -2, 6, 2, "wood", -.6);
		b.p(-9 + anda, -2, "bronze", .6);
		b.poly([
			[-11, -6],
			[10, -5],
			[8, -24],
			[4, -34],
			[-5, -34],
			[-9, -22]
		], "cloth", (x, y) => .2 - x * .08 + (Math.abs(((x * 3 + y * .5) % 7 + 7) % 7) < 1 ? -.9 : 0) + (y < -26 ? .3 : 0));
		for (let i = -10; i < 10; i += 2) b.line(i, -6, i + H(i + 20) * 2 - 1, -3 + H(i, 4) * 2, 1, "cloth", -1.1);
		b.line(-1, -33, -2, -8, 1, "cloth", -1.2);
		for (const y of [
			-29,
			-24,
			-19
		]) b.p(-3, y, "bronze", 1.4);
		b.line(-8, -15, 8, -13, 2, "oil", -.2);
		b.rect(-3, -16, 4, 4, "bronze", 1);
		b.p(-2, -15, "ink");
		b.poly([
			[-7, -34],
			[7, -34],
			[9, -30],
			[-9, -30]
		], "cloth", .8);
		b.line(6, -29, 11, -18, 3, "cloth", -.5);
		for (const q of [
			-1,
			0,
			1
		]) b.line(11, -17, 11 + q, -13, 1, "afogado", .3);
		b.line(-6, -30, -13, -25 - ergue, 3, "cloth", .3);
		for (const q of [
			-1,
			0,
			1
		]) b.line(-14, -24 - ergue, -15 + q, -21 - ergue, 1, "afogado", .6);
		b.line(-14, -4 - ergue, -15, -50 - ergue, 1, "wood", 1.4);
		b.line(-15, -50 - ergue, -22, -48 - ergue, 1, "bronze", 1);
		b.line(-21, -48 - ergue, -21, -46 - ergue, 1, "stone", 1);
		b.rect(-24, -46 - ergue, 5, 1, "bronze", 1.3);
		b.rect(-24, -45 - ergue, 5, 6, k > .5 ? "hot" : "eye", 1);
		b.p(-22, -43 - ergue, k > .5 ? "fire" : "water", 2);
		b.rect(-24, -39 - ergue, 5, 1, "bronze", .5);
		const y = -47 + s * .4;
		b.rect(-7, y, 14, 14, "bronze", -.1);
		b.rect(-6, y + 1, 12, 11, apagado ? "ink" : "ember", apagado ? 0 : -.3);
		if (!apagado) {
			b.ell(-1, y + 7, 3.5, 4.5, "fire", .2);
			b.ell(-1, y + 8, 2, 2.5, "hot", .5);
			b.ell(-1, y + 6, 2.2, 1.6, "bone", 2);
			b.ell(-1.5, y + 6, 1, 1, "ink");
			b.p(-2, y + 5, "bone", 3);
		} else for (let i = 0; i < 4; i++) b.p(-3 + i * 2, y + 3 + H(i, 2) * 6, "stone", .4);
		for (const x of [
			-7,
			-2,
			3,
			6
		]) b.rect(x, y, 1, 13, "bronze", x < 0 ? 1.1 : .5);
		b.rect(-7, y + 6, 14, 1, "bronze", .7);
		for (let i = 0; i < 6; i++) b.p(-5 + H(i, 9) * 10, y + 2 + H(i, 8) * 9, "stone", -.3);
		b.poly([
			[-10, y],
			[10, y],
			[5, y - 6],
			[-5, y - 6]
		], "rust", (x) => .7 - x * .09);
		b.rect(-1, y - 9, 2, 3, "rust", 1);
		b.ell(0, y - 10, 2, 1.4, "rust", .4);
		b.rect(-8, y + 13, 16, 2, "bronze", .2);
		if (!apagado) for (let i = 0; i < 3; i++) {
			const p = (t * 9 + i * 5) % 14;
			b.p(1 + Math.sin(p * .5 + i) * 2, y - 11 - p, "stone", 1 - p / 14);
		}
	}
	function caranguejo$1(b, t, e, k) {
		const a = e === "golpe" ? t * 9 : e === "persegue" ? t * 3 : t * .6, ergue = e === "prepara" ? k * 12 : 0;
		for (let i = 0; i < 4; i++) for (const s of [-1, 1]) {
			const x = s * (6 + i * 3), p = Math.sin(a + i * 1.7 + s) * 2, jx = x + s * 8, jy = -13 + i * 2 + p;
			b.line(x, -8, jx, jy, 2, "rust", s < 0 ? .5 : .1);
			b.p(jx, jy, "bone", .8);
			b.line(jx, jy, x + s * 11, p * .4, 1, "rust", -.1);
			b.p(x + s * 11, p * .4, "bone", 1.2);
		}
		b.ell(0, -9, 15, 6, "rust", .2);
		for (let i = -12; i < 13; i += 3) b.p(i, -6, "rust", -1);
		b.ell(-6, -11, 4, 2, "rust", 1);
		b.poly([
			[-20, -10],
			[-15, -22],
			[-4, -29],
			[10, -28],
			[19, -20],
			[22, -10]
		], "wood", (x, y) => .6 - x * .03 + ((Math.round(y - x * .12) + 90) % 5 === 0 ? -1.3 : 0) + (H(x >> 2, y >> 1) - .5) * .4);
		b.line(-20, -10, 22, -10, 2, "wood", 1.1);
		b.line(-14, -22, 18, -21, 1, "bronze", .5);
		for (const x of [
			-10,
			0,
			10
		]) {
			b.p(x, -21, "bronze", 1.6);
			b.p(x + 2, -11, "stone", 1.4);
		}
		b.ell(4, -16, 2.4, 2.4, "bronze", 1);
		b.ell(4, -16, 1.4, 1.4, k > .5 ? "hot" : "win", .6);
		for (let i = 0; i < 12; i++) {
			const x = -15 + H(i, 2) * 33, y = -12 - H(i, 3) * 14;
			b.ell(x, y, 1.6, 1.4, "bone", .3);
			b.p(x, y, "ink");
		}
		for (let i = 0; i < 5; i++) b.line(-17 + i * 4, -11, -18 + i * 4, -7 + H(i, 6) * 3, 1, "kraken", -.1);
		b.line(8, -28, 6, -40, 1, "wood", .6);
		b.line(6, -36, 11, -34, 1, "wood", .3);
		b.poly([
			[6, -40],
			[14, -38 + Math.sin(t * 3)],
			[12, -35],
			[6, -36]
		], "cloth", -.3);
		b.p(12, -37, "cloth", -1.2);
		for (const x of [-12, -8]) {
			b.line(x, -9, x - 1, -16, 1, "rust", .8);
			b.ell(x - 1, -17, 1.6, 1.6, e === "prepara" && k > .5 ? "hot" : "ink");
			b.p(x - 1, -17, e === "prepara" && k > .5 ? "fire" : "eye", 1.6);
		}
		const g = (x, y, r) => {
			b.ell(x, y, r * 1.1, r * .8, "rust", .7);
			b.p(x - 1, y - 2, "rust", 2);
			b.poly([
				[x - r, y - 1],
				[x - r * 2.2, y - r * 1 - ergue * .2],
				[x - r * .6, y - r * .8]
			], "rust", 1.1);
			b.poly([
				[x - r, y + 1],
				[x - r * 2, y + r * .7],
				[x - r * .4, y + r * .6]
			], "rust", .3);
			for (let i = 1; i < 4; i++) b.p(x - r - i * 2.5, y - i * 1.2 - ergue * .1 * i, "bone", 1.8);
		};
		b.line(-12, -7, -19, -9 - ergue, 3, "rust", .5);
		g(-22, -10 - ergue, 5);
		b.line(12, -6, 17, -4, 2, "rust", 0);
		b.ell(19, -4, 3, 2.5, "rust", .3);
	}
	function afogado$1(b, t, e, k) {
		const s = Math.sin(t * 1.6), mexe = e === "persegue" ? Math.sin(t * 5) * 2 : 0, u = e === "prepara" ? k : 0;
		b.line(-4, -10, -5 + mexe, -1, 4, "afogado", -.5);
		b.line(4, -10, 5 - mexe, -1, 4, "afogado", -.9);
		b.rect(-8 + mexe, 0, 5, 1, "afogado", -.4);
		b.rect(4 - mexe, 0, 5, 1, "afogado", -.8);
		b.ell(0, -19, 10, 12, "afogado", .3);
		b.ell(-2, -16, 7, 7, "afogado", .6);
		b.poly([
			[-9, -26],
			[9, -28],
			[11, -12],
			[6, -8],
			[2, -13],
			[-2, -9],
			[-6, -13],
			[-11, -10]
		], "mar", (x, y) => -.3 - x * .05 + ((x + y + 90) % 7 === 0 ? -.7 : 0));
		for (const v of [[
			-6,
			-14,
			-3,
			-18,
			-4,
			-22
		], [
			3,
			-15,
			5,
			-19,
			3,
			-23
		]]) {
			b.line(v[0], v[1], v[2], v[3], 1, "kraken", -.4);
			b.line(v[2], v[3], v[4], v[5], 1, "kraken", -.6);
		}
		for (const [x, y] of [
			[7, -26],
			[9, -24],
			[8, -28]
		]) {
			b.ell(x, y, 1.5, 1.3, "bone", .4);
			b.p(x, y, "ink");
		}
		const h = -34 + s * .5;
		b.ell(-3, h, 6.5, 7, "afogado", .5);
		b.ell(-1, h + 3, 5, 3.5, "afogado", .2);
		b.ell(-6, h - 1, 2, 2.2, "ink");
		b.ell(-1, h - 1, 2, 2.2, "ink");
		b.ell(-6, h - 1, 1.2, 1.4, "nacar", 1.8);
		b.ell(-1, h - 1, 1.2, 1.4, "nacar", 1.6);
		b.ell(-4, h + 4, 2.6, 1.5 + u * 2.5, "ink");
		b.p(-5, h + 3, "bone", 1.4);
		b.p(-3, h + 3, "bone", 1.2);
		for (let i = 0; i < 3; i++) {
			const p = (t * 12 + i * 4) % 10;
			b.p(-4 + i - 1, h + 6 + p, "water", 1.8 - p / 8);
		}
		for (let i = 0; i < 8; i++) b.line(-9 + i * 2, h - 6 + Math.abs(i - 3.5) * .6, -11 + i * 2.6 + s, h + 3 + H(i, 5) * 9, 1, i % 2 ? "water" : "kraken", i % 3 ? -.1 : .5);
		const y = e === "golpe" ? -18 : -20 - u * 18, x = e === "golpe" ? -29 : -17 + u * 4;
		b.line(-7, -25, x + 6, y + 4, 4, "afogado", .3);
		b.line(x + 6, y + 4, x + 1, y, 3, "afogado", .6);
		b.ell(x, y, 2.6, 2.2, "afogado", .7);
		for (const q of [
			-3,
			-1,
			1,
			3
		]) {
			b.line(x - 1, y + q * .6, x - 5, y + q, 1, "afogado", .4);
			b.p(x - 6, y + q, "bone", 1.6);
		}
		b.line(8, -24, 13, -12 + s, 3, "afogado", -.5);
		b.ell(13, -11 + s, 2, 1.8, "afogado", -.2);
		for (let i = 0; i < 6; i++) {
			const p = (t * 18 + i * 13) % 30;
			b.p(-12 + i * 5, -30 + p, "water", 1.6 - p / 30);
		}
	}
	function sanguessuga$1(b, t, e, k) {
		const pula = e === "golpe";
		for (let i = 10; i >= 0; i--) {
			const x = -9 + i * (pula ? 2.7 : 2 - (e === "prepara" ? k * .7 : 0)), y = -4 - (pula ? 2 : Math.max(0, Math.sin(i * .9 - t * 6)) * (e === "prepara" ? 2 + k * 5 : 3)), r = 3.6 - Math.abs(i - 4) * .22;
			b.ell(x, y, r * .8, r, "sangue", -.2 + (i % 2 ? -.5 : .2));
			b.p(x - 1, y - r + 1, "flesh", 1.6);
			b.p(x, y + r - 1, "rust", -1);
			if (i % 3 === 1) b.p(x, y - 1, "sangue", 1.4);
		}
		if (!pula) for (let i = 0; i < 6; i++) b.p(-2 + i * 3, 0, "water", .4);
		b.ell(-12, -5, 3.6, 4, "flesh", .6);
		b.ell(-13, -5, 2.4, 3, "ink");
		b.ell(-13.5, -5, 1.2, 1.6, "sangue", -.8);
		for (let a = 0; a < 6.28; a += .9) b.p(-13 + Math.cos(a) * 2.3, -5 + Math.sin(a) * 2.8, "bone", 2.2);
	}
	function salgado$1(b, t, e, k) {
		const vivo = e !== "parado", s = vivo ? Math.sin(t * 2) : 0, anda = e === "persegue" ? Math.sin(t * 4) * 2 : 0, u = e === "prepara" ? k : 0, brasa = k > .5 ? "fire" : "ember";
		b.poly([
			[-11 + anda, 0],
			[11 - anda, 0],
			[10, -3],
			[-10, -3]
		], "stone", .3);
		b.line(-11, -3, 10, -3, 1, "stone", 1.2);
		b.poly([
			[-9 + anda, -3],
			[9 - anda, -3],
			[7, -24],
			[-7, -24]
		], "sal", (x, y) => .2 - x * .1 + ((Math.round(x * 1.5 - y * .2) % 4 + 4) % 4 === 0 ? -.8 : 0));
		b.poly([
			[-8, -22],
			[8, -22],
			[6, -33],
			[-6, -33]
		], "sal", (x) => .5 - x * .1);
		b.line(-6, -33, 6, -33, 1, "sal", 1.4);
		b.ell(-2, -38 + s * .4, 5, 5.5, "sal", .1);
		b.rect(-6, -41 + s * .4, 8, 1, "sal", -1.2);
		b.ell(-4, -39 + s * .4, 1.6, 1.4, "ink");
		b.ell(0, -39 + s * .4, 1.4, 1.4, "ink");
		if (vivo) {
			b.p(-4, -39 + s * .4, brasa, 2.6);
			b.p(0, -39 + s * .4, brasa, 2.2);
		}
		b.line(-4, -35 + s * .4, 0, -35 + s * .4, 1, "stone", -.5);
		b.poly([
			[-8, -34],
			[-6, -45],
			[3, -46],
			[7, -34],
			[4, -37],
			[-5, -37]
		], "sal", -.2);
		for (const [x, h] of [
			[-6, 6],
			[-3, 9],
			[0, 7],
			[3, 5]
		]) b.poly([
			[x - 1.5, -45],
			[x + 1.5, -45],
			[x, -45 - h]
		], "sal", 1.8);
		if (vivo) {
			for (const l of [
				[
					-3,
					-30,
					1,
					-22
				],
				[
					1,
					-22,
					-3,
					-14
				],
				[
					-3,
					-14,
					2,
					-6
				],
				[
					4,
					-28,
					2,
					-22
				],
				[
					-5,
					-26,
					-7,
					-18
				],
				[
					-6,
					-40,
					-3,
					-42
				]
			]) b.line(...l, 1, brasa, 1);
			for (let i = 0; i < 4; i++) {
				const p = (t * 10 + i * 7) % 16;
				b.p(-6 + i * 4, -20 + p, "sal", 1.8 - p / 10);
			}
		}
		const y = e === "golpe" ? -12 : vivo ? -18 - u * 24 : -17, x = e === "golpe" ? -27 : vivo ? -15 + u * 6 : -6;
		b.line(-6, -30, x + 4, y - 4, 4, "sal", .3);
		b.line(x + 4, y - 4, x, y, 3, "sal", .6);
		if (vivo) {
			b.poly([
				[x - 6, y - 5],
				[x + 3, y - 6],
				[x + 2, y + 6],
				[x - 10, y + 4]
			], "sal", (X, Y) => 1.4 - (X - x) * .08 + ((X + Y) % 3 === 0 ? .8 : 0));
			b.line(x - 9, y + 3, x - 12, y + 6, 1, "sal", 2);
			b.line(x - 5, y - 4, x + 1, y + 5, 1, brasa, .6);
		}
		b.line(6, -30, 10, -18, 3, "sal", -.4);
		b.ell(10, -17, 1.8, 1.6, "sal", -.2);
	}
	function ave$1(b, t, e, k) {
		const mergulha = e === "golpe", chao = e === "volta" || e === "atordoado", w = mergulha ? -.9 : chao ? .7 : Math.sin(t * 9), y0 = -8;
		for (const s of [-1, 1]) {
			const x1 = s * 10 + (mergulha ? 8 : 0), y1 = y0 - w * 9 - 2, x2 = s * 21 + (mergulha ? 16 : 2), y2 = y0 - w * 12 + 3;
			b.line(s * 2, -9, x1, y1, 1, "bone", s < 0 ? 1.6 : .8);
			b.line(x1, y1, x2, y2, 1, "bone", s < 0 ? 1.4 : .6);
			for (let i = 0; i < 6; i++) {
				const f = i / 5, X = x1 + (x2 - x1) * f, Y = y1 + (y2 - y1) * f, comp = 4 + i * .8;
				if (H(i, s + 5) > .2) b.line(X, Y, X + 4 + comp * .9, Y + 2 + comp * .25, 1, "sal", (s < 0 ? .4 : -.3) - f * .3);
			}
			b.poly([
				[s * 2, -10],
				[x1, y1],
				[x1 + (x2 - x1) * .4, y1 + 3],
				[s * 3, -6]
			], "sal", s < 0 ? .3 : -.4);
		}
		b.ell(1, y0, 7, 3.8, "sal", .4);
		for (let i = -3; i < 5; i += 2) {
			b.line(i, -10, i + 1, -6, 1, "ink");
			b.line(i + 1, -10, i + 1.5, -6, 1, "bone", .6);
		}
		b.poly([
			[6, -9],
			[16, -12],
			[14, y0],
			[17, -5],
			[6, -6]
		], "sal", -.2);
		b.p(15, -10, "bone", .2);
		b.line(-5, -9, -9, -13, 2, "bone", .9);
		b.ell(-11, -14, 3.4, 2.8, "bone", .8);
		b.ell(-11, -14, 1.4, 1.2, "ink");
		b.p(-11, -14, e === "prepara" && k > .4 ? "hot" : "ember", 1.8);
		b.poly([
			[-13, -15],
			[-24, -12],
			[-13, -12]
		], "bone", e === "prepara" ? 1.6 : .9);
		b.line(-14, -13, -23, -12, 1, "ink");
		b.poly([
			[-13, -12],
			[-21, -11],
			[-13, -10]
		], "bone", .2);
		if (chao) {
			b.line(-1, -5, -2, 0, 1, "bone", .6);
			b.line(3, -5, 4, 0, 1, "bone", .6);
			b.line(-3, 0, 0, 0, 1, "bone", .4);
		} else for (let i = 0; i < 3; i++) {
			const p = (t * 14 + i * 6) % 14;
			b.p(6 + i * 3, -5 + p, "sal", 1.4 - p / 10);
		}
	}
	function devoto$1(b, t, e, k) {
		const s = Math.sin(t * 1.8), reza = e === "prepara" ? k : e === "golpe" ? 1 : 0, olho = reza > .5 ? "eye" : "ink";
		for (let i = 0; i < 5; i++) {
			const x = -8 + i * 4, w = Math.sin(t * 3 + i) * 2;
			b.line(x, -3, x - 2 + w, 0, 2, "kraken", -.3);
			b.p(x - 3 + w, 0, "kraken", .6);
		}
		b.poly([
			[-11, -2],
			[11, -2],
			[7, -20],
			[4, -35],
			[-5, -35],
			[-8, -20]
		], "contra", (x, y) => .3 - x * .08 + ((Math.round(x * 1.4 - y * .15) + 90) % 6 === 0 ? -.9 : 0));
		for (let i = -10; i < 11; i += 3) b.line(i, -2, i + s * .5, -6, 1, "contra", -1.1);
		for (let x = -9; x < 10; x += 2) b.p(x, -7 - (x & 2 ? 1 : 0), "nacar", 1);
		b.line(-2, -33, -3, -8, 1, "contra", -1);
		b.line(-3, -16, -6, -9, 1, "nacar", .2);
		b.ell(-6, -8, 1.4, 1.2, "nacar", 1.2);
		b.poly([
			[-8, -31],
			[-6, -47],
			[1, -51],
			[7, -45],
			[7, -31],
			[2, -28],
			[-4, -28]
		], "contra", (x) => .5 - x * .1);
		b.poly([
			[-6, -45],
			[1, -49],
			[5, -44],
			[-1, -42]
		], "contra", -.8);
		b.ell(-3, -38, 4.5, 6, "nacar", .8);
		for (let a = 0; a < 9; a += .25) b.p(-3 + Math.cos(a) * a * .42, -38 + Math.sin(a) * a * .55, olho, reza > .5 ? 1.6 : 0);
		b.line(-5, -33, -5, -29, 1, "ink");
		b.line(-1, -33, -1, -30, 1, "ink");
		const y = -26 - reza * 14;
		b.line(-6, -29, -13, y, 4, "contra", .6);
		b.ell(-14, y, 2, 2, "afogado", .6);
		b.line(-16, y + 1, -18, y + 2, 1, "bone", 1.2);
		b.line(6, -29, reza ? 13 : 11, reza ? y : -17, 4, "contra", -.2);
		b.ell(reza ? 14 : 11, reza ? y : -15, 2, 2, "afogado", .3);
		b.line(-14, y + 24, -14, y - 14, 2, "nacar", .4);
		for (let a = 0; a < 10; a += .2) b.p(-14 + Math.cos(a) * (1 + a * .55), y - 20 + Math.sin(a) * (1 + a * .55), reza > .3 ? "eye" : "nacar", 1.2);
		for (const d of [-1, 1]) {
			b.line(-14, y - 12, -14 + d * 3, y - 8 + Math.sin(t * 4 + d), 1, "stone", .6);
			b.ell(-14 + d * 3, y - 7 + Math.sin(t * 4 + d), 1.2, 1.4, "nacar", 1);
		}
		if (reza) for (let i = 0; i < 8; i++) {
			const a = t * 3 + i * .8;
			b.p(-14 + Math.cos(a) * 11, y - 20 + Math.sin(a) * 11, "eye", 1.6);
		}
	}
	function cria$1(b, t, e, k) {
		const corre = e === "persegue" ? t * 9 : t, pula = e === "golpe", u = e === "prepara" ? k : 0, d = u * 4;
		for (const [x, f] of [
			[-7, 0],
			[-3, 2],
			[9, 1],
			[13, 3]
		]) {
			const p = pula ? x < 0 ? -6 : 6 : Math.sin(corre + f * 1.6) * 3;
			b.line(x, -10 + d, x + p * .5, -5, 3, "kraken", f % 2 ? -.8 : -.1);
			b.line(x + p * .5, -5, x + p, pula ? -3 : 0, 2, "kraken", f % 2 ? -.9 : -.2);
			for (const q of [-1, 1]) b.p(x + p + q - 1, pula ? -2 : 0, "bone", 1.2);
		}
		b.ell(3, -14 + d, 14, 6, "kraken", .3);
		b.ell(-7, -15 + d, 7, 6.5, "kraken", .4);
		b.ell(2, -10 + d, 10, 2, "kraken", 1);
		for (let i = 0; i < 30; i++) {
			const x = -9 + H(i, 1) * 24, y = -19 + d + H(i, 2) * 7;
			b.p(x, y, "kraken", 1.3);
			b.p(x + 1, y + 1, "ink", -.2);
		}
		for (let i = 0; i < 4; i++) b.line(0 + i * 3, -12 + d, 1 + i * 3, -9 + d, 1, "kraken", -1);
		for (let i = 0; i < 3; i++) b.line(-5 + i * 1.6, -19 + d, -4 + i * 1.6, -15 + d, 1, "ink");
		for (let i = 0; i < 6; i++) {
			const x = -8 + i * 4.4;
			b.line(x, -19 + d, x + 4, -29 + d + Math.abs(i - 2) * 2 - u * 3, 1, "bone", .6);
			if (i) b.poly([
				[x, -20 + d],
				[x + 4, -28 + d + Math.abs(i - 2) * 2 - u * 3],
				[x + 4, -20 + d]
			], "sangue", -.6);
		}
		let x = 16, y = -14 + d;
		for (let i = 0; i < 12; i++) {
			const nx = x + 1.4, ny = y - .7 + Math.sin(t * 4 + i * .6) * 1.1;
			b.line(x, y, nx, ny, i < 6 ? 2 : 1, "kraken", 0);
			x = nx;
			y = ny;
		}
		b.poly([
			[x, y],
			[x + 5, y - 4],
			[x + 4, y + 3]
		], "sangue", -.2);
		const a = pula ? 4 : u * 4;
		b.poly([
			[-11, -21 + d],
			[-25, -16 + d - a],
			[-24, -13 + d - a],
			[-11, -13 + d]
		], "kraken", .7);
		b.poly([
			[-11, -13 + d],
			[-22, -10 + d + a * .6],
			[-11, -9 + d]
		], "kraken", -.1);
		b.poly([
			[-12, -14 + d],
			[-23, -13 + d - a * .7],
			[-21, -10 + d + a * .4]
		], "sangue", -1);
		for (let i = 0; i < 5; i++) {
			b.line(-14 - i * 2.4, -14 + d - a * .5 * (i / 5), -14 - i * 2.4, -12 + d - a * .5 * (i / 5), 1, "bone", 2.2);
			b.line(-13 - i * 2.2, -10 + d + a * .3 * (i / 5), -13 - i * 2.2, -12 + d + a * .3 * (i / 5), 1, "bone", 1.8);
		}
		for (let i = 0; i < 2; i++) {
			const p = (t * 8 + i * 5) % 8;
			b.p(-18 + i * 4, -9 + d + p, "water", 1.4 - p / 8);
		}
		for (const [X, Y] of [
			[-13, -19],
			[-16, -18],
			[-11, -17]
		]) {
			b.ell(X, Y + d, 1.2, 1, "ink");
			b.p(X, Y + d, u > .5 ? "hot" : "win", 1.6);
		}
	}
	const bicho$1 = {
		lampadeiro: lampadeiro$1,
		caranguejo: caranguejo$1,
		afogado: afogado$1,
		sanguessuga: sanguessuga$1,
		salgado: salgado$1,
		ave: ave$1,
		devoto: devoto$1,
		cria: cria$1
	};
	new Buf(180, 110);
	/** Arpoador: estivador de oleado que lança um arpão preso a uma corda e puxa de volta. */
	function arpoador$1(b, t, e, k) {
		const anda = e === "persegue" ? Math.sin(t * 6) * 2 : 0, puxa = e === "prepara" ? k : 0, lanca = e === "golpe", tonto = e === "atordoado", s = Math.sin(t * 2);
		b.line(-3, -12, -5 + anda, -2, 3, "cloth", -.4);
		b.line(3, -12, 4 - anda, -2, 3, "cloth", -.8);
		b.rect(-8 + anda, -2, 5, 2, "wood", -.3);
		b.rect(2 - anda, -2, 5, 2, "wood", -.7);
		b.poly([
			[-9, -9],
			[9, -9],
			[7, -29],
			[3, -35],
			[-4, -35],
			[-8, -27]
		], "cloth", (x, y) => .5 - x * .07 + ((Math.round(x * 3 + y) + 99) % 7 === 0 ? -.9 : 0));
		for (const [x, y, w, h] of [[
			2,
			-20,
			4,
			4
		], [
			-6,
			-14,
			3,
			3
		]]) {
			b.rect(x, y, w, h, "cloth", .2);
			b.p(x, y, "bone", .6);
			b.p(x + w - 1, y + h - 1, "bone", .4);
		}
		for (let i = -8; i < 9; i += 3) b.line(i, -9, i + H(i + 30) * 2 - 1, -6, 1, "cloth", -.7);
		b.line(-7, -30, 6, -12, 1, "wood", .8);
		for (let i = 0; i < 4; i++) {
			const u = i / 3;
			b.line(-6 + u * 11, -28 + u * 15, -7 + u * 11, -25 + u * 15, 1, "stone", 1.6);
		}
		for (let a = 0; a < 6.28; a += .3) b.p(4 + Math.cos(a) * 4.5, -25 + Math.sin(a) * 3, "wood", 1.4 + Math.sin(a * 3) * .5);
		const hy = -40 + s * .4 + (tonto ? 2 : 0);
		b.poly([
			[-8, hy + 6],
			[-8, hy - 3],
			[-1, hy - 8],
			[7, hy - 3],
			[7, hy + 6]
		], "cloth", (x) => 1 - x * .08);
		b.line(-1, hy - 8, 6, hy + 5, 1, "cloth", -.6);
		b.ell(-3, hy + 1, 3.8, 3.8, "ink");
		if (!tonto) {
			b.p(-5, hy, "eye", 2);
			b.p(-2, hy, "eye", 2);
			b.p(-5, hy + 1, "eye", -.5);
		} else {
			b.p(-5, hy, "bone", 1);
			b.p(-2, hy + 1, "bone", 1);
		}
		for (let i = 0; i < 5; i++) {
			const x = -6 + i * 2.4;
			b.line(x, hy + 6, x - .5, hy + 9 - Math.abs(i - 2) * .6, 1, "bone", 1.6);
		}
		const mx = lanca ? -14 : 1 + puxa * 6, my = -27 - puxa * 3;
		b.line(5, -29, 9, -18, 3, "cloth", -.3);
		b.line(-5, -29, mx, my, 3, "cloth", .5);
		b.ell(mx, my, 1.8, 1.8, "flesh", .5);
		b.p(mx - 1, my, "flesh", -.6);
		const ponta = (x0, y, br) => {
			b.poly([
				[x0, y],
				[x0 + 7, y - 4],
				[x0 + 5, y],
				[x0 + 7, y + 3]
			], "bronze", br);
			b.p(x0 + 6, y - 3, "stone", 2);
			b.line(x0 + 3, y - 2, x0 + 5, y - 5, 1, "stone", 1.4);
		};
		if (lanca) {
			const x0 = -64;
			b.line(mx, my, -58, my - 1, 1, "wood", 1.4);
			b.line(-60, my - 1, -48, my - 1, 1, "wood", 1.8);
			ponta(x0, my - 1, 2);
		} else {
			const x0 = mx - 20 + puxa * 8;
			b.line(x0 + 4, my - 1, x0 + 32, my - 1, 1, "wood", 1.6);
			for (const x of [x0 + 12, x0 + 22]) b.p(x, my - 1, "rust", 1.6);
			ponta(x0, my - 1, puxa > .5 ? 2.6 : 1.8);
			if (puxa > .6) b.p(x0 - 1, my - 1, "hot");
		}
	}
	/** Calafate: curvado, com um balde de piche fervendo; joga o piche em arco. */
	function calafate$1(b, t, e, k) {
		const anda = e === "persegue" ? Math.sin(t * 7) * 2 : 0, puxa = e === "prepara" ? k : 0, joga = e === "golpe", tonto = e === "atordoado";
		b.line(-3, -10, -6 + anda, -1, 3, "cloth", -.8);
		b.line(3, -10, 5 - anda, -1, 3, "cloth", -1);
		b.rect(-9 + anda, -1, 5, 1, "ink");
		b.rect(4 - anda, -1, 5, 1, "ink");
		b.poly([
			[-8, -8],
			[8, -8],
			[9, -22],
			[2, -30],
			[-7, -26]
		], "cloth", (x, y) => -.1 - x * .05 + (H(x | 0, y | 0, 9) > .8 ? -.9 : 0));
		b.poly([
			[-7, -6],
			[5, -6],
			[4, -24],
			[-5, -24]
		], "ink", (x, y) => Math.sin(x * 1.3 + y * .4) > .8 ? 1.4 : .2);
		for (let i = 0; i < 4; i++) {
			const p = (t * 6 + i * 3) % 7;
			b.line(-5 + i * 3, -6, -5 + i * 3, -5 + p * .6, 1, "ink", .6);
		}
		const hy = -31 + Math.sin(t * 2) * .5 + (tonto ? 2 : 0);
		b.ell(-5, hy, 4.5, 4.8, "flesh", .3);
		b.ell(-3, hy + 1, 3, 3.4, "sangue", -.6);
		for (let i = 0; i < 5; i++) b.p(-4 + H(i, 3) * 4, hy - 1 + H(i, 4) * 4, "ember", -.2);
		b.poly([
			[-11, hy - 2],
			[1, hy - 4],
			[0, hy - 7],
			[-8, hy - 7]
		], "rust", .3);
		b.line(1, hy - 4, 4, hy - 1, 1, "rust", -.2);
		b.ell(-8, hy, 1.2, 1.2, "ink");
		b.p(-8, hy, tonto ? "ink" : "eye", 1.6);
		b.p(-4, hy, "nacar", 1);
		b.line(-9, hy + 3, -6, hy + 3, 1, "ink");
		b.p(-8, hy + 3, "bone", 1.4);
		const bx = joga ? -16 : 8 + puxa * 4, by = joga ? -30 : -14 - puxa * 14;
		b.line(-2, -24, bx, by - 4, 3, "cloth", .2);
		b.line(bx - 1, by - 6, bx - 6, by - 10, 1, "wood", .8);
		b.poly([
			[bx - 5, by - 6],
			[bx + 5, by - 6],
			[bx + 4, by + 3],
			[bx - 4, by + 3]
		], "rust", (x) => .9 - (x - bx) * .12);
		b.line(bx - 5, by - 6, bx + 5, by - 6, 1, "rust", 1.8);
		for (const y of [by - 3, by + 1]) b.line(bx - 4, y, bx + 4, y, 1, "rust", -.6);
		for (let i = 0; i < 4; i++) b.line(bx - 4 + i * 2.5, by - 6, bx - 4 + i * 2.5, by - 4 + H(i, 5) * 3, 1, "ink", .4);
		b.ell(bx, by - 6, 4, 1.3, "ink", joga ? 0 : .8);
		if (!joga) b.p(bx - 1, by - 6, "ember", 1.2);
		if (!joga) {
			for (let i = 0; i < 2; i++) {
				const u = (t * 2 + i * .5) % 1;
				b.ell(bx - 1 + i * 2, by - 6.5, .8 + u, .6 + u * .5, "ink", 1.6 - u);
			}
			for (let i = 0; i < 3; i++) {
				const u = (t * .9 + i / 3) % 1;
				b.p(bx - 2 + i * 2 + Math.sin(u * 7) * 1.5, by - 8 - u * 12, "stone", 2.6 - u * 2);
			}
		}
		if (puxa > .5) b.p(bx, by - 7, "hot");
		if (joga) for (let i = 0; i < 12; i++) {
			const u = i / 11, x = bx - 6 - u * 46, y = by - 6 - Math.sin(u * 3.1) * 16 + u * 32;
			b.ell(x, y, 2 - u * .6, 1.6, "ink", .8);
			if (i % 3 === 0) b.p(x, y - 1, "ember", 1.8);
		}
	}
	/** Enguia do cano: mora nos ralos; sobe, morde e afunda de novo. */
	function enguia$1(b, t, e, k) {
		const sobe = e === "parado" ? 0 : e === "prepara" ? .35 + k * .65 : e === "volta" || e === "atordoado" ? .5 : 1, morde = e === "golpe";
		b.ell(0, 0, 9, 3, "ink");
		b.ell(0, 0, 9, 3, "rust", -.2);
		b.ell(0, 0, 7.5, 2.2, "ink");
		for (let x = -7; x <= 7; x += 2.5) b.line(x, -2, x, 2, 1, "rust", .7);
		if (sobe === 0) {
			b.p(-3, -1, "eye", 1.6);
			b.p(1, -1, "eye", 1.6);
			for (let i = 0; i < 2; i++) {
				const u = (t * 1.5 + i * .5) % 1;
				b.p(-1 + i * 2, -1 - u * 4, "water", 2 - u * 2);
			}
			return;
		}
		const h = sobe * 30;
		let px = 0, py = 0;
		for (let i = 0; i <= 16; i++) {
			const u = i / 16, x = Math.sin(t * 5 + u * 5) * 4 * (1 - u * .5) - (morde ? u * u * 16 : 0), y = -u * h, r = 3.6 - u * .9;
			b.ell(x, y, r, 2.4, "kraken", .3 + i % 2 * .3);
			b.p(x + r - 1, y, "nacar", .8);
			b.p(x - r + 1, y, "kraken", -.6);
			if (i % 2 === 0 && i > 2) b.p(x - 1, y, "win", 1.2 + Math.sin(t * 3 + i) * .6);
			px = x;
			py = y;
		}
		b.poly([
			[px + 2, py + 3],
			[px + 6, py + 6],
			[px + 3, py + 8]
		], "kraken", -.4);
		b.ell(px - 2, py - 1, 4.8, 3.6, "kraken", .9);
		b.ell(px - 1, py + 1.5, 3.2, 1.2, "kraken", 1.6);
		for (let i = 0; i < 3; i++) b.line(px + 1 + i, py - 2, px + 1 + i, py + 1, 1, "ink");
		b.ell(px - 4, py - 2, 1.3, 1.2, "nacar", .6);
		b.p(px - 4, py - 2, e === "atordoado" ? "ink" : "eye", e === "atordoado" ? 0 : -.6);
		const ab = morde ? 4.5 : e === "prepara" ? k * 3.5 : 1;
		b.poly([
			[px - 7, py],
			[px - 1, py + 1],
			[px - 7, py + 1 + ab]
		], "ink");
		b.p(px - 5, py + 1 + ab * .5, "sangue", -.5);
		if (ab > 1.5) for (let i = 0; i < 4; i++) {
			b.line(px - 6 + i * 1.3, py, px - 6 + i * 1.3, py + 1.5, 1, "bone", 2.2);
			b.line(px - 6 + i * 1.3, py + ab, px - 6 + i * 1.3, py + ab - 1, 1, "bone", 1.8);
		}
		for (let i = 0; i < 4; i++) {
			const u = (t * 2 + i / 4) % 1;
			b.p(-6 + i * 4, -u * 6, "water", 3 - u * 2);
		}
	}
	/** Espantalho de sal: cruz de madeira, trapos e cabeça de saco; pula e atira punhados de sal. */
	function espantalho$1(b, t, e, k) {
		const pula = e === "persegue" ? Math.abs(Math.sin(t * 5)) * 5 : 0, ergue = e === "prepara" ? k : 0, joga = e === "golpe", tonto = e === "atordoado", y0 = -pula, br = tonto ? "ink" : ergue > .5 ? "hot" : "ember";
		b.line(0, y0, 0, y0 - 40, 3, "wood", .4);
		b.line(0, y0, 0, y0 - 40, 1, "wood", -.6);
		for (const y of [-14, -26]) b.p(1, y0 + y, "stone", 1.6);
		b.poly([
			[-7, y0 - 10],
			[7, y0 - 10],
			[6, y0 - 30],
			[-6, y0 - 30]
		], "cloth", (x, y) => .2 - x * .05 + (H(x | 0, y | 0, 24) > .75 ? -1 : 0));
		b.rect(-3, y0 - 24, 4, 5, "mud", .4);
		b.p(-3, y0 - 24, "bone", 1);
		b.line(-7, y0 - 16, 7, y0 - 15, 1, "wood", 1);
		for (let i = -6; i < 7; i += 2) b.line(i, y0 - 10, i + H(i, 25) * 2 - 1 + Math.sin(t * 4 + i) * .8, y0 - 3 - H(i, 26) * 4, 1, "cloth", -.5);
		for (let i = 0; i < 4; i++) b.line(-5 + i * 3, y0 - 10, -6 + i * 3.4, y0 - 6, 1, "mud", 1.4);
		const ba = joga ? -.8 : ergue * -1.2, l1 = [-16, y0 - 28 + ba * 10], l2 = [16, y0 - 28 - ba * 4];
		b.line(-2, y0 - 28, ...l1, 2, "wood", 1);
		b.line(2, y0 - 28, ...l2, 2, "wood", .6);
		for (const [x, y] of [l1, l2]) for (let i = 0; i < 5; i++) b.line(x, y, x + (i - 2) * 1.5, y + 4 + H(i, x | 0) * 4, 1, "mud", 1.5 - i * .1);
		for (const [x, y] of [l1, l2]) b.line(x * .6, y - 1, x * .6 + 1, y + 6 + Math.sin(t * 3 + x) * 1.5, 2, "cloth", -.4);
		const hy = y0 - 37 + (tonto ? 3 : 0);
		b.ell(-1, hy, 6.5, 6.5, "mud", .7);
		for (let i = 0; i < 6; i++) b.p(-5 + H(i, 31) * 8, hy - 4 + H(i, 32) * 8, "mud", -.4);
		for (const [x, y] of [[-4, hy - 1], [1, hy - 1]]) {
			b.ell(x, y, 1.6, 1.6, "ink");
			b.p(x, y, br, 2);
			b.line(x - 2, y - 2, x + 2, y + 2, 1, "bone", -.2);
		}
		for (let x = -6; x <= 4; x += 2) {
			b.p(x, hy + 4 - (Math.abs(x + 1) < 3 ? 1 : 0), "ink");
			b.p(x, hy + 3, "bone", .4);
		}
		b.line(-1, hy + 6, -1, hy + 8, 1, "wood", .6);
		b.poly([
			[-10, hy - 4],
			[8, hy - 6],
			[5, hy - 8],
			[-7, hy - 7]
		], "cloth", -.3);
		b.poly([
			[-5, hy - 7],
			[3, hy - 8],
			[1, hy - 14],
			[-4, hy - 13]
		], "cloth", .1);
		b.line(-5, hy - 8, 3, hy - 9, 1, "rust", .4);
		if (ergue > 0) for (let i = 0; i < 6; i++) b.p(l1[0] + (H(i, 27) - .5) * 4, l1[1] - 2 - H(i, 28) * 3, "sal", 2.6);
		if (joga) for (let i = 0; i < 26; i++) {
			const u = H(i, 29), x = l1[0] - 4 - u * 40, y = l1[1] + (H(i, 30) - .5) * 12 * u;
			b.p(x, y, "sal", 3 - u);
		}
	}
	/** Pescador abissal: peixe que anda, com uma isca acesa na testa; a luz chama e a boca morde. */
	function abissal$1(b, t, e, k) {
		const anda = e === "persegue" ? Math.sin(t * 6) * 2 : 0, abre = e === "prepara" ? k : e === "golpe" ? 1 : .15, tonto = e === "atordoado";
		b.line(-3, -9, -5 + anda, -1, 3, "afogado", -.3);
		b.line(5, -9, 6 - anda, -1, 3, "afogado", -.7);
		b.rect(-8 + anda, -1, 4, 1, "afogado", 0);
		b.rect(5 - anda, -1, 4, 1, "afogado", -.4);
		b.ell(2, -18, 13, 11, "abismo", .9);
		b.ell(1, -13, 10, 5, "abismo", 1.6);
		for (let i = 0; i < 22; i++) {
			const x = -6 + H(i, 7) * 18, y = -27 + H(i, 8) * 16;
			b.p(x, y, "abismo", -.4);
			if (i % 4 === 0) b.p(x + 1, y, "win", 1 + Math.sin(t * 2 + i) * .8);
		}
		for (let i = 0; i < 5; i++) b.line(13, -22 + i * 2, 21 - Math.abs(i - 2), -30 + i * 4, 1, "abismo", .5 - i * .1);
		b.poly([
			[13, -22],
			[22, -30],
			[20, -14]
		], "abismo", -.4);
		b.poly([
			[4, -29],
			[10, -35],
			[12, -26]
		], "abismo", .2);
		for (let i = 0; i < 3; i++) b.line(5 + i * 2, -29, 8 + i * 1.5, -34 + i, 1, "bone", .2);
		b.poly([
			[3, -14],
			[9, -10],
			[4, -9]
		], "abismo", -.2);
		const by = -16, ab = 2 + abre * 9;
		b.poly([
			[-13, by - ab * .5],
			[0, -18],
			[0, -14],
			[-13, by + ab * .5]
		], "ink");
		b.ell(-6, by, 4, ab * .3, "sangue", -1.2);
		for (let i = 0; i < 6; i++) {
			const L = 2.5 + H(i, 3) * 2.5;
			b.line(-12 + i * 2.1, by - ab * .5 + i * .2, -11.5 + i * 2.1, by - ab * .5 + L, 1, "nacar", 2.8);
			b.line(-12 + i * 2.1, by + ab * .5, -11.5 + i * 2.1, by + ab * .5 - L * .8, 1, "nacar", 2.4);
		}
		b.ell(-4, -24, 2, 2, "nacar", 1.2);
		b.p(-4, -24, tonto ? "ink" : "eye", 1);
		b.p(-5, -25, "bone", 2.4);
		const ix = -14 - abre * 4 + Math.sin(t * 2) * 2, iy = -36 + Math.cos(t * 2.3) * 2;
		b.line(-2, -28, -6, -38, 1, "abismo", 1);
		b.line(-6, -38, ix, iy, 1, "abismo", 1);
		b.ell(ix, iy, 2.6, 2.6, tonto ? "stone" : abre > .6 ? "hot" : "win", 1);
		b.p(ix, iy, tonto ? "stone" : "fire", 2);
		if (!tonto) for (let i = 0; i < 3; i++) b.line(ix, iy + 2, ix - 1 + i, iy + 5 + Math.sin(t * 4 + i), 1, "win", .6);
	}
	const bicho2$1 = {
		arpoador: arpoador$1,
		calafate: calafate$1,
		enguia: enguia$1,
		espantalho: espantalho$1,
		abissal: abissal$1
	};
	// src/arte/figuras.js
	function redeiro$1(b, t = 0, pose = "", k = 0) {
		const s = Math.sin(t * 1.7), c = Math.sin(t * 2.3);
		b.line(-3, -11, -6, -2, 3, "cloth", -.4);
		b.line(4, -11, 5, -2, 3, "cloth", -.9);
		for (const [x, y] of [[-5, -5], [5, -6]]) b.p(x, y, "afogado", .2);
		b.line(-6, -3, -7, 0, 2, "afogado", -.1);
		b.line(5, -3, 6, 0, 2, "afogado", -.6);
		b.rect(-10, 0, 4, 1, "afogado", -.5);
		b.rect(5, 0, 4, 1, "afogado", -.9);
		b.ell(1, -18, 8, 9, "afogado", .1);
		b.ell(-2, -13, 6, 4.5, "afogado", .5);
		for (let i = 0; i < 4; i++) b.line(-7, -23 + i * 2.6, -2, -22 + i * 2.4, 1, "afogado", -1);
		b.p(-3, -12, "ink");
		for (const [x, y] of [
			[2, -20],
			[5, -15],
			[-1, -16]
		]) b.p(x, y, "kraken", .6);
		b.poly([
			[-10, -27],
			[-7, -36],
			[2, -38],
			[10, -31],
			[13, -18],
			[12, -7],
			[8, -4],
			[6, -11],
			[3, -8],
			[1, -13]
		], "cloth", (x, y) => -.5 - x * .03 - (y + 20) * .03);
		for (let y = -38; y < -4; y++) for (let x = -11; x < 14; x++) {
			const i = (y + Math.round(b.oy)) * b.w + x + Math.round(b.ox);
			if (b.m[i] === 0) continue;
			if (((x + y + 90) % 4 == 0 || (x - y + 90) % 4 == 0) && b.m[i] !== 0 && x > -1) b.p(x, y, "bone", (x + y + 90) % 8 == 0 && (x - y + 90) % 8 == 0 ? 1.2 : -.5);
		}
		b.ell(-6, -29, 4, 5, "afogado", .4);
		b.ell(-7, -31, 1.6, 1.4, "ink");
		b.p(-7, -31, "eye", 1.8);
		b.ell(-4, -31, 1.2, 1.2, "ink");
		b.rect(-9, -26, 4, 3, "ink");
		for (const x of [
			-9,
			-7,
			-5
		]) b.p(x, -26, "bone", 1.6);
		b.p(-8, -24, "bone", 1);
		for (let i = 0; i < 5; i++) b.line(-10 + i * 1.5, -34, -12 + i * 1.2, -30 + H(i, 3) * 3, 1, "kraken", .3);
		b.line(4, -27, 10, -24, 1, "bone", .8);
		for (let i = 0; i < 4; i++) b.line(5 + i * 1.5, -28 + i * .7, 5 + i * 1.5, -23 + i * .7, 1, "bone", .2);
		b.ell(11, -24, 2, 1.6, "bone", 1);
		b.ell(8, -14, 2.6, 2, "stone", .6);
		b.p(7, -15, "ink");
		b.p(6, -14, "rust", 1.4);
		b.line(3, -33, 3, -29, 1, "stone", 1.6);
		b.line(3, -29, 5, -28, 1, "stone", 1.6);
		for (const [x, y] of [
			[12, -7],
			[8, -4],
			[13, -14]
		]) {
			const o = Math.sin(t * 2 + x) * 1;
			b.line(x, y, x + o, y + 3, 1, "bone", -.6);
			b.ell(x + o, y + 4, 1.2, 1.4, "stone", 1.4);
		}
		for (let i = 0; i < 4; i++) {
			const p = (t * 16 + i * 11) % 22;
			b.p(-9 + i * 5, -20 + p, "water", 1.6 - p / 20);
		}
		const mao = (x, y, a, quente) => {
			for (const q of [
				-1,
				0,
				1
			]) {
				const ax = Math.cos(a + q * .4), ay = Math.sin(a + q * .4);
				b.line(x, y, x + ax * 4, y + ay * 4, 1, "afogado", .6);
				b.line(x + ax * 4, y + ay * 4, x + ax * 6.5, y + ay * 6.5, 1, quente ? "fire" : "bone", quente ? 1.8 : 1);
			}
		};
		if (pose == "prepara") {
			const u = Math.min(1, k * 2.2), x = -15 + u * 3, y = -14 - u * 19;
			b.line(-7, -20, x, y, 3, "afogado", .4);
			b.line(x, y, x - 4 + u * 3, y - 7 * u + 5 * (1 - u), 2, "afogado", .5);
			mao(x - 4 + u * 3, y - 7 * u + 5 * (1 - u), -1.9, k > .6);
			if (k > .6) b.rect(-8, -32, 2, 2, "hot");
		} else if (pose == "golpe") {
			b.line(-7, -19, -19, -13, 3, "afogado", .5);
			b.line(-19, -13, -26, -6, 2, "afogado", .4);
			mao(-26, -6, 2.3, false);
			for (let a = 2.4; a < 4.1; a += .04) if (H(a * 50 | 0) > .3) b.p(-8 + Math.cos(a) * 25, -14 + Math.sin(a) * 22, "bone", 1.8 - Math.abs(a - 3.2));
		} else {
			b.line(-7, -19, -15, -13 + s, 3, "afogado", .2);
			b.line(-15, -13 + s, -18, -6 + s, 2, "afogado", -.1);
			mao(-18, -6 + s, 1.9, false);
		}
		b.line(8, -18, 14, -10, 3, "afogado", -.5);
		b.line(14, -10, 13, -3 + c * .5, 2, "afogado", -.6);
		mao(13, -3 + c * .5, 1.4, false);
	}
	function moreia$1(b, t = 0, abre = 0, estica = 0) {
		for (const [x, k] of [
			[-8, -3],
			[-3, 2],
			[11, -2],
			[16, 3]
		]) {
			const w = Math.sin(t * 2 + x) * 1.5;
			b.line(x, -8, x + k + w, -4, 2, "kraken", -.6);
			b.line(x + k + w, -4, x + k - 2 + w, 0, 2, "kraken", -.9);
			b.p(x + k - 3 + w, 0, "bone", .6);
		}
		const onda = 1 - estica * .8;
		for (let i = 40; i >= 0; i--) {
			const x = -14 + i * (1 + estica * .15), y = -11 - Math.sin(i * .17 + t) * 2.5 * onda - (i > 30 ? (i - 30) * .8 * onda : 0), r = i > 26 ? Math.max(1, 5 - (i - 26) * .3) : i < 6 ? 4.6 : 5.2;
			b.ell(x, y, r * .7, r, "kraken", -.2 + (i % 7 < 2 ? -.4 : 0), 1.3);
			b.p(x, y + r - 1, "nacar", -.3);
			if (i % 3 == 0) b.p(x, y - r + 1, "kraken", 1.3);
			if (i % 4 == 0) b.line(x, y - r - 3, x + 1.5, y - r, 1, "rust", .9);
			if (i % 6 == 2 && i < 30) {
				b.p(x, y + 1, "eye", 1.4);
				b.p(x + 1, y + 1, "eye", .2);
			}
			if (i % 5 == 1) b.p(x - 1, y - 1, "ink", -.5);
		}
		const y = -11 - Math.sin(t) * 2.5 * onda, a = abre * 3;
		b.ell(-16, y - 1, 5, 6 + a * .5, "kraken", .5);
		b.ell(-19, y, 3.4, 4.5 + a * .8, "ink");
		b.ell(-19.5, y, 2, 3 + a * .6, "sangue", -1);
		for (const [q, w] of [
			[-18, -5],
			[-20, -3],
			[-21, 0],
			[-20, 3],
			[-18, 5],
			[-16, -4],
			[-16, 4]
		]) b.line(q, y + w + Math.sign(w) * a * .5, q, y + w * .6 + Math.sign(w) * a * .5, 1, "bone", 2.2);
		b.ell(-12, y - 3, 1.8, 1.6, "ink");
		b.p(-12, y - 3, "eye", 2);
		b.p(-11, y - 4, "bone", 2.6);
		for (let i = 0; i < 3; i++) b.p(-9 - i, y + 3 + i * .3, "kraken", -1);
	}
	// mock/antigo/bichos.js
	function lampadeiro(b, t, e, k) {
		const s = Math.sin(t * 2) * 1.2, ergue = e === "prepara" ? k * 9 : e === "golpe" ? -5 : 0;
		b.line(-4, -9, -6 + (e === "persegue" ? s * 2 : 0), 0, 3, "cloth", -.7);
		b.line(4, -9, 5 - (e === "persegue" ? s * 2 : 0), 0, 3, "cloth", -.5);
		b.poly([
			[-10, -5],
			[10, -4],
			[8, -24],
			[4, -34],
			[-5, -34],
			[-9, -22]
		], "cloth", (x, y) => .3 - x * .07 + ((Math.round(x + y * .4) + 90) % 6 === 0 ? -.8 : 0));
		for (let i = -9; i < 10; i += 3) b.line(i, -5, i + H(i + 20) * 2 - 1, -2, 1, "cloth", -1);
		b.line(-7, -13, 7, -11, 2, "oil", -.3);
		b.rect(-2, -14, 4, 4, "bronze", .9);
		b.line(6, -29, 11, -18, 3, "cloth", -.4);
		b.ell(11, -16, 2, 2, "flesh", .2);
		b.line(-6, -30, -13, -25 - ergue, 3, "cloth", .4);
		b.ell(-14, -24 - ergue, 2, 2, "flesh", .5);
		b.line(-14, -4 - ergue, -15, -50 - ergue, 1, "wood", 1.4);
		b.line(-15, -50 - ergue, -22, -48 - ergue, 1, "bronze", 1);
		b.rect(-24, -47 - ergue, 5, 2, "bronze", 1.2);
		b.rect(-24, -45 - ergue, 5, 6, k > .5 ? "hot" : "eye");
		b.rect(-24, -39 - ergue, 5, 1, "bronze", .6);
		b.rect(-6, -47 + s * .4, 12, 13, "bronze", .2);
		b.rect(-5, -45 + s * .4, 10, 9, e === "atordoado" ? "ink" : "ember");
		b.ell(-1, -41 + s * .4, 2.5, 3.5, e === "atordoado" ? "ember" : "fire");
		for (const x of [
			-6,
			-1,
			5
		]) b.rect(x, -46 + s * .4, 1, 11, "bronze", 1);
		b.poly([
			[-9, -47],
			[9, -47],
			[4, -53],
			[-4, -53]
		], "rust", (x) => .6 - x * .08);
		b.rect(-1, -56, 2, 3, "rust", 1);
	}
	function caranguejo(b, t, e, k) {
		const a = e === "golpe" ? t * 9 : e === "persegue" ? t * 3 : t * .6, ergue = e === "prepara" ? k * 12 : 0;
		for (let i = 0; i < 4; i++) for (const s of [-1, 1]) {
			const x = s * (6 + i * 3), p = Math.sin(a + i * 1.7 + s) * 2;
			b.line(x, -8, x + s * 8, -12 + i * 2 + p, 2, "rust", .3);
			b.line(x + s * 8, -12 + i * 2 + p, x + s * 11, p * .4, 1, "rust", 0);
		}
		b.ell(0, -9, 15, 6, "rust", .1);
		b.poly([
			[-20, -10],
			[-15, -22],
			[-4, -29],
			[10, -28],
			[19, -20],
			[22, -10]
		], "wood", (x, y) => .6 - x * .03 + ((Math.round(y - x * .12) + 90) % 5 === 0 ? -1.2 : 0));
		b.line(-20, -10, 22, -10, 2, "wood", 1);
		b.line(-14, -22, 18, -21, 1, "bronze", .4);
		for (let i = 0; i < 9; i++) b.ell(-15 + H(i, 2) * 33, -12 - H(i, 3) * 13, 1.6, 1.6, "bone", .2);
		b.line(8, -28, 6, -36, 1, "wood", .5);
		b.line(6, -36, 12, -33, 1, "bone", -.2);
		for (const x of [-12, -8]) {
			b.line(x, -9, x - 1, -15, 1, "rust", .8);
			b.ell(x - 1, -16, 1.5, 1.5, e === "prepara" && k > .5 ? "hot" : "eye");
		}
		const g = (x, y, r) => {
			b.ell(x, y, r, r * .8, "rust", .6);
			b.poly([
				[x - r, y],
				[x - r * 2.1, y - r * .9 - ergue * .2],
				[x - r * .6, y - r * .7]
			], "rust", 1);
			b.poly([
				[x - r, y + 1],
				[x - r * 2, y + r * .7],
				[x - r * .4, y + r * .6]
			], "bone", .2);
		};
		b.line(-12, -7, -19, -9 - ergue, 3, "rust", .4);
		g(-22, -10 - ergue, 5);
		b.line(12, -6, 17, -4, 2, "rust", 0);
		b.ell(19, -4, 3, 2.5, "rust", .3);
	}
	function afogado(b, t, e, k) {
		const s = Math.sin(t * 1.6), mexe = e === "persegue" ? Math.sin(t * 5) * 2 : 0, u = e === "prepara" ? k : 0;
		b.line(-4, -10, -5 + mexe, 0, 4, "afogado", -.6);
		b.line(4, -10, 5 - mexe, 0, 4, "afogado", -.8);
		b.ell(0, -19, 10, 12, "afogado", .1);
		b.poly([
			[-9, -24],
			[9, -26],
			[11, -10],
			[5, -7],
			[0, -12],
			[-6, -8],
			[-11, -11]
		], "mar", (x, y) => -.2 - x * .05 + ((x + y + 90) % 7 === 0 ? -.6 : 0));
		b.ell(-3, -34 + s * .5, 6, 6.5, "afogado", .3);
		b.ell(-6, -35 + s * .5, 1.5, 2, "ink");
		b.ell(0, -35 + s * .5, 1.5, 2, "ink");
		b.p(-6, -35 + s * .5, "eye");
		b.p(0, -35 + s * .5, "eye");
		b.ell(-4, -30 + s * .5, 2.5, 1 + u * 2, "ink");
		for (let i = 0; i < 7; i++) b.line(-8 + i * 2, -39 + Math.abs(i - 3), -10 + i * 2.6 + s, -30 + H(i, 5) * 9, 1, i % 2 ? "water" : "kraken", .2);
		const y = e === "golpe" ? -18 : -20 - u * 18, x = e === "golpe" ? -29 : -17 + u * 4;
		b.line(-7, -25, x + 6, y + 4, 4, "afogado", .3);
		b.line(x + 6, y + 4, x, y, 3, "afogado", .5);
		for (const q of [
			-3,
			0,
			3
		]) b.line(x, y, x - 4, y + q, 1, "bone", .6);
		b.line(8, -24, 13, -12 + s, 3, "afogado", -.4);
		for (let i = 0; i < 5; i++) {
			const p = (t * 18 + i * 13) % 30;
			b.p(-12 + i * 6, -30 + p, "water", 1.4);
		}
	}
	function sanguessuga(b, t, e, k) {
		const pula = e === "golpe";
		for (let i = 9; i >= 0; i--) {
			const x = -9 + i * (pula ? 2.8 : 2.1 - (e === "prepara" ? k * .7 : 0)), y = -4 - (pula ? 2 : Math.max(0, Math.sin(i * .9 - t * 6)) * (e === "prepara" ? 2 + k * 5 : 3));
			b.ell(x, y, 2.6 - i * .12, 3.4 - i * .18, "rust", -.5 + (i % 3 === 0 ? .6 : 0));
			b.p(x, y - 3, "flesh", .8);
		}
		b.ell(-11, -5, 3, 3.6, "flesh", .8);
		b.ell(-12, -5, 1.8, 2.4, "ink");
		for (const [x, y] of [
			[-13, -7],
			[-13, -3],
			[-11, -7],
			[-11, -3]
		]) b.p(x, y, "bone", 2);
	}
	function salgado(b, t, e, k) {
		const vivo = e !== "parado", s = vivo ? Math.sin(t * 2) : 0, anda = e === "persegue" ? Math.sin(t * 4) * 2 : 0, u = e === "prepara" ? k : 0;
		b.poly([
			[-9 + anda, 0],
			[9 - anda, 0],
			[7, -24],
			[-7, -24]
		], "sal", (x, y) => -.1 - x * .1 + (Math.round(x * 2 + y * .3) % 5 === 0 ? -.6 : 0));
		b.poly([
			[-8, -22],
			[8, -22],
			[6, -33],
			[-6, -33]
		], "sal", .1);
		b.ell(-2, -38 + s * .4, 5, 5.5, "sal", .2);
		b.poly([
			[-8, -34],
			[-6, -45],
			[3, -46],
			[7, -34],
			[4, -37],
			[-5, -37]
		], "sal", -.4);
		if (vivo) {
			b.line(-5, -38, -3, -38, 1, "ember");
			b.p(0, -38, "ember");
			for (const l of [
				[
					-3,
					-30,
					1,
					-22
				],
				[
					1,
					-22,
					-3,
					-14
				],
				[
					-3,
					-14,
					2,
					-6
				],
				[
					4,
					-28,
					2,
					-22
				]
			]) b.line(...l, 1, k > .5 ? "fire" : "ember");
		} else b.ell(-4, -37, 2, 2, "sal", -1);
		const y = e === "golpe" ? -12 : vivo ? -18 - u * 24 : -17, x = e === "golpe" ? -27 : vivo ? -15 + u * 6 : -6;
		b.line(-6, -30, x + 4, y - 4, 4, "sal", .2);
		b.line(x + 4, y - 4, x, y, 3, "sal", .4);
		if (vivo) {
			b.poly([
				[x - 5, y - 4],
				[x + 3, y - 5],
				[x + 2, y + 5],
				[x - 8, y + 3]
			], "sal", .9);
			b.line(x - 7, y + 2, x - 10, y + 5, 1, "sal", 1.5);
		}
		b.line(6, -30, 10, -18, 3, "sal", -.4);
		for (let i = 0; i < 6; i++) b.line(-9 + i * 3.6, 0, -11 + i * 4.4, -4 - H(i, 7) * 5, 1, "sal", 1);
	}
	function ave(b, t, e, k) {
		const mergulha = e === "golpe", chao = e === "volta" || e === "atordoado", w = mergulha ? -.9 : chao ? .7 : Math.sin(t * 9), y0 = -8;
		for (const s of [-1, 1]) {
			const x1 = s * 10 + (mergulha ? 8 : 0), y1 = y0 - w * 9 - 2, x2 = s * 20 + (mergulha ? 16 : 2), y2 = y0 - w * 12 + 3;
			b.poly([
				[s * 2, -10],
				[x1, y1 - 1],
				[x2, y2],
				[x1, y1 + 5],
				[s * 2 + 3, -6]
			], "sal", s < 0 ? .2 : -.5);
			for (let i = 0; i < 4; i++) b.line(x1 + (x2 - x1) * i / 4, y1 + 3 + (y2 - y1) * i / 4, x1 + (x2 - x1) * i / 4 + 2, y1 + 8 + (y2 - y1) * i / 4, 1, "bone", -.3);
		}
		b.ell(1, y0, 7, 3.6, "sal", .3);
		for (let i = -2; i < 5; i += 2) b.line(i, -10, i + 1, -6, 1, "bone", -.6);
		b.poly([
			[6, -9],
			[15, -11],
			[15, -5],
			[6, -6]
		], "sal", -.2);
		b.line(-5, -9, -9, -12, 3, "sal", .5);
		b.ell(-10, -13, 3, 2.6, "bone", .4);
		b.poly([
			[-12, -14],
			[-20, -11],
			[-12, -11]
		], "rust", e === "prepara" ? 1.4 : .5);
		b.p(-11, -14, e === "prepara" && k > .4 ? "hot" : "ember");
		if (chao) {
			b.line(-1, -5, -2, 0, 1, "rust", .6);
			b.line(3, -5, 4, 0, 1, "rust", .6);
		}
	}
	function devoto(b, t, e, k) {
		const s = Math.sin(t * 1.8), reza = e === "prepara" ? k : e === "golpe" ? 1 : 0;
		b.poly([
			[-11, 0],
			[11, 0],
			[7, -20],
			[4, -35],
			[-5, -35],
			[-8, -20]
		], "contra", (x, y) => .3 - x * .08 + ((Math.round(x * 1.4 - y * .15) + 90) % 6 === 0 ? -.8 : 0));
		for (let i = -10; i < 11; i += 3) b.line(i, 0, i + s * .5, -4, 1, "contra", -1);
		b.poly([
			[-8, -31],
			[-6, -47],
			[1, -51],
			[7, -45],
			[7, -31],
			[2, -28],
			[-4, -28]
		], "contra", (x) => .5 - x * .1);
		b.ell(-3, -38, 4.5, 6, "nacar", .5);
		for (let a = 0; a < 9; a += .3) b.p(-3 + Math.cos(a) * a * .42, -38 + Math.sin(a) * a * .55, reza > .5 ? "eye" : "ink");
		const y = -26 - reza * 14;
		b.line(-6, -29, -13, y, 4, "contra", .6);
		b.ell(-14, y, 2, 2, "afogado", .6);
		b.line(6, -29, reza ? 13 : 11, reza ? y : -17, 4, "contra", -.2);
		b.ell(reza ? 14 : 11, reza ? y : -15, 2, 2, "afogado", .3);
		b.line(-14, y + 24, -14, y - 14, 2, "nacar", .3);
		for (let a = 0; a < 10; a += .2) b.p(-14 + Math.cos(a) * (1 + a * .55), y - 20 + Math.sin(a) * (1 + a * .55), reza > .3 ? "eye" : "nacar", 1);
		if (reza) for (let i = 0; i < 6; i++) {
			const a = t * 3 + i;
			b.p(-14 + Math.cos(a) * 11, y - 20 + Math.sin(a) * 11, "eye");
		}
	}
	function cria(b, t, e, k) {
		const corre = e === "persegue" ? t * 9 : t, pula = e === "golpe", u = e === "prepara" ? k : 0, d = u * 4;
		for (const [x, f] of [
			[-7, 0],
			[-3, 2],
			[9, 1],
			[13, 3]
		]) {
			const p = pula ? x < 0 ? -6 : 6 : Math.sin(corre + f * 1.6) * 3;
			b.line(x, -10 + d, x + p * .5, -5, 3, "kraken", f % 2 ? -.7 : -.1);
			b.line(x + p * .5, -5, x + p, pula ? -3 : 0, 2, "kraken", f % 2 ? -.8 : -.2);
		}
		b.ell(3, -14 + d, 14, 6, "kraken", .2);
		b.ell(-7, -15 + d, 7, 6.5, "kraken", .3);
		for (let i = 0; i < 24; i++) b.p(-9 + H(i, 1) * 24, -18 + d + H(i, 2) * 7, "kraken", 1.2);
		for (let i = 0; i < 6; i++) {
			const x = -8 + i * 4.4;
			b.line(x, -19 + d, x + 4, -28 + d + Math.abs(i - 2) * 2 - u * 3, 1, "bone", .4);
			if (i) b.line(x, -22 + d, x - 4, -23 + d, 1, "kraken", .8);
		}
		let x = 16, y = -14 + d;
		for (let i = 0; i < 12; i++) {
			const nx = x + 1.4, ny = y - .7 + Math.sin(t * 4 + i * .6) * 1.1;
			b.line(x, y, nx, ny, i < 6 ? 2 : 1, "kraken", 0);
			x = nx;
			y = ny;
		}
		const a = pula ? 4 : u * 4;
		b.poly([
			[-11, -21 + d],
			[-25, -16 + d - a],
			[-24, -13 + d - a],
			[-11, -13 + d]
		], "kraken", .6);
		b.poly([
			[-11, -13 + d],
			[-22, -10 + d + a * .6],
			[-11, -9 + d]
		], "kraken", -.1);
		b.poly([
			[-12, -14 + d],
			[-23, -13 + d - a * .7],
			[-21, -10 + d + a * .4]
		], "ink");
		for (let i = 0; i < 4; i++) {
			b.p(-14 - i * 2.6, -13 + d - a * .5 * (i / 4), "bone", 2);
			b.p(-13 - i * 2.4, -11 + d + a * .3 * (i / 4), "bone", 2);
		}
		for (const [X, Y] of [
			[-13, -19],
			[-16, -18],
			[-12, -16]
		]) b.p(X, Y + d, u > .5 ? "hot" : "win");
	}
	const bicho = {
		lampadeiro,
		caranguejo,
		afogado,
		sanguessuga,
		salgado,
		ave,
		devoto,
		cria
	};
	new Buf(180, 110);
	/** Arpoador: estivador de oleado que lança um arpão preso a uma corda e puxa de volta. */
	function arpoador(b, t, e, k) {
		const anda = e === "persegue" ? Math.sin(t * 6) * 2 : 0, puxa = e === "prepara" ? k : 0, lanca = e === "golpe", tonto = e === "atordoado", s = Math.sin(t * 2);
		b.line(-3, -12, -5 + anda, 0, 3, "cloth", -.3);
		b.line(3, -12, 4 - anda, 0, 3, "cloth", -.6);
		b.rect(-7 + anda, -1, 4, 1, "ink");
		b.rect(2 - anda, -1, 4, 1, "ink");
		b.poly([
			[-9, -9],
			[9, -9],
			[7, -29],
			[3, -35],
			[-4, -35],
			[-8, -27]
		], "cloth", (x, y) => .6 - x * .06 + ((Math.round(x * 3 + y) + 99) % 7 === 0 ? -.8 : 0));
		for (let i = -8; i < 9; i += 3) b.line(i, -9, i + H(i + 30) * 2 - 1, -6, 1, "cloth", -.6);
		for (let a = 0; a < 6.28; a += .35) b.p(4 + Math.cos(a) * 4.5, -25 + Math.sin(a) * 3, "wood", 1.4 + Math.sin(a * 3) * .4);
		const hy = -40 + s * .4 + (tonto ? 2 : 0);
		b.poly([
			[-7, hy + 6],
			[-7, hy - 3],
			[-1, hy - 7],
			[6, hy - 3],
			[6, hy + 6]
		], "cloth", .9);
		b.ell(-3, hy + 1, 3.5, 3.5, "ink");
		if (!tonto) {
			b.p(-5, hy, "eye");
			b.p(-2, hy, "eye");
		} else {
			b.p(-5, hy, "bone", 1);
			b.p(-2, hy + 1, "bone", 1);
		}
		const mx = lanca ? -14 : 1 + puxa * 6, my = -27 - puxa * 3;
		b.line(5, -29, 9, -18, 3, "cloth", -.2);
		b.line(-5, -29, mx, my, 3, "cloth", .4);
		b.ell(mx, my, 1.7, 1.7, "flesh", .8);
		if (lanca) {
			const x0 = -64;
			b.line(mx, my, -58, my - 1, 1, "wood", 1.4);
			b.line(-60, my - 1, -48, my - 1, 1, "wood", 1.8);
			b.poly([
				[x0, my - 1],
				[-58, my - 4],
				[-60, my - 1],
				[-58, my + 2]
			], "bronze", 2);
		} else {
			const x0 = mx - 20 + puxa * 8;
			b.line(x0 + 4, my - 1, x0 + 32, my - 1, 1, "wood", 1.6);
			b.poly([
				[x0, my - 1],
				[x0 + 6, my - 4],
				[x0 + 4, my - 1],
				[x0 + 6, my + 2]
			], "bronze", puxa > .5 ? 2.6 : 1.8);
			if (puxa > .6) b.p(x0 - 1, my - 1, "hot");
		}
	}
	/** Calafate: curvado, com um balde de piche fervendo; joga o piche em arco. */
	function calafate(b, t, e, k) {
		const anda = e === "persegue" ? Math.sin(t * 7) * 2 : 0, puxa = e === "prepara" ? k : 0, joga = e === "golpe", tonto = e === "atordoado";
		b.line(-3, -10, -6 + anda, 0, 3, "cloth", -.8);
		b.line(3, -10, 5 - anda, 0, 3, "cloth", -1);
		b.poly([
			[-8, -8],
			[8, -8],
			[9, -22],
			[2, -30],
			[-7, -26]
		], "cloth", (x, y) => -.1 - x * .05 + (H(x | 0, y | 0, 9) > .8 ? -.9 : 0));
		for (let i = 0; i < 10; i++) b.p(-7 + H(i, 11) * 14, -24 + H(i, 12) * 14, "oil", -.2);
		const hy = -31 + Math.sin(t * 2) * .5 + (tonto ? 2 : 0);
		b.ell(-5, hy, 4.5, 4.5, "flesh", .3);
		b.poly([
			[-11, hy - 2],
			[1, hy - 4],
			[0, hy - 7],
			[-8, hy - 7]
		], "oil", .5);
		b.rect(-12, hy - 2, 6, 1, "oil", .2);
		b.p(-8, hy, tonto ? "ink" : "eye");
		b.line(-9, hy + 3, -6, hy + 3, 1, "oil", -.5);
		const bx = joga ? -16 : 8 + puxa * 4, by = joga ? -30 : -14 - puxa * 14;
		b.line(-2, -24, bx, by - 4, 3, "cloth", .2);
		b.poly([
			[bx - 5, by - 6],
			[bx + 5, by - 6],
			[bx + 4, by + 3],
			[bx - 4, by + 3]
		], "rust", .7);
		b.line(bx - 5, by - 6, bx + 5, by - 6, 1, "rust", 1.6);
		b.ell(bx, by - 6, 4, 1.3, joga ? "ink" : "oil", 1);
		if (!joga) for (let i = 0; i < 3; i++) {
			const u = (t * .9 + i / 3) % 1;
			b.p(bx - 2 + i * 2 + Math.sin(u * 7) * 1.5, by - 8 - u * 12, "stone", 2.6 - u * 2);
		}
		if (puxa > .5) b.p(bx, by - 7, "hot");
		if (joga) for (let i = 0; i < 12; i++) {
			const u = i / 11, x = bx - 6 - u * 46, y = by - 6 - Math.sin(u * 3.1) * 16 + u * 32;
			b.ell(x, y, 2 - u * .6, 1.6, "oil", .6);
			if (i % 3 === 0) b.p(x, y - 1, "hot");
		}
	}
	/** Enguia do cano: mora nos ralos; sobe, morde e afunda de novo. */
	function enguia(b, t, e, k) {
		const sobe = e === "parado" ? 0 : e === "prepara" ? .35 + k * .65 : e === "volta" || e === "atordoado" ? .5 : 1, morde = e === "golpe";
		b.ell(0, 0, 9, 3, "ink");
		for (let x = -8; x <= 8; x += 3) b.line(x, -2, x, 2, 1, "rust", .4);
		if (sobe === 0) {
			b.p(-3, -1, "eye");
			b.p(1, -1, "eye");
			return;
		}
		const h = sobe * 30;
		let px = 0, py = 0;
		for (let i = 0; i <= 14; i++) {
			const u = i / 14, x = Math.sin(t * 5 + u * 5) * 4 * (1 - u * .5) - (morde ? u * u * 16 : 0), y = -u * h;
			b.ell(x, y, 3.4 - u * .8, 2.4, "kraken", .4 + i % 2 * .4);
			b.p(x + 2, y, "mar", 1.2);
			px = x;
			py = y;
		}
		b.ell(px - 2, py - 1, 4.5, 3.5, "kraken", 1);
		b.p(px - 4, py - 2, e === "atordoado" ? "ink" : "eye");
		const ab = morde ? 4 : e === "prepara" ? k * 3 : 1;
		b.poly([
			[px - 6, py],
			[px - 2, py + 1],
			[px - 6, py + 1 + ab]
		], "ink");
		for (let i = 0; i < 3; i++) b.p(px - 5 + i, py + 1, "bone", 2.6);
		for (let i = 0; i < 4; i++) {
			const u = (t * 2 + i / 4) % 1;
			b.p(-6 + i * 4, -u * 6, "water", 3 - u * 2);
		}
	}
	/** Espantalho de sal: cruz de madeira, trapos e cabeça de saco; pula e atira punhados de sal. */
	function espantalho(b, t, e, k) {
		const pula = e === "persegue" ? Math.abs(Math.sin(t * 5)) * 5 : 0, ergue = e === "prepara" ? k : 0, joga = e === "golpe", tonto = e === "atordoado", y0 = -pula;
		b.line(0, y0, 0, y0 - 40, 2, "wood", .6);
		b.poly([
			[-7, y0 - 10],
			[7, y0 - 10],
			[6, y0 - 30],
			[-6, y0 - 30]
		], "cloth", (x, y) => .2 + (H(x | 0, y | 0, 24) > .75 ? -1 : 0));
		for (let i = -6; i < 7; i += 2) b.line(i, y0 - 10, i + H(i, 25) * 2 - 1, y0 - 4 - H(i, 26) * 4, 1, "cloth", -.4);
		const ba = joga ? -.8 : ergue * -1.2, l1 = [-16, y0 - 28 + ba * 10], l2 = [16, y0 - 28 - ba * 4];
		b.line(-2, y0 - 28, ...l1, 2, "wood", 1);
		b.line(2, y0 - 28, ...l2, 2, "wood", .6);
		for (const [x, y] of [l1, l2]) for (let i = 0; i < 4; i++) b.line(x, y, x + (i - 1.5) * 1.5, y + 4 + H(i, x | 0) * 3, 1, "mud", 1.4);
		const hy = y0 - 37 + (tonto ? 3 : 0);
		b.ell(-1, hy, 6, 6, "sal", .4);
		b.line(-7, hy - 3, 5, hy - 4, 1, "mud", .8);
		for (let x = -6; x <= 4; x += 2) b.p(x, hy + 4, "ink");
		b.p(-4, hy - 1, tonto ? "ink" : ergue > .5 ? "hot" : "ember");
		b.p(1, hy - 1, tonto ? "ink" : ergue > .5 ? "hot" : "ember");
		if (ergue > 0) for (let i = 0; i < 6; i++) b.p(l1[0] + (H(i, 27) - .5) * 4, l1[1] - 2 - H(i, 28) * 3, "sal", 2.6);
		if (joga) for (let i = 0; i < 26; i++) {
			const u = H(i, 29), x = l1[0] - 4 - u * 40, y = l1[1] + (H(i, 30) - .5) * 12 * u;
			b.p(x, y, "sal", 3 - u);
		}
	}
	/** Pescador abissal: peixe que anda, com uma isca acesa na testa; a luz chama e a boca morde. */
	function abissal(b, t, e, k) {
		const anda = e === "persegue" ? Math.sin(t * 6) * 2 : 0, abre = e === "prepara" ? k : e === "golpe" ? 1 : .15, tonto = e === "atordoado";
		b.line(-3, -8, -5 + anda, 0, 3, "abismo", 0);
		b.line(5, -8, 6 - anda, 0, 3, "abismo", -.3);
		b.ell(2, -18, 13, 11, "abismo", .8);
		for (let i = 0; i < 16; i++) b.p(-6 + H(i, 7) * 18, -26 + H(i, 8) * 16, "abismo", -.2);
		b.poly([
			[13, -22],
			[22, -30],
			[20, -14]
		], "abismo", -.2);
		b.poly([
			[4, -29],
			[10, -34],
			[12, -26]
		], "abismo", .2);
		const by = -16, ab = 2 + abre * 9;
		b.poly([
			[-12, by - ab * .5],
			[0, -18],
			[0, -14],
			[-12, by + ab * .5]
		], "ink");
		for (let i = 0; i < 5; i++) {
			b.line(-11 + i * 2.4, by - ab * .5 + i * .2, -10.5 + i * 2.4, by - ab * .5 + 2.5, 1, "bone", 2.6);
			b.line(-11 + i * 2.4, by + ab * .5, -10.5 + i * 2.4, by + ab * .5 - 2.5, 1, "bone", 2.4);
		}
		b.ell(-4, -24, 2, 2, "nacar", 1);
		b.p(-4, -24, tonto ? "ink" : "eye");
		const ix = -14 - abre * 4 + Math.sin(t * 2) * 2, iy = -36 + Math.cos(t * 2.3) * 2;
		b.line(-2, -28, -6, -38, 1, "abismo", .8);
		b.line(-6, -38, ix, iy, 1, "abismo", .8);
		b.ell(ix, iy, 2.4, 2.4, tonto ? "stone" : abre > .6 ? "hot" : "win");
		b.p(ix, iy, tonto ? "stone" : "fire");
	}
	const bicho2 = {
		arpoador,
		calafate,
		enguia,
		espantalho,
		abissal
	};
	// mock/antigo/figuras.js
	function redeiro(b, t = 0, pose = "", k = 0) {
		const s = Math.sin(t * 1.7);
		b.line(-4, -9, -6, 0, 3, "flesh", -.6);
		b.line(4, -9, 6, 0, 3, "flesh", -.3);
		b.poly([
			[-9, -5],
			[9, -6],
			[11, -20],
			[4, -27],
			[-7, -25],
			[-12, -15]
		], "cloth", (x, y) => -x * .05 - (y + 16) * .07);
		for (let y = -25; y < -4; y++) for (let x = -12; x < 12; x++) if (((x + y + 80) % 5 == 0 || (x - y + 80) % 5 == 0) && b.m[(y + Math.round(b.oy)) * b.w + x + Math.round(b.ox)]) b.p(x, y, "bone", -.7);
		for (let i = -8; i < 9; i += 4) b.line(i, -5, i + H(i + 9) * 2 - 1, -1, 1, "bone", -1);
		for (const [x, y, r] of [
			[
				-9,
				-25,
				4
			],
			[
				-3,
				-28,
				4
			],
			[
				-11,
				-19,
				3
			],
			[
				-7,
				-30,
				3
			],
			[
				-13,
				-24,
				3
			]
		]) {
			b.ell(x, y + s * .4, r, r, "bone", -.3);
			b.rect(x - 1, y - 1 + s * .4, 2, 2, "ink");
		}
		b.p(-13, -23, "eye");
		b.p(-12, -23, "eye");
		b.p(-12, -22, "eye");
		for (const [x, y] of [
			[-5, -9],
			[2, -12],
			[7, -8]
		]) {
			b.ell(x, y, 1.8, 1.8, "rust", 1);
			b.p(x, y - 1, "rust", 2.4);
		}
		for (let i = 0; i < 3; i++) b.line(5, -22 + i * 3, 10 - i * .5, -20 + i * 3, 1, "flesh", .5);
		{
			const g = Math.sin(t * 2.3);
			b.line(9, -12, 12 + g, -6, 1, "bone", -.6);
			b.p(11 + g, -5, "stone", 2);
			b.p(10 + g, -6, "stone", 2);
		}
		if (pose == "prepara") {
			const u = Math.min(1, k * 2.2), x = -15 + u * 3, y = -14 - u * 19;
			b.line(-8, -19, x, y, 3, "flesh", .5);
			b.line(x, y, x - 5 + u * 3, y - 8 * u + 6 * (1 - u), 2, "flesh", .4);
			for (const q of [
				-4,
				-1,
				2
			]) b.line(x - 4 + q, y - 9 * u + 5, x - 6 + q * 1.8, y - 15 * u + 7, 1, k > .6 ? "fire" : "rust", 1.6);
			if (k > .6) b.rect(-14, -24, 3, 2, "hot");
		} else if (pose == "golpe") {
			b.line(-8, -18, -20, -12, 3, "flesh", .6);
			b.line(-20, -12, -27, -5, 2, "flesh", .5);
			for (const q of [
				-4,
				-1,
				2
			]) b.line(-27, -5, -31 + q, 1, 1, "rust", 2);
			for (let a = 2.4; a < 4.1; a += .05) if (H(a * 50 | 0) > .35) b.p(-8 + Math.cos(a) * 25, -14 + Math.sin(a) * 22, "bone", 1.6);
		} else {
			b.line(-8, -18, -17, -13 + s, 3, "flesh", .2);
			b.line(-17, -13 + s, -20, -5 + s, 2, "flesh", 0);
			for (const k of [
				-4,
				-1,
				2
			]) b.line(-20, -5 + s, -20 + k, 1 + s, 1, "rust", 1);
		}
		b.line(8, -17, 15, -9, 3, "flesh", -.4);
		b.line(15, -9, 14, -2, 2, "flesh", -.5);
		for (const k of [
			-2,
			1,
			4
		]) b.line(14, -3, 14 + k, 1, 1, "rust", .4);
	}
	function moreia(b, t = 0, abre = 0, estica = 0) {
		for (const [x, k] of [
			[-8, -3],
			[-3, 2],
			[11, -2],
			[16, 3]
		]) {
			const w = Math.sin(t * 2 + x) * 1.5;
			b.line(x, -8, x + k + w, -4, 2, "flesh", -.5);
			b.line(x + k + w, -4, x + k - 2 + w, 0, 2, "flesh", -.8);
		}
		const onda = 1 - estica * .8;
		for (let i = 40; i >= 0; i--) {
			const x = -14 + i * (1 + estica * .15), y = -11 - Math.sin(i * .17 + t) * 2.5 * onda - (i > 30 ? (i - 30) * .8 * onda : 0), r = i > 26 ? Math.max(1, 5 - (i - 26) * .3) : i < 6 ? 4.6 : 5.2;
			b.ell(x, y, r * .7, r, "flesh", -.4 + (i % 7 < 2 ? -.5 : 0), 1.3);
			if (i % 4 == 0) b.line(x, y - r - 2, x + 1, y - r, 1, "rust", .7);
			if (i % 6 == 2 && i < 30) b.p(x, y + 2, "eye", 1);
		}
		const y = -11 - Math.sin(t) * 2.5 * onda, a = abre * 3;
		b.ell(-17, y, 4, 6 + a * .6, "rust", .2);
		b.ell(-18, y, 3, 4.5 + a * .7, "ink");
		for (const [q, w] of [
			[-18, -5],
			[-20, -2],
			[-20, 2],
			[-18, 4],
			[-15, -3],
			[-15, 2]
		]) b.p(q, y + w + Math.sign(w) * a * .5, "bone", 2);
		b.p(-10, y - 3, "eye");
		b.p(-9, y - 3, "eye");
	}
	// mock/galeria.ts
	const ad = (r, _m) => (b, t, e, k) => r(b, t, e === "golpe" || e === "prepara" ? e : "", k);
	const am = (f) => (b, t, e, k) => f(b, t, e === "golpe" ? 1 : e === "prepara" ? k * .6 : 0, e === "golpe" ? 1 : 0);
	const NOMES = [
		[
			"redeiro",
			"Redeiro (Rua)",
			ad(redeiro, 0),
			ad(redeiro$1, 0)
		],
		[
			"moreia",
			"Moreia (Rua)",
			am(moreia),
			am(moreia$1)
		],
		...[
			"lampadeiro",
			"caranguejo",
			"afogado",
			"sanguessuga",
			"salgado",
			"ave",
			"devoto",
			"cria"
		].map((n) => [
			n,
			n,
			bicho[n],
			bicho$1[n]
		]),
		...[
			"arpoador",
			"calafate",
			"enguia",
			"espantalho",
			"abissal"
		].map((n) => [
			n,
			n,
			bicho2[n],
			bicho2$1[n]
		])
	];
	const POSES = [
		[
			"parado",
			0,
			"parado"
		],
		[
			"persegue",
			0,
			"andando"
		],
		[
			"prepara",
			.8,
			"preparando o golpe"
		],
		[
			"golpe",
			0,
			"golpe"
		]
	];
	const q = new URLSearchParams(location.search);
	const Z = Number(q.get("z") ?? 2);
	function quadro(f, e, k, t) {
		const b = new Buf(96, 64);
		for (let y = 0; y < 64; y++) for (let x = 0; x < 96; x++) b.p(x, y, y < 48 ? "stone" : "cobble", y < 48 ? -1.4 + y / 60 : -.3 + ((x + y) % 7 === 0 ? -.5 : 0));
		b.shade(52, 53, 12, 3);
		b.spr(52, 52, (z) => f(z, t, e, k));
		const c = Object.assign(document.createElement("canvas"), {
			width: 96,
			height: 64
		});
		paint(c.getContext("2d"), b, .34, [[
			30,
			20,
			90,
			.5
		], [
			70,
			40,
			60,
			.25
		]]);
		return c;
	}
	const raiz = document.getElementById("lista");
	const so = q.get("so");
	for (const [id, nome, antes, depois] of NOMES) {
		if (so && !so.split(",").includes(id)) continue;
		const s = document.createElement("section");
		s.innerHTML = `<h2>${nome}</h2><div class="linha"><b>Antes</b></div><div class="linha"><b>Depois</b></div>`;
		raiz.append(s);
		const [l1, l2] = s.querySelectorAll(".linha");
		for (const [e, k, rot] of POSES) for (const [l, f] of [[l1, antes], [l2, depois]]) {
			const fig = document.createElement("figure"), c = quadro(f, e, k, 1.3);
			c.style.width = 96 * Z + "px";
			fig.append(c);
			fig.insertAdjacentHTML("beforeend", `<figcaption>${rot}</figcaption>`);
			l.append(fig);
		}
	}
})();
