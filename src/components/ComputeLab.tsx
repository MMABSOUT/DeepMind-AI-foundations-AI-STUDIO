import React, { useMemo, useState } from 'react';
import {
  computeGpuMemory,
  computeTrainingFlops,
  FLOPS_SCENARIOS,
  formatLargeNumber,
} from '../lib/calculators';
import { Cpu, HardDrive } from 'lucide-react';

export const ComputeLab: React.FC = () => {
  // Lab 7.2: FLOPs Estimation
  const [paramsBillions, setParamsBillions] = useState(1.0);
  const [tokensBillions, setTokensBillions] = useState(20.0);
  const [hardwareTflops, setHardwareTflops] = useState(312); // e.g., A100 bf16 peak

  const estimatedFlops = useMemo(
    () => computeTrainingFlops(paramsBillions * 1e9, tokensBillions * 1e9),
    [paramsBillions, tokensBillions]
  );

  const estimatedHoursAt35Mfu = useMemo(() => {
    const effectiveFlopsPerSec = hardwareTflops * 1e12 * 0.35;
    return estimatedFlops / effectiveFlopsPerSec / 3600;
  }, [estimatedFlops, hardwareTflops]);

  // Labs 7.4 - 7.6: GPU Memory & bfloat16 / Gradient Accumulation
  const [memParamsB, setMemParamsB] = useState(1.0);
  const [precisionBytes, setPrecisionBytes] = useState<4 | 2>(4); // FP32=4, BF16=2
  const [microBatchSize, setMicroBatchSize] = useState(8);
  const [gradAccumSteps, setGradAccumSteps] = useState(1);
  const [seqLen, setSeqLen] = useState(1024);
  const [numLayers, setNumLayers] = useState(32);
  const [hiddenSize, setHiddenSize] = useState(4096);

  const memory = useMemo(
    () =>
      computeGpuMemory({
        paramCount: memParamsB * 1e9,
        bytesPerParam: precisionBytes,
        batchSize: microBatchSize,
        seqLen,
        numLayers,
        hiddenSize,
      }),
    [memParamsB, precisionBytes, microBatchSize, seqLen, numLayers, hiddenSize]
  );

  const effectiveBatchSize = microBatchSize * gradAccumSteps;

  return (
    <div className="space-y-6">
      {/* Lab 7.2: Training FLOPs */}
      <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
        <div className="flex items-center gap-2 mb-1">
          <Cpu className="w-4 h-4 text-indigo-600" />
          <span className="text-xs font-semibold uppercase tracking-wider text-indigo-600">
            Course 7 · Labs 7.1 – 7.3: Compute Scaling
          </span>
        </div>
        <h2 className="text-xl font-bold text-slate-900">
          Training FLOPs Estimator (<code className="text-base">FLOPs ≈ 6 · P · N</code>)
        </h2>
        <p className="text-sm text-slate-600 mt-1 mb-5">
          Estimates total floating-point operations for forward + backward passes across curriculum benchmark scenarios.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-5">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Parameters P ({paramsBillions}B)
            </label>
            <input
              type="number"
              min={0.01}
              step={0.1}
              value={paramsBillions}
              onChange={(e) => setParamsBillions(Math.max(0.001, Number(e.target.value) || 0.001))}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Training Tokens N ({tokensBillions}B)
            </label>
            <input
              type="number"
              min={0.0001}
              step={1}
              value={tokensBillions}
              onChange={(e) => setTokensBillions(Math.max(0.0001, Number(e.target.value) || 0.0001))}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              GPU Peak TFLOP/s
            </label>
            <input
              type="number"
              min={1}
              value={hardwareTflops}
              onChange={(e) => setHardwareTflops(Math.max(1, Number(e.target.value) || 1))}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-5">
          <div className="p-4 rounded-lg bg-indigo-50 border border-indigo-200">
            <div className="text-xs font-semibold text-indigo-700">Estimated Training Compute</div>
            <div className="text-2xl font-bold font-mono text-indigo-900">
              {estimatedFlops.toExponential(2)} FLOPs
            </div>
          </div>
          <div className="p-4 rounded-lg bg-slate-50 border border-slate-200">
            <div className="text-xs font-semibold text-slate-600">
              Single-GPU Time (@ 35% MFU)
            </div>
            <div className="text-2xl font-bold font-mono text-slate-900">
              {estimatedHoursAt35Mfu < 24
                ? `${estimatedHoursAt35Mfu.toFixed(1)} hours`
                : `${(estimatedHoursAt35Mfu / 24).toFixed(1)} days`}
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500">
                <th className="py-2 pr-4">Curriculum Scenario</th>
                <th className="py-2 pr-4">Parameters (P)</th>
                <th className="py-2 pr-4">Tokens (N)</th>
                <th className="py-2 pr-4">Total FLOPs (6·P·N)</th>
                <th className="py-2">Load</th>
              </tr>
            </thead>
            <tbody>
              {FLOPS_SCENARIOS.map((sc) => (
                <tr key={sc.name} className="border-b border-slate-100">
                  <td className="py-2 pr-4 font-medium text-slate-800">{sc.name}</td>
                  <td className="py-2 pr-4 font-mono">{formatLargeNumber(sc.params)}</td>
                  <td className="py-2 pr-4 font-mono">{formatLargeNumber(sc.tokens)}</td>
                  <td className="py-2 pr-4 font-mono text-indigo-700">
                    {sc.flops.toExponential(2)}
                  </td>
                  <td className="py-2">
                    <button
                      onClick={() => {
                        setParamsBillions(sc.params / 1e9);
                        setTokensBillions(sc.tokens / 1e9);
                      }}
                      className="px-2 py-1 rounded bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium"
                    >
                      Apply
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Labs 7.4 - 7.6: GPU Memory & bfloat16 / Gradient Accumulation */}
      <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <HardDrive className="w-4 h-4 text-emerald-600" />
              <span className="text-xs font-semibold uppercase tracking-wider text-emerald-600">
                Course 7 · Labs 7.4 – 7.6: GPU Memory, bfloat16 & Gradient Accumulation
              </span>
            </div>
            <h2 className="text-xl font-bold text-slate-900">
              Training Memory Footprint Calculator
            </h2>
          </div>

          <div className="inline-flex rounded-lg border border-slate-300 overflow-hidden text-xs font-medium">
            <button
              onClick={() => setPrecisionBytes(4)}
              className={`px-3 py-1.5 ${
                precisionBytes === 4 ? 'bg-slate-900 text-white' : 'bg-white text-slate-700'
              }`}
            >
              FP32 (4 bytes)
            </button>
            <button
              onClick={() => setPrecisionBytes(2)}
              className={`px-3 py-1.5 ${
                precisionBytes === 2 ? 'bg-emerald-600 text-white' : 'bg-white text-slate-700'
              }`}
            >
              bfloat16 (2 bytes)
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 mb-6">
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">
              Params (B)
            </label>
            <input
              type="number"
              min={0.1}
              step={0.1}
              value={memParamsB}
              onChange={(e) => setMemParamsB(Math.max(0.1, Number(e.target.value) || 0.1))}
              className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-sm font-mono"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">
              Micro-Batch
            </label>
            <input
              type="number"
              min={1}
              value={microBatchSize}
              onChange={(e) => setMicroBatchSize(Math.max(1, Number(e.target.value) || 1))}
              className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-sm font-mono"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">
              Accum Steps
            </label>
            <input
              type="number"
              min={1}
              value={gradAccumSteps}
              onChange={(e) => setGradAccumSteps(Math.max(1, Number(e.target.value) || 1))}
              className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-sm font-mono"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">
              Seq Length
            </label>
            <input
              type="number"
              min={64}
              step={128}
              value={seqLen}
              onChange={(e) => setSeqLen(Math.max(64, Number(e.target.value) || 64))}
              className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-sm font-mono"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">
              Layers
            </label>
            <input
              type="number"
              min={1}
              value={numLayers}
              onChange={(e) => setNumLayers(Math.max(1, Number(e.target.value) || 1))}
              className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-sm font-mono"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">
              Hidden Size
            </label>
            <input
              type="number"
              min={128}
              step={256}
              value={hiddenSize}
              onChange={(e) => setHiddenSize(Math.max(128, Number(e.target.value) || 128))}
              className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-sm font-mono"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-6 gap-3 mb-4">
          {[
            ['Parameters', memory.parametersGb, 'bg-slate-50 border-slate-200'],
            ['Input IDs', memory.inputDataGb, 'bg-slate-50 border-slate-200'],
            ['Gradients', memory.gradientsGb, 'bg-slate-50 border-slate-200'],
            ['Adam Optimizer (2×)', memory.optimizerGb, 'bg-amber-50 border-amber-200'],
            ['Activations', memory.activationsGb, 'bg-indigo-50 border-indigo-200'],
            ['Total GPU VRAM', memory.totalGb, 'bg-emerald-50 border-emerald-200'],
          ].map(([label, val, cls]) => (
            <div key={String(label)} className={`p-3 rounded-lg border ${cls}`}>
              <div className="text-xs text-slate-600">{label}</div>
              <div className="text-lg font-bold font-mono text-slate-900">
                {Number(val).toFixed(2)} GB
              </div>
            </div>
          ))}
        </div>

        <div className="text-xs text-slate-600 flex flex-wrap justify-between gap-2 pt-2 border-t border-slate-100">
          <span>
            Effective Batch Size:{' '}
            <strong className="font-mono text-slate-900">
              {microBatchSize} × {gradAccumSteps} = {effectiveBatchSize}
            </strong>{' '}
            (activation memory scales only with micro-batch size)
          </span>
          <span>
            Fits 24GB GPU:{' '}
            <strong className={memory.totalGb <= 24 ? 'text-emerald-600' : 'text-rose-600'}>
              {memory.totalGb <= 24 ? 'Yes' : 'No (use bfloat16 or smaller micro-batch)'}
            </strong>
          </span>
        </div>
      </div>
    </div>
  );
};
