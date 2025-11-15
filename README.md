# 🐾 Kittygram

Kittygram is a social network focused on sharing pet photos.  
The goal is to allow users to upload, explore, and share images of their favorite animals, creating a community around the love for furry friends.

---

## 🚀 Features

- 🐾 **Pet posts:** upload, like, comment, and share pet photos.
- 👤 **User profiles:** customizable profiles with user information.
- 💾 **Supabase storage:** secure storage for pet photos.
- 🔐 **Firebase authentication:** register and log in safely.
- 📱 **Responsive design:** optimized for mobile and desktop.

---

## 📦 Key Dependencies

- **TypeScript:** provides static typing for safer and more maintainable development.
- **React:** facilitates efficient, scalable, and modular UI creation.
- **Vite:** ensures fast and optimized builds for modern web development.
- **ESLint:** analyzes and enforces clean, consistent code style.

---

## ✨ Development Setup

A JSON file with AI-generated mock data was created to support development during the early stages of the project.  
This data simulates real information while building and testing components.

---

## 🤖 Commit Conventions

To maintain clean and understandable commit history, the following conventions are used:

### 🧩 Commit Types

| Type                | Description                                              |
| ------------------- | -------------------------------------------------------- |
| **feat**            | Adds a new functionality.                                |
| **fix**             | Corrects an error or bug in the code.                    |
| **chore**           | Non-functional changes (e.g., formatting, dependencies). |
| **breaking change** | Introduces a modification that breaks compatibility.     |

### 📝 Rules

- Commits **must start** with a type prefix (`feat`, `fix`, etc.).
    ```bash
    git commit -m "feat"
    ```
- Include a clear and short description of what was done:

```bash
    git commit -m "feat(button): add CreatePostButton component"
```

-All commit messages must be written in English.
🌿 Branch Workflow Guide

This workflow helps keep development structured, organized, and consistent across the team.

1️⃣ Create a New Branch from develop

Make sure your local branch is updated:

git checkout develop
git pull origin develop


Then create your feature branch:

git checkout -b feat/feature-name


Example:

git checkout -b feat/create-post-button

2️⃣ Develop Your Feature

Work on your new component, feature, or fix.
Example: create and style CreatePostButton.tsx.

3️⃣ Add Your Changes
git add .

4️⃣ Commit Your Changes
git commit -m "feat(create-post-button): add CreatePostButton component"

5️⃣ Push Your Branch
git push origin feat/feature-name

6️⃣ Open a Pull Request (PR)

Go to your repository on GitHub.

Click “Compare & pull request.”

Make sure the branches are correct:

Base: develop

Compare: feat/feature-name

Add a short and clear description of your changes.

Click “Create pull request.”

7️⃣ Review and Merge

Once the PR is approved and tested, merge it into develop
and delete the feature branch to keep the repository clean.

8️⃣ Update Your Local develop

After merging:

git checkout develop
git pull origin develop

✅ Done!

Your feature is now part of the develop branch and ready for integration or release!

💡 Tips

Always create new features from the develop branch.

Keep commits small and focused on one purpose.

Regularly pull from develop to avoid merge conflicts.

Use clear, descriptive names for branches (e.g., feat/feed-banner, fix/login-bug).