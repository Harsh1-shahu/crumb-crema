// Bounded startup retries; the MongoDB driver handles reconnection after startup.
export async function retryConnection(connect, { attempts = 3, delayMs = 3000, onFailure = () => {}, sleep = ms => new Promise(resolve => setTimeout(resolve, ms)) } = {}) {
  for (let attempt = 1; attempt <= attempts; attempt++) {
    try { return await connect() }
    catch (error) {
      onFailure(error, attempt, attempts)
      if (attempt === attempts) throw error
      await sleep(delayMs * attempt)
    }
  }
}

export function databaseStatus(usesMongo, readyState) {
  return { ok: !usesMongo || readyState === 1, storage: usesMongo ? 'mongodb' : 'local-json', database: usesMongo ? (readyState === 1 ? 'connected' : 'unavailable') : 'not-required' }
}

export function isDatabaseUnavailable(error) {
  return ['MongoServerSelectionError', 'MongooseServerSelectionError', 'MongoNetworkError', 'MongoNetworkTimeoutError', 'MongoNotConnectedError', 'MongoTopologyClosedError', 'MongoPoolClearedError', 'MongoServerClosedError', 'MongoOperationTimeoutError', 'MongoWaitQueueTimeoutError'].includes(error?.name)
}

export function safeError(error) {
  return `${error?.name || 'Error'}${error?.code ? ` (${error.code})` : ''}: ${String(error?.message || 'Unknown error').replace(/mongodb(?:\+srv)?:\/\/[^\s"'`]+/gi, '[MongoDB URI redacted]')}`
}

// Do not define the Mongoose-reserved document property `isNew` in the schema.
// Keep the public API contract and support documents written by older releases.
export function toMongoItem({ isNew, ...item }) {
  return { ...item, isNewArrival: isNew }
}
export function toApiItem(item) {
  if (!item) return item
  const { isNewArrival, isNew, ...rest } = item
  return { ...rest, isNew: typeof isNewArrival === 'boolean' ? isNewArrival : isNew === true }
}
