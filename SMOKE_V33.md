
# Smoke manual v33 (Frontend base)

## Preparación
```bash
docker compose up -d db redis backend
docker compose up -d frontend   # o npm run dev en frontend
docker compose exec backend npm run db:migrate
```

## 1) React Query: cache y navegación
- Abre `/app/events`, navega a otra vista y vuelve → no debe refetchear en exceso.
- Cambia `pageSize` (si tu tabla lo soporta) y filtra: debe actualizarse sin errores.

## 2) Formularios RHF + Zod
- Abre Crear/Editar evento (pantalla o modal).
- Intenta guardar con `end_at < start_at` → error *"Fin debe ser > Inicio"*.
- Capacidad `0` → error *"Capacidad mínima 1"*. Corrige y guarda: persiste.

## 3) ProtectedRoute
- Sin token, entra a `/app/admin/reports` → redirige a `/login`.
- Con rol ESTUDIANTE en `/app/admin/reports` → redirige a `/app`.

## 4) Accesibilidad
- Con Tab, aparece “Saltar al contenido”; Enter lleva foco a `#main`.
- Toasts/alerts se anuncian por `aria-live`.

## 5) Code splitting
- Si usas `lazyPage` en alguna ruta: se muestra contenido con `Suspense`/fallback.
