# pyrefly: ignore [missing-import]
from rest_framework import serializers
from django.db import transaction
from datetime import date
from .models import Category, Product, Batch, Sale, SaleDetail

class CategorySerializer(serializers.ModelSerializer):
    product_count = serializers.SerializerMethodField()

    class Meta:
        model = Category
        fields = ['id', 'name', 'description', 'product_count']

    def get_product_count(self, obj):
        return obj.products.count()

class BatchSerializer(serializers.ModelSerializer):
    is_expired = serializers.ReadOnlyField()
    days_until_expiry = serializers.ReadOnlyField()
    product_name = serializers.CharField(source='product.name', read_only=True)

    class Meta:
        model = Batch
        fields = [
            'id', 'product', 'product_name', 'batch_number', 
            'stock', 'expiration_date', 'is_expired', 
            'days_until_expiry', 'created_at'
        ]

class ProductSerializer(serializers.ModelSerializer):
    category_name = serializers.CharField(source='category.name', read_only=True)
    total_stock = serializers.ReadOnlyField()
    needs_restock = serializers.ReadOnlyField()
    status_level = serializers.ReadOnlyField()
    days_to_next_expiration = serializers.ReadOnlyField()
    has_near_expiration_batches = serializers.ReadOnlyField()
    batches = BatchSerializer(many=True, read_only=True)

    class Meta:
        model = Product
        fields = [
            'id', 'name', 'active_ingredient', 'category', 'category_name',
            'price', 'cost', 'min_stock_threshold', 'created_at',
            'total_stock', 'needs_restock', 'status_level',
            'days_to_next_expiration', 'has_near_expiration_batches',
            'batches'
        ]

class SaleDetailSerializer(serializers.ModelSerializer):
    product_name = serializers.CharField(source='product.name', read_only=True)
    batch_number = serializers.CharField(source='batch.batch_number', read_only=True)

    class Meta:
        model = SaleDetail
        fields = [
            'id', 'product', 'product_name', 'batch', 'batch_number',
            'quantity', 'price', 'subtotal'
        ]

class SaleSerializer(serializers.ModelSerializer):
    details = SaleDetailSerializer(many=True, read_only=True)
    items = serializers.ListField(child=serializers.DictField(), write_only=True)

    class Meta:
        model = Sale
        fields = [
            'id', 'cashier', 'client_name', 'total', 'amount_paid',
            'change', 'created_at', 'details', 'items'
        ]
        read_only_fields = ['total', 'change', 'created_at']

    def create(self, validated_data):
        items_data = validated_data.pop('items')
        amount_paid = validated_data.get('amount_paid', 0.00)
        
        with transaction.atomic():
            # Crear la cabecera de la venta temporalmente con total 0
            sale = Sale.objects.create(
                cashier=validated_data.get('cashier', 'Farmacéutico de Turno'),
                client_name=validated_data.get('client_name', 'Público General'),
                amount_paid=amount_paid,
                total=0.00,
                change=0.00
            )
            
            total_sale = 0.00
            
            for item in items_data:
                product_id = item.get('product_id')
                quantity_needed = int(item.get('quantity'))
                
                try:
                    product = Product.objects.get(id=product_id)
                except Product.DoesNotExist:
                    raise serializers.ValidationError(f"El producto con ID {product_id} no existe.")
                
                # Obtener lotes del producto activos (con stock y no vencidos) ordenados por fecha de vencimiento (FEFO)
                active_batches = Batch.objects.filter(
                    product=product,
                    stock__gt=0,
                    expiration_date__gt=date.today()
                ).order_by('expiration_date')
                
                total_available = sum(b.stock for b in active_batches)
                if total_available < quantity_needed:
                    raise serializers.ValidationError(
                        f"Stock insuficiente para {product.name}. Solicitado: {quantity_needed}, Disponible no vencido: {total_available}."
                    )
                
                # Descontar stock de lotes aplicando FEFO
                remaining_qty = quantity_needed
                for batch in active_batches:
                    if remaining_qty <= 0:
                        break
                    
                    if batch.stock >= remaining_qty:
                        # Este lote cubre todo lo que queda
                        batch.stock -= remaining_qty
                        qty_from_batch = remaining_qty
                        remaining_qty = 0
                    else:
                        # Este lote aporta todo su stock y seguimos buscando
                        qty_from_batch = batch.stock
                        remaining_qty -= batch.stock
                        batch.stock = 0
                    
                    batch.save()
                    
                    # Registrar detalle
                    subtotal = qty_from_batch * product.price
                    total_sale += float(subtotal)
                    
                    SaleDetail.objects.create(
                        sale=sale,
                        product=product,
                        batch=batch,
                        quantity=qty_from_batch,
                        price=product.price,
                        subtotal=subtotal
                    )
            
            # Validar que el pago sea suficiente
            if float(amount_paid) < total_sale:
                raise serializers.ValidationError(
                    f"El monto pagado (S/. {amount_paid:.2f}) es insuficiente para cubrir el total de la venta (S/. {total_sale:.2f})."
                )
            
            change = float(amount_paid) - total_sale
            sale.total = total_sale
            sale.change = change
            sale.save()
            
            return sale
