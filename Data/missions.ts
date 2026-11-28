export type Mission = {
  id: string;
  title: string;
  description: string;
  objective: number;
  reward: number;
  type: 'capture' | 'explore' | 'collect' | 'rare';
  nextMissionId?: string;
  itemRewards?: {
    itemId: string;
    quantity: number;
  }[];
};

export const missions: Mission[] = [
  // CAPTURE CHAIN
  {
    id: 'first-encounter',
    title: 'First Encounter',
    description: 'Capture 3 normal creatures.',
    objective: 3,
    reward: 50,
    type: 'capture',
    nextMissionId: 'capture-10',
    itemRewards: [
      { itemId: '3', quantity: 3 },
    ],
  },
  {
    id: 'capture-10',
    title: 'Experienced Hunter',
    description: 'Capture 10 normal creatures.',
    objective: 10,
    reward: 100,
    type: 'capture',
    nextMissionId: 'capture-20',
    itemRewards: [
      { itemId: '3', quantity: 4 },
    ],
  },
  {
    id: 'capture-20',
    title: 'Master Hunter',
    description: 'Capture 20 normal creatures.',
    objective: 20,
    reward: 200,
    type: 'capture',
    itemRewards: [
      { itemId: '3', quantity: 6 },
    ],
  },

  // EXPLORATION CHAIN
  {
    id: 'the-explorer',
    title: 'The Explorer',
    description: 'Discover 3 different encounter points.',
    objective: 3,
    reward: 50,
    type: 'explore',
    nextMissionId: 'explore-5',
    itemRewards: [
      { itemId: '2', quantity: 2 },
    ],
  },
  {
    id: 'explore-5',
    title: 'Pathfinder',
    description: 'Discover 5 different encounter points.',
    objective: 5,
    reward: 100,
    type: 'explore',
    nextMissionId: 'explore-10',
    itemRewards: [
      { itemId: '2', quantity: 3 },
    ],
  },
  {
    id: 'explore-10',
    title: 'World Explorer',
    description: 'Discover 10 different encounter points.',
    objective: 10,
    reward: 200,
    type: 'explore',
    itemRewards: [
      { itemId: '2', quantity: 5 },
    ],
  },

  // COLLECTION CHAIN
  {
    id: 'creature-collector',
    title: 'Creature Collector',
    description: 'Capture 5 different species.',
    objective: 5,
    reward: 100,
    type: 'collect',
    nextMissionId: 'collect-10',
    itemRewards: [
      { itemId: '1', quantity: 3 },
    ],
  },
  {
    id: 'collect-10',
    title: 'Dedicated Collector',
    description: 'Capture 10 different species.',
    objective: 10,
    reward: 150,
    type: 'collect',
    nextMissionId: 'collect-20',
    itemRewards: [
      { itemId: '1', quantity: 4 },
    ],
  },
  {
    id: 'collect-20',
    title: 'Creature Archivist',
    description: 'Capture 20 different species.',
    objective: 20,
    reward: 250,
    type: 'collect',
    itemRewards: [
      { itemId: '1', quantity: 6 },
    ],
  },

  // RARE CREATURE CHAIN
  {
    id: 'rare-discovery',
    title: 'Rare Discovery',
    description: 'Capture 1 Rare or Extra Rare creature.',
    objective: 1,
    reward: 150,
    type: 'rare',
    nextMissionId: 'rare-3',
    itemRewards: [
      { itemId: '3', quantity: 2 },
      { itemId: '1', quantity: 2 },
    ],
  },
  {
    id: 'rare-3',
    title: 'Rare Hunter',
    description: 'Capture 3 Rare or Extra Rare creatures.',
    objective: 3,
    reward: 200,
    type: 'rare',
    nextMissionId: 'rare-5',
    itemRewards: [
      { itemId: '3', quantity: 3 },
      { itemId: '1', quantity: 3 },
    ],
  },
  {
    id: 'rare-5',
    title: 'Legendary Tracker',
    description: 'Capture 5 Rare or Extra Rare creatures.',
    objective: 5,
    reward: 300,
    type: 'rare',
    itemRewards: [
      { itemId: '3', quantity: 5 },
      { itemId: '1', quantity: 5 },
    ],
  },
];
