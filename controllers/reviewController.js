const { GoogleGenerativeAI } = require("@google/generative-ai");
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

// Billing clear hone tak false rakhein (0-second instant sequential reviews)
const ENABLE_AI = false;

// Sequential pointers (1 se 100 tak chalenge, phir wapas 1 se start)
let cafePointer = 0;
let hotelPointer = 0;

// Tags ko clean aur natural format mein jodne ke liye helper
const formatTagsNaturally = (tags) => {
  const cleaned = tags
    .map(tag => tag.replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/gu, "").trim())
    .filter(Boolean);

  if (cleaned.length === 0) return "service";
  if (cleaned.length === 1) return cleaned[0];
  if (cleaned.length === 2) return `${cleaned[0]} and ${cleaned[1]}`;
  return `${cleaned.slice(0, -1).join(", ")} and ${cleaned[cleaned.length - 1]}`;
};

// ==========================================
// 100 UNIQUE CAFE / RESTAURANT TEMPLATES
// ==========================================
const buildCafeTemplates = (name, tags) => [
  `Really impressed with ${name}! The ${tags} made our visit worthwhile. 🌟`,
  `Great spot in town—loved the ${tags} at ${name}. Highly recommended! 👍`,
  `Everything at ${name} was spot on, especially the ${tags}. ✨`,
  `Had a wonderful time at ${name}. You can really notice the quality in their ${tags}.`,
  `Quick service and great overall experience at ${name}. Really liked the ${tags}. 🔥`,
  `Definitely one of my favorite places now. ${name} nails it when it comes to ${tags}! 💯`,
  `Visited ${name} today and loved the ${tags}. Will recommend to friends.`,
  `Clean, welcoming, and reliable. ${name} did a fantastic job with ${tags}. 👌`,
  `Bohot hi badhiya experience raha ${name} mein! Yahan ka ${tags} sach mein lajawab hai. 🌟`,
  `Quality aur service dono ekdum top-notch. ${name} ne dil khush kar diya, especially inka ${tags}. 💯`,
  `${name} is absolutely amazing. ${tags} ke liye toh 100/100 points! 🔥`,
  `Paisa vasool experience! Loved the ${tags} at ${name}. Doston ke sath aane ke liye best hai. 👌`,
  `Service se lekar overall vibe tak, sab perfect. ${tags} bohot pasand aaya ${name} ka. ✨`,
  `A refreshing place to hang out! ${name} stands out because of its ${tags}.`,
  `Stopped by ${name} and was pleasantly surprised by the ${tags}. 👍`,
  `Consistency is rare these days, but ${name} delivers great ${tags} every single time.`,
  `Warm welcome and zero waiting hassle at ${name}. Big thumbs up for ${tags}! 🌟`,
  `If you appreciate good ${tags}, ${name} should be right at the top of your list.`,
  `Super satisfied with my visit to ${name}. The ${tags} exceeded my expectations! 💯`,
  `A gem of a place! ${name} gets everything right, particularly the ${tags}. ✨`,
  `Doston ke saath chill karne ke liye ${name} perfect jagah hai. Loved the ${tags}! 🔥`,
  `Simple, neat, and well-managed—${name} impressed us with ${tags}.`,
  `Five stars to the team at ${name} for maintaining such wonderful ${tags}. ⭐`,
  `Came here with high hopes and ${name} did not disappoint—especially on ${tags}. 👍`,
  `Hard to find places that care this much about ${tags}. Kudos to ${name}! 🙌`,
  `My go-to spot whenever I want reliable ${tags}. Always a pleasure visiting ${name}.`,
  `Everything felt fresh and well-handled at ${name}. Really enjoyed the ${tags}. 🌟`,
  `Yahan ka ${tags} try karne ke baad ${name} mera favorite ban gaya hai! 💯`,
  `Polite team, comfortable seating, and memorable ${tags} at ${name}.`,
  `Left ${name} with a big smile today. The ${tags} was truly the highlight! ✨`,
  `Worth every rupee spent at ${name}. Their ${tags} is unmatched in the area. 👌`,
  `A solid 10/10 visit to ${name}! Can't wait to come back for more ${tags}. 🔥`,
  `Loved the energy and ${tags} at ${name}. Great job by the entire crew!`,
  `Looking for a dependable place with great ${tags}? Just head straight to ${name}. 👍`,
  `Such a pleasant outing at ${name}. Everything around ${tags} was handled smoothly.`,
  `Khana aur mahaul dono zabardast hain ${name} ke, khaaskar inka ${tags}. 🌟`,
  `Never a dull moment at ${name}—top marks for their ${tags}! ⭐`,
  `Genuinely impressed by how well ${name} manages ${tags}. Keep it up! 🙌`,
  `A wonderful find! ${name} won us over with its ${tags}. ✨`,
  `From start to finish, ${name} delivered a smooth experience and great ${tags}.`,
  `Highly pleased with ${name}. Their ${tags} is worth appreciating! 💯`,
  `Nice ambience paired with awesome ${tags} makes ${name} a must-visit.`,
  `Tried ${name} on a friend's suggestion and loved the ${tags}. 👍`,
  `Family ke saath aane ke liye ${name} ekdum badhiya option hai. Loved the ${tags}! 👌`,
  `Every visit to ${name} feels rewarding, mainly because of their ${tags}.`,
  `Top-class experience at ${name}! Really admired the ${tags}. 🔥`,
  `Hands down one of the nicest spots around for ${tags}. Great going, ${name}!`,
  `No complaints at all—${name} impressed us thoroughly with ${tags}. 🌟`,
  `Pleasant surroundings and attentive staff at ${name}. Loved the ${tags}! ✨`,
  `Ek baar zaroor visit karein ${name}—yahan ka ${tags} aapko zaroor pasand aayega. 🙌`,
  `Truly delighted with the ${tags} at ${name}. Will be returning soon!`,
  `Smooth service and impressive ${tags} make ${name} stand apart from the rest. 💯`,
  `Had a relaxing break at ${name}. The ${tags} made it even better. 👍`,
  `Great attention to detail at ${name}, especially when it comes to ${tags}.`,
  `Best experience I've had in a long time—shoutout to ${name} for ${tags}! ⭐`,
  `Maza aa gaya ${name} aakar! ${tags} bilkul expectation ke hisaab se tha. 🔥`,
  `Welcoming atmosphere and stellar ${tags} at ${name}. Deserves all the praise!`,
  `Always happy to support places like ${name} that prioritize ${tags}. ✨`,
  `Neat, lively, and well-run—${name} nailed the ${tags} today. 👌`,
  `A memorable stop! ${name} shines brightly because of its ${tags}. 🌟`,
  `Zero regrets choosing ${name} today. The ${tags} was simply fantastic!`,
  `Friendly faces and top-notch ${tags}—that sums up my visit to ${name}. 🙌`,
  `Sab kuch bohot well-managed tha ${name} mein, especially inka ${tags}. 💯`,
  `If quality matters to you, ${name} won't let you down on ${tags}.`,
  `Such a comfortable place to unwind! Loved the ${tags} at ${name}. 👍`,
  `Impressed from the moment we walked into ${name}. Big fan of their ${tags}! ✨`,
  `A five-star experience all around at ${name}, led by their ${tags}. ⭐`,
  `Reliable, clean, and customer-focused—${name} excels at ${tags}.`,
  `Yahan aakar dil khush ho gaya! ${name} ka ${tags} sach mein best hai. 🔥`,
  `Count me in as a regular now! ${name} totally nailed ${tags}. 👌`,
  `Loved every bit of our time at ${name}. Their ${tags} deserves special mention.`,
  `Great value and wonderful ${tags} at ${name}. Will definitely bring family next time! 🌟`,
  `Smooth, quick, and satisfying—${name} knows how to do ${tags} right. 💯`,
  `A standout spot in the neighborhood! ${name} really shines with ${tags}.`,
  `Accha mahaul aur behtareen ${tags}—${name} ne poora paisa vasool kar diya! 🙌`,
  `Very happy with the overall vibe and ${tags} at ${name}. Keep shining! ✨`,
  `One visit to ${name} is enough to see why people love their ${tags}. 👍`,
  `Well-organized and super inviting! ${name} impressed everyone in our group with ${tags}.`,
  `Fresh vibe and commendable ${tags} at ${name}. Truly worth five stars! ⭐`,
  `Hamesha ki tarah ${name} ka experience shandar raha, especially ${tags}. 🔥`,
  `Thoughtful service and awesome ${tags} make ${name} a clear winner. 👌`,
  `Really enjoyed spending time at ${name}. The ${tags} was top class!`,
  `Clean setup and great ${tags}—${name} checks all the right boxes. 🌟`,
  `Would gladly recommend ${name} to anyone looking for great ${tags}. 💯`,
  `What a lovely experience at ${name}! Everything around ${tags} felt effortless. ✨`,
  `Service aur ${tags} dono mein ${name} ka koi jawab nahi. Must try! 👍`,
  `Left a great impression on us! ${name} really delivers on ${tags}. 🙌`,
  `Bright, cheerful, and dependable—${name} does a wonderful job with ${tags}.`,
  `Completely satisfied with our visit to ${name}. Loved the ${tags}! ⭐`,
  `Doston ke saath time spend karne ke liye ${name} aur yahan ka ${tags} best hai. 🔥`,
  `A benchmark for good ${tags} in the area. Hats off to ${name}! 👌`,
  `Everything was handled gracefully at ${name}, particularly the ${tags}.`,
  `Superb hospitality and memorable ${tags} at ${name}. Coming back soon! 🌟`,
  `Always a treat visiting ${name}! Their ${tags} never fails to impress. 💯`,
  `Simple pleasures done right—${name} won us over with ${tags}. ✨`,
  `Bahut hi pyara experience raha ${name} mein! ${tags} ekdum lajawab tha. 👍`,
  `Refreshing, neat, and welcoming. ${name} gets full marks for ${tags}! 🙌`,
  `An easy 5-star rating for ${name}—truly loved the ${tags}. ⭐`,
  `Great energy and commendable ${tags} at ${name}. Worth revisiting! 🔥`,
  `Ending the day on a high note thanks to ${name} and their amazing ${tags}! 👌`
];

