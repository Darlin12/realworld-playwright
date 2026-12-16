const { expect } = require('@playwright/test');
const { newUser } = require('../data/builders');

class ConduitClient {
  constructor(request, token) {
    this.request = request;
    this.headers = token ? { Authorization: 'Token ' + token } : {};
  }

  async register() {
    const user = newUser();
    const response = await this.request.post('users', { data: { user } });
    expect([200, 201]).toContain(response.status());
    const result = await response.json();
    expect(result.user.token).toBeTruthy();
    expect(result.user.username).toBe(user.username);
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

  // These endpoints return the updated resource for both operations.
  async toggle(path, enabled) {
    const method = enabled ? 'POST' : 'DELETE';
    const response = await this.request.fetch(path, { method, headers: this.headers });
    expect(response.status(), method + ' ' + path).toBe(200);
    return response.json();
  }

  follow(username, enabled) {
    return this.toggle('profiles/' + encodeURIComponent(username) + '/follow', enabled);
  }

  favorite(slug, enabled) {
    return this.toggle(this.path(slug) + '/favorite', enabled);
  }

  async comment(slug, body) {
    const response = await this.request.post(this.path(slug) + '/comments', {
      headers: this.headers, data: { comment: { body } },
    });
    expect(response.status()).toBe(201);
    const { comment } = await response.json();
    expect(comment).toMatchObject({ id: expect.any(Number), body });
    return comment;
  }

  removeComment(slug, id) {
    return this.request.delete(this.path(slug) + '/comments/' + id, { headers: this.headers });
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
