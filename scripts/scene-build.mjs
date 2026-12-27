#!/usr/bin/env node
/**
 * La scène de l'aérodrome, dessinée pixel par pixel.
 *
 * Chaque élément est un petit dessin en texte : une lettre par pixel, une
 * légende qui dit quelle classe CSS porte chaque lettre (les couleurs vivent
 * dans styles.css, pour suivre l'heure et le mode nuit). Ce script fusionne
 * les pixels voisins de même classe en rectangles et écrit le SVG dans
 * packages/client/src/pages/aerodrome.html entre les deux repères.
 *
 *   node scripts/scene-build.mjs
 *
 * La scène fait 320 × 144 : deux fois plus fine que la première version.
 * Les identifiants (scene-piste, scene-hangar, scene-avion-vol…) sont ceux que
 * aerodrome.ts manipule ; ne pas les renommer sans lui.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const page = join(root, 'packages/client/src/pages/aerodrome.html');
const W = 320; const H = 144;

/** Un dessin texte → rectangles. `.` et espace sont transparents. */
function sprite(x0, y0, legend, art) {
  const rows = art.split('\n').filter((r) => r.length > 0);
  const out = [];
  rows.forEach((row, y) => {
    let x = 0;
    while (x < row.length) {
      const ch = row[x];
      if (ch === '.' || ch === ' ') { x += 1; continue; }
      let w = 1;
      while (row[x + w] === ch) w += 1;
      const cls = legend[ch];
      if (!cls) throw new Error(`lettre inconnue « ${ch} »`);
      out.push(`<rect x="${x0 + x}" y="${y0 + y}" width="${w}" height="1"${cls ? ` class="${cls}"` : ''}/>`);
      x += w;
    }
  });
  return out.join('');
}
const g = (attrs, inner) => `<g ${attrs}>${inner}</g>`;
const rect = (x, y, w, h, cls) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" class="${cls}"/>`;

// ---- Le ciel : trois bandes, des étoiles, des nuages ----
// Entre deux bandes, trois lignes tramées de plus en plus denses : le dégradé à la façon des vieilles consoles.
const dither = (yBand, cls) => sprite(0, yBand - 3, { d: cls }, ['d...', '.d.d', 'ddd.'].map((m) => m.repeat(W / 4)).join('\n'));
const sky = rect(0, 0, W, 50, 'ciel ciel-haut') + rect(0, 50, W, 24, 'ciel ciel-milieu') + rect(0, 74, W, 14, 'ciel ciel-bas')
  + dither(50, 'ciel-milieu') + dither(74, 'ciel-bas');
const stars = [[12, 6], [40, 14], [71, 4], [96, 22], [128, 9], [150, 30], [183, 12], [207, 26], [236, 7], [262, 18], [291, 11], [310, 28], [58, 36], [172, 40], [246, 38], [20, 44]]
  .map(([x, y]) => rect(x, y, 1, 1, 'etoile')).join('');
const cloud = (x, y) => sprite(x, y, { c: 'nuage', o: 'nuage-ombre' }, `
.......cccccc.......
....cccccccccccc....
..cccccccccccccccc..
.cccccccccccccccccc.
cccccccccccccccccccc
.ooooooooooooooooo..
...oooooooooooo.....
`);
const cloudSmall = (x, y) => sprite(x, y, { c: 'nuage', o: 'nuage-ombre' }, `
.....cccc....
..cccccccccc.
.ccccccccccc.
.ooooooooooo.
...oooooo....
`);
const clouds = g('class="nuages"', g('class="nuage-lent"', cloud(30, 14) + cloudSmall(120, 30)) + g('class="nuage-lent nuage-lent-2"', cloud(196, 8) + cloudSmall(270, 26)));

// Le soleil, ou la lune : un disque de dix pixels.
const astre = g('class="astre"', sprite(230, 20, { s: 'astre-disque', r: 'astre-halo' }, `
...rrrr...
.rssssssr.
rssssssssr
rssssssssr
rssssssssr
rssssssssr
rssssssssr
rssssssssr
.rssssssr.
...rrrr...
`));

// ---- L'horizon : collines lointaines et leur ligne d'arbres ----
const farHills = rect(0, 80, W, 14, 'colline-loin')
  + sprite(0, 74, { h: 'colline-loin' }, `
..........hhhhhhhhhhhhhh....................................hhhhhhhhhhhhhhhhhhhhhh.........................................hhhhhhhhhhhhhhhh.....................................hhhhhhhhhhhhhhhhhhhhhhhhhh......................................hhhhhhhhhhhhhhh...............
......hhhhhhhhhhhhhhhhhhhhhh.........................hhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhh.............................hhhhhhhhhhhhhhhhhhhhhhhhhh.........................hhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhh...........................hhhhhhhhhhhhhhhhhhhhhhhhhhh.........
..hhhhhhhhhhhhhhhhhhhhhhhhhhhhhh.................hhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhh....................hhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhh..................hhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhh.....................hhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhh...
hhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhh.......hhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhh..........hhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhh............hhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhh.............hhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhh
hhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhh
`);
// Une ligne de sapins et de feuillus sur la crête lointaine.
const farTree = (x, y, kind) => (kind === 'sapin'
  ? sprite(x, y, { a: 'arbre-loin' }, '..a..\n.aaa.\n.aaa.\naaaaa\n..a..')
  : sprite(x, y, { a: 'arbre-loin' }, '.aaa.\naaaaa\naaaaa\n.aaa.\n..a..'));
const farTrees = g('class="arbres-loin"', [4, 11, 17, 26, 33, 52, 58, 64, 71, 79, 86, 110, 116, 123, 131, 140, 147, 155, 170, 176, 184, 192, 199, 207, 214, 235, 243, 250, 256, 263, 271, 279, 300, 306, 313]
  .map((x, i) => farTree(x, 78 - (i % 3), i % 4 === 0 ? 'feuillu' : 'sapin')).join(''));

// Les collines proches, avec des buissons et quelques vrais arbres.
const hills = rect(0, 92, W, 14, 'colline')
  + sprite(0, 86, { h: 'colline' }, `
........................................hhhhhhhhhhhhhhhh.......................................................................................................hhhhhhhhhhhhhhhhhhhhhhhhh...........................................................................................................
..............................hhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhh.........................................................................................hhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhh..............................................................hhhhhhhhhhhhhhhhhhhhhhh....
....................hhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhh..............................................................................hhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhh.........................................hhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhh
..........hhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhh.........................................................hhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhh...........................hhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhh
hhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhh......................hhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhh.............hhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhh
hhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhh
`);
const bush = (x, y) => sprite(x, y, { b: 'buisson', c: 'buisson-clair' }, `
..cbb..
.cbbbb.
bbbbbbb
`);
const tree = (x, y) => sprite(x, y, { f: 'feuillage', c: 'feuillage-clair', t: 'tronc' }, `
....ccc....
..cccfffc..
.ccffffffc.
cffffffffff
cfffffffff.
.ffffffff..
..ffffff...
....tt.....
....tt.....
....tt.....
`);
const fir = (x, y) => sprite(x, y, { f: 'feuillage-sombre', t: 'tronc' }, `
....f....
...fff...
..fffff..
...fff...
..fffff..
.fffffff.
..fffff..
.fffffff.
fffffffff
....t....
....t....
`);
const vegetation = g('class="vegetation"', tree(6, 90) + fir(26, 92) + bush(44, 103) + bush(96, 104) + tree(118, 92) + bush(140, 103) + fir(300, 90) + bush(290, 104) + bush(190, 104) + fir(206, 94));

// ---- Le sol, la piste, le chemin, la croix ----
const ground = rect(0, 106, W, 38, 'sol');
const grass = g('class="herbes"', [10, 30, 58, 74, 102, 126, 150, 178, 196, 214, 240, 262, 288, 306, 18, 88, 164, 230, 274, 314]
  .map((x, i) => sprite(x, i % 2 ? 110 : 114, { v: 'herbe' }, 'v.v\n.v.')).join(''));
