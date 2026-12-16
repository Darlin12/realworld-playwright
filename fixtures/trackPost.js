const { expect } = require('@playwright/test');

// Follow the UI's actual backend and session, even if API_URL points elsewhere.
async function trackPost({ page }, use) {
  const pending = new Map();

  await use(async (response, article) => {
    const url = response.url() + '/' + encodeURIComponent(article.slug);
    const headers = { authorization: await response.request().headerValue('authorization') };
    pending.set(url, headers);
    return {
      url,
      async readStatus() {
        const result = await page.request.get(url, { headers });
        if (result.status() === 404) pending.delete(url);
        return result.status();
      },
    };
  });

  for (const [url, headers] of pending) {
    const cleanup = await page.request.delete(url, { headers });
    expect([200, 204, 404], 'Clean up the disposable article').toContain(cleanup.status());
  }
}

module.exports = { trackPost };
