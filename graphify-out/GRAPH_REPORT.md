# Graph Report - .  (2026-05-12)

## Corpus Check
- 8 files · ~129,704 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 2284 nodes · 5844 edges · 25 communities detected
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS
- Token cost: 0 input · 0 output

## God Nodes (most connected - your core abstractions)
1. `copy()` - 241 edges
2. `set()` - 170 edges
3. `add()` - 80 edges
4. `ci` - 75 edges
5. `clone()` - 64 edges
6. `fl()` - 60 edges
7. `uo` - 56 edges
8. `update()` - 55 edges
9. `yn` - 54 edges
10. `ii` - 51 edges

## Surprising Connections (you probably didn't know these)
- `_extends()` --calls--> `bind()`  [EXTRACTED]
  public\v3d.js → public\v3d.js  _Bridges community 3 → community 1_
- `fl()` --calls--> `tn()`  [EXTRACTED]
  public\v3d.js → public\v3d.js  _Bridges community 6 → community 0_
- `constructor()` --calls--> `tn()`  [EXTRACTED]
  public\v3d.js → public\v3d.js  _Bridges community 6 → community 8_
- `vn()` --calls--> `nn()`  [EXTRACTED]
  public\v3d.js → public\v3d.js  _Bridges community 4 → community 6_
- `_f()` --calls--> `nn()`  [EXTRACTED]
  public\v3d.js → public\v3d.js  _Bridges community 4 → community 8_

## Communities

### Community 0 - "Community 0"
Cohesion: 0.02
Nodes (50): add(), Am, bo, containsPoint(), copy(), Cr, cx(), df() (+42 more)

### Community 1 - "Community 1"
Cohesion: 0.01
Nodes (94): aa(), ai, as(), ba(), bind(), Br(), bs(), ca() (+86 more)

### Community 2 - "Community 2"
Cohesion: 0.02
Nodes (56): $a(), Ah(), B_(), bindSkeletons(), Cm, _d, dh(), e() (+48 more)

### Community 3 - "Community 3"
Cohesion: 0.02
Nodes (26): ag, bf, Cf, dispose(), El(), _extends(), Ff, Fv (+18 more)

### Community 4 - "Community 4"
Cohesion: 0.01
Nodes (18): av, ci, clampPoint(), ei(), expandByPoint(), expandByScalar(), hi, ii (+10 more)

### Community 5 - "Community 5"
Cohesion: 0.01
Nodes (48): ad, ap, ar(), au, Bm, Bu(), clone(), cp (+40 more)

### Community 6 - "Community 6"
Cohesion: 0.03
Nodes (19): gl, hl(), If, J_(), jn(), Kn(), mr, on() (+11 more)

### Community 7 - "Community 7"
Cohesion: 0.03
Nodes (8): bh, _h(), id, kp, lp, td, tf(), Wp

### Community 8 - "Community 8"
Cohesion: 0.03
Nodes (26): bd, cd, constructor(), Er, _f(), ix(), ks(), Ky() (+18 more)

### Community 9 - "Community 9"
Cohesion: 0.04
Nodes (14): Bb(), _c, Db(), Fb, Gb, gp, kb, lb (+6 more)

### Community 10 - "Community 10"
Cohesion: 0.05
Nodes (8): dy(), hn(), nx(), pd(), pn(), Ql, To, tx()

### Community 11 - "Community 11"
Cohesion: 0.04
Nodes (11): Dl, fs(), Gf, gr, k(), nl, ns(), ps() (+3 more)

### Community 12 - "Community 12"
Cohesion: 0.04
Nodes (5): an(), Ki, li, rv, wh

### Community 13 - "Community 13"
Cohesion: 0.07
Nodes (10): Cl(), ex(), gy, hy, lc, Mx(), my, P() (+2 more)

### Community 14 - "Community 14"
Cohesion: 0.06
Nodes (2): bn, ni

### Community 15 - "Community 15"
Cohesion: 0.09
Nodes (6): ch(), gh(), mh(), th(), vh(), Y_

### Community 16 - "Community 16"
Cohesion: 0.09
Nodes (6): disconnect(), Ep, getInput(), getOutput(), removeFilter(), setFilter()

### Community 17 - "Community 17"
Cohesion: 0.13
Nodes (1): SceneManager

### Community 18 - "Community 18"
Cohesion: 0.14
Nodes (2): fr, hr

### Community 19 - "Community 19"
Cohesion: 0.16
Nodes (6): _applyAllColors(), createApp(), _setPartColor(), _setupColorGroup(), _setupLighting(), _setupUI()

### Community 20 - "Community 20"
Cohesion: 0.14
Nodes (3): Bc, ir, Qc

### Community 21 - "Community 21"
Cohesion: 0.25
Nodes (2): ih, setFromCartesianCoords()

### Community 22 - "Community 22"
Cohesion: 0.43
Nodes (4): applyAllColors(), init(), setupColorGroup(), setupUI()

### Community 23 - "Community 23"
Cohesion: 1.0
Nodes (0): 

### Community 24 - "Community 24"
Cohesion: 1.0
Nodes (0): 

## Knowledge Gaps
- **4 isolated node(s):** `Ul`, `Sh`, `Eh`, `Rh`
  These have ≤1 connection - possible missing edges or undocumented components.
- **Thin community `Community 23`** (2 nodes): `visual_logic.js`, `runCode()`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 24`** (1 nodes): `vite.config.js`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `copy()` connect `Community 0` to `Community 1`, `Community 2`, `Community 3`, `Community 4`, `Community 5`, `Community 6`, `Community 7`, `Community 8`, `Community 9`, `Community 10`, `Community 11`, `Community 12`, `Community 13`, `Community 14`, `Community 18`, `Community 20`, `Community 21`?**
  _High betweenness centrality (0.105) - this node is a cross-community bridge._
- **Why does `set()` connect `Community 0` to `Community 1`, `Community 2`, `Community 3`, `Community 4`, `Community 5`, `Community 6`, `Community 8`, `Community 9`, `Community 10`, `Community 11`, `Community 12`, `Community 13`, `Community 14`, `Community 18`?**
  _High betweenness centrality (0.064) - this node is a cross-community bridge._
- **Why does `ci` connect `Community 4` to `Community 0`, `Community 1`, `Community 3`, `Community 8`, `Community 10`, `Community 12`, `Community 14`?**
  _High betweenness centrality (0.041) - this node is a cross-community bridge._
- **What connects `Ul`, `Sh`, `Eh` to the rest of the system?**
  _4 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Community 0` be split into smaller, more focused modules?**
  _Cohesion score 0.02 - nodes in this community are weakly interconnected._
- **Should `Community 1` be split into smaller, more focused modules?**
  _Cohesion score 0.01 - nodes in this community are weakly interconnected._
- **Should `Community 2` be split into smaller, more focused modules?**
  _Cohesion score 0.02 - nodes in this community are weakly interconnected._