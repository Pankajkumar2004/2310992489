const axios = require("axios");

const LOG_API_URL = "http://20.207.122.201/evaluation-service/logs";
const CLIENT_ID = "e301bfc2-a153-4b4c-b91c-135103c0b100";
const CLIENT_SECRET = "nVtJxKaQYmadbCjt";

async function Log(stack, level, pkg, message) {
    try {
        // Validate and normalize stack value
        const validStack = ["backend", "frontend"].includes(stack.toLowerCase()) ? stack.toLowerCase() : "backend";
        
        // Validate and normalize level value
        const validLevels = ["debug", "info", "warn", "error", "fatal"];
        const validLevel = validLevels.includes(level.toLowerCase()) ? level.toLowerCase() : "info";
        
        // Validate and normalize package value (only for backend)
        let validPackage = pkg;
        if (validStack === "backend") {
            const validPackages = ["cache", "controller", "cron_job", "db", "domain"];
            validPackage = validPackages.includes(pkg.toLowerCase()) ? pkg.toLowerCase() : "controller";
        }
        
        // Create Basic Auth header
        const authHeader = 'Basic ' + Buffer.from(CLIENT_ID + ':' + CLIENT_SECRET).toString('base64');
        
        await axios.post(LOG_API_URL, {
            stack: validStack,
            level: validLevel,
            package: validPackage,
            message: message
        }, {
            headers: {
                'Authorization': authHeader,
                'Content-Type': 'application/json'
            }
        });
    } catch (err) {
        console.error("Logging failed", err.message);
    }
}

module.exports = Log;
