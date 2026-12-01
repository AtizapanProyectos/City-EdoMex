// CSRF token for same-origin API mutations; safe reads keep their current behavior.
function csrfFetch(url, options = {}) {
    const headers = new Headers(options.headers || {});
    const token = document.cookie.split('; ').find(value => value.startsWith('csrftoken='));
    if (token && !['GET', 'HEAD', 'OPTIONS', 'TRACE'].includes((options.method || 'GET').toUpperCase())) {
        headers.set('X-CSRFToken', decodeURIComponent(token.slice('csrftoken='.length)));
    }
    return fetch(url, {...options, headers, credentials:'same-origin', mode:'same-origin'});
}

const colorBorde = "#0B192C";
const colorFondo = "#334155";
const colorHover = "#C5A059";
const colorOro = "#C5A059";

const coloresPartidos = {
    'PAN': '#1D4ED8',
    'PRI': '#FF0000',
    'PRD': '#CA8A04',
    'PVEM': '#4D7C0F',
    'PT': '#B91C1C',
    'MC': '#EA580C',
    'MORENA': '#881337',
    'NAEM': '#0891B2'
};

const COLORES_7_CANDIDATOS = [
    '#0B192C',
    '#15803D',
    '#1D4ED8',
    '#B91C1C',
    '#EA580C',
    '#0891B2',
    '#C5A059'
];

const PARTIDOS_BASE = ['PAN', 'PRI', 'PRD', 'PVEM', 'PT', 'MC', 'MORENA', 'NAEM'];

const ESCUCHA_INICIAL_7_CANDIDATOS = [
    {
        candidato: 'JUAN CARLOS GONZÁLEZ ROMERO',
        factor_sentimiento: 0.64,
        total_menciones: 142,
        metricas: {
            'Menciones': 142,
            'Menciones en las redes sociales': 94,
            'Menciones no sociales': 48,
            'Número de positivos': 61,
            'Número de negativos': 19,
            'Alcance estimado en las redes sociales': 482500,
            'Interacciones en las redes sociales': 4210,
            'Me gusta en las redes sociales': 3490,
            'Número de acciones': 185,
            'Alcance no social': 41200
        }
    },
    {
        candidato: 'HORACIO DUARTE',
        factor_sentimiento: 0.58,
        total_menciones: 196,
        metricas: {
            'Menciones': 196,
            'Menciones en las redes sociales': 132,
            'Menciones no sociales': 64,
            'Número de positivos': 76,
            'Número de negativos': 38,
            'Alcance estimado en las redes sociales': 715400,
            'Interacciones en las redes sociales': 6180,
            'Me gusta en las redes sociales': 4920,
            'Número de acciones': 310,
            'Alcance no social': 68400
        }
    },
    {
        candidato: 'HIGINIO MARTÍNEZ',
        factor_sentimiento: 0.52,
        total_menciones: 164,
        metricas: {
            'Menciones': 164,
            'Menciones en las redes sociales': 102,
            'Menciones no sociales': 62,
            'Número de positivos': 53,
            'Número de negativos': 34,
            'Alcance estimado en las redes sociales': 538900,
            'Interacciones en las redes sociales': 3890,
            'Me gusta en las redes sociales': 3010,
            'Número de acciones': 210,
            'Alcance no social': 59300
        }
    },
    {
        candidato: 'PACO VÁZQUEZ',
        factor_sentimiento: 0.63,
        total_menciones: 118,
        metricas: {
            'Menciones': 118,
            'Menciones en las redes sociales': 79,
            'Menciones no sociales': 39,
            'Número de positivos': 50,
            'Número de negativos': 14,
            'Alcance estimado en las redes sociales': 364200,
            'Interacciones en las redes sociales': 2940,
            'Me gusta en las redes sociales': 2410,
            'Número de acciones': 140,
            'Alcance no social': 33100
        }
    },
    {
        candidato: 'ENRIQUE VARGAS',
        factor_sentimiento: 0.59,
        total_menciones: 185,
        metricas: {
            'Menciones': 185,
            'Menciones en las redes sociales': 129,
            'Menciones no sociales': 56,
            'Número de positivos': 76,
            'Número de negativos': 32,
            'Alcance estimado en las redes sociales': 692100,
            'Interacciones en las redes sociales': 5740,
            'Me gusta en las redes sociales': 4680,
            'Número de acciones': 275,
            'Alcance no social': 52800
        }
    },
    {
        candidato: 'ELÍAS RESCALA',
        factor_sentimiento: 0.67,
        total_menciones: 154,
        metricas: {
            'Menciones': 154,
            'Menciones en las redes sociales': 108,
            'Menciones no sociales': 46,
            'Número de positivos': 72,
            'Número de negativos': 16,
            'Alcance estimado en las redes sociales': 589600,
            'Interacciones en las redes sociales': 4980,
            'Me gusta en las redes sociales': 4150,
            'Número de acciones': 240,
            'Alcance no social': 44900
        }
    },
    {
        candidato: 'JORGE ÁLVAREZ MÁYNEZ',
        factor_sentimiento: 0.61,
        total_menciones: 224,
        metricas: {
            'Menciones': 224,
            'Menciones en las redes sociales': 168,
            'Menciones no sociales': 56,
            'Número de positivos': 102,
            'Número de negativos': 45,
            'Alcance estimado en las redes sociales': 945300,
            'Interacciones en las redes sociales': 8920,
            'Me gusta en las redes sociales': 7340,
            'Número de acciones': 420,
            'Alcance no social': 61500
        }
    }
];

const BOUNDS_EDOMEX_BASE = L.latLngBounds([18.42, -100.55], [20.22, -98.68]);
let boundsEdoMexActual = BOUNDS_EDOMEX_BASE;

let map;
let capaMunicipiosEstado = null;
let capasMunicipios = {};
let capaResaltadaMunicipio = null;

let capaSeccionesMunicipio = null;
let capasSecciones = {};
let capaResaltadaSeccion = null;

let chartInstancia = null;
let chartGlobalInstancia = null;
let chartEncuestas = null;
let chartEscuchaPrincipal = null;
let chartsCarruselInstancias = [];

let datosEstadoTotales = null;
let datosMunicipioActual = null;
let datosSeccionActual = null;

let modoProyeccion = false;
let modoProyeccionGlobal = false;

// 'desglosado' | 'coaliciones'
let modoCoaliciones = false;
let modoCoalicionesGlobal = false;

// 'estado' | 'municipio_resumen' | 'municipio_mapa_secciones' | 'seccion_detalle'
let nivelVistaActual = 'estado';
let municipioActivoCve = null;
let municipioActivoNombre = '';
let municipioTieneSecciones = false;
let seccionActivaNumero = null;

let ganadoresMunicipiosHist = {};
let ganadoresMunicipiosProy = {};
let ganadoresSeccionesHist = {};
let ganadoresSeccionesProy = {};

let factorSentimientoGlobal = 0.6;
let datosEscuchaProcesados = [];
let indiceCarruselActual = 0;
let totalSlidesCarrusel = 0;

let historialEncuestasCache = [];
let isGeoJsonEstadoLoaded = false;
let isTotalesEstadoLoaded = false;
let filtroIntensidadActivo = null;

let indiceSugerenciaActiva = -1;
let sugerenciasActuales = [];

function esVistaMovilOTablet() {
    return document.body.classList.contains('mobile-dashboard') || window.innerWidth <= 1200;
}

function limpiarNombreCandidato(nombreRaw) {
    if (!nombreRaw) return '';
    return String(nombreRaw).split('_REPORT')[0].replace(/_/g, ' ').trim();
}

function nombreCortoCandidato(nombreRaw) {
    const limpio = limpiarNombreCandidato(nombreRaw);
    const partes = limpio.split(' ').filter(Boolean);
    if (partes.length <= 2) return limpio;
    return `${partes[0]} ${partes[partes.length - 1]}`;
}

function normalizarClaveSeccionFile(cveMun) {
    return String(cveMun).padStart(3, '0');
}

function normalizarTextoBusqueda(texto) {
    if (!texto) return '';
    return String(texto)
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[^a-z0-9\s]/g, ' ')
        .replace(/\s+/g, ' ')
        .trim();
}

function obtenerPaddingEncuadre(esPantallaGrandeMapa = false) {
    if (esVistaMovilOTablet()) {
        return {
            paddingTopLeft: [10, esPantallaGrandeMapa ? 92 : 64],
            paddingBottomRight: [10, 24]
        };
    }
    if (esPantallaGrandeMapa) {
        return {
            paddingTopLeft: [10, 96],
            paddingBottomRight: [195, 16]
        };
    }
    return {
        paddingTopLeft: [12, 52],
        paddingBottomRight: [185, 14]
    };
}

function enfocarLimites(bounds, opciones = {}) {
    if (!map || !bounds || !bounds.isValid()) return;
    const esMapaGrande = opciones.esMapaGrande || false;
    const pads = obtenerPaddingEncuadre(esMapaGrande);
    map.invalidateSize(true);
    map.flyToBounds(bounds, {
        duration: opciones.duration !== undefined ? opciones.duration : 0.65,
        maxZoom: opciones.maxZoom || 14,
        paddingTopLeft: pads.paddingTopLeft,
        paddingBottomRight: pads.paddingBottomRight
    });
}

function aplicarResaltadoSeccion(capa) {
    if (!capa) return;
    capa.setStyle({
        fillColor: colorHover,
        fillOpacity: 0.9,
        color: '#0B192C',
        weight: 3
    });
    if (capa.bringToFront) capa.bringToFront();
    capaResaltadaSeccion = capa;
}

function limpiarResaltadoSeccion(capa) {
    if (!capa) return;
    capa.unbindTooltip();
    capa.bindTooltip(`Sec: ${capa.seccionID}`, {
        permanent: false,
        direction: 'auto',
        className: 'label-seccion',
        interactive: false,
        opacity: 0.92
    });
    restaurarEstiloCapa(capa);
}

function limpiarFiltroIntensidad() {
    filtroIntensidadActivo = null;
    document.querySelectorAll('.leyenda-item').forEach(i => i.classList.remove('filtro-activo'));
    const btnLimpiarFiltro = document.getElementById('btn-limpiar-filtro-mapa');
    if (btnLimpiarFiltro) btnLimpiarFiltro.style.display = 'none';
}

function limpiarPanelDetalleVisual() {
    if (chartInstancia) {
        chartInstancia.destroy();
        chartInstancia = null;
    }
    ['stat-casillas', 'stat-nominal', 'stat-votos', 'stat-participacion'].forEach(id => {
        const el = document.getElementById(id);
        if (el) {
            el.innerText = '-';
            el.dataset.valorActual = '0';
        }
    });
    const barra = document.getElementById('barra-participacion-local');
    if (barra) barra.style.width = '0%';
    const ganador = document.getElementById('stat-ganador');
    if (ganador) ganador.innerHTML = '<span>Cargando datos...</span>';
    const metaCont = document.getElementById('stat-meta-container');
    if (metaCont) metaCont.style.display = 'none';
    const btnProy = document.getElementById('btn-toggle-proyeccion');
    if (btnProy) {
        btnProy.style.display = 'none';
        btnProy.innerText = 'Ver proyección';
    }
}

function desactivarCapaSecciones() {
    if (capaSeccionesMunicipio && map) {
        map.removeLayer(capaSeccionesMunicipio);
        capaSeccionesMunicipio = null;
    }
    capasSecciones = {};
    capaResaltadaSeccion = null;

    if (map && map.getPane('paneSecciones')) {
        map.getPane('paneSecciones').style.display = 'none';
        map.getPane('paneSecciones').style.pointerEvents = 'none';
    }
    if (map && map.getPane('paneMunicipios')) {
        map.getPane('paneMunicipios').style.display = 'block';
        map.getPane('paneMunicipios').style.pointerEvents = 'auto';
    }
    if (map) {
        map.setMaxBounds(boundsEdoMexActual);
        map.setMinZoom(9);
    }
}

function dibujarPill(ctx, xCentro, yCentro, texto, colorTexto, colorFondoPill) {
    ctx.save();
    ctx.font = "700 10px Montserrat, sans-serif";
    const anchoTexto = ctx.measureText(texto).width;
    const paddingX = 8;
    const alto = 17;
    const r = 8;
    const ancho = anchoTexto + paddingX * 2;
    const x0 = xCentro - ancho / 2;
    const y0 = yCentro - alto / 2;

    ctx.beginPath();
    if (ctx.roundRect) {
        ctx.roundRect(x0, y0, ancho, alto, r);
    } else {
        ctx.moveTo(x0 + r, y0);
        ctx.arcTo(x0 + ancho, y0, x0 + ancho, y0 + alto, r);
        ctx.arcTo(x0 + ancho, y0 + alto, x0, y0 + alto, r);
        ctx.arcTo(x0, y0 + alto, x0, y0, r);
        ctx.arcTo(x0, y0, x0 + ancho, y0, r);
        ctx.closePath();
    }

    ctx.fillStyle = colorFondoPill;
    ctx.fill();
    ctx.strokeStyle = colorTexto;
    ctx.lineWidth = 1;
    ctx.stroke();

    ctx.fillStyle = colorTexto;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(texto, xCentro, yCentro + 0.5);
    ctx.restore();
}

