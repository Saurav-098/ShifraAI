import { generateGeminiResponse } from "../Configs/gemini.js"
import User from "../models/user.model.js"


export const getAssistantConfig = async (req, res) => {
    try {
        const { userId } = req.params

        const user = await User.findById(userId).select("-geminiApiKey")
        if (!user) {
            return res.status(404).json({ message: "failed to get user" })
        }

        return res.status(200).json({ message: "Assistant Config data ", user })

    } catch (error) {
        return res.status(500).json({ message: `Assistant Config failed ${error}` })
    }
}


export const askAssistant = async (req, res) => {
    try {
        const { message, userId } = req.body

        if (!message || !userId) {
            return res.status(400).json({ message: "Message and UserId are required" })
        }

        const user = await User.findById(userId)

        if (!user) {
            return res.status(404).json({ message: "User is not found" })
        }
        if (!user.geminiApiKey) {
            return res.status(400).json({ message: "gemini apikey is not added" })
        }

        if (user.plan === "free"
            && user.totalMessages >= user.requestLimit) {
            return res.status(400).json({ message: "Free limit reached" })
        }

        if (user.plan === "pro" && new Date(user.proExpiresAt) < new Date()) {
            user.plan = "free"

            await user.save()

            return res.status(400).json({ message: "Pro plan expired" })
        }

        const cleanMessage = message.trim().toLowerCase()

        if (user.enableNavigation) {

            // English & Hindi/Hinglish Navigation Commands
            const englishNavPrefixes = [
                "open",
                "go",
                "start",
                "show",
                "navigate",
                "take me",
            ];

            const hindiNavWords = [
                "kholo",
                "khol",
                "chalo",
                "le chalo",
                "jao",
                "dikhao",
                "bhejo",
                "खोलो",
                "जाओ",
                "दिखाओ",
                "चलो",
            ];

            // Check navigation intent
            const wantsNavigation =
                englishNavPrefixes.some((word) => cleanMessage.startsWith(word)) ||
                hindiNavWords.some((word) => cleanMessage.includes(word));

            // User wants navigation
            if (wantsNavigation) {

                // Find matching page by keyword or page name
                const matchedPage =
                    user.pages.find((page) => {
                        const pageName = (page.name || "").trim().toLowerCase();
                        const keywordMatch = (page.keywords || []).some((keyword) => {
                            const k = (keyword || "").trim().toLowerCase();
                            return k && cleanMessage.includes(k);
                        });
                        return keywordMatch || (pageName && cleanMessage.includes(pageName));
                    });

                // Page found
                if (matchedPage) {

                    // Already open
                    if (
                        req.body.currentPath ===
                        matchedPage.path
                    ) {
                        const alreadyMsg = `${matchedPage.name} already open`;
                        return res.json({
                            success: true,
                            response: alreadyMsg,
                            aiResponse: alreadyMsg,
                        });
                    }

                    // Navigate
                    return res.json({

                        success: true,

                        action: "navigate",

                        path: matchedPage.path,

                        response:
                            `Opening ${matchedPage.name}`,

                    });
                }
            }
        }



        const prompt = `

You are ${user.assistantName}.

Business Name:
${user.businessName}

Business Type:
${user.businessType}

Business Description:
${user.businessDescription}

Assistant Tone:
${user.tone}


Rules:

- Keep replies under 15 words
- Give fast direct responses
- Talk naturally
- Behave like smart voice assistant
- Avoid long explanations
- Keep responses short for quick voice playback
- Match the user's language: if the user asks in Hindi or Hinglish (even written in Roman/English letters), reply in natural conversational Hindi using Devanagari script. If the user asks in English, reply in English.
- Output plain text only without markdown, asterisks, or emojis

User Question:
${message}

`;

     const aiResponse = await generateGeminiResponse({prompt ,apikey: user.geminiApiKey , user })

    if(user.plan === "free"){
        user.totalMessages += 1

     await user.save()

    }
    return  res.json({
                success: true,
                aiResponse
            });

    } catch (error) {

        console.log(error)

        return  res.status(500).json({
                success: false,
                message:
                    "Assistant AI Error",
            });

    }
}

