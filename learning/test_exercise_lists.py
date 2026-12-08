from django.conf import settings
from django.test import TestCase
from django.urls import reverse


class ExerciseListsPageTests(TestCase):
    def test_practice_exposes_a_truthful_first_generated_list_increment(self):
        response = self.client.get(reverse("learning:practice"))
        self.assertEqual(response.status_code, 200)
        for text in (
            "Montar minha lista", "Listas salvas automaticamente neste navegador",
            "Conceitual / visual", "Diagnóstico / prática", "Combinada",
            "Capacidade das tentativas da bancada", "Lista 1 — Comunicação na Camada 2",
            "1 · Comunicação na Camada 2", "2 · IPv4 e roteamento",
            "3 · Transporte e serviços", "4 · Diagnóstico integrado",
            "L2-02 · Uma saída ou várias?",
        ):
            self.assertContains(response, text)
        self.assertContains(response, 'data-list-topic-options', html=False)
        registry = (settings.BASE_DIR / "static" / "js" / "exercise-list-registry.js").read_text(encoding="utf-8")
        for value in ("IPV4", "VLAN", "TRUNK", "GATEWAY", "INTERVLAN", "ROUTES", "ICMP", "DHCP", "DNS"):
            self.assertIn(f'id:"{value}"', registry)
        for asset in (
            "exercise-list-registry.js", "exercise-list-engine.js", "exercise-list-attempts.js",
            "exercise-list-concept-engine-v1.js", "exercise-list-concept-engine.js", "exercise-lists-ui.js", "exercise-lists.css",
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
        lists_engine = (settings.BASE_DIR / "static" / "js" / "exercise-list-attempts.js").read_text(encoding="utf-8")
        self.assertIn('const KEY="netstudy:exercise-lists:v2"', lists_engine)
        self.assertIn('LEGACY_KEY="netstudy:exercise-lists:v1"', lists_engine)
        self.assertIn('const KEY = "netstudy:attempts:v1"', attempt_engine)

    def test_conceptual_generation_is_separate_and_versioned(self):
        registry = (settings.BASE_DIR / "static" / "js" / "exercise-list-registry.js").read_text(encoding="utf-8")
        composer = (settings.BASE_DIR / "static" / "js" / "exercise-list-engine.js").read_text(encoding="utf-8")
        ui = (settings.BASE_DIR / "static" / "js" / "exercise-lists-ui.js").read_text(encoding="utf-8")
        self.assertIn('REGISTRY_VERSION:"2"', registry)
        self.assertIn('concept("concept.ipv4.network-address"', registry)
        self.assertIn('concept("concept.trunk.allowed-vlans"', registry)
        self.assertIn('conceptSignature', composer)
        self.assertIn('data-list-recover', ui)
        self.assertIn('Recuperar mesma atividade', ui)
        page = self.client.get(reverse("learning:practice"))
        self.assertContains(page, "lists-v2-3")

    def test_concept_generator_versions_and_visual_interactions_are_loaded(self):
        page = self.client.get(reverse("learning:practice"))
        self.assertEqual(page.status_code, 200)
        html = page.content.decode("utf-8")
        self.assertLess(html.index("exercise-list-concept-engine-v1.js"), html.index("exercise-list-concept-engine.js"))
        attempts = (settings.BASE_DIR / "static" / "js" / "exercise-list-attempts.js").read_text(encoding="utf-8")
        ui = (settings.BASE_DIR / "static" / "js" / "exercise-lists-ui.js").read_text(encoding="utf-8")
        model = (settings.BASE_DIR / "static" / "js" / "integrated-lab-model.js").read_text(encoding="utf-8")
        lab = (settings.BASE_DIR / "static" / "js" / "integrated-lab.js").read_text(encoding="utf-8")
        self.assertIn("evaluateVersion(item.generatorVersion", attempts)
        self.assertIn("generateVersion(item.generatorVersion", ui)
        self.assertIn("exercise-concept-topology", ui)
        self.assertIn("exercise-arp-terminal", ui)
        self.assertIn("exercise-concept-frame", ui)
        self.assertIn("configureField", model)
        self.assertIn("model.configureField(state.bench,id,key,input.value)", lab)
        self.assertIn("state.result = null", lab)
        self.assertIn('progress.lastRun = null', lab)

    def test_list_controls_keep_keyboard_and_small_screen_support(self):
        response = self.client.get(reverse("learning:practice"))
        self.assertContains(response, 'data-exercise-list-status role="status" aria-live="polite"', html=False)
        css = (settings.BASE_DIR / "static" / "css" / "exercise-lists.css").read_text(encoding="utf-8")
        for marker in ("max-width:360px", ":focus-visible", "prefers-reduced-motion", "grid-template-columns:1fr", "exercise-concept-host.is-selectable"):
            self.assertIn(marker, css)
