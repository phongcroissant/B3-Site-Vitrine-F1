// Icônes décoratives de la page d'accueil (traits fins, 24 x 24).
// Elles accompagnent toujours un texte : elles sont masquées aux lecteurs
// d'écran (aria-hidden) et n'ont donc pas d'alternative textuelle.

function Icon({ children, className = "h-5 w-5" }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      className={className}
    >
      {children}
    </svg>
  );
}

export const UserIcon = (props) => (
  <Icon {...props}>
    <circle cx="12" cy="8" r="4" />
    <path d="M4 21c0-4 3.6-7 8-7s8 3 8 7" />
  </Icon>
);

export const GlobeIcon = (props) => (
  <Icon {...props}>
    <circle cx="12" cy="12" r="9" />
    <path d="M3 12h18M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.6-3.8-9S9.5 5.6 12 3z" />
  </Icon>
);

export const ChartIcon = (props) => (
  <Icon {...props}>
    <path d="M6 20V11M12 20V5M18 20v-6" />
  </Icon>
);

export const GarageIcon = (props) => (
  <Icon {...props}>
    <path d="M3 10l9-6 9 6v10H3z" />
    <path d="M8 20v-6h8v6" />
  </Icon>
);

export const NoAdIcon = (props) => (
  <Icon {...props}>
    <circle cx="12" cy="12" r="9" />
    <path d="M5.6 5.6l12.8 12.8" />
  </Icon>
);

export const RefreshIcon = (props) => (
  <Icon {...props}>
    <path d="M20 12a8 8 0 1 1-2.3-5.6" />
    <path d="M20 4v5h-5" />
  </Icon>
);

export const ChatIcon = (props) => (
  <Icon {...props}>
    <path d="M4 5h16v11H9l-5 4z" />
  </Icon>
);

export const CheckIcon = (props) => (
  <Icon className="h-4 w-4 shrink-0 mt-1" {...props}>
    <path d="M5 12.5l4.5 4.5L19 7.5" />
  </Icon>
);

export const CartIcon = (props) => (
  <Icon {...props}>
    <path d="M3 4h2l2.4 11h11L21 8H7" />
    <circle cx="9.5" cy="19.5" r="1.3" />
    <circle cx="17" cy="19.5" r="1.3" />
  </Icon>
);

// Illustration d'un produit de la boutique, choisie d'après son nom
// (le catalogue n'a pas encore de photos).
export function ProductIllustration({ name }) {
  const label = name.toLowerCase();
  let shape;
  if (label.includes("casquette")) {
    shape = (
      <>
        <path d="M30 62a30 30 0 0 1 60 0z" fill="#3a3f4b" />
        <rect x="24" y="60" width="72" height="6" rx="1" fill="var(--f1-red)" />
      </>
    );
  } else if (label.includes("modèle") || label.includes("miniature")) {
    shape = (
      <>
        <path d="M18 66h84l-8-10H70l-8-6H44l-8 6H26z" fill="#3a3f4b" />
        <rect x="48" y="47" width="22" height="4" fill="var(--f1-red)" />
        <circle cx="36" cy="68" r="6" fill="#111318" />
        <circle cx="84" cy="68" r="6" fill="#111318" />
      </>
    );
  } else {
    // T-shirt par défaut
    shape = (
      <>
        <path
          d="M46 34l-18 10 6 12 8-4v30h36V52l8 4 6-12-18-10c-2 5-7 8-14 8s-12-3-14-8z"
          fill="#3a3f4b"
        />
        <rect x="53" y="34" width="14" height="4" rx="1" fill="var(--f1-red)" />
      </>
    );
  }
  return (
    <svg
      viewBox="0 0 120 100"
      width="120"
      height="100"
      aria-hidden="true"
      focusable="false"
      className="h-24 w-auto"
    >
      {shape}
    </svg>
  );
}