// La piste : herbe fauchée au niveau 1, roulée au 2, allongée au 3 ; des pierres blanches la balisent.
const runwayStones = [56, 86, 116, 146, 176, 206, 236, 266].map((x) => rect(x, 125, 3, 2, 'pierre')).join('');
const runway = g('class="piste" id="scene-piste"', rect(48, 120, 236, 12, 'piste-sol') + rect(48, 120, 236, 1, 'piste-bord') + rect(48, 131, 236, 1, 'piste-bord') + runwayStones);
const runwayLong = g('class="piste piste-longue cache" id="scene-piste-longue"', rect(284, 120, 30, 12, 'piste-sol') + rect(284, 120, 30, 1, 'piste-bord') + rect(284, 131, 30, 1, 'piste-bord') + rect(300, 125, 3, 2, 'pierre'));
const path = sprite(0, 112, { c: 'chemin', o: 'chemin-ombre' }, `
cccccccccccccccccccccccccccccccccccc
ccccccccccccccccccccccccccccccccccccc
cccccccccccccccccccccccccccccccccccccc
ooooooooooooooooooooooooooooooooooooo
`);
const cross = sprite(10, 92, { p: 'croix', o: 'croix-ombre', s: 'socle' }, `
...pp...
...pp...
.pppppp.
.pppppp.
...pp...
...pp...
...pp...
...pp...
...po...
...po...
...po...
...po...
..ssss..
.ssssss.
`);

// ---- Le hangar : tôle ondulée, grande porte, fenêtre, cheminée ----
const HANGAR_ART = `
................................cc.........................................
................................cc.........................................
..............................RRRRRRRRRRRRRRRRR............................
...........................RRRrrrrrrrrrrrrrrrrrRRR.........................
........................RRRrrrrRrrrrRrrrrRrrrrRrrrRRR......................
.....................RRRrrrrRrrrrRrrrrRrrrrRrrrrRrrrrRRR...................
..................RRRrrrrRrrrrRrrrrRrrrrRrrrrRrrrrRrrrrRRR.................
...............RRRrrrrRrrrrRrrrrRrrrrRrrrrRrrrrRrrrrRrrrrRRR...............
............RRRrrrrRrrrrRrrrrRrrrrRrrrrRrrrrRrrrrRrrrrRrrrrRRR.............
.........RRRrrrrRrrrrRrrrrRrrrrRrrrrRrrrrRrrrrRrrrrRrrrrRrrrrRRR...........
......RRRrrrrRrrrrRrrrrRrrrrRrrrrRrrrrRrrrrRrrrrRrrrrRrrrrRrrrrRRR.........
...RRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRR.......
...rrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrr.......
....wwWwwwwWwwwwWwwwwWwwwwWwwwwWwwwwWwwwwWwwwwWwwwwWwwwwWwwwwWwwwwWww.......
....wwWwwwwWwwwwWwwwwWwwwwWwwwwWwwwwWwwwwWwwwwWwwwwWwwwwWwwwwWwwwwWww.......
....wwWwwvvvvvWwwwwWwwwwWwwwwWwwwwWwwwwWwwwwWwwwwWwwwwWwwwwWwwwwWww.......
....wwWwwvvvvvWwwwwWwwwwWwwwwWddddddddddddddddddddddddddddWwwwwWww.......
....wwWwwvvvvvWwwwwWwwwwWwwwwWdDDDDDDDDDDDDDdDDDDDDDDDDDDDdWwwwwWww.......
....wwWwwvvvvvWwwwwWwwwwWwwwwWdDbbbbbbbbbbbDdDbbbbbbbbbbbDdWwwwwWww.......
....wwWwwwwWwwwwWwwwwWwwwwWwwwwWdDbDDDDDDDDDbDdDbDDDDDDDDDbDdWwwwwWww.......
....wwWwwwwWwwwwWwwwwWwwwwWwwwwWdDbDbbbbbbbDbDdDbDbbbbbbbDbDdWwwwwWww.......
....wwWwwwwWwwwwWwwwwWwwwwWwwwwWdDbDbDDDDDbDbDdDbDbDDDDDbDbDdWwwwwWww.......
....wwWwwwwWwwwwWwwwwWwwwwWwwwwWdDbDbbbbbbbDbDdDbDbbbbbbbDbDdWwwwwWww.......
....wwWwwwwWwwwwWwwwwWwwwwWwwwwWdDbDDDDDDDDDbDdDbDDDDDDDDDbDdWwwwwWww.......
....wwWwwwwWwwwwWwwwwWwwwwWwwwwWdDbbbbbbbbbbbDdDbbbbbbbbbbbDdWwwwwWww.......
....wwWwwwwWwwwwWwwwwWwwwwWwwwwWdDDDDDDDDDDDDDdDDDDDDDDDDDDDdWwwwwWww.......
....wwWwwwwWwwwwWwwwwWwwwwWwwwwWddddddddddddddddddddddddddddWwwwwWww.......
....ssssssssssssssssssssssssssssssssssssssssssssssssssssssssssssssssss.......
`;
// Le hangar grandit avec son niveau (data-niveau sur le groupe) :
// 1 — la porte de travers : de la rouille sur la tôle, la porte qui bâille, une planche qui manque ;
// 2 — un appentis contre le mur gauche, avec l'établi derrière la fenêtre ;
// 3 — l'atelier à toit en dents de scie sur la droite, et sa cheminée qui fume.
// 4 — le toit relevé d'un étage, sa rangée de vitres, et la cheminée qui a suivi.
// Tout est dans le groupe du hangar : la peinture (d-peinture) repeint aussi les ajouts.
const HANGAR_LEGEND = {
  r: 'toit', R: 'toit-clair', w: 'mur', W: 'mur-clair', d: 'porte', D: 'porte-clair', v: 'vitre', c: 'cheminee', b: 'bardage', s: 'seuil',
};
const hangarRust = g('class="niveau-1-seul"',
  [[246, 79, 3], [256, 76, 2], [262, 78, 2], [271, 80, 4], [251, 81, 3], [236, 81, 2]].map(([x, y, w]) => rect(x, y, w, 1, 'rouille')).join('')
  + rect(266, 87, 2, 11, 'porte-ombre') + rect(232, 90, 1, 5, 'porte-ombre'));
const LEAN_TO = `
...........RR
.........RRrr
.......RRrrrr
.....RRrrrrrr
...RRrrrrrrrr
.RRrrrrrrrrrr
wwwwwwwwwwwww
wWwwvvvwwWwww
wWwwvvvwwWwww
wwwwwwwwwwwww
wWwwwwwwwWwww
sssssssssssss
`;
const hangarLeanTo = g('class="niveau-2-plus"', sprite(213, 86, HANGAR_LEGEND, LEAN_TO));
const WORKSHOP = `
..RR.......RR.......RR.....
.RvR......RvR......RvR.....
RvvRRRRRRRvvRRRRRRRvvRRRRRR
rrrrrrrrrrrrrrrrrrrrrrrrrrr
wWwwwWwwwwWwwwwWwwwwWwwwwWw
wWwvvvvvwWwwwwWwvvvvvwWwwww
wWwvvvvvwWwwwwWwvvvvvwWwwww
wWwwwWwwwwWwwwwWwwwwWwwwwWw
wWwwwWwwddddddwwWwwwWwwwwWw
wWwwwWwwdDDDDdwwWwwwWwwwwWw
wWwwwWwwdDDDDdwwWwwwWwwwwWw
wWwwwWwwdDDDDdwwWwwwWwwwwWw
sssssssssssssssssssssssssss
`;
const hangarWorkshop = g('class="niveau-3-plus"', sprite(291, 85, HANGAR_LEGEND, WORKSHOP)
  + rect(312, 78, 2, 7, 'cheminee')
  + g('class="fumee"', rect(312, 74, 2, 2, 'fumee-a') + rect(314, 70, 3, 2, 'fumee-b') + rect(311, 66, 2, 2, 'fumee-a')));
