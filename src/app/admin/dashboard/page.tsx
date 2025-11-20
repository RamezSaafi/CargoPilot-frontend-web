'use client';

import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { 
  Activity, 
  CheckCircle2, 
  AlertTriangle, 
  Fuel, 
  TrendingUp,
  Clock,
  PieChart as PieIcon
} from 'lucide-react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  Legend
} from 'recharts';

// Colors for the Pie Chart slices
const COLORS = ['#2563EB', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6'];

export default function DashboardPage() {
  // 1. Fetch Analytics Data using your API Client
  const { data, isLoading, error } = useQuery({
    queryKey: ['dashboardAnalytics'],
    queryFn: api.dashboard.getAnalytics,
    // Refresh data every 5 minutes automatically
    staleTime: 1000 * 60 * 5, 
  });

  // 2. Loading State
  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center h-[80vh]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mb-4"></div>
        <p className="text-gray-500 text-sm">Chargement des données analytiques...</p>
      </div>
    );
  }
  
  // 3. Error State
  if (error) {
    return (
      <div className="p-6 bg-red-50 border border-red-200 rounded-lg text-red-700">
        <h3 className="font-bold text-lg">Erreur de chargement</h3>
        <p>Impossible de récupérer les données du tableau de bord. Veuillez réessayer plus tard.</p>
      </div>
    );
  }

  // Destructure the data safely (we know it exists now)
  const { kpis, missionsGlobales, expenseStatistics, tempsMoyenMission } = data!;

  return (
    <div className="space-y-8 pb-10">
      
      {/* Header */}
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Tableau de bord</h1>
          <p className="text-gray-500 mt-1">Vue d'ensemble de la performance logistique.</p>
        </div>
        <div className="text-sm text-gray-400">
          Dernière mise à jour: {new Date().toLocaleTimeString()}
        </div>
      </div>

      {/* KPI Cards Row */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <KpiCard 
          title="Missions en cours" 
          value={kpis.missionsEnCours} 
          icon={<Activity className="h-6 w-6 text-blue-600" />} 
          color="bg-blue-100"
        />
        <KpiCard 
          title="Missions Terminées" 
          value={kpis.missionsTerminees} 
          icon={<CheckCircle2 className="h-6 w-6 text-green-600" />} 
          color="bg-green-100"
        />
        <KpiCard 
          title="Incidents Signalés" 
          value={kpis.incidentsSignales} 
          icon={<AlertTriangle className="h-6 w-6 text-red-600" />} 
          color="bg-red-100"
        />
        <KpiCard 
          title="Conso. Moyenne" 
          value={`${kpis.moyenneConsommation} L/100km`} 
          icon={<Fuel className="h-6 w-6 text-orange-600" />} 
          color="bg-orange-100"
        />
      </div>

      {/* Charts Row 1: Bar Chart + Pie Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* Bar Chart: Activity Last 7 Days */}
        <ChartContainer title="Missions (7 derniers jours)" icon={<TrendingUp className="mr-2 h-5 w-5 text-blue-600" />}>
          {missionsGlobales.length > 0 ? (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={missionsGlobales}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" vertical={false} />
                <XAxis 
                  dataKey="date" 
                  fontSize={12} 
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={(val) => new Date(val).toLocaleDateString('fr-FR', {weekday: 'short'})} 
                />
                <YAxis fontSize={12} tickLine={false} axisLine={false} />
                <Tooltip 
                    contentStyle={{ backgroundColor: '#fff', borderRadius: '8px', border: '1px solid #eee', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                    labelFormatter={(label) => new Date(label).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' })}
                    cursor={{fill: '#f9fafb'}}
                />
                <Legend wrapperStyle={{ paddingTop: '20px' }} />
                <Bar dataKey="missionsRealisees" name="Réalisées" fill="#3b82f6" radius={[4, 4, 0, 0]} barSize={40} />
                <Bar dataKey="missionsEnRetard" name="En Retard" fill="#ef4444" radius={[4, 4, 0, 0]} barSize={40} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <EmptyState message="Aucune donnée récente" />
          )}
        </ChartContainer>

        {/* Pie Chart: Expenses */}
        <ChartContainer title="Répartition des Dépenses" icon={<PieIcon className="mr-2 h-5 w-5 text-orange-600" />}>
          {expenseStatistics.length > 0 ? (
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={expenseStatistics}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="percentage"
                  nameKey="category"
                >
                  {expenseStatistics.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip 
                  formatter={(value: number) => `${value}%`}
                  contentStyle={{ backgroundColor: '#fff', borderRadius: '8px', border: '1px solid #eee' }}
                />
                <Legend 
                  layout="vertical" 
                  verticalAlign="middle" 
                  align="right"
                  wrapperStyle={{ fontSize: '12px' }}
                />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <EmptyState message="Aucune dépense enregistrée" />
          )}
        </ChartContainer>
      </div>

      {/* Charts Row 2: Line Chart (Performance) */}
      <div className="grid grid-cols-1 gap-8">
         <ChartContainer title="Durée Moyenne des Missions (par mois)" icon={<Clock className="mr-2 h-5 w-5 text-purple-600" />}>
          {tempsMoyenMission.length > 0 ? (
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={tempsMoyenMission}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" vertical={false} />
                <XAxis dataKey="month" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis fontSize={12} tickLine={false} axisLine={false} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#fff', borderRadius: '8px', border: '1px solid #eee' }}
                  formatter={(value: number) => [`${value} min`, 'Durée moyenne']}
                />
                <Line 
                  type="monotone" 
                  dataKey="averageDurationMinutes" 
                  stroke="#8b5cf6" 
                  strokeWidth={3} 
                  dot={{ r: 4, fill: '#8b5cf6', strokeWidth: 2, stroke: '#fff' }} 
                  activeDot={{ r: 6 }}
                />
              </LineChart>
            </ResponsiveContainer>
          ) : (
            <EmptyState message="Historique insuffisant" />
          )}
        </ChartContainer>
      </div>
    </div>
  );
}

// --- Helper Components (Internal) ---

function KpiCard({ title, value, icon, color }: { title: string; value: string | number; icon: React.ReactNode; color: string }) {
  return (
    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex items-center transition-all hover:shadow-md">
      <div className={`p-4 rounded-full mr-4 ${color}`}>
        {icon}
      </div>
      <div>
        <p className="text-sm font-medium text-gray-500 uppercase tracking-wide">{title}</p>
        <p className="text-2xl font-extrabold text-gray-900 mt-1">{value}</p>
      </div>
    </div>
  );
}

function ChartContainer({ title, icon, children }: { title: string, icon: React.ReactNode, children: React.ReactNode }) {
  return (
    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex flex-col h-96">
      <h3 className="text-lg font-bold text-gray-800 mb-6 flex items-center">
        {icon}
        {title}
      </h3>
      <div className="flex-1 w-full min-h-0">
        {children}
      </div>
    </div>
  );
}

function EmptyState({ message }: { message: string }) {
  return (
    <div className="h-full w-full flex flex-col items-center justify-center text-gray-400">
      <div className="bg-gray-50 p-4 rounded-full mb-3">
        <Activity className="h-6 w-6 text-gray-300" />
      </div>
      <p className="text-sm font-medium">{message}</p>
    </div>
  );
}