import test from 'node:test'
import assert from 'node:assert/strict'
import { retryConnection, databaseStatus, isDatabaseUnavailable, safeError, toMongoItem, toApiItem } from './reliability.js'
import Menu from './models/MenuItem.js'

test('startup retries transient connection failures and succeeds', async () => {
  let attempts = 0; const delays = []
  const value = await retryConnection(async () => { if (++attempts < 3) throw Error('temporary'); return 'connected' }, { sleep: async ms => delays.push(ms) })
  assert.equal(value, 'connected'); assert.equal(attempts, 3); assert.deepEqual(delays, [3000, 6000])
})
test('startup gives up after bounded attempts', async () => {
  let attempts = 0
  await assert.rejects(retryConnection(async () => { attempts++; throw Error('offline') }, { sleep: async () => {} }), /offline/)
  assert.equal(attempts, 3)
})
test('health distinguishes local storage and database availability', () => {
  assert.equal(databaseStatus(false, 0).ok, true)
  assert.equal(databaseStatus(true, 1).ok, true)
  for (const state of [0, 2, 3]) assert.equal(databaseStatus(true, state).ok, false)
})
test('network errors are recognized and URIs redacted', () => {
  assert.equal(isDatabaseUnavailable({ name: 'MongoNetworkError' }), true)
  assert.equal(isDatabaseUnavailable(new Error('other')), false)
  assert.ok(!safeError(new Error('mongodb+srv://user:secret@host/db')).includes('secret'))
})
test('legacy flags remain visible and new schema avoids reserved property', () => {
  assert.deepEqual(toApiItem({name:'Cake',isNew:true}), {name:'Cake',isNew:true})
  assert.equal(toApiItem({isNew:true,isNewArrival:false}).isNew,false)
  const doc = new Menu(toMongoItem({name:'Cake',category:'desserts',isNew:false}))
  assert.equal(doc.isNew,true) // Mongoose internal new-document state, not the product flag.
  assert.equal(doc.isNewArrival,false)
  assert.equal(toApiItem(doc.toObject()).isNew,false)
  assert.equal(Menu.schema.path('isNew'),undefined)
})
