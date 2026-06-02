import React from 'react';
import { Link } from 'react-router-dom';
import { ShoppingCart, Heart } from 'lucide-react';
import { fmt, conditionStyle, Product } from '@/lib/toy';
import { useCart } from '@/contexts/CartContext';
import { toast } from '@/components/ui/use-toast';

const ProductCard: React.FC<{ product: Product }> = ({ product }) => {
  const { addToCart } = useCart();
  const [fav, setFav] = React.useState(false);
  const cond = product.metadata?.condition;
  const age = product.metadata?.age;

  const quickAdd = (e: React.MouseEvent) => {
    e.preventDefault();
    addToCart({
      product_id: product.id,
      name: product.name,
      sku: product.sku || product.handle,
      price: product.price,
      image: product.images?.[0],
    }, 1);
    toast({ title: 'Added to cart', description: product.name });
  };

  return (
    <Link to={`/product/${product.handle}`} className="group block rounded-2xl bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 overflow-hidden hover:shadow-xl hover:-translate-y-1 transition-all duration-300">
      <div className="relative aspect-square overflow-hidden bg-gray-50 dark:bg-gray-800">
        <img src={product.images?.[0]} alt={product.name} loading="lazy"
          className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-500" />
        {cond && <span className={`absolute left-2 top-2 rounded-full px-2.5 py-1 text-[11px] font-semibold ${conditionStyle(cond)}`}>{cond}</span>}
        <button onClick={(e) => { e.preventDefault(); setFav((f) => !f); }}
          className="absolute right-2 top-2 grid h-8 w-8 place-items-center rounded-full bg-white/90 dark:bg-gray-900/90 text-gray-500 hover:text-pink-500 shadow">
          <Heart size={16} className={fav ? 'fill-pink-500 text-pink-500' : ''} />
        </button>
      </div>
      <div className="p-3.5">
        <p className="text-[11px] uppercase tracking-wide text-violet-500 font-semibold">{product.product_type}</p>
        <h3 className="mt-0.5 font-semibold text-gray-900 dark:text-white line-clamp-1">{product.name}</h3>
        {age && <p className="text-xs text-gray-400 mt-0.5">Ages {age}</p>}
        <div className="mt-2 flex items-center justify-between">
          <span className="text-lg font-extrabold text-gray-900 dark:text-white">{fmt(product.price)}</span>
          <button onClick={quickAdd} className="grid h-9 w-9 place-items-center rounded-full bg-gradient-to-r from-violet-600 to-pink-500 text-white hover:opacity-90 active:scale-95 transition">
            <ShoppingCart size={16} />
          </button>
        </div>
      </div>
    </Link>
  );
};

export default ProductCard;
