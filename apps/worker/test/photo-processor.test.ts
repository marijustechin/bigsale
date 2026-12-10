import { mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { randomUUID } from 'node:crypto';
import { afterEach, describe, expect, it } from 'vitest';
import sharp from 'sharp';
import {
  MAIN_MAX_SIDE,
  THUMB_MAX_SIDE,
  formatFromMimeType,
  processPhotoFile,
} from '../src/media/photo-processor';

async function makeSource(
  width: number,
  height: number,
  format: 'jpeg' | 'png' | 'webp' = 'jpeg',
): Promise<Buffer> {
  let pipeline = sharp({
    create: {
      width,
      height,
      channels: 3,
      background: { r: 120, g: 80, b: 40 },
    },
  });
  if (format === 'jpeg') {
    pipeline = pipeline.jpeg({ quality: 90 });
  } else if (format === 'png') {
    pipeline = pipeline.png();
  } else {
    pipeline = pipeline.webp({ quality: 90 });
  }
  return pipeline.toBuffer();
}

const cleanups: string[] = [];

afterEach(async () => {
  for (const directory of cleanups.splice(0)) {
    await rm(directory, { recursive: true, force: true });
  }
});

async function workDir(): Promise<string> {
  const directory = join(tmpdir(), `bigsale-photo-${randomUUID()}`);
  await mkdir(directory, { recursive: true });
  cleanups.push(directory);
  return directory;
}

describe('processPhotoFile', () => {
  it('normalizuoja orientaciją, išsaugo proporcijas ir šalina EXIF', async () => {
    const directory = await workDir();
    const inputPath = join(directory, 'input.jpg');
    const source = await sharp(await makeSource(1600, 1200))
      .withMetadata({ orientation: 6 })
      .jpeg()
      .toBuffer();
    await writeFile(inputPath, source);

    const mainPath = join(directory, 'main.jpg');
    const thumbPath = join(directory, 'thumb.jpg');
    const result = await processPhotoFile({ inputPath, mainPath, thumbPath, format: 'jpeg' });

    expect(result.width).toBe(1200);
    expect(result.height).toBe(1600);

    const main = await sharp(mainPath).metadata();
    expect(main.width).toBe(1200);
    expect(main.height).toBe(1600);
    expect(main.orientation).toBeUndefined();
    expect(main.exif).toBeUndefined();
    expect(main.iptc).toBeUndefined();
    expect(main.xmp).toBeUndefined();

    const thumb = await sharp(thumbPath).metadata();
    expect(Math.max(thumb.width ?? 0, thumb.height ?? 0)).toBeLessThanOrEqual(THUMB_MAX_SIDE);
    expect(thumb.width).toBe(360);
    expect(thumb.height).toBe(480);
  });

  it('nemažina mažesnės nei 2048 px nuotraukos ir neapkerpa kraštinių', async () => {
    const directory = await workDir();
    const inputPath = join(directory, 'input.jpg');
    await writeFile(inputPath, await makeSource(1000, 750));

    const mainPath = join(directory, 'main.jpg');
    const thumbPath = join(directory, 'thumb.jpg');
    const result = await processPhotoFile({ inputPath, mainPath, thumbPath, format: 'jpeg' });

    expect(result.width).toBe(1000);
    expect(result.height).toBe(750);
    expect(result.width / result.height).toBeCloseTo(1000 / 750, 5);
  });

  it('sumažina didelę nuotrauką iki 2048 px ilgosios pusės', async () => {
    const directory = await workDir();
    const inputPath = join(directory, 'input.jpg');
    await writeFile(inputPath, await makeSource(4000, 3000));

    const mainPath = join(directory, 'main.jpg');
    const thumbPath = join(directory, 'thumb.jpg');
    const result = await processPhotoFile({ inputPath, mainPath, thumbPath, format: 'jpeg' });

    expect(result.width).toBe(MAIN_MAX_SIDE);
    expect(result.height).toBe(1536);
  });

  it('išsaugo PNG ir WebP formatus', async () => {
    for (const format of ['png', 'webp'] as const) {
      const directory = await workDir();
      const inputPath = join(directory, `input.${format}`);
      await writeFile(inputPath, await makeSource(800, 600, format));
      const mainPath = join(directory, `main.${format}`);
      const thumbPath = join(directory, `thumb.${format}`);
      await processPhotoFile({ inputPath, mainPath, thumbPath, format });

      const mainMetadata = await sharp(await readFile(mainPath)).metadata();
      expect(mainMetadata.format).toBe(format);
      const buffer = await readFile(mainPath);
      expect(buffer.length).toBeGreaterThan(0);
    }
  });

  it('perrašo egzistuojančius rezultatus (idempotentiškas pakartojimas)', async () => {
    const directory = await workDir();
    const inputPath = join(directory, 'input.jpg');
    await writeFile(inputPath, await makeSource(900, 700));
    const mainPath = join(directory, 'main.jpg');
    const thumbPath = join(directory, 'thumb.jpg');

    await processPhotoFile({ inputPath, mainPath, thumbPath, format: 'jpeg' });
    const first = await readFile(mainPath);
    const secondResult = await processPhotoFile({ inputPath, mainPath, thumbPath, format: 'jpeg' });
    const second = await readFile(mainPath);

    expect(secondResult).toEqual({ width: 900, height: 700 });
    expect(second.length).toBe(first.length);
  });

  it('meta klaidą sugadintam failui', async () => {
    const directory = await workDir();
    const inputPath = join(directory, 'input.jpg');
    await writeFile(inputPath, Buffer.from('not an image'));

    await expect(
      processPhotoFile({
        inputPath,
        mainPath: join(directory, 'main.jpg'),
        thumbPath: join(directory, 'thumb.jpg'),
        format: 'jpeg',
      }),
    ).rejects.toThrow();
  });
});

describe('formatFromMimeType', () => {
  it('atpažįsta palaikomus MIME tipus', () => {
    expect(formatFromMimeType('image/jpeg')).toBe('jpeg');
    expect(formatFromMimeType('image/png')).toBe('png');
    expect(formatFromMimeType('image/webp')).toBe('webp');
    expect(formatFromMimeType('image/heic')).toBeNull();
    expect(formatFromMimeType('application/pdf')).toBeNull();
  });
});
