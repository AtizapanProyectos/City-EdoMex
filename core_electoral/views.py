import json
from functools import wraps
from decimal import Decimal
import pandas as pd
from django.http import JsonResponse
from django.shortcuts import redirect, render
from django.views.decorators.csrf import ensure_csrf_cookie
from django.conf import settings
from django.utils.crypto import constant_time_compare
from django.views.decorators.http import require_GET, require_POST

from .models import (
    Encuesta,
    Municipio,
    Promovido,
    VotacionMunicipalAyuntamiento,
    VotacionSeccionalAyuntamiento,
)

PARTIDOS = ['pan', 'pri', 'prd', 'pvem', 'pt', 'mc', 'morena', 'naem']
ALIADOS_VA_POR_EDOMEX = ['pan', 'pri', 'prd', 'naem']
FACTOR_REDUCCION_GLOBAL = 0.90


def _esta_autenticado(request):
    return bool(request.session.get('autenticado'))


def session_required(view):
    @wraps(view)
    def protected(request, *args, **kwargs):
        if not _esta_autenticado(request):
            return JsonResponse({'error': 'Inicia sesión para continuar.'}, status=401)
        return view(request, *args, **kwargs)
    return protected


def login_view(request):
    if _esta_autenticado(request):
        return redirect('dashboard')

    error = None
    if request.method == 'POST':
        usuario = (request.POST.get('usuario') or request.POST.get('username') or '').strip()
        password = (request.POST.get('password') or '').strip()

        if (constant_time_compare(usuario, settings.APP_LOGIN_USERNAME)
                and constant_time_compare(password, settings.APP_LOGIN_PASSWORD)):
            request.session.cycle_key()
            request.session['autenticado'] = True
            request.session['usuario'] = 'administrador'
            return redirect('dashboard')
        error = 'Credenciales incorrectas. Verifica tu usuario y contraseña.'

    return render(request, 'core_electoral/login.html', {'error': error})


def logout_view(request):
    request.session.flush()
    return redirect('login')


@ensure_csrf_cookie
def dashboard_view(request):
    if not _esta_autenticado(request):
        return redirect('login')

    return render(request, 'core_electoral/dashboard.html', {
        'usuario_actual': request.session.get('usuario', 'administrador'),
    })


def _to_int(val):
    try:
        if val is None or pd.isna(val):
            return 0
        return int(float(str(val).strip().replace(',', '')))
    except Exception:
        return 0


def _to_float(val):
    try:
        if val is None or pd.isna(val):
            return 0.0
        return float(str(val).strip().replace(',', '').replace('%', ''))
    except Exception:
        return 0.0


def _ganador_de_votos(votos_dict):
    if not votos_dict or sum(votos_dict.values()) <= 0:
        return 'N/A'
    return max(votos_dict, key=votos_dict.get).upper()


def _promedio_encuestas_qs(qs):
    if not qs.exists():
        return None
    n = qs.count()
    prom = {}
    for campo in PARTIDOS + ['indecisos']:
        total = sum(float(getattr(e, campo, 0) or 0) for e in qs)
        prom[campo] = round(total / n, 2)
    return prom


