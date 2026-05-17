# pyrefly: ignore [missing-import]
from django.db.models import Sum, Value
from django.db.models.functions import Coalesce
from django.utils import timezone
from datetime import date, timedelta
# pyrefly: ignore [missing-import]
from rest_framework import viewsets, status
# pyrefly: ignore [missing-import]
from rest_framework.views import APIView
# pyrefly: ignore [missing-import]
from rest_framework.response import Response
from .models import Category, Product, Batch, Sale
from .serializers import (
    CategorySerializer, ProductSerializer, BatchSerializer, SaleSerializer
)

class CategoryViewSet(viewsets.ModelViewSet):
    queryset = Category.objects.all().order_by('name')
    serializer_class = CategorySerializer

class ProductViewSet(viewsets.ModelViewSet):
    serializer_class = ProductSerializer

    def get_queryset(self):
        """
        Retorna los productos anotando el stock total acumulado de todos sus lotes
        para evitar el problema de rendimiento N+1.
        También precalcula los lotes relacionados y la categoría.
        """
        return Product.objects.annotate(
            total_stock_annotated=Coalesce(Sum('batches__stock'), Value(0))
        ).prefetch_related('batches').select_related('category').order_by('name')

class BatchViewSet(viewsets.ModelViewSet):
    queryset = Batch.objects.all().select_related('product').order_by('expiration_date')
    serializer_class = BatchSerializer

class SaleViewSet(viewsets.ModelViewSet):
    queryset = Sale.objects.all().prefetch_related('details__product', 'details__batch').order_by('-created_at')
    serializer_class = SaleSerializer
    http_method_names = ['get', 'post', 'head', 'options']

class DashboardStatsView(APIView):
    """
    Endpoint personalizado para retornar los KPIs rápidos del Dashboard de la Botica
    optimizando el rendimiento de consultas a la base de datos.
    """
    def get(self, request):
        today = date.today()
        
        # 1. Total facturado hoy (S/.)
        sales_today = Sale.objects.filter(created_at__date=today)
        total_sales_today = sales_today.aggregate(total_sum=Sum('total'))['total_sum'] or 0.00
        
        # 2. Total de productos registrados
        total_products_count = Product.objects.count()
        
        # 3. Productos con bajo stock (semáforo amarillo/rojo)
        products_annotated = Product.objects.annotate(
            total_stock_annotated=Coalesce(Sum('batches__stock'), Value(0))
        )
        low_stock_products_count = sum(1 for p in products_annotated if p.needs_restock)
                
        # 4. Lotes vencidos (con stock > 0 y fecha vencimiento <= hoy)
        expired_batches_count = Batch.objects.filter(stock__gt=0, expiration_date__lte=today).count()
        
        # 5. Lotes próximos a vencer (con stock > 0, fecha de vencimiento entre mañana y hoy + 30 días)
        near_expiry_limit = today + timedelta(days=30)
        near_expiry_batches_count = Batch.objects.filter(
            stock__gt=0,
            expiration_date__gt=today,
            expiration_date__lte=near_expiry_limit
        ).count()
        
        return Response({
            'total_sales_today': float(total_sales_today),
            'total_products_count': total_products_count,
            'low_stock_products_count': low_stock_products_count,
            'expired_batches_count': expired_batches_count,
            'near_expiry_batches_count': near_expiry_batches_count,
        }, status=status.HTTP_200_OK)
