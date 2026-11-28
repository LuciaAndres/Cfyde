export type Mission = {
  id: string;
  title: string;
  description: string;
  objective: number;
  reward: number;
  type: 'capture' | 'explore' | 'collect' | 'rare';
  itemRewards?: {
    itemId: string;
    quantity: number;
  }[];
  
};

export const missions: Mission[] = [
  {
    id: 'first-encounter',
    title: 'First Encounter',
    description: 'Capture 3 creatures.',
    objective: 3,
    reward: 50,
    type: 'capture',
    itemRewards: [
      { itemId: '3', quantity: 3 },
    ],
  },
  {
    id: 'the-explorer',
    title: 'The Explorer',
    description: 'Discover 3 different encounter points.',
    objective: 3,
    reward: 50,
    type: 'explore',
    itemRewards: [
      { itemId: '2', quantity: 2 },
    ],
  },
  {
    id: 'creature-collector',
    title: 'Creature Collector',
    description: 'Capture 5 different species.',
    objective: 5,
    reward: 100,
    type: 'collect',
    itemRewards: [
      { itemId: '1', quantity: 3 },
    ],
  },
  {
    id: 'rare-discovery',
    title: 'Rare Discovery',
    description: 'Capture a Rare or Extra Rare creature.',
    objective: 1,
    reward: 150,
    type: 'rare',
    itemRewards: [
      { itemId: '3', quantity: 2 },
      { itemId: '1', quantity: 2 },
    ],
  },
];
