/**
 * Model profiles offered by the JARVIS Model Manager.
 *
 * These are local GGUF profiles only. No profile is bundled with the
 * application and no profile is downloaded automatically. A profile becomes
 * usable once its file is present on the device and the llama.cpp engine from
 * Phase 4 can load it.
 */

export type ModelStatus = 'not-installed';

export type ModelProfile = {
  id: string;
  name: string;
  family: string;
  parameters: string;
  quantization: string;
  fileSize: string;
  recommendedRam: string;
  description: string;
  status: ModelStatus;
};

export const MODEL_PROFILES: ModelProfile[] = [
  {
    id: 'qwen2.5-3b-instruct-q4',
    name: 'Qwen2.5 3B Instruct',
    family: 'Qwen2.5',
    parameters: '3B',
    quantization: 'Q4_K_M',
    fileSize: '1.9 GB',
    recommendedRam: '4 GB free',
    description:
      'Balanced default for conversation and device commands on a modern phone.',
    status: 'not-installed',
  },
  {
    id: 'llama-3.2-3b-instruct-q4',
    name: 'Llama 3.2 3B Instruct',
    family: 'Llama 3.2',
    parameters: '3B',
    quantization: 'Q4_K_M',
    fileSize: '2.0 GB',
    recommendedRam: '4 GB free',
    description:
      'General-purpose assistant profile with strong instruction following.',
    status: 'not-installed',
  },
  {
    id: 'phi-3.5-mini-instruct-q4',
    name: 'Phi-3.5 Mini Instruct',
    family: 'Phi-3.5',
    parameters: '3.8B',
    quantization: 'Q4_K_M',
    fileSize: '2.2 GB',
    recommendedRam: '5 GB free',
    description:
      'Reasoning-focused profile for structured answers and summaries.',
    status: 'not-installed',
  },
];

export const TOTAL_MODEL_STORAGE = '0 B';
