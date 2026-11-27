import React from 'react';
import { BookOpen, ArrowRight } from 'lucide-react';

export type LabTabId =
  | 'overview'
  | 'ngram'
  | 'tokenization'
  | 'mlp'
  | 'attention'
  | 'finetuning'
  | 'compute';

interface Props {
  onNavigate: (tab: LabTabId) => void;
}

const COURSES: {
  num: number;
  title: string;
  labs: string;
  targetTab?: LabTabId;
  summary: string;
}[] = [
  {
    num: 1,
    title: 'Build Your Own Small Language Model',
    labs: '5 Labs (1.1 – 1.5)',
    targetTab: 'ngram',
    summary:
      'Construct probability distributions, train N-gram models with random/greedy sampling, and prepare SLM datasets.',
  },
  {
    num: 2,
    title: 'Represent Your Language Data',
    labs: '6 Labs (2.1 – 2.6)',
    targetTab: 'tokenization',
    summary:
      'Clean HTML and Unicode corpora, compare character/word/subword tokenization, and learn Byte Pair Encoding (BPE) merges.',
  },
  {
    num: 3,
    title: 'Design and Train Neural Networks',
    labs: '8 Labs (3.1 – 3.8)',
    targetTab: 'mlp',
    summary:
      'Separate signal from noise, build multi-layer perceptrons, tune activations and learning rates, and visualize decision boundaries.',
  },
  {
    num: 4,
    title: 'Discover the Transformer Architecture',
    labs: '5 Labs (4.1 – 4.5)',
    targetTab: 'attention',
    summary:
      'Inspect Q/K/V projections, causal masking, scaled dot-product attention weights, sinusoidal positional embeddings, and parameter counts.',
  },
  {
    num: 5,
    title: 'Finetune Your Model',
    labs: '6 Labs (5.1 – 5.6)',
    targetTab: 'finetuning',
    summary:
      'Format turn-based QA dialogue pairs and calculate Low-Rank Adaptation (LoRA) parameter efficiency.',
  },
  {
    num: 6,
    title: 'Align Your Model',
    labs: 'Curriculum Module',
    summary:
      'Covers alignment principles and responsible innovation practices referenced in the curriculum roadmap.',
  },
  {
    num: 7,
    title: 'Accelerate Your Model',
    labs: '6 Labs (7.1 – 7.6)',
    targetTab: 'compute',
    summary:
      'Estimate training FLOPs (6·P·N), model GPU memory footprints across FP32 vs bfloat16, and plan gradient accumulation.',
  },
  {
    num: 8,
    title: 'Capstone: Develop Your Model for Real-World Impact',
    labs: '9 Labs (8.1 – 8.9)',
    summary:
      'End-to-end project workflows across Classification, Summarization, and Conversation tasks using the pipeline stages above.',
  },
];

export const CurriculumOverview: React.FC<Props> = ({ onNavigate }) => {
  return (
    <div className="space-y-6">
      <div className="bg-gradient-to-br from-slate-900 to-indigo-950 text-white rounded-2xl p-6 sm:p-8 shadow-sm">
        <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-indigo-300 mb-2">
          <BookOpen className="w-4 h-4" />
          Interactive Web Workbench
        </div>
        <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">
          AI Research Foundations
        </h2>
        <p className="text-slate-300 text-sm sm:text-base mt-2 max-w-3xl leading-relaxed">
          An interactive browser workbench replicating the core algorithms, tokenizers, neural network trainers, attention mechanisms, and scaling calculators from the eight-course AI Research Foundations language modeling curriculum.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {COURSES.map((course) => (
          <div
            key={course.num}
            className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between gap-2 mb-2">
                <span className="text-xs font-semibold uppercase tracking-wider text-indigo-600">
                  Course {course.num}
                </span>
                <span className="text-xs text-slate-500 font-mono">
                  {course.labs}
                </span>
              </div>
              <h3 className="text-base font-bold text-slate-900 mb-1.5">
                {course.title}
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                {course.summary}
              </p>
            </div>

            {course.targetTab && (
              <div className="mt-4 pt-3 border-t border-slate-100">
                <button
                  onClick={() => onNavigate(course.targetTab!)}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-600 hover:text-indigo-800 transition-colors"
                >
                  Open Interactive Lab
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};
