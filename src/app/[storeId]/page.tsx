'use client';

import { useEffect, useState, Suspense, useRef, use } from 'react';
import { useRouter } from 'next/navigation';
import { useAppContext } from '@/hooks/useAppContext';
import { MenuProvider, useMenu } from '@/infrastructure/context/MenuContext';
import { LayoutProvider } from '@/infrastructure/context/LayoutContext';
import { MenuHeader, CategoryList, ProductList, FeaturedProducts, PromotionalProducts } from '@/components/menu';
import { SearchBar } from '@/components/ui/SearchBar';
import { FilterBar } from '@/components/ui/FilterBar';
import { ResultsStats } from '@/components/ui/ResultsStats';

import { TableActions } from '@/components/menu/TableActions';
import { OrderSummary } from '@/components/menu/OrderSummary';
import { NotFound } from '@/components/ui/NotFound';
import { FloatingCartButton } from '@/components/ui/FloatingCartButton';

import { StoreHeader } from '@/components/menu/StoreHeader';
import { useContainer } from '@/infrastructure/di';
import { Category } from '@/domain/entities/Category';
import { Product } from '@/domain/entities/Product';
import { StoreStatusProvider } from '@/infrastructure/context/StoreStatusContext';
import { useCartStore } from '@/store/cart-store';
import { useTranslation } from 'react-i18next';

interface MenuLocales {
  available: string[];
  primary: string;
  is_multilingual?: boolean;
  current?: string;
  currency?: string;
}

// Componente de carregamento para o Suspense
function MenuLoading() {
  const { t } = useTranslation();

  return (
    <div className="flex items-center justify-center min-h-screen">
      <div className="text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-amber-500 mx-auto"></div>
        <p className="mt-4 text-gray-600">{t('menu_page.loading')}</p>
      </div>
    </div>
  );
}

interface StorePageProps {
  params: Promise<{
    storeId: string;
  }>;
}

// Componente principal envolvido em Suspense
export default function StorePageWrapper({ params }: StorePageProps) {
  const resolvedParams = use(params);
  console.log('Renderizando StorePageWrapper', resolvedParams);
  return (
    <Suspense fallback={<MenuLoading />}>
      <MenuPage storeId={resolvedParams.storeId} />
    </Suspense>
  );
}

