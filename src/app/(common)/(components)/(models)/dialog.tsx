"use client";

import * as DialogPrimitive from "@radix-ui/react-dialog";
import { Slot } from "@radix-ui/react-slot";
import { XIcon } from "lucide-react";
import * as React from "react";
import * as ReactDOM from "react-dom";

import { cn } from "../../utils/utils";

// function Dialog({
//   ...props
// }: React.ComponentProps<typeof DialogPrimitive.Root>) {
//   return <DialogPrimitive.Root data-slot="dialog" {...props} />;
// }

// const DialogTrigger = React.forwardRef<
//   React.ElementRef<typeof DialogPrimitive.Trigger>,
//   React.ComponentProps<typeof DialogPrimitive.Trigger>
// >(({ ...props }, ref) => (
//   <DialogPrimitive.Trigger ref={ref} data-slot="dialog-trigger" {...props} />
// ));
// DialogTrigger.displayName = DialogPrimitive.Trigger.displayName;

// function DialogPortal({
//   ...props
// }: React.ComponentProps<typeof DialogPrimitive.Portal>) {
//   return <DialogPrimitive.Portal data-slot="dialog-portal" {...props} />;
// }

// const DialogClose = React.forwardRef<
//   React.ElementRef<typeof DialogPrimitive.Close>,
//   React.ComponentProps<typeof DialogPrimitive.Close>
// >(({ ...props }, ref) => (
//   <DialogPrimitive.Close ref={ref} data-slot="dialog-close" {...props} />
// ));
// DialogClose.displayName = DialogPrimitive.Close.displayName;

// const DialogOverlay = React.forwardRef<
//   React.ElementRef<typeof DialogPrimitive.Overlay>,
//   React.ComponentProps<typeof DialogPrimitive.Overlay>
// >(({ className, ...props }, ref) => (
//   <DialogPrimitive.Overlay
//     ref={ref}
//     data-slot="dialog-overlay"
//     className={cn(
//       "data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 fixed inset-0 z-50 bg-black/50",
//       className
//     )}
//     {...props}
//   />
// ));
// DialogOverlay.displayName = DialogPrimitive.Overlay.displayName;

// const DialogContent = React.forwardRef<
//   React.ElementRef<typeof DialogPrimitive.Content>,
//   React.ComponentProps<typeof DialogPrimitive.Content>
// >(({ className, children, ...props }, ref) => (
//   <DialogPortal data-slot="dialog-portal">
//     <DialogOverlay />
//     <DialogPrimitive.Content
//       ref={ref}
//       data-slot="dialog-content"

//       // 🔒 HARD LOCK — dialog will NOT close accidentally
//       onInteractOutside={(e) => e.preventDefault()}
//       onEscapeKeyDown={(e) => e.preventDefault()}

//       className={cn(
//         "bg-background data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 fixed top-[50%] left-[50%] z-50 grid w-full max-w-[calc(100%-2rem)] translate-x-[-50%] translate-y-[-50%] gap-4 rounded-lg border p-6 shadow-lg duration-200 sm:max-w-lg",
//         className
//       )}
//       {...props}
//     >
//       {children}
//       <DialogPrimitive.Close className="ring-offset-background focus:ring-ring data-[state=open]:bg-accent data-[state=open]:text-main absolute top-4 right-4 rounded-xs opacity-70 transition-opacity hover:opacity-100 focus:ring-2 focus:ring-offset-2 focus:outline-hidden disabled:pointer-events-none [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4">
//         <XIcon />
//         <span className="sr-only">Close</span>
//       </DialogPrimitive.Close>

//     </DialogPrimitive.Content>
//   </DialogPortal>
// ));
// DialogContent.displayName = DialogPrimitive.Content.displayName;

// const DialogHeader = React.forwardRef<
//   HTMLDivElement,
//   React.ComponentProps<"div">
// >(({ className, ...props }, ref) => (
//   <div
//     ref={ref}
//     data-slot="dialog-header"
//     className={cn("flex flex-col gap-2 text-center sm:text-left", className)}
//     {...props}
//   />
// ));
// DialogHeader.displayName = "DialogHeader";

