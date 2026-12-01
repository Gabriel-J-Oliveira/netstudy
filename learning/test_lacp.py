import json

from django.test import Client, TestCase
from django.urls import reverse

from .curriculum import LESSONS
from .lacp_content import LACP_CHECKPOINT_QUESTIONS, LACP_RAPID_FIRE


class LacpLessonTests(TestCase):
    def ajax_post(self, route, data=None):
        return self.client.post(reverse(f"learning:lacp_checkpoint_{route}"), data or {},
                                headers={"X-Requested-With":"XMLHttpRequest"})

    def test_lacp_follows_spanning_tree_and_precedes_gateway_without_renaming_existing_lessons(self):
        keys = [lesson.key for lesson in LESSONS]
        self.assertEqual(keys[keys.index("SPANNING_TREE") + 1], "LACP")
        self.assertEqual(keys[keys.index("LACP") + 1], "LLDP_CDP")
        self.assertEqual(len(LESSONS), 22)
        response = self.client.get(reverse("learning:lacp_concept"))
        self.assertEqual(response.status_code, 200)
        self.assertContains(response, "Um cabo virou gargalo")
        self.assertContains(response, "Mais capacidade não significa duplicar uma transferência")
        self.assertContains(response, "Como os switches concordam?")
        self.assertContains(response, "O que acontece quando um cabo falha?")
        self.assertContains(response, "Rapid Fire")
        self.assertContains(response, "lacp-model.js?v=lacp-v1-4")
        self.assertContains(response, "Passive + Passive")
        self.assertContains(response, "SW1 pode usar a chave 10 e SW2 a chave 20")
        self.assertContains(response, "data-lacp-failure-predict")
        self.assertContains(response, "data-association-card")
        self.assertContains(response, 'id="lacp-checkpoint"')
        self.assertContains(response, reverse("learning:lldp_cdp_concept"))
        self.assertEqual(len(LACP_RAPID_FIRE), 5)
        self.assertEqual(len(LACP_CHECKPOINT_QUESTIONS), 8)

    def test_checkpoint_hides_evaluation_key_and_invalid_response_does_not_progress(self):
        response = self.client.get(reverse("learning:lacp_concept"))
        html = response.content.decode()
        self.assertNotContains(response, '"answer":"active-passive"')
        self.assertContains(response, "Iniciar checkpoint")

        started = self.ajax_post("start")
        self.assertEqual(started.status_code, 200)
        self.assertIn("Situação 1 de 8", started.json()["html"])
        invalid = self.ajax_post("answer", {"answer":"not-a-valid-answer"})
        self.assertFalse(invalid.json()["correct"])
        self.assertIn("alternativa válida", invalid.json()["html"])
        self.assertEqual(self.client.session["lacp_checkpoint"]["current"], 1)
        self.assertNotIn("right", html)

    def test_rapid_fire_evaluation_is_deterministic_and_does_not_embed_answer_key_in_page(self):
        page = self.client.get(reverse("learning:lacp_concept"))
        html = page.content.decode()
        self.assertNotIn('"answer":"lag"', html)
        self.assertNotIn('"answer_map"', html)
        for item in LACP_RAPID_FIRE:
            with self.subTest(item=item["id"]):
                url = reverse("learning:lacp_rapid_fire_answer")
                if item["kind"] == "association":
                    wrong_payload = {"item":item["id"],"pairs":'{"lag":"negotiate","lacp":"group","distribution":"assign"}'}
                    right_payload = {"item":item["id"],"pairs":json.dumps(item["answer_map"])}
                elif item["kind"] == "mode-prediction":
                    wrong_payload = {"item":item["id"],"scenario":"passive-passive","prediction":"can-start"}
                    right_payload = {"item":item["id"],"scenario":"active-passive","prediction":"can-start"}
                else:
                    wrong_key = next(option[0] for option in item["options"] if option[0] != item["answer"])
                    wrong_payload = {"item":item["id"],"answer":wrong_key}
                    right_payload = {"item":item["id"],"answer":item["answer"]}
                wrong = self.client.post(url, wrong_payload)
                self.assertFalse(wrong.json()["correct"])
                right = self.client.post(url, right_payload)
                self.assertTrue(right.json()["correct"])
                self.assertEqual(right.json()["feedback"], item["right"])
        invalid = self.client.post(reverse("learning:lacp_rapid_fire_answer"), {"item":"flow-member","answer":"invalid"})
        self.assertEqual(invalid.status_code, 400)

    def test_checkpoint_answer_positions_vary_and_each_prompt_has_visual_evidence(self):
        indexes = []
        for question in LACP_CHECKPOINT_QUESTIONS:
            indexes.append([value for value, _ in question["options"]].index(question["answer"]))
            self.assertIn("visual", question)
            self.assertTrue(question["visual"])
        self.assertGreater(len(set(indexes)), 1)

    def test_lesson_explains_peer_keys_may_differ_while_local_member_keys_must_align(self):
        response = self.client.get(reverse("learning:lacp_concept"))
        self.assertContains(response, "SW1 pode usar a chave 10 e SW2 a chave 20")
        self.assertContains(response, "Gi0/2")

    def test_checkpoint_wrong_answer_feedback_retry_progress_and_completion_are_session_persisted(self):
        self.ajax_post("start")
        first = LACP_CHECKPOINT_QUESTIONS[0]
        wrong_key = next(option[0] for option in first["options"] if option[0] != first["answer"])
        wrong = self.ajax_post("answer", {"answer":wrong_key}).json()
        self.assertFalse(wrong["correct"])
        self.assertIn(first["wrong"], wrong["html"])
        self.assertEqual(self.client.session["lacp_checkpoint"]["current"], 1)
        right = self.ajax_post("answer", {"answer":first["answer"]}).json()
        self.assertTrue(right["correct"])
        self.assertIn(first["right"], right["html"])

        for index, question in enumerate(LACP_CHECKPOINT_QUESTIONS):
            if index:
                moved = self.ajax_post("next").json()
                self.assertIn(f"Situação {index + 1} de 8", moved["html"])
                right = self.ajax_post("answer", {"answer":question["answer"]}).json()
                self.assertTrue(right["correct"])
            advanced = self.ajax_post("next").json()
            if index == len(LACP_CHECKPOINT_QUESTIONS) - 1:
                self.assertTrue(advanced["complete"])
                self.assertIn("Checkpoint concluído", advanced["html"])
        learn = self.client.get(reverse("learning:learn"))
        self.assertContains(learn, "Checkpoint concluído")

    def test_checkpoint_next_ajax_form_sends_csrf_token(self):
        client = Client(enforce_csrf_checks=True)
        client.get(reverse("learning:lacp_concept"))
        token = client.cookies["csrftoken"].value
        headers = {"HTTP_X_REQUESTED_WITH": "XMLHttpRequest"}
        started = client.post(reverse("learning:lacp_checkpoint_start"), {"csrfmiddlewaretoken": token}, **headers)
        self.assertEqual(started.status_code, 200)
        answer = LACP_CHECKPOINT_QUESTIONS[0]["answer"]
        checked = client.post(reverse("learning:lacp_checkpoint_answer"), {"csrfmiddlewaretoken": token, "answer": answer}, **headers)
        self.assertEqual(checked.status_code, 200)
        self.assertIn("name=\"csrfmiddlewaretoken\"", checked.json()["html"])
        moved = client.post(reverse("learning:lacp_checkpoint_next"), {"csrfmiddlewaretoken": token}, **headers)
        self.assertEqual(moved.status_code, 200)
        self.assertIn("Situação 2 de 8", moved.json()["html"])

    def test_restart_resets_only_lacp_checkpoint_and_keeps_other_lesson_progress(self):
        session = self.client.session
        session["lacp_checkpoint"] = {"current":3,"answers":{"purpose":{"correct":True}},"complete":False}
        session["spanning-tree-checkpoint:v3"] = {"completed":True}
        session.save()
        restarted = self.ajax_post("restart")
        self.assertIn("Situação 1 de 8", restarted.json()["html"])
        state = self.client.session
        self.assertEqual(state["lacp_checkpoint"], {"current":1,"answers":{},"complete":False})
        self.assertEqual(state["spanning-tree-checkpoint:v3"], {"completed":True})

    def test_checkpoint_stays_compatible_with_existing_routes_and_session_keys(self):
        for key in ("spanning_tree_concept", "gateway_concept", "integrated_lab", "practice"):
            with self.subTest(route=key):
                self.assertEqual(self.client.get(reverse(f"learning:{key}")).status_code, 200)
