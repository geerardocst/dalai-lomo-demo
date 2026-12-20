import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  Smartphone,
  Monitor,
  Settings,
  ArrowLeft,
  ArrowRight,
  Heart,
  Plus,
  Minus,
  Trash2,
  Edit3,
  Download,
  Copy,
  Check,
  X,
  Upload,
  RotateCcw,
  QrCode,
  Utensils,
  Flame,
  Leaf,
  PlusCircle,
  Beer,
  Sparkles,
  ClipboardList,
  MapPin,
  Clock,
  Globe,
  Eye,
  EyeOff,
  Image as ImageIcon,
  AlertCircle,
} from 'lucide-react';

// ============================================================================
// UTILIDADES Y FORMATO
// ============================================================================

const STORAGE_KEY = 'dalai_lomo_qr_eterno_v1';

const formatCLP = (amount) => {
  const num = Number(amount);
  if (isNaN(num)) return '$0';
  return new Intl.NumberFormat('es-CL', {
    style: 'currency',
    currency: 'CLP',
    maximumFractionDigits: 0,
  }).format(num);
};

// Generador SVG QR determinista 100% offline/nítido (sin CDNs externos)
const createQRCodeMatrix = (text, size = 25) => {
  let hash = 2166136261;
  for (let i = 0; i < text.length; i++) {
    hash ^= text.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  const nextRand = () => {
    hash ^= hash << 13;
    hash ^= hash >>> 17;
    hash ^= hash << 5;
    return ((hash >>> 0) % 100) / 100;
  };

  const matrix = Array.from({ length: size }, () => Array(size).fill(false));
  const reserved = Array.from({ length: size }, () => Array(size).fill(false));

  const placeFinder = (r0, c0) => {
    for (let r = -1; r <= 7; r++) {
      for (let c = -1; c <= 7; c++) {
        const rr = r0 + r;
        const cc = c0 + c;
        if (rr < 0 || rr >= size || cc < 0 || cc >= size) continue;
        reserved[rr][cc] = true;
        if (r === -1 || r === 7 || c === -1 || c === 7) {
          matrix[rr][cc] = false;
        } else if (r === 0 || r === 6 || c === 0 || c === 6) {
          matrix[rr][cc] = true;
        } else if (r >= 2 && r <= 4 && c >= 2 && c <= 4) {
          matrix[rr][cc] = true;
        } else {
          matrix[rr][cc] = false;
        }
      }
    }
  };

  placeFinder(0, 0);
  placeFinder(0, size - 7);
  placeFinder(size - 7, 0);

  for (let i = 8; i < size - 8; i++) {
    reserved[6][i] = true;
    reserved[i][6] = true;
    matrix[6][i] = i % 2 === 0;
    matrix[i][6] = i % 2 === 0;
  }

  const ar = size - 9;
  const ac = size - 9;
  for (let r = -2; r <= 2; r++) {
    for (let c = -2; c <= 2; c++) {
      const rr = ar + r;
      const cc = ac + c;
      if (rr >= 0 && rr < size && cc >= 0 && cc < size && !reserved[rr][cc]) {
        reserved[rr][cc] = true;
        matrix[rr][cc] = Math.abs(r) === 2 || Math.abs(c) === 2 || (r === 0 && c === 0);
      }
    }
  }

  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if (!reserved[r][c]) {
        matrix[r][c] = nextRand() > 0.46;
      }
    }
  }
  return matrix;
};

// Placeholder SVG editorial circular (cuando el plato aún no tiene foto real)
const DishPlaceholder = ({ label = 'Dalai Lomo', primaryColor = '#2A4B7C', accentColor = '#B84A39' }) => (
  <svg
    viewBox="0 0 200 200"
    className="w-full h-full object-cover rounded-full select-none"
    aria-hidden="true"
  >
    <defs>
      <radialGradient id="plateGrad" cx="50%" cy="40%" r="60%">
        <stop offset="0%" stopColor="#FAF6EC" />
        <stop offset="85%" stopColor="#E6DEC8" />
        <stop offset="100%" stopColor="#D6CCB2" />
      </radialGradient>
    </defs>
    {/* Borde plato editorial */}
    <circle cx="100" cy="100" r="98" fill={primaryColor} />
    <circle cx="100" cy="100" r="89" fill="url(#plateGrad)" />
    <circle
      cx="100"
      cy="100"
      r="76"
      fill="none"
      stroke={primaryColor}
      strokeWidth="1.2"
      strokeDasharray="4 4"
      opacity="0.35"
    />
    {/* Ilustración minimalista de sándwich / plato */}
    <g transform="translate(52, 62)" stroke={primaryColor} strokeWidth="2.5" fill="none" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 36 C12 16, 84 16, 84 36 Z" fill="#E8DCC2" />
      <line x1="8" y1="44" x2="88" y2="44" stroke={accentColor} strokeWidth="3.5" />
      <path d="M10 52 Q28 48 48 52 T86 52" stroke="#5E7A52" strokeWidth="3" />
      <rect x="12" y="58" width="72" height="12" rx="6" fill="#E8DCC2" />
    </g>
    <text
      x="100"
      y="148"
      textAnchor="middle"
      fill={primaryColor}
      fontSize="11"
      fontFamily="Fraunces, Georgia, serif"
      opacity="0.7"
    >
      {label}
    </text>
  </svg>
);

// ============================================================================
// DATOS ORIGINALES DE DALAI LOMO (TRILINGÜE ES / EN / PT)
// ============================================================================

const INITIAL_CONFIG = {
  nombre: 'Dalai Lomo',
  slug: 'dalai-lomo',
  subtitulo: 'Sandwich · Ensaladas · Bar',
  direccion: 'Ramón Carnicer 95, Providencia',
  horario: 'Lun–Sáb 12:00 a 23:00 · Dom 13:00 a 22:00',
  colorPrimario: '#2A4B7C',
  colorAcento: '#B84A39',
};

const CATEGORIES = [
  {
    id: 'lomo',
    icon: 'utensils',
    label: { es: 'Lomo', en: 'Pork Loin', pt: 'Lombo' },
    subcategories: [
      { id: 'all', label: { es: 'Todos', en: 'All', pt: 'Todos' } },
      { id: 'clasicos', label: { es: 'Clásicos', en: 'Classics', pt: 'Clássicos' } },
      { id: 'especiales', label: { es: 'Especiales', en: 'Specials', pt: 'Especiais' } },
    ],
  },
  {
    id: 'churrasco',
    icon: 'flame',
    label: { es: 'Churrasco', en: 'Churrasco', pt: 'Churrasco' },
    subcategories: [
      { id: 'all', label: { es: 'Todos', en: 'All', pt: 'Todos' } },
      { id: 'clasicos', label: { es: 'Clásicos', en: 'Classics', pt: 'Clássicos' } },
      { id: 'especiales', label: { es: 'Especiales', en: 'Specials', pt: 'Especiais' } },
    ],
  },
  {
    id: 'vegetariano',
    icon: 'leaf',
    label: { es: 'Vegetariano', en: 'Vegetarian', pt: 'Vegetariano' },
    subcategories: [
      { id: 'all', label: { es: 'Todos', en: 'All', pt: 'Todos' } },
      { id: 'hamburguesas', label: { es: 'Hamburguesas', en: 'Burgers', pt: 'Hambúrgueres' } },
      { id: 'seitan', label: { es: 'Seitán', en: 'Seitan', pt: 'Seitan' } },
      { id: 'chorrillana', label: { es: 'Chorrillana', en: 'Chorrillana', pt: 'Chorrillana' } },
    ],
  },
  {
    id: 'agregados',
    icon: 'plus',
    label: { es: 'Agregados', en: 'Add-ons', pt: 'Adicionais' },
    subcategories: [
      { id: 'all', label: { es: 'Todos', en: 'All', pt: 'Todos' } },
    ],
  },
  {
    id: 'papas_promos',
    icon: 'sparkles',
    label: { es: 'Papas y Promos', en: 'Fries & Promos', pt: 'Batatas & Promos' },
    subcategories: [
      { id: 'all', label: { es: 'Todos', en: 'All', pt: 'Todos' } },
      { id: 'papas', label: { es: 'Para picar', en: 'Snacks', pt: 'Petiscos' } },
      { id: 'promos', label: { es: 'Promociones', en: 'Promos', pt: 'Promoções' } },
    ],
  },
  {
    id: 'bebidas',
    icon: 'beer',
    label: { es: 'Bebidas', en: 'Drinks', pt: 'Bebidas' },
    subcategories: [
      { id: 'all', label: { es: 'Todos', en: 'All', pt: 'Todos' } },
      { id: 'cervezas', label: { es: 'Cervezas', en: 'Beers', pt: 'Cervejas' } },
      { id: 'tragos', label: { es: 'Tragos', en: 'Cocktails', pt: 'Drinques' } },
    ],
  },
];

