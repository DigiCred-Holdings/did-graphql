import assert from 'node:assert/strict'
import { test } from 'node:test'

import { getCFDocument, getCFItem } from '../server/src/case/index.js'

const DOCUMENT = { identifier: 'doc-1', uri: 'https://case.example/doc-1', title: 'Demo Framework' }
const ITEM = { identifier: 'item-1', uri: 'https://case.example/item-1', fullStatement: 'Demo item' }

function configServing(body: unknown, status = 200) {
  const fetchImpl = (() =>
    Promise.resolve(
      new Response(typeof body === 'string' ? body : JSON.stringify(body), {
        status,
        headers: { 'content-type': 'application/json' },
      }),
    )) as typeof fetch
  return { baseUrl: 'https://case.example', fetchImpl }
}

test('getCFDocument reads the bare object the 1EdTech binding returns', async () => {
  assert.deepEqual(await getCFDocument(configServing(DOCUMENT), 'doc-1'), DOCUMENT)
})

test('getCFDocument still reads the { CFDocument } wrapper older go-case returns', async () => {
  assert.deepEqual(await getCFDocument(configServing({ CFDocument: DOCUMENT }), 'doc-1'), DOCUMENT)
})

test('getCFItem reads both the bare object and the { CFItem } wrapper', async () => {
  assert.deepEqual(await getCFItem(configServing(ITEM), 'item-1'), ITEM)
  assert.deepEqual(await getCFItem(configServing({ CFItem: ITEM }), 'item-1'), ITEM)
})

test('a body that is neither shape, or a 404, is not found', async () => {
  assert.equal(await getCFItem(configServing({ CFDocument: DOCUMENT }), 'item-1'), null)
  assert.equal(await getCFItem(configServing({ unexpected: true }), 'item-1'), null)
  assert.equal(await getCFItem(configServing('not found', 404), 'item-1'), null)
})

test('a body for a different id, or an array, is not found', async () => {
  assert.equal(await getCFDocument(configServing(ITEM), 'doc-1'), null)
  assert.equal(await getCFItem(configServing({ ...ITEM, identifier: 'item-2' }), 'item-1'), null)
  assert.equal(await getCFItem(configServing({ CFItem: { ...ITEM, identifier: 'item-2' } }), 'item-1'), null)
  assert.equal(await getCFItem(configServing({ CFItem: [ITEM] }), 'item-1'), null)
  assert.equal(await getCFItem(configServing([ITEM]), 'item-1'), null)
})

test('the id match ignores letter case', async () => {
  const upper = { ...ITEM, identifier: 'ITEM-1' }
  assert.deepEqual(await getCFItem(configServing(upper), 'item-1'), upper)
})
