import React, { useEffect, useRef } from "react";
import * as d3 from "d3";
import { NotesViewNote } from "./NotesView";
import { X } from "lucide-react";

export function KnowledgeGraphModal({
  isOpen,
  onClose,
  notes,
  onSelect
}: {
  isOpen: boolean;
  onClose: () => void;
  notes: NotesViewNote[];
  onSelect: (note: NotesViewNote) => void;
}) {
  const svgRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    if (!isOpen || !svgRef.current) return;

    const width = 800;
    const height = 600;

    const svg = d3.select(svgRef.current);
    svg.selectAll("*").remove();

    // Prepare data
    const nodes = notes.map(n => ({ id: n.id, title: n.title || 'Untitled', group: 1 }));
    const links: any[] = [];
    
    notes.forEach(n => {
      if (n.parentId) {
        links.push({ source: n.id, target: n.parentId, type: 'parent' });
      }
      if (n.content && n.title) {
         notes.forEach(other => {
            if (other.id !== n.id && other.title && n.content.includes(other.title)) {
               links.push({ source: n.id, target: other.id, type: 'reference' });
            }
         });
      }
    });

    const simulation = d3.forceSimulation(nodes as any)
      .force("link", d3.forceLink(links).id((d: any) => d.id).distance(100))
      .force("charge", d3.forceManyBody().strength(-300))
      .force("center", d3.forceCenter(width / 2, height / 2));

    const link = svg.append("g")
      .attr("stroke", "#999")
      .attr("stroke-opacity", 0.6)
      .selectAll("line")
      .data(links)
      .join("line")
      .attr("stroke-width", d => d.type === 'parent' ? 2 : 1)
      .attr("stroke-dasharray", d => d.type === 'reference' ? "4 4" : "none");

    const node = svg.append("g")
      .attr("stroke", "#fff")
      .attr("stroke-width", 1.5)
      .selectAll("circle")
      .data(nodes)
      .join("circle")
      .attr("r", 8)
      .attr("fill", "#6366f1")
      .style("cursor", "pointer")
      .call(d3.drag()
        .on("start", dragstarted)
        .on("drag", dragged)
        .on("end", dragended) as any);

    node.on("click", (event, d: any) => {
      const selected = notes.find(n => n.id === d.id);
      if (selected) {
        onSelect(selected);
        onClose();
      }
    });

    const text = svg.append("g")
      .selectAll("text")
      .data(nodes)
      .join("text")
      .attr("font-size", "12px")
      .attr("dx", 12)
      .attr("dy", 4)
      .text((d: any) => d.title);

    simulation.on("tick", () => {
      link
        .attr("x1", (d: any) => d.source.x)
        .attr("y1", (d: any) => d.source.y)
        .attr("x2", (d: any) => d.target.x)
        .attr("y2", (d: any) => d.target.y);

      node
        .attr("cx", (d: any) => d.x)
        .attr("cy", (d: any) => d.y);

      text
        .attr("x", (d: any) => d.x)
        .attr("y", (d: any) => d.y);
    });

    function dragstarted(event: any) {
      if (!event.active) simulation.alphaTarget(0.3).restart();
      event.subject.fx = event.subject.x;
      event.subject.fy = event.subject.y;
    }
    function dragged(event: any) {
      event.subject.fx = event.x;
      event.subject.fy = event.y;
    }
    function dragended(event: any) {
      if (!event.active) simulation.alphaTarget(0);
      event.subject.fx = null;
      event.subject.fy = null;
    }

  }, [isOpen, notes]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 z-[100] flex items-center justify-center p-8" onClick={onClose}>
      <div 
        className="w-full max-w-5xl bg-white dark:bg-gray-900 rounded-xl shadow-2xl overflow-hidden flex flex-col relative"
        onClick={e => e.stopPropagation()}
      >
        <button onClick={onClose} className="absolute top-4 right-4 p-2 bg-gray-100 hover:bg-gray-200 dark:bg-gray-800 dark:hover:bg-gray-700 rounded-full z-10">
          <X className="w-5 h-5 text-gray-600 dark:text-gray-300" />
        </button>
        <div className="p-4 border-b border-gray-100 dark:border-gray-800">
          <h2 className="text-lg font-bold text-gray-900 dark:text-white">Knowledge Graph</h2>
        </div>
        <div className="bg-gray-50 dark:bg-gray-900 flex-1 h-[600px] overflow-hidden">
          <svg ref={svgRef} width="100%" height="100%" viewBox="0 0 800 600" />
        </div>
      </div>
    </div>
  );
}
