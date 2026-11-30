import React, { useMemo, useState } from 'react';
import { CheckCircle2, Compass, Gem, Lock, Play, RotateCcw, Sparkles, Trophy } from 'lucide-react';
import { ADVENTURE_NODES } from '../engine/presets';
import { CAMPAIGN_SERIES } from '../engine/campaign';
import { AdventureNode, AdventureProgress, BoardDefinition } from '../engine/types';
import { PieceRegistry } from '../engine/rules';
import { ChessBoardView } from './ChessBoardView';

interface AdventureViewProps {
  boards: BoardDefinition[];
  registry: PieceRegistry;
  progress: AdventureProgress;
  onPlayNode: (node: AdventureNode) => void;
  onUnlockAll: () => void;
  onResetCampaign: () => void;
}

export const AdventureView: React.FC<AdventureViewProps> = ({
  boards,
  registry,
  progress,
  onPlayNode,
  onUnlockAll,
  onResetCampaign,
}) => {
  const [selectedSeriesIdx, setSelectedSeriesIdx] = useState<number>(0);
  const [confirmReset, setConfirmReset] = useState(false);

  const isCompleted = (id: string) => progress.completedNodeIds.includes(id);

  // Each Series has 6 games; win at least half (3/6) to unlock the next Series!
  const seriesStats = useMemo(() => {
    return CAMPAIGN_SERIES.map((meta) => {
      const nodes = ADVENTURE_NODES.filter((n) => n.island === meta.id);
      const wins = nodes.filter((n) => progress.completedNodeIds.includes(n.id)).length;
      const requiredWins = Math.ceil(nodes.length / 2);
      const passedSeries = wins >= requiredWins;
      return {
        ...meta,
        nodes,
        wins,
        total: nodes.length,
        requiredWins,
        passedSeries,
      };
    });
  }, [progress.completedNodeIds]);

  const isSeriesUnlocked = (idx: number) => {
    if (idx === 0) return true;
    return seriesStats[idx - 1]?.passedSeries ?? false;
  };

  const activeSeries = seriesStats[selectedSeriesIdx] ?? seriesStats[0];
  const activeUnlocked = isSeriesUnlocked(activeSeries.index);
  const prevSeries = activeSeries.index > 0 ? seriesStats[activeSeries.index - 1] : null;
  const completedCount = progress.completedNodeIds.length;

  return (
    <div className="space-y-6">
      {/* Spacious Campaign Header */}
      <div className="parchment-panel rounded-2xl p-5 sm:p-6 flex flex-wrap items-center justify-between gap-5">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2 text-amber-400 text-xs font-bold uppercase tracking-widest">
            <Compass className="w-4 h-4" /> Campaign Series · 7 Chapters · {ADVENTURE_NODES.length} Games
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold text-amber-100">
            The Seven Chess Series
          </h2>
          <p className="text-sm text-stone-300 max-w-2xl leading-relaxed">
            Every Series contains <strong>6 distinct chess variants</strong>. Win at least <strong>3 of 6 games</strong> in a Series to unlock the next Chapter!
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="px-4 py-2.5 rounded-xl bg-[#19130e] border border-amber-500/25 flex items-center gap-2.5">
            <Trophy className="w-5 h-5 text-amber-400" />
            <div>
              <div className="text-[11px] uppercase text-stone-400">Cleared</div>
              <div className="font-mono text-base font-bold text-amber-200">
                {completedCount}/{ADVENTURE_NODES.length}
              </div>
            </div>
          </div>
          <div className="px-4 py-2.5 rounded-xl bg-[#19130e] border border-amber-500/25 flex items-center gap-2.5">
            <Sparkles className="w-5 h-5 text-sky-400" />
            <div>
              <div className="text-[11px] uppercase text-stone-400">XP</div>
              <div className="font-mono text-base font-bold text-sky-200">{progress.xp}</div>
            </div>
          </div>
          <div className="px-4 py-2.5 rounded-xl bg-[#19130e] border border-amber-500/25 flex items-center gap-2.5">
            <Gem className="w-5 h-5 text-emerald-400" />
            <div>
              <div className="text-[11px] uppercase text-stone-400">Gems</div>
              <div className="font-mono text-base font-bold text-emerald-200">{progress.gems}</div>
            </div>
          </div>

          {completedCount < ADVENTURE_NODES.length && (
            <button
              type="button"
              onClick={onUnlockAll}
              className="px-3.5 py-2.5 rounded-xl text-xs font-semibold bg-[#1f1812] border border-amber-500/30 text-amber-200 hover:border-amber-400 cursor-pointer"
            >
              Unlock All
            </button>
          )}

          {!confirmReset ? (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl text-xs font-semibold bg-[#1f1812] border border-rose-500/35 text-rose-300 hover:border-rose-400 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Reset Campaign
            </button>
          ) : (
            <div className="flex items-center gap-2 bg-rose-950/60 border border-rose-500/50 px-3 py-2 rounded-xl">
              <span className="text-xs text-rose-200 font-medium">Reset all progress?</span>
              <button
                type="button"
                onClick={() => {
                  onResetCampaign();
                  setSelectedSeriesIdx(0);
                  setConfirmReset(false);
                }}
                className="px-2.5 py-1 rounded bg-rose-600 text-white text-xs font-bold hover:bg-rose-500 cursor-pointer"
              >
                Confirm
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="px-2.5 py-1 rounded bg-stone-800 text-stone-300 text-xs cursor-pointer"
              >
                Cancel
              </button>
            </div>
          )}
        </div>
      </div>

      {/* 7 Series Selector Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 xl:grid-cols-7 gap-3">
        {seriesStats.map((s) => {
          const unlocked = isSeriesUnlocked(s.index);
          const pct = Math.round((s.wins / s.total) * 100);
          const isSelected = selectedSeriesIdx === s.index;
          return (
            <button
              key={s.id}
              type="button"
              onClick={() => setSelectedSeriesIdx(s.index)}
              className={`p-4 rounded-2xl border text-left transition cursor-pointer flex flex-col justify-between ${
                isSelected
                  ? 'bg-amber-500/20 border-amber-400 shadow-lg'
                  : unlocked
                    ? 'bg-[#1b1510] border-amber-500/20 hover:border-amber-500/50'
                    : 'bg-[#14100c] border-stone-800 opacity-70 hover:opacity-90'
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-1">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-amber-400">
                    Series {s.index + 1}
                  </span>
                  {s.passedSeries ? (
                    <span className="text-[10px] font-mono font-bold text-emerald-300 bg-emerald-500/15 px-1.5 py-0.5 rounded">
                      PASSED
                    </span>
                  ) : !unlocked ? (
                    <Lock className="w-3.5 h-3.5 text-stone-500" />
                  ) : (
                    <span className="text-[10px] font-mono text-amber-200">
                      Need {s.requiredWins}/{s.total}
                    </span>
                  )}
                </div>
                <div className="font-display font-bold text-sm text-amber-100 mt-1">
                  {s.id}
                </div>
              </div>
              <div className="mt-3">
                <div className="h-2 w-full rounded-full bg-stone-900 overflow-hidden">
                  <div
                    className={`h-full transition-all ${
                      s.passedSeries ? 'bg-emerald-400' : 'bg-amber-500'
                    }`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
                <div className="text-xs font-mono text-stone-400 mt-1.5">
                  {s.wins} / {s.total} Wins
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Active Series Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-1">
        <div>
          <h3 className="font-display text-xl font-bold text-amber-100">
            Series {activeSeries.index + 1}: {activeSeries.id}
          </h3>
          <p className="text-sm text-stone-400">{activeSeries.tagline}</p>
        </div>
        {!activeUnlocked && prevSeries && (
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-stone-900/90 border border-amber-500/30 text-xs text-amber-200">
            <Lock className="w-4 h-4 text-amber-400" />
            Win at least <strong>{prevSeries.requiredWins}/{prevSeries.total}</strong> games in{' '}
            <strong>{prevSeries.id}</strong> to unlock this Series.
          </div>
        )}
      </div>

      {/* Spacious 6-Game Grid (3 columns on desktop, 2 on tablet) */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
        {activeSeries.nodes.map((node, localIdx) => {
          const board = boards.find((b) => b.id === node.boardId) ?? boards[0];
          const cleared = isCompleted(node.id);
          return (
            <div
              key={node.id}
              className={`parchment-panel rounded-2xl p-5 flex flex-col justify-between gap-4 transition ${
                cleared
                  ? 'border-emerald-500/45'
                  : activeUnlocked
                    ? 'hover:border-amber-400/50'
                    : 'opacity-70'
              }`}
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="text-xs font-mono font-bold uppercase tracking-wider text-amber-400">
                      Game {localIdx + 1} of 6 · Stage #{node.order}
                    </div>
                    <h4 className="font-display text-lg font-bold text-amber-100 mt-0.5">
                      {node.title}
                    </h4>
                    <p className="text-xs text-stone-400">{node.subtitle}</p>
                  </div>
                  {cleared ? (
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-500/20 text-emerald-300 text-xs font-semibold shrink-0">
                      <CheckCircle2 className="w-3.5 h-3.5" /> Won
                    </span>
                  ) : !activeUnlocked ? (
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-stone-800 text-stone-400 text-xs font-semibold shrink-0">
                      <Lock className="w-3.5 h-3.5" /> Locked
                    </span>
                  ) : null}
                </div>

                <div className="py-1">
                  <ChessBoardView
                    rows={board.rows}
                    cols={board.cols}
                    tiles={board.tiles}
                    grid={board.initialPieces}
                    registry={registry}
                    theme={board.theme}
                    interactive={false}
                    compact
                  />
                </div>

                <p className="text-xs text-stone-300 leading-relaxed">{board.description}</p>
              </div>

              <div className="space-y-3 pt-2 border-t border-amber-500/15">
                <div className="grid grid-cols-3 gap-2 text-center">
                  <div className="rounded-lg bg-[#19130e] py-1.5 px-2 border border-amber-500/15">
                    <div className="text-[10px] text-stone-400 uppercase">Size</div>
                    <div className="font-mono text-xs font-bold text-amber-200">
                      {board.rows}x{board.cols}
                    </div>
                  </div>
                  <div className="rounded-lg bg-[#19130e] py-1.5 px-2 border border-amber-500/15">
                    <div className="text-[10px] text-stone-400 uppercase">AI</div>
                    <div className="text-xs font-bold text-amber-200 capitalize">
                      {node.aiDifficulty}
                    </div>
                  </div>
                  <div className="rounded-lg bg-[#19130e] py-1.5 px-2 border border-amber-500/15">
                    <div className="text-[10px] text-stone-400 uppercase">Reward</div>
                    <div className="font-mono text-xs font-bold text-emerald-300">
                      +{node.rewardGems} Gems
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  disabled={!activeUnlocked}
                  onClick={() => onPlayNode(node)}
                  className="w-full py-2.5 rounded-xl font-bold text-sm flex items-center justify-center gap-2 bg-gradient-to-r from-amber-500 to-amber-600 text-stone-950 hover:from-amber-400 hover:to-amber-500 disabled:opacity-40 disabled:cursor-not-allowed shadow cursor-pointer transition"
                >
                  {activeUnlocked ? (
                    <>
                      <Play className="w-4 h-4 fill-current" /> {cleared ? 'Replay Game' : 'Play Game'}
                    </>
                  ) : (
                    <>
                      <Lock className="w-4 h-4" /> Locked Series
                    </>
                  )}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
