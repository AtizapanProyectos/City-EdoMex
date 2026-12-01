import os
import re
import sys
import unicodedata
from decimal import Decimal
from pathlib import Path
import pandas as pd
import django

BASE_DIR = Path(__file__).resolve().parent.parent
sys.path.append(str(BASE_DIR))
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'city_e.settings')
django.setup()

from core_electoral.models import (
    Municipio,
    VotacionMunicipalAyuntamiento,
    VotacionMunicipalDiputacion,
    VotacionSeccionalAyuntamiento,
    VotacionSeccionalDiputacion,
)

EXCEL_DIR = BASE_DIR / 'datos_excel'
PARTIDOS = ['pan', 'pri', 'prd', 'pvem', 'pt', 'mc', 'morena', 'naem']


def normalizar_nombre(texto):
    if not texto:
        return ''
    s = unicodedata.normalize('NFD', str(texto).strip().upper())
    s = ''.join(ch for ch in s if unicodedata.category(ch) != 'Mn')
    s = re.sub(r'[^A-Z0-9\s]', ' ', s)
    s = re.sub(r'\s+', ' ', s).strip()
    return s


def construir_indice_municipios():
    indice = {}
    for mun in Municipio.objects.all():
        clave = normalizar_nombre(mun.nombre)
        if clave:
            indice[clave] = mun
    return indice


def buscar_municipio_exacto(indice, nombre_excel, cve_fallback=None):
    norm = normalizar_nombre(nombre_excel)
    if norm in indice:
        return indice[norm]

    alias_manuales = {
        'ACAMBAY': 'ACAMBAY DE RUIZ CASTANEDA',
        'ACAMBAY DE RUIZ CASTANEDA': 'ACAMBAY DE RUIZ CASTANEDA',
        'NAUCALPAN DE JUAREZ': 'NAUCALPAN DE JUAREZ',
        'ATIZAPAN DE ZARAGOZA': 'ATIZAPAN DE ZARAGOZA',
        'ATIZAPAN': 'SANTA CRUZ ATIZAPAN',
        'TLALNEPANTLA DE BAZ': 'TLALNEPANTLA DE BAZ',
        'ECATEPEC DE MORELOS': 'ECATEPEC DE MORELOS',
        'VALLE DE CHALCO SOLIDARIDAD': 'VALLE DE CHALCO SOLIDARIDAD',
        'SOYANIQUILPAN DE JUAREZ': 'SOYANIQUILPAN DE JUAREZ',
        'VILLA DE ALLENDE': 'VILLA DE ALLENDE',
        'SAN MATEO ATENCO': 'SAN MATEO ATENCO',
    }
    if norm in alias_manuales:
        alias_norm = normalizar_nombre(alias_manuales[norm])
        if alias_norm in indice:
            return indice[alias_norm]

    if norm:
        for k, mun in indice.items():
            if k == norm:
                return mun

    if cve_fallback:
        return Municipio.objects.filter(cve_mun=cve_fallback).first()
    return None


def to_int(val):
    try:
        if pd.isna(val):
            return 0
        return int(float(str(val).strip().replace(',', '')))
    except Exception:
        return 0


def calcular_ganador_y_part(votos_dict, votos_validos, lista_nominal):
    ganador = max(votos_dict, key=votos_dict.get).upper() if sum(votos_dict.values()) > 0 else 'N/A'
    part = round((votos_validos / lista_nominal) * 100, 2) if lista_nominal > 0 else 0.0
    return ganador, Decimal(str(part))


def guardar_espejo_gubernatura_municipal(mun, payload):
    VotacionMunicipalAyuntamiento.objects.update_or_create(municipio=mun, defaults=payload)
    VotacionMunicipalDiputacion.objects.update_or_create(municipio=mun, defaults=payload)


