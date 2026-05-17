from django.db import models
from datetime import date, timedelta

class Category(models.Model):
    name = models.CharField(max_length=100, unique=True, verbose_name="Nombre de Categoría")
    description = models.TextField(blank=True, null=True, verbose_name="Descripción")

    class Meta:
        verbose_name = "Categoría"
        verbose_name_plural = "Categorías"

    def __str__(self):
        return self.name

class Product(models.Model):
    name = models.CharField(max_length=200, verbose_name="Nombre Comercial")
    active_ingredient = models.CharField(max_length=200, blank=True, null=True, verbose_name="Principio Activo")
    category = models.ForeignKey(Category, on_delete=models.PROTECT, related_name='products', verbose_name="Categoría")
    price = models.DecimalField(max_digits=10, decimal_places=2, verbose_name="Precio de Venta (S/.)")
    cost = models.DecimalField(max_digits=10, decimal_places=2, verbose_name="Costo de Compra (S/.)")
    min_stock_threshold = models.PositiveIntegerField(default=10, verbose_name="Umbral de Stock Mínimo (Alerta)")
    created_at = models.DateTimeField(auto_now_add=True, verbose_name="Fecha de Creación")

    class Meta:
        verbose_name = "Producto"
        verbose_name_plural = "Productos"

    def __str__(self):
        return f"{self.name} ({self.active_ingredient})" if self.active_ingredient else self.name

    @property
    def total_stock(self):
        """
        Calcula el stock total sumando el stock de todos sus lotes.
        Si la vista utilizó 'annotate' (optimización N+1), lee el valor anotado.
        """
        if hasattr(self, 'total_stock_annotated'):
            return self.total_stock_annotated or 0
        return sum(batch.stock for batch in self.batches.all())

    @property
    def needs_restock(self):
        """
        Indica si el producto está en alerta de bajo stock.
        """
        return self.total_stock <= self.min_stock_threshold

    @property
    def status_level(self):
        """
        Semáforo para visualización premium en el Frontend.
        - 'critical' (Rojo): Stock es 0.
        - 'low' (Amarillo): Stock es mayor a 0 pero menor o igual al umbral.
        - 'ok' (Verde): Stock supera el umbral.
        """
        stock = self.total_stock
        if stock == 0:
            return "critical"
        elif stock <= self.min_stock_threshold:
            return "low"
        return "ok"

    @property
    def days_to_next_expiration(self):
        """
        Retorna la cantidad de días faltantes para el vencimiento del lote más próximo a vencer (que tenga stock).
        """
        active_batches = self.batches.filter(stock__gt=0).order_by('expiration_date')
        if active_batches.exists():
            delta = active_batches.first().expiration_date - date.today()
            return delta.days
        return None

    @property
    def has_near_expiration_batches(self):
        """
        Indica si hay lotes activos con stock que vencen en menos de 30 días.
        """
        days = self.days_to_next_expiration
        return days is not None and days <= 30

class Batch(models.Model):
    product = models.ForeignKey(Product, on_delete=models.CASCADE, related_name='batches', verbose_name="Producto")
    batch_number = models.CharField(max_length=50, verbose_name="Número de Lote")
    stock = models.PositiveIntegerField(verbose_name="Stock del Lote")
    expiration_date = models.DateField(verbose_name="Fecha de Vencimiento")
    created_at = models.DateTimeField(auto_now_add=True, verbose_name="Fecha de Registro")

    class Meta:
        verbose_name = "Lote"
        verbose_name_plural = "Lotes"
        ordering = ['expiration_date']

    def __str__(self):
        return f"Lote {self.batch_number} - {self.product.name} (Stock: {self.stock})"

    @property
    def is_expired(self):
        return self.expiration_date <= date.today()

    @property
    def days_until_expiry(self):
        delta = self.expiration_date - date.today()
        return delta.days

class Sale(models.Model):
    cashier = models.CharField(max_length=150, default='Farmacéutico de Turno', verbose_name="Atendido por")
    client_name = models.CharField(max_length=200, default='Público General', verbose_name="Cliente")
    total = models.DecimalField(max_digits=10, decimal_places=2, default=0.0, verbose_name="Total General (S/.)")
    amount_paid = models.DecimalField(max_digits=10, decimal_places=2, default=0.0, verbose_name="Monto Pagado (S/.)")
    change = models.DecimalField(max_digits=10, decimal_places=2, default=0.0, verbose_name="Vuelto (S/.)")
    created_at = models.DateTimeField(auto_now_add=True, verbose_name="Fecha de Venta")

    class Meta:
        verbose_name = "Venta"
        verbose_name_plural = "Ventas"
        ordering = ['-created_at']

    def __str__(self):
        return f"Venta #{self.id} - Total: S/. {self.total} ({self.created_at.strftime('%d/%m/%Y %H:%M')})"

class SaleDetail(models.Model):
    sale = models.ForeignKey(Sale, on_delete=models.CASCADE, related_name='details', verbose_name="Venta")
    product = models.ForeignKey(Product, on_delete=models.PROTECT, verbose_name="Producto")
    batch = models.ForeignKey(Batch, on_delete=models.PROTECT, verbose_name="Lote del que se vendió")
    quantity = models.PositiveIntegerField(verbose_name="Cantidad")
    price = models.DecimalField(max_digits=10, decimal_places=2, verbose_name="Precio Unitario (S/.)")
    subtotal = models.DecimalField(max_digits=10, decimal_places=2, verbose_name="Subtotal (S/.)")

    class Meta:
        verbose_name = "Detalle de Venta"
        verbose_name_plural = "Detalles de Venta"

    def __str__(self):
        return f"{self.quantity}x {self.product.name} (Lote: {self.batch.batch_number})"