// const DialogFooter = React.forwardRef<
//   HTMLDivElement,
//   React.ComponentProps<"div">
// >(({ className, ...props }, ref) => (
//   <div
//     ref={ref}
//     data-slot="dialog-footer"
//     className={cn(
//       "flex flex-col-reverse gap-2 sm:flex-row sm:justify-end",
//       className
//     )}
//     {...props}
//   />
// ));
// DialogFooter.displayName = "DialogFooter";

// const DialogTitle = React.forwardRef<
//   React.ElementRef<typeof DialogPrimitive.Title>,
//   React.ComponentProps<typeof DialogPrimitive.Title>
// >(({ className, ...props }, ref) => (
//   <DialogPrimitive.Title
//     ref={ref}
//     data-slot="dialog-title"
//     className={cn("text-lg leading-none font-semibold", className)}
//     {...props}
//   />
// ));
// DialogTitle.displayName = DialogPrimitive.Title.displayName;

// const DialogDescription = React.forwardRef<
//   React.ElementRef<typeof DialogPrimitive.Description>,
//   React.ComponentProps<typeof DialogPrimitive.Description>
// >(({ className, ...props }, ref) => (
//   <DialogPrimitive.Description
//     ref={ref}
//     data-slot="dialog-description"
//     className={cn("text-main text-sm", className)}
//     {...props}
//   />
// ));
// DialogDescription.displayName = DialogPrimitive.Description.displayName;

// export {
//   Dialog,
//   DialogClose,
//   DialogContent,
//   DialogDescription,
//   DialogFooter,
//   DialogHeader,
//   DialogOverlay,
//   DialogPortal,
//   DialogTitle,
//   DialogTrigger,
// };



/* -------------------------------------------------------------------------
 * Inline mode (Setup guide)
 *
 * Every Add / Edit form in the product is written inside <Dialog>. The Setup
 * guide shows those same forms INSIDE its step page instead of as a popup.
 * Wrapping a screen in <InlineDialogHost> does that without touching the form:
 *   - a controlled <Dialog open> directly under the host is drawn in the
 *     host's slot (top of the step) as a normal page section, and the screen
 *     below it is hidden until the form closes;
 *   - dialogs opened from inside that form (confirmations, quick-add) stay
 *     real popups;
 *   - outside a host nothing changes.
 * ---------------------------------------------------------------------- */
type InlineDialogHostValue = {
  slot: HTMLDivElement | null;
  onClosed?: () => void;
  register: (delta: number) => void;
};
const InlineDialogHostContext = React.createContext<InlineDialogHostValue | null>(null);
const InlineDialogActiveContext = React.createContext<{ close: () => void } | null>(null);

function InlineDialogHost({
  children,
  onClosed,
}: {
  children: React.ReactNode;
  /** called each time an inline form closes (saved or cancelled) */
  onClosed?: () => void;
}) {
  const [slot, setSlot] = React.useState<HTMLDivElement | null>(null);
  const [openCount, setOpenCount] = React.useState(0);
  const onClosedRef = React.useRef(onClosed);
  onClosedRef.current = onClosed;

  const value = React.useMemo<InlineDialogHostValue>(
    () => ({
      slot,
      onClosed: () => onClosedRef.current?.(),
      register: (delta: number) => setOpenCount((c) => Math.max(0, c + delta)),
    }),
    [slot],
  );

  return (
    <InlineDialogHostContext.Provider value={value}>
      <div ref={setSlot} data-slot="dialog-inline-slot" className="scroll-mt-24" />
      <div className={openCount > 0 ? "hidden" : undefined}>{children}</div>
    </InlineDialogHostContext.Provider>
  );
}

