-- Chest X-ray: texts, results and pictures of the 2026 update. The thesis result stays.
-- Pictures are files of the site (public/projects/chest-xray); they carry the credit of the X-ray: keep it.

update public.projects set
  date = 'Feb - Jun 2024, updated Dec 2026',
  context = 'Master''s graduation project, LIMTIC, Virtual University of Tunis. Thesis submitted and defended. Updated on my own in 2026.',
  summary = 'A four-class chest X-ray classifier and a U-Net that marks the lungs, served by a Django REST API and used by a Flutter app. In 2026 I retrained the models, redesigned the app and tested the classifier on X-rays from another hospital. It did much worse there, so the app now says that a doctor must read the X-ray.',
  highlights = array[
    'In the thesis: a custom CNN and six transfer-learning models compared, a standard and an advanced U-Net, and the CRISP-DM method',
    'Retrained in 2026: EfficientNetB0 reaches 92.98% on 3,175 test X-rays, ahead of the five other models I retrained',
    'Tested on 852 X-rays from a hospital in Granada, Spain (COVIDGR): 53.8% correct, and 77% of the patients without COVID were called COVID',
    'Likely reason: in the training data, the COVID images come from other sources than the rest, so the model partly learns the source and not the disease',
    'The app shows the score of each class and the lungs, and refuses pictures that are not chest X-rays',
    'Dataset: COVID-19 Radiography Database, 21,165 images; classes COVID-19, Normal, Lung Opacity, Viral Pneumonia'
  ],
  metrics = '[
  {
    "label": "Accuracy, own dataset",
    "value": "92.98%"
  },
  {
    "label": "Accuracy, new hospital",
    "value": "53.8%"
  },
  {
    "label": "Lung U-Net Dice",
    "value": "0.976"
  },
  {
    "label": "Lung U-Net IoU",
    "value": "0.954"
  },
  {
    "label": "Thesis accuracy",
    "value": "92.57%"
  }
]'::jsonb,
  metrics_caveat = '92.57% is the thesis result. The others are my own 2026 tests; the lung scores are on viral pneumonia X-rays only.',
  card_result = '92.98% on its own dataset, 53.8% at another hospital',
  status = 'Working demo, tested on my phone with the server on my computer. The app is not published.',
  screenshots = '[
  {
    "src": "/projects/chest-xray/app.webp",
    "alt": "The app in three steps: choose a chest X-ray, read the prediction with its warning, and see the lungs marked in red"
  },
  {
    "src": "/projects/chest-xray/scores.webp",
    "alt": "The score of each class in dark mode, and a picture refused because it is not a chest X-ray"
  }
]'::jsonb,
  fr = fr || '{
  "date": "févr. - juin 2024, mis à jour en déc. 2026",
  "context": "Projet de fin d’études de master, LIMTIC, Université Virtuelle de Tunis. Mémoire déposé et soutenu. Mis à jour seul en 2026.",
  "summary": "Un classifieur de radiographies thoraciques à quatre classes et un U-Net qui marque les poumons, servis par une API Django REST et utilisés par une application Flutter. En 2026, j’ai réentraîné les modèles, refait le design de l’application et testé le classifieur sur des radiographies d’un autre hôpital. Il y est beaucoup moins bon : l’application rappelle donc qu’un médecin doit lire la radiographie.",
  "highlights": [
    "Dans le mémoire : un CNN personnalisé et six modèles de transfer learning comparés, un U-Net standard et un U-Net avancé, et la méthode CRISP-DM",
    "Réentraîné en 2026 : EfficientNetB0 atteint 92,98 % sur 3 175 radiographies de test, devant les cinq autres modèles que j’ai réentraînés",
    "Testé sur 852 radiographies d’un hôpital de Grenade, en Espagne (COVIDGR) : 53,8 % de bonnes réponses, et 77 % des patients sans COVID classés COVID",
    "Raison probable : dans les données d’entraînement, les images COVID viennent d’autres sources que le reste, donc le modèle apprend en partie la source et non la maladie",
    "L’application affiche le score de chaque classe et les poumons, et refuse les images qui ne sont pas des radiographies thoraciques",
    "Jeu de données : COVID-19 Radiography Database, 21 165 images ; classes COVID-19, Normal, Opacité pulmonaire, Pneumonie virale"
  ],
  "metrics": [
    {
      "label": "Accuracy, mêmes données",
      "value": "92,98 %"
    },
    {
      "label": "Accuracy, autre hôpital",
      "value": "53,8 %"
    },
    {
      "label": "Dice U-Net poumons",
      "value": "0,976"
    },
    {
      "label": "IoU U-Net poumons",
      "value": "0,954"
    },
    {
      "label": "Accuracy du mémoire",
      "value": "92,57 %"
    }
  ],
  "metrics_caveat": "92,57 % est le résultat du mémoire. Les autres viennent de mes propres tests de 2026 ; les scores des poumons portent seulement sur des radiographies de pneumonie virale.",
  "card_result": "92,98 % sur son propre jeu de données, 53,8 % dans un autre hôpital",
  "status": "Démo fonctionnelle, testée sur mon téléphone avec le serveur sur mon ordinateur. L’application n’est pas publiée.",
  "screenshots": [
    {
      "alt": "L’application en trois étapes : choisir une radiographie, lire la prédiction avec son avertissement, et voir les poumons marqués en rouge"
    },
    {
      "alt": "Le score de chaque classe en mode sombre, et une image refusée parce que ce n’est pas une radiographie thoracique"
    }
  ]
}'::jsonb
where id = 'chest-xray';
