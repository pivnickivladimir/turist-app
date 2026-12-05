// Pojednostavljuje tekst za pretragu: "Čačak" i "cacak" se poklapaju.
export const normalizuj = (s) =>
  s.toLowerCase().replace(/đ/g, 'dj').normalize('NFD').replace(/[̀-ͯ]/g, '')
