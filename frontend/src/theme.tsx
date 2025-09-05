
import React from 'react'
import { createTheme, ThemeProvider, CssBaseline } from '@mui/material'

const theme = createTheme({
  palette: {
    mode: 'light',
    primary: { main: '#0D47A1', contrastText: '#ffffff' },
    secondary: { main: '#00695C', contrastText: '#ffffff' },
    error: { main: '#B00020' }
  },
  components: {
    MuiButton: { styleOverrides: { root: { textTransform: 'none' }}},
    MuiLink: { styleOverrides: { root: { color: '#0D47A1' }}},
  }
})

export default function AppTheme({ children }: React.PropsWithChildren){
  return <ThemeProvider theme={theme}><CssBaseline />{children}</ThemeProvider>
}