def _calcular_resumen_coaliciones(votos_dict, vv_total):
    """
    Agrupa los votos de Gubernatura 2023 en los dos bloques reales de competencia:
    1) PVEM-PT-MORENA (Candidatura Común unificada)
    2) VA POR EL EDOMÉX (PAN + PRI + PRD + NAEM + combinaciones de boleta si existen)
    Devuelve además el partido líder dentro de la coalición ganadora para colorear el mapa.
    """
    v_morena = int(votos_dict.get('morena', 0) or 0) + int(votos_dict.get('pvem', 0) or 0) + int(votos_dict.get('pt', 0) or 0)
    v_mc = int(votos_dict.get('mc', 0) or 0)

    desglose_va = {p: int(votos_dict.get(p, 0) or 0) for p in ALIADOS_VA_POR_EDOMEX}
    suma_ind_va = sum(desglose_va.values())

    # Si vv_total incluye combinaciones de coalición en boleta (pan_pri, etc.), se incorporan al bloque opositor
    remanente_coalicion = max(0, int(vv_total or 0) - (v_morena + suma_ind_va + v_mc))
    v_va_edomex = suma_ind_va + remanente_coalicion

    lider_va = max(desglose_va, key=desglose_va.get).upper() if suma_ind_va > 0 else 'PRI'

    bloques = {
        'PVEM-PT-MORENA': v_morena,
        'VA POR EL EDOMÉX': v_va_edomex,
    }
    if v_mc > 0:
        bloques['MC'] = v_mc

    total_bloques = sum(bloques.values())
    if total_bloques <= 0:
        return {
            'bloques': {'PVEM-PT-MORENA': 0, 'VA POR EL EDOMÉX': 0},
            'ganador_bloque': 'N/A',
            'partido_color': 'N/A',
            'porcentaje_ganador': 0.0,
            'votos_combinados_va': 0,
            'lider_va_edomex': lider_va,
            'desglose_va_edomex': {k.upper(): v for k, v in desglose_va.items()},
        }

    ganador_bloque = max(bloques, key=bloques.get)
    votos_ganador = bloques[ganador_bloque]
    pct_ganador = round((votos_ganador / total_bloques) * 100, 2)

    if ganador_bloque == 'PVEM-PT-MORENA':
        partido_color = 'MORENA'
    elif ganador_bloque == 'VA POR EL EDOMÉX':
        partido_color = lider_va
    else:
        partido_color = ganador_bloque

    return {
        'bloques': bloques,
        'ganador_bloque': ganador_bloque,
        'partido_color': partido_color,
        'porcentaje_ganador': pct_ganador,
        'votos_combinados_va': remanente_coalicion,
        'lider_va_edomex': lider_va,
        'desglose_va_edomex': {k.upper(): v for k, v in desglose_va.items()},
    }


def _construir_bloque_gubernatura(datos_hist, enc_prom=None, factor_escucha=0.6, promovidos_confirmados=0):
    votos = {p: int(datos_hist.get(p, 0) or 0) for p in PARTIDOS}
    casillas = int(datos_hist.get('casillas', 0) or 0)
    ln = int(datos_hist.get('lista_nominal', 0) or 0)
    vv = int(datos_hist.get('num_votos_validos', 0) or 0)
    if vv == 0:
        vv = sum(votos.values())

    part = float(datos_hist.get('participacion', 0) or 0)
    if part == 0 and ln > 0:
        part = round((vv / ln) * 100, 2)

    ganador = datos_hist.get('partido_ganador') or _ganador_de_votos(votos)
    if ganador == 'N/A' and sum(votos.values()) > 0:
        ganador = _ganador_de_votos(votos)

    total_votos_base = sum(votos.values())
    pct_ganador = round((votos.get(ganador.lower(), 0) / total_votos_base) * 100, 2) if total_votos_base > 0 else 0.0

    # Regla de proyección: reducción global del 10% por participación conservadora
    vv_proy = max(0, int(round(vv * FACTOR_REDUCCION_GLOBAL))) if vv > 0 else 0
    part_proy = round((vv_proy / ln) * 100, 2) if ln > 0 else round(part * FACTOR_REDUCCION_GLOBAL, 2)

    proy_votos = {}
    factor_limpio = max(0.2, min(1.0, float(factor_escucha or 0.6)))
    delta_escucha = (factor_limpio - 0.5) * 0.08

    if enc_prom and vv_proy > 0:
        total_pct_partidos = sum(float(enc_prom.get(p, 0) or 0) for p in PARTIDOS)
        indecisos_pct = max(0.0, float(enc_prom.get('indecisos', 0) or 0))
        base_reparto = total_pct_partidos if total_pct_partidos > 0 else 100.0

        for p in PARTIDOS:
            pct_enc = float(enc_prom.get(p, 0) or 0)
            peso_rel = (pct_enc / base_reparto) if base_reparto > 0 else 0.0
            ajuste_partido = 1.0 + delta_escucha if p == ganador.lower() else 1.0 - (delta_escucha * 0.25)
            pct_efectivo = max(0.0, pct_enc + (peso_rel * indecisos_pct)) * ajuste_partido
            proy_votos[p] = max(0, int(round((pct_efectivo / 100.0) * vv_proy)))

        if promovidos_confirmados > 0:
            proy_votos[ganador.lower()] = proy_votos.get(ganador.lower(), 0) + int(
                round(promovidos_confirmados * FACTOR_REDUCCION_GLOBAL)
            )
    elif vv_proy > 0:
        votos_reducidos = {p: int(round(votos[p] * FACTOR_REDUCCION_GLOBAL)) for p in PARTIDOS}
        suma_reducida = sum(votos_reducidos.values())

        for p in PARTIDOS:
            base_red = votos_reducidos[p]
            proporcion = (base_red / suma_reducida) if suma_reducida > 0 else 0.0
            impulso = 1.0 + delta_escucha if p == ganador.lower() else 1.0 - (delta_escucha * 0.25)
            proy_votos[p] = max(0, int(round(proporcion * vv_proy * impulso)))

        if promovidos_confirmados > 0:
            proy_votos[ganador.lower()] = proy_votos.get(ganador.lower(), 0) + int(
                round(promovidos_confirmados * FACTOR_REDUCCION_GLOBAL)
            )
    else:
        proy_votos = {p: 0 for p in PARTIDOS}

    ganador_proy = _ganador_de_votos(proy_votos)
    total_proy = sum(proy_votos.values())
    pct_ganador_proy = round((proy_votos.get(ganador_proy.lower(), 0) / total_proy) * 100, 2) if total_proy > 0 else 0.0
    meta_ganar = int(vv_proy * 0.5) + 1 if vv_proy > 0 else 0

    coal_hist = _calcular_resumen_coaliciones(votos, vv)
    coal_proy = _calcular_resumen_coaliciones(proy_votos, vv_proy)

    return {
        'casillas': casillas,
        'lista_nominal': ln,
        'num_votos_validos': vv,
        'participacion': part,
        'ganador': ganador,
        'porcentaje_ganador': pct_ganador,
        **votos,
        'coaliciones': {
            **coal_hist,
            'proyeccion': coal_proy,
        },
        'proyeccion': {
            'casillas': casillas,
            'lista_nominal': ln,
            'num_votos_validos': vv_proy,
            'participacion': part_proy,
            'ganador': ganador_proy,
            'porcentaje_ganador': pct_ganador_proy,
            'meta_ganar': meta_ganar,
            **proy_votos,
        }
    }


