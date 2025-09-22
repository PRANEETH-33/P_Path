// Xenova transformer service wrapper for resume parsing
// This file attempts to dynamically import the @xenova/transformers runtime when available
// and exposes a small API compatible with the existing ResumeAnalysis type.
// If the Xenova runtime or model is not available, it falls back to the existing BERT service.

import { bertNLPService } from './bert-nlp-service'
import type { ResumeAnalysis as _ResumeAnalysis } from './bert-nlp-service'

export type ResumeAnalysis = _ResumeAnalysis

export class XenovaTransformerService {
  private static instance: XenovaTransformerService
  private initialized = false
  private useXenova = false
  private xenova: any = null
  private nerModel: any = null
  private embedModel: any = null

  private constructor() {}

  public static getInstance(): XenovaTransformerService {
    if (!XenovaTransformerService.instance) {
      XenovaTransformerService.instance = new XenovaTransformerService()
    }
    return XenovaTransformerService.instance
  }

  // Lazy init: try to load the xenova runtime and models
  public async init() {
    if (this.initialized) return
    this.initialized = true
    // Ensure we only attempt to load native runtimes on the server.
    if (typeof window !== 'undefined') {
      // Running in browser; do not attempt to load server-side native runtimes.
      this.useXenova = false
      return
    }
    try {
      // Load @xenova/transformers at runtime on the server only.
      // Use eval('require') to avoid bundlers (webpack/next) statically analyzing
      // and attempting to bundle native binaries like onnxruntime-node.
      // Ensure this code runs only on the server (guard above checks typeof window).
      try {
        const req: any = eval("typeof require !== 'undefined' ? require : undefined")
        if (req) {
          this.xenova = req('@xenova/transformers')
        }
      } catch (e) {
        // If eval/require fails, fall back to dynamic import as a last resort
        // but this branch is less preferable because bundlers can detect import().
        // eslint-disable-next-line @typescript-eslint/no-var-requires
        // eslint-disable-next-line no-eval
        // @ts-ignore
        this.xenova = await import('@xenova/transformers')
      }
      // load a small NER model and an embeddings model - identifiers may need to be changed
      // Example models (replace with real model ids available to Xenova):
      const { pipeline } = this.xenova
      // NER pipeline
      try {
        this.nerModel = await pipeline('ner', 'Xenova/distilbert-base-ner')
      } catch (err) {
        // If specific model id is not available, try a generic ner pipeline loader
        this.nerModel = await pipeline('ner')
      }
      // Embeddings pipeline for semantic similarity (optional)
      try {
        this.embedModel = await pipeline('feature-extraction', 'Xenova/sentence-transformers-distilbert')
      } catch (err) {
        this.embedModel = await pipeline('feature-extraction')
      }

      this.useXenova = !!(this.nerModel && this.embedModel)
      console.log('XenovaTransformerService: Xenova runtime loaded, useXenova=', this.useXenova)
    } catch (err) {
      console.warn('XenovaTransformerService: @xenova/transformers not available or failed to load, falling back to BERT service.', err)
      this.useXenova = false
    }
  }

  // Main analyze function - tries Xenova first, otherwise falls back
  public async analyzeResume(text: string, jobTitle?: string): Promise<ResumeAnalysis> {
    await this.init()
    if (!this.useXenova) {
      // Fallback to existing BERT service
      return bertNLPService.analyzeResume(text, jobTitle)
    }

    // Run NER
    try {
      const nerResults = await this.nerModel(text, { aggregation: 'simple' })
      // Map NER results to a simple entities map
      const entities: { [k: string]: string[] } = {}
      for (const r of nerResults) {
        const label = r.entity || r.label || 'MISC'
        if (!entities[label]) entities[label] = []
        if (!entities[label].includes(r.word)) entities[label].push(r.word)
      }

      // Attempt semantic skill extraction using embeddings similarity
      const skills = await this.extractSkillsViaEmbedding(text)

      // Use some of the lightweight heuristics from BERT service for readability and experience
      const lightweight = await bertNLPService.analyzeResume(text, jobTitle)

      // Compose final analysis: prefer Xenova entities and skills, keep heuristics for metrics
      return {
        ...lightweight,
        skills: skills as any,
        entities: { ...lightweight.entities, ...entities }
      }
    } catch (err) {
      console.error('XenovaTransformerService.analyzeResume failed, falling back to BERT', err)
      return bertNLPService.analyzeResume(text, jobTitle)
    }
  }

  // Extract skills by embedding similarity against a curated skill list
  private async extractSkillsViaEmbedding(text: string): Promise<any[]> {
    if (!this.embedModel) return []
    // small curated skill list - can be expanded or loaded from file
    const skillList = ['JavaScript','TypeScript','Python','React','Node.js','SQL','Docker','Kubernetes','AWS','Machine Learning','Data Analysis']

    try {
      const textEmbedding = await this.getEmbedding(text)
      const results: { skill: string; confidence: number; category: string; context: string }[] = []
      for (const s of skillList) {
        const emb = await this.getEmbedding(s)
        const sim = cosineSimilarity(textEmbedding, emb)
        if (sim > 0.55) {
          // confidence scaled from similarity
          results.push({ skill: s, confidence: Math.min(0.99, Math.max(0.5, sim)), category: 'Technical', context: '' })
        }
      }
      return results
    } catch (err) {
      console.error('extractSkillsViaEmbedding error', err)
      return []
    }
  }

  private async getEmbedding(text: string): Promise<number[]> {
    if (!this.embedModel) return []
    // feature-extraction pipeline typically returns [tokens][features] - flatten/average
    const out = await this.embedModel(text)
    // out may be nested arrays; compute averaged vector
    const vectors: number[] = Array.isArray(out) ? flattenNumericArray(out) : []
    // Normalize length: average per token if tokens present
    if (vectors.length === 0) return []
    return vectors
  }
}

export const xenovaTransformerService = XenovaTransformerService.getInstance()

// ----------------- helpers -----------------
function cosineSimilarity(a: number[], b: number[]) {
  if (!a || !b || a.length !== b.length) return 0
  let dot = 0, na = 0, nb = 0
  for (let i = 0; i < a.length; i++) {
    dot += (a[i] || 0) * (b[i] || 0)
    na += (a[i] || 0) * (a[i] || 0)
    nb += (b[i] || 0) * (b[i] || 0)
  }
  if (na === 0 || nb === 0) return 0
  return dot / (Math.sqrt(na) * Math.sqrt(nb))
}

function flattenNumericArray(arr: any): number[] {
  // Search for numeric arrays deeply and average across token axis if needed
  // If arr is [tokens][features], compute average of token vectors.
  if (!Array.isArray(arr)) return []
  // If it's a 2D numeric array
  if (Array.isArray(arr[0])) {
    const tokens = arr as number[][]
    const dims = tokens[0].length
    const sum = new Array(dims).fill(0)
    let count = 0
    for (const t of tokens) {
      if (!Array.isArray(t)) continue
      for (let i = 0; i < dims; i++) sum[i] += (t[i] || 0)
      count++
    }
    if (count === 0) return []
    return sum.map(s => s / count)
  }
  // If flat numeric array
  if (typeof arr[0] === 'number') return arr as number[]
  return []
}

export default XenovaTransformerService