// La neige sur le toit du hangar : la pente entière, tirée du dessin même du toit
// (lignes 2 à 10), avec une colonne d'ombre toutes les cinq.
const snowRoof = g('class="saisonnier hiver-seul"', sprite(222, 70, { n: 'neige', N: 'neige-ombre' },
  HANGAR_ART.split('\n').map((line, i) => (i >= 3 && i <= 11 ? line.replace(/[Rr]/g, (_, x) => (x % 5 === 0 ? 'N' : 'n')) : line.replace(/[^.]/g, '.'))).join('\n')));
const RAISED = `
..........cc....................
..........cc....................
........RRRRRRRRRRRRRRRR........
.....RRRrrrrRrrrrRrrrrRrRRR.....
..RRRrrrrRrrrrRrrrrRrrrrRrrrRRR.
RRrrrrRrrrrRrrrrRrrrrRrrrrRrrrRR
.wWwwwwWwwwwWwwwwWwwwwWwwwwWwww.
.wvvvvwvvvvwvvvvwvvvvwvvvvwvvvw.
.wvvvvwvvvvwvvvvwvvvvwvvvvwvvvw.
.wWwwwwWwwwwWwwwwWwwwwWwwwwWwww.
.wWwwwwWwwwwWwwwwWwwwwWwwwwWwww.
`;
// Le toit relevé se dessine après la neige du grand toit, et porte la sienne.
const hangarRaised = g('class="niveau-4-seul"', sprite(244, 65, HANGAR_LEGEND, RAISED)
  + g('class="saisonnier hiver-seul"', sprite(244, 65, { n: 'neige', N: 'neige-ombre' }, RAISED.split('\n').map((line, i) => (i >= 3 && i <= 6 ? line.replace(/[Rr]/g, (_, x) => (x % 5 === 0 ? 'N' : 'n')) : line.replace(/[^.]/g, '.'))).join('\n'))));
const hangar = g('class="hangar" id="scene-hangar"', sprite(222, 70, HANGAR_LEGEND, HANGAR_ART) + hangarRust + hangarLeanTo + hangarWorkshop + snowRoof + hangarRaised);

// L'enseigne : une planche au-dessus de la porte, le nom peint dessus.
const sign = g('class="enseigne cache" id="scene-enseigne"',
  rect(250, 82, 40, 7, 'planche') + rect(250, 82, 40, 1, 'planche-bord') + rect(250, 88, 40, 1, 'planche-bord')
  + `<text x="270" y="87.3" text-anchor="middle" font-size="4.2" textLength="36" lengthAdjust="spacingAndGlyphs" id="scene-enseigne-texte"></text>`);

// La manche à air : le mât, la toile, et la rayure blanche de la décoration (groupe à part, affiché à la pose).
const windsock = g('class="manche" id="scene-manche"', rect(160, 88, 1, 30, 'mat') + sprite(161, 89, { t: 'toile' }, `
tttttttt
tttttttt
ttttttt.
ttttttt.
`) + g('class="cache" id="scene-manche-raie"', rect(164, 90, 2, 2, 'toile-raie')));

// Les avions, un dessin par modèle, le nez à droite. Le biplan sert aussi au vol qui traverse la scène.
const BIPLANE = `
.....aaaaaaaaaaaaaaaaaa......
.....a..b..b..b..b..a........
...ffffffffffffffffffff.ee...
..fffffffffffffffffffffffpp..
..ff..aaaaaaaaaaaaaaaa..f.pp.
.......r.........r......f.pp.
......rrr.......rrr.....f....
`;
// Le Martinet : un monoplan bas, fin, une verrière, un seul sac.
const MONOPLANE = `
.e.........................
.ee........................
.eeffffffffffvvvfffffffff.p
..fffffffffffffffffffffffpp
.......aaaaaaaaaaaaaa....p.
..........r.......r........
`;
// Le Héron : une aile haute, trois moteurs, une carlingue en tôle ondulée.
const TRIMOTOR = `
........aaaaaaaaaaaaaaaaaaaaaaaaaa....
.e...........m...........m............
.ee.........mmp.........mmp...........
.eeffffffffffffffffffffffffffvvvfff.mm.
..fFfFfFfFfFfFfFfFfFfFfFfFfFfFfFfFffmmp
..fffffffffffffffffffffffffffffffff.mm.
...........h...........h..............
..........rrr.........rrr.............
`;
// Le Pic : une aile haute sur des haubans, des pneus ballons.
const HIGHWING = `
....aaaaaaaaaaaaaaaaaa...
......h...........h......
e......h.........h.......
eeffffffffffffffvvfff.p..
.fffffffffffffffffffffpp.
...h.................p...
..rrr...........rrr......
..rrr...........rrr......
`;
// Le Milan : un planeur. Des ailes plus longues que lui, une verrière, un patin, pas d'hélice.
const GLIDER = `
.e..aaaaaaaaaaaaaaaaaaaaaaaaa
.ee........h......h..........
.eeffffffffffffffffvvvff.....
.......ffffffffffffffffff....
............ssssssss.........
`;
// La Bernache : un long cou noir, un collier blanc, deux moteurs sur l'aile, une queue claire.
const GOOSE = `
....aaaaaaaaaaaaaaaaaaaaaaaaa...........
.e...........m..........m...............
.ee.........mmmp.......mmmp.............
.eee.ffffffffffffffffffffffff...........
.eefffFFffFFffFFffFFffFFffFFkknnnnnvv...
...fffffffffffffffffffffffffkknnnnnnnnn.
....ffffffffffffffffffffffff..nnnnnnnn..
...........h..........h.................
..........rrr........rrr................
`;
// Le Goéland : une coque au lieu des flotteurs, deux moteurs sur l'aile.
const GULL = `
.......aaaaaaaaaaaaaaaaaaaaaa.....
..............mp.......mp.........
.e............m.........m.........
.eeffffffffffffffffffffffvvff.....
..ccccccccccccccccccccccccccc.....
...cccccccccccccccccccccccc.......
.....s..................s.........
`;
const SEAPLANE = `
......aaaaaaaaaaaaaa......
......h....h....h...ee....
...ffffffffffffffffffff.pp
...fffffffffffffffffffffpp
.....h.......h........f.pp
...ssssssss..sssssssss....
`;
const PLANE_LEGEND = { a: 'aile', b: 'hauban', h: 'hauban', f: 'fuselage', F: 'tole', e: 'empennage', p: 'helice', r: 'roue', v: 'verriere', m: 'moteur', c: 'coque', s: 'flotteur', n: 'cou', k: 'collier' };
const LAND_MODELS = { grive: BIPLANE, martinet: MONOPLANE, heron: TRIMOTOR, pic: HIGHWING, milan: GLIDER, bernache: GOOSE };
const WATER_MODELS = { sterne: SEAPLANE, goeland: GULL };
// Une place de parking : tous les modèles y sont dessinés, un seul se montre (data-modele).
// « bottom » est la ligne des roues (ou de la ligne de flottaison) : chaque dessin y pose les siennes.
const place = (id, x, bottom, models) => g(`class="place" id="${id}"`,
  Object.entries(models).map(([m, art]) => g(`class="avion modele modele-${m}"`, sprite(x, bottom - art.split('\n').filter(Boolean).length + 1, PLANE_LEGEND, art))).join(''));
const parking = place('place-a', 186, 116, LAND_MODELS) + place('place-b', 250, 110, LAND_MODELS) + place('place-c', 82, 117, LAND_MODELS);
// L'avion en vol : le même principe, chaque modèle dessiné autour de son milieu, pour se retourner au retour.
const flying = g('class="place avion-vol cache" id="scene-avion-vol"', Object.entries({ ...LAND_MODELS, ...WATER_MODELS }).map(([m, art]) => {
  const rows = art.split('\n').filter(Boolean);
  return g(`class="avion modele modele-${m}"`, sprite(-Math.round(Math.max(...rows.map((r) => r.length)) / 2), -Math.round(rows.length / 2), PLANE_LEGEND, art));
}).join(''));