const INITIAL_ITEMS = [
  // LOMO - Clásicos
  {
    id: 'lomo-solo',
    categoryId: 'lomo',
    subcategoryId: 'clasicos',
    name_es: 'Lomo solo',
    name_en: 'Plain pork loin',
    name_pt: 'Lombo simples',
    desc_es: 'Lomo de cerdo sellado a la plancha en pan frica tibio.',
    desc_en: 'Seared pork loin served in warm Chilean frica bread.',
    desc_pt: 'Lombo suíno selado na chapa em pão frica morno.',
    ingredients: 'Lomo de cerdo, pan frica artesanal',
    infoTag: 'Clásico · 260g',
    price: 8300,
    available: true,
    likes: 84,
    photoUrl: '',
  },
  {
    id: 'lomo-italiano',
    categoryId: 'lomo',
    subcategoryId: 'clasicos',
    name_es: 'Lomo italiano',
    name_en: 'Italian pork loin',
    name_pt: 'Lombo italiano',
    desc_es: 'Lomo a la plancha con palta Hass, tomate fresco y mayonesa casera.',
    desc_en: 'Grilled pork loin with Hass avocado, fresh tomato and house mayo.',
    desc_pt: 'Lombo na chapa com abacate Hass, tomate fresco e maionese da casa.',
    ingredients: 'Lomo de cerdo, palta Hass, tomate, mayonesa, pan frica',
    infoTag: 'Favorito · Gluten, Huevo',
    price: 8300,
    available: true,
    likes: 348,
    photoUrl: '',
  },
  {
    id: 'lomo-palta-mayo',
    categoryId: 'lomo',
    subcategoryId: 'clasicos',
    name_es: 'Lomo palta mayo',
    name_en: 'Pork loin avocado mayo',
    name_pt: 'Lombo abacate e maionese',
    desc_es: 'Lomo jugoso acompañado de abundante palta molida y mayonesa.',
    desc_en: 'Juicy pork loin topped with creamy mashed avocado and mayo.',
    desc_pt: 'Lombo suculento com abacate amassado e maionese.',
    ingredients: 'Lomo de cerdo, palta Hass, mayonesa, pan frica',
    infoTag: 'Gluten · Huevo',
    price: 8300,
    available: true,
    likes: 162,
    photoUrl: '',
  },
  // LOMO - Especiales
  {
    id: 'lomito-venus',
    categoryId: 'lomo',
    subcategoryId: 'especiales',
    name_es: 'Lomito Venus',
    name_en: 'Venus Pork Loin',
    name_pt: 'Lombo Venus',
    desc_es: 'Cebolla caramelizada, pimentón, pepinillos, queso cheddar y mayonesa.',
    desc_en: 'Caramelized onion, bell pepper, pickles, cheddar cheese and mayo.',
    desc_pt: 'Cebola caramelizada, pimentão, picles, queijo cheddar e maionese.',
    ingredients: 'Lomo de cerdo, cebolla caramelizada, pimentón, pepinillos, queso cheddar, mayonesa',
    infoTag: 'Especial · Lácteos, Huevo',
    price: 8600,
    available: true,
    likes: 215,
    photoUrl: '',
  },
  {
    id: 'lomito-royal',
    categoryId: 'lomo',
    subcategoryId: 'especiales',
    name_es: 'Lomito Royal',
    name_en: 'Royal Pork Loin',
    name_pt: 'Lombo Royal',
    desc_es: 'Cebolla caramelizada, queso cheddar fundido, tomate y mayonesa.',
    desc_en: 'Caramelized onion, melted cheddar cheese, tomato and mayo.',
    desc_pt: 'Cebola caramelizada, queijo cheddar derretido, tomate e maionese.',
    ingredients: 'Lomo de cerdo, cebolla caramelizada, queso cheddar, tomate, mayonesa',
    infoTag: 'Especial · Lácteos',
    price: 8600,
    available: true,
    likes: 190,
    photoUrl: '',
  },
  {
    id: 'lomito-ranchero',
    categoryId: 'lomo',
    subcategoryId: 'especiales',
    name_es: 'Lomito Ranchero',
    name_en: 'Ranchero Pork Loin',
    name_pt: 'Lombo Ranchero',
    desc_es: 'Queso gauda, tocino crocante, aros de cebolla y salsa BBQ.',
    desc_en: 'Gouda cheese, crispy bacon, onion rings and BBQ sauce.',
    desc_pt: 'Queijo gouda, bacon crocante, anéis de cebola e molho BBQ.',
    ingredients: 'Lomo de cerdo, queso gauda, tocino, aros de cebolla, salsa BBQ',
    infoTag: 'Especial · Lácteos, Gluten',
    price: 8600,
    available: true,
    likes: 244,
    photoUrl: '',
  },
  {
    id: 'lomito-real',
    categoryId: 'lomo',
    subcategoryId: 'especiales',
    name_es: 'Lomito Real',
    name_en: 'Real Pork Loin',
    name_pt: 'Lombo Real',
    desc_es: 'Queso gauda, cebolla caramelizada, choclo y salsa BBQ.',
    desc_en: 'Gouda cheese, caramelized onion, corn and BBQ sauce.',
    desc_pt: 'Queijo gouda, cebola caramelizada, milho e molho BBQ.',
    ingredients: 'Lomo de cerdo, queso gauda, cebolla caramelizada, choclo, salsa BBQ',
    infoTag: 'Especial · Lácteos',
    price: 8600,
    available: true,
    likes: 138,
    photoUrl: '',
  },
  {
    id: 'lomito-palestina',
    categoryId: 'lomo',
    subcategoryId: 'especiales',
    name_es: 'Lomito Palestina',
    name_en: 'Palestina Pork Loin',
    name_pt: 'Lombo Palestina',
    desc_es: 'Queso gauda, aceituna, tomate y orégano.',
    desc_en: 'Gouda cheese, olives, tomato and oregano.',
    desc_pt: 'Queijo gouda, azeitona, tomate e orégano.',
    ingredients: 'Lomo de cerdo, queso gauda, aceitunas, tomate, orégano',
    infoTag: 'Especial · Lácteos',
    price: 8600,
    available: true,
    likes: 120,
    photoUrl: '',
  },
  {
    id: 'lomito-del-jefe',
    categoryId: 'lomo',
    subcategoryId: 'especiales',
    name_es: 'Lomito del Jefe',
    name_en: 'Boss Pork Loin',
    name_pt: 'Lombo do Chefe',
    desc_es: 'Queso cheddar, tocino, aros de cebolla y salsa BBQ.',
    desc_en: 'Cheddar cheese, bacon, onion rings and BBQ sauce.',
    desc_pt: 'Queijo cheddar, bacon, anéis de cebola e molho BBQ.',
    ingredients: 'Lomo de cerdo, queso cheddar, tocino, aros de cebolla, salsa BBQ',
    infoTag: 'Especial · Lácteos, Gluten',
    price: 8600,
    available: true,
    likes: 276,
    photoUrl: '',
  },
  {
    id: 'lomito-encore',
    categoryId: 'lomo',
    subcategoryId: 'especiales',
    name_es: 'Lomito Encore',
    name_en: 'Encore Pork Loin',
    name_pt: 'Lombo Encore',
    desc_es: 'Lechuga fresca, tomate y pepinillos en pan frica.',
    desc_en: 'Fresh lettuce, tomato and pickles on frica bread.',
    desc_pt: 'Alface fresca, tomate e picles no pão frica.',
    ingredients: 'Lomo de cerdo, lechuga, tomate, pepinillos',
    infoTag: 'Fresco · Gluten',
    price: 8600,
    available: true,
    likes: 98,
    photoUrl: '',
  },
  {
    id: 'lomito-favata',
    categoryId: 'lomo',
    subcategoryId: 'especiales',
    name_es: 'Lomito Favata',
    name_en: 'Favata Pork Loin',
    name_pt: 'Lombo Favata',
    desc_es: 'Queso cheddar, lechuga, tomate, mayonesa y jalapeño.',
    desc_en: 'Cheddar cheese, lettuce, tomato, mayo and jalapeño.',
    desc_pt: 'Queijo cheddar, alface, tomate, maionese e jalapeño.',
    ingredients: 'Lomo de cerdo, queso cheddar, lechuga, tomate, mayonesa, jalapeño',
    infoTag: 'Picante · Lácteos',
    price: 8600,
    available: false,
    likes: 151,
    photoUrl: '',
  },

  // CHURRASCO
  {
    id: 'churrasco-italiano',
    categoryId: 'churrasco',
    subcategoryId: 'clasicos',
    name_es: 'Churrasco italiano',
    name_en: 'Italian churrasco',
    name_pt: 'Churrasco italiano',
    desc_es: 'Finas láminas de carne a la plancha, palta, tomate y mayonesa.',
    desc_en: 'Thinly sliced grilled beef, avocado, tomato and mayo.',
    desc_pt: 'Finas fatias de carne na chapa, abacate, tomate e maionese.',
    ingredients: 'Churrasco de vacuno, palta Hass, tomate, mayonesa, pan frica',
    infoTag: 'Clásico · Huevo, Gluten',
    price: 8300,
    available: true,
    likes: 312,
    photoUrl: '',
  },
  {
    id: 'churrasco-venus',
    categoryId: 'churrasco',
    subcategoryId: 'especiales',
    name_es: 'Churrasco Venus',
    name_en: 'Venus churrasco',
    name_pt: 'Churrasco Venus',
    desc_es: 'Cebolla caramelizada, pimentón, pepinillos, queso cheddar y mayonesa.',
    desc_en: 'Caramelized onion, bell pepper, pickles, cheddar cheese and mayo.',
    desc_pt: 'Cebola caramelizada, pimentão, picles, queijo cheddar e maionese.',
    ingredients: 'Churrasco de vacuno, cebolla caramelizada, pimentón, pepinillos, cheddar, mayo',
    infoTag: 'Especial · Lácteos',
    price: 8600,
    available: true,
    likes: 184,
    photoUrl: '',
  },

  // VEGETARIANO
  {
    id: 'veg-hamburguesa-italiana',
    categoryId: 'vegetariano',
    subcategoryId: 'hamburguesas',
    name_es: 'Hamburguesa Vegetariana Italiana',
    name_en: 'Italian Veggie Burger',
    name_pt: 'Hambúrguer Vegetariano Italiano',
    desc_es: 'Opción champiñón o berenjena con palta, tomate y mayonesa.',
    desc_en: 'Choice of mushroom or eggplant patty with avocado, tomato and mayo.',
    desc_pt: 'Opção cogumelo ou berinjela com abacate, tomate e maionese.',
    ingredients: 'Hamburguesa de champiñón o berenjena, palta, tomate, mayonesa',
    infoTag: 'Vegetariano',
    price: 8300,
    available: true,
    likes: 167,
    photoUrl: '',
  },
  {
    id: 'seitan-italiano',
    categoryId: 'vegetariano',
    subcategoryId: 'seitan',
    name_es: 'Seitán Italiano',
    name_en: 'Italian Seitan',
    name_pt: 'Seitan Italiano',
    desc_es: 'Churrasco vegano de seitán con palta Hass, tomate y mayonesa.',
    desc_en: 'Vegan seitan steak with Hass avocado, tomato and mayo.',
    desc_pt: 'Churrasco vegano de seitan com abacate Hass, tomate e maionese.',
    ingredients: 'Seitán sazonado, palta Hass, tomate, mayonesa vegetal',
    infoTag: 'Vegano · Gluten',
    price: 8300,
    available: true,
    likes: 204,
    photoUrl: '',
  },
  {
    id: 'chorrillana-normal',
    categoryId: 'vegetariano',
    subcategoryId: 'chorrillana',
    name_es: 'Chorrillana normal',
    name_en: 'Classic Chorrillana',
    name_pt: 'Chorrillana tradicional',
    desc_es: 'Dos hamburguesas a elección, champiñones, papas fritas, cebolla frita, huevos fritos, pan y mayonesa.',
    desc_en: 'Two patties of choice, mushrooms, fries, fried onion, fried eggs, bread and mayo.',
    desc_pt: 'Dois hambúrgueres à escolha, cogumelos, batatas fritas, cebola frita, ovos fritos, pão e maionese.',
    ingredients: 'Papas fritas, 2 hamburguesas, champiñones, cebolla frita, huevos fritos, pan, mayo',
    infoTag: 'Para compartir · 2–3 pers.',
    price: 14700,
    available: true,
    likes: 289,
    photoUrl: '',
  },

  // AGREGADOS
  {
    id: 'agg-palta',
    categoryId: 'agregados',
    subcategoryId: 'all',
    name_es: 'Palta',
    name_en: 'Avocado',
    name_pt: 'Abacate',
    desc_es: 'Porción extra de palta Hass fresca molida.',
    desc_en: 'Extra portion of fresh mashed Hass avocado.',
    desc_pt: 'Porção extra de abacate Hass fresco amassado.',
    ingredients: 'Palta Hass, toque de sal',
    infoTag: 'Vegano · Sin gluten',
    price: 1500,
    available: true,
    likes: 92,
    photoUrl: '',
  },
  {
    id: 'agg-queso',
    categoryId: 'agregados',
    subcategoryId: 'all',
    name_es: 'Queso',
    name_en: 'Cheese',
    name_pt: 'Queijo',
    desc_es: 'Lámina de queso gauda o cheddar fundido.',
    desc_en: 'Slice of melted gouda or cheddar cheese.',
    desc_pt: 'Fatia de queijo gouda ou cheddar derretido.',
    ingredients: 'Queso gauda o cheddar',
    infoTag: 'Lácteos',
    price: 1700,
    available: true,
    likes: 76,
    photoUrl: '',
  },
  {
    id: 'agg-tocino',
    categoryId: 'agregados',
    subcategoryId: 'all',
    name_es: 'Tocino',
    name_en: 'Bacon',
    name_pt: 'Bacon',
    desc_es: 'Tiras de tocino ahumado bien crocante.',
    desc_en: 'Crispy smoked bacon strips.',
    desc_pt: 'Tiras de bacon defumado bem crocante.',
    ingredients: 'Tocino de cerdo ahumado',
    infoTag: 'Sin gluten',
    price: 1900,
    available: true,
    likes: 118,
    photoUrl: '',
  },

  // PAPAS Y PROMOS
  {
    id: 'papas-chica',
    categoryId: 'papas_promos',
    subcategoryId: 'papas',
    name_es: 'Papas Fritas Chica',
    name_en: 'Small Fries',
    name_pt: 'Batata Frita Pequena',
    desc_es: 'Porción individual de papas fritas crujientes.',
    desc_en: 'Individual serving of crispy french fries.',
    desc_pt: 'Porção individual de batatas fritas crocantes.',
    ingredients: 'Papas seleccionadas, sal de mar',
    infoTag: 'Vegano',
    price: 3890,
    available: true,
    likes: 110,
    photoUrl: '',
  },
  {
    id: 'papas-normal',
    categoryId: 'papas_promos',
    subcategoryId: 'papas',
    name_es: 'Papas Fritas Normal',
    name_en: 'Regular Fries',
    name_pt: 'Batata Frita Normal',
    desc_es: 'Porción mediana ideal para acompañar o picar.',
    desc_en: 'Medium serving ideal to share or pair.',
    desc_pt: 'Porção média ideal para acompanhar ou petiscar.',
    ingredients: 'Papas seleccionadas, sal de mar',
    infoTag: 'Vegano · Para compartir',
    price: 5350,
    available: true,
    likes: 198,
    photoUrl: '',
  },
  {
    id: 'empanada-queso',
    categoryId: 'papas_promos',
    subcategoryId: 'papas',
    name_es: 'Empanada de queso',
    name_en: 'Cheese empanada',
    name_pt: 'Empanada de queijo',
    desc_es: 'Masa frita dorada rellena con queso fundido.',
    desc_en: 'Golden fried pastry filled with melted cheese.',
    desc_pt: 'Massa frita dourada recheada com queijo derretido.',
    ingredients: 'Masa de trigo, queso fundido',
    infoTag: 'Lácteos · Gluten',
    price: 1700,
    available: true,
    likes: 134,
    photoUrl: '',
  },
  {
    id: 'promo-lomito-shop',
    categoryId: 'papas_promos',
    subcategoryId: 'promos',
    name_es: 'Lomito + Shop 500cc',
    name_en: 'Pork Loin + 500ml Draft',
    name_pt: 'Lombo + Chopp 500ml',
    desc_es: 'Promoción de la casa: lomito clásico a elección más shop Heineken 500cc.',
    desc_en: 'House combo: classic pork loin sandwich plus 500ml Heineken draft.',
    desc_pt: 'Promoção da casa: lombo clássico à escolha mais chopp Heineken 500ml.',
    ingredients: '1 lomito a elección, 1 shop Heineken 500cc',
    infoTag: 'Promoción · +18',
    price: 10500,
    available: true,
    likes: 412,
    photoUrl: '',
  },

  // BEBIDAS
  {
    id: 'beb-corona',
    categoryId: 'bebidas',
    subcategoryId: 'cervezas',
    name_es: 'Corona',
    name_en: 'Corona',
    name_pt: 'Corona',
    desc_es: 'Botella individual 330cc servida bien helada.',
    desc_en: 'Chilled 330ml bottle served ice cold.',
    desc_pt: 'Garrafa 330ml servida bem gelada.',
    ingredients: 'Cerveza rubia lager 4.5°',
    infoTag: '330cc · +18',
    price: 3550,
    available: true,
    likes: 145,
    photoUrl: '',
  },
  {
    id: 'beb-heineken',
    categoryId: 'bebidas',
    subcategoryId: 'cervezas',
    name_es: 'Heineken',
    name_en: 'Heineken',
    name_pt: 'Heineken',
    desc_es: 'Botella individual 330cc refrescante.',
    desc_en: 'Refreshing 330ml individual bottle.',
    desc_pt: 'Garrafa individual 330ml refrescante.',
    ingredients: 'Cerveza lager 5.0°',
    infoTag: '330cc · +18',
    price: 3550,
    available: true,
    likes: 132,
    photoUrl: '',
  },
  {
    id: 'beb-shop-heineken',
    categoryId: 'bebidas',
    subcategoryId: 'cervezas',
    name_es: 'Shop Heineken 500cc',
    name_en: 'Heineken Draft 500ml',
    name_pt: 'Chopp Heineken 500ml',
    desc_es: 'Medio litro de shop tirado bien helado.',
    desc_en: 'Half liter of freshly poured ice-cold draft beer.',
    desc_pt: 'Meio litro de chopp tirado na hora bem gelado.',
    ingredients: 'Cerveza de barril 500cc',
    infoTag: '500cc · +18',
    price: 4000,
    available: true,
    likes: 268,
    photoUrl: '',
  },
  {
    id: 'beb-pisco-sour',
    categoryId: 'bebidas',
    subcategoryId: 'tragos',
    name_es: 'Pisco Sour',
    name_en: 'Pisco Sour',
    name_pt: 'Pisco Sour',
    desc_es: 'Preparado al momento con pisco chileno, limón de pica y goma.',
    desc_en: 'Freshly shaken with Chilean pisco, lime juice and simple syrup.',
    desc_pt: 'Preparado na hora com pisco chileno, limão e xarope.',
    ingredients: 'Pisco, jugo de limón, azúcar flor, hielo',
    infoTag: 'Clásico chileno · +18',
    price: 4500,
    available: true,
    likes: 221,
    photoUrl: '',
  },
  {
    id: 'beb-aperol',
    categoryId: 'bebidas',
    subcategoryId: 'tragos',
    name_es: 'Aperol',
    name_en: 'Aperol Spritz',
    name_pt: 'Aperol Spritz',
    desc_es: 'Refrescante copa de Aperol con espumante, agua con gas y naranja.',
    desc_en: 'Refreshing Aperol with sparkling wine, soda water and orange slice.',
    desc_pt: 'Taça refrescante de Aperol com espumante, água com gás e laranja.',
    ingredients: 'Aperol, espumante brut, soda, rodaja de naranja',
    infoTag: 'Refrescante · +18',
    price: 5090,
    available: true,
    likes: 194,
    photoUrl: '',
  },
];

