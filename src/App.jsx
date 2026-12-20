import React, { useState, useEffect, useMemo } from "react";
import {
  Search,
  Heart,
  Plus,
  Minus,
  ShoppingBag,
  X,
  ArrowLeft,
  Settings,
  QrCode,
  Download,
  RotateCcw,
  Trash2,
  Edit3,
  Check,
  Image as ImageIcon,
  ExternalLink,
} from "lucide-react";

const STORAGE_KEY = "dalai_lomo_menu_v2";

const INITIAL_LOCAL = {
  nombre: "Dalai Lomo",
  slug: "dalai-lomo",
  direccion: "Ramón Carnicer 95, Providencia",
  horario: "Lun–Sáb 12:00–23:00 · Dom 13:00–22:00",
  accent: "#7FC241",
};

const INITIAL_CATEGORIES = [
  { id: "lomos", es: "Lomos", en: "Pork Loin", pt: "Lombo" },
  { id: "churrascos", es: "Churrascos", en: "Steak Sandwiches", pt: "Churrascos" },
  { id: "veggie", es: "Veggie y Seitán", en: "Veggie & Seitan", pt: "Vegano e Seitan" },
  { id: "acompanamientos", es: "Papas y Tablas", en: "Fries & Sharing", pt: "Batatas e Porções" },
  { id: "bebidas", es: "Cervezas y Tragos", en: "Beers & Drinks", pt: "Cervejas e Drinks" },
  { id: "promos", es: "Promociones", en: "Combos", pt: "Promoções" },
];

