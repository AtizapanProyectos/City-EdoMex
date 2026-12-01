document.addEventListener('DOMContentLoaded', function () {
    const mobileBreakpoint = window.matchMedia('(max-width: 1200px)');
    const navButtons = document.querySelectorAll('#mobile-navigation button');
    const legendToggle = document.getElementById('legend-toggle');
    const legendBody = document.getElementById('legend-body');

    function activarTabMovil(targetId) {
        if (!targetId) return;
        document.body.setAttribute('data-mobile-tab', targetId);

        navButtons.forEach(btn => {
            const esActivo = btn.getAttribute('data-target') === targetId;
            btn.setAttribute('aria-selected', String(esActivo));
        });

        window.scrollTo({ top: 0, behavior: 'instant' });

        if (targetId === 'mapa' && typeof window.refrescarMapaMovil === 'function') {
            setTimeout(() => window.refrescarMapaMovil(), 120);
        }

        if (typeof window.refrescarGraficasMovil === 'function') {
            setTimeout(() => window.refrescarGraficasMovil(), 150);
        }
    }

    window.activarTabMovil = activarTabMovil;

    function evaluarModoMovil() {
        if (mobileBreakpoint.matches) {
            document.body.classList.add('mobile-dashboard');
            const tabActual = document.body.getAttribute('data-mobile-tab') || 'mapa';
            activarTabMovil(tabActual);
            if (legendToggle && legendBody) {
                legendToggle.setAttribute('aria-expanded', 'false');
                legendBody.hidden = true;
            }
        } else {
            document.body.classList.remove('mobile-dashboard');
            document.body.removeAttribute('data-mobile-tab');
            if (legendToggle && legendBody) {
                legendToggle.setAttribute('aria-expanded', 'true');
                legendBody.hidden = false;
            }
            if (typeof window.refrescarMapaMovil === 'function') {
                setTimeout(() => window.refrescarMapaMovil(), 150);
            }
        }
    }

    evaluarModoMovil();
    mobileBreakpoint.addEventListener('change', evaluarModoMovil);

    if (legendToggle && legendBody) {
        legendToggle.addEventListener('click', function () {
            const expandido = this.getAttribute('aria-expanded') === 'true';
            this.setAttribute('aria-expanded', String(!expandido));
            legendBody.hidden = expandido;
        });
    }

    navButtons.forEach(btn => {
        btn.addEventListener('click', function () {
            const targetId = this.getAttribute('data-target');
            activarTabMovil(targetId);
        });
    });
});
