"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { getOpenCart } from "@/lib/cart";
import { useAuth } from "@/context/AuthContext";
import { CartIcon } from "@/components/pages/Home/icons";

// En-tête commun (zone Z1 de la maquette) : logo, menu principal, connexion
// et panier. En mobile, le menu passe en burger et le panier reste visible.
const NAV_LINKS = [
  { href: "/driverList", label: "Pilotes" },
  { href: "/circuit", label: "Circuits" },
  { href: "/standings", label: "Classements" },
  { href: "/shop", label: "Boutique" },
  { href: "/premium", label: "Premium", badge: "Nouveau" },
];

const linkClass = (isActive) =>
  `inline-flex items-center gap-2 px-3 py-2 text-sm font-semibold rounded-lg transition-colors ${
    isActive
      ? "text-white shadow-[inset_0_-2px_0_var(--f1-red)]"
      : "text-white/75 hover:text-white"
  }`;

const outlineClass =
  "inline-flex items-center px-4 py-2 text-sm font-bold rounded-lg border border-white/25 text-white hover:border-white/60 hover:bg-white/5 transition-colors";

// Nombre d'articles du panier ouvert de l'utilisateur connecté.
function useCartCount(user, pathname) {
  const [count, setCount] = useState(0);
  useEffect(() => {
    let cancelled = false;
    async function load() {
      if (!user) return setCount(0);
      try {
        const cart = await getOpenCart(user.id);
        if (!cart) return !cancelled && setCount(0);
        const { data, error } = await supabase
          .from("carts_products")
          .select("quantite")
          .eq("id_panier", cart.id);
        if (error) throw error;
        const total = (data ?? []).reduce((sum, line) => sum + line.quantite, 0);
        if (!cancelled) setCount(total);
      } catch {
        // Le badge est un confort : en cas d'erreur, on ne l'affiche pas.
        if (!cancelled) setCount(0);
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, [user, pathname]);
  return count;
}

export default function Header() {
  const { user } = useAuth();
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const cartCount = useCartCount(user, pathname);

  // Actif sur la page elle-même ou ses sous-pages (/standings/...), mais pas
  // sur une page dont l'adresse commence pareil (/shopCart n'active pas /shop).
  const isActive = (href) => pathname === href || pathname.startsWith(`${href}/`);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    setMenuOpen(false);
  };

  const closeMenu = () => setMenuOpen(false);

  const navLink = ({ href, label, badge }, onClick) => (
    <Link
      key={href}
      href={href}
      onClick={onClick}
      aria-current={isActive(href) ? "page" : undefined}
      className={linkClass(isActive(href))}
    >
      {label}
      {badge && (
        <span className="rounded bg-[var(--f1-red)] px-1.5 py-0.5 text-[0.65rem] font-bold uppercase tracking-wide text-white">
          {badge}
        </span>
      )}
    </Link>
  );

  const cartLabel =
    cartCount > 0
      ? `Panier, ${cartCount} article${cartCount > 1 ? "s" : ""}`
      : "Panier";

  const cartLink = (
    <Link
      href="/shopCart"
      onClick={closeMenu}
      aria-label={cartLabel}
      aria-current={isActive("/shopCart") ? "page" : undefined}
      className="relative grid h-10 w-10 place-items-center rounded-lg border border-white/25 text-white hover:border-white/60"
    >
      <CartIcon className="h-5 w-5" />
      {cartCount > 0 && (
        <span
          aria-hidden="true"
          className="absolute -right-1.5 -top-1.5 grid h-5 min-w-5 place-items-center rounded-full bg-[var(--f1-red)] px-1 text-[0.7rem] font-bold text-white"
        >
          {cartCount}
        </span>
      )}
    </Link>
  );

  const accountLinks = user ? (
    <>
      {navLink({ href: "/orders", label: "Mes commandes" }, closeMenu)}
      <button type="button" onClick={handleLogout} className={outlineClass}>
        Déconnexion
      </button>
    </>
  ) : (
    <Link href="/login" onClick={closeMenu} className={outlineClass}>
      Connexion
    </Link>
  );

  const logo = (
    <Link href="/" onClick={closeMenu} className="flex items-center shrink-0">
      <Image
        src="/img/tracker.webp"
        alt="F1 Tracker, accueil"
        width={382}
        height={24}
        priority
        className="h-4 w-auto"
      />
    </Link>
  );

  return (
    <header className="sticky top-0 z-50 border-b border-white/10 bg-[rgba(24,26,32,0.92)] backdrop-blur-md">
      <div className="max-w-6xl mx-auto flex items-center gap-4 px-4 py-3">
        {logo}

        {/* Desktop : menu horizontal */}
        <nav aria-label="Navigation principale" className="hidden md:block flex-1">
          <ul className="flex items-center gap-1">
            {NAV_LINKS.map((link) => (
              <li key={link.href}>{navLink(link)}</li>
            ))}
          </ul>
        </nav>
        <div className="hidden md:flex items-center gap-2">
          {accountLinks}
          {cartLink}
        </div>

        {/* Mobile : panier toujours visible + bouton burger */}
        <div className="md:hidden ml-auto flex items-center gap-2">
          {cartLink}
          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            className="grid h-10 w-10 place-items-center rounded-lg text-2xl text-white"
            aria-label={menuOpen ? "Fermer le menu" : "Ouvrir le menu"}
            aria-expanded={menuOpen}
            aria-controls="menu-mobile"
          >
            <span aria-hidden="true">{menuOpen ? "✕" : "☰"}</span>
          </button>
        </div>
      </div>

      {menuOpen && (
        <nav
          id="menu-mobile"
          aria-label="Navigation principale"
          className="md:hidden border-t border-white/10 px-4 py-3"
        >
          <ul className="flex flex-col items-start gap-1">
            {NAV_LINKS.map((link) => (
              <li key={link.href}>{navLink(link, closeMenu)}</li>
            ))}
          </ul>
          <div className="mt-3 flex flex-wrap items-center gap-2">{accountLinks}</div>
        </nav>
      )}
    </header>
  );
}
