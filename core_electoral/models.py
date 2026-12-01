from django.db import models

class Municipio(models.Model):
    cve_mun = models.IntegerField(unique=True, primary_key=True, help_text="Clave INEGI/IEEM (Ej. 13 Atizapán, 57 Naucalpan)")
    nombre = models.CharField(max_length=150)
    region = models.CharField(max_length=100, blank=True, null=True)
    tiene_secciones_geojson = models.BooleanField(default=False, help_text="Indica si ya cuenta con mapa seccional cargado")

    class Meta:
        ordering = ['cve_mun']

    def __str__(self):
        return f"{self.cve_mun} - {self.nombre}"


class VotacionMunicipalAyuntamiento(models.Model):
    municipio = models.OneToOneField(Municipio, on_delete=models.CASCADE, primary_key=True, related_name='ayuntamiento_municipal')
    casillas = models.IntegerField(default=0)
    pan = models.IntegerField(default=0)
    pri = models.IntegerField(default=0)
    prd = models.IntegerField(default=0)
    pvem = models.IntegerField(default=0)
    pt = models.IntegerField(default=0)
    mc = models.IntegerField(default=0)
    morena = models.IntegerField(default=0)
    naem = models.IntegerField(default=0)
    num_votos_validos = models.IntegerField(default=0)
    lista_nominal = models.IntegerField(default=0)
    partido_ganador = models.CharField(max_length=50, blank=True)
    participacion = models.DecimalField(max_digits=5, decimal_places=2, default=0)

    def __str__(self):
        return f"Ayuntamiento Municipal - {self.municipio.nombre}"


class VotacionMunicipalDiputacion(models.Model):
    municipio = models.OneToOneField(Municipio, on_delete=models.CASCADE, primary_key=True, related_name='diputacion_municipal')
    casillas = models.IntegerField(default=0)
    pan = models.IntegerField(default=0)
    pri = models.IntegerField(default=0)
    prd = models.IntegerField(default=0)
    pvem = models.IntegerField(default=0)
    pt = models.IntegerField(default=0)
    mc = models.IntegerField(default=0)
    morena = models.IntegerField(default=0)
    naem = models.IntegerField(default=0)
    num_votos_validos = models.IntegerField(default=0)
    lista_nominal = models.IntegerField(default=0)
    partido_ganador = models.CharField(max_length=50, blank=True)
    participacion = models.DecimalField(max_digits=5, decimal_places=2, default=0)

    def __str__(self):
        return f"Diputación Municipal - {self.municipio.nombre}"


class VotacionSeccionalAyuntamiento(models.Model):
    municipio = models.ForeignKey(Municipio, on_delete=models.CASCADE, related_name='secciones_ayuntamiento')
    seccion = models.IntegerField()
    casillas = models.IntegerField(default=0)
    pan = models.IntegerField(default=0)
    pri = models.IntegerField(default=0)
    prd = models.IntegerField(default=0)
    pvem = models.IntegerField(default=0)
    pt = models.IntegerField(default=0)
    mc = models.IntegerField(default=0)
    morena = models.IntegerField(default=0)
    naem = models.IntegerField(default=0)
    num_votos_validos = models.IntegerField(default=0)
    lista_nominal = models.IntegerField(default=0)
    partido_ganador = models.CharField(max_length=50, blank=True)
    participacion = models.DecimalField(max_digits=5, decimal_places=2, default=0)

    class Meta:
        unique_together = ('municipio', 'seccion')
        ordering = ['municipio', 'seccion']

    def __str__(self):
        return f"Ayuntamiento - {self.municipio.nombre} Sec. {self.seccion}"


class VotacionSeccionalDiputacion(models.Model):
    municipio = models.ForeignKey(Municipio, on_delete=models.CASCADE, related_name='secciones_diputacion')
    seccion = models.IntegerField()
    casillas = models.IntegerField(default=0)
    pan = models.IntegerField(default=0)
    pri = models.IntegerField(default=0)
    prd = models.IntegerField(default=0)
    pvem = models.IntegerField(default=0)
    pt = models.IntegerField(default=0)
    mc = models.IntegerField(default=0)
    morena = models.IntegerField(default=0)
    naem = models.IntegerField(default=0)
    num_votos_validos = models.IntegerField(default=0)
    lista_nominal = models.IntegerField(default=0)
    partido_ganador = models.CharField(max_length=50, blank=True)
    participacion = models.DecimalField(max_digits=5, decimal_places=2, default=0)

    class Meta:
        unique_together = ('municipio', 'seccion')
        ordering = ['municipio', 'seccion']

    def __str__(self):
        return f"Diputación - {self.municipio.nombre} Sec. {self.seccion}"


class Promovido(models.Model):
    municipio = models.ForeignKey(Municipio, on_delete=models.SET_NULL, null=True, blank=True, related_name='promovidos')
    nombre_completo = models.CharField(max_length=255)
    telefono_movil = models.CharField(max_length=20, blank=True, null=True)
    correo_electronico = models.EmailField(blank=True, null=True)
    facebook = models.CharField(max_length=255, blank=True, null=True)
    instagram = models.CharField(max_length=255, blank=True, null=True)
    direccion_completa = models.TextField(blank=True, null=True)
    seccion_electoral = models.IntegerField(blank=True, null=True)
    distrito_zona = models.CharField(max_length=100, blank=True, null=True)
    confirma_apoyo = models.CharField(max_length=2, default='Sí')
    medio_contacto = models.CharField(max_length=50, blank=True, null=True)
    responsable_captura = models.CharField(max_length=255, blank=True, null=True)
    fecha_registro = models.DateField(blank=True, null=True)
    estatus = models.CharField(max_length=50, blank=True, null=True)

    def __str__(self):
        mun = self.municipio.nombre if self.municipio else "Sin Municipio"
        return f"{self.nombre_completo} - {mun} (Sec. {self.seccion_electoral})"


class Encuesta(models.Model):
    municipio = models.ForeignKey(Municipio, on_delete=models.CASCADE, null=True, blank=True, help_text="Null = Encuesta General Estatal")
    casa_encuestadora = models.CharField(max_length=150, default="General")
    pan = models.DecimalField(max_digits=5, decimal_places=2, default=0)
    pri = models.DecimalField(max_digits=5, decimal_places=2, default=0)
    prd = models.DecimalField(max_digits=5, decimal_places=2, default=0)
    pvem = models.DecimalField(max_digits=5, decimal_places=2, default=0)
    pt = models.DecimalField(max_digits=5, decimal_places=2, default=0)
    mc = models.DecimalField(max_digits=5, decimal_places=2, default=0)
    morena = models.DecimalField(max_digits=5, decimal_places=2, default=0)
    naem = models.DecimalField(max_digits=5, decimal_places=2, default=0)
    indecisos = models.DecimalField(max_digits=5, decimal_places=2, default=0)
    fecha_registro = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        alcance = self.municipio.nombre if self.municipio else "Estatal"
        return f"{self.casa_encuestadora} ({alcance}) - {self.fecha_registro.strftime('%d/%m/%Y')}"
