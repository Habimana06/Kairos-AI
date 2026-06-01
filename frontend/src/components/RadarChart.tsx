"use client";

import {
  Radar,
  RadarChart as RRadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  ResponsiveContainer,
} from "recharts";

export function CategoryRadar({
  data,
}: {
  data: { skills: number; experience: number; education: number; extras: number; soft_skills: number };
}) {
  const chartData = [
    { subject: "Skills", A: data.skills },
    { subject: "Experience", A: data.experience },
    { subject: "Education", A: data.education },
    { subject: "Extras", A: data.extras },
    { subject: "Soft skills", A: data.soft_skills },
  ];
  const maxVal = Math.max(40, ...chartData.map((d) => d.A), 1);

  return (
    <div className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <RRadarChart data={chartData} cx="50%" cy="50%" outerRadius="70%">
          <PolarGrid stroke="#e8eef6" />
          <PolarAngleAxis dataKey="subject" tick={{ fill: "#4a74a8", fontSize: 11 }} />
          <PolarRadiusAxis
            angle={30}
            domain={[0, maxVal]}
            tick={{ fill: "#9fb8d6", fontSize: 10 }}
          />
          <Radar
            name="Weighted slice"
            dataKey="A"
            stroke="#10b981"
            fill="#10b981"
            fillOpacity={0.35}
          />
        </RRadarChart>
      </ResponsiveContainer>
    </div>
  );
}
