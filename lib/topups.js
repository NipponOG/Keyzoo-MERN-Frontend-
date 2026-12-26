// DEMO DATA with made-up prices. Later, replace the two functions at the bottom with your provider API.
// They only run on the server (getStaticProps), so API keys never reach the browser.

const id = (label = "Player ID") => ({ name: "playerId", label, placeholder: `Enter your ${label}`, pattern: "[0-9]{5,15}", hint: "5 to 15 digits" });
const text = (name, label, placeholder) => ({ name, label, placeholder });

// amounts: [quantity, price in INR]
const make = (slug, name, category, unit, colors, fields, amounts) => ({
    slug, name, category, unit, colors, fields,
    image: null, // set to a URL or /public path when you have artwork
    packs: amounts.map(([qty, price]) => ({ id: `${slug}-${qty}`, label: `${qty.toLocaleString("en-IN")} ${unit}`, price })),
});

const DEMO = [
    make("bigo-live", "Bigo Live", "Live Streaming", "Diamonds", ["#06b6d4", "#1e3a8a"], [text("bigoId", "Bigo ID", "Enter your Bigo ID")], [[42, 75], [210, 370], [420, 735], [1050, 1830], [2100, 3650]]),
    make("pubg-mobile", "PUBG Mobile", "Battle Royale", "UC", ["#f59e0b", "#7c2d12"], [id()], [[60, 79], [325, 399], [660, 799], [1800, 1999], [3850, 3999], [8100, 7999]]),
    make("free-fire", "Free Fire", "Battle Royale", "Diamonds", ["#f43f5e", "#581c87"], [id()], [[100, 80], [310, 240], [520, 400], [1060, 800], [2180, 1600]]),
    make("mobile-legends", "Mobile Legends", "MOBA", "Diamonds", ["#3b82f6", "#1e1b4b"], [id("User ID"), { ...id("Zone ID"), name: "zoneId", pattern: "[0-9]{3,6}", hint: "3 to 6 digits" }], [[86, 120], [172, 240], [257, 355], [706, 950]]),
    make("genshin-impact", "Genshin Impact", "RPG", "Crystals", ["#22d3ee", "#164e63"], [id("UID"), { name: "server", label: "Server", options: ["Asia", "America", "Europe", "TW, HK, MO"] }], [[60, 89], [330, 449], [1090, 1399], [2240, 2899]]),
    make("valorant", "Valorant", "Shooter", "VP", ["#ef4444", "#1f2937"], [text("riotId", "Riot ID", "Name#TAG")], [[475, 399], [1000, 799], [2050, 1599], [3650, 2799]]),
    make("cod-mobile", "Call of Duty: Mobile", "Shooter", "CP", ["#84cc16", "#14532d"], [id("UID")], [[80, 85], [420, 420], [880, 840], [2400, 2100]]),
    make("clash-of-clans", "Clash of Clans", "Strategy", "Gems", ["#10b981", "#064e3b"], [text("tag", "Player Tag", "#ABC123")], [[80, 89], [500, 449], [1200, 899], [2500, 1799]]),
    make("honor-of-kings", "Honor of Kings", "MOBA", "Tokens", ["#a855f7", "#312e81"], [id()], [[80, 89], [240, 265], [400, 440], [830, 900]]),
];

export async function getTopups() {
    return DEMO;
}

export async function getTopup(slug) {
    return DEMO.find((p) => p.slug === slug) || null;
}