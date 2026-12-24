/// The beta form. Posts to /api/register, same origin, and swaps the form for
/// a confirmation in place. With scripts off the form does nothing, so the
/// markup carries a noscript line pointing at the support address instead.

/// The same pattern the endpoint and the column use.
const EMAIL = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
const MAX_EMAIL = 254;
const SUPPORT = "tomato@v-ai.org";
const TROUBLE = `Something went wrong at our end. Please try again, or write to ${SUPPORT}.`;

/// Built as nodes, not markup: what someone typed is never parsed as HTML.
function confirmation(email: string): HTMLElement {
  const box = document.createElement("div");
  box.className = "reg-ok reg-rise";
  box.setAttribute("role", "status");
  box.setAttribute("data-reg-done", "");
  box.tabIndex = -1;

  const mark = document.createElement("span");
  mark.className = "reg-ok-mark";
  mark.setAttribute("aria-hidden", "true");
  mark.innerHTML = '<svg class="i" viewBox="0 0 24 24" width="18" height="18"><path d="M5 13l4 4L19 7"/></svg>';

  const words = document.createElement("div");
  const heading = document.createElement("p");
  heading.className = "text-[17px] font-semibold text-heading";
  heading.textContent = "You are on the list.";

  const detail = document.createElement("p");
  detail.className = "mt-1.5 text-[15px] leading-[1.55] text-muted";
  const address = document.createElement("b");
  address.className = "text-heading";
  address.textContent = email;
  detail.append("We will email you at ", address, " with your invite and how to install it. Nothing else, ever.");

  words.append(heading, detail);
  box.append(mark, words);
  return box;
}

export function startRegister(root: HTMLElement, fetcher: typeof fetch = fetch): void {
  const form = root.querySelector("form");
  const field = root.querySelector<HTMLInputElement>("[data-reg-email]");
  const button = root.querySelector<HTMLButtonElement>("[data-reg-submit]");
  const label = root.querySelector<HTMLElement>("[data-reg-label]");
  const status = root.querySelector<HTMLElement>("[data-reg-status]");
  if (!form || !field || !button || !label || !status) return;

  const resting = label.textContent ?? "Register";
  const hint = status.textContent ?? "";
  let sending = false;

  const complain = (message: string): void => {
    status.textContent = message;
    status.classList.add("reg-bad");
  };

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (sending) return;

    const email = field.value.trim().toLowerCase();
    field.removeAttribute("aria-invalid");
    status.classList.remove("reg-bad");

    if (email.length > MAX_EMAIL || !EMAIL.test(email)) {
      field.setAttribute("aria-invalid", "true");
      complain("That does not look like an email address.");
      field.focus();
      return;
    }

    sending = true;
    button.disabled = true;
    label.textContent = "Registering…";
    status.textContent = hint;

    try {
      const response = await fetcher("/api/register", {
        method: "POST",
        headers: { "content-type": "application/json" },
        // The honeypot travels with the form, so a script that fills it is caught.
        body: JSON.stringify({ email, trap: form.elements.namedItem("trap") instanceof HTMLInputElement ? (form.elements.namedItem("trap") as HTMLInputElement).value : "" }),
      });
      const body = (await response.json().catch(() => ({}))) as { ok?: boolean; message?: string };
      if (response.ok && body.ok !== false) {
        const done = confirmation(email);
        form.replaceWith(done);
        done.focus();
        return;
      }
      // A validation message stands alone; a failure at our end always offers
      // somewhere to turn, even if the server's wording forgot to.
      const message = body.message ?? TROUBLE;
      const ours = response.status >= 500 && !message.includes(SUPPORT);
      complain(ours ? `${message} If it keeps happening, write to ${SUPPORT}.` : message);
    } catch {
      complain(TROUBLE);
    } finally {
      sending = false;
      button.disabled = false;
      label.textContent = resting;
    }
  });
}
