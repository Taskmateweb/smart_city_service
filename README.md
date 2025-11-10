# Smart City Services

A distributed microservices architecture for smart city management with horizontal database fragmentation.

## 🏗️ Architecture

- **Frontend**: Vanilla JavaScript + Tailwind CSS
- **Backend**: Node.js + Express + MongoDB
- **Database Strategy**: Horizontal Fragmentation across multiple MongoDB databases

## 📦 Services

### 1. Traffic Service (Port 5001)
- Real-time traffic monitoring
- Accident tracking
- Road maintenance scheduling

### 2. Waste Management Service (Port 5002)
- **Horizontal Fragmentation**: 3 databases by schedule
  - `wastedb1`: Monday-Tuesday
  - `wastedb2`: Wednesday-Thursday-Friday
  - `wastedb3`: Saturday-Sunday
- Collection schedules
- Truck management
- Waste reports

### 3. Safety Service (Port 5004)
- **Horizontal Fragmentation**: 3 databases by area
  - `safetydb1`: North area
  - `safetydb2`: South area
  - `safetydb3`: East/West/Central areas
- Safety stations
- Incident reporting
- Emergency teams

## 🚀 Setup

### Prerequisites
- Node.js v16+
- MongoDB Atlas account

### Installation

```bash
# Clone repository
git clone https://github.com/taskmateweb/smart-city-services.git
cd smart-city-services

# Install backend dependencies
cd backend
npm install

# Create .env file
cp .env.example .env
# Edit .env with your MongoDB credentials
```

### Environment Variables

```env
ATLAS_USER=your_username
ATLAS_PASS=your_password
ATLAS_CLUSTER=your_cluster.mongodb.net
TRAFFIC_PORT=5001
WASTE_PORT=5002
SAFETY_PORT=5004

# Waste Service DBs
WASTE_DB1_URI=mongodb+srv://...
WASTE_DB2_URI=mongodb+srv://...
WASTE_DB3_URI=mongodb+srv://...

# Safety Service DBs
SAFETY_DB1_URI=mongodb+srv://...
SAFETY_DB2_URI=mongodb+srv://...
SAFETY_DB3_URI=mongodb+srv://...
```

### Run Services

```bash
# Terminal 1: Traffic Service
cd backend/traffic_service
node index.js

# Terminal 2: Waste Service
cd backend/waste_service
node index.js

# Terminal 3: Safety Service
cd backend/safety_service
node index.js

# Terminal 4: Frontend (using Live Server or Python)
cd frontend/public
python -m http.server 8000
```

Access at: `http://localhost:8000`

## 📊 Database Fragmentation

### Waste Service
- **Strategy**: Horizontal by Schedule Day
- **Logic**: Routes to DB based on day of week

### Safety Service
- **Strategy**: Horizontal by Geographic Area
- **Logic**: Routes to DB based on location keyword (North/South/East/West/Central)

## 🔗 API Endpoints

### Traffic Service (`:5001`)
- `GET /zones`
- `POST /zones`
- `GET /accidents`
- `POST /accidents`
- `GET /maintenance`
- `POST /maintenance`

### Waste Service (`:5002`)
- `GET /schedules`
- `POST /schedules`
- `GET /trucks`
- `POST /trucks`
- `GET /waste_reports`
- `POST /waste_reports`

### Safety Service (`:5004`)
- `GET /stations`
- `POST /stations`
- `GET /incident`
- `POST /incident`
- `GET /emergency_teams`
- `POST /emergency_teams`

## 👥 Contributors

- Your Name (@your-github-username)

## 📄 License

MIT License