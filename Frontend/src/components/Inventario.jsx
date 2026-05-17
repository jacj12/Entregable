import React, { useState } from 'react';
import { RefreshCw, Search, AlertTriangle, ChevronDown, ChevronUp } from 'lucide-react';

export function Inventario({
  products,
  categories,
  fetchData
}) {
  const [inventorySearch, setInventorySearch] = useState('');
  const [inventoryCategory, setInventoryCategory] = useState('all');
  const [expandedProducts, setExpandedProducts] = useState({});

  const toggleProductExpand = (id) => {
    setExpandedProducts(prev => ({
      ...prev,
      [id]: !prev[id]
    }));
  };

  // Filtrado de Inventario local
  const filteredInventory = products.filter(p => {
    const matchesSearch = p.name.toLowerCase().includes(inventorySearch.toLowerCase()) || 
                          p.active_ingredient.toLowerCase().includes(inventorySearch.toLowerCase());
    const matchesCategory = inventoryCategory === 'all' || p.category.toString() === inventoryCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <div>
      <div className="header-section" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h1 className="header-title">Existencias & Inventario FEFO</h1>
          <p className="header-subtitle">Control inteligente de existencias acumuladas de medicamentos y desglose de lotes por caducidad.</p>
        </div>
        <button className="pos-btn secondary" onClick={fetchData} style={{ width: 'auto', marginTop: 0 }}>
          <RefreshCw size={16} /> Refrescar Inventario
        </button>
      </div>

      {/* Buscador y Categorías de Inventario */}
      <div className="glass-card" style={{ display: 'flex', gap: '1rem', alignItems: 'center', marginBottom: '2rem' }}>
        <div style={{ position: 'relative', flexGrow: 1 }}>
          <Search size={18} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', opacity: 0.5 }} />
          <input 
            type="text" 
            className="pos-input" 
            placeholder="Buscar medicamento en almacén por nombre o principio..." 
            style={{ paddingLeft: '2.5rem', marginBottom: 0 }}
            value={inventorySearch}
            onChange={e => setInventorySearch(e.target.value)}
          />
        </div>

        <select 
          className="pos-input" 
          style={{ width: '220px', marginBottom: 0, background: '#ffffff' }}
          value={inventoryCategory}
          onChange={e => setInventoryCategory(e.target.value)}
        >
          <option value="all">Todas las Categorías</option>
          {categories.map(c => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
        </select>
      </div>

      {/* Grid o Tabla del Inventario */}
      <div className="glass-card" style={{ padding: 0, overflow: 'hidden' }}>
        {filteredInventory.length === 0 ? (
          <div className="empty-state" style={{ padding: '3rem' }}>
            <AlertTriangle size={36} className="icon-amber" />
            <p>No se encontraron existencias en el inventario para la búsqueda.</p>
          </div>
        ) : (
          <div className="table-container">
            <table className="premium-table">
              <thead>
                <tr>
                  <th style={{ width: '60px' }}></th>
                  <th>Medicamento</th>
                  <th>Ingrediente Activo</th>
                  <th>Categoría</th>
                  <th style={{ textAlign: 'right' }}>Existencias Totales</th>
                  <th style={{ textAlign: 'center' }}>Estado Semáforo</th>
                </tr>
              </thead>
              <tbody>
                {filteredInventory.map(p => {
                  let statusBadgeClass = 'badge-success';
                  let statusText = 'Abastecido';

                  if (p.total_stock === 0) {
                    statusBadgeClass = 'badge-danger';
                    statusText = 'Agotado';
                  } else if (p.needs_restock) {
                    statusBadgeClass = 'badge-warning';
                    statusText = 'Critico';
                  }

                  const isExpanded = !!expandedProducts[p.id];
                  const categoryObj = categories.find(c => c.id === p.category);

                  return (
                    <React.Fragment key={p.id}>
                      <tr 
                        style={{ cursor: 'pointer', transition: 'background 0.2s' }}
                        onClick={() => toggleProductExpand(p.id)}
                      >
                        <td style={{ textAlign: 'center' }}>
                          {isExpanded ? <ChevronUp size={18} style={{ opacity: 0.7 }} /> : <ChevronDown size={18} style={{ opacity: 0.7 }} />}
                        </td>
                        <td style={{ fontWeight: 600, color: 'var(--color-text-active)' }}>{p.name}</td>
                        <td style={{ color: 'var(--color-text-muted)', fontSize: '0.85rem' }}>{p.active_ingredient}</td>
                        <td>{categoryObj ? categoryObj.name : 'No Asignada'}</td>
                        <td style={{ textAlign: 'right', fontWeight: 'bold', fontSize: '1rem', color: 'var(--color-text-active)' }}>
                          {p.total_stock} unidades
                        </td>
                        <td style={{ textAlign: 'center' }}>
                          <span className={`badge ${statusBadgeClass}`} style={{ fontSize: '0.75rem', padding: '0.3rem 0.6rem' }}>
                            {statusText}
                          </span>
                        </td>
                      </tr>

                      {/* Fila colapsable FEFO de lotes específicos del producto */}
                      {isExpanded && (
                        <tr>
                          <td colSpan="6" style={{ background: '#f8fafc', borderTop: 'none', borderBottom: '1px solid var(--border-glass)', padding: '1rem 2rem' }}>
                            <div style={{ paddingLeft: '2rem' }}>
                              <h4 style={{ color: 'var(--color-text-active)', fontWeight: 600, fontSize: '0.85rem', marginBottom: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Desglose FEFO de Lotes Físicos</h4>
                              
                              {p.batches && p.batches.length > 0 ? (
                                <div className="table-container" style={{ maxHeight: '200px', overflowY: 'auto', border: '1px solid var(--border-glass)', borderRadius: '6px', background: '#ffffff' }}>
                                  <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.8rem', textAlign: 'left' }}>
                                    <thead style={{ background: '#f1f5f9', borderBottom: '1px solid var(--border-glass)' }}>
                                      <tr>
                                        <th style={{ padding: '0.5rem 1rem', color: 'var(--color-text-muted)', fontWeight: 600 }}>Nº de Lote</th>
                                        <th style={{ padding: '0.5rem 1rem', color: 'var(--color-text-muted)', fontWeight: 600 }}>Cantidad en Stock</th>
                                        <th style={{ padding: '0.5rem 1rem', color: 'var(--color-text-muted)', fontWeight: 600 }}>Fecha Expiración</th>
                                        <th style={{ padding: '0.5rem 1rem', color: 'var(--color-text-muted)', fontWeight: 600 }}>Estado FEFO</th>
                                      </tr>
                                    </thead>
                                    <tbody>
                                      {p.batches.map(b => {
                                        let batchBadgeClass = 'badge-success';
                                        let batchBadgeLabel = 'Lote Vigente';

                                        if (b.is_expired) {
                                          batchBadgeClass = 'badge-danger';
                                          batchBadgeLabel = 'LOTE VENCIDO';
                                        } else if (b.days_until_expiry !== null && b.days_until_expiry <= 30) {
                                          batchBadgeClass = 'badge-warning';
                                          batchBadgeLabel = `Expira en ${b.days_until_expiry} días`;
                                        } else if (b.days_until_expiry !== null) {
                                          batchBadgeLabel = `${b.days_until_expiry} días restantes`;
                                        }

                                        return (
                                          <tr key={b.id} style={{ borderBottom: '1px solid var(--border-glass)' }}>
                                            <td style={{ padding: '0.75rem 1rem', fontWeight: 600, color: 'var(--color-primary)' }}>{b.batch_number}</td>
                                            <td style={{ padding: '0.75rem 1rem', fontWeight: 'bold', color: 'var(--color-text-active)' }}>{b.stock} uds</td>
                                            <td style={{ padding: '0.75rem 1rem', color: 'var(--color-text-main)' }}>{b.expiration_date}</td>
                                            <td style={{ padding: '0.75rem 1rem' }}>
                                              <span className={`badge ${batchBadgeClass}`} style={{ fontSize: '0.75rem', padding: '0.25rem 0.5rem' }}>
                                                {batchBadgeLabel}
                                              </span>
                                            </td>
                                          </tr>
                                        );
                                      })}
                                    </tbody>
                                  </table>
                                </div>
                              ) : (
                                <p style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)' }}>No se registran lotes para este medicamento en el sistema.</p>
                              )}
                            </div>
                          </td>
                        </tr>
                      )}
                    </React.Fragment>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
