import React, { useMemo, useState } from 'react';
import { computeLoraStats, formatQa } from '../lib/calculators';
import { MessageSquare, Sliders } from 'lucide-react';

export const FineTuningLab: React.FC = () => {
  // Lab 5.2: Turn-based QA Formatting
  const [category, setCategory] = useState('Geography');
  const [question, setQuestion] = useState(
    'What mountain overlooks Cape Town, South Africa?'
  );
  const [answer, setAnswer] = useState(
    'Table Mountain is a flat-topped mountain forming a prominent landmark overlooking the city of Cape Town.'
  );

  const formatted = useMemo(
    () => formatQa(category, question, answer),
    [category, question, answer]
  );

  // Lab 5.5 - 5.6: LoRA Rank & Parameter Efficiency
  const [numUnits, setNumUnits] = useState(512);
  const [rank, setRank] = useState(8);
  const [includeBias, setIncludeBias] = useState(false);

  const lora = useMemo(() => computeLoraStats(numUnits, rank), [numUnits, rank]);

  return (
    <div className="space-y-6">
      {/* Lab 5.2: Turn-Based Dialogue Formatter */}
      <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
        <div className="flex items-center gap-2 mb-1">
          <MessageSquare className="w-4 h-4 text-indigo-600" />
          <span className="text-xs font-semibold uppercase tracking-wider text-indigo-600">
            Course 5 · Lab 5.2: Turn-Based Dialogue Formatting
          </span>
        </div>
        <h2 className="text-xl font-bold text-slate-900">
          Gemma Turn-Based QA Formatter (<code className="text-base">format_qa</code>)
        </h2>
        <p className="text-sm text-slate-600 mt-1 mb-5">
          Formats structured flashcard pairs with{' '}
          <code className="bg-slate-100 px-1 rounded">&lt;start_of_turn&gt;</code> and{' '}
          <code className="bg-slate-100 px-1 rounded">&lt;end_of_turn&gt;</code>{' '}
          delimiters for supervised fine-tuning.
        </p>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="space-y-3">
            <div>
              <label className="block text-xs font-semibold text-slate-600 uppercase mb-1">
                Category
              </label>
              <input
                type="text"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 uppercase mb-1">
                Question
              </label>
              <textarea
                rows={2}
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 uppercase mb-1">
                Answer
              </label>
              <textarea
                rows={3}
                value={answer}
                onChange={(e) => setAnswer(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 uppercase mb-1">
              Serialized Fine-Tuning Sequence
            </label>
            <pre className="rounded-lg bg-slate-900 text-slate-100 p-4 text-xs font-mono whitespace-pre-wrap leading-relaxed min-h-[208px]">
              {formatted.combined}
            </pre>
          </div>
        </div>
      </div>

      {/* Lab 5.5: LoRA Parameter-Efficient Fine-Tuning */}
      <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
        <div className="flex items-center gap-2 mb-1">
          <Sliders className="w-4 h-4 text-emerald-600" />
          <span className="text-xs font-semibold uppercase tracking-wider text-emerald-600">
            Course 5 · Labs 5.5 – 5.6: Low-Rank Adaptation (LoRA)
          </span>
        </div>
        <h2 className="text-xl font-bold text-slate-900">
          LoRA Parameter Reduction Analyzer
        </h2>
        <p className="text-sm text-slate-600 mt-1 mb-5">
          Replaces a frozen dense matrix <code className="bg-slate-100 px-1 rounded">W ∈ ℝ^(d×d)</code> with two low-rank adapters{' '}
          <code className="bg-slate-100 px-1 rounded">A ∈ ℝ^(d×r)</code> and{' '}
          <code className="bg-slate-100 px-1 rounded">B ∈ ℝ^(r×d)</code>, reducing trainable parameters to{' '}
          <code className="bg-slate-100 px-1 rounded">2 · r · d</code>.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Layer Width (d = {numUnits})
            </label>
            <input
              type="range"
              min={128}
              max={4096}
              step={128}
              value={numUnits}
              onChange={(e) => setNumUnits(Number(e.target.value))}
              className="w-full accent-emerald-600"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              LoRA Rank (r = {rank})
            </label>
            <input
              type="range"
              min={1}
              max={64}
              value={rank}
              onChange={(e) => setRank(Number(e.target.value))}
              className="w-full accent-emerald-600"
            />
          </div>

          <div className="flex items-end">
            <label className="w-full flex items-center justify-between px-3 py-2 rounded-lg border border-slate-300 bg-slate-50 cursor-pointer text-sm">
              <span className="font-medium text-slate-700">Include Bias Vector</span>
              <input
                type="checkbox"
                checked={includeBias}
                onChange={(e) => setIncludeBias(e.target.checked)}
                className="accent-emerald-600 w-4 h-4"
              />
            </label>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-4">
          <div className="p-4 rounded-lg bg-slate-50 border border-slate-200">
            <div className="text-xs text-slate-500">Full Fine-Tuning Params</div>
            <div className="text-2xl font-bold font-mono text-slate-900">
              {(includeBias
                ? lora.fullWithBiasParams
                : lora.fullWeightParams
              ).toLocaleString()}
            </div>
          </div>
          <div className="p-4 rounded-lg bg-emerald-50 border border-emerald-200">
            <div className="text-xs text-emerald-700">LoRA Trainable Params</div>
            <div className="text-2xl font-bold font-mono text-emerald-900">
              {(includeBias
                ? lora.loraWithBiasParams
                : lora.loraParams
              ).toLocaleString()}
            </div>
          </div>
          <div className="p-4 rounded-lg bg-indigo-50 border border-indigo-200">
            <div className="text-xs text-indigo-700">Trainable Ratio</div>
            <div className="text-2xl font-bold font-mono text-indigo-900">
              {(
                (includeBias ? lora.ratioWithBias : lora.ratioWithoutBias) * 100
              ).toFixed(2)}
              %
            </div>
            <div className="text-xs text-indigo-600">
              {lora.savingsPercent.toFixed(2)}% parameter reduction
            </div>
          </div>
        </div>

        <div className="p-3 rounded-lg bg-slate-100">
          <div className="flex justify-between text-xs text-slate-600 mb-1.5">
            <span>Trainable fraction of dense layer</span>
            <span className="font-mono">
              2r / d = {((2 * rank) / numUnits).toFixed(5)}
            </span>
          </div>
          <div className="w-full h-3 bg-slate-300 rounded-full overflow-hidden">
            <div
              className="h-full bg-emerald-500 transition-all"
              style={{
                width: `${Math.min(
                  100,
                  (includeBias ? lora.ratioWithBias : lora.ratioWithoutBias) * 100
                )}%`,
              }}
            />
          </div>
        </div>
      </div>
    </div>
  );
};