function InlineDialogRoot({
  host,
  onOpenChange,
  children,
}: {
  host: InlineDialogHostValue;
  onOpenChange?: (open: boolean) => void;
  children?: React.ReactNode;
}) {
  const { register, onClosed, slot } = host;

  React.useEffect(() => {
    register(1);
    return () => {
      register(-1);
      onClosed?.();
    };
  }, [register]); // eslint-disable-line react-hooks/exhaustive-deps

  React.useEffect(() => {
    slot?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [slot]);

  const active = React.useMemo(
    () => ({ close: () => onOpenChange?.(false) }),
    [onOpenChange],
  );

  if (!slot) return null;
  return ReactDOM.createPortal(
    <InlineDialogHostContext.Provider value={null}>
      <InlineDialogActiveContext.Provider value={active}>
        <div data-slot="dialog-inline" className="w-full">
          {children}
        </div>
      </InlineDialogActiveContext.Provider>
    </InlineDialogHostContext.Provider>,
    slot,
  );
}

function Dialog({
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Root>) {
  const host = React.useContext(InlineDialogHostContext);
  // Only controlled dialogs can be drawn inline; trigger-driven ones stay popups.
  if (host && props.open !== undefined) {
    if (!props.open) return null;
    return (
      <InlineDialogRoot host={host} onOpenChange={props.onOpenChange}>
        {props.children}
      </InlineDialogRoot>
    );
  }
  return (
    <DialogPrimitive.Root data-slot="dialog" {...props}>
      <InlineDialogHostContext.Provider value={null}>
        <InlineDialogActiveContext.Provider value={null}>
          {props.children}
        </InlineDialogActiveContext.Provider>
      </InlineDialogHostContext.Provider>
    </DialogPrimitive.Root>
  );
}

const DialogTrigger = React.forwardRef<
  React.ElementRef<typeof DialogPrimitive.Trigger>,
  React.ComponentProps<typeof DialogPrimitive.Trigger>
>(({ ...props }, ref) => {
  const inline = React.useContext(InlineDialogActiveContext);
  if (inline) {
    const { asChild, ...rest } = props;
    const Comp: any = asChild ? Slot : "button";
    return <Comp ref={ref} data-slot="dialog-trigger" {...rest} />;
  }
  return <DialogPrimitive.Trigger ref={ref} data-slot="dialog-trigger" {...props} />;
});
DialogTrigger.displayName = DialogPrimitive.Trigger.displayName;

function DialogPortal({
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Portal>) {
  const inline = React.useContext(InlineDialogActiveContext);
  if (inline) return <>{props.children}</>;
  return <DialogPrimitive.Portal data-slot="dialog-portal" {...props} />;
}

const DialogClose = React.forwardRef<
  React.ElementRef<typeof DialogPrimitive.Close>,
  React.ComponentProps<typeof DialogPrimitive.Close>
>(({ ...props }, ref) => {
  const inline = React.useContext(InlineDialogActiveContext);
  if (inline) {
    const { asChild, onClick, ...rest } = props;
    const Comp: any = asChild ? Slot : "button";
    return (
      <Comp
        ref={ref}
        type={asChild ? undefined : "button"}
        data-slot="dialog-close"
        {...rest}
        onClick={(e: React.MouseEvent<HTMLButtonElement>) => {
          onClick?.(e);
          if (!e.defaultPrevented) inline.close();
        }}
      />
    );
  }
  return <DialogPrimitive.Close ref={ref} data-slot="dialog-close" {...props} />;
});
DialogClose.displayName = DialogPrimitive.Close.displayName;

const DialogOverlay = React.forwardRef<
  React.ElementRef<typeof DialogPrimitive.Overlay>,
  React.ComponentProps<typeof DialogPrimitive.Overlay>
>(({ className, ...props }, ref) => {
  const inline = React.useContext(InlineDialogActiveContext);
  if (inline) return null;
  return (
    <DialogPrimitive.Overlay
      ref={ref}
      data-slot="dialog-overlay"
      className={cn(
        "data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 fixed inset-0 z-50 bg-black/50",
        className,
      )}
      {...props}
    />
  );
});
DialogOverlay.displayName = DialogPrimitive.Overlay.displayName;

const DialogContent = React.forwardRef<
  React.ElementRef<typeof DialogPrimitive.Content>,
  React.ComponentProps<typeof DialogPrimitive.Content>
>(({ className, children, ...props }, ref) => {
  const inline = React.useContext(InlineDialogActiveContext);
  if (inline) {
    // popup-only behaviour props must not reach a plain <div>
    const {
      onInteractOutside,
      onEscapeKeyDown,
      onPointerDownOutside,
      onFocusOutside,
      onOpenAutoFocus,
      onCloseAutoFocus,
      forceMount,
      ...rest
    } = props as any;
    return (
      <div
        ref={ref}
        data-slot="dialog-content"
        className={cn(
          "bg-background grid w-full gap-4 rounded-lg border p-6",
          className,
          // the form's own popup sizing is dropped: it fills the step instead
          "!static !w-full !max-w-none !h-auto !max-h-none !translate-x-0 !translate-y-0 !shadow-none",
        )}
        {...rest}
      >
        {children}
      </div>
    );
  }
  return (
  <DialogPortal data-slot="dialog-portal">
    <DialogOverlay />
    <DialogPrimitive.Content
      ref={ref}
      onInteractOutside={(e) => e.preventDefault()}
      onEscapeKeyDown={(e) => e.preventDefault()}
      data-slot="dialog-content"
      className={cn(
        "bg-background data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 fixed top-[50%] left-[50%] z-50 grid w-full max-w-[calc(100%-2rem)] translate-x-[-50%] translate-y-[-50%] gap-4 rounded-lg border p-6 shadow-lg duration-200 sm:max-w-lg",
        className,
      )}
      {...props}
    >
      {children}
      <DialogPrimitive.Close

        className="ring-offset-background data-[state=open]:bg-accent data-[state=open]:text-main absolute top-4 right-4 rounded-xs opacity-70 transition-opacity hover:opacity-100 hover:text-red-500 focus:ring-2 focus:ring-red-500 focus:ring-offset-2 focus:outline-hidden disabled:pointer-events-none [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4"


      >


        <XIcon />
        <span className="sr-only">Close</span>
      </DialogPrimitive.Close>
    </DialogPrimitive.Content>
  </DialogPortal>
  );
});
DialogContent.displayName = DialogPrimitive.Content.displayName;

const DialogHeader = React.forwardRef<
  HTMLDivElement,
  React.ComponentProps<"div">
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    data-slot="dialog-header"
    className={cn("flex flex-col gap-2 text-center sm:text-left", className)}
    {...props}
  />
));
DialogHeader.displayName = "DialogHeader";

const DialogFooter = React.forwardRef<
  HTMLDivElement,
  React.ComponentProps<"div">
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    data-slot="dialog-footer"
    className={cn(
      "flex flex-col-reverse gap-2 sm:flex-row sm:justify-end",
      className,
    )}
    {...props}
  />
));
DialogFooter.displayName = "DialogFooter";

