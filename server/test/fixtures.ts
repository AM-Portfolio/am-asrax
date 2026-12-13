/** Test data shared by the content tests. */
import { createHash } from 'node:crypto';
import type { PublicArticle } from '../content/store';

export const sha256 = (bytes: Buffer) => createHash('sha256').update(bytes).digest('hex');

export function jpeg(label = 'cover'): { name: string; bytes: Buffer } {
  const bytes = Buffer.concat([Buffer.from([0xff, 0xd8, 0xff, 0xe0]), Buffer.from(label)]);
  return { name: `${sha256(bytes)}.jpg`, bytes };
}

export function mp4(label = 'reel', size = 0): { name: string; bytes: Buffer } {
  const head = Buffer.concat([Buffer.from([0, 0, 0, 24]), Buffer.from('ftypisom'), Buffer.from(label)]);
  const bytes = size ? Buffer.concat([head, Buffer.alloc(size - head.length)]) : head;
  return { name: `${sha256(bytes)}.mp4`, bytes };
}

/** 2026-12-10 12:00 in India. */
export const PUBLISHED = Date.parse('2026-12-10T12:00:00+05:30') / 1000;

export function article(over: Partial<PublicArticle> = {}): PublicArticle {
  return {
    id: 'pack-1:item-1:blog',
    revision: 1,
    hash: 'hash-1',
    section: 'blog',
    slug: 'rbi-holds-the-rate',
    category: 'economy',
    title: 'RBI holds the rate',
    description: 'What the decision means for savers.',
    takeaways: ['The rate stays.'],
    body: [
      { type: 'h2', text: 'What happened' },
      { type: 'p', text: 'The bank kept the rate unchanged.' },
      { type: 'ul', items: ['Loans', 'Deposits'] },
    ],
    sources: [{ url: 'https://www.rbi.org.in/press', publisher: 'rbi.org.in', title: 'Statement' }],
    cover: null,
    reel: null,
    alt: 'RBI holds the rate',
    author: 'ASRAX Editorial Team',
    reviewedBy: '',
    readingMinutes: 1,
    publishedAt: PUBLISHED,
    updatedAt: PUBLISHED,
    note: '',
    pinned: false,
    ...over,
  };
}
