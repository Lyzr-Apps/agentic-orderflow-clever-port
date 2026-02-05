import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Separator } from '@/components/ui/separator'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Textarea } from '@/components/ui/textarea'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Progress } from '@/components/ui/progress'
import { AlertCircle, Bell, CheckCircle, Clock, Filter, LayoutDashboard, AlertTriangle, Send, BarChart, Settings, Package, FileText, DollarSign, TrendingUp, TrendingDown, Loader2, ArrowRight, Calendar, User } from 'lucide-react'
import { callAIAgent } from '@/utils/aiAgent'
import type { NormalizedAgentResponse } from '@/utils/aiAgent'

// Agent IDs
const AGENT_IDS = {
  coordinator: '6984c576e3872e818824b4c2',
  validation: '6984c4f887b7359b157dbe06',
  credit: '6984c5102309e1f6b8e94ef6',
  inventory: '6984c525fe7be79dde302256',
  invoice: '6984c53a4dfee10d8ebb80c0',
  dispute: '6984c5532309e1f6b8e94ef9',
  human: '6984c59be3872e818824b4c3',
  analytics: '6984c5c187b7359b157dbe0e'
}

// TypeScript interfaces based on actual response schemas
interface ProcessingStage {
  status: string
  agent: string
  result_summary: string
}

interface Escalation {
  stage: string
  reason: string
  severity: string
  requires_human: boolean
}

interface OrderSummary {
  customer_id: string
  total_amount: number
  payment_status: string
  fulfillment_status: string
  invoice_id: string | null
}

interface CoordinatorResult {
  workflow_status: string
  order_id: string
  processing_stages: {
    validation: ProcessingStage
    credit_check: ProcessingStage
    inventory: ProcessingStage
    invoicing: ProcessingStage
    dispute_resolution: ProcessingStage
  }
  escalations: Escalation[]
  order_summary: OrderSummary
  next_actions: string[]
  human_intervention_required: boolean
}

interface AnalyticsMetrics {
  total_orders: number
  orders_processed: number
  orders_in_progress: number
  orders_stuck: number
  average_processing_time: number
  automation_rate: number
  exception_rate: number
}

interface Trend {
  period: string
  metric: string
  value: number
  change: number
}

interface TopIssue {
  issue: string
  count: number
  impact: string
}

interface DrillDownData {
  dispute_breakdown: Array<{ type: string; count: number }>
  stage_performance: Array<{ stage: string; avg_time: number; completion_rate: number }>
  stuck_order_reasons: Array<{ reason: string; count: number }>
}

interface AnalyticsResult {
  query_type: string
  analysis_summary: string
  metrics: AnalyticsMetrics
  trends: Trend[]
  top_issues: TopIssue[]
  recommendations: string[]
  drill_down_data: DrillDownData
  visualization_data: any
}

interface ConversationMessage {
  speaker: string
  message: string
  timestamp: string
}

interface ExceptionDetails {
  stage: string
  issue_description: string
  impact_assessment: string
  urgency: string
}

interface HumanDecision {
  decision_made: boolean
  decision_type: string
  resolution_notes: string
  decision_maker: string | null
}

interface HumanCollaborationResult {
  escalation_id: string
  order_id: string
  escalation_type: string
  context_summary: string
  exception_details: ExceptionDetails
  recommended_experts: string[]
  conversation_history: ConversationMessage[]
  human_decision: HumanDecision
  workflow_actions: string[]
  escalation_resolved: boolean
}

// Mock order data for visualization
interface MockOrder {
  id: string
  customer: string
  value: number
  stage: 'validation' | 'credit' | 'inventory' | 'invoicing' | 'complete' | 'exception'
  status: 'pending' | 'processing' | 'complete' | 'exception'
  timeInStage: number
  createdAt: string
  exception?: {
    type: string
    severity: 'low' | 'medium' | 'high'
    age: number
  }
}

