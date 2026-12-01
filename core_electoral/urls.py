from django.urls import path
from . import views

urlpatterns = [
    # Vistas principales y autenticación
    path('', views.dashboard_view, name='dashboard'),
    path('login/', views.login_view, name='login'),
    path('logout/', views.logout_view, name='logout'),

    # Endpoints de resultados electorales (Gubernatura 2023)
    path('api/estado/totales/', views.api_estado_totales, name='api_estado_totales'),
    path('api/municipio/<int:cve_mun>/', views.api_detalle_municipio, name='api_detalle_municipio'),
    path('api/municipio/<int:cve_mun>/seccion/<int:seccion>/', views.api_detalle_seccion, name='api_detalle_seccion'),

    # Endpoints de Escucha Social (7 Candidatos)
    path('api/escucha-social/', views.api_escucha_social, name='api_escucha_social'),
    path('api/procesar-escucha/', views.api_procesar_escucha, name='api_procesar_escucha'),

    # Endpoints de Padrón de Promovidos
    path('api/promovidos/', views.api_promovidos, name='api_promovidos'),
    path('api/guardar-promovido/', views.api_guardar_promovido, name='api_guardar_promovido'),
    path('api/cargar-promovidos/', views.api_cargar_promovidos, name='api_cargar_promovidos'),
    path('api/reiniciar-promovidos/', views.api_reiniciar_promovidos, name='api_reiniciar_promovidos'),

    # Endpoints de Gestión de Encuestas
    path('api/promedio-encuestas/', views.api_promedio_encuestas, name='api_promedio_encuestas'),
    path('api/historial-encuestas/', views.api_historial_encuestas, name='api_historial_encuestas'),
    path('api/guardar-encuesta/', views.api_guardar_encuesta, name='api_guardar_encuesta'),
    path('api/eliminar-encuesta/', views.api_eliminar_encuesta, name='api_eliminar_encuesta'),
    path('api/reiniciar-encuestas/', views.api_reiniciar_encuestas, name='api_reiniciar_encuestas'),
]
