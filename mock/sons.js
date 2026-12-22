(function() {
	// src/musica.ts
	const FRIGIO = [
		0,
		1,
		3,
		5,
		7,
		8,
		10
	];
	const HARM = [
		0,
		2,
		3,
		5,
		7,
		8,
		11
	];
	const FRIGDOM = [
		0,
		1,
		4,
		5,
		7,
		8,
		10
	];
	const LOCRIO = [
		0,
		1,
		3,
		5,
		6,
		8,
		10
	];
	/** O tema do jogo: volta na abertura e na rua, sempre no modo frígio, que soa como lamento. */
	const TEMA = "4 _ _ 3 _ _ 1 _ _ _ _ _ 0 _ _ 1 _ _ 3 _ _ _ _ _ 4 _ _ 5 _ _ 4 _ _ 1 _ _ 0 _ _ _ _ _ _ _ _ . . .";
	const DRONE = "0 _ _ _ _ _ _ _ _ _ _ _ _ _ _ _";
	const FAIXAS = {
		0: {
			nome: "Abertura: o farol",
			raiz: 38,
			modo: FRIGIO,
			passo: .3,
			compasso: 16,
			acordes: [
				0,
				1,
				0,
				4
			],
			eco: .8,
			camadas: [
				{
					inst: "drone",
					vol: .06,
					notas: DRONE,
					acorde: true
				},
				{
					inst: "piano",
					vol: .08,
					notas: TEMA,
					oitava: 2
				},
				{
					inst: "agudo",
					vol: .025,
					notas: ". . . . . . . . 11 _ _ _ _ _ _ _ . . . . . . . . . . . . . . . .",
					oitava: 2
				},
				{
					inst: "sinoGrave",
					vol: .06,
					ritmo: "x . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . ."
				},
				{
					inst: "sussurro",
					vol: .05,
					ritmo: ". . . . . . . . . . . . x . . . . . . . . . . . . . . . . x . ."
				}
			]
		},
		1: {
			nome: "Rua do porto",
			raiz: 40,
			modo: FRIGIO,
			passo: .26,
			compasso: 16,
			acordes: [
				0,
				0,
				1,
				0
			],
			eco: .6,
			camadas: [
				{
					inst: "drone",
					vol: .05,
					notas: DRONE,
					acorde: true
				},
				{
					inst: "piano",
					vol: .06,
					notas: TEMA,
					oitava: 1
				},
				{
					inst: "rangido",
					vol: .05,
					ritmo: ". . . . . . x . . . . . . . . . . . . . . . . . . . . . . . . ."
				},
				{
					inst: "sussurro",
					vol: .04,
					ritmo: ". . . . . . . . . . . . . . . . . . . . x . . . . . . . . . . ."
				},
				{
					inst: "baixo",
					vol: .08,
					notas: "0 _ _ _ . . . . . . . . . . . .",
					acorde: true,
					oitava: -1
				},
				{
					inst: "tremolo",
					vol: .05,
					nivel: 1,
					notas: "0 _ _ _ _ _ _ _ 1 _ _ _ _ _ _ _",
					oitava: 0
				},
				{
					inst: "agudo",
					vol: .03,
					nivel: 1,
					notas: "4 _ _ _ _ _ _ _ . . . . . . . .",
					oitava: 2
				},
				{
					inst: "taiko",
					vol: .3,
					nivel: 1,
					ritmo: "X . . . . . . . X . . x . . . ."
				}
			],
			tensa: { passo: .2 }
		},
		7: {
			nome: "Doca seca",
			raiz: 40,
			modo: FRIGIO,
			passo: .22,
			compasso: 16,
			acordes: [
				0,
				0,
				1,
				0,
				0,
				4,
				1,
				0
			],
			eco: .6,
			camadas: [
				{
					inst: "drone",
					vol: .06,
					notas: DRONE,
					acorde: true
				},
				{
					inst: "rangido",
					vol: .06,
					ritmo: "x . . . . . . . . . . . x . . . . . . . . . . . . . . . . . . ."
				},
				{
					inst: "cordas",
					vol: .05,
					notas: "0 _ _ _ 1 _ _ _ 0 _ _ _ . . . . 3 _ _ 1 _ _ 0 _ _ _ _ _ . . . . . . . .",
					oitava: 0
				},
				{
					inst: "sinoGrave",
					vol: .05,
					ritmo: ". . . . . . . . . . . . . . . . . . . . . . . . x . . . . . . ."
				},
				{
					inst: "taiko",
					vol: .32,
					nivel: 1,
					ritmo: "X . . . . . . . X . . x . . . ."
				},
				{
					inst: "tremolo",
					vol: .05,
					nivel: 1,
					notas: "0 _ _ _ _ _ _ _ 1 _ _ _ _ _ _ _",
					acorde: true
				},
				{
					inst: "agudo",
					vol: .03,
					nivel: 1,
					notas: ". . . . . . . . 8 _ _ _ _ _ _ _",
					oitava: 1
				}
			],
			tensa: { passo: .17 }
		},
		8: {
			nome: "Aqueduto",
			raiz: 43,
			modo: HARM,
			passo: .24,
			compasso: 16,
			acordes: [
				0,
				5,
				0,
				4
			],
			eco: .85,
			camadas: [
				{
					inst: "caixinha",
					vol: .05,
					notas: "4 . . 3 . . 2 . . 1 . . 0 . . . 6 . . 5 . . 4 . . . . . . . . .",
					oitava: 2
				},
				{
					inst: "drone",
					vol: .05,
					notas: DRONE,
					acorde: true
				},
				{
					inst: "gota",
					vol: .06,
					ritmo: ". . . x . . . . . . x . . . . . . x . . . . . . . . . . . x . ."
				},
				{
					inst: "sussurro",
					vol: .04,
					ritmo: ". . . . . . . . . . . . . . . . . . . . . . . . . . x . . . . ."
				},
				{
					inst: "cordas",
					vol: .05,
					nivel: 1,
					notas: "0 . 0 . 1 . 0 . 0 . 0 . 4 . 1 .",
					acorde: true,
					oitava: -1
				},
				{
					inst: "bumbo",
					vol: .28,
					nivel: 1,
					ritmo: "X . . X . . . . . . . . . . . ."
				}
			],
			tensa: {
				modo: LOCRIO,
				passo: .19
			}
		},
		9: {
			nome: "Estrada do sal",
			raiz: 40,
			modo: FRIGDOM,
			passo: .24,
			compasso: 16,
			acordes: [
				0,
				0,
				1,
				0,
				6,
				1,
				0,
				0
			],
			eco: .7,
			camadas: [
				{
					inst: "drone",
					vol: .05,
					notas: DRONE,
					acorde: true
				},
				{
					inst: "coroU",
					vol: .05,
					notas: "0 _ _ _ _ _ _ _ 1 _ _ _ _ _ _ _ 0 _ _ _ _ _ _ _ 6 _ _ _ 5 _ _ _",
					oitava: 0
				},
				{
					inst: "alaude",
					vol: .06,
					notas: "0 . . 1 . . . . 2 . 1 . . . . . . . . . . . . . 4 . 3 . 1 . . .",
					oitava: 1
				},
				{
					inst: "sussurro",
					vol: .05,
					ritmo: ". . . . . . . . x . . . . . . . . . . . . . . . . . . . . . . ."
				},
				{
					inst: "grito",
					vol: .03,
					ritmo: ". . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . x . . . . . ."
				},
				{
					inst: "madeira",
					vol: .08,
					nivel: 1,
					ritmo: "X . . x . . . . X . . . . x . ."
				},
				{
					inst: "taiko",
					vol: .3,
					nivel: 1,
					ritmo: "X . . . . . . . X . . . . . . ."
				}
			],
			tensa: { passo: .19 }
		},
		10: {
			nome: "Fundo do mar",
			raiz: 40,
			modo: LOCRIO,
			passo: .3,
			compasso: 16,
			acordes: [
				0,
				0,
				4,
				1
			],
			eco: .9,
			camadas: [
				{
					inst: "drone",
					vol: .07,
					notas: DRONE,
					acorde: true
				},
				{
					inst: "rumor",
					vol: .08,
					ritmo: "x . . . . . . . . . . . . . . ."
				},
				{
					inst: "baleia",
					vol: .05,
					ritmo: ". . . . . . . . . . . . . . . . . . . . . . x . . . . . . . . ."
				},
				{
					inst: "sinoGrave",
					vol: .05,
					ritmo: ". . . . . . . . x . . . . . . . . . . . . . . . . . . . . . . ."
				},
				{
					inst: "agudo",
					vol: .025,
					notas: ". . . . 4 _ _ _ _ _ _ _ . . . . . . . . . . . . . . . . . . . .",
					oitava: 2
				},
				{
					inst: "bumbo",
					vol: .25,
					nivel: 1,
					ritmo: "X . . x . . . . . . . . . . . ."
				},
				{
					inst: "tremolo",
					vol: .05,
					nivel: 1,
					notas: "0 _ _ _ _ _ _ _ 1 _ _ _ _ _ _ _",
					oitava: 0
				}
			],
			tensa: { passo: .24 }
		},
		2: {
			nome: "A Sineira",
			raiz: 40,
			modo: FRIGIO,
			passo: .18,
			compasso: 16,
			acordes: [
				0,
				1,
				0,
				4
			],
			eco: .85,
			camadas: [
				{
					inst: "orgao",
					vol: .045,
					ate: 0,
					notas: DRONE,
					acorde: true,
					triade: true,
					oitava: -1
				},
				{
					inst: "orgaoSujo",
					vol: .04,
					nivel: 1,
					notas: DRONE,
					acorde: true,
					triade: true,
					oitava: -1
				},
				{
					inst: "drone",
					vol: .04,
					notas: DRONE,
					acorde: true
				},
				{
					inst: "sinoGrave",
					vol: .07,
					ritmo: "x . . . . . . . . . . . . . . . x . . . . . . . . . . . . . . ."
				},
				{
					inst: "coro",
					vol: .045,
					notas: "0 _ _ _ _ _ _ _ 1 _ _ _ 0 _ _ _ 4 _ _ _ _ _ _ _ 3 _ _ _ 1 _ _ _",
					oitava: 0
				},
				{
					inst: "taiko",
					vol: .3,
					ritmo: "X . . . . . . . x . . . . . . ."
				},
				{
					inst: "agudo",
					vol: .03,
					nivel: 1,
					notas: "8 _ _ _ _ _ _ _ 7 _ _ _ _ _ _ _",
					oitava: 2
				},
				{
					inst: "caixa",
					vol: .07,
					nivel: 1,
					ritmo: ". . . . x . . . . . . x . . x ."
				},
				{
					inst: "bumbo",
					vol: .25,
					nivel: 1,
					ritmo: "X . . X . . . . X . . X . . . ."
				},
				{
					inst: "grito",
					vol: .03,
					nivel: 1,
					ritmo: ". . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . x ."
				}
			],
			tensa: {
				modo: LOCRIO,
				passo: .15
			}
		},
		3: {
			nome: "O Naufragador",
			raiz: 40,
			modo: HARM,
			passo: .17,
			compasso: 16,
			acordes: [
				0,
				0,
				5,
				4
			],
			eco: .7,
			camadas: [
				{
					inst: "coroO",
					vol: .055,
					notas: "0 _ _ _ _ _ 1 _ 0 _ _ _ _ _ _ _ 4 _ _ _ 3 _ 1 _ 0 _ _ _ _ _ _ _",
					oitava: 0
				},
				{
					inst: "drone",
					vol: .05,
					notas: DRONE,
					acorde: true
				},
				{
					inst: "rangido",
					vol: .06,
					ritmo: ". . . . . . . . x . . . . . . . . . . . . . . . . . . . x . . ."
				},
				{
					inst: "baixo",
					vol: .09,
					notas: "0 _ . . . . 0 _ . . . . 1 _ 0 _",
					acorde: true,
					oitava: -1
				},
				{
					inst: "taiko",
					vol: .32,
					ritmo: "X . . . . . X . . . . . . . . ."
				},
				{
					inst: "metal",
					vol: .045,
					nivel: 1,
					notas: "0 _ _ . 0 _ . . 1 _ _ _ 0 _ . . 4 _ _ . 4 _ . . 5 _ _ _ 4 _ . .",
					oitava: 0
				},
				{
					inst: "tremolo",
					vol: .05,
					nivel: 1,
					notas: DRONE,
					acorde: true,
					triade: true
				},
				{
					inst: "caixa",
					vol: .07,
					nivel: 1,
					ritmo: ". . x . . . x . . . x . x . x ."
				}
			],
			tensa: { passo: .14 }
		},
		4: {
			nome: "O Aguadeiro",
			raiz: 41,
			modo: FRIGDOM,
			passo: .19,
			compasso: 7,
			acordes: [
				0,
				0,
				1,
				0,
				6,
				1
			],
			eco: .8,
			camadas: [
				{
					inst: "metal",
					vol: .05,
					notas: "0 _ 0 1 _ 0 .",
					acorde: true,
					oitava: -1
				},
				{
					inst: "drone",
					vol: .05,
					notas: "0 _ _ _ _ _ _",
					acorde: true
				},
				{
					inst: "gota",
					vol: .06,
					ritmo: ". x . . . . . . . . x . . ."
				},
				{
					inst: "bumbo",
					vol: .3,
					ritmo: "X . . X . x ."
				},
				{
					inst: "coroU",
					vol: .045,
					notas: "1 _ _ _ _ _ _ 0 _ _ _ _ _ _ 1 _ _ _ _ _ _ 4 _ _ _ _ _ _",
					oitava: 0
				},
				{
					inst: "cordas",
					vol: .045,
					nivel: 1,
					notas: "0 0 1 0 0 4 1",
					acorde: true,
					oitava: 1
				},
				{
					inst: "caixa",
					vol: .07,
					nivel: 1,
					ritmo: ". . x . x . x"
				},
				{
					inst: "sussurro",
					vol: .05,
					nivel: 1,
					ritmo: "x . . . . . . . . . . . . ."
				}
			],
			tensa: { passo: .155 }
		},
		5: {
			nome: "A Viúva do Sal",
			raiz: 40,
			modo: HARM,
			passo: .24,
			compasso: 16,
			acordes: [
				0,
				5,
				3,
				4
			],
			eco: .8,
			camadas: [
				{
					inst: "voz",
					vol: .065,
					notas: "4 _ _ _ 5 _ 4 _ 3 _ _ _ 1 _ _ _ 2 _ 1 _ 0 _ _ _ _ _ _ _ . . . . 7 _ _ _ 6 _ 5 _ 4 _ _ _ 1 _ _ _ 0 _ _ _ _ _ _ _ _ _ _ _ . . . .",
					oitava: 1
				},
				{
					inst: "caixinha",
					vol: .04,
					notas: "0 . . 2 . . 4 . . 2 . . 0 . . .",
					acorde: true,
					oitava: 2
				},
				{
					inst: "drone",
					vol: .045,
					notas: DRONE,
					acorde: true
				},
				{
					inst: "cordas",
					vol: .04,
					notas: DRONE,
					acorde: true,
					triade: true,
					oitava: -1
				},
				{
					inst: "madeira",
					vol: .08,
					nivel: 1,
					ritmo: "X . . x . . x . X . . x . . . ."
				},
				{
					inst: "taiko",
					vol: .28,
					nivel: 1,
					ritmo: "X . . . . . . . . . X . . . . ."
				},
				{
					inst: "agudo",
					vol: .03,
					nivel: 1,
					notas: "11 _ _ _ _ _ _ _ . . . . . . . .",
					oitava: 1
				},
				{
					inst: "grito",
					vol: .03,
					nivel: 1,
					ritmo: ". . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . x . . . . ."
				}
			],
			tensa: {
				modo: FRIGIO,
				passo: .2
			}
		},
		6: {
			nome: "Cthulhu",
			raiz: 40,
			modo: LOCRIO,
			passo: .16,
			compasso: 16,
			acordes: [
				0,
				0,
				1,
				0,
				4,
				4,
				1,
				0
			],
			eco: .85,
			camadas: [
				{
					inst: "drone",
					vol: .07,
					notas: DRONE,
					acorde: true
				},
				{
					inst: "rumor",
					vol: .08,
					ritmo: "x . . . . . . . . . . . . . . ."
				},
				{
					inst: "coroU",
					vol: .06,
					notas: "0 _ _ _ _ _ _ _ 0 _ _ _ 1 _ _ _ 0 _ _ _ _ _ _ _ 4 _ _ _ 3 _ _ _",
					oitava: -1
				},
				{
					inst: "taiko",
					vol: .34,
					ritmo: "X . . . . . . . X . . . . . x ."
				},
				{
					inst: "baixo",
					vol: .09,
					notas: "0 _ _ 0 _ _ 0 _ 0 _ _ 0 _ _ 1 _",
					acorde: true,
					oitava: -1
				},
				{
					inst: "tremolo",
					vol: .05,
					nivel: 1,
					notas: DRONE,
					acorde: true,
					triade: true
				},
				{
					inst: "metal",
					vol: .045,
					nivel: 1,
					notas: "0 _ _ . 0 _ _ . 1 _ _ _ 0 _ . .",
					acorde: true
				},
				{
					inst: "bumbo",
					vol: .28,
					nivel: 1,
					ritmo: "X . . . X . . . X . . . X . X ."
				},
				{
					inst: "coro",
					vol: .05,
					nivel: 2,
					notas: "7 _ _ _ 8 _ _ _ 7 _ _ _ 4 _ _ _ 5 _ _ _ 4 _ _ _ 1 _ _ _ _ _ _ _",
					oitava: 0
				},
				{
					inst: "caixa",
					vol: .08,
					nivel: 2,
					ritmo: "x . x x . x x . x . x x . x x x"
				},
				{
					inst: "agudo",
					vol: .03,
					nivel: 2,
					notas: "11 _ _ _ _ _ _ _ 12 _ _ _ _ _ _ _",
					oitava: 2
				},
				{
					inst: "grito",
					vol: .03,
					nivel: 2,
					ritmo: ". . . . . . . . . . . . . . . . . . . . . . . . x . . . . . . ."
				}
			],
			tensa: { passo: .135 }
		}
	};
	const hz = (m) => 440 * 2 ** ((m - 69) / 12);
	const fichas = (s) => s.trim().split(/\s+/);
	var Musica = class {
		ac;
		saida;
		eco;
		ruido;
		faixa = null;
		id = -99;
		passo = 0;
		proxima = 0;
		bus = null;
		tensao = 0;
		sujo;
		constructor(ac, saida, eco, ruido) {
			this.ac = ac;
			this.saida = saida;
			this.eco = eco;
			this.ruido = ruido;
			this.sujo = ac.createWaveShaper();
			const c = /* @__PURE__ */ new Float32Array(1024);
			for (let i = 0; i < 1024; i++) {
				const x = i / 512 - 1;
				c[i] = Math.tanh(x * 4);
			}
			this.sujo.curve = c;
		}
		/** Chamada a cada quadro. id: faixa; tensao: 0 calma, 1 tensa, 2 desespero, -1 só o fundo. */
		toca(id, tensao) {
			const t = this.ac.currentTime;
			if (id !== this.id) {
				this.troca(id);
				this.proxima = t + .08;
			}
			this.tensao = tensao;
			const f = this.faixa;
			if (!f) return;
			const T = tensao >= 1 && f.tensa ? {
				...f,
				...f.tensa
			} : f;
			while (this.proxima < t + .2) {
				this.tique(T, this.passo, this.proxima);
				this.passo++;
				this.proxima += T.passo;
			}
		}
		/** Agenda já os próximos segundos (para gravar sem tocar). */
		adianta(id, tensao, segundos) {
			if (id !== this.id) {
				this.troca(id);
				this.proxima = this.ac.currentTime + .05;
			}
			this.tensao = tensao;
			const f = this.faixa, T = tensao >= 1 && f.tensa ? {
				...f,
				...f.tensa
			} : f;
			while (this.proxima < segundos) {
				this.tique(T, this.passo, this.proxima);
				this.passo++;
				this.proxima += T.passo;
			}
		}
		/** Esmaece a faixa atual. */
		cala() {
			this.troca(-99);
		}
		troca(id) {
			const ac = this.ac, t = ac.currentTime;
			if (this.bus) {
				const b = this.bus;
				b.gain.cancelScheduledValues(t);
				b.gain.setValueAtTime(b.gain.value, t);
				b.gain.linearRampToValueAtTime(0, t + 1.4);
				setTimeout(() => b.disconnect(), 1800);
			}
			this.id = id;
			this.faixa = FAIXAS[id] ?? null;
			this.passo = 0;
			this.bus = null;
			if (!this.faixa) return;
			const b = ac.createGain();
			b.gain.setValueAtTime(0, t);
			b.gain.linearRampToValueAtTime(1, t + 1.2);
			b.connect(this.saida);
			const e = ac.createGain();
			e.gain.value = this.faixa.eco;
			b.connect(e).connect(this.eco);
			this.bus = b;
		}
		tique(f, n, w) {
			const acorde = f.acordes[Math.floor(n / f.compasso) % f.acordes.length], nota = (g, o) => {
				const L = f.modo.length, oi = Math.floor(g / L);
				return f.raiz + o * 12 + oi * 12 + f.modo[(g % L + L) % L];
			};
			for (const c of f.camadas) {
				if ((c.nivel ?? 0) > this.tensao || c.ate !== void 0 && this.tensao > c.ate) continue;
				if (c.ritmo) {
					const r = fichas(c.ritmo), x = r[n % r.length];
					if (x === "x" || x === "X") this.bate(c.inst, w, c.vol * (x === "X" ? 1.3 : .85));
					continue;
				}
				const p = fichas(c.notas), i = n % p.length, x = p[i];
				if (x === "." || x === "_") continue;
				let d = 1;
				while (p[(i + d) % p.length] === "_" && d < p.length) d++;
				const g = Number(x) + (c.acorde ? acorde : 0), o = c.oitava ?? 0, dura = d * f.passo;
				for (const k of c.triade ? [
					0,
					2,
					4
				] : [0]) this.som(c.inst, hz(nota(g + k, o)), w, dura, c.vol * (c.triade ? .6 : 1));
			}
		}
		env(w, at, dura, vol, sol = .3) {
			const g = this.ac.createGain();
			g.gain.setValueAtTime(1e-4, w);
			g.gain.linearRampToValueAtTime(vol, w + at);
			g.gain.setValueAtTime(vol, w + Math.max(at, dura - sol));
			g.gain.exponentialRampToValueAtTime(1e-4, w + dura + sol);
			g.connect(this.bus);
			return g;
		}
		osc(tipo, freq, w, fim, destino, cents = 0) {
			const o = this.ac.createOscillator();
			o.type = tipo;
			o.frequency.value = freq;
			o.detune.value = cents;
			o.connect(destino);
			o.start(w);
			o.stop(fim + .05);
			return o;
		}
		filtro(tipo, freq, q, destino) {
			const f = this.ac.createBiquadFilter();
			f.type = tipo;
			f.frequency.value = freq;
			f.Q.value = q;
			f.connect(destino);
			return f;
		}
		vibrato(o, w, fim, taxa, prof) {
			const l = this.ac.createOscillator(), g = this.ac.createGain();
			l.frequency.value = taxa;
			g.gain.value = prof;
			l.connect(g).connect(o.frequency);
			l.start(w);
			l.stop(fim + .05);
		}
		som(inst, f, w, d, v) {
			if (!this.bus) return;
			const fim = w + d + .6;
			switch (inst) {
				case "drone": {
					const g = this.env(w, Math.min(2, d * .5), d, v, 1.5), lp = this.filtro("lowpass", 380, 3, g), l = this.ac.createOscillator(), lg = this.ac.createGain();
					l.frequency.value = .13;
					lg.gain.value = 220;
					l.connect(lg).connect(lp.frequency);
					l.start(w);
					l.stop(fim + 1.5);
					for (const [k, c] of [
						[1, -7],
						[1, 7],
						[2 ** (1 / 12), 0],
						[.5, 0]
					]) this.osc("sawtooth", f * k, w, fim + 1.5, lp, c);
					break;
				}
				case "agudo": {
					const g = this.env(w, Math.min(1.5, d * .5), d, v, 1), o = this.osc("sine", f, w, fim + 1, g);
					o.detune.setValueAtTime(0, w);
					o.detune.linearRampToValueAtTime(-80, w + d + 1);
					this.vibrato(o, w, fim + 1, 6.5, f * .008);
					const h = this.ac.createGain();
					h.gain.value = .3;
					h.connect(g);
					this.osc("sine", f * 1.5, w, fim + 1, h, 16).detune.linearRampToValueAtTime(-60, w + d + 1);
					break;
				}
				case "piano": {
					const dur = 2.4, g = this.ac.createGain();
					g.gain.setValueAtTime(v, w);
					g.gain.exponentialRampToValueAtTime(1e-4, w + dur);
					g.connect(this.bus);
					const lp = this.filtro("lowpass", 1800, .5, g);
					lp.frequency.setValueAtTime(2200, w);
					lp.frequency.exponentialRampToValueAtTime(500, w + 1);
					const tort = (Math.random() - .5) * 30;
					for (const c of [-14 + tort, 14 + tort]) this.osc("triangle", f, w, w + dur, lp, c);
					const h = this.ac.createGain();
					h.gain.value = .15;
					h.connect(lp);
					this.osc("sine", f * 3.01, w, w + dur * .4, h);
					break;
				}
				case "pad": {
					const g = this.env(w, Math.min(1.2, d * .4), d, v, .9), lp = this.filtro("lowpass", 700, .6, g);
					for (const c of [
						-8,
						0,
						8
					]) this.osc("sawtooth", f, w, fim + .5, lp, c);
					this.osc("sine", f / 2, w, fim + .5, g);
					break;
				}
				case "coro":
				case "coroO":
				case "coroU": {
					const [a, b] = inst === "coro" ? [800, 1150] : inst === "coroO" ? [450, 800] : [325, 700], g = this.env(w, Math.min(.5, d * .3), d, v * 1.6, .5);
					const f1 = this.filtro("bandpass", a, 6, g), f2 = this.filtro("bandpass", b, 7, g), m = this.ac.createGain();
					m.connect(f1);
					m.connect(f2);
					for (const c of [
						-14,
						-5,
						5,
						14
					]) {
						const o = this.osc("sawtooth", f, w, fim, m, c);
						this.vibrato(o, w, fim, 4.6 + c * .03, f * .006);
					}
					break;
				}
				case "orgao":
				case "orgaoSujo": {
					const g = this.env(w, .05, d, v, .25);
					let alvo = g;
					if (inst === "orgaoSujo") {
						const s = this.ac.createWaveShaper();
						s.curve = this.sujo.curve;
						const lp = this.filtro("lowpass", 1800, .7, g);
						s.connect(lp);
						alvo = s;
					}
					for (const [k, a] of [
						[.5, .5],
						[1, 1],
						[2, .5],
						[3, .25],
						[4, .2]
					]) {
						const gg = this.ac.createGain();
						gg.gain.value = a;
						gg.connect(alvo);
						this.osc(k === 3 ? "triangle" : "sine", f * k, w, fim, gg);
					}
					break;
				}
				case "sino":
					for (const [k, a, dur] of [
						[
							.5,
							.5,
							4
						],
						[
							1,
							1,
							3.5
						],
						[
							1.19,
							.4,
							2
						],
						[
							1.5,
							.35,
							2.4
						],
						[
							2,
							.5,
							2.2
						],
						[
							2.76,
							.25,
							1.4
						],
						[
							4.07,
							.15,
							.8
						]
					]) {
						const g = this.ac.createGain();
						g.gain.setValueAtTime(v * a, w);
						g.gain.exponentialRampToValueAtTime(1e-4, w + dur);
						g.connect(this.bus);
						this.osc("sine", f * k, w, w + dur, g);
					}
					break;
				case "harpa":
				case "caixinha": {
					const dur = inst === "harpa" ? 1.6 : .9, g = this.ac.createGain();
					g.gain.setValueAtTime(v, w);
					g.gain.exponentialRampToValueAtTime(1e-4, w + dur);
					g.connect(this.bus);
					this.osc(inst === "harpa" ? "triangle" : "sine", f, w, w + dur, g, inst === "caixinha" ? (Math.random() - .5) * 50 : 0);
					const h = this.ac.createGain();
					h.gain.value = .3;
					h.connect(g);
					this.osc("sine", f * (inst === "harpa" ? 2 : 4), w, w + dur, h);
					break;
				}
				case "cordas":
				case "tremolo": {
					const g = this.env(w, inst === "cordas" ? Math.min(.12, d * .3) : .2, d, v, .3), lp = this.filtro("lowpass", 1600, .5, g);
					let alvo = lp;
					if (inst === "tremolo") {
						const t = this.ac.createGain();
						t.gain.value = .5;
						t.connect(lp);
						const l = this.ac.createOscillator(), lg = this.ac.createGain();
						l.frequency.value = 11;
						lg.gain.value = .5;
						l.connect(lg).connect(t.gain);
						l.start(w);
						l.stop(fim);
						alvo = t;
					}
					for (const c of [-6, 6]) {
						const o = this.osc("sawtooth", f, w, fim, alvo, c);
						this.vibrato(o, w, fim, 5, f * .004);
					}
					break;
				}
				case "metal": {
					const g = this.env(w, .04, d, v, .2), lp = this.filtro("lowpass", 300, 2, g);
					lp.frequency.setValueAtTime(300, w);
					lp.frequency.linearRampToValueAtTime(1800, w + .08);
					lp.frequency.exponentialRampToValueAtTime(600, w + d);
					for (const c of [-5, 5]) this.osc("sawtooth", f, w, fim, lp, c);
					break;
				}
				case "baixo": {
					const g = this.env(w, .02, d, v, .2);
					this.osc("sine", f, w, fim, g);
					const t = this.ac.createGain();
					t.gain.value = .3;
					t.connect(g);
					this.osc("triangle", f * 2, w, fim, t);
					break;
				}
				case "voz": {
					const g = this.env(w, .12, d, v, .4), lp = this.filtro("lowpass", 2400, .5, g), o = this.osc("sine", f, w, fim, lp);
					this.vibrato(o, w + .15, fim, 5.5, f * .012);
					const h = this.ac.createGain();
					h.gain.value = .25;
					h.connect(lp);
					this.osc("triangle", f, w, fim, h);
					break;
				}
				case "alaude": {
					const g = this.ac.createGain();
					g.gain.setValueAtTime(v, w);
					g.gain.exponentialRampToValueAtTime(1e-4, w + .9);
					g.connect(this.bus);
					const lp = this.filtro("lowpass", 3e3, 3, g);
					lp.frequency.setValueAtTime(3e3, w);
					lp.frequency.exponentialRampToValueAtTime(400, w + .4);
					this.osc("sawtooth", f, w, w + .9, lp);
					break;
				}
				case "sanfona": {
					const g = this.env(w, .05, d, v, .15), lp = this.filtro("lowpass", 1400, 1, g);
					for (const c of [-9, 9]) {
						const o = this.osc("square", f, w, fim, lp, c);
						this.vibrato(o, w, fim, 6, f * .005);
					}
					break;
				}
				default: this.bate(inst, w, v);
			}
		}
		/** Percussão e ruídos. */
		bate(inst, w, v) {
			const ac = this.ac, alvo = this.bus;
			if (!alvo) return;
			const env = (dur, vol = v) => {
				const g = ac.createGain();
				g.gain.setValueAtTime(vol, w);
				g.gain.exponentialRampToValueAtTime(1e-4, w + dur);
				g.connect(alvo);
				return g;
			};
			const ruido = (dur, destino) => {
				const s = ac.createBufferSource();
				s.buffer = this.ruido;
				s.loop = true;
				s.connect(destino);
				s.start(w, Math.random());
				s.stop(w + dur);
			};
			const queda = (tipo, a, b, dur, destino) => {
				const o = ac.createOscillator();
				o.type = tipo;
				o.frequency.setValueAtTime(a, w);
				o.frequency.exponentialRampToValueAtTime(b, w + dur);
				o.connect(destino);
				o.start(w);
				o.stop(w + dur);
			};
			switch (inst) {
				case "sinoGrave": {
					const t = 2 ** ((this.faixa?.raiz ?? 40) / 12 - 5.75) * 440;
					for (const [k, a, dur] of [
						[
							1,
							1,
							6
						],
						[
							2,
							.4,
							4
						],
						[
							2.38,
							.35,
							3.5
						],
						[
							2.83,
							.3,
							3
						],
						[
							4.2,
							.15,
							1.5
						]
					]) queda("sine", t * k, t * k * .997, dur, env(dur, v * a));
					break;
				}
				case "sussurro": {
					const g = ac.createGain();
					g.gain.setValueAtTime(1e-4, w);
					g.gain.linearRampToValueAtTime(v, w + .9);
					g.gain.exponentialRampToValueAtTime(1e-4, w + 2.6);
					g.connect(alvo);
					const p = ac.createStereoPanner();
					p.pan.value = Math.random() * 1.6 - .8;
					p.connect(g);
					for (const [a, b] of [[700, 1200], [1800, 2600]]) {
						const bp = this.filtro("bandpass", a, 9, p);
						bp.frequency.setValueAtTime(a, w);
						bp.frequency.linearRampToValueAtTime(b * (.7 + Math.random() * .5), w + 1.2);
						bp.frequency.linearRampToValueAtTime(a * .8, w + 2.6);
						ruido(2.6, bp);
					}
					break;
				}
				case "rangido": {
					const g = env(.9), bp = this.filtro("bandpass", 700, 6, g), o = ac.createOscillator();
					o.type = "sawtooth";
					o.frequency.setValueAtTime(28, w);
					o.frequency.linearRampToValueAtTime(52, w + .45);
					o.frequency.linearRampToValueAtTime(22, w + .9);
					o.connect(bp);
					o.start(w);
					o.stop(w + .9);
					break;
				}
				case "grito": {
					const g = ac.createGain();
					g.gain.setValueAtTime(1e-4, w);
					g.gain.linearRampToValueAtTime(v, w + .6);
					g.gain.exponentialRampToValueAtTime(1e-4, w + 2.4);
					g.connect(alvo);
					const lp = this.filtro("lowpass", 2400, 1, g), o = ac.createOscillator();
					o.type = "sawtooth";
					o.frequency.setValueAtTime(520, w);
					o.frequency.linearRampToValueAtTime(880, w + .7);
					o.frequency.exponentialRampToValueAtTime(300, w + 2.4);
					this.vibrato(o, w, w + 2.4, 7, 14);
					const bp = this.filtro("bandpass", 1100, 4, lp);
					o.connect(bp);
					o.start(w);
					o.stop(w + 2.4);
					break;
				}
				case "rumor": {
					const g = ac.createGain();
					g.gain.setValueAtTime(1e-4, w);
					g.gain.linearRampToValueAtTime(v, w + 1.5);
					g.gain.exponentialRampToValueAtTime(1e-4, w + 5);
					g.connect(alvo);
					ruido(5, this.filtro("lowpass", 110, 1, g));
					break;
				}
				case "bumbo":
					queda("sine", 130, 42, .32, env(.32));
					break;
				case "taiko":
					queda("sine", 95, 44, .7, env(.7));
					ruido(.25, this.filtro("lowpass", 500, 1, env(.25, v * .6)));
					break;
				case "caixa":
					ruido(.16, this.filtro("highpass", 1500, .7, env(.16)));
					queda("triangle", 200, 160, .08, env(.08, v * .5));
					break;
				case "chimbal":
					ruido(.05, this.filtro("highpass", 7e3, .7, env(.05)));
					break;
				case "ferro": {
					const g = env(.6);
					for (const k of [
						1,
						2.41,
						3.73,
						5.2
					]) queda("square", 420 * k, 410 * k, .6, this.filtro("bandpass", 420 * k, 9, g));
					break;
				}
				case "madeira":
					queda("sine", 900, 700, .06, env(.06));
					ruido(.03, this.filtro("bandpass", 2400, 4, env(.03, v * .6)));
					break;
				case "gota":
					queda("sine", 1700 + Math.random() * 500, 500, .12, env(.12));
					break;
				case "baleia": {
					const g = ac.createGain();
					g.gain.setValueAtTime(1e-4, w);
					g.gain.linearRampToValueAtTime(v, w + .8);
					g.gain.exponentialRampToValueAtTime(1e-4, w + 3.2);
					g.connect(alvo);
					const o = ac.createOscillator();
					o.type = "sine";
					o.frequency.setValueAtTime(180, w);
					o.frequency.linearRampToValueAtTime(320, w + 1.4);
					o.frequency.linearRampToValueAtTime(140, w + 3.2);
					this.vibrato(o, w, w + 3.2, 7, 6);
					o.connect(g);
					o.start(w);
					o.stop(w + 3.3);
					break;
				}
			}
		}
	};
	// src/sons.ts
	const NOTAS = {
		profana: [
			[
				"sine",
				330,
				160,
				4,
				.3
			],
			[
				"sine",
				466,
				233,
				3.6,
				.16
			],
			[
				"sawtooth",
				55,
				41,
				3.2,
				.12
			],
			[
				"ruido",
				180,
				60,
				3,
				.35
			]
		],
		gota: [[
			"sine",
			1500,
			420,
			.09,
			.07
		], [
			"sine",
			2400,
			900,
			.05,
			.03,
			.02
		]],
		agarra: [
			[
				"ruido",
				300,
				90,
				.35,
				.45
			],
			[
				"sawtooth",
				70,
				45,
				.4,
				.18
			],
			[
				"ruido",
				900,
				300,
				.25,
				.2,
				.12
			]
		],
		olhar: [
			[
				"sawtooth",
				880,
				1240,
				.9,
				.08,
				0,
				.3
			],
			[
				"sine",
				220,
				110,
				1,
				.2
			],
			[
				"sine",
				1760,
				2480,
				.9,
				.04,
				0,
				.4
			]
		],
		engole: [
			[
				"ruido",
				120,
				40,
				.8,
				.5
			],
			[
				"sine",
				90,
				50,
				.8,
				.22
			],
			[
				"ruido",
				600,
				150,
				.5,
				.2,
				.3
			]
		],
		arrasta: [[
			"ruido",
			900,
			400,
			.25,
			.16
		], [
			"ruido",
			2200,
			1200,
			.15,
			.06,
			.08
		]],
		corte: [[
			"ruido",
			2600,
			700,
			.12,
			.16
		]],
		golpeArpao: [[
			"ruido",
			3400,
			900,
			.13,
			.2
		], [
			"triangle",
			2200,
			1800,
			.08,
			.035,
			.05
		]],
		golpeGancho: [
			[
				"ruido",
				4200,
				1600,
				.07,
				.16
			],
			[
				"ruido",
				4600,
				1800,
				.07,
				.14,
				.08
			],
			[
				"square",
				1600,
				1500,
				.04,
				.03,
				.04
			]
		],
		golpeRemo: [[
			"ruido",
			500,
			1700,
			.3,
			.3
		], [
			"triangle",
			160,
			120,
			.2,
			.06
		]],
		golpeAncora: [
			[
				"ruido",
				220,
				760,
				.42,
				.4,
				0,
				.12
			],
			[
				"ruido",
				3600,
				2400,
				.25,
				.08,
				.1
			],
			[
				"sine",
				70,
				50,
				.4,
				.12,
				0,
				.1
			]
		],
		golpeCroque: [[
			"ruido",
			1800,
			700,
			.18,
			.22
		], [
			"triangle",
			1300,
			1250,
			.1,
			.05,
			.12
		]],
		golpeMatraca: [
			[
				"square",
				900,
				800,
				.03,
				.08
			],
			[
				"square",
				1e3,
				900,
				.03,
				.07,
				.05
			],
			[
				"square",
				860,
				760,
				.03,
				.07,
				.1
			],
			[
				"ruido",
				2e3,
				900,
				.15,
				.12
			]
		],
		acerto: [
			[
				"ruido",
				900,
				200,
				.13,
				.4
			],
			[
				"square",
				150,
				55,
				.12,
				.18
			],
			[
				"sine",
				110,
				45,
				.18,
				.25
			]
		],
		pesado: [[
			"sine",
			70,
			30,
			.45,
			.45
		], [
			"ruido",
			400,
			60,
			.4,
			.4
		]],
		revide: [[
			"sine",
			420,
			880,
			.22,
			.16
		], [
			"triangle",
			840,
			1760,
			.18,
			.06,
			.04
		]],
		dor: [
			[
				"sawtooth",
				190,
				60,
				.25,
				.22
			],
			[
				"ruido",
				600,
				150,
				.2,
				.3
			],
			[
				"sine",
				80,
				40,
				.25,
				.3
			]
		],
		esquiva: [[
			"ruido",
			500,
			1500,
			.16,
			.14
		], [
			"ruido",
			300,
			120,
			.12,
			.1,
			.12
		]],
		troca: [[
			"square",
			900,
			500,
			.05,
			.1
		], [
			"triangle",
			1500,
			1100,
			.14,
			.13
		]],
		corrente: [
			[
				"ruido",
				3200,
				2200,
				.2,
				.14
			],
			[
				"square",
				700,
				1100,
				.14,
				.05
			],
			[
				"ruido",
				4200,
				3e3,
				.12,
				.1,
				.1
			],
			[
				"ruido",
				3800,
				2600,
				.1,
				.08,
				.2
			]
		],
		arca: [[
			"sawtooth",
			70,
			110,
			1.1,
			.12
		], [
			"ruido",
			300,
			900,
			.9,
			.08
		]],
		achado: [
			[
				"triangle",
				523,
				523,
				.3,
				.16
			],
			[
				"triangle",
				659,
				659,
				.3,
				.14,
				.09
			],
			[
				"triangle",
				784,
				784,
				.5,
				.14,
				.18
			],
			[
				"sine",
				1568,
				1568,
				.6,
				.05,
				.18
			]
		],
		reliquia: [
			[
				"sine",
				392,
				392,
				2.4,
				.16
			],
			[
				"sine",
				494,
				494,
				2.2,
				.12,
				.15
			],
			[
				"sine",
				587,
				587,
				2,
				.12,
				.3
			],
			[
				"sine",
				784,
				784,
				1.8,
				.1,
				.45
			],
			[
				"triangle",
				1568,
				1568,
				1.4,
				.04,
				.45
			]
		],
		querosene: [
			[
				"sine",
				260,
				640,
				.35,
				.18
			],
			[
				"ruido",
				400,
				1800,
				.35,
				.1
			],
			[
				"ruido",
				200,
				900,
				.6,
				.12,
				.25,
				.1
			]
		],
		aviso: [[
			"sawtooth",
			95,
			150,
			.35,
			.12
		], [
			"sine",
			190,
			300,
			.3,
			.05
		]],
		morte: [
			[
				"sawtooth",
				160,
				35,
				1.3,
				.25
			],
			[
				"sine",
				110,
				30,
				2,
				.3
			],
			[
				"ruido",
				600,
				80,
				1.6,
				.2
			]
		],
		sino: [
			[
				"sine",
				330,
				326,
				2.2,
				.26
			],
			[
				"sine",
				792,
				788,
				1.4,
				.12
			],
			[
				"triangle",
				1310,
				1300,
				.7,
				.06
			],
			[
				"sine",
				165,
				164,
				3,
				.12
			]
		],
		onda: [[
			"sine",
			180,
			520,
			.7,
			.14
		], [
			"ruido",
			600,
			1400,
			.7,
			.1
		]],
		pancada: [
			[
				"ruido",
				260,
				60,
				.5,
				.6
			],
			[
				"sine",
				90,
				34,
				.6,
				.45
			],
			[
				"ruido",
				1200,
				300,
				.2,
				.2
			]
		],
		ouviu: [[
			"triangle",
			620,
			930,
			.16,
			.1
		]],
		varre: [[
			"ruido",
			350,
			1300,
			.5,
			.35
		], [
			"sine",
			120,
			90,
			.5,
			.15
		]],
		lente: [[
			"sine",
			1400,
			2100,
			.5,
			.14
		], [
			"triangle",
			2100,
			2800,
			.3,
			.07
		]],
		clarao: [
			[
				"sawtooth",
				1200,
				180,
				.55,
				.16
			],
			[
				"ruido",
				5e3,
				900,
				.5,
				.35
			],
			[
				"sine",
				60,
				40,
				.6,
				.2
			]
		],
		estaca: [[
			"ruido",
			420,
			90,
			.22,
			.5
		], [
			"square",
			120,
			48,
			.14,
			.2
		]],
		agua: [[
			"ruido",
			1400,
			260,
			.55,
			.4
		], [
			"ruido",
			400,
			120,
			.6,
			.2,
			.08
		]],
		jato: [[
			"ruido",
			3400,
			1500,
			.6,
			.4
		], [
			"sine",
			240,
			120,
			.4,
			.12
		]],
		barril: [
			[
				"ruido",
				240,
				150,
				.7,
				.45
			],
			[
				"square",
				85,
				60,
				.5,
				.1
			],
			[
				"triangle",
				140,
				110,
				.4,
				.08,
				.05
			]
		],
		ralo: [[
			"square",
			520,
			180,
			.12,
			.14
		], [
			"ruido",
			900,
			120,
			1.1,
			.4
		]],
		cristal: [
			[
				"triangle",
				2300,
				1500,
				.12,
				.08
			],
			[
				"ruido",
				3800,
				1600,
				.16,
				.22
			],
			[
				"sine",
				3100,
				3e3,
				.4,
				.03,
				.05
			]
		],
		vento: [[
			"ruido",
			420,
			1100,
			1.3,
			.3,
			0,
			.4
		]],
		pranto: [[
			"sine",
			620,
			380,
			1.1,
			.13,
			0,
			.1
		], [
			"sine",
			655,
			400,
			1.2,
			.08,
			0,
			.1
		]],
		rugido: [
			[
				"sawtooth",
				62,
				34,
				1.8,
				.3
			],
			[
				"square",
				47,
				29,
				1.6,
				.12
			],
			[
				"ruido",
				300,
				90,
				1.7,
				.45
			],
			[
				"sawtooth",
				93,
				50,
				1.6,
				.1,
				.1
			]
		],
		ondas: [[
			"ruido",
			300,
			900,
			1.6,
			.3,
			0,
			.5
		], [
			"ruido",
			1500,
			420,
			3,
			.2,
			.4,
			.6
		]],
		coracao: [[
			"sine",
			62,
			40,
			.16,
			.4
		], [
			"sine",
			54,
			36,
			.3,
			.2,
			.18
		]],
		mordida: [[
			"ruido",
			1800,
			500,
			.14,
			.3
		], [
			"sawtooth",
			210,
			90,
			.16,
			.12
		]],
		caiu: [
			[
				"sawtooth",
				130,
				40,
				.6,
				.2
			],
			[
				"ruido",
				500,
				90,
				.6,
				.3
			],
			[
				"sine",
				50,
				28,
				1.6,
				.4
			],
			[
				"ruido",
				200,
				50,
				2,
				.25,
				.2,
				.2
			]
		],
		vitoria: [
			[
				"sine",
				196,
				196,
				3,
				.12,
				0,
				.3
			],
			[
				"sine",
				294,
				294,
				3,
				.1,
				.1,
				.3
			],
			[
				"sine",
				392,
				392,
				3,
				.09,
				.2,
				.3
			],
			[
				"sine",
				466,
				440,
				3.2,
				.08,
				.4,
				.6
			],
			[
				"sine",
				330,
				326,
				3.5,
				.14,
				.9
			]
		],
		derrota: [
			[
				"sawtooth",
				110,
				55,
				2.6,
				.08,
				0,
				.2
			],
			[
				"sine",
				220,
				104,
				2.4,
				.1,
				.1
			],
			[
				"sine",
				165,
				78,
				2.8,
				.08,
				.25
			]
		]
	};
	/** Golpe de cada arma: quem chama passa a arma junto com 'corte'. */
	const GOLPE = {
		arpao: "golpeArpao",
		gancho: "golpeGancho",
		remo: "golpeRemo",
		ancora: "golpeAncora",
		croque: "golpeCroque",
		matraca: "golpeMatraca"
	};
	let ctx = null;
	let ruido;
	let geral;
	let musica;
	let eco;
	/** O navegador só libera áudio depois de uma tecla ou clique. */
	function liga() {
		if (ctx) {
			if (ctx.state !== "running") ctx.resume();
			return;
		}
		ctx = new AudioContext();
		geral = ctx.createGain();
		geral.gain.value = .7;
		geral.connect(ctx.destination);
		musica = ctx.createGain();
		musica.gain.value = 1;
		musica.connect(geral);
		const sala = ctx.createConvolver(), ir = ctx.createBuffer(2, ctx.sampleRate * 2.4, ctx.sampleRate);
		for (let c = 0; c < 2; c++) {
			const d = ir.getChannelData(c);
			for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length) ** 3.2;
		}
		sala.buffer = ir;
		eco = ctx.createGain();
		eco.gain.value = .28;
		eco.connect(sala).connect(geral);
		ruido = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
		const d = ruido.getChannelData(0);
		for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
		const chuva = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
		chuva.buffer = ruido;
		chuva.loop = true;
		f.type = "lowpass";
		f.frequency.value = 900;
		g.gain.value = .035;
		chuva.connect(f).connect(g).connect(geral);
		chuva.start();
	}
	let banda = null;
	function trilha(fase, tensao) {
		if (!ctx) return;
		banda ??= new Musica(ctx, musica, eco, ruido);
		banda.toca(fase, typeof tensao === "boolean" ? Number(tensao) : tensao);
	}
	function calaTrilha() {
		banda?.cala();
	}
	/** Toca um efeito. x: onde ele acontece na tela (0 a 320), para vir do lado certo; arma: qual golpe soa em 'corte'. */
	function toca(som, x = 160, arma) {
		if (!ctx) return;
		if (som === "corte" && arma && GOLPE[arma]) som = GOLPE[arma];
		const t = ctx.currentTime, varia = 1 + (Math.random() - .5) * .08, lado = ctx.createStereoPanner();
		lado.pan.value = Math.max(-.8, Math.min(.8, (x - 160) / 200));
		lado.connect(geral);
		lado.connect(eco);
		for (const [tipo, a0, b0, dur, vol, atraso = 0, ataque = 0] of NOTAS[som]) {
			const w = t + atraso, a = a0 * varia, b = b0 * varia, g = ctx.createGain();
			g.gain.setValueAtTime(ataque ? 1e-4 : vol, w);
			if (ataque) g.gain.linearRampToValueAtTime(vol, w + ataque);
			g.gain.exponentialRampToValueAtTime(.001, w + dur);
			g.connect(lado);
			if (tipo === "ruido") {
				const s = ctx.createBufferSource(), f = ctx.createBiquadFilter();
				s.buffer = ruido;
				f.type = "bandpass";
				f.frequency.setValueAtTime(a, w);
				f.frequency.exponentialRampToValueAtTime(b, w + dur);
				s.connect(f).connect(g);
				s.start(w, Math.random());
				s.stop(w + dur);
			} else {
				const o = ctx.createOscillator();
				o.type = tipo;
				o.frequency.setValueAtTime(a, w);
				o.frequency.exponentialRampToValueAtTime(b, w + dur);
				o.connect(g);
				o.start(w);
				o.stop(w + dur);
			}
		}
	}
	// mock/sons.ts
	const ORDEM = [
		0,
		1,
		2,
		7,
		3,
		8,
		4,
		9,
		5,
		10,
		6
	];
	const TENSAO = { 6: [
		"Fase 1",
		"Fase 2",
		"Fase 3"
	] };
	let agora = null;
	const faixas = document.getElementById("faixas");
	for (const id of ORDEM) {
		const f = FAIXAS[id], li = document.createElement("li"), chefe = [
			2,
			3,
			4,
			5,
			6
		].includes(id), rot = TENSAO[id] ?? (id === 0 ? ["Tocar"] : chefe ? ["Primeira metade", "Segunda metade"] : ["Calmo", "Alguém notou você"]);
		li.innerHTML = `<b>${f.nome}</b><span>${rot.map((r, t) => `<button type="button" data-id="${id}" data-t="${t}">${r}</button>`).join("")}</span>`;
		faixas.append(li);
	}
	faixas.addEventListener("click", (e) => {
		const b = e.target.closest("button");
		if (!b) return;
		liga();
		document.querySelectorAll("#faixas button").forEach((x) => x.removeAttribute("aria-pressed"));
		b.setAttribute("aria-pressed", "true");
		agora = {
			id: +b.dataset.id,
			t: +b.dataset.t
		};
	});
	document.getElementById("para").addEventListener("click", () => {
		agora = null;
		calaTrilha();
		document.querySelectorAll("#faixas button").forEach((x) => x.removeAttribute("aria-pressed"));
	});
	(function anda() {
		if (agora) trilha(agora.id, agora.t);
		requestAnimationFrame(anda);
	})();
	const EFEITOS = [
		["Golpes do faroleiro", [
			["corte:arpao", "Arpão"],
			["corte:gancho", "Ganchos"],
			["corte:remo", "Remo-serra"],
			["corte:ancora", "Âncora"],
			["corte:croque", "Croque"],
			["corte:matraca", "Matraca"],
			["acerto", "Acerto"],
			["pesado", "Acerto pesado"],
			["revide", "Revide"],
			["esquiva", "Esquiva"],
			["dor", "Dor"],
			["querosene", "Querosene"],
			["corrente", "Corrente"]
		]],
		["Chefes", [
			["sino", "Sino"],
			["varre", "Varrida"],
			["profana", "O sino sangra"],
			["olhar", "Olhar do vitral"],
			["lente", "Lente"],
			["clarao", "Clarão"],
			["estaca", "Estaca"],
			["agarra", "Mãos agarram"],
			["barril", "Barril"],
			["jato", "Jato"],
			["engole", "Ralo engole"],
			["cristal", "Cristal"],
			["vento", "Vento"],
			["pranto", "Pranto"],
			["arrasta", "Estátua anda"],
			["rugido", "Rugido"],
			["caiu", "Chefe cai"]
		]],
		["Momentos", [
			["vitoria", "Vitória"],
			["reliquia", "Pegou a peça"],
			["achado", "Achado"],
			["derrota", "A chama apagou"],
			["morte", "Morte"],
			["coracao", "Coração"],
			["aviso", "Aviso"],
			["arca", "Arca"]
		]]
	];
	const ef = document.getElementById("efeitos");
	for (const [g, l] of EFEITOS) {
		const s = document.createElement("section");
		s.innerHTML = `<h3>${g}</h3><div>${l.map(([k, r]) => `<button type="button" data-s="${k}">${r}</button>`).join("")}</div>`;
		ef.append(s);
	}
	ef.addEventListener("click", (e) => {
		const b = e.target.closest("button");
		if (!b) return;
		liga();
		const [s, a] = b.dataset.s.split(":");
		toca(s, 100 + Math.random() * 120, a);
	});
	/** Para conferência automática: grava cada faixa sem tocar e mede o volume. */
	window.mede = async () => {
		const out = {}, ruidoDe = (ac) => {
			const b = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate), d = b.getChannelData(0);
			for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
			return b;
		};
		for (const id of ORDEM) for (const t of [
			0,
			1,
			2
		]) {
			if (t === 2 && id !== 6) continue;
			const ac = new OfflineAudioContext(2, 441e3, 44100), g = ac.createGain();
			g.gain.value = .7;
			g.connect(ac.destination);
			const eco = ac.createGain();
			eco.gain.value = 0;
			eco.connect(g);
			new Musica(ac, g, eco, ruidoDe(ac)).adianta(id, t, 9.5);
			const d = (await ac.startRendering()).getChannelData(0);
			let pico = 0, soma = 0;
			for (let i = 88200; i < d.length; i++) {
				pico = Math.max(pico, Math.abs(d[i]));
				soma += d[i] * d[i];
			}
			out[`${id}-${t}`] = [+pico.toFixed(3), +Math.sqrt(soma / (d.length - 88200)).toFixed(4)];
		}
		return out;
	};
})();
