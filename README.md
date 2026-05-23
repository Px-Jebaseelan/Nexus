<div align="center">
  <img src="https://ui-avatars.com/api/?name=Nexus&background=0D0B14&color=F97316&size=120&bold=true&rounded=true" alt="Nexus Engine" />
  
  # Nexus: Intelligent Collaborative Governance
  
  <p align="center">
    <strong>A high-performance, aesthetically driven Project Management Engine engineered to revolutionize team telemetry, resource logistics, and priority governance.</strong>
  </p>

  <p align="center">
    <a href="#features">Features</a> •
    <a href="#architecture">Architecture</a> •
    <a href="#installation">Installation</a> •
    <a href="#deployment">Deployment</a>
  </p>

  <p align="center">
    <img src="https://img.shields.io/badge/React-19.0-blue?style=for-the-badge&logo=react" alt="React" />
    <img src="https://img.shields.io/badge/Node.js-Express-green?style=for-the-badge&logo=nodedotjs" alt="Node" />
    <img src="https://img.shields.io/badge/MongoDB-Mongoose-47A248?style=for-the-badge&logo=mongodb" alt="MongoDB" />
    <img src="https://img.shields.io/badge/Design-Vanilla_CSS-E34F26?style=for-the-badge&logo=css3" alt="Vanilla CSS" />
  </p>
</div>

---

## ✦ System Overview

Welcome to **Nexus**. Moving beyond generic kanban boards, Nexus is constructed as a premium internal logistics platform. Forged with a bespoke **"Midnight Violet & Gold"** dark mode aesthetic utilizing pure Vanilla CSS constraints, it guarantees blistering render times, razor-sharp visual fidelity, and absolute freedom from generic UI frameworks.

Nexus empowers enterprises to map their workloads mathematically, track live project telemetry, and distribute resources flawlessly across dynamic team environments.

## ⚡ Core Features

- **Algorithmic Analytics Engine (`Insights`)**: 
  - Tracks live team velocity, project health distributions, and workload matrices. 
  - Integrated with `recharts` for dynamic SVG data visualization (Priority Rings & Velocity BarCharts).
- **Deep Hierarchical Workspaces**: 
  - Construct isolated organizational environments with independent member roles, analytics, and security perimeters.
- **Micro-Animated Premium UI**: 
  - Glassmorphic component blending, contextual semantic variables, and seamless 60fps micro-animations designed to invoke a state-of-the-art native application feel.
- **Monetization & Gateway Layer**: 
  - Plug-and-play Razorpay enterprise gateway mapped directly for subscription tier billing.
- **Robust Security**: 
  - Asymmetric JWT token orchestration locking down all API routing, combined with advanced MongoDB population chaining to defend against orphaned references.

## 🏗️ Technical Architecture

Nexus is heavily engineered on the **MERN** stack, optimized for scalability and zero-latency state synchronization.

### Frontend
- **React 19 & Redux Toolkit**: Complex application-wide state management mapped locally without refetching spam.
- **Vanilla CSS3 Architecture**: Eliminating Tailwind CSS for pure, highly contextual variable mapping (`var(--color-surface)`), ensuring absolutely flawless transitions between Dark and Light mode.
- **Routing**: `react-router-dom` wrapping deeply authenticated component perimeters.
- **Icons & Graphics**: `lucide-react` for razor-sharp scalable vectors and `recharts` for internal analytics.

### Backend
- **Node.js & Express**: Specialized API logic constructed securely in isolated controllers.
- **MongoDB & Mongoose**: Deep relational schemas mapping Workspaces -> Projects -> Tasks -> Users.
- **Razorpay Core**: Server-side checkout tracking and native order verification algorithms.

---

## 🚀 Getting Started

### Prerequisites
Before igniting the engine, ensure you have the following installed natively:
- **Node.js** (v18.x or greater recommended)
- **MongoDB** (Local instance or Atlas URI)

### Local Implementation

1. **Clone the Repository**
   ```bash
   git clone https://github.com/GreatStackDev/project-management.git
   cd project-management
   ```

2. **Initialize Server Configuration**
   ```bash
   cd backend
   npm install
   ```
   *Draft your `.env` file:*
   ```env
   PORT=5000
   MONGO_URI=your_mongodb_cluster_string
   JWT_SECRET=your_hyper_secure_secret
   RAZORPAY_KEY_ID=your_key
   RAZORPAY_KEY_SECRET=your_secret
   ```

3. **Initialize Client Configuration**
   ```bash
   cd ../frontend
   npm install
   ```
   *Draft your `.env` file:*
   ```env
   VITE_API_URL=http://localhost:5000/api
   VITE_RAZORPAY_KEY_ID=your_key
   ```

4. **Launch the Engines**
   Run the backend cluster:
   ```bash
   # Terminal 1 (Backend)
   npm run server
   ```
   Run the frontend compiler:
   ```bash
   # Terminal 2 (Frontend)
   npm run dev
   ```

Navigate to `http://localhost:5173` to assume administrative control.

---

## 🛡️ License & Governance

This project is open-sourced under the MIT License. You are free to fork, mutate, and commercialize the engine.

<div align="center">
  <p><i>Constructed for teams who refuse to compromise on design.</i></p>
</div>
