import os
import sys
import json
from pathlib import Path
import django

BASE_DIR = Path(__file__).resolve().parent.parent
sys.path.append(str(BASE_DIR))
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'city_e.settings')
django.setup()

from core_electoral.models import Municipio

GEOJSON_ESTATAL = BASE_DIR / 'static' / 'data' / 'edomex_municipios.geojson'
MUNICIPIOS_CON_SECCIONES = {13, 57}  # 13 = Atizapán de Zaragoza, 57 = Naucalpan de Juárez


def run():
    if not GEOJSON_ESTATAL.exists():
        print(f"ERROR: No se encontró el archivo {GEOJSON_ESTATAL}")
        return

    with open(GEOJSON_ESTATAL, 'r', encoding='utf-8') as f:
        geojson_data = json.load(f)

    features = geojson_data.get('features', [])
    creados = 0
    actualizados = 0

    for feat in features:
        props = feat.get('properties') or {}
        cve_raw = props.get('CVE_MUN') or props.get('cve_mun') or props.get('MUNICIPIO') or props.get('municipio')
        nombre_raw = props.get('NOMGEO') or props.get('nomgeo') or props.get('NOMBRE') or props.get('nombre')

        if cve_raw is None:
            continue

        try:
            cve_int = int(str(cve_raw).strip())
        except ValueError:
            continue

        nombre_limpio = str(nombre_raw).strip() if nombre_raw else f"Municipio {cve_int}"
        tiene_sec = cve_int in MUNICIPIOS_CON_SECCIONES

        _, created = Municipio.objects.update_or_create(
            cve_mun=cve_int,
            defaults={
                'nombre': nombre_limpio,
                'tiene_secciones_geojson': tiene_sec,
            }
        )
        if created:
            creados += 1
        else:
            actualizados += 1

    total_bd = Municipio.objects.count()
    print(f"Proceso finalizado -> Municipios creados: {creados} | Actualizados: {actualizados} | Total en BD: {total_bd}")


if __name__ == '__main__':
    run()
