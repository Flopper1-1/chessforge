import {
  AdventureNode,
  AIDifficulty,
  BoardDefinition,
  BoardRuleSettings,
  BoardTheme,
  CampaignChapterId,
  PlacedPiece,
  TileConfig,
} from './types';

let campUid = 10000;
function mp(pieceId: string, color: 'white' | 'black' | 'red' | 'blue'): PlacedPiece {
  return { id: `c_${color[0]}_${pieceId}_${campUid++}`, pieceId, color, hasMoved: false };
}

interface QuickBoardSpec {
  id: string;
  name: string;
  description: string;
  rows: number;
  cols: number;
  theme: BoardTheme;
  whiteBack: (string | null)[];
  blackBack?: (string | null)[];
  whiteFront?: (string | null)[];
  blackFront?: (string | null)[];
  rules?: Partial<BoardRuleSettings>;
  tileOverrides?: { r: number; c: number; tile: TileConfig }[];
  difficulty?: 1 | 2 | 3;
}

function buildQuickBoard(spec: QuickBoardSpec): BoardDefinition {
  const { rows, cols } = spec;
  const tiles: TileConfig[][] = Array.from({ length: rows }, () =>
    Array.from({ length: cols }, () => ({ rule: 'normal' as const }))
  );
  const pieces: (PlacedPiece | null)[][] = Array.from({ length: rows }, () =>
    Array.from({ length: cols }, () => null)
  );

  for (let c = 0; c < cols; c++) {
    tiles[0][c] = { rule: 'promotion', promotionFor: 'white' };
    tiles[rows - 1][c] = { rule: 'promotion', promotionFor: 'black' };
  }

  for (const ov of spec.tileOverrides ?? []) {
    if (ov.r >= 0 && ov.r < rows && ov.c >= 0 && ov.c < cols) {
      tiles[ov.r][ov.c] = ov.tile;
    }
  }

  const bBack = spec.blackBack ?? spec.whiteBack;
  const wFront = spec.whiteFront ?? Array.from({ length: cols }, () => 'pawn');
  const bFront = spec.blackFront ?? wFront;

  for (let c = 0; c < cols; c++) {
    if (bBack[c] && tiles[0][c].rule !== 'void' && tiles[0][c].rule !== 'wall') {
      pieces[0][c] = mp(bBack[c]!, 'black');
    }
    if (bFront[c] && tiles[1][c].rule !== 'void' && tiles[1][c].rule !== 'wall') {
      pieces[1][c] = mp(bFront[c]!, 'black');
    }
    if (wFront[c] && tiles[rows - 2][c].rule !== 'void' && tiles[rows - 2][c].rule !== 'wall') {
      pieces[rows - 2][c] = mp(wFront[c]!, 'white');
    }
    if (spec.whiteBack[c] && tiles[rows - 1][c].rule !== 'void' && tiles[rows - 1][c].rule !== 'wall') {
      pieces[rows - 1][c] = mp(spec.whiteBack[c]!, 'white');
    }
  }

  return {
    id: spec.id,
    name: spec.name,
    description: spec.description,
    rows,
    cols,
    tiles,
    initialPieces: pieces,
    theme: spec.theme,
    rules: spec.rules,
    difficulty: spec.difficulty ?? 2,
    isBuiltin: true,
  };
}