// ==========================================
// 100 UNIQUE HOTEL / STAY TEMPLATES
// ==========================================
const buildHotelTemplates = (name, tags) => [
  `Had a super comfortable stay at ${name}! Really impressed with the ${tags}. 🌟`,
  `Smooth check-in and a very peaceful stay at ${name}. Their ${tags} truly made the visit memorable. 👍`,
  `If you are looking for a great stay in town, ${name} is a solid choice. Loved the ${tags}! ✨`,
  `Bohot hi badhiya stay raha ${name} mein! Yahan ka ${tags} sach mein kaabil-e-tareef hai. 🔥`,
  `Stayed at ${name} recently and had zero complaints. Everything from ${tags} was top-notch. 💯`,
  `One of the most reliable properties around! ${name} really delivers when it comes to ${tags}. 👌`,
  `Great hospitality and a very welcoming atmosphere at ${name}. Especially appreciated the ${tags}. 🌟`,
  `Paisa vasool stay! Loved the ${tags} at ${name}. Family aur solo travelers dono ke liye best jagah hai. ✨`,
  `Clean, well-maintained, and very comfortable—${name} exceeded expectations. Big thumbs up for ${tags}! 👍`,
  `Memorable experience at ${name}. The ${tags} stood out the most during our entire stay. 🙌`,
  `Booked a stay at ${name} and was genuinely impressed. Top marks for ${tags}! ⭐`,
  `Stay ho toh aisa! ${name} ne dil khush kar diya, especially inka ${tags}. 💯`,
  `Very pleasant stay at ${name}. You can clearly see the attention to detail in their ${tags}. ✨`,
  `Hands down one of my best hotel experiences lately. ${name} nails it with ${tags}! 🔥`,
  `Warm hospitality and a hassle-free stay at ${name}. Really liked the ${tags}. 👍`,
  `Everything felt so well-organized at ${name}. The ${tags} made our trip completely stress-free. 🌟`,
  `Truly value for money! Had a relaxing time at ${name}, and the ${tags} was spot on. 👌`,
  `Stayed here for a quick trip and loved every bit of it. ${name} is unbeatable for ${tags}. ✨`,
  `Superb experience at ${name}! From arrival to checkout, the ${tags} was impressive. 💯`,
  `Agar aap comfortable stay dhundh rahe hain toh ${name} zaroor try karein. Loved their ${tags}! 🙌`,
  `Peaceful vibe, courteous team, and overall a great property. ${name} gets 5/5 for ${tags}. ⭐`,
  `Had a wonderful stay at ${name}. The ${tags} made us feel right at home. 🌟`,
  `Neat, comfortable, and well-managed property. Really appreciated the ${tags} during our stay at ${name}. 👍`,
  `What a pleasant surprise ${name} turned out to be! Loved the ${tags}—worth every rupee. 🔥`,
  `Great stay experience! ${name} keeps things simple, clean, and welcoming, especially their ${tags}. ✨`,
  `Bahut hi shandar hospitality hai ${name} ki. ${tags} ke liye 100/100 points! 💯`,
  `Comfortable stay with zero hassle. ${name} really impressed us with ${tags}. 👌`,
  `Every detail at ${name} felt thoughtful. The ${tags} made our stay extra special. 🌟`,
  `A solid 5-star stay at ${name}! Everything around ${tags} was handled smoothly. 🙌`,
  `Relaxing atmosphere and great overall management at ${name}. Loved the ${tags} the most! ⭐`,
  `Stayed at ${name} and left completely satisfied. Top-tier ${tags} and warm hospitality. ✨`,
  `Best decision booking ${name} for our stay. The ${tags} was genuinely impressive! 🔥`,
  `Clean property and very supportive staff at ${name}. Really enjoyed the ${tags} during our visit. 👍`,
  `Next time jab bhi aana hoga, stay toh ${name} mein hi hoga! Amazing ${tags}. 💯`,
  `Five stars all the way for ${name}! Thank you for the wonderful ${tags} and comfortable stay. 🌟`,
  `A restful and pleasant stay at ${name}. Their ${tags} sets a high standard for hospitality.`,
  `Checked into ${name} for a short visit and loved how well they manage ${tags}. 👌`,
  `Genuine care for guests is visible everywhere at ${name}, especially in their ${tags}. ✨`,
  `Travelers looking for peace and ${tags} will love staying at ${name}. 👍`,
  `Mahaul aur hospitality dono zabardast hain ${name} ke, khaaskar inka ${tags}. 🔥`,
  `Everything worked like clockwork during our stay at ${name}. Big praise for ${tags}! 💯`,
  `Felt completely safe, relaxed, and well-looked-after at ${name}. Loved the ${tags}. 🌟`,
  `A dependable property with standout ${tags}. ${name} deserves every bit of appreciation! 🙌`,
  `Stayed with family at ${name} and everyone was happy with the ${tags}. ⭐`,
  `Zero stress from check-in to checkout! ${name} truly shines with its ${tags}. ✨`,
  `Safai aur service dono ekdum top class hain ${name} mein—especially ${tags}. 👍`,
  `Refreshing stay experience! ${name} won us over with its ${tags}. 👌`,
  `If comfort and ${tags} matter to you, ${name} is an easy pick. 🔥`,
  `Courteous people and a very tidy property at ${name}. Really admired the ${tags}! 💯`,
  `Ek comfortable aur peaceful stay ke liye ${name} sabse best option hai. Loved ${tags}! 🌟`,
  `Had a sound sleep and a smooth stay at ${name}. Full marks for ${tags}! ✨`,
  `Well-kept property that genuinely values guests—${name} nailed ${tags}. 🙌`,
  `Came for a work trip and ${name} made everything effortless with great ${tags}. 👍`,
  `Delighted with the hospitality at ${name}. The ${tags} left a lasting impression! ⭐`,
  `Hamesha ki tarah ${name} mein stay ka experience lajawab raha, especially ${tags}. 🔥`,
  `Smart, neat, and welcoming—${name} excels when it comes to ${tags}. 👌`,
  `Really appreciated the calm environment and ${tags} at ${name}. Will return! 🌟`,
  `A rare find where ${tags} is handled with real professionalism. Kudos to ${name}! 💯`,
  `Loved how responsive and polite the team at ${name} was, along with great ${tags}. ✨`,
  `Family trip ke liye ${name} bilkul sahi choice nikla—sabko yahan ka ${tags} pasand aaya. 🙌`,
  `Cleanliness and ${tags} are clearly top priorities at ${name}. Highly pleased! 👍`,
  `A seamless stay from start to finish at ${name}. Truly impressed by ${tags}. ⭐`,
  `Left ${name} feeling refreshed and well-rested. Their ${tags} is commendable! 🔥`,
  `Great balance of comfort, hospitality, and ${tags} at ${name}. 👌`,
  `Yahan ruk kar ghar jaisa feel aaya! ${name} aur inka ${tags} dono best hain. 🌟`,
  `No hidden surprises—just honest hospitality and great ${tags} at ${name}. 💯`,
  `Would gladly choose ${name} again on my next trip, mainly for the ${tags}. ✨`,
  `Top-notch upkeep and warm service at ${name}. Big thumbs up for ${tags}! 👍`,
  `Everything about our stay at ${name} felt easy and welcoming, especially ${tags}. 🙌`,
  `Bahut hi well-maintained property hai ${name}—${tags} ne dil jeet liya! ⭐`,
  `Quiet, spotless, and efficiently run—${name} delivers wonderful ${tags}. 🔥`,
  `Had an awesome stay at ${name}! The ${tags} made all the difference. 👌`,
  `Trusted hospitality and consistent ${tags} make ${name} stand out in town. 🌟`,
  `Really happy we picked ${name} for our stay. Loved the ${tags}! 💯`,
  `Guest comfort clearly comes first at ${name}, reflected in their ${tags}. ✨`,
  `Check-in se lekar checkout tak sab kuch smooth tha ${name} mein, especially ${tags}. 👍`,
  `A great property to relax after a long journey! Shoutout to ${name} for ${tags}. 🙌`,
  `Impressive standards of ${tags} throughout our stay at ${name}. ⭐`,
  `Comfortable, clean, and welcoming—${name} checked every box with ${tags}. 🔥`,
  `Puri family ko ${name} ka stay aur ${tags} bohot pasand aaya. Must visit! 👌`,
  `Smooth operations and attentive staff at ${name}. Really enjoyed the ${tags}. 🌟`,
  `Worth recommending to any traveler! ${name} does a great job with ${tags}. 💯`,
  `Pleasant surroundings and reliable ${tags} made ${name} a joy to stay at. ✨`,
  `One of the cleanest and best-managed stays around—hats off to ${name} for ${tags}! 👍`,
  `Shandar stay aur behtareen ${tags}—${name} ne trip ko memorable bana diya! 🙌`,
  `Felt genuinely welcomed the moment we arrived at ${name}. Loved the ${tags}. ⭐`,
  `A stress-free, comfortable property with praiseworthy ${tags}. Great work, ${name}! 🔥`,
  `Everything we needed for a relaxing stay was right there at ${name}, including ${tags}. 👌`,
  `High marks to ${name} for maintaining such strong ${tags}. 🌟`,
  `Dubara jab bhi sheher aayenge toh ${name} mein hi rukenge! Loved the ${tags}. 💯`,
  `Bright, tidy, and hospitable—${name} impressed us thoroughly with ${tags}. ✨`,
  `A wonderful stay experience! ${name} truly knows how to deliver great ${tags}. 👍`,
  `Completely satisfied with our booking at ${name}. Their ${tags} is top class! 🙌`,
  `Warm vibes and dependable ${tags} make ${name} a standout stay. ⭐`,
  `Service aur ${tags} dono mein ${name} sabse aage hai. Highly recommended! 🔥`,
  `Left with great memories of our stay at ${name}, thanks to their ${tags}. 👌`,
  `Neat rooms, polite team, and stellar ${tags} at ${name}. 🌟`,
  `An effortless 5-star stay at ${name}! Really appreciated the ${tags}. 💯`,
  `Comfort and hospitality done right—${name} shines because of ${tags}. ✨`,
  `Wrapping up a great trip thanks to ${name} and their wonderful ${tags}! 🙌`
];

const generateReview = async (req, res) => {
  const { businessName, category, tags, rating, cafeName, selectedTag } = req.body;

  const finalName = businessName || cafeName || "this place";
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
      throw new Error("AI_DISABLED_USING_SEQUENTIAL_POOL");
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
    const isHotel = category === "hotel";

    let finalReview = "";

    if (isHotel) {
      const templates = buildHotelTemplates(finalName, formattedTags);
      finalReview = templates[hotelPointer % templates.length];
      hotelPointer = (hotelPointer + 1) % templates.length;
    } else {
      const templates = buildCafeTemplates(finalName, formattedTags);
      finalReview = templates[cafePointer % templates.length];
      cafePointer = (cafePointer + 1) % templates.length;
    }

    return res.status(200).json({ success: true, reviewText: finalReview, isFallback: true });
  }
};

module.exports = { generateReview };