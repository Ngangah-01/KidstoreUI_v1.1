import { useState } from 'react';
import { Loader2, ShoppingCart } from 'lucide-react';
import { useCart } from '../context/CartContext';

function AddToCartButton({ product, className = '', size = 'md' }) {
  const { addItem } = useCart();
  const [adding, setAdding] = useState(false);
  const [message, setMessage] = useState('');

  const sizeClasses = size === 'sm'
    ? 'w-7 h-7'
    : 'w-8 h-8';

  const handleAdd = async () => {
    setMessage('');
    setAdding(true);
    try {
      await addItem(product, 1);
      setMessage('added');
      setTimeout(() => setMessage(''), 2000);
    } catch (err) {
      setMessage(err.message || 'Failed');
    } finally {
      setAdding(false);
    }
  };

  return (
    <div className="flex flex-col items-end gap-1">
      <button
        type="button"
        onClick={handleAdd}
        disabled={adding || product.inStock === false}
        className={`${sizeClasses} rounded-full bg-indigo-500 text-white flex items-center justify-center shrink-0 disabled:opacity-50 ${className}`}
        aria-label={`Add ${product.name} to cart`}
      >
        {adding ? <Loader2 className="w-4 h-4 animate-spin" /> : <ShoppingCart className="w-4 h-4" />}
      </button>
      {message && message !== 'added' && (
        <span className="text-[10px] text-rose-500 max-w-24 text-right">{message}</span>
      )}
    </div>
  );
}

export default AddToCartButton;
