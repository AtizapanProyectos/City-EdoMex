# City EdoMex en Railway

Este repositorio se construye con Railpack y Python 3.12.10. No usa Docker. El `Procfile` inicializa SQLite solo cuando no existe, ejecuta las migraciones y collectstatic, y arranca `city_e.wsgi` con Gunicorn en `$PORT`. No se importan Excel al arrancar.

1. Crear un servicio desde `AtizapanProyectos/City-EdoMex`, rama `main`.
2. Añadir un volumen persistente montado en `/data` y definir `DATA_DIR=/data`.
3. Añadir las variables de `.env.example`. Generar una `SECRET_KEY` exclusiva con `python -c "import secrets; print(secrets.token_urlsafe(64))"`. Configurar `APP_LOGIN_USERNAME` y `APP_LOGIN_PASSWORD`; para conservar el acceso anterior usar `admin` y `123`, o definir una contraseña propia. El acceso del mapa usa estas variables y es independiente del administrador Django guardado en SQLite.
4. Generar el dominio público. `RAILWAY_PUBLIC_DOMAIN` configura automáticamente ALLOWED_HOSTS y CSRF_TRUSTED_ORIGINS. Para dominios propios, `ALLOWED_HOSTS=ejemplo.com` y `CSRF_TRUSTED_ORIGINS=https://ejemplo.com`; separar varios valores con comas, sin comodines ni barra final. Mantener `DEBUG=False`.
5. Dejar el arranque en el Procfile; no configurar un comando que omita la preparación del volumen. Usar una sola réplica para este SQLite.

## Datos y copias

`db.sqlite3` contiene los 125 municipios, resultados municipales y seccionales, el administrador existente y el padrón sintético generado por `scripts_carga/cargar_promovidos_aleatorios.py`. Se incluye como semilla, igual que en los proyectos anteriores. En el primer arranque se obtiene una copia consistente mediante SQLite backup; en los siguientes se conserva `/data/db.sqlite3` sin reemplazarla. No se ejecuta el generador de promovidos ni los importadores automáticamente.

La escucha social se guarda en las sesiones de Django, dentro de la misma SQLite. Se recupera al regresar con la misma cookie de sesión mientras siga vigente. Mantener la misma SECRET_KEY entre despliegues; cambiarla invalida sesiones. Los archivos subidos al procesamiento Excel se leen en memoria; los archivos guardados mediante el almacenamiento Django usarán `/data/media`. Los estáticos siguen dentro del despliegue.

Para transferir una base local más reciente antes del primer arranque:

```text
python scripts/backup_data.py backups/primer-despliegue
```

Pausar escrituras, copiar mediante un canal privado `backups/primer-despliegue/db.sqlite3` a `/data/db.sqlite3` y, si existe, `media/` a `/data/media/` antes de iniciar el servicio. No subir respaldos ni datos posteriores de usuarios a GitHub. El script de arranque respeta una base ya existente en el volumen. Si ya arrancó el servicio, detenerlo antes de sustituir el archivo. Conservar una copia anterior para restauración.

## Comprobación

Verificar logs de migraciones y collectstatic, login, mapa estatal y municipio/sección, gráficas, padrón, encuestas e importaciones. Recargar tras un reinicio: registros y escucha social deben permanecer usando el mismo volumen y cookie. Las peticiones POST requieren token CSRF y las API requieren iniciar sesión. Las dependencias se instalan desde requirements.txt; el entorno `venv` copiado de macOS no se publica ni se utiliza.
