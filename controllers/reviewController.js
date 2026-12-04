const { GoogleGenerativeAI } = require("@google/generative-ai");
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

// Billing clear hone tak false rakhein taaki demo mein 0-second instant review aaye
const ENABLE_AI = false;

// Tags ko natural tarike se format karne ke liye helper (e.g., "Clean Rooms, Polite Staff & Great Location")
const formatTagsNaturally = (tags) => {
  const cleaned = tags
    .map(tag => tag.replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/gu, "").trim())
    .filter(Boolean);

  if (cleaned.length === 0) return "hospitality and stay";
  if (cleaned.length === 1) return cleaned[0];
  if (cleaned.length === 2) return `${cleaned[0]} and ${cleaned[1]}`;
  return `${cleaned.slice(0, -1).join(", ")} and ${cleaned[cleaned.length - 1]}`;
};

const generateReview = async (req, res) => {
  const { businessName, category, tags, rating, cafeName, selectedTag } = req.body;

  const finalName = businessName || cafeName || "this property";
  const finalTags = tags || (selectedTag ? [selectedTag] : []);
  const finalRating = rating || 5;

  let finalCategory = "business";
  if (category === "cafe" || category === "restaurant") finalCategory = "restaurant/food spot";
  if (category === "hotel") finalCategory = "hotel/resort/property";

  if (!finalName || finalTags.length === 0) {
    return res.status(400).json({ success: false, message: "Business name and tags are required." });
  }

  try {
    if (!ENABLE_AI) {
      throw new Error("AI_DISABLED_FOR_DEMO");
    }

    const model = genAI.getGenerativeModel({
      model: "gemini-2.5-flash",
      generationConfig: { temperature: 0.95 }
    });

    const prompt = `Write a highly authentic, real-sounding Google Maps review for a ${finalCategory} named "${finalName}". 
    The user gave a ${finalRating}-star rating and their highlights were: "${finalTags.join(", ")}".

    CRITICAL RULES YOU MUST STRICTLY FOLLOW:
1. NO HALLUCINATION: Do NOT invent specific products, dishes (like burgers, coffee), or hotel amenities (like swimming pools, spa, complimentary breakfast, beach views) UNLESS they are explicitly mentioned in the highlights. 
2. CONTEXT AWARENESS: If the business is a hotel/resort, talk about the "stay", "property", or "rooms". If it is a restaurant, talk about the "meal", "food", or "dining". Do not mix them up.
3. EXTREME VARIETY: Never use standard AI openings like "I recently visited", "I had a great stay", or "This place is...". Start directly with a compliment, a unique phrase, or by mentioning the vibe immediately. Make every generation structurally different.
4. TONE: Casual, conversational, and natural. Use a mix of English and very light Hinglish (if it fits). Sound like a real local customer or traveler, not a robot.
5. FORMAT: 2 to 3 sentences maximum. Keep it punchy. Add 1 or 2 natural emojis. Do not use quotes or asterisks.`;

    const timeoutPromise = new Promise((_, reject) =>
      setTimeout(() => reject(new Error("AI_TIMEOUT")), 10000)
    );

    const aiPromise = model.generateContent(prompt);
    const result = await Promise.race([aiPromise, timeoutPromise]);
    let generatedText = result.response.text().replace(/["*]/g, "").trim();

    return res.status(200).json({ success: true, reviewText: generatedText, isFallback: false });

  } catch (error) {
    if (ENABLE_AI) {
      console.error("AI Error or Timeout:", error.message);
    }

    const formattedTags = formatTagsNaturally(finalTags);
    const isCafe = category === "cafe" || category === "restaurant";

    // 35 Unique Hotel & Hospitality Templates (No unrequested amenities hallucinated)
    const hotelTemplates = [
      `Had a super comfortable stay at ${finalName}! Really impressed with the ${formattedTags}. Will definitely visit again. 🌟`,
      `Smooth check-in and a very peaceful stay at ${finalName}. Their ${formattedTags} truly made the experience memorable. 👍`,
      `If you are looking for a great stay in town, ${finalName} is a solid choice. Loved the ${formattedTags} throughout our visit! ✨`,
      `Bohot hi badhiya stay raha ${finalName} mein! Yahan ka ${formattedTags} sach mein kaabil-e-tareef hai. Highly recommended! 🔥`,
      `Stayed at ${finalName} recently and had zero complaints. Everything from ${formattedTags} was top-notch. 💯`,
      `One of the most reliable properties around! ${finalName} really delivers when it comes to ${formattedTags}. 👌`,
      `Great hospitality and a very welcoming atmosphere at ${finalName}. Especially appreciated the ${formattedTags}. 🌟`,
      `Paisa vasool stay! Loved the ${formattedTags} at ${finalName}. Family aur solo travelers dono ke liye best jagah hai. ✨`,
      `Clean, well-maintained, and very comfortable—${finalName} exceeded expectations. Big thumbs up for ${formattedTags}! 👍`,
      `Memorable experience at ${finalName}. The ${formattedTags} stood out the most during our entire stay. 🙌`,
      `Booked a stay at ${finalName} and was genuinely impressed. Top marks for ${formattedTags}! ⭐`,
      `Stay ho toh aisa! ${finalName} ne dil khush kar diya, especially inka ${formattedTags}. Will surely come back. 💯`,
      `Very pleasant stay at ${finalName}. You can clearly see the attention to detail in their ${formattedTags}. ✨`,
      `Hands down one of my best hotel experiences lately. ${finalName} nails it with ${formattedTags}! 🔥`,
      `Warm hospitality and a hassle-free stay at ${finalName}. Really liked the ${formattedTags}. Highly recommended! 👍`,
      `Everything felt so well-organized at ${finalName}. The ${formattedTags} made our trip completely stress-free. 🌟`,
      `Truly value for money! Had a relaxing time at ${finalName}, and the ${formattedTags} was spot on. 👌`,
      `Stayed here for a quick trip and loved every bit of it. ${finalName} is unbeatable for ${formattedTags}. ✨`,
      `Superb experience at ${finalName}! From arrival to checkout, the ${formattedTags} was impressive. 💯`,
      `Agar aap comfortable stay dhundh rahe hain toh ${finalName} zaroor try karein. Loved their ${formattedTags}! 🙌`,
      `Peaceful vibe, courteous team, and overall a great property. ${finalName} gets 5/5 for ${formattedTags}. ⭐`,
      `Had a wonderful stay at ${finalName}. The ${formattedTags} made us feel right at home. Will visit again soon! 🌟`,
      `Neat, comfortable, and well-managed property. Really appreciated the ${formattedTags} during our stay at ${finalName}. 👍`,
      `What a pleasant surprise ${finalName} turned out to be! Loved the ${formattedTags}—worth every rupee. 🔥`,
      `Great stay experience! ${finalName} keeps things simple, clean, and welcoming, especially their ${formattedTags}. ✨`,
      `Bahut hi shandar hospitality hai ${finalName} ki. ${formattedTags} ke liye 100/100 points! 💯`,
      `Comfortable stay with zero hassle. ${finalName} really impressed us with ${formattedTags}. Definitely recommending to friends! 👌`,
      `Every detail at ${finalName} felt thoughtful. The ${formattedTags} made our stay extra special. 🌟`,
      `A solid 5-star stay at ${finalName}! Everything around ${formattedTags} was handled smoothly. 🙌`,
      `Relaxing atmosphere and great overall management at ${finalName}. Loved the ${formattedTags} the most! ⭐`,
      `Stayed at ${finalName} and left completely satisfied. Top-tier ${formattedTags} and warm hospitality. ✨`,
      `Best decision booking ${finalName} for our stay. The ${formattedTags} was genuinely impressive! 🔥`,
      `Clean property and very supportive staff at ${finalName}. Really enjoyed the ${formattedTags} during our visit. 👍`,
      `Next time jab bhi aana hoga, stay toh ${finalName} mein hi hoga! Amazing ${formattedTags}. 💯`,
      `Five stars all the way for ${finalName}! Thank you for the wonderful ${formattedTags} and comfortable stay. 🌟`
    ];

    const cafeTemplates = [
      `Really impressed with ${finalName}! The ${formattedTags} made our visit worthwhile. Definitely coming back. 🌟`,
      `Great spot in town—loved the ${formattedTags} at ${finalName}. Highly recommended! 👍`,
      `Everything at ${finalName} was spot on, especially the ${formattedTags}. Worth a visit! ✨`,
      `Had a wonderful time at ${finalName}. You can really notice the quality in their ${formattedTags}. 🔥`,
      `Quick service and great overall experience at ${finalName}. Really liked the ${formattedTags}. 💯`
    ];

    const pool = isCafe ? cafeTemplates : hotelTemplates;
    const finalReview = pool[Math.floor(Math.random() * pool.length)];

    return res.status(200).json({ success: true, reviewText: finalReview, isFallback: true });
  }
};

module.exports = { generateReview };