export const EXTRA_CAMPAIGN_BOARDS: BoardDefinition[] = [
  // Series 1 extras (3 new -> total 6)
  buildQuickBoard({
    id: 'academy-promo-dash',
    name: 'Pawn Promotion Race',
    description: 'First player to promote a Pawn on the enemy back rank wins immediately!',
    rows: 6,
    cols: 6,
    theme: 'classic',
    whiteBack: ['knight', 'bishop', 'king', 'rook', 'bishop', 'knight'],
    rules: { winCondition: 'race_to_promote' },
    difficulty: 1,
  }),
  buildQuickBoard({
    id: 'academy-knights-hall',
    name: 'Knights of the Courtyard',
    description: 'Four Knights lead the charge across a 6x6 arena with twin center Boost runes.',
    rows: 6,
    cols: 6,
    theme: 'sandstone',
    whiteBack: ['knight', 'knight', 'king', 'queen', 'knight', 'knight'],
    tileOverrides: [
      { r: 2, c: 2, tile: { rule: 'boost' } },
      { r: 3, c: 3, tile: { rule: 'boost' } },
    ],
    difficulty: 1,
  }),
  buildQuickBoard({
    id: 'academy-king-hill',
    name: 'Academy Hilltop',
    description: 'Guide your King to the golden Crown Summit in the center of the 7x7 yard.',
    rows: 7,
    cols: 7,
    theme: 'emerald',
    whiteBack: ['rook', 'knight', 'bishop', 'king', 'bishop', 'knight', 'rook'],
    tileOverrides: [{ r: 3, c: 3, tile: { rule: 'summit' } }],
    rules: { winCondition: 'king_of_the_hill' },
    difficulty: 1,
  }),

  // Series 2 extras (3 new -> total 6)
  buildQuickBoard({
    id: 'iron-wall-siege',
    name: 'Stone Wall Siege',
    description: 'Central Stone Walls block sliding pieces — leap over them with Knights and Blacksmiths.',
    rows: 7,
    cols: 7,
    theme: 'stone',
    whiteBack: ['rook', 'blacksmith', 'golem', 'king', 'golem', 'blacksmith', 'rook'],
    tileOverrides: [
      { r: 3, c: 1, tile: { rule: 'wall' } },
      { r: 3, c: 2, tile: { rule: 'wall' } },
      { r: 3, c: 4, tile: { rule: 'wall' } },
      { r: 3, c: 5, tile: { rule: 'wall' } },
    ],
    difficulty: 2,
  }),
  buildQuickBoard({
    id: 'iron-spear-phalanx',
    name: 'Spearman Phalanx',
    description: 'Spearmen march forward 2 squares at a time, backed by Archers and Iron Golems.',
    rows: 7,
    cols: 7,
    theme: 'stone',
    whiteBack: ['rook', 'archer', 'golem', 'king', 'queen', 'archer', 'rook'],
    whiteFront: ['spearman', 'spearman', 'spearman', 'spearman', 'spearman', 'spearman', 'spearman'],
    difficulty: 2,
  }),
  buildQuickBoard({
    id: 'iron-capture-king',
    name: 'Iron King Hunt',
    description: 'Capture the King mode: no check warnings — strike the enemy Royal directly!',
    rows: 7,
    cols: 7,
    theme: 'crimson',
    whiteBack: ['rook', 'blacksmith', 'knight', 'king', 'golem', 'blacksmith', 'rook'],
    rules: { winCondition: 'capture_the_king' },
    difficulty: 2,
  }),

  // Series 3 extras (3 new -> total 6)
  buildQuickBoard({
    id: 'portal-tri-warp',
    name: 'Triple Warp Nexus',
    description: 'Three linked Portal channels (A, B, C) turn every rank into an ambush corridor.',
    rows: 8,
    cols: 8,
    theme: 'obsidian',
    whiteBack: ['rook', 'wizard', 'bishop', 'queen', 'king', 'bishop', 'wizard', 'rook'],
    tileOverrides: [
      { r: 2, c: 1, tile: { rule: 'portal', portalChannel: 'A' } },
      { r: 5, c: 6, tile: { rule: 'portal', portalChannel: 'A' } },
      { r: 2, c: 6, tile: { rule: 'portal', portalChannel: 'B' } },
      { r: 5, c: 1, tile: { rule: 'portal', portalChannel: 'B' } },
      { r: 3, c: 3, tile: { rule: 'portal', portalChannel: 'C' } },
      { r: 4, c: 4, tile: { rule: 'portal', portalChannel: 'C' } },
    ],
    difficulty: 2,
  }),
  buildQuickBoard({
    id: 'portal-phantom-reef',
    name: 'Phantom Reef',
    description: 'Phasing Phantoms glide straight through friendly lines while Portals link the flanks.',
    rows: 8,
    cols: 8,
    theme: 'frost',
    whiteBack: ['rook', 'knight', 'phantom', 'queen', 'king', 'phantom', 'knight', 'rook'],
    tileOverrides: [
      { r: 3, c: 0, tile: { rule: 'portal', portalChannel: 'A' } },
      { r: 4, c: 7, tile: { rule: 'portal', portalChannel: 'A' } },
      { r: 3, c: 4, tile: { rule: 'sanctuary' } },
      { r: 4, c: 3, tile: { rule: 'sanctuary' } },
    ],
    difficulty: 2,
  }),
  buildQuickBoard({
    id: 'portal-wizard-duel',
    name: 'Arcane Wizard Duel',
    description: 'Wizards, Gryphons, and Archers clash across a shattered island with twin Portals.',
    rows: 8,
    cols: 8,
    theme: 'obsidian',
    whiteBack: ['wizard', 'archer', 'gryphon', 'king', 'queen', 'gryphon', 'archer', 'wizard'],
    tileOverrides: [
      { r: 3, c: 3, tile: { rule: 'void' } },
      { r: 3, c: 4, tile: { rule: 'void' } },
      { r: 4, c: 3, tile: { rule: 'void' } },
      { r: 4, c: 4, tile: { rule: 'void' } },
      { r: 2, c: 2, tile: { rule: 'portal', portalChannel: 'B' } },
      { r: 5, c: 5, tile: { rule: 'portal', portalChannel: 'B' } },
    ],
    difficulty: 3,
  }),

  // Series 4 extras (3 new -> total 6)
  buildQuickBoard({
    id: 'spire-three-check',
    name: 'Spire Three-Check',
    description: 'Deliver 3 checks to the opposing King to claim victory on the 8x8 Spire board.',
    rows: 8,
    cols: 8,
    theme: 'classic',
    whiteBack: ['rook', 'knight', 'bishop', 'queen', 'king', 'bishop', 'knight', 'rook'],
    rules: { winCondition: 'three_check' },
    difficulty: 2,
  }),
  buildQuickBoard({
    id: 'spire-dragon-hill',
    name: 'Dragon Summit 9x9',
    description: 'Command Dragons and Gryphons to escort your King onto the central Crown Summit.',
    rows: 9,
    cols: 9,
    theme: 'sandstone',
    whiteBack: ['rook', 'knight', 'gryphon', 'dragon', 'king', 'queen', 'gryphon', 'knight', 'rook'],
    tileOverrides: [{ r: 4, c: 4, tile: { rule: 'summit' } }],
    rules: { winCondition: 'king_of_the_hill' },
    difficulty: 3,
  }),
  buildQuickBoard({
    id: 'spire-revive-promo',
    name: 'Spire Revival',
    description: 'Captured-Only Promotion: pawns can only promote into pieces your army has previously lost!',
    rows: 8,
    cols: 8,
    theme: 'stone',
    whiteBack: ['rook', 'knight', 'bishop', 'dragon', 'king', 'bishop', 'knight', 'rook'],
    rules: { promotionMode: 'captured_only' },
    difficulty: 3,
  }),

  // Series 5 extras (2 new -> total 6)
  buildQuickBoard({
    id: 'astral-ice-traps',
    name: 'Frozen Minefield',
    description: 'Slippery Ice tiles slide pieces straight toward armed Spike Traps — calculate every glide!',
    rows: 8,
    cols: 8,
    theme: 'frost',
    whiteBack: ['rook', 'knight', 'phantom', 'queen', 'king', 'bishop', 'knight', 'rook'],
    tileOverrides: [
      { r: 3, c: 2, tile: { rule: 'ice' } },
      { r: 2, c: 2, tile: { rule: 'trap' } },
      { r: 4, c: 5, tile: { rule: 'ice' } },
      { r: 5, c: 5, tile: { rule: 'trap' } },
      { r: 3, c: 4, tile: { rule: 'boost' } },
      { r: 4, c: 3, tile: { rule: 'boost' } },
    ],
    difficulty: 2,
  }),

  // Series 6: Chaos Caldera (6 brand-new stages!)
  buildQuickBoard({
    id: 'chaos-antichess',
    name: 'Losing Chess Trial',
    description: 'Antichess! Captures are mandatory and the FIRST player to lose all their pieces wins!',
    rows: 8,
    cols: 8,
    theme: 'crimson',
    whiteBack: ['rook', 'knight', 'bishop', 'queen', 'king', 'bishop', 'knight', 'rook'],
    rules: { winCondition: 'antichess', mandatoryCapture: true },
    difficulty: 2,
  }),
  buildQuickBoard({
    id: 'chaos-forced-gauntlet',
    name: 'Forced Capture Gauntlet',
    description: 'Mandatory Captures are active: whenever you can take an enemy piece, you MUST strike!',
    rows: 8,
    cols: 8,
    theme: 'crimson',
    whiteBack: ['rook', 'archer', 'knight', 'queen', 'king', 'knight', 'archer', 'rook'],
    rules: { mandatoryCapture: true },
    difficulty: 2,
  }),
  buildQuickBoard({
    id: 'chaos-bombardier-blitz',
    name: 'Bombardier Detonation',
    description: 'Four explosive Bombardiers trigger 3x3 chain blasts on every capture!',
    rows: 8,
    cols: 8,
    theme: 'obsidian',
    whiteBack: ['bombardier', 'knight', 'bombardier', 'queen', 'king', 'bombardier', 'knight', 'bombardier'],
    tileOverrides: [
      { r: 3, c: 3, tile: { rule: 'sanctuary' } },
      { r: 4, c: 4, tile: { rule: 'sanctuary' } },
    ],
    difficulty: 2,
  }),
  buildQuickBoard({
    id: 'chaos-promo-capture',
    name: 'Blood Promotion',
    description: 'Promote on Capture! Every time a Pawn captures an enemy, it promotes on the spot!',
    rows: 8,
    cols: 8,
    theme: 'crimson',
    whiteBack: ['rook', 'knight', 'bishop', 'queen', 'king', 'bishop', 'knight', 'rook'],
    rules: { promoteOnCapture: true, promotionMode: 'all_non_royal' },
    difficulty: 2,
  }),
  buildQuickBoard({
    id: 'chaos-friendly-fire',
    name: 'Betrayal Arena',
    description: 'Friendly Fire is ON — clear your own blockers by capturing them to unleash sudden checkmates.',
    rows: 8,
    cols: 8,
    theme: 'sandstone',
    whiteBack: ['rook', 'dragon', 'bishop', 'queen', 'king', 'bishop', 'dragon', 'rook'],
    rules: { friendlyFire: true },
    difficulty: 3,
  }),
  buildQuickBoard({
    id: 'chaos-random-promo',
    name: 'Caldera Roulette',
    description: 'Random Promotion Pool + Forced Highest-Value Captures in an explosive 8x8 caldera!',
    rows: 8,
    cols: 8,
    theme: 'crimson',
    whiteBack: ['rook', 'bombardier', 'wizard', 'dragon', 'king', 'queen', 'bombardier', 'rook'],
    rules: {
      mandatoryCapture: true,
      forcedCaptureCriteria: { targetFilter: 'highest_value_only', captureType: 'any', pieceOnlyScope: false },
      promotionMode: 'random_pool',
      promotionPool: ['queen', 'dragon', 'wizard', 'bombardier', 'golem'],
    },
    difficulty: 3,
  }),

  // Series 7: Celestial Nexus (6 brand-new endgame stages!)
  buildQuickBoard({
    id: 'nexus-swap-castle',
    name: 'Swap-Castling Citadel',
    description: 'Custom Castling: King can swap positions with any unmoved ally along all 4 orthogonal axes!',
    rows: 8,
    cols: 8,
    theme: 'frost',
    whiteBack: ['rook', 'knight', 'phantom', 'dragon', 'king', 'queen', 'phantom', 'rook'],
    rules: {
      castlingEnabled: true,
      castlingCriteria: {
        kingSteps: 2,
        rookPlacement: 'swap_positions',
        partnerFilter: 'any_unmoved',
        axes: 'orthogonal_4',
        requireUnmoved: true,
        allowOutOfCheck: true,
        allowThroughCheck: true,
      },
    },
    difficulty: 3,
  }),
  buildQuickBoard({
    id: 'nexus-phantom-maze',
    name: 'Labyrinth of Phantoms',
    description: 'Stone Walls form a labyrinth that blocks normal sliders — Phantoms and Wizards reign supreme.',
    rows: 9,
    cols: 9,
    theme: 'obsidian',
    whiteBack: ['rook', 'wizard', 'phantom', 'dragon', 'king', 'queen', 'phantom', 'wizard', 'rook'],
    tileOverrides: [
      { r: 3, c: 1, tile: { rule: 'wall' } },
      { r: 3, c: 4, tile: { rule: 'wall' } },
      { r: 3, c: 7, tile: { rule: 'wall' } },
      { r: 5, c: 2, tile: { rule: 'wall' } },
      { r: 5, c: 6, tile: { rule: 'wall' } },
      { r: 4, c: 4, tile: { rule: 'boost' } },
    ],
    difficulty: 3,
  }),
  buildQuickBoard({
    id: 'nexus-ranged-ep',
    name: 'En Passant Overdrive',
    description: 'Any enemy piece moving 2+ squares can be sniped En Passant without your Pawn moving!',
    rows: 8,
    cols: 8,
    theme: 'emerald',
    whiteBack: ['rook', 'knight', 'archer', 'queen', 'king', 'archer', 'knight', 'rook'],
    rules: {
      enPassantEnabled: true,
      enPassantCriteria: {
        targetFilter: 'any_piece',
        minTriggerSteps: 2,
        triggerMode: 'passed_through',
        firstMoveOnly: false,
        landingMode: 'stay_in_place',
        captureReach: 'any_adjacent_8',
      },
    },
    difficulty: 3,
  }),
  buildQuickBoard({
    id: 'nexus-annihilation',
    name: 'Total Annihilation',
    description: 'No checkmate shortcuts — wipe out every single enemy piece on a Portal & Ice battlefield!',
    rows: 8,
    cols: 8,
    theme: 'obsidian',
    whiteBack: ['dragon', 'blacksmith', 'golem', 'queen', 'king', 'golem', 'blacksmith', 'dragon'],
    tileOverrides: [
      { r: 3, c: 1, tile: { rule: 'portal', portalChannel: 'A' } },
      { r: 4, c: 6, tile: { rule: 'portal', portalChannel: 'A' } },
      { r: 3, c: 4, tile: { rule: 'ice' } },
      { r: 4, c: 3, tile: { rule: 'ice' } },
    ],
    rules: { winCondition: 'annihilation' },
    difficulty: 3,
  }),
  buildQuickBoard({
    id: 'nexus-titan-10',
    name: 'Titan Nexus 10x10',
    description: 'Massive 10x10 clash with Dragons, Bombardiers, Phantoms, Portals, Boosts, and Traps.',
    rows: 10,
    cols: 10,
    theme: 'frost',
    whiteBack: ['rook', 'bombardier', 'wizard', 'phantom', 'dragon', 'king', 'queen', 'gryphon', 'blacksmith', 'rook'],
    whiteFront: ['pawn', 'archer', 'pawn', 'golem', 'pawn', 'pawn', 'golem', 'pawn', 'archer', 'pawn'],
    tileOverrides: [
      { r: 4, c: 4, tile: { rule: 'boost' } },
      { r: 5, c: 5, tile: { rule: 'boost' } },
      { r: 4, c: 1, tile: { rule: 'portal', portalChannel: 'A' } },
      { r: 5, c: 8, tile: { rule: 'portal', portalChannel: 'A' } },
      { r: 4, c: 7, tile: { rule: 'trap' } },
      { r: 5, c: 2, tile: { rule: 'trap' } },
    ],
    difficulty: 3,
  }),
  buildQuickBoard({
    id: 'nexus-celestial-finale',
    name: 'Celestial Crown Finale',
    description: 'The ultimate 10x10 endgame: Three-Check + Crown Summit + every mythic piece and tile rule!',
    rows: 10,
    cols: 10,
    theme: 'obsidian',
    whiteBack: ['dragon', 'wizard', 'blacksmith', 'bombardier', 'king', 'queen', 'phantom', 'golem', 'archer', 'dragon'],
    tileOverrides: [
      { r: 4, c: 4, tile: { rule: 'summit' } },
      { r: 5, c: 5, tile: { rule: 'summit' } },
      { r: 3, c: 2, tile: { rule: 'portal', portalChannel: 'A' } },
      { r: 6, c: 7, tile: { rule: 'portal', portalChannel: 'A' } },
      { r: 3, c: 7, tile: { rule: 'portal', portalChannel: 'B' } },
      { r: 6, c: 2, tile: { rule: 'portal', portalChannel: 'B' } },
      { r: 4, c: 5, tile: { rule: 'sanctuary' } },
      { r: 5, c: 4, tile: { rule: 'sanctuary' } },
    ],
    rules: { winCondition: 'three_check', promotionMode: 'all_non_royal' },
    difficulty: 3,
  }),
];

