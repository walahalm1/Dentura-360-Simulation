import { Button } from "./ui/button"
import { ArrowLeft, Plus } from "lucide-react"
import Link from "next/link"
import { ReactNode } from "react"

interface PageHeaderProps {
  title: string
  icon?: ReactNode
  backHref?: string
  backLabel?: string
  actionHref?: string
  actionLabel?: string
  actionIcon?: ReactNode
  description?: string
}

export const PageHeader: React.FC<PageHeaderProps> = ({
  title,
  icon,
  backHref,
  backLabel = "Dashboard",
  actionHref,
  actionLabel,
  actionIcon = <Plus className="h-4 w-4" />,
  description,
}) => {
  return (
    <div className="mb-8">
      <div className="flex justify-between items-start">
        <div className="flex items-center">
       
          <div className="flex items-center">
            {icon && <div className="mr-3">{icon}</div>}
            <div>
              <h1 className="text-2xl font-bold text-gray-900">{title}</h1>
              {description && <p className="text-gray-600 mt-1">{description}</p>}
            </div>
          </div>
        </div>
        {actionHref && actionLabel && (
          <Link href={actionHref}>
            <Button>
              {actionIcon}
              <span className="ml-2">{actionLabel}</span>
            </Button>
          </Link>
        )}
      </div>
    </div>
  )
}
