import { describe, expect, it } from 'vitest';
import { resolveThumb } from './projectImages';

describe('resolveThumb', () => {
  it('returns undefined for an unknown image name', async () => {
    await expect(resolveThumb('nope.png')).resolves.toBeUndefined();
  });
});
