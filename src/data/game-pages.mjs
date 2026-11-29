// Landing-page copy and printable score sheet layouts for each Game Night scorekeeper.
// Read by scripts/generate-games.mjs (pages) and scripts/generate-scorecards.mjs (PDFs).
// Runtime game rules (players, fields, targets) stay in games.json.
//
// sheet.layout:
//   'rounds'  one row per round; each player gets the `sub` columns
//   'yahtzee' category rows, one column per player
//   'blocks'  one small table per round: `items` rows, one column per team
//   'roster'  one row per player, one column per round (Bunco)
// Keep every value on the printed sheets in the WinAnsi character set (no ≥, ≤, emoji).

export default {
  flip7: {
    title: 'Free Flip 7 Scorekeeper & Score Sheet | Our Valenversary',
    description: 'Free Flip 7 scorekeeper with automatic totals, a one-tap Bust button and the 15-point Flip 7 bonus. Saves on your phone, works offline. No ads or sign-up.',
    h1: ['Flip 7', 'scorekeeper & score sheet'],
    crumb: 'Flip 7 Scorekeeper',
    about: [
      'Flip 7 rounds move fast. One player banks a tidy 38, the next flips a second 9 and loses everything, and someone else stops at six cards because the risk feels too high. Adding all of that on scratch paper slows the table down right when the game is at its most fun.',
      'This scorekeeper keeps the running totals so you can keep flipping. Add up a player\'s number cards and modifiers, tap Bust for anyone who drew a duplicate, and mark the Flip 7 bonus when someone collects seven different numbers. The board highlights the leader and calls the game once somebody passes 200, waiting out ties so there is always one clear winner.',
    ],
    faq: [
      ['How do you score a round of Flip 7?', 'Add the values of your number cards. If you have the x2 card, double that number total, then add any +2 to +10 modifier cards. Seven different number cards earns a 15-point bonus on top. Enter the card total in Card points and a 1 in the Flip 7 bonus box.'],
      ['What happens when someone busts?', 'A player who flips a number they already have scores nothing for the round. Tap Bust under their name and their entries for that round are set to zero.'],
      ['What if two players pass 200 in the same round?', 'The highest total wins. If the top players are tied, the scorekeeper keeps the game open so you can play another round to break the tie.'],
    ],
    related: ['uno', 'phase10', 'five-crowns', 'farkle'],
    sheet: { layout: 'rounds', players: 6, rows: 16, rowLabel: 'Round', sub: ['Round', 'Total'],
      ref: ['Add number cards (0-12). x2 doubles the number total; then add +2 to +10 modifiers.', 'Flip 7 (seven different numbers) = +15 bonus. Bust (duplicate number) = 0 for the round.', 'First player to reach 200 at the end of a round wins. Ties play another round.'] },
  },

  yahtzee: {
    title: 'Free Yahtzee Scorecard & Online Scorekeeper | Our Valenversary',
    description: 'Keep score with our free digital Yahtzee scorecard. Automatic totals, saved games and offline access. No ads, subscriptions or registration.',
    h1: ['Yahtzee', 'scorecard & scorekeeper'],
    crumb: 'Yahtzee Scorecard',
    about: [
      'The paper scorecard is half the ritual of a dice night, until the pad runs out or someone miscounts the upper section. This digital Yahtzee scorecard follows the same 13 categories in the same order, for one player or a whole table, and does the bookkeeping for you.',
      'Each box is checked as you enter it, so a Full house can only be 0 or 25 and Fours must be a multiple of four. The 35-point upper bonus appears as soon as Ones to Sixes reach 63, extra Yahtzees add 100 points each, and a running grand total sits under every player\'s name.',
    ],
    useNote: 'Categories are filled in scorecard order, Ones through Chance. If you want to score a roll in a different box, enter 0 for the boxes you skip and come back to them with Edit in the score history.',
    faq: [
      ['How does the Yahtzee upper section bonus work?', 'Add your Ones through Sixes. If they total 63 or more (three of each number gets you exactly there) you earn a 35-point bonus. The scorekeeper adds it automatically after the Sixes row.'],
      ['How are extra Yahtzees scored?', 'If you have already scored 50 in the Yahtzee box, every additional Yahtzee earns a 100-point bonus. Enter the count in Extra Yahtzees on the row where you use the roll, and score the joker in the category you choose.'],
      ['Can I keep score for a solo game?', 'Yes. Set Players to 1 under Game setup to track your own high score.'],
      ['Can I fill in categories out of order?', 'The digital scorecard asks for categories in order. To skip ahead, enter 0 for now and use Edit in the score history to fill in the real score later. The printable score sheet can be filled in any order.'],
    ],
    related: ['farkle', 'bunco', 'flip7', 'custom'],
    sheet: { layout: 'yahtzee', players: 6,
      ref: ['Upper section: add only the dice of that number. Bonus 35 if Ones to Sixes total 63 or more.', 'Full house 25, Small straight (4 in a row) 30, Large straight (5 in a row) 40, Yahtzee 50.', 'Three/Four of a kind and Chance: total of all five dice. Each extra Yahtzee after a 50: +100.'] },
  },

  pinochle: {
    title: 'Free Pinochle Scorekeeper & Score Sheet | Our Valenversary',
    description: 'Free Pinochle score sheet for two players or partnerships. Record meld, trick points and set penalties, and totals add up automatically. Works offline, no ads.',
    h1: ['Pinochle', 'scorekeeper & score sheet'],
    crumb: 'Pinochle Scorekeeper',
    about: [
      'Pinochle scoring happens in two passes: meld is counted right after trump is named, and trick points are counted once the last trick is taken. When a bidder falls short, the whole hand can swing the other way. It is a lot to track on a napkin.',
      'This scorekeeper gives every player or partnership a column for meld, trick points and any penalty, then keeps a running total for the game. It works for two-handed games and for four players in two partnerships. Set the winning score to match your table, whether that is 150 or 1,500.',
    ],
    faq: [
      ['How do you keep score in Pinochle?', 'Each hand, a side scores its meld plus the counters it captured in tricks. If the side that won the bid does not reach its bid, it goes set: its score for the hand is usually lost and the bid is subtracted from its total.'],
      ['How do I record going set?', 'Leave meld and trick points at 0 for the bidding side and enter the bid amount in Penalty. It is subtracted from that side\'s total.'],
      ['Can I use it for partnership Pinochle?', 'Yes. Enter team names instead of player names and set Players / teams to 2.'],
    ],
    related: ['spades', 'hearts', 'oh-hell', 'canasta'],
    sheet: { layout: 'rounds', players: 4, rows: 18, rowLabel: 'Hand', sub: ['Bid', 'Meld', 'Tricks', 'Total'], landscape: true,
      ref: ['Meld is scored after trump is named. Trick points (counters) are scored at the end of the hand.', 'If the bidding side scores less than its bid, it goes set and subtracts the bid.', 'Use one column group per player, or per partnership in four-handed play.'] },
  },

  'gin-rummy': {
    title: 'Free Gin Rummy Score Sheet & Scorekeeper | Our Valenversary',
    description: 'Two-player Gin Rummy scorekeeper. Record deadwood difference, gin and undercut bonuses, and race to 100 with automatic running totals. Free, offline, no ads.',
    h1: ['Gin Rummy', 'score sheet & scorekeeper'],
    crumb: 'Gin Rummy Score Sheet',
    about: [
      'Gin Rummy is a game of small margins. A knock with four deadwood against an opponent holding nineteen is worth fifteen points, a gin hand earns a bonus, and an undercut can flip a hand you thought you had won.',
      'This two-player scorepad records the deadwood difference and any gin or undercut bonus for whoever won the hand, and keeps a running total for both players. Because table bonuses vary, you enter the bonus amount your group uses rather than relying on a fixed value.',
    ],
    faq: [
      ['How is a hand of Gin Rummy scored?', 'When a player knocks, both players lay down their melds and count deadwood. If the knocker has less, they score the difference. Going gin (no deadwood) adds a bonus, commonly 25. If the defender has equal or less deadwood, they undercut and score the difference plus an undercut bonus.'],
      ['Does the scorekeeper add game or box bonuses?', 'Not automatically. Many tables add a game bonus and a bonus for each hand won at the end. Use the printable score sheet, or note them after the game, if your group plays that way.'],
      ['What score does Gin Rummy play to?', 'The common target is 100. You can change it under Game setup.'],
    ],
    related: ['rummikub', 'canasta', 'cribbage', 'hand-and-foot'],
    sheet: { layout: 'rounds', players: 2, rows: 22, rowLabel: 'Hand', sub: ['Deadwood', 'Bonus', 'Total'],
      ref: ['Knock: score the difference in deadwood. Gin (no deadwood): difference plus gin bonus (often 25).', 'Undercut: the defender scores the difference plus an undercut bonus (often 25).', 'Game is usually 100. Count hands won for any end-of-game bonuses your table uses.'] },
  },

  hearts: {
    title: 'Free Hearts Card Game Scorekeeper | Our Valenversary',
    description: 'Score four-player Hearts in seconds. Enter hearts taken and the Queen of Spades; totals, moon shots and the 100-point finish are handled for you. Free, no ads.',
    h1: ['Hearts', 'scorekeeper & score sheet'],
    crumb: 'Hearts Scorekeeper',
    about: [
      'In Hearts the goal is to avoid points, and the scoring is simple until someone tries to shoot the moon. Then the table needs to agree on whether the shooter drops 26 or everyone else picks it up, and somebody has to do the subtraction.',
      'Enter how many hearts each player took and who ended up with the Queen of Spades. The scorekeeper checks that the hand adds up to all 13 hearts and one queen, spots a moon shot on its own, and applies whichever moon rule your table prefers. When anyone reaches 100, the lowest total wins.',
    ],
    faq: [
      ['How many points is each card worth in Hearts?', 'Every heart is 1 point and the Queen of Spades is 13, so each hand has 26 points in total. Lower is better.'],
      ['What is shooting the moon?', 'If one player takes all 13 hearts and the Queen of Spades, they shoot the moon. Depending on your rules they either subtract 26 from their own score or add 26 to every opponent. Choose your rule under Game setup.'],
      ['Why won\'t my hand save?', 'The scorekeeper checks that hearts taken add up to 13 and that exactly one player has the queen. If a number is off, it tells you so you can recount before saving.'],
      ['Which way do you pass?', 'A common rotation is left, right, across, then a hand with no pass. The printable score sheet includes that rotation in the hand column.'],
    ],
    related: ['spades', 'oh-hell', 'pinochle', 'cribbage'],
    sheet: { layout: 'rounds', players: 4, rows: 20, rowLabel: 'Hand', rowLabels: (i) => `${i + 1} ${['Left', 'Right', 'Across', 'Hold'][i % 4]}`, sub: ['Hand', 'Total'],
      ref: ['Each heart = 1 point. Queen of Spades = 13. Every hand totals 26.', 'Shoot the moon (all hearts and the queen): shooter -26, or everyone else +26.', 'Game ends when a player reaches 100. Lowest total wins.'] },
  },

  spades: {
    title: 'Free Spades Scorekeeper with Bids & Bags | Our Valenversary',
    description: 'Partnership Spades scorekeeper that tracks bids, tricks, bags and the 10-bag penalty for you. Nil bonuses, running totals and offline play. Free, no ads.',
    h1: ['Spades', 'scorekeeper with bids & bags'],
    crumb: 'Spades Scorekeeper',
    about: [
      'Spades scoring has more moving parts than it first appears. Making a bid of five is worth 50, two overtricks add two points and two bags, and those bags quietly pile up until the tenth one costs a hundred points. It is easy to lose track halfway through a long game.',
      'This partnership scorekeeper asks for each team\'s combined bid and the tricks they took. It works out made or set hands, counts bags across the whole game and applies the 10-bag penalty at the right moment. Nil results go in their own field so a successful or failed nil is easy to record.',
    ],
    faq: [
      ['How does scoring work in Spades?', 'A team that takes at least as many tricks as it bid scores 10 points per trick bid, plus 1 point per overtrick. A team that falls short loses 10 points per trick bid.'],
      ['What are bags in Spades?', 'Bags are overtricks. Each one is worth a point, but every 10 bags a team collects costs 100 points. The scorekeeper counts bags for you and subtracts the penalty automatically.'],
      ['How do I record a nil bid?', 'Enter the partner\'s bid as the team bid, then enter the nil result in Nil bonus / penalty: commonly 100 for a successful nil and -100 for a failed one (many tables use 200 for blind nil).'],
      ['What score does Spades play to?', 'Most games play to 500, which is the default. You can change it under Game setup.'],
    ],
    related: ['hearts', 'oh-hell', 'pinochle', 'canasta'],
    sheet: { layout: 'rounds', players: 2, rows: 20, rowLabel: 'Hand', sub: ['Bid', 'Tricks', 'Score', 'Bags', 'Total'], playerLabel: 'Team',
      ref: ['Made bid: 10 x bid + 1 per overtrick (bag). Set: -10 x bid.', 'Every 10 bags: -100. Nil: commonly +100 made, -100 failed.', 'Both teams\' tricks total 13 each hand. Game is usually 500.'] },
  },

  phase10: {
    title: 'Free Phase 10 Score Sheet & Scorekeeper | Our Valenversary',
    description: 'Track penalty points and every player\'s current phase in Phase 10. Free digital score sheet that finds the winner automatically, plus a printable PDF.',
    h1: ['Phase 10', 'score sheet & scorekeeper'],
    crumb: 'Phase 10 Score Sheet',
    about: [
      'Phase 10 needs two kinds of records: which phase each player is working on and how many penalty points they are carrying. Lose either one and the end of the game turns into an argument about who really finished phase 8.',
      'This scorekeeper tracks both. After each hand, enter the penalty points left in every hand and mark who completed their phase. The current phase appears under each player\'s total, and when someone finishes phase 10 the player with the lowest score among those who completed all ten phases is named the winner.',
    ],
    faq: [
      ['How do you score Phase 10?', 'When a player goes out, everyone else counts the cards left in their hand: 1 to 9 are 5 points each, 10 to 12 are 10 points, a Skip is 15 and a Wild is 25. The lowest total wins once someone completes the tenth phase.'],
      ['What if two players finish phase 10 in the same hand?', 'Both are eligible to win, and the one with the lower penalty total takes the game. The scorekeeper handles this automatically.'],
      ['Does it remember which phase each player is on?', 'Yes. Each hand you mark 1 for anyone who completed their phase, and the scoreboard shows the phase they are working on next.'],
    ],
    related: ['five-crowns', 'uno', 'flip7', 'rummikub'],
    sheet: { layout: 'rounds', players: 6, rows: 20, rowLabel: 'Hand', sub: ['Phase', 'Points', 'Total'], landscape: true,
      ref: ['Cards left in hand: 1-9 = 5 pts, 10-12 = 10 pts, Skip = 15, Wild = 25.', 'Phases: 1) 2 sets of 3  2) set of 3 + run of 4  3) set of 4 + run of 4  4) run of 7  5) run of 8', '6) run of 9  7) 2 sets of 4  8) 7 cards of one color  9) set of 5 + set of 2  10) set of 5 + set of 3'] },
  },

  'five-crowns': {
    title: 'Free Five Crowns Score Sheet & Scorekeeper | Our Valenversary',
    description: 'Free Five Crowns scorekeeper for all 11 rounds. Shows each round\'s wild card and hand size, totals penalty points and announces the lowest score. No ads.',
    h1: ['Five Crowns', 'score sheet & scorekeeper'],
    crumb: 'Five Crowns Score Sheet',
    about: [
      'Five Crowns starts with three cards and threes wild, then adds a card and moves the wild up every round until the final hand of thirteen cards with kings wild. Halfway through, someone always asks what is wild this round.',
      'The scorekeeper answers that for you: every round heading shows the number of cards to deal and the wild rank. Enter the points left in each hand (zero for whoever went out) and the totals build across all eleven rounds, with the lowest score winning at the end.',
    ],
    faq: [
      ['How are cards scored in Five Crowns?', 'Number cards count their face value, Jacks are 11, Queens 12 and Kings 13. Wild cards left in your hand are 20 points and Jokers are 50. The player who goes out scores 0.'],
      ['How many rounds are in Five Crowns?', 'Eleven. Round 1 deals 3 cards with threes wild, and each round adds a card, ending with 13 cards and kings wild.'],
      ['Can I play a shorter game?', 'Yes. Lower the round limit under Game setup. The round labels still show the right wild card for each round you play.'],
    ],
    related: ['phase10', 'golf', 'rummikub', 'gin-rummy'],
    sheet: { layout: 'rounds', players: 7, rows: 11, rowLabel: 'Round', rowLabels: (i) => `${i + 3} cards - ${['3s', '4s', '5s', '6s', '7s', '8s', '9s', '10s', 'Js', 'Qs', 'Ks'][i]} wild`, labelWidth: 92, sub: ['Score', 'Total'], landscape: true,
      ref: ['Cards left in hand: face value; J = 11, Q = 12, K = 13. Wild cards = 20, Jokers = 50.', 'The player who goes out scores 0. Everyone else gets one more turn.', 'After 11 rounds the lowest total wins.'] },
  },

  canasta: {
    title: 'Free Canasta Score Sheet & Calculator | Our Valenversary',
    description: 'Free Canasta scorekeeper that adds 500-point natural and 300-point mixed canasta bonuses for you. Track teams to 5,000 offline. Printable sheet included.',
    h1: ['Canasta', 'score sheet & calculator'],
    crumb: 'Canasta Score Sheet',
    about: [
      'A single hand of Canasta can produce a long list of numbers: melded cards, canasta bonuses, red threes, the going-out bonus and whatever is stuck in your hand. Adding them on paper at the end of every hand is where most counting mistakes happen.',
      'This scorekeeper splits a hand into its parts. Enter net card points (melded cards minus what is left in hand), the number of natural and mixed canastas, and any other bonuses or penalties. The 500 and 300 point canasta bonuses are multiplied out for you and the running total heads toward 5,000.',
    ],
    faq: [
      ['How much are canastas worth?', 'A natural (clean) canasta of seven cards with no wild cards is worth 500 points. A mixed (dirty) canasta that includes wild cards is worth 300.'],
      ['What are the card values in Canasta?', 'Jokers are 50, Aces and 2s are 20, Kings through 8s are 10, and 7s through 4s plus black 3s are 5. Red threes are scored as bonuses rather than card points.'],
      ['Where do I enter red threes and going out?', 'Use Other bonuses / penalties. Commonly, each red three is 100 (800 for all four), going out is 100 and going out concealed is 200.'],
    ],
    related: ['hand-and-foot', 'gin-rummy', 'pinochle', 'rummikub'],
    sheet: { layout: 'rounds', players: 2, rows: 19, rowLabel: 'Hand', sub: ['Canastas', 'Bonuses', 'Cards', 'Score', 'Total'], playerLabel: 'Team',
      ref: ['Natural canasta 500, mixed canasta 300. Going out 100 (concealed 200).', 'Red threes 100 each, all four 800. Joker 50, Ace and 2 = 20, K to 8 = 10, 7 to 4 and black 3 = 5.', 'Subtract cards left in hand. Game: 5,000.', 'Common first meld minimum: below 0 = 15, up to 1,495 = 50, up to 2,995 = 90, 3,000+ = 120.'] },
  },

  'hand-and-foot': {
    title: 'Free Hand and Foot Score Sheet & Calculator | Our Valenversary',
    description: 'Free Hand and Foot scorekeeper for players or teams. Clean and dirty book bonuses are added automatically across four rounds. Printable score sheet too.',
    h1: ['Hand and Foot', 'score sheet & calculator'],
    crumb: 'Hand and Foot Score Sheet',
    about: [
      'Hand and Foot is played with several decks and a lot of books, which makes the end-of-round count the slowest part of the night. Clean books, dirty books, card points, cards still stuck in your foot: every team needs all of it added and subtracted correctly.',
      'This scorekeeper keeps the book bonuses separate from the card count, so you only have to count once. Enter net card points, the number of clean and dirty books, and anything else your table scores. Each clean book adds 500 and each dirty book 300, and after four rounds the highest total wins.',
    ],
    faq: [
      ['How do you score Hand and Foot?', 'Each round, a team scores 500 for every clean book and 300 for every dirty book, plus the value of the cards in its books. Cards left in a player\'s hand or foot are subtracted. Many tables add a bonus for going out.'],
      ['What are the card values in Hand and Foot?', 'Common values are: Jokers 50, Aces and 2s 20, Kings through 8s 10, and 7s through 4s 5. Black 3s are usually 5 and red 3s are often a penalty. House rules vary, so the scorekeeper lets you enter the totals.'],
      ['Can we play more than four rounds?', 'Yes. Change the round limit under Game setup.'],
    ],
    related: ['canasta', 'five-crowns', 'phase10', 'gin-rummy'],
    sheet: { layout: 'blocks', players: 4, blocks: 4, blockLabel: (i) => `Round ${i + 1} - minimum meld ${[50, 90, 120, 150][i]}`, playerLabel: 'Team',
      items: ['Clean books x 500', 'Dirty books x 300', 'Going out bonus', 'Card points in books', 'Minus cards in hand/foot', 'Round total', 'Running total'], totalItems: [5, 6],
      ref: ['Common values: Joker 50, Ace and 2 = 20, K to 8 = 10, 7 to 4 = 5. Note any red 3 or going-out values you use.', 'Clean (natural) book of 7 = 500. Dirty book of 7 with wilds = 300.', 'Highest running total after four rounds wins.'] },
  },

  cribbage: {
    title: 'Free Cribbage Scorekeeper & Score Sheet | Our Valenversary',
    description: 'No board? Keep a round-by-round Cribbage tally of pegging, hand and crib points and race to 121. Free cribbage scorekeeper that works offline, no ads.',
    h1: ['Cribbage', 'scorekeeper & score sheet'],
    crumb: 'Cribbage Scorekeeper',
    about: [
      'A cribbage board is the classic way to keep score, but boards get left at home and pegs go missing. Sometimes you also want a written record of how a game unfolded, deal by deal.',
      'This scorekeeper is a deal-by-deal tally rather than a peg board. After each deal, enter each player\'s pegging points, hand count and, for the dealer, the crib. Totals update immediately and the first player to reach 121 is declared the winner.',
    ],
    useNote: 'Because scores are entered after each deal, the scorekeeper cannot tell who would have pegged out first in the middle of a hand. If both players could reach 121 in the same deal, settle it the traditional way: the non-dealer counts first.',
    faq: [
      ['How do you count a cribbage hand?', 'Score 2 for each combination adding to 15, 2 for each pair, 1 per card in a run, 4 for a four-card flush in the hand (5 with the starter), and 1 for the Jack matching the starter\'s suit (his nobs).'],
      ['What scores during pegging?', 'Making the count exactly 15 or 31 scores 2. Pairs score 2, three of a kind 6 and four of a kind 12, runs score 1 per card, and the last card played scores 1 (a go).'],
      ['What is a skunk?', 'Winning by 31 or more points, meaning the loser has not reached 91, is a skunk and often counts as two games. Below 61 is a double skunk.'],
    ],
    related: ['gin-rummy', 'pinochle', 'hearts', 'all-fives'],
    sheet: { layout: 'rounds', players: 3, rows: 22, rowLabel: 'Deal', sub: ['Peg', 'Hand', 'Crib', 'Total'], landscape: true,
      ref: ['Hand: fifteen = 2, pair = 2, run = 1 per card, flush = 4 (5 with starter), his nobs = 1. Dealer cuts a Jack: 2.', 'Pegging: 15 = 2, 31 = 2, pair 2, three of a kind 6, four of a kind 12, run 1 per card, go/last card 1.', 'First to 121 wins. Loser under 91 = skunk; under 61 = double skunk.'] },
  },

  uno: {
    title: 'Free UNO Score Sheet & Points Calculator | Our Valenversary',
    description: 'Count UNO points without the mental math. Enter opponents\' number cards, action cards and wilds; points are multiplied and totaled to 500. Free, offline.',
    h1: ['UNO', 'score sheet & points calculator'],
    crumb: 'UNO Score Sheet',
    about: [
      'Plenty of families play UNO one hand at a time, but scoring to 500 makes a much better game: going out first finally pays off, and holding a fistful of wild cards hurts. The catch is counting everyone\'s leftover cards when the hand ends.',
      'This scorekeeper splits that count into three quick numbers for the player who went out: the face value of opponents\' number cards, how many action cards they held and how many wilds. Action cards are multiplied by 20, wilds by 50, and the first player to reach 500 wins.',
    ],
    faq: [
      ['How do you score UNO?', 'The first player to empty their hand collects points for the cards still held by everyone else: number cards at face value, Skip, Reverse and Draw Two at 20 each, and Wild and Wild Draw Four at 50 each.'],
      ['Who scores points in UNO?', 'Only the player who went out. Everyone else enters 0 for the hand.'],
      ['What about special cards from newer decks?', 'Some editions include extra cards with their own point values. Add those points to Number card points, or use the custom scoreboard if your deck scores very differently.'],
    ],
    related: ['phase10', 'flip7', 'five-crowns', 'golf'],
    sheet: { layout: 'rounds', players: 6, rows: 18, rowLabel: 'Hand', sub: ['Hand', 'Total'],
      ref: ['Only the player who goes out scores, collecting points for opponents\' cards.', 'Number cards = face value. Skip, Reverse, Draw Two = 20. Wild, Wild Draw Four = 50.', 'First player to reach 500 wins.'] },
  },

  golf: {
    title: 'Free Golf Card Game Scorecard | Our Valenversary',
    description: 'A free scorecard for the Golf card game. Score nine or eighteen holes, including negative cards, and the lowest total wins. Works offline. Printable PDF too.',
    h1: ['Golf card game', 'scorecard'],
    crumb: 'Golf Card Game Scorecard',
    about: [
      'The Golf card game borrows its scoring from the real thing: every round is a hole and the lowest score wins. Depending on how you play, a deuce might be worth minus two and a matched column worth nothing at all, so the numbers can swing both ways.',
      'This scorecard labels each round as a hole and accepts negative scores. Play the default nine holes, or set the round limit to 18 for a full course. Enter each player\'s face-up total at the end of the hole and the leaderboard updates automatically.',
    ],
    faq: [
      ['How do you score the Golf card game?', 'In a common six-card version, Aces are 1, number cards are face value, Jacks and Queens are 10, Kings are 0 and 2s are minus 2. A matching pair in the same column scores 0. Lowest total after nine holes wins.'],
      ['Can I enter negative numbers?', 'Yes. Golf scores can go below zero, so the scorekeeper accepts negative round totals.'],
      ['Does it support four-card or nine-card Golf?', 'Yes. The scorekeeper records each player\'s total for the hole, so it works with any version of the game and any card values your table uses.'],
    ],
    related: ['five-crowns', 'flip7', 'uno', 'phase10'],
    sheet: { layout: 'rounds', players: 8, rows: 21, rowLabel: 'Hole', rowLabels: (i) => (i < 9 ? `Hole ${i + 1}` : i === 9 ? 'Front 9' : i < 19 ? `Hole ${i}` : i === 19 ? 'Back 9' : 'Total'), totalRows: [9, 19, 20], sub: ['Score'], totalRow: false,
      ref: ['Common six-card values: Ace = 1, 2 = -2, 3 to 10 = face value, J and Q = 10, K = 0.', 'A matching pair in the same column = 0. Lowest score wins.', 'Play nine holes or the full 18.'] },
  },

  'oh-hell': {
    title: 'Free Oh Hell Scorekeeper & Score Sheet | Our Valenversary',
    description: 'Track bids and tricks for Oh Hell, also called Oh Pshaw or Up and Down the River. Exact bids earn a 10-point bonus automatically. Free and offline.',
    h1: ['Oh Hell', 'scorekeeper & score sheet'],
    crumb: 'Oh Hell Scorekeeper',
    about: [
      'Oh Hell goes by many names, including Oh Pshaw, Up and Down the River and Blackout, but the heart of it is always the same: bid exactly the number of tricks you will take. The hand size changes every round, and keeping bids and results straight is a job in itself.',
      'This scorekeeper gives every player a bid and a tricks-taken entry each round. Each trick is worth a point and hitting your bid exactly adds a 10-point bonus, so careful bidders pull ahead. The game runs ten rounds by default and you can set any length.',
    ],
    faq: [
      ['How do you score Oh Hell?', 'Scoring varies by table. This scorekeeper uses a popular method: 1 point per trick taken, plus 10 points if you take exactly the number you bid.'],
      ['How many rounds is a game?', 'It depends on how far the deal goes up and down. Ten rounds is the default here; change the round limit to match your deal.'],
      ['What is the dealer\'s rule?', 'Many tables do not allow the total of all bids to equal the number of tricks in the hand, so someone is guaranteed to miss. That rule is up to your table; the scorekeeper does not enforce it.'],
    ],
    related: ['spades', 'hearts', 'pinochle', 'five-crowns'],
    sheet: { layout: 'rounds', players: 6, rows: 19, rowLabel: 'Round', sub: ['Bid', 'Took', 'Score'], cards: true, landscape: true,
      ref: ['Write the number of cards dealt each round in the Cards column.', 'Score 1 point per trick taken, plus 10 for making your bid exactly.', 'Highest total after the last round wins.'] },
  },

  farkle: {
    title: 'Free Farkle Score Sheet & Scorekeeper | Our Valenversary',
    description: 'Free Farkle scorekeeper for any number of players. Bank each turn, track running totals and race to 10,000. Works offline, plus a printable score sheet.',
    h1: ['Farkle', 'score sheet & scorekeeper'],
    crumb: 'Farkle Score Sheet',
    about: [
      'Farkle is pure push-your-luck: keep rolling for a bigger turn or bank what you have before the dice turn on you. Scores climb in big jumps toward 10,000, which makes running totals in the margins of a notepad surprisingly error-prone.',
      'This scorekeeper keeps a column for every player. Enter what each player banked on their turn (0 for a Farkle) and the totals update right away. Because Farkle scoring tables differ from house to house, you score the dice using your own rules and enter the result.',
    ],
    faq: [
      ['What is a common Farkle scoring table?', 'A widely used one: a single 1 is 100, a single 5 is 50, three 1s are 1,000 and any other three of a kind is 100 times the number. Many tables add bonuses for four, five or six of a kind, a 1-6 straight and three pairs.'],
      ['Does the scorekeeper calculate dice combinations?', 'No. You score the dice with your house rules and enter the banked total. That keeps it compatible with every Farkle variant.'],
      ['Can I change the winning score?', 'Yes. The default is 10,000. Change the winning threshold under Game setup for a quicker game.'],
    ],
    related: ['yahtzee', 'bunco', 'flip7', 'custom'],
    sheet: { layout: 'rounds', players: 6, rows: 24, rowLabel: 'Turn', sub: ['Banked', 'Total'],
      ref: ['One common table: single 1 = 100, single 5 = 50, three 1s = 1,000, three of a kind = 100 x the number.', 'Many tables add bonuses for four, five or six of a kind, straights and three pairs. Note yours here.', 'Farkle (no scoring dice) = 0 for the turn. First to 10,000 wins; many tables allow one last turn each.'] },
  },

  bunco: {
    title: 'Free Bunco Score Sheet & Scorekeeper | Our Valenversary',
    description: 'Run Bunco night for up to 24 players. Record round wins and Buncos and see the standings instantly. Free Bunco scorekeeper plus a printable tally sheet.',
    h1: ['Bunco', 'score sheet & scorekeeper'],
    crumb: 'Bunco Score Sheet',
    about: [
      'Bunco is more party than strategy: tables of four, a bell at the head table, partners switching every round and a lot of noise when someone rolls three of the target number. Somebody still has to keep track of who won what.',
      'This scorekeeper handles the standings for the whole group. After each round, mark a win for every player whose team won at their table and log any Buncos. The standings update after every round, and the default night is 18 rounds: three sets of six.',
    ],
    faq: [
      ['How does Bunco scoring work?', 'Each round has a target number from 1 to 6. You score 1 point for each die showing the target. Rolling three of the target is a Bunco, worth 21 points. Many groups also award 5 points for three of a kind of any other number.'],
      ['Who wins a round of Bunco?', 'At the head table, the first team to 21 ends the round. At every table, the team with more points wins. Each player on the winning team records a win.'],
      ['Are Buncos added to wins?', 'No. Buncos are recorded for reference and prizes, and the standings are based on round wins.'],
    ],
    related: ['yahtzee', 'farkle', 'custom', 'uno'],
    sheet: { layout: 'roster', players: 12, rounds: 18, extra: ['Wins', 'Losses', 'Buncos'],
      ref: ['Roll three dice. 1 point per die matching the round number (rounds 1 to 6).', 'Bunco: three dice of the round number = 21 points. Common house rule: other three of a kind = 5.', 'Mark W or L each round. Most wins at the end of the night takes it.'] },
  },

  'mexican-train': {
    title: 'Free Mexican Train Dominoes Score Sheet | Our Valenversary',
    description: 'Free Mexican Train scorekeeper for a double-12 set. Shows the starting double each round, totals pips across 13 rounds and finds the low score. No ads.',
    h1: ['Mexican Train', 'dominoes score sheet'],
    crumb: 'Mexican Train Score Sheet',
    about: [
      'A full game of Mexican Train with a double-12 set takes thirteen rounds, starting on the double 12 and working down to the double blank. Over an evening it is easy to forget which double comes next, and the pip counts pile up.',
      'This scorecard labels every round with its starting double. When a player dominoes, everyone else counts the pips left in their hand and enters them; the player who went out enters 0. Totals accumulate across all thirteen rounds and the lowest score wins.',
    ],
    faq: [
      ['How do you score Mexican Train?', 'At the end of each round, players add up the pips on the dominoes left in their hands. That number is added to their total, and the lowest total after the final round wins.'],
      ['How many rounds are in Mexican Train?', 'With a double-12 set, 13 rounds: one for each double from 12 down to blank. Use the round limit to play a shorter game.'],
      ['How much is the double blank worth?', 'It has no pips, but many tables count a leftover double blank as 50 points. Add that to the pip total if your group plays that way.'],
    ],
    related: ['draw-dominoes', 'block-dominoes', 'all-fives', 'rummikub'],
    sheet: { layout: 'rounds', players: 8, rows: 14, rowLabel: 'Round', rowLabels: (i) => (i < 13 ? `Double ${12 - i === 0 ? 'blank' : 12 - i}` : 'Total'), totalRows: [13], sub: ['Pips'], totalRow: false,
      ref: ['Each round starts on the next lower double, from 12 down to blank.', 'Count the pips left in your hand. The player who dominoes scores 0.', 'Lowest total after 13 rounds wins. Many tables count a leftover double blank as 50.'] },
  },

  'all-fives': {
    title: 'Free All Fives Dominoes Scorekeeper | Our Valenversary',
    description: 'Score All Fives (Muggins) dominoes: points for open ends that total a multiple of five, plus end-of-hand points. Free scorekeeper and printable score sheet.',
    h1: ['All Fives', 'dominoes scorekeeper'],
    crumb: 'All Fives Scorekeeper',
    about: [
      'All Fives, also known as Muggins or Five Up, rewards players who can do quick arithmetic. Every time the open ends of the layout add up to a multiple of five, you score that total, and then there is another round of points when the hand is over.',
      'This scorekeeper separates the two so nothing is missed. Enter points made during play and end-of-hand points awarded from opponents\' tiles. The total climbs toward 150 by default, and you can switch to 61, 250 or any target your table uses.',
    ],
    faq: [
      ['How do you score All Fives?', 'During play, whenever the pips on all the open ends add up to a multiple of five, you score that number. When a player dominoes, they also score the pips left in opponents\' hands, usually rounded to the nearest five.'],
      ['What score does All Fives play to?', 'Common targets are 61 (often counted on a cribbage board), 150 and 250. The default here is 150; change it under Game setup.'],
      ['What is Muggins?', 'Muggins is another name for All Fives. In some groups, if a player misses points they could have claimed, an opponent can call "muggins" and take them.'],
    ],
    related: ['draw-dominoes', 'block-dominoes', 'mexican-train', 'cribbage'],
    sheet: { layout: 'rounds', players: 4, rows: 24, rowLabel: 'Hand', sub: ['Play', 'End', 'Total'], landscape: true,
      ref: ['Score the total of the open ends whenever it is a multiple of 5.', 'Domino: score opponents\' remaining pips, usually rounded to the nearest 5.', 'Common targets: 61, 150 or 250.'] },
  },

  'block-dominoes': {
    title: 'Free Block Dominoes Scorekeeper | Our Valenversary',
    description: 'A simple, free scorepad for Block Dominoes. Record the pips won each hand, including blocked games, and play to 100. Works offline, printable PDF too.',
    h1: ['Block Dominoes', 'scorekeeper'],
    crumb: 'Block Dominoes Scorekeeper',
    about: [
      'Block Dominoes is the simplest of the classic domino games: no drawing from the boneyard, no spinners, just matching ends until someone runs out or nobody can move. The scoring is just as simple, which makes it a great first domino game for kids.',
      'This scorekeeper is built for that simplicity. Whoever dominoes, or holds the lowest pip count when the game is blocked, enters the pips from the other hands, and everyone else enters zero. The first player to reach 100 wins, or set a longer target for a longer evening.',
    ],
    faq: [
      ['How do you score Block Dominoes?', 'The player who plays their last tile scores the total pips left in opponents\' hands. If the game blocks, the player with the lowest pip count wins the hand and scores the opponents\' pips.'],
      ['What is the difference between Block and Draw Dominoes?', 'In Block Dominoes, a player who cannot move simply passes. In Draw Dominoes they must draw from the boneyard until they can play.'],
      ['Some tables score only the difference. Can I do that?', 'Yes. Enter whatever number your rules award. The scorekeeper just adds it to the winner\'s total.'],
    ],
    related: ['draw-dominoes', 'all-fives', 'mexican-train', 'rummikub'],
    sheet: { layout: 'rounds', players: 4, rows: 22, rowLabel: 'Hand', sub: ['Points', 'Total'],
      ref: ['No drawing: a player who cannot match passes.', 'The player who dominoes scores the pips left in opponents\' hands. Blocked: lowest hand wins.', 'First to 100 wins (or your table\'s target).'] },
  },

  'draw-dominoes': {
    title: 'Free Draw Dominoes Scorekeeper | Our Valenversary',
    description: 'Keep score for Draw Dominoes, the classic boneyard game. Enter the points won each hand and race to 100. Free scorekeeper and printable score sheet.',
    h1: ['Draw Dominoes', 'scorekeeper'],
    crumb: 'Draw Dominoes Scorekeeper',
    about: [
      'Draw Dominoes is the game many people simply call dominoes. When you cannot play, you draw from the boneyard until you can, so hands stretch out and the pip counts at the end can get large.',
      'This scorekeeper keeps every hand in one place. The player who goes out enters the pips left in the other players\' hands, everyone else enters zero, and the running totals show who is closest to 100. Change the target if your group plays to 150 or 250.',
    ],
    faq: [
      ['How do you score Draw Dominoes?', 'When a player plays their last tile, they score the total pips remaining in all opponents\' hands. If the boneyard runs out and no one can play, the player with the lowest pip count wins the hand.'],
      ['How many tiles do you draw at the start?', 'With a double-six set, two players usually take 7 tiles each, and three or four players take 5 each. The rest form the boneyard.'],
      ['Can I play to a different score?', 'Yes. The default target is 100; set any winning threshold under Game setup.'],
    ],
    related: ['block-dominoes', 'all-fives', 'mexican-train', 'rummikub'],
    sheet: { layout: 'rounds', players: 4, rows: 22, rowLabel: 'Hand', sub: ['Points', 'Total'],
      ref: ['Cannot play? Draw from the boneyard until you can.', 'The player who dominoes scores the pips left in opponents\' hands.', 'First to 100 wins (or your table\'s target).'] },
  },

  rummikub: {
    title: 'Free Rummikub Score Sheet & Calculator | Our Valenversary',
    description: 'Free Rummikub scorekeeper: losers enter their rack as a negative, the winner collects the total. Track every round offline. Printable score sheet included.',
    h1: ['Rummikub', 'score sheet & calculator'],
    crumb: 'Rummikub Score Sheet',
    about: [
      'Rummikub scoring is a zero-sum swap. When someone empties their rack, every other player loses the value of the tiles they are still holding, and the winner gains all of it. Over several rounds the plus and minus columns are easy to mix up.',
      'This scorekeeper accepts negative numbers so each round can be entered the way the rules describe: tiles left as a negative for every player still holding some, and the positive sum for the winner. Five rounds is the default, after which the highest total wins.',
    ],
    faq: [
      ['How do you score Rummikub?', 'When a player goes out, each other player adds up the numbers on their remaining tiles and scores that as a negative. The winner scores the positive total of everyone else\'s penalties.'],
      ['How much is a joker worth?', 'A joker left on your rack usually counts as 30 penalty points.'],
      ['How many rounds should we play?', 'There is no fixed number. Five rounds is the default; you can change the round limit or set a winning score instead.'],
    ],
    related: ['gin-rummy', 'phase10', 'mexican-train', 'five-crowns'],
    sheet: { layout: 'rounds', players: 4, rows: 14, rowLabel: 'Round', sub: ['Round', 'Total'],
      ref: ['Losers: enter the total of tiles left on the rack as a negative. Joker left = -30.', 'Winner: enter the positive sum of everyone else\'s penalties.', 'Initial meld must total at least 30 points. Highest total at the end wins.'] },
  },

  custom: {
    title: 'Free Custom Scoreboard for Any Game | Our Valenversary',
    description: 'A free, flexible scoreboard for board games, trivia, backyard games or house rules. Set the target, round limit and high- or low-score wins. Works offline.',
    h1: ['Custom', 'scoreboard for any game'],
    crumb: 'Custom Scoreboard',
    about: [
      'Not every game night fits a ready-made scorecard. Trivia, backyard games, a board game that came without a score pad, a family card game with rules nobody has written down: they all need a place to keep score.',
      'This custom scoreboard is a blank, flexible score sheet for up to 24 players or teams. Enter any whole number each round, including negatives, choose whether the highest or lowest score wins, and set a target score, a round limit or both.',
    ],
    faq: [
      ['What games can I use the custom scoreboard for?', 'Any game scored in rounds or turns: board games, trivia nights, cornhole, darts, word games or your own family favorites.'],
      ['Can the lowest score win?', 'Yes. Under Game setup, change Winner to Lowest score.'],
      ['How many players can I add?', 'Up to 24 players or teams.'],
    ],
    related: ['yahtzee', 'hearts', 'mexican-train', 'uno'],
    sheet: { layout: 'rounds', players: 8, rows: 22, rowLabel: 'Round', sub: ['Score'], gameField: true,
      ref: ['Write the game and your house rules here:', '', ''] },
  },
};