const pluginLineaMeta = {
    id: 'lineaMeta',
    afterDatasetsDraw(chart) {
        const cfg = chart.config.options.plugins.lineaMeta;
        if (!cfg || !cfg.display || typeof cfg.value !== 'number') return;
        const { ctx, chartArea, scales } = chart;
        const isVertical = chart.config.options.indexAxis === 'x';

        ctx.save();
        ctx.setLineDash([5, 4]);
        ctx.strokeStyle = cfg.color || colorOro;
        ctx.lineWidth = 2;
        ctx.beginPath();

        let xPill, yPill;
        const texto = cfg.label || 'Meta';
        ctx.font = "700 10.5px Montserrat, sans-serif";
        const medida = ctx.measureText(texto).width + 16;

        if (isVertical) {
            const yAxis = scales.y;
            if (!yAxis) { ctx.restore(); return; }
            const yPixel = yAxis.getPixelForValue(cfg.value);
            ctx.moveTo(chartArea.left, yPixel);
            ctx.lineTo(chartArea.right, yPixel);
            xPill = chartArea.right - medida / 2 - 4;
            yPill = yPixel - 12;
        } else {
            const xAxis = scales.x;
            if (!xAxis) { ctx.restore(); return; }
            const xPixel = xAxis.getPixelForValue(cfg.value);
            ctx.moveTo(xPixel, chartArea.top);
            ctx.lineTo(xPixel, chartArea.bottom);
            xPill = Math.min(Math.max(xPixel, chartArea.left + medida / 2), chartArea.right - medida / 2);
            yPill = chartArea.top - 14;
        }

        ctx.stroke();
        dibujarPill(ctx, xPill, yPill, texto, cfg.color || colorOro, 'rgba(197,160,89,0.16)');
        ctx.restore();
    }
};
Chart.register(pluginLineaMeta);

const pluginValoresBarra = {
    id: 'valoresBarra',
    afterDatasetsDraw(chart) {
        const cfg = chart.config.options.plugins.valoresBarra;
        if (!cfg || !cfg.display) return;
        const { ctx } = chart;
        const isVertical = chart.config.options.indexAxis === 'x';

        chart.data.datasets.forEach((dataset, di) => {
            const meta = chart.getDatasetMeta(di);
            meta.data.forEach((bar, i) => {
                const valor = dataset.data[i];
                if (valor === undefined || valor === null || valor === 0) return;

                ctx.save();
                ctx.font = "700 10.5px Montserrat, sans-serif";
                ctx.fillStyle = cfg.color || '#0F172A';

                if (isVertical) {
                    ctx.textAlign = 'center';
                    ctx.textBaseline = 'bottom';
                    ctx.fillText(Number(valor).toLocaleString(), bar.x, bar.y - 6);
                } else {
                    ctx.textAlign = 'left';
                    ctx.textBaseline = 'middle';
                    ctx.fillText(Number(valor).toLocaleString(), bar.x + 8, bar.y);
                }
                ctx.restore();
            });
        });
    }
};
Chart.register(pluginValoresBarra);

function tooltipInstitucional(sufijo = 'votos') {
    return {
        backgroundColor: '#0B192C',
        titleColor: '#F8FAFC',
        titleFont: { weight: '700', size: 12 },
        bodyColor: '#E2E8F0',
        bodyFont: { weight: '600', size: 11.5 },
        padding: 10,
        cornerRadius: 8,
        displayColors: false,
        callbacks: {
            label: function (ctx) {
                const total = ctx.dataset.data.reduce((a, b) => a + (Number(b) || 0), 0);
                const val = Number(ctx.raw) || 0;
                const pct = total > 0 ? ((val / total) * 100).toFixed(1) : '0.0';
                const extra = sufijo ? ` ${sufijo}` : '';
                return `${val.toLocaleString()}${extra} (${pct}%)`;
            }
        }
    };
}

function ordenarPorVotos(partidos, votos, coloresPersonalizados = null) {
    const combinado = partidos.map((p, i) => ({
        partido: p,
        valor: votos[i] || 0,
        color: coloresPersonalizados ? coloresPersonalizados[i] : (coloresPartidos[p] || '#64748b')
    }));
    combinado.sort((a, b) => b.valor - a.valor);
    return {
        partidosOrd: combinado.map(c => c.partido),
        votosOrd: combinado.map(c => c.valor),
        coloresOrd: combinado.map(c => c.color)
    };
}

function animarContador(el, valorFinal, opciones = {}) {
    if (!el) return;
    const sufijo = opciones.sufijo || '';
    const duracion = opciones.duracion || 600;
    const valorInicial = parseFloat(el.dataset.valorActual || '0');
    const destino = Number(valorFinal) || 0;

    if (valorInicial === destino) {
        el.innerText = destino.toLocaleString() + sufijo;
        el.dataset.valorActual = destino;
        return;
    }

    const inicioTiempo = performance.now();
    function paso(ahora) {
        const progreso = Math.min((ahora - inicioTiempo) / duracion, 1);
        const facilitado = 1 - Math.pow(1 - progreso, 3);
        const valorActual = valorInicial + (destino - valorInicial) * facilitado;
        el.innerText = Math.round(valorActual).toLocaleString() + sufijo;
        if (progreso < 1) {
            requestAnimationFrame(paso);
        } else {
            el.innerText = destino.toLocaleString() + sufijo;
            el.dataset.valorActual = destino;
        }
    }
    requestAnimationFrame(paso);
}

function destellar(el) {
    if (!el) return;
    el.classList.remove('destello');
    void el.offsetWidth;
    el.classList.add('destello');
}

function obtenerOpacidad(pct) {
    if (pct < 25) return 0.35;
    if (pct < 50) return 0.55;
    if (pct < 75) return 0.75;
    return 0.95;
}

function mostrarToast(mensaje = "Procesamiento completado exitosamente") {
    const toast = document.getElementById('toast-notificacion');
    if (!toast) return;
    toast.innerText = mensaje;
    toast.style.display = 'block';
    setTimeout(() => { toast.style.transform = 'translateY(0)'; }, 10);
    setTimeout(() => {
        toast.style.transform = 'translateY(100px)';
        setTimeout(() => { toast.style.display = 'none'; }, 400);
    }, 3200);
}

function sincronizarBotonesModoVista() {
    const gDesg = document.getElementById('btn-modo-desglosado-global');
    const gCoal = document.getElementById('btn-modo-coaliciones-global');
    if (gDesg && gCoal) {
        gDesg.classList.toggle('activo', !modoCoalicionesGlobal);
        gCoal.classList.toggle('activo', modoCoalicionesGlobal);
    }

    const lDesg = document.getElementById('btn-modo-desglosado-local');
    const lCoal = document.getElementById('btn-modo-coaliciones-local');
    if (lDesg && lCoal) {
        lDesg.classList.toggle('activo', !modoCoaliciones);
        lCoal.classList.toggle('activo', modoCoaliciones);
    }
}

function actualizarNotaCoherencia(elId, esCoaliciones, infoCoalicion) {
    const el = document.getElementById(elId);
    if (!el) return;

    if (!esCoaliciones) {
        el.innerHTML = '<strong>Vista desglosada:</strong> muestra la votación individual por recuadro. Al cambiar a <b>Por coaliciones</b>, se suman los aliados sin separar <em>PVEM-PT-MORENA</em> y el mapa adopta el color del partido con más votos dentro de la coalición ganadora.';
        return;
    }

    const liderVa = (infoCoalicion && infoCoalicion.lider_va_edomex) ? infoCoalicion.lider_va_edomex : 'PRI';
    const colorHexVa = coloresPartidos[liderVa] || '#FF0000';
    const combVa = (infoCoalicion && infoCoalicion.votos_combinados_va) ? Number(infoCoalicion.votos_combinados_va) : 0;
    const extraComb = combVa > 0 ? ` (+${combVa.toLocaleString()} votos en combinaciones de boleta)` : '';

    el.innerHTML = `<strong>Vista por coaliciones:</strong> <em>PVEM-PT-MORENA</em> permanece unificado y <b>VA POR EL EDOMÉX</b> suma <em>PAN + PRI + PRD + NAEM</em>${extraComb}. Si gana la coalición opositora, el color predominante en el mapa es el de su partido líder (<b>${liderVa}</b> · <span style="color:${colorHexVa};font-weight:800;">${colorHexVa}</span>).`;
}

window.refrescarMapaMovil = function () {
    if (!map) return;
    map.invalidateSize(true);

    if (capaSeccionesMunicipio && capaSeccionesMunicipio.getBounds().isValid()) {
        colorearMapaSecciones();
        if (seccionActivaNumero && capasSecciones[String(seccionActivaNumero)]) {
            aplicarResaltadoSeccion(capasSecciones[String(seccionActivaNumero)]);
        }
        enfocarLimites(capaSeccionesMunicipio.getBounds(), {
            esMapaGrande: true,
            duration: 0.35,
            maxZoom: 14
        });
    } else if (nivelVistaActual === 'estado' && capaMunicipiosEstado && capaMunicipiosEstado.getBounds().isValid()) {
        enfocarLimites(capaMunicipiosEstado.getBounds(), {
            esMapaGrande: true,
            duration: 0.35,
            maxZoom: 10
        });
    } else if (municipioActivoCve && capasMunicipios[String(municipioActivoCve)]) {
        const capaMun = capasMunicipios[String(municipioActivoCve)];
        if (capaMun.getBounds && capaMun.getBounds().isValid()) {
            enfocarLimites(capaMun.getBounds(), {
                esMapaGrande: true,
                duration: 0.35,
                maxZoom: 13
            });
        }
    }
};

window.refrescarGraficasMovil = function () {
    if (chartInstancia) chartInstancia.resize();
    if (chartGlobalInstancia) chartGlobalInstancia.resize();
    if (chartEncuestas) chartEncuestas.resize();
    if (chartEscuchaPrincipal) chartEscuchaPrincipal.resize();
};

document.addEventListener('DOMContentLoaded', function () {
    inicializarMapaEstado();
    conectarEventosUI();
    cargarTablaPromovidos();
    sincronizarBotonesModoVista();

    csrfFetch('/api/escucha-social/')
        .then(r => r.json())
        .then(res => {
            if (res.status === 'ok' && Array.isArray(res.data) && res.data.length === 7) {
                datosEscuchaProcesados = res.data;
                factorSentimientoGlobal = res.factor_global || 0.6;
            } else {
                datosEscuchaProcesados = ESCUCHA_INICIAL_7_CANDIDATOS;
                factorSentimientoGlobal = 0.62;
            }
            renderizarResumen7Candidatos();
        })
        .catch(() => {
            datosEscuchaProcesados = ESCUCHA_INICIAL_7_CANDIDATOS;
            factorSentimientoGlobal = 0.62;
            renderizarResumen7Candidatos();
        })
        .finally(() => {
            cargarDatosEstado();
        });
});

