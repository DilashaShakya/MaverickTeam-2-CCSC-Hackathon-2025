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

  <img width="1872" height="842" alt="image" src="https://github.com/user-attachments/assets/fe759aa5-d824-4f95-af8e-5cd7928d40dc" />
 <img width="614" height="943" alt="image" src="https://github.com/user-attachments/assets/5f23d582-ee52-4ee4-8f9a-d1bb233afa97" />
 <img width="1861" height="929" alt="image" src="https://github.com/user-attachments/assets/5955ea04-d4ad-43a7-9d0c-4947c75929e3" />
<img width="1844" height="872" alt="image" src="https://github.com/user-attachments/assets/157e87ed-609c-429d-9aad-df7d440e5a6e" />
<img width="1842" height="917" alt="image" src="https://github.com/user-attachments/assets/643c3c11-d629-45be-9e26-ea2e3e8b8faa" />
<img width="748" height="553" alt="image" src="https://github.com/user-attachments/assets/83aa7e18-d3f6-4b63-a736-03c175fd865c" />


<img width="1830" height="846" alt="Screenshot 2025-09-20 084845" src="https://github.com/user-attachments/assets/dbbd72ae-544a-40a4-8c80-fda059bfddc6" />

<img width="1846" height="759" alt="image" src="https://github.com/user-attachments/assets/0eea8bbd-6b3f-484b-b8d0-738760db597e" />
<img width="1840" height="887" alt="image" src="https://github.com/user-attachments/assets/bd956ae8-5869-4836-b266-5c3861f74e8d" />
<img width="910" height="344" alt="image" src="https://github.com/user-attachments/assets/88722c70-abb7-4829-8a77-7bfecff633df" />

<img width="1851" height="901" alt="image" src="https://github.com/user-attachments/assets/1abe8244-6b00-4804-b406-51de5804293a" />

<img width="1895" height="479" alt="image" src="https://github.com/user-attachments/assets/dfa6075c-731f-4cf6-bba8-ede810257d39" />


### Advisor Dashboard
- **Student Overview**: Access to all student academic plans
- **Conflict Reports**: Detailed scheduling conflict breakdowns
- **Statistic Reports**: Detailed student body, class, and semester statistic report

  <img width="652" height="941" alt="image" src="https://github.com/user-attachments/assets/ace3282e-24ee-43a7-9cd8-bae26f222b25" />

### Analytics & Statistics
- **Enrollment Trends**: Course popularity and capacity analysis
- **Reporting Tools**: Generate comprehensive conflict reports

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
