import { createContext, useCallback, useContext, useMemo, useState } from 'react';

const ProductsRefreshContext = createContext(null);

export function ProductsRefreshProvider({ children }) {
  const [version, setVersion] = useState(0);

  const refreshProducts = useCallback(() => {
    setVersion((current) => current + 1);
  }, []);

  const value = useMemo(
    () => ({
      version,
      refreshProducts,
    }),
    [version, refreshProducts]
  );

  return (
    <ProductsRefreshContext.Provider value={value}>
      {children}
    </ProductsRefreshContext.Provider>
  );
}

export function useProductsRefresh() {
  const context = useContext(ProductsRefreshContext);
  if (!context) {
    throw new Error('useProductsRefresh must be used within ProductsRefreshProvider');
  }
  return context;
}
