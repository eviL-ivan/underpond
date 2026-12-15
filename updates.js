// Injected by build.js so the settings panel identifies the code that is actually running.
export const release = 'development'
let registration
export async function checkUpdate(toast) {
  if (!registration || !navigator.onLine) return toast('Проверка доступна при подключении к сети')
  try {
    await registration.update()
    toast(
      registration.installing
        ? 'Загружаю обновление…'
        : !document.getElementById('updateReady').hidden
          ? 'Обновление готово'
          : 'Установлена последняя версия',
    )
  } catch {
    toast('Не получилось проверить версию. Попробуй позже.')
  }
}
export async function startUpdates({ atStart, apply, toast }) {
  if (!('serviceWorker' in navigator)) return
  const workers = navigator.serviceWorker,
    button = document.getElementById('updateReady')
  let controlled = !!workers.controller
  const ready = () => {
    if (!controlled) {
      controlled = true
      return
    }
    if (atStart()) {
      location.reload()
      return
    }
    button.hidden = false
    toast('Обновление загружено. Сохранение останется на месте.')
  }
  workers.addEventListener('controllerchange', ready)
  button.onclick = apply
  try {
    registration = await workers.register('./sw.js', { updateViaCache: 'none' })
    let last = Date.now()
    const refresh = () => {
      if (document.hidden || !navigator.onLine || Date.now() - last < 60000 || !button.hidden) return
      last = Date.now()
      registration.update().catch(() => {})
    }
    document.addEventListener('visibilitychange', refresh)
    window.addEventListener('online', refresh)
    setInterval(refresh, 180000)
  } catch {}
}
