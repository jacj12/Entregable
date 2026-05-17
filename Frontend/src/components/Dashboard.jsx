import React from 'react';
import { RefreshCw, TrendingUp, ShoppingBag, AlertTriangle, Activity, Bell, Check } from 'lucide-react';

export function Dashboard({ stats, alerts, fetchData }) {
  return (
    <div>
      <div className="header-section" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h1 className="header-title">Panel de Control</h1>
          <p className="header-subtitle">Monitoreo de facturación en caja, indicadores de stock y alertas sanitarias FEFO en tiempo real.</p>
        </div>
        <button className="pos-btn secondary" onClick={fetchData} style={{ width: 'auto', marginTop: 0 }}>
          <RefreshCw size={16} /> Refrescar Dashboard
        </button>
      </div>

      {/* KPI METRICS */}
      <div className="metrics-grid">
        <div className="metric-card glass-card">
          <div className="metric-header">
            <span className="metric-title">Facturado Hoy (S/.)</span>
            <TrendingUp size={20} className="icon-blue" />
          </div>
          <div className="metric-value" style={{ color: 'var(--color-primary)' }}>
            S/. {parseFloat(stats.total_sales_today).toFixed(2)}
          </div>
          <div className="metric-trend text-emerald">
            Ventas brutas del día
          </div>
        </div>

        <div className="metric-card glass-card">
          <div className="metric-header">
            <span className="metric-title">Productos Catálogo</span>
            <ShoppingBag size={20} className="icon-purple" />
          </div>
          <div className="metric-value">
            {stats.total_products_count}
          </div>
          <div className="metric-trend text-blue">
            Medicamentos registrados
          </div>
        </div>

        <div className="metric-card glass-card">
          <div className="metric-header">
            <span className="metric-title">Alertas de Reposición</span>
            <AlertTriangle size={20} className="icon-amber" />
          </div>
          <div className="metric-value" style={{ color: stats.low_stock_products_count > 0 ? 'var(--color-warning)' : 'var(--color-text-active)' }}>
            {stats.low_stock_products_count}
          </div>
          <div className={stats.low_stock_products_count > 0 ? "metric-trend text-amber" : "metric-trend text-muted"}>
            {stats.low_stock_products_count > 0 ? "Requieren abastecimiento urgente" : "Stock en niveles correctos"}
          </div>
        </div>

        <div className="metric-card glass-card">
          <div className="metric-header">
            <span className="metric-title">Alertas FEFO (Expirados)</span>
            <Activity size={20} className="icon-danger" />
          </div>
          <div className="metric-value" style={{ color: stats.expired_batches_count > 0 ? 'var(--color-danger)' : 'var(--color-text-active)' }}>
            {stats.expired_batches_count}
          </div>
          <div className={stats.expired_batches_count > 0 ? "metric-trend text-danger" : "metric-trend text-muted"}>
            {stats.expired_batches_count > 0 ? "Lotes con stock ya vencidos" : "Sin lotes vencidos activos"}
          </div>
        </div>
      </div>

      {/* ALERTAS CRÍTICAS DILIGENTES */}
      <div style={{ marginTop: '2rem' }}>
        <h2 className="panel-title" style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
          <Bell size={20} className="icon-blue" />
          Alertas Críticas de Operación FEFO & Stock
        </h2>

        {alerts.length === 0 ? (
          <div className="glass-card success-state" style={{ display: 'flex', alignItems: 'center', gap: '1rem', padding: '2rem' }}>
            <div style={{
              background: 'rgba(16, 185, 129, 0.1)',
              color: 'var(--color-success)',
              width: '42px',
              height: '42px',
              borderRadius: '50%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              border: '1px solid rgba(16, 185, 129, 0.2)'
            }}>
              <Check size={22} />
            </div>
            <div>
              <h3 style={{ color: 'var(--color-text-active)', fontWeight: 600, marginBottom: '0.2rem' }}>¡Todo en orden en el inventario!</h3>
              <p style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)' }}>No se registran productos sin stock ni lotes de medicamentos próximos a expirar en los próximos 30 días.</p>
            </div>
          </div>
        ) : (
          <div className="alerts-grid">
            {alerts.map(alert => (
              <div key={alert.id} className={`alert-item glass-card border-${alert.type}`}>
                <div style={{ display: 'flex', gap: '0.8rem', alignItems: 'flex-start' }}>
                  <AlertTriangle size={20} className={alert.type === 'danger' ? 'icon-danger' : 'icon-amber'} style={{ marginTop: '0.1rem' }} />
                  <div>
                    <h3 className="alert-title">{alert.title}</h3>
                    <p className="alert-desc">{alert.desc}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