def guardar_espejo_gubernatura_seccional(mun, sec, payload):
    VotacionSeccionalAyuntamiento.objects.update_or_create(
        municipio=mun, seccion=sec, defaults=payload
    )
    VotacionSeccionalDiputacion.objects.update_or_create(
        municipio=mun, seccion=sec, defaults=payload
    )


def cargar_gubernatura_municipal_base(indice):
    candidatos = [
        EXCEL_DIR / 'edomex-gubernatura-municipal.xlsx',
        EXCEL_DIR / 'RESULTADOS DEFINITIVOS GUBERNATURA 2023 POR MUNICIPIO.xlsx',
    ]
    ruta = next((p for p in candidatos if p.exists()), None)
    if not ruta:
        print("Aviso: No se encontró archivo municipal de gubernatura en datos_excel/.")
        return False

    xls = pd.ExcelFile(ruta)
    hoja = '2023_SEE_GOB_MEX_MUN' if '2023_SEE_GOB_MEX_MUN' in xls.sheet_names else xls.sheet_names[0]
    df = pd.read_excel(ruta, sheet_name=hoja, header=0)
    if 'ID_MUNICIPIO' not in df.columns:
        df = pd.read_excel(ruta, sheet_name=hoja, header=5)

    df = df[df['ID_MUNICIPIO'].notna()]
    cargados = 0

    for _, row in df.iterrows():
        cve_ieem = to_int(row.get('ID_MUNICIPIO'))
        if cve_ieem <= 0:
            continue

        nombre = str(row.get('MUNICIPIO') or '').strip()
        mun = buscar_municipio_exacto(indice, nombre, cve_fallback=cve_ieem)
        if not mun:
            continue

        casillas = to_int(row.get('CASILLAS'))
        ln = to_int(row.get('LISTA_NOMINAL'))
        vv = to_int(row.get('NUM_VOTOS_VALIDOS'))
        coalicion_sig = to_int(row.get('PVEM_PT_MORENA'))

        votos = {
            'pan': to_int(row.get('PAN')),
            'pri': to_int(row.get('PRI')),
            'prd': to_int(row.get('PRD')),
            'pvem': 0,
            'pt': 0,
            'mc': 0,
            'morena': coalicion_sig,
            'naem': to_int(row.get('NAEM')),
        }
        if vv == 0:
            vv = sum(votos.values())

        ganador, part = calcular_ganador_y_part(votos, vv, ln)
        payload = {
            'casillas': casillas,
            'lista_nominal': ln,
            'num_votos_validos': vv,
            'participacion': part,
            'partido_ganador': ganador,
            **votos,
        }
        guardar_espejo_gubernatura_municipal(mun, payload)
        cargados += 1

    print(f"Base municipal Gubernatura 2023 cargada: {cargados} municipios.")
    return True


