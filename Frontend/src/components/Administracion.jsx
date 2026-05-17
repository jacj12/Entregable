import React from 'react';
import { RefreshCw, Plus, Edit, Trash2, AlertTriangle, X } from 'lucide-react';

export function Administracion({
  products,
  categories,
  fetchData,
  adminSubTab,
  setAdminSubTab,
  
  // Product Form states
  showProductForm,
  setShowProductForm,
  prodId,
  setProdId,
  prodName,
  setProdName,
  prodActive,
  setProdActive,
  prodCategory,
  setProdCategory,
  prodPrice,
  setProdPrice,
  prodCost,
  setProdCost,
  prodThreshold,
  setProdThreshold,
  handleProductSubmit,
  handleProductDelete,
  handleProductEditClick,

  // Batch Form states
  showBatchForm,
  setShowBatchForm,
  batchNumber,
  setBatchNumber,
  batchProduct,
  setBatchProduct,
  batchStock,
  setBatchStock,
  batchExpiration,
  setBatchExpiration,
  handleBatchSubmit,
  handleBatchDelete,

  // Category Form states
  showCategoryForm,
  setShowCategoryForm,
  catName,
  setCatName,
  catDesc,
  setCatDesc,
  handleCategorySubmit,
  handleCategoryDelete
}) {

  // Obtener todos los lotes de todos los productos para la pestaña Lotes
  const allBatches = [];
  products.forEach(p => {
    if (p.batches) {
      p.batches.forEach(b => {
        allBatches.push(b);
      });
    }
  });

  return (
    <div>
      <div className="header-section" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h1 className="header-title">Administración del Sistema</h1>
          <p className="header-subtitle">Gestión interactiva del catálogo de medicamentos, lotes físicos y categorías.</p>
        </div>
        <button className="pos-btn secondary" onClick={fetchData} style={{ width: 'auto', marginTop: 0 }}>
          <RefreshCw size={16} /> Refrescar Catálogo
        </button>
      </div>

      {/* Sub-Navegación Administrativa */}
      <div style={{ display: 'flex', gap: '1rem', marginBottom: '2rem', borderBottom: '1px solid var(--border-glass)', paddingBottom: '1rem' }}>
        <button 
          className={`pos-btn ${adminSubTab === 'products' ? '' : 'secondary'}`}
          style={{ width: 'auto', marginTop: 0, padding: '0.6rem 1.5rem', fontSize: '0.9rem' }}
          onClick={() => setAdminSubTab('products')}
        >
          Medicamentos
        </button>
        <button 
          className={`pos-btn ${adminSubTab === 'batches' ? '' : 'secondary'}`}
          style={{ width: 'auto', marginTop: 0, padding: '0.6rem 1.5rem', fontSize: '0.9rem' }}
          onClick={() => setAdminSubTab('batches')}
        >
          Lotes / Existencias
        </button>
        <button 
          className={`pos-btn ${adminSubTab === 'categories' ? '' : 'secondary'}`}
          style={{ width: 'auto', marginTop: 0, padding: '0.6rem 1.5rem', fontSize: '0.9rem' }}
          onClick={() => setAdminSubTab('categories')}
        >
          Categorías Médicas
        </button>
      </div>

      {/* SUB-SECCIÓN 1: PRODUCTOS */}
      {adminSubTab === 'products' && (
        <div className="glass-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
            <h2 className="panel-title" style={{ marginBottom: 0 }}>Catálogo de Medicamentos Registrados</h2>
            <button 
              className="pos-btn" 
              style={{ width: 'auto', marginTop: 0, display: 'flex', alignItems: 'center', gap: '0.4rem' }}
              onClick={() => {
                setProdId(null);
                setProdName('');
                setProdActive('');
                setProdCategory(categories[0]?.id.toString() || '');
                setProdPrice('');
                setProdCost('');
                setProdThreshold('10');
                setShowProductForm(true);
              }}
            >
              <Plus size={16} /> Registrar Medicamento
            </button>
          </div>

          <div className="table-container">
            <table className="premium-table">
              <thead>
                <tr>
                  <th>Nombre Comercial</th>
                  <th>Principio Activo</th>
                  <th>Categoría</th>
                  <th style={{ textAlign: 'right' }}>Precio Venta</th>
                  <th style={{ textAlign: 'right' }}>Costo Base</th>
                  <th style={{ textAlign: 'right' }}>Stock Total</th>
                  <th style={{ textAlign: 'center' }}>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {products.map(p => (
                  <tr key={p.id}>
                    <td style={{ fontWeight: 600, color: 'var(--color-text-active)' }}>{p.name}</td>
                    <td>{p.active_ingredient}</td>
                    <td>{p.category_name}</td>
                    <td style={{ textAlign: 'right', fontWeight: 'bold', color: 'var(--color-primary)' }}>S/. {parseFloat(p.price).toFixed(2)}</td>
                    <td style={{ textAlign: 'right', color: 'var(--color-text-muted)' }}>S/. {parseFloat(p.cost).toFixed(2)}</td>
                    <td style={{ textAlign: 'right', fontWeight: 600, color: p.total_stock === 0 ? 'var(--color-danger)' : 'var(--color-text-active)' }}>{p.total_stock} uds</td>
                    <td style={{ textAlign: 'center' }}>
                      <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'center' }}>
                        <button 
                          className="pos-btn secondary"
                          style={{ width: 'auto', marginTop: 0, padding: '0.4rem 0.6rem' }}
                          onClick={() => handleProductEditClick(p)}
                        >
                          <Edit size={14} />
                        </button>
                        <button 
                          className="pos-btn secondary"
                          style={{ width: 'auto', marginTop: 0, padding: '0.4rem 0.6rem', color: 'var(--color-danger)' }}
                          onClick={() => handleProductDelete(p.id)}
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* SUB-SECCIÓN 2: LOTES */}
      {adminSubTab === 'batches' && (
        <div className="glass-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
            <h2 className="panel-title" style={{ marginBottom: 0 }}>Lotes Físicos FEFO de Medicamentos</h2>
            <button 
              className="pos-btn" 
              style={{ width: 'auto', marginTop: 0, display: 'flex', alignItems: 'center', gap: '0.4rem' }}
              onClick={() => {
                setBatchNumber('');
                setBatchProduct(products[0]?.id.toString() || '');
                setBatchStock('');
                setBatchExpiration('');
                setShowBatchForm(true);
              }}
            >
              <Plus size={16} /> Abastecer Nuevo Lote
            </button>
          </div>

          <div className="table-container">
            <table className="premium-table">
              <thead>
                <tr>
                  <th>Nº de Lote</th>
                  <th>Medicamento</th>
                  <th style={{ textAlign: 'right' }}>Stock Físico</th>
                  <th>Fecha de Caducidad</th>
                  <th>Estado Sanitarios</th>
                  <th style={{ textAlign: 'center' }}>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {allBatches.map(b => {
                  let batchBadgeClass = 'badge-success';
                  let batchBadgeLabel = 'Vigente';

                  if (b.is_expired) {
                    batchBadgeClass = 'badge-danger';
                    batchBadgeLabel = 'VENCIDO';
                  } else if (b.days_until_expiry !== null && b.days_until_expiry <= 30) {
                    batchBadgeClass = 'badge-warning';
                    batchBadgeLabel = `Próximo a vencer (${b.days_until_expiry}d)`;
                  }

                  return (
                    <tr key={b.id}>
                      <td style={{ fontWeight: 600, color: 'var(--color-primary)' }}>{b.batch_number}</td>
                      <td>{b.product_name}</td>
                      <td style={{ textAlign: 'right', fontWeight: 'bold', color: 'var(--color-text-active)' }}>{b.stock} uds</td>
                      <td>{b.expiration_date}</td>
                      <td>
                        <span className={`badge ${batchBadgeClass}`} style={{ fontSize: '0.75rem', padding: '0.25rem 0.5rem' }}>
                          {batchBadgeLabel}
                        </span>
                      </td>
                      <td style={{ textAlign: 'center' }}>
                        <button 
                          className="pos-btn secondary"
                          style={{ width: 'auto', marginTop: 0, padding: '0.4rem 0.6rem', color: 'var(--color-danger)' }}
                          onClick={() => handleBatchDelete(b.id)}
                        >
                          <Trash2 size={14} />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* SUB-SECCIÓN 3: CATEGORÍAS */}
      {adminSubTab === 'categories' && (
        <div className="glass-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
            <h2 className="panel-title" style={{ marginBottom: 0 }}>Clasificaciones Terapéuticas Médicas</h2>
            <button 
              className="pos-btn" 
              style={{ width: 'auto', marginTop: 0, display: 'flex', alignItems: 'center', gap: '0.4rem' }}
              onClick={() => {
                setCatName('');
                setCatDesc('');
                setShowCategoryForm(true);
              }}
            >
              <Plus size={16} /> Nueva Categoría
            </button>
          </div>

          <div className="table-container">
            <table className="premium-table">
              <thead>
                <tr>
                  <th>Nombre Categoría</th>
                  <th>Descripción Terapéutica</th>
                  <th style={{ textAlign: 'right' }}>Productos Asociados</th>
                  <th style={{ textAlign: 'center' }}>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {categories.map(c => (
                  <tr key={c.id}>
                    <td style={{ fontWeight: 600, color: 'var(--color-text-active)' }}>{c.name}</td>
                    <td>{c.description}</td>
                    <td style={{ textAlign: 'right', fontWeight: 'bold' }}>{c.product_count} items</td>
                    <td style={{ textAlign: 'center' }}>
                      <button 
                        className="pos-btn secondary"
                        style={{ width: 'auto', marginTop: 0, padding: '0.4rem 0.6rem', color: 'var(--color-danger)' }}
                        onClick={() => handleCategoryDelete(c.id)}
                      >
                        <Trash2 size={14} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* FORMULARIO PRODUCTO MODAL */}
      {showProductForm && (
        <div style={{
          position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
          background: 'rgba(15, 23, 42, 0.45)', display: 'flex',
          alignItems: 'center', justifyContent: 'center', zIndex: 9999,
          backdropFilter: 'blur(4px)'
        }}>
          <div className="glass-card" style={{ width: '500px', background: '#ffffff', border: '1px solid var(--border-glass)', padding: '1.5rem', boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', borderBottom: '1px solid var(--border-glass)', paddingBottom: '0.8rem' }}>
              <h2 style={{ color: 'var(--color-text-active)', fontSize: '1.25rem', fontWeight: 700 }}>{prodId ? 'Editar Medicamento' : 'Registrar Nuevo Medicamento'}</h2>
              <button 
                type="button" 
                style={{ background: 'none', border: 'none', color: 'var(--color-text-muted)', cursor: 'pointer' }}
                onClick={() => setShowProductForm(false)}
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleProductSubmit}>
              <div className="input-group">
                <label className="input-label">Nombre Comercial</label>
                <input 
                  type="text" className="pos-input" placeholder="ej: Amoxicilina Duo 1g"
                  value={prodName} onChange={e => setProdName(e.target.value)} required
                />
              </div>

              <div className="input-group">
                <label className="input-label">Principio Activo</label>
                <input 
                  type="text" className="pos-input" placeholder="ej: Amoxicilina + Acido Clavulanico"
                  value={prodActive} onChange={e => setProdActive(e.target.value)} required
                />
              </div>

              <div className="input-group">
                <label className="input-label">Categoría Terapéutica</label>
                <select 
                  className="pos-input" style={{ background: '#ffffff' }}
                  value={prodCategory} onChange={e => setProdCategory(e.target.value)} required
                >
                  <option value="">Selecciona una Categoría</option>
                  {categories.map(c => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div className="input-group">
                  <label className="input-label">Precio de Venta (S/.)</label>
                  <input 
                    type="number" step="0.01" min="0" className="pos-input" placeholder="0.00"
                    value={prodPrice} onChange={e => setProdPrice(e.target.value)} required
                  />
                </div>

                <div className="input-group">
                  <label className="input-label">Costo de Adquisición (S/.)</label>
                  <input 
                    type="number" step="0.01" min="0" className="pos-input" placeholder="0.00"
                    value={prodCost} onChange={e => setProdCost(e.target.value)} required
                  />
                </div>
              </div>

              <div className="input-group">
                <label className="input-label">Umbral de Alerta Stock Bajo</label>
                <input 
                  type="number" min="1" className="pos-input" placeholder="10"
                  value={prodThreshold} onChange={e => setProdThreshold(e.target.value)} required
                />
              </div>

              <button type="submit" className="pos-btn" style={{ marginTop: '1rem' }}>
                {prodId ? 'Guardar Cambios' : 'Registrar Medicamento'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* FORMULARIO LOTE MODAL */}
      {showBatchForm && (
        <div style={{
          position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
          background: 'rgba(15, 23, 42, 0.45)', display: 'flex',
          alignItems: 'center', justifyContent: 'center', zIndex: 9999,
          backdropFilter: 'blur(4px)'
        }}>
          <div className="glass-card" style={{ width: '450px', background: '#ffffff', border: '1px solid var(--border-glass)', padding: '1.5rem', boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', borderBottom: '1px solid var(--border-glass)', paddingBottom: '0.8rem' }}>
              <h2 style={{ color: 'var(--color-text-active)', fontSize: '1.25rem', fontWeight: 700 }}>Abastecer Medicamento (Nuevo Lote)</h2>
              <button 
                type="button" 
                style={{ background: 'none', border: 'none', color: 'var(--color-text-muted)', cursor: 'pointer' }}
                onClick={() => setShowBatchForm(false)}
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleBatchSubmit}>
              <div className="input-group">
                <label className="input-label">Código de Lote (Nº Lote)</label>
                <input 
                  type="text" className="pos-input" placeholder="ej: LOTE-A99"
                  value={batchNumber} onChange={e => setBatchNumber(e.target.value)} required
                />
              </div>

              <div className="input-group">
                <label className="input-label">Seleccionar Medicamento</label>
                <select 
                  className="pos-input" style={{ background: '#ffffff' }}
                  value={batchProduct} onChange={e => setBatchProduct(e.target.value)} required
                >
                  <option value="">Selecciona Medicamento</option>
                  {products.map(p => (
                    <option key={p.id} value={p.id}>{p.name}</option>
                  ))}
                </select>
              </div>

              <div className="input-group">
                <label className="input-label">Existencias Ingresadas (Unidades)</label>
                <input 
                  type="number" min="1" className="pos-input" placeholder="ej: 100"
                  value={batchStock} onChange={e => setBatchStock(e.target.value)} required
                />
              </div>

              <div className="input-group">
                <label className="input-label">Fecha de Vencimiento / Expiración</label>
                <input 
                  type="date" className="pos-input"
                  value={batchExpiration} onChange={e => setBatchExpiration(e.target.value)} required
                />
              </div>

              <button type="submit" className="pos-btn" style={{ marginTop: '1rem' }}>
                Ingresar Lote a Almacén
              </button>
            </form>
          </div>
        </div>
      )}

      {/* FORMULARIO CATEGORÍA MODAL */}
      {showCategoryForm && (
        <div style={{
          position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
          background: 'rgba(15, 23, 42, 0.45)', display: 'flex',
          alignItems: 'center', justifyContent: 'center', zIndex: 9999,
          backdropFilter: 'blur(4px)'
        }}>
          <div className="glass-card" style={{ width: '450px', background: '#ffffff', border: '1px solid var(--border-glass)', padding: '1.5rem', boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', borderBottom: '1px solid var(--border-glass)', paddingBottom: '0.8rem' }}>
              <h2 style={{ color: 'var(--color-text-active)', fontSize: '1.25rem', fontWeight: 700 }}>Crear Categoría Médica</h2>
              <button 
                type="button" 
                style={{ background: 'none', border: 'none', color: 'var(--color-text-muted)', cursor: 'pointer' }}
                onClick={() => setShowCategoryForm(false)}
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleCategorySubmit}>
              <div className="input-group">
                <label className="input-label">Nombre de la Categoría</label>
                <input 
                  type="text" className="pos-input" placeholder="ej: Dermatologia"
                  value={catName} onChange={e => setCatName(e.target.value)} required
                />
              </div>

              <div className="input-group">
                <label className="input-label">Descripción Terapéutica</label>
                <textarea 
                  className="pos-input" style={{ height: '80px', padding: '0.6rem', background: '#ffffff', color: 'var(--color-text-active)' }}
                  placeholder="ej: Medicamentos para el tratamiento y cuidado de afecciones de la piel."
                  value={catDesc} onChange={e => setCatDesc(e.target.value)} required
                />
              </div>

              <button type="submit" className="pos-btn" style={{ marginTop: '1rem' }}>
                Crear Categoría
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
