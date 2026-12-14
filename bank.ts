// bank.ts - Unser sicheres TypeScript-Gehirn

export interface Konto {
  besitzer: string;
  guthaben: number;
}

export function ueberweisen(sender: Konto, empfaenger: Konto, betrag: number): string {
  if (!Number.isFinite(betrag)) {
    return "Fehler: Ungültiger Betrag!";
  }
  if (betrag <= 0) {
    return "Fehler: Betrag muss größer als 0 sein!";
  }
  if (sender === empfaenger) {
    return "Fehler: Sender und Empfänger dürfen nicht identisch sein!";
  }
  if (sender.guthaben < betrag) {
    return "Fehler: Nicht genug Credits!";
  }

  sender.guthaben -= betrag;
  empfaenger.guthaben += betrag;
  return `Erfolg: ${betrag} Credits von ${sender.besitzer} an ${empfaenger.besitzer} gesendet.`;
}