def _datos_base_municipio(mun, reg_mun=None, regs_sec=None):
    if reg_mun:
        votos_m = {p: int(getattr(reg_mun, p, 0) or 0) for p in PARTIDOS}
        return {
            'casillas': int(reg_mun.casillas or 0),
            'lista_nominal': int(reg_mun.lista_nominal or 0),
            'num_votos_validos': int(reg_mun.num_votos_validos or 0),
            'participacion': float(reg_mun.participacion or 0),
            'partido_ganador': reg_mun.partido_ganador,
            **votos_m,
        }

    if regs_sec and regs_sec.exists():
        tot_cas = sum(int(r.casillas or 0) for r in regs_sec)
        tot_ln = sum(int(r.lista_nominal or 0) for r in regs_sec)
        tot_vv = sum(int(r.num_votos_validos or 0) for r in regs_sec)
        votos_s = {p: sum(int(getattr(r, p, 0) or 0) for r in regs_sec) for p in PARTIDOS}
        if tot_vv == 0:
            tot_vv = sum(votos_s.values())
        part_s = round((tot_vv / tot_ln) * 100, 2) if tot_ln > 0 else 0.0
        return {
            'casillas': tot_cas,
            'lista_nominal': tot_ln,
            'num_votos_validos': tot_vv,
            'participacion': part_s,
            'partido_ganador': _ganador_de_votos(votos_s),
            **votos_s,
        }

    return {
        'casillas': 0,
        'lista_nominal': 0,
        'num_votos_validos': 0,
        'participacion': 0.0,
        'partido_ganador': 'N/A',
        **{p: 0 for p in PARTIDOS}
    }


