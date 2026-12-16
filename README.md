<div align="center">

<img src="assets/mochi/mochi-mascot.jpeg" alt="Mochi the mascot" width="140" />

# Mochi Kids

**A gentle, AI-powered learning app for preschoolers (ages 3–5)**



![React Native](https://img.shields.io/badge/React%20Native-Expo-000020?logo=expo)
![WSO2 Asgardeo](https://img.shields.io/badge/Login-WSO2%20Asgardeo-FF7300)
![Firebase](https://img.shields.io/badge/Firebase-Firestore-FFCA28?logo=firebase&logoColor=black)
![Node.js](https://img.shields.io/badge/Node.js-Express-339933?logo=node.js&logoColor=white)
![OpenAI](https://img.shields.io/badge/AI-OpenAI-412991?logo=openai)

</div>

<div align="center">
  <img src="docs/screenshots/SignInAsgardeo.png" width="220" />
  <img src="docs/screenshots/AndroidHome.png" width="220" />
  <img src="docs/screenshots/Activities.png" width="220" />
</div>

<br>

<div align="center">
  <img src="docs/screenshots/MisspellAct.png" width="220" />
  <img src="docs/screenshots/ImageLibrary.png" width="220" />
  <img src="docs/screenshots/MisspellActivityHistory.png" width="220" />
</div>

<br>

<div align="center">
   <img src="docs/screenshots/RegisterAsgardeo.png" width="220" />
   <img src="docs/screenshots/RegisterOTPAsgardeo.png" width="220" />
</div>

<br>

---

## ✨ What is Mochi Kids?

Mochi Kids helps little ones learn through play: picking answers, saying words out loud and looking at pictures, with Mochi cheering them on.
**Parents** sign up and manage everything. **Children never have accounts**, and the app is built child-safe from the start.

Mochi uses **OpenAI LLMs** behind the scenes to make every child's learning personal:


## 🌈 Features

### 🎮 Activities
- Parents type any topic (*"farm animals"*, *"colours"*) and AI creates an age-appropriate lesson.
- Parents review the lesson before saving it. Nothing is saved until they tap **Save**.
- Kids play by tapping big, colourful choice cards while Mochi reads aloud.
- Stars, confetti and a happy Mochi when they get it right 🎉

### 🗣️ Talk with Mochi
- Mochi says a word and the child repeats it into the microphone.
- AI checks the pronunciation. If a word needs practice, Mochi says it again slowly.
- Mispronounced words are remembered so they can be practised later.
- Voice is only used after parent consent and is **never stored**.

### 🖼️ See Images
- Search real photos (Unsplash) or create AI pictures on any topic.
- Every search goes through a child-safety filter first.
- Save favourite pictures to the device.

### 🧭 Learning Path Agent
- An AI agent looks at each child's scores, history and tricky words every week.
- It writes the parent a friendly **weekly report**.
- It plans the next week's activities and can create new lessons when the child is ready.
- Parents **approve the plan** before anything is created, and get a notification when a new one arrives.

### 📊 Progress & History
- Scores, past attempts and weekly progress bars for each child.
- Multiple children per parent account, each with their own nickname and age band.

### 👨‍👩‍👧 Parent Area
- Login with **WSO2 Asgardeo**: sign up with email (verified with a one-time code), continue with Google, or reset a password, all on Asgardeo's secure login page.
- The login page asks for the password every time and opens as a private session on iPhone, so a shared phone never stays logged in to another parent's account.
- A **parental gate** (a quick sum) keeps grown-up screens away from little fingers.
- Clear consent screens for a parent's first login, voice and the AI agent.

## 🔑 How Login Works

```
App ──► Asgardeo login page (PKCE) ──► ID token ──► Mochi server
                                                       │ checks the token's signature,
                                                       │ issuer and audience
App ◄── Firebase custom token ◄────────────────────────┘
 │
 └─► Firebase login ──► Firestore rules protect each parent's data
```

1. The app opens Asgardeo's login page with **PKCE**, the safe way for a mobile app to log in without a client secret.
2. Asgardeo returns an **ID token**, which the app sends to the server.
3. The server verifies the token against Asgardeo's public keys, then creates or updates the parent's Firebase user and their `parents/{uid}` profile.
4. The server returns a **Firebase custom token**, and the app logs in to Firebase with it. From then on, Firestore security rules and the server's login checks work exactly as before.

Passwords never reach Mochi's app or server. Asgardeo stores them.

## 🔒 Built for Kids' Safety

- No ads, no third-party analytics, no external links on kid screens.
- Only a child's **nickname and age band** are collected.
- A child's name or photo is never sent to an AI service.
- All AI calls happen on the **server**. API keys never ship inside the app.
- Each parent can only read and write their own data in Firestore.
- Parent passwords are handled by Asgardeo and never touch the app or the server.

## 🛠️ Tech Stack

| Part | Tools |
| --- | --- |
| Mobile app | React Native, Expo, Expo Router, TypeScript |
| Login | WSO2 Asgardeo (OpenID Connect + PKCE), `expo-auth-session` |
| Database | Cloud Firestore, Firebase Authentication (custom tokens) |
| Backend | Node.js, Express, Firebase Admin, `jose` (token checks) |
| AI & images | OpenAI API (`gpt-6-luna`, `gpt-image-2.6-flare`, `gpt-transcribe`, `omni-moderation-latest`), Unsplash API |

## 🚀 Getting Started

### 1. What you need
- [Node.js](https://nodejs.org/) 20.6 or newer
- A **development build** of the app on your phone or simulator (see the note at the end). Expo Go can't do the Asgardeo login.
- A [WSO2 Asgardeo](https://asgardeo.io/) organization (free tier is fine)
- A [Firebase](https://console.firebase.google.com/) project with **Authentication** and **Firestore** turned on. No sign-in providers are needed, because logins come from Asgardeo.
- An [OpenAI API key](https://platform.openai.com/api-keys)
- An [Unsplash Access Key](https://unsplash.com/oauth/applications)

### 2. Clone and install

```bash
git clone <your-repo-url>
cd mochi-kids-app
npm install
cd server && npm install && cd ..
```

### 3. Set up Asgardeo

In the [Asgardeo console](https://console.asgardeo.io/):

1. **Applications → New Application → Mobile Application.**
   - Authorized redirect URL: `mochikidsapp://oauthredirect`
2. In the application's **Protocol** tab:
   - Allowed grant types: **Code** and **Refresh Token**
   - **PKCE:** mandatory (public client, no client secret)
   - **Access token type:** JWT
   - Copy the **Client ID**. It isn't a secret.
3. In **User Attributes**, share the **Email** and **Profile** (name) attributes with the app.
4. In **Login & Registration**:
   - **Login Flow:** Username & Password, plus Google if you want it.
   - **Self registration:** on, with email verification by one-time code.
   - **Password Recovery:** use an email one-time code (OTP), so the reset finishes inside the app's login window.

### 4. Add your keys

**App: create `.env` in the project root**

These are Firebase *web* config values (Firebase console → Project settings → Your apps).

```env
# Your computer's Wi-Fi IP + server port, e.g. http://192.168.1.20:3000
EXPO_PUBLIC_API_URL=

EXPO_PUBLIC_FIREBASE_API_KEY=
EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN=
EXPO_PUBLIC_FIREBASE_PROJECT_ID=
EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET=
EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=
EXPO_PUBLIC_FIREBASE_APP_ID=

# Asgardeo organization name and the app's Client ID (not secrets)
EXPO_PUBLIC_ASGARDEO_ORG=
EXPO_PUBLIC_ASGARDEO_CLIENT_ID=
```

> ⚠️ Never put the OpenAI or Unsplash keys in this file. Anything starting with `EXPO_PUBLIC_` is built into the app.

**Server: copy `server/.env.example` to `server/.env`**

```env
OPENAI_API_KEY=
UNSPLASH_ACCESS_KEY=
PORT=3000
GOOGLE_APPLICATION_CREDENTIALS=./service-account.json
# AGENT_TIMER=off   # optional: turns off the automatic weekly plans

# The same Asgardeo values as the app. The server uses them to check logins.
ASGARDEO_ORG=
ASGARDEO_CLIENT_ID=
```

Then download a service-account key (Firebase console → Project settings → **Service accounts** → *Generate new private key*) and save it as `server/service-account.json`.

> 🔐 `.env`, `server/.env` and `service-account.json` are git-ignored. Keep them that way.

### 5. Run it

Start the server in one terminal:

```bash
cd server
npm run dev
```

Start the app in another terminal:

```bash
npx expo start
```

Open the app in your development build. Your phone and computer must be on the **same Wi-Fi**.

If something looks stale, clear the cache:

```bash
npx expo start -c
```

> 💡 If your computer's Wi-Fi address changes, update `EXPO_PUBLIC_API_URL`. Then start Expo again from a **new terminal**, because Expo won't replace a value the terminal already has.

> 📱 **Development build needed:** Asgardeo sends parents back to the app through its own address (`mochikidsapp://`), and Expo Go can't receive it. Make a development build with EAS Build (`eas build --profile development`, or `development-simulator` for the iOS Simulator) or locally (`npx expo run:ios` / `npx expo run:android`).

> 🌿 **Branches:** this branch logs in with Asgardeo. The `main` branch keeps the earlier Firebase email/password and Google sign-in.