// ---- La rivière, le ponton, la Sterne ----
const river = g('class="riviere"', rect(0, 134, W, 10, 'eau') + rect(0, 134, W, 1, 'eau-bord')
  + [[14, 137, 10], [52, 140, 8], [96, 138, 12], [150, 141, 7], [204, 137, 10], [250, 140, 9], [296, 138, 8]].map(([x, y, w]) => rect(x, y, w, 1, 'reflet')).join(''));
const pontoon = g('class="ponton cache" id="scene-ponton"', sprite(0, 130, { p: 'planches', P: 'planches-clair', l: 'pilotis', b: 'bollard' }, `
..............b...
..............b...
pPpPpPpPpPpPpPpPp.
pppppppppppppppp..
..l.....l.....l...
..l.....l.....l...
..l.....l.....l...
`));
// Le second ponton (niveau 3) : un ponton flottant au milieu de la rivière, et sa place.
const pontoon2 = g('class="ponton cache" id="scene-ponton-2"', sprite(40, 139, { p: 'planches', P: 'planches-clair', b: 'bollard' }, `
.b..........b.
pPpPpPpPpPpPpP
`));
const mooring = place('place-eau-1', 20, 136, WATER_MODELS) + place('place-eau-2', 56, 142, WATER_MODELS);

// ---- Les décorations ----
const flowers = g('class="fleurs cache" id="scene-fleurs"', sprite(226, 92, { r: 'fleur', j: 'fleur2', v: 'feuilles', b: 'bac' }, `
r.j.r.j.r.j
vvvvvvvvvvv
bbbbbbbbbbb
`) + sprite(292, 92, { r: 'fleur', j: 'fleur2', v: 'feuilles', b: 'bac' }, `
j.r.j
vvvvv
bbbbb
`));
const bench = g('class="banc cache" id="scene-banc"', sprite(116, 108, { b: 'bois', p: 'pied' }, `
bbbbbbbbbbbbbb
p............p
bbbbbbbbbbbbbb
.p..........p.
.p..........p.
`));
const letterbox = g('class="boite cache" id="scene-boite"', sprite(28, 100, { b: 'boite-corps', f: 'fente', p: 'pied' }, `
.bbbb.
bbbbbb
bffffb
bbbbbb
..pp..
..pp..
..pp..
..pp..
`));
const lantern = g('class="lanterne cache" id="scene-lanterne"', sprite(30, 90, { m: 'mat', f: 'flamme', c: 'cage', h: 'halo' }, `
...hhhh...
..hccccch.
.hhcffffch
.hhcffffch
..hccccch.
...hmmh...
....mm....
....mm....
....mm....
....mm....
....mm....
....mm....
....mm....
....mm....
....mm....
....mm....
...mmmm...
`));
const appleTree = g('class="pommier cache" id="scene-pommier"', sprite(136, 84, { f: 'feuillage', c: 'feuillage-clair', p: 'pomme', t: 'tronc' }, `
.....cccc.....
...ccffffcc...
..cfffpffffc..
.cffffffffffc.
cffffffffpffff
cfffpfffffffff
.fffffffffff..
..fffpfffff...
....fffff.....
......tt......
......tt......
......tt......
......tt......
......tt......
`));
const flag = g('class="drapeau cache" id="scene-drapeau"', sprite(204, 80, { m: 'mat', v: 'vert', b: 'bleu', p: 'plume' }, `
mvvvvvvvvvvv
mvvvvvpvvvvv
mvvvvppvvvvv
mbbbbpbbbbbb
mbbbbbbbbbbb
m...........
m...........
m...........
m...........
m...........
m...........
m...........
m...........
m...........
m...........
m...........
m...........
m...........
m...........
m...........
m...........
m...........
m...........
m...........
m...........
m...........
`));
const cafe = g('class="cafe cache" id="scene-cafe"', sprite(60, 100, { u: 'parasol', U: 'parasol-clair', m: 'mat', t: 'table', p: 'pied', c: 'chaise' }, `
.....UUuuUUuuUU.....
...UUuuUUuuUUuuUU...
.........mm.........
.........mm.........
.........mm.........
.cc...tttttttt...cc.
.cc...tttttttt...cc.
.c......pppp......c.
.c......pppp......c.
`));

// ---- Le café : une cafetière sur une planche, puis le comptoir, puis la salle du soir (data-niveau) ----
// Les tables et le parasol de la décoration se posent devant, à droite.
const COFFEE_POT = `
...f......
....f.....
..mm......
..mmm.....
pppppppppp
.tt....tt.
.tt....tt.
.tt....tt.
`;
const COUNTER = `
...RRRRRRRRRRRRRRR...
..RrrrrrrrrrrrrrrrR..
.RrrrrrrrrrrrrrrrrrR.
RrrrrrrrrrrrrrrrrrrrR
.wwwwwwwwwwwwwwwwwww.
.wUUuuUUuuUUuuwwwwww.
.wUUuuUUuuUUuuwddddw.
.wvvvvvvvvvvvvwdvvdw.
.wvvvvvvvvvvvvwdvvdw.
.wvvvvvvvvvvvvwdvvdw.
.wppppppppppppwddddw.
.wbbBbbBbbBbbBwddddw.
.wbbBbbBbbBbbBwdddkw.
.wbbBbbBbbBbbBwddddw.
.sssssssssssssssssss.
`;
const EVENING_ROOM = `
...............cc....
...............cc....
...RRRRRRRRRRRRRRR...
..RrrrrrrrrrrrrrrrR..
.RrrrrrrrrrrrrrrrrrR.
RrrrrrrrrrrrrrrrrrrrR
.wwwwwwwwwwwwwwwwwww.
.wwvvvwwwvvvwwwvvvww.
.wwvvvwwwvvvwwwvvvww.
.wwvvvwwwvvvwwwvvvww.
.wwwwwwwwwwwwwwwwwww.
.bbbbbbbbbbbbbbbbbbb.
.wUUuuUUuuUUuuwwwwww.
.wUUuuUUuuUUuuwddddw.
.wvvvvvvvvvvvvwdvvdw.
.wvvvvvvvvvvvvwdvvdw.
.wvvvvvvvvvvvvwdvvdw.
.wppppppppppppwddddw.
.wbbBbbBbbBbbBwddddw.
.wbbBbbBbbBbbBwdddkw.
.wbbBbbBbbBbbBwddddw.
.sssssssssssssssssss.
`;
const cafeLegend = {
  r: 'cafe-toit', R: 'cafe-toit-clair', w: 'cafe-mur', v: 'cafe-vitre', d: 'cafe-porte', k: 'cafe-poignee', p: 'cafe-planche', b: 'cafe-bois', B: 'cafe-bois-clair',
  u: 'parasol', U: 'parasol-clair', s: 'tour-socle', c: 'cheminee', m: 'cafe-pot', t: 'cafe-tonneau', f: 'cafe-vapeur',
};
// La guirlande du soir : du toit au piquet, au-dessus des tables, une ampoule tous les trois pixels.
const garland = [[62, 95], [65, 96], [68, 97], [71, 97], [74, 96], [77, 95]].map(([x, y]) => rect(x, y, 1, 1, 'cafe-ampoule')).join('') + rect(79, 94, 1, 14, 'cafe-tonneau');
const comptoir = g('class="comptoir" id="scene-comptoir"',
  g('class="niveau-1-seul"', sprite(45, 100, cafeLegend, COFFEE_POT))
  + g('class="niveau-2-seul"', sprite(40, 93, cafeLegend, COUNTER))
  + g('class="niveau-3-seul"', sprite(40, 86, cafeLegend, EVENING_ROOM) + garland));

