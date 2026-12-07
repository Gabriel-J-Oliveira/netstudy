from django.conf import settings
from django.test import TestCase
from django.urls import reverse


class ExerciseListsPageTests(TestCase):
    def test_practice_exposes_a_truthful_first_generated_list_increment(self):
        response = self.client.get(reverse("learning:practice"))
        self.assertEqual(response.status_code, 200)
        for text in (
            "Montar minha lista", "Listas salvas automaticamente neste navegador",
            "Conceitual/visual ainda não", "multidisciplinar com Orchestrator ainda não",
            "1 · Comunicação na Camada 2", "2 · IPv4 e roteamento",
            "3 · Transporte e serviços", "4 · Diagnóstico integrado",
            "L2-02 · Uma saída ou várias?", "NAT/PAT existe como família avançada",
        ):
            self.assertContains(response, text)
        for value in ("IPV4", "VLAN", "TRUNK", "GATEWAY", "INTERVLAN", "ROUTES", "ICMP", "DHCP", "DNS"):
            self.assertContains(response, f'value="{value}"', html=False)
        for asset in (
            "exercise-list-registry.js", "exercise-list-engine.js", "exercise-list-attempts.js",
            "exercise-lists-ui.js", "exercise-lists.css",
        ):
            self.assertContains(response, asset)

    def test_existing_practice_families_and_routes_are_preserved(self):
        response = self.client.get(reverse("learning:practice"))
        for family in (
            "ipv4", "vlan-access", "trunk-8021q", "routing", "static-routing",
            "external-routing", "nat-pat", "services", "mixed",
        ):
            self.assertContains(response, f'data-practice-family="{family}"', html=False)
            self.assertContains(response, f'name="exercise" value="{family}"', html=False)
        self.assertContains(response, reverse("learning:l2_02_practice"))
        self.assertContains(response, reverse("learning:external_labs_catalog"))
        self.assertContains(response, reverse("learning:begin"))
        self.assertContains(response, reverse("learning:mac_activities"))
        self.assertContains(response, reverse("learning:rapid_fire_intro"))

    def test_list_reference_survives_lab_return_without_changing_attempt_engine(self):
        source = (settings.BASE_DIR / "static" / "js" / "integrated-lab.js").read_text(encoding="utf-8")
        for marker in (
            'for (const key of ["list", "listActivity"])',
            'returnUrl.searchParams.set("attempt", state.attempt.attemptId)',
            'returnUrl.hash = "exercise-lists"',
        ):
            self.assertIn(marker, source)
        attempt_engine = (settings.BASE_DIR / "static" / "js" / "integrated-lab-attempts.js").read_text(encoding="utf-8")
        self.assertIn('const KEY = "netstudy:attempts:v1"', attempt_engine)
        self.assertNotIn("exercise-lists", attempt_engine)
        self.assertIn('const KEY="netstudy:exercise-lists:v1"', (settings.BASE_DIR / "static" / "js" / "exercise-list-attempts.js").read_text(encoding="utf-8"))

    def test_list_controls_keep_keyboard_and_small_screen_support(self):
        response = self.client.get(reverse("learning:practice"))
        self.assertContains(response, 'data-exercise-list-status role="status" aria-live="polite"', html=False)
        css = (settings.BASE_DIR / "static" / "css" / "exercise-lists.css").read_text(encoding="utf-8")
        for marker in ("max-width:360px", ":focus-visible", "prefers-reduced-motion", "grid-template-columns:1fr"):
            self.assertIn(marker, css)
