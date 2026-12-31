import { describe, it, expect } from 'vitest';
import {
  GALLERY_WALL_COLLECTIONS,
  getPlacementDimsCm,
  WALLORA_FRAME_SPECS,
  shuffleCollectionPlacements,
  cycleSlotPoster,
} from '@/data/galleryWallCollections';

describe('Gallery Wall placement & poster mapping', () => {
  it('includes 5, 7, 10, 14, and 18 frame gallery wall arrangements', () => {
    const counts = new Set(GALLERY_WALL_COLLECTIONS.map((c) => c.totalFrames));
    expect(counts.has(5)).toBe(true);
    expect(counts.has(7)).toBe(true);
    expect(counts.has(10)).toBe(true);
    expect(counts.has(14)).toBe(true);
    expect(counts.has(18)).toBe(true);
  });

  it('assigns an individual poster to every frame without overlaps or orientation mismatch', () => {
    for (const collection of GALLERY_WALL_COLLECTIONS) {
      expect(collection.placements.length).toBe(collection.totalFrames);

      const usedUrls = new Set<string>();
      const boxes = collection.placements.map((p) => {
        expect(p.artworkImage).toBeTruthy();
        expect(p.artworkTitle).toBeTruthy();
        expect(WALLORA_FRAME_SPECS[p.tier]).toBeDefined();

        // Each frame has a unique image assignment within its gallery wall
        expect(usedUrls.has(p.artworkImage)).toBe(false);
        usedUrls.add(p.artworkImage);

        // Portrait posters go in portrait frames, landscape posters in landscape frames
        if (typeof p.artworkAspectRatio === 'number') {
          if (p.orientation === 'portrait') {
            expect(p.artworkAspectRatio).toBeLessThanOrEqual(0.96);
          } else {
            expect(p.artworkAspectRatio).toBeGreaterThanOrEqual(1.02);
          }
        }

        const dims = getPlacementDimsCm(p);
        return {
          slotNumber: p.slotNumber,
          x1: p.xCm,
          y1: p.yCm,
          x2: p.xCm + dims.w,
          y2: p.yCm + dims.h,
        };
      });

      // Verify no frame overlaps another frame's boundary
      for (let i = 0; i < boxes.length; i++) {
        for (let j = i + 1; j < boxes.length; j++) {
          const a = boxes[i];
          const b = boxes[j];
          const overlaps =
            a.x1 < b.x2 && a.x2 > b.x1 && a.y1 < b.y2 && a.y2 > b.y1;
          expect(overlaps, `${collection.slug} slots #${a.slotNumber} & #${b.slotNumber}`).toBe(
            false
          );
        }
      }
    }
  });

  it('cycles posters inside gallery wall frames cleanly on change clicks', () => {
    const sample = GALLERY_WALL_COLLECTIONS.find((c) => c.totalFrames === 7) || GALLERY_WALL_COLLECTIONS[0];
    const pass1 = shuffleCollectionPlacements(sample, 1);
    const pass2 = shuffleCollectionPlacements(sample, 2);

    expect(pass1.length).toBe(sample.totalFrames);
    expect(pass2.length).toBe(sample.totalFrames);

    // Shuffled passes change posters without duplicating within the same wall
    expect(new Set(pass1.map((p) => p.artworkImage)).size).toBe(sample.totalFrames);
    expect(new Set(pass2.map((p) => p.artworkImage)).size).toBe(sample.totalFrames);
    expect(pass1.some((p, i) => p.artworkImage !== sample.placements[i].artworkImage)).toBe(true);
    expect(pass2.some((p, i) => p.artworkImage !== pass1[i].artworkImage)).toBe(true);

    // Individual slot click changes only that frame's poster
    const singleSwapped = cycleSlotPoster(sample, pass1, 1);
    expect(singleSwapped[0].artworkImage).not.toBe(pass1[0].artworkImage);
    expect(singleSwapped[1].artworkImage).toBe(pass1[1].artworkImage);
  });
});