export interface CampaignSeriesMeta {
  index: number;
  id: CampaignChapterId;
  tagline: string;
  accent: string;
}

export const CAMPAIGN_SERIES: CampaignSeriesMeta[] = [
  { index: 0, id: 'Academy Isle', tagline: 'Core tactics, Archers, Sanctuaries & Promotion Race', accent: 'emerald' },
  { index: 1, id: 'Iron Citadel', tagline: 'Iron Armor, Blacksmiths, Bridges & Stone Walls', accent: 'slate' },
  { index: 2, id: 'Portal Archipelago', tagline: 'Linked Portals, Wizards, Phantoms & Split Isles', accent: 'purple' },
  { index: 3, id: 'Grandmaster Spire', tagline: 'Classic Mastery, Dragons, Three-Check & Colosseum', accent: 'amber' },
  { index: 4, id: 'Astral Forge', tagline: 'Ice Slides, Spike Traps, Crown Summit & 3P/4P Battles', accent: 'sky' },
  { index: 5, id: 'Chaos Caldera', tagline: 'Antichess, Forced Captures, Bombardiers & Betrayal', accent: 'rose' },
  { index: 6, id: 'Celestial Nexus', tagline: 'Swap Castling, Overdrive EP, Mazes & Titan Finale', accent: 'indigo' },
];

