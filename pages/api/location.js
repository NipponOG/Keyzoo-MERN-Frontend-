
export default function handler(req, res) {
    if (req.method !== "GET") {
        return res.status(405).json({
            success: false,
            message: "Method not allowed",
        });
    }

    const country = req.headers["x-vercel-ip-country"];

    res.setHeader("Cache-Control", "private, no-store");

    return res.status(200).json({
        success: true,
        country:
            typeof country === "string" &&
                /^[A-Z]{2}$/.test(country)
                ? country
                : null,
    });
}
