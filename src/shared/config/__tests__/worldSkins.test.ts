import { describe, it, expect } from 'vitest';
import { BUILTIN_WORLD_SKINS, resolveBuiltinSkin } from '../worldSkins';

describe('worldSkins', () => {
  it('preserves all 3 world skins with 5 illustrated map images and calibrated hotspotCoords', () => {
    for (const id of ['theme1', 'theme2', 'theme3'] as const) {
      const skin = BUILTIN_WORLD_SKINS[id];
      expect(skin).toBeDefined();
      expect(skin.images.portal).toContain(`/images/${id}/adventure_portal_map.jpg`);
      expect(skin.images.coffee).toContain(`/images/${id}/coffee_island_map.jpg`);
      expect(skin.images.nightlife).toContain(`/images/${id}/nightlife_island_map.jpg`);
      expect(skin.images.date).toContain(`/images/${id}/date_island_map.jpg`);
      expect(skin.images.citywalk).toContain(`/images/${id}/taiwan_citywalk_map.jpg`);
      expect(skin.hotspotCoords.eatwhat.top).toMatch(/%$/);
      expect(skin.hotspotCoords.citywalk.left).toMatch(/%$/);
    }
  });

  it('resolves aliases cleanly (bikini -> theme1, ghibli -> theme2, goose -> theme3)', () => {
    expect(resolveBuiltinSkin('bikini').id).toBe('theme1');
    expect(resolveBuiltinSkin('ghibli').id).toBe('theme2');
    expect(resolveBuiltinSkin('goose').id).toBe('theme3');
  });
});
