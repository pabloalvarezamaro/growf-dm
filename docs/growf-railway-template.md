# Plantilla de Railway de Growf DM (para Growf Studio)

Una sola plantilla de Railway levanta todo: panel web, repartidor (worker), programador (cron), PostgreSQL y Redis.
Instagram se conecta con Zernio (gratis hasta 2 cuentas), así que no hace falta crear app de Meta.
Los emails de acceso salen de `onboarding@resend.dev`, que solo entrega al email de la cuenta de Resend del propio cliente: no hace falta dominio ni DNS.

## Servicios de la plantilla

| Servicio | Origen | Config file path | Dominio público |
| --- | --- | --- | --- |
| web | este repositorio, rama `growf` | `railway/web.json` | Sí (generar) |
| worker | este repositorio, rama `growf` | `railway/worker.json` | No |
| cron | este repositorio, rama `growf` | `railway/cron.json` | No |
| Postgres | plantilla oficial de Railway | — | No |
| Redis | plantilla oficial de Railway | — | No |

## Variables

En **web** (las de worker y cron se copian con referencias `${{web.X}}`):

| Variable | Valor en la plantilla | Lo rellena el cliente |
| --- | --- | --- |
| `NEXTAUTH_URL` | `https://${{RAILWAY_PUBLIC_DOMAIN}}` | No |
| `NEXTAUTH_SECRET` | `${{secret(44)}}` | No |
| `CRON_SECRET` | `${{secret(32)}}` | No |
| `ENCRYPTION_KEY` | `${{secret(64, "abcdef0123456789")}}` | No |
| `DATABASE_URL` | `${{Postgres.DATABASE_URL}}` | No |
| `REDIS_URL` | `${{Redis.REDIS_URL}}?family=0` | No |
| `EMAIL_FROM` | `Growf DM <onboarding@resend.dev>` | No |
| `RESEND_API_KEY` | (vacío, obligatorio) | Sí: su clave de Resend |
| `ALLOWED_EMAILS` | (vacío, obligatorio) | Sí: el email con el que se dio de alta en Resend |

En **worker**: `DATABASE_URL`, `REDIS_URL`, `ENCRYPTION_KEY`, `NEXTAUTH_URL`, `NEXTAUTH_SECRET` = `${{web.<MISMA>}}`.
En **cron**: `CRON_SECRET=${{web.CRON_SECRET}}`, `CRON_BASE_URL=https://${{web.RAILWAY_PUBLIC_DOMAIN}}`.

## Cambios de Growf sobre OpenReply que usa Growf Studio

- `POST /api/v1/campaigns`: crea una campaña con una clave de servicio con permiso `campaigns:write` (mismo formato que el formulario del panel).
- `PATCH /api/v1/campaigns`: `{ id, isActive }` para activar o pausar.
- Las claves nuevas de "API y MCP" se crean con `campaigns:read` y `campaigns:write`.

## Coste orientativo para el cliente

- Railway Hobby: 5 $/mes con 5 $ de consumo incluidos; con web, worker, cron, Postgres y Redis pequeños suele quedarse cerca de eso (puede subir algo con mucho uso).
- Zernio: gratis hasta 2 cuentas; 10.000 mensajes privados al mes gratis.
- Resend: gratis (100 emails al día).
