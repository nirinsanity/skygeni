import React, { useEffect, useRef } from 'react';
import * as d3 from 'd3';

interface SparkLineProps {
  data: number[];
  color?: string;
  height?: number;
  curve?: 'linear' | 'smooth';
}

const SparkLine: React.FC<SparkLineProps> = ({ 
  data, 
  color = "#90caf9", 
  height = 40, 
  curve = 'linear' 
}) => {
  const svgRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    if (!svgRef.current) return;

    const svg = d3.select(svgRef.current);
    svg.selectAll("*").remove();

    const width = svgRef.current.clientWidth;
    const margin = { top: 2, right: 0, bottom: 2, left: 0 };

    const x = d3.scaleLinear()
      .domain([0, data.length - 1])
      .range([margin.left, width - margin.right]);

    const y = d3.scaleLinear()
      .domain([d3.min(data) || 0, d3.max(data) || 1])
      .range([height - margin.bottom, margin.top]);

    const curveFactory = curve === 'smooth' ? d3.curveMonotoneX : d3.curveLinear;

    const area = d3.area<number>()
      .x((_, i) => x(i))
      .y0(height - margin.bottom)
      .y1(d => y(d))
      .curve(curveFactory);

    const line = d3.line<number>()
        .x((_, i) => x(i))
        .y(d => y(d))
        .curve(curveFactory);


    svg.append("path")
      .datum(data)
      .attr("fill", color)
      .attr("opacity", 0.3)
      .attr("d", area);

    svg.append("path")
      .datum(data)
      .attr("fill", "none")
      .attr("stroke", color)
      .attr("stroke-width", 1.5)
      .attr("d", line);

  }, [data, color, height, curve]);

  return <svg ref={svgRef} width="100%" height={height} style={{ display: 'block' }} />;
};

export default SparkLine;
