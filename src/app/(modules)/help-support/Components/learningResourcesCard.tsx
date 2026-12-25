import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/app/(common)/(components)/(models)/card";
import { Badge } from "@/app/(common)/(components)/(models)/badge";
import { ExternalLink } from "lucide-react";

export default function LearningResourcesCard({ resources }: { resources: any[] }) {
  return (
    
      <Card>
               <CardHeader>
                 <CardTitle>Learning Resources</CardTitle>
                 <CardDescription>Explore our comprehensive library of guides and tutorials</CardDescription>
               </CardHeader>
               <CardContent>
                 <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                   {resources
                     .filter((resource) =>
                       resource.title !== "API Documentation" &&
                       resource.title !== "Community Forum" &&
                       resource.title !== "Knowledge Base"
                     )
                     .map((resource, index) => (
                       <div
                         key={index}
                         className="p-6 border border-border rounded-lg hover:border-brand-primary transition-colors cursor-pointer group"
                         onClick={() => {
                           if (resource.title === "Webinar") {
                             window.open("https://norbikassetrresource.figma.site/?page=webinars", "_blank");
                           } else if (resource.title === "Product Documentation") {
                             window.open("https://norbikassetrresource.figma.site/?page=documentation", "_blank");
                           } else if (resource.title === "Video tutorials") {
                             window.open("https://norbikassetrresource.figma.site/?page=video-tutorials", "_blank");
                           }
                         }}
                       >
                         <div className="flex items-start gap-4">
                           <div className="p-3 bg-brand-primary/10 rounded-lg group-hover:bg-brand-primary/20 transition-colors">
                             <resource.icon className="h-6 w-6 text-brand-primary" />
                           </div>
                           <div className="flex-1">
                             <div className="max-xl:flex-wrap max-xl:gap-2 flex items-start justify-between mb-2">
                               <h3 className="font-medium text-text-primary">{resource.title}</h3>
                               <ExternalLink className="h-4 w-4 text-text-tertiary group-hover:text-brand-primary transition-colors" />
                             </div>
                             <p className="text-sm text-text-tertiary mb-3">{resource.description}</p>
                             <Badge variant="outline" className="text-xs">
                               {resource.type}
                             </Badge>
                           </div>
                         </div>
                       </div>
                     ))}
                 </div>
               </CardContent>
             </Card>

             
  );
}
