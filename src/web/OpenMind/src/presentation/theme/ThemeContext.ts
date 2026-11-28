import { createContext, useContext } from 'react'
import type { Theme } from '@domain/entities/Theme'

export const ThemeContext = createContext<Theme>('dark')

export const useTheme = () => useContext(ThemeContext)
