-- Neapolis Car: texts and pictures of the 2026 rebuild. The 2023 facts stay.
-- Pictures are files of the site (public/projects/neapolis-car).

update public.projects set
  impact = '2023 version: the customer app is on Google Play, and the owner and staff use the admin app to manage reservations.',
  date = 'Jul - Sep 2023, rebuilt Dec 2026',
  context = 'Two-person team in 2023. Rebuilt on my own in 2026.',
  summary = 'Two mobile apps and an admin website for a car rental, transfer and excursion service. In 2023 I built the administrator app on my own, in a two-person team. In 2026 I rebuilt both apps and the server, and added the website.',
  highlights = array[
    'In 2023: customer app published on Google Play, with Konnect payment by my teammate; admin app used privately; both accepted by the owner and staff',
    'In the rebuild, customers see the full price, the deposit and the running offer before they book a car, a transfer or an excursion',
    'The server works out every price and never gives the same car twice for the same dates',
    'New admin website: bookings, cars, customers and offers, with revenue, cancellations and use of the fleet',
    'English, French and Arabic, light and dark; customers can delete their account and personal data in the app',
    'Automated server tests for prices, bookings and the admin website'
  ],
  status = 'The 2026 version is a working demo with invented data, tested on emulators. It is not published, and card payment is not active yet.',
  stack = array[
    'Flutter',
    'Django',
    'PostgreSQL',
    'Supabase',
    'Railway',
    'Firebase'
  ],
  screenshots = '[
  {
    "src": "/projects/neapolis-car/customer.webp",
    "alt": "Customer app: a car with its discount and deposit, its equipment, and the price details with extras"
  },
  {
    "src": "/projects/neapolis-car/admin.webp",
    "alt": "Admin app: the list of rentals, one request with its price, and the menu that changes its status"
  },
  {
    "src": "/projects/neapolis-car/dashboard.webp",
    "alt": "Admin website: the dashboard with the next pick-ups and returns, and the revenue (invented data)"
  }
]'::jsonb,
  fr = fr || '{
  "impact": "Version de 2023 : l’application client est sur Google Play, et le propriétaire et l’équipe utilisent l’application administrateur pour gérer les réservations.",
  "date": "juil. - sept. 2023, refait en déc. 2026",
  "context": "Équipe de deux personnes en 2023. Refait seul en 2026.",
  "summary": "Deux applications mobiles et un site d’administration pour un service de location de voitures, de transferts et d’excursions. En 2023, j’ai réalisé seul l’application administrateur, dans une équipe de deux. En 2026, j’ai refait les deux applications et le serveur, et ajouté le site.",
  "highlights": [
    "En 2023 : application client publiée sur Google Play, avec le paiement Konnect intégré par mon coéquipier ; application administrateur utilisée en privé ; les deux acceptées par le propriétaire et l’équipe",
    "Dans la nouvelle version, les clients voient le prix complet, la caution et l’offre en cours avant de réserver une voiture, un transfert ou une excursion",
    "Le serveur calcule tous les prix et ne donne jamais la même voiture deux fois aux mêmes dates",
    "Nouveau site d’administration : réservations, voitures, clients et offres, avec les revenus, les annulations et l’utilisation du parc",
    "Français, anglais et arabe, clair et sombre ; les clients peuvent supprimer leur compte et leurs données personnelles dans l’application",
    "Tests automatisés du serveur pour les prix, les réservations et le site d’administration"
  ],
  "status": "La version de 2026 est une démo fonctionnelle avec des données inventées, testée sur des émulateurs. Elle n’est pas publiée, et le paiement par carte n’est pas encore actif.",
  "screenshots": [
    {
      "alt": "Application client : une voiture avec sa remise et sa caution, ses équipements, et le détail du prix avec les options"
    },
    {
      "alt": "Application administrateur : la liste des locations, une demande avec son prix, et le menu qui change son statut"
    },
    {
      "alt": "Site d’administration : le tableau de bord avec les prochains départs et retours, et les revenus (données inventées)"
    }
  ]
}'::jsonb
where id = 'neapolis-car';
