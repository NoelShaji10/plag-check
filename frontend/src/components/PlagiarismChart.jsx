import React from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';
import { Bar } from 'react-chartjs-2';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend
);

export const PlagiarismChart = ({ matches }) => {
  if (!matches || matches.length === 0) {
    return (
      <div className="text-center py-8">
        <p className="text-gray-500">No similarity matches found</p>
      </div>
    );
  }

  // Group matches by similarity ranges
  const similarityRanges = [
    { range: '90-100%', min: 0.9, max: 1.0, color: 'rgb(239, 68, 68)' },
    { range: '80-89%', min: 0.8, max: 0.89, color: 'rgb(245, 101, 101)' },
    { range: '70-79%', min: 0.7, max: 0.79, color: 'rgb(251, 146, 60)' },
    { range: '60-69%', min: 0.6, max: 0.69, color: 'rgb(251, 191, 36)' },
    { range: '50-59%', min: 0.5, max: 0.59, color: 'rgb(34, 197, 94)' },
  ];

  const data = similarityRanges.map(range => ({
    range: range.range,
    count: matches.filter(match => match.similarity >= range.min && match.similarity < range.max).length,
    color: range.color
  }));

  const chartData = {
    labels: data.map(item => item.range),
    datasets: [
      {
        label: 'Number of Matches',
        data: data.map(item => item.count),
        backgroundColor: data.map(item => item.color),
        borderColor: data.map(item => item.color),
        borderWidth: 1,
        borderRadius: 4,
        borderSkipped: false,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false,
      },
      title: {
        display: false,
      },
      tooltip: {
        backgroundColor: 'rgba(0, 0, 0, 0.8)',
        titleColor: 'white',
        bodyColor: 'white',
        borderColor: 'rgba(255, 255, 255, 0.1)',
        borderWidth: 1,
        callbacks: {
          label: function(context) {
            const count = context.parsed.y;
            return `${count} match${count !== 1 ? 'es' : ''}`;
          }
        }
      },
    },
    scales: {
      x: {
        grid: {
          display: false,
        },
        ticks: {
          color: '#6B7280',
          font: {
            size: 12,
          },
        },
      },
      y: {
        beginAtZero: true,
        ticks: {
          stepSize: 1,
          color: '#6B7280',
          font: {
            size: 12,
          },
        },
        grid: {
          color: 'rgba(107, 114, 128, 0.1)',
        },
      },
    },
    animation: {
      duration: 1000,
      easing: 'easeInOutQuart',
    },
  };

  return (
    <div className="w-full h-64">
      <Bar data={chartData} options={options} />
    </div>
  );
};
