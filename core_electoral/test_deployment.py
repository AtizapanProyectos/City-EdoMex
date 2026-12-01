from django.test import Client, TestCase, override_settings
import re
from urllib.parse import urlsplit


@override_settings(
    DEBUG=False, SECRET_KEY='deployment-test-key-only-not-a-production-secret',
    ALLOWED_HOSTS=['testserver'], APP_LOGIN_USERNAME='deployment-user',
    APP_LOGIN_PASSWORD='test-password', CSRF_TRUSTED_ORIGINS=['https://testserver'],
    SESSION_COOKIE_SECURE=True, CSRF_COOKIE_SECURE=True, SECURE_SSL_REDIRECT=True,
)
class DeploymentTests(TestCase):
    def setUp(self):
        self.client = Client(enforce_csrf_checks=True)

    def login(self):
        self.client.get('/login/', secure=True)
        token = self.client.cookies['csrftoken'].value
        response = self.client.post('/login/', {
            'usuario': 'deployment-user', 'password': 'test-password',
            'csrfmiddlewaretoken': token,
        }, secure=True, HTTP_ORIGIN='https://testserver')
        self.assertRedirects(response, '/', fetch_redirect_response=False)
        return token

    def test_environment_login_and_secure_cookies(self):
        self.login()
        self.assertTrue(self.client.session['autenticado'])
        self.assertTrue(self.client.cookies['sessionid']['secure'])
        self.assertTrue(self.client.cookies['csrftoken']['secure'])
        self.assertEqual(self.client.get('/', secure=True).status_code, 200)

    def test_api_requires_session(self):
        self.assertEqual(self.client.get('/api/promovidos/', secure=True).status_code, 401)

    def test_static_assets_are_served_in_production(self):
        self.login()
        for page in ('/login/', '/'):
            response = self.client.get(page, secure=True)
            for asset in re.findall(r'''(?:src|href)=["'](/static/[^"']+)''', response.content.decode()):
                with self.subTest(asset=asset):
                    static_response = self.client.get(urlsplit(asset).path, secure=True)
                    self.assertEqual(static_response.status_code, 200)
                    static_response.close()

    def test_csrf_rejects_missing_token_and_untrusted_origin(self):
        self.login()
        self.client.get('/', secure=True)
        token = self.client.cookies['csrftoken'].value
        endpoint = '/api/reiniciar-encuestas/'
        self.assertEqual(self.client.post(endpoint, secure=True).status_code, 403)
        self.assertEqual(self.client.post(endpoint, secure=True,
            HTTP_X_CSRFTOKEN=token, HTTP_ORIGIN='https://untrusted.example').status_code, 403)
        self.assertEqual(self.client.post(endpoint, secure=True,
            HTTP_X_CSRFTOKEN=token, HTTP_ORIGIN='https://testserver').status_code, 200)

    def test_https_proxy_and_allowed_host(self):
        self.assertEqual(self.client.get('/login/', HTTP_X_FORWARDED_PROTO='https').status_code, 200)
        self.assertEqual(self.client.get('/login/', secure=True, HTTP_HOST='bad.example').status_code, 400)

    def test_session_and_social_state_survive_new_client(self):
        self.login()
        session = self.client.session
        session['escucha_7_candidatos'] = [{'nombre': 'Persistencia', 'metricas': {}}]
        session['factor_escucha_global'] = 0.62
        session.save()
        other = Client()
        other.cookies = self.client.cookies
        response = other.get('/api/escucha-social/', secure=True)
        self.assertEqual(response.json()['data'][0]['nombre'], 'Persistencia')
