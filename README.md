# City EdoMex

Plataforma Django de análisis electoral del Estado de México: mapa estatal, municipios y secciones, resultados, proyecciones, encuestas, promovidos y escucha social de siete candidatos.

Preparada para Railway mediante Railpack y `Procfile`, sin Docker. Consultar [DEPLOY_RAILWAY.md](DEPLOY_RAILWAY.md) y configurar las variables de [.env.example](.env.example) en el servicio.

La base SQLite incluida se utiliza como semilla del volumen `/data` en el primer arranque. Los arranques posteriores conservan el volumen. El diseño y los datos electorales existentes se mantienen; los Excel no se importan automáticamente.

Para desarrollo local, instalar `requirements.txt` en un entorno nuevo y definir `DEBUG=True`; esto habilita únicamente para desarrollo las credenciales anteriores del mapa (`admin` / `123`). En producción, `SECRET_KEY`, `APP_LOGIN_USERNAME` y `APP_LOGIN_PASSWORD` son obligatorias. El entorno virtual copiado desde macOS no se utiliza.

Validación: `python manage.py check`, `python manage.py test core_electoral`, `python manage.py collectstatic --noinput` y `python -m unittest discover -s scripts -p test_prepare_data.py`. Usar otro `DATA_DIR` para las comprobaciones que escriban datos.
