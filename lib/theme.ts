export type ExperienceTheme = 'light' | 'dark'
export const THEME_STORAGE_KEY = 'riegos-theme-v1'
export const isExperienceTheme = (value: unknown): value is ExperienceTheme => value === 'light' || value === 'dark'

/** Runs before first paint; only two validated, non-sensitive preference values. */
export const THEME_BOOTSTRAP = `(function(){var t='light';try{var s=localStorage.getItem('${THEME_STORAGE_KEY}');if(s==='light'||s==='dark')t=s}catch(e){}var r=document.documentElement;r.setAttribute('data-theme',t);r.style.colorScheme=t;var m=document.querySelector('meta[name="theme-color"]');if(m)m.setAttribute('content',t==='light'?'#f6f4ef':'#06090d')})();`