const INITIAL_ITEMS = [
  {
    id: 1,
    cat: "lomos",
    name_es: "Lomito Italiano",
    name_en: "Italian Pork Loin",
    name_pt: "Lombo Italiano",
    desc_es: "Palta hass, tomate fresco y mayonesa casera en pan frica.",
    desc_en: "Hass avocado, fresh tomato and homemade mayo on soft roll.",
    desc_pt: "Abacate hass, tomate fresco e maionese caseira no pão macio.",
    price: 8300,
    available: true,
    featured: true,
    image: "",
  },
  {
    id: 2,
    cat: "lomos",
    name_es: "Lomito Royal",
    name_en: "Royal Pork Loin",
    name_pt: "Lombo Royal",
    desc_es: "Cebolla caramelizada, queso cheddar, tomate y mayonesa.",
    desc_en: "Caramelized onion, cheddar cheese, tomato and mayo.",
    desc_pt: "Cebola caramelizada, queijo cheddar, tomate e maionese.",
    price: 8600,
    available: true,
    featured: true,
    image: "",
  },
  {
    id: 3,
    cat: "lomos",
    name_es: "Lomito Ranchero",
    name_en: "Ranchero Pork Loin",
    name_pt: "Lombo Ranchero",
    desc_es: "Queso gauda, tocino, aros de cebolla y salsa BBQ.",
    desc_en: "Gouda cheese, bacon, onion rings and BBQ sauce.",
    desc_pt: "Queijo gouda, bacon, anéis de cebola e molho BBQ.",
    price: 8600,
    available: true,
    featured: false,
    image: "",
  },
  {
    id: 4,
    cat: "lomos",
    name_es: "Lomito del Jefe",
    name_en: "Boss Pork Loin",
    name_pt: "Lombo do Chefe",
    desc_es: "Queso cheddar, tocino, aros de cebolla y salsa BBQ.",
    desc_en: "Cheddar cheese, bacon, onion rings and BBQ sauce.",
    desc_pt: "Queijo cheddar, bacon, anéis de cebola e molho BBQ.",
    price: 8600,
    available: true,
    featured: false,
    image: "",
  },
  {
    id: 5,
    cat: "lomos",
    name_es: "Lomito Favata",
    name_en: "Favata Pork Loin",
    name_pt: "Lombo Favata",
    desc_es: "Queso cheddar, lechuga, tomate, mayonesa y jalapeño.",
    desc_en: "Cheddar cheese, lettuce, tomato, mayo and jalapeño.",
    desc_pt: "Queijo cheddar, alface, tomate, maionese e jalapeño.",
    price: 8600,
    available: true,
    featured: false,
    image: "",
  },
  {
    id: 6,
    cat: "churrascos",
    name_es: "Churrasco Italiano",
    name_en: "Italian Steak Sandwich",
    name_pt: "Churrasco Italiano",
    desc_es: "Láminas de vacuno, palta, tomate y mayonesa.",
    desc_en: "Sliced beef steak, avocado, tomato and mayo.",
    desc_pt: "Carne fatiada, abacate, tomate e maionese.",
    price: 8300,
    available: true,
    featured: true,
    image: "",
  },
  {
    id: 7,
    cat: "churrascos",
    name_es: "Churrasco Venus",
    name_en: "Venus Steak Sandwich",
    name_pt: "Churrasco Venus",
    desc_es: "Cebolla caramelizada, pimentón, pepinillos, cheddar y mayo.",
    desc_en: "Caramelized onion, bell pepper, pickles, cheddar and mayo.",
    desc_pt: "Cebola caramelizada, pimentão, picles, cheddar e maionese.",
    price: 8600,
    available: true,
    featured: false,
    image: "",
  },
  {
    id: 8,
    cat: "veggie",
    name_es: "Seitán Italiano",
    name_en: "Italian Seitan (Vegan)",
    name_pt: "Seitan Italiano (Vegano)",
    desc_es: "Churrasco vegano de seitán con palta, tomate y mayo vegana.",
    desc_en: "Vegan seitan steak with avocado, tomato and vegan mayo.",
    desc_pt: "Churrasco vegano de seitan com abacate, tomate e maionese vegana.",
    price: 8300,
    available: true,
    featured: true,
    image: "",
  },
  {
    id: 9,
    cat: "veggie",
    name_es: "H. Veg. Chacarera",
    name_en: "Veggie Chacarera Burger",
    name_pt: "Hambúrguer Veg. Chacarera",
    desc_es: "Opción champiñón o berenjena con tomate, poroto verde y ají.",
    desc_en: "Mushroom or eggplant patty with tomato, green beans and chili.",
    desc_pt: "Cogumelo ou berinjela com tomate, vagem e pimenta.",
    price: 8300,
    available: true,
    featured: false,
    image: "",
  },
  {
    id: 10,
    cat: "acompanamientos",
    name_es: "Chorrillana Normal",
    name_en: "Classic Chorrillana",
    name_pt: "Chorrillana Clássica",
    desc_es: "Dos hamburguesas a elección, champiñones, papas fritas, cebolla frita, huevos fritos, pan y mayo.",
    desc_en: "Two patties of choice, mushrooms, fries, fried onions, fried eggs, bread and mayo.",
    desc_pt: "Dois hambúrgueres, cogumelos, batata frita, cebola frita, ovos fritos, pão e maionese.",
    price: 14700,
    available: true,
    featured: true,
    image: "",
  },
  {
    id: 11,
    cat: "acompanamientos",
    name_es: "Papas Fritas Normal",
    name_en: "Regular French Fries",
    name_pt: "Batata Frita Média",
    desc_es: "Porción crujiente ideal para compartir.",
    desc_en: "Crispy portion ideal for sharing.",
    desc_pt: "Porção crocante ideal para compartilhar.",
    price: 5350,
    available: true,
    featured: false,
    image: "",
  },
  {
    id: 12,
    cat: "acompanamientos",
    name_es: "Empanada de Queso",
    name_en: "Fried Cheese Empanada",
    name_pt: "Empanada de Queijo",
    desc_es: "Frita y rellena con queso derretido.",
    desc_en: "Crispy fried pastry filled with melted cheese.",
    desc_pt: "Massa frita crocante recheada com queijo derretido.",
    price: 1700,
    available: true,
    featured: false,
    image: "",
  },
  {
    id: 13,
    cat: "bebidas",
    name_es: "Shop Heineken 500 cc",
    name_en: "Heineken Draft 500 ml",
    name_pt: "Chopp Heineken 500 ml",
    desc_es: "Schop helado de medio litro.",
    desc_en: "Ice-cold half-liter draft beer.",
    desc_pt: "Chopp bem gelado de meio litro.",
    price: 4000,
    available: true,
    featured: true,
    image: "",
  },
  {
    id: 14,
    cat: "bebidas",
    name_es: "Pisco Sour",
    name_en: "Pisco Sour",
    name_pt: "Pisco Sour",
    desc_es: "Clásico cóctel chileno con pisco, limón y goma.",
    desc_en: "Classic Chilean cocktail with pisco, lime and syrup.",
    desc_pt: "Clássico drink chileno com pisco, limão e xarope.",
    price: 4500,
    available: true,
    featured: false,
    image: "",
  },
  {
    id: 15,
    cat: "bebidas",
    name_es: "Aperol Spritz",
    name_en: "Aperol Spritz",
    name_pt: "Aperol Spritz",
    desc_es: "Aperol, espumante y toque de soda.",
    desc_en: "Aperol, sparkling wine and a splash of soda.",
    desc_pt: "Aperol, espumante e um toque de água com gás.",
    price: 5090,
    available: true,
    featured: false,
    image: "",
  },
  {
    id: 16,
    cat: "promos",
    name_es: "Lomito + Shop 500 cc",
    name_en: "Pork Loin + Draft 500 ml",
    name_pt: "Lombo + Chopp 500 ml",
    desc_es: "Combo clásico de sándwich más schop de medio litro.",
    desc_en: "Classic sandwich combo with half-liter draft beer.",
    desc_pt: "Combo clássico de sanduíche com chopp de meio litro.",
    price: 10500,
    available: true,
    featured: true,
    image: "",
  },
  {
    id: 17,
    cat: "promos",
    name_es: "Papas para 2 + 2 Cervezas",
    name_en: "Fries for 2 + 2 Beers",
    name_pt: "Batata p/ 2 + 2 Cervejas",
    desc_es: "Ideal para empezar la tarde en mesa.",
    desc_en: "Perfect combo to start the evening.",
    desc_pt: "Combo perfeito para começar a noite.",
    price: 6580,
    available: true,
    featured: false,
    image: "",
  },
  {
    id: 18,
    cat: "promos",
    name_es: "2 Completos + Bebida",
    name_en: "2 Chilean Hot Dogs + Drink",
    name_pt: "2 Completos + Bebida",
    desc_es: "Dos vienesas completas más bebida.",
    desc_en: "Two classic loaded hot dogs plus a soft drink.",
    desc_pt: "Dois cachorros-quentes completos mais bebida.",
    price: 8400,
    available: true,
    featured: false,
    image: "",
  },
];

