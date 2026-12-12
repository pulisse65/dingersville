import test from 'node:test'
import assert from 'node:assert/strict'
import { applyCatalogQuery, catalogQueryString, parseCatalogQuery, activeFilterCount } from '../src/lib/catalog-filter.ts'
import { parseDescription } from '../src/lib/product-display.ts'

const entries = [
  { id: 'a', name: 'Red Coney Dinger', priceCents: 5499, category: 'polos', collection: 'detroit-dingers', createdAt: 3, searchText: 'red coney dinger polos detroit dingers' },
  { id: 'b', name: 'Dinger Cap', priceCents: 2999, category: 'hats', collection: 'course-essentials', createdAt: 5, searchText: 'dinger cap hats course essentials' },
  { id: 'c', name: 'Bomber Dinger Polo', priceCents: 4999, category: 'polos', collection: 'questionable-golf', createdAt: 9, searchText: 'bomber dinger polo polos questionable golf' },
]
const valid = { categories: ['polos', 'hats'], collections: ['detroit-dingers', 'course-essentials', 'questionable-golf'] }

test('unknown filter values in the URL are ignored rather than emptying the shop', () => {
  const query = parseCatalogQuery({ category: 'shorts', collection: 'nope', sort: 'sideways', q: '   ' }, valid)
  assert.deepEqual(query, { category: undefined, collection: undefined, sort: 'featured', q: undefined })
  assert.equal(applyCatalogQuery(entries, query).length, 3)
})

test('filters combine and sorting is applied after filtering', () => {
  const polos = applyCatalogQuery(entries, parseCatalogQuery({ category: 'polos', sort: 'price-asc' }, valid))
  assert.deepEqual(polos.map(entry => entry.id), ['c', 'a'])
  assert.deepEqual(applyCatalogQuery(entries, { sort: 'newest' }).map(entry => entry.id), ['c', 'b', 'a'])
  assert.deepEqual(applyCatalogQuery(entries, { sort: 'name' }).map(entry => entry.id), ['c', 'b', 'a'])
  assert.deepEqual(applyCatalogQuery(entries, { sort: 'featured', q: 'Coney POLOS' }).map(entry => entry.id), ['a'])
  assert.equal(applyCatalogQuery(entries, { sort: 'featured', category: 'hats', collection: 'detroit-dingers' }).length, 0)
})

test('query strings omit defaults and round-trip', () => {
  assert.equal(catalogQueryString({ sort: 'featured' }), '')
  const query = { category: 'polos', collection: 'detroit-dingers', sort: 'price-desc', q: 'red coney' }
  const string = catalogQueryString(query)
  assert.equal(string, '?q=red%20coney&category=polos&collection=detroit-dingers&sort=price-desc')
  const raw = Object.fromEntries(new URLSearchParams(string))
  assert.deepEqual(parseCatalogQuery(raw, valid), query)
  assert.equal(activeFilterCount(query), 3)
})

test('supplier descriptions become paragraphs and lists, and cut-off lines are dropped', () => {
  const parsed = parseDescription(
    'A vibrant polo. Ideal for casual outings.<br/><br/>Product features<br/>- 100% Polyester fabric<br/>- Pointed collar<br/><br/>Care instructions<br/>- Do not iron<br/>- Machine w..',
  )
  assert.deepEqual(parsed.intro, ['A vibrant polo. Ideal for casual outings.'])
  assert.deepEqual(parsed.sections, [
    { title: 'Product features', items: ['100% Polyester fabric', 'Pointed collar'] },
    { title: 'Care instructions', items: ['Do not iron'] },
  ])
})

test('a plain description is left as one paragraph, and a cut-off sentence is trimmed to the last full one', () => {
  assert.deepEqual(parseDescription('Structured 6-panel cap. Adjustable snapback.'), {
    intro: ['Structured 6-panel cap. Adjustable snapback.'],
    sections: [],
  })
  assert.deepEqual(parseDescription('Soft towel. Clips to your ba...').intro, ['Soft towel.'])
  assert.deepEqual(parseDescription('Fun shirt.<br/>Care instructions<br/>- Do n..'), { intro: ['Fun shirt.'], sections: [] })
})
