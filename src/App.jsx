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
  UploadCloud,
} from "lucide-react";
import { supabase } from "./supabaseClient";

const LOCAL_SLUG = "dalai-lomo";

const INITIAL_LOCAL = {
  slug: LOCAL_SLUG,
  nombre: "Dalai Lomo",
  direccion: "Ramón Carnicer 95, Providencia",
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

const SEED_ITEMS = [
  {
    local_slug: LOCAL_SLUG,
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
    local_slug: LOCAL_SLUG,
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
    local_slug: LOCAL_SLUG,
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
    local_slug: LOCAL_SLUG,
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
    local_slug: LOCAL_SLUG,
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
    local_slug: LOCAL_SLUG,
    cat: "acompanamientos",
    name_es: "Chorrillana Normal",
    name_en: "Classic Chorrillana",
    name_pt: "Chorrillana Clássica",
    desc_es: "Dos hamburguesas, champiñones, papas fritas, cebolla frita, huevos fritos, pan y mayo.",
    desc_en: "Two patties, mushrooms, fries, fried onions, fried eggs, bread and mayo.",
    desc_pt: "Dois hambúrgueres, cogumelos, batata frita, cebola frita, ovos fritos, pão e maionese.",
    price: 14700,
    available: true,
    featured: true,
    image: "",
  },
  {
    local_slug: LOCAL_SLUG,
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
    local_slug: LOCAL_SLUG,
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
    totalEst: "Total estimado",
    clear: "Limpiar",
    showWaiter: "Muestra esta pantalla al garzón para pedir.",
    noResults: "No encontramos platos con esa búsqueda.",
    currencyNote: "",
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
    totalEst: "Estimated total",
    clear: "Clear",
    showWaiter: "Show this screen to your waiter to order.",
    noResults: "No dishes match your search.",
    currencyNote: "Prices in USD are approximate. Payment is charged in CLP.",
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
    totalEst: "Total estimado",
    clear: "Limpar",
    showWaiter: "Mostre esta tela ao garçom para fazer seu pedido.",
    noResults: "Nenhum prato encontrado.",
    currencyNote: "Valores em BRL são referenciais. A cobrança no local é em CLP.",
  },
};

const FLAGS = [
  { code: "es", label: "ES", flag: "🇨🇱" },
  { code: "en", label: "EN", flag: "🇺🇸" },
  { code: "pt", label: "PT", flag: "🇧🇷" },
];

const EXCHANGE_RATES = {
  es: { rate: 1, currency: "CLP", locale: "es-CL", decimals: 0 },
  en: { rate: 950, currency: "USD", locale: "en-US", decimals: 2 },
  pt: { rate: 170, currency: "BRL", locale: "pt-BR", decimals: 2 },
};

const formatCLP = (amount) =>
  new Intl.NumberFormat("es-CL", {
    style: "currency",
    currency: "CLP",
    maximumFractionDigits: 0,
  }).format(amount || 0);

const formatPrice = (amountCLP, lang = "es") => {
  const cfg = EXCHANGE_RATES[lang] || EXCHANGE_RATES.es;
  const converted = (amountCLP || 0) / cfg.rate;

  return new Intl.NumberFormat(cfg.locale, {
    style: "currency",
    currency: cfg.currency,
    minimumFractionDigits: cfg.decimals,
    maximumFractionDigits: cfg.decimals,
  }).format(converted);
};

export default function App() {
  const [pathname, setPathname] = useState(
    typeof window !== "undefined" ? window.location.pathname : "/"
  );
  const [searchParams, setSearchParams] = useState(
    typeof window !== "undefined"
      ? new URLSearchParams(window.location.search)
      : new URLSearchParams()
  );

  const isAdminRoute =
    pathname.startsWith("/admin") || searchParams.get("modo") === "admin";
  const mesa = searchParams.get("mesa");

  const [localInfo, setLocalInfo] = useState(INITIAL_LOCAL);
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    const [{ data: localData }, { data: platosData }] = await Promise.all([
      supabase.from("locales").select("*").eq("slug", LOCAL_SLUG).maybeSingle(),
      supabase
        .from("platos")
        .select("*")
        .eq("local_slug", LOCAL_SLUG)
        .order("id", { ascending: true }),
    ]);

    if (localData) setLocalInfo(localData);
    if (platosData) setItems(platosData);
    setLoading(false);
  };

  useEffect(() => {
    fetchData();

    // Suscripción en tiempo real a cambios en Supabase
    const channel = supabase
      .channel("qr-eterno-realtime")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "platos" },
        () => fetchData()
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "locales" },
        () => fetchData()
      )
      .subscribe();

    const onPop = () => {
      setPathname(window.location.pathname);
      setSearchParams(new URLSearchParams(window.location.search));
    };
    window.addEventListener("popstate", onPop);

    return () => {
      supabase.removeChannel(channel);
      window.removeEventListener("popstate", onPop);
    };
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center text-sm text-gray-700">
        Cargando carta...
      </div>
    );
  }

  if (isAdminRoute) {
    return (
      <AdminView
        localInfo={localInfo}
        setLocalInfo={setLocalInfo}
        items={items}
        refresh={fetchData}
      />
    );
  }

  return <ClientView localInfo={localInfo} items={items} mesa={mesa} />;
}

