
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
    pageStyle: `@page { size: 80mm auto; margin: 2mm; }`,
    onBeforeGetContent: () => {
      // Give browser time to render content before printing
      return new Promise<void>((resolve) => {
        setTimeout(resolve, 250); 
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
