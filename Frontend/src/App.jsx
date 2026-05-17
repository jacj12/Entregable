import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './App.css';

// Importación de componentes modulares
import { Login } from './components/Login';
import { Sidebar } from './components/Sidebar';
import { Dashboard } from './components/Dashboard';
import { POSExpress } from './components/POSExpress';
import { Inventario } from './components/Inventario';
import { SalesHistory } from './components/SalesHistory';
import { Administracion } from './components/Administracion';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api';

function App() {
  // Estados para la Sesión del Farmacéutico (Persistido en localStorage)
  const [isLoggedIn, setIsLoggedIn] = useState(() => {
    return localStorage.getItem('isLoggedIn') === 'true';
  });
  const [loginUser, setLoginUser] = useState(() => {
    return localStorage.getItem('loginUser') || '';
  });
  const [loginPassword, setLoginPassword] = useState('');
  const [loginError, setLoginError] = useState('');

  // Estados Generales de Datos del Servidor
  const [stats, setStats] = useState({
    total_sales_today: 0.00,
    total_products_count: 0,
    low_stock_products_count: 0,
    expired_batches_count: 0,
    near_expiry_batches_count: 0
  });
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [salesList, setSalesList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Estados para la Navegación Activa
  const [activeTab, setActiveTab] = useState('dashboard');
  const [adminSubTab, setAdminSubTab] = useState('products');

  // Estados para el POS Express
  const [cart, setCart] = useState([]);
  const [posSearch, setPosSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [clientName, setClientName] = useState('Publico General');
  const [amountPaid, setAmountPaid] = useState('');
  const [saleReceipt, setSaleReceipt] = useState(null);

  // Formularios de Creación/Edición en la Administración CRUD
  const [showProductForm, setShowProductForm] = useState(false);
  const [showBatchForm, setShowBatchForm] = useState(false);
  const [showCategoryForm, setShowCategoryForm] = useState(false);

  // Formulario Producto
  const [prodId, setProdId] = useState(null);
  const [prodName, setProdName] = useState('');
  const [prodActive, setProdActive] = useState('');
  const [prodCategory, setProdCategory] = useState('');
  const [prodPrice, setProdPrice] = useState('');
  const [prodCost, setProdCost] = useState('');
  const [prodThreshold, setProdThreshold] = useState('10');

  // Formulario Lote
  const [batchNumber, setBatchNumber] = useState('');
  const [batchProduct, setBatchProduct] = useState('');
  const [batchStock, setBatchStock] = useState('');
  const [batchExpiration, setBatchExpiration] = useState('');

  // Formulario Categoría
  const [catName, setCatName] = useState('');
  const [catDesc, setCatDesc] = useState('');

  // Función para cargar los datos del Backend
  const fetchData = async () => {
    try {
      setLoading(true);
      const [statsRes, productsRes, categoriesRes, salesRes] = await Promise.all([
        axios.get(`${API_URL}/dashboard/`),
        axios.get(`${API_URL}/products/`),
        axios.get(`${API_URL}/categories/`),
        axios.get(`${API_URL}/sales/`)
      ]);
      setStats(statsRes.data);
      setProducts(productsRes.data);
      setCategories(categoriesRes.data);
      setSalesList(salesRes.data);
      setError(null);
    } catch (err) {
      console.error("Error al conectar con la API de Nova Salud:", err);
      setError("No se pudo establecer conexion con el servidor Django. Verifica que el servidor de desarrollo este encendido en el puerto 8000.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [activeTab]);

  // Generador dinámico de Alertas Críticas basado en el inventario actual
  const getAlerts = () => {
    const alerts = [];
    products.forEach(p => {
      if (p.total_stock === 0) {
        alerts.push({
          id: `crit-stock-${p.id}`,
          type: 'danger',
          title: `Sin Stock Crítico`,
          desc: `El producto ${p.name} se encuentra completamente agotado en inventario.`,
        });
      } else if (p.needs_restock) {
        alerts.push({
          id: `low-stock-${p.id}`,
          type: 'warning',
          title: `Stock de Reposicion`,
          desc: `El producto ${p.name} tiene un stock de ${p.total_stock} unidades (umbral: ${p.min_stock_threshold}).`,
        });
      }

      if (p.batches) {
        p.batches.forEach(b => {
          if (b.is_expired && b.stock > 0) {
            alerts.push({
              id: `exp-batch-${b.id}`,
              type: 'danger',
              title: `Lote Caducado: ${b.batch_number}`,
              desc: `El lote ${b.batch_number} de ${p.name} tiene ${b.stock} uds vencidas desde el ${b.expiration_date}.`,
            });
          } else if (b.days_until_expiry !== null && b.days_until_expiry > 0 && b.days_until_expiry <= 30 && b.stock > 0) {
            alerts.push({
              id: `near-batch-${b.id}`,
              type: 'warning',
              title: `Vencimiento Cercano: ${b.batch_number}`,
              desc: `El lote ${b.batch_number} de ${p.name} expira en ${b.days_until_expiry} dias (${b.expiration_date}).`,
            });
          }
        });
      }
    });
    return alerts;
  };

  // CONTROL DE SESIÓN (LOGIN)
  const handleLoginSubmit = (e) => {
    e.preventDefault();
    if (loginUser.trim().toLowerCase() === 'jhack' && loginPassword === 'jhack') {
      setIsLoggedIn(true);
      setLoginError('');
      localStorage.setItem('isLoggedIn', 'true');
      localStorage.setItem('loginUser', loginUser);
    } else {
      setLoginError('Credenciales incorrectas. Intenta con jhack / jhack');
      const card = document.querySelector('.login-card');
      if (card) {
        card.classList.remove('shake');
        void card.offsetWidth; // Gatilla reflow
        card.classList.add('shake');
      }
    }
  };

  const handleLogout = () => {
    setIsLoggedIn(false);
    setLoginUser('');
    setLoginPassword('');
    setCart([]);
    localStorage.removeItem('isLoggedIn');
    localStorage.removeItem('loginUser');
  };

  // CONTROL DE CARRITO POS EXPRESS
  const addToCart = (product) => {
    const existing = cart.find(item => item.product.id === product.id);
    if (existing) {
      if (existing.quantity + 1 > product.total_stock) {
        alert(`No hay stock suficiente. Stock disponible: ${product.total_stock} unidades.`);
        return;
      }
      setCart(cart.map(item => 
        item.product.id === product.id ? { ...item, quantity: item.quantity + 1 } : item
      ));
    } else {
      if (product.total_stock < 1) {
        alert("El medicamento se encuentra agotado.");
        return;
      }
      setCart([...cart, { product, quantity: 1 }]);
    }
  };

  const updateCartQuantity = (id, quantity) => {
    if (quantity <= 0) {
      removeFromCart(id);
      return;
    }
    const item = cart.find(i => i.product.id === id);
    if (item && quantity > item.product.total_stock) {
      alert(`No hay suficiente stock. Stock disponible: ${item.product.total_stock} uds.`);
      return;
    }
    setCart(cart.map(i => i.product.id === id ? { ...i, quantity } : i));
  };

  const removeFromCart = (id) => {
    setCart(cart.filter(item => item.product.id !== id));
  };

  const handleCheckoutSubmit = async (e) => {
    e.preventDefault();
    const totalAmount = cart.reduce((sum, item) => sum + parseFloat(item.product.price) * item.quantity, 0);
    const amountPaidNum = parseFloat(amountPaid);

    if (amountPaidNum < totalAmount) {
      alert("El efectivo pagado es inferior al total facturado.");
      return;
    }

    const payload = {
      cashier: loginUser ? (loginUser.charAt(0).toUpperCase() + loginUser.slice(1)) : 'Jhack',
      client_name: clientName || 'Publico General',
      amount_paid: amountPaidNum.toFixed(2),
      items: cart.map(item => ({
        product_id: item.product.id,
        quantity: item.quantity
      }))
    };

    try {
      const res = await axios.post(`${API_URL}/sales/`, payload);
      setSaleReceipt(res.data);
      setCart([]);
      setClientName('Publico General');
      setAmountPaid('');
      fetchData();
    } catch (err) {
      console.error(err);
      alert("Error al procesar la venta. Verifica el stock e inventario FEFO.");
    }
  };

  // CONTROL DE CRUD API DE PRODUCTOS
  const handleProductSubmit = async (e) => {
    e.preventDefault();
    const payload = {
      name: prodName,
      active_ingredient: prodActive,
      category: parseInt(prodCategory),
      price: parseFloat(prodPrice).toFixed(2),
      cost: parseFloat(prodCost).toFixed(2),
      min_stock_threshold: parseInt(prodThreshold)
    };

    try {
      if (prodId) {
        await axios.put(`${API_URL}/products/${prodId}/`, payload);
        alert("Medicamento actualizado.");
      } else {
        await axios.post(`${API_URL}/products/`, payload);
        alert("Medicamento registrado en catálogo.");
      }
      setShowProductForm(false);
      fetchData();
    } catch (err) {
      console.error(err);
      alert("Error al guardar medicamento.");
    }
  };

  const handleProductDelete = async (id) => {
    if (!window.confirm("¿Seguro que deseas eliminar este medicamento? Se eliminarán sus lotes asociados.")) return;
    try {
      await axios.delete(`${API_URL}/products/${id}/`);
      fetchData();
      alert("Medicamento eliminado.");
    } catch (err) {
      console.error(err);
      alert("Error al eliminar medicamento.");
    }
  };

  const handleProductEditClick = (product) => {
    setProdId(product.id);
    setProdName(product.name);
    setProdActive(product.active_ingredient);
    setProdCategory(product.category.toString());
    setProdPrice(product.price.toString());
    setProdCost(product.cost.toString());
    setProdThreshold(product.min_stock_threshold.toString());
    setShowProductForm(true);
  };

  // CONTROL DE CRUD API DE LOTES
  const handleBatchSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        batch_number: batchNumber,
        product: parseInt(batchProduct),
        stock: parseInt(batchStock),
        expiration_date: batchExpiration
      };
      await axios.post(`${API_URL}/batches/`, payload);
      setShowBatchForm(false);
      fetchData();
      alert("Lote físico abastecido exitosamente.");
    } catch (err) {
      console.error(err);
      alert("Error al registrar lote en almacén.");
    }
  };

  const handleBatchDelete = async (id) => {
    if (!window.confirm("¿Seguro que deseas retirar este lote del inventario?")) return;
    try {
      await axios.delete(`${API_URL}/batches/${id}/`);
      fetchData();
      alert("Lote eliminado.");
    } catch (err) {
      console.error(err);
      alert("Error al eliminar lote.");
    }
  };

  // CONTROL DE CRUD API DE CATEGORÍAS
  const handleCategorySubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        name: catName,
        description: catDesc
      };
      await axios.post(`${API_URL}/categories/`, payload);
      setShowCategoryForm(false);
      fetchData();
      alert("Categoría terapéutica creada.");
    } catch (err) {
      console.error(err);
      alert("Error al registrar categoría.");
    }
  };

  const handleCategoryDelete = async (id) => {
    if (!window.confirm("¿Seguro que deseas eliminar esta categoría?")) return;
    try {
      await axios.delete(`${API_URL}/categories/${id}/`);
      fetchData();
      alert("Categoría eliminada.");
    } catch (err) {
      console.error(err);
      alert("Error al eliminar categoría.");
    }
  };

  // RENDERIZADO PRINCIPAL
  if (!isLoggedIn) {
    return (
      <Login 
        loginUser={loginUser}
        setLoginUser={setLoginUser}
        loginPassword={loginPassword}
        setLoginPassword={setLoginPassword}
        loginError={loginError}
        handleLoginSubmit={handleLoginSubmit}
      />
    );
  }

  return (
    <div className="app-container">
      {/* BARRA LATERAL */}
      <Sidebar 
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        loginUser={loginUser}
        handleLogout={handleLogout}
      />

      {/* CONTENIDO PRINCIPAL */}
      <main className="main-content">
        {loading && products.length === 0 ? (
          <div className="glass-card empty-state" style={{ height: '300px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <div className="refresh-icon spinning" style={{ marginRight: '0.8rem' }} />
            <p>Conectando con el servidor Django Nova Salud...</p>
          </div>
        ) : error ? (
          <div className="glass-card empty-state" style={{ borderColor: 'var(--color-danger)' }}>
            <AlertTriangle size={36} className="icon-danger" />
            <p style={{ fontWeight: 'bold' }}>Error de Conexión</p>
            <p style={{ fontSize: '0.85rem' }}>{error}</p>
          </div>
        ) : (
          <React.Fragment>
            {activeTab === 'dashboard' && (
              <Dashboard 
                stats={stats}
                alerts={getAlerts()}
                fetchData={fetchData}
              />
            )}

            {activeTab === 'pos' && (
              <POSExpress 
                products={products}
                categories={categories}
                cart={cart}
                addToCart={addToCart}
                updateCartQuantity={updateCartQuantity}
                removeFromCart={removeFromCart}
                posSearch={posSearch}
                setPosSearch={setPosSearch}
                selectedCategory={selectedCategory}
                setSelectedCategory={setSelectedCategory}
                clientName={clientName}
                setClientName={setClientName}
                amountPaid={amountPaid}
                setAmountPaid={setAmountPaid}
                handleCheckoutSubmit={handleCheckoutSubmit}
                saleReceipt={saleReceipt}
                setSaleReceipt={setSaleReceipt}
              />
            )}

            {activeTab === 'sales' && (
              <SalesHistory 
                salesList={salesList}
                fetchData={fetchData}
              />
            )}

            {activeTab === 'inventory' && (
              <Inventario 
                products={products}
                categories={categories}
                fetchData={fetchData}
              />
            )}

            {activeTab === 'admin' && (
              <Administracion 
                products={products}
                categories={categories}
                fetchData={fetchData}
                adminSubTab={adminSubTab}
                setAdminSubTab={setAdminSubTab}
                
                showProductForm={showProductForm}
                setShowProductForm={setShowProductForm}
                prodId={prodId}
                setProdId={setProdId}
                prodName={prodName}
                setProdName={setProdName}
                prodActive={prodActive}
                setProdActive={setProdActive}
                prodCategory={prodCategory}
                setProdCategory={setProdCategory}
                prodPrice={prodPrice}
                setProdPrice={setProdPrice}
                prodCost={prodCost}
                setProdCost={setProdCost}
                prodThreshold={prodThreshold}
                setProdThreshold={setProdThreshold}
                handleProductSubmit={handleProductSubmit}
                handleProductDelete={handleProductDelete}
                handleProductEditClick={handleProductEditClick}

                showBatchForm={showBatchForm}
                setShowBatchForm={setShowBatchForm}
                batchNumber={batchNumber}
                setBatchNumber={setBatchNumber}
                batchProduct={batchProduct}
                setBatchProduct={setBatchProduct}
                batchStock={batchStock}
                setBatchStock={setBatchStock}
                batchExpiration={batchExpiration}
                setBatchExpiration={setBatchExpiration}
                handleBatchSubmit={handleBatchSubmit}
                handleBatchDelete={handleBatchDelete}

                showCategoryForm={showCategoryForm}
                setShowCategoryForm={setShowCategoryForm}
                catName={catName}
                setCatName={setCatName}
                catDesc={catDesc}
                setCatDesc={setCatDesc}
                handleCategorySubmit={handleCategorySubmit}
                handleCategoryDelete={handleCategoryDelete}
              />
            )}
          </React.Fragment>
        )}
      </main>
    </div>
  );
}

export default App;
