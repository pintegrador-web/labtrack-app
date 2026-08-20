import React, { useState, useEffect, useRef, useMemo } from 'react';
import { 
  ShoppingBag, Search, Lock, LogOut, Plus, Trash2, Loader2, Sparkles, X, 
  MessageCircle, Send, CheckCircle, Star, Heart, Users, TrendingUp, 
  Package, Award, ChevronRight, Menu, Home, User, Settings, Bell,
  DollarSign, Calendar, Clock, Filter, Download, Eye, Zap, Target, 
  BarChart3, PieChart as PieChartIcon, ArrowUp, ArrowDown, AlertCircle,
  Edit, Save, Tag, Layers
} from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip,
  ResponsiveContainer, PieChart, Pie, Cell, Legend, LineChart, Line,
  AreaChart, Area, ComposedChart
} from 'recharts';

// --- FIREBASE IMPORTS E CONFIGURAÇÃO ---
import { initializeApp } from 'firebase/app';
import { getAuth, signInAnonymously } from 'firebase/auth';
import { getFirestore, collection, onSnapshot, doc, setDoc, updateDoc, deleteDoc, getDoc } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: "AIzaSyAgVM6eFziiUZqcTNSJzqMP4rNKr7_7Y5Q",
  authDomain: "labtrack-2881f.firebaseapp.com",
  projectId: "labtrack-2881f",
  storageBucket: "labtrack-2881f.firebasestorage.app",
  messagingSenderId: "296826471198",
  appId: "1:296826471198:web:b19a528444e1bc6955bf0f"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

// Caminhos da base de dados
const APP_ID = 'cosmetics-store-v1';
const PRODUCTS_PATH = `artifacts/${APP_ID}/public/data/products`;
const SETTINGS_PATH = `artifacts/${APP_ID}/public/data/settings`;
const SALES_PATH = `artifacts/${APP_ID}/public/data/sales`;

// --- MOCK DATA ---
const productsMock = [
  { 
    id: 1, 
    name: 'Base Líquida Matte', 
    category: 'Maquiagem', 
    price: 89.90, 
    quantity: 15, 
    imageUrl: 'https://images.unsplash.com/photo-1631729371254-42c2892f0e6e?w=300', 
    rating: 4.8, 
    description: 'Cobertura média a alta, acabamento matte e longa duração.' 
  },
  { 
    id: 2, 
    name: 'Perfume Floral Elegance', 
    category: 'Perfume', 
    price: 199.90, 
    quantity: 8, 
    imageUrl: 'https://images.unsplash.com/photo-1594035910387-fea47794261f?w=300', 
    rating: 4.9, 
    description: 'Fragrância floral sofisticada com notas de jasmim e baunilha.' 
  },
  { 
    id: 3, 
    name: 'Serum Antissinais', 
    category: 'Skincare', 
    price: 149.90, 
    quantity: 20, 
    imageUrl: 'https://images.unsplash.com/photo-1571875257727-256c39da42af?w=300', 
    rating: 4.7, 
    description: 'Reduz linhas finas e promove firmeza com ácido hialurônico.' 
  },
  { 
    id: 4, 
    name: 'Shampoo Hidratação Profunda', 
    category: 'Cabelo', 
    price: 59.90, 
    quantity: 12, 
    imageUrl: 'https://images.unsplash.com/photo-1620916566392-80bf6eebb4b9?w=300', 
    rating: 4.6, 
    description: 'Nutre e recupera cabelos danificados com óleos naturais.' 
  },
  { 
    id: 5, 
    name: 'Paleta de Sombras Nude', 
    category: 'Maquiagem', 
    price: 129.90, 
    quantity: 6, 
    imageUrl: 'https://images.unsplash.com/photo-1512496015851-a90fb38ba796?w=300', 
    rating: 4.8, 
    description: '12 cores versáteis para looks do dia a dia ou noite.' 
  },
  { 
    id: 6, 
    name: 'Máscara de Argila Purificante', 
    category: 'Skincare', 
    price: 79.90, 
    quantity: 10, 
    imageUrl: 'https://images.unsplash.com/photo-1616394584738-fc6e612e71b9?w=300', 
    rating: 4.5, 
    description: 'Purifica e equilibra a pele oleosa com argila rosa.' 
  }
];

// --- AUXILIARY FUNCTIONS ---
const formatPrice = (price) => {
  if (isNaN(price)) return "R$ 0,00";
  return `R$ ${Number(price).toFixed(2).replace('.', ',')}`;
};

const calculateTotalStockValue = (products) => {
  return products.reduce((acc, p) => acc + (Number(p.price) * Number(p.quantity || 0)), 0);
};

const getCategoryColor = (category) => {
  const colors = {
    'Maquiagem': 'bg-pink-100 text-pink-700 border-pink-200',
    'Skincare': 'bg-emerald-100 text-emerald-700 border-emerald-200',
    'Perfume': 'bg-purple-100 text-purple-700 border-purple-200',
    'Cabelo': 'bg-amber-100 text-amber-700 border-amber-200',
  };
  return colors[category] || 'bg-gray-100 text-gray-700 border-gray-200';
};

// --- COMPONENTE: MetricCard ---
const MetricCard = ({ title, value, subtitle, icon: Icon, trend, trendValue, color = 'rose' }) => {
  const colorClasses = {
    rose: 'bg-rose-50 border-rose-100 text-rose-600',
    emerald: 'bg-emerald-50 border-emerald-100 text-emerald-600',
    blue: 'bg-blue-50 border-blue-100 text-blue-600',
    purple: 'bg-purple-50 border-purple-100 text-purple-600',
    amber: 'bg-amber-50 border-amber-100 text-amber-600',
  };

  return (
    <div className={`bg-white p-6 rounded-2xl border ${colorClasses[color]} transition-all hover:shadow-lg`}>
      <div className="flex justify-between items-start">
        <div>
          <p className="text-sm font-medium text-gray-500">{title}</p>
          <p className="text-3xl font-bold text-gray-800 mt-1">{value}</p>
          <p className="text-xs text-gray-400 mt-1">{subtitle}</p>
        </div>
        <div className={`p-3 rounded-xl ${colorClasses[color]}`}>
          <Icon size={24} />
        </div>
      </div>
      {trend && (
        <div className="mt-4 flex items-center gap-2">
          {trend > 0 ? (
            <ArrowUp size={16} className="text-emerald-500" />
          ) : (
            <ArrowDown size={16} className="text-red-500" />
          )}
          <span className={`text-sm font-semibold ${trend > 0 ? 'text-emerald-600' : 'text-red-600'}`}>
            {Math.abs(trend)}%
          </span>
          <span className="text-xs text-gray-400">em relação ao mês anterior</span>
        </div>
      )}
    </div>
  );
};

