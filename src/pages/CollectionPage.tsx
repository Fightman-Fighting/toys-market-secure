import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { supabase } from '@/lib/supabase';
import { Product } from '@/lib/toy';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import ProductCard from '@/components/ProductCard';

const CollectionPage: React.FC = () => {
  const { handle } = useParams<{ handle: string }>();
  const [collection, setCollection] = useState<any>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      if (!handle) return;
      setLoading(true);
      const { data: col } = await supabase.from('ecom_collections').select('*').eq('handle', handle).single();
      if (!col) { setLoading(false); return; }
      setCollection(col);
      const { data: links } = await supabase.from('ecom_product_collections').select('product_id, position').eq('collection_id', col.id).order('position');
      if (!links?.length) { setProducts([]); setLoading(false); return; }
      const ids = links.map((l) => l.product_id);
      const { data: prods } = await supabase.from('ecom_products').select('*').in('id', ids).eq('status', 'active');
      setProducts((prods || []) as Product[]);
      setLoading(false);
    })();
  }, [handle]);

  return (
    <div className="min-h-screen bg-white dark:bg-gray-950">
      <Header />
      <div className="mx-auto max-w-7xl px-4 py-8">
        {loading ? (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {Array.from({ length: 8 }).map((_, i) => <div key={i} className="aspect-[3/4] rounded-2xl bg-gray-100 dark:bg-gray-800 animate-pulse" />)}
          </div>
        ) : !collection ? (
          <p className="text-gray-500 py-20 text-center">Collection not found.</p>
        ) : (
          <>
            <div className="rounded-3xl bg-gradient-to-r from-violet-600 to-pink-500 p-8 text-white mb-8">
              <h1 className="text-3xl font-extrabold">{collection.title}</h1>
              {collection.description && <p className="mt-2 text-white/90">{collection.description}</p>}
              <p className="mt-2 text-sm text-white/80">{products.length} toys</p>
            </div>
            {products.length === 0 ? (
              <p className="text-gray-500 py-20 text-center">No toys in this collection yet.</p>
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {products.map((p) => <ProductCard key={p.id} product={p} />)}
              </div>
            )}
          </>
        )}
      </div>
      <Footer />
    </div>
  );
};

export default CollectionPage;
