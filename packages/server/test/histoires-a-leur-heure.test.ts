/**
 * Chaque scène attend ce qu'elle raconte (27 décembre 2026).
 *
 * Une histoire ne s'ouvrait qu'aux vols faits ensemble. Avec sept régions et vingt pilotes
 * qui passent au café dans un ordre fixe, on pouvait entendre Teodor rentrer d'une île où
 * personne n'était encore allé, ou Hedda parler à un pilote qui n'était pas là. Une scène dit
 * maintenant ce dont elle a besoin (`needs`) : une page de l'album, un autre pilote. Et une
 * soirée au café qui continue l'histoire de quelqu'un attend qu'il l'ait finie (`after`).
 */
import { describe, expect, it } from 'vitest';
import { storyWaits } from '../src/game/sim.ts';
import { findPilot, WORLD } from '../src/world/index.ts';
import type { PilotTemplate, StoryScene } from '../src/world/types.ts';
import { EVENING_AFFINITY } from '../src/world/soirees.ts';
import { sessionCookie, testApp } from './helpers.ts';

const scenes = WORLD.pilots.flatMap((pilot) => pilot.story.scenes.map((scene, i) => ({ pilot, scene, nom: `${pilot.id} ${i + 1}` })));
const echappe = (x: string) => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
/** Le mot entier, en français : « Pic » n'est pas dans « Pictons ». */
const nomme = (texte: string, nom: string) => new RegExp(`(^|[^\\p{L}-])${echappe(nom)}(?![\\p{L}-])`, 'u').test(texte);
const sansArticle = (nom: string) => nom.replace(/^(La |Le |Les |L')/, '');
const prenom = (p: PilotTemplate) => p.name.fr.split(' ')[0]!;
const dit = (scene: StoryScene, qui?: string) => scene.lines.filter((l) => qui === undefined || l.who === qui).map((l) => l.text.fr).join(' ');

describe('ce que les scènes attendent', () => {
  it('des pages et des pilotes qui existent, et jamais la page que la scène collerait', () => {
    for (const { pilot, scene, nom } of scenes) {
      for (const id of scene.needs?.pages ?? []) expect(WORLD.stamps.some((s) => s.id === id), `${nom} : ${id}`).toBe(true);
      for (const id of scene.needs?.pilots ?? []) {
        expect(findPilot(id), `${nom} : ${id}`).toBeDefined();
        expect(id, `${nom} s'attend lui-même`).not.toBe(pilot.id);
      }
    }
    // La page « Une histoire » se gagne avec n'importe quelle première scène : Prosper est là le premier jour.
    expect(findPilot('prosper')!.story.scenes.every((s) => s.needs === undefined)).toBe(true);
  });

  it("un pilote que la scène nomme est dans la compagnie (Prosper y est depuis le premier jour)", () => {
    for (const { pilot, scene, nom } of scenes) {
      const nommes = WORLD.pilots.filter((p) => p.id !== pilot.id && !p.starter && nomme(dit(scene), prenom(p))).map((p) => p.id);
      for (const id of nommes) expect(scene.needs?.pilots ?? [], `${nom} nomme ${id}`).toContain(id);
    }
  });

  it("une escale où la scène se passe a reçu son courrier, ou sa route est ouverte", () => {
    for (const { scene, nom } of scenes) {
      // Le récit, sans les paroles rapportées : on peut parler d'un endroit où l'on n'est pas allé.
      const recit = dit(scene, 'narrator').replace(/«[^»]*»/g, '');
      for (const d of WORLD.destinations.filter((x) => x.region !== 'brume' && nomme(recit, sansArticle(x.name.fr)))) {
        expect([`s-${d.id}`, `s-route-${d.region}`].some((id) => scene.needs?.pages?.includes(id)), `${nom} se passe à ${d.name.fr}`).toBe(true);
      }
    }
  });

  it("aucune scène ne suppose un avion acheté, ni une saison : elle peut s'ouvrir n'importe quand", () => {
    // La Grive est là le premier jour. Les autres avions s'achètent ; la saison est celle du calendrier.
    const avions = WORLD.planes.filter((p) => p.id !== 'grive').map((p) => p.name.fr.split(' ')[0]!);
    for (const { scene, nom } of scenes) {
      for (const a of avions) expect(nomme(dit(scene), a), `${nom} nomme l'avion ${a}`).toBe(false);
      expect(/\b(hiver|printemps|automne|janvier|février|avril|juin|juillet|août|septembre|octobre|novembre|décembre)\b/i.test(dit(scene, 'narrator')), `${nom} : le récit nomme une saison`).toBe(false);
    }
  });

  it('attendent la page et le pilote qui manquent, puis plus rien', () => {
    const hedda = findPilot('hedda')!;
    expect(storyWaits(hedda, 0, [], ['prosper', 'hedda'])).toEqual([
      { scene: 1, pages: ['s-ile-du-bout'], pilots: ['teodor'] },
      { scene: 2, pages: ['s-sainte-lueur'], pilots: ['solenn'] },
    ]);
    expect(storyWaits(hedda, 0, ['s-ile-du-bout'], ['prosper', 'hedda', 'solenn'])).toEqual([
      { scene: 1, pages: [], pilots: ['teodor'] },
      { scene: 2, pages: ['s-sainte-lueur'], pilots: [] },
    ]);
    expect(storyWaits(hedda, 0, ['s-ile-du-bout', 's-sainte-lueur'], ['prosper', 'hedda', 'teodor', 'solenn'])).toEqual([]);
  });

  it("une histoire s'écoute dans l'ordre : tant que la deuxième scène attend, la troisième attend avec elle", () => {
    // Rosalie : la deuxième scène a besoin de Solenn, la troisième de rien.
    const rosalie = findPilot('rosalie')!;
    expect(rosalie.story.scenes[2]!.needs).toBeUndefined();
    expect(storyWaits(rosalie, 0, [], ['prosper', 'rosalie'])).toEqual([{ scene: 1, pages: [], pilots: ['solenn'] }, { scene: 2, pages: [], pilots: [] }]);
    expect(storyWaits(rosalie, 0, [], ['prosper', 'rosalie', 'solenn'])).toEqual([]);
    // Et la première de Gaspard, qui attend la route de la Forêt, retient les deux autres.
    expect(storyWaits(findPilot('gaspard')!, 0, [], ['prosper', 'hedda', 'gaspard']).map((w) => w.scene)).toEqual([0, 1, 2]);
  });

  it('une scène déjà lue reste ouverte, même si ce qu\'elle raconte manque', () => {
    expect(storyWaits(findPilot('hedda')!, 2, [], ['prosper', 'hedda']).map((w) => w.scene)).toEqual([2]);
    expect(storyWaits(findPilot('hedda')!, 3, [], ['prosper', 'hedda'])).toEqual([]);
  });
});

async function compagnie() {
  const t = await testApp();
  await t.json('POST', '/v1/auth/register', { email: 'regis@example.test', nickname: 'Régis', locale: 'fr', ageConfirmed: true, acceptTerms: true });
  const cookie = sessionCookie(await t.json('POST', '/v1/auth/verify', { token: t.lastToken() }));
  await t.json('POST', '/v1/company', { name: 'Brume & Cie' }, cookie);
  const { id } = t.ctx.db.prepare('SELECT id FROM companies').get() as { id: string };
  const embaucher = (pilote: string, vols: number) => t.ctx.db.prepare('INSERT INTO company_pilots (id, company_id, pilot, affinity, hired_at) VALUES (?, ?, ?, ?, ?)').run(`p-${pilote}`, id, pilote, vols, t.ctx.now());
  return { ...t, cookie, id, embaucher };
}

describe('une histoire qui attend, dans le jeu', () => {
  it("reste fermée malgré les vols, le dit à la page, et s'ouvre quand tout est là", async () => {
    const t = await compagnie();
    const { cookie, id, embaucher } = t;
    const lire = async (scene: number) => (await t.json('GET', `/v1/company/pilots/hedda/story/${scene}`, undefined, cookie));
    const attend = async () => ((await t.json('GET', '/v1/company', undefined, cookie)).json() as { pilots: { pilot: string; waits: unknown[] }[] }).pilots.find((p) => p.pilot === 'hedda')!.waits;

    embaucher('hedda', 7);
    expect((await lire(0)).statusCode).toBe(200);
    // Sept vols : la deuxième scène aurait dû s'ouvrir, mais elle rentre d'une île, et Teodor l'écoute.
    expect((await lire(1)).statusCode).toBe(403);
    expect((await lire(1)).json()).toEqual({ error: 'scene_locked' });
    expect(await attend()).toEqual([{ scene: 1, pages: ['s-ile-du-bout'], pilots: ['teodor'] }, { scene: 2, pages: ['s-sainte-lueur'], pilots: ['solenn'] }]);
    // L'affinité garde sa réponse à elle : la troisième demande douze vols.
    expect((await lire(2)).json()).toEqual({ error: 'scene_locked', affinity: 12 });

    embaucher('teodor', 0);
    t.ctx.db.prepare('INSERT INTO company_stamps (company_id, stamp, earned_at) VALUES (?, ?, ?)').run(id, 's-ile-du-bout', t.ctx.now());
    const scene = await lire(1);
    expect(scene.statusCode).toBe(200);
    expect(scene.json().title).toBe('Les boîtes de la dernière lanterne');
    expect(await attend()).toEqual([{ scene: 2, pages: ['s-sainte-lueur'], pilots: ['solenn'] }]);
    await t.app.close();
  });
});

describe("une soirée qui continue l'histoire d'un pilote", () => {
  const suites = WORLD.evenings.filter((e) => e.after !== undefined);

  it('attend un de ceux qui parlent, et elle seule : les autres soirées se suffisent', () => {
    expect(suites.map((e) => [e.id, e.after])).toEqual([['so-celle-d-a-cote', 'teodor']]);
    for (const e of suites) expect(e.pilots, e.id).toContain(e.after);
    // La dernière scène de Teodor pose la lettre ; la soirée dit qu'elle n'y est plus.
    expect(dit(findPilot('teodor')!.story.scenes.at(-1)!)).toContain("Et j'en ai mis une à côté. Pour mon frère.");
    expect(suites[0]!.lines.map((l) => l.text.fr).join(' ')).toContain("Un matin, la lettre n'y était plus.");
  });

  it("reste fermée jusqu'à la dernière scène lue, puis s'ouvre ; une soirée déjà passée ne se referme pas", async () => {
    const t = await compagnie();
    const soiree = async () => (await t.json('GET', '/v1/company/evenings/so-celle-d-a-cote', undefined, t.cookie)).statusCode;
    const lire = async (scene: number) => (await t.json('GET', `/v1/company/pilots/teodor/story/${scene}`, undefined, t.cookie)).statusCode;
    t.ctx.db.prepare("UPDATE company_zones SET level = 2 WHERE zone = 'cafe'").run();
    // Sept vols avec chacun suffisent aux autres soirées ; celle-ci raconterait la fin avant le début.
    t.embaucher('maud', EVENING_AFFINITY); t.embaucher('teodor', EVENING_AFFINITY); t.embaucher('yse', 0);
    expect(await soiree()).toBe(403);
    t.ctx.db.prepare("UPDATE company_pilots SET affinity = 12 WHERE pilot = 'teodor'").run();
    t.ctx.db.prepare("INSERT INTO company_stamps (company_id, stamp, earned_at) VALUES (?, 's-ile-du-bout', 0)").run(t.id);
    expect([await lire(0), await lire(1), await soiree()]).toEqual([200, 200, 403]);
    expect([await lire(2), await soiree()]).toEqual([200, 200]);
    // Qui l'avait passée avant cette règle la relit quand il veut.
    t.ctx.db.prepare("UPDATE company_pilots SET scenes_seen = 0 WHERE pilot = 'teodor'").run();
    expect(await soiree()).toBe(200);
    await t.app.close();
  });
});
