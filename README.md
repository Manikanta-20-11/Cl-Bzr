# 🎓 Clg-Bzr (College Bazaar)



> A hyper-local, real-time campus marketplace built exclusively for university students to buy, sell, and rent items securely. 

**[View Live Demo](#) | [Report a Bug](#) | [Request a Feature](#)**

---

## 🚀 Overview

College students constantly waste money on items they only need temporarily (like textbooks or calculators), while perfectly good items sit gathering dust in dorm rooms. **Clg-Bzr** solves this by creating a secure, peer-to-peer campus economy. 

Unlike generic marketplaces, Clg-Bzr features a unique **Rental** category, a **Reverse Marketplace (ISOs)**, and a secure **Live Chat** system, all locked behind university-verified email authentication.

## ✨ Key Features

* 🤝 **Flexible Marketplace:** Users can Buy, Sell, and **Rent** items from peers right down the hall.
* 🔄 **Reverse Marketplace (ISOs):** Users can post "In Search Of" requests, allowing sellers to come directly to them.
* 💬 **Real-Time Live Chat:** Secure, peer-to-peer messaging using WebSockets. Negotiate instantly without sharing personal phone numbers or emails.
* 🛡️ **Campus Trust System:** Strict university-email authentication and a "Campus Cred" scoring system to ensure safe, scam-free transactions.
* ⏱️ **Dynamic Expiration Timers:** Automated 48-hour countdowns for "moving out" sales to drive urgency.

---

## 🛠️ Tech Stack

This project was built with a modern, high-performance tech stack:

**Frontend:**
* [React.js](https://reactjs.org/) (UI Library)
* [Vite](https://vitejs.dev/) (Build Tool)
* [Tailwind CSS](https://tailwindcss.com/) (Styling)
* [Framer Motion](https://www.framer.com/motion/) (Animations)
* [Lucide React](https://lucide.dev/) (Icons)

**Backend & Database:**
* [Supabase](https://supabase.com/) (PostgreSQL Database)
* **Supabase Realtime** (WebSocket subscriptions for live chat)
* **Row Level Security (RLS)** (Database security policies)

---

## ⚙️ Local Development Setup

To get a local copy up and running, follow these simple steps.

### Prerequisites
* Node.js (v16 or higher)
* npm or yarn
* A Supabase account and project

### Installation

1. **Clone the repository**
   ```bash
   git clone [https://github.com/your-username/clg-bzr.git](https://github.com/your-username/clg-bzr.git)
   cd clg-bzr
   ```
2. **Install dependencies**

```Bash
npm install

# or
yarn install
```
3. **Set up Environment Variables**
Create a .env file in the root directory and add your Supabase credentials:

```Code snippet
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
Start the development server
```
4. **Start the Development server**
```Bash
npm run dev
# or
yarn dev
```
## 📂 Project Structure
```Plaintext
src/
├── components/     # Reusable UI components (Modals, Cards, Navbar)
├── context/        # React Context providers (AuthContext)
├── lib/            # Configuration files (Supabase client)
├── pages/          # Main application views (Dashboard, ReverseMarket)
├── App.jsx         # Main routing and layout
└── index.css       # Global styles and Tailwind imports
```
## 💡 Engineering Highlights
Real-Time Database Sync: Overcame the challenge of state synchronization between multiple clients by leveraging Supabase Realtime channels for the Live Chat modal.

Conditional UI Logic: Implemented dynamic rendering to hide negotiation tools (like the "Message Seller" button) when a user views their own listings.

Secure Data Access: Designed rigorous Row Level Security (RLS) policies in PostgreSQL to ensure chat messages and sensitive user data are only accessible to authorized participants.

## 🤝 Contributing
Contributions are what make the open-source community such an amazing place to learn, inspire, and create. Any contributions you make are greatly appreciated.

1. Fork the Project

2. Create your Feature Branch (git checkout -b feature/AmazingFeature)

3. Commit your Changes (git commit -m 'Add some AmazingFeature')

4. Push to the Branch (git push origin feature/AmazingFeature)

5. Open a Pull Request

## 👨‍💻 Author
* B.T.V. Manikanta

* Full-Stack Developer & Product Development Manager

* GitHub: @Manikanta-20-11

* LinkedIn: https://linkedin.com/in/manikanta_buddavarapu

If you like this project, please consider giving it a ⭐!
