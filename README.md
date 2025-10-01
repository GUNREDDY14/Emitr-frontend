# Doc Assist AI

A modern React application for AI-powered medical transcription analysis that transforms physician-patient conversations into structured medical data.

## Features

- **Medical NLP Extraction**: Advanced named entity recognition for symptoms, treatments, diagnoses, and prognosis
- **Sentiment & Intent Analysis**: AI-powered analysis of patient emotional state and communication intent
- **SOAP Note Generation**: Automated generation of structured SOAP notes following clinical standards
- **Real-time Backend Monitoring**: Health check system with connection status indicators

## Tech Stack

- **Frontend**: React 18 + TypeScript + Vite
- **UI Components**: Radix UI + shadcn/ui + Tailwind CSS
- **State Management**: TanStack Query
- **Backend Integration**: Supabase + Custom API
- **Routing**: React Router DOM

## Getting Started

### Prerequisites

- Node.js (v18 or higher)
- npm or yarn

### Installation

1. Clone the repository
```bash
git clone <https://github.com/GUNREDDY14/Emitr-frontend>
cd Emitr-frontend
```

2. Install dependencies
```bash
npm install
```

3. Start the development server
```bash
npm run dev or npm start
```

4. Open [http://localhost:5173](http://localhost:5173) in your browser

### Backend Setup

This application requires a backend server running on `http://127.0.0.1:8000`. Make sure your backend is running before using the application.

## Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint

## Project Structure

```
src/
├── components/          # Reusable UI components
├── pages/              # Application pages
├── services/           # API services
├── hooks/              # Custom React hooks
├── utils/              # Utility functions
└── integrations/       # External service integrations
```

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

## License

This project is licensed under the MIT License.
