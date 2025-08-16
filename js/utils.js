const Utils = {
    teamColors: [
        '#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', '#FFEAA7',
        '#DDA0DD', '#98D8C8', '#F7DC6F', '#BB8FCE', '#85C1E9',
        '#F8C471', '#82E0AA', '#F1948A', '#AED6F1', '#D7BDE2'
    ],

    assignTeamColors(teams) {
        const colorMap = {};
        teams.forEach((team, index) => {
            colorMap[team.name] = this.teamColors[index % this.teamColors.length];
        });
        return colorMap;
    },

    generateRandomColor() {
        return this.teamColors[Math.floor(Math.random() * this.teamColors.length)];
    },

    getContrastColor(hexColor) {
        const r = parseInt(hexColor.slice(1, 3), 16);
        const g = parseInt(hexColor.slice(3, 5), 16);
        const b = parseInt(hexColor.slice(5, 7), 16);
        const brightness = (r * 299 + g * 587 + b * 114) / 1000;
        return brightness > 155 ? '#000000' : '#FFFFFF';
    },

    degreesToRadians(degrees) {
        return degrees * (Math.PI / 180);
    },

    radiansToDegrees(radians) {
        return radians * (180 / Math.PI);
    },

    easeOutCubic(t) {
        return 1 - Math.pow(1 - t, 3);
    },

    shuffleArray(array) {
        const shuffled = [...array];
        for (let i = shuffled.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
        }
        return shuffled;
    },

    formatOrdinal(number) {
        const suffixes = ['th', 'st', 'nd', 'rd'];
        const value = number % 100;
        return number + (suffixes[(value - 20) % 10] || suffixes[value] || suffixes[0]);
    },

    sleep(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }
};