export type Color = 'white' | 'black' | 'red' | 'blue';

export const ALL_COLORS: Color[] = ['white', 'black', 'red', 'blue'];

export const COLOR_LABELS: Record<Color, string> = {
  white: 'White',
  black: 'Black',
  red: 'Red',
  blue: 'Blue',
};

export type Direction8 = 'N' | 'NE' | 'E' | 'SE' | 'S' | 'SW' | 'W' | 'NW';

export const DIRECTIONS_8: Record<Direction8, { dr: number; dc: number }> = {
  N: { dr: -1, dc: 0 },
  NE: { dr: -1, dc: 1 },
  E: { dr: 0, dc: 1 },
  SE: { dr: 1, dc: 1 },
  S: { dr: 1, dc: 0 },
  SW: { dr: 1, dc: -1 },
  W: { dr: 0, dc: -1 },
  NW: { dr: -1, dc: -1 },
};

export type HopMode =
  | 'both'
  | 'move'
  | 'capture'
  | 'first_move'
  | 'en_passant'
  | 'ranged'
  | 'swap';

export interface HopOffset {
  /** Row delta from White's perspective (-1 = forward/up, +1 = backward/down). Rotated automatically for Black/Red/Blue. */
  dr: number;
  /** Column delta (-3..+3). */
  dc: number;
  mode: HopMode;
}

export type SlideRanges = Partial<Record<Direction8, number>>; // 0 or undefined = disabled, 1..16 = max steps (16 = unlimited)

export type PieceIconId =
  | 'king'
  | 'queen'
  | 'rook'
  | 'bishop'
  | 'knight'
  | 'pawn'
  | 'archer'
  | 'golem'
  | 'blacksmith'
  | 'dragon'
  | 'wizard'
  | 'gryphon'
  | 'shield'
  | 'spear'
  | 'crown'
  | 'star'
  | 'ghost'
  | 'cannon'
  | 'hammer'
  | 'tower';

export type PieceBaseStyle = 'none' | 'classic' | 'pedestal' | 'shield' | 'rings';
export type PieceCrestStyle = 'none' | 'halo' | 'crown' | 'horns' | 'flame' | 'star';

export interface CustomPieceAppearance {
  mode: 'layered' | 'pixel';
  base: PieceBaseStyle;
  bodyIcon: PieceIconId;
  crest: PieceCrestStyle;
  primaryColor?: string;
  accentColor?: string;
  glowColor?: string;
  pixels?: string[][];
  /** When true, pixel art automatically adapts its palette to White/Black/Red/Blue teams. */
  autoColor?: boolean;
}

export type EnPassantTargetFilter = 'double_steppers' | 'pawns_only' | 'any_piece' | 'custom_pieces';
export type EnPassantTriggerMode = 'passed_through' | 'landed_adjacent';
export type EnPassantLandingMode = 'behind_target' | 'onto_target' | 'stay_in_place';
export type EnPassantReach = 'diagonal_forward' | 'orthogonal_adjacent' | 'any_adjacent_8';

export interface EnPassantCriteria {
  targetFilter: EnPassantTargetFilter;
  customTargetPieceIds?: string[];
  minTriggerSteps: number;
  triggerMode: EnPassantTriggerMode;
  firstMoveOnly: boolean;
  /** Where the capturing piece ends up after En Passant. */
  landingMode?: EnPassantLandingMode;
  /** Which relative squares can trigger En Passant. */
  captureReach?: EnPassantReach;
}

export const DEFAULT_EN_PASSANT_CRITERIA: EnPassantCriteria = {
  targetFilter: 'double_steppers',
  minTriggerSteps: 2,
  triggerMode: 'passed_through',
  firstMoveOnly: true,
  landingMode: 'behind_target',
  captureReach: 'diagonal_forward',
};

export type CastlingRookPlacement = 'adjacent_inner' | 'swap_positions' | 'adjacent_outer';
export type CastlingPartnerFilter = 'castle_rooks' | 'rooks_only' | 'any_unmoved' | 'custom_pieces';
export type CastlingAxes = 'horizontal' | 'orthogonal_4' | 'all_8';

export interface CastlingCriteria {
  /** How many squares the King moves toward its castling partner (1..4, classic = 2). */
  kingSteps: number;
  /** Where the Rook/partner lands relative to the King. */
  rookPlacement: CastlingRookPlacement;
  /** Which friendly pieces can act as castling partners. */
  partnerFilter: CastlingPartnerFilter;
  customPartnerPieceIds?: string[];
  /** Which directions castling can scan along. */
  axes: CastlingAxes;
  /** Classic chess requires both King & partner to be unmoved. */
  requireUnmoved: boolean;
  /** Allow castling even if the King is currently in check. */
  allowOutOfCheck: boolean;
  /** Allow castling even if the King passes through an attacked square. */
  allowThroughCheck: boolean;
}

