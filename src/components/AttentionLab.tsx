import React, { useMemo, useState } from 'react';
import { computePositionalEmbeddings, computeSelfAttention } from '../lib/attention';
import {
  computeTransformerParameters,
  formatLargeNumber,
  TRANSFORMER_PRESETS,
  TransformerHyperparams,
} from '../lib/calculators';
import { Grid, Calculator } from 'lucide-react';

export const AttentionLab: React.FC = () => {
  // Labs 4.1 - 4.4: Attention Equation & Positional Embeddings
  const [sentence, setSentence] = useState('The quick brown fox jumps over');
  const [headIndex, setHeadIndex] = useState(0);
  const [headDim, setHeadDim] = useState(4);
  const [causalMask, setCausalMask] = useState(true);
  const [selectedQueryIdx, setSelectedQueryIdx] = useState<number | null>(null);

  const attn = useMemo(
    () => computeSelfAttention(sentence, headDim, headIndex, causalMask),
    [sentence, headDim, headIndex, causalMask]
  );

  const posEmbeddings = useMemo(
    () => computePositionalEmbeddings(Math.max(attn.tokens.length, 6), 16),
    [attn.tokens.length]
  );

  // Lab 4.5: Transformer Parameter Counter
  const [hp, setHp] = useState<TransformerHyperparams>(TRANSFORMER_PRESETS[0].params);
  const paramBreakdown = useMemo(() => computeTransformerParameters(hp), [hp]);

  const activeRow =
    selectedQueryIdx !== null && selectedQueryIdx < attn.tokens.length
      ? selectedQueryIdx
      : attn.tokens.length - 1;

  return (
    <div className="space-y-6">
      {/* Labs 4.1 - 4.3: Self-Attention Equation */}
      <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
        <div className="flex items-center gap-2 mb-1">
          <Grid className="w-4 h-4 text-indigo-600" />
          <span className="text-xs font-semibold uppercase tracking-wider text-indigo-600">
            Course 4 · Labs 4.1 – 4.4: Transformer Attention
          </span>
        </div>
        <h2 className="text-xl font-bold text-slate-900">
          Scaled Dot-Product Attention & Causal Masking
        </h2>
        <p className="text-sm text-slate-600 mt-1 mb-5">
          Computes{' '}
          <code className="bg-slate-100 px-1.5 py-0.5 rounded text-xs">
            α = softmax(mask(Q K^T / √d_k))
          </code>{' '}
          and output{' '}
          <code className="bg-slate-100 px-1.5 py-0.5 rounded text-xs">
            Y = α V
          </code>
          . Click any query token row to inspect its attention distribution.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <div className="md:col-span-2">
            <label className="block text-xs font-semibold text-slate-600 uppercase mb-1">
              Input Token Sequence (max 12 tokens)
            </label>
            <input
              type="text"
              value={sentence}
              onChange={(e) => setSentence(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 uppercase mb-1">
              Attention Head ({headIndex + 1}) · d_k = {headDim}
            </label>
            <div className="flex gap-2">
              <select
                value={headIndex}
                onChange={(e) => setHeadIndex(Number(e.target.value))}
                className="flex-1 rounded-lg border border-slate-300 px-2.5 py-2 text-sm bg-white"
              >
                {[0, 1, 2, 3].map((h) => (
                  <option key={h} value={h}>
                    Head {h}
                  </option>
                ))}
              </select>
              <select
                value={headDim}
                onChange={(e) => setHeadDim(Number(e.target.value))}
                className="flex-1 rounded-lg border border-slate-300 px-2.5 py-2 text-sm bg-white"
              >
                {[2, 4, 8].map((d) => (
                  <option key={d} value={d}>
                    d_k = {d}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex items-end">
            <label className="w-full flex items-center justify-between px-3 py-2 rounded-lg border border-slate-300 bg-slate-50 cursor-pointer text-sm">
              <span className="font-medium text-slate-700">Causal Mask</span>
              <input
                type="checkbox"
                checked={causalMask}
                onChange={(e) => setCausalMask(e.target.checked)}
                className="accent-indigo-600 w-4 h-4"
              />
            </label>
          </div>
        </div>

        {attn.tokens.length > 0 && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Attention Weights Heatmap */}
            <div className="lg:col-span-7 overflow-x-auto">
              <div className="text-xs font-semibold text-slate-600 uppercase mb-2">
                Attention Weight Matrix α (Query row → Key column)
              </div>
              <table className="border-collapse text-xs font-mono">
                <thead>
                  <tr>
                    <th className="p-1.5 text-left text-slate-400">Q \ K</th>
                    {attn.tokens.map((tok, j) => (
                      <th
                        key={j}
                        className="p-1.5 text-center font-medium text-slate-700 max-w-[68px] truncate"
                      >
                        {tok}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {attn.tokens.map((qTok, i) => (
                    <tr
                      key={i}
                      onClick={() => setSelectedQueryIdx(i)}
                      className={`cursor-pointer ${
                        activeRow === i ? 'ring-2 ring-indigo-500 ring-inset' : ''
                      }`}
                    >
                      <td className="p-1.5 pr-3 font-medium text-slate-800 whitespace-nowrap">
                        {qTok}
                      </td>
                      {attn.weights[i].map((w, j) => {
                        const maskedOut = causalMask && j > i;
                        const alpha = Math.min(1, Math.max(0, w));
                        return (
                          <td
                            key={j}
                            title={`Q="${qTok}" → K="${attn.tokens[j]}": ${(w * 100).toFixed(1)}%`}
                            style={{
                              backgroundColor: maskedOut
                                ? '#f1f5f9'
                                : `rgba(79, 70, 229, ${0.08 + alpha * 0.85})`,
                              color: maskedOut
                                ? '#94a3b8'
                                : alpha > 0.45
                                ? '#ffffff'
                                : '#1e293b',
                            }}
                            className="w-12 h-10 text-center border border-white rounded-sm"
                          >
                            {maskedOut ? '—' : w.toFixed(2)}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Selected Token Inspection + Sinusoidal Positional Embeddings */}
            <div className="lg:col-span-5 space-y-4">
              <div className="p-4 rounded-lg border border-slate-200 bg-slate-50">
                <div className="text-xs font-semibold text-slate-600 uppercase mb-2">
                  Query Token &ldquo;{attn.tokens[activeRow]}&rdquo; (Pos {activeRow})
                </div>
                <div className="space-y-1.5">
                  {attn.tokens.map((kTok, j) => {
                    const weight = attn.weights[activeRow]?.[j] ?? 0;
                    return (
                      <div key={j} className="flex items-center gap-2 text-xs">
                        <span className="w-20 truncate font-mono text-slate-700">
                          {kTok}
                        </span>
                        <div className="flex-1 h-2.5 bg-slate-200 rounded overflow-hidden">
                          <div
                            className="h-full bg-indigo-600"
                            style={{ width: `${weight * 100}%` }}
                          />
                        </div>
                        <span className="w-12 text-right font-mono text-slate-600">
                          {(weight * 100).toFixed(1)}%
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="p-4 rounded-lg border border-slate-200 bg-slate-50">
                <div className="text-xs font-semibold text-slate-600 uppercase mb-2">
                  Sinusoidal Positional Embeddings (16 dims)
                </div>
                <div className="space-y-1">
                  {posEmbeddings.slice(0, 8).map((row, pos) => (
                    <div key={pos} className="flex items-center gap-1.5">
                      <span className="text-[11px] font-mono text-slate-500 w-9">
                        p={pos}
                      </span>
                      <div className="flex-1 grid grid-cols-16 gap-0.5">
                        {row.map((val, dim) => {
                          const norm = (val + 1) / 2;
                          return (
                            <div
                              key={dim}
                              title={`pos=${pos}, dim=${dim}: ${val.toFixed(2)}`}
                              className="h-3.5 rounded-[1px]"
                              style={{
                                backgroundColor: `rgb(${Math.round(
                                  239 * (1 - norm) + 79 * norm
                                )}, ${Math.round(68 * (1 - norm) + 70 * norm)}, ${Math.round(
                                  68 * (1 - norm) + 229 * norm
                                )})`,
                              }}
                            />
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Lab 4.5: Transformer Parameter Counter */}
      <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <Calculator className="w-4 h-4 text-emerald-600" />
              <span className="text-xs font-semibold uppercase tracking-wider text-emerald-600">
                Course 4 · Lab 4.5: Parameter Accounting
              </span>
            </div>
            <h2 className="text-xl font-bold text-slate-900">
              Transformer Trainable Parameter Calculator
            </h2>
          </div>

          <div className="flex flex-wrap gap-2">
            {TRANSFORMER_PRESETS.map((preset) => (
              <button
                key={preset.name}
                onClick={() => setHp(preset.params)}
                className="px-3 py-1.5 rounded-lg text-xs font-medium bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors"
              >
                {preset.name}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 mb-5">
          {(
            [
              ['vocabularySize', 'Vocab Size'],
              ['embeddingDim', 'Embed Dim (d)'],
              ['mlpDim', 'MLP Dim'],
              ['numHeads', 'Num Heads'],
              ['numBlocks', 'Num Blocks (L)'],
            ] as const
          ).map(([key, label]) => (
            <div key={key}>
              <label className="block text-xs font-medium text-slate-600 mb-1">
                {label}
              </label>
              <input
                type="number"
                min={1}
                value={hp[key]}
                onChange={(e) =>
                  setHp((prev) => ({
                    ...prev,
                    [key]: Math.max(1, Number(e.target.value) || 1),
                  }))
                }
                className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>
          ))}
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
          <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200">
            <div className="text-xs text-slate-500">Embedding Matrix</div>
            <div className="text-lg font-bold font-mono text-slate-900">
              {formatLargeNumber(paramBreakdown.embedding)}
            </div>
            <div className="text-[11px] text-slate-400">V × d</div>
          </div>
          <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200">
            <div className="text-xs text-slate-500">MHA (per block)</div>
            <div className="text-lg font-bold font-mono text-slate-900">
              {formatLargeNumber(paramBreakdown.attentionPerBlock)}
            </div>
            <div className="text-[11px] text-slate-400">4 × (d + 1) × d</div>
          </div>
          <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200">
            <div className="text-xs text-slate-500">MLP (per block)</div>
            <div className="text-lg font-bold font-mono text-slate-900">
              {formatLargeNumber(paramBreakdown.mlpPerBlock)}
            </div>
            <div className="text-[11px] text-slate-400">2 dense layers</div>
          </div>
          <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200">
            <div className="text-xs text-slate-500">Output Head</div>
            <div className="text-lg font-bold font-mono text-slate-900">
              {formatLargeNumber(paramBreakdown.outputLayer)}
            </div>
            <div className="text-[11px] text-slate-400">(d + 1) × V</div>
          </div>
          <div className="p-3.5 rounded-lg bg-emerald-50 border border-emerald-200">
            <div className="text-xs font-semibold text-emerald-700">
              Total Parameters
            </div>
            <div className="text-xl font-bold font-mono text-emerald-900">
              {formatLargeNumber(paramBreakdown.total)}
            </div>
            <div className="text-[11px] text-emerald-700">
              {paramBreakdown.total.toLocaleString()} exact
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
