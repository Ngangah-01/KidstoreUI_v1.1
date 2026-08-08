// import React from 'react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Loader2 } from 'lucide-react'
import { useCart } from '../context/CartContext'

function formatPrice(amount) {
    return `Ksh ${amount.toLocaleString('en-KE')}`
}

function CartCard({ prod, onIncrease, onDecrease, onRemove, busy }) {
    return (
        <div className="flex w-full items-stretch gap-2">
            <div className="w-24 shrink-0 overflow-hidden rounded-xl bg-gray-50 sm:w-28">
                <img className="w-full h-full object-cover" src={prod.image} alt={`${prod.name} image`} />
            </div>
            <div className="flex flex-col items-start justify-center gap-2 grow min-w-0">
                <Link to={`/products/${prod.productId}`} className="font-bold text-wrap hover:text-indigo-600">{prod.name}</Link>
                <p className="line-clamp-2 text-sm text-gray-500">{prod.description}</p>
                <h3 className="font-bold">{formatPrice(prod.price)}</h3>
                <div className="flex items-center justify-between w-full">
                    <div className="flex items-center gap-4 rounded-full px-2 py-1 border border-gray-500">
                        <button
                            type="button"
                            onClick={onDecrease}
                            disabled={busy}
                            aria-label={`Decrease quantity of ${prod.name}`}
                            className="outline-0 rounded-full cursor-pointer disabled:opacity-50"
                        >
                            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="size-4">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M5 12h14" />
                            </svg>
                        </button>
                        <p>{prod.quantity}</p>
                        <button
                            type="button"
                            onClick={onIncrease}
                            disabled={busy}
                            aria-label={`Increase quantity of ${prod.name}`}
                            className="outline-0 rounded-full cursor-pointer disabled:opacity-50"
                        >
                            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="size-4">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
                            </svg>
                        </button>
                    </div>
                    <button
                        type="button"
                        onClick={onRemove}
                        disabled={busy}
                        aria-label={`Remove ${prod.name} from cart`}
                        className="outline-0 rounded-full cursor-pointer p-2 hover:text-red-600 hover:border hover:border-red-600 disabled:opacity-50"
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="size-4">
                            <path strokeLinecap="round" strokeLinejoin="round" d="m14.74 9-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 0 1-2.244 2.077H8.084a2.25 2.25 0 0 1-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 0 0-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 0 1 3.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 0 0-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 0 0-7.5 0" />
                        </svg>
                    </button>
                </div>
            </div>
        </div>
    )
}

function EmptyCart() {
    return (
        <div className="flex flex-col items-center text-center px-2 py-10">
            <div className="size-16 rounded-full bg-indigo-50 text-indigo-400 flex items-center justify-center mb-4">
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="size-7">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 3h1.386c.51 0 .955.343 1.087.835l.383 1.437M7.5 14.25a3 3 0 0 0-3 3h15.75m-12.75-3h11.218c1.121-2.3 2.1-4.684 2.924-7.138a60.114 60.114 0 0 0-16.536-1.84M7.5 14.25 5.106 5.272M6 20.25a.75.75 0 1 1-1.5 0 .75.75 0 0 1 1.5 0Zm12.75 0a.75.75 0 1 1-1.5 0 .75.75 0 0 1 1.5 0Z" />
                </svg>
            </div>
            <h3 className="font-bold text-gray-900 mb-1">
                Your cart is empty
            </h3>
            <p className="text-sm text-gray-400 mb-5 max-w-[220px]">
                Browse the shop and add a few essentials — they&apos;ll show up here.
            </p>
            <Link
                to="/categories"
                className="text-sm font-semibold text-white bg-indigo-500 hover:bg-indigo-600 rounded-full px-5 py-2.5 transition-colors"
            >
                Start shopping
            </Link>
        </div>
    )
}

function MyCart({ onClose }) {
    const { items, count, subtotal, isEmpty, isAuthenticated, loading, error, removeItem, updateQuantity } = useCart()
    const [busyItemId, setBusyItemId] = useState(null)

    const runItemAction = async (itemId, action) => {
        setBusyItemId(itemId)
        try {
            await action()
        } finally {
            setBusyItemId(null)
        }
    }

    return (
        <div className="bg-white p-4 rounded-2xl w-full">
            <div className="flex items-center justify-between w-full py-2 mb-2">
                <div className="flex items-center gap-1 font-bold">
                    <h2>My Cart</h2>
                    <span>({count})</span>
                </div>
                {onClose && (
                    <button
                        type="button"
                        className="rounded-full p-1 text-gray-400 outline-0 hover:bg-gray-100"
                        onClick={onClose}
                        aria-label="Close cart"
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="size-6">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
                        </svg>
                    </button>
                )}
            </div>

            {loading ? (
                <div className="flex items-center justify-center py-12 text-indigo-500">
                    <Loader2 className="size-6 animate-spin" />
                </div>
            ) : isEmpty ? (
                <EmptyCart />
            ) : (
                <>
                    {error && (
                        <p className="mb-3 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-600">
                            {error}
                        </p>
                    )}

                    <div className="flex flex-col items-center justify-start gap-4">
                        {items.map((item) => (
                            <CartCard
                                key={item.id}
                                prod={item}
                                busy={busyItemId === item.id}
                                onIncrease={() => runItemAction(item.id, () => updateQuantity(item.id, item.quantity + 1))}
                                onDecrease={() => runItemAction(item.id, () => updateQuantity(item.id, item.quantity - 1))}
                                onRemove={() => runItemAction(item.id, () => removeItem(item.id))}
                            />
                        ))}
                    </div>

                    <div className="w-full flex flex-col gap-2 mt-5">
                        <div className="flex justify-between">
                            <p>Subtotal</p>
                            <p className="font-bold">{formatPrice(subtotal)}</p>
                        </div>
                        <div className="flex justify-between">
                            <p className="text-sm text-gray-500">Delivery</p>
                            <p className="text-right text-xs font-semibold text-gray-500">----</p>
                        </div>
                    </div>

                    <Link
                        to={isAuthenticated ? '/checkout' : '/auth?returnTo=%2Fcheckout'}
                        onClick={onClose}
                        className="flex items-center rounded-xl p-3 bg-indigo-500 text-white font-bold w-full mt-4 cursor-pointer"
                    >
                        <div className="flex items-center justify-center grow gap-1">
                            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="size-4">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 10.5V6.75a4.5 4.5 0 1 0-9 0v3.75m-.75 11.25h10.5a2.25 2.25 0 0 0 2.25-2.25v-6.75a2.25 2.25 0 0 0-2.25-2.25H6.75a2.25 2.25 0 0 0-2.25 2.25v6.75a2.25 2.25 0 0 0 2.25 2.25Z" />
                            </svg>
                            <span>Checkout ({count})</span>
                        </div>
                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="size-4">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5 21 12m0 0-7.5 7.5M21 12H3" />
                        </svg>
                    </Link>
                </>
            )}

            <div className="mt-6 flex items-center justify-center gap-2 text-center text-xs text-gray-400">
                <span className="size-2 rounded-full bg-emerald-400" />
                Pay securely with cash on delivery
            </div>
        </div>
    )
}

export default MyCart
