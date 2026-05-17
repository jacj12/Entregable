import React from 'react';

export function Packaging3D({ categoryName }) {
  let boxColor = '#3b82f6'; // Azul primario por defecto
  let glowColor = 'rgba(59, 130, 246, 0.4)';
  let labelColor = 'rgba(59, 130, 246, 0.15)';
  
  const name = categoryName?.toLowerCase() || '';
  if (name.includes('antibio')) {
    boxColor = '#10b981'; // Emerald Green
    glowColor = 'rgba(16, 185, 129, 0.4)';
    labelColor = 'rgba(16, 185, 129, 0.15)';
  } else if (name.includes('analge') || name.includes('cardio')) {
    boxColor = '#6366f1'; // Indigo
    glowColor = 'rgba(99, 102, 241, 0.4)';
    labelColor = 'rgba(99, 102, 241, 0.15)';
  } else if (name.includes('inflamatorio') || name.includes('antiin')) {
    boxColor = '#f59e0b'; // Amber
    glowColor = 'rgba(245, 158, 11, 0.4)';
    labelColor = 'rgba(245, 158, 11, 0.15)';
  } else if (name.includes('vitam')) {
    boxColor = '#ec4899'; // Pink
    glowColor = 'rgba(236, 72, 153, 0.4)';
    labelColor = 'rgba(236, 72, 153, 0.15)';
  }

  return (
    <div className="product-3d-box-container" style={{
      height: '90px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: '8px',
      background: 'rgba(241, 245, 249, 0.65)',
      marginBottom: '1rem',
      position: 'relative',
      overflow: 'hidden',
      border: '1px solid #f1f5f9'
    }}>
      {/* Resplandor radial de fondo */}
      <div style={{
        position: 'absolute',
        width: '80px',
        height: '80px',
        borderRadius: '50%',
        background: glowColor,
        filter: 'blur(30px)',
        zIndex: 0,
        opacity: 0.3
      }} />

      {/* Caja de Medicamento 3D Perspectiva SVG */}
      <svg width="60" height="60" viewBox="0 0 100 100" style={{ zIndex: 1, filter: 'drop-shadow(0 4px 6px rgba(0,0,0,0.12))', animation: 'float 4s ease-in-out infinite' }}>
        {/* Cara Izquierda */}
        <polygon points="15,40 50,60 50,85 15,65" fill={boxColor} opacity="0.85" />
        
        {/* Cara Derecha */}
        <polygon points="50,60 85,40 85,65 50,85" fill={boxColor} filter="brightness(0.7)" />
        
        {/* Tapa Superior */}
        <polygon points="15,40 50,20 85,40 50,60" fill={boxColor} filter="brightness(1.2)" />
        
        {/* Cruz Médica */}
        <path d="M45,35 L55,35 M50,30 L50,40" stroke="white" strokeWidth="3" strokeLinecap="round" opacity="0.9" />
        
        {/* Línea de brillo lateral */}
        <polygon points="25,50 45,61 45,64 25,53" fill="rgba(255,255,255,0.3)" />
      </svg>

      {/* Badge Receta Médica */}
      <div style={{
        position: 'absolute',
        top: '6px',
        right: '6px',
        padding: '0.2rem 0.4rem',
        borderRadius: '20px',
        background: labelColor,
        border: `1px solid ${boxColor}44`,
        display: 'flex',
        alignItems: 'center',
        gap: '3px',
        zIndex: 2
      }}>
        <div style={{
          width: '6px',
          height: '6px',
          borderRadius: '50%',
          background: boxColor
        }} />
        <span style={{ fontSize: '0.6rem', fontWeight: 'bold', color: boxColor, textTransform: 'uppercase', letterSpacing: '0.5px' }}>Rx</span>
      </div>
    </div>
  );
}
