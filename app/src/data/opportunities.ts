import type { Bi, OpportunityType } from '../types'

/**
 * SAMPLE OPPORTUNITIES: DEMONSTRATION DATA ONLY.
 *
 * None of these is a real program. The titles, organisations, governorates and dates are invented so the
 * screens can be demonstrated. They deliberately name no real organisation, give no external link, and are
 * flagged `sample: true`. Deadlines are generated relative to "today" (see lib/opportunities.ts), so the
 * "days left" count is always computed from a date, but the dates themselves are not real.
 *
 * Real opportunities will be entered by administrators and verified by a person (M8/M13).
 */
export interface SampleOpportunity {
  id: string
  title: Bi
  type: OpportunityType
  gov: string
  track: string
  /** Deadline = today + this many days (demo only). */
  inDays: number
}

export const SAMPLE_ORGANIZATION: Bi = ['Sample organization', 'جهة نموذجية']

export const SAMPLE_OPPORTUNITIES: readonly SampleOpportunity[] = [
  {
    id: 's1',
    title: ['Sample · Data analysis training', 'نموذج · تدريب على تحليل البيانات'],
    type: 'tr',
    gov: 'all',
    track: 'data',
    inDays: 3,
  },
  {
    id: 's2',
    title: ['Sample · Network administration course', 'نموذج · دورة في إدارة الشبكات'],
    type: 'tr',
    gov: 'Cairo',
    track: 'net',
    inDays: 8,
  },
  {
    id: 's3',
    title: ['Sample · Security operations bootcamp', 'نموذج · معسكر عمليات الأمن'],
    type: 'tr',
    gov: 'Giza',
    track: 'soc',
    inDays: 12,
  },
  {
    id: 's4',
    title: ['Sample · UI/UX summer internship', 'نموذج · تدريب صيفي في تصميم التجربة'],
    type: 'in',
    gov: 'Alexandria',
    track: 'ux',
    inDays: 20,
  },
  {
    id: 's5',
    title: ['Sample · Web development scholarship', 'نموذج · منحة في تطوير الويب'],
    type: 'sc',
    gov: 'all',
    track: 'web',
    inDays: 15,
  },
  {
    id: 's6',
    title: ['Sample · Digital marketing meetup', 'نموذج · لقاء عن التسويق الرقمي'],
    type: 'ev',
    gov: 'Beheira',
    track: 'mkt',
    inDays: 5,
  },
  {
    id: 's7',
    title: ['Sample · Web development training', 'نموذج · تدريب على تطوير الويب'],
    type: 'tr',
    gov: 'Beheira',
    track: 'web',
    inDays: 6,
  },
  {
    id: 's8',
    title: ['Sample · Cloud & networking open day', 'نموذج · يوم مفتوح للسحابة والشبكات'],
    type: 'ev',
    gov: 'Giza',
    track: 'net',
    inDays: 9,
  },
]
