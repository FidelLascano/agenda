import TimeLocaleProvider from './app/TimeLocaleProvider'
import AppBarShell from './app/AppBarShell'
import RtlProvider from './app/RtlProvider'
import './i18n'
import { SkipLink, LiveRegion } from './app/Accessibility'
import { QueryClientProvider } from '@tanstack/react-query'
import { queryClient } from './lib/queryClient'
import { createEmotionCache } from './EmotionCache'
import { CacheProvider } from '@emotion/react'
import './sentry'
import './i18n'

import React from 'react'
import ReactDOM from 'react-dom/client'
import { createBrowserRouter, RouterProvider } from 'react-router-dom'
import Login from './pages/Login'
import AppLayout from './pages/AppLayout'
import AppTheme from './theme'
import ErrorBoundary from './components/ErrorBoundary'
import EventsList from './pages/EventsList'
import CalendarAdvanced from './pages/CalendarAdvanced'
import CalendarPage from './pages/Calendar'
import NotificationSettings from './pages/NotificationSettings'
import UsersAdmin from './pages/UsersAdmin'
import EventTypesAdmin from './pages/EventTypesAdmin'
import MetricsDashboard from './pages/MetricsDashboard'
import ReportsAdmin from './pages/ReportsAdmin'

const router = createBrowserRouter([
  { path: '/', element: <Login /> },
  { path: '/app', element: <AppLayout />, children: [
    { path: 'events', element: <EventsList /> },
    { path: 'calendar', element: <CalendarPage /> },
    { path: 'settings/notifications', element: <NotificationSettings /> },
    { path: 'admin/users', element: <UsersAdmin /> },
    { path: 'admin/event-types', element: <EventTypesAdmin /> },
    { path: 'admin/metrics', element: <MetricsDashboard /> },
  ]}
])

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <AppTheme><ErrorBoundary><RouterProvider router={router} /></ErrorBoundary></AppTheme>
  </React.StrictMode>
)


if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch(() => {})
  })
}
