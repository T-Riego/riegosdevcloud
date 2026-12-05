'use client'

import { useSyncExternalStore } from 'react'
import { isExperienceTheme, THEME_STORAGE_KEY, type ExperienceTheme } from '@/lib/theme'

const listeners = new Set<() => void>()
const serverTheme = (): ExperienceTheme => 'light'

function applyTheme(theme: ExperienceTheme) {
  document.documentElement.dataset.theme = theme
  document.documentElement.style.colorScheme = theme
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme === 'light' ? '#f6f4ef' : '#06090d')
}
function currentTheme(): ExperienceTheme {
  if (typeof document === 'undefined') return 'light'
  const value = document.documentElement.dataset.theme
  return isExperienceTheme(value) ? value : 'light'
}
function notify() { listeners.forEach(listener => listener()) }
function storageChanged(event: StorageEvent) {
  if (event.key !== THEME_STORAGE_KEY && event.key !== null) return
  applyTheme(isExperienceTheme(event.newValue) ? event.newValue : 'light')
  notify()
}
function subscribe(listener: () => void) {
  if (!listeners.size) {
    try {
      const saved = localStorage.getItem(THEME_STORAGE_KEY)
      applyTheme(isExperienceTheme(saved) ? saved : 'light')
    } catch { applyTheme(currentTheme()) }
    window.addEventListener('storage', storageChanged)
  }
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
    if (!listeners.size) window.removeEventListener('storage', storageChanged)
  }
}
export function setExperienceTheme(theme: ExperienceTheme) {
  applyTheme(theme)
  try { localStorage.setItem(THEME_STORAGE_KEY, theme) } catch { /* The current session still supports the switch. */ }
  notify()
}
export function useTheme() {
  const theme = useSyncExternalStore(subscribe, currentTheme, serverTheme)
  return { theme, setTheme: setExperienceTheme, toggleTheme: () => setExperienceTheme(theme === 'light' ? 'dark' : 'light') }
}
