import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { ueberweisen } from "./bank.ts";

describe("ueberweisen", () => {
  it("überweist einen gültigen Betrag und aktualisiert beide Konten", () => {
    const chewbacca = { besitzer: "Chewbacca", guthaben: 1000 };
    const han = { besitzer: "Han Solo", guthaben: 250 };

    const ergebnis = ueberweisen(chewbacca, han, 100);

    assert.equal(
      ergebnis,
      "Erfolg: 100 Credits von Chewbacca an Han Solo gesendet.",
    );
    assert.equal(chewbacca.guthaben, 900);
    assert.equal(han.guthaben, 350);
  });

  it("erlaubt die Überweisung des gesamten Guthabens", () => {
    const chewbacca = { besitzer: "Chewbacca", guthaben: 1000 };
    const han = { besitzer: "Han Solo", guthaben: 250 };

    const ergebnis = ueberweisen(chewbacca, han, 1000);

    assert.equal(
      ergebnis,
      "Erfolg: 1000 Credits von Chewbacca an Han Solo gesendet.",
    );
    assert.equal(chewbacca.guthaben, 0);
    assert.equal(han.guthaben, 1250);
  });

  it("gibt bei negativem Betrag (-50) eine Fehlermeldung zurück statt einen Error zu werfen", () => {
    const chewbacca = { besitzer: "Chewbacca", guthaben: 1000 };
    const han = { besitzer: "Han Solo", guthaben: 250 };

    const ergebnis = ueberweisen(chewbacca, han, -50);

    assert.equal(ergebnis, "Fehler: Betrag muss größer als 0 sein!");
    assert.equal(chewbacca.guthaben, 1000);
    assert.equal(han.guthaben, 250);
  });

  it("gibt bei Betrag 0 eine Fehlermeldung zurück", () => {
    const chewbacca = { besitzer: "Chewbacca", guthaben: 1000 };
    const han = { besitzer: "Han Solo", guthaben: 250 };

    const ergebnis = ueberweisen(chewbacca, han, 0);

    assert.equal(ergebnis, "Fehler: Betrag muss größer als 0 sein!");
    assert.equal(chewbacca.guthaben, 1000);
    assert.equal(han.guthaben, 250);
  });

  it("lehnt ungültige Beträge (NaN, Infinity, -Infinity) ab", () => {
    for (const ungueltig of [Number.NaN, Number.POSITIVE_INFINITY, Number.NEGATIVE_INFINITY]) {
      const chewbacca = { besitzer: "Chewbacca", guthaben: 1000 };
      const han = { besitzer: "Han Solo", guthaben: 250 };

      const ergebnis = ueberweisen(chewbacca, han, ungueltig);

      assert.equal(ergebnis, "Fehler: Ungültiger Betrag!");
      assert.equal(chewbacca.guthaben, 1000);
      assert.equal(han.guthaben, 250);
    }
  });

  it("verhindert Selbstüberweisungen", () => {
    const chewbacca = { besitzer: "Chewbacca", guthaben: 1000 };

    const ergebnis = ueberweisen(chewbacca, chewbacca, 100);

    assert.equal(
      ergebnis,
      "Fehler: Sender und Empfänger dürfen nicht identisch sein!",
    );
    assert.equal(chewbacca.guthaben, 1000);
  });

  it("gibt bei unzureichendem Guthaben eine Fehlermeldung zurück", () => {
    const chewbacca = { besitzer: "Chewbacca", guthaben: 100 };
    const han = { besitzer: "Han Solo", guthaben: 250 };

    const ergebnis = ueberweisen(chewbacca, han, 500);

    assert.equal(ergebnis, "Fehler: Nicht genug Credits!");
    assert.equal(chewbacca.guthaben, 100);
    assert.equal(han.guthaben, 250);
  });
});