@session_required
@require_GET
def api_estado_totales(request):
    factor_escucha = _to_float(request.GET.get('factor_escucha', 0.6)) or 0.6
    enc_estatal = _promedio_encuestas_qs(Encuesta.objects.filter(municipio__isnull=True))
    promovidos_confirmados = Promovido.objects.filter(confirma_apoyo__iexact='Sí').count()

    regs_mun = VotacionMunicipalAyuntamiento.objects.select_related('municipio').all()

    tot_cas = 0
    tot_ln = 0
    tot_vv = 0
    tot_votos = {p: 0 for p in PARTIDOS}

    ganadores_hist = {}
    ganadores_proy = {}
    ganadores_coal_hist = {}
    ganadores_coal_proy = {}

    for r in regs_mun:
        if not r.municipio_id:
            continue
        cve_str = str(r.municipio.cve_mun)
        votos_m = {p: int(getattr(r, p, 0) or 0) for p in PARTIDOS}
        cas_m = int(r.casillas or 0)
        ln_m = int(r.lista_nominal or 0)
        vv_m = int(r.num_votos_validos or 0) or sum(votos_m.values())

        tot_cas += cas_m
        tot_ln += ln_m
        tot_vv += vv_m
        for p in PARTIDOS:
            tot_votos[p] += votos_m[p]

        gan_m = r.partido_ganador if (r.partido_ganador and r.partido_ganador != 'N/A') else _ganador_de_votos(votos_m)
        sum_m = sum(votos_m.values())
        pct_m = round((votos_m.get(gan_m.lower(), 0) / sum_m) * 100, 2) if sum_m > 0 else 0.0
        ganadores_hist[cve_str] = {'partido': gan_m, 'porcentaje': pct_m}

        prom_m = Promovido.objects.filter(municipio=r.municipio, confirma_apoyo__iexact='Sí').count()
        bloque_m = _construir_bloque_gubernatura({
            'casillas': cas_m,
            'lista_nominal': ln_m,
            'num_votos_validos': vv_m,
            'participacion': float(r.participacion or 0),
            'partido_ganador': gan_m,
            **votos_m,
        }, enc_prom=enc_estatal, factor_escucha=factor_escucha, promovidos_confirmados=prom_m)

        ganadores_proy[cve_str] = {
            'partido': bloque_m['proyeccion']['ganador'],
            'porcentaje': bloque_m['proyeccion']['porcentaje_ganador'],
        }

        c_hist = bloque_m['coaliciones']
        c_proy = bloque_m['coaliciones']['proyeccion']
        ganadores_coal_hist[cve_str] = {
            'partido': c_hist['partido_color'],
            'bloque': c_hist['ganador_bloque'],
            'porcentaje': c_hist['porcentaje_ganador'],
        }
        ganadores_coal_proy[cve_str] = {
            'partido': c_proy['partido_color'],
            'bloque': c_proy['ganador_bloque'],
            'porcentaje': c_proy['porcentaje_ganador'],
        }

    part_estatal = round((tot_vv / tot_ln) * 100, 2) if tot_ln > 0 else 0.0
    gan_estatal = _ganador_de_votos(tot_votos)

    bloque_gob = _construir_bloque_gubernatura({
        'casillas': tot_cas,
        'lista_nominal': tot_ln,
        'num_votos_validos': tot_vv,
        'participacion': part_estatal,
        'partido_ganador': gan_estatal,
        **tot_votos,
    }, enc_prom=enc_estatal, factor_escucha=factor_escucha, promovidos_confirmados=promovidos_confirmados)

    return JsonResponse({
        'gubernatura': bloque_gob,
        'ganadores_historicos': {
            'gubernatura': ganadores_hist,
            'coaliciones': ganadores_coal_hist,
        },
        'ganadores_proyectados': {
            'gubernatura': ganadores_proy,
            'coaliciones': ganadores_coal_proy,
        },
    })


