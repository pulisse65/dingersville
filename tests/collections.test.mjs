import test from 'node:test'
import assert from 'node:assert/strict'
import { COLLECTIONS, collectionForProduct, createdAtFromPrintifyId, newestFirst } from '../src/lib/collections.ts'
import { cardImages, displayCategory, displayTagline, matchesSearch } from '../src/lib/product-display.ts'

test('every product belongs to at most one collection and covers are members', () => {
  const seen = new Set()
  for (const collection of COLLECTIONS) {
    assert.ok(collection.productIds.includes(collection.coverProductId), `${collection.slug} cover is not a member`)
    for (const id of collection.productIds) {
      assert.ok(!seen.has(id), `${id} is in two collections`)
      seen.add(id)
    }
  }
  assert.equal(collectionForProduct('hat-001')?.slug, 'course-essentials')
  assert.equal(collectionForProduct('not-a-product'), undefined)
})

test('collection slugs and numbers are unique', () => {
  assert.equal(new Set(COLLECTIONS.map(c => c.slug)).size, COLLECTIONS.length)
  assert.equal(new Set(COLLECTIONS.map(c => c.number)).size, COLLECTIONS.length)
})

test('reads a creation time from a Printify ID and sorts newest first', () => {
  assert.equal(createdAtFromPrintifyId('6977d6954640c1548405afa2'), 0x6977d695 * 1000)
  assert.equal(createdAtFromPrintifyId('not-an-id'), 0)
  const sorted = newestFirst([
    { printifyId: '68a3e324865f34cdd60981d4' },
    { printifyId: '6977d6954640c1548405afa2' },
    { printifyId: '68ce1e546d18a047f20632be' },
  ])
  assert.deepEqual(sorted.map(p => p.printifyId.slice(0, 4)), ['6977', '68ce', '68a3'])
})

test('card images prefer a worn photo for the hover image', () => {
  const images = cardImages({
    image: 'https://x/a.jpg?camera_label=front',
    images: [
      { src: 'https://x/a.jpg?camera_label=front' },
      { src: 'https://x/a.jpg?camera_label=back' },
      { src: 'https://x/a.jpg?camera_label=model-front' },
    ],
  })
  assert.equal(images.primary, 'https://x/a.jpg?camera_label=front')
  assert.equal(images.secondary, 'https://x/a.jpg?camera_label=model-front')
  assert.equal(cardImages({ image: 'https://x/a.jpg' }).secondary, undefined)
})

test('display helpers hide duplicate taglines and relabel the Aloha shirt', () => {
  assert.equal(displayTagline({ name: 'Golf Towel', tagline: 'golf towel ' }), null)
  assert.equal(displayTagline({ name: 'Dinger Cap', tagline: 'Your round, your look' }), 'Your round, your look')
  assert.deepEqual(displayCategory({ id: 'printify-68a3e324865f34cdd60981d4', category: 'accessories' }), { key: 'shirts', label: 'Shirts' })
  assert.deepEqual(displayCategory({ id: 'hat-001', category: 'hats' }), { key: 'hats', label: 'Hats' })
})

test('search matches every word, case-insensitively', () => {
  assert.equal(matchesSearch(['Red Coney Dinger', 'Polos'], 'coney polo'), true)
  assert.equal(matchesSearch(['Red Coney Dinger', 'Polos'], 'coney hat'), false)
  assert.equal(matchesSearch(['Red Coney Dinger'], '   '), false)
})
