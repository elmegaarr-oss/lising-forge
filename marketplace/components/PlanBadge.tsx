import clsx from "clsx"

const colours: Record<string, string> = {
  free:       "bg-zinc-700 text-zinc-300",
  pro:        "bg-indigo-700 text-indigo-200",
  enterprise: "bg-amber-700 text-amber-200",
}

export default function PlanBadge({ plan }: { plan: string }) {
  return (
    <span className={clsx("px-2 py-0.5 rounded text-xs font-semibold uppercase", colours[plan] ?? colours.free)}>
      {plan}
    </span>
  )
}