/* ==================== VISTA CLIENTE (QR PÚBLICO) ==================== */
function ClientView({ localInfo, items, mesa }) {
  const [lang, setLang] = useState("es");
  const [activeCat, setActiveCat] = useState("popular");
  const [query, setQuery] = useState("");
  const [selectedItem, setSelectedItem] = useState(null);
  const [cart, setCart] = useState({});
  const [showNote, setShowNote] = useState(false);
  const [starredIds, setStarredIds] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("starred_items") || "[]");
    } catch {
      return [];
    }
  });
  const [localStarCounts, setLocalStarCounts] = useState({});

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
  const cartTotal = cartEntries.reduce(
    (sum, e) => sum + e.item.price * e.qty,
    0
  );

  const updateQty = (id, delta) => {
    setCart((prev) => ({
      ...prev,
      [id]: Math.max(0, (prev[id] || 0) + delta),
    }));
  };

  const handleStar = async (e, item) => {
    e.stopPropagation();
    if (starredIds.includes(item.id)) return;

    const currentVotes = localStarCounts[item.id] ?? item.stars ?? 0;
    const nextStars = currentVotes + 1;

    const updated = [...starredIds, item.id];
    setStarredIds(updated);
    setLocalStarCounts((prev) => ({ ...prev, [item.id]: nextStars }));
    localStorage.setItem("starred_items", JSON.stringify(updated));

    await supabase.from("platos").update({ stars: nextStars }).eq("id", item.id);
  };

  return (
    <div className="min-h-screen bg-white text-[#111827] font-sans">
      <div className="mx-auto max-w-md min-h-screen bg-white pb-24">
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
                    <span className="text-xl leading-none">{f.flag}</span>
                    <span className="hidden sm:inline">{f.label}</span>
                  </button>
                ))}
              </div>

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

        {/* TÍTULO EN 2 LÍNEAS */}
        <section className="px-5 pt-5 pb-3 text-center">
          <h1 className="text-[30px] leading-[1.12] tracking-tight font-normal text-[#111827]">
            {t.heroTop}
            <br />
            <span className="font-extrabold">{t.heroSub}</span>
          </h1>
          <p className="text-xs text-gray-400 mt-1.5">{localInfo.direccion}</p>
        </section>

        {/* BUSCADOR */}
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
{/* BANNER PROMOCIONAL (PLAN MARCA PRO) */}
<section className="px-5 pb-3">
  <div className="relative rounded-[22px] overflow-hidden shadow-sm border border-gray-100 bg-[#F2F3F5]">
    <img
      src="/banner-promo.jpg"
      alt="Promoción destacada"
      className="w-full h-36 sm:h-40 object-cover"
    />
  </div>