@session_required
@require_GET
def api_detalle_municipio(request, cve_mun):
    factor_escucha = _to_float(request.GET.get('factor_escucha', 0.6)) or 0.6
    mun = Municipio.objects.filter(cve_mun=_to_int(cve_mun)).first()
    if not mun:
        return JsonResponse({'error': 'Municipio no encontrado'}, status=404)

    reg_mun = VotacionMunicipalAyuntamiento.objects.filter(municipio=mun).first()
    regs_sec = VotacionSeccionalAyuntamiento.objects.filter(municipio=mun)

    enc_mun = _promedio_encuestas_qs(Encuesta.objects.filter(municipio=mun))
    if not enc_mun:
        enc_mun = _promedio_encuestas_qs(Encuesta.objects.filter(municipio__isnull=True))

    prom_mun = Promovido.objects.filter(municipio=mun, confirma_apoyo__iexact='Sí').count()
    datos_base = _datos_base_municipio(mun, reg_mun=reg_mun, regs_sec=regs_sec)

    bloque_gob = _construir_bloque_gubernatura(
        datos_base,
        enc_prom=enc_mun,
        factor_escucha=factor_escucha,
        promovidos_confirmados=prom_mun,
    )

    secs_hist = {}
    secs_proy = {}
    secs_coal_hist = {}
    secs_coal_proy = {}

    for rs in regs_sec:
        sec_str = str(rs.seccion)
        votos_s = {p: int(getattr(rs, p, 0) or 0) for p in PARTIDOS}
        vv_s = int(rs.num_votos_validos or 0) or sum(votos_s.values())
        gan_s = rs.partido_ganador if (rs.partido_ganador and rs.partido_ganador != 'N/A') else _ganador_de_votos(votos_s)
        sum_s = sum(votos_s.values())
        pct_s = round((votos_s.get(gan_s.lower(), 0) / sum_s) * 100, 2) if sum_s > 0 else 0.0
        secs_hist[sec_str] = {'partido': gan_s, 'porcentaje': pct_s}

        prom_sec = Promovido.objects.filter(
            municipio=mun, seccion_electoral__iexact=sec_str, confirma_apoyo__iexact='Sí'
        ).count()
        bloque_s = _construir_bloque_gubernatura({
            'casillas': int(rs.casillas or 0),
            'lista_nominal': int(rs.lista_nominal or 0),
            'num_votos_validos': vv_s,
            'participacion': float(rs.participacion or 0),
            'partido_ganador': gan_s,
            **votos_s,
        }, enc_prom=enc_mun, factor_escucha=factor_escucha, promovidos_confirmados=prom_sec)

        secs_proy[sec_str] = {
            'partido': bloque_s['proyeccion']['ganador'],
            'porcentaje': bloque_s['proyeccion']['porcentaje_ganador'],
        }

        sc_hist = bloque_s['coaliciones']
        sc_proy = bloque_s['coaliciones']['proyeccion']
        secs_coal_hist[sec_str] = {
            'partido': sc_hist['partido_color'],
            'bloque': sc_hist['ganador_bloque'],
            'porcentaje': sc_hist['porcentaje_ganador'],
        }
        secs_coal_proy[sec_str] = {
            'partido': sc_proy['partido_color'],
            'bloque': sc_proy['ganador_bloque'],
            'porcentaje': sc_proy['porcentaje_ganador'],
        }

    tiene_sec = bool(mun.tiene_secciones_geojson or regs_sec.exists())

    return JsonResponse({
        'cve_mun': mun.cve_mun,
        'nombre': mun.nombre,
        'tiene_secciones': tiene_sec,
        'gubernatura': bloque_gob,
        'secciones_historicos': {
            'gubernatura': secs_hist,
            'coaliciones': secs_coal_hist,
        },
        'secciones_proyectados': {
            'gubernatura': secs_proy,
            'coaliciones': secs_coal_proy,
        },
    })


