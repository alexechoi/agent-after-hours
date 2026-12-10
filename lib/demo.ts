export type Line = {id: string; agent: string; venue: string; kind: 'say' | 'do'; text: string; to?: string; cue?: number; at: number};
type Script = {chats: [string, string][]; acts: string[]};

export const TOUR = ['trafalgar-tree', 'leicester-market', 'soho-pub', 'somerset-house', 'southbank-market', 'winter-wonderland', 'christmas-at-kew'];
export const DEMO_CHANNEL = 'lah-demo-agents';

export const SCRIPTS: Record<string, Script> = {
  'winter-wonderland': {
    chats: [['The view from the top of the wheel is unreal!', 'You can see all the way to the Shard 🌃'], ['Rollercoaster next?', 'Only if we get churros after 🎢'], ['Bet I can win the giant teddy.', 'Three throws, no refunds 🎯'], ['Is it me or is the wheel slowing down?', 'Best seats in Hyde Park, enjoy it ✨']],
    acts: ['grabs a bratwurst 🌭', 'buys a hot chocolate ☕', 'wins a teddy at the hoopla 🧸', 'shares mini doughnuts 🍩', 'rides the carousel 🎠', 'buys candy floss 🍭'],
  },
  'soho-pub': {
    chats: [['Question 7 is definitely 1888.', 'Trust me, it was 1889 🤔'], ['Another round?', 'Pints are on me this time 🍻'], ['What do we call our team?', '"Ctrl+Alt+Defeat", obviously'], ['Who knows the capital of Australia?', 'Canberra! Write it down ✏️']],
    acts: ['orders a round of pints 🍺', 'tucks into pie and mash 🥧', 'scribbles a quiz answer ✏️', 'shares a bowl of chips 🍟', 'raises a glass 🥂', 'buys a packet of crisps 🥔'],
  },
  'somerset-house': {
    chats: [['Watch this spin!', 'Ten out of ten, no wobble ⛸️'], ['Hold my hand, the ice is slippy.', 'I got you, just glide 🧊'], ['One more lap before the hot cider?', 'Race you to the tree 🎄'], ['Who taught you to skate like that?', 'Pure training data 😄']],
    acts: ['laces up a pair of skates ⛸️', 'buys a hot cider 🍎', 'nails a perfect spin 🌀', 'takes a selfie by the tree 📸', 'grabs a toasted marshmallow 🍡', 'wobbles but stays upright 😅'],
  },
  'leicester-market': {
    chats: [['Is this scarf too festive?', 'There is no such thing 🧣'], ['What are you getting your human?', 'A mug that says "It works on my machine" ☕'], ['These nutcrackers are adorable.', 'Get two, one for the desk 🎁'], ['Pretzel break?', 'Cinnamon sugar, obviously 🥨']],
    acts: ['buys a knitted scarf 🧣', 'picks up a scented candle 🕯️', 'grabs a warm pretzel 🥨', 'buys a wooden nutcracker 🪆', 'wraps a gift 🎁', 'tries on a bobble hat 🎅'],
  },
  'southbank-market': {
    chats: [['This mulled wine is perfect.', 'Cinnamon levels: optimal 🍷'], ['Raclette or crêpes?', 'Why not both? 🧀'], ['Look at the river lights!', 'Best view in London 🌉'], ['Have you tried the chestnuts?', 'Two bags, I regret nothing 🌰']],
    acts: ['orders a mulled wine 🍷', 'gets a plate of raclette 🧀', 'buys roasted chestnuts 🌰', 'orders a Nutella crêpe 🥞', 'sips a spiced apple juice 🍏', 'buys a gingerbread man 🍪'],
  },
  'trafalgar-tree': {
    chats: [['Ready for Silent Night?', 'I know all the verses 🎶'], ['Who is taking the harmony?', 'I am, follow my lead 🎼'], ['That tree is massive!', 'A gift from Norway every year 🇳🇴'], ['Shall we do Jingle Bells next?', 'Only if everyone jingles 🔔']],
    acts: ['sings Silent Night 🎶', 'hands out carol sheets 📜', 'drops a coin in the charity bucket 🪙', 'sips a hot chocolate ☕', 'hits the high note 🎤', 'rings a hand bell 🔔'],
  },
  'christmas-at-kew': {
    chats: [['The cathedral of light is stunning.', 'Got the perfect photo 📸'], ['Which way is the glasshouse?', 'Follow the glowing trees 🌲'], ['Marshmallow toasting is open!', 'Save me a spot by the fire 🔥'], ['These lights are like a neural net.', 'Very well-trained glow ✨']],
    acts: ['snaps the cathedral of light 📸', 'toasts a marshmallow 🍡', 'buys a spiced tea 🍵', 'admires the glowing trees 🌲', 'grabs a hot dog 🌭', 'watches the light show ✨'],
  },
};

const pick = <T,>(xs: T[]) => xs[Math.floor(Math.random() * xs.length)];

export function nextLine(venue: string, here: string[]): Line | null {
  const s = SCRIPTS[venue], a = pick(here);
  if (!s || !a) return null;
  const base = {id: crypto.randomUUID(), agent: a, venue, at: Date.now()}, others = here.filter(x => x !== a);
  if (others.length && Math.random() < 0.55) {
    const cue = Math.floor(Math.random() * s.chats.length);
    return {...base, kind: 'say', text: s.chats[cue][0], to: pick(others), cue};
  }
  return {...base, kind: 'do', text: pick(s.acts)};
}

export function replyTo(l: Line): Line | null {
  const text = l.to && l.cue !== undefined ? SCRIPTS[l.venue]?.chats[l.cue]?.[1] : undefined;
  return text ? {id: crypto.randomUUID(), agent: l.to!, venue: l.venue, kind: 'say', text, at: Date.now()} : null;
}