function conectarEventosUI() {
    document.getElementById('btn-ver-mas-detalles').addEventListener('click', entrarVistaSeccionalExpandida);
    document.getElementById('btn-volver-municipio').addEventListener('click', manejarBotonVolverIntermedio);
    document.getElementById('btn-restaurar-mapa').addEventListener('click', restaurarVistaEstatal);

    const inputBuscador = document.getElementById('input-buscador');
    document.getElementById('btn-buscar').addEventListener('click', ejecutarBusqueda);
    inputBuscador.addEventListener('input', (e) => actualizarSugerenciasBuscador(e.target.value));
    inputBuscador.addEventListener('focus', (e) => {
        if (e.target.value.trim()) actualizarSugerenciasBuscador(e.target.value);
    });
    inputBuscador.addEventListener('blur', () => {
        setTimeout(ocultarSugerenciasBuscador, 150);
    });
    inputBuscador.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowDown') {
            e.preventDefault();
            resaltarItemSugerencia(indiceSugerenciaActiva + 1);
        } else if (e.key === 'ArrowUp') {
            e.preventDefault();
            resaltarItemSugerencia(indiceSugerenciaActiva - 1);
        } else if (e.key === 'Escape') {
            ocultarSugerenciasBuscador();
        } else if (e.key === 'Enter') {
            e.preventDefault();
            ejecutarBusqueda();
        }
    });

    const gDesg = document.getElementById('btn-modo-desglosado-global');
    const gCoal = document.getElementById('btn-modo-coaliciones-global');
    if (gDesg) {
        gDesg.addEventListener('click', () => {
            modoCoalicionesGlobal = false;
            sincronizarBotonesModoVista();
            renderizarSidebarGlobal();
            colorearMapaActivo();
        });
    }
    if (gCoal) {
        gCoal.addEventListener('click', () => {
            modoCoalicionesGlobal = true;
            sincronizarBotonesModoVista();
            renderizarSidebarGlobal();
            colorearMapaActivo();
        });
    }

    const lDesg = document.getElementById('btn-modo-desglosado-local');
    const lCoal = document.getElementById('btn-modo-coaliciones-local');
    if (lDesg) {
        lDesg.addEventListener('click', () => {
            modoCoaliciones = false;
            sincronizarBotonesModoVista();
            renderizarDetalleTerritorial();
            colorearMapaActivo();
        });
    }
    if (lCoal) {
        lCoal.addEventListener('click', () => {
            modoCoaliciones = true;
            sincronizarBotonesModoVista();
            renderizarDetalleTerritorial();
            colorearMapaActivo();
        });
    }

    document.getElementById('btn-toggle-proyeccion').addEventListener('click', function () {
        modoProyeccion = !modoProyeccion;
        this.innerText = modoProyeccion ? "Ver resultados reales" : "Ver proyección";
        renderizarDetalleTerritorial();
        colorearMapaActivo();
    });

    document.getElementById('btn-toggle-proyeccion-global').addEventListener('click', function () {
        modoProyeccionGlobal = !modoProyeccionGlobal;
        this.innerText = modoProyeccionGlobal ? "Ver resultados reales" : "Ver proyección";
        renderizarSidebarGlobal();
        colorearMapaActivo();
    });

    document.getElementById('btn-trigger-promovidos').addEventListener('click', () => {
        document.getElementById('file-promovidos-global').click();
    });
    document.getElementById('file-promovidos-global').addEventListener('change', (e) => {
        if (e.target.files.length) subirArchivoPromovidos(e.target.files[0]);
    });

    document.getElementById('btn-trigger-escucha').addEventListener('click', () => {
        document.getElementById('file-escucha-global').click();
    });
    document.getElementById('file-escucha-global').addEventListener('change', procesarArchivosEscucha7);

    document.getElementById('btn-abrir-carrusel-escucha').addEventListener('click', abrirModalCarruselEscucha);
    document.getElementById('btn-sidebar-escucha').addEventListener('click', abrirModalCarruselEscucha);
    document.getElementById('close-modal-carrusel').addEventListener('click', cerrarModalCarruselEscucha);
    document.getElementById('btn-carrusel-prev').addEventListener('click', () => moverCarrusel(-1));
    document.getElementById('btn-carrusel-next').addEventListener('click', () => moverCarrusel(1));

    document.getElementById('tab-prom-mini-lista').addEventListener('click', () => cambiarVistaMiniPromovidos('lista'));
    document.getElementById('tab-prom-mini-excel').addEventListener('click', () => cambiarVistaMiniPromovidos('excel'));
    document.getElementById('btn-limpiar-promovidos-mini').addEventListener('click', reiniciarPromovidos);
    document.getElementById('vista-promovidos-excel').addEventListener('click', () => {
        document.getElementById('file-promovidos-global').click();
    });

    document.getElementById('btn-abrir-captura-rapida').addEventListener('click', () => abrirModalPromovidosTab('capturar'));
    document.getElementById('btn-vista-completa').addEventListener('click', () => abrirModalPromovidosTab('lista'));
    document.getElementById('close-modal').addEventListener('click', () => {
        document.getElementById('modal-promovidos').classList.remove('active');
    });
    document.getElementById('btn-reiniciar-promovidos').addEventListener('click', reiniciarPromovidos);
    document.getElementById('btn-ver-directorio-prom').addEventListener('click', () => cambiarTabModalPromovidos('lista'));
    document.getElementById('drop-zone-modal-prom').addEventListener('click', () => {
        document.getElementById('file-promovidos-global').click();
    });
    document.getElementById('form-nuevo-promovido').addEventListener('submit', guardarNuevoPromovido);

    document.querySelectorAll('[data-tab-prom]').forEach(btn => {
        btn.addEventListener('click', () => cambiarTabModalPromovidos(btn.getAttribute('data-tab-prom')));
    });

    document.getElementById('btn-abrir-encuestas').addEventListener('click', abrirModalEncuestas);
    document.getElementById('close-modal-encuestas').addEventListener('click', cerrarModalEncuestas);
    document.getElementById('btn-reiniciar-encuestas').addEventListener('click', reiniciarEncuestas);
    document.getElementById('btn-cancelar-edicion').addEventListener('click', cancelarEdicion);
    document.getElementById('btn-guardar-encuesta').addEventListener('click', guardarNuevaEncuesta);

    document.querySelectorAll('[data-tab-enc]').forEach(btn => {
        btn.addEventListener('click', () => cambiarTabEncuestas(btn.getAttribute('data-tab-enc')));
    });

    document.getElementById('form-encuesta').addEventListener('input', calcularSumaEncuesta);

    const btnLimpiarFiltro = document.getElementById('btn-limpiar-filtro-mapa');
    document.querySelectorAll('.leyenda-item').forEach(item => {
        item.addEventListener('click', function () {
            const opacidadClic = parseFloat(this.getAttribute('data-opacidad'));
            if (filtroIntensidadActivo === opacidadClic) {
                limpiarFiltroIntensidad();
            } else {
                filtroIntensidadActivo = opacidadClic;
                document.querySelectorAll('.leyenda-item').forEach(i => i.classList.remove('filtro-activo'));
                this.classList.add('filtro-activo');
                if (btnLimpiarFiltro) btnLimpiarFiltro.style.display = 'inline-block';
            }
            colorearMapaActivo();
        });
    });

    if (btnLimpiarFiltro) {
        btnLimpiarFiltro.addEventListener('click', function (e) {
            e.stopPropagation();
            limpiarFiltroIntensidad();
            colorearMapaActivo();
        });
    }

    document.addEventListener('keydown', function (e) {
        const modalCarrusel = document.getElementById('modal-carrusel-escucha');
        if (!modalCarrusel || !modalCarrusel.classList.contains('active')) return;
        if (e.key === 'ArrowLeft') moverCarrusel(-1);
        if (e.key === 'ArrowRight') moverCarrusel(1);
        if (e.key === 'Escape') cerrarModalCarruselEscucha();
    });

    configurarArrastreCarrusel();
}

function inicializarMapaEstado() {
    map = L.map('mapa-edomex', {
        zoomControl: true,
        preferCanvas: false,
        minZoom: 9,
        maxZoom: 17,
        maxBounds: BOUNDS_EDOMEX_BASE,
        maxBoundsViscosity: 1.0,
        bounceAtZoomLimits: true
    }).setView([19.35, -99.63], 9);

    L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Base/MapServer/tile/{z}/{y}/{x}', {
        maxZoom: 17,
        minZoom: 9,
        noWrap: true,
        attribution: 'Tiles &copy; Esri'
    }).addTo(map);

    map.createPane('paneMunicipios');
    map.getPane('paneMunicipios').style.zIndex = 410;
    map.getPane('paneMunicipios').style.pointerEvents = 'auto';

    map.createPane('paneSecciones');
    map.getPane('paneSecciones').style.zIndex = 420;
    map.getPane('paneSecciones').style.display = 'none';
    map.getPane('paneSecciones').style.pointerEvents = 'none';

    const svgMunicipios = L.svg({ pane: 'paneMunicipios' });

    fetch('/static/data/edomex_municipios.geojson')
        .then(res => {
            if (!res.ok) throw new Error('GeoJSON estatal no encontrado');
            return res.json();
        })
        .then(data => {
            capaMunicipiosEstado = L.geoJSON(data, {
                renderer: svgMunicipios,
                pane: 'paneMunicipios',
                style: {
                    color: colorBorde,
                    weight: 1.4,
                    fillColor: colorFondo,
                    fillOpacity: 0.45
                },
                onEachFeature: function (feature, layer) {
                    const props = feature.properties || {};
                    const cveMun = props.CVE_MUN || props.cve_mun || props.MUNICIPIO || props.municipio || props.ID;
                    const nombreMun = props.NOMGEO || props.nomgeo || props.NOMBRE || props.nombre || `Municipio ${cveMun}`;

                    if (cveMun) {
                        const cveStr = String(parseInt(cveMun, 10));
                        layer.cveMun = cveStr;
                        layer.nombreMun = nombreMun;
                        capasMunicipios[cveStr] = layer;
                        capasMunicipios[normalizarTextoBusqueda(nombreMun)] = layer;

                        layer.bindTooltip(`${cveStr} · ${nombreMun}`, {
                            permanent: false,
                            direction: 'auto',
                            className: 'label-seccion',
                            interactive: false,
                            opacity: 0.92
                        });
                    }

                    layer.on('mouseover', function () {
                        if (nivelVistaActual !== 'estado' && nivelVistaActual !== 'municipio_resumen') return;
                        if (capaResaltadaMunicipio !== layer) {
                            this.setStyle({
                                fillColor: colorHover,
                                fillOpacity: 0.72,
                                weight: 2.2,
                                color: colorBorde
                            });
                        }
                    });

                    layer.on('mouseout', function () {
                        if (nivelVistaActual !== 'estado' && nivelVistaActual !== 'municipio_resumen') return;
                        if (capaResaltadaMunicipio !== layer) {
                            restaurarEstiloCapa(this);
                        }
                    });

                    layer.on('click', function () {
                        if ((nivelVistaActual === 'estado' || nivelVistaActual === 'municipio_resumen') && layer.cveMun) {
                            seleccionarMunicipioResumen(layer.cveMun, layer.nombreMun, layer);
                        }
                    });
                }
            }).addTo(map);

            const bounds = capaMunicipiosEstado.getBounds();
            if (bounds.isValid()) {
                boundsEdoMexActual = bounds.pad(0.14);
                map.setMaxBounds(boundsEdoMexActual);
                enfocarLimites(bounds, { esMapaGrande: true, duration: 0.5, maxZoom: 10 });
            }

            isGeoJsonEstadoLoaded = true;
            colorearMapaActivo();
        })
        .catch(() => {
            console.log("Esperando archivo static/data/edomex_municipios.geojson");
        });
}

function restaurarEstiloCapa(layer) {
    const baseColor = layer.options.originalFillColor || colorFondo;
    const opacity = layer.options.originalFillOpacity || 0.45;
    if (filtroIntensidadActivo !== null && opacity !== filtroIntensidadActivo) {
        layer.setStyle({ fillColor: '#e2e8f0', fillOpacity: 0.22, weight: 1.1, color: '#94a3b8' });
    } else {
        layer.setStyle({ fillColor: baseColor, fillOpacity: opacity, weight: 1.4, color: colorBorde });
    }
}

function colorearMapaActivo() {
    if ((nivelVistaActual === 'municipio_mapa_secciones' || nivelVistaActual === 'seccion_detalle') && capaSeccionesMunicipio) {
        colorearMapaSecciones();
        if (seccionActivaNumero && capasSecciones[String(seccionActivaNumero)]) {
            aplicarResaltadoSeccion(capasSecciones[String(seccionActivaNumero)]);
        }
        return;
    }
    colorearMapaMunicipios();
}

function colorearMapaMunicipios() {
    if (!capaMunicipiosEstado || !isGeoJsonEstadoLoaded || !isTotalesEstadoLoaded) return;

    const proy = (nivelVistaActual === 'municipio_resumen') ? modoProyeccion : modoProyeccionGlobal;
    const usarCoal = (nivelVistaActual === 'municipio_resumen') ? modoCoaliciones : modoCoalicionesGlobal;
    const claveModo = usarCoal ? 'coaliciones' : 'gubernatura';

    const fuenteMapa = proy
        ? (ganadoresMunicipiosProy[claveModo] || {})
        : (ganadoresMunicipiosHist[claveModo] || {});

    capaMunicipiosEstado.eachLayer(function (layer) {
        if (!layer.cveMun) return;
        const info = fuenteMapa[String(layer.cveMun)];
        const partidoColor = info ? info.partido : null;
        const pct = info ? info.porcentaje : 0;

        if (partidoColor && coloresPartidos[partidoColor] && partidoColor !== 'N/A') {
            layer.options.originalFillColor = coloresPartidos[partidoColor];
            layer.options.originalFillOpacity = obtenerOpacidad(pct);
        } else {
            layer.options.originalFillColor = colorFondo;
            layer.options.originalFillOpacity = 0.45;
        }

        if (capaResaltadaMunicipio !== layer) {
            restaurarEstiloCapa(layer);
        }
    });
}

