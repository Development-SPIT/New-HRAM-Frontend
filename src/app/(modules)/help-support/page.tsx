"use client";

import { useAuthStore } from "@/app/(auth)/store/authStore";
import { Button } from "@/app/(common)/(components)/(models)/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/app/(common)/(components)/(models)/card";
import { Input } from "@/app/(common)/(components)/(models)/input";
import { StarRating } from "@/app/(common)/(components)/(models)/inputs";
import { Label } from "@/app/(common)/(components)/(models)/label";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/app/(common)/(components)/(models)/sheet";
import { Textarea } from "@/app/(common)/(components)/(models)/textarea";
import { CancelActionButton } from "@/app/(common)/(components)/(models)/buttons";
import { RoutePermissionGuard } from "@/app/permissions/RoutePermissionGuard";
import { getOrganizationDetails } from "@/services/subscription/subscriptionApi";
import { hasCreateAccess, hasViewAccess } from "@/shared/utils/permissionChecks";
import {
  BookOpen,
  FileText,
  Globe,
  Mail,
  Phone,
  Send,
  ThumbsUp,
  Users,
  Video
} from "lucide-react";
import React, { useEffect, useState } from "react";
import { toast } from "sonner";
import { getSupportTickets } from "./Api/supportApi";
import ContactInformationCard from "./Components/contactInformationCard";
import LearningResourcesCard from "./Components/learningResourcesCard";
import { MessagePanel } from "./Components/messageComponent";
import SupportTicketDetailDialog from "./Components/supportTicketDetailsDialog";
import SupportTicketForm from "./Components/supportTicketForm";
import SupportTicketHistoryDialog from "./Components/TicketHistoryModal";
interface SupportTicket {
  id: string;
  subject: string;
  category: string;
  priority: string;
  status: "open" | "in_progress" | "resolved" | "closed";
  createdAt: string;
  lastUpdate: string;
}

