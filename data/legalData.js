// Demo content for a fictional marketplace. Replace with your own, lawyer-reviewed text.
// Section shape: { id, title, body?: string[], list?: string[], note?: string }

export const company = {
  name: "PixelMart",
  email: "support@pixelmart.example",
};

export const policies = {
  "terms-and-conditions": {
    label: "Terms & Conditions",
    summary: "The rules for using our marketplace, buying digital products and keeping your account safe.",
    updated: "December 4, 2026",
    highlights: [
      { title: "Marketplace", text: "Independent vendors sell the products. We run the platform." },
      { title: "18+ only", text: "You must be an adult in your country to place an order." },
      { title: "Licence, not ownership", text: "Keys and codes give you a right to use, on the publisher's terms." },
    ],
    sections: [
      {
        id: "general",
        title: "General provisions",
        body: [
          "These terms explain how PixelMart works and what we expect from everyone who uses it. By creating an account or placing an order, you agree to them.",
          "PixelMart is an online marketplace. Each sale is a contract between you and the vendor named on the listing.",
        ],
      },
      {
        id: "definitions",
        title: "Definitions",
        list: [
          "Platform: the PixelMart website and mobile apps.",
          "User: a person who browses or buys on the Platform.",
          "Vendor: a business that lists and sells digital content.",
          "Digital content: game keys, gift cards, vouchers, top-ups and software licences.",
        ],
      },
      {
        id: "accounts",
        title: "Accounts",
        body: ["You are responsible for your login details and for activity on your account."],
        list: [
          "Give accurate registration information and keep it current.",
          "Keep one account per person.",
          "Do not share, sell or transfer your account.",
          "Tell us quickly if you suspect unauthorised access.",
        ],
      },
      {
        id: "fees",
        title: "Prices, fees and taxes",
        body: [
          "Creating an account is free. The full price, including taxes and any service fee, is shown at checkout before you pay.",
        ],
      },
      {
        id: "acceptable-use",
        title: "Acceptable use",
        body: ["To keep the marketplace safe, you agree not to:"],
        list: [
          "Break the law or infringe anyone's rights.",
          "Scrape, copy or resell platform content without written permission.",
          "Attempt to hack, disrupt or bypass security controls.",
          "Post fake reviews or abuse coupons and promotions.",
          "Use a VPN to misstate your location or avoid regional limits.",
        ],
      },
      {
        id: "vendors",
        title: "Vendor obligations",
        body: [
          "Vendors must sell only lawfully sourced content, describe it accurately, resolve buyer issues in good faith and pay their own taxes.",
        ],
      },
      {
        id: "liability",
        title: "Liability",
        body: [
          "We provide the platform with reasonable care. We are not responsible for events beyond our control or for a vendor's own acts.",
        ],
        note: "Nothing in these terms limits rights that you have under mandatory consumer law.",
      },
      {
        id: "termination",
        title: "Suspension and termination",
        body: [
          "You can close your account at any time. We may restrict or close accounts involved in fraud, abuse or serious breaches, and we will explain why unless the law prevents it.",
        ],
      },
      {
        id: "changes",
        title: "Changes and disputes",
        body: [
          "We may update these terms for legal, security or service reasons. Material changes are announced before they take effect.",
          "Please contact support first so we can try to resolve a dispute informally. Governing law: [add your jurisdiction].",
        ],
      },
    ],
  },

  "privacy-policy": {
    label: "Privacy Policy",
    summary: "What information we collect, why we use it and the choices you have.",
    updated: "December 4, 2026",
    highlights: [
      { title: "Only what we need", text: "We collect data to run orders, support and security." },
      { title: "No selling", text: "We do not sell your personal information." },
      { title: "Your control", text: "Ask to access, correct or delete your data." },
    ],
    sections: [
      {
        id: "collect",
        title: "Information we collect",
        list: [
          "Account details such as name, username and email.",
          "Order history and billing country.",
          "Device, IP address and usage information.",
          "Messages you send to our support team.",
        ],
      },
      {
        id: "use",
        title: "How we use information",
        list: [
          "To process orders and deliver digital content.",
          "To prevent fraud and secure accounts.",
          "To provide support and improve the service.",
          "To send marketing, only where you have allowed it.",
        ],
      },
      {
        id: "payments",
        title: "Payments",
        body: ["Licensed payment providers process your payments. We do not store full card numbers."],
      },
      {
        id: "sharing",
        title: "Sharing",
        body: [
          "We share limited data with vendors to fulfil your order, with service providers who work for us and with authorities when the law requires it.",
        ],
      },
      {
        id: "cookies",
        title: "Cookies",
        body: [
          "Essential cookies keep you signed in and protect checkout. Analytics and advertising cookies are used only with your consent where required.",
        ],
      },
      {
        id: "retention",
        title: "Retention and security",
        body: [
          "We keep data only as long as needed for the purposes above or to meet legal duties, and protect it with access controls and encryption in transit.",
        ],
      },
      {
        id: "rights",
        title: "Your rights",
        body: ["Depending on where you live, you may be able to:"],
        list: [
          "Access or download your data.",
          "Correct or delete it.",
          "Object to or restrict certain processing.",
          "Withdraw consent and complain to a data protection authority.",
        ],
      },
    ],
  },

  "refund-policy": {
    label: "Refund Policy",
    summary: "When you can get a refund or replacement, how to ask and how long it takes.",
    updated: "December 4, 2026",
    highlights: [
      { title: "14-day window", text: "Withdraw within 14 days if the key has not been revealed." },
      { title: "Faulty key?", text: "Invalid or misdescribed items qualify for a replacement or refund." },
      { title: "Original method", text: "Money goes back the way you paid, unless you choose otherwise." },
    ],
    sections: [
      {
        id: "eligibility",
        title: "When you are eligible",
        list: [
          "The key, code or credentials have not been revealed (within 14 days of purchase).",
          "The product is invalid or already used.",
          "The product does not match its description.",
          "A pre-order is cancelled or not delivered on time.",
        ],
      },
      {
        id: "exclusions",
        title: "When refunds may be refused",
        body: ["Subject to your legal rights, we may decline a request when:"],
        list: [
          "A valid, correctly described key has been revealed.",
          "The listing clearly showed a region or device limit that was overlooked.",
          "There is evidence of fraud or abuse.",
        ],
      },
      {
        id: "request",
        title: "How to request a refund",
        list: [
          "Open your order in your account.",
          "Choose Report a problem or Withdraw.",
          "Describe the issue and attach screenshots of any error.",
          "Track replies in the help centre.",
        ],
      },
      {
        id: "timelines",
        title: "Processing times",
        body: [
          "We aim to review requests within 3 business days. Approved refunds usually reach your bank or card within 5 to 10 business days.",
        ],
        note: "Timelines are demo values. Set them to match your payment provider and the law where you sell.",
      },
      {
        id: "chargebacks",
        title: "Chargebacks",
        body: ["Please contact us before opening a chargeback. It is often the fastest way to fix a problem."],
      },
    ],
  },
};