const mockOrders: MockOrder[] = [
  {
    id: 'ORD-10001',
    customer: 'Acme Manufacturing',
    value: 45000,
    stage: 'validation',
    status: 'processing',
    timeInStage: 2,
    createdAt: '2024-02-05T08:00:00Z'
  },
  {
    id: 'ORD-10002',
    customer: 'TechCorp Industries',
    value: 78500,
    stage: 'credit',
    status: 'processing',
    timeInStage: 1.5,
    createdAt: '2024-02-05T09:30:00Z'
  },
  {
    id: 'ORD-10003',
    customer: 'Global Supply Co',
    value: 120000,
    stage: 'inventory',
    status: 'processing',
    timeInStage: 3,
    createdAt: '2024-02-05T07:00:00Z'
  },
  {
    id: 'ORD-10004',
    customer: 'Precision Parts Ltd',
    value: 34000,
    stage: 'invoicing',
    status: 'processing',
    timeInStage: 0.5,
    createdAt: '2024-02-05T11:00:00Z'
  },
  {
    id: 'ORD-10005',
    customer: 'Industrial Solutions',
    value: 95000,
    stage: 'complete',
    status: 'complete',
    timeInStage: 0,
    createdAt: '2024-02-04T14:00:00Z'
  },
  {
    id: 'ORD-10006',
    customer: 'MegaCorp Logistics',
    value: 210000,
    stage: 'exception',
    status: 'exception',
    timeInStage: 6,
    createdAt: '2024-02-04T10:00:00Z',
    exception: {
      type: 'Credit Limit Exceeded',
      severity: 'high',
      age: 6
    }
  },
  {
    id: 'ORD-10007',
    customer: 'Smart Systems Inc',
    value: 52000,
    stage: 'exception',
    status: 'exception',
    timeInStage: 26,
    createdAt: '2024-02-03T08:00:00Z',
    exception: {
      type: 'Inventory Shortage',
      severity: 'high',
      age: 26
    }
  },
  {
    id: 'ORD-10008',
    customer: 'Pacific Manufacturing',
    value: 67000,
    stage: 'exception',
    status: 'exception',
    timeInStage: 4.5,
    createdAt: '2024-02-04T16:00:00Z',
    exception: {
      type: 'Pricing Discrepancy',
      severity: 'medium',
      age: 4.5
    }
  }
]

// Sidebar Navigation Component
function SidebarNav({ activeView, setActiveView, exceptionCount }: {
  activeView: string
  setActiveView: (view: string) => void
  exceptionCount: number
}) {
  return (
    <div className="w-64 bg-[#1a365d] text-white h-screen fixed left-0 top-0 flex flex-col">
      <div className="p-6 border-b border-white/10">
        <h1 className="text-xl font-bold">Order-to-Cash</h1>
        <p className="text-sm text-white/70 mt-1">Automation System</p>
      </div>

      <nav className="flex-1 p-4 space-y-2">
        <button
          onClick={() => setActiveView('workflow')}
          className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
            activeView === 'workflow' ? 'bg-white/20 text-white' : 'text-white/70 hover:bg-white/10'
          }`}
        >
          <LayoutDashboard size={20} />
          <span>Live Workflow</span>
        </button>

        <button
          onClick={() => setActiveView('exceptions')}
          className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
            activeView === 'exceptions' ? 'bg-white/20 text-white' : 'text-white/70 hover:bg-white/10'
          }`}
        >
          <AlertCircle size={20} />
          <span>Exception Queue</span>
          {exceptionCount > 0 && (
            <Badge variant="destructive" className="ml-auto">{exceptionCount}</Badge>
          )}
        </button>

        <button
          onClick={() => setActiveView('analytics')}
          className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
            activeView === 'analytics' ? 'bg-white/20 text-white' : 'text-white/70 hover:bg-white/10'
          }`}
        >
          <BarChart size={20} />
          <span>Analytics</span>
        </button>

        <button
          onClick={() => setActiveView('orders')}
          className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
            activeView === 'orders' ? 'bg-white/20 text-white' : 'text-white/70 hover:bg-white/10'
          }`}
        >
          <FileText size={20} />
          <span>Order Details</span>
        </button>

        <Separator className="my-4 bg-white/10" />

        <button
          className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-white/70 hover:bg-white/10 transition-colors"
        >
          <Settings size={20} />
          <span>Settings</span>
        </button>
      </nav>

      <div className="p-4 border-t border-white/10">
        <div className="flex items-center gap-3 px-4 py-2">
          <div className="w-8 h-8 bg-white/20 rounded-full flex items-center justify-center">
            <User size={16} />
          </div>
          <div>
            <p className="text-sm font-medium">Operations Manager</p>
            <p className="text-xs text-white/70">Admin</p>
          </div>
        </div>
      </div>
    </div>
  )
}

// Header Component
function Header({ exceptionCount }: { exceptionCount: number }) {
  return (
    <header className="h-16 bg-white border-b border-gray-200 fixed top-0 right-0 left-64 z-10 flex items-center justify-between px-6">
      <div className="flex items-center gap-4">
        <h2 className="text-lg font-semibold text-gray-900">Order Processing Dashboard</h2>
      </div>

      <div className="flex items-center gap-4">
        <button className="relative p-2 hover:bg-gray-100 rounded-lg transition-colors">
          <Bell size={20} className="text-gray-600" />
          {exceptionCount > 0 && (
            <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"></span>
          )}
        </button>
        <div className="flex items-center gap-2">
          <Badge variant="outline" className="text-xs">
            <Clock size={12} className="mr-1" />
            {new Date().toLocaleTimeString()}
          </Badge>
        </div>
      </div>
    </header>
  )
}

