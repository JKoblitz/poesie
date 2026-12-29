export async function openStore() {
  const db = await new Promise((resolve,reject) => {
    const request = indexedDB.open('poesie',1)
    request.onupgradeneeded = () => request.result.createObjectStore('local')
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error)
  })
  return {
    load: () => new Promise((resolve,reject) => {
      const request = db.transaction('local').objectStore('local').get('save')
      request.onsuccess = () => resolve(request.result)
      request.onerror = () => reject(request.error)
    }),
    save: state => new Promise((resolve,reject) => {
      const tx = db.transaction('local','readwrite')
      tx.objectStore('local').put(JSON.parse(JSON.stringify(state)), 'save')
      tx.oncomplete = resolve
      tx.onabort = () => reject(tx.error)
    })
  }
}
