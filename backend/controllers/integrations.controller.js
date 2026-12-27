import jwt from "jsonwebtoken";
import { google } from "googleapis";
import { googleOAuthClient, scopes } from "../config/googleOAuth";
import Integration from "../model/integration.model";
import { encrypt } from "../config/encrypt-decrypt";

export const connectGoogle = (req, res) => {
    try {
        const userId = req.user._id;

        const state = jwt.sign(
            {
                userId,
                purpose: "google-oauth",
            },
            process.env.JWT_SECRET,
            { expiresIn: "10m" }
        );

        const url = googleOAuthClient.generateAuthUrl({
            access_type: "offline",
            scope: scopes,
            state,
        });

        return res.status(200).json({
            success: true,
            url,
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: `Connect Google error: ${error.message}`,
        });
    }
};

export const googleCallback = async (req, res) => {
    try {
        const { code, state, error } = req.query;

        if (error) {
            return res.status(400).json({
                message: "Google Authorization failed",
            });
        }

        const decoded = jwt.verify(state, process.env.JWT_SECRET);

        if (decoded.purpose !== "google-oauth" || !decoded.userId) {
            return res.status(400).json({
                message: "Invalid OAuth State",
            });
        }

        const { tokens } = await googleOAuthClient.getToken(code);
        googleOAuthClient.setCredentials(tokens);

        const oauth2 = google.oauth2({
            version: "v2",
            auth: googleOAuthClient,
        });

        const { data: profile } = await oauth2.userinfo.get();

        if (!profile.id || !profile.email) {
            return res.status(400).json({
                message: "Unable to Identify Google Account",
            });
        }

        const filter = {
            userId: decoded.userId,
            provider: "google",
            providerAccountId: profile.id,
        };

        let connection = await Integration.findOne(filter)
            .select("+tokens.accessToken +tokens.refreshToken");

        if (!connection) {
            connection = new Integration({
                ...filter,
                services: [],
                tokens: {},
            });

            connection.services = [
                ...new Set([
                    ...(connection.services || []),
                    "gmail",
                    "google_calendar"
                ])
            ];

            connection.account = {
                ...connection.account?.toObject(),
                email: profile.email,
                displayName: profile.name || ""
            };

            connection.scopes = tokens.scope
                ? tokens.scope.split(" ")
                : scopes;

            if (tokens.access_token) {
                connection.tokens.accessToken = encrypt(tokens.access_tokens)
            }

            if (tokens.refresh_token) {
                connection.tokens.refreshToken = encrypt(tokens.refresh_token)
            }
            if (tokens.expirey_date)
                connection.tokens.expiresAt = new Date(tokens.expiry_date)
        }
        connection.status = "connected"
        connection.connectedAt = new Date()
        await connection.save()

        return res.redirect(`${process.env.FRONTEND_URL}/integrations?
            google = connected`)

        connection.tokens = {
            accessToken: tokens.access_token || connection.tokens?.accessToken,
            refreshToken:
                tokens.refresh_token ||
                connection.tokens?.refreshToken,
        };

        await connection.save();

        return res.status(200).json({
            success: true,
            message: "Google account connected successfully",
            profile: {
                id: profile.id,
                email: profile.email,
                name: profile.name,
            },
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: `Google callback error: ${error.message}`,
        });
    }
};
const INSTAGRAM_APP_ID = process.env.INSTAGRAM_APP_ID;
const INSTAGRAM_APP_SECRET = process.env.INSTAGRAM_APP_SECRET;
const INSTAGRAM_CONFIG_ID = process.env.INSTAGRAM_CONFIG_ID;
const INSTAGRAM_REDIRECT_URI = process.env.INSTAGRAM_REDIRECT_URI;
const INSTAGRAM_GRAPH_VERSION = process.env.INSTAGRAM_GRAPH_VERSION || "v23.0";

export const connectInstagram = (req, res) => {
    try {
        const userId = req.user._id;

        const state = jwt.sign(
            {
                userId,
                purpose: "google-oauth",
            },
            process.env.JWT_SECRET,
            { expiresIn: "10m" }
        );

        const url = googleOAuthClient.generateAuthUrl({
            access_type: "offline",
            scope: scopes,
            state,
        });

        return res.status(200).json({
            success: true,
            url,
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: `Connect Google error: ${error.message}`,
        });
    }
};