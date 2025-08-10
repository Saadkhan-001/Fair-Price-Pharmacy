
'use client';

import React from 'react';
import { useReactToPrint } from 'react-to-print';

interface PrintTriggerProps {
  trigger: React.ReactElement;
  content: () => React.ReactInstance | null;
}

export const PrintTrigger: React.FC<PrintTriggerProps> = ({ trigger, content }) => {
  const handlePrint = useReactToPrint({
    content,
    // The pageStyle is handled by the @media print query in globals.css now
    // but we can leave a default for safety.
    pageStyle: `@page { size: 80mm auto; margin: 0; }`,
    onBeforeGetContent: () => {
      // This promise ensures that any state updates related to showing
      // the printable content are flushed to the DOM before printing.
      return new Promise<void>((resolve) => {
        setTimeout(resolve, 250); // A small delay can help ensure all content is ready
      });
    },
    removeAfterPrint: true,
  });

  const onTriggerClick = (e?: React.MouseEvent) => {
    if (trigger.props.onClick) {
        trigger.props.onClick(e);
    }
    handlePrint();
  }

  return React.cloneElement(trigger, {
    onClick: onTriggerClick
  });
};
