import React, { useState } from 'react';
import {
  BookOpen,
  Cpu,
  Grid,
  Layers,
  MessageSquareCode,
  Network,
  Scissors,
} from 'lucide-react';
import { CurriculumOverview, LabTabId } from './components/CurriculumOverview';
import { NGramLab } from './components/NGramLab';
import { TokenizationLab } from './components/TokenizationLab';
import { NeuralNetLab } from './components/NeuralNetLab';
import { AttentionLab } from './components/AttentionLab';
import { FineTuningLab } from './components/FineTuningLab';
import { ComputeLab } from './components/ComputeLab';

const NAV_ITEMS: { id: LabTabId; label: string; course: string; icon: React.ReactNode }[] = [
  { id: 'overview', label: 'Curriculum', course: 'Courses 1–8', icon: <BookOpen className="w-4 h-4" /> },
  { id: 'ngram', label: 'N-Gram SLM', course: 'Course 1', icon: <Layers className="w-4 h-4" /> },
  { id: 'tokenization', label: 'Preprocessing & BPE', course: 'Course 2', icon: <Scissors className="w-4 h-4" /> },
  { id: 'mlp', label: 'MLP & Gradients', course: 'Course 3', icon: <Network className="w-4 h-4" /> },
  { id: 'attention', label: 'Attention & Params', course: 'Course 4', icon: <Grid className="w-4 h-4" /> },
  { id: 'finetuning', label: 'QA Format & LoRA', course: 'Course 5', icon: <MessageSquareCode className="w-4 h-4" /> },
  { id: 'compute', label: 'FLOPs & GPU VRAM', course: 'Course 7', icon: <Cpu className="w-4 h-4" /> },
];

export function App() {
  const [activeTab, setActiveTab] = useState<LabTabId>('overview');

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      <header className="bg-white border-b border-slate-200 sticky top-0 z-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-14 flex items-center justify-between gap-4">
          <button
            onClick={() => setActiveTab('overview')}
            className="flex items-center gap-2.5 text-left"
          >
            <div className="w-8 h-8 rounded-lg bg-indigo-600 text-white flex items-center justify-center font-bold text-sm">
              AF
            </div>
            <div>
              <div className="text-sm font-bold text-slate-900 leading-tight">
                AI Research Foundations
              </div>
              <div className="text-[11px] text-slate-500 leading-tight">
                Interactive Language Modeling Lab Workbench
              </div>
            </div>
          </button>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex gap-1 overflow-x-auto pb-0 border-t border-slate-100">
          {NAV_ITEMS.map((item) => {
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`inline-flex items-center gap-2 px-3.5 py-2.5 text-xs font-medium border-b-2 whitespace-nowrap transition-colors ${
                  active
                    ? 'border-indigo-600 text-indigo-600 bg-indigo-50/40'
                    : 'border-transparent text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                }`}
              >
                {item.icon}
                <span>{item.label}</span>
                <span className="text-[10px] text-slate-400 font-normal hidden sm:inline">
                  {item.course}
                </span>
              </button>
            );
          })}
        </div>
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {activeTab === 'overview' && <CurriculumOverview onNavigate={setActiveTab} />}
        {activeTab === 'ngram' && <NGramLab />}
        {activeTab === 'tokenization' && <TokenizationLab />}
        {activeTab === 'mlp' && <NeuralNetLab />}
        {activeTab === 'attention' && <AttentionLab />}
        {activeTab === 'finetuning' && <FineTuningLab />}
        {activeTab === 'compute' && <ComputeLab />}
      </main>
    </div>
  );
}

export default App;