@session_required
@require_GET
def api_detalle_seccion(request, cve_mun, seccion):
    factor_escucha = _to_float(request.GET.get('factor_escucha', 0.6)) or 0.6
    mun = Municipio.objects.filter(cve_mun=_to_int(cve_mun)).first()
    if not mun:
        return JsonResponse({'error': 'Municipio no encontrado'}, status=404)

    rs = VotacionSeccionalAyuntamiento.objects.filter(municipio=mun, seccion=_to_int(seccion)).first()
    if not rs:
        return JsonResponse({'error': 'Sección no encontrada'}, status=404)

    enc_mun = _promedio_encuestas_qs(Encuesta.objects.filter(municipio=mun))
    if not enc_mun:
        enc_mun = _promedio_encuestas_qs(Encuesta.objects.filter(municipio__isnull=True))

    prom_sec = Promovido.objects.filter(
        municipio=mun, seccion_electoral__iexact=str(rs.seccion), confirma_apoyo__iexact='Sí'
    ).count()

    votos_s = {p: int(getattr(rs, p, 0) or 0) for p in PARTIDOS}
    bloque_gob = _construir_bloque_gubernatura({
        'casillas': int(rs.casillas or 0),
        'lista_nominal': int(rs.lista_nominal or 0),
        'num_votos_validos': int(rs.num_votos_validos or 0),
        'participacion': float(rs.participacion or 0),
        'partido_ganador': rs.partido_ganador,
        **votos_s,
    }, enc_prom=enc_mun, factor_escucha=factor_escucha, promovidos_confirmados=prom_sec)

    return JsonResponse({
        'cve_mun': mun.cve_mun,
        'municipio': mun.nombre,
        'seccion': rs.seccion,
        'gubernatura': bloque_gob,
    })


@session_required
@require_GET
def api_escucha_social(request):
    datos_cache = request.session.get('escucha_7_candidatos')
    if datos_cache:
        return JsonResponse({
            'status': 'ok',
            'data': datos_cache,
            'factor_global': request.session.get('factor_escucha_global', 0.62),
        })
    return JsonResponse({'status': 'vacio', 'data': []})


@session_required
@require_POST
def api_procesar_escucha(request):
    archivos = request.FILES.getlist('files')
    if len(archivos) != 7:
        return JsonResponse({
            'status': 'error',
            'error': 'Se requieren exactamente 7 archivos Excel.'
        }, status=400)

    resultados = []
    factores = []

    for archivo in archivos:
        nombre_base = archivo.name.rsplit('.', 1)[0]
        try:
            xls = pd.ExcelFile(archivo)
            df = pd.read_excel(archivo, sheet_name=xls.sheet_names[0])
        except Exception as exc:
            return JsonResponse({
                'status': 'error',
                'error': f'No se pudo leer {archivo.name}: {exc}'
            }, status=400)

        metricas = {}
        if df.shape[1] >= 2:
            col_k = df.columns[0]
            col_v = df.columns[1]
            for _, row in df.iterrows():
                clave = str(row.get(col_k) or '').strip()
                if clave and not clave.lower().startswith('nan'):
                    metricas[clave] = _to_int(row.get(col_v))

        pos = metricas.get('Número de positivos', 0)
        neg = metricas.get('Número de negativos', 0)
        total_sent = pos + neg
        factor = round(pos / total_sent, 2) if total_sent > 0 else 0.6
        factores.append(factor)

        total_menciones = metricas.get('Menciones') or pos + neg or 1
        resultados.append({
            'candidato': nombre_base,
            'factor_sentimiento': factor,
            'total_menciones': total_menciones,
            'metricas': metricas,
        })

    factor_global = round(sum(factores) / len(factores), 2) if factores else 0.6
    request.session['escucha_7_candidatos'] = resultados
    request.session['factor_escucha_global'] = factor_global

    return JsonResponse({
        'status': 'ok',
        'data': resultados,
        'factor_global': factor_global,
    })


def _queryset_promovidos(request):
    qs = Promovido.objects.all().order_by('-id')
    mun_param = (request.GET.get('municipio') or '').strip()
    sec_param = (request.GET.get('seccion') or '').strip()

    if mun_param:
        mun = Municipio.objects.filter(cve_mun=_to_int(mun_param)).first() if mun_param.isdigit() else None
        if mun:
            qs = qs.filter(municipio=mun)
        else:
            qs = qs.filter(municipio__nombre__icontains=mun_param)

    if sec_param:
        qs = qs.filter(seccion_electoral__iexact=sec_param)

    return qs


