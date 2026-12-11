import { transformEraData } from '@era/vibeflow-floor-snapshot';

/** 将已保存的 ERA 键和值转换为作者可读的形式。 */
export function unescapeEraData<T>(data: T): T {
  return transformEraData(data, 'unescape');
}