// ---- L'atelier : une caisse sous une bâche, puis la remise du mécano, puis le banc d'essai (data-niveau) ----
// Entre le pigeonnier et le hangar. L'hélice du banc tourne (deux dessins, en alternance).
const TOOLBOX = `
..ggggg...
.gGgggGg..
gGgggggGg.
gggggggggk
.bbbbbbbkk
.bBbbbBb..
`;
const SHED = `
..............cc...
..............cc...
...TTTTTTTTTTTcc...
..TtttttttttttttT..
.TttttttttttttttttT
TtttttttttttttttttT
.qqqqqqqqqqqqqqqqq.
.qQqqddddddddqqQqq.
.qqqqdfffffddqvvvq.
.qqQqdffoffddqvvvq.
.qqqqdfoooffdqvvvq.
.qQqqdkkkkkfdqqqqq.
.qqqqdfkfkffdqqQqq.
.sssssssssssssssss.
`;
const TEST_BENCH = `
..............cc...
..............cc...
..............cc...
.TTTTTTTTTTTTTccTT.
TtttttttttttttttttT
.qqqqqqqqqqqqqqqqq.
.qvvvqqqqqqqqqvvvq.
.qvvvqqqqqqqqqvvvq.
.qqqqqqqqqqqqqqqqq.
TTTTTTTTTTTTTTTTTTT
.qqqqqqqqqqqqqqqqq.
.qQqqddddddddqqQqq.
.qqqqdfffffddqvvvq.
.qqQqdffoffddqvvvq.
.qqqqdfoooffdqvvvq.
.qQqqdkkkkkfdqqqqq.
.qqqqdfkfkffdqqQqq.
.sssssssssssssssss.
`;
const shopLegend = {
  t: 'atelier-toit', T: 'atelier-toit-clair', q: 'atelier-brique', Q: 'atelier-brique-claire', d: 'atelier-porte', f: 'atelier-ombre', o: 'atelier-forge',
  v: 'atelier-vitre', k: 'atelier-fer', c: 'cheminee', s: 'tour-socle', g: 'atelier-bache', G: 'atelier-bache-claire', b: 'cafe-bois', B: 'cafe-bois-clair',
};
const propeller = g('class="helice-debout"', rect(192, 90, 1, 7, 'atelier-helice')) + g('class="helice-couchee"', rect(189, 93, 7, 1, 'atelier-helice')) + rect(192, 93, 1, 1, 'atelier-fer');
const atelier = g('class="atelier" id="scene-atelier"',
  g('class="niveau-1-seul"', sprite(187, 101, shopLegend, TOOLBOX))
  + g('class="niveau-2-seul"', sprite(183, 93, shopLegend, SHED))
  + g('class="niveau-3-seul"', sprite(183, 89, shopLegend, TEST_BENCH) + propeller));

// ---- La tour : un poteau, puis la vigie, puis la tour et son feu (data-niveau) ----
const POST = `
b
b
bb
b
b
b
b
b
b
b
b
b
b
b
`;
const LOOKOUT = `
.rrrrrrrrrrrrrr.
rrrrrrrrrrrrrrrr
.l............l.
.l............l.
.bbbbbbbbbbbbbb.
.b............b.
bbbbbbbbbbbbbbbb
.l..l......l..l.
.l..l.e....l..l.
.l..lx.e..xl..l.
.l..l.x.ex.l..l.
.l..l..x.ex...l.
.l..l.x..xe...l.
.l..lx....xe..l.
.l..l......le.l.
.l..l......l.el.
.l..l......l..l.
.l..l......l..l.
.l..l......l..l.
.l..l......l..l.
.l..l......l..l.
`;
const TOWER = `
.........ff.........
........mmmm........
....rrrrrrrrrrrr....
...rrrrrrrrrrrrrr...
..rrrrrrrrrrrrrrrr..
..wvvvvvvvvvvvvvvw..
..wvvvvwvvvvwvvvvw..
..wvvvvwvvvvwvvvvw..
..wwwwwwwwwwwwwwww..
...WwWwWwWwWwWwWw...
...wWwWwWwWwWwWwW...
...WwWwWwWwWwWwWw...
...wWwWwvvvwWwWwW...
...WwWwWvvvWwWwWw...
...wWwWwWwWwWwWwW...
...WwWwWwWwWwWwWw...
...wWwWwWwWwWwWwW...
...WwWwWwWwWwWwWw...
...wWwWwWwWwWwWwW...
...WwWwWwWwWwWwWw...
...wWwWwWwWwWwWwW...
...WwWwWwWwWwWwWw...
...wWwWwWwWwWwWwW...
...WwWwWwWwWwWwWw...
...wWwWwWwWwWwWwW...
...WwWwWwWwWwWwWw...
...wWwWwWwWwWwWwW...
...WwWwWwWwWwWwWw...
...wWwWwWwWwWwWwW...
...WwWwWwddWwWwWw...
...wWwWwWddwWwWwW...
...WwWwWwddWwWwWw...
...wWwWwWddwWwWwW...
...ssssssssssssss...
`;
const towerLegend = { b: 'tour-bois', r: 'tour-toit', l: 'tour-bois', e: 'tour-echelle', x: 'tour-croix', w: 'tour-mur', W: 'tour-mur-clair', v: 'tour-vitre', d: 'tour-porte', s: 'tour-socle', m: 'tour-lanterne', f: 'feu' };
const tower = g('class="tour" id="scene-tour"',
  g('class="niveau-1-seul"', sprite(98, 93, towerLegend, POST) + rect(99, 93, 4, 2, 'tour-drapeau'))
  + g('class="niveau-2-seul"', sprite(90, 86, towerLegend, LOOKOUT))
  + g('class="niveau-3-seul"', sprite(88, 73, towerLegend, TOWER)));
// Le pigeonnier sur son mât, entre la manche à air et le drapeau ; les ruches au pied du pommier.
const dovecote = g('class="pigeonnier cache" id="scene-pigeonnier"', sprite(172, 82, { r: 'tour-toit', w: 'pigeonnier-mur', k: 'pigeonnier-trou', b: 'tour-bois', m: 'mat', g: 'pigeon' }, `
...rr...
..rrrr.g
.rrrrrr.
rrrrrrrr
.wwwwww.
.wkwwkw.
.wwwwww.
bbbbbbbb
....m...
....m...
....m...
....m...
....m...
....m...
....m...
....m...
....m...
....m...
....m...
....m...
....m...
....m...
....m...
....m...
`));
const hives = g('class="ruches cache" id="scene-ruches"', sprite(139, 100, { r: 'paille', R: 'paille-clair', k: 'ruche-entree', s: 'tour-socle', a: 'abeille' }, `
.a........
.rR...rR..
rRrr.rRrr.
rrRr.rrRr.
rkrr.rrkr.
rrrr.rrrr.
ssss.ssss.
`));

// ---- Les saisons : ce qui n'apparaît qu'en leur temps (data-saison sur la page) ----
// Des flocons, en deux nappes qui ne tombent pas à la même vitesse.
const flake = (x, y) => rect(x, y, 1, 1, 'flocon');
const flakes = g('class="saisonnier hiver-seul flocons"',
  g('class="flocons-1"', [[12, 8], [40, 30], [66, 14], [93, 44], [121, 22], [148, 6], [175, 36], [203, 18], [231, 48], [258, 10], [286, 32], [312, 20], [28, 60], [84, 70], [140, 58], [196, 66], [252, 62], [304, 72]].map(([x, y]) => flake(x, y)).join(''))
  + g('class="flocons-2"', [[20, 20], [55, 50], [80, 4], [108, 36], [134, 12], [162, 52], [190, 28], [218, 6], [244, 40], [272, 16], [298, 54], [8, 42], [116, 66], [228, 74], [168, 78]].map(([x, y]) => flake(x, y)).join('')));
// Des feuilles rousses qui tombent des arbres, à l'automne.
const leaf = (x, y, c) => rect(x, y, 2, 1, c);
const leaves = g('class="saisonnier automne-seul feuilles-tombantes"',
  [[10, 100, 'feuille-a'], [24, 96, 'feuille-b'], [122, 101, 'feuille-a'], [130, 97, 'feuille-b'], [140, 103, 'feuille-a'], [16, 106, 'feuille-b'], [126, 108, 'feuille-a'], [60, 112, 'feuille-b'], [200, 115, 'feuille-a'], [96, 117, 'feuille-b']]
    .map(([x, y, c]) => leaf(x, y, c)).join(''));
