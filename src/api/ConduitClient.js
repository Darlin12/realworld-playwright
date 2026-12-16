const { expect } = require('@playwright/test');
const { randomUUID } = require('node:crypto');

class ConduitClient {
  constructor(request, token) {
    this.request = request;
    this.headers = token ? { Authorization: 'Token ' + token } : {};
  }

  async register() {
    const username = 'qa' + randomUUID().replaceAll('-', '').slice(0, 12);
    const user = { username, email: username + '@example.com', password: randomUUID() };
    const response = await this.request.post('users', { data: { user } });
    expect([200, 201]).toContain(response.status());
    const result = await response.json();
    expect(result.user.token).toBeTruthy();
    return new ConduitClient(this.request, result.user.token);
  }

  async read(path, params) {
    const response = await this.request.get(path, { params, headers: this.headers });
    expect(response.status(), path).toBe(200);
    expect(response.headers()['content-type']).toContain('application/json');
    return response.json();
  }

  async articles(params) {
    return this.read('articles', params);
  }

  path(slug) {
    return 'articles/' + encodeURIComponent(slug);
  }

  async publish(article) {
    const response = await this.request.post('articles', { headers: this.headers, data: { article } });
    expect([200, 201]).toContain(response.status());
    return (await response.json()).article;
  }

  edit(slug, article) {
    return this.request.put(this.path(slug), { headers: this.headers, data: { article } });
  }

  remove(slug) {
    return this.request.delete(this.path(slug), { headers: this.headers });
  }
}

module.exports = { ConduitClient };
