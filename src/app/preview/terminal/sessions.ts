export const TEST_RUN = `«prompt.path|~/observatory» on «prompt.branch|main» «prompt.changes|[+2 ~1]» via «prompt.language|.NET 10» in «prompt.shell|nix shell» took «prompt.duration|12s»
«prompt.success|❯» dotnet test
  «terminal.green|Passed» SavesEverySighting «terminal.brightBlack|[41 ms]»
  «terminal.red|Failed» MergesDuplicates «terminal.brightBlack|[12 ms]»
  «terminal.yellow|Warning» «terminal.cyan|CS0246» in «terminal.blue|StarEntry.cs» by «terminal.magenta|mira»
«prompt.failure|❯»`;

export const SHELL = `«prompt.path|~/observatory» on «prompt.branch|main» «prompt.changes|[+2 ~1]» via «prompt.language|rs 1.96»
«prompt.success|❯» git diff
«terminal.brightWhite|src/orbit.rs»
«terminal.cyan|@@ -17,3 +17,3 @@» match self {
«terminal.red|-    Self::Circular { radius } => Some(radius),»
«terminal.green|+    Self::Circular { radius } => Some(*radius),»
     Self::Elliptic { major, eccentricity }

«prompt.path|~/observatory» on «prompt.branch|main» «prompt.changes|[+2 ~1]» via «prompt.language|rs 1.96»
«prompt.success|❯» cargo test
«terminal.brightGreen|   Compiling» observatory v0.4.0
«terminal.brightYellow|warning»: unused variable: «terminal.brightCyan|\`moon\`»
test closest_comet_wins ... «terminal.green|ok»
test one_time_comets_never_return ... «terminal.green|ok»
test imports_last_night ... «terminal.red|FAILED»
«terminal.brightRed|error»: 1 of 3 tests failed

«prompt.path|~/observatory» on «prompt.branch|main» «prompt.changes|[+2 ~1]» via «prompt.language|rs 1.96» took «prompt.duration|4s»
«prompt.failure|❯» eza -l
«terminal.blue|d»«terminal.yellow|r»«terminal.red|w»«terminal.green|x»«terminal.yellow|r»«terminal.brightBlack|-»«terminal.green|x»«terminal.yellow|r»«terminal.brightBlack|-»«terminal.green|x» «terminal.brightBlack|    -» «terminal.yellow|mira» «terminal.blue|25 Dec 21:40» «terminal.blue|sightings»
«terminal.brightBlack|.»«terminal.yellow|r»«terminal.red|w»«terminal.brightBlack|-»«terminal.yellow|r»«terminal.brightBlack|-»«terminal.brightBlack|-»«terminal.yellow|r»«terminal.brightBlack|-»«terminal.brightBlack|-» «terminal.green| 1.2k» «terminal.yellow|mira» «terminal.blue|25 Dec 20:15» orbit.rs
«terminal.brightBlack|.»«terminal.yellow|r»«terminal.red|w»«terminal.green|x»«terminal.yellow|r»«terminal.brightBlack|-»«terminal.green|x»«terminal.yellow|r»«terminal.brightBlack|-»«terminal.green|x» «terminal.green|  847» «terminal.yellow|mira» «terminal.blue|24 Dec 23:58» «terminal.green|import.sh»
«terminal.brightBlack|.»«terminal.yellow|r»«terminal.red|w»«terminal.brightBlack|-»«terminal.yellow|r»«terminal.brightBlack|-»«terminal.brightBlack|-»«terminal.yellow|r»«terminal.brightBlack|-»«terminal.brightBlack|-» «terminal.green|  38k» «terminal.yellow|mira» «terminal.blue|21 Dec 18:02» «terminal.brightMagenta|comet.png»

«prompt.user|mira» in «prompt.path|~/observatory» on «prompt.branch|main» in «prompt.shell|nix shell»
«prompt.success|❯» ▮`;

const plain = (name: string) => name.replace(/[«»|]/g, ' ');

export const fetch = (
  name: string,
) => `«terminal.brightBlue|  /\\_/\\  »   «terminal.magenta|mira»@«terminal.magenta|vega»
«terminal.brightBlue| ( o.o ) »   «terminal.brightBlack|───────────────────»
«terminal.brightBlue|  > ^ <  »   «terminal.magenta|os    » NixOS
«terminal.brightBlue| /     \\ »   «terminal.magenta|wm    » niri
«terminal.brightBlue|(  | |  )»   «terminal.magenta|shell » fish
«terminal.brightBlue| \\_|_|_/ »   «terminal.magenta|theme » ${plain(name)}`;

export const ALL_COLORS = `«terminal.black|████»«terminal.red|████»«terminal.green|████»«terminal.yellow|████»«terminal.blue|████»«terminal.magenta|████»«terminal.cyan|████»«terminal.white|████»
«terminal.brightBlack|████»«terminal.brightRed|████»«terminal.brightGreen|████»«terminal.brightYellow|████»«terminal.brightBlue|████»«terminal.brightMagenta|████»«terminal.brightCyan|████»«terminal.brightWhite|████»`;

export const GIT_LOG = `«prompt.success|❯» git log --oneline --graph
* «terminal.yellow|4f2a9c1» («terminal.brightCyan|HEAD -> »«terminal.brightGreen|main») Merge comet import
«terminal.red||\\»
«terminal.red||» «terminal.green|*» «terminal.yellow|8b1d0e7» («terminal.brightRed|origin/comets») Read periods
«terminal.red||» «terminal.green|*» «terminal.yellow|c30f5ab» Download the catalog
«terminal.red||/»
* «terminal.yellow|91e7d42» Watch the sky («terminal.brightYellow|tag: v0.4.0»)`;

export const MONITOR = `«terminal.cyan|cpu » «terminal.green|■■■■■■■■■»«terminal.yellow|■■■■■»«terminal.red|■■»«terminal.brightBlack|■■■■■■■■» «terminal.white| 67%»
«terminal.cyan|mem » «terminal.green|■■■■■■■■■»«terminal.yellow|■»«terminal.brightBlack|■■■■■■■■■■■■■■» «terminal.white| 41%»
«terminal.cyan|disk» «terminal.blue|■■■■■■■■■■■■■■■»«terminal.brightBlack|■■■■■■■■■» «terminal.white| 62%»
«terminal.cyan|net » «terminal.magenta|▁▂▂▃▅▇▆▃▂▁▁▂»«terminal.blue|▁▁▂▄▆▇▅▃▂▂▁▁» «terminal.white| 8 MB/s»`;
