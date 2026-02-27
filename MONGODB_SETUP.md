# MongoDB Setup Guide

You have **3 options** to set up MongoDB for this project:

## Option 1: MongoDB Atlas (Cloud - Recommended) ⭐

**Easiest option - no installation needed!**

1. **Sign up for free account:**
   - Go to https://www.mongodb.com/cloud/atlas/register
   - Create a free account (no credit card required for free tier)

2. **Create a free cluster:**
   - Click "Build a Database"
   - Choose "M0 FREE" (Free Shared Cluster)
   - Select a cloud provider and region (closest to you)
   - Click "Create"

3. **Set up database access:**
   - Go to "Database Access" (left sidebar)
   - Click "Add New Database User"
   - Choose "Password" authentication
   - Username: `resumeapp` (or any username)
   - Password: Generate a secure password (save it!)
   - Database User Privileges: "Atlas admin" or "Read and write to any database"
   - Click "Add User"

4. **Set up network access:**
   - Go to "Network Access" (left sidebar)
   - Click "Add IP Address"
   - Click "Allow Access from Anywhere" (for development) or add your current IP
   - Click "Confirm"

5. **Get connection string:**
   - Go to "Database" (left sidebar)
   - Click "Connect" on your cluster
   - Choose "Connect your application"
   - Copy the connection string (looks like: `mongodb+srv://<username>:<password>@cluster0.xxxxx.mongodb.net/?retryWrites=true&w=majority`)
   - Replace `<username>` and `<password>` with your database user credentials

6. **Update your `.env` file:**
   ```env
   MONGO_URI=mongodb+srv://resumeapp:YOUR_PASSWORD@cluster0.xxxxx.mongodb.net/resume-matching?retryWrites=true&w=majority
   ```

**That's it!** Your app will connect to MongoDB Atlas cloud database.

---

## Option 2: Local MongoDB Installation

### Windows:

1. **Download MongoDB Community Server:**
   - Go to https://www.mongodb.com/try/download/community
   - Select Windows, MSI package
   - Download and run the installer

2. **Install MongoDB:**
   - Choose "Complete" installation
   - Install as a Windows Service (recommended)
   - Install MongoDB Compass (GUI tool, optional but helpful)

3. **Verify installation:**
   ```bash
   mongod --version
   ```

4. **Start MongoDB:**
   - MongoDB should start automatically as a Windows service
   - Or manually: Open Services → find "MongoDB" → Start

5. **Your `.env` file:**
   ```env
   MONGO_URI=mongodb://localhost:27017/resume-matching
   ```

### macOS:

```bash
# Using Homebrew
brew tap mongodb/brew
brew install mongodb-community
brew services start mongodb-community

# Your .env file:
MONGO_URI=mongodb://localhost:27017/resume-matching
```

### Linux (Ubuntu/Debian):

```bash
# Install MongoDB
wget -qO - https://www.mongodb.org/static/pgp/server-7.0.asc | sudo apt-key add -
echo "deb [ arch=amd64,arm64 ] https://repo.mongodb.org/apt/ubuntu jammy/mongodb-org/7.0 multiverse" | sudo tee /etc/apt/sources.list.d/mongodb-org-7.0.list
sudo apt-get update
sudo apt-get install -y mongodb-org
sudo systemctl start mongod
sudo systemctl enable mongod

# Your .env file:
MONGO_URI=mongodb://localhost:27017/resume-matching
```

---

## Option 3: Docker (If you install Docker Desktop)

1. **Install Docker Desktop:**
   - Download from https://www.docker.com/products/docker-desktop
   - Install and start Docker Desktop

2. **Run MongoDB in Docker:**
   ```bash
   docker run -d -p 27017:27017 --name mongodb mongo:latest
   ```

3. **Your `.env` file:**
   ```env
   MONGO_URI=mongodb://localhost:27017/resume-matching
   ```

---

## Quick Test

After setting up MongoDB (any option), test the connection:

```bash
# Run the seed script
npm run seed
```

If successful, you'll see:
```
[seed] Connected to MongoDB
[seed] Cleared existing data
[seed] Created 3 recruiters
[seed] Created 4 students
[seed] Created 6 jobs
[seed] Created 6 applications
[seed] ✅ Database seeded successfully!
```

---

## Recommendation

**For development/testing:** Use **MongoDB Atlas** (Option 1) - it's free, no installation needed, and works immediately.

**For production:** Use MongoDB Atlas or your own MongoDB server.
