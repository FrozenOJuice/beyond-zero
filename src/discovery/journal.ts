import { z } from 'zod/mini'

z.config({ jitless: true })
const recordSchema = z.object({
  version: z.literal(1),
  id: z.string().check(z.minLength(1)),
})
let connection: Promise<IDBDatabase> | undefined
function database() {
  if (connection) return connection
  connection = new Promise<IDBDatabase>((resolve, reject) => {
    const request = indexedDB.open('beyond-zero-journal', 1)
    request.onupgradeneeded = () =>
      request.result.createObjectStore('entries', { keyPath: 'id' })
    request.onsuccess = () => {
      const db = request.result
      db.onversionchange = () => {
        db.close()
        connection = undefined
      }
      resolve(db)
    }
    request.onerror = () => reject(request.error)
    request.onblocked = () =>
      reject(new Error('Journal is open in another version'))
  }).catch((error) => {
    connection = undefined
    throw error
  })
  return connection
}

// A tab can reload between a discovery gesture and IndexedDB's commit event.
// Keep a tab-local receipt until the database confirms the idempotent upsert.
const pendingPrefix = 'beyond-zero:pending:'
const sessionIds = new Set<string>()

function pendingIds(): string[] {
  try {
    return Object.keys(window.sessionStorage)
      .filter((key) => key.startsWith(pendingPrefix))
      .map((key) => key.slice(pendingPrefix.length))
      .filter(Boolean)
  } catch {
    return []
  }
}

async function persist(id: string) {
  const db = await database()
  const data = recordSchema.parse({ version: 1, id })
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction('entries', 'readwrite')
    tx.objectStore('entries').put(data)
    tx.oncomplete = () => resolve()
    tx.onabort = () => reject(tx.error)
    tx.commit?.()
  })
  try {
    window.sessionStorage.removeItem(pendingPrefix + id)
  } catch {
    // The committed IndexedDB record is sufficient when session storage is blocked.
  }
}

export async function recordDiscovery(id: string) {
  sessionIds.add(id)
  try {
    window.sessionStorage.setItem(pendingPrefix + id, '1')
  } catch {
    // Storage policies can permit IndexedDB independently of session storage.
  }
  await persist(id)
}

export async function readJournal() {
  const pending = pendingIds()
  try {
    await Promise.all(pending.map(persist))
    const db = await database()
    const ids = await new Promise<string[]>((resolve, reject) => {
      const tx = db.transaction('entries')
      const request = tx.objectStore('entries').getAll()
      tx.oncomplete = () =>
        resolve(
          request.result.flatMap((row: unknown) => {
            const parsed = recordSchema.safeParse(row)
            return parsed.success ? [parsed.data.id] : []
          }),
        )
      tx.onabort = () => reject(tx.error)
    })
    return { ids: [...new Set([...ids, ...sessionIds])], persistent: true }
  } catch {
    return { ids: [...new Set([...pending, ...sessionIds])], persistent: false }
  }
}
