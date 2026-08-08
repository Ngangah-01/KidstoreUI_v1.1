import { useEffect, useState } from "react";
import { Home, Briefcase, MapPin, Pencil, Trash2, Plus, CheckCircle2 } from "lucide-react";
import { Loader2 } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import {
    createAddress,
    deleteAddress,
    fetchAddresses,
    setDefaultAddress,
    updateAddress,
} from "../lib/addressesApi";

const labelIcons = { home: Home, work: Briefcase, other: MapPin };

const emptyForm = {
    label: "Home",
    fullName: "",
    phone: "",
    street: "",
    city: "",
    county: "",
    postalCode: "",
};

function AddressCard({ address, onSetDefault, onDelete, onEdit, busy }) {
    const Icon = labelIcons[(address.label || "other").toLowerCase()] || MapPin;
    return (
        <div className="bg-white rounded-2xl p-4 flex flex-col sm:flex-row sm:items-start gap-4">
            <div className="w-10 h-10 rounded-full bg-indigo-50 text-indigo-500 flex items-center justify-center shrink-0">
                <Icon className="size-4" />
            </div>

            <div className="flex-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2 mb-1">
                    <h3 className="font-bold text-gray-900">{address.label}</h3>
                    {address.isDefault && (
                        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-indigo-500 bg-indigo-50 px-2 py-0.5 rounded-full">
                            <CheckCircle2 className="size-3" />
                            Default
                        </span>
                    )}
                </div>
                <p className="text-sm text-gray-700">{address.fullName || address.name} · {address.phone}</p>
                <p className="text-sm text-gray-500">
                    {address.street}, {address.city}, {address.county} {address.postalCode}
                </p>
            </div>

            <div className="flex sm:flex-col items-start gap-2 shrink-0">
                {!address.isDefault && (
                    <button
                        type="button"
                        disabled={busy}
                        onClick={() => onSetDefault(address.id)}
                        className="text-xs font-semibold text-gray-500 border border-gray-200 rounded-full px-3 py-1.5 hover:border-indigo-500 hover:text-indigo-500"
                    >
                        Set as Default
                    </button>
                )}
                <div className="flex items-center gap-2">
                    <button
                        type="button"
                        onClick={() => onEdit(address)}
                        disabled={busy}
                        className="p-2 rounded-full border border-gray-200 text-gray-500 hover:border-indigo-500 hover:text-indigo-500"
                        aria-label={`Edit ${address.label} address`}
                    >
                        <Pencil className="size-3.5" />
                    </button>
                    <button
                        type="button"
                        disabled={busy}
                        onClick={() => onDelete(address.id)}
                        className="p-2 rounded-full border border-gray-200 text-gray-500 hover:border-rose-400 hover:text-rose-500"
                        aria-label={`Delete ${address.label} address`}
                    >
                        <Trash2 className="size-3.5" />
                    </button>
                </div>
            </div>
        </div>
    );
}

function AddressForm({ form, onChange, onCancel, onSave, saving, editing }) {
    const field = (key, label, placeholder, type = "text") => (
        <div className="flex flex-col gap-1">
            <label className="text-xs font-semibold text-gray-500" htmlFor={key}>{label}</label>
            <input
                id={key}
                type={type}
                value={form[key]}
                onChange={(e) => onChange(key, e.target.value)}
                placeholder={placeholder}
                className="p-2.5 border border-gray-300 rounded-xl text-sm text-gray-700 outline-0 focus:border-indigo-500"
            />
        </div>
    );

    return (
        <div className="bg-white rounded-2xl p-4 flex flex-col gap-4">
            <h3 className="font-bold text-gray-900">{editing ? "Edit Address" : "Add New Address"}</h3>

            <div className="flex items-center gap-2">
                {["Home", "Work", "Other"].map((opt) => (
                    <button
                        key={opt}
                        type="button"
                        onClick={() => onChange("label", opt)}
                        className={`text-xs font-semibold px-3 py-1.5 rounded-full border ${
                            form.label === opt
                                ? "bg-indigo-500 text-white border-indigo-500"
                                : "text-gray-600 border-gray-200 hover:border-indigo-500 hover:text-indigo-500"
                        }`}
                    >
                        {opt}
                    </button>
                ))}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {field("fullName", "Full Name", "Jane Doe")}
                {field("phone", "Phone Number", "+254 7__ ___ ___")}
                <div className="sm:col-span-2">{field("street", "Street Address", "House / street / apartment")}</div>
                {field("city", "City", "Nairobi")}
                {field("county", "County", "Nairobi County")}
                {field("postalCode", "Postal Code", "00100")}
            </div>

            <div className="flex items-center gap-2 justify-end">
                <button
                    type="button"
                    onClick={onCancel}
                    className="text-xs font-semibold text-gray-500 border border-gray-200 rounded-full px-4 py-2"
                >
                    Cancel
                </button>
                <button
                    type="button"
                    onClick={onSave}
                    disabled={saving}
                    className="inline-flex items-center gap-2 text-xs font-semibold text-white bg-indigo-500 rounded-full px-4 py-2 disabled:opacity-50"
                >
                    {saving && <Loader2 className="size-3.5 animate-spin" />}
                    {editing ? "Update Address" : "Save Address"}
                </button>
            </div>
        </div>
    );
}

