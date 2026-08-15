"use client"
import { Badge } from "./ui/badge";
import { SidebarTrigger } from "./ui/sidebar";
import { useAppSelector } from "@/store/hooks";

interface DashboardHeaderProps {

}

export const DashboardHeader: React.FC<DashboardHeaderProps> = () => {
    const { user } = useAppSelector((state) => state.auth)
    return (
        <header className="bg-white shadow-sm border-b">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex md:justify-end justify-between items-center h-16">
                <SidebarTrigger className="md:hidden" />
                    <div className="flex items-center space-x-4">
                        <Badge variant="secondary" className="bg-blue-100 text-blue-800">
                            {user?.role}
                        </Badge>
                        <span className="text-sm text-gray-700 hidden sm:inline">{user?.firstName} {user?.lastName}</span>
                    </div>
                </div>
            </div>
        </header>)
}