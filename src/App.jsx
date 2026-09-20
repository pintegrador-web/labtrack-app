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

const APP_ID = 'cosmetics-store-v1';
const PRODUCTS_PATH = `artifacts/${APP_ID}/public/data/products`;
const SETTINGS_PATH = `artifacts/${APP_ID}/public/data/settings`;
const SALES_PATH = `artifacts/${APP_ID}/public/data/sales`;
const TICKETS_PATH = `artifacts/${APP_ID}/public/data/tickets`;

// --- ESTILOS DE ACESSIBILIDADE + WIDGET WHATSAPP (injetados dinamicamente) ---
const A11Y_STYLES = `
  /* ========== ACESSIBILIDADE ========== */
  .a11y-fab {
    position: fixed; bottom: 20px; right: 20px; z-index: 9999;
    width: 56px; height: 56px; border-radius: 50%;
    background: #e11d48; color: #fff; border: 3px solid #fff;
    box-shadow: 0 4px 20px rgba(225,29,72,0.4); cursor: pointer;
    display: flex; align-items: center; justify-content: center;
    transition: transform .2s, box-shadow .2s; font-size: 24px;
  }
  .a11y-fab:hover { transform: scale(1.08); box-shadow: 0 6px 28px rgba(225,29,72,.55); }
  .a11y-fab:focus-visible { outline: 3px solid #fbbf24; outline-offset: 3px; }
  .a11y-panel {
    position: fixed; bottom: 88px; right: 20px; z-index: 9998;
    width: 380px; max-width: calc(100vw - 40px);
    max-height: calc(100vh - 120px); background: #fff;
    border-radius: 20px; box-shadow: 0 20px 60px rgba(0,0,0,.25);
    border: 1px solid #e5e7eb; overflow: hidden;
    display: flex; flex-direction: column;
    animation: a11ySlide .25s ease-out;
  }
  @keyframes a11ySlide { from { opacity:0; transform: translateY(20px) scale(.96);} to {opacity:1; transform: translateY(0) scale(1);} }
  .a11y-panel-header { display:flex; justify-content:space-between; align-items:center; padding:16px 20px; background: linear-gradient(135deg,#e11d48,#be123c); color:#fff; }
  .a11y-panel-header h2 { font-size:17px; font-weight:700; margin:0; }
  .a11y-close { background: rgba(255,255,255,.15); border:none; color:#fff; width:32px; height:32px; border-radius:50%; cursor:pointer; display:flex; align-items:center; justify-content:center; }
  .a11y-close:hover { background: rgba(255,255,255,.3); }
  .a11y-panel-body { padding:16px 20px 20px; overflow-y:auto; color:#1f2937; }
  .a11y-section { margin-bottom:18px; }
  .a11y-section h3 { display:flex; justify-content:space-between; align-items:center; font-size:13px; font-weight:700; color:#374151; margin-bottom:8px; text-transform:uppercase; letter-spacing:.5px; }
  .a11y-value { font-size:12px; font-weight:600; color:#e11d48; background:#ffe4e6; padding:2px 8px; border-radius:999px; }
  .a11y-theme-grid { display:grid; grid-template-columns:repeat(3,1fr); gap:8px; }
  .a11y-theme-btn { display:flex; flex-direction:column; align-items:center; gap:4px; padding:10px 6px; border:2px solid #e5e7eb; border-radius:12px; background:#f9fafb; cursor:pointer; font-size:11px; font-weight:600; color:#374151; transition:all .15s; }
  .a11y-theme-btn:hover { border-color:#fda4af; background:#fff1f2; }
  .a11y-theme-btn.active { border-color:#e11d48; background:#ffe4e6; color:#be123c; }
  .a11y-theme-btn span:first-child { font-size:20px; }
  .a11y-slider-row { display:flex; align-items:center; gap:8px; }
  .a11y-step-btn { width:36px; height:36px; border-radius:10px; border:1px solid #e5e7eb; background:#fff; font-size:18px; font-weight:700; color:#374151; cursor:pointer; flex-shrink:0; display:flex; align-items:center; justify-content:center; }
  .a11y-step-btn:hover { background:#f3f4f6; border-color:#d1d5db; }
  .a11y-range { flex:1; accent-color:#e11d48; height:6px; cursor:pointer; }
  .a11y-quick-actions { display:flex; gap:6px; margin-top:8px; flex-wrap:wrap; }
  .a11y-chip { padding:4px 10px; border-radius:999px; border:1px solid #e5e7eb; background:#fff; font-size:11px; font-weight:600; color:#6b7280; cursor:pointer; }
  .a11y-chip:hover { border-color:#fda4af; color:#be123c; }
  .a11y-chip.active { background:#e11d48; color:#fff; border-color:#e11d48; }
  .a11y-select { width:100%; padding:10px 12px; border-radius:10px; border:1px solid #e5e7eb; background:#fff; font-size:13px; color:#374151; cursor:pointer; }
  .a11y-select:focus { outline:2px solid #e11d48; outline-offset:1px; }
  .a11y-toggle { display:flex; align-items:center; gap:10px; padding:8px 0; cursor:pointer; font-size:13px; color:#374151; }
  .a11y-toggle input { position:absolute; opacity:0; pointer-events:none; }
  .a11y-toggle-slider { position:relative; width:40px; height:22px; background:#d1d5db; border-radius:999px; transition:background .2s; flex-shrink:0; }
  .a11y-toggle-slider::after { content:''; position:absolute; top:2px; left:2px; width:18px; height:18px; background:#fff; border-radius:50%; transition:transform .2s; box-shadow:0 1px 3px rgba(0,0,0,.2); }
  .a11y-toggle input:checked + .a11y-toggle-slider { background:#e11d48; }
  .a11y-toggle input:checked + .a11y-toggle-slider::after { transform: translateX(18px); }
  .a11y-reset { width:100%; padding:10px; border-radius:10px; border:1px solid #e5e7eb; background:#f9fafb; color:#374151; font-size:13px; font-weight:600; cursor:pointer; margin-bottom:10px; }
  .a11y-reset:hover { background:#f3f4f6; border-color:#d1d5db; }
  .a11y-hint { font-size:11px; color:#9ca3af; line-height:1.5; text-align:center; }
  .a11y-hint kbd { background:#f3f4f6; border:1px solid #e5e7eb; border-radius:4px; padding:1px 5px; font-size:10px; font-family:monospace; }

  /* Tema Escuro */
  .theme-dark body { background:#0f172a !important; color:#f1f5f9 !important; }
  .theme-dark .bg-white { background:#1e293b !important; }
  .theme-dark .bg-gray-50 { background:#0f172a !important; }
  .theme-dark .bg-slate-50 { background:#0f172a !important; }
  .theme-dark .bg-gray-100 { background:#334155 !important; }
  .theme-dark .text-gray-800, .theme-dark .text-gray-700 { color:#f1f5f9 !important; }
  .theme-dark .text-gray-600, .theme-dark .text-gray-500 { color:#cbd5e1 !important; }
  .theme-dark .text-gray-400 { color:#94a3b8 !important; }
  .theme-dark .border-gray-100, .theme-dark .border-gray-200 { border-color:#334155 !important; }
  .theme-dark .divide-gray-100 > * + * { border-color:#334155 !important; }
  .theme-dark .hover\\:bg-gray-50:hover { background:#334155 !important; }
  .theme-dark .hover\\:bg-gray-100:hover { background:#334155 !important; }
  .theme-dark header { background:#1e293b !important; border-color:#334155 !important; }
  .theme-dark .a11y-panel { background:#1e293b; border-color:#334155; color:#f1f5f9; }
  .theme-dark .a11y-section h3 { color:#cbd5e1; }
  .theme-dark .a11y-value { background:#4c0519; color:#fda4af; }
  .theme-dark .a11y-theme-btn { background:#0f172a; border-color:#334155; color:#cbd5e1; }
  .theme-dark .a11y-theme-btn.active { background:#4c0519; border-color:#e11d48; color:#fda4af; }
  .theme-dark .a11y-step-btn, .theme-dark .a11y-chip, .theme-dark .a11y-select, .theme-dark .a11y-reset { background:#0f172a; border-color:#334155; color:#cbd5e1; }
  .theme-dark .a11y-hint kbd { background:#0f172a; border-color:#334155; }

  /* Alto Contraste */
  .theme-high-contrast body { background:#000 !important; color:#fff !important; }
  .theme-high-contrast .bg-white, .theme-high-contrast .bg-gray-50, .theme-high-contrast .bg-slate-50, .theme-high-contrast .bg-gray-100 { background:#000 !important; }
  .theme-high-contrast .text-gray-800, .theme-high-contrast .text-gray-700, .theme-high-contrast .text-gray-600, .theme-high-contrast .text-gray-500, .theme-high-contrast .text-gray-400 { color:#fff !important; }
  .theme-high-contrast .border-gray-100, .theme-high-contrast .border-gray-200 { border-color:#fff !important; }
  .theme-high-contrast header { background:#000 !important; border-color:#fff !important; }
  .theme-high-contrast .a11y-panel { background:#000; border:2px solid #fff; color:#fff; }
  .theme-high-contrast .a11y-panel-header { background:#000; border-bottom:2px solid #fff; }
  .theme-high-contrast .a11y-section h3 { color:#ffff00; }
  .theme-high-contrast .a11y-theme-btn { background:#000; border-color:#fff; color:#fff; }
  .theme-high-contrast .a11y-theme-btn.active { border-color:#ffff00; color:#ffff00; }
  .theme-high-contrast .a11y-step-btn, .theme-high-contrast .a11y-chip, .theme-high-contrast .a11y-select, .theme-high-contrast .a11y-reset { background:#000; border-color:#fff; color:#fff; }
  .theme-high-contrast .a11y-range { accent-color:#ffff00; }

  /* Reduzir movimento */
  .reduce-motion *, .reduce-motion *::before, .reduce-motion *::after {
    animation-duration:.001ms !important; animation-iteration-count:1 !important;
    transition-duration:.001ms !important; scroll-behavior:auto !important;
  }

  /* Destacar links */
  .highlight-links a { text-decoration:underline !important; text-decoration-thickness:2px !important; text-underline-offset:3px !important; background:#fef08a !important; color:#713f12 !important; padding:1px 3px !important; border-radius:3px !important; font-weight:600 !important; }

  /* Cursor grande */
  .big-cursor, .big-cursor * { cursor: url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='40' height='40' viewBox='0 0 40 40'><path d='M10 4 L10 32 L17 25 L23 36 L28 34 L22 23 L32 23 Z' fill='black' stroke='white' stroke-width='2'/></svg>") 10 4, auto !important; }

  /* Foco visível */
  *:focus-visible { outline:3px solid #e11d48; outline-offset:2px; border-radius:4px; }
  .theme-high-contrast *:focus-visible { outline:3px solid #ffff00; }

  /* Skip link */
  .skip-link { position:absolute; top:-100px; left:8px; background:#e11d48; color:#fff; padding:10px 16px; border-radius:8px; z-index:10000; font-weight:700; transition:top .2s; }
  .skip-link:focus { top:8px; }

  /* ========== WIDGET WHATSAPP ========== */
  .wa-fab {
    position: fixed; bottom: 88px; right: 20px; z-index: 9997;
    width: 56px; height: 56px; border-radius: 50%;
    background: #25d366; color: #fff; border: 3px solid #fff;
    box-shadow: 0 4px 20px rgba(37,211,102,.45); cursor: pointer;
    display: flex; align-items: center; justify-content: center;
    transition: transform .2s, box-shadow .2s;
  }
  .wa-fab:hover { transform: scale(1.08); box-shadow: 0 6px 28px rgba(37,211,102,.65); }
  .wa-fab:focus-visible { outline: 3px solid #fbbf24; outline-offset: 3px; }
  .wa-fab-dot {
    position: absolute; top: 4px; right: 4px;
    width: 12px; height: 12px; background: #ef4444;
    border: 2px solid #fff; border-radius: 50%;
    animation: waPulse 1.6s infinite;
  }
  @keyframes waPulse {
    0%,100% { transform: scale(1); opacity: 1; }
    50% { transform: scale(1.25); opacity: .7; }
  }
  .wa-panel {
    position: fixed; bottom: 156px; right: 20px; z-index: 9996;
    width: 380px; max-width: calc(100vw - 40px);
    max-height: calc(100vh - 180px);
    background: #fff; border-radius: 20px;
    box-shadow: 0 20px 60px rgba(0,0,0,.25);
    border: 1px solid #e5e7eb; overflow: hidden;
    display: flex; flex-direction: column;
    animation: waSlide .25s ease-out;
  }
  @keyframes waSlide { from { opacity:0; transform: translateY(20px) scale(.96);} to {opacity:1; transform: translateY(0) scale(1);} }
  .wa-header {
    display: flex; align-items: center; gap: 12px;
    padding: 14px 16px; background: #075e54; color: #fff;
  }
  .wa-avatar {
    width: 42px; height: 42px; border-radius: 50%;
    background: #25d366; display: flex; align-items: center; justify-content: center;
    color: #fff; flex-shrink: 0;
  }
  .wa-header-info { flex: 1; min-width: 0; }
  .wa-title { font-size: 15px; font-weight: 700; margin: 0; }
  .wa-status { font-size: 11px; color: #d1fae5; margin: 2px 0 0; display: flex; align-items: center; gap: 5px; }
  .wa-online { width: 7px; height: 7px; background: #25d366; border-radius: 50%; display: inline-block; box-shadow: 0 0 0 2px rgba(37,211,102,.3); }
  .wa-offline { width: 7px; height: 7px; background: #fbbf24; border-radius: 50%; display: inline-block; }
  .wa-close { background: rgba(255,255,255,.15); border: none; color: #fff; width: 30px; height: 30px; border-radius: 50%; cursor: pointer; display: flex; align-items: center; justify-content: center; }
  .wa-close:hover { background: rgba(255,255,255,.3); }
  .wa-body { padding: 16px; overflow-y: auto; flex: 1; background: #ece5dd; }
  .wa-bubble { padding: 10px 14px; border-radius: 14px; font-size: 13.5px; line-height: 1.5; margin-bottom: 12px; max-width: 90%; }
  .wa-bubble-bot { background: #fff; color: #1f2937; border-top-left-radius: 4px; box-shadow: 0 1px 2px rgba(0,0,0,.08); }
  .wa-quick { display: flex; flex-direction: column; gap: 8px; margin-bottom: 12px; }
  .wa-quick-btn {
    text-align: left; padding: 10px 14px; border-radius: 12px;
    border: 1px solid #d1fae5; background: #fff; color: #075e54;
    font-size: 13px; font-weight: 600; cursor: pointer; transition: all .15s;
  }
  .wa-quick-btn:hover { background: #d1fae5; transform: translateX(2px); }
  .wa-cta {
    width: 100%; padding: 12px; border-radius: 12px; border: none;
    background: #25d366; color: #fff; font-weight: 700; font-size: 14px;
    cursor: pointer; display: flex; align-items: center; justify-content: center;
    gap: 8px; transition: background .15s;
  }
  .wa-cta:hover { background: #1ebe5b; }
  .wa-cta:disabled { background: #9ca3af; cursor: not-allowed; }
  .wa-form { display: flex; flex-direction: column; gap: 6px; }
  .wa-label { font-size: 12px; font-weight: 700; color: #374151; margin-top: 4px; }
  .wa-input {
    width: 100%; padding: 10px 12px; border-radius: 10px;
    border: 1px solid #d1d5db; background: #fff; font-size: 13.5px;
    color: #1f2937; outline: none; font-family: inherit;
  }
  .wa-input:focus { border-color: #25d366; box-shadow: 0 0 0 3px rgba(37,211,102,.15); }
  .wa-textarea { resize: none; }
  .wa-form-actions { display: flex; gap: 8px; margin-top: 10px; }
  .wa-back {
    flex: 0 0 auto; padding: 12px 16px; border-radius: 12px;
    border: 1px solid #d1d5db; background: #fff; color: #374151;
    font-weight: 600; font-size: 14px; cursor: pointer;
  }
  .wa-back:hover { background: #f3f4f6; }
  .wa-form-actions .wa-cta { flex: 1; }
  .wa-success { text-align: center; padding: 8px 0; }
  .wa-success-icon { color: #25d366; display: flex; justify-content: center; margin-bottom: 10px; }
  .wa-success h3 { font-size: 17px; font-weight: 700; color: #1f2937; margin: 0 0 6px; }
  .wa-success p { font-size: 13px; color: #4b5563; margin: 4px 0; }
  .wa-success-hint { font-size: 11.5px !important; color: #9ca3af !important; margin: 10px 0 !important; }
  .wa-success .wa-cta { margin-top: 10px; }
  .wa-footer {
    padding: 8px 16px; background: #f9fafb; border-top: 1px solid #e5e7eb;
    display: flex; align-items: center; justify-content: center; gap: 6px;
    font-size: 11px; color: #6b7280;
  }

  /* Tema escuro para o widget WhatsApp */
  .theme-dark .wa-panel { background: #1e293b; border-color: #334155; }
  .theme-dark .wa-body { background: #0f172a; }
  .theme-dark .wa-bubble-bot { background: #1e293b; color: #f1f5f9; }
  .theme-dark .wa-quick-btn { background: #1e293b; color: #d1fae5; border-color: #334155; }
  .theme-dark .wa-quick-btn:hover { background: #334155; }
  .theme-dark .wa-input { background: #0f172a; border-color: #334155; color: #f1f5f9; }
  .theme-dark .wa-label { color: #cbd5e1; }
  .theme-dark .wa-back { background: #0f172a; border-color: #334155; color: #cbd5e1; }
  .theme-dark .wa-success h3 { color: #f1f5f9; }
  .theme-dark .wa-success p { color: #cbd5e1; }
  .theme-dark .wa-footer { background: #0f172a; border-color: #334155; color: #94a3b8; }

  /* Alto contraste para o widget WhatsApp */
  .theme-high-contrast .wa-panel { background: #000; border: 2px solid #fff; }
  .theme-high-contrast .wa-body { background: #000; }
  .theme-high-contrast .wa-bubble-bot { background: #000; color: #fff; border: 1px solid #fff; }
  .theme-high-contrast .wa-quick-btn { background: #000; color: #ffff00; border-color: #fff; }
  .theme-high-contrast .wa-input { background: #000; border-color: #fff; color: #fff; }
  .theme-high-contrast .wa-label { color: #ffff00; }
  .theme-high-contrast .wa-success h3 { color: #fff; }
  .theme-high-contrast .wa-success p { color: #fff; }
  .theme-high-contrast .wa-footer { background: #000; border-color: #fff; color: #fff; }

  @media (max-width:480px) {
    .a11y-panel { width: calc(100vw - 24px); right:12px; bottom:84px; }
    .a11y-fab { width:50px; height:50px; bottom:16px; right:16px; }
    .wa-panel { width: calc(100vw - 24px); right:12px; bottom:150px; }
    .wa-fab { width:50px; height:50px; bottom:84px; right:16px; }
  }
`;