// --- COMPONENTE: CategoryBadge ---
const CategoryBadge = ({ category }) => (
  <span className={`inline-flex px-3 py-1 rounded-full text-xs font-semibold border ${getCategoryColor(category)}`}>
    {category}
  </span>
);

// --- COMPONENTE: ProductCard - Somente visualização ---
const ProductCard = ({ product }) => (
  <div className="bg-white rounded-2xl shadow-sm hover:shadow-xl transition-all duration-300 border border-gray-100 overflow-hidden group">
    <div className="relative h-52 bg-gradient-to-br from-rose-50 to-pink-50 flex items-center justify-center overflow-hidden">
      {product.imageUrl ? (
        <img 
          src={product.imageUrl} 
          alt={product.name} 
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />
      ) : (
        <ShoppingBag size={64} className="text-rose-200 group-hover:scale-110 transition-transform" />
      )}
      {product.rating && (
        <div className="absolute top-3 right-3 bg-white/90 backdrop-blur-sm px-2 py-1 rounded-full text-xs font-bold text-amber-600 flex items-center gap-1">
          <Star size={12} fill="#f59e0b" className="text-amber-500" />
          {product.rating}
        </div>
      )}
      {product.quantity === 0 && (
        <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
          <span className="text-white font-bold text-lg px-4 py-2 bg-red-500/80 rounded-full">Esgotado</span>
        </div>
      )}
    </div>
    <div className="p-5">
      <div className="flex justify-between items-start mb-2">
        <h3 className="font-semibold text-gray-800 text-lg leading-tight line-clamp-1">{product.name}</h3>
        <CategoryBadge category={product.category} />
      </div>
      <p className="text-sm text-gray-500 line-clamp-2 mb-3">{product.description || 'Produto de alta qualidade.'}</p>
      <div className="flex items-center justify-between mt-4 pt-4 border-t border-gray-50">
        <div>
          <span className="text-xl font-bold text-rose-600">{formatPrice(product.price)}</span>
          <span className="text-xs text-gray-400 ml-2">{product.quantity} un. em estoque</span>
        </div>
        <span className="px-3 py-1 bg-gray-100 text-gray-500 text-xs font-medium rounded-full">
          {product.category}
        </span>
      </div>
    </div>
  </div>
);

