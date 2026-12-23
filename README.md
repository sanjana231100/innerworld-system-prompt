# 🌈 InnerWorld
Link: https://innerworld-system-prompt.vercel.app/
### Turning Imagination into a Language for Care

InnerWorld is an AI-powered visual communication platform designed for neurodivergent children who may struggle to express emotions, thoughts, and experiences through traditional language.

Instead of asking children to rate their feelings or explain complex emotions, InnerWorld invites them to describe their inner world through imagination. Feelings become characters, weather, colors, creatures, and stories.

Using AI, these descriptions are transformed into immersive visual scenes that help children communicate experiences that are often difficult to put into words.

More importantly, InnerWorld translates these imaginative expressions into gentle, observational insights that help caregivers, therapists, and educators better understand the child.

---

## 🚨 The Problem

Healthcare and mental health systems often assume that children can clearly describe:

* How they feel
* What is overwhelming them
* What causes stress or anxiety
* What attention challenges look like for them

Many neurodivergent children, including those with ADHD, autism, anxiety, and learning differences, experience emotions in ways that are difficult to communicate verbally.

As a result:

* Children feel misunderstood
* Parents are left guessing
* Therapists spend significant time interpreting
* The child's own voice is often lost

---

## 💡 Our Solution

InnerWorld creates a new communication interface based on imagination.

A child can simply say:

> "Homework feels like monkeys jumping everywhere while fireworks explode."

Instead of treating that as a metaphor to be ignored, InnerWorld treats it as meaningful information.

The platform:

1. Encourages children to express themselves through storytelling and imagination.
2. Uses AI to ask gentle follow-up questions.
3. Generates a visual representation of the child's inner world.
4. Extracts recurring themes, stressors, and emotional signals.
5. Provides caregivers with non-diagnostic observations that improve understanding.

---

## ✨ Why This Is Different

Image generation is not the product.

The image is the interface.

Traditional image generators create pictures.

InnerWorld creates understanding.

We transform imagination into a communication bridge between children and caregivers.

---

## 🎯 Patient Agency

InnerWorld aligns with the principle of patient agency by helping children participate more actively in communicating their experiences.

Instead of relying solely on adults to interpret behavior, children gain a new way to express:

* Emotions
* Stress
* Attention challenges
* Daily experiences

Through visual storytelling, children can advocate for themselves before they have the vocabulary to do so.

---

## 🧠 How It Works

### Step 1: Express

The child speaks or types a description of their world.

Example:

> "My brain feels like a jungle full of monkeys and fireworks."

### Step 2: Explore

The AI asks thoughtful follow-up questions:

* Are the monkeys helping or distracting you?
* When do they appear?
* What makes them quieter?

### Step 3: Visualize

AI generates a personalized visual scene based on the child's imagination.

### Step 4: Understand

InnerWorld extracts:

* Emotional themes
* Recurring symbols
* Potential stressors
* Positive coping elements

### Step 5: Track Over Time

Patterns can be observed across multiple sessions to help caregivers understand changes in the child's experiences.

---

## 🔍 Example Insight

Child Description:

> "School feels like a giant dragon chasing me."

Generated Insights:

* Recurring Theme: School-related stress
* Symbol: Dragon
* Emotional Intensity: High
* Positive Element: Safe spaces at home

Caregiver Summary:

> The child repeatedly associates school environments with large, overwhelming figures and expresses a desire for safety and control.

---

## 🛠 Tech Stack

* Next.js
* React
* Tailwind CSS
* Grok Image Generation API
* Large Language Models for conversational exploration
* Insight Extraction Engine
* Vercel Deployment

---

## 🚧 Future Vision

InnerWorld aims to become a visual language layer for children who struggle to communicate their internal experiences.

Future features include:

* Longitudinal emotional tracking
* Therapist and caregiver portals
* Personalized coping recommendations
* Multi-modal storytelling
* Emotion-to-world generation using voice, drawings, and images

---

## ❤️ Our Mission

Every child deserves to be understood.

When words are difficult, imagination can become a language.

InnerWorld helps children show the worlds they carry inside — and helps the people who care for them truly see.

---

## Local checks

Install dependencies with pnpm, then run:

```bash
pnpm install
pnpm lint
pnpm typecheck
pnpm test
pnpm build
```

`pnpm build` needs a `DATABASE_URL`. A local placeholder connection string is enough for the production build; the app does not have to reach a real database during that step.

`pnpm test` runs an offline suite with Vitest. It does not call the model APIs or need API keys. The cases cover:

- chat and caregiver prompt construction, including private child context and missing-field defaults
- scene and insights output shape, required fields, intensity limits, and refusal of malformed objects
- transcript labeling, empty-story detection, chat message text extraction, child profile normalization, and the speech length clip