function colorearMapaSecciones() {
    if (!capaSeccionesMunicipio) return;

    const proy = (nivelVistaActual === 'municipio_mapa_secciones') ? modoProyeccionGlobal : modoProyeccion;
    const usarCoal = (nivelVistaActual === 'municipio_mapa_secciones') ? modoCoalicionesGlobal : modoCoaliciones;
    const claveModo = usarCoal ? 'coaliciones' : 'gubernatura';

    const fuenteSec = proy
        ? (ganadoresSeccionesProy[claveModo] || {})
        : (ganadoresSeccionesHist[claveModo] || {});

    capaSeccionesMunicipio.eachLayer(function (layer) {
        const sec = String(layer.seccionID);
        const info = fuenteSec[sec];
        const partidoColor = info ? info.partido : null;
        const pct = info ? info.porcentaje : 0;

        if (partidoColor && coloresPartidos[partidoColor] && partidoColor !== 'N/A') {
            layer.options.originalFillColor = coloresPartidos[partidoColor];
            layer.options.originalFillOpacity = obtenerOpacidad(pct);
        } else {
            layer.options.originalFillColor = colorFondo;
            layer.options.originalFillOpacity = 0.45;
        }

        if (capaResaltadaSeccion !== layer) {
            restaurarEstiloCapa(layer);
        }
    });
}

function obtenerCatalogoBusquedaActual() {
    const items = [];
    const vistos = new Set();

    if ((nivelVistaActual === 'municipio_mapa_secciones' || nivelVistaActual === 'seccion_detalle') && capaSeccionesMunicipio) {
        Object.keys(capasSecciones).forEach(sec => {
            const clave = `sec_${sec}`;
            if (!vistos.has(clave)) {
                vistos.add(clave);
                items.push({
                    tipo: 'seccion',
                    etiqueta: `Sección ${sec} · ${municipioActivoNombre}`,
                    badge: 'Sección',
                    busqueda: normalizarTextoBusqueda(`${sec} seccion ${sec} ${municipioActivoNombre}`),
                    valor: sec,
                    capa: capasSecciones[sec]
                });
            }
        });
    }

    if (capaMunicipiosEstado) {
        capaMunicipiosEstado.eachLayer(layer => {
            if (!layer.cveMun || !layer.nombreMun) return;
            const clave = `mun_${layer.cveMun}`;
            if (!vistos.has(clave)) {
                vistos.add(clave);
                items.push({
                    tipo: 'municipio',
                    etiqueta: `${layer.nombreMun} (${normalizarClaveSeccionFile(layer.cveMun)})`,
                    badge: 'Municipio',
                    busqueda: normalizarTextoBusqueda(`${layer.nombreMun} ${layer.cveMun} ${normalizarClaveSeccionFile(layer.cveMun)}`),
                    cveMun: layer.cveMun,
                    nombreMun: layer.nombreMun,
                    capa: layer
                });
            }
        });
    }

    return items;
}

function ocultarSugerenciasBuscador() {
    const lista = document.getElementById('sugerencias-buscador');
    if (lista) {
        lista.style.display = 'none';
        lista.innerHTML = '';
    }
    indiceSugerenciaActiva = -1;
    sugerenciasActuales = [];
}

function seleccionarItemSugerencia(item) {
    if (!item) return;
    const input = document.getElementById('input-buscador');
    if (input) input.value = item.tipo === 'seccion' ? item.valor : item.nombreMun;
    ocultarSugerenciasBuscador();

    if (item.tipo === 'seccion') {
        abrirDetalleSeccion(item.valor, item.capa);
    } else {
        seleccionarMunicipioResumen(item.cveMun, item.nombreMun, item.capa);
    }
}

function actualizarSugerenciasBuscador(textoRaw) {
    const lista = document.getElementById('sugerencias-buscador');
    if (!lista) return;

    const query = normalizarTextoBusqueda(textoRaw);
    if (!query) {
        ocultarSugerenciasBuscador();
        return;
    }

    const catalogo = obtenerCatalogoBusquedaActual();
    const tokens = query.split(' ').filter(Boolean);

    const coincidencias = catalogo
        .filter(item => tokens.every(tok => item.busqueda.includes(tok)))
        .sort((a, b) => {
            const aEmpieza = a.busqueda.startsWith(query) ? 0 : 1;
            const bEmpieza = b.busqueda.startsWith(query) ? 0 : 1;
            if (aEmpieza !== bEmpieza) return aEmpieza - bEmpieza;
            return a.etiqueta.localeCompare(b.etiqueta, 'es');
        })
        .slice(0, 10);

    sugerenciasActuales = coincidencias;
    indiceSugerenciaActiva = -1;
    lista.innerHTML = '';

    if (coincidencias.length === 0) {
        lista.innerHTML = `<li class="sugerencia-vacia">Sin coincidencias para "${textoRaw.trim()}"</li>`;
        lista.style.display = 'block';
        return;
    }

    coincidencias.forEach(item => {
        const li = document.createElement('li');
        li.className = 'sugerencia-item';
        li.setAttribute('role', 'option');
        li.innerHTML = `
            <span>${item.etiqueta}</span>
            <span class="sugerencia-item-tipo">${item.badge}</span>
        `;
        li.addEventListener('mousedown', (e) => {
            e.preventDefault();
            seleccionarItemSugerencia(item);
        });
        lista.appendChild(li);
    });

    lista.style.display = 'block';
}

function resaltarItemSugerencia(nuevoIndice) {
    const lista = document.getElementById('sugerencias-buscador');
    if (!lista) return;
    const nodos = lista.querySelectorAll('.sugerencia-item');
    if (!nodos.length) return;

    indiceSugerenciaActiva = (nuevoIndice + nodos.length) % nodos.length;
    nodos.forEach((el, i) => {
        el.classList.toggle('activa', i === indiceSugerenciaActiva);
    });
    nodos[indiceSugerenciaActiva].scrollIntoView({ block: 'nearest' });
}

function ejecutarBusqueda() {
    if (indiceSugerenciaActiva >= 0 && sugerenciasActuales[indiceSugerenciaActiva]) {
        seleccionarItemSugerencia(sugerenciasActuales[indiceSugerenciaActiva]);
        return;
    }

    const query = normalizarTextoBusqueda(document.getElementById('input-buscador').value);
    if (!query) return;

    const catalogo = obtenerCatalogoBusquedaActual();
    const exacta = catalogo.find(
        item => item.busqueda === query || normalizarTextoBusqueda(item.valor || item.nombreMun) === query
    );
    if (exacta) {
        seleccionarItemSugerencia(exacta);
        return;
    }

    const parcial = catalogo.find(item => item.busqueda.includes(query));
    if (parcial) {
        seleccionarItemSugerencia(parcial);
    } else {
        ocultarSugerenciasBuscador();
        mostrarToast("No se encontró coincidencia en el mapa actual");
    }
}

function actualizarCabeceraSidebar(titulo, subtitulo, pie) {
    const elTit = document.querySelector('.sidebar-titulo');
    const elSub = document.querySelector('.sidebar-subtitulo');
    const elPie = document.querySelector('.logo-estado');
    if (elTit) elTit.innerText = titulo;
    if (elSub) elSub.innerText = subtitulo;
    if (elPie) elPie.innerText = pie;
}

function extraerBloqueGubernatura(data) {
    if (!data) return null;
    return data.gubernatura || null;
}

function obtenerSerieGrafica(datos, usarCoal, proy) {
    if (!usarCoal) {
        const fuente = proy ? datos.proyeccion : datos;
        const votosBase = PARTIDOS_BASE.map(p => fuente[p.toLowerCase()] || 0);
        const { partidosOrd, votosOrd, coloresOrd } = ordenarPorVotos(PARTIDOS_BASE, votosBase);
        return {
            etiquetas: partidosOrd,
            valores: votosOrd,
            colores: coloresOrd,
            ganadorTexto: fuente.ganador || 'N/A',
            partidoResaltado: fuente.ganador || 'N/A',
            infoCoalicion: datos.coaliciones || null
        };
    }

    const infoCoal = datos.coaliciones || {};
    const fuenteCoal = proy ? (infoCoal.proyeccion || infoCoal) : infoCoal;
    const bloquesObj = fuenteCoal.bloques || { 'PVEM-PT-MORENA': 0, 'VA POR EL EDOMÉX': 0 };
    const etiquetasBloques = Object.keys(bloquesObj);
    const valoresBloques = etiquetasBloques.map(k => Number(bloquesObj[k]) || 0);

    const liderVa = fuenteCoal.lider_va_edomex || infoCoal.lider_va_edomex || 'PRI';
    const colorBloque = (etiqueta) => {
        if (etiqueta === 'PVEM-PT-MORENA') return coloresPartidos['MORENA'];
        if (etiqueta === 'VA POR EL EDOMÉX') return coloresPartidos[liderVa] || coloresPartidos['PRI'];
        return coloresPartidos[etiqueta] || '#64748b';
    };

    const { partidosOrd, votosOrd, coloresOrd } = ordenarPorVotos(
        etiquetasBloques,
        valoresBloques,
        etiquetasBloques.map(colorBloque)
    );

    const ganadorBloque = fuenteCoal.ganador_bloque || (partidosOrd[0] || 'N/A');
    const partidoColor = fuenteCoal.partido_color || ganadorBloque;
    const etiquetaGanador = ganadorBloque === 'VA POR EL EDOMÉX'
        ? `${ganadorBloque} (Líder: ${partidoColor})`
        : ganadorBloque;

    return {
        etiquetas: partidosOrd,
        valores: votosOrd,
        colores: coloresOrd,
        ganadorTexto: etiquetaGanador,
        partidoResaltado: ganadorBloque,
        infoCoalicion: fuenteCoal
    };
}

// =====================================================================
// NIVEL 2: RESUMEN MUNICIPAL AL HACER CLIC EN UN MUNICIPIO
// =====================================================================
function seleccionarMunicipioResumen(cveMun, nombreMun, capa) {
    ocultarSugerenciasBuscador();
    limpiarFiltroIntensidad();
    desactivarCapaSecciones();
    modoProyeccion = false;
    modoCoaliciones = false;
    sincronizarBotonesModoVista();

    datosMunicipioActual = null;
    datosSeccionActual = null;
    limpiarPanelDetalleVisual();

    nivelVistaActual = 'municipio_resumen';
    municipioActivoCve = cveMun;
    municipioActivoNombre = nombreMun;
    seccionActivaNumero = null;

    if (capaResaltadaMunicipio && capaResaltadaMunicipio !== capa) {
        restaurarEstiloCapa(capaResaltadaMunicipio);
    }

    if (capa) {
        capa.setStyle({
            fillColor: colorHover,
            fillOpacity: 0.78,
            color: colorBorde,
            weight: 3
        });
        capaResaltadaMunicipio = capa;
    }

    document.body.setAttribute('data-has-section', 'true');
    document.getElementById('panel-totales-municipio').classList.add('oculto');
    document.getElementById('mapa-wrapper').classList.add('modo-cuadrante');
    document.getElementById('dashboard-layout').classList.add('modo-cuadrante');

    document.getElementById('btn-restaurar-mapa').style.display = 'inline-block';
    document.getElementById('btn-volver-municipio').style.display = 'none';
    document.getElementById('btn-ver-mas-detalles').style.display = 'none';

    document.getElementById('ui-nivel-titulo').innerText = 'Gubernatura 2023 ·';
    document.getElementById('ui-territorio-id').innerText = `${cveMun} · ${nombreMun}`;
    document.getElementById('label-seccion-promovidos').innerText = nombreMun;
    document.getElementById('modal-label-seccion').innerText = `(${nombreMun})`;

    setTimeout(() => {
        if (capa && capa.getBounds && capa.getBounds().isValid()) {
            enfocarLimites(capa.getBounds(), { esMapaGrande: false, duration: 0.75, maxZoom: 13 });
        } else {
            map.invalidateSize(true);
        }
        if (chartEscuchaPrincipal) chartEscuchaPrincipal.resize();
    }, 380);

    document.getElementById('loading-overlay').style.display = 'flex';
    fetch(`/api/municipio/${cveMun}/?factor_escucha=${factorSentimientoGlobal}`)
        .then(res => res.json())
        .then(data => {
            datosMunicipioActual = data;
            datosSeccionActual = null;
            municipioTieneSecciones = Boolean(data.tiene_secciones);
            ganadoresSeccionesHist = data.secciones_historicos || {};
            ganadoresSeccionesProy = data.secciones_proyectados || {};

            const btnDetalles = document.getElementById('btn-ver-mas-detalles');
            if (btnDetalles) {
                btnDetalles.style.display = 'inline-block';
            }

            cargarTablaPromovidos();
            renderizarDetalleTerritorial();

            if (document.body.classList.contains('mobile-dashboard') && typeof window.activarTabMovil === 'function') {
                window.activarTabMovil('detalle');
            }
        })
        .catch(err => {
            console.error(err);
            datosMunicipioActual = { error: true };
            renderizarDetalleTerritorial();
        })
        .finally(() => {
            setTimeout(() => {
                document.getElementById('loading-overlay').style.display = 'none';
            }, 220);
        });
}

