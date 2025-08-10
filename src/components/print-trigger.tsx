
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
    pageStyle: `@page { size: 80mm auto; margin: 5mm; }`, // Standard thermal receipt size
    onBeforeGetContent: () => {
      return new Promise<void>((resolve) => {
        // You can add logic here if you need to wait for images/data
        resolve();
      });
    },
  });

  return React.cloneElement(trigger, {
    onClick: (e: React.MouseEvent<HTMLElement>) => {
      // Prevent any default behavior or parent handlers if needed
      if (trigger.props.onClick) {
        trigger.props.onClick(e);
      }
      if (e.isDefaultPrevented()) {
        return;
      }
      handlePrint();
    },
    // For dropdown menus, prevent them from closing
    onSelect: (e: Event) => {
       if (trigger.props.onSelect) {
         trigger.props.onSelect(e);
       }
       e.preventDefault();
    }
  });
};
