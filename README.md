# **PROJECT REPORT: Personal Multi-Profile AI System (Full Specification & Architecture)**

**Version 1.0 – Final Spec Document**

---

# **1. Project Overview**

This project is a **personal AI-based multi-profile system**, designed to unify multiple AI providers, models, and features into a single secure, cloud-synced platform.

The app functions as a **private AI operating system**, supporting:

* Multiple profiles (Netflix-style)
* Master PIN for admin-level access
* Per-profile PINs
* Multi-provider AI (OpenRouter, Gemini, Groq, DeepSeek, etc.)
* Unlimited model switching
* Secure backend API
* Cloud-synced chats, providers, and settings
* File uploads & Image generation
* Persistent AI memory
* Full installable PWA (iPhone app without App Store)
* Desktop UI with right-side history panel

This system is built for **you (Shishir)** and **3–5 cousins**, with strong privacy controls and long-term cloud storage.

---

# **2. Primary Goals**

### **2.1 Personal Use**

The system is designed for personal use, not public distribution.

### **2.2 Multi-User Access**

Up to 5 users can use separate profiles:

* Each sees only their own chats.
* Each has their own memory, theme, providers.

### **2.3 Multi-Provider AI Hub**

Supports **unlimited AI APIs** with:

* OpenRouter
* Google Gemini
* Custom APIs (Groq, DeepSeek, TogetherAI, HF)
* LM Studio (local)
* Ollama (local)
* User-defined providers

Users can switch providers & models instantly.

### **2.4 High Privacy**

* PIN-protection for profiles
* Master PIN gives universal access
* API keys fully encrypted
* Backend-controlled AI access

### **2.5 Cloud-Synced**

All data:

* Chats
* Folders
* Settings
* Providers
* Memory
* Themes

…are synced across devices using Supabase.

---

# **3. User Types**

### **3.1 Master User**

* Has a **master PIN**
* Can unlock all profiles
* Can create/delete profiles
* Can view any profile’s chats
* Can edit all settings
* Primary identity = “Shishir”

### **3.2 Normal Users**

* 3–5 cousins
* Each has:

  * Their own profile
  * Their own PIN
  * Their own chats
  * Their own API keys (if added)
* Cannot view other profiles
* Cannot use master PIN

---

# **4. Profile System (Netflix-Style)**

### **4.1 Profile Selection Screen**

Shown on app startup:

```
Who is using the app?

[ Shishir ]  
[ Cousin 1 ]  
[ Cousin 2 ]  
[ Cousin 3 ]  
+ Add Profile
```

### **4.2 Profile Authentication**

When profile selected → “Enter PIN” page appears.

#### Two ways to unlock:

1. **Profile PIN** → Unlock only that profile
2. **Master PIN** → Unlock ANY profile (including Shishir)

### **4.3 Profile Features**

Each profile includes:

* Name
* Avatar (optional)
* Profile PIN
* Theme preference
* Default model/provider
* Personal memory
* Chat history
* Providers & API keys (isolated per profile)

### **4.4 Add/Edit/Delete Profiles**

* Add profile → name + PIN + avatar
* Edit profile → rename, change PIN, change avatar
* Delete profile → available *only* with master PIN

---

# **5. Chat System (Main Feature)**

### **5.1 Desktop Layout**

**Chat System uses a split layout:**

#### **Left/Main Section (85% width) – Chat Window**

* Top bar (provider/model switcher, settings, theme)
* AI conversation (streaming messages)
* File & image previews
* Input bar (text, send, file upload, image generation)

#### **Right Panel (15% width) – History & Navigation**

Permanent on desktop.

Contains:

* Past chat list
* Folders
* Search
* Filter by provider or model
* Multi-chat navigation
* Chat title previews

This panel is **always visible** on desktop.

### **5.2 Mobile Layout**

* Right panel collapses into:

  * “Past Chats” button in top-right
  * Opens full-screen drawer

