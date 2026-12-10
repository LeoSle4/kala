# Demo de Kala

30 empleados que ya respondieron las cuatro encuestas (Pulso, WHO-5, PHQ-8 y GAD-7) y uno sin responder, para
contestar en vivo. Todos los datos son ficticios.

**Usa una base de datos aparte.** La demo envía todas las preguntas en cada encuesta, algo que en producción no se hace
porque gasta mucho presupuesto de privacidad.

1. Arranca el backend con las variables de [`backend/README.md`](../../backend/README.md) y además:

   ```bash
   export SPRING_FLYWAY_LOCATIONS=classpath:db/migration,classpath:db/demo
   ```

2. Siembra, con las mismas credenciales de administrador que usa el backend:

   ```bash
   KALA_API_URL=http://localhost:8090 KALA_ADMIN_EMAIL=... KALA_ADMIN_PASSWORD=... python3 scripts/demo/seed.py
   ```

3. Las claves quedan en `~/kala-demo-credenciales-<dominio>.txt`. La cuenta `demo@<dominio>` es la que responde en vivo.

El script siembra una sola vez por empresa. Para otra, cambia `KALA_DEMO_RUC`, `KALA_DEMO_EMPRESA` y `KALA_DEMO_DOMINIO`.