// --- CATEGORIAS DISPONÍVEIS ---
const CATEGORIES_LIST = [
  'Maquiagem',
  'Skincare',
  'Perfume',
  'Cabelo',
  'Corpo & Banho',
  'Unhas',
  'Kits',
  'Masculino',
];

// --- MOCK DATA ---
const productsMock = [
  { id: 1, name: 'Base Líquida Matte', category: 'Maquiagem', price: 89.90, quantity: 2, imageUrl: 'https://images.unsplash.com/photo-1631729371254-42c2892f0e6e?w=300', rating: 4.8, description: 'Cobertura média a alta, acabamento matte e longa duração.' },
  { id: 2, name: 'Perfume Floral Elegance', category: 'Perfume', price: 199.90, quantity: 2, imageUrl: 'https://images.unsplash.com/photo-1594035910387-fea47794261f?w=300', rating: 4.9, description: 'Fragrância floral sofisticada com notas de jasmim e baunilha.' },
  { id: 3, name: 'Serum Antissinais', category: 'Skincare', price: 149.90, quantity: 2, imageUrl: 'https://images.unsplash.com/photo-1571875257727-256c39da42af?w=300', rating: 4.7, description: 'Reduz linhas finas e promove firmeza com ácido hialurônico.' },
  { id: 4, name: 'Shampoo Hidratação Profunda', category: 'Cabelo', price: 59.90, quantity: 2, imageUrl: 'https://images.unsplash.com/photo-1620916566392-80bf6eebb4b9?w=300', rating: 4.6, description: 'Nutre e recupera cabelos danificados com óleos naturais.' },
  { id: 5, name: 'Paleta de Sombras Nude', category: 'Maquiagem', price: 129.90, quantity: 2, imageUrl: 'https://images.unsplash.com/photo-1512496015851-a90fb38ba796?w=300', rating: 4.8, description: '12 cores versáteis para looks do dia a dia ou noite.' },
  { id: 6, name: 'Máscara de Argila Purificante', category: 'Skincare', price: 79.90, quantity: 2, imageUrl: 'https://images.unsplash.com/photo-1616394584738-fc6e612e71b9?w=300', rating: 4.5, description: 'Purifica e equilibra a pele oleosa com argila rosa.' }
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
    'Corpo & Banho': 'bg-rose-100 text-rose-700 border-rose-200',
    'Unhas': 'bg-fuchsia-100 text-fuchsia-700 border-fuchsia-200',
    'Kits': 'bg-blue-100 text-blue-700 border-blue-200',
    'Masculino': 'bg-slate-100 text-slate-700 border-slate-200',
  };
  return colors[category] || 'bg-gray-100 text-gray-700 border-gray-200';
};

