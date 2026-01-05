# Whisper Wall

An ephemeral anonymous message board where whispers fade into the void.

Messages slowly disappear over time - but hearts from other visitors help them linger a little longer.

## Features

- Anonymous posting (no accounts needed)
- Messages fade away over 1 hour
- Each heart adds 30 minutes to a message's lifespan
- Beautiful dark theme with twinkling stars
- Mobile-friendly design
- File-based storage (no database required)

## Local Development

```bash
# Install dependencies
npm install

# Start the server
npm start

# Visit http://localhost:3000
```

## Deploy to Hostinger

### Option 1: Hostinger VPS

1. SSH into your VPS
2. Clone or upload this project
3. Install Node.js if not installed:
   ```bash
   curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
   sudo apt-get install -y nodejs
   ```
4. Navigate to project folder and install:
   ```bash
   npm install
   ```
5. Use PM2 for production:
   ```bash
   npm install -g pm2
   pm2 start server.js --name whisper-wall
   pm2 save
   pm2 startup
   ```
6. Set up Nginx reverse proxy to port 3000

### Option 2: Hostinger Node.js Hosting

1. Log into Hostinger hPanel
2. Go to **Websites** > **Manage** > **Node.js**
3. Create a new Node.js application:
   - Node.js version: 18.x or higher
   - Application root: `/public_html/whisper-wall`
   - Application startup file: `server.js`
4. Upload files via File Manager or Git:
   - Upload all files to `/public_html/whisper-wall`
5. Install dependencies:
   - In hPanel Node.js section, click "Run NPM Install"
6. Start the application

### Environment Variables

- `PORT` - Server port (default: 3000)

## How It Works

- Each whisper starts at 100% visibility
- Every minute, the whisper fades slightly
- After ~1 hour, whispers with no hearts disappear
- Each heart extends the lifespan by 30 minutes
- Whispers below 5% opacity are automatically cleaned up

## Tech Stack

- Node.js + Express
- Vanilla JavaScript (no frameworks)
- File-based JSON storage
- Pure CSS animations

## License

MIT
