(() => {
  const DEFAULT_DATA = {
    waehrung: "Galactic Credits",
    konten: [
      { besitzer: "Chewbacca", guthaben: 1000 },
      { besitzer: "Han Solo", guthaben: 250 },
    ],
  };

  // Identische Validierungs- und Buchungslogik wie in bank.ts
  function ueberweisen(sender, empfaenger, betrag) {
    if (!Number.isFinite(betrag)) {
      return { ok: false, nachricht: "Fehler: Ungültiger Betrag!" };
    }
    if (betrag <= 0) {
      return { ok: false, nachricht: "Fehler: Betrag muss größer als 0 sein!" };
    }
    if (sender === empfaenger) {
      return {
        ok: false,
        nachricht: "Fehler: Sender und Empfänger dürfen nicht identisch sein!",
      };
    }
    if (sender.guthaben < betrag) {
      return { ok: false, nachricht: "Fehler: Nicht genug Credits!" };
    }

    sender.guthaben -= betrag;
    empfaenger.guthaben += betrag;
    return {
      ok: true,
      nachricht: `${formatCredits(betrag)} von ${sender.besitzer} an ${empfaenger.besitzer}`,
    };
  }

  function formatCredits(value) {
    return `${new Intl.NumberFormat("de-DE").format(value)} Credits`;
  }

  const currencyLabel = document.getElementById("currency-label");
  const accountsList = document.getElementById("accounts-list");
  const senderSelect = document.getElementById("sender-select");
  const recipientSelect = document.getElementById("recipient-select");
  const amountInput = document.getElementById("amount-input");
  const transferForm = document.getElementById("transfer-form");
  const errorBanner = document.getElementById("error-banner");
  const successBanner = document.getElementById("success-banner");
  const successDetail = document.getElementById("success-detail");
  const quickAmountButtons = document.querySelectorAll(".quick-amount-btn");

  let konten = DEFAULT_DATA.konten.map((konto) => ({ ...konto }));
  let hideSuccessTimer = null;

  function renderAccounts(updatedIndices = []) {
    accountsList.innerHTML = "";
    konten.forEach((konto, index) => {
      const tile = document.createElement("div");
      tile.className = "account-tile";
      if (updatedIndices.includes(index)) {
        tile.classList.add("is-updated");
      }

      const name = document.createElement("span");
      name.className = "account-name";
      name.textContent = konto.besitzer;

      const balance = document.createElement("strong");
      balance.className = "account-balance";
      balance.textContent = formatCredits(konto.guthaben);

      tile.append(name, balance);
      accountsList.appendChild(tile);
    });
  }

  function populateSelects() {
    senderSelect.innerHTML = "";
    recipientSelect.innerHTML = "";

    konten.forEach((konto, index) => {
      const senderOption = document.createElement("option");
      senderOption.value = String(index);
      senderOption.textContent = konto.besitzer;
      senderSelect.appendChild(senderOption);

      const recipientOption = document.createElement("option");
      recipientOption.value = String(index);
      recipientOption.textContent = konto.besitzer;
      recipientSelect.appendChild(recipientOption);
    });

    if (konten.length > 1) {
      senderSelect.value = "0";
      recipientSelect.value = "1";
    }
  }

  function hideSuccessAnimation() {
    if (hideSuccessTimer !== null) {
      window.clearTimeout(hideSuccessTimer);
      hideSuccessTimer = null;
    }
    successBanner.classList.remove("is-active");
    successBanner.hidden = true;
  }

  function showError(message) {
    hideSuccessAnimation();
    errorBanner.textContent = message;
    errorBanner.hidden = false;
    errorBanner.classList.remove("is-visible");
    void errorBanner.offsetWidth;
    errorBanner.classList.add("is-visible");
  }

  function hideError() {
    errorBanner.hidden = true;
    errorBanner.classList.remove("is-visible");
  }

  function showSuccessAnimation(detailText) {
    hideError();
    if (hideSuccessTimer !== null) {
      window.clearTimeout(hideSuccessTimer);
    }

    successDetail.textContent = detailText;
    successBanner.hidden = false;
    successBanner.classList.remove("is-active");
    // Reflow erzwingen, damit die CSS-Animation bei jeder Überweisung neu startet
    void successBanner.offsetWidth;
    successBanner.classList.add("is-active");

    hideSuccessTimer = window.setTimeout(() => {
      successBanner.classList.remove("is-active");
      successBanner.hidden = true;
      hideSuccessTimer = null;
    }, 3600);
  }

  async function init() {
    try {
      const response = await fetch("./konten.json");
      if (response.ok) {
        const data = await response.json();
        if (data.waehrung) {
          currencyLabel.textContent = data.waehrung;
        }
        if (Array.isArray(data.konten) && data.konten.length > 0) {
          konten = data.konten.map((konto) => ({
            besitzer: String(konto.besitzer),
            guthaben: Number(konto.guthaben),
          }));
        }
      }
    } catch {
      // Fallback auf DEFAULT_DATA (z. B. beim direkten Öffnen über file://)
    }

    populateSelects();
    renderAccounts();
  }

  quickAmountButtons.forEach((button) => {
    button.addEventListener("click", () => {
      amountInput.value = button.dataset.amount || "100";
      amountInput.focus();
    });
  });

  transferForm.addEventListener("submit", (event) => {
    event.preventDefault();

    const senderIndex = Number(senderSelect.value);
    const recipientIndex = Number(recipientSelect.value);
    const betrag = Number(amountInput.value);

    const sender = konten[senderIndex];
    const empfaenger = konten[recipientIndex];
    if (!sender || !empfaenger) {
      showError("Fehler: Konto nicht gefunden!");
      return;
    }

    const result = ueberweisen(sender, empfaenger, betrag);
    if (!result.ok) {
      showError(result.nachricht);
      return;
    }

    renderAccounts([senderIndex, recipientIndex]);
    showSuccessAnimation(result.nachricht);
  });

  init();
})();