// Order Card Component for Kanban
function OrderCard({ order, onClick }: { order: MockOrder; onClick: () => void }) {
  const getStatusBadge = () => {
    switch (order.status) {
      case 'complete':
        return <Badge className="bg-green-500">Complete</Badge>
      case 'processing':
        return <Badge className="bg-amber-500">Processing</Badge>
      case 'exception':
        return <Badge variant="destructive">Exception</Badge>
      default:
        return <Badge variant="secondary">Pending</Badge>
    }
  }

  const getTimeClass = () => {
    if (order.timeInStage > 24) return 'text-red-600 font-semibold'
    if (order.timeInStage > 4) return 'text-amber-600 font-medium'
    return 'text-gray-600'
  }

  return (
    <Card className="cursor-pointer hover:shadow-md transition-shadow" onClick={onClick}>
      <CardContent className="p-4">
        <div className="flex items-start justify-between mb-2">
          <span className="font-mono text-sm font-semibold text-[#1a365d]">{order.id}</span>
          {getStatusBadge()}
        </div>
        <p className="text-sm font-medium text-gray-900 mb-1">{order.customer}</p>
        <p className="text-lg font-bold text-gray-900 mb-2">${order.value.toLocaleString()}</p>
        <div className="flex items-center justify-between text-xs">
          <span className={getTimeClass()}>
            <Clock size={12} className="inline mr-1" />
            {order.timeInStage}h in stage
          </span>
        </div>
        {order.exception && (
          <div className="mt-2 pt-2 border-t border-gray-200">
            <p className="text-xs text-red-600 font-medium">{order.exception.type}</p>
          </div>
        )}
      </CardContent>
    </Card>
  )
}

