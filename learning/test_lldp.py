import json

from django.test import TestCase
from django.urls import reverse

from .curriculum import LESSONS
from .lldp_content import CHECKPOINT_QUESTIONS, RAPID_FIRE


class LldpCdpLessonTests(TestCase):
    def post_checkpoint(self, action, data=None):
        return self.client.post(reverse(f"learning:lldp_checkpoint_{action}"), data or {},
                                headers={"X-Requested-With": "XMLHttpRequest"})

    def test_lesson_position_page_and_public_content(self):
        keys = [lesson.key for lesson in LESSONS]
        self.assertEqual(keys[keys.index("LACP") + 1], "LLDP_CDP")
        self.assertEqual(keys[keys.index("LLDP_CDP") + 1], "GATEWAY")
        self.assertEqual(len(LESSONS), 22)
        response = self.client.get(reverse("learning:lldp_cdp_concept"))
        self.assertEqual(response.status_code, 200)
        for text in ("Quem está do outro lado do cabo?", "Chassis ID", "Port ID", "TTL",
                     "Tabela de vizinhos", "LLDP × CDP", "Transmitir e receber são escolhas independentes",
                     "Reúna tabelas locais para construir um mapa", "Rapid Fire", "LLDP/CDP"):
            self.assertContains(response, text)
        self.assertContains(response, reverse("learning:lacp_concept"))
        self.assertContains(response, reverse("learning:gateway_concept"))
        self.assertContains(response, "lldp-model.js?v=lldp-v1-4")
        self.assertContains(response, "lldp-concept.css?v=lldp-v1-3")
        self.assertContains(response, "lldp-tip-chassis-id")
        self.assertContains(response, 'data-checkpoint-panel', html=False)
        self.assertContains(response, 'aria-live="polite"', html=False)
        html = response.content.decode()
        self.assertNotIn('"answer_map"', html)
        self.assertNotIn('"expected":', html)
        self.assertNotIn('class="is-right"', html)
        self.assertEqual(len(RAPID_FIRE), 5)
        self.assertEqual(len(CHECKPOINT_QUESTIONS), 8)

    def test_rapid_fire_five_modes_are_deterministic_and_validate_inputs(self):
        endpoint = reverse("learning:lldp_rapid_fire_answer")
        cases = [
            ("fields", {"pairs": json.dumps({"chassis":"equipment", "port":"interface", "ttl":"validity"})}, True),
            ("ports", {"local_device":"admin", "local_port":"Gi0/24", "remote_device":"core", "remote_port":"Gi0/1"}, True),
            ("compatibility", {"scenario":"split-protocol", "prediction":"no-discovery"}, True),
            ("expiry", {"time":"15"}, True),
            ("rebuild", {"connection":"core-finance"}, True),
        ]
        for item, data, expected in cases:
            with self.subTest(item=item):
                response = self.client.post(endpoint, {"item": item, **data})
                self.assertEqual(response.status_code, 200)
                self.assertEqual(response.json()["correct"], expected)
        wrong = self.client.post(endpoint, {"item":"compatibility", "scenario":"split-protocol", "prediction":"discover"})
        self.assertFalse(wrong.json()["correct"])
        self.assertIn("Protocolos diferentes", wrong.json()["feedback"])
        invalid = self.client.post(endpoint, {"item":"ports", "local_device":"admin", "local_port":"fake", "remote_device":"core", "remote_port":"Gi0/1"})
        self.assertEqual(invalid.status_code, 400)
        self.assertIn("interfaces existentes", invalid.json()["feedback"])
        malformed = self.client.post(endpoint, {"item":"fields", "pairs":"[]"})
        self.assertEqual(malformed.status_code, 400)
        invalid_pair = self.client.post(endpoint, {"item":"fields", "pairs":json.dumps({"chassis":"anything", "port":"interface", "ttl":"validity"})})
        self.assertEqual(invalid_pair.status_code, 400)
        wrong_pair = self.client.post(endpoint, {"item":"fields", "pairs":json.dumps({"chassis":"validity", "port":"interface", "ttl":"equipment"})})
        self.assertEqual(wrong_pair.status_code, 200)
        self.assertEqual(set(wrong_pair.json()["wrong_ids"]), {"chassis", "ttl"})
        self.assertIn("identifica o equipamento", wrong_pair.json()["pair_feedback"]["chassis"])
        unknown = self.client.post(endpoint, {"item":"not-an-item"})
        self.assertEqual(unknown.status_code, 400)

    def test_checkpoint_ajax_progress_retry_completion_and_restart_are_isolated(self):
        page = self.client.get(reverse("learning:lldp_cdp_concept"))
        self.assertContains(page, "Iniciar checkpoint")
        started = self.post_checkpoint("start")
        self.assertEqual(started.status_code, 200)
        self.assertIn("Situação 1 de 8", started.json()["html"])
        bad = self.post_checkpoint("answer", {"answer":"mac"})
        self.assertFalse(bad.json()["correct"])
        self.assertEqual(self.client.session["lldp_cdp_checkpoint"]["current"], 1)
        self.assertIn("tabelas MAC e de rotas", bad.json()["html"])
        good = self.post_checkpoint("answer", {"answer":"neighbor"})
        self.assertTrue(good.json()["correct"])
        self.assertIn("Correto", good.json()["html"])
        self.assertEqual(self.client.session["lldp_cdp_checkpoint"]["current"], 1)
        self.post_checkpoint("next")
        self.assertEqual(self.client.session["lldp_cdp_checkpoint"]["current"], 2)
        # Existing LACP state is not coupled to this lesson's checkpoint.
        session = self.client.session
        session["lacp_checkpoint"] = {"current": 3, "answers": {"kept": {"correct": True}}}
        session.save()
        restarted = self.post_checkpoint("restart")
        self.assertIn("Situação 1 de 8", restarted.json()["html"])
        self.assertEqual(self.client.session["lacp_checkpoint"]["current"], 3)
        for index, question in enumerate(CHECKPOINT_QUESTIONS, start=1):
            self.assertEqual(self.client.session["lldp_cdp_checkpoint"]["current"], index)
            answer = self.post_checkpoint("answer", {"answer": question["answer"]})
            self.assertTrue(answer.json()["correct"])
            next_response = self.post_checkpoint("next")
        self.assertTrue(self.client.session["lldp_cdp_checkpoint"]["complete"])
        self.assertTrue(next_response.json()["complete"])
        self.assertIn("Checkpoint concluído", next_response.json()["html"])
