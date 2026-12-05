// Spisak gradova prikazanih na mapi.
// slug: deo URL-a, wiki: tačan naslov članka na sr.wikipedia.org
export const gradovi = [
  { slug: 'beograd', naziv: 'Beograd', wiki: 'Београд', lat: 44.8176, lng: 20.4569 },
  { slug: 'novi-sad', naziv: 'Novi Sad', wiki: 'Нови Сад', lat: 45.2671, lng: 19.8335 },
  { slug: 'nis', naziv: 'Niš', wiki: 'Ниш', lat: 43.3209, lng: 21.8958 },
  { slug: 'kragujevac', naziv: 'Kragujevac', wiki: 'Крагујевац', lat: 44.0128, lng: 20.9114 },
  { slug: 'subotica', naziv: 'Subotica', wiki: 'Суботица', lat: 46.1003, lng: 19.6658 },
  { slug: 'zrenjanin', naziv: 'Zrenjanin', wiki: 'Зрењанин', lat: 45.3816, lng: 20.3686 },
  { slug: 'pancevo', naziv: 'Pančevo', wiki: 'Панчево', lat: 44.8708, lng: 20.6403 },
  { slug: 'cacak', naziv: 'Čačak', wiki: 'Чачак', lat: 43.8914, lng: 20.3497 },
  { slug: 'kraljevo', naziv: 'Kraljevo', wiki: 'Краљево', lat: 43.7258, lng: 20.6896 },
  { slug: 'novi-pazar', naziv: 'Novi Pazar', wiki: 'Нови Пазар', lat: 43.1367, lng: 20.5122 },
  { slug: 'smederevo', naziv: 'Smederevo', wiki: 'Смедерево', lat: 44.6628, lng: 20.93 },
  { slug: 'leskovac', naziv: 'Leskovac', wiki: 'Лесковац', lat: 42.9981, lng: 21.9461 },
  { slug: 'valjevo', naziv: 'Valjevo', wiki: 'Ваљево', lat: 44.2751, lng: 19.8982 },
  { slug: 'krusevac', naziv: 'Kruševac', wiki: 'Крушевац', lat: 43.58, lng: 21.3339 },
  { slug: 'vranje', naziv: 'Vranje', wiki: 'Врање', lat: 42.5514, lng: 21.9003 },
  { slug: 'sabac', naziv: 'Šabac', wiki: 'Шабац', lat: 44.7489, lng: 19.6908 },
  { slug: 'uzice', naziv: 'Užice', wiki: 'Ужице', lat: 43.8586, lng: 19.8488 },
  { slug: 'sombor', naziv: 'Sombor', wiki: 'Сомбор', lat: 45.7742, lng: 19.1122 },
  { slug: 'pozarevac', naziv: 'Požarevac', wiki: 'Пожаревац', lat: 44.6196, lng: 21.1866 },
  { slug: 'pirot', naziv: 'Pirot', wiki: 'Пирот', lat: 43.1531, lng: 22.5861 },
  { slug: 'zajecar', naziv: 'Zaječar', wiki: 'Зајечар', lat: 43.9042, lng: 22.2847 },
  { slug: 'kikinda', naziv: 'Kikinda', wiki: 'Кикинда', lat: 45.8297, lng: 20.4653 },
  { slug: 'sremska-mitrovica', naziv: 'Sremska Mitrovica', wiki: 'Сремска Митровица', lat: 44.9764, lng: 19.6122 },
  { slug: 'jagodina', naziv: 'Jagodina', wiki: 'Јагодина', lat: 43.9771, lng: 21.2612 },
]

export const nadjiGrad = (slug) => gradovi.find((g) => g.slug === slug)
