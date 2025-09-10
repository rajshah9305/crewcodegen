# CrewCodeGen Live

A professional AI-powered code generation platform with multi-agent workflows. This is a simplified, production-ready version focused on core functionality.

## 🚀 Quick Start

### Prerequisites

- Node.js 18+
- npm or yarn

### Installation

1. **Clone and install**

   ```bash
   git clone <repository-url>
   cd BuildIt
   npm install
   ```

2. **Start development server**

   ```bash
   npm run dev
   ```

3. **Open your browser**
   Navigate to `http://localhost:3000`

## 🏗️ Architecture

### Tech Stack

- **Frontend**: React 18 + TypeScript + Tailwind CSS
- **Backend**: Node.js + Express + TypeScript
- **AI Integration**: Cerebras API with mock fallback
- **Real-time**: WebSocket communication
- **Storage**: In-memory (production-ready)

### Core Features

- Multi-agent AI code generation
- Real-time progress tracking
- User authentication
- WebSocket live updates
- Responsive UI design

## 📁 Project Structure

```
BuildIt/
├── client/                 # React frontend
│   ├── src/
│   │   ├── components/     # UI components
│   │   ├── pages/         # Page components
│   │   ├── hooks/         # Custom hooks
│   │   └── lib/           # Utilities
│   └── index.html
├── server/                 # Express backend
│   ├── auth/              # Authentication
│   ├── services/          # Business logic
│   └── index.ts           # Server entry
├── shared/                 # Shared types
│   └── schema.ts
├── package.json
├── vite.config.ts
└── tailwind.config.ts
```

## 🔧 Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm start` - Start production server
- `npm run check` - Run TypeScript check

## 🔐 Authentication

The application includes a complete authentication system:

- User registration and login
- JWT-based authentication
- Password security with bcrypt
- Session management

## 🤖 AI Agent System

The application simulates a team of AI agents:

1. **Project Manager**: Analyzes requirements
2. **Solution Architect**: Designs architecture
3. **Backend Developer**: Writes server code
4. **Frontend Developer**: Creates UI
5. **DevOps Engineer**: Handles deployment
6. **QA Engineer**: Writes tests
7. **Technical Writer**: Creates documentation

## 🚀 Deployment

### Docker

```bash
docker-compose up --build
```

### Production

```bash
npm run build
npm start
```

## 📊 Environment Variables

| Variable             | Description          | Required | Default     |
| -------------------- | -------------------- | -------- | ----------- |
| `PORT`               | Server port          | No       | 5000        |
| `NODE_ENV`           | Environment          | No       | development |
| `JWT_SECRET`         | JWT signing secret   | Yes      | -           |
| `JWT_REFRESH_SECRET` | Refresh token secret | Yes      | -           |
| `CEREBRAS_API_KEY`   | Cerebras API key     | No       | -           |

## 🎯 Features

- ✅ Multi-agent AI code generation
- ✅ Real-time progress tracking
- ✅ User authentication system
- ✅ WebSocket communication
- ✅ Responsive UI design
- ✅ Production-ready backend
- ✅ TypeScript throughout
- ✅ Modern React patterns

## 📝 License

MIT License

---

**Built with ❤️ using modern web technologies**
