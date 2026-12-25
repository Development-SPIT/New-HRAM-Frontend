import { Card, CardContent } from '@/app/(common)/(components)/(models)/card'
import { TabsList, TabsTrigger } from '@/app/(common)/(components)/(models)/tabs'
import { hasAnyViewAccess, hasViewAccess } from "@/shared/utils/permissionChecks";
import { Briefcase, Building2, CreditCard, MapPin } from 'lucide-react'

const NavBar = () => {


  return (
    <>
      <Card className=" text-foreground  backdrop-blur-sm  shadow-lg rounded-2xl overflow-hidden">
        <CardContent className="p-2 text-foreground bg-green">
          <TabsList className="max-lg:flex max-xl:overflow-x-auto max-md:justify-start  grid w-full grid-cols-4 rounded-xl p-1 h-10 bg-yellow">
            {hasViewAccess("Organization Setting", "Profile") &&

              <TabsTrigger
                value="profile"
                className="flex items-center min-w-0 whitespace-nowrap
           text-main rounded-lg py-2 px-4
           data-[state=active]:bg-background
           data-[state=active]:shadow-md
           data-[state=active]:border
           data-[state=active]:text-foreground
           transition-all duration-300 font-medium"              >
                <Building2 className=" h-4 w-4 mr-2" />
                Profile
              </TabsTrigger>}


            {hasViewAccess("Organization Setting", "Branch") &&

              <TabsTrigger
                value="branches"
                className="flex items-center min-w-0 whitespace-nowrap
           text-main rounded-lg py-2 px-4
           data-[state=active]:bg-background
           data-[state=active]:shadow-md
           data-[state=active]:border
           data-[state=active]:text-foreground
           transition-all duration-300 font-medium"              >
                <MapPin className="  h-4 w-4 mr-2" />
                Branches
              </TabsTrigger>}

            {hasAnyViewAccess("Organization Setting", ["Department", "Designation"]) &&

              <TabsTrigger
                value="departments"
                className=" text-main  rounded-lg py-2 px-4 data-[state=active]:bg-background data-[state=active]:shadow-md transition-all data-[state=active]:border-1 duration-300 font-medium"
              >
                <Briefcase className="h-4 w-4 mr-2 shrink-0" />
                Departments & Designations
              </TabsTrigger>}

            {hasViewAccess("Organization Setting", "Subscription") &&

              <TabsTrigger
                value="subscription"
                className="flex items-center min-w-0 whitespace-nowrap
           text-main rounded-lg py-2 px-4
           data-[state=active]:bg-background
           data-[state=active]:shadow-md
           data-[state=active]:border
           data-[state=active]:text-foreground
           transition-all duration-300 font-medium"              >
                <CreditCard className=" text-foreground-4 w-4 mr-2" />
                Subscription
              </TabsTrigger>}
          </TabsList>
        </CardContent>
      </Card>


    </>
  )
}

export default NavBar