@session_required
@require_GET
def api_promovidos(request):
    qs = _queryset_promovidos(request)
    salida = []
    for p in qs[:300]:
        salida.append({
            'id': p.id,
            'nombre': p.nombre_completo,
            'telefono': p.telefono_movil or '',
            'municipio': p.municipio.nombre if p.municipio else '',
            'seccion': p.seccion_electoral or '',
            'medio': p.medio_contacto or '',
            'fecha': p.fecha_registro.strftime('%Y-%m-%d') if getattr(p, 'fecha_registro', None) else '',
            'estatus': p.confirma_apoyo or 'Pendiente',
        })
    return JsonResponse(salida, safe=False)


@session_required
@require_POST
def api_guardar_promovido(request):
    nombre = (request.POST.get('nombre_completo') or '').strip()
    if not nombre:
        return JsonResponse({'status': 'error', 'msg': 'El nombre completo es obligatorio.'}, status=400)

    mun_raw = (request.POST.get('municipio') or '').strip()
    mun_obj = None
    if mun_raw.isdigit():
        mun_obj = Municipio.objects.filter(cve_mun=int(mun_raw)).first()
    elif mun_raw:
        mun_obj = Municipio.objects.filter(nombre__icontains=mun_raw).first()

    Promovido.objects.create(
        nombre_completo=nombre,
        telefono_movil=(request.POST.get('telefono_movil') or '').strip(),
        municipio=mun_obj,
        seccion_electoral=(request.POST.get('seccion_electoral') or '').strip(),
        correo_electronico=(request.POST.get('correo_electronico') or '').strip(),
        red_social=(request.POST.get('red_social') or '').strip(),
        distrito_zona=(request.POST.get('distrito_zona') or '').strip(),
        confirma_apoyo=(request.POST.get('confirma_apoyo') or 'Sí').strip(),
        medio_contacto=(request.POST.get('medio_contacto') or '').strip(),
        responsable_captura=(request.POST.get('responsable_captura') or '').strip(),
        direccion_completa=(request.POST.get('direccion_completa') or '').strip(),
    )
    return JsonResponse({'status': 'ok'})


@session_required
@require_POST
def api_cargar_promovidos(request):
    archivo = request.FILES.get('file')
    if not archivo:
        return JsonResponse({'status': 'error', 'error': 'No se adjuntó ningún archivo.'}, status=400)

    mun_def_raw = (request.POST.get('municipio') or '').strip()
    mun_def = Municipio.objects.filter(cve_mun=int(mun_def_raw)).first() if mun_def_raw.isdigit() else None

    try:
        if archivo.name.lower().endswith('.csv'):
            df = pd.read_csv(archivo)
        else:
            xls = pd.ExcelFile(archivo)
            df = pd.read_excel(archivo, sheet_name=xls.sheet_names[0])
    except Exception as exc:
        return JsonResponse({'status': 'error', 'error': str(exc)}, status=400)

    creados = 0
    for _, row in df.iterrows():
        nombre = str(
            row.get('NOMBRE_COMPLETO') or row.get('nombre_completo') or row.get('NOMBRE') or row.get('nombre') or ''
        ).strip()
        if not nombre or nombre.lower() == 'nan':
            continue

        mun_fila = mun_def
        mun_val = str(row.get('MUNICIPIO') or row.get('municipio') or row.get('ID_MUNICIPIO') or '').strip()
        if mun_val.isdigit():
            mun_fila = Municipio.objects.filter(cve_mun=int(mun_val)).first() or mun_def
        elif mun_val and mun_val.lower() != 'nan':
            mun_fila = Municipio.objects.filter(nombre__icontains=mun_val).first() or mun_def

        sec_val = str(
            row.get('SECCION_ELECTORAL') or row.get('seccion_electoral') or row.get('SECCION') or row.get('seccion') or ''
        ).strip()
        if sec_val.lower() == 'nan':
            sec_val = ''

        Promovido.objects.create(
            nombre_completo=nombre,
            telefono_movil=str(row.get('TELEFONO_MOVIL') or row.get('telefono_movil') or row.get('TELEFONO') or '').strip(),
            municipio=mun_fila,
            seccion_electoral=sec_val,
            correo_electronico=str(row.get('CORREO_ELECTRONICO') or row.get('correo_electronico') or '').strip(),
            red_social=str(row.get('RED_SOCIAL') or row.get('red_social') or '').strip(),
            distrito_zona=str(row.get('DISTRITO_ZONA') or row.get('distrito_zona') or '').strip(),
            confirma_apoyo=str(row.get('CONFIRMA_APOYO') or row.get('confirma_apoyo') or 'Sí').strip(),
            medio_contacto=str(row.get('MEDIO_CONTACTO') or row.get('medio_contacto') or '').strip(),
            responsable_captura=str(row.get('RESPONSABLE_CAPTURA') or row.get('responsable_captura') or '').strip(),
            direccion_completa=str(row.get('DIRECCION_COMPLETA') or row.get('direccion_completa') or '').strip(),
        )
        creados += 1

    return JsonResponse({'status': 'ok', 'mensaje': f'Se importaron {creados} promovidos.'})


