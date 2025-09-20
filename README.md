# Beacon - Your Academic Advising Tool

A comprehensive academic planning and management system built for the CCSC Hackathon. This Next.js application provides tools for students and advisors to manage course planning, track academic progress, and analyze scheduling conflicts.

## 🎯 Project Overview

The CCSC Academic Management System is designed to streamline the academic planning process for educational institutions. It features role-based access for students and advisors, interactive course planning tools, and advanced conflict detection algorithms.

### Key Features

- **🎓 Student Dashboard**: Interactive academic planning with drag-and-drop course management
- **👨‍🏫 Advisor Portal**: Comprehensive oversight tools and conflict analysis
- **📊 Statistics & Analytics**: Detailed reporting on course enrollment and conflicts
- **⚡ Real-time Conflict Detection**: Advanced algorithms to identify scheduling conflicts
- **📱 Responsive Design**: Modern UI with glassmorphism effects and mobile support
- **🔄 Undo/Redo System**: Full history management for course planning changes

## 📸 Screenshots

The `Screenshots/` folder contains screenshots of the application's key features:

## 🚀 Getting Started

### Prerequisites

- Node.js 18+ 
- npm

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd CCSC-Hackathon/ccsc
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start the development server**
   ```bash
   npm run dev
   ```

4. **Open your browser**
   Navigate to [http://localhost:3000](http://localhost:3000) to see the application.

### Demo Credentials

The application includes demo data for testing:

- **Password**: `password`
- **Student IDs**: S001, S002, S003, etc.
- **Advisor IDs**: A001

**Quick Start Examples:**
- Student Dashboard: Login with `S001` / `password`
- Advisor Dashboard: Login with `A001` / `password`

## 📁 Project Structure

```
ccsc/
├── src/
│   ├── app/
│   │   ├── advisor/           # Advisor dashboard and tools
│   │   ├── student/[id]/      # Dynamic student pages
│   │   │   ├── components/    # Student-specific components
│   │   │   └── hooks/         # Custom hooks for student features
│   │   ├── conflicts/         # Conflict analysis pages
│   │   ├── statistics/        # Analytics and reporting
│   │   ├── login/            # Authentication pages
│   │   ├── Data/             # Data services and interfaces
│   │   └── api/              # API routes
│   ├── components/           # Shared UI components
│   │   └── ui/              # shadcn/ui components
│   ├── hooks/               # Global custom hooks
│   └── lib/                 # Utility functions
├── Resources/               # CSV data files
│   ├── course.csv          # Course catalog
│   ├── student.csv         # Student information
│   ├── enrollment.csv      # Current enrollments
│   ├── planned.csv         # Planned courses
│   ├── section.csv         # Course sections
│   └── offering.csv        # Course offerings
└── public/                 # Static assets
```

## 🎨 Tech Stack

- **Framework**: Next.js 15.5.3 with App Router
- **UI Library**: React 19 with TypeScript
- **Styling**: Tailwind CSS 4 with custom animations
- **Components**: Radix UI primitives + shadcn/ui
- **Icons**: Lucide React
- **Data Processing**: Custom CSV parsing and conflict detection algorithms

## 📊 Features Overview

### Student Dashboard
- **Academic Planning**: Visual semester-by-semester course layout
- **Course Management**: Add and remove planned classes, undo/redo functionality
- **Progress Tracking**: Real-time degree completion progress
- **Credit Monitoring**: Track credit hours
- **Graduation Timeline**: Visual countdown to graduation

<img width="1844" height="872" alt="491918376-157e87ed-609c-429d-9aad-df7d440e5a6e" src="https://github.com/user-attachments/assets/f7164383-db79-42d0-b1f6-9da53e18364e" />

<img width="1861" height="929" alt="491918277-5955ea04-d4ad-43a7-9d0c-4947c75929e3" src="https://github.com/user-attachments/assets/df3cf09c-de56-4ade-b273-dea76f529d93" />

### Advisor Dashboard
- **Student Overview**: Access to all student academic plans
- **Conflict Reports**: Detailed scheduling conflict breakdowns
- **Statistic Reports**: Detailed student body, class, and semester statistic report

<img width="1713" height="1275" alt="Screenshot 2025-09-20 085443" src="https://github.com/user-attachments/assets/fa1a1e62-ecaa-4a00-b748-b8b98bbaccfc" />

### Analytics & Statistics
- **Enrollment Trends**: Course popularity and capacity analysis
- **Reporting Tools**: Generate comprehensive conflict reports

<img width="2560" height="1272" alt="Matrix" src="https://github.com/user-attachments/assets/ad84bbfb-e877-439d-bd30-1f027186096c" />

<img width="2558" height="1271" alt="Courses" src="https://github.com/user-attachments/assets/4add721d-cebc-4098-bc58-761fb9350e04" />

## 🔍 Data Management

The system processes CSV data files containing:
- Course catalog with credit hours and prerequisites
- Student enrollment and academic records
- Planned course schedules
- Section availability and timing
- Historical enrollment data

## 🎯 Conflict Detection Algorithm

The application features a sophisticated conflict detection system that analyzes:
- **Overlap Score**: Direct scheduling conflicts between courses
- **Rarity Score**: Impact on students taking rare or limited courses  
- **Seniority Score**: Priority weighting for graduating seniors
- **Total Impact**: Comprehensive conflict severity assessment
