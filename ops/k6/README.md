
# k6 — pruebas de carga

## Requisitos
- Docker o k6 instalado localmente.
- Un **token JWT** válido para pasar en `-e TOKEN=...` (o habilita endpoints de prueba).

## Escenarios
### 1) Login → Crear Evento → Notificar (Enviar a todos)
```bash
k6 run -e BASE_URL=http://localhost:3000 \
       -e TOKEN=$TOKEN \
       -e VUS=20 -e DURATION=5m \
       ops/k6/login_create_notify.js
```

### 2) Registro masivo de estudiantes a un evento
```bash
k6 run -e BASE_URL=http://localhost:3000 \
       -e TOKEN=$TOKEN -e EVENT_ID=<uuid> \
       -e VUS=100 -e DURATION=10m \
       ops/k6/mass_registrations.js
```