// Les vergers en fleur, au printemps : des pétales sur les deux feuillus du premier plan.
const blossom = (x0, y0) => [[2, 1], [5, 0], [8, 2], [1, 3], [4, 2], [7, 4], [9, 3], [3, 5], [6, 5], [5, 3]].map(([x, y], i) => rect(x0 + x, y0 + y, 1, 1, i % 3 ? 'petale' : 'petale-clair')).join('');
const blossoms = g('class="saisonnier printemps-seul"', blossom(6, 90) + blossom(118, 92));
// L'été : des boutons d'or dans le pré.
const buttercups = g('class="saisonnier ete-seul"', [[14, 109], [37, 113], [69, 108], [107, 112], [153, 109], [182, 114], [221, 110], [246, 113], [279, 108], [301, 112]].map(([x, y]) => rect(x, y, 1, 1, 'bouton-or')).join(''));

const svg = `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMax slice" shape-rendering="crispEdges">
${sky}
<g class="etoiles">${stars}</g>
${astre}
${clouds}
${farHills}
${farTrees}
${hills}
${vegetation}
${blossoms}
${ground}
${buttercups}
${grass}
${path}
${cross}
${runway}
${runwayLong}
${tower}
${hangar}
${sign}
${flowers}
${flag}
${windsock}
${appleTree}
${hives}
${dovecote}
${lantern}
${letterbox}
${bench}
${comptoir}
${atelier}
${cafe}
${parking}
${river}
${pontoon}
${pontoon2}
${mooring}
${leaves}
${flakes}
${flying}
</svg>`;


// ---- Les vignettes des régions : 160 × 48, une par route, dans la section « Les routes » ----
const VW = 160; const VH = 48;
function vignette(id, inner) {
  return `<template id="vignette-${id}"><svg class="vignette vignette-${id}" viewBox="0 0 ${VW} ${VH}" preserveAspectRatio="xMidYMid slice" shape-rendering="crispEdges" aria-hidden="true">${inner}</svg></template>`;
}
// Vallées de Brume : collines douces, brume basse, un village, la croix.
const vBrume = vignette('brume',
  rect(0, 0, VW, 30, 'v-ciel') + rect(0, 22, VW, 8, 'v-brume')
  + sprite(0, 14, { h: 'v-colline-loin' }, '......hhhhhhhhhhhhhhhh..............hhhhhhhhhhhhhhhhhhhhhhhhhh....................hhhhhhhhhhhhhhhhhhhhhhhhh.........................hhhhhhhhhhhhhhhh\n..hhhhhhhhhhhhhhhhhhhhhhhhhh....hhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhh........hhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhh..........hhhhhhhhhhhhhhhhhhhhhhhhhhhh\nhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhh')
  + rect(0, 30, VW, 18, 'v-sol')
  + sprite(100, 20, { m: 'v-mur', t: 'v-toit', f: 'v-fenetre' }, '...tttttt...\n..tttttttt..\n.tttttttttt.\n.mmmmmmmmmm.\n.mmfmmmmfmm.\n.mmmmmmmmmm.\n.mmmmmmmmmm.')
  + sprite(118, 24, { m: 'v-mur', t: 'v-toit' }, '.ttttt.\nttttttt\n.mmmmm.\n.mmmmm.\n.mmmmm.')
  + sprite(20, 24, { f: 'feuillage', c: 'feuillage-clair', t: 'tronc' }, '..cc..\n.cffc.\ncfffff\n.ffff.\n..tt..\n..tt..')
  + sprite(42, 26, { f: 'feuillage', t: 'tronc' }, '.ff.\nffff\n.tt.')
  + sprite(70, 30, { c: 'v-croix' }, '.c.\nccc\n.c.\n.c.\n.c.')
  + [8, 56, 88, 134, 150].map((x) => rect(x, 36 + (x % 3), 2, 1, 'herbe')).join(''));
// Côte de Saline : marais salants blancs, la mer, le phare.
const vSaline = vignette('saline',
  rect(0, 0, VW, 26, 'v-ciel-saline') + rect(0, 26, VW, 22, 'v-mer')
  + [[6, 30, 10], [40, 34, 8], [90, 29, 12], [130, 36, 9], [60, 42, 7], [150, 31, 6]].map(([x, y, w]) => rect(x, y, w, 1, 'v-reflet')).join('')
  + sprite(0, 20, { s: 'v-sel', d: 'v-digue', e: 'v-eau-sel' }, 'ssssssssssssssssssssssssssssssssssss....\nsdddddddddsdddddddddsdddddddddsddddd....\nsdeeeeeeedsdeeeeeeedsdeeeeeeedsdeeed....\nsdeeeeeeedsdeeeeeeedsdeeeeeeedsdeeed....\nsdddddddddsdddddddddsdddddddddsddddd....\nssssssssssssssssssssssssssssssssssss....\n..........................................\n..........................................')
  + sprite(120, 6, { p: 'v-phare', b: 'v-phare-bande', l: 'v-lumiere', r: 'v-rocher' }, '...ll...\n..llll..\n...pp...\n...bb...\n...pp...\n...bb...\n...pp...\n..pppp..\n.rrrrrr.\nrrrrrrrr')
  + sprite(70, 18, { a: 'aile', f: 'fuselage', s: 'flotteur' }, '..aaaaaa..\n.ffffffff.\n..s....s..')
  + sprite(28, 36, { b: 'v-barque' }, 'b....b\nbbbbbb\n.bbbb.'));
// Archipel des Lanternes : nuit, îles basses, lanternes et leurs reflets.
const vArchipel = vignette('archipel',
  rect(0, 0, VW, 28, 'v-nuit') + rect(0, 28, VW, 20, 'v-mer-nuit')
  + [[10, 4], [27, 9], [48, 3], [70, 7], [95, 5], [118, 10], [140, 4], [155, 8], [33, 15], [84, 13], [128, 16]].map(([x, y]) => rect(x, y, 1, 1, 'etoile-vignette')).join('')
  + sprite(134, 4, { m: 'v-lune' }, '.mmmm.\nmmmmmm\nmmmmmm\n.mmmm.')
  + sprite(0, 24, { i: 'v-ile' }, '....iiiiiiii................iiiiiiiiiiiiii..........................iiiiiiiiii.................iiiiiiiiiiiiiiii..........\n..iiiiiiiiiiii............iiiiiiiiiiiiiiiiii......................iiiiiiiiiiiiii..............iiiiiiiiiiiiiiiiiiii......\niiiiiiiiiiiiiiii........iiiiiiiiiiiiiiiiiiiiii..................iiiiiiiiiiiiiiiiii..........iiiiiiiiiiiiiiiiiiiiiiii....')
  + [[12, 20], [36, 18], [52, 21], [76, 20], [104, 18], [122, 21], [144, 19]].map(([x, y]) => sprite(x, y, { l: 'v-lanterne', h: 'v-halo', p: 'v-piquet' }, '.h.\nhlh\n.h.\n.p.\n.p.\n.p.') + rect(x + 1, 29, 1, 3, 'v-reflet-lanterne')).join('')
  + sprite(60, 8, { a: 'aile', f: 'fuselage', s: 'flotteur' }, '..aaaaaa..\n.ffffffff.\n..s....s..'));
