# ConferenceAdmin — Admin Frontend

A complete, mobile-first admin dashboard built with **pure HTML5 + Vanilla CSS + JavaScript**.

---

## 🚀 Getting Started

Simply open any `.html` file in a browser. No build tools, no dependencies, no server required.

**Start here:** Open `login.html`

---

## 📁 File Structure

```
admin-frontend/
├── login.html              ← Start here
├── register.html
├── forgot-password.html
├── reset-password.html
│
├── dashboard.html          ← Main dashboard
├── users.html              ← Manage users
├── papers.html             ← Review papers
├── speakers.html           ← Manage speakers
└── announcements.html      ← Publish news
│
├── components/
│   ├── sidebar.html        ← Reference component
│   ├── header.html
│   └── footer.html
│
└── assets/
    ├── css/
    │   ├── base/           ← variables, typography, main
    │   ├── components/     ← sidebar, header, footer, navbar, cards, tables
    │   ├── pages/          ← per-page styles
    │   ├── forms.css       ← inputs, modals
    │   └── responsive.css  ← breakpoints
    └── js/
        ├── sidebar.js      ← hamburger toggle
        ├── auth.js         ← login/register/forgot/reset
        ├── dashboard.js    ← live clock, counter animation
        ├── users.js        ← search, filter, delete
        ├── papers.js       ← status tabs, accept/reject
        ├── speakers.js     ← add/edit/delete, photo preview
        └── announcements.js← publish, dynamic list
```

---

## 🎨 Design System

| Token   | Value                |
| ------- | -------------------- |
| Primary | `#334EAC`            |
| Accent  | `#00B4D8`            |
| Success | `#22C55E`            |
| Warning | `#F59E0B`            |
| Danger  | `#EF4444`            |
| Font    | Inter (Google Fonts) |

---

## 📱 Responsive Breakpoints

| Breakpoint | Width   | Layout                |
| ---------- | ------- | --------------------- |
| Mobile     | < 768px | Hamburger sidebar     |
| Tablet     | 768px+  | 2-col grids           |
| Desktop    | 1024px+ | Fixed sidebar (260px) |
| Wide       | 1280px+ | 4-col stat cards      |

---

## ✅ Features

- **Authentication** — Login, Register, Forgot Password, Reset Password
- **Dashboard** — Stat cards with counter animation, activity feed, quick actions
- **Users** — Table with search + role filter, Add/View/Delete modals
- **Papers** — Status tabs (All/Pending/Accepted/Rejected), Accept/Reject actions
- **Speakers** — Card grid with Unsplash photos, Add/Edit/Delete + photo upload
- **Announcements** — Publish form, dynamic card list, Edit/Delete

---

## 🔧 Icons

Using [Font Awesome 6.5.1](https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.1/css/all.min.css) via CDN.

---

## 🖼️ Images

Speaker photos sourced from [Unsplash](https://unsplash.com) (free to use).
