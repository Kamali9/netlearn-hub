import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

const horizontalPositions = {
  left: "left-0 translate-x-0",
  center: "left-1/2 -translate-x-1/2",
  right: "right-0 translate-x-0",
};

export default function TopicHoverCard({
  title,
  description,
  details,
  children,
  placement = "bottom",
  horizontalPlacement = "center",
  usePortal = false,
}) {
  const wrapperRef = useRef(null);
  const popupRef = useRef(null);
  const closeTimerRef = useRef(null);
  const [isOpen, setIsOpen] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const [popupPosition, setPopupPosition] = useState(null);

  const clearCloseTimer = () => {
    if (closeTimerRef.current) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  };

  const openCard = () => {
    clearCloseTimer();
    setIsOpen(true);
  };

  const closeCard = () => {
    clearCloseTimer();
    setIsOpen(false);
    setIsExpanded(false);
    setPopupPosition(null);
  };

  const scheduleClose = () => {
    clearCloseTimer();
    if (!usePortal) {
      closeCard();
      return;
    }

    closeTimerRef.current = window.setTimeout(closeCard, 160);
  };

  useEffect(
    () => () => {
      clearCloseTimer();
    },
    []
  );

  useEffect(() => {
    if (!isOpen || !usePortal) return undefined;

    const updatePosition = () => {
      const anchor = wrapperRef.current?.getBoundingClientRect();
      const popup = popupRef.current?.getBoundingClientRect();
      if (!anchor || !popup) return;

      const margin = 12;
      const gap = 8;
      const maxLeft = Math.max(
        margin,
        window.innerWidth - popup.width - margin
      );
      const left = Math.min(
        maxLeft,
        Math.max(margin, anchor.left + (anchor.width - popup.width) / 2)
      );
      const fitsBelow =
        anchor.bottom + gap + popup.height <= window.innerHeight - margin;
      const fitsAbove = anchor.top - gap - popup.height >= margin;
      let top;

      if (placement === "top" && fitsAbove) {
        top = anchor.top - popup.height - gap;
      } else if (placement === "bottom" && fitsBelow) {
        top = anchor.bottom + gap;
      } else if (fitsBelow) {
        top = anchor.bottom + gap;
      } else if (fitsAbove) {
        top = anchor.top - popup.height - gap;
      } else {
        top = Math.min(
          Math.max(
            margin,
            anchor.top + (anchor.height - popup.height) / 2
          ),
          Math.max(margin, window.innerHeight - popup.height - margin)
        );
      }

      setPopupPosition({ left, top });
    };

    const frame = window.requestAnimationFrame(updatePosition);
    window.addEventListener("resize", updatePosition);
    window.addEventListener("scroll", updatePosition, true);

    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener("resize", updatePosition);
      window.removeEventListener("scroll", updatePosition, true);
    };
  }, [details, isExpanded, isOpen, placement, title, usePortal]);

  const handleBlur = (event) => {
    const nextTarget = event.relatedTarget;
    if (
      wrapperRef.current?.contains(nextTarget) ||
      popupRef.current?.contains(nextTarget)
    ) {
      return;
    }
    scheduleClose();
  };

  const popup = isOpen && (
    <div
      ref={popupRef}
      className={`z-[10000] max-h-[min(65vh,520px)] w-80 max-w-[calc(100vw-2rem)] overflow-y-auto rounded-xl border border-border bg-card-bg p-4 text-left shadow-xl ${
        usePortal
          ? "fixed"
          : `absolute ${
              horizontalPositions[horizontalPlacement] ||
              horizontalPositions.center
            } ${placement === "top" ? "bottom-full mb-3" : "top-full mt-3"}`
      }`}
      style={
        usePortal
          ? {
              left: popupPosition?.left ?? 0,
              top: popupPosition?.top ?? 0,
              visibility: popupPosition ? "visible" : "hidden",
            }
          : undefined
      }
      onMouseEnter={openCard}
      onMouseLeave={scheduleClose}
      onFocusCapture={openCard}
      onBlurCapture={handleBlur}
      onClick={openCard}
    >
      <h4 className="text-sm font-bold text-heading">{title}</h4>
      <p className="mt-2 text-xs leading-5 text-body">{description}</p>

      {isExpanded && details && (
        <div className="mt-3 border-t border-border pt-3 text-xs leading-5 text-body">
          {details}
        </div>
      )}

      {details && (
        <button
          type="button"
          onClick={(event) => {
            event.stopPropagation();
            setIsExpanded((expanded) => !expanded);
            setIsOpen(true);
          }}
          className="mt-3 text-xs font-semibold text-primary hover:underline"
        >
          {isExpanded ? "View less" : "View more"}
        </button>
      )}
    </div>
  );

  return (
    <div
      ref={wrapperRef}
      className="relative"
      onMouseEnter={openCard}
      onMouseLeave={scheduleClose}
      onFocus={openCard}
      onBlur={handleBlur}
      onClick={openCard}
    >
      {children}
      {!usePortal && popup}
      {usePortal && popup && createPortal(popup, document.body)}
    </div>
  );
}