### **5.3 Chat Features**

* Unlimited chats per profile
* Rename chats
* Delete chats
* Move chats to folders
* Full markdown support
* Streaming AI output
* Code blocks
* List formats
* AI-generated images inline
* uploaded file previews (PDF, images)

### **5.4 Chat Storage Capacity**

Supabase free tier:

* Up to **1.6 million messages**
* ~10,000 chats
* Safe for **20+ years** of use

---

# **6. Multi-Provider & Multi-Model Support**

### **6.1 Providers Supported**

Default:

* OpenRouter
* Gemini

User can add unlimited additional providers:

* Groq
* DeepSeek API
* TogetherAI
* HuggingFace Inference
* Perplexity
* Custom URL endpoint
* Local LM Studio (via localhost:port)
* Ollama

### **6.2 Provider Management UI**

Settings → Providers:

```
OpenRouter            Key: ****     Models: auto       [Edit] [Delete]
Gemini                Key: ****     Models: auto       [Edit] [Delete]
Groq                  Key: ****     Models: manual     [Edit] [Delete]
+ Add Provider
```

Saved in Supabase (encrypted).

### **6.3 Provider Fields**

* Provider name
* Base URL
* API key (encrypted)
* Model list (array)
* Provider type (chat | image | embeddings | custom)

### **6.4 Model Switcher**

Dynamic dropdown:

* Shows all models for selected provider.
* Updates instantly.

---

# **7. Secure API Key Management**

### **Encryption**

API keys are:

* AES encrypted before storing in Supabase
* Only decrypted in backend (never in frontend)

### **Access Control**

* Keys stored per profile
* Master user can view/edit all providers
* Regular users see only their own providers

### **Security Highlights**

* Keys never sent to browser
* Keys never appear in logs
* Backend rotates tokens if needed
* Cross-provider API isolation

---

# **8. AI Memory System (Per Profile)**

Each profile has its own long-term memory:

* Custom instructions
* Language preferences
* Tone settings
* Personal info
* Rules like “always write short answers”

Memory is stored in:

```
profile_memory { profile_id, memory_text }
```

### **How Memory Works**

Every AI request automatically includes:

* System prompt
* Profile-specific memory

---

# **9. File Upload System**

Supports:

* PDF
* DOCX
* TXT
* CSV
* JSON
* Images (png/jpg)

### **Flow**

1. User uploads file
2. File stored in Supabase Storage
3. Backend reads file or forwards to provider
4. Output displayed in chat
5. File metadata stored in messages table

### **Storage Capacity**

Supabase free = **1 GB**
Enough for 1500–2000 files.

---

# **10. Image Generation System**

User can:

* Generate images using OpenRouter image models
* Use custom image generation APIs (e.g., Replicate)
* Display images inline
* Download generated images
* Store image metadata

### **Image Operators**

* Flux
* SDXL
* Stable Diffusion
* Custom models

---

# **11. PWA (Progressive Web App)**

### **Features**

* Add to Home Screen (iPhone)
* Full-screen mode
* App icon
* Splash screen
* Offline shell
* Fast-cached UI

### **No App Store required**

Installed app behaves like:

* Native iPhone application
* Instant opening
* Offline UI
* Pure, minimal experience

---

# **12. Themes & Personalization**

### **Available Themes**

* Light
* Dark
* AMOLED
* Neon Glow
* Custom (Nepabyte/NepaliHub theme)

### **Stored per Profile**

Theme saved in `profile_settings`, synced across devices.

---

# **13. Settings System**

### Sections:

1. Profile settings
2. Change profile PIN
3. Providers & API keys
4. Add provider
5. Default provider/model
6. Persistent memory
7. Clear chat history
8. Import/export chats
9. Switch profile
10. Theme selection
11. Manage folders
12. Manage API keys
13. Logout

---

# **14. Backend Architecture (Vercel)**

