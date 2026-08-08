// import React from "react";
import { useEffect, useState } from "react";
import { Camera, AlertTriangle, HeartHandshake, Loader2 } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function Toggle({ checked, onChange, label, description }) {
    return (
        <div className="grid grid-cols-[minmax(0,1fr)_44px] items-center gap-4 py-3">
            <div className="min-w-0">
                <p className="text-sm font-semibold text-gray-800">{label}</p>
                {description && <p className="text-xs text-gray-400 mt-0.5">{description}</p>}
            </div>
            <button
                type="button"
                role="switch"
                aria-checked={checked}
                aria-label={label}
                onClick={onChange}
                className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${
                    checked ? "bg-indigo-500" : "bg-gray-200"
                }`}
            >
                <span
                    className={`absolute left-0.5 top-0.5 size-5 rounded-full bg-white shadow transition-transform ${
                        checked ? "translate-x-5" : "translate-x-0.5"
                    }`}
                />
            </button>
        </div>
    );
}

function SettingsCard({ title, description, children }) {
    return (
        <div className="bg-white rounded-2xl p-4 sm:p-5">
            <h2 className="font-bold text-gray-900">{title}</h2>
            {description && <p className="text-xs text-gray-400 mt-0.5 mb-4">{description}</p>}
            {!description && <div className="mb-4" />}
            {children}
        </div>
    );
}

function Field({ id, label, type = "text", value, onChange, placeholder }) {
    return (
        <div className="flex flex-col gap-1">
            <label className="text-xs font-semibold text-gray-500" htmlFor={id}>{label}</label>
            <input
                id={id}
                type={type}
                value={value}
                onChange={(e) => onChange(e.target.value)}
                placeholder={placeholder}
                className="p-2.5 border border-gray-300 rounded-xl text-sm text-gray-700 outline-0 focus:border-indigo-500"
            />
        </div>
    );
}

function AccountSettingsPage() {
    const { user, deleteAccount } = useAuth();
    const navigate = useNavigate();
    const [profile, setProfile] = useState({
        name: "",
        email: "",
        phone: "",
    });

    useEffect(() => {
        if (!user) return;
        setProfile({
            name: `${user.firstName || ""} ${user.lastName || ""}`.trim(),
            email: user.email || "",
            phone: user.phone || "",
        });
    }, [user]);

    const [password, setPassword] = useState({
        current: "",
        next: "",
        confirm: "",
    });

    const [notifications, setNotifications] = useState({
        orderUpdates: true,
        promotions: true,
        newArrivals: false,
        recommendations: true,
    });

    const [deleteStep, setDeleteStep] = useState(0);
    const [deleteReason, setDeleteReason] = useState("");
    const [deletePassword, setDeletePassword] = useState("");
    const [deleteConfirmation, setDeleteConfirmation] = useState("");
    const [deleteError, setDeleteError] = useState("");
    const [deleting, setDeleting] = useState(false);

    const handleDeleteAccount = async () => {
        if (!deleteReason || !deletePassword || deleteConfirmation !== "DELETE") {
            setDeleteError("Choose a reason, enter your password and type DELETE.");
            return;
        }
        setDeleting(true);
        setDeleteError("");
        try {
            await deleteAccount({ reason: deleteReason, password: deletePassword });
            navigate("/auth", { replace: true });
        } catch (err) {
            setDeleteError(err.message || "Unable to delete your account.");
        } finally {
            setDeleting(false);
        }
    };

    const passwordsMismatch =
        password.next.length > 0 &&
        password.confirm.length > 0 &&
        password.next !== password.confirm;

    const initials = user
        ? `${(user.firstName || "")[0] || ""}${(user.lastName || "")[0] || ""}`.toUpperCase() ||
          (user.email?.[0] || "?").toUpperCase()
        : "?";

    return (
        <div className="w-full min-w-0 flex flex-col gap-6 max-w-3xl">
            <div>
                <h1 className="text-2xl font-bold text-gray-900 mb-1">Account Settings</h1>
                <p className="text-sm text-gray-400">Manage your profile, security and notifications</p>
            </div>

            <SettingsCard title="Profile" description="This is how you appear across DropShop">
                <div className="flex flex-col sm:flex-row sm:items-center gap-4 mb-5">
                    <div className="relative w-fit">
                        <div className="size-16 rounded-full bg-[linear-gradient(135deg,#615fff,#917efa)] text-white text-lg font-bold flex items-center justify-center">
                            {initials}
                        </div>
                        <button
                            type="button"
                            className="absolute -bottom-1 -right-1 size-6 rounded-full bg-indigo-500 text-white flex items-center justify-center border-2 border-white"
                            aria-label="Change photo"
                        >
                            <Camera className="size-3" />
                        </button>
                    </div>
                    <p className="text-xs text-gray-400">JPG or PNG, at least 200x200px.</p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
                    <Field
                        id="fullName"
                        label="Full Name"
                        value={profile.name}
                        onChange={(v) => setProfile((p) => ({ ...p, name: v }))}
                    />
                    <Field
                        id="phone"
                        label="Phone Number"
                        value={profile.phone}
                        onChange={(v) => setProfile((p) => ({ ...p, phone: v }))}
                    />
                    <div className="sm:col-span-2">
                        <Field
                            id="email"
                            label="Email Address"
                            type="email"
                            value={profile.email}
                            onChange={(v) => setProfile((p) => ({ ...p, email: v }))}
                        />
                    </div>
                </div>

                <button
                    type="button"
                    className="text-xs font-semibold text-white bg-indigo-500 rounded-full px-4 py-2"
                >
                    Save Changes
                </button>
            </SettingsCard>

            <SettingsCard title="Password" description="Use at least 8 characters">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-2">
                    <div className="sm:col-span-2">
                        <Field
                            id="currentPassword"
                            label="Current Password"
                            type="password"
                            value={password.current}
                            onChange={(v) => setPassword((p) => ({ ...p, current: v }))}
                            placeholder="••••••••"
                        />
                    </div>
                    <Field
                        id="newPassword"
                        label="New Password"
                        type="password"
                        value={password.next}
                        onChange={(v) => setPassword((p) => ({ ...p, next: v }))}
                        placeholder="••••••••"
                    />
                    <Field
                        id="confirmPassword"
                        label="Confirm New Password"
                        type="password"
                        value={password.confirm}
                        onChange={(v) => setPassword((p) => ({ ...p, confirm: v }))}
                        placeholder="••••••••"
                    />
                </div>
                {passwordsMismatch && (
                    <p className="text-xs text-rose-500 mb-3">New passwords don't match.</p>
                )}
                <button
                    type="button"
                    disabled={passwordsMismatch}
                    className="text-xs font-semibold text-white bg-indigo-500 rounded-full px-4 py-2 disabled:opacity-40 disabled:cursor-not-allowed mt-3"
                >
                    Update Password
                </button>
            </SettingsCard>

            <SettingsCard title="Notifications">
                <div className="divide-y divide-gray-100">
                    <Toggle
                        label="Order Updates"
                        description="Shipping, delivery and order status changes"
                        checked={notifications.orderUpdates}
                        onChange={() => setNotifications((n) => ({ ...n, orderUpdates: !n.orderUpdates }))}
                    />
                    <Toggle
                        label="Promotions & Deals"
                        description="Flash sales and limited-time discounts"
                        checked={notifications.promotions}
                        onChange={() => setNotifications((n) => ({ ...n, promotions: !n.promotions }))}
                    />
                    <Toggle
                        label="New Arrivals"
                        description="When new products land in your favorite categories"
                        checked={notifications.newArrivals}
                        onChange={() => setNotifications((n) => ({ ...n, newArrivals: !n.newArrivals }))}
                    />
                    <Toggle
                        label="Recommendations"
                        description="Personalized picks based on your browsing"
                        checked={notifications.recommendations}
                        onChange={() => setNotifications((n) => ({ ...n, recommendations: !n.recommendations }))}
                    />
                </div>
            </SettingsCard>

            <div className="bg-white rounded-2xl p-4 sm:p-5 border border-rose-100">
                <div className="flex items-start gap-3">
                    <div className="w-9 h-9 rounded-full bg-rose-50 text-rose-500 flex items-center justify-center shrink-0">
                        <AlertTriangle className="size-4" />
                    </div>
                    <div className="flex-1">
                        <h2 className="font-bold text-gray-900">Delete Account</h2>
                        <p className="text-xs text-gray-400 mt-0.5 mb-3">
                            Your profile and saved personal data will be removed. Completed order records are anonymized for accounting.
                        </p>
                        {deleteStep === 0 ? (
                            <button
                                type="button"
                                onClick={() => setDeleteStep(1)}
                                className="text-xs font-semibold text-rose-500 border border-rose-200 rounded-full px-4 py-2 hover:bg-rose-50"
                            >
                                Delete My Account
                            </button>
                        ) : deleteStep === 1 ? (
                            <div className="rounded-2xl bg-rose-50/60 p-4">
                                <div className="flex items-start gap-3">
                                    <HeartHandshake className="mt-0.5 size-5 shrink-0 text-indigo-500" />
                                    <div>
                                        <p className="text-sm font-bold text-gray-900">Before you go, can we help?</p>
                                        <p className="mt-1 text-xs leading-5 text-gray-500">
                                            If this is about an order, delivery or account problem, support may be able to resolve it without deleting your account.
                                        </p>
                                        <Link to="/support" className="mt-2 inline-flex text-xs font-bold text-indigo-600">
                                            Visit Support Center
                                        </Link>
                                    </div>
                                </div>
                                <div className="mt-4 flex flex-wrap gap-2">
                                    <button type="button" onClick={() => setDeleteStep(2)} className="rounded-full bg-rose-500 px-4 py-2 text-xs font-bold text-white">
                                        Continue deleting
                                    </button>
                                    <button type="button" onClick={() => setDeleteStep(0)} className="rounded-full border border-gray-200 bg-white px-4 py-2 text-xs font-bold text-gray-600">
                                        Keep my account
                                    </button>
                                </div>
                            </div>
                        ) : (
                            <div className="space-y-4 rounded-2xl border border-rose-100 bg-rose-50/40 p-4">
                                <label className="block text-xs font-bold text-gray-600">
                                    Why are you leaving? <span className="text-rose-500">*</span>
                                    <select
                                        value={deleteReason}
                                        onChange={(event) => setDeleteReason(event.target.value)}
                                        className="mt-1.5 w-full rounded-xl border border-gray-200 bg-white px-3 py-2.5 text-sm font-normal outline-none focus:border-rose-400"
                                    >
                                        <option value="">Select a reason</option>
                                        <option value="I no longer need the account">I no longer need the account</option>
                                        <option value="I have privacy concerns">I have privacy concerns</option>
                                        <option value="I had a poor shopping experience">I had a poor shopping experience</option>
                                        <option value="I created another account">I created another account</option>
                                        <option value="Other">Other</option>
                                    </select>
                                </label>
                                <label className="block text-xs font-bold text-gray-600">
                                    Confirm your password <span className="text-rose-500">*</span>
                                    <input
                                        type="password"
                                        value={deletePassword}
                                        onChange={(event) => setDeletePassword(event.target.value)}
                                        autoComplete="current-password"
                                        className="mt-1.5 w-full rounded-xl border border-gray-200 bg-white px-3 py-2.5 text-sm font-normal outline-none focus:border-rose-400"
                                    />
                                </label>
                                <label className="block text-xs font-bold text-gray-600">
                                    Type <strong>DELETE</strong> to confirm
                                    <input
                                        value={deleteConfirmation}
                                        onChange={(event) => setDeleteConfirmation(event.target.value.toUpperCase())}
                                        className="mt-1.5 w-full rounded-xl border border-gray-200 bg-white px-3 py-2.5 text-sm font-normal outline-none focus:border-rose-400"
                                    />
                                </label>
                                {deleteError && <p className="text-xs font-semibold text-rose-600">{deleteError}</p>}
                                <div className="flex flex-wrap gap-2">
                                    <button
                                        type="button"
                                        onClick={handleDeleteAccount}
                                        disabled={deleting || !deleteReason || !deletePassword || deleteConfirmation !== "DELETE"}
                                        className="inline-flex items-center gap-2 text-xs font-semibold text-white bg-rose-500 rounded-full px-4 py-2 disabled:opacity-50"
                                    >
                                        {deleting && <Loader2 className="size-3.5 animate-spin" />}
                                        Permanently Delete Account
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => { setDeleteStep(0); setDeleteError(""); setDeletePassword(""); setDeleteConfirmation(""); }}
                                        disabled={deleting}
                                        className="text-xs font-semibold text-gray-500 border border-gray-200 bg-white rounded-full px-4 py-2"
                                    >
                                        Cancel
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}

export default AccountSettingsPage;