const normalizeWhatsApp = (raw) => {
  const digits = (raw || '').replace(/\D/g, '');
  if (!digits) return '';
  return digits.startsWith('55') ? digits : `55${digits}`;
};

// --- COMPONENTE: Painel de Acessibilidade ---
const AccessibilityPanel = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [prefs, setPrefs] = useState(() => {
    if (typeof window !== 'undefined') {
      try {
        const saved = localStorage.getItem('cosmetica-a11y-prefs');
        if (saved) return JSON.parse(saved);
      } catch (e) {}
    }
    return {
      theme: 'light',
      zoom: 100,
      fontSize: 100,
      reduceMotion: false,
      colorBlindMode: 'none',
      lineHeight: 100,
      letterSpacing: 0,
      highlightLinks: false,
      bigCursor: false,
    };
  });

  useEffect(() => {
    const styleId = 'a11y-global-styles';
    if (!document.getElementById(styleId)) {
      const tag = document.createElement('style');
      tag.id = styleId;
      tag.innerHTML = A11Y_STYLES;
      document.head.appendChild(tag);
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('cosmetica-a11y-prefs', JSON.stringify(prefs));
  }, [prefs]);

  useEffect(() => {
    const root = document.documentElement;
    const body = document.body;
    root.classList.remove('theme-dark', 'theme-high-contrast', 'reduce-motion', 'highlight-links', 'big-cursor');
    body.style.fontSize = '';
    body.style.lineHeight = '';
    body.style.letterSpacing = '';
    body.style.filter = '';
    body.style.zoom = '';

    if (prefs.theme === 'dark') { root.classList.add('theme-dark'); root.style.colorScheme = 'dark'; }
    else if (prefs.theme === 'high-contrast') { root.classList.add('theme-high-contrast'); root.style.colorScheme = 'dark'; }
    else { root.style.colorScheme = 'light'; }

    root.style.fontSize = `${prefs.fontSize}%`;
    body.style.zoom = `${prefs.zoom}%`;
    body.style.lineHeight = `${prefs.lineHeight / 100}`;
    body.style.letterSpacing = `${prefs.letterSpacing}px`;

    if (prefs.reduceMotion) root.classList.add('reduce-motion');
    if (prefs.highlightLinks) root.classList.add('highlight-links');
    if (prefs.bigCursor) root.classList.add('big-cursor');

    const fallbackFilters = {
      protanopia: 'hue-rotate(-20deg) saturate(1.5)',
      deuteranopia: 'hue-rotate(20deg) saturate(1.5)',
      tritanopia: 'hue-rotate(180deg) saturate(1.2)',
    };
    if (prefs.colorBlindMode !== 'none') body.style.filter = fallbackFilters[prefs.colorBlindMode];
  }, [prefs]);

  useEffect(() => {
    const handleKey = (e) => {
      if (e.altKey && e.key.toLowerCase() === 'a') { e.preventDefault(); setIsOpen(o => !o); }
      if (e.altKey && (e.key === '+' || e.key === '=')) { e.preventDefault(); setPrefs(p => ({...p, zoom: Math.min(200, p.zoom + 10)})); }
      if (e.altKey && e.key === '-') { e.preventDefault(); setPrefs(p => ({...p, zoom: Math.max(50, p.zoom - 10)})); }
      if (e.altKey && e.key === '0') { e.preventDefault(); setPrefs(p => ({...p, zoom: 100})); }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, []);

  const update = (key, value) => setPrefs(p => ({ ...p, [key]: value }));
  const reset = () => setPrefs({
    theme: 'light', zoom: 100, fontSize: 100, reduceMotion: false,
    colorBlindMode: 'none', lineHeight: 100, letterSpacing: 0,
    highlightLinks: false, bigCursor: false,
  });

  const themes = [
    { id: 'light', label: 'Claro', icon: '☀️' },
    { id: 'dark', label: 'Escuro', icon: '🌙' },
    { id: 'high-contrast', label: 'Alto Contraste', icon: '⬛' },
  ];

  return (
    <>
      <button onClick={() => setIsOpen(o => !o)} className="a11y-fab" aria-label="Abrir painel de acessibilidade (Alt + A)" aria-expanded={isOpen} title="Acessibilidade (Alt + A)">
        <span aria-hidden="true">♿</span>
      </button>

      {isOpen && (
        <div className="a11y-panel" role="dialog" aria-label="Painel de acessibilidade" aria-modal="true">
          <div className="a11y-panel-header">
            <h2>♿ Acessibilidade</h2>
            <button onClick={() => setIsOpen(false)} aria-label="Fechar painel" className="a11y-close"><X size={18} /></button>
          </div>
          <div className="a11y-panel-body">
            <section className="a11y-section">
              <h3>Tema</h3>
              <div className="a11y-theme-grid">
                {themes.map(t => (
                  <button key={t.id} onClick={() => update('theme', t.id)} className={`a11y-theme-btn ${prefs.theme === t.id ? 'active' : ''}`} aria-pressed={prefs.theme === t.id} aria-label={`Tema ${t.label}`}>
                    <span aria-hidden="true">{t.icon}</span>
                    <span>{t.label}</span>
                  </button>
                ))}
              </div>
            </section>

            <section className="a11y-section">
              <h3><span>Zoom da página</span><span className="a11y-value">{prefs.zoom}%</span></h3>
              <div className="a11y-slider-row">
                <button onClick={() => update('zoom', Math.max(50, prefs.zoom - 10))} className="a11y-step-btn" aria-label="Diminuir zoom">−</button>
                <input type="range" min="50" max="200" step="5" value={prefs.zoom} onChange={e => update('zoom', Number(e.target.value))} aria-label="Nível de zoom" className="a11y-range" />
                <button onClick={() => update('zoom', Math.min(200, prefs.zoom + 10))} className="a11y-step-btn" aria-label="Aumentar zoom">+</button>
              </div>
              <div className="a11y-quick-actions">
                {[75, 100, 125, 150, 200].map(v => (
                  <button key={v} onClick={() => update('zoom', v)} className={`a11y-chip ${prefs.zoom === v ? 'active' : ''}`}>{v}%</button>
                ))}
              </div>
            </section>

            <section className="a11y-section">
              <h3><span>Tamanho do texto</span><span className="a11y-value">{prefs.fontSize}%</span></h3>
              <div className="a11y-slider-row">
                <button onClick={() => update('fontSize', Math.max(75, prefs.fontSize - 5))} className="a11y-step-btn" aria-label="Diminuir texto">A−</button>
                <input type="range" min="75" max="150" step="5" value={prefs.fontSize} onChange={e => update('fontSize', Number(e.target.value))} aria-label="Tamanho do texto" className="a11y-range" />
                <button onClick={() => update('fontSize', Math.min(150, prefs.fontSize + 5))} className="a11y-step-btn" aria-label="Aumentar texto">A+</button>
              </div>
            </section>

            <section className="a11y-section">
              <h3><span>Altura da linha</span><span className="a11y-value">{prefs.lineHeight}%</span></h3>
              <input type="range" min="100" max="200" step="10" value={prefs.lineHeight} onChange={e => update('lineHeight', Number(e.target.value))} aria-label="Altura da linha" className="a11y-range" />
            </section>

            <section className="a11y-section">
              <h3><span>Espaço entre letras</span><span className="a11y-value">{prefs.letterSpacing}px</span></h3>
              <input type="range" min="0" max="3" step="0.5" value={prefs.letterSpacing} onChange={e => update('letterSpacing', Number(e.target.value))} aria-label="Espaço entre letras" className="a11y-range" />
            </section>

            <section className="a11y-section">
              <h3>Modo daltônico</h3>
              <select value={prefs.colorBlindMode} onChange={e => update('colorBlindMode', e.target.value)} className="a11y-select" aria-label="Modo daltônico">
                <option value="none">Normal</option>
                <option value="protanopia">Protanopia (vermelho)</option>
                <option value="deuteranopia">Deuteranopia (verde)</option>
                <option value="tritanopia">Tritanopia (azul)</option>
              </select>
            </section>

            <section className="a11y-section">
              <h3>Preferências</h3>
              <label className="a11y-toggle">
                <input type="checkbox" checked={prefs.reduceMotion} onChange={e => update('reduceMotion', e.target.checked)} />
                <span className="a11y-toggle-slider" />
                <span>Reduzir animações</span>
              </label>
              <label className="a11y-toggle">
                <input type="checkbox" checked={prefs.highlightLinks} onChange={e => update('highlightLinks', e.target.checked)} />
                <span className="a11y-toggle-slider" />
                <span>Destacar links</span>
              </label>
              <label className="a11y-toggle">
                <input type="checkbox" checked={prefs.bigCursor} onChange={e => update('bigCursor', e.target.checked)} />
                <span className="a11y-toggle-slider" />
                <span>Cursor grande</span>
              </label>
            </section>

            <button onClick={reset} className="a11y-reset">Restaurar padrões</button>
            <p className="a11y-hint">Atalhos: <kbd>Alt</kbd>+<kbd>A</kbd> painel · <kbd>Alt</kbd>+<kbd>+</kbd>/<kbd>−</kbd> zoom · <kbd>Alt</kbd>+<kbd>0</kbd> reseta</p>
          </div>
        </div>
      )}
    </>
  );
};

// --- COMPONENTE: WhatsAppWidget ---
const WhatsAppWidget = ({ settings, products }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [mode, setMode] = useState('menu');
  const [form, setForm] = useState({ name: '', phone: '', message: '', product: '' });
  const [sending, setSending] = useState(false);
  const [ticketId, setTicketId] = useState(null);

  const whatsappNumber = normalizeWhatsApp(settings?.whatsapp || '(11) 98888-7777');

  const isBusinessHours = () => {
    const now = new Date();
    const day = now.getDay();
    const hour = now.getHours();
    if (day === 0) return false;
    if (day === 6) return hour >= 9 && hour < 13;
    return hour >= 9 && hour < 18;
  };

  const openWhatsApp = (message) => {
    if (!whatsappNumber) return;
    const url = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`;
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  const sendViaZAPI = async (payload) => {
    const zapiInstance = settings?.zapiInstance;
    const zapiToken = settings?.zapiToken;
    const zapiClientToken = settings?.zapiClientToken;
    if (!zapiInstance || !zapiToken) return { fallback: true };
    try {
      const res = await fetch(
        `https://api.z-api.io/instances/${zapiInstance}/token/${zapiToken}/send-text`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            ...(zapiClientToken ? { 'Client-Token': zapiClientToken } : {}),
          },
          body: JSON.stringify({ phone: whatsappNumber, message: payload.message }),
        }
      );
      if (!res.ok) throw new Error('Falha Z-API');
      return await res.json();
    } catch (e) {
      console.warn('Z-API falhou, usando wa.me:', e);
      return { fallback: true };
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name || !form.message) return;
    setSending(true);

    const fullMessage =
      `🛍️ *Novo atendimento - ${settings?.storeName || 'CosméticaPro'}*\n\n` +
      `👤 *Nome:* ${form.name}\n` +
      `📱 *Telefone:* ${form.phone || 'não informado'}\n` +
      (form.product ? `💄 *Produto:* ${form.product}\n` : '') +
      `💬 *Mensagem:* ${form.message}`;

    let newTicketId = null;
    try {
      newTicketId = `ticket_${Date.now()}`;
      await setDoc(doc(db, TICKETS_PATH, newTicketId), {
        name: form.name,
        phone: form.phone,
        message: form.message,
        product: form.product || null,
        status: 'novo',
        createdAt: new Date().toISOString(),
        source: 'widget',
      });
      setTicketId(newTicketId);
    } catch (err) {
      console.warn('Erro ao salvar ticket:', err);
    }

    const result = await sendViaZAPI({ message: fullMessage });
    if (result.fallback) openWhatsApp(fullMessage);

    setSending(false);
    setMode('success');
  };

  const quickActions = [
    { label: '💄 Ver produtos', msg: 'Olá! Gostaria de ver os produtos disponíveis.' },
    { label: '🚚 Prazo de entrega', msg: 'Olá! Qual o prazo de entrega para minha região?' },
    { label: '💳 Formas de pagamento', msg: 'Olá! Quais as formas de pagamento aceitas?' },
    { label: '🎁 Promoções', msg: 'Olá! Quais promoções estão disponíveis?' },
    { label: '🔄 Troca/Devolução', msg: 'Olá! Como funciona a troca ou devolução?' },
  ];

  return (
    <>
      <button
        onClick={() => { setIsOpen(o => !o); if (!isOpen) setMode('menu'); }}
        className="wa-fab"
        aria-label="Abrir atendimento via WhatsApp"
        title="Fale conosco no WhatsApp"
      >
        {isOpen ? <X size={26} /> : <MessageCircle size={26} />}
        {!isOpen && <span className="wa-fab-dot" aria-hidden="true" />}
      </button>

      {isOpen && (
        <div className="wa-panel" role="dialog" aria-label="Atendimento WhatsApp">
          <div className="wa-header">
            <div className="wa-avatar"><ShoppingBag size={22} /></div>
            <div className="wa-header-info">
              <p className="wa-title">{settings?.storeName || 'CosméticaPro'}</p>
              <p className="wa-status">
                {isBusinessHours() ? (<><span className="wa-online" /> Online agora</>) : (<><span className="wa-offline" /> Fora do horário</>)}
              </p>
            </div>
            <button onClick={() => setIsOpen(false)} className="wa-close" aria-label="Fechar"><X size={18} /></button>
          </div>

          <div className="wa-body">
            {mode === 'menu' && (
              <>
                <div className="wa-bubble wa-bubble-bot">
                  {isBusinessHours()
                    ? 'Olá! 👋 Como podemos te ajudar hoje?'
                    : 'Olá! 👋 Estamos fora do horário (Seg-Sex 9h-18h, Sáb 9h-13h). Deixe sua mensagem que responderemos em breve!'}
                </div>
                <div className="wa-quick">
                  {quickActions.map((q, i) => (
                    <button key={i} onClick={() => openWhatsApp(q.msg)} className="wa-quick-btn">{q.label}</button>
                  ))}
                </div>
                <button onClick={() => setMode('form')} className="wa-cta"><Send size={16} /> Escrever mensagem</button>
              </>
            )}

            {mode === 'form' && (
              <form onSubmit={handleSubmit} className="wa-form">
                <div className="wa-bubble wa-bubble-bot">Preencha os dados abaixo que iniciaremos o atendimento:</div>

                <label className="wa-label">Seu nome *</label>
                <input required type="text" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} className="wa-input" placeholder="Ex: Maria Silva" />

                <label className="wa-label">Seu telefone</label>
                <input type="tel" value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} className="wa-input" placeholder="(11) 99999-9999" />

                <label className="wa-label">Produto de interesse (opcional)</label>
                <select value={form.product} onChange={e => setForm({ ...form, product: e.target.value })} className="wa-input">
                  <option value="">Nenhum específico</option>
                  {products.filter(p => p.quantity > 0).map(p => (<option key={p.id} value={p.name}>{p.name}</option>))}
                </select>

                <label className="wa-label">Mensagem *</label>
                <textarea required rows="3" value={form.message} onChange={e => setForm({ ...form, message: e.target.value })} className="wa-input wa-textarea" placeholder="Olá! Gostaria de saber sobre..." />

                <div className="wa-form-actions">
                  <button type="button" onClick={() => setMode('menu')} className="wa-back">Voltar</button>
                  <button type="submit" disabled={sending} className="wa-cta">
                    {sending ? (<><Loader2 size={16} className="animate-spin" /> Enviando...</>) : (<><Send size={16} /> Enviar</>)}
                  </button>
                </div>
              </form>
            )}

            {mode === 'success' && (
              <div className="wa-success">
                <div className="wa-success-icon"><CheckCircle size={48} /></div>
                <h3>Mensagem enviada!</h3>
                <p>Recebemos seu contato. {ticketId && <>Seu protocolo é <b>#{ticketId.slice(-6)}</b>.</>}</p>
                <p className="wa-success-hint">Se o WhatsApp não abriu automaticamente, clique abaixo.</p>
                <button onClick={() => openWhatsApp(`Olá! Sou ${form.name}. ${form.message}`)} className="wa-cta"><MessageCircle size={16} /> Abrir WhatsApp</button>
                <button onClick={() => { setMode('menu'); setForm({ name: '', phone: '', message: '', product: '' }); }} className="wa-back" style={{ marginTop: 8, width: '100%' }}>Nova conversa</button>
              </div>
            )}
          </div>

          <div className="wa-footer">
            <Lock size={12} />
            <span>Atendimento seguro · {settings?.whatsapp || '(11) 98888-7777'}</span>
          </div>
        </div>
      )}
    </>
  );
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
        <div className={`p-3 rounded-xl ${colorClasses[color]}`}><Icon size={24} /></div>
      </div>
      {trend && (
        <div className="mt-4 flex items-center gap-2">
          {trend > 0 ? <ArrowUp size={16} className="text-emerald-500" /> : <ArrowDown size={16} className="text-red-500" />}
          <span className={`text-sm font-semibold ${trend > 0 ? 'text-emerald-600' : 'text-red-600'}`}>{Math.abs(trend)}%</span>
          <span className="text-xs text-gray-400">em relação ao mês anterior</span>
        </div>
      )}
    </div>
  );
};

