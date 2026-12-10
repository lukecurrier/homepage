import type { Matrix } from "./simulate";

export interface Preset {
  m: Matrix;
  l?: string[];
  /** Plain-English description shown when the game is selected. */
  blurb: string;
  /** One line on what to watch for in the chart. */
  look: string;
}

const PUNISH =
  "A prisoner's dilemma where strategies can also punish. Cnp cooperates and never punishes; Dnp defects and never punishes; E (the enforcer) cooperates but punishes defectors; A flips a coin and then punishes.";
const ULT =
  "One player proposes how to split a pot and the other accepts or rejects; a rejection leaves both with nothing. Each strategy is a full plan covering both roles: what to offer and what to accept. Models like this ask why fair splits survive when pure self-interest says they shouldn't.";

export const PRESETS: Record<string, Preset> = {
  "Custom Game": {
    m: [[0, 0], [0, 0]],
    l: ["S1", "S2"],
    blurb:
      "Your own game. Each cell is the payoff the row strategy earns against the column strategy; higher is better for the row.",
    look: "With no correlation, defectors take over every time. Raise correlation (r) so cooperators are more likely to meet each other and watch cooperation take over instead.",
  },
  "Prisoner's Dilemma": {
    m: [[2, 0], [3, 1]],
    l: ["Cooperate", "Defect"],
    blurb:
      "Each player either cooperates or defects. Defecting always pays more for you individually, yet two cooperators do better than two defectors. This is the classic game that comes to mind when game theory is mentioned. It's notable because by the math you should always defect, but in real life a high percentage of players cooperate.",
    look: "With no correlation, defectors take over every time. Raise correlation (r) so cooperators are more likely to meet each other and watch cooperation take over instead.",
  },
  "Stag Hunt": {
    m: [[4, 0], [3, 3]],
    l: ["Stag", "Hare"],
    blurb:
      "Two hunters each choose between chasing a stag or a hare. A stag is worth more, but can only be brought down if both hunters work together; a hare is a smaller but guaranteed meal. It's a trust game in which cooperating pays best, but only if you expect the other side to cooperate too.",
    look: "Both outcomes are stable, so the winner depends on where each run starts. Click through the runs and count how often the risky-but-better strategy wins.",
  },
  "Driving Game": {
    m: [[0, 1], [1, 0]],
    l: ["Left", "Right"],
    blurb:
      "You score only when you choose differently from your opponent, like an American and a Brit driving at one another.",
    look: "Instead of one strategy taking over, the population settles into a mix, here an even split.",
  },
  "Punisher's Dilemma": {
    m: [[12, 10, 12, 9], [13, 11, 11, 10], [12, 9, 12, 8.5], [11.5, 9.5, 10.5, 8.5]],
    l: ["Cnp", "Dnp", "E", "A"],
    blurb: PUNISH + " This is the same game as the raw version below, with every payoff raised by 10 so none are negative.",
    look: "Does the threat of punishment protect cooperation? Compare with the plain Prisoner's Dilemma.",
  },
  "Punisher's Dilemma (raw)": {
    m: [[2, 0, 2, -1], [3, 1, 1, 0], [2, -1, 2, -1.5], [1.5, -0.5, 0.5, -1.5]],
    l: ["Cnp", "Dnp", "E", "A"],
    blurb: PUNISH + " These are the original payoffs, which include negatives, so the “shift payoffs” option below matters here.",
    look: "Does the threat of punishment protect cooperation? Compare with the plain Prisoner's Dilemma.",
  },
  "Mini Ultimatum": {
    m: [[5, 0.5, 7, 2.5], [4.5, 0, 7, 2.5], [3, 3, 5, 5], [2.5, 2.5, 5, 5]],
    blurb: ULT + " This is a smaller version with four strategies.",
    look: "Do fair-split strategies take over, or do the stingy ones?",
  },
  "Full Ultimatum": {
    m: [
      [10, 1, 1, 10, 14, 5, 5, 14], [9, 0, 0, 9, 9, 0, 0, 9],
      [9, 0, 0, 9, 14, 5, 5, 14], [10, 1, 1, 10, 9, 0, 0, 9],
      [6, 1, 6, 1, 10, 5, 10, 1], [5, 0, 5, 0, 5, 0, 5, 0],
      [5, 0, 5, 0, 10, 5, 10, 5], [6, 1, 6, 1, 5, 0, 5, 0],
    ],
    blurb: ULT + " This variant has eight strategies and a 9–1 split as the unfair offer.",
    look: "Several outcomes may be stable, so different runs can end in different places.",
  },
};
