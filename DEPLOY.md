# Despliegue

| Parte | Dónde | Cuándo se despliega |
|---|---|---|
| `backend/` | Render (`render.yaml`) | en cada cambio de `main` que pasa el CI |
| `web/` | Vercel (`web/vercel.json`) | en cada cambio de `main`; cada PR tiene vista previa |
| Base de datos | Neon | Flyway aplica las migraciones al arrancar el backend |
| `mobile/` | No se despliega: se prueba con Expo Go | |

## Primera vez

1. **Neon:** crea una base (o una rama) y copia host, usuario y clave.
2. **Render:** *New > Blueprint*, elige este repositorio y completa las variables que pide:
   - `KALA_DB_URL`: `jdbc:postgresql://<host>/<base>?sslmode=require`
   - `KALA_DB_USER`, `KALA_DB_PASSWORD`
   - `KALA_ADMIN_EMAIL`, `KALA_ADMIN_PASSWORD` (8 caracteres o más)
3. Comprueba la dirección que te dio Render. Si no es `https://kala-api-rsh0.onrender.com`, cámbiala en `web/vercel.json`
   antes de pasar a Vercel: una dirección que no es la tuya recibiría las credenciales de quien inicie sesión.
4. **Vercel:** *Add New > Project*, elige este repositorio y pon **Root Directory** = `web`. No hacen falta variables.
5. **App móvil:** en `mobile/.env`, `EXPO_PUBLIC_API_URL=https://kala-api-rsh0.onrender.com`.

## Desplegar la demo

Solo en una base con datos ficticios: agrega en Render la variable
`SPRING_FLYWAY_LOCATIONS=classpath:db/migration,classpath:db/demo`, vuelve a desplegar y siembra desde tu computadora
con `KALA_API_URL` apuntando a Render (ver [`scripts/demo/README.md`](scripts/demo/README.md)).

## A tener en cuenta

- En el plan gratuito Render apaga el servicio si nadie lo usa; la primera petición tarda cerca de un minuto. Antes de
  una demostración, abre `/api/publico/estado`.
- El límite de intentos de inicio de sesión vive en memoria: se reinicia con cada arranque y sirve para una sola
  instancia. Con claves de 8 caracteres, resuélvelo antes de usar datos reales.