const DialogTitle = React.forwardRef<
  React.ElementRef<typeof DialogPrimitive.Title>,
  React.ComponentProps<typeof DialogPrimitive.Title>
>(({ className, ...props }, ref) => {
  const inline = React.useContext(InlineDialogActiveContext);
  if (inline) {
    const { asChild, ...rest } = props;
    const Comp: any = asChild ? Slot : "h2";
    return (
      <Comp
        ref={ref}
        data-slot="dialog-title"
        className={cn("text-lg leading-none font-semibold", className)}
        {...rest}
      />
    );
  }
  return (
    <DialogPrimitive.Title
      ref={ref}
      data-slot="dialog-title"
      className={cn("text-lg leading-none font-semibold", className)}
      {...props}
    />
  );
});
DialogTitle.displayName = DialogPrimitive.Title.displayName;

const DialogDescription = React.forwardRef<
  React.ElementRef<typeof DialogPrimitive.Description>,
  React.ComponentProps<typeof DialogPrimitive.Description>
>(({ className, ...props }, ref) => {
  const inline = React.useContext(InlineDialogActiveContext);
  if (inline) {
    const { asChild, ...rest } = props;
    const Comp: any = asChild ? Slot : "p";
    return (
      <Comp
        ref={ref}
        data-slot="dialog-description"
        className={cn("text-main text-sm", className)}
        {...rest}
      />
    );
  }
  return (
    <DialogPrimitive.Description
      ref={ref}
      data-slot="dialog-description"
      className={cn("text-main text-sm", className)}
      {...props}
    />
  );
});
DialogDescription.displayName = DialogPrimitive.Description.displayName;

export {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogOverlay,
  DialogPortal,
  DialogTitle,
  DialogTrigger,
  InlineDialogHost
};

