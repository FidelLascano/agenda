
# Despliegues sin downtime (Expand–Migrate–Contract)

## 1) Expand (no romper lecturas/escrituras actuales)
- Añadir columnas con defaults/NULL seguros (v35 `twofa_enabled`, `twofa_secret`).
- Evitar NOT NULL hasta que la app las use y rellene.
- Añadir índices y triggers compatibles con versión actual de app.

## 2) Migrate (backfill y switch)
- Desplegar app nueva (blue/green), app comienza a escribir/leer nuevas columnas.
- Si se requiere backfill (no aplica a 2FA), ejecutar job con límites de tasa.
- Monitorear errores/latencias.

## 3) Contract
- Una vez estable, retirar columnas/índices antiguos que ya no se usan.

### Pasos sugeridos (blue/green con Docker Compose)
1. **Construir** nueva imagen backend y frontend.
2. **Levantar** stack verde en puertos paralelos o con sufijo `-green`.
3. **Migrar** DB con nueva app **inactiva**: `npm run db:migrate`.
4. **Healthcheck** `/metrics` y `/api/v1/health` del verde.
5. **Cambiar tráfico** (reverse proxy/Nginx): apuntar al verde.
6. **Monitorear** 10–15 min.
7. **Apagar** azul.

### Rollback
- Mantener azul en caliente; si hay problemas, re-apuntar tráfico al azul.
- Las migraciones de v35 son **aditivas**; no bloquean el azul.
