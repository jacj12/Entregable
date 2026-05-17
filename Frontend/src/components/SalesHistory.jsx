import React, { useState } from 'react';
import { RefreshCw, TrendingUp, FileText, Activity, Filter, AlertTriangle, Pill } from 'lucide-react';

export function SalesHistory({ salesList, fetchData }) {
  const [salesFilterPreset, setSalesFilterPreset] = useState('today');
  const [salesFilterDate, setSalesFilterDate] = useState(new Date().toISOString().substring(0, 10));
  const [salesFilterMonth, setSalesFilterMonth] = useState(new Date().toISOString().substring(0, 7));
  const [salesFilterYear, setSalesFilterYear] = useState(new Date().getFullYear().toString());
  const [viewingSale, setViewingSale] = useState(null);

  // Filtrado de Ventas local
  const filteredSalesList = salesList.filter(sale => {
    if (!sale.created_at) return false;
    const saleDateStr = sale.created_at.substring(0, 10); // YYYY-MM-DD
    const saleMonthStr = sale.created_at.substring(0, 7); // YYYY-MM
    const saleYearStr = sale.created_at.substring(0, 4); // YYYY

    if (salesFilterPreset === 'today') {
      const todayStr = new Date().toISOString().substring(0, 10);
      return saleDateStr === todayStr;
    } else if (salesFilterPreset === 'day') {
      return saleDateStr === salesFilterDate;
    } else if (salesFilterPreset === 'month') {
      return saleMonthStr === salesFilterMonth;
    } else if (salesFilterPreset === 'year') {
      return saleYearStr === salesFilterYear;
    }
    return true;
  });

  const totalSalesSum = filteredSalesList.reduce((sum, sale) => sum + parseFloat(sale.total), 0);
  const averageSaleValue = filteredSalesList.length > 0 ? (totalSalesSum / filteredSalesList.length) : 0;

  return (
    <div>
      <div className="header-section" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h1 className="header-title">Historial de Ventas</h1>
          <p className="header-subtitle">Auditoría detallada de transacciones, facturación por períodos y desglose de tickets digitales.</p>
        </div>
        <button className="pos-btn secondary" onClick={fetchData} style={{ width: 'auto', marginTop: 0 }}>
          <RefreshCw size={16} /> Actualizar Historial
        </button>
      </div>

      {/* Métricas del Período Filtrado */}
      <div className="metrics-grid" style={{ marginBottom: '2rem' }}>
        <div className="metric-card glass-card">
          <div className="metric-header">
            <span className="metric-title">Facturación Total del Período</span>
            <TrendingUp size={20} className="icon-blue" />
          </div>
          <div className="metric-value" style={{ color: 'var(--color-primary)' }}>
            S/. {totalSalesSum.toFixed(2)}
          </div>
          <div className="metric-trend text-emerald">
            Ingresos brutos acumulados
          </div>
        </div>

        <div className="metric-card glass-card">
          <div className="metric-header">
            <span className="metric-title">Transacciones Procesadas</span>
            <FileText size={20} className="icon-purple" />
          </div>
          <div className="metric-value">
            {filteredSalesList.length}
          </div>
          <div className="metric-trend text-blue">
            Ventas concretadas en caja
          </div>
        </div>

        <div className="metric-card glass-card">
          <div className="metric-header">
            <span className="metric-title">Ticket Promedio</span>
            <Activity size={20} className="icon-amber" />
          </div>
          <div className="metric-value" style={{ color: 'var(--color-warning)' }}>
            S/. {averageSaleValue.toFixed(2)}
          </div>
          <div className="metric-trend text-amber">
            Valor medio por cliente
          </div>
        </div>
      </div>

      {/* Filtro por Período (Día, Mes, Año, Hoy) */}
      <div className="glass-card" style={{ marginBottom: '2rem', display: 'flex', gap: '2rem', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.8rem' }}>
          <Filter size={18} className="icon-blue" />
          <span style={{ fontWeight: 600, color: 'var(--color-text-active)', fontSize: '0.95rem' }}>Filtrar Ventas:</span>
          <div style={{ display: 'inline-flex', background: '#f1f5f9', padding: '0.25rem', borderRadius: '8px', border: '1px solid var(--border-glass)' }}>
            <button 
              className={`pos-btn ${salesFilterPreset === 'today' ? '' : 'secondary'}`}
              style={{ width: 'auto', marginTop: 0, padding: '0.4rem 1rem', fontSize: '0.8rem', border: 'none' }}
              onClick={() => setSalesFilterPreset('today')}
            >
              Hoy
            </button>
            <button 
              className={`pos-btn ${salesFilterPreset === 'day' ? '' : 'secondary'}`}
              style={{ width: 'auto', marginTop: 0, padding: '0.4rem 1rem', fontSize: '0.8rem', border: 'none' }}
              onClick={() => setSalesFilterPreset('day')}
            >
              Por Día
            </button>
            <button 
              className={`pos-btn ${salesFilterPreset === 'month' ? '' : 'secondary'}`}
              style={{ width: 'auto', marginTop: 0, padding: '0.4rem 1rem', fontSize: '0.8rem', border: 'none' }}
              onClick={() => setSalesFilterPreset('month')}
            >
              Por Mes
            </button>
            <button 
              className={`pos-btn ${salesFilterPreset === 'year' ? '' : 'secondary'}`}
              style={{ width: 'auto', marginTop: 0, padding: '0.4rem 1rem', fontSize: '0.8rem', border: 'none' }}
              onClick={() => setSalesFilterPreset('year')}
            >
              Por Año
            </button>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          {salesFilterPreset === 'day' && (
            <div>
              <label className="input-label" style={{ marginRight: '0.5rem', display: 'inline-block' }}>Seleccionar Día:</label>
              <input 
                type="date" className="pos-input" style={{ width: '170px', display: 'inline-block', marginBottom: 0 }}
                value={salesFilterDate} onChange={e => setSalesFilterDate(e.target.value)}
              />
            </div>
          )}

          {salesFilterPreset === 'month' && (
            <div>
              <label className="input-label" style={{ marginRight: '0.5rem', display: 'inline-block' }}>Seleccionar Mes:</label>
              <input 
                type="month" className="pos-input" style={{ width: '170px', display: 'inline-block', marginBottom: 0 }}
                value={salesFilterMonth} onChange={e => setSalesFilterMonth(e.target.value)}
              />
            </div>
          )}

          {salesFilterPreset === 'year' && (
            <div>
              <label className="input-label" style={{ marginRight: '0.5rem', display: 'inline-block' }}>Seleccionar Año:</label>
              <select 
                className="pos-input" style={{ width: '120px', display: 'inline-block', marginBottom: 0, background: '#ffffff' }}
                value={salesFilterYear} onChange={e => setSalesFilterYear(e.target.value)}
              >
                <option value="2027">2027</option>
                <option value="2026">2026</option>
                <option value="2025">2025</option>
                <option value="2024">2024</option>
              </select>
            </div>
          )}
        </div>
      </div>

      {/* Listado de Ventas */}
      <div className="glass-card">
        {filteredSalesList.length === 0 ? (
          <div className="empty-state" style={{ padding: '3rem' }}>
            <AlertTriangle size={36} className="icon-amber" />
            <p>No se registraron ventas en el período seleccionado.</p>
          </div>
        ) : (
          <div className="table-container">
            <table className="premium-table">
              <thead>
                <tr>
                  <th>Nº Transacción</th>
                  <th>Cliente</th>
                  <th>Atendido Por</th>
                  <th>Fecha y Hora</th>
                  <th style={{ textAlign: 'right' }}>Monto Total</th>
                  <th style={{ textAlign: 'center' }}>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {filteredSalesList.map(sale => (
                  <tr key={sale.id}>
                    <td style={{ fontWeight: 600, color: 'var(--color-primary)' }}>#000{sale.id}</td>
                    <td>{sale.client_name}</td>
                    <td>{sale.cashier}</td>
                    <td>{new Date(sale.created_at).toLocaleString('es-PE', { timeZone: 'America/Lima' })}</td>
                    <td style={{ fontWeight: 'bold', fontSize: '1.05rem', textAlign: 'right', color: 'var(--color-text-active)' }}>
                      S/. {parseFloat(sale.total).toFixed(2)}
                    </td>
                    <td style={{ textAlign: 'center' }}>
                      <button 
                        className="pos-btn secondary"
                        style={{ width: 'auto', marginTop: 0, padding: '0.4rem 1rem', fontSize: '0.8rem' }}
                        onClick={() => setViewingSale(sale)}
                      >
                        Ver Ticket Digital
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modal Visual del Ticket Histórico - Diseño de Recibo Térmico Corporativo */}
      {viewingSale && (
        <div style={{
          position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
          background: 'rgba(15, 23, 42, 0.45)', display: 'flex',
          alignItems: 'center', justifyContent: 'center', zIndex: 11000,
          backdropFilter: 'blur(4px)'
        }}>
          <div className="glass-card" style={{ width: '380px', background: '#ffffff', border: '1px solid var(--border-glass)', padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem', boxShadow: '0 20px 25px -5px rgba(0,0,0,0.1), 0 10px 10px -5px rgba(0,0,0,0.04)' }}>
            
            {/* Cabecera del Ticket */}
            <div style={{ textAlign: 'center', borderBottom: '1px dashed var(--border-glass)', paddingBottom: '1rem' }}>
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', justifyContent: 'center', marginBottom: '0.3rem' }}>
                <Pill size={20} className="icon-blue" />
                <h3 style={{ color: 'var(--color-text-active)', fontWeight: 700, letterSpacing: '1px', fontSize: '1.15rem' }}>NOVA SALUD</h3>
              </div>
              <p style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>BOTICA & FARMACIA DE CONFIANZA</p>
              <p style={{ fontSize: '0.7rem', color: 'var(--color-text-muted)', marginTop: '0.2rem' }}>RUC: 20123456789</p>
            </div>

            {/* Info de la Transacción */}
            <div style={{ fontSize: '0.8rem', display: 'flex', flexDirection: 'column', gap: '0.25rem', borderBottom: '1px dashed var(--border-glass)', paddingBottom: '0.8rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--color-text-muted)' }}>Transacción:</span>
                <span style={{ color: 'var(--color-text-active)', fontWeight: 600 }}>#000{viewingSale.id}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--color-text-muted)' }}>Fecha:</span>
                <span style={{ color: 'var(--color-text-active)' }}>{new Date(viewingSale.created_at).toLocaleString('es-PE', { timeZone: 'America/Lima' })}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--color-text-muted)' }}>Atendido por:</span>
                <span style={{ color: 'var(--color-text-active)' }}>{viewingSale.cashier}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--color-text-muted)' }}>Cliente:</span>
                <span style={{ color: 'var(--color-text-active)' }}>{viewingSale.client_name}</span>
              </div>
            </div>

            {/* Items del Ticket */}
            <div style={{ maxHeight: '180px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '0.6rem', borderBottom: '1px dashed var(--border-glass)', paddingBottom: '0.8rem', paddingRight: '0.2rem' }}>
              {viewingSale.details && viewingSale.details.map(item => (
                <div key={item.id} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem' }}>
                  <div style={{ display: 'flex', flexDirection: 'column', flex: 1 }}>
                    <span style={{ color: 'var(--color-text-active)', fontWeight: 500 }}>{item.product_name}</span>
                    <span style={{ fontSize: '0.7rem', color: 'var(--color-text-muted)' }}>
                      Lote: {item.batch_number} - {item.quantity} x S/. {parseFloat(item.price).toFixed(2)}
                    </span>
                  </div>
                  <span style={{ color: 'var(--color-text-active)', fontWeight: 600, alignSelf: 'center' }}>
                    S/. {parseFloat(item.subtotal).toFixed(2)}
                  </span>
                </div>
              ))}
            </div>

            {/* Totales */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem', borderBottom: '1px dashed var(--border-glass)', paddingBottom: '0.8rem', fontSize: '0.8rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--color-text-muted)' }}>
                <span>Subtotal (Sin IGV):</span>
                <span>S/. {(parseFloat(viewingSale.total) / 1.18).toFixed(2)}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--color-text-muted)' }}>
                <span>IGV (18%):</span>
                <span>S/. {(parseFloat(viewingSale.total) - (parseFloat(viewingSale.total) / 1.18)).toFixed(2)}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '1rem', fontWeight: 'bold' }}>
                <span style={{ color: 'var(--color-text-active)' }}>TOTAL COBRADO:</span>
                <span style={{ color: 'var(--color-primary)' }}>S/. {parseFloat(viewingSale.total).toFixed(2)}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--color-text-muted)', fontSize: '0.75rem', marginTop: '0.2rem' }}>
                <span>Monto Pagado:</span>
                <span>S/. {parseFloat(viewingSale.amount_paid).toFixed(2)}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--color-text-muted)', fontSize: '0.75rem' }}>
                <span>Vuelto entregado:</span>
                <span>S/. {parseFloat(viewingSale.change).toFixed(2)}</span>
              </div>
            </div>

            {/* Pie del Ticket */}
            <div style={{ textAlign: 'center', marginTop: '0.2rem' }}>
              <p style={{ fontSize: '0.75rem', color: 'var(--color-text-active)', fontWeight: 600, letterSpacing: '0.5px' }}>¡GRACIAS POR SU PREFERENCIA!</p>
              <p style={{ fontSize: '0.65rem', color: 'var(--color-text-muted)', marginTop: '0.2rem' }}>Este documento es una representación digital del ticket.</p>
            </div>

            <button 
              className="pos-btn" 
              style={{ marginTop: '0.5rem' }} 
              onClick={() => setViewingSale(null)}
            >
              Cerrar Ticket
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
