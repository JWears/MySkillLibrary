import { useState, ReactNode } from 'react';

interface CollapsibleSectionProps {
    /** Section title */
    title: string;
    /** Number of items (shown in header) */
    count: number;
    /** Whether section is initially expanded */
    defaultExpanded?: boolean;
    /** Section content */
    children: ReactNode;
}

/**
 * Collapsible section with header and chevron toggle
 * 
 * Used to separate "My Skills" from "Enterprise Skills" in the list.
 */
export function CollapsibleSection({
    title,
    count,
    defaultExpanded = true,
    children
}: CollapsibleSectionProps) {
    const [isExpanded, setIsExpanded] = useState(defaultExpanded);

    const toggleExpanded = () => {
        setIsExpanded(prevExpansionState => !prevExpansionState);
    };

    return (
        <div className="collapsible-section">
            <button
                className="collapsible-section-header"
                onClick={toggleExpanded}
                aria-expanded={isExpanded}
            >
                <span className={`codicon codicon-chevron-${isExpanded ? 'down' : 'right'}`}></span>
                <span className="collapsible-section-title">{title}</span>
                <span className="collapsible-section-count">({count})</span>
            </button>
            {isExpanded && (
                <div className="collapsible-section-content">
                    {children}
                </div>
            )}
        </div>
    );
}
