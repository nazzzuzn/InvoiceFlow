import { formatXlm } from '../utils/format'

export default function Dashboard({ stats }) {
  return (
    <div className="dashboard">
      <div className="stat-card">
        <span className="stat-label">Toplam Fatura</span>
        <span className="stat-value">{stats.total}</span>
      </div>
      <div className="stat-card stat-paid">
        <span className="stat-label">Ödendi</span>
        <span className="stat-value">{stats.paid}</span>
      </div>
      <div className="stat-card stat-pending">
        <span className="stat-label">Bekliyor</span>
        <span className="stat-value">{stats.pending}</span>
      </div>
      <div className="stat-card stat-overdue">
        <span className="stat-label">Gecikmiş</span>
        <span className="stat-value">{stats.overdue}</span>
      </div>
      <div className="stat-card stat-revenue">
        <span className="stat-label">Toplam Gelir</span>
        <span className="stat-value">{formatXlm(stats.totalRevenueXlm)}</span>
      </div>
    </div>
  )
}
