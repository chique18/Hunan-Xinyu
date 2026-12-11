const express = require('express');
const request = require('supertest');
const { allowRoles } = require('../middleware/auth');

describe('role access control', () => {
  function appForRole(role) {
    const app = express();
    app.get('/protected', (req, res, next) => {
      req.user = { role };
      next();
    }, allowRoles('System Administrator','HR Manager','HR Officer'), (req, res) => res.json({ ok: true }));
    return app;
  }

  test('authorised role may access protected route', async () => {
    const response = await request(appForRole('HR Manager')).get('/protected');
    expect(response.status).toBe(200);
  });

  test('unauthorised employee is denied', async () => {
    const response = await request(appForRole('Employee')).get('/protected');
    expect(response.status).toBe(403);
  });
});
