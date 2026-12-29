// Names, traits and the story. The rules live in Blood; this file is only words.
const CAST = {
  0: ['Plasma', 'Pale, half from outside, and nobody lets him forget it. Can take blood from anyone.'],
  1: ['Old Marrow', 'He made everyone in here. Universal donor, and his blood restores 2 loyalty.'],
  2: ['Rhesus', 'The right hand. Every kill heals him 1 pint.'],
  3: ['Clot', 'He stands in doorways. On guard, he stops 2 damage instead of 1.'],
  4: ['Cap', 'Short for Capillary. Small enough to slip back through a valve for free.'],
  5: ['Sepsis', 'The strongest arm you have, and rotten inside. Loses 1 loyalty every beat.'],
  6: ['Carmine', 'The painter. Your cousin on the outside.'],
  7: ['Leuko', 'A White Cell now, and still your cousin. Offers your men a deal, then moves on.'],
  8: ['Warfarin', 'Runs the Thinners. Cannot be hit while his men stand with him.'],
  9: ['Heparin', 'Thinner. Fast, clean, no conversation.'], 10: ['Aspirin', 'Thinner. Small, round, takes it personally.'],
  11: ['Hirudo', 'King of the Leeches. Cannot be hit while his men stand with him.'],
  12: ['Tick', 'Leech. Once he is on you, he stays.'], 13: ['Skeeter', 'Leech. You hear him first.'],
  14: ['Citrate', 'Thinner. Keeps the book on every bet in the heart.'],
  15: ['Scab', 'New blood. Covers for people.'], 16: ['Bruise', 'New blood. Shows up a day late.'],
  17: ['Nosebleed', 'New blood. Starts for no reason.'], 18: ['Drip', 'New blood. Never stops talking.'], 19: ['Dabi', 'Thinner. The new formula.'],
};
const ROOMS = ['Intake', 'The Yard', 'The Infirmary', 'The Block'];
const PERKS = [
  [1, 'Iron in the blood', 'Start every chapter with 3 more iron.'], [2, 'Thick skin', 'Every member carries 1 more pint.'],
  [4, 'Open valves', 'Moving against the flow is free for everyone.'], [8, 'Quiet hands', 'Kills add no extra heat.'],
  [16, 'One blood', 'Anyone can give blood to anyone.'],
];
const CHAPTERS = [
  { name: 'Intake', goal: 'Blood Plasma in: he must make a kill himself.',
    before: [[null, 'The prison is a heart. Four chambers, one way through, and it never stops beating.'], [2, 'You? Look at you. You are see-through.'], [0, 'My mother was from here. I bleed the same as you.'], [1, 'Then show us. La Vena has one door in and one door out, and both of them are red.']],
    after: [[1, 'Blood in. You are ours now, and there is no paper to sign.'], [0, 'And if I ever want out?'], [1, 'Blood out, mijo. That is all the paper there is.']] },
  { name: 'The ledger', goal: 'Clear every Leech out of the heart.',
    before: [[4, 'The Leeches run the trade. They get a man hooked, then they own him.'], [3, 'They took my brother like that. A little every day.'], [1, 'Then we take the ledger. Watch your men. A Leech never hits you, he just makes you stop caring.']],
    after: [[2, 'No more Leeches. So who runs the trade now?'], [1, 'Nobody. We are not here to become them.'], [2, 'Everyone in here says that once.']] },
  { name: 'White Cells', goal: 'Keep the oath for 7 beats. Nobody walks, Plasma and Marrow live.',
    before: [[7, 'Hello, cousin.'], [0, 'They gave you a hat.'], [7, 'They gave me a way out. I am here to offer your people the same one.'], [0, 'There is no way out, Leuko. You were there when we said the words.'], [7, 'We were children. We cut our thumbs.']],
    after: [[7, 'Not one of them talked. Do you know what they were turning down?'], [0, 'Do you know what they were keeping?']] },
  { name: 'Bad blood', goal: 'Kill Warfarin.',
    before: [[5, 'You want Warfarin? I will open him for you. I was his, before.'], [2, 'I do not like him. He is warm all the time.'], [1, 'He is strong and he is sick. Keep giving to him or he will turn. If he turns, you know the rule.']],
    after: [[2, 'Warfarin is done.'], [null, 'That night they put Old Marrow on a transfer bus. The bus arrived. He did not.'], [0, 'He never left us. Look down at your hands. Who do you think that is?']] },
  { name: 'Four chambers', goal: 'Hold all four chambers when a beat ends: a sworn member in each, no rivals.',
    before: [[2, 'They are all moving on us at once. No Marrow. They think there is nobody to follow.'], [0, 'Then we stop following. We take the whole heart.'], [7, 'Cousin, if you do this, you are never coming out.'], [0, 'I know. I was there when we said the words.']],
    after: [[null, 'Four chambers, one colour. The heart belongs to La Vena, and Plasma belongs to the heart.'], [6, 'I painted you on the river wall. All three of us, before.'], [7, 'He made him pale. You can hardly see him.'], [6, 'You can see him. You just have to know he is there.'], [null, 'Outside, two cousins stand at a wall until the light goes. Inside, it beats.']] },
];
const LOSSES = {
  OathBroken: ['The oath is broken', 'A sworn man walked out alive. In La Vena that cannot happen, so La Vena is over.'],
  LeaderDead: ['Blood out', 'La Vena lost the man it was following. He kept the oath, at least.'],
  TimeUp: ['Out of beats', 'The heart moved on without you.'],
};
const LOOPHOLES = [[1, 'Parole board', 'Good behaviour opens the gate.'], [2, 'White Cell deal', 'Sign the papers, get a new name.'], [4, 'Faked death', 'Stop your pulse, ride out in the hearse.'], [8, 'Borrowed kill', 'Take credit for someone else’s blood.']];
const ANSWERS = [[1, 'Eyes on the gate', 'Any sworn man who leaves is met there, unless the books say he is dead.'], [2, 'Check the pulse', 'Marrow visits the morgue himself.'], [4, 'By your own hand', 'Nobody is sworn on another man’s kill.'], [8, 'No courthouse', 'Nobody goes to talk to the White Cells.']];
const SOULS = [0, 2, 4];
const ACTS = {
  Arrive: 'comes in through Intake.', Kill: 'makes his kill.', Swear: 'swears the oath.', BorrowKill: 'swears on a kill that was not his.',
  Paroled: 'gets his parole.', CutDeal: 'goes to see the White Cells.', SignPapers: 'signs the papers.', Flatline: 'stops his own pulse.',
  HearseOut: 'rides out in the hearse.', WalkOut: 'walks away, alive.', Die: 'dies.', PulseCheck: 'gets a visit from Marrow.', GateHit: 'is met at the gate.',
};
