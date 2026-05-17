import React from 'react';
import { Search, AlertTriangle, ShoppingBag, Plus, Minus, Trash2, Check, Pill } from 'lucide-react';
import { Packaging3D } from './Packaging3D';

export function POSExpress({
  products,
  categories,
  cart,
  addToCart,
  updateCartQuantity,
  removeFromCart,
  posSearch,
  setPosSearch,
  selectedCategory,
  setSelectedCategory,
  clientName,
  setClientName,
  amountPaid,
  setAmountPaid,
  handleCheckoutSubmit,
  saleReceipt,
  setSaleReceipt
}) {
  // Cálculos locales para el Carrito
  const total = cart.reduce((sum, item) => sum + parseFloat(item.product.price) * item.quantity, 0);
  const subtotal = total / 1.18;
  const igv = total - subtotal;
  const change = amountPaid ? Math.max(0, parseFloat(amountPaid) - total) : 0;

  // Filtrado de productos local para el catálogo POS
  const filteredProducts = products.filter(p => {
    const matchesSearch = p.name.toLowerCase().includes(posSearch.toLowerCase()) || 
                          p.active_ingredient.toLowerCase().includes(posSearch.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || p.category.toString() === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <div style={{ height: '100%' }}>
      {/* Modal de Éxito de Venta sobrepuesto - Diseño de Recibo Térmico Corporativo */}
      {saleReceipt && (
        <div style={{
          position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
          background: 'rgba(15, 23, 42, 0.45)', display: 'flex',
          alignItems: 'center', justifySelf: 'center',
          justifyContent: 'center', zIndex: 9999,
          backdropFilter: 'blur(4px)', width: '100%'
        }}>
          <div className="glass-card" style={{ width: '450px', background: '#ffffff', border: '1px solid var(--border-glass)', padding: '1.8rem', boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)' }}>
            <div style={{ textAlign: 'center', marginBottom: '1.5rem' }}>
              <div style={{
                background: 'rgba(16, 185, 129, 0.1)',
                color: 'var(--color-success)',
                width: '54px',
                height: '54px',
                borderRadius: '50%',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: '1rem',
                border: '1px solid rgba(16, 185, 129, 0.2)'
              }}>
                <Check size={28} />
              </div>
              <h2 style={{ color: 'var(--color-text-active)', fontSize: '1.4rem', fontWeight: 700 }}>¡Venta Exitosa!</h2>
              <p style={{ color: 'var(--color-text-muted)', fontSize: '0.85rem' }}>Nova Salud POS Ticket #000{saleReceipt.id}</p>
            </div>

            <div style={{ borderTop: '1px dashed var(--border-glass)', borderBottom: '1px dashed var(--border-glass)', padding: '1rem 0', margin: '1rem 0' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.4rem', fontSize: '0.85rem' }}>
                <span style={{ color: 'var(--color-text-muted)' }}>Cajero:</span>
                <span style={{ color: 'var(--color-text-active)', fontWeight: 600 }}>{saleReceipt.cashier}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.8rem', fontSize: '0.85rem' }}>
                <span style={{ color: 'var(--color-text-muted)' }}>Cliente:</span>
                <span style={{ color: 'var(--color-text-active)', fontWeight: 600 }}>{saleReceipt.client_name}</span>
              </div>

              <div style={{ margin: '1rem 0' }}>
                <span style={{ fontSize: '0.8rem', textTransform: 'uppercase', color: 'var(--color-text-muted)', fontWeight: 600, display: 'block', marginBottom: '0.5rem' }}>Productos</span>
                {saleReceipt.details && saleReceipt.details.map(det => (
                  <div key={det.id} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', marginBottom: '0.3rem' }}>
                    <span style={{ color: 'var(--color-text-active)' }}>{det.product_name} <span style={{ color: 'var(--color-text-muted)' }}>(x{det.quantity})</span></span>
                    <span style={{ color: 'var(--color-text-active)', fontWeight: 500 }}>S/. {parseFloat(det.subtotal).toFixed(2)}</span>
                  </div>
                ))}
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem', marginBottom: '1.5rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem' }}>
                <span style={{ color: 'var(--color-text-muted)' }}>Total Venta:</span>
                <span style={{ color: 'var(--color-text-active)', fontWeight: 700 }}>S/. {parseFloat(saleReceipt.total).toFixed(2)}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem' }}>
                <span style={{ color: 'var(--color-text-muted)' }}>Efectivo Pagado:</span>
                <span style={{ color: 'var(--color-text-active)', fontWeight: 600 }}>S/. {parseFloat(saleReceipt.amount_paid).toFixed(2)}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '1.1rem', borderTop: '1px solid var(--border-glass)', paddingTop: '0.5rem', marginTop: '0.2rem' }}>
                <span style={{ color: 'var(--color-success)', fontWeight: 600 }}>Vuelto a Entregar:</span>
                <span style={{ color: 'var(--color-success)', fontWeight: 700 }}>S/. {parseFloat(saleReceipt.change).toFixed(2)}</span>
              </div>
            </div>

            <button className="pos-btn" onClick={() => setSaleReceipt(null)}>
              Cerrar Recibo
            </button>
          </div>
        </div>
      )}

      {/* POS LAYOUT PRINCIPAL */}
      <div className="pos-layout">
        {/* Panel del Catálogo de Medicamentos */}
        <div className="pos-products-panel">
          
          {/* Barra de Filtros y Búsqueda */}
          <div className="glass-card" style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
            <div style={{ position: 'relative', flexGrow: 1 }}>
              <Search size={18} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', opacity: 0.5 }} />
              <input 
                type="text" 
                className="pos-input" 
                placeholder="Buscar medicamento por nombre o ingrediente activo..." 
                style={{ paddingLeft: '2.5rem', marginBottom: 0 }}
                value={posSearch}
                onChange={e => setPosSearch(e.target.value)}
              />
            </div>

            <select 
              className="pos-input" 
              style={{ width: '220px', marginBottom: 0, background: '#ffffff' }}
              value={selectedCategory}
              onChange={e => setSelectedCategory(e.target.value)}
            >
              <option value="all">Todas las Categorías</option>
              {categories.map(c => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </div>

          {/* Grilla de Medicamentos */}
          {filteredProducts.length === 0 ? (
            <div className="glass-card empty-state" style={{ flexGrow: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
              <AlertTriangle size={36} className="icon-amber" />
              <p>No se encontraron medicamentos que coincidan con la búsqueda.</p>
            </div>
          ) : (
            <div className="pos-products-grid">
              {filteredProducts.map(p => {
                const isOutOfStock = p.total_stock <= 0;
                const categoryObj = categories.find(c => c.id === p.category);
                return (
                  <div 
                    key={p.id} 
                    className={`glass-card pos-product-card ${isOutOfStock ? 'disabled' : ''}`}
                    onClick={() => !isOutOfStock && addToCart(p)}
                  >
                    <div>
                      <Packaging3D categoryName={categoryObj ? categoryObj.name : ''} />
                      <span className="pos-prod-category">
                        {categoryObj ? categoryObj.name : 'Medicamento'}
                      </span>
                      <h3 className="pos-prod-name">{p.name}</h3>
                      <span className="pos-prod-active">{p.active_ingredient}</span>
                    </div>
                    <div className="pos-prod-footer">
                      <span className="pos-prod-price">S/. {parseFloat(p.price).toFixed(2)}</span>
                      <span className={`pos-prod-stock badge ${
                        p.total_stock === 0 ? 'badge-danger' : 
                        p.needs_restock ? 'badge-warning' : 'badge-success'
                      }`}>
                        {p.total_stock === 0 ? 'Agotado' : `${p.total_stock} uds`}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Carrito de Compras POS Lateral */}
        <div className="glass-card pos-cart-panel">
          <form onSubmit={(e) => handleCheckoutSubmit(e)} style={{ display: 'flex', flexDirection: 'column', height: '100%', overflow: 'hidden' }}>
            <div style={{ display: 'flex', flexDirection: 'column', height: '100%', overflow: 'hidden', flexGrow: 1 }}>
              <h2 className="panel-title" style={{ borderBottom: '1px solid var(--border-glass)', paddingBottom: '0.8rem', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <ShoppingBag size={20} className="icon-blue" /> Venta de Medicamentos
              </h2>

              {cart.length === 0 ? (
                <div className="empty-state" style={{ height: '220px', flexGrow: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                  <ShoppingBag size={36} style={{ opacity: 0.3 }} />
                  <p style={{ fontSize: '0.9rem' }}>El carrito de compras está vacío. Selecciona medicamentos del catálogo.</p>
                </div>
              ) : (
                <div className="cart-items-list" style={{ flexGrow: 1, overflowY: 'auto' }}>
                  {cart.map(item => (
                    <div key={item.product.id} className="cart-item">
                      <div className="cart-item-info">
                        <span className="cart-item-name">{item.product.name}</span>
                        <span className="cart-item-price-qty">
                          S/. {parseFloat(item.product.price).toFixed(2)} c/u
                        </span>
                      </div>
                      <div className="cart-qty-control">
                        <button 
                          type="button"
                          className="qty-btn"
                          onClick={() => updateCartQuantity(item.product.id, item.quantity - 1)}
                        >
                          <Minus size={12} />
                        </button>
                        <span style={{ fontSize: '0.9rem', fontWeight: 'bold', minWidth: '16px', textAlign: 'center' }}>
                          {item.quantity}
                        </span>
                        <button 
                          type="button"
                          className="qty-btn"
                          onClick={() => updateCartQuantity(item.product.id, item.quantity + 1)}
                        >
                          <Plus size={12} />
                        </button>
                      </div>
                      <button 
                        type="button"
                        className="remove-item-btn"
                        onClick={() => removeFromCart(item.product.id)}
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Checkout y Pagos */}
            <div className="checkout-section" style={{ borderTop: '1px solid var(--border-glass)', paddingTop: '1rem', marginTop: '1rem' }}>
              <div className="checkout-row">
                <span>Subtotal (Base Imponible)</span>
                <span>S/. {subtotal.toFixed(2)}</span>
              </div>
              <div className="checkout-row">
                <span>IGV (18% Especial)</span>
                <span>S/. {igv.toFixed(2)}</span>
              </div>
              <div className="checkout-row total">
                <span>TOTAL A PAGAR</span>
                <span>S/. {total.toFixed(2)}</span>
              </div>

              <div className="input-group" style={{ marginTop: '1rem' }}>
                <label className="input-label">Nombre del Cliente</label>
                <input 
                  type="text" 
                  className="pos-input" 
                  placeholder="ej: Publico General" 
                  style={{ marginBottom: '0.75rem' }}
                  value={clientName}
                  onChange={e => setClientName(e.target.value)}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div className="input-group">
                  <label className="input-label">Efectivo Recibido</label>
                  <input 
                    type="number" 
                    step="0.01"
                    min="0"
                    className="pos-input" 
                    placeholder="S/. 0.00"
                    style={{ marginBottom: 0 }}
                    value={amountPaid}
                    onChange={e => setAmountPaid(e.target.value)}
                    required={cart.length > 0}
                  />
                </div>

                <div className="input-group">
                  <label className="input-label">Vuelto a Entregar</label>
                  <div style={{
                    height: '42px',
                    display: 'flex',
                    alignItems: 'center',
                    fontWeight: 'bold',
                    fontSize: '1.15rem',
                    color: change > 0 ? 'var(--color-success)' : 'var(--color-text-muted)',
                    paddingLeft: '0.5rem'
                  }}>
                    S/. {change.toFixed(2)}
                  </div>
                </div>
              </div>

              <button 
                type="submit" 
                className="pos-btn" 
                style={{ marginTop: '1.2rem' }}
                disabled={cart.length === 0}
              >
                <ShoppingBag size={18} style={{ marginRight: '0.4rem', verticalAlign: 'middle', display: 'inline-block' }} /> Registrar Venta (POS)
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
