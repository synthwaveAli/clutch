export type League = {
  id: string;
  label: string;
  sport: string;
  slug: string;
  womens?: boolean;
};

export const LEAGUES: League[] = [
  { id: "nba", label: "NBA", sport: "basketball", slug: "nba" },
  { id: "nfl", label: "NFL", sport: "football", slug: "nfl" },
  { id: "mlb", label: "MLB", sport: "baseball", slug: "mlb" },
  { id: "nhl", label: "NHL", sport: "hockey", slug: "nhl" },
  // Soccer: European competitions, top flights, then second tiers and the Americas.
  { id: "ucl", label: "Champions League", sport: "soccer", slug: "uefa.champions" },
  { id: "uel", label: "Europa League", sport: "soccer", slug: "uefa.europa" },
  { id: "uecl", label: "Conference League", sport: "soccer", slug: "uefa.europa.conf" },
  { id: "epl", label: "Premier League", sport: "soccer", slug: "eng.1" },
  { id: "laliga", label: "La Liga", sport: "soccer", slug: "esp.1" },
  { id: "bundesliga", label: "Bundesliga", sport: "soccer", slug: "ger.1" },
  { id: "seriea", label: "Serie A", sport: "soccer", slug: "ita.1" },
  { id: "ligue1", label: "Ligue 1", sport: "soccer", slug: "fra.1" },
  { id: "eredivisie", label: "Eredivisie", sport: "soccer", slug: "ned.1" },
  { id: "primeira", label: "Primeira Liga", sport: "soccer", slug: "por.1" },
  { id: "scotland", label: "Scottish Premiership", sport: "soccer", slug: "sco.1" },
  { id: "superlig", label: "Süper Lig", sport: "soccer", slug: "tur.1" },
  { id: "belgium", label: "Belgian Pro League", sport: "soccer", slug: "bel.1" },
  { id: "championship", label: "EFL Championship", sport: "soccer", slug: "eng.2" },
  { id: "laliga2", label: "La Liga 2", sport: "soccer", slug: "esp.2" },
  { id: "bundesliga2", label: "2. Bundesliga", sport: "soccer", slug: "ger.2" },
  { id: "serieb", label: "Serie B", sport: "soccer", slug: "ita.2" },
  { id: "ligue2", label: "Ligue 2", sport: "soccer", slug: "fra.2" },
  { id: "facup", label: "FA Cup", sport: "soccer", slug: "eng.fa" },
  { id: "mls", label: "MLS", sport: "soccer", slug: "usa.1" },
  { id: "ligamx", label: "Liga MX", sport: "soccer", slug: "mex.1" },
  { id: "brasileirao", label: "Brasileirão", sport: "soccer", slug: "bra.1" },
  { id: "argentina", label: "Liga Profesional (ARG)", sport: "soccer", slug: "arg.1" },
  // Women's leagues sit alongside the men's ones on the main tabs.
  { id: "wnba", label: "WNBA", sport: "basketball", slug: "wnba", womens: true },
  { id: "nwsl", label: "NWSL", sport: "soccer", slug: "usa.nwsl", womens: true },
  { id: "wsl", label: "Women's Super League", sport: "soccer", slug: "eng.w.1", womens: true },
  { id: "wucl", label: "Women's Champions League", sport: "soccer", slug: "uefa.wchampions", womens: true },
  { id: "wcbb", label: "NCAA Women's Basketball", sport: "basketball", slug: "womens-college-basketball", womens: true },
];

export const getLeague = (id: string) => LEAGUES.find((l) => l.id === id);
