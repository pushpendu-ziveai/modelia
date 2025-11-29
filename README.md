# AI Studio - Mini Fashion Image Generation Platform

A full-stack web application for AI-powered fashion image generation, built with React, TypeScript, Node.js, and Express.

## 🎯 Features

- **User Authentication**: JWT-based signup/login with secure password hashing
- **Image Upload**: Drag-and-drop interface with live preview (max 10MB, JPEG/PNG)
- **Image Generation**: Simulated AI generation with 20% random "Model overloaded" errors
- **Retry Logic**: Automatic retry up to 3 times with exponential backoff
- **Abort Functionality**: Cancel in-flight requests using AbortController
- **Generation History**: View last 5 generations with click-to-restore
- **Dark Mode**: Toggle between light and dark themes with persistent state
- **Responsive Design**: Works on desktop and mobile devices
- **Accessibility**: Keyboard navigation, ARIA labels, and focus states
- **Performance**: Code splitting, lazy loading, and optimized bundle size

## 🚀 Quick Start

### Prerequisites

- Node.js >= 18.0.0
- npm >= 9.0.0

### Installation

1. **Clone the repository**

   ```bash
   git clone <your-repo-url>
   cd modelia
   ```

2. **Install dependencies**

   ```bash
   npm install
   ```

3. **Set up environment variables**

   ```bash
   # Backend
   cp backend/.env.example backend/.env

   # Frontend
   cp frontend/.env.example frontend/.env
   ```

4. **Start the application**

   ```bash
   # Start both frontend and backend
   npm run dev
   ```

   The application will be available at:
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:3001

### Docker Setup (Optional)

```bash
# Start with Docker Compose
docker-compose up

# Or build and run individually
docker-compose build
docker-compose up -d
```

## 🧪 Testing

### Run All Tests

```bash
# Backend tests
cd backend && npm test

# Frontend tests
cd frontend && npm test

# E2E tests
cd e2e && npm run test:e2e
```

### Coverage Reports

```bash
# Backend coverage
cd backend && npm run test:coverage

# Frontend coverage
cd frontend && npm run test:coverage
```

### Run Tests in CI

```bash
# The CI pipeline runs automatically on push/PR
# See .github/workflows/ci.yml for details
```

## 📁 Project Structure

```
modelia/
├── backend/                 # Node.js + Express + TypeScript
│   ├── src/
│   │   ├── controllers/    # Request handlers
│   │   ├── routes/         # API routes
│   │   ├── middleware/     # Auth, upload, error handling
│   │   ├── database/       # SQLite connection and models
│   │   ├── validators/     # Zod schemas
│   │   └── index.ts        # Entry point
│   ├── tests/              # Jest + Supertest tests
│   └── uploads/            # Uploaded images
├── frontend/               # React + TypeScript + Tailwind
│   ├── src/
│   │   ├── components/     # React components
│   │   ├── hooks/          # Custom hooks
│   │   ├── services/       # API client
│   │   ├── store/          # Zustand state management
│   │   └── test/           # React Testing Library tests
│   └── dist/               # Production build
├── e2e/                    # Playwright E2E tests
│   └── tests/
├── .github/
│   └── workflows/
│       └── ci.yml          # GitHub Actions CI/CD
├── OPENAPI.yaml            # API specification
├── EVAL.md                 # Feature checklist
├── AI_USAGE.md             # AI tools usage documentation
└── README.md               # This file
```

## 🔑 API Endpoints

### Authentication

- `POST /auth/signup` - Create new user account
- `POST /auth/login` - Login to existing account

### Generations

- `POST /generations` - Create new generation (protected)
- `GET /generations?limit=5` - Get recent generations (protected)

See [OPENAPI.yaml](./OPENAPI.yaml) for complete API documentation.

## 🎨 Tech Stack

### Frontend

- React 18
- TypeScript (strict mode)
- Tailwind CSS
- Zustand (state management)
- Axios (HTTP client)
- Vite (build tool)
- Vitest + React Testing Library

### Backend

- Node.js 18+
- Express
- TypeScript (strict mode)
- SQLite3
- JWT authentication
- Bcrypt (password hashing)
- Zod (validation)
- Multer (file upload)
- Sharp (image processing)
- Jest + Supertest

### DevOps

- GitHub Actions (CI/CD)
- Docker & Docker Compose
- ESLint + Prettier
- Playwright (E2E testing)

## 🔐 Security

- JWT tokens with 7-day expiration
- Bcrypt password hashing (10 rounds)
- File upload validation (type, size)
- SQL injection protection (parameterized queries)
- CORS enabled
- Input validation with Zod

## 📝 Development Workflow

1. **Create a feature branch**

   ```bash
   git checkout -b feature/your-feature-name
   ```

2. **Make changes and test**

   ```bash
   npm test
   ```

3. **Commit with meaningful messages**

   ```bash
   git commit -m "feat: add retry logic for generation"
   ```

4. **Push and create PR**

   ```bash
   git push origin feature/your-feature-name
   ```

5. **CI will automatically run tests**

## 🐛 Known Issues & TODOs

- [ ] Real-time generation progress updates
- [ ] Generation deletion functionality
- [ ] User profile management
- [ ] PostgreSQL migration for production
- [ ] Actual CDN integration (Cloudflare, AWS CloudFront)

## ✨ Bonus Features Implemented

1. **Image Resizing (Sharp)**: Automatically resize uploaded images to 1920px max width
2. **Code Splitting**: React.lazy and dynamic imports for optimal bundle size
3. **Caching & CDN**: HTTP cache headers for static assets with CDN configuration
4. **Dark Mode**: Persistent theme toggle with Zustand and Tailwind dark classes
5. **CSS Animations**: Fade-in, slide-in, and hover effects throughout the UI

## 📊 Testing Strategy

- **Unit Tests**: Jest for backend, Vitest for frontend
- **Integration Tests**: Supertest for API endpoints
- **Component Tests**: React Testing Library
- **E2E Tests**: Playwright for full user flows
- **Coverage Target**: >80% for critical paths

## 🤝 Contributing

1. Follow the existing code style
2. Write tests for new features
3. Update documentation
4. Create meaningful PR descriptions

## 📄 License

MIT

## 🙏 Acknowledgments

Built for Modelia Full Stack Engineer assessment.
