# Fantasy Football Draft Lottery Wheel

A web application that helps determine fantasy football draft order using a lottery-style spin wheel, similar to NBA and NHL draft lotteries. Teams are weighted based on their previous season performance, with worse teams having better odds.

## Features

- **Multiple Weighting Systems**:
  - **Linear**: Last place team gets N entries, decreasing by 1 for each better position
  - **Logarithmic**: Heavier weighting towards worse teams using logarithmic distribution
  
- **Realistic Lottery Process**:
  - Winner is predetermined using weighted random selection
  - Wheel position is calculated to land on the correct winner
  - Dramatic spinning animation with multiple rotations and realistic deceleration

- **User-Friendly Interface**:
  - Easy team setup with custom names
  - Visual wheel display with team segments
  - Clear results showing final draft order

## How It Works

1. **Setup**: Enter team names and their previous season standings
2. **Weight Selection**: Choose between linear or logarithmic weighting
3. **Lottery**: Click spin to run the lottery
4. **Animation**: Watch as the wheel spins and dramatically lands on the winner
5. **Results**: View the complete draft order based on lottery results

## Local Development

### Prerequisites

This is a vanilla HTML/CSS/JavaScript application with no build dependencies. You only need:
- A web browser (Chrome, Firefox, Safari, Edge)
- A local web server (optional but recommended)

### Quick Start

#### Option 1: Direct File Opening
1. Clone this repository:
   ```bash
   git clone https://github.com/your-username/lottery-draft-wheel.git
   cd lottery-draft-wheel
   ```

2. Open `index.html` directly in your browser:
   - Double-click `index.html` file, or
   - Right-click → "Open with" → your browser

#### Option 2: Local Web Server (Recommended)

Using a local server prevents CORS issues and provides a better development experience.

**Python (if installed):**
```bash
# Python 3
python -m http.server 8000

# Python 2
python -m SimpleHTTPServer 8000
```
Then visit: `http://localhost:8000`

**Node.js (if installed):**
```bash
# Install a simple server globally
npm install -g http-server

# Run server
http-server
```
Then visit: `http://localhost:8080`

**PHP (if installed):**
```bash
php -S localhost:8000
```
Then visit: `http://localhost:8000`

**VS Code Users:**
1. Install the "Live Server" extension
2. Right-click `index.html` → "Open with Live Server"

### Project Structure

```
lottery-draft-wheel/
├── index.html              # Main HTML file
├── styles/
│   └── main.css            # Styling
├── js/
│   ├── app.js              # Main application logic
│   ├── lottery.js          # Lottery algorithms and logic
│   ├── wheel.js            # Wheel rendering and animation
│   └── utils.js            # Utility functions
├── assets/                 # Images, icons, etc.
└── README.md              # This file
```

### Development

The application is built with vanilla JavaScript for simplicity and portability. Key files:

- **`index.html`**: Main page structure
- **`js/app.js`**: Application initialization and UI management
- **`js/lottery.js`**: Weighting algorithms and random selection logic
- **`js/wheel.js`**: Canvas-based wheel rendering and spin animations
- **`js/utils.js`**: Helper functions and constants

### Making Changes

1. Edit the relevant files
2. Refresh your browser to see changes
3. No build step required!

## Usage

1. **Add Teams**: Enter team names and their final standings from the previous season
2. **Select Weighting**: Choose how to weight the lottery odds:
   - **Linear**: Simple decreasing odds (12, 11, 10, 9, etc.)
   - **Logarithmic**: More dramatic weighting favoring worse teams
3. **Spin the Wheel**: Click "Spin" to run the lottery
4. **View Results**: See which team gets each draft pick

## Technical Details

### Lottery Algorithm
1. Generate weighted entries based on selected algorithm
2. Use cryptographically secure random number generation
3. Pre-determine all picks before animation starts
4. Calculate exact wheel positions for dramatic effect

### Animation System
- HTML5 Canvas for smooth 60fps animations
- Realistic deceleration using easing functions
- Multiple full rotations for suspense
- Precise landing on predetermined winner

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test locally using the instructions above
5. Submit a pull request

## License

MIT License - see LICENSE file for details