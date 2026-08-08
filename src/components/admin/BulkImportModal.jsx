import { useState } from 'react';
import { Loader2, Upload } from 'lucide-react';
import { PRODUCT_CATEGORIES, createProductsBulk } from '../../lib/productsApi';
import { ErrorBanner, Modal } from './ui';

function parseCsvLine(line) {
  const values = [];
  let current = '';
  let inQuotes = false;

  for (let index = 0; index < line.length; index += 1) {
    const char = line[index];
    if (char === '"') {
      inQuotes = !inQuotes;
      continue;
    }
    if (char === ',' && !inQuotes) {
      values.push(current.trim());
      current = '';
      continue;
    }
    current += char;
  }

  values.push(current.trim());
  return values;
}

function parseCsvProducts(text) {
  const lines = text.trim().split(/\r?\n/).filter(Boolean);
  if (lines.length < 2) {
    throw new Error('CSV must include a header row and at least one product row.');
  }

  const headers = parseCsvLine(lines[0]);
  return lines.slice(1).map((line) => {
    const cells = parseCsvLine(line);
    const row = Object.fromEntries(headers.map((header, index) => [header, cells[index] ?? '']));

    if (!row.name?.trim()) return null;

    const product = {
      name: row.name.trim(),
      description: row.description?.trim() || row.name.trim(),
      category: row.category?.trim(),
      price: Number(row.price),
      oldPrice: row.oldPrice ? Number(row.oldPrice) : null,
      stock: row.stock ? Number(row.stock) : 0,
      rating: row.rating ? Number(row.rating) : 0,
      images: [row.image].filter(Boolean),
      isVisible: row.isVisible !== 'false',
    };

    if (row.badgeLabel?.trim()) {
      product.badge = {
        label: row.badgeLabel.trim(),
        style: row.badgeStyle?.trim() || 'bg-rose-500 text-white',
      };
    }

    return product;
  }).filter(Boolean);
}

function parseBulkInput(raw) {
  const trimmed = raw.trim();
  if (!trimmed) {
    throw new Error('Paste CSV or JSON product data first.');
  }

  if (trimmed.startsWith('[') || trimmed.startsWith('{')) {
    const parsed = JSON.parse(trimmed);
    const products = Array.isArray(parsed) ? parsed : parsed?.products;
    if (!Array.isArray(products) || products.length === 0) {
      throw new Error('Provide a non-empty array of products.');
    }
    return products;
  }

  return parseCsvProducts(trimmed);
}

const TEMPLATE = `name,description,category,price,oldPrice,stock,rating,image,isVisible,badgeLabel,badgeStyle
First-Walker Shoes,Soft sole shoes for early walkers.,${PRODUCT_CATEGORIES[0]},4500,6200,28,4.8,/baby-shoes2.png,true,Deal,bg-rose-500 text-white`;

function BulkImportModal({ onClose, onImported }) {
  const [raw, setRaw] = useState(TEMPLATE);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleImport = async () => {
    setError('');

    let products;
    try {
      products = parseBulkInput(raw);
    } catch (err) {
      setError(err.message || 'Unable to read import data.');
      return;
    }

    if (products.length > 100) {
      setError('You can import at most 100 products at a time.');
      return;
    }

    setSubmitting(true);
    try {
      const created = await createProductsBulk(products);
      onImported(created?.length ?? products.length);
    } catch (err) {
      setError(err.message || 'Import failed.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      eyebrow="Products"
      title="Bulk import"
      subtitle="Paste CSV or JSON to create up to 100 products at once"
      onClose={onClose}
      footer={
        <div className="flex justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="rounded-full px-5 py-2.5 text-sm font-semibold text-gray-500 hover:bg-gray-100"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleImport}
            disabled={submitting}
            className="inline-flex items-center gap-2 rounded-full bg-indigo-500 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-600 disabled:opacity-60"
          >
            {submitting ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <Upload className="size-4" />
            )}
            {submitting ? 'Importing…' : 'Import products'}
          </button>
        </div>
      }
    >
      <div className="space-y-4">
        <div className="rounded-xl bg-indigo-50/70 px-4 py-3 text-xs text-indigo-700">
          <p className="font-bold">Supported formats</p>
          <p className="mt-1 leading-relaxed">
            CSV header: <code>name,description,category,price,oldPrice,stock,rating,image,isVisible,badgeLabel,badgeStyle</code>
          </p>
          <p className="mt-2 leading-relaxed">
            Categories: {PRODUCT_CATEGORIES.join(', ')}. Sample file:{' '}
            <code>data/mock-products-bulk-import.csv</code>
          </p>
        </div>

        {error && <ErrorBanner message={error} />}

        <label className="flex flex-col gap-1.5">
          <span className="text-sm font-semibold text-gray-600">CSV or JSON</span>
          <textarea
            value={raw}
            onChange={(event) => setRaw(event.target.value)}
            rows={16}
            spellCheck={false}
            className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 font-mono text-xs text-gray-700 outline-none focus:border-indigo-400"
          />
        </label>

        <button
          type="button"
          onClick={() => setRaw(TEMPLATE)}
          className="text-xs font-semibold text-indigo-500 hover:text-indigo-600"
        >
          Reset to template
        </button>
      </div>
    </Modal>
  );
}

export default BulkImportModal;
