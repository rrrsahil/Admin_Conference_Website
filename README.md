# 🎓 ConferenceAdmin — Conference Management Admin Dashboard

A responsive, mobile-first **Conference Management Admin Panel** built with **semantic HTML5, modular CSS3, and Vanilla JavaScript**, featuring authentication workflows, live stat counters, user & paper review management, speaker profiles, and dynamic announcements.

---

## 🌐 Live Demo

🚀 **Visit Website:** [ConferenceAdmin Live Demo](https://your-live-demo-link.com)

---

## 📑 Table of Contents

- [Overview](#-overview)
- [Features](#-features)
- [Screenshots](#-screenshots)
- [Technologies Used](#-technologies-used)
- [Project Structure](#-project-structure)
- [Run Locally](#-run-locally)
- [Deployment](#-deployment)
- [Future Improvements](#-future-improvements)
- [License](#-license)
- [Author](#-author)

---

## 📌 Overview

**ConferenceAdmin** provides a clean, zero-dependency administrative interface for managing academic and technical conferences. Built with a modular CSS architecture (design tokens, base styles, reusable components, and page-specific styles) and clean Vanilla JavaScript, it runs directly in any modern browser with no build step required.

Administrators can sign in, track key conference metrics on the dashboard, filter and manage registered users, review and accept/reject submitted research papers, maintain keynote speaker profiles, and broadcast prioritized announcements in real time.

---

## ✨ Features

- 🔐 **Authentication Flows:** Complete Login, Registration (with live password strength meter), Forgot Password, and Reset Password pages with real-time field validation and password visibility toggles.
- 📊 **Interactive Dashboard:** Live clock, animated stat counters (`IntersectionObserver` + `requestAnimationFrame`), quick action shortcuts, and a recent activity feed.
- 👥 **User Management:** Combined live search and role filtering (`Admin`, `Reviewer`, `User`), dynamic user detail modal, add-user modal, edit-user modal, and delete confirmation with toast notifications.
- 📄 **Paper Review Workflow:** Filter submissions by status tabs (`All`, `Pending`, `Accepted`, `Rejected`), date range, or search query; inspect abstracts in a dynamic modal; and accept or reject papers inline.
- 🎤 **Speaker Directory:** Responsive speaker card grid with add, edit, and delete modals plus live local image upload preview via `FileReader`.
- 📢 **Dynamic Announcements:** Publish prioritized announcements (`Normal`, `Important`, `Urgent`), edit existing posts in-place, delete items with smooth transitions, and auto-update announcement counts.
- 📱 **Mobile-First & Accessible:** Collapsible off-canvas sidebar on mobile/tablet, keyboard `Escape` support for modals/sidebar, ARIA labels, and `prefers-reduced-motion` support.

---

## 📸 Screenshots

### Admin Dashboard
![ConferenceAdmin Dashboard](screenshots/dashboard.png)

---

## 🛠️ Technologies Used

| Technology | Purpose |
|---|---|
| **HTML5** | Semantic page structure and accessible forms/tables |
| **CSS3** | Design tokens (`variables.css`), Grid/Flexbox layouts, animations, and responsive breakpoints |
| **Vanilla JavaScript (ES6+)** | DOM state updates, form validation, filtering, modals, and toast notifications |
| **Font Awesome 6.5.1** | Vector UI iconography via CDN |
| **Google Fonts (Inter)** | Clean, legible UI typography |

---

## 📂 Project Structure

```text
Admin_Conference_Website/
│
├── index.html                  # Entry redirect to login.html
├── login.html                  # Admin sign-in page
├── register.html               # Admin registration page
├── forgot-password.html        # Password recovery request page
├── reset-password.html         # Password reset page
├── dashboard.html              # Main overview & analytics dashboard
├── users.html                  # User management table & modals
├── papers.html                 # Research paper review & status management
├── speakers.html               # Keynote speaker directory & CRUD modals
├── announcements.html          # Conference announcements publisher & list
├── LICENSE                     # MIT License
├── README.md                   # Project documentation
│
├── components/                 # Reusable HTML reference snippets
│   ├── footer.html
│   ├── header.html
│   └── sidebar.html
│
├── screenshots/                # Desktop UI screenshots
│   └── dashboard.png
│
└── assets/
    ├── favicon.svg             # Custom ConferenceAdmin SVG favicon
    ├── data/                   # JSON datasets (users, papers, speakers, announcements)
    │   ├── announcements.json
    │   ├── papers.json
    │   ├── speakers.json
    │   └── users.json
    ├── css/
    │   ├── base/               # variables.css, typography.css, main.css
    │   ├── components/         # cards.css, footer.css, header.css, navbar.css, sidebar.css, tables.css
    │   ├── pages/              # announcements.css, dashboard.css, login.css, papers.css, register.css, speakers.css, users.css
    │   ├── forms.css           # Shared form controls, validation & modal styles
    │   └── responsive.css      # Mobile, tablet, desktop & wide breakpoints
    └── js/
        ├── utils.js            # Shared toast notifications, modals & HTML escaping
        ├── sidebar.js          # Responsive sidebar toggle & active nav state
        ├── auth.js             # Auth validation, strength meter & form handlers
        ├── dashboard.js        # Live clock & animated stat counters
        ├── users.js            # User search, role filter, add/view/delete
        ├── papers.js           # Status tabs, date/text filter, accept/reject
        ├── speakers.js         # Speaker CRUD & photo upload preview
        └── announcements.js    # Announcement publishing, editing & deletion
```

---

## 🚀 Run Locally

### 1. Clone the repository

```bash
git clone https://github.com/rrrsahil/Admin_Conference_Website.git
cd Admin_Conference_Website
```

### 2. Open in your browser

Since this is a pure static frontend, you can either open `index.html` (or `login.html`) directly in your browser, or serve it with a local HTTP server:

```bash
python -m http.server 8000
```

Then visit `http://localhost:8000` in your browser.

---

## 🌐 Deployment

- **GitHub Pages:** Push the repository to GitHub, go to **Settings → Pages**, select the `main` branch and `/ (root)` folder, and click **Save**.
- **Netlify / Vercel:** Drag and drop the project folder or connect your GitHub repository with no build command and `.` as the publish directory.

---

## 🔮 Future Improvements

- Connect authentication and CRUD actions to a REST/GraphQL backend API with persistent database storage.
- Add dark mode theme switching using CSS custom properties.
- Export user and paper tables to CSV/PDF reports.
- Add interactive charts (e.g., Chart.js) on the dashboard for submission trends over time.

---

## 📄 License

This project is licensed under the [MIT License](LICENSE).

---

## 👨‍💻 Author

**Alok Pandit**

GitHub: [@rrrsahil](https://github.com/rrrsahil)

---

If you find this project useful, consider giving it a ⭐ on GitHub!
