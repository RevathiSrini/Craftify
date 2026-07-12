# Craftify

Craftify is a full-stack marketplace designed to help users discover handmade products and connect with local artists and creative professionals.

I built this project using Google Firebase Studio as part of an AI-assisted development workflow. The application includes separate experiences for buyers, sellers, and administrators, along with product discovery and shopping features.

## Features

* Browse products by category
* Search and filter available products
* View detailed product information
* Add products to a cart or wishlist
* Buyer dashboard for orders and profile management
* Seller dashboard for product and account management
* Admin dashboard for managing users, products, and categories
* Real-time product and category updates using Firestore
* Responsive interface with light and dark themes
* Email/password and Google authentication integration

## Tech Stack

* React
* TypeScript
* Vite
* Firebase Authentication
* Cloud Firestore
* Firebase Studio
* Tailwind CSS
* Lucide React
* Recharts

## Project Structure

```text
src/
├── components/     Reusable interface components
├── context/        Authentication, cart, and wishlist state
├── firebase/       Firebase configuration and database setup
├── views/          Buyer, seller, admin, catalog, and authentication pages
├── App.tsx         Application routing and main logic
└── main.tsx        Application entry point
```

## Run Locally

### Prerequisites

* Node.js
* npm
* A Firebase project with Authentication and Firestore enabled

### Installation

1. Clone the repository:

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd craftify
```

2. Install the dependencies:

```bash
npm install
```

3. Add the required environment configuration.

Create a `.env.local` file based on `.env.example`. Do not commit private API keys or secrets.

4. Start the development server:

```bash
npm run dev
```

5. Open the local URL displayed in the terminal, normally:

```text
http://localhost:3000
```

## Current Status

The main marketplace, product discovery, cart, wishlist, and dashboard features are implemented. Firebase authentication is currently being configured and tested for local deployment.

## Future Improvements

* Add payment processing
* Add product reviews and ratings
* Improve seller analytics
* Add personalized product recommendations
* Deploy a public live demo

## Author

**Revathi Srinivasan**

