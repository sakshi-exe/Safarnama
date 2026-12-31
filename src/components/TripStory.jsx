export default function TripStory({ destination }) {
  const stories = {
    Goa: "Sunsets, laterite lanes, and warm Arabian Sea breezes. Goa slows time down until every beach café and palm-lined road feels like a postcard.",
    Paris: "Paris unfolds in morning espresso at corner zinc bars, quiet bookshops along the Seine, and limestone facades glowing in late-afternoon sun.",
    Bali: "Bali balances volcanic ridges and sacred water temples with emerald rice terraces and unhurried coastal evenings.",
    Dubai: "Dubai pairs architectural ambition with wind-tower alleys by the creek, cardamom coffee, and amber desert horizons.",
    Manali: "Manali greets you with deodar cedar forests, glacial river mist, and sunlit alpine passes high above the Kullu Valley.",
    Kyoto: "Kyoto lingers in mossy zen gardens, vermilion mountain shrines at dawn, and lantern-lit wooden teahouses.",
    Jaipur: "Jaipur radiates sandstone warmth—from hilltop Rajput fortresses at sunrise to bustling spice and textile bazaars.",
  };

  const story =
    stories[destination] ||
    `${destination || "This journey"} invites you to step off the rushed path—savoring local kitchens, quiet morning light, and landscapes worth remembering.`;

  return (
    <blockquote className="bg-ivory-warm border-l-4 border-sunset rounded-r-2xl p-6 text-charcoal/90">
      <p className="font-serif italic text-lg leading-relaxed">“{story}”</p>
    </blockquote>
  );
}
