import React, { useMemo, useState } from 'react';
import { DEFAULT_NGRAM_CORPUS, NGramModel, SamplingMode } from '../lib/ngram';
import { Play, Sparkles, RotateCcw } from 'lucide-react';

export const NGramLab: React.FC = () => {
  const [corpusText, setCorpusText] = useState(DEFAULT_NGRAM_CORPUS.join('\n'));
  const [nOrder, setNOrder] = useState<number>(3);
  const [prompt, setPrompt] = useState('Table Mountain');
  const [numTokens, setNumTokens] = useState(8);
  const [samplingMode, setSamplingMode] = useState<SamplingMode>('random');
  const [generationNonce, setGenerationNonce] = useState(0);

  const dataset = useMemo(
    () =>
      corpusText
        .split('\n')
        .map((line) => line.trim())
        .filter(Boolean),
    [corpusText]
  );

  const model = useMemo(() => new NGramModel(dataset, nOrder), [dataset, nOrder]);

  const result = useMemo(
    () => model.generate(numTokens, prompt, samplingMode),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [model, numTokens, prompt, samplingMode, generationNonce]
  );

  const contextEntries = useMemo(() => {
    return Array.from(model.probabilities.entries()).slice(0, 14);
  }, [model]);

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-indigo-600">
              Course 1 · Labs 1.1 – 1.5
            </span>
            <h2 className="text-xl font-bold text-slate-900">
              N-Gram Language Model & Probability Estimator
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              Estimates conditional next-token probabilities{' '}
              <code className="bg-slate-100 px-1.5 py-0.5 rounded text-xs">
                P(w_t | w_&#123;t-n+1&#125;, ..., w_&#123;t-1&#125;)
              </code>{' '}
              from your corpus and samples continuations autoregressively.
            </p>
          </div>
          <button
            onClick={() => {
              setCorpusText(DEFAULT_NGRAM_CORPUS.join('\n'));
              setNOrder(3);
              setPrompt('Table Mountain');
            }}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset Corpus
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              Training Corpus (one document per line)
            </label>
            <textarea
              value={corpusText}
              onChange={(e) => setCorpusText(e.target.value)}
              rows={8}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
            <div className="mt-2 text-xs text-slate-500 flex justify-between">
              <span>{dataset.length} documents</span>
              <span>{model.probabilities.size} unique n-1 contexts</span>
            </div>
          </div>

          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  N-Gram Order (n = {nOrder})
                </label>
                <input
                  type="range"
                  min={2}
                  max={5}
                  value={nOrder}
                  onChange={(e) => setNOrder(Number(e.target.value))}
                  className="w-full accent-indigo-600"
                />
                <div className="flex justify-between text-xs text-slate-400">
                  <span>2 (Bigram)</span>
                  <span>3 (Trigram)</span>
                  <span>5</span>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Tokens to Generate ({numTokens})
                </label>
                <input
                  type="range"
                  min={1}
                  max={20}
                  value={numTokens}
                  onChange={(e) => setNumTokens(Number(e.target.value))}
                  className="w-full accent-indigo-600"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Prompt (needs ≥ {nOrder - 1} token{nOrder - 1 > 1 ? 's' : ''})
                </label>
                <input
                  type="text"
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Sampling Mode
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {(['random', 'greedy'] as const).map((mode) => (
                    <button
                      key={mode}
                      onClick={() => setSamplingMode(mode)}
                      className={`px-3 py-2 rounded-lg text-sm font-medium border capitalize transition-colors ${
                        samplingMode === mode
                          ? 'bg-indigo-600 text-white border-indigo-600'
                          : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
                      }`}
                    >
                      {mode}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <button
              onClick={() => setGenerationNonce((c) => c + 1)}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-medium text-sm rounded-lg transition-colors"
            >
              <Play className="w-4 h-4" />
              Sample Continuation
            </button>

            <div className="rounded-lg bg-slate-900 text-slate-100 p-4">
              <div className="flex items-center gap-1.5 text-xs font-medium text-indigo-300 mb-1.5">
                <Sparkles className="w-3.5 h-3.5" />
                Generated Output
              </div>
              <p className="font-mono text-sm leading-relaxed">{result.text}</p>
              {result.warning && (
                <p className="text-xs text-amber-300 mt-2">{result.warning}</p>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
          <h3 className="text-base font-semibold text-slate-900 mb-3">
            Step-by-Step Sampling Trace
          </h3>
          {result.steps.length === 0 ? (
            <p className="text-sm text-slate-500">
              No tokens generated yet. Try a prompt that matches a context in your corpus (e.g. &ldquo;Table Mountain&rdquo; or &ldquo;A small&rdquo;).
            </p>
          ) : (
            <div className="space-y-3 max-h-80 overflow-y-auto pr-1">
              {result.steps.map((step, idx) => (
                <div
                  key={idx}
                  className="p-3 rounded-lg border border-slate-200 bg-slate-50 text-xs"
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-medium text-slate-700">
                      Step {idx + 1} · Context:{' '}
                      <code className="bg-white px-1.5 py-0.5 rounded border border-slate-200">
                        [{step.context.join(', ')}]
                      </code>
                    </span>
                    <span className="font-semibold text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded">
                      Picked: {step.chosenToken}
                    </span>
                  </div>
                  <div className="space-y-1">
                    {step.candidates.slice(0, 4).map((cand) => (
                      <div key={cand.token} className="flex items-center gap-2">
                        <span className="w-24 truncate font-mono text-slate-700">
                          {cand.token}
                        </span>
                        <div className="flex-1 h-2 bg-slate-200 rounded overflow-hidden">
                          <div
                            className="h-full bg-indigo-500"
                            style={{ width: `${cand.probability * 100}%` }}
                          />
                        </div>
                        <span className="w-12 text-right font-mono text-slate-600">
                          {(cand.probability * 100).toFixed(0)}%
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
          <h3 className="text-base font-semibold text-slate-900 mb-3">
            Learned Conditional Probability Table
          </h3>
          <div className="space-y-2 max-h-80 overflow-y-auto pr-1">
            {contextEntries.map(([key, dist]) => {
              const ctx = model.parseContextKey(key);
              const items = Array.from(dist.entries()).sort((a, b) => b[1] - a[1]);
              return (
                <div
                  key={key}
                  className="flex flex-wrap items-center justify-between gap-2 p-2.5 rounded-lg border border-slate-100 bg-slate-50 text-xs"
                >
                  <code className="font-mono text-slate-800 font-medium">
                    ({ctx.join(', ')})
                  </code>
                  <div className="flex flex-wrap gap-1.5">
                    {items.map(([tok, prob]) => (
                      <span
                        key={tok}
                        className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-white border border-slate-200 font-mono"
                      >
                        <span>{tok}</span>
                        <span className="text-indigo-600 font-semibold">
                          {prob.toFixed(2)}
                        </span>
                      </span>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
