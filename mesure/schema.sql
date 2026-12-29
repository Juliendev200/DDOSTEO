-- Base D1 « mesures » : uniquement des totaux par jour, jamais le parcours d'une personne.

-- Totaux. type = visite (detail : provenance) | appareil | vue | contact (detail : canal:zone)
CREATE TABLE IF NOT EXISTS compteur (
  jour TEXT NOT NULL,
  type TEXT NOT NULL,
  page TEXT NOT NULL DEFAULT '',
  detail TEXT NOT NULL DEFAULT '',
  n INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (jour, type, page, detail)
) WITHOUT ROWID;

-- Empreintes du jour, pour ne pas compter deux fois la même chose. Illisibles, non reliables entre elles, effacées chaque nuit.
CREATE TABLE IF NOT EXISTS empreinte (
  jour TEXT NOT NULL,
  cle TEXT NOT NULL,
  PRIMARY KEY (jour, cle)
) WITHOUT ROWID;

-- Clé secrète du jour, tirée au hasard puis effacée : sans elle, une empreinte ne peut plus être recalculée.
CREATE TABLE IF NOT EXISTS cle_du_jour (jour TEXT PRIMARY KEY, valeur TEXT NOT NULL);

-- Bilans déjà envoyés (évite les doublons).
CREATE TABLE IF NOT EXISTS envoi (mois TEXT PRIMARY KEY, le TEXT NOT NULL);