// --- COMPONENTE: CategoryBadge ---
const CategoryBadge = ({ category }) => (
  <span className={`inline-flex px-3 py-1 rounded-full text-xs font-semibold border ${getCategoryColor(category)}`}>{category}</span>
);

// --- COMPONENTE: ProductCard (com botão WhatsApp) ---
const ProductCard = ({ product, whatsappNumber }) => {
  const handleBuy = () => {
    const msg =
      `Olá! Tenho interesse neste produto:\n\n` +
      `💄 *${product.name}*\n` +
      `💰 Preço: ${formatPrice(product.price)}\n` +
      `📦 Estoque: ${product.quantity} un.\n\n` +
      `Poderia me dar mais informações?`;
    const num = normalizeWhatsApp(whatsappNumber);
    window.open(`https://wa.me/${num}?text=${encodeURIComponent(msg)}`, '_blank', 'noopener,noreferrer');
  };

  return (
    <div className="bg-white rounded-2xl shadow-sm hover:shadow-xl transition-all duration-300 border border-gray-100 overflow-hidden group flex flex-col">
      <div className="relative h-52 bg-gradient-to-br from-rose-50 to-pink-50 flex items-center justify-center overflow-hidden">
        {product.imageUrl ? (
          <img src={product.imageUrl} alt={product.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
        ) : (
          <ShoppingBag size={64} className="text-rose-200 group-hover:scale-110 transition-transform" />
        )}
        {product.rating && (
          <div className="absolute top-3 right-3 bg-white/90 backdrop-blur-sm px-2 py-1 rounded-full text-xs font-bold text-amber-600 flex items-center gap-1">
            <Star size={12} fill="#f59e0b" className="text-amber-500" />{product.rating}
          </div>
        )}
        {product.quantity === 0 && (
          <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
            <span className="text-white font-bold text-lg px-4 py-2 bg-red-500/80 rounded-full">Esgotado</span>
          </div>
        )}
      </div>
      <div className="p-5 flex flex-col flex-1">
        <div className="flex justify-between items-start mb-2">
          <h3 className="font-semibold text-gray-800 text-lg leading-tight line-clamp-1">{product.name}</h3>
          <CategoryBadge category={product.category} />
        </div>
        <p className="text-sm text-gray-500 line-clamp-2 mb-3 flex-1">{product.description || 'Produto de alta qualidade.'}</p>
        <div className="flex items-center justify-between mt-3 pt-3 border-t border-gray-50">
          <div>
            <span className="text-xl font-bold text-rose-600">{formatPrice(product.price)}</span>
            <span className="text-xs text-gray-400 ml-2">{product.quantity} un.</span>
          </div>
        </div>
        <button
          onClick={handleBuy}
          disabled={product.quantity === 0}
          className={`mt-3 w-full py-2.5 rounded-xl font-bold text-sm flex items-center justify-center gap-2 transition-all ${product.quantity === 0 ? 'bg-gray-100 text-gray-400 cursor-not-allowed' : 'bg-[#25d366] text-white hover:bg-[#1ebe5b] shadow-sm shadow-green-200'}`}
          aria-label={`Comprar ${product.name} pelo WhatsApp`}
        >
          <MessageCircle size={16} />
          {product.quantity === 0 ? 'Indisponível' : 'Comprar pelo WhatsApp'}
        </button>
      </div>
    </div>
  );
};

// --- COMPONENTE: AnalyticsDashboard ---
const AnalyticsDashboard = ({ products, salesData, onAddSale }) => {
  const [selectedCategory, setSelectedCategory] = useState('TODOS');
  const [showAddSale, setShowAddSale] = useState(false);
  const [newSale, setNewSale] = useState({ productId: '', quantity: 1, date: new Date().toISOString().split('T')[0] });

  const categories = ['TODOS', ...new Set(products.map(p => p.category))];

  const stockByCategory = useMemo(() => {
    const filtered = selectedCategory === 'TODOS' ? products : products.filter(p => p.category === selectedCategory);
    return filtered.reduce((acc, p) => { acc[p.category] = (acc[p.category] || 0) + p.quantity; return acc; }, {});
  }, [products, selectedCategory]);

  const stockValueByCategory = useMemo(() => {
    const filtered = selectedCategory === 'TODOS' ? products : products.filter(p => p.category === selectedCategory);
    return filtered.reduce((acc, p) => { acc[p.category] = (acc[p.category] || 0) + (p.price * p.quantity); return acc; }, {});
  }, [products, selectedCategory]);

  const salesStats = useMemo(() => {
    const filteredSales = salesData || [];
    const totalSales = filteredSales.reduce((sum, s) => sum + s.quantity, 0);
    const totalRevenue = filteredSales.reduce((sum, s) => sum + (s.price * s.quantity), 0);
    const byProduct = filteredSales.reduce((acc, s) => { const name = s.productName || 'Produto'; acc[name] = (acc[name] || 0) + s.quantity; return acc; }, {});
    const byCategory = filteredSales.reduce((acc, s) => { acc[s.category] = (acc[s.category] || 0) + s.quantity; return acc; }, {});
    return { totalSales, totalRevenue, byProduct, byCategory };
  }, [salesData]);

  const stockChartData = useMemo(() => Object.entries(stockByCategory).map(([name, value]) => ({ name, value, valueFormatted: `${value} un.` })), [stockByCategory]);
  const stockValueChartData = useMemo(() => Object.entries(stockValueByCategory).map(([name, value]) => ({ name, value: Math.round(value), valueFormatted: formatPrice(value) })), [stockValueByCategory]);
  const salesChartData = useMemo(() => Object.entries(salesStats.byCategory).map(([name, value]) => ({ name, value, valueFormatted: `${value} un.` })), [salesStats.byCategory]);
  const productSalesChartData = useMemo(() => Object.entries(salesStats.byProduct).map(([name, value]) => ({ name, value })).sort((a, b) => b.value - a.value).slice(0, 6), [salesStats.byProduct]);

  const COLORS = ['#f43f5e', '#ec4899', '#8b5cf6', '#22c55e', '#f59e0b', '#3b82f6'];

  const handleAddSale = () => {
    if (!newSale.productId || newSale.quantity < 1) return;
    onAddSale(newSale);
    setNewSale({ productId: '', quantity: 1, date: new Date().toISOString().split('T')[0] });
    setShowAddSale(false);
  };

  return (
    <div className="min-h-screen bg-slate-50 p-4 md:p-8">
      <div className="mb-8">
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-800 flex items-center gap-3"><BarChart3 className="text-rose-600" size={32} />Análise de Dados</h1>
            <p className="text-gray-500 mt-1">Estoque e vendas</p>
          </div>
          <button onClick={() => setShowAddSale(true)} className="bg-rose-600 text-white px-5 py-2.5 rounded-xl font-bold flex items-center gap-2 hover:bg-rose-700 transition shadow-sm">
            <Plus size={20} />Registrar Venda
          </button>
        </div>
      </div>

      <div className="flex flex-wrap gap-2 mb-6">
        {categories.map(cat => (
          <button key={cat} onClick={() => setSelectedCategory(cat)} className={`px-4 py-2 rounded-full text-sm font-semibold transition-all ${selectedCategory === cat ? 'bg-rose-600 text-white shadow-md' : 'bg-white text-gray-600 hover:bg-rose-50 border border-gray-200'}`}>{cat}</button>
        ))}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
        <MetricCard title="Total em Estoque" value={`${products.reduce((sum, p) => sum + p.quantity, 0)} un.`} subtitle={`${products.length} produtos`} icon={Package} color="rose" />
        <MetricCard title="Valor do Estoque" value={formatPrice(calculateTotalStockValue(products))} subtitle="Valor total em estoque" icon={DollarSign} color="emerald" />
        <MetricCard title="Total de Vendas" value={`${salesStats.totalSales} un.`} subtitle="Produtos vendidos" icon={ShoppingBag} color="blue" />
        <MetricCard title="Receita Total" value={formatPrice(salesStats.totalRevenue)} subtitle="Valor total das vendas" icon={TrendingUp} color="purple" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-2xl border border-gray-100">
          <h3 className="text-lg font-semibold text-gray-800 mb-2 flex items-center gap-2"><Layers size={20} className="text-rose-500" />Estoque por Categoria</h3>
          <p className="text-sm text-gray-500 mb-6">Quantidade de produtos em estoque</p>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stockChartData} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#f1f5f9" />
                <XAxis type="number" tick={{ fontSize: 11 }} tickLine={false} axisLine={false} />
                <YAxis dataKey="name" type="category" tick={{ fontSize: 12 }} tickLine={false} axisLine={false} width={80} />
                <RechartsTooltip contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 25px -5px rgba(0,0,0,0.1)' }} formatter={(value, name, props) => [`${value} unidades`, props.payload.name]} />
                <Bar dataKey="value" radius={[0, 8, 8, 0]}>
                  {stockChartData.map((entry, index) => (<Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-gray-100">
          <h3 className="text-lg font-semibold text-gray-800 mb-2 flex items-center gap-2"><DollarSign size={20} className="text-emerald-500" />Valor do Estoque por Categoria</h3>
          <p className="text-sm text-gray-500 mb-6">Valor total em R$</p>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={stockValueChartData} cx="50%" cy="50%" innerRadius={60} outerRadius={90} paddingAngle={2} dataKey="value" label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`} labelLine={false}>
                  {stockValueChartData.map((entry, index) => (<Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />))}
                </Pie>
                <RechartsTooltip contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 25px -5px rgba(0,0,0,0.1)' }} formatter={(value) => [formatPrice(value), 'Valor']} />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-6">
        <div className="bg-white p-6 rounded-2xl border border-gray-100">
          <h3 className="text-lg font-semibold text-gray-800 mb-2 flex items-center gap-2"><TrendingUp size={20} className="text-blue-500" />Vendas por Categoria</h3>
          <p className="text-sm text-gray-500 mb-6">Unidades vendidas</p>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={salesChartData.length > 0 ? salesChartData : [{ name: 'Sem vendas', value: 0 }]}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" tick={{ fontSize: 11 }} tickLine={false} axisLine={false} />
                <YAxis tick={{ fontSize: 11 }} tickLine={false} axisLine={false} />
                <RechartsTooltip contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 25px -5px rgba(0,0,0,0.1)' }} formatter={(value) => [`${value} unidades`, 'Vendas']} />
                <Bar dataKey="value" radius={[8, 8, 0, 0]}>
                  {salesChartData.map((entry, index) => (<Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-gray-100">
          <h3 className="text-lg font-semibold text-gray-800 mb-2 flex items-center gap-2"><Award size={20} className="text-amber-500" />Produtos Mais Vendidos</h3>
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
                  <RechartsTooltip contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 25px -5px rgba(0,0,0,0.1)' }} formatter={(value) => [`${value} unidades`, 'Vendas']} />
                  <Bar dataKey="value" radius={[0, 8, 8, 0]} fill="#f43f5e" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </div>

      {showAddSale && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-6 w-full max-w-md shadow-2xl">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-bold text-gray-800 flex items-center gap-2"><ShoppingBag size={24} className="text-rose-600" />Registrar Venda</h2>
              <button onClick={() => setShowAddSale(false)} className="p-2 hover:bg-gray-100 rounded-full transition-colors"><X size={20} /></button>
            </div>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">Produto</label>
                <select value={newSale.productId} onChange={e => { const product = products.find(p => p.id === Number(e.target.value)); setNewSale({ ...newSale, productId: e.target.value, productName: product?.name || '', category: product?.category || '', price: product?.price || 0 }); }} className="w-full border border-gray-200 rounded-xl px-4 py-2.5 focus:ring-2 focus:ring-rose-400 focus:outline-none bg-white">
                  <option value="">Selecione um produto</option>
                  {products.filter(p => p.quantity > 0).map(p => (<option key={p.id} value={p.id}>{p.name} - {p.quantity} un.</option>))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">Quantidade</label>
                <input type="number" min="1" max={products.find(p => p.id === Number(newSale.productId))?.quantity || 99} value={newSale.quantity} onChange={e => setNewSale({ ...newSale, quantity: Math.max(1, Number(e.target.value)) })} className="w-full border border-gray-200 rounded-xl px-4 py-2.5 focus:ring-2 focus:ring-rose-400 focus:outline-none" />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">Data</label>
                <input type="date" value={newSale.date} onChange={e => setNewSale({ ...newSale, date: e.target.value })} className="w-full border border-gray-200 rounded-xl px-4 py-2.5 focus:ring-2 focus:ring-rose-400 focus:outline-none" />
              </div>
              {newSale.productId && (
                <div className="bg-gray-50 p-4 rounded-xl">
                  <p className="text-sm text-gray-600"><span className="font-semibold">Produto:</span> {newSale.productName}</p>
                  <p className="text-sm text-gray-600"><span className="font-semibold">Preço:</span> {formatPrice(newSale.price)}</p>
                  <p className="text-sm text-gray-600"><span className="font-semibold">Total:</span> {formatPrice(newSale.price * newSale.quantity)}</p>
                </div>
              )}
              <button onClick={handleAddSale} disabled={!newSale.productId || newSale.quantity < 1} className={`w-full py-3.5 rounded-xl font-bold text-white transition-all flex items-center justify-center gap-2 ${newSale.productId && newSale.quantity > 0 ? 'bg-rose-600 hover:bg-rose-700 shadow-lg shadow-rose-200' : 'bg-gray-300 cursor-not-allowed'}`}>
                <CheckCircle size={20} />Registrar Venda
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
    if (email === 'admin@cosmeticapro.com' && password === 'admin123') onLogin({ role: 'admin' });
    else setError('Credenciais inválidas. Tente admin@cosmeticapro.com / admin123');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-rose-50 to-pink-50 flex items-center justify-center p-4">
      <div className="bg-white p-8 rounded-3xl shadow-xl w-full max-w-md border border-rose-100">
        <div className="text-center mb-8">
          <div className="w-20 h-20 bg-rose-100 rounded-full flex items-center justify-center mx-auto mb-4"><Lock size={32} className="text-rose-600" /></div>
          <h2 className="text-2xl font-bold text-gray-800">Acesso Administrativo</h2>
          <p className="text-gray-500 text-sm mt-1">Gerencie seu catálogo de cosméticos</p>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && <div className="bg-red-50 text-red-600 p-3 rounded-xl text-sm font-medium border border-red-100">{error}</div>}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">E-mail</label>
            <input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="admin@cosmeticapro.com" className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-rose-400 focus:bg-white transition-colors" required />
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">Senha</label>
            <input type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="••••••••" className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-rose-400 focus:bg-white transition-colors" required />
          </div>
          <button type="submit" className="w-full bg-rose-600 text-white font-bold py-3.5 rounded-xl hover:bg-rose-700 transition-all shadow-lg shadow-rose-200 hover:-translate-y-0.5">Acessar Painel</button>
        </form>
        <button onClick={() => onLogin({ role: 'guest' })} className="w-full text-center mt-4 text-sm text-gray-400 hover:text-gray-600 transition-colors">Voltar para o Catálogo</button>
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
  const [settings, setSettings] = useState({ storeName: 'CosméticaPro', whatsapp: '(11) 98888-7777', zapiInstance: '', zapiToken: '', zapiClientToken: '' });
  const [editingSettings, setEditingSettings] = useState(false);
  const [tempSettings, setTempSettings] = useState({ storeName: '', whatsapp: '', zapiInstance: '', zapiToken: '', zapiClientToken: '' });
  const [formData, setFormData] = useState({ name: '', category: 'Maquiagem', price: '', quantity: '', imageUrl: '', description: '', rating: '' });

  useEffect(() => {
    const loadSettings = async () => {
      try {
        const docRef = doc(db, SETTINGS_PATH, 'store');
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) { setSettings(docSnap.data()); setTempSettings(docSnap.data()); }
      } catch (e) { console.warn('Erro ao carregar configurações:', e); }
    };
    loadSettings();
  }, []);

  useEffect(() => {
    if (!isLocalMode) {
      try {
        const salesRef = collection(db, SALES_PATH);
        const unsubscribe = onSnapshot(salesRef, (snapshot) => {
          const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
          setSalesData(data);
        }, (error) => { console.warn('Erro ao carregar vendas:', error); });
        return () => unsubscribe();
      } catch (e) { console.warn('Erro ao configurar vendas:', e); }
    }
  }, [isLocalMode]);

  const handleSaveProduct = async (e) => {
    e.preventDefault();
    const productData = {
      name: formData.name, category: formData.category, price: parseFloat(formData.price),
      quantity: parseInt(formData.quantity || 0, 10), imageUrl: formData.imageUrl || '',
      description: formData.description || '', rating: parseFloat(formData.rating) || 4.5,
      updatedAt: new Date().toISOString()
    };
    if (editingProduct) {
      const updated = { ...editingProduct, ...productData };
      setProducts(products.map(p => p.id === editingProduct.id ? updated : p));
      if (!isLocalMode) { try { await updateDoc(doc(db, PRODUCTS_PATH, editingProduct.id.toString()), productData); } catch (err) { console.warn("Erro Firebase:", err); } }
    } else {
      const newId = Date.now();
      const newProduct = { id: newId, ...productData, createdAt: new Date().toISOString() };
      setProducts([newProduct, ...products]);
      if (!isLocalMode) { try { await setDoc(doc(db, PRODUCTS_PATH, newId.toString()), newProduct); } catch (err) { console.warn("Erro Firebase:", err); } }
    }
    handleCloseModal();
  };

  const handleDeleteProduct = async (id) => {
    if (window.confirm('Tem certeza que deseja excluir este produto?')) {
      setProducts(products.filter(p => p.id !== id));
      if (!isLocalMode) { try { await deleteDoc(doc(db, PRODUCTS_PATH, id.toString())); } catch (err) { console.warn("Erro Firebase:", err); } }
    }
  };

  const handleEditClick = (product) => {
    setEditingProduct(product);
    setFormData({ name: product.name, category: product.category, price: product.price.toString(), quantity: product.quantity.toString(), imageUrl: product.imageUrl || '', description: product.description || '', rating: product.rating?.toString() || '4.5' });
    setIsAddModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsAddModalOpen(false); setEditingProduct(null);
    setFormData({ name: '', category: 'Maquiagem', price: '', quantity: '', imageUrl: '', description: '', rating: '' });
  };

  const handleAddSale = async (saleData) => {
    const product = products.find(p => p.id === Number(saleData.productId));
    if (!product) return;
    const updatedProducts = products.map(p => p.id === Number(saleData.productId) ? { ...p, quantity: p.quantity - saleData.quantity } : p);
    setProducts(updatedProducts);
    const sale = { productId: Number(saleData.productId), productName: product.name, category: product.category, quantity: saleData.quantity, price: product.price, date: saleData.date || new Date().toISOString(), createdAt: new Date().toISOString() };
    if (!isLocalMode) {
      try {
        const newId = Date.now();
        await setDoc(doc(db, SALES_PATH, newId.toString()), sale);
        await updateDoc(doc(db, PRODUCTS_PATH, saleData.productId), { quantity: product.quantity - saleData.quantity });
        setSalesData(prev => [...prev, sale]);
      } catch (err) { console.warn("Erro ao salvar venda:", err); }
    } else { setSalesData(prev => [...prev, sale]); }
  };

  const handleSaveSettings = async () => {
    try {
      const docRef = doc(db, SETTINGS_PATH, 'store');
      await setDoc(docRef, tempSettings);
      setSettings(tempSettings); setEditingSettings(false);
      alert('✅ Configurações salvas com sucesso!');
    } catch (e) { console.warn('Erro ao salvar configurações:', e); alert('❌ Erro ao salvar configurações. Verifique a conexão com o Firebase.'); }
  };

  const handleTabChange = (tab) => { setActiveTab(tab); setIsMobileMenuOpen(false); };

  const filteredProducts = products.filter(p => p.name.toLowerCase().includes(searchTerm.toLowerCase()) || p.category.toLowerCase().includes(searchTerm.toLowerCase()));
  const totalProducts = products.length;
  const totalValue = calculateTotalStockValue(products);
  const lowStock = products.filter(p => p.quantity < 5).length;
  const categories = [...new Set(products.map(p => p.category))];

  return (
    <div className="min-h-screen bg-slate-50 font-sans flex">
      <aside className={`fixed md:static inset-y-0 left-0 z-50 flex flex-col w-64 bg-gray-900 text-white shrink-0 transform transition-transform duration-300 ${isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}`}>
        <div className="p-6 border-b border-gray-800 flex justify-between items-center">
          <div className="flex items-center gap-2 font-bold text-xl text-white"><ShoppingBag size={28} className="text-rose-500" /><span>{settings.storeName || 'CosméticaPro'}</span></div>
          <button onClick={() => setIsMobileMenuOpen(false)} className="md:hidden text-gray-400 hover:text-white"><X size={24} /></button>
        </div>
        <nav className="p-4 flex-1 space-y-2 overflow-y-auto">
          <button onClick={() => handleTabChange('products')} className={`w-full flex items-center gap-3 px-3 py-3 rounded-xl transition-all ${activeTab === 'products' ? 'bg-rose-600 text-white font-medium shadow-lg shadow-rose-900/20' : 'text-gray-400 hover:bg-gray-800'}`}><Package size={20} /> Produtos</button>
          <button onClick={() => handleTabChange('analytics')} className={`w-full flex items-center gap-3 px-3 py-3 rounded-xl transition-all ${activeTab === 'analytics' ? 'bg-rose-600 text-white font-medium shadow-lg shadow-rose-900/20' : 'text-gray-400 hover:bg-gray-800'}`}><BarChart3 size={20} /> Análise de Dados</button>
          <button onClick={() => handleTabChange('settings')} className={`w-full flex items-center gap-3 px-3 py-3 rounded-xl transition-all ${activeTab === 'settings' ? 'bg-rose-600 text-white font-medium shadow-lg shadow-rose-900/20' : 'text-gray-400 hover:bg-gray-800'}`}><Settings size={20} /> Configurações</button>
        </nav>
        <div className="p-4 border-t border-gray-800">
          <button onClick={onLogout} className="w-full flex items-center gap-3 px-3 py-3 rounded-xl text-red-400 hover:bg-red-500/10 transition-colors font-medium"><LogOut size={20} /> Sair</button>
        </div>
      </aside>

      <main className="flex-1 flex flex-col h-screen overflow-hidden w-full">
        <header className="h-20 bg-white border-b border-gray-200 flex items-center justify-between px-4 lg:px-10 shrink-0 gap-3">
          <div className="flex items-center gap-3">
            <button onClick={() => setIsMobileMenuOpen(true)} className="md:hidden p-2 text-gray-500 hover:bg-gray-100 rounded-lg shrink-0"><Menu size={24} /></button>
            <div className="hidden md:block">
              <h1 className="text-xl font-bold text-gray-800">{activeTab === 'analytics' ? 'Análise de Dados' : activeTab === 'settings' ? 'Configurações' : 'Controle de Produtos'}</h1>
              <p className="text-xs text-gray-500 mt-0.5">{activeTab === 'analytics' ? 'Estoque e vendas' : 'Gerenciamento do catálogo'}</p>
            </div>
          </div>
          {activeTab === 'products' && (
            <button onClick={() => { setEditingProduct(null); setIsAddModalOpen(true); }} className="bg-rose-600 text-white px-5 py-2.5 rounded-xl font-bold flex items-center gap-2 hover:bg-rose-700 transition shadow-sm whitespace-nowrap"><Plus size={20} /> <span className="hidden sm:inline">Novo Produto</span></button>
          )}
        </header>

        <div className="flex-1 overflow-auto">
          {activeTab === 'products' && (
            <div className="p-4 lg:p-10">
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                <div className="bg-white p-6 rounded-2xl border border-gray-100"><p className="text-sm text-gray-500 font-medium">Total Produtos</p><p className="text-2xl font-bold text-gray-800 mt-1">{totalProducts}</p></div>
                <div className="bg-white p-6 rounded-2xl border border-gray-100"><p className="text-sm text-gray-500 font-medium">Valor Estoque</p><p className="text-2xl font-bold text-emerald-600 mt-1">{formatPrice(totalValue)}</p></div>
                <div className="bg-white p-6 rounded-2xl border border-gray-100"><p className="text-sm text-gray-500 font-medium">Estoque Baixo</p><p className="text-2xl font-bold text-amber-600 mt-1">{lowStock}</p></div>
                <div className="bg-white p-6 rounded-2xl border border-gray-100"><p className="text-sm text-gray-500 font-medium">Categorias</p><p className="text-2xl font-bold text-purple-600 mt-1">{categories.length}</p></div>
              </div>

              <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
                <div className="flex-1 md:w-64 relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                  <input type="text" placeholder="Buscar produtos..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)} className="w-full bg-white border border-gray-200 rounded-xl py-2.5 pl-10 pr-4 focus:outline-none focus:ring-2 focus:ring-rose-400 transition-colors text-sm" />
                </div>
              </div>

              <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden shadow-sm">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-gray-50 border-b border-gray-100 text-gray-500 text-xs font-bold uppercase tracking-wider">
                        <th className="p-4 pl-6">Produto</th><th className="p-4">Categoria</th><th className="p-4">Preço</th><th className="p-4">Estoque</th><th className="p-4 text-center">Ações</th>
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
                                  {p.imageUrl ? <img src={p.imageUrl} alt={p.name} className="w-full h-full object-cover" /> : <Package size={20} className="text-rose-300" />}
                                </div>
                                <div><p className="font-semibold text-gray-800">{p.name}</p><p className="text-xs text-gray-400 truncate max-w-[200px]">{p.description || 'Sem descrição'}</p></div>
                              </div>
                            </td>
                            <td className="p-4"><CategoryBadge category={p.category} /></td>
                            <td className="p-4 font-bold text-gray-800">{formatPrice(p.price)}</td>
                            <td className="p-4"><span className={`font-semibold ${p.quantity < 5 ? 'text-red-500' : p.quantity < 15 ? 'text-amber-500' : 'text-emerald-600'}`}>{p.quantity} un.</span></td>
                            <td className="p-4 text-center">
                              <div className="flex items-center justify-center gap-2">
                                <button onClick={() => handleEditClick(p)} className="p-2 text-blue-500 hover:bg-blue-50 rounded-lg transition-colors"><Edit size={16} /></button>
                                <button onClick={() => handleDeleteProduct(p.id)} className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors"><Trash2 size={16} /></button>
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

          {activeTab === 'analytics' && (<AnalyticsDashboard products={products} salesData={salesData} onAddSale={handleAddSale} />)}

          {activeTab === 'settings' && (
            <div className="p-4 lg:p-10">
              <div className="max-w-2xl bg-white rounded-2xl shadow-sm border border-gray-100 p-8">
                <div className="flex justify-between items-center mb-6">
                  <h2 className="text-lg font-bold text-gray-800 flex items-center gap-2"><Settings size={20} className="text-rose-600" />Configurações da Loja</h2>
                  {!editingSettings ? (
                    <button onClick={() => { setTempSettings(settings); setEditingSettings(true); }} className="text-rose-600 hover:bg-rose-50 px-4 py-2 rounded-xl font-medium flex items-center gap-2 transition-colors"><Edit size={18} />Editar</button>
                  ) : (
                    <div className="flex gap-2">
                      <button onClick={() => setEditingSettings(false)} className="px-4 py-2 bg-gray-100 text-gray-600 rounded-xl hover:bg-gray-200 transition-colors">Cancelar</button>
                      <button onClick={handleSaveSettings} className="px-4 py-2 bg-rose-600 text-white rounded-xl hover:bg-rose-700 transition-colors flex items-center gap-2"><Save size={18} />Salvar</button>
                    </div>
                  )}
                </div>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1.5">Nome da Loja</label>
                    {editingSettings ? (
                      <input type="text" value={tempSettings.storeName || ''} onChange={e => setTempSettings({...tempSettings, storeName: e.target.value})} className="w-full bg-gray-50 border border-gray-200 rounded-xl py-3 px-4 focus:outline-none focus:ring-2 focus:ring-rose-400" />
                    ) : (<div className="bg-gray-50 border border-gray-200 rounded-xl py-3 px-4 text-gray-700">{settings.storeName}</div>)}
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1.5">WhatsApp de Atendimento</label>
                    {editingSettings ? (
                      <input type="text" value={tempSettings.whatsapp || ''} onChange={e => setTempSettings({...tempSettings, whatsapp: e.target.value})} className="w-full bg-gray-50 border border-gray-200 rounded-xl py-3 px-4 focus:outline-none focus:ring-2 focus:ring-rose-400" placeholder="(11) 98888-7777" />
                    ) : (<div className="bg-gray-50 border border-gray-200 rounded-xl py-3 px-4 text-gray-700">{settings.whatsapp}</div>)}
                  </div>

                  <div className="pt-4 border-t border-gray-100">
                    <h3 className="text-sm font-bold text-gray-800 mb-3 flex items-center gap-2"><Zap size={16} className="text-amber-500" />Integração Z-API (opcional)</h3>
                    <p className="text-xs text-gray-500 mb-3">Preencha para envio automático de mensagens pelo servidor. Se vazio, o widget usa link wa.me.</p>

                    <label className="block text-sm font-semibold text-gray-700 mb-1.5">Instance ID</label>
                    {editingSettings ? (
                      <input type="text" value={tempSettings.zapiInstance || ''} onChange={e => setTempSettings({...tempSettings, zapiInstance: e.target.value})} className="w-full bg-gray-50 border border-gray-200 rounded-xl py-3 px-4 focus:outline-none focus:ring-2 focus:ring-rose-400" placeholder="Ex: 3Axxxxx" />
                    ) : (<div className="bg-gray-50 border border-gray-200 rounded-xl py-3 px-4 text-gray-700">{settings.zapiInstance || '—'}</div>)}

                    <label className="block text-sm font-semibold text-gray-700 mb-1.5 mt-3">Token</label>
                    {editingSettings ? (
                      <input type="text" value={tempSettings.zapiToken || ''} onChange={e => setTempSettings({...tempSettings, zapiToken: e.target.value})} className="w-full bg-gray-50 border border-gray-200 rounded-xl py-3 px-4 focus:outline-none focus:ring-2 focus:ring-rose-400" placeholder="Seu token Z-API" />
                    ) : (<div className="bg-gray-50 border border-gray-200 rounded-xl py-3 px-4 text-gray-700">{settings.zapiToken ? '•••••••' : '—'}</div>)}

                    <label className="block text-sm font-semibold text-gray-700 mb-1.5 mt-3">Client-Token (opcional)</label>
                    {editingSettings ? (
                      <input type="text" value={tempSettings.zapiClientToken || ''} onChange={e => setTempSettings({...tempSettings, zapiClientToken: e.target.value})} className="w-full bg-gray-50 border border-gray-200 rounded-xl py-3 px-4 focus:outline-none focus:ring-2 focus:ring-rose-400" placeholder="Client-Token de segurança" />
                    ) : (<div className="bg-gray-50 border border-gray-200 rounded-xl py-3 px-4 text-gray-700">{settings.zapiClientToken ? '•••••••' : '—'}</div>)}
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1.5">Modo de Operação</label>
                    <div className="bg-gray-50 border border-gray-200 rounded-xl p-4"><p className="text-sm text-gray-600">{isLocalMode ? '🔄 Modo Local (Fallback)' : '☁️ Conectado à Nuvem'}</p></div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </main>

      {isAddModalOpen && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-6 w-full max-w-md shadow-2xl max-h-[90vh] overflow-y-auto animate-in zoom-in-95">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-bold text-gray-800">{editingProduct ? 'Editar Produto' : 'Novo Produto'}</h2>
              <button onClick={handleCloseModal} className="p-2 hover:bg-gray-100 rounded-full transition-colors"><X size={20} /></button>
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
                    {CATEGORIES_LIST.map(cat => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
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
              <button type="submit" className="w-full bg-rose-600 text-white font-bold py-3.5 rounded-xl hover:bg-rose-700 transition shadow-md shadow-rose-200">{editingProduct ? 'Salvar Alterações' : 'Cadastrar Produto'}</button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

// --- COMPONENTE: PublicStore (com widget WhatsApp) ---
const PublicStore = ({ products, onAdminRequest, settings }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('TODOS');
  const categories = ['TODOS', ...CATEGORIES_LIST];

  const filteredProducts = products.filter(p => {
    const matchSearch = p.name.toLowerCase().includes(searchTerm.toLowerCase()) || p.category.toLowerCase().includes(searchTerm.toLowerCase());
    const matchCategory = categoryFilter === 'TODOS' || p.category === categoryFilter;
    return matchSearch && matchCategory;
  });

  const whatsappNumber = settings?.whatsapp || '(11) 98888-7777';

  return (
    <div className="min-h-screen bg-gradient-to-b from-rose-50/50 to-white font-sans flex flex-col">
      <header className="bg-white/80 backdrop-blur-md sticky top-0 z-30 border-b border-rose-100">
        <div className="max-w-6xl mx-auto px-4 py-4 flex justify-between items-center">
          <div className="flex items-center gap-2 text-rose-600">
            <ShoppingBag size={28} />
            <h1 className="text-2xl font-black tracking-tight">{settings?.storeName || 'Cosmética'}<span className="font-light">Pro</span></h1>
          </div>
          <div className="flex items-center gap-4">
            <div className="relative hidden md:block">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-rose-300" size={18} />
              <input type="text" placeholder="Buscar produtos..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)} className="pl-10 pr-4 py-2 rounded-full bg-rose-50 border-none focus:ring-2 focus:ring-rose-300 w-64 transition-all outline-none" />
            </div>
            <button onClick={onAdminRequest} className="text-gray-400 hover:text-gray-600 transition-colors p-2" aria-label="Acesso Administrativo"><Lock size={18} /></button>
          </div>
        </div>
      </header>

      <section className="bg-gradient-to-r from-rose-100 via-pink-50 to-rose-100 py-16 px-4 text-center">
        <h2 className="text-4xl font-bold text-gray-800 mb-4"><span className="bg-gradient-to-r from-rose-500 to-pink-500 bg-clip-text text-transparent">Realce sua beleza natural</span></h2>
        <p className="text-gray-600 max-w-2xl mx-auto text-lg">Descubra nossa curadoria exclusiva de maquiagens, perfumes e skincare com a melhor qualidade.</p>
        <p className="text-sm text-gray-400 mt-2">✨ Catálogo exclusivo - Consulte disponibilidade</p>
      </section>

      <div className="max-w-6xl mx-auto px-4 py-6 w-full">
        <div className="flex flex-wrap gap-2 justify-center md:justify-start">
          {categories.map(cat => (
            <button key={cat} onClick={() => setCategoryFilter(cat)} className={`px-4 py-2 rounded-full text-sm font-semibold transition-all ${categoryFilter === cat ? 'bg-rose-600 text-white shadow-md' : 'bg-white text-gray-600 hover:bg-rose-50 border border-gray-200'}`}>{cat}</button>
          ))}
        </div>
      </div>

      <main className="flex-1 max-w-6xl mx-auto px-4 pb-12 w-full">
        <div className="md:hidden mb-6">
          <input type="text" placeholder="Buscar produtos..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)} className="w-full bg-white border border-gray-200 rounded-xl px-4 py-3 focus:ring-2 focus:ring-rose-400 outline-none" />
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
              <ProductCard key={product.id} product={product} whatsappNumber={whatsappNumber} />
            ))}
          </div>
        )}
      </main>

      <footer className="bg-gray-900 text-gray-400 py-8 text-center mt-auto">
        <p className="mb-2">&copy; 2026 {settings?.storeName || 'CosméticaPro'}. Todos os direitos reservados.</p>
        <p className="text-sm text-gray-600">✨ Beleza que transforma</p>
      </footer>

      <WhatsAppWidget settings={settings} products={products} />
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
  const [publicSettings, setPublicSettings] = useState({ storeName: 'CosméticaPro', whatsapp: '(11) 98888-7777' });

  useEffect(() => {
    const initApp = async () => {
      try {
        await signInAnonymously(auth);
        const productsRef = collection(db, PRODUCTS_PATH);
        const unsubscribe = onSnapshot(productsRef, 
          (snapshot) => {
            if (snapshot.empty) {
              productsMock.forEach(async (p) => { try { await setDoc(doc(db, PRODUCTS_PATH, p.id.toString()), p); } catch (e) {} });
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
              setDbSetupMessage({ title: "⚠️ Configuração do Firebase necessária", desc: "As regras de segurança do Firebase precisam ser ajustadas. Acesse o console > Firestore > Regras e altere para: match /{document=**} { allow read, write: if true; }" });
              setIsLocalMode(true); setProducts(productsMock); setIsLoading(false);
            } else {
              console.error("Erro Firebase:", error);
              setIsLocalMode(true); setProducts(productsMock); setIsLoading(false);
            }
          }
        );
        return () => unsubscribe();
      } catch (error) {
        console.error("Erro de autenticação:", error);
        setIsLocalMode(true); setProducts(productsMock); setIsLoading(false);
      }
    };
    initApp();
  }, []);

  // Carregar configurações públicas (nome da loja + WhatsApp)
  useEffect(() => {
    const loadPublicSettings = async () => {
      try {
        const docRef = doc(db, SETTINGS_PATH, 'store');
        const snap = await getDoc(docRef);
        if (snap.exists()) setPublicSettings(snap.data());
      } catch (e) {
        console.warn('Erro ao carregar configurações públicas:', e);
      }
    };
    loadPublicSettings();
  }, [isLocalMode]);

  if (isLoading) {
    return (
      <div className="h-screen flex flex-col items-center justify-center bg-rose-50">
        <div className="w-16 h-16 border-4 border-rose-200 border-t-rose-600 rounded-full animate-spin" role="status" aria-label="Carregando"></div>
        <p className="mt-4 text-rose-600 font-medium animate-pulse">Carregando CosméticaPro...</p>
      </div>
    );
  }

  if (dbSetupMessage) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4 bg-rose-50">
        <div className="bg-white p-8 rounded-2xl shadow-xl max-w-md w-full border border-rose-100 text-center" role="alert">
          <div className="w-16 h-16 bg-amber-100 rounded-full flex items-center justify-center mx-auto mb-4"><Lock size={32} className="text-amber-600" /></div>
          <h2 className="text-xl font-bold text-gray-800 mb-2">{dbSetupMessage.title}</h2>
          <p className="text-gray-600 text-sm mb-6">{dbSetupMessage.desc}</p>
          <button onClick={() => setDbSetupMessage(null)} className="bg-rose-600 text-white font-semibold px-6 py-3 rounded-xl hover:bg-rose-700 transition">Entendi, vou configurar</button>
        </div>
      </div>
    );
  }

  return (
    <>
      <a href="#main-content" className="skip-link">Pular para o conteúdo principal</a>
      <div id="main-content">
        {user?.role === 'admin' ? (
          <AdminDashboard products={products} setProducts={setProducts} onLogout={() => setUser(null)} isLocalMode={isLocalMode} />
        ) : user?.role === 'login' ? (
          <LoginScreen onLogin={setUser} />
        ) : (
          <PublicStore products={products} onAdminRequest={() => setUser({ role: 'login' })} settings={publicSettings} />
        )}
      </div>
      <AccessibilityPanel />
    </>
  );
}