const UI = {
  es: {
    heroTop: "Encuentra lo Mejor",
    heroSub: "de Nuestra Carta",
    search: "Buscar plato o ingrediente...",
    all: "Todos",
    popular: "Destacados",
    soldOut: "Agotado",
    available: "Disponible",
    table: "Mesa",
    noteTitle: "Nota al mesero",
    noteEmpty: "Agrega platos con el botón + para mostrarlos al garzón.",
    add: "Agregar",
    totalEst: "Total estimado",
    clear: "Limpiar",
    showWaiter: "Muestra esta pantalla al garzón para pedir.",
    noResults: "No encontramos platos con esa búsqueda.",
  },
  en: {
    heroTop: "Find The Best",
    heroSub: "Food Around You",
    search: "Search your favorite food...",
    all: "All",
    popular: "Popular",
    soldOut: "Sold out",
    available: "Available",
    table: "Table",
    noteTitle: "Order note",
    noteEmpty: "Tap + on items to build a list to show your waiter.",
    add: "Add",
    totalEst: "Estimated total",
    clear: "Clear",
    showWaiter: "Show this screen to your waiter to order.",
    noResults: "No dishes match your search.",
  },
  pt: {
    heroTop: "Encontre o Melhor",
    heroSub: "do Nosso Cardápio",
    search: "Buscar prato ou ingrediente...",
    all: "Todos",
    popular: "Destaques",
    soldOut: "Esgotado",
    available: "Disponível",
    table: "Mesa",
    noteTitle: "Nota ao garçom",
    noteEmpty: "Toque em + nos pratos para montar seu pedido visual.",
    add: "Adicionar",
    totalEst: "Total estimado",
    clear: "Limpar",
    showWaiter: "Mostre esta tela ao garçom para fazer seu pedido.",
    noResults: "Nenhum prato encontrado.",
  },
};

const FLAGS = [
  { code: "es", label: "ES", flag: "🇨🇱" },
  { code: "en", label: "EN", flag: "🇺🇸" },
  { code: "pt", label: "PT", flag: "🇧🇷" },
];

const formatCLP = (amount) =>
  new Intl.NumberFormat("es-CL", {
    style: "currency",
    currency: "CLP",
    maximumFractionDigits: 0,
  }).format(amount);

export default function App() {
  const [pathname, setPathname] = useState(
    typeof window !== "undefined" ? window.location.pathname : "/"
  );
  const [searchParams, setSearchParams] = useState(
    typeof window !== "undefined" ? new URLSearchParams(window.location.search) : new URLSearchParams()
  );

  const isAdminRoute =
    pathname.startsWith("/admin") || searchParams.get("modo") === "admin";
  const mesa = searchParams.get("mesa");

  const [localInfo, setLocalInfo] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
      return saved?.localInfo || INITIAL_LOCAL;
    } catch {
      return INITIAL_LOCAL;
    }
  });

  const [items, setItems] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
      return saved?.items || INITIAL_ITEMS;
    } catch {
      return INITIAL_ITEMS;
    }
  });

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ localInfo, items }));
  }, [localInfo, items]);

  useEffect(() => {
    const onPop = () => {
      setPathname(window.location.pathname);
      setSearchParams(new URLSearchParams(window.location.search));
    };
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);

  if (isAdminRoute) {
    return (
      <AdminView
        localInfo={localInfo}
        setLocalInfo={setLocalInfo}
        items={items}
        setItems={setItems}
      />
    );
  }

  return (
    <ClientView
      localInfo={localInfo}
      items={items}
      mesa={mesa}
    />
  );
}

