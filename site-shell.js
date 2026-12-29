/* Shared Echo Air Group navigation and page-shell behavior. */
(() => {
    "use strict";

    const siteHeader = document.getElementById("siteHeader");
    const mobileNav = document.getElementById("mobileNav");
    const menuButton = document.getElementById("menuButton");
    const pageName = (window.location.pathname.split("/").pop() || "index.html").toLowerCase();
    const previewHost = window.location.hostname.toLowerCase();
    const isPreviewHost =
        previewHost.endsWith(".onrender.com") ||
        previewHost.endsWith(".vercel.app") ||
        previewHost.endsWith(".netlify.app") ||
        previewHost === "localhost" ||
        previewHost === "127.0.0.1";

    if (isPreviewHost) {
        let robots = document.querySelector('meta[name="robots"]');
        if (!robots) {
            robots = document.createElement("meta");
            robots.name = "robots";
            document.head.appendChild(robots);
        }
        robots.content = "noindex,nofollow";

        const previewBadge = document.createElement("div");
        previewBadge.className = "eag-preview-badge";
        previewBadge.textContent = "PREVIEW BUILD · Changes here do not affect the live website";
        previewBadge.setAttribute("role", "status");
        if (!document.getElementById("eag-preview-banner")) document.body.appendChild(previewBadge);
    }

    // Apply the shared redesign to every public page except the original Booking experience.
    if (pageName !== "booking.html") {
        const redesignStyles = document.createElement("link");
        redesignStyles.rel = "stylesheet";
        redesignStyles.href = "site-redesign.css?v=20261218-full-preview";
        document.head.appendChild(redesignStyles);
    }

    // Premium site-wide visual system, loaded after each page stylesheet.
    const brandFonts = document.createElement("link");
    brandFonts.rel = "stylesheet";
    brandFonts.href = "https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700;800&family=IBM+Plex+Mono:wght@400;500;600&family=Manrope:wght@400;500;600;700;800&display=swap";
    document.head.appendChild(brandFonts);

    const premiumStyles = document.createElement("link");
    premiumStyles.rel = "stylesheet";
    premiumStyles.href = "eag-2026-redesign.css?v=20261229-premium";
    document.head.appendChild(premiumStyles);

    // Use the original photo logo supplied by the site owner.
    // The local wordmark remains only as a fallback if Google rejects the image request.
    const primaryBrandLogo = "echo-air-group-logo.svg?v=20261229";
    const fallbackBrandLogo = "echo-air-group-logo.svg?v=20261101-7";

    document.querySelectorAll("#siteHeader .brand-logo, footer .brand-logo").forEach((image) => {
        image.alt = "Echo Air Group logo";
        image.hidden = false;
        image.onerror = () => {
            image.onerror = null;
            image.src = fallbackBrandLogo;
        };
        image.src = primaryBrandLogo;
    });

    const activePage = {
        "manager.html": "join.html",
        "pilot.html": "ranking.html",
        "server.html": "ranking.html"
    }[pageName] || pageName;

    // Replace the crowded legacy link row with a compact, structured navigation.
    const primaryNav = document.querySelector("#siteHeader .navlinks");
    if (primaryNav) {
        primaryNav.innerHTML = `
            <a href="index.html">Home</a>
            <details class="eag-nav-group">
                <summary>Airline</summary>
                <div class="eag-nav-menu">
                    <a href="about.html">Our story</a>
                    <a href="fleet.html">Fleet centre</a>
                    <a href="routes.html">Route network</a>
                    <a href="airport-explorer.html">Airport explorer</a>
                    <a href="team.html">Our team</a>
                    <a href="community.html">Community</a>
                </div>
            </details>
            <details class="eag-nav-group">
                <summary>Fly with Echo</summary>
                <div class="eag-nav-menu">
                    <a href="booking.html">Book a flight</a>
                    <a href="join.html">Join Echo</a>
                    <a href="liveries.html">Livery library</a>
                    <a href="first-flight.html">Your first flight</a>
                    <a href="simulator-compatibility.html">Simulator guide</a>
                </div>
            </details>
            <details class="eag-nav-group">
                <summary>Pilot centre</summary>
                <div class="eag-nav-menu">
                    <a href="my-echo.html">My Echo</a>
                    <a href="ranking.html">Pilot dashboard</a>
                    <a href="pilot.html">Pilot profile</a>
                    <a href="route-centre.html">Route Centre</a>
                    <a href="operations-center.html">Operations Centre</a>
                    <a href="academy.html">Aviation Academy</a>
                    <a href="learning-centre.html">Learning Centre</a>
                    <a href="manual.html">Pilot manual</a>
                    <a href="flight-passport.html">Flight passport</a>
                    <a href="saved-route.html">Saved routes</a>
                </div>
            </details>
            <a href="contact.html">Contact</a>
        `;
    }

    const registerLink = document.querySelector("#siteHeader .register");
    if (registerLink) {
        registerLink.href = "join.html";
        registerLink.textContent = "Join the crew";
        registerLink.setAttribute("aria-label", "Join Echo Air Group");
    }

    const mobileLinks = document.querySelector("#siteHeader #mobileNav .container");
    if (mobileLinks) {
        mobileLinks.innerHTML = `
            <span class="eag-mobile-heading">Discover Echo</span>
            <a href="index.html">Home</a>
            <a href="about.html">Our story</a>
            <a href="fleet.html">Fleet centre</a>
            <a href="routes.html">Route network</a>
            <a href="airport-explorer.html">Airport explorer</a>
            <a href="team.html">Our team</a>
            <a href="community.html">Community</a>
            <span class="eag-mobile-heading">Fly with Echo</span>
            <a href="booking.html">Book a flight</a>
            <a href="join.html">Join Echo</a>
            <a href="liveries.html">Livery library</a>
            <a href="first-flight.html">Your first flight</a>
            <a href="simulator-compatibility.html">Simulator guide</a>
            <span class="eag-mobile-heading">Pilot centre</span>
            <a href="my-echo.html">My Echo</a>
            <a href="ranking.html">Pilot dashboard</a>
            <a href="pilot.html">Pilot profile</a>
            <a href="route-centre.html">Route Centre</a>
            <a href="operations-center.html">Operations Centre</a>
            <a href="academy.html">Aviation Academy</a>
            <a href="learning-centre.html">Learning Centre</a>
            <a href="manual.html">Pilot manual</a>
            <a href="flight-passport.html">Flight passport</a>
            <a href="saved-route.html">Saved routes</a>
            <a href="contact.html">Contact</a>
        `;
    }

    const footerLinks = document.querySelector("footer .foot-links");
    if (footerLinks) {
        footerLinks.innerHTML = `
            <div class="eag-footer-column">
                <strong>Discover</strong>
                <a href="index.html">Home</a>
                <a href="about.html">About Echo</a>
                <a href="fleet.html">Fleet</a>
                <a href="routes.html">Network</a>
                <a href="airport-explorer.html">Airport explorer</a>
                <a href="team.html">Our team</a>
                <a href="community.html">Community</a>
            </div>
            <div class="eag-footer-column">
                <strong>Fly with us</strong>
                <a href="booking.html">Book a flight</a>
                <a href="join.html">Join the airline</a>
                <a href="liveries.html">Livery library</a>
                <a href="first-flight.html">First flight guide</a>
                <a href="simulator-compatibility.html">Simulators</a>
                <a href="contact.html">Contact</a>
            </div>
            <div class="eag-footer-column">
                <strong>Pilot centre</strong>
                <a href="my-echo.html">My Echo</a>
                <a href="ranking.html">Pilot dashboard</a>
                <a href="route-centre.html">Route Centre</a>
                <a href="operations-center.html">Operations Centre</a>
                <a href="academy.html">Aviation Academy</a>
                <a href="learning-centre.html">Learning Centre</a>
                <a href="manual.html">Pilot manual</a>
            </div>
            <div class="eag-footer-column">
                <strong>Information</strong>
                <a href="legal.html">Legal information</a>
                <a href="privacy.html">Privacy</a>
                <a href="cookies.html">Cookies</a>
                <a href="contact.html">Get in touch</a>
                <a href="index.html#news">Latest news</a>
            </div>
        `;
    }

    // Add the Livery Library to shared navigation and footers across the website.
    function ensureLiveriesLink(container) {
        if (!container || container.querySelector('a[href="liveries.html"]')) return;

        const link = document.createElement("a");
        link.href = "liveries.html";
        link.textContent = "Liveries";

        const fleetLink = Array.from(container.querySelectorAll("a"))
            .find((item) => (item.getAttribute("href") || "").split("#")[0] === "fleet.html");

        if (fleetLink) {
            fleetLink.insertAdjacentElement("afterend", link);
        } else {
            container.appendChild(link);
        }
    }

    ensureLiveriesLink(document.querySelector("#siteHeader .navlinks"));
    ensureLiveriesLink(document.querySelector("#siteHeader #mobileNav .container"));
    ensureLiveriesLink(document.querySelector("footer .foot-links"));

    // Add Route Centre to the shared navigation while avoiding duplicates on its own page.
    function ensureRouteCentreLink(container) {
        if (!container || container.querySelector('a[href="route-centre.html"]')) return;
        const link = document.createElement("a");
        link.href = "route-centre.html";
        link.textContent = "Route Centre";
        const fleetLink = Array.from(container.querySelectorAll("a"))
            .find((item) => (item.getAttribute("href") || "").split("#")[0] === "fleet.html");
        if (fleetLink) fleetLink.insertAdjacentElement("afterend", link);
        else container.appendChild(link);
    }

    ensureRouteCentreLink(document.querySelector("#siteHeader .navlinks"));
    ensureRouteCentreLink(document.querySelector("#siteHeader #mobileNav .container"));
    ensureRouteCentreLink(document.querySelector("footer .foot-links"));
 
    // Keep My Echo available from the shared desktop, mobile and footer navigation.
    function ensureMyEagLink(container) {
        if (!container || container.querySelector('a[href="my-echo.html"]')) return;
        const link = document.createElement("a");
        link.href = "my-echo.html";
        link.textContent = "My Echo";
        if (pageName === "my-echo.html") { link.classList.add("active"); link.setAttribute("aria-current", "page"); }
        const pilotLink = Array.from(container.querySelectorAll("a"))
            .find(item => (item.getAttribute("href") || "").split("#")[0] === "ranking.html");
        if (pilotLink) pilotLink.insertAdjacentElement("afterend", link);
        else container.appendChild(link);
    }
    ensureMyEagLink(document.querySelector("#siteHeader .navlinks"));
    ensureMyEagLink(document.querySelector("#siteHeader #mobileNav .container"));
    ensureMyEagLink(document.querySelector("footer .foot-links"));


    // Homepage section links should work from every page.
    if (pageName !== "index.html") {
        document.querySelectorAll('a[href="#news"], a[href="#operations"], a[href="#faq"]').forEach((link) => {
            link.setAttribute("href", "index.html" + link.getAttribute("href"));
        });
    }

    // Keep desktop and mobile navigation in sync, including assistive technology.
    document.querySelectorAll("#siteHeader .navlinks a, #siteHeader #mobileNav a").forEach((link) => {
        const rawHref = link.getAttribute("href") || "";
        const pageHref = rawHref.split("#")[0];
        const targetPage = pageHref.split("/").pop().toLowerCase() || "index.html";
        const isActive = !rawHref.includes("#") && targetPage === activePage;

        link.classList.toggle("active", isActive);

        if (isActive) {
            link.setAttribute("aria-current", "page");
        } else {
            link.removeAttribute("aria-current");
        }
    });

    document.querySelectorAll("#siteHeader .navlinks .eag-nav-group").forEach((group) => {
        group.classList.toggle("has-active", Boolean(group.querySelector("a.active")));
    });

    function closeMenu(restoreFocus = false) {
        if (mobileNav) mobileNav.classList.remove("open");

        if (menuButton) {
            menuButton.setAttribute("aria-expanded", "false");
            menuButton.setAttribute("aria-label", "Open navigation menu");
            menuButton.textContent = "☰";

            if (restoreFocus) menuButton.focus();
        }

        document.body.classList.remove("menu-open");
    }

    window.toggleMenu = function toggleMenu() {
        if (!mobileNav || !menuButton) return;

        const isOpen = mobileNav.classList.toggle("open");
        menuButton.setAttribute("aria-expanded", String(isOpen));
        menuButton.setAttribute("aria-label", isOpen ? "Close navigation menu" : "Open navigation menu");
        menuButton.textContent = isOpen ? "×" : "☰";
        document.body.classList.toggle("menu-open", isOpen);
    };

    if (mobileNav) {
        mobileNav.querySelectorAll("a").forEach((link) => {
            link.addEventListener("click", () => closeMenu());
        });
    }

    document.addEventListener("keydown", (event) => {
        if (event.key === "Escape" && mobileNav?.classList.contains("open")) {
            closeMenu(true);
        }
    });

    // Keep the navigation available while scrolling; never hide it on downward scroll.
    function updateHeader() {
        if (!siteHeader) return;
        siteHeader.classList.toggle("scrolled", window.scrollY > 10);
        siteHeader.classList.remove("hide-on-scroll");
    }

    window.addEventListener("scroll", updateHeader, { passive: true });
    window.addEventListener("resize", () => {
        if (window.innerWidth > 1400) closeMenu();
    }, { passive: true });
    updateHeader();

    // Production analytics and consent are preserved; preview sessions are not tracked.
    if (!isPreviewHost) {
        // Install the shared WebControl tracker on every page that uses this site shell.
        // The homepage has a static copy as a fallback; this check prevents duplicate loading.
        const webControlSiteId = "12700946-2cf0-4a24-9d0f-f0fa1e719d7f";
        const webControlSiteKey = "fTb4Bh6XGwu__sPhSwlJ36WIt1MuQTBe";
        if (!document.querySelector('script[data-site-id="' + webControlSiteId + '"][src*="webcontrol-api.onrender.com/tracker.js"]')) {
            const trackerScript = document.createElement("script");
            trackerScript.src = "https://webcontrol-api.onrender.com/tracker.js";
            trackerScript.async = false;
            trackerScript.dataset.siteId = webControlSiteId;
            trackerScript.dataset.siteKey = webControlSiteKey;
            trackerScript.dataset.consentManaged = "external";
            trackerScript.dataset.webcontrolTracker = "true";
            document.body.appendChild(trackerScript);
        }
    
        // GoatCounter provides basic page-view statistics without cookies or a persistent browser ID.
        // Install it through the shared shell so every Echo Air Group page is counted consistently.
        const goatCounterEndpoint = "https://christianohms.goatcounter.com/count";
        if (
            !document.querySelector('script[data-eag-goatcounter="true"]') &&
            !document.querySelector('script[data-goatcounter="' + goatCounterEndpoint + '"]')
        ) {
            const goatCounterScript = document.createElement("script");
            goatCounterScript.src = "https://gc.zgo.at/count.js";
            goatCounterScript.async = true;
            goatCounterScript.dataset.goatcounter = goatCounterEndpoint;
            goatCounterScript.dataset.eagGoatcounter = "true";
            document.head.appendChild(goatCounterScript);
        }
    
        // Load shared privacy controls only when they are not already present on the page.
        if (!document.querySelector('link[data-eag-cookie-styles], link[href$="cookie-consent.css"]')) {
            const consentStyles = document.createElement("link");
            consentStyles.rel = "stylesheet";
            consentStyles.href = "cookie-consent.css";
            consentStyles.dataset.eagCookieStyles = "true";
            document.head.appendChild(consentStyles);
        }
    
        if (!document.querySelector('script[data-eag-cookie-script], script[src$="cookie-consent.js"]')) {
            const consentScript = document.createElement("script");
            consentScript.src = "cookie-consent.js";
            consentScript.dataset.eagCookieScript = "true";
            document.body.appendChild(consentScript);
        }
    
    }

    // Prevent test deployments from sending real application or contact submissions.
    if (isPreviewHost) {
        document.querySelectorAll('form[action^="https://formsubmit.co"], form[action*="forminit"]').forEach((form) => {
            form.addEventListener("submit", (event) => {
                event.preventDefault();
                event.stopImmediatePropagation();
                let note = form.querySelector(".eag-preview-form-note");
                if (!note) {
                    note = document.createElement("p");
                    note.className = "eag-preview-form-note";
                    note.setAttribute("role", "status");
                    form.appendChild(note);
                }
                note.textContent = "Form submissions are disabled in this preview. Use the live website for real applications and messages.";
            }, true);
        });
    }
})();
