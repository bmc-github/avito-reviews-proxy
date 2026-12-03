export default async function handler(req, res) {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');

  const diag = {
    step: 'start',
    nodeVersion: process.version,
    envSet: Boolean(process.env.AVITO_SELLER_URL),
    envPreview: process.env.AVITO_SELLER_URL
      ? process.env.AVITO_SELLER_URL.slice(0, 30) + '...'
      : null,
  };

  if (!diag.envSet) {
    diag.step = 'no_env';
    return res.status(200).json({ diag, hint: 'AVITO_SELLER_URL не задана или деплой сделан до её добавления — нужен Redeploy' });
  }

  // Тест: достаёт ли сервер вообще страницу Авито
  diag.step = 'fetching_avito';
  try {
    const resp = await fetch(process.env.AVITO_SELLER_URL, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Safari/537.36',
        'Accept-Language': 'ru-RU,ru;q=0.9',
      },
    });
    diag.avitoStatus = resp.status;
    const html = await resp.text();
    diag.htmlLength = html.length;
    diag.hasReviewsWord = html.toLowerCase().includes('отзыв');
    diag.step = 'done';
  } catch (e) {
    diag.step = 'fetch_failed';
    diag.error = String(e && e.message ? e.message : e);
  }

  return res.status(200).json({ diag });
}