export const DEFAULT_CASTLING_CRITERIA: CastlingCriteria = {
  kingSteps: 2,
  rookPlacement: 'adjacent_inner',
  partnerFilter: 'castle_rooks',
  axes: 'horizontal',
  requireUnmoved: true,
  allowOutOfCheck: false,
  allowThroughCheck: false,
};

export type ForcedCaptureTargetFilter = 'any_enemy' | 'highest_value_only' | 'custom_pieces';
export type ForcedCaptureTypeFilter = 'any' | 'melee_only' | 'ranged_only';

export interface ForcedCaptureCriteria {
  /** Which enemy targets trigger the forced capture requirement. */
  targetFilter: ForcedCaptureTargetFilter;
  customTargetPieceIds?: string[];
  /** Restrict forced captures to melee, ranged, or any capture. */
  captureType: ForcedCaptureTypeFilter;
  /** When true, only pieces with the Forced Capture ability are forced; otherwise the whole team is forced if any capture exists. */
  pieceOnlyScope: boolean;
}

export const DEFAULT_FORCED_CAPTURE_CRITERIA: ForcedCaptureCriteria = {
  targetFilter: 'any_enemy',
  captureType: 'any',
  pieceOnlyScope: false,
};

export interface PieceRules {
  royal?: boolean;
  iron?: boolean;
  blacksmith?: boolean;
  rangedAttack?: boolean;
  pawnDoubleStep?: boolean;
  enPassant?: boolean;
  enPassantCriteria?: Partial<EnPassantCriteria>;
  castlingCriteria?: Partial<CastlingCriteria>;
  forcedCapture?: boolean;
  forcedCaptureCriteria?: Partial<ForcedCaptureCriteria>;
  noMirrorMovement?: boolean;
  castleKing?: boolean;
  castleRook?: boolean;
  explosive?: boolean;
  phasing?: boolean;
  canPromote?: boolean;
}

export interface PieceDefinition {
  id: string;
  name: string;
  shortCode: string;
  icon: PieceIconId;
  customAppearance?: CustomPieceAppearance;
  description: string;
  hops: HopOffset[];
  slides: SlideRanges;
  rules: PieceRules;
  isBuiltin?: boolean;
}

export type PortalChannel = 'A' | 'B' | 'C';

export type TileRuleType =
  | 'normal'
  | 'void'
  | 'wall'
  | 'sanctuary'
  | 'portal'
  | 'promotion'
  | 'fallow'
  | 'ice'
  | 'trap'
  | 'boost'
  | 'summit';

export interface TileConfig {
  rule: TileRuleType;
  portalChannel?: PortalChannel;
  /** Which color(s) can promote on this tile ('both' / 'all' means any player). */
  promotionFor?: Color | 'both' | 'all';
  /** Optional fixed piece ID to promote into. */
  promoteToPieceId?: string;
  /** Remaining steps allowed on a fallow tile before it crumbles to void. */
  fallowUses?: number;
}

export type BoardTheme =
  | 'classic'
  | 'stone'
  | 'emerald'
  | 'obsidian'
  | 'sandstone'
  | 'crimson'
  | 'frost'
  | 'custom';

export type BoardFrameStyle = 'walnut' | 'gold' | 'steel' | 'minimal';

export type PiecePalette = 'ivory' | 'royal_gold' | 'jade_ruby' | 'blueprint';

export type WinCondition =
  | 'checkmate'
  | 'king_of_the_hill'
  | 'annihilation'
  | 'three_check'
  | 'capture_the_king'
  | 'antichess'
  | 'race_to_promote';

export type PromotionRuleMode =
  | 'player_choice'
  | 'all_non_royal'
  | 'captured_only'
  | 'random_pool';

export interface BoardRuleSettings {
  castlingEnabled: boolean;
  castlingCriteria?: Partial<CastlingCriteria>;
  enPassantEnabled: boolean;
  enPassantCriteria?: Partial<EnPassantCriteria>;
  noMirrorPieceMovements?: boolean;
  drawByRepetition: boolean;
  drawByFiftyMove: boolean;
  drawByInsufficientMaterial: boolean;
  mandatoryCapture: boolean;
  forcedCaptureCriteria?: Partial<ForcedCaptureCriteria>;
  friendlyFire: boolean;
  winCondition: WinCondition;
  promotionMode: PromotionRuleMode;
  promoteOnCapture: boolean;
  promotionPool: string[];
}

