# How to put TaxPilot on GitHub (Crazy Easy Version)

Follow these 3 steps to save your code on the internet:

### 1. Create a "Box" on GitHub
- Go to [github.com/new](https://github.com/new) (Log in if you haven't).
- Give it the name: `taxpilot`.
- Click the green **"Create repository"** button at the bottom.
- **Do not** check any boxes like "Add a README".

### 2. Copy your unique link
- On the next page, you will see a link that looks like this: `https://github.com/YOUR_NAME/taxpilot.git`.
- **Copy that link.**

### 3. Run these commands in your terminal
Open the terminal at the bottom of this window and paste these lines one by one (replace the link in step 3 with yours):

**How to open the terminal:** 
Look at the bottom of your screen. Click the tab that says **"Terminal"**. If you don't see it, look for a small `>_` icon at the very bottom edge of the editor.

```bash
# Step A: Prepare the code
git init
git add .
git commit -m "TaxPilot is ready for the world"

# Step B: Link to GitHub (Paste YOUR link here)
git remote add origin https://github.com/YOUR_NAME/taxpilot.git

# Step C: Send it!
git branch -M main
git push -u origin main
```

**That's it! Your code is now safe on GitHub.**
