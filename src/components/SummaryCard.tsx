interface SummaryCardProps {
  title: string;
  amount: string;
  icon: React.ReactNode;
  trend: 'positive' | 'negative';
  bgColor: string;
}

export default function SummaryCard({ title, amount, icon, trend, bgColor }: SummaryCardProps) {
  return (
    <div className={`bg-gradient-to-br ${bgColor} rounded-2xl shadow-xl p-6 text-white transform hover:scale-105 transition-transform duration-300`}>
      <div className="flex items-center justify-between mb-4">
        <div className="bg-white/20 backdrop-blur-sm rounded-xl p-3">
          {icon}
        </div>
      </div>
      <h3 className="text-white/90 text-sm font-medium mb-2">{title}</h3>
      <p className="text-3xl sm:text-4xl font-bold mb-1">{amount}</p>
    </div>
  );
}
