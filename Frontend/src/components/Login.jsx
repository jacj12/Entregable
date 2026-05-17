import React from 'react';
import { Pill, AlertTriangle } from 'lucide-react';

export function Login({
  loginUser,
  setLoginUser,
  loginPassword,
  setLoginPassword,
  loginError,
  handleLoginSubmit
}) {
  return (
    <div className="login-container">
      <div className="login-card glass-card">
        <div className="login-header">
          <div className="login-logo-icon">
            <Pill size={24} />
          </div>
          <h2 className="login-title">Nova Salud</h2>
          <p className="login-subtitle">Sistema de Control & POS Farmacéutico</p>
        </div>

        {loginError && (
          <div className="login-error-badge shake" style={{ marginBottom: '1.2rem' }}>
            <AlertTriangle size={16} />
            <span>{loginError}</span>
          </div>
        )}

        <form onSubmit={handleLoginSubmit} className="login-form">
          <div className="input-group">
            <label className="input-label">Usuario Operador</label>
            <input 
              type="text" 
              className="pos-input" 
              placeholder="ej: jhack"
              value={loginUser}
              onChange={e => setLoginUser(e.target.value)}
              required 
            />
          </div>

          <div className="input-group">
            <label className="input-label">Contraseña</label>
            <input 
              type="password" 
              className="pos-input" 
              placeholder="••••••••"
              value={loginPassword}
              onChange={e => setLoginPassword(e.target.value)}
              required 
            />
          </div>

          <button type="submit" className="pos-btn" style={{ marginTop: '0.5rem' }}>
            Acceder al Sistema
          </button>
        </form>
      </div>
    </div>
  );
}