function makeNode(
  islandIndex: number,
  island: CampaignChapterId,
  order: number,
  title: string,
  subtitle: string,
  boardId: string,
  aiDifficulty: AIDifficulty,
  rewardXp: number,
  rewardGems: number
): AdventureNode {
  return {
    id: `node-${order}`,
    island,
    islandIndex,
    order,
    title,
    subtitle,
    boardId,
    aiDifficulty,
    rewardXp,
    rewardGems,
    mapX: 0,
    mapY: 0,
  };
}

// 7 Series x 6 Stages = 42 Campaign Stages!
export const CAMPAIGN_NODES: AdventureNode[] = [
  // Series 1: Academy Isle (6)
  makeNode(0, 'Academy Isle', 1, 'Courtyard Skirmish', '5x5 Quick Clash', 'academy-skirmish', 'novice', 100, 15),
  makeNode(0, 'Academy Isle', 2, 'Archers of the Watch', 'Ranged Attacks', 'academy-archers', 'novice', 120, 20),
  makeNode(0, 'Academy Isle', 3, 'Sanctuary Courtyard', 'Safe Haven Tiles', 'sanctuary-garden', 'novice', 140, 25),
  makeNode(0, 'Academy Isle', 4, 'Pawn Promotion Race', 'First to Promote Wins', 'academy-promo-dash', 'novice', 160, 25),
  makeNode(0, 'Academy Isle', 5, 'Knights of the Courtyard', 'Boost Runes & Leapers', 'academy-knights-hall', 'novice', 180, 30),
  makeNode(0, 'Academy Isle', 6, 'Academy Hilltop', 'King of the Hill', 'academy-king-hill', 'novice', 200, 35),

  // Series 2: Iron Citadel (6)
  makeNode(1, 'Iron Citadel', 7, 'The Iron Bastion', 'Iron vs Blacksmith', 'iron-gate', 'novice', 220, 35),
  makeNode(1, 'Iron Citadel', 8, 'Crumbling Bridges', 'Fallow & Boost Causeway', 'crumbling-bridge', 'novice', 240, 40),
  makeNode(1, 'Iron Citadel', 9, 'Citadel Ring', 'Octagonal Fortress', 'iron-fortress', 'tactician', 260, 45),
  makeNode(1, 'Iron Citadel', 10, 'Stone Wall Siege', 'Impassable Walls', 'iron-wall-siege', 'tactician', 280, 45),
  makeNode(1, 'Iron Citadel', 11, 'Spearman Phalanx', 'Spearman Vanguard', 'iron-spear-phalanx', 'tactician', 300, 50),
  makeNode(1, 'Iron Citadel', 12, 'Iron King Hunt', 'Capture the King', 'iron-capture-king', 'tactician', 320, 55),

  // Series 3: Portal Archipelago (6)
  makeNode(2, 'Portal Archipelago', 13, 'Witch Window Strait', 'Teleporter Portals', 'twin-portals', 'tactician', 340, 55),
  makeNode(2, 'Portal Archipelago', 14, 'Split Archipelago', 'Divided Islands', 'split-islands', 'tactician', 360, 60),
  makeNode(2, 'Portal Archipelago', 15, 'Dual Monarchy', 'Twin Royal Kings', 'twin-kings', 'tactician', 380, 65),
  makeNode(2, 'Portal Archipelago', 16, 'Triple Warp Nexus', '3 Portal Channels', 'portal-tri-warp', 'tactician', 400, 70),
  makeNode(2, 'Portal Archipelago', 17, 'Phantom Reef', 'Phasing Phantoms', 'portal-phantom-reef', 'tactician', 420, 75),
  makeNode(2, 'Portal Archipelago', 18, 'Arcane Wizard Duel', 'Hollow Center Arena', 'portal-wizard-duel', 'grandmaster', 450, 80),

  // Series 4: Grandmaster Spire (6)
  makeNode(3, 'Grandmaster Spire', 19, 'Classic Mastery', 'Traditional 8x8', 'classic-chess', 'tactician', 460, 80),
  makeNode(3, 'Grandmaster Spire', 20, 'Spire Three-Check', '3 Checks Wins', 'spire-three-check', 'tactician', 480, 85),
  makeNode(3, 'Grandmaster Spire', 21, 'Dragon Crown 9x9', 'Mythic Vanguard', 'dragon-crown', 'grandmaster', 520, 95),
  makeNode(3, 'Grandmaster Spire', 22, 'Dragon Summit 9x9', 'King of the Hill', 'spire-dragon-hill', 'grandmaster', 550, 100),
  makeNode(3, 'Grandmaster Spire', 23, 'Spire Revival', 'Captured-Only Promo', 'spire-revive-promo', 'grandmaster', 580, 110),
  makeNode(3, 'Grandmaster Spire', 24, 'Grandmaster Colosseum', '10x10 Arena Finale', 'grand-colosseum', 'grandmaster', 650, 130),

  // Series 5: Astral Forge (6)
  makeNode(4, 'Astral Forge', 25, 'Glacier Gambit', 'Ice Slides & Three-Check', 'glacier-gambit', 'tactician', 600, 115),
  makeNode(4, 'Astral Forge', 26, 'Frozen Minefield', 'Ice into Spike Traps', 'astral-ice-traps', 'tactician', 620, 120),
  makeNode(4, 'Astral Forge', 27, 'Minefield Bastion', 'Traps & Bombardiers', 'minefield-bastion', 'tactician', 650, 125),
  makeNode(4, 'Astral Forge', 28, 'Summit of Kings', 'Crown Hill & Walls', 'summit-of-kings', 'grandmaster', 700, 140),
  makeNode(4, 'Astral Forge', 29, '3-Player Tri-Citadel', '3-Way AI Battle', 'three-player-citadel', 'tactician', 740, 150),
  makeNode(4, 'Astral Forge', 30, 'Astral 4-Way Clash', '4-Player Grand Cross', 'four-player-cross', 'tactician', 800, 175),

  // Series 6: Chaos Caldera (6 — NEW!)
  makeNode(5, 'Chaos Caldera', 31, 'Losing Chess Trial', 'Antichess Rules', 'chaos-antichess', 'tactician', 680, 135),
  makeNode(5, 'Chaos Caldera', 32, 'Forced Capture Gauntlet', 'Mandatory Captures', 'chaos-forced-gauntlet', 'tactician', 710, 140),
  makeNode(5, 'Chaos Caldera', 33, 'Bombardier Detonation', '3x3 Explosive Blasts', 'chaos-bombardier-blitz', 'tactician', 740, 150),
  makeNode(5, 'Chaos Caldera', 34, 'Blood Promotion', 'Promote on Capture', 'chaos-promo-capture', 'tactician', 770, 155),
  makeNode(5, 'Chaos Caldera', 35, 'Betrayal Arena', 'Friendly Fire Enabled', 'chaos-friendly-fire', 'grandmaster', 810, 165),
  makeNode(5, 'Chaos Caldera', 36, 'Caldera Roulette', 'Random Promo & Max Cap', 'chaos-random-promo', 'grandmaster', 860, 185),

  // Series 7: Celestial Nexus (6 — NEW!)
  makeNode(6, 'Celestial Nexus', 37, 'Swap-Castling Citadel', '4-Axis Swap Castling', 'nexus-swap-castle', 'tactician', 840, 180),
  makeNode(6, 'Celestial Nexus', 38, 'Labyrinth of Phantoms', 'Stone Wall Maze', 'nexus-phantom-maze', 'grandmaster', 880, 190),
  makeNode(6, 'Celestial Nexus', 39, 'En Passant Overdrive', 'Ranged Any-Piece EP', 'nexus-ranged-ep', 'grandmaster', 920, 200),
  makeNode(6, 'Celestial Nexus', 40, 'Total Annihilation', 'Eliminate All Pieces', 'nexus-annihilation', 'grandmaster', 960, 215),
  makeNode(6, 'Celestial Nexus', 41, 'Titan Nexus 10x10', 'All Tiles & Mythics', 'nexus-titan-10', 'grandmaster', 1050, 240),
  makeNode(6, 'Celestial Nexus', 42, 'Celestial Crown Finale', 'Ultimate 10x10 Trial', 'nexus-celestial-finale', 'grandmaster', 1250, 300),
];