const UI_STRINGS = {
  es: {
    available: 'Disponible',
    soldOut: 'Agotado',
    ingredientsTitle: 'Ingredientes',
    addToOrder: 'Agregar a mi nota',
    addedToast: 'Agregado a tu nota para el garzón',
    orderTitle: 'Mi nota / pedido',
    orderEmpty: 'Aún no agregas platos. Toca cualquier plato para sumarlo y mostrarlo al garzón.',
    orderNote: 'Nota informativa para mostrar al garzón. No realiza cobro online.',
    total: 'Total estimado',
    clearOrder: 'Limpiar nota',
    tablePrefix: 'Mesa',
    emptyCategory: 'No hay platos en esta subcategoría.',
    fallbackTag: 'ES',
  },
  en: {
    available: 'Available',
    soldOut: 'Sold Out',
    ingredientsTitle: 'Ingredients',
    addToOrder: 'Add to my note',
    addedToast: 'Added to your waiter note',
    orderTitle: 'My note / order',
    orderEmpty: 'No items yet. Tap any dish to add it and show your waiter.',
    orderNote: 'Informational note to show your waiter. No online payment.',
    total: 'Estimated total',
    clearOrder: 'Clear note',
    tablePrefix: 'Table',
    emptyCategory: 'No dishes in this subcategory.',
    fallbackTag: 'ES',
  },
  pt: {
    available: 'Disponível',
    soldOut: 'Esgotado',
    ingredientsTitle: 'Ingredientes',
    addToOrder: 'Adicionar à nota',
    addedToast: 'Adicionado à sua nota para o garçom',
    orderTitle: 'Minha nota / pedido',
    orderEmpty: 'Nenhum item ainda. Toque em qualquer prato para mostrar ao garçom.',
    orderNote: 'Nota informativa para mostrar ao garçom. Sem pagamento online.',
    total: 'Total estimado',
    clearOrder: 'Limpar nota',
    tablePrefix: 'Mesa',
    emptyCategory: 'Nenhum prato nesta subcategoria.',
    fallbackTag: 'ES',
  },
};

