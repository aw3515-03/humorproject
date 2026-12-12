"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import NavBar from "@/components/NavBar";

export default function ProfilePage() {
  const router = useRouter();
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [userId, setUserId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const supabase = createClient();

    async function load() {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        router.push("/login");
        return;
      }

      setUserId(user.id);

      const { data } = await supabase
        .from("profiles")
        .select("first_name, last_name")
        .eq("id", user.id)
        .single();

      if (data) {
        setFirstName(data.first_name ?? "");
        setLastName(data.last_name ?? "");
      }
      setLoading(false);
    }

    void load();
  }, [router]);

  const handleSave = async () => {
    if (!userId) return;

    setSaving(true);
    const supabase = createClient();
    const { error } = await supabase
      .from("profiles")
      .update({
        first_name: firstName.trim(),
        last_name: lastName.trim(),
      })
      .eq("id", userId);

    setSaving(false);
    if (error) alert("Save failed: " + error.message);
    else alert("Profile saved!");
  };

  const handleDeleteAccount = async () => {
    const confirmed = window.confirm(
      "Are you sure you want to permanently delete your account? This cannot be undone."
    );
    if (!confirmed) return;

    setDeleting(true);
    const supabase = createClient();
    const { error } = await supabase.rpc("delete_own_account");

    if (error) {
      setDeleting(false);
      alert("Account deletion failed: " + error.message);
      return;
    }

    await supabase.auth.signOut();
    router.push("/login");
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#080808]">
        <NavBar />
        <p className="px-6 py-12 text-white md:px-12">Loading...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#080808] text-white">
      <NavBar />

      <main className="mx-auto w-full max-w-[1200px] px-6 py-12 md:px-12 md:py-14">
        <h1 className="mb-10 text-4xl font-bold tracking-tight">Your Profile</h1>

        <section className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <div>
            <label htmlFor="first-name" className="mb-3 block text-xl font-semibold">
              First Name
            </label>
            <input
              id="first-name"
              type="text"
              value={firstName}
              onChange={(event) => setFirstName(event.target.value)}
              className="h-16 w-full rounded-none border border-zinc-700 bg-[#111111] px-4 text-lg text-white outline-none transition focus:border-zinc-400"
            />
          </div>

          <div>
            <label htmlFor="last-name" className="mb-3 block text-xl font-semibold">
              Last Name
            </label>
            <input
              id="last-name"
              type="text"
              value={lastName}
              onChange={(event) => setLastName(event.target.value)}
              className="h-16 w-full rounded-none border border-zinc-700 bg-[#111111] px-4 text-lg text-white outline-none transition focus:border-zinc-400"
            />
          </div>
        </section>

        <button
          type="button"
          onClick={handleSave}
          disabled={saving || !firstName.trim() || !lastName.trim()}
          className="mt-8 min-w-28 rounded-md bg-white px-6 py-3 font-semibold text-black transition hover:bg-zinc-200 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {saving ? "Saving..." : "Save"}
        </button>

        <div className="mt-20 border-t border-zinc-800 pt-8">
          <button
            type="button"
            onClick={handleDeleteAccount}
            disabled={deleting}
            className="rounded-md border border-red-500 px-5 py-3 font-semibold text-red-500 transition hover:bg-red-500 hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
          >
            {deleting ? "Deleting..." : "Delete Account"}
          </button>
        </div>
      </main>
    </div>
  );
}