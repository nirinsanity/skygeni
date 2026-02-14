import React, { useEffect, useRef } from 'react';
import * as d3 from 'd3';
import { Typography, Box } from '@mui/material';

interface TrendData {
  month: string;
  revenue: number;
  target: number;
}

interface TrendMainChartProps {
    data?: TrendData[];
}

const TrendMainChart: React.FC<TrendMainChartProps> = ({ data }) => {
  const svgRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    if (!svgRef.current || !data || data.length === 0) return;

    const svg = d3.select(svgRef.current);
    svg.selectAll("*").remove();

    const margin = { top: 20, right: 30, bottom: 30, left: 40 };
    const width = svgRef.current.clientWidth - margin.left - margin.right;
    const height = 250 - margin.top - margin.bottom;

    const g = svg.append("g")
      .attr("transform", `translate(${margin.left},${margin.top})`);

    const x = d3.scaleBand()
      .domain(data.map(d => d.month))
      .range([0, width])
      .padding(0.3);

    const maxVal = d3.max(data, d => Math.max(d.revenue, d.target)) || 0;
    const y = d3.scaleLinear()
      .domain([0, maxVal * 1.1]) // Add 10% padding
      .range([height, 0]);

    // Gridlines
    g.append("g")
      .attr("class", "grid")
      .call(d3.axisLeft(y)
          .tickSize(-width)
          .tickFormat(() => "")
      )
      .attr("stroke-opacity", 0.1);

    // X Axis
    g.append("g")
      .attr("transform", `translate(0,${height})`)
      .call(d3.axisBottom(x))
      .selectAll("text")
      .style("font-size", "12px")
      .style("fill", "#666");
      
    g.select(".domain").attr("stroke", "#ddd");

    // Y Axis (Custom minimal)
    g.append("g")
        .call(d3.axisLeft(y).ticks(4).tickFormat(d => {
            if (typeof d === 'number') {
                if (d >= 1000000) return (d / 1000000).toFixed(1) + "M";
                if (d >= 1000) return (d / 1000).toFixed(0) + "k";
            }
            return String(d);
        }).tickSize(0))
        .select(".domain").remove();

    // Bars
    g.selectAll(".bar")
      .data(data)
      .enter().append("rect")
      .attr("class", "bar")
      .attr("x", d => x(d.month) || 0)
      .attr("y", d => y(d.revenue))
      .attr("width", x.bandwidth())
      .attr("height", d => height - y(d.revenue))
      .attr("fill", "#1976d2");

    // Line
    const line = d3.line<TrendData>()
      .x(d => (x(d.month) || 0) + x.bandwidth() / 2)
      .y(d => y(d.target))
      .curve(d3.curveMonotoneX);

    g.append("path")
      .datum(data)
      .attr("fill", "none")
      .attr("stroke", "#ff9800")
      .attr("stroke-width", 2)
      .attr("d", line);

    // Line dots
    g.selectAll(".dot")
      .data(data)
      .enter().append("circle")
      .attr("cx", d => (x(d.month) || 0) + x.bandwidth() / 2)
      .attr("cy", d => y(d.target))
      .attr("r", 4)
      .attr("fill", "#fff")
      .attr("stroke", "#ff9800")
      .attr("stroke-width", 2);

  }, [data]);

  return (
    <Box>
      <Typography variant="h6" gutterBottom>
        Revenue Trend <Typography component="span" variant="body2" color="text.secondary">(Last 6 Months)</Typography>
      </Typography>
      <div style={{ width: '100%', height: '250px' }}>
          <svg ref={svgRef} width="100%" height="100%" />
      </div>
    </Box>
  );
};

export default TrendMainChart;
