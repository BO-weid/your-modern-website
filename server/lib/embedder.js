/**
 * Wrapper de chargement du modèle d'embeddings (multilingual-e5-small).
 * Le modèle est chargé une seule fois et gardé en mémoire (singleton).
 *
 * Convention E5 :
 *   - Documents (indexation) → préfixe "passage: "
 *   - Questions (recherche)  → préfixe "query: "
 */

import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PROJECT_ROOT = path.resolve(__dirname, '../..');
const MODEL_NAME = 'Xenova/multilingual-e5-small';
const QUERY_PREFIX = 'query: ';

let _extractor = null;

export async function getExtractor() {
  if (_extractor) return _extractor;

  const { pipeline, env } = await import('@huggingface/transformers');
  env.cacheDir = path.join(PROJECT_ROOT, '.hf-cache');

  _extractor = await pipeline('feature-extraction', MODEL_NAME, { dtype: 'fp32' });
  return _extractor;
}

/**
 * Embedde une question utilisateur avec le préfixe "query: ".
 * Retourne un Float32Array normalisé de 384 dimensions.
 */
export async function embedQuery(question) {
  const extractor = await getExtractor();
  const output = await extractor(QUERY_PREFIX + question, {
    pooling: 'mean',
    normalize: true,
  });
  return Array.from(output.data);
}
