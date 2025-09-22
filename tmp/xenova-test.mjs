import { pipeline } from '@xenova/transformers'

// Simple smoke test for Xenova pipelines (NER + embeddings)
// Run with: node --input-type=module tmp/xenova-test.mjs

async function run() {
  try {
    console.log('Loading NER pipeline (this may download a model)...')
    const ner = await pipeline('ner')
    const text = `Senior Software Engineer at Acme Corp (2018-2024)\n- Built scalable services in Node.js and TypeScript.\n- Deployed to AWS using Docker and Kubernetes.\nEducation: B.S. Computer Science.`
    const nerRes = await ner(text, { aggregation: 'simple' })
    console.log('NER result:', JSON.stringify(nerRes, null, 2))

    console.log('\nLoading embeddings / feature-extraction pipeline...')
    const embed = await pipeline('feature-extraction')
    const v = await embed('Node.js, TypeScript, AWS')
    console.log('Embedding output sample length:', Array.isArray(v) ? v.length : 'unknown')

    console.log('\nXenova smoke test finished.')
  } catch (err) {
    console.error('Xenova test failed:', err)
    process.exit(1)
  }
}

run()