// --- COMPONENTE: AnalyticsDashboard - Versão simplificada ---
const AnalyticsDashboard = ({ products, salesData, onAddSale }) => {
  const [selectedCategory, setSelectedCategory] = useState('TODOS');
  const [showAddSale, setShowAddSale] = useState(false);
  const [newSale, setNewSale] = useState({ productId: '', quantity: 1, date: new Date().toISOString().split('T')[0] });

  const categories = ['TODOS', ...new Set(products.map(p => p.category))];
  
  // Dados de estoque por categoria
  const stockByCategory = useMemo(() => {
    const filtered = selectedCategory === 'TODOS' ? products : products.filter(p => p.category === selectedCategory);
    return filtered.reduce((acc, p) => {
      acc[p.category] = (acc[p.category] || 0) + p.quantity;
      return acc;
    }, {});
  }, [products, selectedCategory]);

  // Valor do estoque por categoria
  const stockValueByCategory = useMemo(() => {
    const filtered = selectedCategory === 'TODOS' ? products : products.filter(p => p.category === selectedCategory);
    return filtered.reduce((acc, p) => {
      acc[p.category] = (acc[p.category] || 0) + (p.price * p.quantity);
      return acc;
    }, {});
  }, [products, selectedCategory]);

  // Dados de vendas
  const salesStats = useMemo(() => {
    const filteredSales = salesData || [];
    const totalSales = filteredSales.reduce((sum, s) => sum + s.quantity, 0);
    const totalRevenue = filteredSales.reduce((sum, s) => sum + (s.price * s.quantity), 0);
    
    // Vendas por produto
    const byProduct = filteredSales.reduce((acc, s) => {
      const name = s.productName || 'Produto';
      acc[name] = (acc[name] || 0) + s.quantity;
      return acc;
    }, {});

    // Vendas por categoria
    const byCategory = filteredSales.reduce((acc, s) => {
      acc[s.category] = (acc[s.category] || 0) + s.quantity;
      return acc;
    }, {});

    return { totalSales, totalRevenue, byProduct, byCategory };
  }, [salesData]);

  // Gráficos de estoque
  const stockChartData = useMemo(() => {
    return Object.entries(stockByCategory).map(([name, value]) => ({
      name,
      value,
      valueFormatted: `${value} un.`
    }));
  }, [stockByCategory]);

  const stockValueChartData = useMemo(() => {
    return Object.entries(stockValueByCategory).map(([name, value]) => ({
      name,
      value: Math.round(value),
      valueFormatted: formatPrice(value)
    }));
  }, [stockValueByCategory]);

  // Gráficos de vendas
  const salesChartData = useMemo(() => {
    return Object.entries(salesStats.byCategory).map(([name, value]) => ({
      name,
      value,
      valueFormatted: `${value} un.`
    }));
  }, [salesStats.byCategory]);

  const productSalesChartData = useMemo(() => {
    return Object.entries(salesStats.byProduct)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 6);
  }, [salesStats.byProduct]);

  const COLORS = ['#f43f5e', '#ec4899', '#8b5cf6', '#22c55e', '#f59e0b', '#3b82f6'];

  const handleAddSale = () => {
    if (!newSale.productId || newSale.quantity < 1) return;
    onAddSale(newSale);
    setNewSale({ productId: '', quantity: 1, date: new Date().toISOString().split('T')[0] });
    setShowAddSale(false);
  };

  return (
    <div className="min-h-screen bg-slate-50 p-4 md:p-8">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-800 flex items-center gap-3">
              <BarChart3 className="text-rose-600" size={32} />
              Análise de Dados
            </h1>
            <p className="text-gray-500 mt-1">Estoque e vendas</p>
          </div>
          <button 
            onClick={() => setShowAddSale(true)}
            className="bg-rose-600 text-white px-5 py-2.5 rounded-xl font-bold flex items-center gap-2 hover:bg-rose-700 transition shadow-sm"
          >
            <Plus size={20} />
            Registrar Venda
          </button>
        </div>
      </div>

      {/* Filtro de Categoria */}
      <div className="flex flex-wrap gap-2 mb-6">
        {categories.map(cat => (
          <button
            key={cat}
            onClick={() => setSelectedCategory(cat)}
            className={`px-4 py-2 rounded-full text-sm font-semibold transition-all ${
              selectedCategory === cat
                ? 'bg-rose-600 text-white shadow-md'
                : 'bg-white text-gray-600 hover:bg-rose-50 border border-gray-200'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
        <MetricCard
          title="Total em Estoque"
          value={`${products.reduce((sum, p) => sum + p.quantity, 0)} un.`}
          subtitle={`${products.length} produtos`}
          icon={Package}
          color="rose"
        />
        <MetricCard
          title="Valor do Estoque"
          value={formatPrice(calculateTotalStockValue(products))}
          subtitle="Valor total em estoque"
          icon={DollarSign}
          color="emerald"
        />
        <MetricCard
          title="Total de Vendas"
          value={`${salesStats.totalSales} un.`}
          subtitle="Produtos vendidos"
          icon={ShoppingBag}
          color="blue"
        />
        <MetricCard
          title="Receita Total"
          value={formatPrice(salesStats.totalRevenue)}
          subtitle="Valor total das vendas"
          icon={TrendingUp}
          color="purple"
        />
      </div>

      {/* Gráficos - Estoque e Vendas lado a lado */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Estoque por Categoria */}
        <div className="bg-white p-6 rounded-2xl border border-gray-100">
          <h3 className="text-lg font-semibold text-gray-800 mb-2 flex items-center gap-2">
            <Layers size={20} className="text-rose-500" />
            Estoque por Categoria
          </h3>
          <p className="text-sm text-gray-500 mb-6">Quantidade de produtos em estoque</p>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stockChartData} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#f1f5f9" />
                <XAxis type="number" tick={{ fontSize: 11 }} tickLine={false} axisLine={false} />
                <YAxis dataKey="name" type="category" tick={{ fontSize: 12 }} tickLine={false} axisLine={false} width={80} />
                <RechartsTooltip 
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 25px -5px rgba(0,0,0,0.1)' }}
                  formatter={(value, name, props) => [`${value} unidades`, props.payload.name]}
                />
                <Bar dataKey="value" radius={[0, 8, 8, 0]}>
                  {stockChartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Valor do Estoque por Categoria */}
        <div className="bg-white p-6 rounded-2xl border border-gray-100">
          <h3 className="text-lg font-semibold text-gray-800 mb-2 flex items-center gap-2">
            <DollarSign size={20} className="text-emerald-500" />
            Valor do Estoque por Categoria
          </h3>
          <p className="text-sm text-gray-500 mb-6">Valor total em R$</p>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={stockValueChartData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={90}
                  paddingAngle={2}
                  dataKey="value"
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  labelLine={false}
                >
                  {stockValueChartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <RechartsTooltip 
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 25px -5px rgba(0,0,0,0.1)' }}
                  formatter={(value) => [formatPrice(value), 'Valor']}
                />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Segunda linha de gráficos */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-6">
        {/* Vendas por Categoria */}
        <div className="bg-white p-6 rounded-2xl border border-gray-100">
          <h3 className="text-lg font-semibold text-gray-800 mb-2 flex items-center gap-2">
            <TrendingUp size={20} className="text-blue-500" />
            Vendas por Categoria
          </h3>
          <p className="text-sm text-gray-500 mb-6">Unidades vendidas</p>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={salesChartData.length > 0 ? salesChartData : [{ name: 'Sem vendas', value: 0 }]}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" tick={{ fontSize: 11 }} tickLine={false} axisLine={false} />
                <YAxis tick={{ fontSize: 11 }} tickLine={false} axisLine={false} />
                <RechartsTooltip 
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 25px -5px rgba(0,0,0,0.1)' }}
                  formatter={(value) => [`${value} unidades`, 'Vendas']}
                />
                <Bar dataKey="value" radius={[8, 8, 0, 0]}>
                  {salesChartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Top Produtos Vendidos */}
        <div className="bg-white p-6 rounded-2xl border border-gray-100">
          <h3 className="text-lg font-semibold text-gray-800 mb-2 flex items-center gap-2">
            <Award size={20} className="text-amber-500" />
            Produtos Mais Vendidos
          </h3>
          <p className="text-sm text-gray-500 mb-6">Top 6 produtos</p>
          {productSalesChartData.length === 0 ? (
            <div className="h-72 flex items-center justify-center text-gray-400">
              <div className="text-center">
                <Package size={48} className="mx-auto mb-3 opacity-30" />
                <p>Nenhuma venda registrada ainda</p>
                <p className="text-sm">Clique em "Registrar Venda" para começar</p>
              </div>
            </div>
          ) : (
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={productSalesChartData} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#f1f5f9" />
                  <XAxis type="number" tick={{ fontSize: 11 }} tickLine={false} axisLine={false} />
                  <YAxis dataKey="name" type="category" tick={{ fontSize: 11 }} tickLine={false} axisLine={false} width={100} />
                  <RechartsTooltip 
                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 25px -5px rgba(0,0,0,0.1)' }}
                    formatter={(value) => [`${value} unidades`, 'Vendas']}
                  />
                  <Bar dataKey="value" radius={[0, 8, 8, 0]} fill="#f43f5e" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </div>

      {/* Modal Registrar Venda */}
      {showAddSale && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-6 w-full max-w-md shadow-2xl">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-bold text-gray-800 flex items-center gap-2">
                <ShoppingBag size={24} className="text-rose-600" />
                Registrar Venda
              </h2>
              <button onClick={() => setShowAddSale(false)} className="p-2 hover:bg-gray-100 rounded-full transition-colors">
                <X size={20} />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">Produto</label>
                <select 
                  value={newSale.productId} 
                  onChange={e => {
                    const product = products.find(p => p.id === Number(e.target.value));
                    setNewSale({ 
                      ...newSale, 
                      productId: e.target.value,
                      productName: product?.name || '',
                      category: product?.category || '',
                      price: product?.price || 0
                    });
                  }}
                  className="w-full border border-gray-200 rounded-xl px-4 py-2.5 focus:ring-2 focus:ring-rose-400 focus:outline-none bg-white"
                >
                  <option value="">Selecione um produto</option>
                  {products.filter(p => p.quantity > 0).map(p => (
                    <option key={p.id} value={p.id}>{p.name} - {p.quantity} un.</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">Quantidade</label>
                <input 
                  type="number" 
                  min="1" 
                  max={products.find(p => p.id === Number(newSale.productId))?.quantity || 99}
                  value={newSale.quantity} 
                  onChange={e => setNewSale({ ...newSale, quantity: Math.max(1, Number(e.target.value)) })}
                  className="w-full border border-gray-200 rounded-xl px-4 py-2.5 focus:ring-2 focus:ring-rose-400 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">Data</label>
                <input 
                  type="date" 
                  value={newSale.date} 
                  onChange={e => setNewSale({ ...newSale, date: e.target.value })}
                  className="w-full border border-gray-200 rounded-xl px-4 py-2.5 focus:ring-2 focus:ring-rose-400 focus:outline-none"
                />
              </div>

              {newSale.productId && (
                <div className="bg-gray-50 p-4 rounded-xl">
                  <p className="text-sm text-gray-600">
                    <span className="font-semibold">Produto:</span> {newSale.productName}
                  </p>
                  <p className="text-sm text-gray-600">
                    <span className="font-semibold">Preço:</span> {formatPrice(newSale.price)}
                  </p>
                  <p className="text-sm text-gray-600">
                    <span className="font-semibold">Total:</span> {formatPrice(newSale.price * newSale.quantity)}
                  </p>
                </div>
              )}

              <button 
                onClick={handleAddSale}
                disabled={!newSale.productId || newSale.quantity < 1}
                className={`w-full py-3.5 rounded-xl font-bold text-white transition-all flex items-center justify-center gap-2
                  ${newSale.productId && newSale.quantity > 0 
                    ? 'bg-rose-600 hover:bg-rose-700 shadow-lg shadow-rose-200' 
                    : 'bg-gray-300 cursor-not-allowed'}`}
              >
                <CheckCircle size={20} />
                Registrar Venda
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// --- COMPONENTE: LoginScreen ---
const LoginScreen = ({ onLogin }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');
    if (email === 'admin@cosmeticapro.com' && password === 'admin123') {
      onLogin({ role: 'admin' });
    } else {
      setError('Credenciais inválidas. Tente admin@cosmeticapro.com / admin123');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-rose-50 to-pink-50 flex items-center justify-center p-4">
      <div className="bg-white p-8 rounded-3xl shadow-xl w-full max-w-md border border-rose-100">
        <div className="text-center mb-8">
          <div className="w-20 h-20 bg-rose-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Lock size={32} className="text-rose-600" />
          </div>
          <h2 className="text-2xl font-bold text-gray-800">Acesso Administrativo</h2>
          <p className="text-gray-500 text-sm mt-1">Gerencie seu catálogo de cosméticos</p>
        </div>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="bg-red-50 text-red-600 p-3 rounded-xl text-sm font-medium border border-red-100">
              {error}
            </div>
          )}
          
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">E-mail</label>
            <input 
              type="email" 
              value={email}
              onChange={e => setEmail(e.target.value)}
              placeholder="admin@cosmeticapro.com"
              className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-rose-400 focus:bg-white transition-colors"
              required
            />
          </div>
          
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">Senha</label>
            <input 
              type="password" 
              value={password}
              onChange={e => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-rose-400 focus:bg-white transition-colors"
              required
            />
          </div>
          
          <button type="submit" className="w-full bg-rose-600 text-white font-bold py-3.5 rounded-xl hover:bg-rose-700 transition-all shadow-lg shadow-rose-200 hover:-translate-y-0.5">
            Acessar Painel
          </button>
        </form>
        
        <button 
          onClick={() => onLogin({ role: 'guest' })}
          className="w-full text-center mt-4 text-sm text-gray-400 hover:text-gray-600 transition-colors"
        >
          Voltar para o Catálogo
        </button>
      </div>
    </div>
  );
};

// --- COMPONENTE: AdminDashboard ---
const AdminDashboard = ({ products, setProducts, onLogout, isLocalMode }) => {
  const [activeTab, setActiveTab] = useState('products');
  const [searchTerm, setSearchTerm] = useState('');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [salesData, setSalesData] = useState([]);
  const [settings, setSettings] = useState({ storeName: 'CosméticaPro', whatsapp: '(11) 98888-7777' });
  const [editingSettings, setEditingSettings] = useState(false);
  const [tempSettings, setTempSettings] = useState({ storeName: '', whatsapp: '' });
  const [formData, setFormData] = useState({ 
    name: '', category: 'Maquiagem', price: '', quantity: '', imageUrl: '', description: '', rating: ''
  });

  // Carregar configurações
  useEffect(() => {
    const loadSettings = async () => {
      try {
        const docRef = doc(db, SETTINGS_PATH, 'store');
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          setSettings(docSnap.data());
          setTempSettings(docSnap.data());
        }
      } catch (e) {
        console.warn('Erro ao carregar configurações:', e);
      }
    };
    loadSettings();
  }, []);

  // Carregar vendas
  useEffect(() => {
    if (!isLocalMode) {
      try {
        const salesRef = collection(db, SALES_PATH);
        const unsubscribe = onSnapshot(salesRef, (snapshot) => {
          const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
          setSalesData(data);
        }, (error) => {
          console.warn('Erro ao carregar vendas:', error);
        });
        return () => unsubscribe();
      } catch (e) {
        console.warn('Erro ao configurar vendas:', e);
      }
    }
  }, [isLocalMode]);

  const handleSaveProduct = async (e) => {
    e.preventDefault();
    const productData = {
      name: formData.name,
      category: formData.category,
      price: parseFloat(formData.price),
      quantity: parseInt(formData.quantity || 0, 10),
      imageUrl: formData.imageUrl || '',
      description: formData.description || '',
      rating: parseFloat(formData.rating) || 4.5,
      updatedAt: new Date().toISOString()
    };

    if (editingProduct) {
      const updated = { ...editingProduct, ...productData };
      setProducts(products.map(p => p.id === editingProduct.id ? updated : p));
      if (!isLocalMode) {
        try { await updateDoc(doc(db, PRODUCTS_PATH, editingProduct.id.toString()), productData); } 
        catch (err) { console.warn("Erro Firebase:", err); }
      }
    } else {
      const newId = Date.now();
      const newProduct = { id: newId, ...productData, createdAt: new Date().toISOString() };
      setProducts([newProduct, ...products]);
      if (!isLocalMode) {
        try { await setDoc(doc(db, PRODUCTS_PATH, newId.toString()), newProduct); } 
        catch (err) { console.warn("Erro Firebase:", err); }
      }
    }
    handleCloseModal();
  };

  const handleDeleteProduct = async (id) => {
    if (window.confirm('Tem certeza que deseja excluir este produto?')) {
      setProducts(products.filter(p => p.id !== id));
      if (!isLocalMode) {
        try { await deleteDoc(doc(db, PRODUCTS_PATH, id.toString())); } 
        catch (err) { console.warn("Erro Firebase:", err); }
      }
    }
  };

  const handleEditClick = (product) => {
    setEditingProduct(product);
    setFormData({
      name: product.name,
      category: product.category,
      price: product.price.toString(),
      quantity: product.quantity.toString(),
      imageUrl: product.imageUrl || '',
      description: product.description || '',
      rating: product.rating?.toString() || '4.5'
    });
    setIsAddModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsAddModalOpen(false);
    setEditingProduct(null);
    setFormData({ name: '', category: 'Maquiagem', price: '', quantity: '', imageUrl: '', description: '', rating: '' });
  };

  const handleAddSale = async (saleData) => {
    const product = products.find(p => p.id === Number(saleData.productId));
    if (!product) return;

    // Atualizar estoque
    const updatedProducts = products.map(p => 
      p.id === Number(saleData.productId) 
        ? { ...p, quantity: p.quantity - saleData.quantity }
        : p
    );
    setProducts(updatedProducts);

    // Salvar venda
    const sale = {
      productId: Number(saleData.productId),
      productName: product.name,
      category: product.category,
      quantity: saleData.quantity,
      price: product.price,
      date: saleData.date || new Date().toISOString(),
      createdAt: new Date().toISOString()
    };

    if (!isLocalMode) {
      try {
        const newId = Date.now();
        await setDoc(doc(db, SALES_PATH, newId.toString()), sale);
        await updateDoc(doc(db, PRODUCTS_PATH, saleData.productId), { quantity: product.quantity - saleData.quantity });
        setSalesData(prev => [...prev, sale]);
      } catch (err) {
        console.warn("Erro ao salvar venda:", err);
      }
    } else {
      setSalesData(prev => [...prev, sale]);
    }
  };

  const handleSaveSettings = async () => {
    try {
      const docRef = doc(db, SETTINGS_PATH, 'store');
      await setDoc(docRef, tempSettings);
      setSettings(tempSettings);
      setEditingSettings(false);
      alert('✅ Configurações salvas com sucesso!');
    } catch (e) {
      console.warn('Erro ao salvar configurações:', e);
      alert('❌ Erro ao salvar configurações. Verifique a conexão com o Firebase.');
    }
  };

  const handleTabChange = (tab) => {
    setActiveTab(tab);
    setIsMobileMenuOpen(false);
  };

  const filteredProducts = products.filter(p => 
    p.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    p.category.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const totalProducts = products.length;
  const totalValue = calculateTotalStockValue(products);
  const lowStock = products.filter(p => p.quantity < 5).length;
  const categories = [...new Set(products.map(p => p.category))];

  return (
    <div className="min-h-screen bg-slate-50 font-sans flex">
      {/* Sidebar */}
      <aside className={`fixed md:static inset-y-0 left-0 z-50 flex flex-col w-64 bg-gray-900 text-white shrink-0 transform transition-transform duration-300 ${isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}`}>
        <div className="p-6 border-b border-gray-800 flex justify-between items-center">
          <div className="flex items-center gap-2 font-bold text-xl text-white">
            <ShoppingBag size={28} className="text-rose-500" />
            <span>{settings.storeName || 'CosméticaPro'}</span>
          </div>
          <button onClick={() => setIsMobileMenuOpen(false)} className="md:hidden text-gray-400 hover:text-white">
            <X size={24} />
          </button>
        </div>
        <nav className="p-4 flex-1 space-y-2 overflow-y-auto">
          <button onClick={() => handleTabChange('products')} className={`w-full flex items-center gap-3 px-3 py-3 rounded-xl transition-all ${activeTab === 'products' ? 'bg-rose-600 text-white font-medium shadow-lg shadow-rose-900/20' : 'text-gray-400 hover:bg-gray-800'}`}>
            <Package size={20} /> Produtos
          </button>
          <button onClick={() => handleTabChange('analytics')} className={`w-full flex items-center gap-3 px-3 py-3 rounded-xl transition-all ${activeTab === 'analytics' ? 'bg-rose-600 text-white font-medium shadow-lg shadow-rose-900/20' : 'text-gray-400 hover:bg-gray-800'}`}>
            <BarChart3 size={20} /> Análise de Dados
          </button>
          <button onClick={() => handleTabChange('settings')} className={`w-full flex items-center gap-3 px-3 py-3 rounded-xl transition-all ${activeTab === 'settings' ? 'bg-rose-600 text-white font-medium shadow-lg shadow-rose-900/20' : 'text-gray-400 hover:bg-gray-800'}`}>
            <Settings size={20} /> Configurações
          </button>
        </nav>
        <div className="p-4 border-t border-gray-800">
          <button onClick={onLogout} className="w-full flex items-center gap-3 px-3 py-3 rounded-xl text-red-400 hover:bg-red-500/10 transition-colors font-medium">
            <LogOut size={20} /> Sair
          </button>
        </div>
      </aside>

      {/* Conteúdo Principal */}
      <main className="flex-1 flex flex-col h-screen overflow-hidden w-full">
        {/* Header */}
        <header className="h-20 bg-white border-b border-gray-200 flex items-center justify-between px-4 lg:px-10 shrink-0 gap-3">
          <div className="flex items-center gap-3">
            <button onClick={() => setIsMobileMenuOpen(true)} className="md:hidden p-2 text-gray-500 hover:bg-gray-100 rounded-lg shrink-0">
              <Menu size={24} />
            </button>
            <div className="hidden md:block">
              <h1 className="text-xl font-bold text-gray-800">
                {activeTab === 'analytics' ? 'Análise de Dados' : activeTab === 'settings' ? 'Configurações' : 'Controle de Produtos'}
              </h1>
              <p className="text-xs text-gray-500 mt-0.5">
                {activeTab === 'analytics' ? 'Estoque e vendas' : 'Gerenciamento do catálogo'}
              </p>
            </div>
          </div>
          {activeTab === 'products' && (
            <button onClick={() => { setEditingProduct(null); setIsAddModalOpen(true); }} className="bg-rose-600 text-white px-5 py-2.5 rounded-xl font-bold flex items-center gap-2 hover:bg-rose-700 transition shadow-sm whitespace-nowrap">
              <Plus size={20} /> <span className="hidden sm:inline">Novo Produto</span>
            </button>
          )}
        </header>

        {/* Conteúdo */}
        <div className="flex-1 overflow-auto">
          {activeTab === 'products' && (
            <div className="p-4 lg:p-10">
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                <div className="bg-white p-6 rounded-2xl border border-gray-100">
                  <p className="text-sm text-gray-500 font-medium">Total Produtos</p>
                  <p className="text-2xl font-bold text-gray-800 mt-1">{totalProducts}</p>
                </div>
                <div className="bg-white p-6 rounded-2xl border border-gray-100">
                  <p className="text-sm text-gray-500 font-medium">Valor Estoque</p>
                  <p className="text-2xl font-bold text-emerald-600 mt-1">{formatPrice(totalValue)}</p>
                </div>
                <div className="bg-white p-6 rounded-2xl border border-gray-100">
                  <p className="text-sm text-gray-500 font-medium">Estoque Baixo</p>
                  <p className="text-2xl font-bold text-amber-600 mt-1">{lowStock}</p>
                </div>
                <div className="bg-white p-6 rounded-2xl border border-gray-100">
                  <p className="text-sm text-gray-500 font-medium">Categorias</p>
                  <p className="text-2xl font-bold text-purple-600 mt-1">{categories.length}</p>
                </div>
              </div>

              <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
                <div className="flex-1 md:w-64 relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                  <input 
                    type="text" 
                    placeholder="Buscar produtos..." 
                    value={searchTerm}
                    onChange={e => setSearchTerm(e.target.value)}
                    className="w-full bg-white border border-gray-200 rounded-xl py-2.5 pl-10 pr-4 focus:outline-none focus:ring-2 focus:ring-rose-400 transition-colors text-sm"
                  />
                </div>
              </div>

              <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden shadow-sm">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-gray-50 border-b border-gray-100 text-gray-500 text-xs font-bold uppercase tracking-wider">
                        <th className="p-4 pl-6">Produto</th>
                        <th className="p-4">Categoria</th>
                        <th className="p-4">Preço</th>
                        <th className="p-4">Estoque</th>
                        <th className="p-4 text-center">Ações</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {filteredProducts.length === 0 ? (
                        <tr><td colSpan="5" className="p-8 text-center text-gray-500">Nenhum produto encontrado.</td></tr>
                      ) : (
                        filteredProducts.map(p => (
                          <tr key={p.id} className="hover:bg-gray-50 transition-colors group">
                            <td className="p-4 pl-6">
                              <div className="flex items-center gap-3">
                                <div className="w-10 h-10 bg-rose-50 rounded-lg flex items-center justify-center overflow-hidden shrink-0">
                                  {p.imageUrl ? (
                                    <img src={p.imageUrl} alt={p.name} className="w-full h-full object-cover" />
                                  ) : (
                                    <Package size={20} className="text-rose-300" />
                                  )}
                                </div>
                                <div>
                                  <p className="font-semibold text-gray-800">{p.name}</p>
                                  <p className="text-xs text-gray-400 truncate max-w-[200px]">{p.description || 'Sem descrição'}</p>
                                </div>
                              </div>
                            </td>
                            <td className="p-4"><CategoryBadge category={p.category} /></td>
                            <td className="p-4 font-bold text-gray-800">{formatPrice(p.price)}</td>
                            <td className="p-4">
                              <span className={`font-semibold ${p.quantity < 5 ? 'text-red-500' : p.quantity < 15 ? 'text-amber-500' : 'text-emerald-600'}`}>
                                {p.quantity} un.
                              </span>
                            </td>
                            <td className="p-4 text-center">
                              <div className="flex items-center justify-center gap-2">
                                <button onClick={() => handleEditClick(p)} className="p-2 text-blue-500 hover:bg-blue-50 rounded-lg transition-colors">
                                  <Edit size={16} />
                                </button>
                                <button onClick={() => handleDeleteProduct(p.id)} className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors">
                                  <Trash2 size={16} />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'analytics' && (
            <AnalyticsDashboard 
              products={products} 
              salesData={salesData} 
              onAddSale={handleAddSale}
            />
          )}

          {activeTab === 'settings' && (
            <div className="p-4 lg:p-10">
              <div className="max-w-2xl bg-white rounded-2xl shadow-sm border border-gray-100 p-8">
                <div className="flex justify-between items-center mb-6">
                  <h2 className="text-lg font-bold text-gray-800 flex items-center gap-2">
                    <Settings size={20} className="text-rose-600" />
                    Configurações da Loja
                  </h2>
                  {!editingSettings ? (
                    <button 
                      onClick={() => { setTempSettings(settings); setEditingSettings(true); }}
                      className="text-rose-600 hover:bg-rose-50 px-4 py-2 rounded-xl font-medium flex items-center gap-2 transition-colors"
                    >
                      <Edit size={18} />
                      Editar
                    </button>
                  ) : (
                    <div className="flex gap-2">
                      <button 
                        onClick={() => setEditingSettings(false)}
                        className="px-4 py-2 bg-gray-100 text-gray-600 rounded-xl hover:bg-gray-200 transition-colors"
                      >
                        Cancelar
                      </button>
                      <button 
                        onClick={handleSaveSettings}
                        className="px-4 py-2 bg-rose-600 text-white rounded-xl hover:bg-rose-700 transition-colors flex items-center gap-2"
                      >
                        <Save size={18} />
                        Salvar
                      </button>
                    </div>
                  )}
                </div>
                
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1.5">Nome da Loja</label>
                    {editingSettings ? (
                      <input 
                        type="text" 
                        value={tempSettings.storeName} 
                        onChange={e => setTempSettings({...tempSettings, storeName: e.target.value})}
                        className="w-full bg-gray-50 border border-gray-200 rounded-xl py-3 px-4 focus:outline-none focus:ring-2 focus:ring-rose-400"
                      />
                    ) : (
                      <div className="bg-gray-50 border border-gray-200 rounded-xl py-3 px-4 text-gray-700">
                        {settings.storeName}
                      </div>
                    )}
                  </div>
                  
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1.5">WhatsApp de Atendimento</label>
                    {editingSettings ? (
                      <input 
                        type="text" 
                        value={tempSettings.whatsapp} 
                        onChange={e => setTempSettings({...tempSettings, whatsapp: e.target.value})}
                        className="w-full bg-gray-50 border border-gray-200 rounded-xl py-3 px-4 focus:outline-none focus:ring-2 focus:ring-rose-400"
                      />
                    ) : (
                      <div className="bg-gray-50 border border-gray-200 rounded-xl py-3 px-4 text-gray-700">
                        {settings.whatsapp}
                      </div>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1.5">Modo de Operação</label>
                    <div className="bg-gray-50 border border-gray-200 rounded-xl p-4">
                      <p className="text-sm text-gray-600">
                        {isLocalMode ? '🔄 Modo Local (Fallback)' : '☁️ Conectado à Nuvem'}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </main>

      {/* Modal Add/Edit */}
      {isAddModalOpen && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-6 w-full max-w-md shadow-2xl max-h-[90vh] overflow-y-auto animate-in zoom-in-95">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-bold text-gray-800">{editingProduct ? 'Editar Produto' : 'Novo Produto'}</h2>
              <button onClick={handleCloseModal} className="p-2 hover:bg-gray-100 rounded-full transition-colors">
                <X size={20} />
              </button>
            </div>
            
            <form onSubmit={handleSaveProduct} className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">Nome do Produto</label>
                <input required type="text" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} className="w-full border border-gray-200 rounded-xl px-4 py-2.5 focus:ring-2 focus:ring-rose-400 focus:outline-none" />
              </div>
              
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Categoria</label>
                  <select value={formData.category} onChange={e => setFormData({...formData, category: e.target.value})} className="w-full border border-gray-200 rounded-xl px-4 py-2.5 focus:ring-2 focus:ring-rose-400 focus:outline-none bg-white">
                    <option value="Maquiagem">Maquiagem</option>
                    <option value="Skincare">Skincare</option>
                    <option value="Perfume">Perfume</option>
                    <option value="Cabelo">Cabelo</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Avaliação</label>
                  <input type="number" step="0.1" min="0" max="5" value={formData.rating} onChange={e => setFormData({...formData, rating: e.target.value})} className="w-full border border-gray-200 rounded-xl px-4 py-2.5 focus:ring-2 focus:ring-rose-400 focus:outline-none" />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Preço (R$)</label>
                  <input required type="number" step="0.01" min="0" value={formData.price} onChange={e => setFormData({...formData, price: e.target.value})} className="w-full border border-gray-200 rounded-xl px-4 py-2.5 focus:ring-2 focus:ring-rose-400 focus:outline-none" />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Quantidade</label>
                  <input required type="number" min="0" value={formData.quantity} onChange={e => setFormData({...formData, quantity: e.target.value})} className="w-full border border-gray-200 rounded-xl px-4 py-2.5 focus:ring-2 focus:ring-rose-400 focus:outline-none" />
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">URL da Imagem</label>
                <input type="url" placeholder="https://site.com/imagem.jpg" value={formData.imageUrl} onChange={e => setFormData({...formData, imageUrl: e.target.value})} className="w-full border border-gray-200 rounded-xl px-4 py-2.5 focus:ring-2 focus:ring-rose-400 focus:outline-none" />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">Descrição</label>
                <textarea rows="2" value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} className="w-full border border-gray-200 rounded-xl px-4 py-2.5 focus:ring-2 focus:ring-rose-400 focus:outline-none resize-none"></textarea>
              </div>

              <button type="submit" className="w-full bg-rose-600 text-white font-bold py-3.5 rounded-xl hover:bg-rose-700 transition shadow-md shadow-rose-200">
                {editingProduct ? 'Salvar Alterações' : 'Cadastrar Produto'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

// --- COMPONENTE: PublicStore - Somente catálogo ---
const PublicStore = ({ products, onAdminRequest }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('TODOS');

  const categories = ['TODOS', 'Maquiagem', 'Skincare', 'Perfume', 'Cabelo'];

  const filteredProducts = products.filter(p => {
    const matchSearch = p.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                        p.category.toLowerCase().includes(searchTerm.toLowerCase());
    const matchCategory = categoryFilter === 'TODOS' || p.category === categoryFilter;
    return matchSearch && matchCategory;
  });

  return (
    <div className="min-h-screen bg-gradient-to-b from-rose-50/50 to-white font-sans flex flex-col">
      <header className="bg-white/80 backdrop-blur-md sticky top-0 z-30 border-b border-rose-100">
        <div className="max-w-6xl mx-auto px-4 py-4 flex justify-between items-center">
          <div className="flex items-center gap-2 text-rose-600">
            <ShoppingBag size={28} />
            <h1 className="text-2xl font-black tracking-tight">Cosmética<span className="font-light">Pro</span></h1>
          </div>
          
          <div className="flex items-center gap-4">
            <div className="relative hidden md:block">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-rose-300" size={18} />
              <input 
                type="text" 
                placeholder="Buscar produtos..." 
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
                className="pl-10 pr-4 py-2 rounded-full bg-rose-50 border-none focus:ring-2 focus:ring-rose-300 w-64 transition-all outline-none"
              />
            </div>
            <button 
              onClick={onAdminRequest}
              className="text-gray-400 hover:text-gray-600 transition-colors p-2"
              aria-label="Acesso Administrativo"
            >
              <Lock size={18} />
            </button>
          </div>
        </div>
      </header>

      <section className="bg-gradient-to-r from-rose-100 via-pink-50 to-rose-100 py-16 px-4 text-center">
        <h2 className="text-4xl font-bold text-gray-800 mb-4">
          <span className="bg-gradient-to-r from-rose-500 to-pink-500 bg-clip-text text-transparent">
            Realce sua beleza natural
          </span>
        </h2>
        <p className="text-gray-600 max-w-2xl mx-auto text-lg">
          Descubra nossa curadoria exclusiva de maquiagens, perfumes e skincare com a melhor qualidade.
        </p>
        <p className="text-sm text-gray-400 mt-2">✨ Catálogo exclusivo - Consulte disponibilidade</p>
      </section>

      <div className="max-w-6xl mx-auto px-4 py-6 w-full">
        <div className="flex flex-wrap gap-2 justify-center md:justify-start">
          {categories.map(cat => (
            <button
              key={cat}
              onClick={() => setCategoryFilter(cat)}
              className={`px-4 py-2 rounded-full text-sm font-semibold transition-all ${
                categoryFilter === cat
                  ? 'bg-rose-600 text-white shadow-md'
                  : 'bg-white text-gray-600 hover:bg-rose-50 border border-gray-200'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      <main className="flex-1 max-w-6xl mx-auto px-4 pb-12 w-full">
        <div className="md:hidden mb-6">
          <input 
            type="text" 
            placeholder="Buscar produtos..." 
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            className="w-full bg-white border border-gray-200 rounded-xl px-4 py-3 focus:ring-2 focus:ring-rose-400 outline-none"
          />
        </div>

        {filteredProducts.length === 0 ? (
          <div className="text-center py-20 text-gray-400">
            <Package size={48} className="mx-auto mb-4 opacity-30" />
            <p className="font-medium text-gray-600">Nenhum produto encontrado</p>
            <p className="text-sm">Tente ajustar sua busca ou filtros</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {filteredProducts.map(product => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </main>

      <footer className="bg-gray-900 text-gray-400 py-8 text-center mt-auto">
        <p className="mb-2">&copy; 2026 CosméticaPro. Todos os direitos reservados.</p>
        <p className="text-sm text-gray-600">✨ Beleza que transforma</p>
      </footer>
    </div>
  );
};

// --- APP PRINCIPAL ---
export default function App() {
  const [user, setUser] = useState(null);
  const [products, setProducts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isLocalMode, setIsLocalMode] = useState(false);
  const [dbSetupMessage, setDbSetupMessage] = useState(null);

  useEffect(() => {
    const initApp = async () => {
      try {
        await signInAnonymously(auth);
        
        const productsRef = collection(db, PRODUCTS_PATH);
        const unsubscribe = onSnapshot(productsRef, 
          (snapshot) => {
            if (snapshot.empty) {
              productsMock.forEach(async (p) => {
                try { await setDoc(doc(db, PRODUCTS_PATH, p.id.toString()), p); } 
                catch (e) {}
              });
              setProducts(productsMock);
            } else {
              const data = snapshot.docs.map(doc => ({ id: Number(doc.id), ...doc.data() }));
              data.sort((a, b) => b.id - a.id);
              setProducts(data);
            }
            setIsLoading(false);
          },
          (error) => {
            if (error.code === 'permission-denied') {
              setDbSetupMessage({
                title: "⚠️ Configuração do Firebase necessária",
                desc: "As regras de segurança do Firebase precisam ser ajustadas. Acesse o console > Firestore > Regras e altere para: match /{document=**} { allow read, write: if true; }"
              });
              setIsLocalMode(true);
              setProducts(productsMock);
              setIsLoading(false);
            } else {
              console.error("Erro Firebase:", error);
              setIsLocalMode(true);
              setProducts(productsMock);
              setIsLoading(false);
            }
          }
        );
        return () => unsubscribe();
      } catch (error) {
        console.error("Erro de autenticação:", error);
        setIsLocalMode(true);
        setProducts(productsMock);
        setIsLoading(false);
      }
    };
    initApp();
  }, []);

  if (isLoading) {
    return (
      <div className="h-screen flex flex-col items-center justify-center bg-rose-50">
        <div className="w-16 h-16 border-4 border-rose-200 border-t-rose-600 rounded-full animate-spin"></div>
        <p className="mt-4 text-rose-600 font-medium animate-pulse">Carregando CosméticaPro...</p>
      </div>
    );
  }

  if (dbSetupMessage) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4 bg-rose-50">
        <div className="bg-white p-8 rounded-2xl shadow-xl max-w-md w-full border border-rose-100 text-center">
          <div className="w-16 h-16 bg-amber-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Lock size={32} className="text-amber-600" />
          </div>
          <h2 className="text-xl font-bold text-gray-800 mb-2">{dbSetupMessage.title}</h2>
          <p className="text-gray-600 text-sm mb-6">{dbSetupMessage.desc}</p>
          <button 
            onClick={() => setDbSetupMessage(null)}
            className="bg-rose-600 text-white font-semibold px-6 py-3 rounded-xl hover:bg-rose-700 transition"
          >
            Entendi, vou configurar
          </button>
        </div>
      </div>
    );
  }

  if (user?.role === 'admin') {
    return <AdminDashboard products={products} setProducts={setProducts} onLogout={() => setUser(null)} isLocalMode={isLocalMode} />;
  }

  if (user?.role === 'login') {
    return <LoginScreen onLogin={setUser} />;
  }

  return (
    <PublicStore 
      products={products} 
      onAdminRequest={() => setUser({ role: 'login' })}
    />
  );
}