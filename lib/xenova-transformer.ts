import { bertNLPService } from './bert-nlp-service'
import type { ResumeAnalysis as _ResumeAnalysis } from './bert-nlp-service'

export type ResumeAnalysis = _ResumeAnalysis

// Minimal safe fallback implementation: always use the existing BERT service.
export const xenovaTransformerService = {
  init: async () => { /* no-op */ },
  analyzeResume: async (text: string, jobTitle?: string) => {
    return bertNLPService.analyzeResume(text, jobTitle)
  }
} as {
  init: () => Promise<void>
  analyzeResume: (text: string, jobTitle?: string) => Promise<ResumeAnalysis>
}

export default xenovaTransformerService
// Xenova transformer service wrapper for resume parsing
// Tries to dynamically load @xenova/transformers on the server and use it for NER
// and embeddings. If unavailable, falls back to the existing BERT service.

import { bertNLPService } from './bert-nlp-service'
import type { ResumeAnalysis as _ResumeAnalysis } from './bert-nlp-service'

import { bertNLPService } from './bert-nlp-service'
import type { ResumeAnalysis as _ResumeAnalysis } from './bert-nlp-service'

export type ResumeAnalysis = _ResumeAnalysis

/**
 * A clean, single-definition Xenova transformer file.
 * It will attempt to load @xenova/transformers at runtime on the server and fall back to bertNLPService.
 */

type XenovaServiceShape = {
  init: () => Promise<void>
  analyzeResume: (text: string, jobTitle?: string) => Promise<ResumeAnalysis>
}

class _XenovaTransformerService implements XenovaServiceShape {
  private initialized = false
  private useXenova = false
  private xenova: any = null
  private nerModel: any = null
  private embedModel: any = null

  async init() {
    if (this.initialized) return
    this.initialized = true

    if (typeof window !== 'undefined') {
      this.useXenova = false
      return
    }

    try {
      try {
        const req: any = eval("typeof require !== 'undefined' ? require : undefined")
        if (req) this.xenova = req('@xenova/transformers')
      } catch (e) {
        // Last resort dynamic import
        // @ts-ignore
        this.xenova = await import('@xenova/transformers')
      }

      if (!this.xenova) {
        this.useXenova = false
        return
      }

      const { pipeline } = this.xenova
      const exprModel = process.env.XENOVA_RESUME_MODEL || ''

      try {
        this.nerModel = exprModel ? await pipeline('ner', exprModel) : await pipeline('ner')
      } catch (err) {
        console.warn('XenovaTransformer: failed to load NER model', err)
        this.nerModel = null
      }

      try {
        this.embedModel = exprModel ? await pipeline('feature-extraction', exprModel) : await pipeline('feature-extraction')
      } catch (err) {
        console.warn('XenovaTransformer: failed to load embed model', err)
        this.embedModel = null
      }

      this.useXenova = !!(this.nerModel && this.embedModel)
      console.log('XenovaTransformer: useXenova=', this.useXenova)
    } catch (err) {
      console.warn('XenovaTransformer: @xenova/transformers not available, falling back to BERT', err)
      this.useXenova = false
    }
  }