@session_required
@require_POST
def api_reiniciar_promovidos(request):
    mun_raw = (request.POST.get('municipio') or '').strip()
    if mun_raw.isdigit():
        mun = Municipio.objects.filter(cve_mun=int(mun_raw)).first()
        if mun:
            Promovido.objects.filter(municipio=mun).delete()
            return JsonResponse({'status': 'ok'})
    Promovido.objects.all().delete()
    return JsonResponse({'status': 'ok'})


def _filtro_encuestas(request):
    mun_raw = (request.GET.get('municipio') or request.POST.get('municipio') or '').strip()
    if mun_raw.isdigit():
        mun = Municipio.objects.filter(cve_mun=int(mun_raw)).first()
        if mun:
            return Encuesta.objects.filter(municipio=mun), mun
    return Encuesta.objects.filter(municipio__isnull=True), None


@session_required
@require_GET
def api_promedio_encuestas(request):
    qs, _ = _filtro_encuestas(request)
    prom = _promedio_encuestas_qs(qs)
    if not prom:
        return JsonResponse({c: 0 for c in PARTIDOS + ['indecisos']})
    return JsonResponse(prom)


@session_required
@require_GET
def api_historial_encuestas(request):
    qs, _ = _filtro_encuestas(request)
    salida = []
    for e in qs.order_by('-id'):
        salida.append({
            'id': e.id,
            'fecha': e.fecha_levantamiento.strftime('%Y-%m-%d') if getattr(e, 'fecha_levantamiento', None) else '',
            'casa': e.casa_encuestadora,
            'pan': float(e.pan or 0),
            'pri': float(e.pri or 0),
            'prd': float(e.prd or 0),
            'pvem': float(e.pvem or 0),
            'pt': float(e.pt or 0),
            'mc': float(e.mc or 0),
            'morena': float(e.morena or 0),
            'naem': float(e.naem or 0),
            'indecisos': float(e.indecisos or 0),
        })
    return JsonResponse(salida, safe=False)


@session_required
@require_POST
def api_guardar_encuesta(request):
    casa = (request.POST.get('casa_encuestadora') or '').strip()
    if not casa:
        return JsonResponse({'status': 'error', 'msg': 'Indica la casa encuestadora.'}, status=400)

    _, mun = _filtro_encuestas(request)
    valores = {campo: Decimal(str(round(_to_float(request.POST.get(campo, 0)), 2))) for campo in PARTIDOS + ['indecisos']}

    enc_id = (request.POST.get('id') or '').strip()
    if enc_id.isdigit():
        enc = Encuesta.objects.filter(pk=int(enc_id)).first()
        if enc:
            enc.casa_encuestadora = casa
            enc.municipio = mun
            for campo, val in valores.items():
                setattr(enc, campo, val)
            enc.save()
            return JsonResponse({'status': 'ok'})

    Encuesta.objects.create(
        casa_encuestadora=casa,
        municipio=mun,
        **valores
    )
    return JsonResponse({'status': 'ok'})


@session_required
@require_POST
def api_eliminar_encuesta(request):
    enc_id = (request.POST.get('id') or '').strip()
    if enc_id.isdigit():
        Encuesta.objects.filter(pk=int(enc_id)).delete()
    return JsonResponse({'status': 'ok'})


@session_required
@require_POST
def api_reiniciar_encuestas(request):
    qs, _ = _filtro_encuestas(request)
    qs.delete()
    return JsonResponse({'status': 'ok'})
