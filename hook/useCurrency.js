// import { useEffect, useState } from 'react';

// const currencyMap = {
//   US: { symbol: '$', code: 'USD' },
//   IN: { symbol: '₹', code: 'INR' },
//   EU: { symbol: '€', code: 'EUR' },
//   GB: { symbol: '£', code: 'GBP' },
//   JP: { symbol: '¥', code: 'JPY' },
//   // add more if needed
// };

// export default function useCurrency() {
//   const [currency, setCurrency] = useState({ symbol: '$', code: 'USD' });

//   useEffect(() => {
//     async function fetchLocation() {
//       try {
//         const res = await fetch('https://ipapi.co/json/');
//         const data = await res.json();
//         const country = data.country;

//         if (currencyMap[country]) {
//           setCurrency(currencyMap[country]);
//         }
//       } catch (err) {
//         console.error('Geo API error:', err);
//       }
//     }

//     fetchLocation();
//   }, []);

//   return currency;
// }





// import { useEffect, useState } from 'react';

// const currencyMap = {
//   US: { symbol: '$', code: 'USD' },
//   IN: { symbol: '₹', code: 'INR' },
//   EU: { symbol: '€', code: 'EUR' },
//   GB: { symbol: '£', code: 'GBP' },
//   JP: { symbol: '¥', code: 'JPY' },
//   // add more if needed
// };

// export default function useCurrency() {
//   const [currency, setCurrency] = useState({ symbol: '$', code: 'USD' });

//   useEffect(() => {
//     async function fetchLocation() {
//       try {
//         const res = await fetch('https://get.geojs.io/v1/ip/geo.json');
//         const data = await res.json();
//         const country = data.country_code; // GeoJS returns `country_code`

//         if (currencyMap[country]) {
//           setCurrency(currencyMap[country]);
//         }
//       } catch (err) {
//         console.error('GeoJS API error:', err);
//       }
//     }

//     fetchLocation();
//   }, []);

//   return currency;
// }


















// import { useEffect, useState } from 'react';

// const currencyMap = {
//   US: { symbol: '$', code: 'USD' },
//   IN: { symbol: '₹', code: 'INR' },
//   EU: { symbol: '€', code: 'EUR' },
//   GB: { symbol: '£', code: 'GBP' },
//   JP: { symbol: '¥', code: 'JPY' },
//   // add more...
// };

// export default function useCurrency(basePriceUSD) {
//   const [price, setPrice] = useState(basePriceUSD);
//   const [currency, setCurrency] = useState({ symbol: '$', code: 'USD' });

//   useEffect(() => {
//     async function fetchLocationAndRate() {
//       try {
//         // Step 1: Get user location
//         const res = await fetch('https://get.geojs.io/v1/ip/geo.json');
//         const data = await res.json();
//         const country = data.country_code;

//         if (currencyMap[country]) {
//           const userCurrency = currencyMap[country];
//           setCurrency(userCurrency);

//           // Step 2: Convert USD → Local Currency
//           const rateRes = await fetch(
//             `https://api.exchangerate.host/convert?from=USD&to=${userCurrency.code}&amount=${basePriceUSD}`
//           );
//           const rateData = await rateRes.json();

//           if (rateData.result) {
//             setPrice(rateData.result.toFixed(2));
//           }
//         }
//       } catch (err) {
//         console.error('GeoJS or Exchange API error:', err);
//       }
//     }

//     fetchLocationAndRate();
//   }, [basePriceUSD]);

//   return { price, currency };
// }








import { useEffect, useState } from "react";

const DEFAULT_CURRENCY = {
  symbol: "₹",
  code: "INR",
};

const CACHE_KEY = "keyzoo_currency_location";
const CACHE_DURATION = 12 * 60 * 60 * 1000; // 12 hours

