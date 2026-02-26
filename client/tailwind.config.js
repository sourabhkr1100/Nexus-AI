/** @type {import('tailwindcss').Config} */
export default {
    content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}",
    ],
    theme: {
        extend: {
            colors: {
                dark: "#0b0f1a",
                card: "rgba(16, 22, 37, 0.7)",
                primary: "#00f2ff",
                secondary: "#ff003c",
                success: "#00ff88",
                warning: "#ffcc00",
            },
            fontFamily: {
                head: ['Orbitron', 'sans-serif'],
                body: ['Rajdhani', 'sans-serif'],
            },
            boxShadow: {
                'neon-blue': '0 0 15px rgba(0, 242, 255, 0.5)',
                'neon-red': '0 0 15px rgba(255, 0, 60, 0.5)',
            }
        },
    },
    plugins: [],
}
