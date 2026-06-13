import { ChildDetail } from '@/components/dashboard/child-detail'

export default async function ChildPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  return <ChildDetail childId={id} />
}