// Forêt de Cuivre : une hêtraie rousse, la fumée des charbonniers, le clocher de
// Sonnefeuille au toit vert-de-gris, et le Pic posé dans la clairière.
const CROWN = [
  '....cccccc....',
  '..cckkkkkkcc..',
  '.ckkkkkkkkkkc.',
  'ckkkkkkkkkkkkc',
  'kkkkkkkkkkkkks',
  'kkkkkkkkkkkkss',
  '.kkkkkkkkkksss',
  '..sskkkkkssss.',
  '....sssssss...',
].join('\n');
const crown = (x, y) => sprite(x, y, { c: 'v-cime-claire', k: 'v-cime', s: 'v-cime-sombre' }, CROWN) + rect(x + 6, y + 9, 2, 48 - y - 9, 'v-tronc');
const vCuivre = vignette('cuivre',
  rect(0, 0, VW, 24, 'v-ciel-cuivre') + rect(0, 16, VW, 8, 'v-brume-cuivre')
  + sprite(0, 18, { h: 'v-cime-loin' }, '...hhhh......hhhhhh....hhhh.....hhhhhh......hhhhh.....hhhh......hhhhhh.....hhhhh......hhhh....hhhhhh......hhhh.....hhhhhh.....hhhh......hhhhh....hhh\n.hhhhhhhh..hhhhhhhhhh.hhhhhhh.hhhhhhhhhh..hhhhhhhhh.hhhhhhhh..hhhhhhhhhh.hhhhhhhhh..hhhhhhh.hhhhhhhhhh..hhhhhhhh.hhhhhhhhhh.hhhhhhh...hhhhhhhhh.hhhhhhh\nhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhh')
  + rect(0, 21, VW, 17, 'v-foret-fond')
  + sprite(0, 21, { d: 'v-foret-ombre' }, ['d.d.', '.d.d'].map((m) => m.repeat(VW / 4)).join('\n'))
  + [2, 15, 27, 41, 58, 70, 84, 96, 112, 125, 139, 151].map((x) => rect(x, 26 + (x % 5), 1, 12, 'v-tronc-loin')).join('')
  + sprite(128, 4, { g: 'v-toit-vert', s: 'v-clocher', b: 'v-baie' }, '...gg...\n..gggg..\n.gggggg.\ngggggggg\n.ssssss.\n.sbssbs.\n.ssssss.\n.ssssss.\n.ssssss.\n.ssssss.\n.ssssss.\n.ssssss.\n.ssssss.\n.ssssss.\n.ssssss.\n.ssssss.\n.ssssss.\n.ssssss.\n.ssssss.\n.ssssss.')
  + sprite(14, 2, { f: 'v-fumee' }, '.......ff.\n......f...\n.....ff...\n......ff..\n.......f..\n......ff..\n.....ff...\n.....f....\n......f...\n.....ff...\n....ff....\n.....f....\n....ff....\n....f.....\n.....f....\n....ff....\n....f.....\n....f.....\n...ff.....\n....f.....\n....f.....')
  + rect(0, 38, VW, 10, 'v-sous-bois') + rect(56, 36, 52, 12, 'v-clairiere') + rect(54, 38, 56, 10, 'v-clairiere')
  + [[-4, 24], [7, 21], [19, 25], [31, 22], [43, 26], [106, 25], [118, 21], [131, 24], [144, 22], [154, 26]].map(([x, y]) => crown(x, y)).join('')
  + [[60, 44], [66, 41], [71, 46], [89, 43], [97, 45], [102, 40], [84, 47], [63, 47]].map(([x, y]) => rect(x, y, 1, 1, 'v-feuille')).join('')
  + sprite(72, 33, { a: 'v-aile', h: 'v-hauban', f: 'v-fuselage', e: 'v-empennage', p: 'v-helice', r: 'v-roue' }, 'aaaaaaaaaaaaaa..\n...h......h.....\n...h......h.....\n.pfffffffffffe..\n..ffffffffff.ee.\n...r.......r....'));
// Hauts-Plateaux d'Ocre : une falaise rouge à bandes jaunes, un village taillé dedans, une
// auberge sur sa corniche, trois moulins sur le plateau, et un planeur dans le ciel violet.
const MILL = [
  'a.......a',
  '.a.....a.',
  '..a...a..',
  '...a.a...',
  '...tat...',
  '..tatat..',
  '..a.m.a..',
  '.a.mmm.a.',
  'a..mmm..a',
  '...mfm...',
  '...mmm...',
  '..mmmmm..',
  '..mmmmm..',
].join('\n');
const mill = (x, y) => sprite(x, y, { a: 'v-aile-moulin', t: 'v-toit-moulin', m: 'v-moulin', f: 'v-fenetre' }, MILL);
const step = (x, y, w, h) => rect(x, y, w, h, 'v-falaise') + rect(x, y, w, 1, 'v-falaise-haut');
const vOcre = vignette('ocre',
  rect(0, 0, VW, 26, 'v-ciel-ocre') + rect(0, 14, VW, 12, 'v-soir-ocre') + rect(0, 20, VW, 10, 'v-lueur-ocre') + rect(0, 30, VW, 18, 'v-mesa')
  + [[0, 24, 26], [30, 22, 20], [54, 25, 30], [92, 23, 16], [112, 25, 48]].map(([x, y, w]) => rect(x, y, w, 30 - y, 'v-mesa')).join('')
  // La falaise de gauche, en marches, et ses bandes d'ocre jaune.
  + step(0, 10, 34, 38) + step(34, 17, 9, 31) + step(43, 27, 8, 21) + step(51, 35, 7, 13)
  + [[0, 16, 34], [0, 25, 43], [0, 33, 51], [0, 41, 58]].map(([x, y, w]) => rect(x, y, w, 2, 'v-ocre-jaune')).join('')
  + [[6, 19], [12, 19], [20, 19], [27, 20], [4, 28], [14, 28], [23, 28], [35, 28], [10, 36], [30, 36], [42, 36]].map(([x, y]) => rect(x, y, 2, 3, 'v-porte')).join('')
  + [[12, 19], [23, 28], [42, 36]].map(([x, y]) => rect(x, y, 2, 2, 'v-fenetre')).join('')
  // L'auberge, au bord du vide, sa lampe allumée.
  + sprite(20, 3, { t: 'v-toit-moulin', m: 'v-moulin', f: 'v-fenetre' }, '.tttttttt.\ntttttttttt\n.mmmmmmmm.\n.mfmmmmfm.\n.mmmmmmmm.\n.mmmmmmmm.\n.mmmmmmmm.')
  // Le plateau de droite, et ses moulins.
  + rect(58, 38, VW - 58, 10, 'v-plateau') + rect(58, 38, VW - 58, 1, 'v-falaise-haut')
  + rect(92, 33, VW - 92, 15, 'v-plateau') + rect(92, 33, VW - 92, 1, 'v-falaise-haut')
  + mill(98, 20) + mill(118, 20) + mill(140, 20)
  + [[64, 42], [78, 44], [88, 41], [104, 40], [116, 44], [131, 39], [150, 42]].map(([x, y]) => rect(x, y, 3, 1, 'v-ocre-jaune')).join('')
  // Le Milan : de longues ailes, pas d'hélice.
  + sprite(60, 7, { a: 'v-aile', f: 'v-planeur', e: 'v-empennage' }, 'aaaaaaaaaaaaaaaaaaaaaa..\n.........fff.........e..\n........fffffffffffffee.\n.........ffff...........'));
