/** Where "/" should send a visitor: first-timers pick teams once; everyone else goes to the scores. */
export function firstRunTarget({ onboarded, favCount }: { onboarded: boolean; favCount: number }): "/welcome" | "/nba" {
  return !onboarded && favCount === 0 ? "/welcome" : "/nba";
}
