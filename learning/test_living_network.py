from django.test import TestCase
from django.urls import reverse


class LivingNetworkRouteTests(TestCase):
    def test_lab_isolated_route_renders_its_standalone_experience(self):
        response = self.client.get(reverse("learning:living_network_lab"))

        self.assertEqual(response.status_code, 200)
        self.assertTemplateUsed(response, "learning/living_network_lab.html")
        self.assertContains(response, "data-ln-view=\"universe\"")
        self.assertContains(response, "data-ln-view=\"journey\"")
        self.assertContains(response, "data-ln-view=\"learning\"")
        self.assertContains(response, "data-ln-view=\"inventory\"")
        self.assertContains(response, "data-ln-view=\"missions\"")
        self.assertContains(response, "living-network.css")
        self.assertContains(response, "living-network-state.js")
        self.assertContains(response, "integrated-lab-model.js")
        self.assertContains(response, "exercise-list-concept-engine.js")

    def test_lab_does_not_replace_existing_home_learning_or_bench_routes(self):
        for name in ("learning:home", "learning:learn", "learning:integrated_lab"):
            with self.subTest(route=name):
                response = self.client.get(reverse(name))
                self.assertEqual(response.status_code, 200)
