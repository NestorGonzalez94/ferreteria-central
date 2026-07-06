from sqlalchemy import select
from sqlalchemy.orm import Session
from .models import Category, Product


PRODUCTS = [
    {"name": "Martillo profesional", "description": "Mango ergonómico y cabeza forjada.", "price": 18990, "stock": 24, "featured": True, "image_url": "/products/martillo-profesional.webp", "category": "herramientas-manuales"},
    {"name": "Taladro percutor 750W", "description": "Velocidad variable y mandril de 13 mm.", "price": 89990, "stock": 8, "featured": True, "image_url": "/products/taladro-percutor.webp", "category": "herramientas-electricas"},
    {"name": "Juego de destornilladores", "description": "Set de 8 piezas con puntas magnéticas.", "price": 24990, "stock": 35, "image_url": "/products/destornilladores.webp", "category": "herramientas-manuales"},
    {"name": "Llave ajustable 10 pulgadas", "description": "Acero forjado y mango antideslizante para un ajuste preciso.", "price": 21990, "stock": 19, "image_url": "/products/llave-ajustable.webp", "category": "herramientas-manuales"},
    {"name": "Amoladora angular 900W", "description": "Disco de 115 mm, protector regulable y empuñadura lateral.", "price": 74990, "stock": 11, "featured": True, "image_url": "/products/amoladora-angular.webp", "category": "herramientas-electricas"},
    {"name": "Cinta métrica 5 metros", "description": "Carcasa resistente, freno seguro y cinta de alta visibilidad.", "price": 12990, "stock": 42, "image_url": "/products/cinta-metrica.webp", "category": "herramientas-manuales"},
]


def seed_catalog(db: Session):
    categories = {category.slug: category for category in db.scalars(select(Category)).all()}
    defaults = [
        Category(name="Herramientas manuales", slug="herramientas-manuales", description="Herramientas para cada trabajo"),
        Category(name="Herramientas eléctricas", slug="herramientas-electricas", description="Potencia y precisión"),
    ]
    for category in defaults:
        if category.slug not in categories:
            db.add(category)
            categories[category.slug] = category
    db.flush()

    existing = {product.name: product for product in db.scalars(select(Product)).all()}
    for data in PRODUCTS:
        values = {key: value for key, value in data.items() if key != "category"}
        product = existing.get(data["name"])
        if product:
            if not product.image_url or product.image_url.endswith(".png"):
                product.image_url = data["image_url"]
            continue
        db.add(Product(**values, category_id=categories[data["category"]].id))
    db.commit()
