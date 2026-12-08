# ⚡ SkillSwap – Peer-to-Peer Skill Exchange Platform

### Learn, Teach, Swap, and Earn

SkillSwap is a modern peer-to-peer skill exchange platform that connects people who want to learn new skills with people who are willing to teach them.

The platform supports three flexible exchange methods: free skill barter, virtual SkillCredits, and direct UPI payments. It provides a collaborative environment where users can share knowledge, exchange expertise, and learn from one another.

---

## 🌟 About the Project

SkillSwap is designed to make learning and skill sharing more accessible.

Instead of depending only on traditional paid courses, users can exchange their knowledge directly with other users.

The platform introduces a **Hybrid Exchange Economy**:

1. **Direct Barter:** Users exchange skills with each other without making payments.
2. **SkillCredits (Time-Banking):** Users earn and spend virtual credits. New users receive 5 free credits during registration.
3. **Direct UPI Payments:** Mentors can set a reference rate, while learners and mentors agree on a payment amount and complete payment directly through UPI applications.

The platform also includes session tracking, payment verification workflows, real-time communication, and peer reviews.

## ✨ Core Features

### 1. Hybrid Skill Exchange
- Exchange skills through direct barter.
- Use virtual SkillCredits for learning sessions.
- Support negotiated UPI payment amounts.
- Allow mentors to display reference pricing.

### 2. User Authentication and Profiles
- User registration and login.
- JWT-based authentication.
- Manage personal profiles and skill information.
- Add skills offered and skills wanted.
- Configure UPI details and reference rates.

### 3. Skill Discovery
- Explore available skills.
- Search for skills and mentors.
- Browse skill listings.
- Send requests to other users for skill exchange.

### 4. Trust and Session Management
- Learner and mentor confirmation for session completion.
- Track session and payment status.
- UTR submission and mentor verification workflows.
- Reviews and ratings for completed sessions.

### 5. Real-Time Chat
- Instant peer-to-peer messaging.
- Private session-based chat rooms.
- Live typing indicators.
- Real-time communication using Socket.io.

### 6. SkillCredits Wallet
- View available SkillCredits.
- Track incoming and outgoing credit transactions.
- Maintain transaction history.
- Use credit transfers for eligible skill exchanges.

### 7. Payment Management
- Direct UPI payment workflow.
- Submit UTR transaction references.
- Mentor payment verification or rejection.
- Track payment settlement status.

### 8. Interactive FAQ Assistant
- Provides answers to common platform questions.
- Includes categories for platform basics, mentorship, credits, payment safety, and support.
- Uses an interactive decision-tree approach.

### 9. Modern User Interface
- Dark and light themes.
- Responsive interface.
- Glassmorphism-inspired design.
- Smooth animations using Framer Motion.
- Interactive components and navigation.

---

## 🪙 Hybrid Exchange Economy

SkillSwap supports three types of exchanges:

| Exchange Mode | Description |
|---|---|
| Direct Skill Swap | Two users exchange skills without payment. |
| SkillCredits | Users exchange services using virtual credits. |
| UPI Payment | Users agree on an amount and complete payment directly through UPI. |

### Exchange Workflow

1. A learner browses available skills.
2. The learner selects a mentor.
3. The learner sends a request.
4. The exchange method is selected.
5. The mentor accepts or rejects the request.
6. Both users interact through the session workspace.
7. Payment or credit settlement is handled according to the selected exchange method.
8. Both participants confirm session completion.
9. Eligible participants can submit reviews.

**Note:** UPI payments are made directly between users. SkillSwap provides the payment reference and verification workflow; it is not described as a payment gateway.

---

## 🏗 System Architecture

SkillSwap follows a client-server architecture.

```text
                 SKILLSWAP PLATFORM
                         |
          +--------------+--------------+
          |                             |
          v                             v
    FRONTEND CLIENT               BACKEND SERVER
     React + Vite                Node.js + Express
          |                             |
          | REST API                    | Authentication
          | Axios                       | Business Logic
          |                             | API Controllers
          | WebSockets                  | Socket.io
          | Socket.io Client            |
          |                             v
          |                       MONGODB DATABASE
          |                         Mongoose ODM
          |                             |
          +-----------------------------+
```