export const DEFAULT_BOARD_RULES: BoardRuleSettings = {
  castlingEnabled: true,
  castlingCriteria: { ...DEFAULT_CASTLING_CRITERIA },
  enPassantEnabled: true,
  enPassantCriteria: { ...DEFAULT_EN_PASSANT_CRITERIA },
  noMirrorPieceMovements: false,
  drawByRepetition: true,
  drawByFiftyMove: true,
  drawByInsufficientMaterial: true,
  mandatoryCapture: false,
  forcedCaptureCriteria: { ...DEFAULT_FORCED_CAPTURE_CRITERIA },
  friendlyFire: false,
  winCondition: 'checkmate',
  promotionMode: 'player_choice',
  promoteOnCapture: false,
  promotionPool: ['queen', 'rook', 'bishop', 'knight'],
};

export interface PlacedPiece {
  id: string;
  pieceId: string;
  color: Color;
  hasMoved?: boolean;
}

export interface BoardDefinition {
  id: string;
  name: string;
  description: string;
  rows: number;
  cols: number;
  /** Active players on this board (defaults to ['white', 'black']). */
  players?: Color[];
  tiles: TileConfig[][];
  initialPieces: (PlacedPiece | null)[][];
  customPieces?: PieceDefinition[];
  difficulty?: 1 | 2 | 3;
  theme?: BoardTheme;
  rules?: Partial<BoardRuleSettings>;
  isBuiltin?: boolean;
}

export interface Coord {
  r: number;
  c: number;
}

export interface Move {
  from: Coord;
  to: Coord;
  portalExit?: Coord;
  isIceSlide?: boolean;
  isRangedCapture?: boolean;
  isSwap?: boolean;
  castling?: {
    rookFrom: Coord;
    rookTo: Coord;
    side: 'kingside' | 'queenside';
  };
  enPassantCaptureCoord?: Coord;
  isDoubleStep?: boolean;
  captured?: PlacedPiece;
  promotedTo?: string;
  promotionOptions?: string[];
  notation: string;
}

export type GameStatus =
  | 'playing'
  | 'check'
  | 'checkmate'
  | 'stalemate'
  | 'draw'
  | 'victory';

export interface GameState {
  boardDef: BoardDefinition;
  tiles: TileConfig[][];
  grid: (PlacedPiece | null)[][];
  /** Active turn order of players on this board. */
  players: Color[];
  /** Eliminated players in 3P/4P games. */
  eliminatedPlayers: Color[];
  turn: Color;
  moveHistory: Move[];
  /** Captured pieces grouped by the color that lost them (for Captured-Only promotion & trays). */
  capturedByColor: Record<Color, PlacedPiece[]>;
  /** Pieces lost by each color. */
  lostByColor: Record<Color, PlacedPiece[]>;
  /** Checks delivered by each player (for Three-Check win condition). */
  checksDelivered: Record<Color, number>;
  status: GameStatus;
  winner?: Color;
  statusReason?: string;
  halfMoveClock: number;
  enPassantTarget?: {
    targetSquare: Coord;
    pawnSquare: Coord;
    pawnColor: Color;
    movedPieceId?: string;
    stepsMoved?: number;
    wasFirstMove?: boolean;
    wasDoubleStep?: boolean;
  } | null;
  positionCounts: Record<string, number>;
}

export interface GraphPieceMetrics {
  pieceId: string;
  materialValue: number;
  avgMobility: number;
  pstByColor: Record<Color, number[][]>;
}

export interface BoardGraphAnalysis {
  metricsByPiece: Record<string, GraphPieceMetrics>;
  activeTileCount: number;
  portalPairs: number;
  sanctuaryCount: number;
  computeTimeMs: number;
}

export type AIDifficulty = 'novice' | 'tactician' | 'grandmaster';

export type PlayerControl = 'human' | 'ai';

export type CampaignChapterId =
  | 'Academy Isle'
  | 'Iron Citadel'
  | 'Portal Archipelago'
  | 'Grandmaster Spire'
  | 'Astral Forge'
  | 'Chaos Caldera'
  | 'Celestial Nexus';

export interface AdventureNode {
  id: string;
  island: CampaignChapterId;
  islandIndex: number;
  order: number;
  title: string;
  subtitle: string;
  boardId: string;
  aiDifficulty: AIDifficulty;
  rewardXp: number;
  rewardGems: number;
  mapX: number;
  mapY: number;
  requires?: string[];
}

export interface AdventureProgress {
  completedNodeIds: string[];
  xp: number;
  gems: number;
}

export interface UIPreferences {
  boardThemeOverride: BoardTheme | 'board_default';
  customLightSquare: string;
  customDarkSquare: string;
  boardFrame: BoardFrameStyle;
  piecePalette: PiecePalette;
  pieceScale: 'compact' | 'normal' | 'large';
  showCoordinates: boolean;
  showLegalMoves: boolean;
  showLastMove: boolean;
  soundEnabled: boolean;
}
