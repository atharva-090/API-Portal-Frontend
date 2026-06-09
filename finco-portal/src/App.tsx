import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import Dashboard from '@/pages/Dashboard';
import VendorList from '@/pages/VendorList';
import VendorForm from '@/pages/VendorForm';
import VendorDetail from '@/pages/VendorDetail';
import ApiManagement from '@/pages/ApiManagement';
import VendorApiDashboard from '@/pages/VendorApiDashboard';
import ApiForm from '@/pages/ApiForm';
import ApiCanvas from '@/pages/ApiCanvas';
import ReportsUsage from '@/pages/ReportsUsage';
import ReportsLatency from '@/pages/ReportsLatency';
import ReportsCost from '@/pages/ReportsCost';
import ReportsCostSimulator from '@/pages/ReportsCostSimulator';
import ReportsSla from '@/pages/ReportsSla';
import ApiService from '@/pages/ApiService';
import ApiTestPage from '@/pages/ApiTestPage';

const queryClient = new QueryClient({
  defaultOptions: { queries: { retry: 1, refetchOnWindowFocus: false } },
});

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/vendors" element={<VendorList />} />
          <Route path="/vendors/new" element={<VendorForm />} />
          <Route path="/vendors/:id" element={<VendorDetail />} />
          <Route path="/vendors/:id/edit" element={<VendorForm />} />
          <Route path="/service-management" element={<ApiManagement />} />
          <Route path="/service-management/:vendorId" element={<VendorApiDashboard />} />
          <Route path="/service-management/:vendorId/apis/new" element={<ApiForm />} />
          <Route path="/service-management/:vendorId/apis/:id" element={<ApiForm />} />
          <Route path="/service-management/:vendorId/apis/:id/canvas" element={<ApiCanvas />} />
          <Route path="/service-catalog" element={<ApiService />} />
          <Route path="/service-catalog/:apiId" element={<ApiTestPage />} />
          <Route path="/reports" element={<ReportsUsage />} />
          <Route path="/reports/latency" element={<ReportsLatency />} />
          <Route path="/reports/cost" element={<ReportsCost />} />
          <Route path="/reports/cost-simulator" element={<ReportsCostSimulator />} />
          <Route path="/reports/sla" element={<ReportsSla />} />
          <Route path="/settings" element={<div className="p-8 text-gray-500">Settings — Coming Soon</div>} />
        </Routes>
      </BrowserRouter>
    </QueryClientProvider>
  );
}
