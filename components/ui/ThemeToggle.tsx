'use client'

import { Moon, Sun } from 'lucide-react'
import { useTheme } from '@/hooks/useTheme'
import { useLocale } from '@/context/LocaleContext'

export function ThemeToggle() {
  const { theme, toggleTheme } = useTheme()
  const { content } = useLocale()
  const label = theme === 'light' ? content.immersive.themeDark : content.immersive.themeLight
  return (
    <button type="button" className="tc-theme-toggle" onClick={toggleTheme} aria-label={label} aria-pressed={theme === 'dark'} title={label}>
      {theme === 'light' ? <Moon size={18} aria-hidden="true" /> : <Sun size={18} aria-hidden="true" />}
    </button>
  )
}
