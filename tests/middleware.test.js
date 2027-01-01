import { describe, it, before, after } from "node:test";
import assert from "node:assert/strict";
import jwt from "jsonwebtoken";
import userAuth from "../Middleware/userAuth.js";
import userAdmin from "../Middleware/userAdmin.js";
import { createMockRes } from "./helpers.js";

const TEST_SECRET = "test-jwt-secret-key";

describe("Auth Middleware", () => {
  let originalSecret;

  before(() => {
    originalSecret = process.env.JWT_SECRET;
    process.env.JWT_SECRET = TEST_SECRET;
  });

  after(() => {
    if (originalSecret === undefined) {
      delete process.env.JWT_SECRET;
    } else {
      process.env.JWT_SECRET = originalSecret;
    }
  });

  describe("userAuth", () => {
    it("returns 401 when tokenAuth cookie is missing", () => {
      const req = { cookies: {} };
      const res = createMockRes();
      let nextCalled = false;

      userAuth(req, res, () => {
        nextCalled = true;
      });

      assert.equal(nextCalled, false);
      assert.equal(res.statusCode, 401);
      assert.deepEqual(res.body, { success: false, message: "NON Autorisé" });
    });

    it("returns 401 when token is invalid", () => {
      const req = { cookies: { tokenAuth: "not-a-valid-jwt" } };
      const res = createMockRes();
      let nextCalled = false;

      userAuth(req, res, () => {
        nextCalled = true;
      });

      assert.equal(nextCalled, false);
      assert.equal(res.statusCode, 401);
      assert.deepEqual(res.body, {
        success: false,
        message: "Token invalide ou expiré",
      });
    });

    it("returns 401 when decoded token lacks id", () => {
      const token = jwt.sign({ email: "a@b.com" }, TEST_SECRET);
      const req = { cookies: { tokenAuth: token } };
      const res = createMockRes();
      let nextCalled = false;

      userAuth(req, res, () => {
        nextCalled = true;
      });

      assert.equal(nextCalled, false);
      assert.equal(res.statusCode, 401);
      assert.deepEqual(res.body, { success: false, message: "Token invalide" });
    });

    it("attaches req.user and calls next() for a valid token", () => {
      const token = jwt.sign({ id: "user-123", email: "a@b.com" }, TEST_SECRET);
      const req = { cookies: { tokenAuth: token } };
      const res = createMockRes();
      let nextCalled = false;

      userAuth(req, res, () => {
        nextCalled = true;
      });

      assert.equal(nextCalled, true);
      assert.equal(req.user.id, "user-123");
      assert.equal(req.user.email, "a@b.com");
    });
  });

  describe("userAdmin", () => {
    it("returns success: false when tokenAuth cookie is missing", () => {
      const req = { cookies: {} };
      const res = createMockRes();
      let nextCalled = false;

      userAdmin(req, res, () => {
        nextCalled = true;
      });

      assert.equal(nextCalled, false);
      assert.deepEqual(res.body, { success: false, message: "NON Autorisé" });
    });

    it("returns 401 when user is not an admin", () => {
      const token = jwt.sign({ id: "user-123", admin: false }, TEST_SECRET);
      const req = { cookies: { tokenAuth: token } };
      const res = createMockRes();
      let nextCalled = false;

      userAdmin(req, res, () => {
        nextCalled = true;
      });

      assert.equal(nextCalled, false);
      assert.equal(res.statusCode, 401);
      assert.deepEqual(res.body, { success: false, message: "Token invalide" });
    });

    it("attaches req.user and calls next() for a valid admin token", () => {
      const token = jwt.sign({ id: "admin-1", admin: true }, TEST_SECRET);
      const req = { cookies: { tokenAuth: token } };
      const res = createMockRes();
      let nextCalled = false;

      userAdmin(req, res, () => {
        nextCalled = true;
      });

      assert.equal(nextCalled, true);
      assert.equal(req.user.id, "admin-1");
      assert.equal(req.user.admin, true);
    });
  });
});
