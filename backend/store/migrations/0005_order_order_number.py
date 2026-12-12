import secrets

from django.db import migrations, models
from django.utils import timezone

ALPHABET = "ABCDEFGHJKMNPQRSTUVWXYZ23456789"


def generate_order_number(on_date, taken):
    while True:
        suffix = "".join(secrets.choice(ALPHABET) for _ in range(8))
        code = f"LF-{on_date:%Y%m%d}-{suffix}"
        if code not in taken:
            taken.add(code)
            return code


def backfill_order_numbers(apps, schema_editor):
    Order = apps.get_model("store", "Order")
    taken = set(
        Order.objects.exclude(order_number="").exclude(order_number__isnull=True)
        .values_list("order_number", flat=True)
    )
    for order in Order.objects.filter(models.Q(order_number="") | models.Q(order_number__isnull=True)):
        day = timezone.localdate(order.created_at) if order.created_at else timezone.localdate()
        order.order_number = generate_order_number(day, taken)
        order.save(update_fields=["order_number"])


class Migration(migrations.Migration):

    dependencies = [
        ("store", "0004_order_orderitem"),
    ]

    operations = [
        migrations.AddField(
            model_name="order",
            name="order_number",
            field=models.CharField(blank=True, default="", max_length=32),
        ),
        migrations.RunPython(backfill_order_numbers, migrations.RunPython.noop),
        migrations.AlterField(
            model_name="order",
            name="order_number",
            field=models.CharField(
                blank=True,
                editable=False,
                help_text="Public unique order reference (e.g. LF-20261212-7KX9M2QP)",
                max_length=32,
                unique=True,
            ),
        ),
    ]
