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
      className="rounded-full border border-[#0B376D] px-5 py-3 text-sm font-semibold uppercase tracking-wide text-[#0B376D] transition hover:bg-[#0B376D] hover:text-[#FFF9F0]"
    >
      Logout
    </button>
  );
}
