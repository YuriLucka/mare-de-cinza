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
	// src/arte/mortes.js
	/** A borda do sino, solta: a coroa dela. */
	const coroa = (b) => {
		for (let i = -6; i <= 6; i++) b.p(i, -Math.round(Math.sqrt(36 - i * i) * .3), "bronze", 1.2);
		b.rect(-7, -2, 15, 3, "bronze", .5);
		for (const x of [
			-6,
			-2,
			2,
			6
		]) b.poly([
			[x - 1, -2],
			[x + 1, -2],
			[x, -6]
		], "bronze", 1.4);
		b.p(0, -1, "fire");
	};
	/** A lanterna falsa, apagada, no chão. */
	const lanternaFalsa = (b) => {
		b.poly([
			[-5, -9],
			[5, -9],
			[2, -13],
			[-2, -13]
		], "bronze", .8);
		b.rect(-4, -8, 9, 11, "ink");
		for (const x of [
			-4,
			0,
			4
		]) b.rect(x, -9, 1, 12, "bronze", .6);
		b.rect(-5, 3, 11, 2, "bronze", 1);
		b.p(0, -3, "ember");
	};
	/** A máscara de chafariz, seca, deitada. */
	const mascara = (b) => {
		b.ell(0, -5, 7, 6, "stone", .7);
		b.ell(-3, -7, 1.5, 1.5, "ink");
		b.ell(3, -7, 1.5, 1.5, "ink");
		b.ell(0, -2, 2.5, 2, "ink");
		b.rect(-1, -2, 3, 4, "stone", .2);
		b.line(-7, -5, -9, -9, 1, "rust", .4);
	};
	/** A aliança salgada. */
	const alianca = (b) => {
		for (let a = 0; a < 6.3; a += .3) b.p(Math.cos(a) * 4, -4 + Math.sin(a) * 2.5, "bronze", 1.3);
		for (let i = 0; i < 4; i++) b.p(-3 + i * 2, -6 + H(i, 3) * 2, "sal", 1.6);
	};
	const lasca = (b) => {
		b.poly([
			[-6, 2],
			[6, 0],
			[3, -8],
			[-2, -9]
		], "nacar", (x, y) => .6 + (Math.round(x + y) % 3 ? 0 : .8));
		for (let a = 0; a < 7; a += .4) b.p(Math.cos(a) * a * .55, -4 + Math.sin(a) * a * .4, "contra", .8);
	};
	// src/arte/itens.js
	const garrafa = (m, n) => (b) => {
		b.ell(0, 3, 5, 5, m, .8);
		b.rect(-2, -6, 4, 5, m, .6);
		b.rect(-2, -8, 4, 2, "wood", 1.5);
		b.rect(-3, 2, 6, 3, n, 1.4);
	};
	const casaco = (b, m) => {
		b.poly([
			[-4, -8],
			[4, -8],
			[7, 8],
			[-7, 8]
		], m, (x) => 1 - Math.abs(x + 2) * .2);
		b.line(-5, -6, -8, 3, 3, m, .8);
		b.line(5, -6, 8, 3, 3, m, .2);
		b.line(0, -6, 0, 8, 1, m, -1);
		b.rect(-3, -8, 6, 2, "rust", 1);
	};
	const bota = (b, m) => {
		b.rect(-4, -8, 6, 12, m, 1.1);
		b.rect(-4, 2, 11, 5, m, .9);
		b.rect(-4, -8, 6, 2, m, 2);
	};
	const cordao = (b) => {
		b.line(-5, -8, 0, -1, 1, "wood", 2);
		b.line(5, -8, 0, -1, 1, "wood", 2);
	};
	const lampada = (b, m) => {
		b.rect(-5, -6, 11, 2, m, 1.4);
		b.rect(-4, -4, 9, 10, "ember");
		b.ell(0, 1, 3, 4, "fire");
		b.rect(0, 0, 1, 4, "hot");
		for (const x of [-5, 5]) b.rect(x, -4, 1, 10, m, 1);
		b.rect(-5, 6, 11, 2, m, .9);
		b.line(-3, -8, 4, -8, 1, m, 1.4);
		b.p(-4, -7, m, 1);
		b.p(5, -7, m, 1);
	};
	/** Desenho de chão (pés no zero) centrado no quadro do item. */
	const centro = (f, dy) => (b) => {
		const o = b.oy;
		b.oy += dy;
		f(b);
		b.oy = o;
	};
	const ITENS = {
		arpao: (b) => {
			b.line(-7, 7, 3, -3, 2, "wood", 1.8);
			b.poly([
				[1, -5],
				[8, -8],
				[5, -1]
			], "bone", 1.2);
			b.chain([
				[-7, 7],
				[-2, 8],
				[3, 5]
			], "bone");
		},
		gancho: (b) => {
			for (const x of [-4, 4]) {
				b.rect(x - 2, 5, 5, 3, "wood", 1.4);
				b.line(x, 5, x, -4, 1, "stone", 2);
				b.line(x, -5, x + 3, -7, 1, "stone", 2);
				b.line(x + 3, -7, x + 4, -3, 1, "bone", 2);
			}
		},
		remo: (b) => {
			b.line(-7, 7, 1, -1, 2, "wood", 1.5);
			b.poly([
				[-1, -3],
				[5, -9],
				[8, -6],
				[3, 1]
			], "wood", 2);
			for (let i = 0; i < 4; i++) b.p(3 + i * 1.6, 1 - i * 2, "bone", 2);
		},
		ancora: (b) => {
			b.line(0, 7, 0, -6, 2, "rust", 1);
			b.line(-4, -4, 4, -4, 2, "wood", 1.4);
			b.line(-7, 2, 0, 7, 2, "rust", .8);
			b.line(7, 2, 0, 7, 2, "rust", .4);
			b.ell(0, -7, 2, 2, "rust", 1);
		},
		croque: (b) => {
			b.line(-7, 8, 4, -5, 2, "wood", 1.8);
			b.line(4, -5, 5, -9, 1, "bronze", 2);
			b.line(5, -9, 9, -7, 1, "bronze", 2);
			b.rect(2, -4, 3, 3, "ember");
		},
		matraca: (b) => {
			b.line(-7, 8, -1, 1, 2, "wood", 1.4);
			b.poly([
				[-3, -2],
				[4, -9],
				[9, -4],
				[2, 3]
			], "wood", 2);
			b.line(-1, -4, 4, 1, 1, "rust", 1.5);
			b.line(3, -8, 8, -3, 1, "rust", 1.5);
		},
		latao: (b) => lampada(b, "bronze"),
		lente: (b) => {
			lampada(b, "rust");
			b.ell(4, 1, 3, 5, "water", 1.8);
		},
		cega: (b) => {
			lampada(b, "wood");
			b.rect(0, -4, 5, 10, "wood", .6);
		},
		peixe: garrafa("oil", "bone"),
		salgado: garrafa("water", "bone"),
		ambar: garrafa("rust", "oil"),
		sueste: (b) => {
			b.ell(0, -1, 6, 5, "oil", .9);
			b.line(-9, 4, 7, 3, 3, "oil", 1.2);
		},
		capuz: (b) => {
			b.ell(0, 0, 6, 8, "cloth", 1.1);
			b.ell(2, 2, 3, 4, "ink");
		},
		elmo: (b) => {
			b.ell(0, -1, 7, 7, "bronze", 1);
			b.ell(1, -1, 3, 3, "ink");
			b.ell(1, -1, 2, 2, "water", 1);
			b.rect(-7, 5, 14, 3, "bronze", 1.4);
		},
		oleado: (b) => casaco(b, "oil"),
		rede: (b) => {
			casaco(b, "cloth");
			for (let i = -5; i < 6; i += 3) for (let j = -5; j < 7; j += 3) b.p(i, j, "bone", 1);
		},
		cracas: (b) => {
			casaco(b, "stone");
			for (const [x, y] of [
				[-3, -3],
				[3, 0],
				[-2, 4],
				[4, 5],
				[0, -1]
			]) b.ell(x, y, 1, 1, "bone", 1.2);
		},
		couro: (b) => bota(b, "wood"),
		feltro: (b) => {
			bota(b, "cloth");
			b.rect(-5, 6, 12, 2, "bone", .5);
		},
		chumbo: (b) => {
			bota(b, "stone");
			b.rect(-5, 5, 12, 3, "bronze", 1);
		},
		cutelo: (b) => {
			b.poly([
				[-8, -5],
				[5, -5],
				[5, 4],
				[-6, 3]
			], "stone", 2);
			b.line(-6, 3, 5, 4, 1, "bone", 3);
			b.p(-5, -2, "ink");
			b.line(5, -1, 10, -1, 2, "wood", 1);
		},
		apito: (b) => {
			b.ell(-2, 0, 5, 3, "bronze", 1.8);
			b.rect(2, -2, 7, 3, "bronze", 1.4);
			b.ell(-3, 0, 1.6, 1.2, "ink");
			b.line(-7, -1, -9, -6, 1, "rust", 1);
		},
		lencol: (b) => {
			for (let i = 0; i <= 8; i++) {
				const u = i / 8;
				b.ell(-8 + u * 16, Math.sin(u * 6) * 2, 2.4, 2, "cloth", 2 - i % 2 * .7);
			}
			b.p(8, 3, "water", 3);
		},
		mo: (b) => {
			b.poly([
				[-9, 6],
				[-7, -4],
				[-1, -7],
				[0, 6]
			], "stone", 1.2);
			b.poly([
				[2, 6],
				[2, -7],
				[8, -4],
				[9, 6]
			], "stone", .7);
			b.ell(1, 0, 1.5, 1.5, "ink");
			for (let i = 0; i < 4; i++) b.p(-8 + i * 5, 7, "sal", 2.6);
		},
		ramo: (b) => {
			b.line(0, 8, 0, -6, 1, "bone", 2);
			b.line(0, 1, -5, -4, 1, "bone", 2);
			b.line(0, -2, 5, -7, 1, "bone", 2.2);
			b.line(-5, -4, -7, -8, 1, "bone", 1.8);
			b.line(0, 4, 4, 1, 1, "bone", 1.8);
		},
		dente: (b) => {
			cordao(b);
			b.poly([
				[-3, 0],
				[4, 0],
				[0, 9]
			], "bone", 1.3);
		},
		no: (b) => {
			cordao(b);
			b.ell(0, 3, 5, 4, "bone", .8);
			b.ell(0, 3, 2, 1.5, "ink");
			b.line(-4, 6, 4, 0, 1, "bone", -.3);
		},
		mudo: (b) => {
			cordao(b);
			b.poly([
				[-2, -1],
				[2, -1],
				[5, 7],
				[-5, 7]
			], "bronze", (x) => 1.4 - Math.abs(x + 1) * .3);
		},
		vidro: (b) => {
			cordao(b);
			b.poly([
				[-4, 0],
				[2, -1],
				[5, 4],
				[0, 9],
				[-4, 6]
			], "water", (x) => 2 - x * .2);
		},
		badalo: centro(coroa, 4),
		lanterna: centro(lanternaFalsa, 3),
		odre: centro(mascara, 4),
		alianca: centro(alianca, 2),
		concha: centro(lasca, 3),
		querosene: garrafa("bronze", "rust"),
		sino: (b) => {
			b.rect(-1, -8, 3, 6, "wood", 1.5);
			b.poly([
				[-3, -2],
				[3, -2],
				[6, 6],
				[-6, 6]
			], "bronze", (x) => 1.6 - Math.abs(x + 1) * .25);
			b.ell(0, 7, 1, 1, "rust", 1);
		},
		grosso: (b) => {
			b.ell(0, 3, 7, 5, "wood", 1.2);
			b.ell(0, 0, 5, 2, "bone", 2);
			for (const x of [
				-3,
				0,
				3
			]) b.p(x, -3, "bone", 2);
		},
		sinal: (b) => {
			b.rect(-2, -4, 5, 10, "rust", 1.2);
			b.poly([
				[-3, -4],
				[4, -4],
				[0, -9]
			], "bone", 1);
			b.line(0, 6, 0, 9, 1, "wood", 2);
			b.p(1, 9, "fire");
		},
		atadura: (b) => {
			b.ell(0, 0, 7, 6, "bone", .7);
			b.ell(0, 0, 3, 2, "ink");
			b.rect(3, 3, 5, 4, "bone", .8);
		},
		ferro: (b) => {
			b.poly([
				[-7, 4],
				[-3, -5],
				[6, -3],
				[7, 5]
			], "rust", (x) => .9 - x * .08);
			b.p(-1, -1, "ink");
			b.p(4, 1, "ink");
		},
		craca: (b) => {
			for (const [x, y] of [
				[-4, 2],
				[3, 3],
				[0, -4]
			]) {
				b.ell(x, y, 4, 4, "bone", .7);
				b.ell(x, y, 1, 1, "ink");
			}
		},
		caco: (b) => b.poly([
			[-5, 6],
			[-2, -8],
			[5, -2],
			[4, 7]
		], "water", (x) => 1.8 - x * .25),
		corda: (b) => {
			for (const y of [
				-4,
				0,
				4
			]) b.ell(0, y, 7, 3, "oil", .6);
			b.ell(0, -4, 3, 1, "ink");
		},
		pagina: (b) => {
			b.poly([
				[-6, -8],
				[5, -7],
				[6, 8],
				[-5, 7]
			], "bone", .9);
			for (let y = -4; y < 6; y += 3) b.line(-3, y, 3, y + .4, 1, "stone", .6);
		}
	};
	const prontos = {};
	/** O item como tela de 22x22, com contorno. Serve para a página e para o painel do jogo. */
	const tela = (id) => prontos[id] ??= quadro(22, 22, 11, 11, ITENS[id]);
	/** Pinta um desenho solto, com luz igual em toda parte. */
	function quadro(n, h, x, y, f, fundo) {
		const b = new Buf(n, h);
		fundo?.(b);
		b.spr(x, y, f);
		const c = document.createElement("canvas");
		c.width = n;
		c.height = h;
		const g = c.getContext("2d");
		for (let i = 0; i < n * h; i++) if (b.m[i]) {
			const t = Math.max(0, Math.min(5, Math.round(2.6 + b.b[i]))), nome = names[b.m[i] - 1];
			g.fillStyle = "#" + R[nome].split(" ")[t];
			g.fillRect(i % n, i / n | 0, 1, 1);
		}
		return c;
	}
	// src/jogo/amuletos.ts
	const AMULETOS = {
		badalo: {
			nome: "Coroa do sino",
			efeito: "seus golpes desequilibram mais; o Encharcado e a Viúva caem mais cedo",
			fase: 2
		},
		lanterna: {
			nome: "Lanterna falsa",
			efeito: "mais tempo para revidar",
			fase: 3
		},
		odre: {
			nome: "Máscara de chafariz",
			efeito: "querosene reacende mais",
			fase: 4
		},
		alianca: {
			nome: "Aliança salgada",
			efeito: "você volta uma vez por luta",
			fase: 5
		},
		concha: {
			nome: "Lasca da concha",
			efeito: "a carta mostra o que falta achar em cada bairro",
			fase: 6
		},
		dente: {
			nome: "Dente de moreia",
			efeito: "golpes pelas costas ferem mais",
			fase: 0
		},
		no: {
			nome: "Nó de marujo",
			efeito: "o fôlego volta mais depressa",
			fase: 0
		},
		mudo: {
			nome: "Sino mudo",
			efeito: "tudo o que você faz soa mais baixo",
			fase: 0
		},
		vidro: {
			nome: "Vidro do mar",
			efeito: "esconderijos e páginas brilham de longe",
			fase: 0
		},
		cutelo: {
			nome: "Cutelo do Peixeiro",
			efeito: "seus golpes ferem um pouco mais",
			fase: 0
		},
		apito: {
			nome: "Apito do Contramestre",
			efeito: "os inimigos demoram mais a ver você",
			fase: 0
		},
		lencol: {
			nome: "Lençol torcido",
			efeito: "você sofre um pouco menos",
			fase: 0
		},
		mo: {
			nome: "Mó partida",
			efeito: "você se recupera mais depressa dos golpes",
			fase: 0
		},
		ramo: {
			nome: "Ramo de coral branco",
			efeito: "a lanterna alcança mais longe",
			fase: 0
		}
	};
	// src/jogo/itens.ts
	const PECAS = {
		arpao: {
			espaco: "arma",
			nome: "Arpão do faroleiro",
			efeito: "Estocada longa. Forma: corrente que puxa.",
			nota: "Feito para puxar náufragos. Ainda puxa."
		},
		gancho: {
			espaco: "arma",
			nome: "Ganchos de estiva",
			efeito: "Golpes rápidos e curtos. Forma: salto em hélice até as costas.",
			nota: "Você precisa encostar no perigo."
		},
		remo: {
			espaco: "arma",
			nome: "Remo-serra",
			efeito: "Golpe largo, acerta todos à frente. Forma: serra que corta quatro vezes.",
			nota: "Um lado rema, o outro corta."
		},
		ancora: {
			espaco: "arma",
			nome: "Âncora curta",
			efeito: "Lenta, derruba quase tudo. Forma: crava no chão e acerta em volta.",
			nota: "Quebra casco, osso e silêncio."
		},
		croque: {
			espaco: "arma",
			nome: "Croque de acendedor",
			efeito: "Alcance longo, dano baixo. Forma: ponta acesa que queima por um tempo.",
			nota: "Acendeu cada farolete desta cidade."
		},
		matraca: {
			espaco: "arma",
			nome: "Matraca de nevoeiro",
			efeito: "Baque que desequilibra. Forma: aberta, o estrondo atordoa todos à frente.",
			nota: "Avisava os barcos na neblina. Agora avisa todo o resto."
		},
		latao: {
			espaco: "lanterna",
			nome: "Lanterna de latão",
			efeito: "Luz redonda, sem surpresas.",
			nota: "Ilumina todos os lados por igual."
		},
		lente: {
			espaco: "lanterna",
			nome: "Lente de farol",
			efeito: "Facho longo à frente. Golpes ferem 8% mais.",
			nota: "Um caco da lente do farol."
		},
		cega: {
			espaco: "lanterna",
			nome: "Lanterna cega",
			efeito: "Luz menor. Inimigos só veem você mais de perto.",
			nota: "A portinhola esconde a chama."
		},
		peixe: {
			espaco: "oleo",
			nome: "Óleo de peixe",
			efeito: "Queima devagar, sem efeito extra.",
			nota: "Fedorento e barato."
		},
		salgado: {
			espaco: "oleo",
			nome: "Óleo salgado",
			efeito: "Golpes ferem 20% mais as criaturas do lodo. Não vale para chefes.",
			nota: "A chama estala em verde quando elas chegam."
		},
		ambar: {
			espaco: "oleo",
			nome: "Óleo de âmbar",
			efeito: "O revide devolve 35% mais chama.",
			nota: "Brilha mais forte quando você está ferido."
		},
		sueste: {
			espaco: "chapeu",
			nome: "Chapéu sueste",
			efeito: "Proteção normal, sem penalidade.",
			nota: "Aba longa atrás, para a água escorrer."
		},
		capuz: {
			espaco: "chapeu",
			nome: "Capuz de feltro",
			efeito: "Menos barulho, e inimigos demoram mais a notar você.",
			nota: "Costurado por alguém que viveu bastante."
		},
		elmo: {
			espaco: "chapeu",
			nome: "Elmo de escafandro",
			efeito: "Golpes tiram 15% menos. A esquiva cansa mais.",
			nota: "Dá para ouvir o próprio coração lá dentro."
		},
		oleado: {
			espaco: "casaco",
			nome: "Oleado ocre",
			efeito: "Proteção normal, esquiva normal.",
			nota: "O casaco de ofício do faroleiro."
		},
		rede: {
			espaco: "casaco",
			nome: "Colete de rede",
			efeito: "Esquiva mais longa. Golpes tiram 15% mais.",
			nota: "Não segura muita coisa além de frio."
		},
		cracas: {
			espaco: "casaco",
			nome: "Casaca de cracas",
			efeito: "Golpes tiram 20% menos, e quem fere você se corta. Esquiva curta.",
			nota: "Ninguém costurou isto. Cresceu."
		},
		couro: {
			espaco: "botas",
			nome: "Botas de couro",
			efeito: "Passo normal.",
			nota: "Gastas no calcanhar, boas no resto."
		},
		feltro: {
			espaco: "botas",
			nome: "Solas de feltro",
			efeito: "Correr faz metade do barulho.",
			nota: "Contra quem ouve melhor do que enxerga."
		},
		chumbo: {
			espaco: "botas",
			nome: "Botas de chumbo",
			efeito: "Golpes tiram 8% menos e atrapalham menos. Passo mais lento.",
			nota: "Cada passo é uma decisão."
		}
	};
	const CONSUMIVEIS = {
		sino: {
			nome: "Sino de mão",
			efeito: "Cai à frente e atrai quem caça, por alguns segundos.",
			nota: "Arremesse longe de você."
		},
		grosso: {
			nome: "Punhado de sal",
			efeito: "Atordoa quem estiver perto, à frente.",
			nota: "Arde nelas como brasa em nós."
		},
		sinal: {
			nome: "Foguete de sinal",
			efeito: "Ilumina tudo, derruba aves e tira os afogados da água.",
			nota: "Feito para pedir socorro. Ninguém vem."
		},
		atadura: {
			nome: "Atadura alcatroada",
			efeito: "Devolve na hora a chama que ainda dava para revidar, e mais um pouco.",
			nota: "Cola na pele. É para colar."
		}
	};
	const MATERIAIS = {
		ferro: {
			nome: "Ferro de naufrágio",
			melhora: "armas"
		},
		craca: {
			nome: "Craca viva",
			melhora: "casaco"
		},
		caco: {
			nome: "Caco de lente",
			melhora: "lanterna"
		},
		corda: {
			nome: "Corda de cânhamo",
			melhora: "cinto"
		}
	};
	const OFICINA = {
		armas: {
			nome: "Afiar as armas",
			efeito: "8% mais dano por nível",
			gasta: "ferro"
		},
		casaco: {
			nome: "Reforçar o casaco",
			efeito: "4% menos dano por nível",
			gasta: "craca"
		},
		lanterna: {
			nome: "Polir a lanterna",
			efeito: "mais luz e mais tempo de revide",
			gasta: "caco"
		},
		cinto: {
			nome: "Alongar o cinto",
			efeito: "um frasco a mais por nível",
			gasta: "corda"
		}
	};
	// mock/corte.ts
	const nome = (id) => {
		const p = PECAS[id] ?? CONSUMIVEIS[id];
		if (p) return [p.nome, p.efeito];
		const a = AMULETOS[id];
		if (a) return [a.nome, a.efeito[0].toUpperCase() + a.efeito.slice(1) + "."];
		const m = MATERIAIS[id];
		return [m.nome, `Melhora ${m.melhora === "cinto" ? "o cinto" : m.melhora === "armas" ? "as armas" : m.melhora === "casaco" ? "o casaco" : "a lanterna"} na oficina.`];
	};
	const GRUPOS = [
		[
			"Armas: 6 para 4",
			[
				"arpao",
				"gancho",
				"ancora",
				"matraca"
			],
			[["remo", "Faz quase o mesmo que a âncora."], ["croque", "Faz quase o mesmo que o arpão."]]
		],
		[
			"Equipamento: 15 para 10, sem a vaga de chapéu",
			[
				"latao",
				"cega",
				"lente",
				"peixe",
				"ambar",
				"oleado",
				"cracas",
				"couro",
				"feltro",
				"chumbo"
			],
			[
				["sueste", "A vaga de chapéu sai inteira."],
				["capuz", "Repete as solas de feltro e a lanterna cega."],
				["elmo", "A vaga de chapéu sai inteira."],
				["salgado", "Não vale contra chefes."],
				["rede", "Troca ruim: ninguém usa."]
			]
		],
		[
			"Consumíveis: 4 para 3",
			[
				"grosso",
				"atadura",
				"sino"
			],
			[["sinal", "Só serve contra aves e afogados."]]
		],
		[
			"Materiais: 4 para 3",
			[
				"ferro",
				"craca",
				"corda"
			],
			[["caco", "Polir a lanterna quase não se nota."]]
		],
		[
			"Amuletos: 14 para 7",
			[
				"badalo",
				"lanterna",
				"odre",
				"alianca",
				"dente",
				"cutelo",
				"lencol"
			],
			[
				["no", "Efeito pequeno demais."],
				["mudo", "Efeito pequeno demais."],
				["vidro", "Só conveniência."],
				["apito", "Efeito pequeno demais."],
				["mo", "Efeito pequeno demais."],
				["ramo", "Efeito pequeno demais."],
				["concha", "Só conveniência."]
			]
		]
	];
	const cartao = (id, nota) => {
		const [n, e] = nome(id), d = document.createElement("figure");
		d.className = nota ? "sai" : "fica";
		const c = tela(id), g = document.createElement("canvas");
		g.width = 22;
		g.height = 22;
		g.getContext("2d").drawImage(c, 0, 0);
		d.append(g);
		const t = document.createElement("figcaption");
		t.innerHTML = `<b>${n}</b><span>${nota ?? e}</span>`;
		d.append(t);
		return d;
	};
	const raiz = document.getElementById("grupos");
	for (const [titulo, fica, sai] of GRUPOS) {
		const s = document.createElement("section");
		s.innerHTML = `<h2>${titulo}</h2><h3>Fica</h3><div class="grade f"></div><h3>Sai</h3><div class="grade s"></div>`;
		s.querySelector(".f").append(...fica.map((i) => cartao(i)));
		s.querySelector(".s").append(...sai.map(([i, n]) => cartao(i, n)));
		raiz.append(s);
	}
	const of = document.getElementById("oficina");
	for (const k of [
		"armas",
		"casaco",
		"cinto"
	]) {
		const li = document.createElement("li");
		li.innerHTML = `<b>${OFICINA[k].nome}</b>: ${OFICINA[k].efeito}`;
		of.append(li);
	}
})();