function MenuPage({ storeId }: { storeId: string }) {
  console.log('Renderizando MenuPage - Início', storeId);
  const router = useRouter();

  // Todos os hooks devem ser declarados incondicionalmente
  const { data, isLoading: contextLoading, error: contextError, isValid } = useAppContext();
  const { menuRepository } = useContainer();
  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [selectedCategoryId, setSelectedCategoryId] = useState<number | null>(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [cartItemsCount, setCartItemsCount] = useState(0);
  const [showOrderSummary, setShowOrderSummary] = useState(false);
  const [tenantData, setTenantData] = useState<{
    id?: number;
    uuid?: string;
    name?: string;
    url?: string;
    logo?: string | null;
    opening_hours?: {
      opens_at: string;
      closes_at: string;
      is_open: boolean;
      close_reason?: 'temporarily_closed' | 'outside_hours' | 'day_off' | null;
    };
    min_order_value?: number;
    delivery_fee?: number;
    estimated_delivery_time?: string;
  } | null>(null);
  const [localesData, setLocalesData] = useState<MenuLocales | null>(null);
  // Guarda a última combinação carregada (inclui o locale) para permitir recarregar ao trocar idioma
  const lastLoadedKey = useRef<string | null>(null);

  // Locale atual — usado para re-buscar o menu (conteúdo traduzido) quando o cliente troca o idioma
  const { t, i18n } = useTranslation();
  const currentLang = i18n.language;

  // Extrair dados do contexto
  // Nota: useAppContext ainda pode ser útil para tableId e isDelivery, mas storeId vem da URL agora
  const { tableId, isDelivery, storeName } = data;

  // useEffect para carregar menu
  useEffect(() => {
    if (!storeId) {
      return;
    }

    // Recarrega sempre que loja/mesa/delivery OU o idioma mudarem
    const loadKey = `${storeId}|${tableId || ''}|${isDelivery}|${currentLang}`;
    if (lastLoadedKey.current === loadKey) {
      return;
    }

    const loadMenu = async () => {
      try {
        setLoading(true);

        // Preparar parâmetros para o repositório
        const menuParams = {
          store: storeId,
          table: tableId || '',
          isDelivery: isDelivery
        };

        // Carregar menu completo
        console.log('MenuPage - Chamando menuRepository.getMenu com parâmetros:', menuParams);
        const menuData = await menuRepository.getMenu(menuParams);
        console.log('MenuPage - Dados recebidos do repositório:', menuData);

        setCategories(menuData.categories || []);
        setProducts(menuData.products || []);

        // Armazenar dados do tenant, se disponíveis
        if (menuData.tenant) {
          setTenantData(menuData.tenant);
        }

        // Armazenar metadados de idioma do tenant
        if (menuData.locales) {
          setLocalesData(menuData.locales);
        }

        setLoading(false);
        lastLoadedKey.current = loadKey;
      } catch (error) {
        console.error('Erro ao carregar o menu:', error);
        setError(t('menu_page.load_error'));
        setLoading(false);
      }
    };

    loadMenu();
  }, [storeId, tableId, isDelivery, menuRepository, currentLang]);

  if (loading || (!tenantData && !error)) {
    return <MenuLoading />;
  }

  // Se houver erro, mostrar mensagem
  if (error) {
    return <NotFound message={error} />;
  }

  // Atualizar contador de itens no carrinho
  const handleCartItemsChange = (count: number) => {
    setCartItemsCount(count);
  };

  // Função para abrir o resumo do pedido
  const openOrderSummary = () => {
    setShowOrderSummary(true);
  };

  // Função para fechar o resumo do pedido
  const closeOrderSummary = () => {
    setShowOrderSummary(false);
  };

  // Função para lidar com o clique no botão do carrinho
  const handleCartClick = () => {
    // Em vez de abrir o OrderSummary, vamos usar o ProductList para abrir o carrinho lateral
    const productListElement = document.querySelector('.product-list-container');
    if (productListElement) {
      const event = new CustomEvent('toggleCart');
      productListElement.dispatchEvent(event);
    } else {
      // Fallback para o método anterior se não encontrar o elemento
      openOrderSummary();
    }
  };

  // Filtrar produtos pela categoria selecionada
  const filteredProducts = selectedCategoryId === 0
    ? products
    : products.filter(product => product.category_id === selectedCategoryId);

  return (
    <MenuProvider initialTableId={tableId} initialStoreSlug={storeId}>
      <LayoutProvider>
        <StoreStatusProvider isStoreOpen={tenantData?.opening_hours?.is_open ?? true}>
          <MenuContent
            categories={categories}
            products={products}
            selectedCategoryId={selectedCategoryId}
            setSelectedCategoryId={setSelectedCategoryId}
            cartItemsCount={cartItemsCount}
            setCartItemsCount={setCartItemsCount}
            showOrderSummary={showOrderSummary}
            openOrderSummary={handleCartClick}
            closeOrderSummary={closeOrderSummary}
            error={error}
            storeSlug={storeId}
            tableId={tableId}
            isDelivery={isDelivery}
            tenantData={tenantData}
            locales={localesData}
          />
        </StoreStatusProvider>
      </LayoutProvider>
    </MenuProvider>
  );
}

// Componente que usa o contexto do Menu
function MenuContent({
  categories,
  products,
  selectedCategoryId,
  setSelectedCategoryId,
  cartItemsCount,
  setCartItemsCount,
  showOrderSummary,
  openOrderSummary,
  closeOrderSummary,
  error,
  storeSlug,
  tableId,
  isDelivery,
  tenantData,
  locales
}: {
  categories: Category[];
  products: Product[];
  selectedCategoryId: number | null;
  setSelectedCategoryId: (id: number | null) => void;
  cartItemsCount: number;
  setCartItemsCount: (count: number) => void;
  showOrderSummary: boolean;
  openOrderSummary: () => void;
  closeOrderSummary: () => void;
  error: string | null;
  storeSlug: string | null;
  tableId: string | null;
  isDelivery: boolean;
  tenantData: {
    id?: number;
    uuid?: string;
    name?: string;
    url?: string;
    logo?: string | null;
    opening_hours?: {
      opens_at: string;
      closes_at: string;
      is_open: boolean;
      close_reason?: 'temporarily_closed' | 'outside_hours' | 'day_off' | null;
    };
    min_order_value?: number;
    delivery_fee?: number;
    estimated_delivery_time?: string;
  } | null;
  locales: MenuLocales | null;
}) {
  const { t } = useTranslation();
  // Agora podemos usar o hook useMenu com segurança
  const { cartItems } = useMenu();

  // Configurar deliveryMode baseado no parâmetro isDelivery
  const { setDeliveryMode } = useCartStore();

  // Estados para armazenar os dados da loja
  const [storeName, setStoreName] = useState<string>('');
  const [storeLogo, setStoreLogo] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [activeFilters, setActiveFilters] = useState({
    onlyFeatured: false,
    onlyPromotional: false,
    onlyPopular: false,
    priceRange: { min: 0, max: 1000 }
  });


  // Função para lidar com o clique no botão do carrinho
  const handleCartClick = () => {
    console.log('Carrinho clicado, itens no carrinho:', cartItemsCount);
    openOrderSummary();
  };

  // Função para lidar com mudanças nos itens do carrinho
  const handleCartItemsChange = (count: number) => {
    console.log('handleCartItemsChange chamado com count:', count);
    setCartItemsCount(count);
  };

  // Função para abrir a modal do carrinho
  const openCartModal = () => {
    if (typeof window !== 'undefined' && (window as any).openCartModal) {
      (window as any).openCartModal();
    }
  };

  // Expor a função globalmente
  useEffect(() => {
    if (typeof window !== 'undefined') {
      (window as any).openCartModalGlobal = openCartModal;
    }
  }, []);

  // Configurar deliveryMode baseado no parâmetro isDelivery
  useEffect(() => {
    setDeliveryMode(isDelivery);
    console.log('DeliveryMode configurado:', isDelivery);
  }, [isDelivery, setDeliveryMode]);

  // Efeito para definir os dados da loja a partir do tenant
  useEffect(() => {
    // Usar os dados do tenant, se disponíveis
    if (tenantData) {
      if (tenantData.name) {
        setStoreName(tenantData.name);
      }

      if (tenantData.logo) {
        setStoreLogo(tenantData.logo);
      }

      console.log('Usando dados do tenant:', tenantData);
    } else {
      // Fallback para o nome da loja do contexto ou storeId
      setStoreName(storeName || storeSlug || '');
      console.log('Usando dados do contexto como nome da loja:', storeName || storeSlug);
    }
  }, [tenantData, storeName, storeSlug]);

  // Atualizar contador de itens no carrinho quando o carrinho mudar
  useEffect(() => {
    const totalItems = cartItems.reduce((total, item) => total + item.quantity, 0);
    console.log('useEffect: cartItems mudou, totalItems:', totalItems, 'cartItems:', cartItems);
    setCartItemsCount(totalItems);
  }, [cartItems, setCartItemsCount]);

  // Filtrar produtos pela categoria selecionada, busca e filtros avançados
  const filteredProducts = products.filter(product => {
    const matchesCategory = selectedCategoryId === 0 || product.category_id === selectedCategoryId;
    const matchesSearch = !searchTerm ||
      product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      product.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (product.tags && product.tags.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase())));

    const matchesFeatured = !activeFilters.onlyFeatured || product.is_featured;
    const matchesPromotional = !activeFilters.onlyPromotional ||
      (product.promotional_price && product.promotional_price > 0 && product.promotional_price < product.price);
    const matchesPopular = !activeFilters.onlyPopular || product.is_popular;

    const currentPrice = product.promotional_price && product.promotional_price > 0 && product.promotional_price < product.price
      ? product.promotional_price
      : product.price;
    const matchesPrice = currentPrice >= activeFilters.priceRange.min && currentPrice <= activeFilters.priceRange.max;

    return matchesCategory && matchesSearch && matchesFeatured && matchesPromotional && matchesPopular && matchesPrice;
  });

  return (
    <div className="flex flex-col min-h-screen bg-gray-50">
      <div className="relative">
        <MenuHeader
          cartItemsCount={cartItemsCount}
          onCartClick={handleCartClick}
          storeName={storeName || storeSlug || t('header.default_store_name')}
          storeLogo={storeLogo || undefined}
          openingHours={tenantData?.opening_hours}
          minOrderValue={tenantData?.min_order_value || undefined}
          tableId={tableId}
          storeId={storeSlug}
          availableLocales={locales?.is_multilingual ? locales?.available : undefined}
          primaryLocale={locales?.primary}
        />

        {/* TODO: Seletor de layout removido - tema será configurado no painel admin */}
      </div>

      {/* Alerta quando a loja está fechada */}
      {tenantData?.opening_hours && !tenantData.opening_hours.is_open && (
        <div className="bg-red-50 border-t border-b border-red-100 px-4 py-3">
          <div className="flex justify-center items-center">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-red-400 mr-2 flex-shrink-0" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
            </svg>
            <p className="text-sm text-red-600">
              {tenantData.opening_hours.close_reason === 'temporarily_closed'
                ? `${t('menu.closed.temporarily')}${tenantData.opening_hours.opens_at ? t('menu.closed.normal_hours', { open: tenantData.opening_hours.opens_at.replace(':', 'h'), close: tenantData.opening_hours.closes_at.replace(':', 'h') }) : ''}`
                : tenantData.opening_hours.close_reason === 'day_off'
                  ? t('menu.closed.day_off')
                  : tenantData.opening_hours.close_reason === 'outside_hours'
                    ? t('menu.closed.outside_hours', { open: tenantData.opening_hours.opens_at.replace(':', 'h') })
                    : tenantData.opening_hours.close_reason === 'suspended'
                      ? t('menu.closed.suspended')
                      : t('menu.closed.view_only', { open: tenantData.opening_hours.opens_at })
              }
            </p>
          </div>
        </div>
      )}

      {/* Conteúdo principal */}
      <main className="container mx-auto px-4 py-6 mb-16 flex-1">
        {/* Barra de busca e filtros */}
        <div className="mb-6 flex flex-col sm:flex-row gap-4 items-center justify-center">
          <SearchBar
            onSearch={setSearchTerm}
            placeholder={t('menu.search_placeholder')}
            className="w-full max-w-md sm:max-w-lg md:max-w-xl lg:max-w-2xl"
          />
          <FilterBar
            onFilterChange={setActiveFilters}
            className="sm:ml-4"
          />
        </div>

        {/* Produtos em Destaque */}
        <FeaturedProducts
          products={products}
          onProductClick={(product) => {
            // Abrir modal de detalhes do produto
            console.log('Produto em destaque clicado:', product);
          }}
        />

        {/* Produtos em Promoção */}
        <PromotionalProducts
          products={products}
          onProductClick={(product) => {
            // Abrir modal de detalhes do produto
            console.log('Produto em promoção clicado:', product);
          }}
        />

        <CategoryList
          categories={categories}
          selectedCategoryId={selectedCategoryId}
          onSelectCategory={setSelectedCategoryId}
        />

        {/* Estatísticas dos resultados */}
        <ResultsStats
          totalProducts={products.length}
          filteredProducts={filteredProducts.length}
          searchTerm={searchTerm}
          activeFilters={activeFilters}
        />

        <div className="product-list-container">
          <ProductList
            products={filteredProducts}
            selectedCategoryId={selectedCategoryId}
            onCartItemsChange={handleCartItemsChange}
            searchTerm={searchTerm}
          />
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-gray-800 text-white py-8 mt-auto">
        <div className="container mx-auto px-4">
          <div className="flex flex-col md:flex-row justify-between items-center">
            <div className="mb-6 md:mb-0">
              <StoreHeader
                storeName={storeName || storeSlug || t('header.default_store_name')}
                storeLogo={storeLogo}
                className="text-white"
              />
            </div>

            <div className="flex flex-col items-center md:items-end">
              <div className="flex space-x-4 mb-3">
                <a href="#" className="text-gray-400 hover:text-white transition-colors">
                  <svg className="h-6 w-6" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                    <path fillRule="evenodd" d="M22 12c0-5.523-4.477-10-10-10S2 6.477 2 12c0 4.991 3.657 9.128 8.438 9.878v-6.987h-2.54V12h2.54V9.797c0-2.506 1.492-3.89 3.777-3.89 1.094 0 2.238.195 2.238.195v2.46h-1.26c-1.243 0-1.63.771-1.63 1.562V12h2.773l-.443 2.89h-2.33v6.988C18.343 21.128 22 16.991 22 12z" clipRule="evenodd" />
                  </svg>
                </a>
                <a href="#" className="text-gray-400 hover:text-white transition-colors">
                  <svg className="h-6 w-6" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                    <path fillRule="evenodd" d="M12.315 2c2.43 0 2.784.013 3.808.06 1.064.049 1.791.218 2.427.465a4.902 4.902 0 011.772 1.153 4.902 4.902 0 011.153 1.772c.247.636.416 1.363.465 2.427.048 1.067.06 1.407.06 4.123v.08c0 2.643-.012 2.987-.06 4.043-.049 1.064-.218 1.791-.465 2.427a4.902 4.902 0 01-1.153 1.772 4.902 4.902 0 01-1.772 1.153c-.636.247-1.363.416-2.427.465-1.067.048-1.407.06-4.123.06h-.08c-2.643 0-2.987-.012-4.043-.06-1.064-.049-1.791-.218-2.427-.465a4.902 4.902 0 01-1.772-1.153 4.902 4.902 0 01-1.153-1.772c-.247-.636-.416-1.363-.465-2.427-.047-1.024-.06-1.379-.06-3.808v-.63c0-2.43.013-2.784.06-3.808.049-1.064.218-1.791.465-2.427a4.902 4.902 0 011.153-1.772A4.902 4.902 0 015.45 2.525c.636-.247 1.363-.416 2.427-.465C8.901 2.013 9.256 2 11.685 2h.63zm-.081 1.802h-.468c-2.456 0-2.784.011-3.807.058-.975.045-1.504.207-1.857.344-.467.182-.8.398-1.15.748-.35.35-.566.683-.748 1.15-.137.353-.3.882-.344 1.857-.047 1.023-.058 1.351-.058 3.807v.468c0 2.456.011 2.784.058 3.807.045.975.207 1.504.344 1.857.182.466.399.8.748 1.15.35.35.683.566 1.15.748.353.137.882.3 1.857.344 1.054.048 1.37.058 4.041.058h.08c2.597 0 2.917-.01 3.96-.058.976-.045 1.505-.207 1.858-.344.466-.182.8-.398 1.15-.748.35-.35.566-.683.748-1.15.137-.353.3-.882.344-1.857.048-1.055.058-1.37.058-4.041v-.08c0-2.597-.01-2.917-.058-3.96-.045-.976-.207-1.505-.344-1.858a3.097 3.097 0 00-.748-1.15 3.098 3.098 0 00-1.15-.748c-.353-.137-.882-.3-1.857-.344-1.023-.047-1.351-.058-3.807-.058zM12 6.865a5.135 5.135 0 110 10.27 5.135 5.135 0 010-10.27zm0 1.802a3.333 3.333 0 100 6.666 3.333 3.333 0 000-6.666zm5.338-3.205a1.2 1.2 0 110 2.4 1.2 1.2 0 010-2.4z" clipRule="evenodd" />
                  </svg>
                </a>
                <a href="#" className="text-gray-400 hover:text-white transition-colors">
                  <svg className="h-6 w-6" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M8.29 20.251c7.547 0 11.675-6.253 11.675-11.675 0-.178 0-.355-.012-.53A8.348 8.348 0 0022 5.92a8.19 8.19 0 01-2.357.646 4.118 4.118 0 001.804-2.27 8.224 8.224 0 01-2.605.996 4.107 4.107 0 00-6.993 3.743 11.65 11.65 0 01-8.457-4.287 4.106 4.106 0 001.27 5.477A4.072 4.072 0 012.8 9.713v.052a4.105 4.105 0 003.292 4.022 4.095 4.095 0 01-1.853.07 4.108 4.108 0 003.834 2.85A8.233 8.233 0 012 18.407a11.616 11.616 0 006.29 1.84" />
                  </svg>
                </a>
              </div>
              <div className="flex flex-col items-center">
                <div className="flex items-center mb-2">
                  <img
                    src="/logo-digimenu.svg"
                    alt="DigiMenu"
                    className="h-8 w-auto"
                  />
                </div>
                <p className="text-sm text-gray-400">© {new Date().getFullYear()} {t('menu.footer.rights')}</p>
              </div>
            </div>
          </div>
        </div>
      </footer>

      {/* Mostrar ações de mesa apenas se não for delivery */}
      {!isDelivery && tableId && (
        <TableActions
          tableId={tableId}
          storeId={storeSlug || ''}
        />
      )}

      {showOrderSummary && (
        <OrderSummary
          onClose={closeOrderSummary}
          isDelivery={isDelivery}
          isStoreOpen={tenantData?.opening_hours?.is_open ?? false}
          minOrderValue={tenantData?.min_order_value ?? 0}
        />
      )}

      {/* Botão flutuante do carrinho */}
      <FloatingCartButton
        itemCount={cartItemsCount}
        onClick={handleCartClick}
      />

    </div>
  );
}