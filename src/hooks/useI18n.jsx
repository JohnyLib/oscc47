import { createContext, useContext, useMemo, useState, useEffect, useCallback } from 'react'

export const languages = {
  ru: 'Русский',
  ro: 'Română',
}

const STORAGE_KEY = 'cg_locale'

const I18nContext = createContext(null)

const ru = {
  brand: 'Contract Generator',
  nav_cereri: '3 Заявления',
  nav_contestatie: 'Контестация',
  nav_recurs: 'Рекурс',
  nav_admin: 'Админ',
  logout: 'Выход',
  home_title: 'Генерация документов',
  home_cereri_card_title: '3 Заявления',
  home_cereri_card_desc: 'Сгенерируйте пакет из 2-3 заявлений.',
  open: 'Открыть',
  login_title: 'Авторизация',
  login_hint: 'Введите email и пароль для продолжения.',
  email: 'Email',
  password: 'Пароль',
  login: 'Войти',
  register: 'Регистрация',
  continue_google: 'Продолжить с Google',
  cereri_title: '3 Заявления',
  save: 'Сохранить',
  loading: 'Загрузка...',
  scroll_top: 'Вверх',
  recurs_title: 'Рекурс',
  save_and_download: 'Сохранить и скачать',
  contestatie_title: 'Контестация',
  splash_title: 'Добро пожаловать!',
  splash_sub: 'Компания Contract Generator',
}

const ro = {
  brand: 'Contract Generator',
  nav_cereri: '3 Cereri',
  nav_contestatie: 'Contestație',
  nav_recurs: 'Recurs',
  nav_admin: 'Admin',
  logout: 'Ieșire',
  home_title: 'Generare Documente',
  home_cereri_card_title: '3 Cereri',
  home_cereri_card_desc: 'Generează pachetul de 2-3 cereri.',
  open: 'Deschide',
  login_title: 'Autentificare',
  login_hint: 'Introduceți email și parola pentru a continua.',
  email: 'Email',
  password: 'Parola',
  login: 'Login',
  register: 'Înregistrare',
  continue_google: 'Continuă cu Google',
  cereri_title: '3 Cereri',
  save: 'Salvează',
  loading: 'Se încarcă...',
  scroll_top: 'Sus',
  recurs_title: 'Recurs',
  save_and_download: 'Salvează și Descarcă',
  contestatie_title: 'Contestație',
  splash_title: 'Bun venit!',
  splash_sub: 'Compania Contract Generator',
}

const dicts = { ru, ro }

export const I18nProvider = ({ children }) => {
  const [locale, setLocale] = useState('ro')

  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (stored && dicts[stored]) setLocale(stored)
  }, [])

  const changeLocale = useCallback((next) => {
    if (!dicts[next]) return
    setLocale(next)
    localStorage.setItem(STORAGE_KEY, next)
  }, [])

  const t = useCallback((key) => dicts[locale]?.[key] ?? key, [locale])

  const value = useMemo(() => ({ locale, changeLocale, t, languages }), [locale, changeLocale, t])
  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>
}

export const useI18n = () => {
  const ctx = useContext(I18nContext)
  if (!ctx) throw new Error('useI18n must be used within I18nProvider')
  return ctx
}