export default function HelpAndSupportPage() {
  const loginUserEmail = useAuthStore((state) => state.user?.email ?? "");

  const [activeTab, setActiveTab] = useState<
    | "tickets"
    | "resources"
    | "contact"
    | "getting-started"
    | "recent-updates"
    | "user-guide"
    | "video-tutorials"
  >("resources");
  const [searchQuery, setSearchQuery] = useState("");
  const [showFeedbackPanel, setShowFeedbackPanel] = useState(false);
  const [showMessagePanel, setShowMessagePanel] = useState(false);
  const [showVideoTutorialsPanel, setShowVideoTutorialsPanel] = useState(false);
  const [showTicketHistoryModal, setShowTicketHistoryModal] = useState(false);
  const [emailDropdownOpen, setEmailDropdownOpen] = useState(false);
  const [showOtherEmailMode, setShowOtherEmailMode] = useState(false);

  const [ticketForm, setTicketForm] = useState({
    email: "",
    subject: "",
    category: "",
    priority: "",
    description: "",
    attachments: [] as File[],
  });

  useEffect(() => {
    if (!loginUserEmail) return;
    setTicketForm((prev) => ({ ...prev, email: loginUserEmail }));
  }, [loginUserEmail]);

  const [feedbackForm, setFeedbackForm] = useState({
    type: "",
    rating: "",
    feedback: "",
    contactMe: false,
  });
  const [messageForm, setMessageForm] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
  });
  const [currentTicketPage, setCurrentTicketPage] = useState(1);
  const [ticketFilter, setTicketFilter] = useState<
    "all" | "today" | "yesterday" | "last7days" | "thisweek" | "thismonth"
  >("all");
  const [statusFilter, setStatusFilter] = useState<
    "all" | "open" | "in_progress" | "resolved" | "closed"
  >("all");
  const [selectedTicket, setSelectedTicket] = useState<any>(null);
  const [ticketDetailOpen, setTicketDetailOpen] = useState(false);

  // Suggested email contacts
  const suggestedContacts = [
    { name: "User1", email: "user1@example.com" },
    { name: "User2", email: "user2@example.com" },
    { name: "User3", email: "user3@example.com" },
    { name: "User4", email: "user4@example.com" },
  ];

  // Download helper functions

  const [supportTickets, setSupportTickets] = useState<SupportTicket[]>([]);
  const [loading, setLoading] = useState(false);
  const [totalTickets, setTotalTickets] = useState(0);
  const [ticketsPerPage, setTicketsPerPage] = useState(5);
  // Mock support tickets
  useEffect(() => {
    if (showTicketHistoryModal) {
      loadTickets();
    }
  }, [
    statusFilter,
    ticketFilter,
    currentTicketPage,
    ticketsPerPage,
    showTicketHistoryModal,
  ]);

  const loadTickets = async () => {
    try {
      setLoading(true);

      const data = await getSupportTickets({
        status: statusFilter !== "all" ? statusFilter : undefined,
        period: ticketFilter !== "all" ? ticketFilter : undefined,
        page: currentTicketPage,
        limit: ticketsPerPage,
      });

      setSupportTickets(data.data); // paginated data
      setTotalTickets(data.total); // for pagination
      setTicketsPerPage(data.limit);
    } catch (err: any) {
      toast.error(err.message || "Failed to load tickets");
    } finally {
      setLoading(false);
    }
  };

  // FAQs

  // Resources
  const resources = [
    {
      icon: BookOpen,
      title: "Product Documentation",
      description: "Comprehensive documentation for all features",
      link: "#",
      type: "Documentation",
    },
    {
      icon: Video,
      title: "Video tutorials",
      description: "Step-by-step video guides for common tasks",
      link: "#",
      type: "Video",
    },
    {
      icon: Users,
      title: "Webinar",
      description: "Join live sessions and Q&A with our experts",
      link: "#",
      type: "Webinar",
    },
    {
      icon: FileText,
      title: "API Documentation",
      description: "Integration guides and API references",
      link: "#",
      type: "Documentation",
    },
    {
      icon: Globe,
      title: "Knowledge Base",
      description: "Search our extensive knowledge base",
      link: "#",
      type: "Article",
    },
    {
      icon: Users,
      title: "Community Forum",
      description: "Connect with other users and share tips",
      link: "#",
      type: "Community",
    },
  ];

  const handleSubmitFeedback = (e: React.FormEvent) => {
    e.preventDefault();

    if (!feedbackForm.type || !feedbackForm.rating || !feedbackForm.feedback) {
      toast.error("Please fill in all required fields");
      return;
    }

    toast.success("Feedback Submitted", {
      description: "Thank you for your feedback! We appreciate your input.",
    });

    // Reset form and close panel
    setFeedbackForm({
      type: "",
      rating: "",
      feedback: "",
      contactMe: false,
    });
    setShowFeedbackPanel(false);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "open":
        return "bg-blue-500/10 text-blue-500 border-blue-500/20";
      case "in_progress":
        return "bg-yellow-500/10 text-yellow-500 border-yellow-500/20";
      case "resolved":
        return "bg-green-500/10 text-green-500 border-green-500/20";
      case "closed":
        return "bg-gray-500/10 text-gray-500 dark:text-gray-400 border-gray-500/20";
      default:
        return "bg-gray-500/10 text-gray-500 dark:text-gray-400 border-gray-500/20";
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority.toLowerCase()) {
      case "high":
        return "bg-red-500/10 text-red-500 border-red-500/20";
      case "medium":
        return "bg-yellow-500/10 text-yellow-500 border-yellow-500/20";
      case "low":
        return "bg-blue-500/10 text-blue-500 border-blue-500/20";
      default:
        return "bg-gray-500/10 text-gray-500 dark:text-gray-400 border-gray-500/20";
    }
  };

  // Filter tickets by date

  // Check if ticket is from today
  const isTicketToday = (createdAt: string) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const ticketDate = new Date(createdAt);
    ticketDate.setHours(0, 0, 0, 0);
    return ticketDate.getTime() === today.getTime();
  };

  const [organizationDetails, setOrganizationDetails] = useState<any>(null);

  useEffect(() => {
    const fetchOrganizationDetails = async () => {
      const data = await getOrganizationDetails();

      if (data) {
        setOrganizationDetails(data);
      }
    };

    fetchOrganizationDetails();
  }, []);

  return (
    <RoutePermissionGuard
      moduleName="Help & Support"
      submoduleName="Help & Support"
    >
      <div className="space-y-6">
        {/* Header */}
        <div className="max-xl:flex-wrap max-xl:gap-2 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-semibold text-text-primary">
              Help & Support
            </h1>
            <p className="text-sm text-text-tertiary mt-1">
              Get help, resources and support
            </p>
          </div>
          <div className="flex gap-3">
            {hasCreateAccess("Help & Support", "Send Message") && (
              <Button
                onClick={() => setShowMessagePanel(true)}
                className="bg-brand-primary text-white hover:bg-brand-primary-hover"
              >
                <Send className="h-4 w-4 mr-2" />
                Send Message
              </Button>
            )}

          </div>
        </div>

        {/* Quick Contact Cards */}

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {/* Email Support */}
          <Card className="border-border hover:border-brand-primary transition-colors cursor-pointer">
            <CardContent className="p-4">
              <div className="flex items-start gap-3">
                <div className="p-2.5 bg-brand-primary/10 rounded-lg shrink-0">
                  <Mail className="h-5 w-5 text-brand-primary" />
                </div>

                <div className="flex-1 min-w-0">
                  <h3 className="text-sm font-medium text-text-primary">
                    Email Support
                  </h3>
                  <p className="text-sm text-text-tertiary mt-1 break-words">
                    {organizationDetails?.supportEmail || "-"}
                  </p>
                  <p className="text-xs text-text-tertiary mt-1.5">
                    Response within 24 hours
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Phone Support */}
          <Card className="border-border hover:border-brand-primary transition-colors cursor-pointer">
            <CardContent className="p-4">
              <div className="flex items-start gap-3">
                <div className="p-2.5 bg-brand-primary/10 rounded-lg shrink-0">
                  <Phone className="h-5 w-5 text-brand-primary" />
                </div>

                <div className="flex-1 min-w-0">
                  <h3 className="text-sm font-medium text-text-primary">
                    Phone Support
                  </h3>
                  <p className="text-sm text-text-tertiary mt-1 break-words">
                    {organizationDetails?.supportPhone || "-"}
                  </p>
                  <p className="text-xs text-text-tertiary mt-1.5">
                    {organizationDetails?.workingHours || "-"}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Office Address */}
          <Card className="border-border hover:border-brand-primary transition-colors">
            <CardContent className="p-4">
              <div className="flex items-start gap-3">
                <div className="p-2.5 bg-brand-primary/10 rounded-lg shrink-0">
                  <Globe className="h-5 w-5 text-brand-primary" />
                </div>

                <div className="flex-1 min-w-0">
                  <h3 className="text-sm font-medium text-text-primary">
                    Office Address
                  </h3>

                  <div className="text-sm text-text-tertiary leading-5 break-words">
                    {organizationDetails?.addressLine1 && (
                      <p>{organizationDetails.addressLine1}</p>
                    )}

                    {organizationDetails?.addressLine2 && (
                      <p>{organizationDetails.addressLine2}</p>
                    )}

                    <p>
                      {[
                        organizationDetails?.city,
                        organizationDetails?.state,
                        organizationDetails?.postalCode,
                      ]
                        .filter(Boolean)
                        .join(", ")}
                    </p>

                    {organizationDetails?.country && (
                      <p>{organizationDetails.country}</p>
                    )}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Tabs */}
        <div className="max-xl:flex-wrap flex gap-2 border-b border-border">
          {hasViewAccess("Help & Support", "Resources") && (
            <button
              onClick={() => setActiveTab("resources")}
              className={`px-4 py-2 text-sm font-medium transition-colors ${
                activeTab === "resources"
                  ? "text-brand-primary border-b-2 border-brand-primary"
                  : "text-text-tertiary hover:text-text-primary"
              }`}
            >
              Resources
            </button>
          )}

          {hasViewAccess("Help & Support", "Support Tickets") && (
            <button
              onClick={() => setActiveTab("tickets")}
              className={`px-4 py-2 text-sm font-medium transition-colors ${
                activeTab === "tickets"
                  ? "text-brand-primary border-b-2 border-brand-primary"
                  : "text-text-tertiary hover:text-text-primary"
              }`}
            >
              Support Tickets
            </button>
          )}
        </div>

        {/* Getting Started Tab */}

        {/* Support Tickets Tab */}
        {activeTab === "tickets" && (
          <div className="space-y-6">
            <SupportTicketForm
              loginUserEmail={loginUserEmail}
              ticketForm={ticketForm}
              setTicketForm={setTicketForm}
              showOtherEmailMode={showOtherEmailMode}
              setShowOtherEmailMode={setShowOtherEmailMode}
              emailDropdownOpen={emailDropdownOpen}
              setEmailDropdownOpen={setEmailDropdownOpen}
              suggestedContacts={suggestedContacts}
              setShowTicketHistoryModal={setShowTicketHistoryModal}
              // So history opens on the newest tickets, the new one included
              onTicketSubmitted={() => {
                setStatusFilter("all");
                setTicketFilter("all");
                setCurrentTicketPage(1);
                setSupportTickets([]);
              }}
            />
            {/* Ticket History Modal */}
            <SupportTicketHistoryDialog
              open={showTicketHistoryModal}
              setOpen={setShowTicketHistoryModal}
              supportTickets={supportTickets}
              totalTickets={totalTickets}
              ticketsPerPage={ticketsPerPage}
              setTicketsPerPage={setTicketsPerPage}
              statusFilter={statusFilter}
              setStatusFilter={setStatusFilter}
              ticketFilter={ticketFilter}
              setTicketFilter={setTicketFilter}
              currentTicketPage={currentTicketPage}
              setCurrentTicketPage={setCurrentTicketPage}
              isTicketToday={isTicketToday}
              getStatusColor={getStatusColor}
              getPriorityColor={getPriorityColor}
              setSelectedTicket={(ticket) => {
                // Instead of passing the whole ticket, pass only the ID
                setSelectedTicket(ticket.ticketId);
                setTicketDetailOpen(true);
                setShowTicketHistoryModal(false); // close history modal
              }}
              setTicketDetailOpen={setTicketDetailOpen}
              loading={loading}
              onRefresh={loadTickets}
            />
            <SupportTicketDetailDialog
              open={ticketDetailOpen}
              setOpen={setTicketDetailOpen}
              ticketId={selectedTicket}
              setShowTicketHistoryModal={setShowTicketHistoryModal}
            />
          </div>
        )}

        {/* Resources Tab */}
        {activeTab === "resources" && (
          <div className="space-y-6">
            <LearningResourcesCard resources={resources} />
          </div>
        )}

        {/* Contact Tab */}
        {activeTab === "contact" && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <ContactInformationCard />
          </div>
        )}

        {/* Recent Updates Tab */}
        {activeTab === "recent-updates" && (
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Software Version History</CardTitle>
                <CardDescription>
                  Track new features, improvements, and bug fixes across all
                  releases
                </CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-text-tertiary">No updates yet.</p>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Feedback Panel */}
        {hasViewAccess("Help & Support", "Feedback") && (
          <Sheet open={showFeedbackPanel} onOpenChange={setShowFeedbackPanel}>
            <SheetContent className="w-full sm:w-[540px] sm:max-w-[540px] overflow-y-auto">
              <SheetHeader className="px-6 pt-6">
                <SheetTitle className="flex items-center gap-2">
                  <ThumbsUp className="h-5 w-5" />
                  Feedback Form
                </SheetTitle>
                <SheetDescription>
                  Help us improve by sharing your feedback
                </SheetDescription>
              </SheetHeader>

              <div className="px-6 pb-6">
                <form
                  onSubmit={handleSubmitFeedback}
                  className="space-y-8 mt-6"
                >
                  {/* Category 1: General Satisfaction */}
                  <div className="space-y-6">
                    {/* Question 1 */}
                    <div className="space-y-3">
                      <Label className="text-sm">
                        1. How happy are you with this application, including its
                        quality and how easy it is to use?
                      </Label>
                      <div className="max-xl:flex-wrap flex items-center justify-between gap-4 max-w-2xl">
                        {[
                          "Very Unhappy",
                          "Unhappy",
                          "Neutral",
                          "Happy",
                          "Very Happy",
                        ].map((option) => (
                          <label
                            key={option}
                            className="flex flex-col items-center gap-2 cursor-pointer"
                          >
                            <input
                              type="radio"
                              name="happiness"
                              value={option}
                              className="h-5 w-5 text-brand-primary focus:ring-brand-primary"
                            />
                            <span className="text-xs text-center">
                              {option}
                            </span>
                          </label>
                        ))}
                      </div>
                    </div>

                    {/* Question 2 */}
                    <div className="space-y-3">
                      <Label className="text-sm">
                        2. How satisfied are you with this application overall?
                      </Label>
                      <div className="space-y-2">
                        <div className="max-xl:flex-wrap flex items-center justify-between gap-2">
                          {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((num) => (
                            <label
                              key={num}
                              className="flex flex-col items-center gap-2 cursor-pointer"
                            >
                              <span className="text-xs font-medium">{num}</span>
                              <input
                                type="radio"
                                name="satisfaction"
                                value={num}
                                className="h-5 w-5 text-brand-primary focus:ring-brand-primary"
                              />
                            </label>
                          ))}
                        </div>
                        <div className="max-xl:flex-wrap max-xl:gap-2 flex items-center justify-between text-xs text-text-tertiary">
                          <span>Not at all satisfied</span>
                          <span>Extremely satisfied</span>
                        </div>
                      </div>
                    </div>

                    {/* Question 3 */}
                    <div className="space-y-3">
                      <Label className="text-sm">
                        3. Will you keep using our product?
                      </Label>
                      <div className="space-y-2">
                        <div className="max-xl:flex-wrap flex items-center justify-between gap-4 max-w-xl">
                          {[0, 1, 2, 3, 4, 5].map((num) => (
                            <label
                              key={num}
                              className="flex flex-col items-center gap-2 cursor-pointer"
                            >
                              <span className="text-xs font-medium">{num}</span>
                              <input
                                type="radio"
                                name="keep-using"
                                value={num}
                                className="h-6 w-6 text-brand-primary focus:ring-brand-primary"
                              />
                            </label>
                          ))}
                        </div>
                        <div className="max-xl:flex-wrap max-xl:gap-2 flex items-center justify-between text-xs text-text-tertiary max-w-xl">
                          <span>No Chance</span>
                          <span>Guaranteed</span>
                        </div>
                      </div>
                    </div>

                    {/* Question 4 */}
                    <div className="space-y-3">
                      <Label className="text-sm">
                        4. Which features do you use the most?
                      </Label>
                      <Input
                        placeholder="Describe in one line: __________"
                        className="w-full h-8"
                        style={{
                          borderWidth: "1px",
                          borderColor: "var(--border-input)",
                          borderRadius: "0.5rem",
                        }}
                      />
                    </div>

                    {/* Question 5 */}

                    {/* Question 6 */}
                    <div className="space-y-3">
                      <Label className="text-sm">
                        5. How easy was it to set up and start using the main
                        features?
                      </Label>
                      <div className="max-sm:flex-wrap max-sm:gap-4 flex items-center justify-start gap-12">
                        {[
                          { value: "difficult", label: "Difficult" },
                          { value: "challenging", label: "Challenging" },
                          {
                            value: "straightforward",
                            label: "Straightforward",
                          },
                          { value: "effortless", label: "Effortless" },
                        ].map((option) => (
                          <label
                            key={option.value}
                            className="flex flex-col items-center gap-2 cursor-pointer"
                          >
                            <input
                              type="radio"
                              name="ease-of-setup"
                              value={option.value}
                              className="h-6 w-6 text-brand-primary focus:ring-brand-primary"
                            />
                            <span className="text-xs text-center">
                              {option.label}
                            </span>
                          </label>
                        ))}
                      </div>
                    </div>

                    {/* Question 7 */}
                    <div className="space-y-3">
                      <Label className="text-sm">
                        6. What do you like or dislike about it?
                      </Label>
                      <div
                        className="space-y-3 p-4 border rounded-lg"
                        style={{ borderColor: "var(--border-input)" }}
                      >
                        <div className="space-y-2">
                          <Label className="text-xs">Like:</Label>
                          <Input
                            placeholder="______"
                            className="w-full h-8"
                            style={{
                              borderWidth: "1px",
                              borderColor: "var(--border-input)",
                              borderRadius: "0.5rem",
                            }}
                          />
                        </div>
                        <div className="space-y-2">
                          <Label className="text-xs">Dislike:</Label>
                          <Input
                            placeholder="______"
                            className="w-full h-8"
                            style={{
                              borderWidth: "1px",
                              borderColor: "var(--border-input)",
                              borderRadius: "0.5rem",
                            }}
                          />
                        </div>
                      </div>
                    </div>

                    {/* Question 8 */}
                    <div className="space-y-3">
                      <Label className="text-sm">
                        7. Is the product fast and responsive?
                      </Label>
                      <StarRating />
                    </div>
                  </div>

                  {/* Additional Comments */}
                  <div className="space-y-2">
                    <Label htmlFor="feedback-message">
                      Additional Comments (Optional)
                    </Label>
                    <Textarea
                      id="feedback-message"
                      placeholder="Tell us more about your experience..."
                      value={feedbackForm.feedback}
                      onChange={(e) =>
                        setFeedbackForm({
                          ...feedbackForm,
                          feedback: e.target.value,
                        })
                      }
                      rows={6}
                      style={{
                        borderWidth: "1px",
                        borderColor: "var(--border-input)",
                        borderRadius: "0.5rem",
                      }}
                    />
                  </div>

                  <div className="flex items-center gap-2 p-4 bg-muted/30 rounded-lg">
                    <input
                      type="checkbox"
                      id="contact-me"
                      checked={feedbackForm.contactMe}
                      onChange={(e) =>
                        setFeedbackForm({
                          ...feedbackForm,
                          contactMe: e.target.checked,
                        })
                      }
                      className="h-4 w-4 rounded border-border text-brand-primary focus:ring-brand-primary"
                    />
                    <Label
                      htmlFor="contact-me"
                      className="text-sm cursor-pointer"
                    >
                      I'd like the support team to contact me about this
                      feedback
                    </Label>
                  </div>

                  <div className="max-xl:flex-wrap flex gap-3">
                    <CancelActionButton
                      type="button"
                      variant="outline"
                      className="flex-1 gap-2 bg-background hover:bg-muted"
                      onClick={() => setShowFeedbackPanel(false)}
                    >
                      {null}
                      Cancel
                    </CancelActionButton>
                    <Button
                      type="submit"
                      className="flex-1 bg-brand-primary hover:bg-brand-hover"
                    >
                      <Send className="h-4 w-4 mr-2" />
                      Submit Feedback
                    </Button>
                  </div>
                </form>
              </div>
            </SheetContent>
          </Sheet>
        )}
        {/* Message Panel */}

        {hasCreateAccess("Help & Support", "Send Message") && (
          <MessagePanel show={showMessagePanel} setShow={setShowMessagePanel} />
        )}
      </div>
    </RoutePermissionGuard>
  );
}