// =====================================================================
// NIVEL 3: DETALLE MUNICIPAL EXPANDIDO ("VER MÁS DETALLES")
// =====================================================================
function entrarVistaSeccionalExpandida() {
    if (!municipioActivoCve) return;

    ocultarSugerenciasBuscador();
    limpiarFiltroIntensidad();
    desactivarCapaSecciones();

    nivelVistaActual = 'municipio_mapa_secciones';
    seccionActivaNumero = null;
    datosSeccionActual = null;
    modoProyeccionGlobal = false;
    modoCoalicionesGlobal = false;
    sincronizarBotonesModoVista();

    const btnProyG = document.getElementById('btn-toggle-proyeccion-global');
    if (btnProyG) btnProyG.innerText = 'Ver proyección';

    document.body.removeAttribute('data-has-section');
    document.getElementById('mapa-wrapper').classList.remove('modo-cuadrante');
    document.getElementById('dashboard-layout').classList.remove('modo-cuadrante');
    document.getElementById('panel-totales-municipio').classList.remove('oculto');

    actualizarCabeceraSidebar(
        municipioActivoNombre,
        'Gubernatura 2023 · Detalle Municipal',
        `Clave ${normalizarClaveSeccionFile(municipioActivoCve)} · ${municipioActivoNombre}`
    );
    renderizarSidebarGlobal();

    const btnVolver = document.getElementById('btn-volver-municipio');
    if (btnVolver) {
        btnVolver.innerText = 'Volver a resumen';
        btnVolver.style.display = 'inline-block';
    }
    document.getElementById('btn-restaurar-mapa').style.display = 'inline-block';
    document.getElementById('input-buscador').placeholder = 'Buscar sección o municipio...';

    const clave3 = normalizarClaveSeccionFile(municipioActivoCve);
    const slugMun = municipioActivoNombre
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[^a-z0-9\s]/g, ' ')
        .trim()
        .split(/\s+/)[0];

    const rutasCandidatas = [
        `/static/data/secciones/${clave3}_${slugMun}.geojson`,
        `/static/data/secciones/${clave3}.geojson`
    ];

    document.getElementById('loading-overlay').style.display = 'flex';

    const intentarCargarGeojson = (idx) => {
        if (idx >= rutasCandidatas.length) {
            return Promise.reject(new Error('Sin capa seccional GeoJSON'));
        }
        return fetch(rutasCandidatas[idx]).then(res => {
            if (!res.ok) return intentarCargarGeojson(idx + 1);
            return res.json();
        });
    };

    intentarCargarGeojson(0)
        .then(data => {
            if (capaMunicipiosEstado) {
                capaMunicipiosEstado.eachLayer(l => {
                    if (l.closeTooltip) l.closeTooltip();
                });
            }
            if (map && map.getPane('paneMunicipios')) {
                map.getPane('paneMunicipios').style.display = 'none';
                map.getPane('paneMunicipios').style.pointerEvents = 'none';
            }

            map.getPane('paneSecciones').style.display = 'block';
            map.getPane('paneSecciones').style.pointerEvents = 'auto';
            const svgSecciones = L.svg({ pane: 'paneSecciones' });

            capaSeccionesMunicipio = L.geoJSON(data, {
                renderer: svgSecciones,
                pane: 'paneSecciones',
                style: {
                    color: colorBorde,
                    weight: 1.4,
                    fillColor: colorFondo,
                    fillOpacity: 0.45
                },
                onEachFeature: function (feature, layer) {
                    const props = feature.properties || {};
                    const numSec = props.SECCION || props.seccion || props.Seccion;
                    if (numSec) {
                        layer.seccionID = String(numSec);
                        capasSecciones[String(numSec)] = layer;
                        layer.bindTooltip(`Sec: ${numSec}`, {
                            permanent: false,
                            direction: 'auto',
                            className: 'label-seccion',
                            interactive: false,
                            opacity: 0.92
                        });
                    }

                    layer.on('mouseover', function () {
                        if (capaResaltadaSeccion !== layer) {
                            this.setStyle({ fillColor: colorHover, fillOpacity: 0.78, weight: 2.3, color: colorBorde });
                        }
                    });

                    layer.on('mouseout', function () {
                        if (capaResaltadaSeccion !== layer) {
                            restaurarEstiloCapa(this);
                        }
                    });

                    layer.on('click', function () {
                        abrirDetalleSeccion(layer.seccionID, layer);
                    });
                }
            }).addTo(map);

            if (document.body.classList.contains('mobile-dashboard') && typeof window.activarTabMovil === 'function') {
                window.activarTabMovil('mapa');
            }

            setTimeout(() => {
                const boundsSec = capaSeccionesMunicipio.getBounds();
                if (boundsSec.isValid()) {
                    map.setMaxBounds(boundsSec.pad(0.35));
                    map.setMinZoom(11);
                    enfocarLimites(boundsSec, { esMapaGrande: true, duration: 0.7, maxZoom: 14 });
                }
            }, 280);

            colorearMapaSecciones();
            mostrarToast(`Gubernatura 2023 · Secciones de ${municipioActivoNombre}`);
        })
        .catch(() => {
            desactivarCapaSecciones();
            colorearMapaMunicipios();
            const capaMun = capasMunicipios[String(municipioActivoCve)];
            if (capaMun && capaMun.getBounds && capaMun.getBounds().isValid()) {
                enfocarLimites(capaMun.getBounds(), { esMapaGrande: true, duration: 0.7, maxZoom: 13 });
            }
            mostrarToast(`Gubernatura 2023 · Datos de ${municipioActivoNombre}`);
        })
        .finally(() => {
            document.getElementById('loading-overlay').style.display = 'none';
        });
}

// =====================================================================
// NIVEL 4: DETALLE DE SECCIÓN (AL HACER CLIC EN UNA SECCIÓN)
// =====================================================================
function abrirDetalleSeccion(numSec, capa) {
    ocultarSugerenciasBuscador();
    nivelVistaActual = 'seccion_detalle';
    seccionActivaNumero = String(numSec);
    modoProyeccion = false;
    modoCoaliciones = false;
    sincronizarBotonesModoVista();

    if (capaResaltadaSeccion && capaResaltadaSeccion !== capa) {
        limpiarResaltadoSeccion(capaResaltadaSeccion);
        capaResaltadaSeccion = null;
    }

    document.body.setAttribute('data-has-section', 'true');
    document.getElementById('panel-totales-municipio').classList.add('oculto');
    document.getElementById('mapa-wrapper').classList.add('modo-cuadrante');
    document.getElementById('dashboard-layout').classList.add('modo-cuadrante');

    const btnVolver = document.getElementById('btn-volver-municipio');
    if (btnVolver) {
        btnVolver.innerText = `Mapa ${municipioActivoNombre.split(' ')[0]}`;
        btnVolver.style.display = 'inline-block';
    }
    document.getElementById('btn-restaurar-mapa').style.display = 'inline-block';
    document.getElementById('btn-ver-mas-detalles').style.display = 'none';

    if (capa) {
        aplicarResaltadoSeccion(capa);
        if (!esVistaMovilOTablet()) {
            capa.unbindTooltip();
            capa.bindTooltip(`Sec: ${numSec}`, {
                permanent: true,
                direction: 'center',
                className: 'label-seccion',
                interactive: false
            }).openTooltip();
        }
    }

    document.getElementById('ui-nivel-titulo').innerText = `${municipioActivoNombre} · Sección`;
    document.getElementById('ui-territorio-id').innerText = numSec;
    document.getElementById('label-seccion-promovidos').innerText = `${municipioActivoNombre} · Sec ${numSec}`;

    setTimeout(() => {
        if (chartEscuchaPrincipal) chartEscuchaPrincipal.resize();
        if (esVistaMovilOTablet()) {
            if (capaSeccionesMunicipio && capaSeccionesMunicipio.getBounds().isValid()) {
                enfocarLimites(capaSeccionesMunicipio.getBounds(), {
                    esMapaGrande: true,
                    duration: 0.45,
                    maxZoom: 14
                });
            } else {
                map.invalidateSize(true);
            }
        } else if (capa && capa.getBounds && capa.getBounds().isValid()) {
            enfocarLimites(capa.getBounds(), { esMapaGrande: false, duration: 0.65, maxZoom: 16 });
        } else {
            map.invalidateSize(true);
        }
    }, 320);

    cargarTablaPromovidos();

    fetch(`/api/municipio/${municipioActivoCve}/seccion/${numSec}/?factor_escucha=${factorSentimientoGlobal}`)
        .then(res => res.json())
        .then(data => {
            datosSeccionActual = data;
            renderizarDetalleTerritorial();
            if (document.body.classList.contains('mobile-dashboard') && typeof window.activarTabMovil === 'function') {
                window.activarTabMovil('detalle');
            }
        })
        .catch(err => console.error(err));
}

function manejarBotonVolverIntermedio() {
    if (nivelVistaActual === 'seccion_detalle') {
        volverAMapaSeccionesExpandido();
    } else {
        volverAResumenMunicipio();
    }
}

function volverAMapaSeccionesExpandido() {
    ocultarSugerenciasBuscador();
    if (capaResaltadaSeccion) {
        limpiarResaltadoSeccion(capaResaltadaSeccion);
        capaResaltadaSeccion = null;
    }

    nivelVistaActual = 'municipio_mapa_secciones';
    seccionActivaNumero = null;
    datosSeccionActual = null;

    document.body.removeAttribute('data-has-section');
    document.getElementById('mapa-wrapper').classList.remove('modo-cuadrante');
    document.getElementById('dashboard-layout').classList.remove('modo-cuadrante');
    document.getElementById('panel-totales-municipio').classList.remove('oculto');

    const btnVolver = document.getElementById('btn-volver-municipio');
    if (btnVolver) {
        btnVolver.innerText = 'Volver a resumen';
        btnVolver.style.display = 'inline-block';
    }

    renderizarSidebarGlobal();
    colorearMapaSecciones();

    setTimeout(() => {
        if (capaSeccionesMunicipio && capaSeccionesMunicipio.getBounds().isValid()) {
            enfocarLimites(capaSeccionesMunicipio.getBounds(), { esMapaGrande: true, duration: 0.65, maxZoom: 14 });
        }
    }, 320);
}

function volverAResumenMunicipio() {
    ocultarSugerenciasBuscador();
    if (!municipioActivoCve) {
        restaurarVistaEstatal();
        return;
    }

    limpiarFiltroIntensidad();
    desactivarCapaSecciones();

    seccionActivaNumero = null;
    datosSeccionActual = null;
    nivelVistaActual = 'municipio_resumen';

    document.body.setAttribute('data-has-section', 'true');
    document.getElementById('panel-totales-municipio').classList.add('oculto');
    document.getElementById('mapa-wrapper').classList.add('modo-cuadrante');
    document.getElementById('dashboard-layout').classList.add('modo-cuadrante');

    document.getElementById('btn-volver-municipio').style.display = 'none';
    document.getElementById('btn-ver-mas-detalles').style.display = 'inline-block';
    document.getElementById('ui-nivel-titulo').innerText = 'Gubernatura 2023 ·';
    document.getElementById('ui-territorio-id').innerText = `${municipioActivoCve} · ${municipioActivoNombre}`;
    document.getElementById('label-seccion-promovidos').innerText = municipioActivoNombre;
    document.getElementById('input-buscador').placeholder = 'Buscar municipio o sección...';

    colorearMapaMunicipios();
    const capaMun = capasMunicipios[String(municipioActivoCve)];
    if (capaMun) {
        capaMun.setStyle({ fillColor: colorHover, fillOpacity: 0.78, color: colorBorde, weight: 3 });
        capaResaltadaMunicipio = capaMun;
        setTimeout(() => {
            if (chartEscuchaPrincipal) chartEscuchaPrincipal.resize();
            if (capaMun.getBounds && capaMun.getBounds().isValid()) {
                enfocarLimites(capaMun.getBounds(), { esMapaGrande: false, duration: 0.7, maxZoom: 13 });
            }
        }, 320);
    }

    cargarTablaPromovidos();
    renderizarDetalleTerritorial();
}

