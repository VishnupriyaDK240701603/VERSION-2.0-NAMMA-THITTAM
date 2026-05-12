# நம்ம திட்டம் (Namma Thittam)

**உங்கள் உரிமை, எங்கள் பொறுப்பு!**
**Your Right, Our Responsibility!**

A Tamil Nadu government scheme discovery app that helps residents find, understand, and apply for government welfare schemes they are eligible for — completely in Tamil with voice support.

---

## 🎯 Mission

Over 1,000 government schemes exist in Tamil Nadu, but most rural residents don't know which ones they qualify for. Namma Thittam bridges this gap with:

- **Smart eligibility matching** — profile-based scheme filtering
- **Tamil-first design** — complete bilingual support (Tamil + English)
- **Voice at every step** — text-to-speech for low-literacy users
- **AI chatbot** — ask questions about schemes in Tamil
- **Floating form guide** — AI assistant during application filling
- **Zero cost** — built entirely on free-tier services

---

## 📱 Key Features

| Feature | Description |
|---------|-------------|
| 🏠 Smart Home | Category cards with eligible scheme counts |
| 🔍 Search | Search all 101 schemes with eligibility % |
| 🤖 RAG Chatbot | Ask about schemes in Tamil — AI answers from database |
| 📝 Apply + Bot | In-app browser with floating AI form-filling guide |
| 📍 Help Centers | GPS-based nearest govt offices across 38 TN districts |
| 🔔 Notifications | Push + in-app alerts for new schemes & deadlines |
| 💾 Saved & Track | Bookmark schemes and track application status |
| 🗣️ Voice | Tamil/English voice readout on every screen |

---

## 🛠️ Tech Stack

| Layer | Technology | Cost |
|-------|-----------|------|
| Frontend | React Native + Expo SDK 54 | Free |
| Navigation | Expo Router v4 | Free |
| Backend | Supabase (dual DBs) | Free tier |
| LLM | Groq API (llama-3.3-70b) | Free tier |
| Embeddings | HuggingFace (MiniLM-L12-v2) | Free tier |
| Vector Search | Supabase pgvector | Free tier |
| Maps | react-native-maps + OpenStreetMap | Free |
| Location | expo-location | Free |
| Voice Output | expo-speech | Free |
| Push | Expo Push Notifications | Free |
| **Total** | | **₹0** |

---

## 📁 Project Structure

```
namma-thittam/
├── app/                    # Screens (Expo Router)
│   ├── (tabs)/             # Tab screens (home, search, etc.)
│   ├── register/           # 12-step registration wizard
│   ├── scheme/[id].tsx     # Scheme detail
│   ├── apply/[schemeId].tsx # WebView + floating bot
│   ├── chatbot.tsx         # RAG chatbot
│   └── help-centers.tsx    # Nearby centers
├── lib/                    # Business logic
│   ├── auth/               # Authentication
│   ├── eligibility/        # JSONB rule engine
│   ├── chatbot/            # Groq + RAG + voice
│   ├── floatingBot/        # Form-filling assistant
│   ├── location/           # GPS + distance
│   ├── notifications/      # Push + in-app
│   └── supabase/           # DB clients
├── components/ui/          # Reusable UI components
├── constants/              # Colors, Strings (bilingual)
├── hooks/                  # useAuth, useLanguage, useVoice
├── types/                  # TypeScript interfaces
├── utils/                  # Formatters, haptics, search
└── supabase/
    ├── migrations/         # SQL schemas & indexes
    ├── seed/               # Data seeding scripts
    └── functions/          # Edge functions (sync)
```

---

## 🚀 Setup

### Prerequisites
- Node.js 18+
- Expo CLI
- Expo Go app on physical device

### Install
```bash
cd namma-thittam
npm install --legacy-peer-deps
```

### Environment
Create `.env` with:
```
EXPO_PUBLIC_GOVT_SUPABASE_URL=your_govt_db_url
EXPO_PUBLIC_GOVT_SUPABASE_ANON_KEY=your_govt_key
EXPO_PUBLIC_APP_SUPABASE_URL=your_app_db_url
EXPO_PUBLIC_APP_SUPABASE_ANON_KEY=your_app_key
EXPO_PUBLIC_GROQ_API_KEY=your_groq_key
EXPO_PUBLIC_HF_API_KEY=your_hf_token
```

### Run
```bash
npx expo start
```

### Seed Data
```bash
npx tsx supabase/seed/run_seed.ts          # Seed 101 schemes
npx tsx supabase/seed/run_full_sync.ts     # Sync to App DB
npx tsx supabase/seed/store_embeddings.ts  # Generate embeddings
npx tsx supabase/seed/help_centers.ts      # Seed 152 centers
npx tsx supabase/seed/demo_accounts.ts     # Create demo accounts
```

---

## 👤 Demo Accounts

| Account | Username | Password | Profile |
|---------|----------|----------|---------|
| Farmer Raju | `demo_farmer` | `Demo@123` | Male, 45, SC, farmer, Madurai |
| Student Priya | `demo_student` | `Demo@123` | Female, 19, BC, student, Chennai |
| Elder Lakshmi | `demo_elder` | `Demo@123` | Female, 68, MBC, widow, Thanjavur |

---

## 📊 Phase Completion

| Phase | Description | Status |
|-------|-------------|--------|
| 1 | Project Setup & Infrastructure | ✅ |
| 2 | Authentication & Registration | ✅ |
| 3 | Govt DB & Scheme Data (101 schemes) | ✅ |
| 4 | Eligibility Engine (JSONB rules) | ✅ |
| 5 | Home, Search & Notifications UI | ✅ |
| 6 | Scheme Detail & Documents | ✅ |
| 7 | Saved Schemes & Application Tracker | ✅ |
| 8 | Push & In-App Notifications | ✅ |
| 9 | Nearby Help Centers (38 districts) | ✅ |
| 10 | RAG Chatbot with Voice | ✅ |
| 11 | Floating Bot on Govt Portal | ✅ |
| 12 | Polish, Performance & Testing | ✅ |

---

## 📈 Data

- **101** government schemes across 8 categories
- **309** required documents mapped
- **152** help centers across all 38 TN districts
- **101** vector embeddings for RAG search
- **570+** bilingual strings (Tamil + English)

---

## 🔮 Future Roadmap

- **Phase A** — Agentic auto-fill (AI fills forms with user consent)
- **Phase B** — Document scanner (OCR for Aadhaar, ration card)
- **Phase C** — Community features (share experiences, ratings)
- **Phase D** — Offline mode (full app works without internet)

---

## 📄 License

Built for Tamil Nadu residents. Open source for social impact.

---

**நம்ம திட்டம் — உங்கள் உரிமை, எங்கள் பொறுப்பு!**
