"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Textarea } from "@/components/ui/textarea";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Checkbox,
} from "@/components/ui/checkbox";
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";
import {
  MessageSquare,
  Plus,
  Send,
  Play,
  Trash2,
  Eye,
  TestTube,
  CheckCircle,
  XCircle,
  Clock,
  Users,
  Phone,
  MapPin
} from "lucide-react";
import { useSession } from "@/lib/auth-client";
import { Loader2, AlertCircle } from "lucide-react";

interface Campaign {
  id: string;
  name: string;
  message: string;
  targetStates: string;
  totalRecipients: number;
  sentCount: number;
  failedCount: number;
  status: string;
  scheduledAt: string | null;
  sentAt: string | null;
  completedAt: string | null;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

interface CampaignDetail extends Campaign {
  messages: Array<{
    id: string;
    customerId: string;
    phoneNumber: string;
    message: string;
    status: string;
    twilioSid: string | null;
    errorMessage: string | null;
    sentAt: string | null;
    deliveredAt: string | null;
    customerName: string | null;
    customerEmail: string | null;
    customerPhone: string | null;
    customerState: string | null;
  }>;
}

interface CustomerStats {
  totalCustomers: number;
  stateStats: Array<{ state: string; count: number }>;
  recentlyContacted: number;
}

export default function CampaignsPage() {
  const { data: session } = useSession();
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [selectedCampaign, setSelectedCampaign] = useState<CampaignDetail | null>(null);
  const [stats, setStats] = useState<CustomerStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [showDetailDialog, setShowDetailDialog] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [selectedStates, setSelectedStates] = useState<string[]>([]);
  const [campaignName, setCampaignName] = useState("");
  const [campaignMessage, setCampaignMessage] = useState("");
  const [testMode, setTestMode] = useState(false);
  const [sendNow, setSendNow] = useState(false);
  const [smsConfig, setSmsConfig] = useState<any>(null);
  const [testPhone, setTestPhone] = useState("");
  const [testMessage, setTestMessage] = useState("This is a test message from the SMS Dashboard.");

  const usStates = [
    'AL', 'AK', 'AZ', 'AR', 'CA', 'CO', 'CT', 'DE', 'FL', 'GA',
    'HI', 'ID', 'IL', 'IN', 'IA', 'KS', 'KY', 'LA', 'ME', 'MD',
    'MA', 'MI', 'MN', 'MS', 'MO', 'MT', 'NE', 'NV', 'NH', 'NJ',
    'NM', 'NY', 'NC', 'ND', 'OH', 'OK', 'OR', 'PA', 'RI', 'SC',
    'SD', 'TN', 'TX', 'UT', 'VT', 'VA', 'WA', 'WV', 'WI', 'WY'
  ];

  const statusColors = {
    draft: 'bg-gray-100 text-gray-800',
    sending: 'bg-blue-100 text-blue-800',
    completed: 'bg-green-100 text-green-800',
    failed: 'bg-red-100 text-red-800',
    scheduled: 'bg-yellow-100 text-yellow-800',
  };

  const statusIcons = {
    draft: Clock,
    sending: Loader2,
    completed: CheckCircle,
    failed: XCircle,
    scheduled: Clock,
  };

  const fetchCampaigns = async () => {
    try {
      const response = await fetch(`/api/campaigns?page=${currentPage}&limit=10`);
      if (response.ok) {
        const data = await response.json();
        setCampaigns(data.campaigns);
        setTotalPages(data.pagination.pages);
      }
    } catch (error) {
      console.error('Error fetching campaigns:', error);
    }
  };

  const fetchStats = async () => {
    try {
      const response = await fetch('/api/customers/stats');
      if (response.ok) {
        const data = await response.json();
        setStats(data);
      }
    } catch (error) {
      console.error('Error fetching stats:', error);
    }
  };

  const checkSmsConfig = async () => {
    try {
      const response = await fetch('/api/sms/test');
      if (response.ok) {
        const data = await response.json();
        setSmsConfig(data);
      }
    } catch (error) {
      console.error('Error checking SMS config:', error);
    }
  };

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      await Promise.all([fetchCampaigns(), fetchStats(), checkSmsConfig()]);
      setLoading(false);
    };

