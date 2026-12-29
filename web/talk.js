// Who says what, and when. Two lines are short nods to the film, the rest are ours.
const NAMES = { miklo: 'Miklo Sangre', paco: 'Paco White Cell', cruz: 'Cruz Carmine', montana: 'Montana Marrow', magic: 'Magic Rhesus', popeye: 'Popeye Sepsis', chuey: 'Chuey Capillary', geronimo: 'Geronimo Clot', boss0: 'Spider', boss1: 'Big Al', boss2: 'Popeye', boss3: 'Red Ryder', van: 'The Aryan Vanguard', abuela: 'Abuela', gunner: 'Vanguard gunman', puntos: 'Tres Puntos' };
const PLACES = ['East Los', 'San Quentin', 'The tier', 'The river wall'];
const TALK = {
  start: [['cruz', 'Vatos Locos forever, carnal!'], ['paco', 'Tres Puntos crossed the bridge. Handle it.'], ['cruz', 'They painted over our wall. Go paint them.'], ['miklo', 'Half from outside. Red all the way through.']],
  place1: [['montana', 'Welcome to San Quentin. In here, blood in, blood out.'], ['magic', 'The Vanguard runs this yard. Not for long.']],
  place2: [['montana', 'They own the kitchen. We own the hunger.'], ['magic', 'Tier is ours if you can hold it.']],
  place3: [['cruz', 'I saved you a spot on the wall, primo.'], ['miklo', 'Paint me standing.']],
  boss0: [['boss0', 'Wrong side of the bridge, half-blood.']], boss1: [['boss1', 'You want in my kitchen, kid? Bring a knife.']], boss2: [['popeye', 'Nothing personal, ese. They paid better.']], boss3: [['boss3', 'You could have been one of us.'], ['boss3', 'Half of you is ours, and you picked them?']],
  down0: [['paco', 'That is for the wall.'], ['cruz', 'Spider down! Órale!']], down1: [['montana', 'Blood in. You are La Onda now.']], down2: [['magic', 'Blood out, Popeye.']], down3: [['miklo', 'I was never one of you.']],
  gift0: [['geronimo', 'Behind me, carnal.']], gift1: [['magic', 'I got your back. And your sides.']], gift2: [['chuey', 'Ándale, ándale, move!']], gift3: [['montana', 'Take my blood. That is what it is for.']],
  sold: [['popeye', 'Hey Vanguard! He is right here!'], ['popeye', 'Sorry, ese. Business.']],
  twist1: [['cruz', 'Move! No brakes on this thing!'], ['chuey', 'Get out the road, primo!']], twist2: [['van', 'Lights out, boy.'], ['magic', 'They cut the power. Stay close.']], twist3: [['paco', 'Police! Nobody move. That means you, cousin.'], ['paco', 'I gave you a way out, Miklo.']], twist4: [['van', 'Line up! Walk him down!']], twist5: [['montana', 'Tonight the dead walk with us.']],
  gun1: [['chuey', 'Machete! Now we are talking!'], ['magic', 'Cut the grass, carnal.']], gun2: [['geronimo', 'Knock knock.'], ['miklo', 'Everybody back up!']], gun3: [['cruz', 'My grandfather wore a zoot suit with that!'], ['miklo', 'Spell my name on the wall.']], gun4: [['magic', 'Padlock in a sock. A classic.']], gun5: [['chuey', 'That pruno was for the party!'], ['popeye', 'Hey! That took me three weeks!']], gun6: [['geronimo', 'Somebody re-rack that.'], ['montana', 'Use your legs, mijo.']], gun7: [['abuela', '¡Mijo! ¿Qué te dije?'], ['abuela', 'La chancla does not miss.']],
  shield: [['magic', 'Go around the shield, carnal!'], ['montana', 'Wait for his swing, mijo.'], ['paco', 'That shield is department issue, cousin.']],
  aims: [['gunner', 'Hold still, kid.'], ['gunner', 'Got one with your name on it.']], empty: [['magic', 'You are out! Back to the shiv!']],
  march0: [['puntos', 'Line up! This is our bridge!']],
  leg: [['miklo', 'You took my leg. I got another one.'], ['miklo', 'Still standing, carnal.']], low: [['montana', 'You are running dry, mijo. Hit something!'], ['magic', 'You are bleeding out! Move!']], hot: [['cruz', 'Look at him go!'], ['miklo', 'Life’s a risk, carnal.'], ['chuey', 'He is loco! I love it!']], hurt: [['van', 'Stick him!'], ['van', 'Got him!']], hurt0: [['puntos', 'Stick him, ese!']],
};
const LAST = ['Blood out, the only way out.', 'Cruz will paint you on the wall.', 'Paco heard it on the radio.', 'Montana says you died well.', 'The Vanguard is already bragging.', 'La Onda does not forget.'];
