import React, { useMemo, useState } from 'react';
import {
  BPEWordTokenizer,
  cleanHtml,
  cleanUnicode,
  DEFAULT_BPE_CORPUS,
} from '../lib/bpe';
import { Eraser, Scissors } from 'lucide-react';

const TOKEN_COLORS = [
  'bg-indigo-100 text-indigo-900 border-indigo-200',
  'bg-emerald-100 text-emerald-900 border-emerald-200',
  'bg-amber-100 text-amber-900 border-amber-200',
  'bg-rose-100 text-rose-900 border-rose-200',
  'bg-sky-100 text-sky-900 border-sky-200',
  'bg-violet-100 text-violet-900 border-violet-200',
];

export const TokenizationLab: React.FC = () => {
  // Lab 2.1: Data Preprocessing
  const [rawDirtyText, setRawDirtyText] = useState(
    '<p>The Krowor Municipal District was carved out in 2018 &amp; its population is &gt; 200000.</p> Bag of rice now cost ₦150000 naira. Ah! 😱'
  );
  const [applyHtmlClean, setApplyHtmlClean] = useState(true);
  const [applyUnicodeClean, setApplyUnicodeClean] = useState(true);

  const cleanedText = useMemo(() => {
    let text = rawDirtyText;
    if (applyHtmlClean) text = cleanHtml(text);
    if (applyUnicodeClean) text = cleanUnicode(text);
    return text;
  }, [rawDirtyText, applyHtmlClean, applyUnicodeClean]);

  // Lab 2.2 - 2.4: BPE Tokenizer
  const [bpeCorpus, setBpeCorpus] = useState(DEFAULT_BPE_CORPUS.join('\n'));
  const [numMerges, setNumMerges] = useState(35);
  const [probeText, setProbeText] = useState(
    'Subword tokenization processes unseen tokens efficiently.'
  );

  const tokenizer = useMemo(() => {
    const lines = bpeCorpus
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean);
    return new BPEWordTokenizer(lines, numMerges);
  }, [bpeCorpus, numMerges]);

  const splitTokens = useMemo(() => tokenizer.splitText(probeText), [tokenizer, probeText]);
  const encodedIds = useMemo(() => tokenizer.encode(probeText), [tokenizer, probeText]);
  const decodedText = useMemo(() => tokenizer.decode(encodedIds), [tokenizer, encodedIds]);

  const charCount = probeText.length;
  const wordCount = probeText.trim().split(/\s+/).filter(Boolean).length;

  return (
    <div className="space-y-6">
      {/* Lab 2.1: Preprocessing */}
      <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
        <div className="flex items-center gap-2 mb-1">
          <Eraser className="w-4 h-4 text-emerald-600" />
          <span className="text-xs font-semibold uppercase tracking-wider text-emerald-600">
            Course 2 · Lab 2.1: Data Preprocessing
          </span>
        </div>
        <h2 className="text-xl font-bold text-slate-900">
          HTML & Unicode Corpus Cleaning
        </h2>
        <p className="text-sm text-slate-600 mt-1 mb-4">
          Strips HTML tags, decodes HTML entities (<code className="bg-slate-100 px-1 rounded">&amp;amp;</code>,{' '}
          <code className="bg-slate-100 px-1 rounded">&amp;gt;</code>), and filters unsupported currency/emoji symbols while preserving punctuation.
        </p>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-600 uppercase mb-1.5">
              Raw Scraped Text
            </label>
            <textarea
              value={rawDirtyText}
              onChange={(e) => setRawDirtyText(e.target.value)}
              rows={4}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
            <div className="flex gap-4 mt-2">
              <label className="inline-flex items-center gap-2 text-sm text-slate-700">
                <input
                  type="checkbox"
                  checked={applyHtmlClean}
                  onChange={(e) => setApplyHtmlClean(e.target.checked)}
                  className="rounded accent-emerald-600"
                />
                <code>clean_html()</code>
              </label>
              <label className="inline-flex items-center gap-2 text-sm text-slate-700">
                <input
                  type="checkbox"
                  checked={applyUnicodeClean}
                  onChange={(e) => setApplyUnicodeClean(e.target.checked)}
                  className="rounded accent-emerald-600"
                />
                <code>clean_unicode()</code>
              </label>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 uppercase mb-1.5">
              Cleaned Output
            </label>
            <div className="rounded-lg border border-emerald-200 bg-emerald-50/60 p-3 text-sm font-mono text-slate-800 min-h-[104px]">
              {cleanedText}
            </div>
          </div>
        </div>
      </div>

      {/* Lab 2.4: BPE Tokenizer */}
      <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
        <div className="flex items-center gap-2 mb-1">
          <Scissors className="w-4 h-4 text-indigo-600" />
          <span className="text-xs font-semibold uppercase tracking-wider text-indigo-600">
            Course 2 · Labs 2.2 – 2.4: Subword Tokenization
          </span>
        </div>
        <h2 className="text-xl font-bold text-slate-900">
          Byte Pair Encoding (BPEWordTokenizer)
        </h2>
        <p className="text-sm text-slate-600 mt-1 mb-5">
          Trains BPE merge rules from your training corpus, appends{' '}
          <code className="bg-slate-100 px-1 rounded">&lt;/w&gt;</code> word-boundary markers, and encodes/decodes text into token IDs.
        </p>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">
                BPE Training Corpus
              </label>
              <textarea
                value={bpeCorpus}
                onChange={(e) => setBpeCorpus(e.target.value)}
                rows={5}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Number of BPE Merges: <span className="font-bold text-indigo-600">{numMerges}</span>
              </label>
              <input
                type="range"
                min={0}
                max={120}
                value={numMerges}
                onChange={(e) => setNumMerges(Number(e.target.value))}
                className="w-full accent-indigo-600"
              />
              <div className="flex justify-between text-xs text-slate-500 mt-1">
                <span>0 (Character-level)</span>
                <span>Vocab Size: {tokenizer.vocabularySize}</span>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">
                Test Sentence to Encode
              </label>
              <input
                type="text"
                value={probeText}
                onChange={(e) => setProbeText(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>

          <div className="space-y-4">
            <div className="grid grid-cols-3 gap-3 text-center">
              <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
                <div className="text-lg font-bold text-slate-900">{charCount}</div>
                <div className="text-xs text-slate-500">Characters</div>
              </div>
              <div className="p-3 rounded-lg bg-indigo-50 border border-indigo-200">
                <div className="text-lg font-bold text-indigo-700">{splitTokens.length}</div>
                <div className="text-xs text-indigo-600">BPE Tokens</div>
              </div>
              <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
                <div className="text-lg font-bold text-slate-900">{wordCount}</div>
                <div className="text-xs text-slate-500">Words</div>
              </div>
            </div>

            <div>
              <div className="text-xs font-semibold text-slate-600 uppercase mb-1.5">
                Subword Token Segmentation
              </div>
              <div className="flex flex-wrap gap-1.5 p-3 rounded-lg border border-slate-200 bg-slate-50 min-h-[72px]">
                {splitTokens.map((tok, i) => (
                  <span
                    key={i}
                    className={`px-2 py-0.5 rounded border text-xs font-mono ${
                      TOKEN_COLORS[i % TOKEN_COLORS.length]
                    }`}
                  >
                    {tok}
                  </span>
                ))}
              </div>
            </div>

            <div>
              <div className="text-xs font-semibold text-slate-600 uppercase mb-1.5">
                Encoded Token IDs & Decoded Round-Trip
              </div>
              <div className="p-3 rounded-lg bg-slate-900 text-slate-100 font-mono text-xs space-y-2">
                <div className="break-all text-indigo-300">
                  [{encodedIds.join(', ')}]
                </div>
                <div className="border-t border-slate-700 pt-2 text-emerald-300">
                  decode() → &ldquo;{decodedText}&rdquo;
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-6">
          <h3 className="text-sm font-semibold text-slate-800 mb-2">
            Learned BPE Merge Rules ({tokenizer.merges.length})
          </h3>
          <div className="flex flex-wrap gap-2 max-h-36 overflow-y-auto p-3 rounded-lg bg-slate-50 border border-slate-200">
            {tokenizer.merges.length === 0 ? (
              <span className="text-xs text-slate-500">
                Set merges &gt; 0 to learn subword merge rules.
              </span>
            ) : (
              tokenizer.merges.map((m, idx) => (
                <span
                  key={idx}
                  className="inline-flex items-center gap-1 px-2 py-1 rounded bg-white border border-slate-200 text-xs font-mono"
                >
                  <span className="text-slate-400">#{idx + 1}</span>
                  <span>
                    {m.pair[0]} + {m.pair[1]} → <strong>{m.merged}</strong>
                  </span>
                  <span className="text-indigo-600">({m.frequency})</span>
                </span>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
