// Generic redemption steps per launcher. These describe the platform, not a product.
// Steps sent by your API (product.activationSteps) take priority.
const GUIDES = [
  { match: /steam/i, launcher: "Steam", steps: ["Install the Steam client and sign in to your account.", "Open the Games menu and choose “Activate a Product on Steam”.", "Enter your key and follow the prompts.", "Find the title in your Library and install it."] },
  { match: /epic/i, launcher: "Epic Games Launcher", steps: ["Install the Epic Games Launcher and sign in.", "Select your profile icon and choose “Redeem Code”.", "Enter your key and confirm.", "Install the title from your Library."] },
  { match: /gog/i, launcher: "GOG Galaxy (optional)", steps: ["Go to gog.com/redeem.", "Enter your key and sign in.", "Confirm the redemption.", "Download the title from your GOG library."] },
  { match: /ubisoft|uplay/i, launcher: "Ubisoft Connect", steps: ["Install Ubisoft Connect and sign in.", "Open the menu and choose “Activate a key”.", "Enter your key and select Activate.", "Install the title from your games list."] },
  { match: /^ea\b|ea app|origin/i, launcher: "EA app", steps: ["Install the EA app and sign in.", "Open the menu and choose “Redeem code”.", "Enter your key and confirm.", "Install the title from your library."] },
  { match: /battle\.?net|blizzard/i, launcher: "Battle.net", steps: ["Install Battle.net and sign in.", "Open the account menu and choose “Redeem a code”.", "Enter your key and confirm.", "Install the title from the launcher."] },
  { match: /xbox|microsoft/i, launcher: "Xbox or Microsoft Store", steps: ["Go to redeem.microsoft.com and sign in.", "Enter your 25-character code.", "Confirm the redemption.", "Install the title from your library."] },
  { match: /playstation|psn|ps[45]/i, launcher: "PlayStation Store", steps: ["Open PlayStation Store and sign in.", "Choose “Redeem codes”.", "Enter your code and confirm.", "Download the title from your library."] },
  { match: /nintendo|switch/i, launcher: "Nintendo eShop", steps: ["Open Nintendo eShop on your console.", "Choose your account, then “Enter code”.", "Enter your download code and confirm.", "Start the download."] },
];

export const getGuide = (platform) => (platform ? GUIDES.find((g) => g.match.test(platform)) ?? null : null);
