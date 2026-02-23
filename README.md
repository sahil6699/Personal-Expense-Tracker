# Family Expense Tracker

Simple family expense tracker built with Node.js + Express backend, MongoDB Atlas + Mongoose, and a plain HTML/CSS/JS frontend.

## Features

- Hardcoded members: `Me`, `Brother`, `Mother`
- Expense tracking with filters (member, category, date range)
- Expense totals by member/category and grand total
- Income tracking with totals by member and family
- Balance calculation (`income - expenses`) for each member and family
- Credit card bill tracker with unpaid highlighting and mark-as-paid action
- Dashboard with summary cards, monthly spend, top categories, and upcoming unpaid bills

## Tech Stack

- Backend: Node.js, Express
- Database: MongoDB Atlas, Mongoose
- Frontend: HTML, CSS, Vanilla JavaScript (Fetch API)

## Project Structure

- `server.js`
- `routes/expenses.js`
- `routes/income.js`
- `routes/creditcards.js`
- `models/Expense.js`
- `models/Income.js`
- `models/CreditCardBill.js`
- `public/index.html`
- `public/expenses.html`
- `public/income.html`
- `public/creditcards.html`
- `.env` (create from `.env.example`)

## Setup

1. Install dependencies:

```bash
npm install
```

2. Create environment file:

```bash
cp .env.example .env
```

3. Update `.env` with your MongoDB Atlas connection string:

```env
MONGODB_URI=your_mongodb_atlas_connection_string
PORT=3000
```

4. Run the app:

```bash
npm run dev
```

Or for production:

```bash
npm start
```

5. Open in browser:

- `http://localhost:3000/index.html`

## API Endpoints

### Expenses

- `POST /api/expenses`
- `GET /api/expenses`
- `GET /api/expenses/summary`
- `DELETE /api/expenses/:id`

### Income

- `POST /api/income`
- `GET /api/income`
- `GET /api/income/summary`

### Credit Cards

- `POST /api/creditcards`
- `GET /api/creditcards`
- `GET /api/creditcards/summary`
- `PATCH /api/creditcards/:id/pay`

### Dashboard

- `GET /api/dashboard`