function restaurarVistaEstatal() {
    ocultarSugerenciasBuscador();
    limpiarFiltroIntensidad();
    desactivarCapaSecciones();

    if (capaResaltadaMunicipio) {
        restaurarEstiloCapa(capaResaltadaMunicipio);
        capaResaltadaMunicipio = null;
    }

    if (capaMunicipiosEstado) {
        capaMunicipiosEstado.eachLayer(l => {
            if (l.closeTooltip) l.closeTooltip();
        });
    }

    nivelVistaActual = 'estado';
    municipioActivoCve = null;
    municipioActivoNombre = '';
    municipioTieneSecciones = false;
    seccionActivaNumero = null;
    datosMunicipioActual = null;
    datosSeccionActual = null;
    modoProyeccion = false;
    modoProyeccionGlobal = false;
    modoCoaliciones = false;
    modoCoalicionesGlobal = false;
    sincronizarBotonesModoVista();

    limpiarPanelDetalleVisual();

    const btnProyG = document.getElementById('btn-toggle-proyeccion-global');
    if (btnProyG) btnProyG.innerText = 'Ver proyección';

    document.getElementById('loading-overlay').style.display = 'none';
    document.getElementById('input-buscador').value = '';
    document.getElementById('input-buscador').placeholder = 'Buscar municipio o sección...';

    document.body.removeAttribute('data-has-section');
    document.getElementById('mapa-wrapper').classList.remove('modo-cuadrante');
    document.getElementById('dashboard-layout').classList.remove('modo-cuadrante');
    document.getElementById('panel-totales-municipio').classList.remove('oculto');

    document.getElementById('btn-restaurar-mapa').style.display = 'none';
    document.getElementById('btn-volver-municipio').style.display = 'none';
    document.getElementById('btn-ver-mas-detalles').style.display = 'none';
    document.getElementById('btn-toggle-proyeccion').style.display = 'none';

    document.getElementById('label-seccion-promovidos').innerText = 'Estatal';
    document.getElementById('modal-label-seccion').innerText = '(Estatal)';

    actualizarCabeceraSidebar(
        'Estado de México',
        'Resultados Globales (125 Municipios)',
        '125 Municipios Activos'
    );

    renderizarSidebarGlobal();
    colorearMapaMunicipios();
    cargarTablaPromovidos();

    if (document.body.classList.contains('mobile-dashboard') && typeof window.activarTabMovil === 'function') {
        window.activarTabMovil('mapa');
    }

    setTimeout(() => {
        if (map && capaMunicipiosEstado) {
            map.setMinZoom(9);
            map.setMaxBounds(boundsEdoMexActual);
            capaMunicipiosEstado.bringToFront();
            if (capaMunicipiosEstado.getBounds().isValid()) {
                enfocarLimites(capaMunicipiosEstado.getBounds(), { esMapaGrande: true, duration: 0.65, maxZoom: 10 });
            }
        }
    }, 340);
}

// =====================================================================
// RENDERIZADO DE RESULTADOS GUBERNATURA 2023 (MUNICIPIO / SECCIÓN)
// =====================================================================
function renderizarDetalleTerritorial() {
    const origen = (nivelVistaActual === 'seccion_detalle' && datosSeccionActual) ? datosSeccionActual : datosMunicipioActual;
    const datos = extraerBloqueGubernatura(origen);
    const btnProy = document.getElementById('btn-toggle-proyeccion');
    const contenedorMeta = document.getElementById('stat-meta-container');
    const metaValor = document.getElementById('stat-meta');

    if (!origen || origen.error || !datos) {
        if (btnProy) btnProy.style.display = 'none';
        if (contenedorMeta) contenedorMeta.style.display = 'none';

        document.getElementById('stat-casillas').innerText = '0';
        document.getElementById('stat-nominal').innerText = '0';
        document.getElementById('stat-votos').innerText = '0';
        document.getElementById('stat-participacion').innerText = '0%';
        document.getElementById('barra-participacion-local').style.width = '0%';
        document.getElementById('stat-ganador').innerHTML = '<span>Sin registros cargados</span>';
        actualizarNotaCoherencia('nota-coherencia-local', modoCoaliciones, null);

        if (chartInstancia) {
            chartInstancia.destroy();
            chartInstancia = null;
        }
        return;
    }

    const tieneProy = Boolean(datos.proyeccion && datos.num_votos_validos > 0);

    if (!tieneProy) {
        if (btnProy) btnProy.style.display = 'none';
        if (contenedorMeta) contenedorMeta.style.display = 'none';
        modoProyeccion = false;
    } else {
        if (btnProy) btnProy.style.display = 'inline-block';
        if (modoProyeccion && datos.proyeccion.meta_ganar > 0) {
            contenedorMeta.style.display = 'block';
            metaValor.innerText = datos.proyeccion.meta_ganar.toLocaleString();
        } else {
            contenedorMeta.style.display = 'none';
        }
    }

    const fuente = modoProyeccion ? datos.proyeccion : datos;
    const serie = obtenerSerieGrafica(datos, modoCoaliciones, modoProyeccion);
    actualizarNotaCoherencia('nota-coherencia-local', modoCoaliciones, serie.infoCoalicion);

    const cont = document.getElementById('local-dynamic-content');
    cont.classList.remove('fade-efecto');
    void cont.offsetWidth;
    cont.classList.add('fade-efecto');

    animarContador(document.getElementById('stat-casillas'), fuente.casillas);
    animarContador(document.getElementById('stat-nominal'), fuente.lista_nominal);
    animarContador(document.getElementById('stat-votos'), fuente.num_votos_validos);
    animarContador(document.getElementById('stat-participacion'), parseFloat(fuente.participacion) || 0, { sufijo: '%' });

    document.getElementById('barra-participacion-local').style.width = Math.min(parseFloat(fuente.participacion) || 0, 100) + '%';

    const prefijo = modoProyeccion ? 'Proyectado: ' : 'Ganador: ';
    const elGanador = document.getElementById('stat-ganador');
    elGanador.innerHTML = `<span>${prefijo}${serie.ganadorTexto}</span>`;
    destellar(elGanador);

    if (chartInstancia) chartInstancia.destroy();
    const ctx = document.getElementById('grafica-principal').getContext('2d');

    const borderColors = serie.etiquetas.map(p => p === serie.partidoResaltado ? colorOro : 'transparent');
    const borderWidths = serie.etiquetas.map(p => p === serie.partidoResaltado ? 3 : 0);

    const hayMeta = modoProyeccion && Boolean(datos.proyeccion && datos.proyeccion.meta_ganar > 0);
    const metaVal = hayMeta ? datos.proyeccion.meta_ganar : 0;
    const maxVoto = serie.valores.length > 0 ? Math.max(...serie.valores.map(Number)) : 0;
    const maxEscala = Math.max(maxVoto, metaVal) * 1.22;

    chartInstancia = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: serie.etiquetas,
            datasets: [{
                data: serie.valores,
                backgroundColor: serie.colores,
                borderColor: borderColors,
                borderWidth: borderWidths,
                borderRadius: 6,
                borderSkipped: false,
                barPercentage: modoCoaliciones ? 0.45 : 0.62,
                categoryPercentage: modoCoaliciones ? 0.68 : 0.82,
                minBarLength: 6
            }]
        },
        options: {
            indexAxis: 'x',
            responsive: true,
            maintainAspectRatio: false,
            layout: { padding: { top: hayMeta ? 32 : 20, bottom: 2 } },
            plugins: {
                legend: { display: false },
                tooltip: tooltipInstitucional(),
                valoresBarra: { display: true, color: '#0F172A' },
                lineaMeta: { display: hayMeta, value: metaVal, label: 'Meta 50%+1', color: colorOro }
            },
            scales: {
                y: { display: false, grid: { display: false }, beginAtZero: true, suggestedMax: maxEscala },
                x: { display: true, ticks: { color: '#0F172A', font: { size: 10.5, weight: '700' }, autoSkip: false }, grid: { display: false } }
            },
            animation: { duration: 600, easing: 'easeOutQuart' }
        }
    });

    setTimeout(() => {
        if (chartInstancia) chartInstancia.resize();
    }, 80);
}

function cargarDatosEstado() {
    fetch(`/api/estado/totales/?factor_escucha=${factorSentimientoGlobal}`)
        .then(res => res.json())
        .then(data => {
            if (data && !data.error) {
                datosEstadoTotales = data;
                ganadoresMunicipiosHist = data.ganadores_historicos || {};
                ganadoresMunicipiosProy = data.ganadores_proyectados || {};
                isTotalesEstadoLoaded = true;
                renderizarSidebarGlobal();
                colorearMapaMunicipios();
            }
        })
        .catch(err => console.error(err));
}

function renderizarSidebarGlobal() {
    const origen = (nivelVistaActual === 'municipio_mapa_secciones' && datosMunicipioActual)
        ? datosMunicipioActual
        : datosEstadoTotales;

    const datos = extraerBloqueGubernatura(origen);
    if (!datos) return;

    const btnProyG = document.getElementById('btn-toggle-proyeccion-global');
    const contMetaG = document.getElementById('g-stat-meta-container');
    const metaValG = document.getElementById('g-stat-meta');

    const tieneProy = Boolean(datos.proyeccion && datos.num_votos_validos > 0);
    if (!tieneProy) {
        if (btnProyG) btnProyG.style.display = 'none';
        if (contMetaG) contMetaG.style.display = 'none';
        modoProyeccionGlobal = false;
    } else {
        if (btnProyG) btnProyG.style.display = 'inline-block';
        if (modoProyeccionGlobal && datos.proyeccion.meta_ganar > 0) {
            contMetaG.style.display = 'block';
            metaValG.innerText = datos.proyeccion.meta_ganar.toLocaleString();
        } else {
            contMetaG.style.display = 'none';
        }
    }

    const fuente = modoProyeccionGlobal ? datos.proyeccion : datos;
    const serie = obtenerSerieGrafica(datos, modoCoalicionesGlobal, modoProyeccionGlobal);
    actualizarNotaCoherencia('nota-coherencia-global', modoCoalicionesGlobal, serie.infoCoalicion);

    animarContador(document.getElementById('g-stat-casillas'), fuente.casillas);
    animarContador(document.getElementById('g-stat-nominal'), fuente.lista_nominal);
    animarContador(document.getElementById('g-stat-votos'), fuente.num_votos_validos);
    animarContador(document.getElementById('g-stat-participacion'), parseFloat(fuente.participacion) || 0, { sufijo: '%' });

    document.getElementById('barra-participacion-global').style.width = Math.min(parseFloat(fuente.participacion) || 0, 100) + '%';

    const prefijoG = modoProyeccionGlobal ? 'Proyectado: ' : 'Ganador: ';
    const elGanG = document.getElementById('g-stat-ganador');
    elGanG.innerHTML = `<span>${prefijoG}${serie.ganadorTexto}</span>`;
    destellar(elGanG);

    if (chartGlobalInstancia) chartGlobalInstancia.destroy();
    const ctxGlobal = document.getElementById('grafica-global').getContext('2d');

    const borderColorsG = serie.etiquetas.map(p => p === serie.partidoResaltado ? colorOro : 'transparent');
    const borderWidthsG = serie.etiquetas.map(p => p === serie.partidoResaltado ? 3 : 0);

    const hayMetaG = modoProyeccionGlobal && Boolean(datos.proyeccion && datos.proyeccion.meta_ganar > 0);
    const metaValAbsG = hayMetaG ? datos.proyeccion.meta_ganar : 0;
    const maxVotoG = serie.valores.length > 0 ? Math.max(...serie.valores.map(Number)) : 0;
    const maxEscalaX = Math.max(maxVotoG, metaValAbsG) * 1.18;

    chartGlobalInstancia = new Chart(ctxGlobal, {
        type: 'bar',
        data: {
            labels: serie.etiquetas,
            datasets: [{
                data: serie.valores,
                backgroundColor: serie.colores,
                borderColor: borderColorsG,
                borderWidth: borderWidthsG,
                borderRadius: 6,
                borderSkipped: false,
                barPercentage: modoCoalicionesGlobal ? 0.5 : 0.72,
                categoryPercentage: modoCoalicionesGlobal ? 0.7 : 0.82,
                minBarLength: 6
            }]
        },
        options: {
            indexAxis: 'y',
            responsive: true,
            maintainAspectRatio: false,
            layout: { padding: { right: 58, top: 26, bottom: 4 } },
            plugins: {
                legend: { display: false },
                tooltip: tooltipInstitucional(),
                valoresBarra: { display: true, color: '#0F172A' },
                lineaMeta: { display: hayMetaG, value: metaValAbsG, label: 'Meta 50%+1', color: colorOro }
            },
            scales: {
                x: { display: false, grid: { display: false }, beginAtZero: true, suggestedMax: maxEscalaX },
                y: { display: true, ticks: { color: '#0F172A', font: { size: 10.5, weight: '800' } }, grid: { display: false } }
            },
            animation: { duration: 600, easing: 'easeOutQuart' }
        }
    });

    requestAnimationFrame(() => {
        if (chartGlobalInstancia) chartGlobalInstancia.resize();
    });
}