// Live Workflow Dashboard Component
function WorkflowDashboard({ orders, setSelectedOrder, setActiveView }: {
  orders: MockOrder[]
  setSelectedOrder: (order: MockOrder) => void
  setActiveView: (view: string) => void
}) {
  const [filterCustomer, setFilterCustomer] = useState('')
  const [filterStatus, setFilterStatus] = useState('all')

  const filteredOrders = orders.filter(order => {
    const matchesCustomer = !filterCustomer || order.customer.toLowerCase().includes(filterCustomer.toLowerCase())
    const matchesStatus = filterStatus === 'all' || order.status === filterStatus
    return matchesCustomer && matchesStatus
  })

  const getOrdersByStage = (stage: string) => {
    return filteredOrders.filter(o => o.stage === stage)
  }

  const handleOrderClick = (order: MockOrder) => {
    setSelectedOrder(order)
    if (order.status === 'exception') {
      setActiveView('exceptions')
    } else {
      setActiveView('orders')
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-2xl font-bold text-gray-900">Live Workflow Dashboard</h3>
          <p className="text-gray-600 mt-1">Real-time order processing status</p>
        </div>
        <div className="flex gap-3">
          <Input
            placeholder="Filter by customer..."
            value={filterCustomer}
            onChange={(e) => setFilterCustomer(e.target.value)}
            className="w-64"
          />
          <Select value={filterStatus} onValueChange={setFilterStatus}>
            <SelectTrigger className="w-40">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              <SelectItem value="processing">Processing</SelectItem>
              <SelectItem value="exception">Exception</SelectItem>
              <SelectItem value="complete">Complete</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="grid grid-cols-5 gap-4">
        {/* Validation Column */}
        <div className="space-y-3">
          <div className="bg-blue-50 p-3 rounded-lg border border-blue-200">
            <h4 className="font-semibold text-blue-900 text-sm">Validation</h4>
            <p className="text-xs text-blue-700 mt-1">{getOrdersByStage('validation').length} orders</p>
          </div>
          <ScrollArea className="h-[500px]">
            <div className="space-y-3 pr-3">
              {getOrdersByStage('validation').map(order => (
                <OrderCard key={order.id} order={order} onClick={() => handleOrderClick(order)} />
              ))}
            </div>
          </ScrollArea>
        </div>

        {/* Credit Check Column */}
        <div className="space-y-3">
          <div className="bg-purple-50 p-3 rounded-lg border border-purple-200">
            <h4 className="font-semibold text-purple-900 text-sm">Credit Check</h4>
            <p className="text-xs text-purple-700 mt-1">{getOrdersByStage('credit').length} orders</p>
          </div>
          <ScrollArea className="h-[500px]">
            <div className="space-y-3 pr-3">
              {getOrdersByStage('credit').map(order => (
                <OrderCard key={order.id} order={order} onClick={() => handleOrderClick(order)} />
              ))}
            </div>
          </ScrollArea>
        </div>

        {/* Inventory Column */}
        <div className="space-y-3">
          <div className="bg-green-50 p-3 rounded-lg border border-green-200">
            <h4 className="font-semibold text-green-900 text-sm">Inventory</h4>
            <p className="text-xs text-green-700 mt-1">{getOrdersByStage('inventory').length} orders</p>
          </div>
          <ScrollArea className="h-[500px]">
            <div className="space-y-3 pr-3">
              {getOrdersByStage('inventory').map(order => (
                <OrderCard key={order.id} order={order} onClick={() => handleOrderClick(order)} />
              ))}
            </div>
          </ScrollArea>
        </div>

        {/* Invoicing Column */}
        <div className="space-y-3">
          <div className="bg-amber-50 p-3 rounded-lg border border-amber-200">
            <h4 className="font-semibold text-amber-900 text-sm">Invoicing</h4>
            <p className="text-xs text-amber-700 mt-1">{getOrdersByStage('invoicing').length} orders</p>
          </div>
          <ScrollArea className="h-[500px]">
            <div className="space-y-3 pr-3">
              {getOrdersByStage('invoicing').map(order => (
                <OrderCard key={order.id} order={order} onClick={() => handleOrderClick(order)} />
              ))}
            </div>
          </ScrollArea>
        </div>

        {/* Complete Column */}
        <div className="space-y-3">
          <div className="bg-gray-50 p-3 rounded-lg border border-gray-200">
            <h4 className="font-semibold text-gray-900 text-sm">Complete</h4>
            <p className="text-xs text-gray-700 mt-1">{getOrdersByStage('complete').length} orders</p>
          </div>
          <ScrollArea className="h-[500px]">
            <div className="space-y-3 pr-3">
              {getOrdersByStage('complete').map(order => (
                <OrderCard key={order.id} order={order} onClick={() => handleOrderClick(order)} />
              ))}
            </div>
          </ScrollArea>
        </div>
      </div>

      {/* Exception Lane */}
      <div className="mt-6">
        <div className="bg-red-50 p-4 rounded-lg border-2 border-red-300">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <AlertCircle className="text-red-600" />
              <h4 className="font-semibold text-red-900">Exception Queue</h4>
              <Badge variant="destructive">{getOrdersByStage('exception').length}</Badge>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setActiveView('exceptions')}
            >
              View All Exceptions
            </Button>
          </div>
          <div className="grid grid-cols-4 gap-3">
            {getOrdersByStage('exception').map(order => (
              <OrderCard key={order.id} order={order} onClick={() => handleOrderClick(order)} />
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

// Exception Queue Component
function ExceptionQueue({ orders, selectedOrder, setSelectedOrder }: {
  orders: MockOrder[]
  selectedOrder: MockOrder | null
  setSelectedOrder: (order: MockOrder | null) => void
}) {
  const [chatInput, setChatInput] = useState('')
  const [chatLoading, setChatLoading] = useState(false)
  const [chatResponse, setChatResponse] = useState<NormalizedAgentResponse | null>(null)

  const exceptionOrders = orders.filter(o => o.status === 'exception')

  const handleSendMessage = async () => {
    if (!chatInput.trim() || !selectedOrder) return

    setChatLoading(true)
    const result = await callAIAgent(
      `Order ${selectedOrder.id}: ${chatInput}`,
      AGENT_IDS.human
    )
    setChatResponse(result.response)
    setChatLoading(false)
    setChatInput('')
  }

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'high': return 'bg-red-100 text-red-800 border-red-300'
      case 'medium': return 'bg-amber-100 text-amber-800 border-amber-300'
      default: return 'bg-gray-100 text-gray-800 border-gray-300'
    }
  }

  return (
    <div className="grid grid-cols-3 gap-6 h-[calc(100vh-8rem)]">
      {/* Exception List */}
      <div className="col-span-1">
        <Card className="h-full">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <AlertCircle className="text-red-600" />
              Exceptions ({exceptionOrders.length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ScrollArea className="h-[calc(100vh-16rem)]">
              <div className="space-y-3">
                {exceptionOrders.map(order => (
                  <Card
                    key={order.id}
                    className={`cursor-pointer transition-all ${
                      selectedOrder?.id === order.id
                        ? 'ring-2 ring-[#1a365d] bg-blue-50'
                        : 'hover:bg-gray-50'
                    }`}
                    onClick={() => setSelectedOrder(order)}
                  >
                    <CardContent className="p-4">
                      <div className="flex items-start justify-between mb-2">
                        <span className="font-mono text-sm font-semibold">{order.id}</span>
                        <Badge
                          variant="outline"
                          className={getSeverityColor(order.exception?.severity || 'low')}
                        >
                          {order.exception?.severity}
                        </Badge>
                      </div>
                      <p className="font-medium text-sm mb-1">{order.customer}</p>
                      <p className="text-xs text-red-600 font-medium mb-2">
                        {order.exception?.type}
                      </p>
                      <div className="flex items-center justify-between text-xs text-gray-600">
                        <span>${order.value.toLocaleString()}</span>
                        <span>{order.exception?.age}h old</span>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </ScrollArea>
          </CardContent>
        </Card>
      </div>

      {/* Detail Panel with Chat */}
      <div className="col-span-2">
        {selectedOrder ? (
          <div className="h-full flex flex-col gap-4">
            {/* Exception Details */}
            <Card>
              <CardHeader>
                <CardTitle>Exception Details: {selectedOrder.id}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-gray-600">Customer</p>
                    <p className="font-semibold">{selectedOrder.customer}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Order Value</p>
                    <p className="font-semibold">${selectedOrder.value.toLocaleString()}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Exception Type</p>
                    <p className="font-semibold text-red-600">{selectedOrder.exception?.type}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Time in Exception</p>
                    <p className="font-semibold">{selectedOrder.exception?.age} hours</p>
                  </div>
                </div>

                {chatResponse?.result && (
                  <div className="mt-4 p-4 bg-blue-50 rounded-lg border border-blue-200">
                    <h4 className="font-semibold text-blue-900 mb-2">AI Analysis</h4>
                    <p className="text-sm mb-3">
                      {(chatResponse.result as HumanCollaborationResult).context_summary}
                    </p>

                    {(chatResponse.result as HumanCollaborationResult).exception_details && (
                      <div className="space-y-2 mb-3">
                        <div>
                          <p className="text-xs text-gray-600">Issue Description</p>
                          <p className="text-sm">{(chatResponse.result as HumanCollaborationResult).exception_details.issue_description}</p>
                        </div>
                        <div>
                          <p className="text-xs text-gray-600">Impact Assessment</p>
                          <p className="text-sm">{(chatResponse.result as HumanCollaborationResult).exception_details.impact_assessment}</p>
                        </div>
                      </div>
                    )}

                    {(chatResponse.result as HumanCollaborationResult).recommended_experts?.length > 0 && (
                      <div className="mb-3">
                        <p className="text-xs text-gray-600 mb-1">Recommended Experts</p>
                        <div className="flex gap-2">
                          {(chatResponse.result as HumanCollaborationResult).recommended_experts.map((expert, i) => (
                            <Badge key={i} variant="secondary">{expert}</Badge>
                          ))}
                        </div>
                      </div>
                    )}

                    {(chatResponse.result as HumanCollaborationResult).workflow_actions?.length > 0 && (
                      <div>
                        <p className="text-xs text-gray-600 mb-1">Next Actions</p>
                        <ul className="text-sm space-y-1">
                          {(chatResponse.result as HumanCollaborationResult).workflow_actions.map((action, i) => (
                            <li key={i} className="flex items-start gap-2">
                              <ArrowRight size={14} className="mt-0.5 flex-shrink-0" />
                              <span>{action}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                )}

                <div className="flex gap-2 pt-2">
                  <Button className="bg-green-600 hover:bg-green-700">
                    <CheckCircle size={16} className="mr-2" />
                    Approve
                  </Button>
                  <Button variant="destructive">
                    <AlertCircle size={16} className="mr-2" />
                    Reject
                  </Button>
                  <Button variant="outline">Override</Button>
                  <Button variant="outline">Request Info</Button>
                </div>
              </CardContent>
            </Card>

            {/* Chat Interface */}
            <Card className="flex-1 flex flex-col">
              <CardHeader>
                <CardTitle className="text-base">Human Collaboration Agent</CardTitle>
              </CardHeader>
              <CardContent className="flex-1 flex flex-col">
                <ScrollArea className="flex-1 mb-4 p-4 bg-gray-50 rounded-lg border">
                  <div className="space-y-3">
                    {chatResponse?.result && (chatResponse.result as HumanCollaborationResult).conversation_history?.map((msg, i) => (
                      <div key={i} className={`flex ${msg.speaker === 'agent' ? 'justify-start' : 'justify-end'}`}>
                        <div className={`max-w-[80%] p-3 rounded-lg ${
                          msg.speaker === 'agent'
                            ? 'bg-white border border-gray-200'
                            : 'bg-[#1a365d] text-white'
                        }`}>
                          <p className="text-sm">{msg.message}</p>
                          <p className="text-xs opacity-70 mt-1">
                            {new Date(msg.timestamp).toLocaleTimeString()}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </ScrollArea>

                <div className="flex gap-2">
                  <Textarea
                    placeholder="Ask for guidance or provide context..."
                    value={chatInput}
                    onChange={(e) => setChatInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && !e.shiftKey) {
                        e.preventDefault()
                        handleSendMessage()
                      }
                    }}
                    className="flex-1 min-h-[60px]"
                    disabled={chatLoading}
                  />
                  <Button
                    onClick={handleSendMessage}
                    disabled={chatLoading || !chatInput.trim()}
                    className="bg-[#1a365d] hover:bg-[#2d4a7c]"
                  >
                    {chatLoading ? (
                      <Loader2 className="animate-spin" size={20} />
                    ) : (
                      <Send size={20} />
                    )}
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        ) : (
          <Card className="h-full flex items-center justify-center">
            <CardContent className="text-center">
              <AlertCircle size={48} className="text-gray-400 mx-auto mb-4" />
              <p className="text-gray-600">Select an exception to view details</p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  )
}

// Analytics Dashboard Component
function AnalyticsDashboard() {
  const [analyticsQuery, setAnalyticsQuery] = useState('')
  const [analyticsLoading, setAnalyticsLoading] = useState(false)
  const [analyticsResponse, setAnalyticsResponse] = useState<NormalizedAgentResponse | null>(null)

  const handleAnalyticsQuery = async () => {
    if (!analyticsQuery.trim()) return

    setAnalyticsLoading(true)
    const result = await callAIAgent(analyticsQuery, AGENT_IDS.analytics)
    setAnalyticsResponse(result.response)
    setAnalyticsLoading(false)
  }

  const analyticsData: AnalyticsResult | null = analyticsResponse?.result as AnalyticsResult | null

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-2xl font-bold text-gray-900">Analytics Dashboard</h3>
        <p className="text-gray-600 mt-1">Comprehensive order processing metrics and insights</p>
      </div>

      {/* KPI Tiles */}
      <div className="grid grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-2">
              <p className="text-sm text-gray-600">Total Orders</p>
              <Package className="text-[#1a365d]" size={20} />
            </div>
            <p className="text-3xl font-bold text-gray-900">
              {analyticsData?.metrics.total_orders.toLocaleString() || '12,500'}
            </p>
            <p className="text-xs text-green-600 mt-1 flex items-center">
              <TrendingUp size={12} className="mr-1" />
              +2.8% from last month
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-2">
              <p className="text-sm text-gray-600">Avg Processing Time</p>
              <Clock className="text-[#1a365d]" size={20} />
            </div>
            <p className="text-3xl font-bold text-gray-900">
              {analyticsData?.metrics.average_processing_time || '42'}h
            </p>
            <p className="text-xs text-green-600 mt-1 flex items-center">
              <TrendingDown size={12} className="mr-1" />
              -1.2% improvement
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-2">
              <p className="text-sm text-gray-600">Automation Rate</p>
              <CheckCircle className="text-[#1a365d]" size={20} />
            </div>
            <p className="text-3xl font-bold text-gray-900">
              {analyticsData?.metrics.automation_rate || '87.3'}%
            </p>
            <p className="text-xs text-gray-600 mt-1">
              {analyticsData?.metrics.orders_processed.toLocaleString() || '12,030'} automated
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-2">
              <p className="text-sm text-gray-600">Stuck Orders</p>
              <AlertCircle className="text-red-600" size={20} />
            </div>
            <p className="text-3xl font-bold text-gray-900">
              {analyticsData?.metrics.orders_stuck || '130'}
            </p>
            <p className="text-xs text-red-600 mt-1">
              {analyticsData?.metrics.exception_rate || '3.1'}% exception rate
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-2 gap-6">
        {/* Top Issues */}
        <Card>
          <CardHeader>
            <CardTitle>Top Issues</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {(analyticsData?.top_issues || [
                { issue: 'Invoice mismatch', count: 56, impact: 'Delayed processing' },
                { issue: 'Document missing', count: 39, impact: 'Manual review required' },
                { issue: 'System timeout', count: 22, impact: 'Temporary holds' }
              ]).map((issue, i) => (
                <div key={i} className="space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">{issue.issue}</span>
                    <Badge variant="secondary">{issue.count}</Badge>
                  </div>
                  <p className="text-xs text-gray-600">{issue.impact}</p>
                  <Progress value={(issue.count / 100) * 100} className="h-2" />
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Stage Performance */}
        <Card>
          <CardHeader>
            <CardTitle>Stage Performance</CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Stage</TableHead>
                  <TableHead>Avg Time</TableHead>
                  <TableHead>Completion %</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {(analyticsData?.drill_down_data.stage_performance || [
                  { stage: 'Order Entry', avg_time: 10, completion_rate: 98.5 },
                  { stage: 'Invoicing', avg_time: 18, completion_rate: 96.2 },
                  { stage: 'Fulfillment', avg_time: 14, completion_rate: 97.8 }
                ]).map((stage, i) => (
                  <TableRow key={i}>
                    <TableCell className="font-medium">{stage.stage}</TableCell>
                    <TableCell>{stage.avg_time}h</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Progress value={stage.completion_rate} className="h-2 flex-1" />
                        <span className="text-sm">{stage.completion_rate}%</span>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>

      {/* Dispute Breakdown & Stuck Order Reasons */}
      <div className="grid grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Dispute Breakdown</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {(analyticsData?.drill_down_data.dispute_breakdown || [
                { type: 'Pricing', count: 17 },
                { type: 'Delivery', count: 24 },
                { type: 'Quality', count: 11 }
              ]).map((dispute, i) => (
                <div key={i} className="flex items-center justify-between">
                  <span className="text-sm">{dispute.type}</span>
                  <div className="flex items-center gap-2">
                    <Progress value={(dispute.count / 50) * 100} className="h-2 w-32" />
                    <Badge variant="outline">{dispute.count}</Badge>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Stuck Order Reasons</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {(analyticsData?.drill_down_data.stuck_order_reasons || [
                { reason: 'Approval pending', count: 55 },
                { reason: 'Data validation', count: 42 },
                { reason: 'Payment exception', count: 33 }
              ]).map((reason, i) => (
                <div key={i} className="flex items-center justify-between">
                  <span className="text-sm">{reason.reason}</span>
                  <div className="flex items-center gap-2">
                    <Progress value={(reason.count / 100) * 100} className="h-2 w-32" />
                    <Badge variant="outline">{reason.count}</Badge>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recommendations */}
      {analyticsData?.recommendations && (
        <Card>
          <CardHeader>
            <CardTitle>AI Recommendations</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2">
              {analyticsData.recommendations.map((rec, i) => (
                <li key={i} className="flex items-start gap-2 text-sm">
                  <CheckCircle size={16} className="text-green-600 mt-0.5 flex-shrink-0" />
                  <span>{rec}</span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      )}

      {/* Ask Analytics Chat */}
      <Card>
        <CardHeader>
          <CardTitle>Ask Analytics Agent</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex gap-2">
            <Input
              placeholder="Ask about trends, metrics, or get insights..."
              value={analyticsQuery}
              onChange={(e) => setAnalyticsQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  handleAnalyticsQuery()
                }
              }}
              className="flex-1"
              disabled={analyticsLoading}
            />
            <Button
              onClick={handleAnalyticsQuery}
              disabled={analyticsLoading || !analyticsQuery.trim()}
              className="bg-[#1a365d] hover:bg-[#2d4a7c]"
            >
              {analyticsLoading ? (
                <Loader2 className="animate-spin" size={20} />
              ) : (
                <Send size={20} />
              )}
            </Button>
          </div>

          {analyticsResponse && (
            <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
              <p className="text-sm font-medium mb-2">Analysis Summary</p>
              <p className="text-sm">{analyticsData?.analysis_summary}</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

// Order Detail View Component
function OrderDetailView({ order }: { order: MockOrder | null }) {
  const [coordinatorResponse, setCoordinatorResponse] = useState<NormalizedAgentResponse | null>(null)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (order) {
      loadOrderDetails()
    }
  }, [order?.id])

  const loadOrderDetails = async () => {
    if (!order) return
    setLoading(true)
    const result = await callAIAgent(
      `Get details for order ${order.id}`,
      AGENT_IDS.coordinator
    )
    setCoordinatorResponse(result.response)
    setLoading(false)
  }

  if (!order) {
    return (
      <Card className="h-full flex items-center justify-center">
        <CardContent className="text-center">
          <FileText size={48} className="text-gray-400 mx-auto mb-4" />
          <p className="text-gray-600">Select an order from the workflow to view details</p>
        </CardContent>
      </Card>
    )
  }

  const orderData: CoordinatorResult | null = coordinatorResponse?.result as CoordinatorResult | null

  const getStageStatus = (stage: ProcessingStage) => {
    switch (stage.status) {
      case 'completed':
      case 'success':
        return <Badge className="bg-green-500">Complete</Badge>
      case 'failed':
        return <Badge variant="destructive">Failed</Badge>
      case 'pending':
        return <Badge variant="secondary">Pending</Badge>
      case 'processing':
        return <Badge className="bg-amber-500">Processing</Badge>
      default:
        return <Badge variant="outline">{stage.status}</Badge>
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-2xl font-bold text-gray-900">Order Details: {order.id}</h3>
          <p className="text-gray-600 mt-1">{order.customer}</p>
        </div>
        <div className="flex gap-3">
          <Badge variant="outline" className="text-base px-3 py-1">
            ${order.value.toLocaleString()}
          </Badge>
          {order.status === 'complete' && <Badge className="bg-green-500 text-base px-3 py-1">Complete</Badge>}
          {order.status === 'processing' && <Badge className="bg-amber-500 text-base px-3 py-1">Processing</Badge>}
          {order.status === 'exception' && <Badge variant="destructive" className="text-base px-3 py-1">Exception</Badge>}
        </div>
      </div>

      {loading ? (
        <Card>
          <CardContent className="p-12 flex items-center justify-center">
            <Loader2 className="animate-spin text-[#1a365d]" size={32} />
          </CardContent>
        </Card>
      ) : (
        <>
          {/* Timeline */}
          <Card>
            <CardHeader>
              <CardTitle>Order Journey Timeline</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="relative">
                <div className="absolute left-8 top-0 bottom-0 w-0.5 bg-gray-200"></div>
                <div className="space-y-6">
                  {orderData?.processing_stages && Object.entries(orderData.processing_stages).map(([key, stage], i) => (
                    <div key={key} className="relative flex items-start gap-4 pl-4">
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center z-10 ${
                        stage.status === 'completed' || stage.status === 'success'
                          ? 'bg-green-500'
                          : stage.status === 'failed'
                          ? 'bg-red-500'
                          : stage.status === 'processing'
                          ? 'bg-amber-500'
                          : 'bg-gray-300'
                      }`}>
                        {(stage.status === 'completed' || stage.status === 'success') && (
                          <CheckCircle size={16} className="text-white" />
                        )}
                        {stage.status === 'failed' && (
                          <AlertCircle size={16} className="text-white" />
                        )}
                        {stage.status === 'processing' && (
                          <Clock size={16} className="text-white" />
                        )}
                      </div>
                      <div className="flex-1 pb-6">
                        <div className="flex items-center gap-2 mb-1">
                          <h4 className="font-semibold capitalize">{key.replace('_', ' ')}</h4>
                          {getStageStatus(stage)}
                        </div>
                        <p className="text-sm text-gray-600 mb-1">{stage.agent}</p>
                        <p className="text-sm">{stage.result_summary}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Escalations */}
          {orderData?.escalations && orderData.escalations.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <AlertTriangle className="text-amber-600" />
                  Escalation History
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {orderData.escalations.map((esc, i) => (
                    <div key={i} className="p-4 bg-amber-50 border border-amber-200 rounded-lg">
                      <div className="flex items-start justify-between mb-2">
                        <div>
                          <p className="font-semibold capitalize">{esc.stage} Stage</p>
                          <p className="text-sm text-gray-600">{esc.reason}</p>
                        </div>
                        <Badge variant={esc.severity === 'high' ? 'destructive' : 'secondary'}>
                          {esc.severity}
                        </Badge>
                      </div>
                      {esc.requires_human && (
                        <Badge variant="outline" className="mt-2">
                          <User size={12} className="mr-1" />
                          Human Review Required
                        </Badge>
                      )}
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Order Summary */}
          <div className="grid grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Order Summary</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div>
                  <p className="text-sm text-gray-600">Customer ID</p>
                  <p className="font-semibold">{orderData?.order_summary.customer_id || order.customer}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Total Amount</p>
                  <p className="font-semibold text-lg">
                    ${(orderData?.order_summary.total_amount || order.value).toLocaleString()}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Payment Status</p>
                  <Badge variant="outline">{orderData?.order_summary.payment_status || 'pending'}</Badge>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Fulfillment Status</p>
                  <Badge variant="outline">{orderData?.order_summary.fulfillment_status || 'processing'}</Badge>
                </div>
                {orderData?.order_summary.invoice_id && (
                  <div>
                    <p className="text-sm text-gray-600">Invoice ID</p>
                    <p className="font-mono text-sm">{orderData.order_summary.invoice_id}</p>
                  </div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Next Actions</CardTitle>
              </CardHeader>
              <CardContent>
                {orderData?.next_actions && orderData.next_actions.length > 0 ? (
                  <ul className="space-y-2">
                    {orderData.next_actions.map((action, i) => (
                      <li key={i} className="flex items-start gap-2 text-sm">
                        <ArrowRight size={16} className="mt-0.5 flex-shrink-0 text-[#1a365d]" />
                        <span>{action}</span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-sm text-gray-600">No pending actions</p>
                )}

                {orderData?.human_intervention_required && (
                  <div className="mt-4 p-3 bg-amber-50 border border-amber-200 rounded-lg">
                    <p className="text-sm font-semibold text-amber-900 flex items-center gap-2">
                      <AlertTriangle size={16} />
                      Human Intervention Required
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </>
      )}
    </div>
  )
}

// Main Component
export default function Home() {
  const [activeView, setActiveView] = useState('workflow')
  const [selectedOrder, setSelectedOrder] = useState<MockOrder | null>(null)

  const exceptionCount = mockOrders.filter(o => o.status === 'exception').length

  return (
    <div className="min-h-screen bg-gray-50">
      <SidebarNav
        activeView={activeView}
        setActiveView={setActiveView}
        exceptionCount={exceptionCount}
      />

      <Header exceptionCount={exceptionCount} />

      <main className="ml-64 mt-16 p-6">
        {activeView === 'workflow' && (
          <WorkflowDashboard
            orders={mockOrders}
            setSelectedOrder={setSelectedOrder}
            setActiveView={setActiveView}
          />
        )}

        {activeView === 'exceptions' && (
          <ExceptionQueue
            orders={mockOrders}
            selectedOrder={selectedOrder}
            setSelectedOrder={setSelectedOrder}
          />
        )}

        {activeView === 'analytics' && (
          <AnalyticsDashboard />
        )}

        {activeView === 'orders' && (
          <OrderDetailView order={selectedOrder} />
        )}
      </main>
    </div>
  )
}