const currencyMap = {
  // North America
  US: { symbol: "$", code: "USD" },
  CA: { symbol: "C$", code: "CAD" },
  MX: { symbol: "$", code: "MXN" },

  // India and Asia
  IN: { symbol: "₹", code: "INR" },
  JP: { symbol: "¥", code: "JPY" },
  CN: { symbol: "¥", code: "CNY" },
  KR: { symbol: "₩", code: "KRW" },
  SG: { symbol: "S$", code: "SGD" },
  HK: { symbol: "HK$", code: "HKD" },
  MY: { symbol: "RM", code: "MYR" },
  TH: { symbol: "฿", code: "THB" },
  ID: { symbol: "Rp", code: "IDR" },
  PH: { symbol: "₱", code: "PHP" },
  PK: { symbol: "Rs", code: "PKR" },
  BD: { symbol: "৳", code: "BDT" },
  LK: { symbol: "Rs", code: "LKR" },
  NP: { symbol: "Rs", code: "NPR" },

  // Europe
  GB: { symbol: "£", code: "GBP" },
  DE: { symbol: "€", code: "EUR" },
  FR: { symbol: "€", code: "EUR" },
  IT: { symbol: "€", code: "EUR" },
  ES: { symbol: "€", code: "EUR" },
  PT: { symbol: "€", code: "EUR" },
  NL: { symbol: "€", code: "EUR" },
  BE: { symbol: "€", code: "EUR" },
  AT: { symbol: "€", code: "EUR" },
  IE: { symbol: "€", code: "EUR" },
  FI: { symbol: "€", code: "EUR" },
  GR: { symbol: "€", code: "EUR" },

  CH: { symbol: "CHF", code: "CHF" },
  SE: { symbol: "kr", code: "SEK" },
  NO: { symbol: "kr", code: "NOK" },
  DK: { symbol: "kr", code: "DKK" },
  PL: { symbol: "zł", code: "PLN" },
  CZ: { symbol: "Kč", code: "CZK" },
  TR: { symbol: "₺", code: "TRY" },

  // Middle East
  AE: { symbol: "د.إ", code: "AED" },
  SA: { symbol: "﷼", code: "SAR" },
  QA: { symbol: "ر.ق", code: "QAR" },
  KW: { symbol: "د.ك", code: "KWD" },
  BH: { symbol: "د.ب", code: "BHD" },
  OM: { symbol: "ر.ع.", code: "OMR" },
  IL: { symbol: "₪", code: "ILS" },

  // Oceania
  AU: { symbol: "A$", code: "AUD" },
  NZ: { symbol: "NZ$", code: "NZD" },

  // South America
  BR: { symbol: "R$", code: "BRL" },
  AR: { symbol: "$", code: "ARS" },
  CL: { symbol: "$", code: "CLP" },
  CO: { symbol: "$", code: "COP" },

  // Africa
  ZA: { symbol: "R", code: "ZAR" },
  EG: { symbol: "E£", code: "EGP" },
  NG: { symbol: "₦", code: "NGN" },
  KE: { symbol: "KSh", code: "KES" },
};

let locationRequest = null;

async function fetchCountry() {
  if (!locationRequest) {
    locationRequest = (async () => {
      try {
        const response = await fetch("/api/location", {
          method: "GET",
          headers: {
            Accept: "application/json",
          },
          signal: AbortSignal.timeout(4000),
        });

        if (!response.ok) {
          throw new Error(
            `Location request failed: ${response.status}`
          );
        }

        const data = await response.json();

        if (
          !data.success ||
          typeof data.country !== "string" ||
          !/^[A-Z]{2}$/.test(data.country)
        ) {
          throw new Error("Invalid country response");
        }

        return data.country;
      } finally {
        locationRequest = null;
      }
    })();
  }

  return locationRequest;
}

export default function useCurrency() {
  const [currency, setCurrency] = useState(DEFAULT_CURRENCY);

  useEffect(() => {
    let active = true;

    async function detectCurrency() {
      try {
        // Check cached country first.
        const cached = sessionStorage.getItem(CACHE_KEY);

        if (cached) {
          try {
            const parsed = JSON.parse(cached);

            const isValid =
              parsed.country &&
              typeof parsed.timestamp === "number" &&
              Date.now() - parsed.timestamp < CACHE_DURATION;

            if (isValid) {
              const cachedCurrency =
                currencyMap[parsed.country];

              if (active && cachedCurrency) {
                setCurrency(cachedCurrency);
                return;
              }
            }
          } catch {
            sessionStorage.removeItem(CACHE_KEY);
          }
        }

        // Fetch visitor's country.
        const country = await fetchCountry();

        if (!active) return;

        const detectedCurrency =
          currencyMap[country] || DEFAULT_CURRENCY;

        setCurrency(detectedCurrency);

        sessionStorage.setItem(
          CACHE_KEY,
          JSON.stringify({
            country,
            timestamp: Date.now(),
          })
        );
      } catch (error) {
        if (active) {
          setCurrency(DEFAULT_CURRENCY);
        }

        if (process.env.NODE_ENV === "development") {
          console.warn(
            "Currency detection failed:",
            error.message
          );
        }
      }
    }

    detectCurrency();

    return () => {
      active = false;
    };
  }, []);

  return currency;
}
