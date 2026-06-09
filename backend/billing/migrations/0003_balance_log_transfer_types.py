from django.db import migrations, models


class Migration(migrations.Migration):

    dependencies = [
        ('billing', '0002_order_freeze_logs'),
    ]

    operations = [
        migrations.AlterField(
            model_name='balancechangelog',
            name='change_type',
            field=models.CharField(
                choices=[
                    ('recharge', '充值入账'),
                    ('consumption', '消费扣费'),
                    ('freeze', '账户冻结'),
                    ('unfreeze', '账户解冻'),
                    ('adjust', '余额调整'),
                    ('transfer_out', '转账转出'),
                    ('transfer_in', '转账转入'),
                ],
                max_length=20,
            ),
        ),
    ]
