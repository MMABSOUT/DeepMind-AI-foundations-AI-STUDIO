import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivationKind,
  DatasetKind,
  generateDataset,
  Point2D,
  SimpleMLP,
  TrainingMetric,
} from '../lib/mlp';
import { Play, Pause, RotateCcw, RefreshCw } from 'lucide-react';

export const NeuralNetLab: React.FC = () => {
  const [datasetKind, setDatasetKind] = useState<DatasetKind>('xor');
  const [hiddenDimsStr, setHiddenDimsStr] = useState('8, 8');
  const [activation, setActivation] = useState<ActivationKind>('tanh');
  const [learningRate, setLearningRate] = useState(0.25);
  const [points, setPoints] = useState<Point2D[]>(() => generateDataset('xor', 160));
  const [isRunning, setIsRunning] = useState(false);
  const [metrics, setMetrics] = useState<TrainingMetric[]>([]);
  const [tick, setTick] = useState(0);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const hiddenDims = useMemo(() => {
    const parsed = hiddenDimsStr
      .split(',')
      .map((s) => parseInt(s.trim(), 10))
      .filter((n) => !Number.isNaN(n) && n > 0 && n <= 32);
    return parsed.slice(0, 4);
  }, [hiddenDimsStr]);

  const mlpRef = useRef<SimpleMLP>(new SimpleMLP([8, 8], 'tanh'));

  const resetModel = (nextPoints?: Point2D[]) => {
    setIsRunning(false);
    mlpRef.current = new SimpleMLP(hiddenDims, activation);
    const pts = nextPoints ?? points;
    const initEval = mlpRef.current.trainEpoch(pts, 0);
    setMetrics([{ epoch: 0, loss: initEval.loss, accuracy: initEval.accuracy }]);
    setTick((t) => t + 1);
  };

  useEffect(() => {
    const newPts = generateDataset(datasetKind, 160);
    setPoints(newPts);
    resetModel(newPts);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [datasetKind]);

  useEffect(() => {
    resetModel();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hiddenDimsStr, activation]);

  useEffect(() => {
    if (!isRunning) return;
    const id = window.setInterval(() => {
      for (let i = 0; i < 4; i++) {
        const res = mlpRef.current.trainEpoch(points, learningRate);
        if (i === 3) {
          setMetrics((prev) => {
            const nextEpoch = prev.length > 0 ? prev[prev.length - 1].epoch + 4 : 4;
            return [...prev.slice(-80), { epoch: nextEpoch, ...res }];
          });
        }
      }
      setTick((t) => t + 1);
    }, 60);
    return () => window.clearInterval(id);
  }, [isRunning, points, learningRate]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const size = canvas.width;
    const gridRes = 40;
    const cell = size / gridRes;

    for (let gx = 0; gx < gridRes; gx++) {
      for (let gy = 0; gy < gridRes; gy++) {
        const x = (gx / (gridRes - 1)) * 2 - 1;
        const y = 1 - (gy / (gridRes - 1)) * 2;
        const [, p1] = mlpRef.current.predictProbs(x, y);
        const r = Math.round(79 * p1 + 244 * (1 - p1));
        const g = Math.round(70 * p1 + 114 * (1 - p1));
        const b = Math.round(229 * p1 + 63 * (1 - p1));
        ctx.fillStyle = `rgba(${r}, ${g}, ${b}, 0.25)`;
        ctx.fillRect(gx * cell, gy * cell, cell + 1, cell + 1);
      }
    }

    // Draw axes
    ctx.strokeStyle = 'rgba(15, 23, 42, 0.15)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(size / 2, 0);
    ctx.lineTo(size / 2, size);
    ctx.moveTo(0, size / 2);
    ctx.lineTo(size, size / 2);
    ctx.stroke();

    // Draw points
    for (const pt of points) {
      const px = ((pt.x + 1) / 2) * size;
      const py = ((1 - pt.y) / 2) * size;
      ctx.beginPath();
      ctx.arc(px, py, 4.2, 0, Math.PI * 2);
      ctx.fillStyle = pt.label === 1 ? '#4f46e5' : '#ea580c';
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.2;
      ctx.stroke();
    }
  }, [points, tick]);

  const latest = metrics[metrics.length - 1] ?? { epoch: 0, loss: 0.69, accuracy: 0.5 };

  return (
    <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-5">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-indigo-600">
            Course 3 · Labs 3.1 – 3.8: Neural Networks & MLPs
          </span>
          <h2 className="text-xl font-bold text-slate-900">
            Interactive MLP Builder & Decision Boundary Lab
          </h2>
          <p className="text-sm text-slate-600 mt-1">
            Replicates <code className="bg-slate-100 px-1 rounded">build_mlp(hidden_dims, activation)</code>{' '}
            and <code className="bg-slate-100 px-1 rounded">train_mlp()</code> in real time—compare linear vs. non-linear activation boundaries.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setIsRunning((r) => !r)}
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium text-white transition-colors ${
              isRunning ? 'bg-amber-600 hover:bg-amber-700' : 'bg-indigo-600 hover:bg-indigo-700'
            }`}
          >
            {isRunning ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            {isRunning ? 'Pause' : 'Train MLP'}
          </button>
          <button
            onClick={() => resetModel()}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium bg-slate-100 hover:bg-slate-200 text-slate-700"
          >
            <RotateCcw className="w-4 h-4" />
            Reset Weights
          </button>
          <button
            onClick={() => {
              const pts = generateDataset(datasetKind, 160);
              setPoints(pts);
              resetModel(pts);
            }}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium bg-slate-100 hover:bg-slate-200 text-slate-700"
          >
            <RefreshCw className="w-4 h-4" />
            New Data
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">
              Classification Dataset
            </label>
            <div className="grid grid-cols-2 gap-2">
              {(
                [
                  ['linear', 'Linear Signal'],
                  ['xor', 'XOR Quadrants'],
                  ['circle', 'Concentric Circles'],
                  ['spiral', 'Two-Arm Spiral'],
                ] as const
              ).map(([kind, label]) => (
                <button
                  key={kind}
                  onClick={() => setDatasetKind(kind)}
                  className={`px-3 py-2 rounded-lg text-xs font-medium border transition-colors ${
                    datasetKind === kind
                      ? 'bg-indigo-600 text-white border-indigo-600'
                      : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Hidden Layer Dims
              </label>
              <input
                type="text"
                value={hiddenDimsStr}
                onChange={(e) => setHiddenDimsStr(e.target.value)}
                placeholder="e.g. 8, 8"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
              <span className="text-[11px] text-slate-500">
                Empty = Softmax only
              </span>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Activation
              </label>
              <select
                value={activation}
                onChange={(e) => setActivation(e.target.value as ActivationKind)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                <option value="tanh">tanh</option>
                <option value="relu">relu</option>
                <option value="linear">linear (identity)</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Learning Rate: <span className="font-mono">{learningRate.toFixed(2)}</span>
            </label>
            <input
              type="range"
              min={0.02}
              max={0.6}
              step={0.02}
              value={learningRate}
              onChange={(e) => setLearningRate(Number(e.target.value))}
              className="w-full accent-indigo-600"
            />
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
              <div className="text-xs text-slate-500">Epoch</div>
              <div className="text-lg font-bold font-mono text-slate-900">
                {latest.epoch}
              </div>
            </div>
            <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
              <div className="text-xs text-slate-500">CE Loss</div>
              <div className="text-lg font-bold font-mono text-rose-600">
                {latest.loss.toFixed(3)}
              </div>
            </div>
            <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
              <div className="text-xs text-slate-500">Accuracy</div>
              <div className="text-lg font-bold font-mono text-emerald-600">
                {(latest.accuracy * 100).toFixed(1)}%
              </div>
            </div>
          </div>

          {/* Mini SVG Loss Sparkline */}
          <div className="p-3 rounded-lg border border-slate-200 bg-slate-50">
            <div className="text-xs font-medium text-slate-600 mb-2">
              Training Cross-Entropy Loss Curve
            </div>
            <svg viewBox="0 0 300 80" className="w-full h-20 overflow-visible">
              <line x1="0" y1="75" x2="300" y2="75" stroke="#cbd5e1" strokeWidth="1" />
              {metrics.length > 1 && (
                <polyline
                  fill="none"
                  stroke="#4f46e5"
                  strokeWidth="2"
                  points={metrics
                    .map((m, idx) => {
                      const x = (idx / Math.max(1, metrics.length - 1)) * 300;
                      const y = Math.max(4, Math.min(74, 74 - (Math.min(m.loss, 1.5) / 1.5) * 68));
                      return `${x},${y}`;
                    })
                    .join(' ')}
                />
              )}
            </svg>
          </div>
        </div>

        <div className="lg:col-span-7 flex flex-col items-center justify-center bg-slate-50 rounded-xl border border-slate-200 p-4">
          <canvas
            ref={canvasRef}
            width={360}
            height={360}
            className="rounded-lg border border-slate-300 bg-white shadow-inner max-w-full"
          />
          <div className="flex items-center gap-6 mt-3 text-xs text-slate-600">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-full bg-orange-600 inline-block" /> Class 0
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-full bg-indigo-600 inline-block" /> Class 1
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