// Désert de Verre : une plaine de verre qui rend tout ce qu'on lui montre. L'horizon coupe
// l'image en deux, et chaque chose y est deux fois : la Soufflerie, le phare, la Bernache.
const HORIZON = 26;
/** Un dessin posé sur l'horizon, et son reflet dessous, tassé et assourdi. */
const mirrored = (x, base, legend, art) => {
  const rows = art.split('\n');
  const echo = Object.fromEntries(Object.entries(legend).map(([k, c]) => [k, `${c} v-echo`]));
  const under = [...rows].reverse().filter((_, i) => i % 4 !== 3);
  return sprite(x, HORIZON - base - rows.length, legend, art) + sprite(x, HORIZON + base, echo, under.join('\n'));
};
const vVerre = vignette('verre',
  rect(0, 0, VW, HORIZON, 'v-ciel-verre') + rect(0, 14, VW, 12, 'v-lueur-verre') + rect(0, HORIZON, VW, VH - HORIZON, 'v-verre') + rect(0, 40, VW, 8, 'v-verre-proche')
  // Le soleil, bas sur l'horizon, et sa traînée.
  + sprite(70, 13, { s: 'v-soleil' }, '....sssss....\n..sssssssss..\n.sssssssssss.\n.sssssssssss.\nsssssssssssss\nsssssssssssss\nsssssssssssss\nsssssssssssss\nsssssssssssss\nsssssssssssss\n.sssssssssss.\n.sssssssssss.\n..sssssssss..')
  + [[70, 27, 13], [72, 29, 10], [69, 31, 14], [73, 34, 7], [71, 37, 11], [74, 41, 6], [72, 45, 9]].map(([x, y, w]) => rect(x, y, w, 1, 'v-soleil')).join('')
  // Les dunes, très loin : le sable commence où le verre finit.
  + sprite(0, 23, { d: 'v-dune' }, '......dddddddddd..................dddddddd......\n..dddddddddddddddddd..........dddddddddddddddd..\ndddddddddddddddddddddddddddddddddddddddddddddddd') + sprite(96, 23, { d: 'v-dune' }, '..........ddddddddddd...........................ddddddd.........\n.....dddddddddddddddddddd..................dddddddddddddddd.....\ndddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddd')
  // La Soufflerie : la halle, sa verrière, ses deux cheminées, un four ouvert.
  + mirrored(10, 0, { c: 'v-cheminee', t: 'v-verriere', m: 'v-halle', f: 'v-four' }, '....cc........cc......\n....cc........cc......\n....cc........cc......\n....cc.tttttt.cc......\n..tttttttttttttttttt..\n.tttttttttttttttttttt.\nmmmmmmmmmmmmmmmmmmmmmm\nmmffmmmmffmmmmffmmmmmm\nmmffmmmmffmmmmffmmmmmm\nmmffmmmmffmmmmffmmmmmm')
  + sprite(15, 5, { f: 'v-fumee-verre' }, '....ff....fff.\n...ff....ff...\n..ff....ff....\n..f.....f.....\n.ff....ff.....\n.f.....f......\nff....ff......\nf.....f.......')
  // Le phare sans la mer.
  + mirrored(128, 0, { p: 'v-phare', b: 'v-phare-bande', l: 'v-lumiere', r: 'v-dune' }, '...ll...\n..llll..\n..pppp..\n...pp...\n...bb...\n...bb...\n...pp...\n...pp...\n...bb...\n...bb...\n...pp...\n...pp...\n..pppp..\n..pppp..\n.rrrrrr.')
  + rect(136, 11, 24, 1, 'v-faisceau') + rect(140, 10, 20, 1, 'v-faisceau') + rect(140, 12, 20, 1, 'v-faisceau') + rect(148, 9, 12, 1, 'v-faisceau') + rect(148, 13, 12, 1, 'v-faisceau')
  // La Bernache, et l'avion d'en bas.
  + mirrored(92, 8, { a: 'v-aile-bernache', f: 'v-corps-bernache', n: 'v-cou-bernache', k: 'v-collier-bernache', e: 'v-collier-bernache' }, '...aaaaaaaaaaaa......\ne......n....n........\neefffffffffffknnnnn..\n..fffffffffffknnnnnnn')
  // Quelques éclats, là où la lumière accroche.
  + [[4, 43], [30, 45], [52, 39], [104, 44], [120, 46], [150, 42], [44, 46], [60, 34]].map(([x, y]) => rect(x, y, 3, 1, 'v-eclat')).join(''));
// Grand Blanc : presque rien, exprès. Une plaine de glace, un village dont on ne voit que les
// tuyaux de poêle, un attelage qui passe, et tout au bout la fenêtre de la Veilleuse. La nuit,
// une aurore se lève au-dessus ; le jour, on ne la voit pas.
const PIPE = '.hhh.\n.....\n.tt..\n.tt..\n.tt..\n.tt..\n.tt..\n.tt..';
const pipe = (x, y, puff) => sprite(x, y, { h: 'v-tuyau', t: 'v-tuyau' }, PIPE) + sprite(x + 1, y - puff.split('\n').length, { f: 'v-fumee-blanc' }, puff);
const vBlanc = vignette('blanc',
  rect(0, 0, VW, 30, 'v-ciel-blanc') + rect(0, 20, VW, 10, 'v-lueur-blanc')
  // L'aurore : un rideau qui ondule, et qui ne se voit que la nuit.
  + Array.from({ length: 48 }, (_, i) => {
    const y = Math.round(6 + 3 * Math.sin(i / 5) + 1.5 * Math.sin(i / 2.3)); const h = Math.round(5 + 3 * Math.sin(i / 3.1 + 1));
    return rect(8 + 3 * i, y, 3, 2, 'v-aurore') + rect(8 + 3 * i, y + 2, 3, h, 'v-aurore-bas');
  }).join('')
  // Les blocs de La Glacière, très loin.
  + sprite(58, 20, { g: 'v-glace', c: 'v-glace-claire' }, '......ccc...................cccc....\n.ccc..ggg..ccccc......ccc...gggg....\n.ggg.cgggc.ggggg.ccc..ggg.ccgggg.cc.\n.gggcggggggggggg.ggg.cggg.gggggg.gg.\ncgggggggggggggggcgggcggggcggggggcggc\ngggggggggggggggggggggggggggggggggggg')
  // La plaine, et ses congères.
  + rect(0, 26, VW, VH - 26, 'v-neige')
  + sprite(0, 25, { n: 'v-neige' }, '......nnnnnnnnnnnnn...................\n..nnnnnnnnnnnnnnnnnnnnnnnnnn..........')
  + [[4, 32, 26], [40, 30, 30], [84, 31, 34], [128, 33, 28], [20, 38, 40], [74, 41, 44], [122, 44, 32], [2, 45, 30]].map(([x, y, w]) => rect(x, y, w, 1, 'v-neige-ombre')).join('')
  // Les Cheminées : le village est dessous.
  + pipe(10, 24, '...ff.\n..ff..\n..f...\n.ff...\n.f....') + pipe(20, 27, '..f..\n.ff..\n.f...') + pipe(29, 23, '....ff\n...ff.\n..ff..\n..f...\n.ff...\n.f....') + pipe(39, 28, '..ff.\n.ff..\n.f...')
  + sprite(8, 32, { o: 'v-neige-ombre' }, '.ooooooo...ooooooo..ooooooo...oooooooo')
  // L'attelage : quatre chiens, le meneur debout à l'arrière, et le courrier devant lui.
  + rect(70, 37, 30, 1, 'v-trait') + [64, 73, 82, 91].map((x) => sprite(x, 35, { d: 'v-chien' }, 'd.....\ndd...d\n.dddd.\n.d..d.')).join('')
  + sprite(100, 31, { s: 'v-traineau', c: 'v-colis', m: 'v-meneur', t: 'v-visage' }, '.........tt.\n.........tt.\n........mmm.\n..cccc..mmm.\n.ccccccmmmm.\n.cccccc.mmm.\ns.......mm..\nssssssssssss')
  // La Veilleuse : une maison, une fenêtre, et la lumière qui en sort.
  + sprite(130, 20, { n: 'v-neige', r: 'v-toit-blanc', m: 'v-mur-blanc', f: 'v-fenetre-veilleuse', p: 'v-tuyau' }, '............pp..\n............pp..\n...nnnnnnnnnpp..\n..nnnnnnnnnnnnn.\n.nnnnnnnnnnnnnnn\n.rrrrrrrrrrrrrrr\n..mmmmmmmmmmmmm.\n..mffmmmmmmmmmm.\n..mffmmmmmmmmmm.\n..mffmmmmmmmmmm.\n..mmmmmmmmmmmmm.\n.nnnnnnnnnnnnnnn')
  + rect(118, 27, 14, 3, 'v-lueur-veilleuse') + rect(110, 28, 8, 1, 'v-lueur-veilleuse') + rect(124, 32, 10, 2, 'v-lueur-veilleuse'));
const vignettes = vBrume + vSaline + vArchipel + vCuivre + vOcre + vVerre + vBlanc;

const html = readFileSync(page, 'utf8');
const start = html.indexOf('<!-- scene:start -->'); const end = html.indexOf('<!-- scene:end -->');
if (start < 0 || end < 0) throw new Error('repères scene:start / scene:end introuvables dans aerodrome.html');
const next = html.slice(0, start) + '<!-- scene:start -->\n      ' + svg.replace(/\n/g, '\n      ') + '\n      ' + vignettes + '\n      ' + html.slice(end);
writeFileSync(page, next);
process.stdout.write(`scène : ${(svg.match(/<rect/g) ?? []).length} rectangles\n`);
