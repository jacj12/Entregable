import os
import django
from datetime import date, timedelta

# Configurar el entorno de Django
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'core.settings')
django.setup()

from inventory.models import Category, Product, Batch, Sale, SaleDetail

def seed_database():
    print("Iniciando la poblacion de datos de la Botica Nova Salud...")
    
    # 1. Limpiar base de datos para evitar duplicados
    print("Limpiando datos anteriores...")
    SaleDetail.objects.all().delete()
    Sale.objects.all().delete()
    Batch.objects.all().delete()
    Product.objects.all().delete()
    Category.objects.all().delete()
    
    # 2. Crear Categorías
    print("Creando categorias...")
    cat_analgesicos = Category.objects.create(
        name="Analgesicos y Antiinflamatorios",
        description="Medicamentos indicados para aliviar el dolor y reducir la inflamacion."
    )
    cat_antibioticos = Category.objects.create(
        name="Antibioticos",
        description="Medicamentos bactericidas para el tratamiento de infecciones de diverso tipo."
    )
    cat_antigripales = Category.objects.create(
        name="Antigripales y Antihistaminicos",
        description="Alivio de sintomas de la gripe, resfrio comun y reacciones alergicas."
    )
    cat_infantil = Category.objects.create(
        name="Cuidado Infantil",
        description="Productos y medicamentos formulados especialmente para bebes y niños."
    )
    cat_vitaminas = Category.objects.create(
        name="Vitaminas y Suplementos",
        description="Suplementos alimenticios para reforzar el sistema inmunologico y la salud general."
    )

    # 3. Crear Productos
    print("Creando catalogo de productos...")
    
    # P1: Paracetamol (Stock bajo y próximo a vencer en un lote)
    p_paracetamol = Product.objects.create(
        name="Paracetamol 500mg",
        active_ingredient="Paracetamol",
        category=cat_analgesicos,
        price=1.20,
        cost=0.40,
        min_stock_threshold=15  # Alerta si <= 15
    )
    
    # P2: Ibuprofeno (Stock normal)
    p_ibuprofeno = Product.objects.create(
        name="Ibuprofeno 400mg",
        active_ingredient="Ibuprofeno",
        category=cat_analgesicos,
        price=1.50,
        cost=0.50,
        min_stock_threshold=10  # Alerta si <= 10
    )
    
    # P3: Amoxicilina (Tiene un lote vencido con stock)
    p_amoxicilina = Product.objects.create(
        name="Amoxicilina 500mg",
        active_ingredient="Amoxicilina",
        category=cat_antibioticos,
        price=3.50,
        cost=1.20,
        min_stock_threshold=20
    )
    
    # P4: Panadol Grip (Stock crítico - Sin Stock 0)
    p_panadol = Product.objects.create(
        name="Panadol Antigripal",
        active_ingredient="Paracetamol + Clorfenamina",
        category=cat_antigripales,
        price=2.00,
        cost=0.80,
        min_stock_threshold=15
    )
    
    # P5: Loratadina (Stock alto y saludable)
    p_loratadina = Product.objects.create(
        name="Loratadina 10mg",
        active_ingredient="Loratadina",
        category=cat_antigripales,
        price=1.00,
        cost=0.30,
        min_stock_threshold=8
    )
    
    # P6: Pedialyte (Cuidado Infantil - Normal)
    p_pedialyte = Product.objects.create(
        name="Pedialyte Manzana 500ml",
        active_ingredient="Electrolitos de Rehidratacion",
        category=cat_infantil,
        price=8.50,
        cost=4.00,
        min_stock_threshold=12
    )
    
    # P7: Vitamina C Redoxon (Stock bajo y próximo a vencer en un lote)
    p_redoxon = Product.objects.create(
        name="Vitamina C Redoxon Forte",
        active_ingredient="Acido Ascorbico 1g",
        category=cat_vitaminas,
        price=15.00,
        cost=7.50,
        min_stock_threshold=10
    )

    # 4. Crear Lotes (Batches) para simular alertas
    print("Generando lotes fisicos en inventario...")
    today = date.today()
    
    # Lotes Paracetamol (Total Stock = 8, Umbral = 15 -> Dispara Alerta de Bajo Stock)
    # Lote 1: Vence en 18 días (Alerta de Vencimiento Cercano < 30 días)
    Batch.objects.create(
        product=p_paracetamol,
        batch_number="LOTE-P01",
        stock=5,
        expiration_date=today + timedelta(days=18)
    )
    Batch.objects.create(
        product=p_paracetamol,
        batch_number="LOTE-P02",
        stock=3,
        expiration_date=today + timedelta(days=90)
    )
    
    # Lotes Ibuprofeno (Total Stock = 40, Umbral = 10 -> Stock Saludable)
    Batch.objects.create(
        product=p_ibuprofeno,
        batch_number="LOTE-I01",
        stock=15,
        expiration_date=today + timedelta(days=120)
    )
    Batch.objects.create(
        product=p_ibuprofeno,
        batch_number="LOTE-I02",
        stock=25,
        expiration_date=today + timedelta(days=200)
    )
    
    # Lotes Amoxicilina (Total Stock Activo = 30, pero tiene un Lote Vencido con 10 unidades)
    # Lote A01: Vencido hace 15 días con stock
    Batch.objects.create(
        product=p_amoxicilina,
        batch_number="LOTE-A01",
        stock=10,
        expiration_date=today - timedelta(days=15)
    )
    # Lote A02: Activo normal
    Batch.objects.create(
        product=p_amoxicilina,
        batch_number="LOTE-A02",
        stock=30,
        expiration_date=today + timedelta(days=180)
    )
    
    # Lotes Panadol Grip (Total Stock = 0, Umbral = 15 -> Dispara Alerta Sin Stock / Critico)
    Batch.objects.create(
        product=p_panadol,
        batch_number="LOTE-PA01",
        stock=0,
        expiration_date=today + timedelta(days=150)
    )
    
    # Lotes Loratadina (Total Stock = 65, Umbral = 8 -> Stock Saludable)
    Batch.objects.create(
        product=p_loratadina,
        batch_number="LOTE-L01",
        stock=65,
        expiration_date=today + timedelta(days=360)
    )
    
    # Lotes Pedialyte (Total Stock = 20, Umbral = 12 -> Stock Saludable)
    Batch.objects.create(
        product=p_pedialyte,
        batch_number="LOTE-PE01",
        stock=20,
        expiration_date=today + timedelta(days=120)
    )
    
    # Lotes Redoxon (Total Stock = 6, Umbral = 10 -> Dispara Alerta de Bajo Stock)
    # Lote V01: Vence en 8 dias (Alerta de Vencimiento Muy Cercano)
    Batch.objects.create(
        product=p_redoxon,
        batch_number="LOTE-V01",
        stock=4,
        expiration_date=today + timedelta(days=8)
    )
    Batch.objects.create(
        product=p_redoxon,
        batch_number="LOTE-V02",
        stock=2,
        expiration_date=today + timedelta(days=220)
    )
    
    print("\n--- DATOS DE PRUEBA POBLADOS EXITOSAMENTE ---")
    print(f"Categorias creadas: {Category.objects.count()}")
    print(f"Productos creados: {Product.objects.count()}")
    print(f"Lotes creados: {Batch.objects.count()}")

if __name__ == '__main__':
    seed_database()
