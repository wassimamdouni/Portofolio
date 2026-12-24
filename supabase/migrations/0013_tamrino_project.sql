-- Tamrino replaces the BODY GYM BOUMHEL project card; texts approved by Wassim
-- (2026-12-24). The gym keeps its place in Experience, now linked to Tamrino.
-- The old project is only hidden: publish it again in the admin to undo.

insert into public.projects
  (id, position, published, title, cards, date, context, summary, impact, highlights, status, stack, screenshots, fr)
select
  'tamrino', position, true,
  'Tamrino - Gym Management Platform',
  '{mobile,web}',
  'Dec 2026',
  'Personal project, solo',
  'Tamrino runs the daily work of a gym. Members book classes, order products and log their workouts on their phone. The owner and the front desk handle members, payments, planning, orders and statistics in a web dashboard. It grew out of a freelance gym app I started in 2025, rebuilt with a new architecture and its own brand.',
  'One product from phone to database: a change made in the dashboard is what members see in the app.',
  array[
    'Flutter app with clean architecture, Bloc/Cubit and dependency injection',
    'React and TypeScript dashboard with owner and front desk roles, protected by two-factor sign-in',
    'PostgreSQL database on Supabase: row level security on every table, and SQL functions that check membership and free places before a booking',
    'Training log that works without internet and syncs when the connection is back',
    'Three languages, including right-to-left Arabic, in light and dark themes',
    'Automated tests for the app, the dashboard and the database access rules'
  ],
  'Working demo with invented data. Not published on Google Play or the App Store. Source code is private; a live walkthrough is available on request.',
  array[
    'Flutter',
    'Dart',
    'Bloc',
    'React',
    'TypeScript',
    'Tailwind CSS',
    'Supabase',
    'PostgreSQL',
    'Playwright'
  ],
  '[
  {
    "src": "/projects/tamrino/overview.webp",
    "alt": "The owner dashboard home page next to the member home page of the app"
  },
  {
    "src": "/projects/tamrino/booking.webp",
    "alt": "Booking a class: confirmation, schedule with the booked class, and home page with the next booking"
  },
  {
    "src": "/projects/tamrino/training.webp",
    "alt": "Training space: weekly summary, guided workout with a rest timer, and progress charts of an exercise"
  },
  {
    "src": "/projects/tamrino/shop.webp",
    "alt": "Shop: orders to prepare in the dashboard, and products in the app"
  },
  {
    "src": "/projects/tamrino/statistics.webp",
    "alt": "Statistics in the dark theme: active members, income, class occupancy and best-selling products"
  },
  {
    "src": "/projects/tamrino/languages.webp",
    "alt": "The app home page in French, Arabic and English"
  }
]'::jsonb,
  '{
  "impact": "Un seul produit, du téléphone à la base de données : ce que le gérant change dans le tableau de bord est ce que les membres voient dans l’application.",
  "title": "Tamrino - Plateforme de gestion de salle de sport",
  "date": "déc. 2026",
  "context": "Projet personnel, en solo",
  "summary": "Tamrino gère le quotidien d’une salle de sport. Les membres réservent leurs cours, commandent des produits et notent leurs entraînements sur leur téléphone. Le gérant et l’accueil suivent les membres, les paiements, le planning, les commandes et les statistiques dans un tableau de bord web. Le projet est né d’une application de salle de sport commencée en freelance en 2025, reconstruite avec une nouvelle architecture et sa propre marque.",
  "highlights": [
    "Application Flutter en clean architecture, avec Bloc/Cubit et injection de dépendances",
    "Tableau de bord en React et TypeScript, avec des rôles gérant et accueil, protégé par une connexion à deux facteurs",
    "Base PostgreSQL sur Supabase : règles d’accès par ligne sur chaque table, et fonctions SQL qui vérifient l’abonnement et les places libres avant une réservation",
    "Suivi d’entraînement utilisable sans internet, synchronisé au retour de la connexion",
    "Trois langues, dont l’arabe de droite à gauche, en thème clair et sombre",
    "Tests automatisés de l’application, du tableau de bord et des règles d’accès à la base"
  ],
  "status": "Démo fonctionnelle avec des données inventées. Non publiée sur Google Play ni sur l’App Store. Code source privé ; démonstration en direct sur demande.",
  "screenshots": [
    {
      "alt": "L’accueil du tableau de bord du gérant, à côté de l’accueil membre de l’application"
    },
    {
      "alt": "Réserver un cours : confirmation, planning avec le cours réservé, et accueil avec la prochaine réservation"
    },
    {
      "alt": "Espace entraînement : résumé de la semaine, séance guidée avec minuteur de repos, et courbes de progrès d’un exercice"
    },
    {
      "alt": "Boutique : commandes à préparer dans le tableau de bord, et produits dans l’application"
    },
    {
      "alt": "Statistiques en thème sombre : membres actifs, revenus, remplissage des cours et produits les plus vendus"
    },
    {
      "alt": "L’accueil de l’application en français, en arabe et en anglais"
    }
  ]
}'::jsonb
from public.projects where id = 'body-gym';

-- The code link led to a private repository: an error page for visitors.
update public.projects set published = false, github_url = null where id = 'body-gym';

update public.experience set
  summary = 'Designed and built a gym app on my own with Flutter and Firebase, from Figma screens to tests on real phones. Working prototype with class booking, offers, events, training programs, body measurements and push notifications. The project stopped before launch. I later rebuilt it as my own product, Tamrino.',
  project_id = 'tamrino',
  fr = fr || jsonb_build_object('summary', 'Conception et développement en solo d’une application de salle de sport avec Flutter et Firebase, des maquettes Figma aux tests sur de vrais téléphones. Prototype fonctionnel avec réservation des cours, offres, événements, programmes d’entraînement, mesures corporelles et notifications push. Le projet s’est arrêté avant le lancement. Je l’ai ensuite reconstruit pour en faire mon propre produit, Tamrino.'::text)
where org = 'BODY GYM BOUMHEL';
