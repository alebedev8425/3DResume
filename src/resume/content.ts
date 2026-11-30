export interface IntroductionContent {
  name: string
  headline: string
  summary: string
}

// Approved introduction only. Consolidated resume content belongs to Phase 2.
export const introduction: IntroductionContent = {
  name: 'Alexander Lebedev',
  headline: 'Software engineer working across applications, systems, and AI.',
  summary:
    'Computer science student at Mizzou. Experience building Garmin applications, a multi-tenant CRM, and computer vision research pipelines.',
}
