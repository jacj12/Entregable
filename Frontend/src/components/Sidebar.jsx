import React from 'react';
import { Pill, LayoutDashboard, ShoppingBag, TrendingUp, Activity, Settings } from 'lucide-react';

export function Sidebar({ activeTab, setActiveTab, loginUser, handleLogout }) {
  // Iniciales del operador para el avatar
  const getInitials = (name) => {
    if (!name) return 'OP';
    return name.substring(0, 2).toUpperCase();
  };

  // Capitalización del operador
  const getCapitalized = (name) => {
    if (!name) return 'Operador';
    return name.charAt(0).toUpperCase() + name.slice(1);
  };

  return (
    <aside className="sidebar">
      <div>
        <div className="sidebar-brand">
          <div className="sidebar-logo-icon">
            <Pill size={24} />
          </div>
          <span className="sidebar-brand-name">Nova Salud</span>
        </div>

        <nav className="sidebar-menu">
          <button 
            className={`menu-item ${activeTab === 'dashboard' ? 'active' : ''}`}
            onClick={() => setActiveTab('dashboard')}
          >
            <LayoutDashboard size={20} />
            <span>Dashboard</span>
          </button>
          <button 
            className={`menu-item ${activeTab === 'pos' ? 'active' : ''}`}
            onClick={() => setActiveTab('pos')}
          >
            <ShoppingBag size={20} />
            <span>Punto de Venta</span>
          </button>
          <button 
            className={`menu-item ${activeTab === 'sales' ? 'active' : ''}`}
            onClick={() => setActiveTab('sales')}
          >
            <TrendingUp size={20} />
            <span>Historial Ventas</span>
          </button>
          <button 
            className={`menu-item ${activeTab === 'inventory' ? 'active' : ''}`}
            onClick={() => setActiveTab('inventory')}
          >
            <Activity size={20} />
            <span>Inventario</span>
          </button>
          <button 
            className={`menu-item ${activeTab === 'admin' ? 'active' : ''}`}
            onClick={() => setActiveTab('admin')}
          >
            <Settings size={20} />
            <span>Administración</span>
          </button>
        </nav>
      </div>

      {/* Operador de Turno Autenticado */}
      <div className="sidebar-footer">
        <div className="operator-profile" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <div className="operator-avatar">
              {getInitials(loginUser)}
            </div>
            <div className="operator-info">
              <span className="operator-name">{getCapitalized(loginUser)}</span>
              <span className="operator-role">Operador</span>
            </div>
          </div>
          <button className="logout-btn" onClick={handleLogout}>
            Salir
          </button>
        </div>
      </div>
    </aside>
  );
}
