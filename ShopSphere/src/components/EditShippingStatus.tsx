// src/components/EditShippingStatus.tsx
import { useState, useEffect } from "react";
import { useUserContext } from "../context/UserContext";
import toast from "react-hot-toast";
import { shippingApi } from "../services/Api";
import { createPortal } from "react-dom";
import ConfirmDialog from "./ConfirmDialog";
import type { ShippingView } from "../types/Shipping";
import { ShippingStatus } from "../types/Shipping";

// ✅ Terminal statuses that cannot be changed
const TERMINAL_STATUSES = [
  ShippingStatus.Delivered,
  ShippingStatus.ReturnToSender,
  ShippingStatus.Lost,
  ShippingStatus.CancelledByCustomer
];

interface EditShippingStatusProps {
  shipping?: ShippingView;
  onClose: () => void;
  onSuccess?: () => void;
}

const EditShippingStatus = ({
  shipping,
  onClose,
  onSuccess,
}: EditShippingStatusProps) => {
  const { user } = useUserContext();
  const [newStatus, setNewStatus] = useState<number | null>(null);
  const [confirmDialogOpen, setConfirmDialogOpen] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  useEffect(() => {
    const setNewShippingStatus = () => {
      if (shipping) {
        setNewStatus(shipping.shippingStatus);
      }
    };
    setNewShippingStatus();
  }, [shipping]);

  const handleClose = (): void => {
    onClose();
  };

  const handleStatusChange = (
    e: React.ChangeEvent<HTMLSelectElement>,
  ): void => {
    const value = e.target.value;
    setNewStatus(value === "" ? null : parseInt(value, 10));
  };

  const handleSave = (): void => {
    if (!shipping) {
      toast.error("Shipping information is required");
      return;
    }

    // ✅ Check if current status is terminal (cannot change)
    if (TERMINAL_STATUSES.includes(shipping.shippingStatus)) {
      toast.error(
        `Cannot change status. Order is already ${getStatusText(shipping.shippingStatus)} and this is a final state.`,
      );
      return;
    }

    if (newStatus === null) {
      toast.error("Please select a new status");
      return;
    }

    if (shipping.shippingStatus === newStatus) {
      toast.error("Shipping is already in this status");
      return;
    }

    if (!user?.role) {
      toast.error("Only admin can change shipping status");
      return;
    }

    // ✅ Delayed is auto-detected, cannot be set manually
    if (newStatus === ShippingStatus.Delayed) {
      toast.error(
        "Delayed status is automatically detected when order is marked as Delivered",
      );
      return;
    }

    setConfirmDialogOpen(true);
  };

  const confirmSave = async (): Promise<void> => {
    setConfirmDialogOpen(false);
    setIsLoading(true);

    try {
      if (!user) {
        toast.error("Only admin can change shipping status");
        return;
      }
      const response = await shippingApi.UpdateShippingStatus(
        shipping!.orderID,
        newStatus!,
        user.customerID,
      );

      if (response && response.success !== false) {
        toast.success(
          response.message || "Shipping status updated successfully",
        );
        if (onSuccess) onSuccess();
        handleClose();
      } else {
        toast.error(response?.message || "Failed to update shipping status");
      }
    } catch (error: unknown) {
      console.error("Error updating shipping status:", error);
      const err = error as { response?: { data?: { message?: string } } };
      toast.error(err.response?.data?.message || "An error occurred");
    } finally {
      setIsLoading(false);
    }
  };

  const getStatusColor = (status: number): string => {
    switch (status) {
      case ShippingStatus.Processing:
        return "bg-blue-100 text-blue-800";
      case ShippingStatus.OutForDelivery:
        return "bg-indigo-100 text-indigo-800";
      case ShippingStatus.Delivered:
        return "bg-green-100 text-green-800";
      case ShippingStatus.ReturnToSender:
        return "bg-amber-100 text-amber-800";
      case ShippingStatus.OnHold:
        return "bg-orange-100 text-orange-800";
      case ShippingStatus.Delayed:
        return "bg-yellow-100 text-yellow-800";
      case ShippingStatus.Lost:
        return "bg-red-100 text-red-800";
        case ShippingStatus.CancelledByCustomer:
          return "bg-red-100 text-red-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const getStatusText = (status: number): string => {
    switch (status) {
      case ShippingStatus.Processing:
        return "Processing";
      case ShippingStatus.OutForDelivery:
        return "Out for Delivery";
      case ShippingStatus.Delivered:
        return "Delivered";
      case ShippingStatus.ReturnToSender:
        return "Return to Sender";
      case ShippingStatus.OnHold:
        return "On Hold";
      case ShippingStatus.Delayed:
        return "Delayed";
      case ShippingStatus.Lost:
        return "Lost";
        case ShippingStatus.CancelledByCustomer:
        return "Cancelled By Customer";
      default:
        return "Unknown";
    }
  };

  // ✅ Check if current status is terminal (cannot edit)
  const isTerminal =
    shipping && TERMINAL_STATUSES.includes(shipping.shippingStatus);

  // ✅ Check if status change requires special handling
  const willRefund =
    newStatus === ShippingStatus.ReturnToSender ||
    newStatus === ShippingStatus.Lost;

  if (!shipping) return null;

  return createPortal(
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 max-w-md w-full mx-2">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-bold">Change Shipping Status</h2>
          <button
            onClick={handleClose}
            className="text-gray-400 hover:text-gray-600"
            aria-label="Close"
          >
            ✕
          </button>
        </div>

        {/* Current Status Display */}
        <div className="mb-4 p-3 bg-gray-50 rounded-lg">
          <p className="text-sm text-gray-500">Current Status</p>
          <div className="flex items-center gap-2 mt-1">
            <span
              className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(shipping.shippingStatus)}`}
            >
              {getStatusText(shipping.shippingStatus)}
            </span>
            <span className="text-sm text-gray-500">
              Order #{shipping.orderID}
            </span>
          </div>
        </div>

        {/* ✅ Terminal Status Message - Cannot Edit */}
        {isTerminal ? (
          <div className="mb-4 p-4 bg-gray-100 rounded-lg text-center">
            <div className="text-4xl mb-2">
              {shipping.shippingStatus === ShippingStatus.Delivered
                ? "✅"
                : "📦"}
            </div>
            <p className="text-gray-700 font-medium">
              This order has reached a final status
            </p>
            <p className="text-gray-500 text-sm mt-1">
              Status cannot be changed because the order is{" "}
              {getStatusText(shipping.shippingStatus).toLowerCase()}.
            </p>
          </div>
        ) : (
          <>
            {/* New Status Select */}
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                New Status
              </label>
              <select
                value={newStatus === null ? "" : newStatus}
                onChange={handleStatusChange}
                className="w-full p-2 text-gray-700 bg-white border border-gray-300 rounded-md focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
                disabled={isLoading}
              >
                <option value="" disabled>
                  Select new status
                </option>
                <option value={ShippingStatus.Processing}>Processing</option>
                <option value={ShippingStatus.OutForDelivery}>
                  Out for Delivery
                </option>
                <option value={ShippingStatus.Delivered}>Delivered</option>
                <option value={ShippingStatus.ReturnToSender}>
                  Return to Sender
                </option>
                <option value={ShippingStatus.OnHold}>On Hold</option>
                <option value={ShippingStatus.Lost}>Lost</option>
              </select>
              <p className="text-xs text-gray-400 mt-1">
                Note: "Delayed" status is automatically detected when marking as
                Delivered
              </p>
            </div>

            {/* Warning for Refund Actions */}
            {willRefund && (
              <div className="mb-4 p-2 bg-red-50 border border-red-200 rounded-md">
                <p className="text-sm text-red-700">
                  ⚠️ Warning: This action will issue a FULL REFUND to the
                  customer.
                </p>
              </div>
            )}

            {/* Warning for On Hold */}
            {newStatus === ShippingStatus.OnHold && (
              <div className="mb-4 p-2 bg-yellow-50 border border-yellow-200 rounded-md">
                <p className="text-sm text-yellow-700">
                  ⏸️ Order will be placed on hold. Customer will be notified.
                </p>
              </div>
            )}

            {/* Save Button */}
            <button
              onClick={handleSave}
              disabled={
                isLoading ||
                newStatus === null ||
                shipping.shippingStatus === newStatus
              }
              className="w-full bg-green-600 text-white py-2 rounded-lg font-semibold hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition"
            >
              {isLoading ? (
                <div className="flex items-center justify-center gap-2">
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  <span>Saving...</span>
                </div>
              ) : (
                "Save Changes"
              )}
            </button>
          </>
        )}

        <button
          onClick={handleClose}
          disabled={isLoading}
          className="w-full text-gray-500 py-2 mt-2 hover:text-gray-700 transition"
        >
          Cancel
        </button>

        {/* Confirm Dialog */}
        {!isTerminal && (
          <ConfirmDialog
            isOpen={confirmDialogOpen}
            onClose={() => setConfirmDialogOpen(false)}
            onConfirm={confirmSave}
            title="Change Shipping Status"
            message={`Are you sure you want to change shipping status for Order #${shipping.orderID} from "${getStatusText(shipping.shippingStatus)}" to "${getStatusText(newStatus!)}"?${willRefund ? " This will issue a full refund to the customer." : ""}`}
            confirmText="Change"
            cancelText="Cancel"
          />
        )}
      </div>
    </div>,
    document.body,
  );
};

export default EditShippingStatus;
