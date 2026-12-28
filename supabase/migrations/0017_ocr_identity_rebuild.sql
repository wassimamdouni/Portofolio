-- ID Card Check with OCR: texts and pictures of the 2026 rebuild. The 2021
-- internship facts stay. Pictures are files of the site (public/projects/ocr-identity).

update public.projects set
  date = 'Aug - Sep 2021, rebuilt Dec 2026',
  context = 'Internship at Siege STB in 2021, under supervision. Rebuilt in 2026 as a personal project.',
  summary = 'Android (Java) app that signs clients in with their national ID card. A Django backend reads the card photo with Tesseract, in Arabic, and compares it with the stored records before asking for the password. The 2021 code is lost, so I rebuilt the app from my internship report.',
  highlights = array[
    'In 2021: organized the OCR text (JSON) for the backend, and tested the OCR API with Postman and the app on a real phone',
    'In the rebuild, OCR runs on the backend itself: card photos are never stored or sent to another service',
    'Signing in needs both a matching card and the password; another card with the same number is refused',
    'Demo transfers check the receiver first, and a repeated request never pays twice',
    'Automated backend tests, including OCR on made-up cards and simulated phone photos'
  ],
  status = 'Working demo with made-up cards and play money, tested on an emulator. Not tested on real ID cards, not published, and not linked to any bank.',
  stack = array[
    'Java',
    'Android',
    'Django',
    'Tesseract OCR',
    'Postman'
  ],
  screenshots = '[
  {
    "src": "/projects/ocr-identity/scan.webp",
    "alt": "Scanning a made-up ID card, then checking the details read from it"
  },
  {
    "src": "/projects/ocr-identity/transfer.webp",
    "alt": "The profile with the balance and personal code, a demo transfer after checking the receiver, and the receipt"
  }
]'::jsonb,
  fr = fr || '{
  "date": "août - sept. 2021, refait en déc. 2026",
  "context": "Stage chez Siege STB en 2021, sous supervision. Refait en 2026 comme projet personnel.",
  "summary": "Application Android (Java) qui connecte les clients avec leur carte d’identité nationale. Un backend Django lit la photo de la carte avec Tesseract, en arabe, et la compare aux données enregistrées avant de demander le mot de passe. Le code de 2021 est perdu : j’ai refait l’application à partir de mon rapport de stage.",
  "highlights": [
    "En 2021 : organisation du texte OCR (JSON) pour le backend, et tests de l’API OCR avec Postman et de l’application sur un vrai téléphone",
    "Dans la nouvelle version, l’OCR tourne sur le backend lui-même : les photos de cartes ne sont jamais enregistrées ni envoyées à un autre service",
    "La connexion demande à la fois une carte qui correspond et le mot de passe ; une autre carte avec le même numéro est refusée",
    "Les virements de démonstration vérifient d’abord le destinataire, et une demande répétée n’est jamais payée deux fois",
    "Tests automatisés du backend, dont l’OCR sur des cartes inventées et des photos de téléphone simulées"
  ],
  "status": "Démo fonctionnelle avec des cartes inventées et de l’argent fictif, testée sur un émulateur. Non testée sur de vraies cartes d’identité, non publiée et sans lien avec une banque.",
  "screenshots": [
    {
      "alt": "Scan d’une carte d’identité inventée, puis vérification des informations lues"
    },
    {
      "alt": "Le profil avec le solde et le code personnel, un virement de démonstration après vérification du destinataire, et le reçu"
    }
  ]
}'::jsonb
where id = 'ocr-identity';
