
# Pruebas de carga (Performance)

Este directorio contiene ejemplos con **autocannon** y **k6** para medir p95.

## Autocannon
Requiere token JWT (`$TOKEN`). Ejemplo:
```bash
npx autocannon -d 30 -c 100 -H "authorization=Bearer $TOKEN" http://localhost:3000/events
```

## k6 (lista completa)
```bash
docker run --rm -i --network host grafana/k6 run - < docs/load/k6/events_get.js
```

## k6 (endpoint paginado)
```bash
docker run --rm -i --network host   -e TOKEN=$TOKEN -e PAGE_SIZE=50   grafana/k6 run - < docs/load/k6/events_get_paginated.js
```
