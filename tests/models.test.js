import { describe, it } from "node:test";
import assert from "node:assert/strict";
import userModel from "../Models/user.model.js";
import ticket from "../Models/reclamation.model.js";

describe("Mongoose Models", () => {
  describe("userModel", () => {
    it("fails validation when required fields are missing", () => {
      const doc = new userModel({});
      const err = doc.validateSync();

      assert.ok(err);
      assert.ok(err.errors.name);
      assert.ok(err.errors.email);
      assert.ok(err.errors.societe);
      assert.ok(err.errors.password);
    });

    it("validates a complete user and applies default values", () => {
      const doc = new userModel({
        name: "Alice",
        email: "alice@example.com",
        societe: "App",
        password: "hashed-password",
      });
      const err = doc.validateSync();

      assert.equal(err, undefined);
      assert.equal(doc.isAccountVerified, false);
      assert.equal(doc.isAdmin, false);
      assert.equal(doc.verifyOtp, "");
      assert.equal(doc.resetOtp, "");
      assert.ok(doc.dateCreationUser instanceof Date);
    });
  });

  describe("reclamation (ticket) model", () => {
    it("fails validation when required fields are missing", () => {
      const doc = new ticket({});
      const err = doc.validateSync();

      assert.ok(err);
      assert.ok(err.errors.email);
      assert.ok(err.errors.typeR);
      assert.ok(err.errors.Categorie);
      assert.ok(err.errors.Urgence);
      assert.ok(err.errors.Titre);
      assert.ok(err.errors.Description);
    });

    it("validates a complete ticket and sets dateCreation default", () => {
      const doc = new ticket({
        email: "alice@example.com",
        typeR: "Incident",
        Categorie: "Logiciel",
        Urgence: "Haute",
        Titre: "Erreur 500",
        Description: "Le serveur renvoie une erreur 500.",
      });
      const err = doc.validateSync();

      assert.equal(err, undefined);
      assert.ok(doc.dateCreation instanceof Date);
    });
  });
});
