import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/app/(common)/(components)/(models)/card";
import { Mail, Phone, Globe } from "lucide-react";

export default function ContactInformationCard() {
  return (
    <Card className="col-span-full">
                <CardHeader>
                  <CardTitle>Contact Information</CardTitle>
                  <CardDescription>Multiple ways to reach our support team</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="flex items-start gap-4 p-4 bg-background-secondary rounded-lg">
                      <Mail className="h-5 w-5 text-brand-primary mt-0.5" />
                      <div>
                        <h4 className="font-medium text-text-primary mb-1">Email Support</h4>
                        <p className="text-sm text-text-tertiary">support@norbikasset.com</p>
                        <p className="text-xs text-text-tertiary mt-2">Response time: Within 24 hours</p>
                      </div>
                    </div>
    
                    <div className="flex items-start gap-4 p-4 bg-background-secondary rounded-lg">
                      <Phone className="h-5 w-5 text-brand-primary mt-0.5" />
                      <div>
                        <h4 className="font-medium text-text-primary mb-1">Phone Support</h4>
                        <p className="text-sm text-text-tertiary">+91 986-008-2772 </p>
                        <p className="text-xs text-text-tertiary mt-2">Mon-Sat: 9:00 AM - 8:00 PM IST</p>
                      </div>
                    </div>
    
    
    
                    <div className="flex items-start gap-4 p-4 bg-background-secondary rounded-lg">
                      <Globe className="h-5 w-5 text-brand-primary mt-0.5" />
                      <div>
                        <h4 className="font-medium text-text-primary mb-1">Office Address</h4>
                        <p className="text-sm text-text-tertiary">
                          Norbik Technologies Pvt. Ltd.<br />
                          Tech Park, Whitefield<br />
                          Bangalore, Karnataka 560066<br />
                          India
                        </p>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
  );
}