def cargar_gubernatura_secciones_y_consolidar(indice):
    candidatos = [
        EXCEL_DIR / 'RESULTADOS-DEFINITIVOS-GUBERNATURA-2023-POR-SECCION_2023_SEE_GOB_MEX_SEC_.xlsx',
        EXCEL_DIR / 'RESULTADOS DEFINITIVOS GUBERNATURA 2023 POR SECCION.xlsx',
    ]
    ruta = next((p for p in candidatos if p.exists()), None)
    if not ruta:
        print("Aviso: No se encontró archivo seccional de gubernatura en datos_excel/.")
        return

    xls = pd.ExcelFile(ruta)
    hoja = 'Worksheet' if 'Worksheet' in xls.sheet_names else xls.sheet_names[0]
    df = pd.read_excel(ruta, sheet_name=hoja, header=5)

    # Ignorar columnas O:Y, AA, AB y AC; conservar solo campos requeridos de Gubernatura
    columnas_utiles = [
        'ID_MUNICIPIO', 'MUNICIPIO', 'SECCION', 'CASILLAS',
        'PAN', 'PRI', 'PRD', 'PVEM_PT_MORENA', 'NAEM',
        'NUM_VOTOS_VALIDOS', 'LISTA_NOMINAL'
    ]
    cols_presentes = [c for c in columnas_utiles if c in df.columns]
    df = df[cols_presentes]

    df = df[df['ID_MUNICIPIO'].notna() & (df['SECCION'].notna())]
    municipios_tocados = {}
    secciones_cargadas = 0

    for _, row in df.iterrows():
        cve_ieem = to_int(row.get('ID_MUNICIPIO'))
        sec = to_int(row.get('SECCION'))
        if cve_ieem <= 0 or sec <= 0:
            continue

        nombre_mun = str(row.get('MUNICIPIO') or '').strip()
        mun = buscar_municipio_exacto(indice, nombre_mun)
        if not mun:
            continue

        if not mun.tiene_secciones_geojson:
            mun.tiene_secciones_geojson = True
            mun.save()

        municipios_tocados[mun.cve_mun] = mun

        casillas = to_int(row.get('CASILLAS'))
        ln = to_int(row.get('LISTA_NOMINAL'))
        vv = to_int(row.get('NUM_VOTOS_VALIDOS'))
        coalicion_sig = to_int(row.get('PVEM_PT_MORENA'))

        votos = {
            'pan': to_int(row.get('PAN')),
            'pri': to_int(row.get('PRI')),
            'prd': to_int(row.get('PRD')),
            'pvem': 0,
            'pt': 0,
            'mc': 0,
            'morena': coalicion_sig,
            'naem': to_int(row.get('NAEM')),
        }
        if vv == 0:
            vv = sum(votos.values())

        ganador, part = calcular_ganador_y_part(votos, vv, ln)
        payload_sec = {
            'casillas': casillas,
            'lista_nominal': ln,
            'num_votos_validos': vv,
            'participacion': part,
            'partido_ganador': ganador,
            **votos,
        }
        guardar_espejo_gubernatura_seccional(mun, sec, payload_sec)
        secciones_cargadas += 1

    print(f"Secciones Gubernatura 2023 cargadas: {secciones_cargadas} secciones en {len(municipios_tocados)} municipios.")

    # Consolidar cada municipio a partir de sus secciones de Gubernatura
    for mun in municipios_tocados.values():
        regs = VotacionSeccionalAyuntamiento.objects.filter(municipio=mun)
        if not regs.exists():
            continue

        tot_cas = sum(r.casillas for r in regs)
        tot_ln = sum(r.lista_nominal for r in regs)
        tot_vv = sum(r.num_votos_validos for r in regs)
        tot_votos = {p: sum(getattr(r, p, 0) for r in regs) for p in PARTIDOS}
        ganador_mun, part_mun = calcular_ganador_y_part(tot_votos, tot_vv, tot_ln)

        payload_mun = {
            'casillas': tot_cas,
            'lista_nominal': tot_ln,
            'num_votos_validos': tot_vv,
            'participacion': part_mun,
            'partido_ganador': ganador_mun,
            **tot_votos,
        }
        guardar_espejo_gubernatura_municipal(mun, payload_mun)

    print("Consolidación municipal desde secciones de Gubernatura 2023 completada.")


def run():
    if not EXCEL_DIR.exists():
        print(f"ERROR: No existe la carpeta {EXCEL_DIR}")
        return

    VotacionSeccionalAyuntamiento.objects.all().delete()
    VotacionSeccionalDiputacion.objects.all().delete()
    VotacionMunicipalAyuntamiento.objects.all().delete()
    VotacionMunicipalDiputacion.objects.all().delete()
    Municipio.objects.all().update(tiene_secciones_geojson=False)

    indice = construir_indice_municipios()
    print(f"Catálogo municipal activo: {len(indice)} municipios.")

    cargar_gubernatura_municipal_base(indice)
    cargar_gubernatura_secciones_y_consolidar(indice)

    print("Importación exclusiva de Gubernatura 2023 finalizada.")


if __name__ == '__main__':
    run()
