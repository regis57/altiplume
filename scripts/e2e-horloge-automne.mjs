// Précharge pour les parcours de bout en bout : le serveur du test vit toujours en
// automne, quelle que soit la date réelle. L'hiver rallonge les vols de 15 % et
// augmente les gains de 20 % (règle voulue) : les chiffres du parcours « courrier »
// sont ceux d'une saison sans effet sur les durées. L'écart avec l'horloge réelle est
// constant, donc les durées et les délais restent exacts.
const reel = Date.now.bind(Date);
const decalage = Date.UTC(2026, 9, 15) - Date.UTC(new Date(reel()).getUTCFullYear(), new Date(reel()).getUTCMonth(), new Date(reel()).getUTCDate());
const RealDate = Date;
Date.now = () => reel() + decalage;
globalThis.Date = new Proxy(RealDate, {
  construct(cible, args) { return args.length ? new cible(...args) : new cible(reel() + decalage); },
});