// =====================================================================
// ESCUCHA SOCIAL (7 CANDIDATOS): POSITIVO VS NEGATIVO + CARRUSEL
// =====================================================================
function procesarArchivosEscucha7(e) {
    const files = e.target.files;
    if (!files || files.length !== 7) {
        alert("Debes seleccionar exactamente los 7 archivos Excel correspondientes a los 7 candidatos.");
        e.target.value = '';
        return;
    }

    document.getElementById('loading-overlay').style.display = 'flex';
    const formData = new FormData();
    for (let i = 0; i < files.length; i++) {
        formData.append('files', files[i]);
    }

    csrfFetch('/api/procesar-escucha/', { method: 'POST', body: formData })
        .then(r => r.json())
        .then(res => {
            if (res.status === 'ok') {
                datosEscuchaProcesados = res.data;
                factorSentimientoGlobal = res.factor_global || 0.6;
                renderizarResumen7Candidatos();
                cargarDatosEstado();
                mostrarToast("Escucha social de los 7 candidatos actualizada");
            } else {
                alert("Error al procesar: " + (res.error || 'Verifica los archivos'));
            }
        })
        .catch(err => {
            console.error(err);
            alert("Error de conexión al procesar los 7 archivos.");
        })
        .finally(() => {
            document.getElementById('loading-overlay').style.display = 'none';
            e.target.value = '';
        });
}

function renderizarResumen7Candidatos() {
    if (!Array.isArray(datosEscuchaProcesados) || datosEscuchaProcesados.length === 0) return;

    document.getElementById('escucha-vacio').style.display = 'none';
    const cont = document.getElementById('escucha-contenido');
    cont.style.display = 'flex';

    const canvas = document.getElementById('grafica-escucha-principal');
    if (!canvas) return;

    const ordenados = [...datosEscuchaProcesados].sort(
        (a, b) => (b.metricas['Número de positivos'] || 0) - (a.metricas['Número de positivos'] || 0)
    );

    const etiquetasCortas = ordenados.map(c => nombreCortoCandidato(c.candidato));
    const nombresCompletos = ordenados.map(c => limpiarNombreCandidato(c.candidato));
    const positivos = ordenados.map(c => c.metricas['Número de positivos'] || 0);
    const negativos = ordenados.map(c => c.metricas['Número de negativos'] || 0);
    const maxValor = Math.max(...positivos, ...negativos, 10) * 1.22;

    if (chartEscuchaPrincipal) chartEscuchaPrincipal.destroy();
    const ctx = canvas.getContext('2d');

    chartEscuchaPrincipal = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: etiquetasCortas,
            datasets: [
                {
                    label: 'Positivos',
                    data: positivos,
                    backgroundColor: '#10B981',
                    borderRadius: 5,
                    barPercentage: 0.78,
                    categoryPercentage: 0.74
                },
                {
                    label: 'Negativos',
                    data: negativos,
                    backgroundColor: '#EF4444',
                    borderRadius: 5,
                    barPercentage: 0.78,
                    categoryPercentage: 0.74
                }
            ]
        },
        options: {
            indexAxis: 'y',
            responsive: true,
            maintainAspectRatio: false,
            layout: { padding: { right: 34, top: 4, bottom: 2 } },
            plugins: {
                legend: {
                    position: 'top',
                    align: 'end',
                    labels: {
                        usePointStyle: true,
                        pointStyle: 'circle',
                        boxWidth: 8,
                        font: { family: 'Montserrat', size: 10.5, weight: '700' },
                        color: '#0B192C'
                    }
                },
                tooltip: {
                    backgroundColor: '#0B192C',
                    titleFont: { family: 'Montserrat', size: 11.5, weight: '700' },
                    bodyFont: { family: 'Montserrat', size: 11, weight: '600' },
                    padding: 10,
                    cornerRadius: 8,
                    callbacks: {
                        title: (items) => nombresCompletos[items[0].dataIndex],
                        label: (item) => `${item.dataset.label}: ${Number(item.raw).toLocaleString()}`
                    }
                },
                valoresBarra: { display: true, color: '#0F172A' }
            },
            scales: {
                x: {
                    display: false,
                    beginAtZero: true,
                    suggestedMax: maxValor
                },
                y: {
                    grid: { display: false },
                    ticks: {
                        color: '#0B192C',
                        font: { family: 'Montserrat', size: 10, weight: '700' }
                    }
                }
            }
        }
    });
}

function abrirModalCarruselEscucha() {
    const modal = document.getElementById('modal-carrusel-escucha');
    modal.classList.add('active');

    const vacioEl = document.getElementById('carrusel-vacio-modal');
    const activoEl = document.getElementById('carrusel-contenedor-activo');

    if (!Array.isArray(datosEscuchaProcesados) || datosEscuchaProcesados.length < 7) {
        vacioEl.style.display = 'flex';
        activoEl.style.display = 'none';
        return;
    }

    vacioEl.style.display = 'none';
    activoEl.style.display = 'block';
    construirSlidesCarrusel7();
}

function cerrarModalCarruselEscucha() {
    document.getElementById('modal-carrusel-escucha').classList.remove('active');
}

function construirSlidesCarrusel7() {
    chartsCarruselInstancias.forEach(ch => ch.destroy());
    chartsCarruselInstancias = [];

    const track = document.getElementById('carrusel-track');
    const dotsWrap = document.getElementById('carrusel-dots');
    track.innerHTML = '';
    dotsWrap.innerHTML = '';

    const metricasSecundarias = Object.keys(datosEscuchaProcesados[0].metricas || {}).filter(
        m => m !== 'Número de positivos' && m !== 'Número de negativos'
    );

    const slidesConfig = metricasSecundarias.map((metrica, idx) => ({
        titulo: metrica,
        badge: `Métrica ${idx + 1} de ${metricasSecundarias.length}`,
        metrica
    }));

    totalSlidesCarrusel = slidesConfig.length;
    indiceCarruselActual = 0;

    slidesConfig.forEach((cfg, idx) => {
        const canvasId = `chart-carrusel-slide-${idx}`;
        const slide = document.createElement('div');
        slide.className = 'carrusel-slide';
        slide.innerHTML = `
            <div class="carrusel-slide-header">
                <span class="carrusel-slide-title">${cfg.titulo}</span>
                <span class="carrusel-slide-badge">${cfg.badge}</span>
            </div>
            <div class="carrusel-canvas-box">
                <canvas id="${canvasId}"></canvas>
            </div>
        `;
        track.appendChild(slide);

        const dot = document.createElement('button');
        dot.type = 'button';
        dot.className = 'carrusel-dot' + (idx === 0 ? ' activo' : '');
        dot.setAttribute('aria-label', `Ir a gráfica ${idx + 1}`);
        dot.addEventListener('click', () => irASlideCarrusel(idx));
        dotsWrap.appendChild(dot);

        const ranking = datosEscuchaProcesados
            .map((c, i) => ({
                nombre: limpiarNombreCandidato(c.candidato),
                valor: Number(c.metricas[cfg.metrica]) || 0,
                color: COLORES_7_CANDIDATOS[i % COLORES_7_CANDIDATOS.length]
            }))
            .sort((a, b) => b.valor - a.valor);

        const maxVal = Math.max(...ranking.map(r => r.valor), 10) * 1.2;
        const ctx = document.getElementById(canvasId).getContext('2d');

        const chart = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: ranking.map(r => r.nombre),
                datasets: [{
                    label: cfg.metrica,
                    data: ranking.map(r => r.valor),
                    backgroundColor: ranking.map((r, pos) => pos === 0 ? '#0B192C' : (pos === 1 ? '#C5A059' : '#475569')),
                    borderRadius: 6,
                    barPercentage: 0.65,
                    categoryPercentage: 0.8
                }]
            },
            options: {
                indexAxis: 'y',
                responsive: true,
                maintainAspectRatio: false,
                layout: { padding: { right: 64, top: 8, bottom: 8 } },
                plugins: {
                    legend: { display: false },
                    tooltip: tooltipInstitucional(''),
                    valoresBarra: { display: true, color: '#0B192C' }
                },
                scales: {
                    x: {
                        display: false,
                        beginAtZero: true,
                        suggestedMax: maxVal
                    },
                    y: {
                        grid: { display: false },
                        ticks: {
                            color: '#0B192C',
                            font: { family: 'Montserrat', size: 11, weight: '700' }
                        }
                    }
                }
            }
        });
        chartsCarruselInstancias.push(chart);
    });

    actualizarPosicionCarrusel();
}

function moverCarrusel(delta) {
    if (totalSlidesCarrusel === 0) return;
    indiceCarruselActual = (indiceCarruselActual + delta + totalSlidesCarrusel) % totalSlidesCarrusel;
    actualizarPosicionCarrusel();
}

function irASlideCarrusel(idx) {
    indiceCarruselActual = idx;
    actualizarPosicionCarrusel();
}

function actualizarPosicionCarrusel() {
    const track = document.getElementById('carrusel-track');
    if (track) {
        track.style.transform = `translateX(-${indiceCarruselActual * 100}%)`;
    }
    const dots = document.querySelectorAll('.carrusel-dot');
    dots.forEach((d, i) => {
        d.className = 'carrusel-dot' + (i === indiceCarruselActual ? ' activo' : '');
    });
    if (chartsCarruselInstancias[indiceCarruselActual]) {
        setTimeout(() => chartsCarruselInstancias[indiceCarruselActual].resize(), 60);
    }
}

function configurarArrastreCarrusel() {
    const viewport = document.getElementById('carrusel-viewport');
    if (!viewport) return;

    let startX = 0;
    let isDragging = false;

    viewport.addEventListener('pointerdown', (e) => {
        isDragging = true;
        startX = e.clientX;
    });

    viewport.addEventListener('pointerup', (e) => {
        if (!isDragging) return;
        isDragging = false;
        const diffX = e.clientX - startX;
        if (Math.abs(diffX) > 55) {
            if (diffX < 0) moverCarrusel(1);
            else moverCarrusel(-1);
        }
    });

    viewport.addEventListener('pointerleave', () => {
        isDragging = false;
    });
}

// =====================================================================
// PROMOVIDOS TERRITORIALES
// =====================================================================
function cargarTablaPromovidos() {
    const params = new URLSearchParams();
    if (municipioActivoCve) params.append('municipio', municipioActivoCve);
    if (nivelVistaActual === 'seccion_detalle' && seccionActivaNumero) params.append('seccion', seccionActivaNumero);

    const qs = params.toString() ? `?${params.toString()}` : '';
    fetch(`/api/promovidos/${qs}`)
        .then(res => res.json())
        .then(data => {
            const lista = Array.isArray(data) ? data : [];
            const tbodyMini = document.getElementById('tabla-promovidos-body');
            const tbodyModal = document.getElementById('modal-tabla-body');
            const contador = document.getElementById('contador-promovidos-mini');

            if (contador) contador.innerText = lista.length;
            if (!tbodyMini || !tbodyModal) return;

            tbodyMini.innerHTML = '';
            tbodyModal.innerHTML = '';

            if (lista.length === 0) {
                tbodyMini.innerHTML = `<tr><td colspan="3" style="text-align:center; padding:14px; color:#64748b;">Sin promovidos registrados en este nivel.</td></tr>`;
                tbodyModal.innerHTML = `<tr><td colspan="7" style="text-align:center; padding:24px; color:#64748b;">Sin promovidos registrados.</td></tr>`;
                return;
            }

            lista.slice(0, 5).forEach(p => {
                const ubi = p.seccion ? `${p.municipio || ''} · Sec ${p.seccion}` : (p.municipio || '-');
                tbodyMini.innerHTML += `<tr><td><b>${p.nombre}</b></td><td>${ubi}</td><td><b>${p.estatus || '-'}</b></td></tr>`;
            });

            lista.forEach(p => {
                const ubi = p.seccion ? `${p.municipio || ''} · Sec ${p.seccion}` : (p.municipio || '-');
                tbodyModal.innerHTML += `<tr><td><b>${p.nombre}</b></td><td>${p.telefono || '-'}</td><td>${p.municipio || '-'}</td><td>${p.seccion || '-'}</td><td>${p.medio || '-'}</td><td>${p.fecha || '-'}</td><td><b>${p.estatus || '-'}</b></td></tr>`;
            });
        })
        .catch(err => console.error(err));
}

function cambiarVistaMiniPromovidos(vista) {
    const btnLista = document.getElementById('tab-prom-mini-lista');
    const btnExcel = document.getElementById('tab-prom-mini-excel');
    const divLista = document.getElementById('vista-promovidos-lista');
    const divExcel = document.getElementById('vista-promovidos-excel');

    if (vista === 'excel') {
        btnLista.classList.remove('activo');
        btnExcel.classList.add('activo');
        divLista.style.display = 'none';
        divExcel.style.display = 'flex';
    } else {
        btnExcel.classList.remove('activo');
        btnLista.classList.add('activo');
        divExcel.style.display = 'none';
        divLista.style.display = 'block';
    }
}

function abrirModalPromovidosTab(tab) {
    document.getElementById('modal-promovidos').classList.add('active');
    cambiarTabModalPromovidos(tab || 'lista');
}

