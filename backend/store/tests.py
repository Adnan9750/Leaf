import re

from django.contrib.auth import get_user_model
from django.test import TestCase
from rest_framework.test import APIClient

from .models import Order

ORDER_NUMBER_RE = re.compile(r"^LF-\d{8}-[A-Z0-9]{8}$")


def make_order(**overrides):
    defaults = {
        "full_name": "Test Farmer",
        "email": "farmer@example.com",
        "phone": "03001234567",
        "address": "House 1, Street 2, Lahore",
    }
    defaults.update(overrides)
    return Order.objects.create(**defaults)


class OrderNumberTests(TestCase):
    def test_order_number_is_generated_in_store_format(self):
        order = make_order()
        self.assertRegex(order.order_number, ORDER_NUMBER_RE)

    def test_order_numbers_are_unique(self):
        numbers = {make_order().order_number for _ in range(20)}
        self.assertEqual(len(numbers), 20)

    def test_supplied_number_is_normalised(self):
        order = Order.objects.create(
            full_name="Test Farmer",
            email="farmer@example.com",
            phone="03001234567",
            address="House 1, Street 2, Lahore",
            order_number="#lf20261212abcdefgh",
        )
        # assigned value is canonicalised: uppercased, '#' stripped, hyphens inserted
        self.assertEqual(order.order_number, "LF-20261212-ABCDEFGH")

    def test_normalize_accepts_dashes_spaces_and_lowercase(self):
        self.assertEqual(
            Order.normalize_order_number(" lf-20261212-a7k9x2q4 "),
            "LF-20261212-A7K9X2Q4",
        )
        self.assertEqual(
            Order.normalize_order_number("#LF20261212A7K9X2Q4"),
            "LF-20261212-A7K9X2Q4",
        )


class OrderLookupApiTests(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.order = make_order()

    def test_public_detail_by_order_number(self):
        res = self.client.get(f"/api/store/public/orders/{self.order.order_number}/")
        self.assertEqual(res.status_code, 200)
        self.assertEqual(res.data["order"]["order_number"], self.order.order_number)
        self.assertEqual(res.data["order"]["id"], self.order.id)

    def test_public_detail_by_lowercase_order_number(self):
        res = self.client.get(f"/api/store/public/orders/{self.order.order_number.lower()}/")
        self.assertEqual(res.status_code, 200)

    def test_public_detail_rejects_numeric_id(self):
        res = self.client.get(f"/api/store/public/orders/{self.order.id}/")
        self.assertEqual(res.status_code, 404)

    def test_admin_detail_accepts_order_number_and_id(self):
        admin = get_user_model().objects.create_superuser(email="admin@example.com")
        self.client.force_authenticate(admin)
        by_number = self.client.get(f"/api/store/orders/{self.order.order_number}/")
        by_id = self.client.get(f"/api/store/orders/{self.order.id}/")
        self.assertEqual(by_number.status_code, 200)
        self.assertEqual(by_id.status_code, 200)
        self.assertEqual(by_number.data["order"]["order_number"], self.order.order_number)