    if (session) {
      fetchData();
    }
  }, [session, currentPage]);

  const handleCreateCampaign = async () => {
    if (!campaignName || !campaignMessage || selectedStates.length === 0) {
      return;
    }

    setSending(true);
    try {
      const response = await fetch('/api/campaigns', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: campaignName,
          message: campaignMessage,
          targetStates: selectedStates,
          sendNow,
          testMode,
        }),
      });

      const result = await response.json();

      if (response.ok) {
        setShowCreateDialog(false);
        setCampaignName("");
        setCampaignMessage("");
        setSelectedStates([]);
        setSendNow(false);
        setTestMode(false);
        await fetchCampaigns();
        alert(result.message);
      } else {
        alert(result.error);
      }
    } catch (error) {
      alert('Failed to create campaign');
    } finally {
      setSending(false);
    }
  };

  const handleSendCampaign = async (campaignId: string) => {
    if (!confirm('Are you sure you want to send this campaign?')) return;

    setSending(true);
    try {
      const response = await fetch(`/api/campaigns/${campaignId}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ testMode: false }),
      });

      const result = await response.json();

      if (response.ok) {
        alert(result.message);
        await fetchCampaigns();
      } else {
        alert(result.error);
      }
    } catch (error) {
      alert('Failed to send campaign');
    } finally {
      setSending(false);
    }
  };

  const handleDeleteCampaign = async (campaignId: string) => {
    if (!confirm('Are you sure you want to delete this campaign?')) return;

    try {
      const response = await fetch(`/api/campaigns/${campaignId}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        await fetchCampaigns();
      } else {
        alert('Failed to delete campaign');
      }
    } catch (error) {
      alert('Failed to delete campaign');
    }
  };

  const handleViewCampaign = async (campaignId: string) => {
    try {
      const response = await fetch(`/api/campaigns/${campaignId}`);
      if (response.ok) {
        const data = await response.json();
        setSelectedCampaign(data);
        setShowDetailDialog(true);
      }
    } catch (error) {
      alert('Failed to fetch campaign details');
    }
  };

  const handleTestSMS = async () => {
    if (!testPhone || !testMessage) return;

    try {
      const response = await fetch('/api/sms/test', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          phoneNumber: testPhone,
          message: testMessage,
        }),
      });

      const result = await response.json();

      if (response.ok) {
        alert('Test SMS sent successfully!');
      } else {
        alert(result.error);
      }
    } catch (error) {
      alert('Failed to send test SMS');
    }
  };

  const getStateCount = (states: string[]) => {
    if (!stats || !states.length) return 0;
    return states.reduce((total, state) => {
      const stateStat = stats.stateStats.find(s => s.state === state);
      return total + (stateStat?.count || 0);
    }, 0);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">SMS Campaigns</h1>
          <p className="text-muted-foreground">
            Create and manage SMS marketing campaigns
          </p>
        </div>
        <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Create Campaign
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Create New Campaign</DialogTitle>
              <DialogDescription>
                Create a new SMS campaign to send to customers in specific states
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Label htmlFor="campaign-name">Campaign Name</Label>
                <Input
                  id="campaign-name"
                  value={campaignName}
                  onChange={(e) => setCampaignName(e.target.value)}
                  placeholder="e.g., Spring Sale 2024"
                />
              </div>

              <div>
                <Label htmlFor="campaign-message">Message</Label>
                <Textarea
                  id="campaign-message"
                  value={campaignMessage}
                  onChange={(e) => setCampaignMessage(e.target.value)}
                  placeholder="Enter your SMS message. Use {name} to personalize."
                  rows={4}
                />
                <p className="text-sm text-muted-foreground mt-1">
                  Available variables: {"{name}"}, {"{email}"}, {"{state}"}
                </p>
              </div>

              <div>
                <Label>Target States</Label>
                <div className="grid grid-cols-6 gap-2 mt-2 max-h-48 overflow-y-auto border rounded-md p-2">
                  {usStates.map(state => (
                    <div key={state} className="flex items-center space-x-2">
                      <Checkbox
                        id={`state-${state}`}
                        checked={selectedStates.includes(state)}
                        onCheckedChange={(checked) => {
                          if (checked) {
                            setSelectedStates([...selectedStates, state]);
                          } else {
                            setSelectedStates(selectedStates.filter(s => s !== state));
                          }
                        }}
                      />
                      <Label htmlFor={`state-${state}`} className="text-sm">
                        {state}
                      </Label>
                    </div>
                  ))}
                </div>
                {selectedStates.length > 0 && stats && (
                  <p className="text-sm text-muted-foreground mt-2">
                    Will send to {getStateCount(selectedStates)} customers
                  </p>
                )}
              </div>

              <div className="flex items-center space-x-4">
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="send-now"
                    checked={sendNow}
                    onCheckedChange={setSendNow}
                  />
                  <Label htmlFor="send-now">Send immediately</Label>
                </div>

                {sendNow && (
                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="test-mode"
                      checked={testMode}
                      onCheckedChange={setTestMode}
                    />
                    <Label htmlFor="test-mode">Test mode (don't actually send)</Label>
                  </div>
                )}
              </div>

              <div className="flex justify-end space-x-2">
                <Button variant="outline" onClick={() => setShowCreateDialog(false)}>
                  Cancel
                </Button>
                <Button onClick={handleCreateCampaign} disabled={sending || !campaignName || !campaignMessage || selectedStates.length === 0}>
                  {sending ? (
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  ) : (
                    <Send className="h-4 w-4 mr-2" />
                  )}
                  {sendNow ? (testMode ? 'Create & Test' : 'Create & Send') : 'Create Campaign'}
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* SMS Configuration Status */}
      {smsConfig && (
        <Alert>
          {smsConfig.configured ? (
            <CheckCircle className="h-4 w-4" />
          ) : (
            <AlertCircle className="h-4 w-4" />
          )}
          <AlertDescription>
            <div className="flex justify-between items-center">
              <span>
                {smsConfig.configured
                  ? 'Twilio is properly configured and ready to send SMS'
                  : 'Twilio configuration is incomplete. Please check your environment variables.'}
              </span>
              <Dialog>
                <DialogTrigger asChild>
                  <Button variant="outline" size="sm">
                    <TestTube className="h-4 w-4 mr-2" />
                    Test SMS
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Send Test SMS</DialogTitle>
                    <DialogDescription>
                      Send a test SMS to verify your Twilio configuration
                    </DialogDescription>
                  </DialogHeader>
                  <div className="space-y-4">
                    <div>
                      <Label htmlFor="test-phone">Phone Number</Label>
                      <Input
                        id="test-phone"
                        value={testPhone}
                        onChange={(e) => setTestPhone(e.target.value)}
                        placeholder="+1234567890"
                      />
                    </div>
                    <div>
                      <Label htmlFor="test-message">Message</Label>
                      <Textarea
                        id="test-message"
                        value={testMessage}
                        onChange={(e) => setTestMessage(e.target.value)}
                        rows={3}
                      />
                    </div>
                    <div className="flex justify-end space-x-2">
                      <DialogTrigger asChild>
                        <Button variant="outline">Cancel</Button>
                      </DialogTrigger>
                      <Button onClick={handleTestSMS}>
                        <Send className="h-4 w-4 mr-2" />
                        Send Test SMS
                      </Button>
                    </div>
                  </div>
                </DialogContent>
              </Dialog>
            </div>
          </AlertDescription>
        </Alert>
      )}

      {/* Campaigns Table */}
      <Card>
        <CardHeader>
          <CardTitle>Campaign History</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Recipients</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Sent/Failed</TableHead>
                  <TableHead>Created</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {campaigns.map((campaign) => {
                  const StatusIcon = statusIcons[campaign.status as keyof typeof statusIcons];
                  return (
                    <TableRow key={campaign.id}>
                      <TableCell className="font-medium">{campaign.name}</TableCell>
                      <TableCell>{campaign.totalRecipients}</TableCell>
                      <TableCell>
                        <Badge className={statusColors[campaign.status as keyof typeof statusColors]}>
                          <StatusIcon className="h-3 w-3 mr-1" />
                          {campaign.status}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        {campaign.sentCount} / {campaign.failedCount}
                      </TableCell>
                      <TableCell>
                        {new Date(campaign.createdAt).toLocaleDateString()}
                      </TableCell>
                      <TableCell>
                        <div className="flex space-x-2">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleViewCampaign(campaign.id)}
                          >
                            <Eye className="h-4 w-4" />
                          </Button>
                          {campaign.status === 'draft' && (
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleSendCampaign(campaign.id)}
                              disabled={sending}
                            >
                              {sending ? (
                                <Loader2 className="h-4 w-4 animate-spin" />
                              ) : (
                                <Play className="h-4 w-4" />
                              )}
                            </Button>
                          )}
                          {campaign.status !== 'sending' && (
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleDeleteCampaign(campaign.id)}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          )}
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="mt-4">
              <Pagination>
                <PaginationContent>
                  <PaginationItem>
                    <PaginationPrevious
                      onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                      className={currentPage === 1 ? 'pointer-events-none opacity-50' : 'cursor-pointer'}
                    />
                  </PaginationItem>
                  {[...Array(totalPages)].map((_, i) => (
                    <PaginationItem key={i + 1}>
                      <PaginationLink
                        onClick={() => setCurrentPage(i + 1)}
                        isActive={currentPage === i + 1}
                        className="cursor-pointer"
                      >
                        {i + 1}
                      </PaginationLink>
                    </PaginationItem>
                  ))}
                  <PaginationItem>
                    <PaginationNext
                      onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
                      className={currentPage === totalPages ? 'pointer-events-none opacity-50' : 'cursor-pointer'}
                    />
                  </PaginationItem>
                </PaginationContent>
              </Pagination>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Campaign Detail Dialog */}
      <Dialog open={showDetailDialog} onOpenChange={setShowDetailDialog}>
        <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{selectedCampaign?.name}</DialogTitle>
            <DialogDescription>
              Campaign details and message status
            </DialogDescription>
          </DialogHeader>
          {selectedCampaign && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Message</Label>
                  <p className="text-sm mt-1">{selectedCampaign.message}</p>
                </div>
                <div>
                  <Label>Target States</Label>
                  <div className="flex flex-wrap gap-1 mt-1">
                    {JSON.parse(selectedCampaign.targetStates).map((state: string) => (
                      <Badge key={state} variant="outline">{state}</Badge>
                    ))}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-4 gap-4">
                <div>
                  <Label>Total Recipients</Label>
                  <p className="text-2xl font-bold">{selectedCampaign.totalRecipients}</p>
                </div>
                <div>
                  <Label>Sent</Label>
                  <p className="text-2xl font-bold text-green-600">{selectedCampaign.sentCount}</p>
                </div>
                <div>
                  <Label>Failed</Label>
                  <p className="text-2xl font-bold text-red-600">{selectedCampaign.failedCount}</p>
                </div>
                <div>
                  <Label>Status</Label>
                  <Badge className={statusColors[selectedCampaign.status as keyof typeof statusColors]}>
                    {selectedCampaign.status}
                  </Badge>
                </div>
              </div>

              <div>
                <Label>Message Details</Label>
                <div className="rounded-md border mt-2">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Customer</TableHead>
                        <TableHead>Phone</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Sent At</TableHead>
                        <TableHead>Message ID</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {selectedCampaign.messages.map((message) => (
                        <TableRow key={message.id}>
                          <TableCell>{message.customerName}</TableCell>
                          <TableCell>{message.customerPhone}</TableCell>
                          <TableCell>
                            <Badge className={
                              message.status === 'sent' ? 'bg-green-100 text-green-800' :
                              message.status === 'failed' ? 'bg-red-100 text-red-800' :
                              'bg-gray-100 text-gray-800'
                            }>
                              {message.status}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            {message.sentAt ? new Date(message.sentAt).toLocaleString() : '-'}
                          </TableCell>
                          <TableCell className="font-mono text-xs">
                            {message.twilioSid || '-'}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}