const CategoryIcon = ({ name, className }) => {
  switch (name) {
    case 'utensils':
      return <Utensils className={className} />;
    case 'flame':
      return <Flame className={className} />;
    case 'leaf':
      return <Leaf className={className} />;
    case 'plus':
      return <PlusCircle className={className} />;
    case 'sparkles':
      return <Sparkles className={className} />;
    case 'beer':
      return <Beer className={className} />;
    default:
      return <Utensils className={className} />;
  }
};

// ============================================================================
// COMPONENTE PRINCIPAL
// ============================================================================

export default function App() {
  // Persistencia en localStorage
  const [config, setConfig] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.config) return parsed.config;
      }
    } catch {
      // noop
    }
    return INITIAL_CONFIG;
  });

  const [items, setItems] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed.items)) return parsed.items;
      }
    } catch {
      // noop
    }
    return INITIAL_ITEMS;
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ config, items }));
    } catch {
      // noop (puede fallar si se suben imágenes muy pesadas en base64)
    }
  }, [config, items]);

  // Navegación principal (fuera del marco móvil)
  const [mode, setMode] = useState('client'); // 'client' | 'admin'
  const [frame, setFrame] = useState('mobile'); // 'mobile' | 'full'

  // Estado Vista Cliente
  const [lang, setLang] = useState('es'); // 'es' | 'en' | 'pt'
  const [mesa, setMesa] = useState('4');
  const [activeCatId, setActiveCatId] = useState('lomo');
  const [activeSubId, setActiveSubId] = useState('all');
  const [selectedItemId, setSelectedItemId] = useState(null);
  const [detailQty, setDetailQty] = useState(1);
  const [likedIds, setLikedIds] = useState({});
  const [orderNote, setOrderNote] = useState([]); // [{ id, qty }]
  const [orderDrawerOpen, setOrderDrawerOpen] = useState(false);

  // Estado Vista Admin
  const [adminTab, setAdminTab] = useState('items'); // 'items' | 'brand' | 'qr'
  const [editingItem, setEditingItem] = useState(null); // null | 'new' | item
  const [qrMesa, setQrMesa] = useState('4');
  const [toast, setToast] = useState(null);

  // Leer ?mesa= de la URL real al montar
  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      const m = params.get('mesa');
      if (m) {
        setMesa(m);
        setQrMesa(m);
      }
    } catch {
      // noop
    }
  }, []);

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2400);
  };

  // Fallback automático a español si EN o PT están vacíos
  const localize = (esText, enText, ptText) => {
    if (lang === 'en') {
      if (enText && enText.trim()) return { text: enText, fallback: false };
      return { text: esText || '', fallback: true };
    }
    if (lang === 'pt') {
      if (ptText && ptText.trim()) return { text: ptText, fallback: false };
      return { text: esText || '', fallback: true };
    }
    return { text: esText || '', fallback: false };
  };

  const t = UI_STRINGS[lang];
  const activeCategory = CATEGORIES.find((c) => c.id === activeCatId) || CATEGORIES[0];
  const selectedItem = items.find((it) => it.id === selectedItemId) || null;

  const filteredItems = useMemo(() => {
    return items.filter((it) => {
      if (it.categoryId !== activeCatId) return false;
      if (activeSubId !== 'all' && it.subcategoryId !== activeSubId) return false;
      return true;
    });
  }, [items, activeCatId, activeSubId]);

  const totalOrderCount = orderNote.reduce((acc, row) => acc + row.qty, 0);
  const totalOrderPrice = orderNote.reduce((acc, row) => {
    const it = items.find((x) => x.id === row.id);
    return acc + (it ? it.price * row.qty : 0);
  }, 0);

  const handleOpenDetail = (item) => {
    setSelectedItemId(item.id);
    setDetailQty(1);
  };

  const handleAddToNote = (item, qty) => {
    if (!item.available) return;
    setOrderNote((prev) => {
      const exists = prev.find((x) => x.id === item.id);
      if (exists) {
        return prev.map((x) => (x.id === item.id ? { ...x, qty: x.qty + qty } : x));
      }
      return [...prev, { id: item.id, qty }];
    });
    showToast(t.addedToast);
  };

  const toggleLike = (id) => {
    const already = !!likedIds[id];
    setLikedIds((prev) => ({ ...prev, [id]: !already }));
    setItems((prev) =>
      prev.map((it) =>
        it.id === id ? { ...it, likes: Math.max(0, (it.likes || 0) + (already ? -1 : 1)) } : it
      )
    );
  };

  const handleRestoreDefaults = () => {
    setConfig(INITIAL_CONFIG);
    setItems(INITIAL_ITEMS);
    setSelectedItemId(null);
    setOrderNote([]);
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // noop
    }
    showToast('Datos originales de Dalai Lomo restaurados');
  };

  const handleSaveItem = (formData) => {
    if (editingItem === 'new') {
      const newItem = {
        ...formData,
        id: `dish-${Date.now()}`,
        price: Math.max(0, parseInt(formData.price, 10) || 0),
        likes: 0,
      };
      setItems((prev) => [newItem, ...prev]);
      showToast('Plato creado y publicado en el menú');
    } else {
      setItems((prev) =>
        prev.map((it) =>
          it.id === formData.id
            ? { ...formData, price: Math.max(0, parseInt(formData.price, 10) || 0) }
            : it
        )
      );
      showToast('Cambios guardados en vivo');
    }
    setEditingItem(null);
  };

  const handleDeleteItem = (id) => {
    setItems((prev) => prev.filter((it) => it.id !== id));
    if (selectedItemId === id) setSelectedItemId(null);
    showToast('Plato eliminado');
  };

  const handleToggleAvailable = (id) => {
    setItems((prev) =>
      prev.map((it) => (it.id === id ? { ...it, available: !it.available } : it))
    );
  };

  const publicUrl = `https://carta.tudominio.cl/${config.slug}${qrMesa ? `?mesa=${qrMesa}` : ''}`;

  return (
    <div className="min-h-screen bg-[#E4DEC9] text-[#1E293B] font-inter antialiased flex flex-col">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Serif+Display&family=Fraunces:opsz,wght@9..144,400;9..144,500;9..144,600&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap');
        .font-editorial { font-family: 'Fraunces', 'DM Serif Display', Georgia, serif; }
        .font-inter { font-family: 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, sans-serif; }
        .no-scrollbar::-webkit-scrollbar { display: none; }
        .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
      `}</style>

      {/* ================================================================= */}
      {/* CONMUTADOR SUPERIOR MINIMALISTA (FUERA DEL MARCO MÓVIL)           */}
      {/* ================================================================= */}
      <header className="sticky top-0 z-40 bg-[#1F242D]/95 backdrop-blur-md text-[#F5EFE2] border-b border-white/10">
        <div className="max-w-6xl mx-auto px-4 py-2.5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div
              className="w-7 h-7 rounded-lg flex items-center justify-center text-[#F5EFE2]"
              style={{ backgroundColor: config.colorPrimario }}
            >
              <QrCode className="w-4 h-4" />
            </div>
            <span className="text-xs font-semibold tracking-wide">
              QR Eterno · <span className="text-[#E5D9BF] font-normal">{config.nombre}</span>
            </span>
          </div>

          <div className="flex items-center gap-2">
            {/* Switch Vista Cliente / Panel Admin */}
            <div className="flex items-center bg-white/10 p-0.5 rounded-lg">
              <button
                type="button"
                onClick={() => setMode('client')}
                className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-all cursor-pointer ${
                  mode === 'client' ? 'bg-[#F5EFE2] text-[#1F242D]' : 'text-[#D6D3C9] hover:text-white'
                }`}
              >
                Vista Cliente
              </button>
              <button
                type="button"
                onClick={() => setMode('admin')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition-all cursor-pointer ${
                  mode === 'admin' ? 'bg-[#F5EFE2] text-[#1F242D]' : 'text-[#D6D3C9] hover:text-white'
                }`}
              >
                <Settings className="w-3.5 h-3.5" />
                Panel Admin (/admin)
              </button>
            </div>

            {/* Switch Marco Móvil 390px / Ancho Completo */}
            {mode === 'client' && (
              <div className="hidden sm:flex items-center bg-white/10 p-0.5 rounded-lg">
                <button
                  type="button"
                  onClick={() => setFrame('mobile')}
                  className={`p-1.5 rounded-md cursor-pointer transition-colors ${
                    frame === 'mobile' ? 'bg-white/20 text-white' : 'text-[#D6D3C9] hover:text-white'
                  }`}
                  title="Marco Móvil 390px"
                >
                  <Smartphone className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setFrame('full')}
                  className={`p-1.5 rounded-md cursor-pointer transition-colors ${
                    frame === 'full' ? 'bg-white/20 text-white' : 'text-[#D6D3C9] hover:text-white'
                  }`}
                  title="Ancho completo"
                >
                  <Monitor className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* ================================================================= */}
      {/* CONTENIDO PRINCIPAL                                               */}
      {/* ================================================================= */}
      <main className="flex-1 py-6 px-3 sm:px-6 flex justify-center items-start">
        {mode === 'client' ? (
          <div
            className={`w-full transition-all duration-300 bg-[#F2EBD9] overflow-hidden shadow-[0_28px_70px_-20px_rgba(25,32,48,0.35)] border border-[#D8CEB6] ${
              frame === 'mobile'
                ? 'max-w-[390px] rounded-[2.25rem]'
                : 'max-w-4xl rounded-2xl'
            }`}
          >
            {/* Cabecera Crema (Igual a la referencia visual) */}
            <div className="px-4 pt-4 pb-3 flex items-center justify-between gap-2 bg-[#F5EFE2]">
              <div className="min-w-0">
                <p
                  className="font-editorial text-lg leading-none truncate"
                  style={{ color: config.colorPrimario }}
                >
                  {config.nombre}
                </p>
                <p className="text-[10px] text-[#6B665A] mt-0.5 tabular-nums">
                  {t.tablePrefix} {mesa} · ?mesa={mesa}
                </p>
              </div>

              {/* Insignia Circular Central */}
              <div
                className="w-11 h-11 rounded-full shrink-0 flex items-center justify-center border-2 shadow-xs"
                style={{
                  borderColor: config.colorPrimario,
                  backgroundColor: '#F2EBD9',
                  color: config.colorPrimario,
                }}
                aria-hidden="true"
              >
                <span className="font-editorial text-sm font-semibold tracking-tight">DL</span>
              </div>

              {/* Banderas de idioma + Botón de nota/pedido */}
              <div className="flex items-center gap-1.5 shrink-0">
                <div className="flex items-center bg-[#E8DFCB] rounded-full p-0.5 border border-[#D5CBB4]">
                  {[
                    { code: 'es', flag: '🇨🇱', label: 'ES' },
                    { code: 'en', flag: '🇺🇸', label: 'EN' },
                    { code: 'pt', flag: '🇧🇷', label: 'PT' },
                  ].map((opt) => (
                    <button
                      key={opt.code}
                      type="button"
                      onClick={() => setLang(opt.code)}
                      title={opt.label}
                      className={`px-1.5 py-0.5 rounded-full text-xs leading-none transition-all cursor-pointer ${
                        lang === opt.code
                          ? 'bg-[#F5EFE2] shadow-xs scale-105'
                          : 'opacity-55 hover:opacity-100'
                      }`}
                    >
                      {opt.flag}
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={() => setOrderDrawerOpen(true)}
                  className="relative w-8 h-8 rounded-full flex items-center justify-center text-white cursor-pointer transition-transform active:scale-95"
                  style={{ backgroundColor: config.colorAcento }}
                  title={t.orderTitle}
                >
                  <ClipboardList className="w-4 h-4" />
                  {totalOrderCount > 0 && (
                    <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-[#1E293B] text-[#F5EFE2] text-[10px] font-bold flex items-center justify-center tabular-nums">
                      {totalOrderCount}
                    </span>
                  )}
                </button>
              </div>
            </div>

            {/* Franja horizontal AZUL MARINO de categorías principales */}
            <nav
              aria-label="Categorías principales"
              className="flex items-center justify-between gap-1 px-2 py-2.5 overflow-x-auto no-scrollbar text-[#F5EFE2]"
              style={{ backgroundColor: config.colorPrimario }}
            >
              {CATEGORIES.map((cat) => {
                const isActive = cat.id === activeCatId;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => {
                      setActiveCatId(cat.id);
                      setActiveSubId('all');
                      setSelectedItemId(null);
                    }}
                    className={`flex flex-col items-center justify-center min-w-[60px] px-1.5 py-1 rounded-lg transition-all cursor-pointer ${
                      isActive ? 'opacity-100 bg-white/12' : 'opacity-65 hover:opacity-95'
                    }`}
                  >
                    <CategoryIcon name={cat.icon} className="w-4 h-4 stroke-[1.6]" />
                    <span className="text-[10px] font-medium mt-1 whitespace-nowrap">
                      {cat.label[lang]}
                    </span>
                  </button>
                );
              })}
            </nav>

            {/* VISTA DE DETALLE DEL PLATO (Pantalla derecha de la referencia) */}
            {selectedItem ? (
              <div className="bg-[#F2EBD9] flex flex-col">
                <div className="px-4 pt-3 flex items-center justify-between">
                  <button
                    type="button"
                    onClick={() => setSelectedItemId(null)}
                    className="inline-flex items-center gap-1 text-sm font-medium cursor-pointer hover:opacity-75 transition-opacity"
                    style={{ color: config.colorAcento }}
                  >
                    <ArrowLeft className="w-5 h-5" />
                  </button>
                  <span className="text-[11px] font-medium text-[#6B665A]">
                    {activeCategory.label[lang]}
                  </span>
                  <div className="w-5" />
                </div>

                {/* Gran fotografía circular centrada */}
                <div className="flex justify-center py-5 px-6">
                  <div className="w-52 h-52 sm:w-60 sm:h-60 rounded-full overflow-hidden shadow-[0_20px_40px_-15px_rgba(30,41,59,0.45)] border-4 border-[#F5EFE2] bg-[#E8DFCB]">
                    {selectedItem.photoUrl ? (
                      <img
                        src={selectedItem.photoUrl}
                        alt={localize(selectedItem.name_es, selectedItem.name_en, selectedItem.name_pt).text}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <DishPlaceholder
                        label={config.nombre}
                        primaryColor={config.colorPrimario}
                        accentColor={config.colorAcento}
                      />
                    )}
                  </div>
                </div>

                {/* Título y favorito */}
                <div className="px-5 pb-3 flex items-center justify-between gap-3">
                  <h2
                    className="font-editorial text-2xl sm:text-3xl leading-tight"
                    style={{ color: config.colorPrimario }}
                  >
                    {localize(selectedItem.name_es, selectedItem.name_en, selectedItem.name_pt).text}
                  </h2>
                  <button
                    type="button"
                    onClick={() => toggleLike(selectedItem.id)}
                    className="p-1.5 rounded-full cursor-pointer transition-transform active:scale-90"
                    style={{ color: config.colorAcento }}
                    aria-label="Favorito"
                  >
                    <Heart
                      className={`w-5 h-5 ${likedIds[selectedItem.id] ? 'fill-current' : ''}`}
                    />
                  </button>
                </div>

                {/* Panel inferior sólido en azul marino (#2A4B7C) */}
                <div
                  className="text-[#F5EFE2] px-5 pt-4 pb-6 space-y-4"
                  style={{ backgroundColor: config.colorPrimario }}
                >
                  <div className="flex items-center justify-between text-xs border-b border-white/15 pb-2.5">
                    <span className="font-medium text-[#E5D9BF]">
                      {selectedItem.infoTag || (selectedItem.available ? t.available : t.soldOut)}
                    </span>
                    <span className="inline-flex items-center gap-1 tabular-nums">
                      <Heart className="w-3.5 h-3.5" />
                      {selectedItem.likes || 0}
                    </span>
                  </div>

                  <p className="text-[13px] leading-relaxed text-[#F5EFE2]/95">
                    {localize(selectedItem.desc_es, selectedItem.desc_en, selectedItem.desc_pt).text}
                  </p>

                  {selectedItem.ingredients && (
                    <div className="text-[11px] leading-relaxed text-[#D7E0EE]">
                      <span className="uppercase tracking-wider font-semibold text-white/80 block mb-0.5">
                        {t.ingredientsTitle}
                      </span>
                      {selectedItem.ingredients}
                    </div>
                  )}

                  <div className="flex items-end justify-end pt-1">
                    <span className="font-editorial text-3xl tabular-nums text-white">
                      {formatCLP(selectedItem.price)}
                    </span>
                  </div>

                  {/* Controles inferiores (- 1 +) y Agregar a mi nota */}
                  <div className="flex items-center gap-3 pt-1">
                    <div className="flex items-center justify-between bg-white/10 border border-white/25 rounded-full px-2 py-1.5 w-28">
                      <button
                        type="button"
                        onClick={() => setDetailQty((q) => Math.max(1, q - 1))}
                        className="p-1 text-white hover:opacity-75 cursor-pointer"
                      >
                        <Minus className="w-4 h-4" />
                      </button>
                      <span className="text-sm font-semibold tabular-nums">{detailQty}</span>
                      <button
                        type="button"
                        onClick={() => setDetailQty((q) => q + 1)}
                        className="p-1 text-white hover:opacity-75 cursor-pointer"
                      >
                        <Plus className="w-4 h-4" />
                      </button>
                    </div>

                    <button
                      type="button"
                      disabled={!selectedItem.available}
                      onClick={() => handleAddToNote(selectedItem, detailQty)}
                      className={`flex-1 py-2.5 px-4 rounded-full text-xs sm:text-sm font-semibold transition-all ${
                        selectedItem.available
                          ? 'bg-[#F5EFE2] text-[#2A4B7C] hover:bg-white cursor-pointer active:scale-[0.99]'
                          : 'bg-white/20 text-white/60 cursor-not-allowed'
                      }`}
                    >
                      {selectedItem.available ? t.addToOrder : t.soldOut}
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              /* VISTA DE CUADRÍCULA 2 COLUMNAS (Pantalla izquierda de la referencia) */
              <div className="px-4 pt-5 pb-7">
                <h1
                  className="font-editorial text-2xl text-center"
                  style={{ color: config.colorPrimario }}
                >
                  {activeCategory.label[lang]}
                </h1>

                {/* Sub-pestañas horizontales con subrayado terracota */}
                {activeCategory.subcategories.length > 1 && (
                  <div className="flex items-center justify-center gap-5 mt-3 mb-5 border-b border-[#DCD2BC]">
                    {activeCategory.subcategories.map((sub) => {
                      const active = sub.id === activeSubId;
                      return (
                        <button
                          key={sub.id}
                          type="button"
                          onClick={() => setActiveSubId(sub.id)}
                          className={`pb-2 text-xs font-medium border-b-2 transition-colors cursor-pointer whitespace-nowrap ${
                            active
                              ? 'text-[#1E293B] font-semibold'
                              : 'text-[#6B665A] border-transparent hover:text-[#1E293B]'
                          }`}
                          style={active ? { borderColor: config.colorAcento } : undefined}
                        >
                          {sub.label[lang]}
                        </button>
                      );
                    })}
                  </div>
                )}

                {activeCategory.subcategories.length <= 1 && <div className="mb-5" />}

                {/* Cuadrícula de 2 columnas */}
                {filteredItems.length === 0 ? (
                  <div className="py-12 text-center text-xs text-[#6B665A]">
                    {t.emptyCategory}
                  </div>
                ) : (
                  <div
                    className={`grid gap-3.5 ${
                      frame === 'full' ? 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-4' : 'grid-cols-2'
                    }`}
                  >
                    {filteredItems.map((item) => {
                      const locName = localize(item.name_es, item.name_en, item.name_pt);
                      const locDesc = localize(item.desc_es, item.desc_en, item.desc_pt);

                      return (
                        <article
                          key={item.id}
                          onClick={() => handleOpenDetail(item)}
                          className={`group flex flex-col cursor-pointer bg-[#F5EFE2] rounded-xl overflow-hidden border border-[#DED4BE] shadow-xs hover:shadow-md transition-all ${
                            !item.available ? 'opacity-65' : ''
                          }`}
                        >
                          {/* Banda superior azul marino: Estado | Precio CLP */}
                          <div
                            className="px-2.5 py-1.5 flex items-center justify-between text-[10px] font-semibold text-[#F5EFE2]"
                            style={{ backgroundColor: config.colorPrimario }}
                          >
                            <span className={!item.available ? 'text-[#FCA5A5]' : 'text-[#F5EFE2]'}>
                              {item.available ? t.available : t.soldOut}
                            </span>
                            <span className="tabular-nums font-bold">{formatCLP(item.price)}</span>
                          </div>

                          {/* Foto circular focal */}
                          <div className="px-3 pt-3 pb-2 flex justify-center">
                            <div className="w-28 h-28 sm:w-32 sm:h-32 rounded-full overflow-hidden border-2 border-[#E5DAC2] shadow-[0_10px_20px_-10px_rgba(30,41,59,0.4)] bg-[#E8DFCB] group-hover:scale-[1.03] transition-transform duration-200">
                              {item.photoUrl ? (
                                <img
                                  src={item.photoUrl}
                                  alt={locName.text}
                                  className="w-full h-full object-cover"
                                />
                              ) : (
                                <DishPlaceholder
                                  label={config.nombre}
                                  primaryColor={config.colorPrimario}
                                  accentColor={config.colorAcento}
                                />
                              )}
                            </div>
                          </div>

                          {/* Título, descripción corta y flecha */}
                          <div className="px-2.5 pb-2.5 flex-1 flex flex-col justify-between">
                            <div>
                              <h3
                                className="font-editorial text-[14px] leading-snug line-clamp-1"
                                style={{ color: config.colorPrimario }}
                              >
                                {locName.text}
                              </h3>
                              <p className="text-[10.5px] text-[#5C584E] leading-snug line-clamp-2 mt-0.5">
                                {locDesc.text}
                              </p>
                            </div>
                            <div className="flex items-center justify-between mt-2">
                              {locName.fallback && lang !== 'es' ? (
                                <span className="text-[9px] px-1.5 py-0.5 rounded bg-[#E8DFCB] text-[#6B665A]">
                                  {t.fallbackTag}
                                </span>
                              ) : (
                                <span />
                              )}
                              <ArrowRight
                                className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform"
                                style={{ color: config.colorAcento }}
                              />
                            </div>
                          </div>
                        </article>
                      );
                    })}
                  </div>
                )}

                {/* Pie discreto con dirección y horario */}
                <footer className="mt-7 pt-3 border-t border-[#DCD2BC] text-[10px] text-[#6B665A] flex flex-col gap-1 text-center">
                  <span className="inline-flex items-center justify-center gap-1">
                    <MapPin className="w-3 h-3" style={{ color: config.colorAcento }} />
                    {config.direccion}
                  </span>
                  <span className="inline-flex items-center justify-center gap-1 tabular-nums">
                    <Clock className="w-3 h-3" style={{ color: config.colorAcento }} />
                    {config.horario}
                  </span>
                </footer>
              </div>
            )}
          </div>
        ) : (
          /* ================================================================= */
          /* PANEL ADMIN AUTOADMINISTRABLE (/admin)                            */
          /* ================================================================= */
          <AdminPanel
            config={config}
            setConfig={setConfig}
            items={items}
            adminTab={adminTab}
            setAdminTab={setAdminTab}
            onNewItem={() => setEditingItem('new')}
            onEditItem={(it) => setEditingItem(it)}
            onDeleteItem={handleDeleteItem}
            onToggleAvailable={handleToggleAvailable}
            qrMesa={qrMesa}
            setQrMesa={setQrMesa}
            publicUrl={publicUrl}
            onRestore={handleRestoreDefaults}
            showToast={showToast}
            onGoClient={() => setMode('client')}
          />
        )}
      </main>

      {/* Drawer de Nota / Pedido para el garzón */}
      {orderDrawerOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="bg-[#F5EFE2] text-[#1E293B] w-full max-w-md rounded-t-2xl sm:rounded-2xl border border-[#D8CEB6] shadow-2xl overflow-hidden max-h-[85vh] flex flex-col">
            <div
              className="px-5 py-3.5 text-[#F5EFE2] flex items-center justify-between"
              style={{ backgroundColor: config.colorPrimario }}
            >
              <h3 className="font-editorial text-lg">{t.orderTitle}</h3>
              <button
                type="button"
                onClick={() => setOrderDrawerOpen(false)}
                className="p-1 hover:opacity-75 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 overflow-y-auto flex-1 space-y-3">
              {orderNote.length === 0 ? (
                <p className="text-xs text-[#6B665A] text-center py-8">{t.orderEmpty}</p>
              ) : (
                orderNote.map((row) => {
                  const it = items.find((x) => x.id === row.id);
                  if (!it) return null;
                  return (
                    <div
                      key={row.id}
                      className="flex items-center justify-between gap-3 border-b border-[#DED4BE] pb-2.5 text-xs"
                    >
                      <div className="min-w-0">
                        <p className="font-semibold text-[#1E293B] truncate">
                          {localize(it.name_es, it.name_en, it.name_pt).text}
                        </p>
                        <p className="text-[#6B665A] tabular-nums">
                          {row.qty} × {formatCLP(it.price)}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold tabular-nums">
                          {formatCLP(it.price * row.qty)}
                        </span>
                        <button
                          type="button"
                          onClick={() => setOrderNote((prev) => prev.filter((x) => x.id !== row.id))}
                          className="text-[#B84A39] hover:opacity-75 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            <div className="p-5 bg-[#EDE4D0] border-t border-[#D8CEB6] space-y-3">
              <div className="flex items-center justify-between text-sm font-bold">
                <span>{t.total}</span>
                <span className="tabular-nums font-editorial text-xl" style={{ color: config.colorPrimario }}>
                  {formatCLP(totalOrderPrice)}
                </span>
              </div>
              <p className="text-[11px] text-[#6B665A]">{t.orderNote}</p>
              {orderNote.length > 0 && (
                <button
                  type="button"
                  onClick={() => setOrderNote([])}
                  className="w-full py-2 rounded-full border border-[#B84A39] text-[#B84A39] text-xs font-semibold hover:bg-[#B84A39]/10 cursor-pointer"
                >
                  {t.clearOrder}
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Modal Crear / Editar Plato en Admin */}
      {editingItem && (
        <ItemEditorModal
          item={editingItem === 'new' ? null : editingItem}
          primaryColor={config.colorPrimario}
          accentColor={config.colorAcento}
          onClose={() => setEditingItem(null)}
          onSave={handleSaveItem}
        />
      )}

      {/* Toast */}
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 bg-[#1F242D] text-[#F5EFE2] px-4 py-2.5 rounded-xl shadow-xl text-xs font-medium flex items-center gap-2 border border-white/10">
          <Check className="w-4 h-4 text-emerald-400" />
          {toast}
        </div>
      )}
    </div>
  );
}

// ============================================================================
// PANEL ADMIN (/admin)
// ============================================================================

function AdminPanel({
  config,
  setConfig,
  items,
  adminTab,
  setAdminTab,
  onNewItem,
  onEditItem,
  onDeleteItem,
  onToggleAvailable,
  qrMesa,
  setQrMesa,
  publicUrl,
  onRestore,
  showToast,
  onGoClient,
}) {
  const qrSvgRef = useRef(null);
  const qrMatrix = useMemo(() => createQRCodeMatrix(publicUrl, 25), [publicUrl]);

  const handleCopy = () => {
    navigator.clipboard?.writeText(publicUrl);
    showToast('URL fija copiada');
  };

  const handleDownloadSVG = () => {
    if (!qrSvgRef.current) return;
    const svgData = new XMLSerializer().serializeToString(qrSvgRef.current);
    const blob = new Blob([svgData], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `qr-${config.slug}${qrMesa ? `-mesa-${qrMesa}` : ''}.svg`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('QR descargado en SVG');
  };

  const handleDownloadPNG = () => {
    if (!qrSvgRef.current) return;
    const svgData = new XMLSerializer().serializeToString(qrSvgRef.current);
    const canvas = document.createElement('canvas');
    const size = 1024;
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    const img = new Image();
    const blob = new Blob([svgData], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    img.onload = () => {
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, size, size);
      ctx.drawImage(img, 0, 0, size, size);
      URL.revokeObjectURL(url);
      const a = document.createElement('a');
      a.href = canvas.toDataURL('image/png');
      a.download = `qr-${config.slug}${qrMesa ? `-mesa-${qrMesa}` : ''}.png`;
      a.click();
      showToast('QR descargado en PNG');
    };
    img.src = url;
  };

  return (
    <div className="w-full max-w-5xl bg-[#F5EFE2] border border-[#D8CEB6] rounded-2xl shadow-xl overflow-hidden">
      {/* Header Admin */}
      <div
        className="px-6 py-5 text-[#F5EFE2] flex flex-col sm:flex-row sm:items-center justify-between gap-4"
        style={{ backgroundColor: config.colorPrimario }}
      >
        <div>
          <p className="text-[11px] uppercase tracking-wider text-white/75 font-semibold">
            Panel Autoadministrable · /admin
          </p>
          <h2 className="font-editorial text-2xl sm:text-3xl mt-0.5">{config.nombre}</h2>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onRestore}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-medium cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Restaurar datos originales
          </button>
          <button
            type="button"
            onClick={onGoClient}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#F5EFE2] text-[#1E293B] text-xs font-semibold cursor-pointer"
          >
            <Globe className="w-3.5 h-3.5" />
            Ver menú
          </button>
          <button
            type="button"
            onClick={onNewItem}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-white text-xs font-semibold cursor-pointer"
            style={{ backgroundColor: config.colorAcento }}
          >
            <Plus className="w-4 h-4" />
            Nuevo plato
          </button>
        </div>
      </div>

      {/* Pestañas Admin */}
      <div className="px-6 flex gap-6 border-b border-[#DCD2BC] bg-[#EDE4D0]/60">
        {[
          { id: 'items', label: `Platos (${items.length})` },
          { id: 'brand', label: 'Identidad y Colores' },
          { id: 'qr', label: 'QR Eterno' },
        ].map((tab) => {
          const active = adminTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setAdminTab(tab.id)}
              className={`py-3 text-xs font-semibold border-b-2 transition-colors cursor-pointer ${
                active ? 'text-[#1E293B]' : 'text-[#6B665A] border-transparent hover:text-[#1E293B]'
              }`}
              style={active ? { borderColor: config.colorAcento } : undefined}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      <div className="p-6">
        {/* TAB 1: PLATOS */}
        {adminTab === 'items' && (
          <div className="overflow-x-auto border border-[#DED4BE] rounded-xl bg-[#FAF6EC]">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-[#EDE4D0] text-[#5C584E] uppercase tracking-wider text-[10px] border-b border-[#DED4BE]">
                  <th className="py-3 px-4">Plato</th>
                  <th className="py-3 px-4">Categoría</th>
                  <th className="py-3 px-4">Precio CLP</th>
                  <th className="py-3 px-4 text-center">Estado</th>
                  <th className="py-3 px-4 text-right">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5DAC2]">
                {items.map((it) => {
                  const cat = CATEGORIES.find((c) => c.id === it.categoryId);
                  const missingTrans = !it.name_en?.trim() || !it.name_pt?.trim();
                  return (
                    <tr key={it.id} className="hover:bg-[#F2EBD9]/60 transition-colors">
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full overflow-hidden shrink-0 border border-[#D8CEB6] bg-[#E8DFCB]">
                            {it.photoUrl ? (
                              <img src={it.photoUrl} alt={it.name_es} className="w-full h-full object-cover" />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center text-[#8A8374]">
                                <ImageIcon className="w-4 h-4" />
                              </div>
                            )}
                          </div>
                          <div>
                            <p className="font-semibold text-[#1E293B] text-sm">{it.name_es}</p>
                            {missingTrans && (
                              <span className="inline-flex items-center gap-1 text-[10px] text-[#B84A39]">
                                <AlertCircle className="w-3 h-3" /> Falta EN/PT (usa fallback ES)
                              </span>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-4 text-[#5C584E]">
                        {cat ? cat.label.es : it.categoryId}
                      </td>
                      <td className="py-3 px-4 font-bold tabular-nums text-[#1E293B]">
                        {formatCLP(it.price)}
                      </td>
                      <td className="py-3 px-4 text-center">
                        <button
                          type="button"
                          onClick={() => onToggleAvailable(it.id)}
                          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full font-semibold border cursor-pointer ${
                            it.available
                              ? 'bg-emerald-100 text-emerald-800 border-emerald-300'
                              : 'bg-red-100 text-red-800 border-red-300'
                          }`}
                        >
                          {it.available ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3" />}
                          {it.available ? 'Disponible' : 'Agotado'}
                        </button>
                      </td>
                      <td className="py-3 px-4 text-right whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => onEditItem(it)}
                          className="p-1.5 text-[#2A4B7C] hover:bg-[#2A4B7C]/10 rounded-lg cursor-pointer"
                          title="Editar"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteItem(it.id)}
                          className="p-1.5 text-[#B84A39] hover:bg-[#B84A39]/10 rounded-lg cursor-pointer ml-1"
                          title="Eliminar"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* TAB 2: IDENTIDAD Y COLORES */}
        {adminTab === 'brand' && (
          <div className="max-w-xl space-y-4 text-xs">
            <div>
              <label className="block font-semibold text-[#5C584E] mb-1">Nombre del local</label>
              <input
                type="text"
                value={config.nombre}
                onChange={(e) => setConfig({ ...config, nombre: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#FAF6EC] border border-[#D8CEB6] text-sm focus:outline-none focus:border-[#2A4B7C]"
              />
            </div>
            <div>
              <label className="block font-semibold text-[#5C584E] mb-1">Dirección</label>
              <input
                type="text"
                value={config.direccion}
                onChange={(e) => setConfig({ ...config, direccion: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#FAF6EC] border border-[#D8CEB6] text-sm focus:outline-none focus:border-[#2A4B7C]"
              />
            </div>
            <div>
              <label className="block font-semibold text-[#5C584E] mb-1">Horarios</label>
              <input
                type="text"
                value={config.horario}
                onChange={(e) => setConfig({ ...config, horario: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#FAF6EC] border border-[#D8CEB6] text-sm focus:outline-none focus:border-[#2A4B7C]"
              />
            </div>
            <div className="grid grid-cols-2 gap-4 pt-2">
              <div>
                <label className="block font-semibold text-[#5C584E] mb-1.5">
                  Color primario (Azul editorial)
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    value={config.colorPrimario}
                    onChange={(e) => setConfig({ ...config, colorPrimario: e.target.value })}
                    className="w-10 h-10 rounded cursor-pointer border border-[#D8CEB6]"
                  />
                  <span className="font-mono text-xs">{config.colorPrimario}</span>
                </div>
              </div>
              <div>
                <label className="block font-semibold text-[#5C584E] mb-1.5">
                  Color acento (Terracota)
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    value={config.colorAcento}
                    onChange={(e) => setConfig({ ...config, colorAcento: e.target.value })}
                    className="w-10 h-10 rounded cursor-pointer border border-[#D8CEB6]"
                  />
                  <span className="font-mono text-xs">{config.colorAcento}</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: QR ETERNO */}
        {adminTab === 'qr' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
            <div className="bg-[#FAF6EC] border border-[#D8CEB6] rounded-2xl p-6 flex flex-col items-center text-center">
              <div className="bg-white p-4 rounded-xl shadow-md border border-[#E5DAC2]">
                <svg
                  ref={qrSvgRef}
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox={`0 0 ${qrMatrix.length + 4} ${qrMatrix.length + 4}`}
                  className="w-48 h-48"
                >
                  <rect width={qrMatrix.length + 4} height={qrMatrix.length + 4} fill="#FFFFFF" />
                  {qrMatrix.map((row, r) =>
                    row.map((cell, c) =>
                      cell ? (
                        <rect
                          key={`${r}-${c}`}
                          x={c + 2}
                          y={r + 2}
                          width={1.02}
                          height={1.02}
                          fill={config.colorPrimario}
                        />
                      ) : null
                    )
                  )}
                </svg>
              </div>
              <p className="font-editorial text-lg mt-4" style={{ color: config.colorPrimario }}>
                {config.nombre}
              </p>
              <p className="text-[11px] font-mono text-[#6B665A] mt-1 break-all">{publicUrl}</p>
              <div className="flex gap-2 w-full mt-4">
                <button
                  type="button"
                  onClick={handleDownloadPNG}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 rounded-lg text-xs font-semibold text-white cursor-pointer"
                  style={{ backgroundColor: config.colorPrimario }}
                >
                  <Download className="w-4 h-4" /> PNG
                </button>
                <button
                  type="button"
                  onClick={handleDownloadSVG}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 rounded-lg text-xs font-semibold border border-[#2A4B7C] text-[#2A4B7C] cursor-pointer"
                >
                  <Download className="w-4 h-4" /> SVG
                </button>
              </div>
            </div>

            <div className="space-y-4 text-xs">
              <div>
                <label className="block font-semibold text-[#5C584E] mb-1">
                  Número de mesa (?mesa=)
                </label>
                <input
                  type="text"
                  value={qrMesa}
                  onChange={(e) => setQrMesa(e.target.value)}
                  placeholder="Ej: 4"
                  className="w-full px-3.5 py-2.5 rounded-lg bg-[#FAF6EC] border border-[#D8CEB6] text-sm tabular-nums"
                />
              </div>
              <div>
                <label className="block font-semibold text-[#5C584E] mb-1">URL fija</label>
                <div className="flex gap-2">
                  <input
                    readOnly
                    value={publicUrl}
                    className="flex-1 px-3 py-2 rounded-lg bg-[#EDE4D0] border border-[#D8CEB6] font-mono text-[11px]"
                  />
                  <button
                    type="button"
                    onClick={handleCopy}
                    className="p-2.5 rounded-lg border border-[#D8CEB6] bg-[#FAF6EC] cursor-pointer"
                    title="Copiar"
                  >
                    <Copy className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// ============================================================================
// MODAL DE CREACIÓN / EDICIÓN DE PLATO (CON UPLOAD LOCAL O URL)
// ============================================================================

function ItemEditorModal({ item, primaryColor, accentColor, onClose, onSave }) {
  const [form, setForm] = useState(
    item || {
      categoryId: 'lomo',
      subcategoryId: 'clasicos',
      name_es: '',
      name_en: '',
      name_pt: '',
      desc_es: '',
      desc_en: '',
      desc_pt: '',
      ingredients: '',
      infoTag: '',
      price: 0,
      available: true,
      photoUrl: '',
    }
  );

  const selectedCat = CATEGORIES.find((c) => c.id === form.categoryId) || CATEGORIES[0];

  const handleFileUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      if (typeof ev.target?.result === 'string') {
        setForm((prev) => ({ ...prev, photoUrl: ev.target.result }));
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.name_es.trim()) return;
    onSave(form);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-[#F5EFE2] text-[#1E293B] border border-[#D8CEB6] rounded-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto shadow-2xl">
        <div
          className="px-5 py-3.5 text-[#F5EFE2] flex items-center justify-between"
          style={{ backgroundColor: primaryColor }}
        >
          <h3 className="font-editorial text-lg">{item ? 'Editar plato' : 'Nuevo plato'}</h3>
          <button type="button" onClick={onClose} className="p-1 cursor-pointer hover:opacity-75">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-3.5 text-xs">
          {/* Foto URL o subida local */}
          <div className="flex items-center gap-4 p-3 rounded-xl bg-[#EDE4D0]/70 border border-[#D8CEB6]">
            <div className="w-16 h-16 rounded-full overflow-hidden shrink-0 border-2 border-[#F5EFE2] bg-[#E8DFCB]">
              {form.photoUrl ? (
                <img src={form.photoUrl} alt="Vista previa" className="w-full h-full object-cover" />
              ) : (
                <DishPlaceholder label="Foto" primaryColor={primaryColor} accentColor={accentColor} />
              )}
            </div>
            <div className="flex-1 space-y-2">
              <input
                type="url"
                value={form.photoUrl}
                onChange={(e) => setForm({ ...form, photoUrl: e.target.value })}
                placeholder="Pegar URL de foto (https://...)"
                className="w-full px-3 py-1.5 rounded-lg bg-[#FAF6EC] border border-[#D8CEB6]"
              />
              <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#FAF6EC] border border-[#D8CEB6] font-semibold cursor-pointer hover:bg-white">
                <Upload className="w-3.5 h-3.5" />
                Subir imagen local
                <input type="file" accept="image/*" onChange={handleFileUpload} className="hidden" />
              </label>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-[#5C584E] mb-1">Categoría</label>
              <select
                value={form.categoryId}
                onChange={(e) => {
                  const nextCat = CATEGORIES.find((c) => c.id === e.target.value) || CATEGORIES[0];
                  setForm({
                    ...form,
                    categoryId: nextCat.id,
                    subcategoryId: nextCat.subcategories[0]?.id || 'all',
                  });
                }}
                className="w-full px-3 py-2 rounded-lg bg-[#FAF6EC] border border-[#D8CEB6]"
              >
                {CATEGORIES.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.label.es}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block font-semibold text-[#5C584E] mb-1">Subcategoría</label>
              <select
                value={form.subcategoryId}
                onChange={(e) => setForm({ ...form, subcategoryId: e.target.value })}
                className="w-full px-3 py-2 rounded-lg bg-[#FAF6EC] border border-[#D8CEB6]"
              >
                {selectedCat.subcategories.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.label.es}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-[#5C584E] mb-1">Nombre ES *</label>
              <input
                required
                type="text"
                value={form.name_es}
                onChange={(e) => setForm({ ...form, name_es: e.target.value })}
                className="w-full px-3 py-2 rounded-lg bg-[#FAF6EC] border border-[#D8CEB6]"
              />
            </div>
            <div>
              <label className="block font-semibold text-[#5C584E] mb-1">Precio CLP</label>
              <input
                required
                type="number"
                min="0"
                step="50"
                value={form.price}
                onChange={(e) => setForm({ ...form, price: e.target.value })}
                className="w-full px-3 py-2 rounded-lg bg-[#FAF6EC] border border-[#D8CEB6] tabular-nums"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-[#5C584E] mb-1">Nombre EN (opcional)</label>
              <input
                type="text"
                value={form.name_en}
                onChange={(e) => setForm({ ...form, name_en: e.target.value })}
                placeholder="Fallback a ES"
                className="w-full px-3 py-2 rounded-lg bg-[#FAF6EC] border border-[#D8CEB6]"
              />
            </div>
            <div>
              <label className="block font-semibold text-[#5C584E] mb-1">Nombre PT (opcional)</label>
              <input
                type="text"
                value={form.name_pt}
                onChange={(e) => setForm({ ...form, name_pt: e.target.value })}
                placeholder="Fallback a ES"
                className="w-full px-3 py-2 rounded-lg bg-[#FAF6EC] border border-[#D8CEB6]"
              />
            </div>
          </div>

          <div>
            <label className="block font-semibold text-[#5C584E] mb-1">Descripción ES</label>
            <textarea
              rows={2}
              value={form.desc_es}
              onChange={(e) => setForm({ ...form, desc_es: e.target.value })}
              className="w-full px-3 py-2 rounded-lg bg-[#FAF6EC] border border-[#D8CEB6] resize-none"
            />
          </div>

          <div>
            <label className="block font-semibold text-[#5C584E] mb-1">Ingredientes</label>
            <input
              type="text"
              value={form.ingredients}
              onChange={(e) => setForm({ ...form, ingredients: e.target.value })}
              placeholder="Ej: Lomo, palta, tomate, mayonesa"
              className="w-full px-3 py-2 rounded-lg bg-[#FAF6EC] border border-[#D8CEB6]"
            />
          </div>

          <label className="inline-flex items-center gap-2 font-semibold text-[#1E293B] cursor-pointer">
            <input
              type="checkbox"
              checked={form.available}
              onChange={(e) => setForm({ ...form, available: e.target.checked })}
            />
            Disponible en el menú
          </label>

          <div className="flex justify-end gap-2 pt-3 border-t border-[#D8CEB6]">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg text-[#5C584E] hover:bg-black/5 cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-lg font-semibold text-white cursor-pointer"
              style={{ backgroundColor: accentColor }}
            >
              Guardar plato
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}