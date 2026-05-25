"use client";

export default function AdminLogoutButton() {
  async function handleLogout() {
    await fetch("/api/admin-logout", {
      method: "POST",
    });

    window.location.href = "/admin";
  }

  return (
    <button
      type="button"
      onClick={handleLogout}
      className="rounded-full border border-[#3D2B1F] px-5 py-3 text-sm font-semibold uppercase tracking-wide text-[#3D2B1F]"
    >
      Logout
    </button>
  );
}