### **API Endpoints**

```
/api/login
/api/master-pin-check
/api/chat
/api/image
/api/providers/add
/api/providers/update
/api/providers/delete
/api/upload
/api/memory/update
/api/theme/update
/api/folders
/api/chats
/api/messages
```

### **Backend Responsibilities**

* PIN verification
* API key decryption
* Routing requests to AI providers
* Streaming response handling
* File metadata handling
* Profile isolation enforcement

---

# **15. Database Architecture (Supabase)**

### **Tables**

1. `profiles`
2. `master_pin`
3. `chats`
4. `messages`
5. `providers`
6. `profile_memory`
7. `profile_settings`
8. `folders`
9. `files`

### **Relations**

* profile → chats → messages
* profile → providers
* profile → folders
* profile → settings
* messages → files

---

# **16. Security Model**

* All PINs hashed (bcrypt)
* API keys encrypted (AES)
* Profile isolation enforced by `profile_id`
* Master PIN stored separately
* Backend-only decryption
* Supabase RLS (row-level security) enabled
* Sessions stored safely with JWT

---

# **17. Performance & Capacity Analysis**

### **Supabase Free Tier**

* ~1.6M messages
* ~10,000 chats
* ~2,000 files
* Unlimited settings
* Unlimited providers
* Unlimited models
* Enough storage for **20+ years**

---

# **18. Future Expansion Possibilities**

* Voice chat
* Real-time calling with AI
* LangChain/LangGraph agent system
* Integration with Telegram/WhatsApp bots
* Desktop app wrapper
* Local model integration (Ollama/LM Studio)
* Automatic folder organization
* Chat tagging system

---

# **19. Development Timeline**

### **Phase 1 – Core System (5–7 days)**

* Profiles
* PIN system
* Chat UI
* Right panel
* Multi-provider basic support

### **Phase 2 – Advanced Features (7 days)**

* Encrypted provider storage
* Multi-model switcher
* Image generation
* File uploads
* Themes
* PWA support

### **Phase 3 – Final Polishing (3 days)**

* Testing
* UI cleanup
* Bug fixes
* Optimization

Total: **~15–17 days** for full build.

---

# **20. Summary**

You are building an extremely powerful personal AI platform that:

* Works everywhere (iPhone/PC/Web)
* Has Netflix-style profiles
* Uses secure PIN-based access
* Supports unlimited AI providers
* Provides persistent memory
* Supports chat, images, and files
* Syncs everything across devices
* Is installable as a PWA app
* Has a clean, modern UI with right-side history panel

This is more powerful than ChatGPT, Perplexity, or Gemini for *personal use* because it is **custom-built entirely for your workflows**.

---

# ⭐ **ROOT PROJECT STRUCTURE**

```
/ai-app
│
├── /frontend/           # React App (Hostinger)
│
├── /backend/            # Vercel API backend (Node/Next API Routes)
│
├── /docs/               # Documentation + notes (optional)
│
└── README.md
```

You have **two deployable systems**:

* **Frontend** → Hostinger
* **Backend** → Vercel

Both communicate with Supabase and AI providers.

---

# ========================

# **1. FRONTEND STRUCTURE**

# ========================

