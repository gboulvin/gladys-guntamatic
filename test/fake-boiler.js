export const DESC =
  '0;Boiler temperature;°C\n1;Buffer load;%\n2;Outdoor temperature;°C\n3;Hours;h\n';
export const DATA = '0;65,5\n1;42\n2;-20.00\n3;1200\n';

export const fakeFetch =
  (desc = DESC, data = DATA) =>
  async (url) => ({
    ok: true,
    status: 200,
    text: async () => (String(url).endsWith('daqdesc.cgi') ? desc : data),
  });
