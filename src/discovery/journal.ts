import { z } from 'zod'

const recordSchema = z.object({ version: z.literal(1), id: z.string().min(1) })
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

export async function readJournal(): Promise<string[]> {
  const db = await database()
  return new Promise((resolve, reject) => {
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
}
export async function recordDiscovery(id: string) {
  const db = await database()
  const data = recordSchema.parse({ version: 1, id })
  return new Promise<void>((resolve, reject) => {
    const tx = db.transaction('entries', 'readwrite')
    tx.objectStore('entries').put(data)
    tx.oncomplete = () => resolve()
    tx.onabort = () => reject(tx.error)
  })
}
