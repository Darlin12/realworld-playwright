const { randomUUID } = require('node:crypto');

function newUser() {
  const username = 'qa' + randomUUID().replaceAll('-', '').slice(0, 12);
  return { username, email: username + '@example.com', password: randomUUID() };
}

function newArticle() {
  return {
    title: 'Playwright ' + randomUUID(),
    description: 'A temporary article for the Conduit demo',
    body: 'A **tested** revision.',
    tagList: ['testing'],
  };
}

module.exports = { newUser, newArticle };
