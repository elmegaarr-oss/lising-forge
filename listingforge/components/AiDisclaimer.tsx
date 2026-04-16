import { Sparkles } from 'lucide-react'

export default function AiDisclaimer() {
  return (
    <div className="rounded-xl border border-gray-800 bg-gray-900/40 px-5 py-4 text-sm text-gray-500 space-y-2">
      <div className="flex items-center gap-2 text-gray-400 font-medium">
        <Sparkles size={14} className="text-brand" />
        Powered by Generative AI
      </div>
      <p className="leading-relaxed">
        ListingForge uses generative artificial intelligence to create product listing templates.
        All generated content — titles, descriptions, bullet points, tags, and keywords — is
        produced automatically and serves as a <strong className="text-gray-300">starting template</strong>.
        We recommend reviewing and editing the output before publishing to ensure accuracy,
        compliance with platform policies, and suitability for your specific product.
      </p>
      <p className="leading-relaxed">
        ListingForge does not guarantee listing performance, ranking positions, or sales results.
        We are not responsible for any inaccuracies in generated content or for decisions made
        based on AI-generated templates. The responsibility for final listing content published
        on any marketplace rests solely with the seller.
      </p>
    </div>
  )
}