function EmptyState({ onAdd }) {
    return (
        <div className="bg-white rounded-2xl p-10 text-center">
            <MapPin className="size-8 text-gray-300 mx-auto mb-3" />
            <p className="font-bold text-gray-800 mb-1">No saved addresses</p>
            <p className="text-sm text-gray-400 mb-4">Add one to speed up checkout next time.</p>
            <button
                type="button"
                onClick={onAdd}
                className="text-xs font-semibold text-white bg-indigo-500 rounded-full px-4 py-2"
            >
                Add Address
            </button>
        </div>
    );
}

function AddressesPage() {
    const { user } = useAuth();
    const [addresses, setAddresses] = useState([]);
    const [isAdding, setIsAdding] = useState(false);
    const [form, setForm] = useState(() => ({
        ...emptyForm,
        fullName: `${user?.firstName || ""} ${user?.lastName || ""}`.trim(),
        phone: user?.phone || "",
    }));
    const [editingId, setEditingId] = useState(null);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [busyId, setBusyId] = useState(null);
    const [error, setError] = useState("");

    const loadAddresses = async () => {
        setLoading(true);
        setError("");
        try {
            setAddresses(await fetchAddresses());
        } catch (err) {
            setError(err.message || "Unable to load addresses.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadAddresses();
    }, []);

    const handleFieldChange = (key, value) => setForm((prev) => ({ ...prev, [key]: value }));

    const resetForm = () => {
        setForm({
            ...emptyForm,
            fullName: `${user?.firstName || ""} ${user?.lastName || ""}`.trim(),
            phone: user?.phone || "",
        });
        setEditingId(null);
        setIsAdding(false);
    };

    const handleSetDefault = async (id) => {
        setBusyId(id);
        setError("");
        try {
            await setDefaultAddress(id);
            await loadAddresses();
        } catch (err) {
            setError(err.message || "Unable to update the default address.");
        } finally {
            setBusyId(null);
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm("Delete this saved address?")) return;
        setBusyId(id);
        setError("");
        try {
            await deleteAddress(id);
            await loadAddresses();
        } catch (err) {
            setError(err.message || "Unable to delete this address.");
        } finally {
            setBusyId(null);
        }
    };

    const handleEdit = (address) => {
        setForm({
            label: address.label || "Home",
            fullName: address.fullName || address.name || "",
            phone: address.phone || "",
            street: address.street || address.streetAddress || "",
            city: address.city || "",
            county: address.county || "",
            postalCode: address.postalCode || "",
        });
        setEditingId(address.id);
        setIsAdding(true);
        window.scrollTo({ top: 0, behavior: "smooth" });
    };

    const handleSave = async () => {
        if (!form.fullName.trim() || !form.phone.trim() || !form.street.trim() || !form.city.trim() || !form.county.trim()) {
            setError("Full name, phone, street, city and county are required.");
            return;
        }
        setSaving(true);
        setError("");
        const payload = {
            label: form.label,
            fullName: form.fullName,
            phone: form.phone,
            streetAddress: form.street,
            city: form.city,
            county: form.county,
            postalCode: form.postalCode,
        };
        try {
            if (editingId) await updateAddress(editingId, payload);
            else await createAddress(payload);
            resetForm();
            await loadAddresses();
        } catch (err) {
            setError(err.message || "Unable to save this address.");
        } finally {
            setSaving(false);
        }
    };

    return (
        <div className="w-full min-w-0 flex flex-col gap-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900 mb-1">Addresses</h1>
                    <p className="text-sm text-gray-400">{addresses.length} saved addresses</p>
                </div>
                {!isAdding && (
                    <button
                        type="button"
                        onClick={() => setIsAdding(true)}
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-white bg-indigo-500 rounded-full px-4 py-2"
                    >
                        <Plus className="size-3.5" />
                        Add New Address
                    </button>
                )}
            </div>

            {error && <p className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-600">{error}</p>}

            {isAdding && (
                <AddressForm
                    form={form}
                    onChange={handleFieldChange}
                    onCancel={resetForm}
                    onSave={handleSave}
                    saving={saving}
                    editing={Boolean(editingId)}
                />
            )}

            {loading ? (
                <div className="flex justify-center py-16 text-indigo-500"><Loader2 className="size-7 animate-spin" /></div>
            ) : addresses.length === 0 && !isAdding ? (
                <EmptyState onAdd={() => setIsAdding(true)} />
            ) : (
                <div className="flex flex-col gap-3">
                    {addresses.map((address) => (
                        <AddressCard
                            key={address.id}
                            address={address}
                            onSetDefault={handleSetDefault}
                            onDelete={handleDelete}
                            onEdit={handleEdit}
                            busy={busyId === address.id}
                        />
                    ))}
                </div>
            )}
        </div>
    );
}

export default AddressesPage;
