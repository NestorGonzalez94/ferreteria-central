from decimal import Decimal
from uuid import uuid4
import pytest
from pydantic import ValidationError
from app.schemas import ProductCreate


def test_product_rejects_negative_stock():
    with pytest.raises(ValidationError):
        ProductCreate(name="Martillo", price=Decimal("10.00"), stock=-1, category_id=uuid4())