</section>
        {/* CÁPSULAS AL BORDE + DESTACADOS PRIMERO */}
        <section className="py-2.5">
          <div className="flex gap-2.5 overflow-x-auto px-5 pb-2">
            {[
              { id: "popular", label: t.popular },
              { id: "all", label: t.all },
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
                  className={`px-4 py-2 rounded-full text-sm font-bold transition whitespace-nowrap shrink-0 ${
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

        {/* GRILLA DE PLATOS */}
        <section className="px-5 pt-2">
          {filteredItems.length === 0 ? (
            <p className="text-center text-sm text-gray-400 py-12">
              {t.noResults}
            </p>
          ) : (
            <div className="grid grid-cols-2 gap-3.5">
              {filteredItems.map((item) => {
                const isStarred = starredIds.includes(item.id);
                const votes = localStarCounts[item.id] ?? item.stars ?? 0;
                const rating = Math.min(5.0, 4.3 + votes * 0.05);
                const fillPercent = (rating / 5) * 100;

                return (
                  <article
                    key={item.id}
                    onClick={() => setSelectedItem(item)}
                    className={`relative bg-[#F2F3F5] rounded-[24px] p-3.5 flex flex-col justify-between cursor-pointer transition active:scale-[0.98] ${
                      !item.available ? "opacity-60" : ""
                    }`}
                  >
                    <button
                      type="button"
                      onClick={(e) => handleStar(e, item)}
                      className={`absolute top-2.5 right-2.5 z-10 w-8 h-8 rounded-full bg-white/90 shadow-sm flex items-center justify-center transition ${
                        isStarred
                          ? "text-amber-500 scale-110"
                          : "text-gray-400 hover:text-amber-400"
                      }`}
                      title="Recomendar plato"
                    >
                      <span className="text-lg leading-none">
                        {isStarred ? "★" : "☆"}
                      </span>
                    </button>

                    <div className="mx-auto my-2 w-24 h-24 rounded-full bg-white shadow-sm overflow-hidden flex items-center justify-center border-2 border-white">
                      {item.image ? (
                        <img
                          src={item.image}
                          alt={getName(item)}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <span className="text-[11px] font-semibold text-gray-700 text-center px-2">
                          {localInfo.nombre}
                        </span>
                      )}
                    </div>

                    <div className="flex items-center justify-center gap-1 mt-1 text-xs font-semibold text-gray-700">
                      <div className="relative inline-block leading-none tracking-tighter">
                        <span className="text-gray-300">★★★★★</span>
                        <span
                          className="absolute top-0 left-0 overflow-hidden whitespace-nowrap text-amber-400"
                          style={{ width: `${fillPercent}%` }}
                        >
                          ★★★★★
                        </span>
                      </div>
                      <span>{rating.toFixed(1)}</span>
                    </div>

                    <div className="mt-2">
                      <h3 className="text-[16px] font-extrabold leading-snug line-clamp-2 min-h-[42px] text-[#111827]">
                        {getName(item)}
                      </h3>
                      <p className="text-[13px] font-medium text-gray-500 line-clamp-1 mt-0.5">
                        {item.available ? t.available : t.soldOut}
                      </p>

                      <div className="flex items-center justify-between mt-3">
                        <span className="text-[18px] font-black tabular-nums text-[#111827]">
                          {formatPrice(item.price, lang)}
                        </span>
                        <button
                          type="button"
                          disabled={!item.available}
                          onClick={(e) => {
                            e.stopPropagation();
                            updateQty(item.id, 1);
                          }}
                          className="w-9 h-9 rounded-full text-white flex items-center justify-center shadow-sm disabled:bg-gray-300"
                          style={
                            item.available ? { backgroundColor: accent } : undefined
                          }
                        >
                          <Plus className="w-5 h-5" />
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>

        {/* MODAL DETALLE PLATO */}
        {selectedItem && (
          <div className="fixed inset-0 z-40 bg-black/40 flex items-end sm:items-center justify-center p-0 sm:p-4">
            <div className="w-full max-w-md bg-white rounded-t-[28px] sm:rounded-[28px] p-6">
              <div className="flex items-center justify-between mb-3">
                <button
                  onClick={() => setSelectedItem(null)}
                  className="w-9 h-9 rounded-full bg-[#F2F3F5] flex items-center justify-center"
                >
                  <ArrowLeft className="w-4 h-4" />
                </button>
                <span className="text-xs font-semibold text-gray-900">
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
                  <span className="text-xs font-semibold text-gray-700">
                    {localInfo.nombre}
                  </span>
                )}
              </div>

              <h2 className="text-2xl font-extrabold text-center mt-2 text-gray-900">
                {getName(selectedItem)}
              </h2>
              <p className="text-sm text-gray-500 text-center mt-2 leading-relaxed">
                {getDesc(selectedItem)}
              </p>

              <div className="flex items-center justify-between mt-6 pt-4 border-t border-gray-100">
                <span className="text-2xl font-black tabular-nums">
                  {formatPrice(selectedItem.price, lang)}
                </span>
                <div className="flex items-center gap-2 bg-[#F2F3F5] rounded-full px-2 py-1">
                  <button
                    onClick={() => updateQty(selectedItem.id, -1)}
                    className="w-8 h-8 rounded-full bg-white flex items-center justify-center"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="text-sm font-bold w-6 text-center tabular-nums">
                    {cart[selectedItem.id] || 0}
                  </span>
                  <button
                    disabled={!selectedItem.available}
                    onClick={() => updateQty(selectedItem.id, 1)}
                    className="w-8 h-8 rounded-full text-white flex items-center justify-center disabled:bg-gray-300"
                    style={
                      selectedItem.available
                        ? { backgroundColor: accent }
                        : undefined
                    }
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* MODAL NOTA AL MESERO */}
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
                  <p className="text-sm text-gray-700 text-center py-8">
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
                          {formatPrice(item.price, lang)} × {qty}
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
                      {formatPrice(cartTotal, lang)}
                    </span>
                  </div>
                  <p className="text-xs text-gray-400 mb-3">{t.showWaiter}</p>
                  {lang !== "es" && (
                    <p className="text-[11px] font-medium text-amber-700 bg-amber-50 border border-amber-200 rounded-xl px-3 py-2 mb-3">
                      {t.currencyNote}
                    </p>
                  )}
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
function AdminView({ localInfo, setLocalInfo, items, refresh }) {
  const [editing, setEditing] = useState(null);
  const [saving, setSaving] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [session, setSession] = useState(null);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [authError, setAuthError] = useState("");
  const [authLoading, setAuthLoading] = useState(true);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setAuthLoading(false);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
    });

    return () => subscription.unsubscribe();
  }, []);

  const publicUrl =
    typeof window !== "undefined"
      ? `${window.location.origin}/`
      : "https://dalailomo.linajestudio.cl/";

  const qrImgUrl = `https://api.qrserver.com/v1/create-qr-code/?size=240x240&data=${encodeURIComponent(
    publicUrl
  )}`;

  // 1. Buscador corregido (fuera del if (!session) y usando item.cat)
  const filteredItems = items.filter((item) => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return true;
    return (
      (item.name_es || "").toLowerCase().includes(q) ||
      (item.cat || "").toLowerCase().includes(q)
    );
  });

  const handleLogin = async (e) => {
    e.preventDefault();
    setAuthError("");
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    if (error) setAuthError("Correo o contraseña incorrectos.");
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
  };

  // 2. Descarga automática del QR en PNG
  const handleDownloadQR = async (url, filename = "qr-menu.png") => {
    try {
      const response = await fetch(url);
      const blob = await response.blob();
      const blobUrl = URL.createObjectURL(blob);

      const link = document.createElement("a");
      link.href = blobUrl;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      setTimeout(() => URL.revokeObjectURL(blobUrl), 1000);
    } catch (error) {
      window.open(url, "_blank", "noopener,noreferrer");
    }
  };

  const saveLocalField = async (patch) => {
    setLocalInfo((prev) => ({ ...prev, ...patch }));
    await supabase.from("locales").update(patch).eq("slug", LOCAL_SLUG);
  };

  const toggleAvailable = async (item) => {
    await supabase
      .from("platos")
      .update({ available: !item.available })
      .eq("id", item.id);
    refresh();
  };

  const deleteItem = async (id) => {
    await supabase.from("platos").delete().eq("id", id);
    refresh();
  };

  const seedMenu = async () => {
    setSaving(true);
    await supabase.from("platos").insert(SEED_ITEMS);
    await refresh();
    setSaving(false);
  };

  const saveItem = async (e) => {
    e.preventDefault();
    if (!editing.name_es?.trim()) return;
    setSaving(true);
    const payload = {
      local_slug: LOCAL_SLUG,
      cat: editing.cat,
      name_es: editing.name_es,
      name_en: editing.name_en || "",
      name_pt: editing.name_pt || "",
      desc_es: editing.desc_es || "",
      desc_en: editing.desc_en || "",
      desc_pt: editing.desc_pt || "",
      price: Number(editing.price) || 0,
      available: editing.available ?? true,
      featured: editing.featured ?? false,
      image: editing.image || "",
    };

    if (editing.id) {
      await supabase.from("platos").update(payload).eq("id", editing.id);
    } else {
      await supabase.from("platos").insert([payload]);
    }
    setEditing(null);
    setSaving(false);
    refresh();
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

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F7F8FA] text-gray-600 font-semibold">
        Verificando sesión...
      </div>
    );
  }

  if (!session) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F7F8FA] px-4">
        <form
          onSubmit={handleLogin}
          className="w-full max-w-sm bg-white border border-gray-200 rounded-2xl p-6 shadow-sm space-y-4"
          style={{ textAlign: "left" }}
        >
          <div>
            <h1 className="text-xl font-black text-gray-900">Panel Admin</h1>
            <p className="text-xs text-gray-500 mt-1">
              Ingresa con tu correo y contraseña para editar tu carta.
            </p>
          </div>

          {authError && (
            <p className="text-xs font-semibold text-red-600 bg-red-50 px-3 py-2 rounded-lg">
              {authError}
            </p>
          )}

          <div>
            <label className="block text-xs font-bold text-gray-700 mb-1">
              Correo
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@tulocal.cl"
              className="w-full px-3 py-2.5 rounded-xl border border-gray-300 text-sm focus:outline-none focus:border-black"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-700 mb-1">
              Contraseña
            </label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full px-3 py-2.5 rounded-xl border border-gray-300 text-sm focus:outline-none focus:border-black"
            />
          </div>

          <button
            type="submit"
            className="w-full py-3 rounded-xl bg-black text-white font-bold text-sm hover:bg-gray-800 transition"
          >
            Ingresar al panel
          </button>
        </form>
      </div>
    );
  }

  return (
    <div
      className="min-h-screen bg-[#F7F8FA] text-[#111827] font-sans pb-16"
      style={{ textAlign: "left" }}
    >
      <header className="sticky top-0 z-20 bg-white border-b border-gray-200 px-4 py-3 flex items-center justify-between gap-2">
        <h1 className="text-lg font-extrabold text-gray-900 truncate">
          Panel Admin · {localInfo?.nombre || "Mi Local"}
        </h1>

        <div className="flex items-center gap-2 shrink-0">
          <a
            href={`https://wa.me/56939566653?text=${encodeURIComponent(
              `Hola! Necesito ayuda con el panel admin de ${
                localInfo?.nombre || "mi carta digital"
              }.`
            )}`}
            target="_blank"
            rel="noreferrer"
            className="px-3 py-2 rounded-full bg-emerald-50 text-emerald-700 hover:bg-emerald-100 text-xs font-bold transition whitespace-nowrap"
          >
            Soporte
          </a>

          <button
            onClick={handleLogout}
            className="px-3 py-2 rounded-full bg-red-50 text-red-600 hover:bg-red-100 text-xs font-bold transition whitespace-nowrap"
          >
            Salir
          </button>

          <a
            href={publicUrl}
            target="_blank"
            rel="noreferrer"
            className="px-3 py-2 rounded-full bg-gray-100 text-gray-900 hover:bg-gray-200 text-xs font-bold transition whitespace-nowrap"
          >
            Ver carta cliente
          </a>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-5 py-6 space-y-6">
        <div className="grid md:grid-cols-3 gap-5">
          <div className="md:col-span-2 bg-white rounded-2xl p-5 border border-gray-200 space-y-3">
            <h2 className="font-bold text-sm">Datos del local</h2>
            <div className="grid sm:grid-cols-2 gap-3">
              <label className="block">
                <span className="text-xs text-gray-500">Nombre</span>
                <input
                  value={localInfo.nombre}
                  onChange={(e) => saveLocalField({ nombre: e.target.value })}
                  className="mt-1 w-full rounded-xl bg-[#F2F3F5] px-3 py-2 text-sm outline-none"
                />
              </label>
              <label className="block">
                <span className="text-xs text-gray-500">Color principal</span>
                <div className="mt-1 flex items-center gap-2">
                  <input
                    type="color"
                    value={localInfo.accent}
                    onChange={(e) => saveLocalField({ accent: e.target.value })}
                    className="w-10 h-9 rounded-lg border-0 bg-transparent cursor-pointer"
                  />
                  <input
                    value={localInfo.accent}
                    onChange={(e) => saveLocalField({ accent: e.target.value })}
                    className="flex-1 rounded-xl bg-[#F2F3F5] px-3 py-2 text-sm outline-none"
                  />
                </div>
              </label>
            </div>
            <label className="block">
              <span className="text-xs text-gray-500">Dirección</span>
              <input
                value={localInfo.direccion || ""}
                onChange={(e) => saveLocalField({ direccion: e.target.value })}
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
            <button
              type="button"
              onClick={() =>
                handleDownloadQR(
                  qrImgUrl,
                  `qr-${(localInfo?.nombre || "menu")
                    .toLowerCase()
                    .replace(/\s+/g, "-")}.png`
                )
              }
              className="mt-3 px-4 py-2 rounded-full text-xs font-semibold text-white flex items-center gap-1.5"
              style={{ backgroundColor: localInfo.accent }}
            >
              <Download className="w-3.5 h-3.5" />
              Descargar QR (PNG)
            </button>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-gray-200">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
            <h2 className="font-bold text-sm text-gray-900">
              Platos ({filteredItems.length})
            </h2>
            <div className="flex items-center gap-2">
              {items.length === 0 && (
                <button
                  disabled={saving}
                  onClick={seedMenu}
                  className="px-4 py-2 rounded-full text-xs font-semibold bg-[#F2F3F5] text-[#111827] flex items-center gap-1.5"
                >
                  <UploadCloud className="w-3.5 h-3.5" />
                  Cargar menú inicial a Supabase
                </button>
              )}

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
          </div>

          <div className="mb-4">
            <input
              type="search"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="🔍 Buscar plato o categoría..."
              className="w-full px-4 py-3 rounded-xl bg-white border border-gray-300 text-sm text-gray-900 focus:outline-none focus:border-black shadow-sm"
            />
          </div>

          <div className="space-y-2.5">
            {filteredItems.map((item) => (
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
                      <ImageIcon className="w-4 h-4 text-gray-700" />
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
                    onClick={() => toggleAvailable(item)}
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
                disabled={saving}
                className="px-5 py-2 rounded-full text-xs font-semibold text-white flex items-center gap-1.5"
                style={{ backgroundColor: localInfo.accent }}
              >
                <Check className="w-3.5 h-3.5" />
                {saving ? "Guardando..." : "Guardar"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}