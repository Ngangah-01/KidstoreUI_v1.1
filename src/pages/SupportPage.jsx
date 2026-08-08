import { useState } from 'react';
import { Link } from 'react-router-dom';
import { CircleHelp, Mail, MapPin, PackageSearch, Send, ShoppingBag } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const faqs = [
  ['Where is my order?', 'Open My Orders, select an order and use its tracking timeline to see the latest delivery stage.'],
  ['Can I cancel an order?', 'You can cancel before dispatch from the order tracking page. We ask for a reason and return the items to inventory.'],
  ['How are delivery fees calculated?', 'Delivery is calculated automatically at checkout from the order value and confirmed by the server before placement.'],
  ['How do product returns work?', 'Contact support with your order number and the item condition. We will confirm whether it qualifies and share the next steps.'],
];

function SupportPage() {
  const { user } = useAuth();
  const [subject, setSubject] = useState('Order help');
  const [orderNumber, setOrderNumber] = useState('');
  const [message, setMessage] = useState('');

  const submitRequest = (event) => {
    event.preventDefault();
    const body = [
      `Customer: ${user?.firstName || ''} ${user?.lastName || ''}`.trim(),
      `Email: ${user?.email || 'Not signed in'}`,
      orderNumber ? `Order: ${orderNumber}` : '',
      '',
      message,
    ].filter(Boolean).join('\n');
    window.location.href = `mailto:support@dropshop.co.ke?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  };

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-6">
      <section className="rounded-3xl bg-gradient-to-br from-indigo-600 to-violet-500 p-6 text-white shadow-sm sm:p-8">
        <CircleHelp className="size-9" />
        <h1 className="mt-3 text-3xl font-black">How can we help?</h1>
        <p className="mt-2 max-w-xl text-sm text-indigo-100">
          Find quick answers, track an order, or send the support team the details needed to help you.
        </p>
      </section>

      <div className="grid gap-5 md:grid-cols-3">
        <Link to="/orders" className="rounded-2xl bg-white p-5 shadow-sm transition hover:-translate-y-0.5">
          <PackageSearch className="size-6 text-indigo-500" />
          <h2 className="mt-3 font-bold text-gray-950">Track an order</h2>
          <p className="mt-1 text-xs leading-5 text-gray-500">See delivery progress or cancel before dispatch.</p>
        </Link>
        <Link to="/addresses" className="rounded-2xl bg-white p-5 shadow-sm transition hover:-translate-y-0.5">
          <MapPin className="size-6 text-indigo-500" />
          <h2 className="mt-3 font-bold text-gray-950">Delivery addresses</h2>
          <p className="mt-1 text-xs leading-5 text-gray-500">Correct your default delivery details.</p>
        </Link>
        <Link to="/categories" className="rounded-2xl bg-white p-5 shadow-sm transition hover:-translate-y-0.5">
          <ShoppingBag className="size-6 text-indigo-500" />
          <h2 className="mt-3 font-bold text-gray-950">Shopping help</h2>
          <p className="mt-1 text-xs leading-5 text-gray-500">Return to the catalogue and product information.</p>
        </Link>
      </div>

      <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_380px]">
        <section className="rounded-3xl bg-white p-5 shadow-sm sm:p-7">
          <h2 className="text-xl font-black text-gray-950">Frequently asked questions</h2>
          <div className="mt-5 divide-y divide-gray-100">
            {faqs.map(([question, answer]) => (
              <details key={question} className="group py-4">
                <summary className="cursor-pointer list-none pr-5 text-sm font-bold text-gray-900">
                  {question}
                </summary>
                <p className="mt-2 text-sm leading-6 text-gray-500">{answer}</p>
              </details>
            ))}
          </div>
        </section>

        <section className="rounded-3xl bg-white p-5 shadow-sm sm:p-6">
          <div className="flex items-center gap-2">
            <Mail className="size-5 text-indigo-500" />
            <h2 className="font-bold text-gray-950">Contact support</h2>
          </div>
          <p className="mt-1 text-xs leading-5 text-gray-500">
            This opens your email app with the request details filled in.
          </p>
          <form onSubmit={submitRequest} className="mt-5 space-y-3">
            <label className="block text-xs font-bold text-gray-600">
              What do you need help with?
              <select value={subject} onChange={(event) => setSubject(event.target.value)} className="mt-1.5 w-full rounded-xl border border-gray-200 bg-white px-3 py-2.5 text-sm font-normal outline-none focus:border-indigo-500">
                <option>Order help</option>
                <option>Delivery issue</option>
                <option>Payment question</option>
                <option>Return or refund</option>
                <option>Account help</option>
                <option>Other</option>
              </select>
            </label>
            <label className="block text-xs font-bold text-gray-600">
              Order number <span className="font-medium text-gray-400">(optional)</span>
              <input value={orderNumber} onChange={(event) => setOrderNumber(event.target.value.toUpperCase())} placeholder="ORD-..." className="mt-1.5 w-full rounded-xl border border-gray-200 px-3 py-2.5 text-sm font-normal outline-none focus:border-indigo-500" />
            </label>
            <label className="block text-xs font-bold text-gray-600">
              Message
              <textarea value={message} onChange={(event) => setMessage(event.target.value)} minLength={10} required rows={5} placeholder="Describe what happened and what you need..." className="mt-1.5 w-full resize-none rounded-xl border border-gray-200 px-3 py-2.5 text-sm font-normal outline-none focus:border-indigo-500" />
            </label>
            <button type="submit" className="flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-500 px-4 py-3 text-sm font-bold text-white">
              <Send className="size-4" />
              Email support
            </button>
          </form>
          <a href="mailto:support@dropshop.co.ke" className="mt-4 block text-center text-xs font-semibold text-indigo-600">
            support@dropshop.co.ke
          </a>
        </section>
      </div>
    </div>
  );
}

export default SupportPage;
