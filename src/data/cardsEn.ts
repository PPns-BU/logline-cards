import { BUT_CARDS, CHECKLIST_ITEMS, GENRE_CARDS, MUST_CARDS, WHEN_CARDS, type DeckKey } from './cards';

// English versions, in the same order as the Thai decks in cards.ts.
// Keep each list the same length and order as its Thai deck.
export const WHEN_CARDS_EN: string[] = [
  'a class president who can’t bring themselves to say "no"',
  'a med student who’s afraid of blood',
  'a janitor who knows everyone’s secrets',
  'a new kid who hasn’t made a single friend',
  'an athlete who’s secretly scared of competing',
  'a delivery kid who can never remember the way',
  'a librarian who has read every book except the last one',
  'a street musician who guards their own voice',
  'a night-shift convenience store clerk who’s always sleepy',
  'a student teacher whose voice shakes whenever people look',

  'a stray cat who secretly wants a home',
  'a guard dog who’s afraid of the dark',
  'a parrot who can only speak the truth',
  'a turtle who’s tired of being told to calm down',
  'a lost pigeon carrying an important letter',
  'a little frog who wants to see the sea just once',
  'a squirrel who forgot where it hid its things',
  'a house mouse who wants to be head chef of the kitchen',
  'a firefly whose light is fading little by little',
  'a goldfish who remembers everything and never forgets',

  'a ghost who’s afraid of people',
  'a robot who has secretly learned to cry',
  'a wizard who can only remember one spell',
  'a doll nobody has played with in a long time',
  'a pocket watch that runs backward every midnight',
  'an old umbrella that only opens when something important happens',
  'a small giant who speaks too softly',
  'a shadow that wandered away from its owner by accident',
  'a letter nobody is willing to open',
  'a dragon who feels the cold and can only breathe warm smoke',

  'a 10th grader who’s terrified of making mistakes',
  'a straight-A student who secretly hates exams',
  'an eldest sibling who has to look after the younger ones after school',
  'a student who keeps telling little lies',
  'a music-club drummer who’s always off the beat',
  'a shy kid who’s the best artist in class',
  'a best friend who’s about to change schools',
  'a student who has never once been late',
  'a food vendor outside school who knows every kid’s name',
  'a kid who just got their first phone',
  'a kid who lives alone with their grandma',
  'a science-track student who secretly wants to study art',
  'a club president with no members left',
  'a grandpa who’s just learning to use the internet',
  'a substitute player who has never gotten into a game',
];

export const MUST_CARDS_EN: string[] = [
  'find a friend who went missing, before it gets dark',
  'get back something important, before its owner notices',
  'manage to say sorry, before the other person leaves tomorrow',
  'win a contest they’ve never entered before, by tonight',
  'get a stranger home, before midnight',
  'keep a secret, until the sun comes up',
  'make someone who never smiles laugh, within an hour',
  'find who sent a mysterious letter, before the last one arrives',
  'deliver an important message, before the rain stops',
  'save a place full of memories, before it’s torn down tomorrow morning',
  'clear up a misunderstanding, before the last train leaves',
  'find a way out of an unfamiliar place, before every door locks',
  'change the mind of someone about to give up, within ten minutes',
  'track down a mysterious sound heard every night, before it goes silent forever',
  'fix something broken good as new, before an important event begins',
  'prove their innocence, before everyone makes up their mind',
  'rescue someone in danger, on the night a storm hits',
  'keep an old promise, before the anniversary passes',
  'collect every scattered piece, before the first light of day',
  'stop a spreading rumor, before the whole town believes it',
  'hide a forbidden object, before the search begins',
  'take something lost back where it belongs, before winter comes',
  'warn everyone in time, before something terrible happens',
  'break a strange curse, before the clock strikes twelve',
  'keep everything calm, until the show is over',
  'build something new out of leftovers, within a single day',
  'swap the fake for the real thing, before the curtain rises',
  'comfort someone who’s heartbroken, before they make a big decision',
  'uncover a hidden truth, before every memory fades',
  'get across a dangerous place, before time runs out',
];

export const BUT_CARDS_EN: string[] = [
  'there’s only one try left',
  'a storm is coming',
  'the way back is already closed',
  'the power is out across the area for no known reason',
  'the only map keeps leading the wrong way',
  'what they’re looking for has already changed shape',
  'time is running twice as fast as usual',
  'everyone around them is heading the other way',
  'it’s too loud for anyone to understand each other',
  'a key condition changed just a moment ago',

  'the only helper is an old enemy',
  'nobody believes a word they say',
  'their best friend wants the very same thing',
  'the person they trust most has vanished with the key',
  'the other side takes their good intentions the wrong way',
  'a fierce rival is always one step ahead',
  'they must team up with someone they can’t communicate with at all',
  'the owner of the place lets absolutely no one through',
  'someone is eavesdropping, waiting for the moment to expose them',
  'the person who needs help won’t open up to anyone',

  'deep down, they’re not sure they really want to do it',
  'if they tell the truth, someone they love will get hurt',
  'they once promised themselves never to do this again',
  'the closer they get, the louder the fear inside grows',
  'succeeding may cost them something they love',
  'a secret from their own past is about to come out',
  'their power or ability is about to run out',
  'part of their memory about all this is blank',
  'they must choose between what’s right and what they want',
  'they know they may not be right for this job at all',
];

export const GENRE_CARDS_EN: string[] = [
  'Drama',
  'Comedy',
  'Horror',
  'Mystery',
  'Romance',
  'Adventure',
  'Fantasy',
  'Sci-Fi',
];

export const CHECKLIST_EN: Record<string, string> = {
  visual: 'Can you picture the character?',
  action: 'Can you see the action?',
  urgency: 'Do you know why it’s urgent, and what’s lost if they fail?',
  conflict: 'Can you see who or what stands in the way?',
  curiosity: 'Do you want to know how it ends?',
};

export const DECK_TITLE_EN: Record<DeckKey, string> = {
  when: 'When',
  must: 'must',
  but: 'but',
  genre: 'Genre',
};

export const DECK_SUBTITLE_EN: Record<DeckKey, string> = {
  when: 'Character + trait',
  must: 'Goal + deadline',
  but: 'Obstacle',
  genre: 'Tone and flavor',
};

const pairs: Array<[string[], string[]]> = [
  [WHEN_CARDS, WHEN_CARDS_EN],
  [MUST_CARDS, MUST_CARDS_EN],
  [BUT_CARDS, BUT_CARDS_EN],
  [GENRE_CARDS, GENRE_CARDS_EN],
];

const CARD_EN_MAP = new Map<string, string>();
for (const [th, en] of pairs) {
  th.forEach((text, i) => {
    if (en[i]) CARD_EN_MAP.set(text, en[i]);
  });
}
for (const item of CHECKLIST_ITEMS) {
  if (CHECKLIST_EN[item.id]) CARD_EN_MAP.set(item.label, CHECKLIST_EN[item.id]);
}

/** English text for a Thai card (or the Thai text itself if none is set). */
export function cardToEnglish(th: string): string {
  return CARD_EN_MAP.get(th) ?? th;
}

export function hasEnglish(th: string): boolean {
  return CARD_EN_MAP.has(th);
}
