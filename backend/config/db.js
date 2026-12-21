import dns from "node:dns";
import mongoose from "mongoose";

const connectDB = async () => {
    if (!process.env.MONGODB_URI) {
        throw new Error("MONGODB_URI is not set in backend/.env");
    }

    const dnsServers = dns.getServers();
    if (dnsServers.length === 0 || dnsServers.every((s) => s === "127.0.0.1" || s === "::1")) {
        dns.setServers(["8.8.8.8", "1.1.1.1"]);
    }

    await mongoose.connect(process.env.MONGODB_URI);
    console.log("DB connected");
};

export default connectDB;