  async analyzeResume(text: string, jobTitle?: string): Promise<ResumeAnalysis> {
    await this.init()
    if (!this.useXenova) return bertNLPService.analyzeResume(text, jobTitle)

    try {
      import { bertNLPService } from './bert-nlp-service'
      import type { ResumeAnalysis as _ResumeAnalysis } from './bert-nlp-service'

      export type ResumeAnalysis = _ResumeAnalysis

      /**
       * Clean, single-definition Xenova transformer file.
       * Attempts to load @xenova/transformers on the server; falls back to bertNLPService.
       */

      type XenovaServiceShape = {
        init: () => Promise<void>
        analyzeResume: (text: string, jobTitle?: string) => Promise<ResumeAnalysis>
      }

      class _XenovaTransformerService implements XenovaServiceShape {
        private initialized = false
        private useXenova = false
        private xenova: any = null
        private nerModel: any = null
        private embedModel: any = null

        async init() {
          if (this.initialized) return
          this.initialized = true

          if (typeof window !== 'undefined') {
            this.useXenova = false
            return
          }

          try {
            try {
              const req: any = eval("typeof require !== 'undefined' ? require : undefined")
              if (req) this.xenova = req('@xenova/transformers')
            } catch (e) {
              // Last resort dynamic import
              // @ts-ignore
              this.xenova = await import('@xenova/transformers')
            }

            if (!this.xenova) {
              this.useXenova = false
              return
            }

            const { pipeline } = this.xenova
            const exprModel = process.env.XENOVA_RESUME_MODEL || ''

            try {
              this.nerModel = exprModel ? await pipeline('ner', exprModel) : await pipeline('ner')
            } catch (err) {
              console.warn('XenovaTransformer: failed to load NER model', err)
              this.nerModel = null
            }

            try {
              this.embedModel = exprModel ? await pipeline('feature-extraction', exprModel) : await pipeline('feature-extraction')
            } catch (err) {
              console.warn('XenovaTransformer: failed to load embed model', err)
              this.embedModel = null
            }

            this.useXenova = !!(this.nerModel && this.embedModel)
            console.log('XenovaTransformer: useXenova=', this.useXenova)
          } catch (err) {
            console.warn('XenovaTransformer: @xenova/transformers not available, falling back to BERT', err)
            this.useXenova = false
          }
        }

        async analyzeResume(text: string, jobTitle?: string): Promise<ResumeAnalysis> {
          await this.init()
          if (!this.useXenova) return bertNLPService.analyzeResume(text, jobTitle)

          try {
            const nerResults = await this.nerModel(text, { aggregation: 'simple' })
            const entities: { [k: string]: string[] } = {}
            for (const r of nerResults) {
              const label = r.entity || r.label || 'MISC'
              if (!entities[label]) entities[label] = []
              if (!entities[label].includes(r.word)) entities[label].push(r.word)
            }

            const skills = await this.extractSkillsViaEmbedding(text)
            const lightweight = await bertNLPService.analyzeResume(text, jobTitle)

            return {
              ...lightweight,
              skills: skills as any,
              entities: { ...lightweight.entities, ...entities }
            }
          } catch (err) {
            console.error('XenovaTransformer.analyzeResume failed, falling back to BERT', err)
            return bertNLPService.analyzeResume(text, jobTitle)
          }
        }

        private async extractSkillsViaEmbedding(text: string): Promise<any[]> {
          if (!this.embedModel) return []
          const skillList = ['JavaScript','TypeScript','Python','React','Node.js','SQL','Docker','Kubernetes','AWS','Machine Learning','Data Analysis']

          try {
            const textEmbedding = await this.getEmbedding(text)
            const results: { skill: string; confidence: number; category: string; context: string }[] = []
            for (const s of skillList) {
              const emb = await this.getEmbedding(s)
              const sim = cosineSimilarity(textEmbedding, emb)
              if (sim > 0.55) results.push({ skill: s, confidence: Math.min(0.99, Math.max(0.5, sim)), category: 'Technical', context: '' })
            }
            return results
          } catch (err) {
            console.error('extractSkillsViaEmbedding error', err)
            return []
          }
        }

        private async getEmbedding(text: string): Promise<number[]> {
          if (!this.embedModel) return []
          const out = await this.embedModel(text)
          const vectors: number[] = Array.isArray(out) ? flattenNumericArray(out) : []
          if (vectors.length === 0) return []
          return vectors
        }
      }

      const service = new _XenovaTransformerService()

      export const xenovaTransformerService = {
        init: () => service.init(),
        analyzeResume: (text: string, jobTitle?: string) => service.analyzeResume(text, jobTitle)
      } as XenovaServiceShape

      export default xenovaTransformerService

      // helpers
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
        if (!Array.isArray(arr)) return []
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
        if (typeof arr[0] === 'number') return arr as number[]
        return []
      }

