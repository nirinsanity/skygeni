import React, { useEffect, useRef } from 'react';
import * as d3 from 'd3';

interface BarChartMicroProps {
    data: number[];
    color?: string;
    height?: number;
}

const BarChartMicro: React.FC<BarChartMicroProps> = ({ data, color = "#2196f3", height = 40 }) => {
    const svgRef = useRef<SVGSVGElement>(null);

    useEffect(() => {
        if (!svgRef.current) return;

        const svg = d3.select(svgRef.current);
        svg.selectAll("*").remove();

        const width = svgRef.current.clientWidth;
        const margin = { top: 2, right: 0, bottom: 2, left: 0 };

        const x = d3.scaleBand()
            .domain(d3.range(data.length).map(String))
            .range([margin.left, width - margin.right])
            .padding(0.1);

        const y = d3.scaleLinear()
            .domain([0, d3.max(data) ?? 100])
            .range([height - margin.bottom, margin.top]);

        svg.selectAll("rect")
            .data(data)
            .enter()
            .append("rect")
            .attr("x", (_, i) => x(String(i)) || 0)
            .attr("y", d => y(d))
            .attr("width", x.bandwidth())
            .attr("height", d => y(0) - y(d))
            .attr("fill", color);

    }, [data, color, height]);

    return <svg ref={svgRef} width="100%" height={height} style={{ display: 'block' }} />;
};

export default BarChartMicro;
