import os
import random
import sys
from pathlib import Path
import django

BASE_DIR = Path(__file__).resolve().parent.parent
sys.path.append(str(BASE_DIR))
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'city_e.settings')
django.setup()

from core_electoral.models import (
    Municipio,
    Promovido,
    VotacionSeccionalAyuntamiento,
)

NOMBRES = [
    'Alejandro', 'María Fernanda', 'Carlos', 'Sofía', 'Diego', 'Valentina',
    'Luis Alberto', 'Gabriela', 'Jorge', 'Andrea', 'Ricardo', 'Paola',
    'Fernando', 'Mariana', 'Eduardo', 'Daniela', 'Héctor', 'Lucía',
    'Roberto', 'Patricia', 'Miguel Ángel', 'Verónica', 'Arturo', 'Laura'
]

APELLIDOS = [
    'Hernández', 'García', 'Martínez', 'López', 'González', 'Pérez',
    'Rodríguez', 'Sánchez', 'Ramírez', 'Cruz', 'Flores', 'Gómez',
    'Morales', 'Vázquez', 'Jiménez', 'Reyes', 'Díaz', 'Torres',
    'Gutiérrez', 'Ruiz', 'Mendoza', 'Aguilar', 'Ortiz', 'Castillo'
]

MEDIOS = ['WhatsApp', 'Brigada en campo', 'Llamada telefónica', 'Redes sociales', 'Reunión vecinal']
ESTATUS = ['Sí', 'Sí', 'Sí', 'Pendiente']
RESPONSABLES = ['Coordinación Zona Norte', 'Brigada Territorial A', 'Enlace Seccional', 'Coordinación Municipal']
CALLES = [
    'Av. Adolfo López Mateos', 'Blvd. Manuel Ávila Camacho', 'Av. Juárez',
    'Calle Hidalgo', 'Av. Universidad', 'Calle Morelos'
]


def _slug_correo(nombre_completo):
    mapa = str.maketrans('áéíóúñÁÉÍÓÚÑ', 'aeiounAEIOUN')
    limpio = nombre_completo.translate(mapa).lower().replace(' ', '.')
    return ''.join(ch for ch in limpio if ch.isalnum() or ch == '.')


def run(cantidad_por_municipio=45):
    campos_modelo = {f.name: f for f in Promovido._meta.fields}
    municipios_con_sec = Municipio.objects.filter(tiene_secciones_geojson=True)

    if not municipios_con_sec.exists():
        print("Aviso: No hay municipios marcados con secciones cargadas.")
        return

    creados = 0

    for mun in municipios_con_sec:
        secciones = list(
            VotacionSeccionalAyuntamiento.objects.filter(municipio=mun)
            .values_list('seccion', flat=True)
        )
        if not secciones:
            continue

        muestra_secciones = random.sample(secciones, min(18, len(secciones)))

        for _ in range(cantidad_por_municipio):
            sec = random.choice(muestra_secciones)
            nombre = f"{random.choice(NOMBRES)} {random.choice(APELLIDOS)} {random.choice(APELLIDOS)}"
            telefono = f"55{random.randint(10000000, 99999999)}"
            correo_base = _slug_correo(nombre)[:24] or 'promovido'

            datos = {}

            if 'nombre_completo' in campos_modelo:
                datos['nombre_completo'] = nombre
            if 'telefono_movil' in campos_modelo:
                datos['telefono_movil'] = telefono
            if 'correo_electronico' in campos_modelo:
                datos['correo_electronico'] = f"{correo_base}@correo.mx"
            if 'red_social' in campos_modelo:
                datos['red_social'] = f"@{correo_base.split('.')[0]}{random.randint(10, 99)}"
            if 'municipio' in campos_modelo:
                datos['municipio'] = mun if campos_modelo['municipio'].is_relation else mun.nombre
            if 'seccion_electoral' in campos_modelo:
                datos['seccion_electoral'] = str(sec)
            elif 'seccion' in campos_modelo:
                datos['seccion'] = sec
            if 'distrito_zona' in campos_modelo:
                datos['distrito_zona'] = f"Zona {random.choice(['Norte', 'Centro', 'Sur', 'Poniente'])}"
            if 'confirma_apoyo' in campos_modelo:
                datos['confirma_apoyo'] = random.choice(ESTATUS)
            if 'medio_contacto' in campos_modelo:
                datos['medio_contacto'] = random.choice(MEDIOS)
            if 'responsable_captura' in campos_modelo:
                datos['responsable_captura'] = random.choice(RESPONSABLES)
            if 'direccion_completa' in campos_modelo:
                datos['direccion_completa'] = f"{random.choice(CALLES)} #{random.randint(10, 480)}, {mun.nombre}"

            Promovido.objects.create(**datos)
            creados += 1

        print(f"Cargados {cantidad_por_municipio} promovidos en {len(muestra_secciones)} secciones de {mun.nombre}.")

    print(f"Total de promovidos generados: {creados}")


if __name__ == '__main__':
    run()
