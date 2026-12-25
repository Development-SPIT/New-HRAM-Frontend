"use client";

import { FC } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/app/(common)/(components)/(models)/dialog";
import { Button } from "@/app/(common)/(components)/(models)/button";
import { CancelActionButton } from "@/app/(common)/(components)/(models)/buttons";

interface PaymentOptionModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onOfflinePayment: () => void;
  onOnlinePayment: () => void;
}

export const PaymentOptionModal: FC<PaymentOptionModalProps> = ({
  open,
  onOpenChange,
  onOfflinePayment,
  onOnlinePayment,
}) => {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Choose Payment Option</DialogTitle>
        </DialogHeader>
        <div className="max-xl:flex-wrap flex gap-4 mt-4">
          <Button onClick={onOfflinePayment}>Offline Payment</Button>
          <Button onClick={onOnlinePayment}>Online Payment</Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

interface OfflineRequestModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSendRequest: () => void;
}

export const OfflineRequestModal: FC<OfflineRequestModalProps> = ({
  open,
  onOpenChange,
  onSendRequest,
}) => {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Send Payment Request</DialogTitle>
        </DialogHeader>
        <p className="py-4">Your request will be sent to the admin for approval. Continue?</p>
        <div className="max-xl:flex-wrap flex justify-end gap-2">
          <CancelActionButton variant="outline" className="gap-2 bg-background hover:bg-muted" onClick={() => onOpenChange(false)}>{null}Cancel</CancelActionButton>
          <Button onClick={onSendRequest}>Send Request</Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};
