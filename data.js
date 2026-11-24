/* ============================================================
   Every shipped thing, and where it sits.

   The page draws itself from this file. Edit here, not in the
   markup: index.html carries no project copy at all.

   Status vocabulary, and each has to be literally true:
     running  deployed and in real use by someone who is not me
     live     deployed and reachable, no claim about users
     private  built and working, no public repo, not deployed
     archive  older public work, still up, not worked on now
   ============================================================ */

window.PORTFOLIO = {

  groups: [
    {
      id: "inuse",
      name: "In real use",
      lede: "Four businesses run on these today. The gym takes payments through " +
            "one, the distributor checks its dues in another, and two mentors " +
            "get their clients through the websites below.",
    },
    {
      id: "business",
      name: "Built for small businesses",
      lede: "Working products for the kind of business that gets quoted enterprise " +
            "prices for software, priced against what it earns back instead.",
    },
    {
      id: "transit",
      name: "Transit and maps",
      lede: "The same idea four times: take a network, price it, time it, and " +
            "draw it so a stranger can read it.",
    },
    {
      id: "money",
      name: "Money",
      lede: "Tools for reading markets and tracking what I own, so I stop paying " +
            "other people for them.",
    },
    {
      id: "personal",
      name: "For me and my friends",
      lede: "Nobody is paying for these. I built them because I wanted them.",
    },
  ],

  /* Projects sharing a stack. Membership shows as a line on every member's
     expanded card, because "I built this four times on the same foundation"
     is a claim about reuse worth making explicitly. */
  stacks: [
    { id: "drizzle", label: "Next.js + Drizzle + Neon",
      members: ["squadfit", "tarvo", "jcomm", "jimvathsan"] },
    { id: "native", label: "PWA + native",
      members: ["squadfit", "tatak"] },
    { id: "offline", label: "Offline first",
      members: ["tatak", "misal"] },
  ],

  projects: [

    /* ---------------- Client work ---------------- */
    {
      id: "squadfit", group: "inuse",
      name: "SquadFit", status: "running", version: "v2.70.0",
      outcome: "For the price of two memberships a month, a gym gets three products: " +
               "a sales suite, a member app, and workout tracking.",
      solves: "Gyms run on paper receipt books and signature registers, and pay " +
              "for nothing else because everything else is priced for chains.",
      replaces: "Three separate products a small gym could never justify buying: " +
                "a sales and billing suite, a branded member app, and a workout " +
                "tracker. It costs about what two members pay.",
      what: "The owner gets a full sales suite: plans, payments, dues, renewals " +
            "and QR check-in, with the paper receipt book and the signature " +
            "register gone. The member gets an app in the mould of Cult.fit, and " +
            "workout tracking that stands next to Hevy: sets, streaks, tension, " +
            "and a weekly race against their squad.",
      stack: ["Next.js 16", "React 19", "Drizzle", "Neon", "Better Auth", "Expo"],
      surface: "One backend, two surfaces, one version number: a PWA and a " +
               "React Native Android app that share their domain code verbatim.",
      notes: [
        "Trilingual: English, Tamil and Hindi.",
        "Charts are hand-rolled SVG. No chart library.",
        "Workout Squads, a Flutter app for squad check-ins, was the first " +
        "attempt at this idea and is where it started.",
      ],
      links: [{ label: "getsquadfit.com", href: "https://getsquadfit.com" }],
      repo: null,
    },
    {
      id: "pharmacare", group: "inuse",
      name: "PharmaCare", status: "running",
      outcome: "A distributor can finally see who owes what, without opening the ERP.",
      solves: "A distributor's receivables lived inside a legacy ERP that nobody could query.",
      what: "Reverse engineered the ERP's open-item receivables ledger and " +
            "reproduced its on-screen party balances exactly, proved against two " +
            "independent snapshot columns the ERP writes itself.",
      stack: ["Next.js", "Supabase", "MariaDB"],
      notes: [
        "The account-level general ledger disagrees with the bill-wise ledger, " +
        "and the ERP's own screens ignore it. Getting that right was the whole job.",
        "Bilingual user guide, English and Tamil.",
        "A nightly job syncs the ERP's MariaDB into Supabase. The site itself " +
        "is a pure static export, so it hosts anywhere.",
      ],
      links: [],
      repo: null,
    },
    {
      id: "mastersmentor", group: "inuse",
      name: "Masters Mentor", status: "running",
      outcome: "Moved an admissions consultancy off a paid WordPress shop and onto " +
               "a fast static site that costs nothing to host.",
      solves: "A WordPress and WooCommerce site with a yearly hosting bill, and no " +
              "clear way for a student to see the record before paying.",
      what: "The site for a consultancy that places Indian students in Europe's " +
            "top business schools: five packages, ten case studies, two dozen " +
            "testimonials, eight admissions guides and a free profile evaluation. " +
            "Buying a package opens WhatsApp with it already filled in.",
      stack: ["Next.js 16", "TypeScript", "Tailwind v4", "Cloudflare Workers"],
      notes: [
        "Every old WooCommerce URL redirects to its new page, so links and search " +
        "rankings carried over.",
        "Static export with no backend and no database.",
      ],
      links: [{ label: "mastersmentor.com", href: "https://mastersmentor.com" }],
      repo: null,
    },
    {
      id: "vyasadithya", group: "inuse",
      name: "Vyas Adithya", status: "running",
      outcome: "Took a mentor off a paid Wix plan and onto a fast site on his own " +
               "domain that costs nothing to host, with bookings built in.",
      solves: "A paid Wix site whose pages failed Core Web Vitals and carried his " +
              "name in none of their titles.",
      what: "Personal site for an ex-Amazon, ESCP mentor, covering admissions, " +
            "data analytics careers and investing. Each service has its own page, " +
            "and a session books straight from the site.",
      stack: ["Next.js 16", "TypeScript", "Tailwind v4", "Vercel"],
      notes: [
        "Structured data on every page and an OG image generated at build time, " +
        "so it shows up properly in search and in link previews.",
        "Old Wix URLs redirect permanently to their new pages.",
      ],
      links: [{ label: "vyasadithya.com", href: "https://vyasadithya.com" }],
      repo: null,
    },
    {
      id: "jelfort", group: "business",
      name: "Jelfort", status: "private",
      outcome: "Covers the phone at every hour a receptionist is not there, and " +
               "books the appointment anyway.",
      solves: "The five questions a front desk answers all day, at the hours nobody is at the desk.",
      what: "A voice agent that answers the phone for a dental clinic or a salon, " +
            "holds a real conversation, books the slot and hangs up. The owner " +
            "opens a console between patients: who called, what they wanted, what " +
            "got booked, and what the agent got wrong.",
      stack: ["Go", "Node.js"],
      notes: [
        "Voice latency is the engineering bet the whole thing rests on.",
        "An npm workspaces monorepo with a Go API.",
        "Clone it and you are talking to the agent in a browser tab in two " +
        "minutes: no phone number, no API key, no paid account.",
      ],
      links: [],
      repo: null,
    },
    {
      id: "tarvo", group: "business",
      name: "Tarvo", status: "live",
      outcome: "An apartment block's maintenance dues, out of the notebook and into a ledger that adds up.",
      solves: "An apartment block's maintenance dues tracked in a notebook.",
      what: "Maintenance and book-keeping ledger for an apartment block, with the " +
            "ledger maths checked by assertions rather than by trust.",
      stack: ["Next.js", "Drizzle", "Neon", "Better Auth", "PGlite", "Vercel Blob"],
      links: [{ label: "tarvo-five.vercel.app", href: "https://tarvo-five.vercel.app" }],
      repo: null,
    },
    {
      id: "jcomm", group: "business",
      name: "JComm", status: "live",
      outcome: "A retailer gets a complete online store for the cost of editing " +
               "one config file.",
      solves: "Every small jersey retailer needs the same store built again from scratch.",
      replaces: "A bespoke build per retailer. The second customer costs an " +
                "afternoon rather than a project.",
      what: "A resellable single-store e-commerce template. To onboard a retailer " +
            "you edit the config, set the env vars and point it at a fresh " +
            "database. Nothing else changes.",
      stack: ["Next.js", "Tailwind v4", "Drizzle", "Auth.js",
              "Cloudflare R2", "Razorpay"],
      notes: [
        "Every external service is optional and switches itself on when its env " +
        "vars appear, with local fallbacks, so the whole store runs in dev with " +
        "zero external accounts.",
      ],
      links: [{ label: "jcomm-one.vercel.app", href: "https://jcomm-one.vercel.app" }],
      repo: null,
    },
    {
      id: "darshini", group: "business",
      name: "Darshini template", short: "Darshini", status: "live",
      outcome: "A complete small-restaurant site that any tiffin shop or darshini " +
               "can take over by swapping the menu and the photos.",
      solves: "A neighbourhood tiffin shop losing walk-ins to every competitor that turns up in a search.",
      what: "A complete small-restaurant site: hero, story, signature dishes, full " +
            "menu, visit details. Built speculatively and pitched cold. It was " +
            "never taken up, so it stands as a template rather than as client work.",
      stack: ["HTML", "CSS", "JavaScript"],
      notes: [
        "No build step, no framework, no npm dependencies. It opens straight " +
        "from disk and deploys to any static host.",
      ],
      links: [{ label: "live demo", href: "https://varalakshmi-tiffins.vercel.app" }],
      repo: null,
    },

    /* ---------------- Transit and maps ---------------- */
    {
      id: "tatak", group: "transit",
      name: "Tatak", status: "live",
      honour: { text: "Top 250 · Build What Moves India",
                href: "https://buildwhatmovesindia.com/top-250" },
      outcome: "One search for every way across Karnataka: door to door on " +
               "Bengaluru's buses and metro, and on to the state's intercity coaches.",
      solves: "Crossing Bengaluru means a walk, a bus, a metro and another walk, " +
              "and leaving it means a different app for every operator.",
      what: "A multi-modal journey planner. Bengaluru's BMTC buses, Namma Metro and " +
            "walking legs share one routing graph with 35 Karnataka intercity " +
            "corridors, so a search that starts at a city bus stop can end in " +
            "Mangaluru or Hampi. Every route is compared on time, fare and changes, " +
            "and each leg says whether its timing is live, published or estimated.",
      stack: ["TypeScript", "GTFS", "Next.js", "ONDC", "Kotlin / Compose"],
      surface: "A web app that installs as a PWA and an Android app.",
      scale: [
        ["graph", "9,250 stops, 7,629 routes"],
        ["GTFS parse, Bengaluru", "193 MB in 4.8 s"],
        ["warm /api/plan, Bengaluru", "~0.96 s"],
      ],
      notes: [
        "Reserved KSRTC seats book end to end over ONDC, with seat maps drawn " +
        "from the operator's own coach geometry.",
        "Shortlisted in the Build What Moves India Top 250, entered with Gokul AP.",
        "Kannada station names and official line colours carried all the way " +
        "through to the response.",
        "Its README used to advertise 200 ms. That number described a step " +
        "nobody experiences, so it was measured properly and corrected upward.",
      ],
      links: [{ label: "tatak.tech", href: "https://tatak.tech" },
              { label: "Open the app", href: "https://app.tatak.tech" }],
      repo: null,
    },
    {
      id: "travelport", group: "transit",
      name: "TravelPort", status: "private",
      outcome: "Ten years of handwritten trip notes became the map at the bottom of this page.",
      solves: "Years of handwritten trip notes that nobody could query.",
      what: "Parses free-text travel notes into structured JSON: every expense " +
            "typed and priced, its city derived, a confidence score attached, and " +
            "per-day checksums run against the totals I wrote down at the time.",
      stack: ["Python", "Next.js", "GeoJSON"],
      notes: [
        "It is the source of the map at the bottom of this page: 45 trips, " +
        "19 states and union territories, 222 days. That map is the only " +
        "published output it has.",
        "Where a checksum disagrees with my own arithmetic, the parser flags it " +
        "rather than quietly picking one.",
      ],
      links: [],
      repo: null,
    },
    {
      id: "onerail", group: "transit",
      name: "OneRail", status: "live",
      outcome: "The entire Indian rail network, explorable down to a single train's coach layout.",
      solves: "Indian Railways data is everywhere and explorable nowhere.",
      what: "Train schedules down to platform numbers and day increments, rake " +
            "and coach composition, Rake Sharing Association groups, and a " +
            "vector-rendered atlas of the national track topology built from " +
            "OpenStreetMap.",
      stack: ["Next.js", "MapLibre GL", "OpenStreetMap"],
      notes: [
        "Viewport culling: the API only returns what is inside the visible " +
        "bounding box, so the map stays fast at every zoom level.",
      ],
      links: [{ label: "one-rail.vercel.app", href: "https://one-rail.vercel.app" }],
      repo: "https://github.com/srivathsanvenkateswaran/OneRail",
    },
    {
      id: "onemetro", group: "transit",
      name: "OneMetro", status: "archive", stars: 6,
      outcome: "Every Indian metro map, open in under a second, with no app to install.",
      solves: "India's metro networks, each locked inside its own operator's app.",
      what: "One gateway to DMRC, CMRL, KMRL and MMRDA networks: maps that load " +
            "in under a second, a Ctrl+P command palette over every station, and " +
            "deep links down to a single stop.",
      stack: ["vanilla JS", "SVG", "Vite"],
      notes: [
        "Its own SVG rendering engine, with Hermite interpolation for the curves " +
        "and no framework anywhere. The network diagram at the top of this page " +
        "is built the same way, for the same reasons.",
        "Geographic projections for Chennai and Pune, schematic layouts for " +
        "Delhi and Mumbai, because those networks are too tangled to draw true.",
        "No tracking and no external API calls.",
      ],
      links: [],
      repo: "https://github.com/srivathsanvenkateswaran/OneMetro",
    },

    /* ---------------- Money ---------------- */
    {
      id: "misal", group: "money",
      name: "Misal", status: "live",
      outcome: "Everything you own in one honest number, without handing your " +
               "portfolio to anybody.",
      solves: "Net worth scattered across brokers, fund houses, an employer equity account and a couple of exchanges.",
      what: "A local-first desktop app that consolidates Indian brokers, mutual " +
            "funds, US employer equity and crypto into a single view. No " +
            "account, no cloud, no server: the data stays on the machine.",
      stack: ["Tauri", "TypeScript", "Vite"],
      notes: [
        "Named after the dish: many components prepared separately, assembled " +
        "into one bowl, each keeping its own character.",
        "Its README opens by telling you not to trust its numbers yet, which is " +
        "the correct thing for it to say.",
      ],
      links: [],
      repo: "https://github.com/srivathsanvenkateswaran/Misal",
    },
    {
      id: "burrito", group: "money",
      name: "Burrito", status: "live",
      outcome: "Does what a paid crypto-analytics subscription does. Ninety-eight " +
               "charts, recomputed daily, at zero a month.",
      solves: "The paid crypto-analytics platforms cost more than the insight is worth.",
      replaces: "A monthly analytics subscription, rebuilt solo on entirely free " +
                "data sources and hosted for nothing.",
      what: "A self-updating quantitative market site: 98 charts of risk, cycles, " +
            "on-chain data, breadth, derivatives and US macro across 27 assets, " +
            "recomputed daily.",
      stack: ["Next.js", "Python"],
      scale: [
        ["charts", "98"],
        ["assets", "27 coins plus macro"],
        ["running cost", "$0 per month"],
      ],
      notes: [
        "Its own risk model: an asymmetric quadratic quantile regression fan " +
        "fitted to each asset's full history, independently implemented. It " +
        "scores the 2013, 2017 and 2021 tops at 0.98 to 0.99, and the 2022 " +
        "bottom at 0.01.",
        "The site is read-only and renders precomputed series, so API rate " +
        "limits never reach a visitor.",
      ],
      links: [{ label: "burrito-finance.vercel.app", href: "https://burrito-finance.vercel.app" }],
      repo: "https://github.com/srivathsanvenkateswaran/Burrito",
    },
    {
      id: "cryptopm", group: "money",
      name: "CryptoPortfolioManager", short: "Crypto PM", status: "archive", stars: 3,
      outcome: "Portfolio tracking without handing your holdings to a website.",
      solves: "Tracking a crypto portfolio without handing it to a website.",
      what: "A command-line portfolio tracker. Small, old, and still the thing " +
            "I reach for.",
      stack: ["Python", "CLI"],
      links: [],
      repo: "https://github.com/srivathsanvenkateswaran/CryptoPortfolioManager",
    },

    /* ---------------- Personal ---------------- */
    {
      id: "bidwicket", group: "personal",
      name: "BidWicket", status: "private",
      outcome: "An IPL auction for eight friends, and a whole season to live with what you bought.",
      solves: "A group of friends who wanted an IPL auction of their own.",
      what: "A live player auction everyone bids in from their phone: the timer " +
            "resets on every bid and the hammer falls when it hits zero. Then a " +
            "season-long fantasy league on top, so one auction has to be lived " +
            "with for months.",
      stack: ["Fastify", "Socket.IO", "SQLite", "React", "Vite"],
      notes: [
        "An npm workspaces monorepo that builds down to a single Node process " +
        "serving the API, the websocket auction feed and the static client.",
      ],
      links: [],
      repo: null,
    },
    {
      id: "jimvathsan", group: "personal",
      name: "Jimvathsan", status: "live",
      outcome: "Logging a set takes less time than the set did.",
      solves: "Logging a workout should take less time than the set did.",
      what: "A training tracker that takes plain-text notation, " +
            "'Chest press @15 1x15 1x13', and updates the dashboard, the per-day, " +
            "per-exercise and per-muscle views instantly. Sessions, sets, tension, " +
            "bodyweight, steps and measurements.",
      stack: ["Next.js", "Drizzle", "Neon", "PGlite"],
      links: [{ label: "jimvathsan.vercel.app", href: "https://jimvathsan.vercel.app" }],
      repo: null,
    },
  ],

  /* ---------------- career ---------------- */
  career: [
    { role: "Software Development Engineer 2", org: "SILQ",
      when: "March 2026 to now", where: "", current: true,
      note: "Technology for global trade: tooling for factories and supply chains " +
            "that makes quality on the ground measurable and comparable." },
    { role: "Software Engineer 2", org: "Caterpillar", when: "May 2025 to March 2026",
      where: "Chennai",
      note: "Senior scope on the same search platform, and the last stop on a run " +
            "that started as a six-month internship three years earlier." },
    { role: "Software Engineer 1", org: "Caterpillar", when: "July 2023 to April 2025",
      where: "Chennai",
      note: "Enterprise search: Apache Solr, Lucidworks Fusion, and NLP and ML " +
            "pipelines that helped thousands of engineers and dealers find the " +
            "right part, document or answer." },
    { role: "Software Engineering Intern", org: "Caterpillar",
      when: "January 2023 to June 2023", where: "Chennai",
      note: "Six months on the search platform team, overlapping the last " +
            "semester of college. It turned into the next three years." },
    { role: "Intern", org: "Zoho Corporation", when: "July 2022", where: "Chennai",
      note: "A summer inside one of the few Indian companies that builds its " +
            "whole stack itself." },
    { role: "Social media manager", org: "Freelance and part-time",
      when: "2019 to 2023", where: "",
      note: "Strategy, design and content calendars for pages and brands. Where I " +
            "learned that building the thing is only half of it." },
    { role: "B.E.", org: "Thiagarajar College of Engineering", when: "2019 to 2023",
      where: "Madurai",
      note: "Where most of the older public repos began: Android apps, Discord " +
            "bots, scrapers, and an IVRS helpline for people without smartphones." },
  ],

  links: [
    { label: "GitHub", href: "https://github.com/srivathsanvenkateswaran" },
    { label: "LinkedIn", href: "https://www.linkedin.com/in/srivathsanvenkateswaran/" },
    { label: "Blog", href: "https://srivathsan.hashnode.dev" },
    { label: "Email", href: "mailto:srivathsanvenkateswaran@gmail.com" },
  ],
};
