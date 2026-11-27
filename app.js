document.addEventListener("DOMContentLoaded", function () {
  const API_URL = "https://escovon-api.onrender.com";
  const TOKEN_KEY = "escovon_token";

  // Navigation entre les pages
  const navigationButtons = document.querySelectorAll("nav button[data-page]");
  const pageButtons = document.querySelectorAll("[data-page]");

  function showPage(pageId) {
    const selectedPage = document.getElementById(pageId);

    if (!selectedPage || !selectedPage.classList.contains("panel")) return;

    document.querySelectorAll(".panel").forEach(function (panel) {
      panel.classList.remove("active");
    });

    selectedPage.classList.add("active");

    navigationButtons.forEach(function (button) {
      button.classList.toggle("active", button.dataset.page === pageId);
    });

    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  pageButtons.forEach(function (button) {
    button.addEventListener("click", function () {
      showPage(button.dataset.page);
    });
  });

  // Afficher les messages
  function showMessage(element, message, success) {
    if (!element) return;

    element.textContent = message;
    element.style.color = success ? "green" : "red";
  }

  // Envoyer une demande au serveur
  async function apiRequest(endpoint, data, token) {
    const headers = {
      "Content-Type": "application/json"
    };

    if (token) {
      headers.Authorization = "Bearer " + token;
    }

    const response = await fetch(API_URL + endpoint, {
      method: data ? "POST" : "GET",
      headers: headers,
      body: data ? JSON.stringify(data) : undefined
    });

    const result = await response.json().catch(function () {
      return {};
    });

    if (!response.ok) {
      throw new Error(result.message || result.error || "Une erreur est survenue.");
    }

    return result;
  }

  // Inscription
  const registerForm = document.getElementById("registerForm");
  const registerMessage = document.getElementById("registerMessage");

  if (registerForm) {
    registerForm.addEventListener("submit", async function (event) {
      event.preventDefault();

      const nom = document.getElementById("nom").value.trim();
      const prenom = document.getElementById("prenom").value.trim();
      const telephone = document.getElementById("telephone").value.trim();
      const email = document.getElementById("email").value.trim();
      const password = document.getElementById("password").value;
      const confirmPassword = document.getElementById("confirmPassword").value;

      if (password !== confirmPassword) {
        showMessage(registerMessage, "Les deux mots de passe ne correspondent pas.", false);
        return;
      }

      if (password.length < 6) {
        showMessage(registerMessage, "Le mot de passe doit contenir au moins 6 caractères.", false);
        return;
      }

      showMessage(registerMessage, "Création de votre compte en cours...", true);

      try {
        const result = await apiRequest("/api/auth/register", {
          nom: nom,
          prenom: prenom,
          telephone: telephone,
          email: email,
          password: password
        });

        if (result.token) {
          localStorage.setItem(TOKEN_KEY, result.token);
        }

        showMessage(
          registerMessage,
          "Votre compte a été créé avec succès ! Vous pouvez maintenant vous connecter.",
          true
        );

        registerForm.reset();
      } catch (error) {
        showMessage(registerMessage, error.message, false);
      }
    });
  }

  // Connexion
  const loginForm = document.getElementById("loginForm");
  const loginMessage = document.getElementById("loginMessage");

  if (loginForm) {
    loginForm.addEventListener("submit", async function (event) {
      event.preventDefault();

      const identifier = document.getElementById("loginEmail").value.trim();
      const password = document.getElementById("loginPassword").value;

      showMessage(loginMessage, "Connexion en cours...", true);

      try {
        const result = await apiRequest("/api/auth/login", {
          identifier: identifier,
          password: password
        });

        if (!result.token) {
          throw new Error("Le serveur n'a pas envoyé de jeton de connexion.");
        }

        localStorage.setItem(TOKEN_KEY, result.token);

        showMessage(loginMessage, "Connexion réussie !", true);

        await checkSession();
      } catch (error) {
        showMessage(loginMessage, error.message, false);
      }
    });
  }

  // Afficher l'état de connexion
  async function checkSession() {
    const token = localStorage.getItem(TOKEN_KEY);

    if (!token) return;

    try {
      const result = await apiRequest("/api/auth/me", null, token);

      let banner = document.getElementById("escovonUserBanner");

      if (!banner) {
        banner = document.createElement("div");
        banner.id = "escovonUserBanner";
        banner.style.padding = "12px";
        banner.style.margin = "12px";
        banner.style.background = "#e8f5e9";
        banner.style.borderRadius = "8px";

        document.body.prepend(banner);
      }

      const user = result.user || result;

      const name = [
        user.prenom || "",
        user.nom || ""
      ].join(" ").trim();

      banner.textContent = "Bienvenue sur ESCOVON " + (name || "!");

      const logoutButton = document.createElement("button");
      logoutButton.textContent = "Déconnexion";
      logoutButton.style.marginLeft = "12px";

      logoutButton.addEventListener("click", function () {
        localStorage.removeItem(TOKEN_KEY);
        banner.remove();
        window.location.reload();
      });

      banner.appendChild(logoutButton);

    } catch (error) {
      localStorage.removeItem(TOKEN_KEY);
    }
  }

  // Les commissions restent à zéro tant que le système
  // de paiement et de commissions n'est pas activé.
  document.querySelectorAll("[data-commission]").forEach(function (element) {
    element.textContent = "0 FCFA";
  });

  document.querySelectorAll("[data-balance]").forEach(function (element) {
    element.textContent = "0 FCFA";
  });

  // Vérifier si un utilisateur est déjà connecté
  checkSession();

  console.log("ESCOVON est prêt !");
});