```
/frontend
│
├── public/
│   ├── icons/               # PWA icons
│   ├── manifest.json        # PWA manifest
│   ├── logo.png
│   ├── icon512.png
│   └── service-worker.js    # PWA service worker
│
├── src/
│   ├── index.tsx
│   ├── App.tsx
│   ├── routes/
│   │     ├── ProfileSelection.tsx
│   │     ├── PinUnlock.tsx
│   │     ├── ChatPage.tsx
│   │     ├── SettingsPage.tsx
│   │     ├── AddProfile.tsx
│   │     ├── EditProfile.tsx
│   │
│   ├── components/
│   │     ├── layouts/
│   │     │     ├── MainLayout.tsx
│   │     │     ├── ChatLayout.tsx     # Left(main)/Right(history) layout
│   │     │
│   │     ├── chat/
│   │     │     ├── ChatWindow.tsx
│   │     │     ├── MessageBubble.tsx
│   │     │     ├── ChatInput.tsx
│   │     │     ├── FilePreview.tsx
│   │     │     └── ImagePreview.tsx
│   │     │
│   │     ├── rightPanel/
│   │     │     ├── ChatList.tsx
│   │     │     ├── FolderList.tsx
│   │     │     ├── SearchBar.tsx
│   │     │     └── NewChatButton.tsx
│   │     │
│   │     ├── settings/
│   │     │     ├── ProfileSettings.tsx
│   │     │     ├── ProvidersManager.tsx
│   │     │     ├── AddProviderForm.tsx
│   │     │     ├── MemorySettings.tsx
│   │     │     ├── ThemeSettings.tsx
│   │     │     └── SecuritySettings.tsx
│   │     │
│   │     └── ui/
│   │           ├── Button.tsx
│   │           ├── Modal.tsx
│   │           ├── Dropdown.tsx
│   │           ├── Input.tsx
│   │           └── Switch.tsx
│   │
│   ├── contexts/
│   │     ├── ProfileContext.tsx
│   │     ├── ProviderContext.tsx
│   │     ├── ThemeContext.tsx
│   │     └── ChatContext.tsx
│   │
│   ├── services/
│   │     ├── api.ts            # Calls backend APIs
│   │     ├── supabaseClient.ts # Supabase client
│   │     └── encryption.ts     # Local encryption helpers
│   │
│   ├── hooks/
│   │     ├── useChat.ts
│   │     ├── useProviders.ts
│   │     ├── useProfiles.ts
│   │     └── useMemory.ts
│   │
│   ├── utils/
│   │     ├── formatDate.ts
│   │     ├── storage.ts
│   │     ├── streaming.ts
│   │     └── validators.ts
│   │
│   └── styles/
│         ├── globals.css
│         └── theme.css
│
└── package.json
```

---

# =======================

# **2. BACKEND STRUCTURE**

# =======================

Vercel serverless functions.

```
/backend
│
├── api/
│   ├── chat.ts              # Main AI chat endpoint
│   ├── image.ts             # Image generation endpoint
│   ├── files.ts             # File upload handlers
│   ├── login.ts             # PIN validation
│   ├── master-pin.ts        # Master PIN check
│   ├── providers/
│   │       ├── add.ts
│   │       ├── update.ts
│   │       └── delete.ts
│   ├── profiles/
│   │       ├── add.ts
│   │       ├── edit.ts
│   │       ├── delete.ts
│   │       └── list.ts
│   ├── chats/
│   │       ├── create.ts
│   │       ├── delete.ts
│   │       └── rename.ts
│   ├── memory/update.ts
│   ├── theme/update.ts
│   └── folders/
│           ├── create.ts
│           ├── delete.ts
│           └── list.ts
│
├── lib/
│    ├── decryptKey.ts        # decrypt API keys
│    ├── encryptKey.ts        # encrypt API keys
│    ├── hashPin.ts           # hash PINs
│    ├── verifyPin.ts         # check PIN hashes
│    ├── openrouter.ts        # OR request handler
│    ├── gemini.ts            # Gemini request handler
│    ├── providerRouter.ts    # routes request to selected provider
│    ├── supabase.ts          # server-side supabase connection
│    └── fileHandler.ts       # handles uploads
│
├── utils/
│    ├── response.ts
│    ├── error.ts
│    └── modelMapping.ts
│
└── package.json
```

---

# =======================

# **3. SUPABASE STRUCTURE**

# =======================

### **Tables**

```
profiles
master_pin
providers
chats
messages
folders
profile_memory
profile_settings
files
```

### **Storage Buckets**

```
uploads
profile_avatars (if using avatars)
```
