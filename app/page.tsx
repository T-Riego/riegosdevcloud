// app/page.tsx
import { ImmersiveExperience } from '@/components/experience/ImmersiveExperience'
import { PageEngagementTracker } from '@/components/analytics/PageEngagementTracker'
import { buildHomeJsonLd, serializeJsonLd } from '@/lib/jsonLd'

export default function Home() {
  const homeJsonLd = buildHomeJsonLd()

  return (
    <div className="flex min-h-screen flex-col">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(homeJsonLd) }}
      />
      <PageEngagementTracker />
      <ImmersiveExperience />
    </div>
  )
}
