import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { register, login, logout } from "../controllers/authController.js";
import { CreationTicket } from "../controllers/ticketController.js";
import { createMockRes } from "./helpers.js";

describe("Controllers", () => {
  describe("authController", () => {
    it("register returns 400 when required fields are missing", async () => {
      const req = { body: { email: "alice@example.com" } };
      const res = createMockRes();

      await register(req, res);

      assert.equal(res.statusCode, 400);
      assert.deepEqual(res.body, { success: false, message: "Missing details" });
    });

    it("login returns failure when email or password is missing", async () => {
      const req = { body: { email: "alice@example.com" } };
      const res = createMockRes();

      await login(req, res);

      assert.deepEqual(res.body, {
        success: false,
        message: "Email and Password are required ",
      });
    });

    it("logout clears tokenAuth cookie and returns success", () => {
      const req = {};
      const res = createMockRes();

      logout(req, res);

      assert.equal(res.clearedCookies.length, 1);
      assert.equal(res.clearedCookies[0].name, "tokenAuth");
      assert.deepEqual(res.body, { success: true, message: "logged out" });
    });
  });

  describe("ticketController", () => {
    it("CreationTicket returns failure when required fields are missing", async () => {
      const req = { body: { email: "alice@example.com", Titre: "Test" } };
      const res = createMockRes();

      await CreationTicket(req, res);

      assert.deepEqual(res.body, {
        success: false,
        message: "Missed Details !!!",
      });
    });
  });
});
