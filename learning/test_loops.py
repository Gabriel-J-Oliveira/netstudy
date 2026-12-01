from pathlib import Path
import re

from django.conf import settings
from django.test import TestCase
from django.urls import reverse

from .curriculum import LESSONS
from .loop_content import (
    LOOP_QUESTIONS, LOOP_TERMS, QUESTIONS, SPANNING_TREE_INTERACTIONS, SPANNING_TREE_QUESTIONS, SPANNING_TREE_TERMS, TERMS,
)


class NetworkLoopsLessonTests(TestCase):
    def test_lessons_are_consecutive_and_old_loop_url_is_preserved(self):
        keys = [lesson.key for lesson in LESSONS]
        self.assertEqual(keys[keys.index("TRUNK") + 1], "LOOPS")
        self.assertEqual(keys[keys.index("LOOPS") + 1], "SPANNING_TREE")
        self.assertEqual(keys[keys.index("SPANNING_TREE") + 1], "LACP")
        self.assertEqual(keys[keys.index("LACP") + 1], "LLDP_CDP")
        self.assertEqual(reverse("learning:loops_concept"), "/loops-de-rede/")
        self.assertEqual(reverse("learning:spanning_tree_concept"), "/spanning-tree/")

    def test_loop_storm_lesson_keeps_demo_but_has_only_its_checkpoint(self):
        response = self.client.get(reverse("learning:loops_concept"))
        self.assertEqual(response.status_code, 200)
        for selector in ("data-loop-lab", "data-redundant", "data-step", "data-play", "data-pause", "data-speed", "data-checkpoint", "data-topology", "data-event-title", "data-util-bar", "data-queue", "data-queue-bar", "data-gateway-state", "data-normal-manual", "data-storm-manual"):
            self.assertContains(response, selector, html=False)
        self.assertContains(response, "Loops de Rede e Broadcast Storm")
        self.assertContains(response, "Como manter enlaces redundantes sem provocar loops na rede?")
        self.assertContains(response, "pessoas-linha.svg")
        self.assertContains(response, "pessoas-circulo.svg")
        self.assertContains(response, 'id="loops-checkpoint"')
        self.assertContains(response, 'id="loop-questions"')
        self.assertNotContains(response, "data-stp-lab")
        self.assertNotContains(response, "loops-stp-concept.js")
        self.assertEqual(len(response.context["loop_questions"]), 9)
        css = (Path(settings.BASE_DIR) / "static/css/loops-concept.css").read_text(encoding="utf-8")
        self.assertIn("prefers-reduced-motion", css)

    def test_original_loop_questions_and_glossary_are_preserved_without_stp_items(self):
        self.assertEqual(len(LOOP_QUESTIONS), 9)
        self.assertEqual([question["prompt"] for question in LOOP_QUESTIONS], [question["prompt"] for question in QUESTIONS[:9]])
        self.assertEqual([term[0] for term in LOOP_TERMS], ["redundancy", "l2-loop", "flooding", "storm", "flapping", "saturation", "ttl", "convergence"])
        self.assertTrue(all(len(q["options"]) == len(q["feedback"]) == 2 for q in LOOP_QUESTIONS))
        response = self.client.get(reverse("learning:loops_concept"))
        self.assertContains(response, 'aria-live="polite"')
        self.assertContains(response, 'data-context-glossary')
        self.assertIn("prefers-reduced-motion", (Path(settings.BASE_DIR) / "static/css/loops-concept.css").read_text(encoding="utf-8"))

    def test_spanning_tree_lesson_reuses_classic_stp_and_adds_rstp_mstp_protection(self):
        response = self.client.get(reverse("learning:spanning_tree_concept"))
        self.assertEqual(response.status_code, 200)
        self.assertContains(response, "data-stp-lab")
        self.assertContains(response, "loops-stp-model.js")
        self.assertContains(response, "loops-stp-concept.js")
        for selector in ("data-rstp-lab", "data-rstp-fail", "data-rstp-tick", "data-rstp-reset", "data-mstp-lab", "data-mstp-map", "data-mstp-root", "data-mstp-failure", "data-protection-story", "data-protection-trigger", "data-st-checkpoint"):
            self.assertContains(response, selector, html=False)
        self.assertContains(response, "Proposal")
        self.assertContains(response, "Agreement")
        self.assertContains(response, "CIST")
        self.assertContains(response, "root-inconsistent")
        self.assertContains(response, "loop-inconsistent")
        self.assertContains(response, 'id="spanning-tree-checkpoint"')
        self.assertContains(response, 'id="spanning-tree-questions"')
        self.assertEqual(len(response.context["spanning_tree_questions"]), 12)
        self.assertIn("prefers-reduced-motion", (Path(settings.BASE_DIR) / "static/css/spanning-tree-concept.css").read_text(encoding="utf-8"))

    def test_classic_stp_has_progressive_concepts_before_guided_demo_and_collapsed_controls(self):
        response = self.client.get(reverse("learning:spanning_tree_concept"))
        self.assertEqual(response.status_code, 200)
        html = response.content.decode()
        overview = html.index('class="st-problem-review"')
        roads = html.index('aria-labelledby="stp-roads-title"')
        bpdu = html.index('aria-labelledby="stp-bpdu-title"')
        root = html.index('aria-labelledby="stp-root-learning-title"')
        costs = html.index('aria-labelledby="stp-cost-title"')
        roles = html.index('aria-labelledby="stp-roles-title"')
        demo = html.index('class="stp-demo-brief"')
        advanced = html.index('<details class="stp-experiment" data-stp-experiment>')
        self.assertLess(overview, roads)
        self.assertLess(roads, bpdu)
        self.assertLess(bpdu, root)
        self.assertLess(root, costs)
        self.assertLess(costs, roles)
        self.assertLess(roles, demo)
        self.assertLess(demo, advanced)
        for fragment in (
            "Dois caminhos mantêm uma alternativa",
            "O mesmo cabo extra pode ser solução ou problema",
            "Enviar BPDU de SW2 para SW1",
            "data-stp-election-priority",
            "data-stp-election-mac",
            "4096",
            "Disabled",
            "Uma porta bloqueada não é um cabo desconectado",
            "data-stp-role-choice",
            "data-stp-role-target",
            "Non-designated Port",
            "data-stp-port-state",
            "data-stp-next",
            "data-stp-prev",
            "data-stp-play",
            "data-stp-pause",
            "Rapid Fire",
            "data-stp-rapid-item",
            "data-stp-bpdu-field",
            "data-stp-bpdu-target",
            "Frame Ethernet",
            "BPDUs",
            "Administrativo",
            "Financeiro",
            "Datacenter",
            "data-stp-rapid-message",
            "data-stp-rapid-winner",
            "data-stp-rapid-path",
            "data-stp-rapid-role",
            "data-stp-rapid-state",
            "data-stp-rapid-recovery",
            "st-role-canvas",
            "custo 19",
            "data-state-packet",
            "data-stp-state-next",
            "Já sabemos como os switches conversam",
            "Encontramos nossa raiz",
        ):
            self.assertIn(fragment, html)
        self.assertNotIn("data-stp-bpdu-match-field", html)
        self.assertNotIn('<select id="st-bpdu-match-', html)
        self.assertNotIn('type="radio" name="stp-rf-', html)
        self.assertIn("spanning-tree-concept.css?v=stp-final-7", html)
        self.assertIn("spanning-tree-concept.js?v=stp-final-7", html)
        self.assertIn("Non-designated · Blocking", html)
        self.assertIn("data-rstp-play", html)
        self.assertIn("classic-stp-lesson-7", html)
        self.assertRegex(html, re.compile(r'data-stp-cost="sw1-sw2"[^>]*>.*?<option selected>4</option>', re.S))
        self.assertRegex(html, re.compile(r'data-stp-cost="sw1-sw3"[^>]*>.*?<option selected>19</option>', re.S))
        self.assertRegex(html, re.compile(r'data-stp-cost="sw2-sw3"[^>]*>.*?<option selected>4</option>', re.S))
        self.assertIn('aria-live="polite"', html)
        self.assertIn('data-stp-bpdu-payload', html)
        self.assertIn('data-stp-election-predict="sw3"', html)
        self.assertIn('data-stp-cost-choice="via"', html)
        self.assertIn('data-stp-state-feedback', html)
        self.assertEqual(html.count('data-stp-rapid-item'), 6)
        self.assertIn("prefers-reduced-motion", (Path(settings.BASE_DIR) / "static/css/spanning-tree-concept.css").read_text(encoding="utf-8"))

    def test_classic_stp_model_roles_are_not_confused_with_blocking_state(self):
        model = (Path(settings.BASE_DIR) / "static/js/loops-stp-model.js").read_text(encoding="utf-8")
        tests = (Path(settings.BASE_DIR) / "static/js/loops-stp-model.test.js").read_text(encoding="utf-8")
        self.assertIn('role: otherRole', model)
        self.assertIn('"Non-designated Port"', model)
        self.assertIn('role, "Non-designated Port"', tests)
        self.assertIn('state, "Blocking"', tests)

    def test_classic_stp_refinements_use_visual_association_and_varied_rapid_fire(self):
        response = self.client.get(reverse("learning:spanning_tree_concept"))
        html = response.content.decode()
        self.assertEqual(len(re.findall(r'data-stp-rapid-item="[a-z]+"', html)), 6)
        for activity in ("message", "election", "path", "role", "state", "failure"):
            self.assertIn(f'data-stp-rapid-item="{activity}"', html)
        css = (Path(settings.BASE_DIR) / "static/css/spanning-tree-concept.css").read_text(encoding="utf-8")
        js = (Path(settings.BASE_DIR) / "static/js/loops-stp-concept.js").read_text(encoding="utf-8")
        self.assertIn("st-message-compare", css)
        self.assertIn("state-packet-arrival", css)
        self.assertIn("prefers-reduced-motion", css)
        self.assertIn("is-alt-active", css)
        self.assertIn("mstp-context.is-shared .city-route-orange", css)
        self.assertIn("protection-caution .context-glossary [role=\"tooltip\"]{white-space:normal", css)
        self.assertIn("matchedBpduTargets", js)
        self.assertIn("rapidFailure.rootPorts.sw2", js)
        self.assertIn("stateDescriptions", js)
        self.assertNotIn("data-stp-rapid-check", js)

    def test_stp_questions_move_to_distinct_checkpoint_and_keep_existing_items(self):
        self.assertEqual(len(SPANNING_TREE_QUESTIONS), 12)
        self.assertEqual({q["correct"] for q in SPANNING_TREE_QUESTIONS}, {0, 1, 2})
        for question in SPANNING_TREE_QUESTIONS:
            self.assertEqual(len(question["options"]), len(question["feedback"]))
            self.assertTrue(all(question["feedback"]))
            self.assertGreaterEqual(len(question["options"]), 3)
            self.assertIn(question["kind"], {"edge-choice", "field-match", "switch-choice", "path-choice", "role-match", "state-match", "ordering", "vlan-match", "multi-select", "ticket-match"})
            self.assertTrue(question.get("correctFeedback"))
            self.assertTrue(question.get("incorrectFeedback"))
        self.assertEqual({q["kind"] for q in SPANNING_TREE_QUESTIONS}, {"edge-choice", "field-match", "switch-choice", "path-choice", "role-match", "state-match", "ordering", "vlan-match", "multi-select", "ticket-match"})
        self.assertIn("Non-designated (bloqueada)", SPANNING_TREE_QUESTIONS[4]["choices"])
        self.assertEqual(SPANNING_TREE_QUESTIONS[4]["solution"]["sw2-segment"], "Non-designated (bloqueada)")
        self.assertEqual(SPANNING_TREE_QUESTIONS[4]["solution"]["sw3-segment"], "Designated Port")
        role_question = SPANNING_TREE_QUESTIONS[4]
        self.assertIn("SW2 Gi0/2 Non-designated; SW3 Gi0/2 Designated", role_question["options"][role_question["correct"]])
        self.assertEqual(len(SPANNING_TREE_INTERACTIONS), 12)
        self.assertEqual([term[0] for term in TERMS[:8]], [term[0] for term in LOOP_TERMS])
        self.assertIn("rstp", [term[0] for term in SPANNING_TREE_TERMS])
        self.assertIn("mstp", [term[0] for term in SPANNING_TREE_TERMS])

    def test_rstp_failure_question_has_matching_sw1_sw2_sw3_topology_and_ports(self):
        question = SPANNING_TREE_QUESTIONS[6]
        topology = question["topology"]
        nodes = {node["id"]: node for node in topology["nodes"]}
        links = {link["id"]: link for link in topology["links"]}
        self.assertEqual(set(nodes), {"SW1", "SW2", "SW3"})
        self.assertIn("SW1 é a Root Bridge", question["evidence"])
        self.assertEqual(links["sw1-sw2"]["state"], "failed")
        self.assertEqual(links["sw1-sw2"]["ports"], "SW1 Gi0/1 ↔ SW2 Gi0/1")
        self.assertEqual(links["sw1-sw3"]["state"], "up")
        self.assertEqual(links["sw3-sw2"]["state"], "up")
        self.assertEqual(topology["routes"][0]["value"], "via-SW1")
        self.assertEqual(topology["routes"][1]["value"], "via-SW3")
        self.assertEqual(question["correctValue"], "via-SW3")
        self.assertIn("SW2 Gi0/2 → SW3 → SW1", question["labels"][1])
        html = self.client.get(reverse("learning:spanning_tree_concept")).content.decode()
        self.assertIn("question.topology", (Path(settings.BASE_DIR) / "static/js/spanning-tree-concept.js").read_text(encoding="utf-8"))
        self.assertIn('v=stp-final-7', html)

    def test_rstp_mstp_and_protection_use_manual_deterministic_native_js(self):
        response = self.client.get(reverse("learning:spanning_tree_concept"))
        self.assertContains(response, "spanning-tree-concept.js")
        script = (Path(settings.BASE_DIR) / "static/js/spanning-tree-concept.js").read_text(encoding="utf-8")
        self.assertIn("Math.min(30, time + 1)", script)
        self.assertIn("NetStudyStpModel.calculate", script)
        self.assertIn("data-protection-trigger", script)
        self.assertNotIn("setInterval", script)
        self.assertIn("data-rstp-play", response.content.decode())
        self.assertIn("data-rstp-frame-motion", response.content.decode())
        self.assertIn("data-rstp-rapid", response.content.decode())
        self.assertIn("proposal", script)
        self.assertIn("Alternate · Discarding", response.content.decode())
        self.assertIn("A BPDU também é transportada em um frame Ethernet", response.content.decode())

    def test_mstp_guided_visual_precedes_collapsed_configuration_workbench(self):
        response = self.client.get(reverse("learning:spanning_tree_concept"))
        html = response.content.decode()
        demo_at = html.index('data-mstp-demo')
        advanced_at = html.index('data-mstp-advanced')
        self.assertLess(demo_at, advanced_at)
        for marker in ('data-mstp-stage-marker="1"', 'data-mstp-stage-marker="2"',
                       'data-mstp-stage-marker="3"', 'data-mstp-stage-marker="4"',
                       'data-mstp-prev', 'data-mstp-next', 'data-mstp-play',
                       'data-mstp-pause', 'data-mstp-speed', 'data-mstp-demo-reset'):
            self.assertIn(marker, html)
        for fragment in ('data-mstp-pc', 'data-mstp-port=', 'data-mstp-root-badge=',
                         'PC-A', 'PC-B', 'PC-C', 'PC-D', 'MSTI 1', 'MSTI 2',
                         'Mesma infraestrutura física, diferentes árvores lógicas, redundância sem loops.'):
            self.assertIn(fragment, html)
        self.assertIn('<details class="mstp-advanced" data-mstp-advanced>', html)
        self.assertIn('<summary>Experimente você mesmo</summary>', html)
        css = (Path(settings.BASE_DIR) / "static/css/spanning-tree-concept.css").read_text(encoding="utf-8")
        self.assertIn(".mstp-switches .switch-body", css)
        self.assertIn(".mstp-logical-links>path.msti-blocked", css)
        self.assertIn(".mstp-logical-links>path.msti-disconnected", css)
        self.assertIn("prefers-reduced-motion", css)
        self.assertLess(html.index('data-mstp-scenario='), demo_at)
        self.assertIn("duas linhas de ônibus", html)
        self.assertIn("VLAN 10 → MSTI 1 · VLAN 20 → MSTI 1", html)
        self.assertIn("VLAN 10 → MSTI 1 · VLAN 20 → MSTI 2", html)
        self.assertNotIn("data-mstp-link-choice", html)
        self.assertNotIn('data-mstp-rf="failure"', html)
        self.assertIn("data-mstp-map-check", html)
        self.assertIn("data-mstp-vlan-choice", html)
        self.assertIn("data-mst-instance-path", html)
        self.assertIn("data-mstp-failure-check", html)
        self.assertIn("data-mstp-scenario", (Path(settings.BASE_DIR) / "static/js/spanning-tree-concept.js").read_text(encoding="utf-8"))

    def test_protection_stories_explain_events_before_reaction_and_offer_visual_tickets(self):
        html = self.client.get(reverse("learning:spanning_tree_concept")).content.decode()
        for key in ("edge", "bpdu", "root", "loop"):
            self.assertIn(f'data-protection-story="{key}"', html)
            self.assertIn(f'data-protection-trigger="{key}"', html)
        for phrase in ("root-inconsistent", "loop-inconsistent", "SW3", "Datacenter", "BPDUs esperadas deixam de chegar", "BPDU Guard"):
            self.assertIn(phrase, html)
        self.assertIn("data-protection-tickets", html)
        self.assertEqual(html.count("data-ticket=\""), 4)
        script = (Path(settings.BASE_DIR) / "static/js/spanning-tree-concept.js").read_text(encoding="utf-8")
        self.assertIn("data-protection-feedback", script)
        self.assertIn("selectedTool === correctTool", script)
        self.assertIn("err-disabled", script)
        self.assertNotIn("data-protection-scene", html)
        self.assertNotIn("data-protection-stage", html)

    def test_rstp_mstp_and_protection_refinements_remain_interactive_and_precise(self):
        html = self.client.get(reverse("learning:spanning_tree_concept")).content.decode()
        script = (Path(settings.BASE_DIR) / "static/js/spanning-tree-concept.js").read_text(encoding="utf-8")
        css = (Path(settings.BASE_DIR) / "static/css/spanning-tree-concept.css").read_text(encoding="utf-8")
        self.assertIn("Alternate oferece outro caminho até a raiz. Backup oferece uma alternativa para alcançar o mesmo segmento compartilhado.", html)
        self.assertIn('data-value="alternate"', html)
        self.assertIn('aria-label="Selecionar porta Alternate de SW2"', html)
        self.assertIn("porta designada protegida", script)
        self.assertIn("4096 · :03", html)
        self.assertIn("Prioridade 0 · MAC :04", html)
        self.assertIn("Remover a BPDU superior e observar a recuperação", script)
        self.assertIn("BPDU superior cessou · SW3 voltou a ser raiz", script)
        self.assertIn("BPDUs válidas voltaram · porta recuperada · cabo UP", script)
        self.assertIn("loop-inconsistent · cabo UP", script)
        self.assertIn("data-loop-port-state", html)
        self.assertIn("A antiga Alternate passou a encaminhar", script)
        self.assertNotIn('"Alternate · Proposal"', script)
        self.assertIn("data-city-route=\"blue\"", html)
        self.assertIn("data-city-route=\"orange\"", html)
        self.assertIn("data-city-motion=\"blue\"", html)
        self.assertIn("data-city-motion=\"orange\"", html)
        self.assertIn('data-negotiation-speech="sw1"', html)
        self.assertIn('data-negotiation-speech="sw2"', html)
        self.assertIn("setAttribute(\"d\", cityBlue", script)
        self.assertIn("setAttribute(\"d\", cityOrange", script)
        self.assertIn("setAttribute(\"role\", \"button\")", script)
        self.assertIn("selectedTool === correctTool", script)
        self.assertIn("[data-ticket-apply]", script)
        self.assertIn("@media(prefers-reduced-motion:reduce)", css)
        self.assertIn(".rstp-rapid button:focus-visible", css)
        self.assertIn(".loop-diagram .bpdu-pulse", css)
        self.assertNotIn("protection-mini-link", css)

    def test_spanning_tree_summary_map_and_checkpoint_continuity(self):
        html = self.client.get(reverse("learning:spanning_tree_concept")).content.decode()
        script = (Path(settings.BASE_DIR) / "static/js/spanning-tree-concept.js").read_text(encoding="utf-8")
        self.assertIn("data-st-mindmap", html)
        self.assertIn("data-st-map-detail", html)
        self.assertIn("Uma rede resiliente não depende apenas", html)
        self.assertIn("data-review-links", html)
        self.assertIn("data-verify", html)
        self.assertIn("data-save-status", html)
        self.assertIn("data-restart", html)
        self.assertIn("localStorage", script)
        self.assertIn("netstudy:spanning-tree-checkpoint:v3", script)
        self.assertIn("netstudy:spanning-tree-checkpoint:v2", script)
        model = (Path(settings.BASE_DIR) / "static/js/spanning-tree-checkpoint-model.js").read_text(encoding="utf-8")
        self.assertIn("field-match", model)
        self.assertIn("multi-select", model)
        self.assertIn("sanitizeResponse", model)
        for target in ("#rstp-title", "#mstp-title", "#protection-title", "#st-overview-title"):
            self.assertIn(target, script)

    def test_both_lessons_have_distinct_route_and_checkpoint_ids(self):
        loops = self.client.get(reverse("learning:loops_concept")).content.decode()
        spanning = self.client.get(reverse("learning:spanning_tree_concept")).content.decode()
        self.assertIn('id="loops-checkpoint"', loops)
        self.assertIn('id="spanning-tree-checkpoint"', spanning)
        self.assertIn("loops-checkpoint", loops)
        self.assertIn("spanning-tree-checkpoint", spanning)