/* ==================== VISTA CLIENTE (QR PÚBLICO) ==================== */
function ClientView({ localInfo, items, mesa }) {
  const [lang, setLang] = useState("es");
  const [activeCat, setActiveCat] = useState("all");
  const [query, setQuery] = useState("");
  const [favorites, setFavorites] = useState({});
  const [selectedItem, setSelectedItem] = useState(null);
  const [cart, setCart] = useState({});
  const [showNote, setShowNote] = useState(false);

  const t = UI[lang];
  const accent = localInfo.accent || "#7FC241";

  const getName = (item) =>
    (lang === "en" && item.name_en) ||
    (lang === "pt" && item.name_pt) ||
    item.name_es;

  const getDesc = (item) =>
    (lang === "en" && item.desc_en) ||
    (lang === "pt" && item.desc_pt) ||
    item.desc_es;

  const filteredItems = useMemo(() => {
    return items.filter((item) => {
      const matchCat =
        activeCat === "all"
          ? true
          : activeCat === "popular"
          ? item.featured
          : item.cat === activeCat;
      const q = query.trim().toLowerCase();
      const matchQ =
        !q ||
        getName(item).toLowerCase().includes(q) ||
        getDesc(item).toLowerCase().includes(q);
      return matchCat && matchQ;
    });
  }, [items, activeCat, query, lang]);

  const cartEntries = useMemo(() => {
    return Object.entries(cart)
      .filter(([, qty]) => qty > 0)
      .map(([id, qty]) => {
        const item = items.find((i) => String(i.id) === String(id));
        return item ? { item, qty } : null;
      })
      .filter(Boolean);
  }, [cart, items]);

  const cartCount = cartEntries.reduce((sum, e) => sum + e.qty, 0);
  const cartTotal = cartEntries.reduce((sum, e) => sum + e.item.price * e.qty, 0);

  const updateQty = (id, delta) => {
    setCart((prev) => {
      const next = Math.max(0, (prev[id] || 0) + delta);
      return { ...prev, [id]: next };
    });
  };

  const toggleFav = (e, id) => {
    e.stopPropagation();
    setFavorites((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div className="min-h-screen bg-white text-[#111827] font-sans">
      <div className="mx-auto max-w-md min-h-screen bg-white pb-24">
        {/* Header limpio */}
        <header className="sticky top-0 z-20 bg-white/95 backdrop-blur px-5 pt-4 pb-3 border-b border-gray-100">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <div
                className="w-8 h-8 rounded-xl flex items-center justify-center text-white font-bold text-sm shrink-0"
                style={{ backgroundColor: accent }}
              >
                {localInfo.nombre.slice(0, 1).toUpperCase()}
              </div>
              <div className="min-w-0">
                <p className="font-bold text-base leading-tight truncate">
                  {localInfo.nombre}
                </p>
                {mesa && (
                  <p className="text-[11px] font-medium text-gray-500">
                    {t.table} {mesa}
                  </p>
                )}
              </div>
            </div>

            <div className="flex items-center gap-1.5">
              {/* Switch de idiomas con banderas */}
              <div className="flex items-center bg-[#F2F3F5] rounded-full p-0.5">
                {FLAGS.map((f) => (
                  <button
                    key={f.code}
                    onClick={() => setLang(f.code)}
                    className={`px-2 py-1 rounded-full text-xs font-semibold transition flex items-center gap-1 ${
                      lang === f.code
                        ? "bg-white text-[#111827] shadow-sm"
                        : "text-gray-500"
                    }`}
                  >
                    <span>{f.flag}</span>
                    <span className="hidden sm:inline">{f.label}</span>
                  </button>
                ))}
              </div>

              {/* Botón Nota al Mesero */}
              <button
                onClick={() => setShowNote(true)}
                className="relative w-9 h-9 rounded-full bg-[#F2F3F5] flex items-center justify-center"
                aria-label={t.noteTitle}
              >
                <ShoppingBag className="w-4 h-4 text-[#111827]" />
                {cartCount > 0 && (
                  <span
                    className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full text-[10px] font-bold text-white flex items-center justify-center"
                    style={{ backgroundColor: accent }}
                  >
                    {cartCount}
                  </span>
                )}
              </button>
            </div>
          </div>
        </header>

        {/* Título editorial */}
        <section className="px-5 pt-5 pb-3">
          <h1 className="text-[28px] leading-[1.12] tracking-tight font-normal text-[#111827]">
            {t.heroTop} <span className="font-extrabold">{t.heroSub}</span>
          </h1>
          <p className="text-xs text-gray-400 mt-1.5">{localInfo.direccion}</p>
        </section>

        {/* Buscador */}
        <section className="px-5 pb-4">
          <div className="flex items-center gap-2.5 bg-[#F2F3F5] rounded-2xl px-4 py-3">
            <Search className="w-4 h-4 text-gray-400 shrink-0" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t.search}
              className="w-full bg-transparent text-sm outline-none placeholder:text-gray-400"
            />
            {query && (
              <button onClick={() => setQuery("")} className="text-gray-400">
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </section>

        {/* Categorías Pill */}
        <section className="px-5 pb-5 overflow-x-auto no-scrollbar">
          <div className="flex items-center gap-2 w-max">
            {[
              { id: "all", label: t.all },
              { id: "popular", label: t.popular },
              ...INITIAL_CATEGORIES.map((c) => ({
                id: c.id,
                label: c[lang] || c.es,
              })),
            ].map((pill) => {
              const active = activeCat === pill.id;
              return (
                <button
                  key={pill.id}
                  onClick={() => setActiveCat(pill.id)}
                  className={`px-4 py-1.5 rounded-full text-xs font-semibold transition whitespace-nowrap ${
                    active ? "text-white shadow-sm" : "bg-[#E5E7EB] text-[#374151]"
                  }`}
                  style={active ? { backgroundColor: accent } : undefined}
                >
                  {pill.label}
                </button>
              );
            })}
          </div>
        </section>

        {/* Grid 2 columnas */}
        <section className="px-5">
          {filteredItems.length === 0 ? (
            <p className="text-center text-sm text-gray-400 py-12">
              {t.noResults}
            </p>
          ) : (
            <div className="grid grid-cols-2 gap-3.5">
              {filteredItems.map((item) => {
                const fav = !!favorites[item.id];
                return (
                  <article
                    key={item.id}
                    onClick={() => setSelectedItem(item)}
                    className={`relative bg-[#F2F3F5] rounded-[24px] p-3 flex flex-col justify-between cursor-pointer transition active:scale-[0.98] ${
                      !item.available ? "opacity-60" : ""
                    }`}
                  >
                    <button
                      onClick={(e) => toggleFav(e, item.id)}
                      className="absolute top-2.5 right-2.5 z-10 w-7 h-7 rounded-full bg-white/80 flex items-center justify-center"
                    >
                      <Heart
                        className={`w-3.5 h-3.5 ${
                          fav ? "fill-rose-500 text-rose-500" : "text-gray-500"
                        }`}
                      />
                    </button>

                    {/* Foto circular */}
                    <div className="mx-auto my-2 w-24 h-24 rounded-full bg-white shadow-sm overflow-hidden flex items-center justify-center border-2 border-white">
                      {item.image ? (
                        <img
                          src={item.image}
                          alt={getName(item)}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <span className="text-[11px] font-semibold text-gray-300 text-center px-2">
                          {localInfo.nombre}
                        </span>
                      )}
                    </div>

                    <div className="mt-1">
                      <h3 className="text-[13px] font-bold leading-snug line-clamp-2 min-h-[34px]">
                        {getName(item)}
                      </h3>
                      <p className="text-[11px] text-gray-500 line-clamp-1 mt-0.5">
                        {item.available ? t.available : t.soldOut}
                      </p>

                      <div className="flex items-center justify-between mt-2.5">
                        <span className="text-[13px] font-extrabold tabular-nums">
                          {formatCLP(item.price)}
                        </span>
                        <button
                          disabled={!item.available}
                          onClick={(e) => {
                            e.stopPropagation();
                            updateQty(item.id, 1);
                          }}
                          className="w-7 h-7 rounded-full text-white flex items-center justify-center shadow-sm disabled:bg-gray-300"
                          style={
                            item.available ? { backgroundColor: accent } : undefined
                          }
                        >
                          <Plus className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>

        {/* Modal Detalle */}
        {selectedItem && (
          <div className="fixed inset-0 z-40 bg-black/40 flex items-end sm:items-center justify-center p-0 sm:p-4">
            <div className="w-full max-w-md bg-white rounded-t-[28px] sm:rounded-[28px] p-6 animate-in">
              <div className="flex items-center justify-between mb-3">
                <button
                  onClick={() => setSelectedItem(null)}
                  className="w-9 h-9 rounded-full bg-[#F2F3F5] flex items-center justify-center"
                >
                  <ArrowLeft className="w-4 h-4" />
                </button>
                <span className="text-xs font-semibold text-gray-400">
                  {selectedItem.available ? t.available : t.soldOut}
                </span>
              </div>

              <div className="mx-auto my-3 w-40 h-40 rounded-full bg-[#F2F3F5] overflow-hidden flex items-center justify-center shadow-md">
                {selectedItem.image ? (
                  <img
                    src={selectedItem.image}
                    alt={getName(selectedItem)}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <span className="text-xs font-semibold text-gray-300">
                    {localInfo.nombre}
                  </span>
                )}
              </div>

              <h2 className="text-xl font-extrabold text-center mt-2">
                {getName(selectedItem)}
              </h2>
              <p className="text-sm text-gray-500 text-center mt-2 leading-relaxed">
                {getDesc(selectedItem)}
              </p>

              <div className="flex items-center justify-between mt-6 pt-4 border-t border-gray-100">
                <span className="text-2xl font-extrabold tabular-nums">
                  {formatCLP(selectedItem.price)}
                </span>

                <div className="flex items-center gap-2">
                  <div className="flex items-center gap-2 bg-[#F2F3F5] rounded-full px-2 py-1">
                    <button
                      onClick={() => updateQty(selectedItem.id, -1)}
                      className="w-7 h-7 rounded-full bg-white flex items-center justify-center"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="text-sm font-bold w-5 text-center tabular-nums">
                      {cart[selectedItem.id] || 0}
                    </span>
                    <button
                      disabled={!selectedItem.available}
                      onClick={() => updateQty(selectedItem.id, 1)}
                      className="w-7 h-7 rounded-full text-white flex items-center justify-center disabled:bg-gray-300"
                      style={
                        selectedItem.available
                          ? { backgroundColor: accent }
                          : undefined
                      }
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Drawer Nota al Mesero */}
        {showNote && (
          <div className="fixed inset-0 z-40 bg-black/40 flex items-end sm:items-center justify-center">
            <div className="w-full max-w-md bg-white rounded-t-[28px] sm:rounded-[28px] p-6 max-h-[85vh] flex flex-col">
              <div className="flex items-center justify-between pb-3 border-b border-gray-100">
                <div>
                  <h2 className="text-lg font-extrabold">{t.noteTitle}</h2>
                  {mesa && (
                    <p className="text-xs text-gray-500">
                      {t.table} {mesa}
                    </p>
                  )}
                </div>
                <button
                  onClick={() => setShowNote(false)}
                  className="w-9 h-9 rounded-full bg-[#F2F3F5] flex items-center justify-center"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto py-4 space-y-3">
                {cartEntries.length === 0 ? (
                  <p className="text-sm text-gray-400 text-center py-8">
                    {t.noteEmpty}
                  </p>
                ) : (
                  cartEntries.map(({ item, qty }) => (
                    <div
                      key={item.id}
                      className="flex items-center justify-between bg-[#F2F3F5] rounded-2xl p-3"
                    >
                      <div className="min-w-0 pr-2">
                        <p className="text-sm font-bold truncate">
                          {getName(item)}
                        </p>
                        <p className="text-xs text-gray-500 tabular-nums">
                          {formatCLP(item.price)} × {qty}
                        </p>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          onClick={() => updateQty(item.id, -1)}
                          className="w-7 h-7 rounded-full bg-white flex items-center justify-center"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="text-sm font-bold w-4 text-center">
                          {qty}
                        </span>
                        <button
                          onClick={() => updateQty(item.id, 1)}
                          className="w-7 h-7 rounded-full text-white flex items-center justify-center"
                          style={{ backgroundColor: accent }}
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>

              {cartEntries.length > 0 && (
                <div className="pt-4 border-t border-gray-100">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm text-gray-500">{t.totalEst}</span>
                    <span className="text-xl font-extrabold tabular-nums">
                      {formatCLP(cartTotal)}
                    </span>
                  </div>
                  <p className="text-xs text-gray-400 mb-3">{t.showWaiter}</p>
                  <button
                    onClick={() => setCart({})}
                    className="w-full py-2.5 rounded-full bg-[#F2F3F5] text-sm font-semibold text-gray-700"
                  >
                    {t.clear}
                  </button>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

/* ==================== PANEL ADMIN (/admin) ==================== */
function AdminView({ localInfo, setLocalInfo, items, setItems }) {
  const [editing, setEditing] = useState(null);
  const publicUrl =
    typeof window !== "undefined"
      ? `${window.location.origin}/`
      : "https://dalai-lomo-demo.vercel.app/";
  const qrImgUrl = `https://api.qrserver.com/v1/create-qr-code/?size=240x240&data=${encodeURIComponent(
    publicUrl
  )}`;

  const toggleAvailable = (id) => {
    setItems((prev) =>
      prev.map((i) => (i.id === id ? { ...i, available: !i.available } : i))
    );
  };

  const deleteItem = (id) => {
    setItems((prev) => prev.filter((i) => i.id !== id));
  };

  const saveItem = (e) => {
    e.preventDefault();
    if (!editing.name_es?.trim()) return;
    if (editing.id) {
      setItems((prev) =>
        prev.map((i) => (i.id === editing.id ? editing : i))
      );
    } else {
      setItems((prev) => [
        { ...editing, id: Date.now() },
        ...prev,
      ]);
    }
    setEditing(null);
  };

  const handleImageUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setEditing((prev) => ({ ...prev, image: reader.result }));
    };
    reader.readAsDataURL(file);
  };

  const restoreDefaults = () => {
    setLocalInfo(INITIAL_LOCAL);
    setItems(INITIAL_ITEMS);
    localStorage.removeItem(STORAGE_KEY);
  };

  return (
    <div className="min-h-screen bg-[#F7F8FA] text-[#111827] font-sans pb-16">
      <header className="bg-white border-b border-gray-200 px-5 py-4 sticky top-0 z-20">
        <div className="max-w-4xl mx-auto flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div
              className="w-9 h-9 rounded-xl text-white flex items-center justify-center font-bold"
              style={{ backgroundColor: localInfo.accent }}
            >
              <Settings className="w-4 h-4" />
            </div>
            <div>
              <h1 className="font-extrabold text-base leading-tight">
                Panel Admin · {localInfo.nombre}
              </h1>
              <p className="text-xs text-gray-500">
                Cambios guardados automáticamente en este navegador
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <a
              href="/"
              className="px-3.5 py-2 rounded-full bg-[#F2F3F5] text-xs font-semibold flex items-center gap-1.5"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              Ver carta cliente
            </a>
            <button
              onClick={restoreDefaults}
              className="px-3.5 py-2 rounded-full bg-[#F2F3F5] text-xs font-semibold flex items-center gap-1.5"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Restaurar
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-5 py-6 space-y-6">
        {/* Configuración y QR Eterno */}
        <div className="grid md:grid-cols-3 gap-5">
          <div className="md:col-span-2 bg-white rounded-2xl p-5 border border-gray-200 space-y-3">
            <h2 className="font-bold text-sm">Datos del local</h2>
            <div className="grid sm:grid-cols-2 gap-3">
              <label className="block">
                <span className="text-xs text-gray-500">Nombre</span>
                <input
                  value={localInfo.nombre}
                  onChange={(e) =>
                    setLocalInfo((p) => ({ ...p, nombre: e.target.value }))
                  }
                  className="mt-1 w-full rounded-xl bg-[#F2F3F5] px-3 py-2 text-sm outline-none"
                />
              </label>
              <label className="block">
                <span className="text-xs text-gray-500">Color principal</span>
                <div className="mt-1 flex items-center gap-2">
                  <input
                    type="color"
                    value={localInfo.accent}
                    onChange={(e) =>
                      setLocalInfo((p) => ({ ...p, accent: e.target.value }))
                    }
                    className="w-10 h-9 rounded-lg border-0 bg-transparent cursor-pointer"
                  />
                  <input
                    value={localInfo.accent}
                    onChange={(e) =>
                      setLocalInfo((p) => ({ ...p, accent: e.target.value }))
                    }
                    className="flex-1 rounded-xl bg-[#F2F3F5] px-3 py-2 text-sm outline-none"
                  />
                </div>
              </label>
            </div>
            <label className="block">
              <span className="text-xs text-gray-500">Dirección</span>
              <input
                value={localInfo.direccion}
                onChange={(e) =>
                  setLocalInfo((p) => ({ ...p, direccion: e.target.value }))
                }
                className="mt-1 w-full rounded-xl bg-[#F2F3F5] px-3 py-2 text-sm outline-none"
              />
            </label>
          </div>

          <div className="bg-white rounded-2xl p-5 border border-gray-200 flex flex-col items-center text-center">
            <div className="flex items-center gap-1.5 font-bold text-sm mb-2">
              <QrCode className="w-4 h-4" />
              QR Eterno
            </div>
            <img
              src={qrImgUrl}
              alt="QR del menú"
              className="w-32 h-32 rounded-xl border border-gray-100 p-1"
            />
            <p className="text-[11px] text-gray-400 mt-2 break-all">
              {publicUrl}
            </p>
            <a
              href={qrImgUrl}
              download="qr-dalai-lomo.png"
              target="_blank"
              rel="noreferrer"
              className="mt-3 px-4 py-1.5 rounded-full text-xs font-semibold text-white flex items-center gap-1.5"
              style={{ backgroundColor: localInfo.accent }}
            >
              <Download className="w-3.5 h-3.5" />
              Descargar QR
            </a>
          </div>
        </div>

        {/* Lista de Platos */}
        <div className="bg-white rounded-2xl p-5 border border-gray-200">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-bold text-sm">
              Platos ({items.length})
            </h2>
            <button
              onClick={() =>
                setEditing({
                  cat: "lomos",
                  name_es: "",
                  name_en: "",
                  name_pt: "",
                  desc_es: "",
                  desc_en: "",
                  desc_pt: "",
                  price: 8500,
                  available: true,
                  featured: false,
                  image: "",
                })
              }
              className="px-4 py-2 rounded-full text-xs font-semibold text-white flex items-center gap-1.5"
              style={{ backgroundColor: localInfo.accent }}
            >
              <Plus className="w-3.5 h-3.5" />
              Nuevo plato
            </button>
          </div>

          <div className="space-y-2.5">
            {items.map((item) => (
              <div
                key={item.id}
                className="flex flex-wrap items-center justify-between gap-3 bg-[#F7F8FA] rounded-xl p-3"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-11 h-11 rounded-full bg-white overflow-hidden flex items-center justify-center border border-gray-200 shrink-0">
                    {item.image ? (
                      <img
                        src={item.image}
                        alt={item.name_es}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <ImageIcon className="w-4 h-4 text-gray-300" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-bold truncate">{item.name_es}</p>
                    <p className="text-xs text-gray-500 tabular-nums">
                      {formatCLP(item.price)} · {item.cat}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => toggleAvailable(item.id)}
                    className={`px-3 py-1.5 rounded-full text-xs font-semibold transition ${
                      item.available
                        ? "bg-emerald-100 text-emerald-700"
                        : "bg-gray-200 text-gray-600"
                    }`}
                  >
                    {item.available ? "Disponible" : "Agotado"}
                  </button>
                  <button
                    onClick={() => setEditing({ ...item })}
                    className="p-2 rounded-full bg-white border border-gray-200 text-gray-600"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => deleteItem(item.id)}
                    className="p-2 rounded-full bg-white border border-gray-200 text-rose-500"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </main>

      {/* Modal Edición */}
      {editing && (
        <div className="fixed inset-0 z-40 bg-black/40 flex items-center justify-center p-4">
          <form
            onSubmit={saveItem}
            className="w-full max-w-lg bg-white rounded-2xl p-6 max-h-[90vh] overflow-y-auto space-y-3"
          >
            <div className="flex items-center justify-between pb-2 border-b border-gray-100">
              <h3 className="font-extrabold text-base">
                {editing.id ? "Editar plato" : "Nuevo plato"}
              </h3>
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="p-1.5 rounded-full bg-[#F2F3F5]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid sm:grid-cols-2 gap-3">
              <label className="block">
                <span className="text-xs text-gray-500">Categoría</span>
                <select
                  value={editing.cat}
                  onChange={(e) =>
                    setEditing((p) => ({ ...p, cat: e.target.value }))
                  }
                  className="mt-1 w-full rounded-xl bg-[#F2F3F5] px-3 py-2 text-sm outline-none"
                >
                  {INITIAL_CATEGORIES.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.es}
                    </option>
                  ))}
                </select>
              </label>
              <label className="block">
                <span className="text-xs text-gray-500">Precio (CLP)</span>
                <input
                  type="number"
                  value={editing.price}
                  onChange={(e) =>
                    setEditing((p) => ({
                      ...p,
                      price: Number(e.target.value) || 0,
                    }))
                  }
                  className="mt-1 w-full rounded-xl bg-[#F2F3F5] px-3 py-2 text-sm outline-none"
                />
              </label>
            </div>

            <label className="block">
              <span className="text-xs text-gray-500">Nombre (ES) *</span>
              <input
                required
                value={editing.name_es}
                onChange={(e) =>
                  setEditing((p) => ({ ...p, name_es: e.target.value }))
                }
                className="mt-1 w-full rounded-xl bg-[#F2F3F5] px-3 py-2 text-sm outline-none"
              />
            </label>
            <div className="grid sm:grid-cols-2 gap-3">
              <label className="block">
                <span className="text-xs text-gray-500">Nombre (EN)</span>
                <input
                  value={editing.name_en}
                  onChange={(e) =>
                    setEditing((p) => ({ ...p, name_en: e.target.value }))
                  }
                  className="mt-1 w-full rounded-xl bg-[#F2F3F5] px-3 py-2 text-sm outline-none"
                />
              </label>
              <label className="block">
                <span className="text-xs text-gray-500">Nombre (PT)</span>
                <input
                  value={editing.name_pt}
                  onChange={(e) =>
                    setEditing((p) => ({ ...p, name_pt: e.target.value }))
                  }
                  className="mt-1 w-full rounded-xl bg-[#F2F3F5] px-3 py-2 text-sm outline-none"
                />
              </label>
            </div>

            <label className="block">
              <span className="text-xs text-gray-500">Descripción (ES)</span>
              <textarea
                rows={2}
                value={editing.desc_es}
                onChange={(e) =>
                  setEditing((p) => ({ ...p, desc_es: e.target.value }))
                }
                className="mt-1 w-full rounded-xl bg-[#F2F3F5] px-3 py-2 text-sm outline-none"
              />
            </label>

            <label className="block">
              <span className="text-xs text-gray-500">
                Foto (URL o subir archivo)
              </span>
              <input
                placeholder="https://... o /images/lomito.jpg"
                value={editing.image}
                onChange={(e) =>
                  setEditing((p) => ({ ...p, image: e.target.value }))
                }
                className="mt-1 w-full rounded-xl bg-[#F2F3F5] px-3 py-2 text-sm outline-none"
              />
              <input
                type="file"
                accept="image/*"
                onChange={handleImageUpload}
                className="mt-2 text-xs text-gray-500"
              />
            </label>

            <div className="flex justify-end gap-2 pt-3 border-t border-gray-100">
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="px-4 py-2 rounded-full bg-[#F2F3F5] text-xs font-semibold"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-full text-xs font-semibold text-white flex items-center gap-1.5"
                style={{ backgroundColor: localInfo.accent }}
              >
                <Check className="w-3.5 h-3.5" />
                Guardar
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}