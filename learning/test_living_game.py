from django.test import TestCase
from django.urls import reverse


class LivingNetworkGameRouteTests(TestCase):
    def test_ln02_has_a_standalone_playable_route(self):
        response = self.client.get(reverse("learning:living_network_game"))
        self.assertEqual(response.status_code, 200)
        self.assertTemplateUsed(response, "learning/living_network_game.html")
        self.assertContains(response, "data-living-game")
        self.assertContains(response, "living-game-state.js")
        self.assertContains(response, "living-game-evaluator.js")
        self.assertContains(response, "aria-live=\"polite\"")

    def test_ln01_and_existing_learning_routes_remain_available(self):
        for name in ("learning:living_network_lab", "learning:home", "learning:learn", "learning:integrated_lab"):
            with self.subTest(route=name):
                self.assertEqual(self.client.get(reverse(name)).status_code, 200)