### Frontend Responsibilities
- User interface and navigation.
- Authentication and profile management.
- Skill discovery and requests.
- Wallet and payment screens.
- Session workspace and chat.

### Backend Responsibilities
- Authentication and authorization.
- User and skill management.
- Request and session processing.
- Payment and SkillCredits workflows.
- Real-time messaging.
- Database operations.

---

## 🛠 Technology Stack

### Frontend

- React 19
- Vite 7
- JavaScript
- React Router DOM 7
- Axios
- Tailwind CSS 4
- Framer Motion
- Lucide React
- Socket.io Client

### Backend

- Node.js
- Express.js
- JavaScript
- MongoDB
- Mongoose ODM
- JWT Authentication
- Bcrypt.js
- Socket.io
- Multer
- Cloudinary
- Nodemailer

### Database

- MongoDB
- MongoDB Atlas
- Mongoose ODM

### Tools

- Visual Studio Code
- Git and GitHub
- Postman
- MongoDB Atlas
- Vercel
- Render

---

## 📊 Database Design

The project uses MongoDB collections to manage platform information.

### 1. User
Stores user account and profile information.

Main fields include:
- Name
- Email
- Password
- Avatar
- Bio
- Location
- Skills offered
- Skills wanted
- UPI ID
- Hourly reference rate
- SkillCredits balance
- Rating and review count

### 2. Request
Stores skill exchange requests and session information.

Main fields include:
- Sender
- Receiver
- Skill
- Request status
- Exchange type
- Agreed amount
- Payment status
- Payment details
- Completion confirmations

### 3. Transaction
Maintains payment and SkillCredits transaction records.

Main fields include:
- From user
- To user
- Related request
- Transaction type
- Amount
- Transaction status
- UTR number
- Payment date
- Verification date

---

## 💬 Real-Time Communication

SkillSwap uses Socket.io to support real-time communication between users.

| Event | Purpose |
|---|---|
| `join_room` | Allows users to join a private session room. |
| `send_message` | Sends a message to another participant. |
| `receive_message` | Receives messages in the session room. |
| `typing` | Sends typing status. |
| `user_typing` | Displays the other user's typing status. |

---

## 🔌 API Endpoints Reference

The backend provides REST API endpoints for the platform's main operations.

### Authentication – `/api/auth`

| Method | Endpoint | Description |
|---|---|---|
| POST | `/register` | Register a new account. |
| POST | `/login` | Authenticate a user. |
| GET | `/me` | Get the current user profile. |
| PUT | `/profile` | Update user profile information. |

### Skills – `/api/skills`

| Method | Endpoint | Description |
|---|---|---|
| GET | `/` | Retrieve available skills. |
| GET | `/my` | Retrieve the current user's skills. |
| POST | `/` | Create a skill listing. |
| DELETE | `/:id` | Delete a skill listing. |

### Requests – `/api/requests`

| Method | Endpoint | Description |
|---|---|---|
| POST | `/` | Create a skill exchange request. |
| GET | `/` | Retrieve user requests. |
| GET | `/:id` | Retrieve request details. |
| PUT | `/:id` | Accept or reject a request. |
| POST | `/:id/complete` | Confirm session completion. |

### Payments and Wallet

| Method | Endpoint | Description |
|---|---|---|
| GET | `/wallet/balance` | Retrieve wallet balance and transactions. |
| POST | `/payments/submit-utr` | Submit a UPI transaction reference. |
| POST | `/payments/confirm-receipt` | Verify payment receipt. |
| POST | `/payments/reject-utr` | Reject an invalid UTR reference. |
| POST | `/payments/settle-credits` | Process SkillCredits settlement. |

For implementation-specific details, refer to the backend source code.

---

## 🚀 Getting Started

Follow these instructions to run SkillSwap locally.

### Prerequisites

Install the following:

- Node.js 18 or higher
- npm
- MongoDB local installation or MongoDB Atlas account
- Git
- Code editor such as Visual Studio Code

### Step 1: Clone the Repository

```bash
git clone https://github.com/Jashwanthankari/SkillSwap.git
cd SkillSwap
```

### Step 2: Configure the Backend

Open a terminal in the project directory.

Navigate to the server folder:

```bash
cd server
```

Install backend dependencies:

```bash
npm install
```

Create a `.env` file inside the `server` folder.

Copy the configuration from `server/.env.example` and add your own values.

Example:

```env
PORT=5000
NODE_ENV=development

MONGO_URI=your_mongodb_connection_string

JWT_SECRET=your_secret_key

CLIENT_URL=http://localhost:5173

GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=

EMAIL_USER=
EMAIL_PASS=

CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=

RESEND_API_KEY=
```

Start the backend:

```bash
npm run dev
```

The backend will run at:

`http://localhost:5000`

### Step 3: Configure the Frontend

Open another terminal.

Navigate to the client folder from the project root:

```bash
cd client
```

Install frontend dependencies:

```bash
npm install
```

Create a `.env` file inside the `client` folder.

Copy the configuration from `client/.env.example`.

```env
VITE_API_URL=http://localhost:5000
```

Start the frontend:

```bash
npm run dev
```

The frontend will run at:

`http://localhost:5173`

Open the URL in your browser to access SkillSwap.

---

## 🔐 Environment Variables

### Backend – `server/.env`

| Variable | Description |
|---|---|
| `PORT` | Backend server port. |
| `NODE_ENV` | Application environment. |
| `MONGO_URI` | MongoDB connection string. |
| `JWT_SECRET` | Secret key used for JWT authentication. |
| `CLIENT_URL` | Frontend URL allowed by the backend. |
| `GOOGLE_CLIENT_ID` | Google OAuth client ID. |
| `GOOGLE_CLIENT_SECRET` | Google OAuth client secret. |
| `EMAIL_USER` | Email account used for email services. |
| `EMAIL_PASS` | Email account app password. |
| `CLOUDINARY_CLOUD_NAME` | Cloudinary cloud name. |
| `CLOUDINARY_API_KEY` | Cloudinary API key. |
| `CLOUDINARY_API_SECRET` | Cloudinary API secret. |
| `RESEND_API_KEY` | Resend email service API key. |

### Frontend – `client/.env`

| Variable | Description |
|---|---|
| `VITE_API_URL` | Backend API base URL. |

**Security:** Never upload `.env` files containing real passwords, API keys, database credentials, or secret tokens to GitHub.

---

## 🌐 Production Deployment

SkillSwap can be deployed using Render for the backend and Vercel for the frontend.

### Backend Deployment – Render

1. Create an account on [Render](https://render.com/).
2. Create a new Web Service.
3. Connect your GitHub repository.
4. Set the root directory to `server`.
5. Set the build command to:

```bash
npm install
```

6. Set the start command to:

```bash
npm start
```

7. Configure the required backend environment variables.
8. Set `CLIENT_URL` to your deployed frontend URL.

### Frontend Deployment – Vercel

1. Create an account on [Vercel](https://vercel.com/).
2. Import your GitHub repository.
3. Set the root directory to `client`.
4. Set the build command to:

```bash
npm run build
```

5. Set the output directory to:

```text
dist
```

6. Add the environment variable:

```env
VITE_API_URL=https://your-render-backend-url
```

7. Deploy the frontend.

Make sure the backend CORS configuration allows the deployed frontend URL.

---

## 🔮 Future Enhancements

Possible future improvements include:

- Advanced skill recommendation system.
- Improved mentor matching.
- Enhanced user verification.
- More detailed learning progress tracking.
- Advanced analytics for skill exchange activity.
- Additional communication features.
- Mobile application support.

---

## 🤝 Contributing

Contributions and suggestions are welcome.

1. Fork the repository.
2. Create a new feature branch.

```bash
git checkout -b feature/NewFeature
```

3. Commit your changes.

```bash
git commit -m "Add NewFeature"
```

4. Push the branch.

```bash
git push origin feature/NewFeature
```

5. Open a Pull Request.

---

## 👨‍💻 Author

**Jashwanth Ankadi**

GitHub: https://github.com/Jashwanthankadi

LinkedIn: https://www.linkedin.com/in/jashwanth-ankadi-496a0832b/

---

<div align="center">

### ⚡ SkillSwap

**Share Your Skills. Learn from Others. Grow Together.**

Made with ❤️ for collaborative learning.

</div>
