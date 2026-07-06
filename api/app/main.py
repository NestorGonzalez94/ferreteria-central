from contextlib import asynccontextmanager
from fastapi import Depends, FastAPI, HTTPException, Query, status
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import select
from sqlalchemy.orm import Session, selectinload
from uuid import UUID
from .auth import require_admin
from .config import settings
from .database import get_db
from .models import Category, Product
from .seed import seed_catalog
from .schemas import CategoryCreate, CategoryOut, ProductCreate, ProductOut, ProductUpdate


@asynccontextmanager
async def lifespan(_: FastAPI):
    with next(get_db()) as db:
        seed_catalog(db)
    yield


app = FastAPI(title="API Ferretería Central", version="1.0.0", lifespan=lifespan)
app.add_middleware(CORSMiddleware, allow_origins=["http://localhost:3000", settings.client_url], allow_credentials=True, allow_methods=["*"], allow_headers=["*"])


@app.get("/health")
def health(): return {"status": "ok"}


@app.get("/categories", response_model=list[CategoryOut])
def list_categories(db: Session = Depends(get_db)): return db.scalars(select(Category).order_by(Category.name)).all()


@app.post("/categories", response_model=CategoryOut, status_code=status.HTTP_201_CREATED, dependencies=[Depends(require_admin)])
def create_category(data: CategoryCreate, db: Session = Depends(get_db)):
    if db.scalar(select(Category).where((Category.name == data.name) | (Category.slug == data.slug))):
        raise HTTPException(409, "La categoría ya existe")
    item = Category(**data.model_dump()); db.add(item); db.commit(); db.refresh(item); return item


@app.put("/categories/{item_id}", response_model=CategoryOut, dependencies=[Depends(require_admin)])
def update_category(item_id: UUID, data: CategoryCreate, db: Session = Depends(get_db)):
    item = db.get(Category, item_id)
    if not item: raise HTTPException(404, "Categoría no encontrada")
    for key, value in data.model_dump().items(): setattr(item, key, value)
    db.commit(); db.refresh(item); return item


@app.delete("/categories/{item_id}", status_code=204, dependencies=[Depends(require_admin)])
def delete_category(item_id: UUID, db: Session = Depends(get_db)):
    item = db.get(Category, item_id)
    if not item: raise HTTPException(404, "Categoría no encontrada")
    if item.products: raise HTTPException(409, "La categoría contiene productos")
    db.delete(item); db.commit()


@app.get("/products", response_model=list[ProductOut])
def list_products(category: str | None = None, search: str | None = Query(default=None, max_length=100), db: Session = Depends(get_db)):
    query = select(Product).options(selectinload(Product.category)).order_by(Product.created_at.desc())
    if category: query = query.join(Product.category).where(Category.slug == category)
    if search: query = query.where(Product.name.ilike(f"%{search}%"))
    return db.scalars(query).all()


@app.post("/products", response_model=ProductOut, status_code=201, dependencies=[Depends(require_admin)])
def create_product(data: ProductCreate, db: Session = Depends(get_db)):
    if not db.get(Category, data.category_id): raise HTTPException(400, "Categoría inválida")
    item = Product(**data.model_dump()); db.add(item); db.commit(); db.refresh(item)
    return db.scalar(select(Product).options(selectinload(Product.category)).where(Product.id == item.id))


@app.put("/products/{item_id}", response_model=ProductOut, dependencies=[Depends(require_admin)])
def update_product(item_id: UUID, data: ProductUpdate, db: Session = Depends(get_db)):
    item = db.get(Product, item_id)
    if not item: raise HTTPException(404, "Producto no encontrado")
    for key, value in data.model_dump(exclude_unset=True).items(): setattr(item, key, value)
    db.commit()
    return db.scalar(select(Product).options(selectinload(Product.category)).where(Product.id == item.id))


@app.delete("/products/{item_id}", status_code=204, dependencies=[Depends(require_admin)])
def delete_product(item_id: UUID, db: Session = Depends(get_db)):
    item = db.get(Product, item_id)
    if not item: raise HTTPException(404, "Producto no encontrado")
    db.delete(item); db.commit()
