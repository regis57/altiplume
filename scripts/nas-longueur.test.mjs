import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

// Le Planificateur de tâches de DSM refuse un script de plus de 8 192 caractères : constaté sur
// le NAS le 27 décembre 2026, avec un script de 10 663. On compte en octets, et on garde de la
// marge : des lignes s'allongent une fois remplies (COPIE= reçoit un nom de 48 caractères).
const LIMITE_DSM = 8192;
const MARGE = 192;

const dossier = new URL('.', import.meta.url);
const scripts = readdirSync(dossier).filter((nom) => /^nas-.*\.sh$/.test(nom));

describe('les scripts à coller dans le NAS', () => {
  it('sont bien là', () => {
    expect(scripts).toContain('nas-restaurer.sh');
  });

  it.each(scripts)('%s tient dans le Planificateur de tâches', (nom) => {
    expect(readFileSync(new URL(nom, dossier)).length).toBeLessThanOrEqual(LIMITE_DSM - MARGE);
  });
});