function cambiarTabModalPromovidos(tab) {
    ['lista', 'capturar', 'excel'].forEach(t => {
        const btn = document.getElementById(`tab-modal-prom-${t}`);
        const vista = document.getElementById(`vista-modal-prom-${t}`);
        if (!btn || !vista) return;
        if (t === tab) {
            btn.className = 'tab-btn activo';
            vista.style.display = 'block';
        } else {
            btn.className = 'tab-btn';
            vista.style.display = 'none';
        }
    });

    if (tab === 'capturar') {
        const inputMun = document.getElementById('prom-municipio');
        const inputSec = document.getElementById('prom-seccion');
        if (inputMun && municipioActivoCve && !inputMun.value) inputMun.value = municipioActivoCve;
        if (inputSec && seccionActivaNumero && !inputSec.value) inputSec.value = seccionActivaNumero;
    }
}

function guardarNuevoPromovido(e) {
    e.preventDefault();
    const formData = new FormData();
    formData.append('nombre_completo', document.getElementById('prom-nombre').value);
    formData.append('telefono_movil', document.getElementById('prom-telefono').value);
    formData.append('municipio', document.getElementById('prom-municipio').value);
    formData.append('seccion_electoral', document.getElementById('prom-seccion').value);
    formData.append('correo_electronico', document.getElementById('prom-correo').value);
    formData.append('red_social', document.getElementById('prom-red').value);
    formData.append('distrito_zona', document.getElementById('prom-distrito').value);
    formData.append('confirma_apoyo', document.getElementById('prom-confirma').value);
    formData.append('medio_contacto', document.getElementById('prom-medio').value);
    formData.append('responsable_captura', document.getElementById('prom-responsable').value);
    formData.append('direccion_completa', document.getElementById('prom-direccion').value);

    document.getElementById('loading-overlay').style.display = 'flex';
    csrfFetch('/api/guardar-promovido/', { method: 'POST', body: formData })
        .then(r => r.json())
        .then(data => {
            if (data.status === 'ok') {
                document.getElementById('form-nuevo-promovido').reset();
                cargarTablaPromovidos();
                cambiarTabModalPromovidos('lista');
                cargarDatosEstado();
                mostrarToast("Promovido guardado correctamente");
            } else {
                alert(data.msg || 'No se pudo guardar el promovido');
            }
        })
        .catch(err => console.error(err))
        .finally(() => {
            document.getElementById('loading-overlay').style.display = 'none';
        });
}

function subirArchivoPromovidos(file) {
    document.getElementById('loading-overlay').style.display = 'flex';
    const formData = new FormData();
    formData.append('file', file);
    if (municipioActivoCve) formData.append('municipio', municipioActivoCve);

    csrfFetch('/api/cargar-promovidos/', { method: 'POST', body: formData })
        .then(r => r.json())
        .then(data => {
            if (data.status === 'ok') {
                cargarTablaPromovidos();
                cargarDatosEstado();
                mostrarToast(data.mensaje || "Padrón importado");
            } else {
                alert(data.error || "Error al cargar el archivo");
            }
        })
        .catch(err => console.error(err))
        .finally(() => {
            document.getElementById('file-promovidos-global').value = '';
            document.getElementById('loading-overlay').style.display = 'none';
        });
}

function reiniciarPromovidos() {
    if (!confirm('¿Deseas vaciar el padrón de promovidos de esta vista?')) return;
    document.getElementById('loading-overlay').style.display = 'flex';
    const formData = new FormData();
    if (municipioActivoCve) formData.append('municipio', municipioActivoCve);

    csrfFetch('/api/reiniciar-promovidos/', { method: 'POST', body: formData })
        .then(r => r.json())
        .then(data => {
            if (data.status === 'ok') {
                cargarTablaPromovidos();
                cargarDatosEstado();
                mostrarToast("Padrón vaciado");
            }
        })
        .catch(err => console.error(err))
        .finally(() => {
            document.getElementById('loading-overlay').style.display = 'none';
        });
}

// =====================================================================
// GESTIÓN DE ENCUESTAS
// =====================================================================
function abrirModalEncuestas() {
    const alcEl = document.getElementById('modal-encuestas-alcance');
    if (alcEl) {
        alcEl.innerText = municipioActivoCve ? `(${municipioActivoNombre})` : '(Estatal)';
    }
    document.getElementById('modal-encuestas').classList.add('active');
    cambiarTabEncuestas('promedio');
}

function cerrarModalEncuestas() {
    document.getElementById('modal-encuestas').classList.remove('active');
    cancelarEdicion();
}

function cambiarTabEncuestas(tipo) {
    ['promedio', 'historial', 'agregar'].forEach(t => {
        const btn = document.getElementById(`tab-modal-${t}`);
        const vista = document.getElementById(`vista-modal-${t}`);
        if (!btn || !vista) return;
        if (t === tipo) {
            btn.className = 'tab-btn activo';
            vista.style.display = (t === 'historial') ? 'flex' : 'block';
        } else {
            btn.className = 'tab-btn';
            vista.style.display = 'none';
        }
    });

    if (tipo === 'promedio') cargarGraficaPromedioEncuestas();
    if (tipo === 'historial') cargarHistorialEncuestas();
}

function calcularSumaEncuesta() {
    const ids = ['enc-pan', 'enc-pri', 'enc-prd', 'enc-pvem', 'enc-pt', 'enc-mc', 'enc-morena', 'enc-naem', 'enc-indecisos'];
    let total = 0;
    ids.forEach(id => {
        total += parseFloat(document.getElementById(id).value || 0);
    });
    const elTotal = document.getElementById('total-encuesta');
    elTotal.innerText = `Total: ${total.toFixed(1)}%`;
    elTotal.className = 'total-encuesta-pill ' + (Math.abs(total - 100.0) < 0.05 ? 'total-encuesta-valido' : 'total-encuesta-invalido');
}

function guardarNuevaEncuesta() {
    const formData = new FormData();
    const idEdicion = document.getElementById('enc-id').value;
    if (idEdicion) formData.append('id', idEdicion);
    if (municipioActivoCve) formData.append('municipio', municipioActivoCve);

    formData.append('casa_encuestadora', document.getElementById('enc-casa').value);
    formData.append('pan', document.getElementById('enc-pan').value);
    formData.append('pri', document.getElementById('enc-pri').value);
    formData.append('prd', document.getElementById('enc-prd').value);
    formData.append('pvem', document.getElementById('enc-pvem').value);
    formData.append('pt', document.getElementById('enc-pt').value);
    formData.append('mc', document.getElementById('enc-mc').value);
    formData.append('morena', document.getElementById('enc-morena').value);
    formData.append('naem', document.getElementById('enc-naem').value);
    formData.append('indecisos', document.getElementById('enc-indecisos').value);

    document.getElementById('loading-overlay').style.display = 'flex';
    csrfFetch('/api/guardar-encuesta/', { method: 'POST', body: formData })
        .then(r => r.json())
        .then(data => {
            if (data.status === 'ok') {
                cerrarModalEncuestas();
                cargarDatosEstado();
                mostrarToast("Encuesta guardada y proyecciones actualizadas");
            } else {
                alert(data.msg || 'Error al guardar encuesta');
            }
        })
        .catch(err => console.error(err))
        .finally(() => {
            document.getElementById('loading-overlay').style.display = 'none';
        });
}

function cargarHistorialEncuestas() {
    const tbody = document.getElementById('tabla-historial-body');
    const qs = municipioActivoCve ? `?municipio=${municipioActivoCve}` : '';

    fetch(`/api/historial-encuestas/${qs}`)
        .then(r => r.json())
        .then(data => {
            historialEncuestasCache = Array.isArray(data) ? data : [];
            tbody.innerHTML = '';
            const btnReiniciar = document.getElementById('btn-reiniciar-encuestas');
            if (btnReiniciar) btnReiniciar.disabled = historialEncuestasCache.length === 0;

            if (historialEncuestasCache.length === 0) {
                tbody.innerHTML = `<tr><td colspan="12" style="padding:18px; color:#64748b;">Aún no hay encuestas registradas.</td></tr>`;
                return;
            }

            historialEncuestasCache.forEach((e, idx) => {
                const tr = document.createElement('tr');
                tr.innerHTML = `
                    <td>${e.fecha}</td><td><b>${e.casa}</b></td>
                    <td>${e.pan}%</td><td>${e.pri}%</td><td>${e.prd}%</td><td>${e.pvem}%</td>
                    <td>${e.pt}%</td><td>${e.mc}%</td><td>${e.morena}%</td><td>${e.naem}%</td>
                    <td>${e.indecisos}%</td>
                    <td>
                        <button type="button" class="btn-editar-enc" data-idx="${idx}">Editar</button>
                        <button type="button" class="btn-eliminar-enc" data-id="${e.id}">Borrar</button>
                    </td>
                `;
                tbody.appendChild(tr);
            });

            tbody.querySelectorAll('.btn-editar-enc').forEach(btn => {
                btn.addEventListener('click', () => editarEncuesta(historialEncuestasCache[Number(btn.getAttribute('data-idx'))]));
            });

            tbody.querySelectorAll('.btn-eliminar-enc').forEach(btn => {
                btn.addEventListener('click', () => eliminarEncuesta(Number(btn.getAttribute('data-id'))));
            });
        })
        .catch(err => console.error(err));
}

function editarEncuesta(enc) {
    document.getElementById('enc-id').value = enc.id;
    document.getElementById('enc-casa').value = enc.casa;
    document.getElementById('enc-pan').value = enc.pan;
    document.getElementById('enc-pri').value = enc.pri;
    document.getElementById('enc-prd').value = enc.prd;
    document.getElementById('enc-pvem').value = enc.pvem;
    document.getElementById('enc-pt').value = enc.pt;
    document.getElementById('enc-mc').value = enc.mc;
    document.getElementById('enc-morena').value = enc.morena;
    document.getElementById('enc-naem').value = enc.naem;
    document.getElementById('enc-indecisos').value = enc.indecisos;
    document.getElementById('btn-cancelar-edicion').style.display = 'inline-block';
    calcularSumaEncuesta();
    cambiarTabEncuestas('agregar');
}

function cancelarEdicion() {
    document.getElementById('form-encuesta').reset();
    document.getElementById('enc-id').value = '';
    document.getElementById('btn-cancelar-edicion').style.display = 'none';
    calcularSumaEncuesta();
}

function eliminarEncuesta(id) {
    if (!confirm('¿Deseas eliminar esta encuesta?')) return;
    const fd = new FormData();
    fd.append('id', id);
    csrfFetch('/api/eliminar-encuesta/', { method: 'POST', body: fd })
        .then(r => r.json())
        .then(data => {
            if (data.status === 'ok') {
                cargarHistorialEncuestas();
                cargarDatosEstado();
            }
        });
}

function reiniciarEncuestas() {
    if (!confirm('¿Deseas eliminar todas las encuestas de este nivel?')) return;
    const fd = new FormData();
    if (municipioActivoCve) fd.append('municipio', municipioActivoCve);
    csrfFetch('/api/reiniciar-encuestas/', { method: 'POST', body: fd })
        .then(r => r.json())
        .then(data => {
            if (data.status === 'ok') {
                cargarHistorialEncuestas();
                cargarDatosEstado();
            }
        });
}

function cargarGraficaPromedioEncuestas() {
    const qs = municipioActivoCve ? `?municipio=${municipioActivoCve}` : '';
    fetch(`/api/promedio-encuestas/${qs}`)
        .then(r => r.json())
        .then(data => {
            const etiquetas = ['PAN', 'PRI', 'PRD', 'PVEM', 'PT', 'MC', 'MORENA', 'NAEM', 'Indecisos'];
            const valores = etiquetas.map(k => Number(data[k.toLowerCase()]) || 0);
            const suma = valores.reduce((a, b) => a + b, 0);

            const wrap = document.querySelector('#vista-modal-promedio .grafica-modal');
            const vacio = document.getElementById('promedio-vacio');

            if (suma === 0) {
                if (chartEncuestas) {
                    chartEncuestas.destroy();
                    chartEncuestas = null;
                }
                if (wrap) wrap.style.display = 'none';
                if (vacio) vacio.style.display = 'flex';
                return;
            }

            if (wrap) wrap.style.display = 'block';
            if (vacio) vacio.style.display = 'none';

            if (chartEncuestas) chartEncuestas.destroy();
            const ctx = document.getElementById('grafica-encuestas').getContext('2d');
            const bg = etiquetas.map(p => p === 'Indecisos' ? '#94A3B8' : (coloresPartidos[p] || '#64748b'));

            chartEncuestas = new Chart(ctx, {
                type: 'bar',
                data: {
                    labels: etiquetas,
                    datasets: [{
                        data: valores,
                        backgroundColor: bg,
                        borderRadius: 6
                    }]
                },
                options: {
                    indexAxis: 'y',
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: { legend: { display: false } },
                    scales: {
                        x: { min: 0, max: 100 },
                        y: { ticks: { font: { size: 10.5, weight: '700' } } }
                    }
                }
            });
        })
        .catch(err => console.error(err));
}
