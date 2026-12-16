const DATABASE_NAME = 'parkease_property_images_v1'
const STORE_NAME = 'property-images'

function openImageDatabase(): Promise<IDBDatabase> {
  if (typeof indexedDB === 'undefined') {
    return Promise.reject(new Error('IndexedDB is unavailable in this browser.'))
  }

  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DATABASE_NAME, 1)

    request.onupgradeneeded = () => {
      const database = request.result
      if (!database.objectStoreNames.contains(STORE_NAME)) {
        database.createObjectStore(STORE_NAME)
      }
    }

    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(
      new Error(request.error?.message ?? 'Unable to open browser image storage.'),
    )
    request.onblocked = () => reject(
      new Error('Browser image storage is busy in another tab. Close that tab and try again.'),
    )
  })
}

function getTransactionError(transaction: IDBTransaction): Error {
  const error = transaction.error

  if (error?.name === 'QuotaExceededError') {
    return new Error('Browser image storage is full. Remove unused photos before adding more.')
  }

  return new Error(error?.message ?? 'Unable to access browser image storage.')
}

export async function storePropertyImage(imageId: string, image: Blob): Promise<void> {
  const database = await openImageDatabase()

  return new Promise((resolve, reject) => {
    const transaction = database.transaction(STORE_NAME, 'readwrite')
    transaction.objectStore(STORE_NAME).put(image, imageId)
    transaction.oncomplete = () => {
      database.close()
      resolve()
    }
    transaction.onerror = () => {
      database.close()
      reject(getTransactionError(transaction))
    }
    transaction.onabort = () => {
      database.close()
      reject(getTransactionError(transaction))
    }
  })
}

export async function getPropertyImage(imageId: string): Promise<Blob | null> {
  const database = await openImageDatabase()

  return new Promise((resolve, reject) => {
    const transaction = database.transaction(STORE_NAME, 'readonly')
    const request = transaction.objectStore(STORE_NAME).get(imageId)

    request.onsuccess = () => {
      const value: unknown = request.result
      database.close()
      resolve(value instanceof Blob ? value : null)
    }
    request.onerror = () => {
      database.close()
      reject(new Error(request.error?.message ?? 'Unable to load a saved property photo.'))
    }
    transaction.onabort = () => {
      database.close()
      reject(getTransactionError(transaction))
    }
  })
}

export async function deletePropertyImage(imageId: string): Promise<void> {
  const database = await openImageDatabase()

  return new Promise((resolve, reject) => {
    const transaction = database.transaction(STORE_NAME, 'readwrite')
    transaction.objectStore(STORE_NAME).delete(imageId)
    transaction.oncomplete = () => {
      database.close()
      resolve()
    }
    transaction.onerror = () => {
      database.close()
      reject(getTransactionError(transaction))
    }
    transaction.onabort = () => {
      database.close()
      reject(getTransactionError(transaction))
    }
  })
}
