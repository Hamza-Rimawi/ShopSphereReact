// src/components/EditOrderStatus.tsx
import { useState, useEffect } from "react";
import { useUserContext } from "../context/UserContext";
import toast from "react-hot-toast";
import { orderApi } from "../services/Api";
import { createPortal } from "react-dom";
import type { OrderView } from "../types/Order";
import ConfirmDialog from "./ConfirmDialog";

interface EditOrderStatusProps {
  order?: OrderView;
  onClose: () => void;
  onSuccess?: () => void;
}

const EditOrderStatus = ({
  order,
  onClose,
  onSuccess,
}: EditOrderStatusProps) => {
  const { user } = useUserContext();
  const [newStatus, setNewStatus] = useState<number | null>(null);
  const [confirmDialogOpen, setConfirmDialogOpen] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  useEffect(() => {
    const SetnewStatefromorder = () => {
      if (order) {
        setNewStatus(order.status);
      }
    };
    SetnewStatefromorder();
  }, [order]);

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
    if (!order) {
      toast.error("Order information is required");
      return;
    }

    if (newStatus === null) {
      toast.error("Please select a new status");
      return;
    }

    if (order.status === newStatus) {
      toast.error("Order is already in this status");
      return;
    }

    if (!user?.role) {
      toast.error("Only admin can change order status");
      return;
    }

    if (order.status > newStatus && newStatus !== 4 && newStatus !== 5) {
      toast.error(
        "Cannot change order status backwards (except to Cancelled or Refunded)",
      );
      return;
    }

    // ✅ Open confirm dialog - IMPORTANT STEP!
    setConfirmDialogOpen(true);
  };

  const confirmSave = async (): Promise<void> => {
    setConfirmDialogOpen(false);
    setIsLoading(true);

    try {
      const response = await orderApi.UpdateOrderStatus(
        order!.orderId,
        newStatus!,
      );

      if (response && response.success !== false) {
        toast.success(response.message || "Order status updated successfully");
        if (onSuccess) onSuccess();
        handleClose();
      } else {
        toast.error(response?.message || "Failed to update order status");
      }
    } catch (error: unknown) {
      console.error("Error updating order status:", error);
      const err = error as { response?: { data?: { message?: string } } };
      toast.error(err.response?.data?.message || "An error occurred");
    } finally {
      setIsLoading(false);
    }
  };

  const getStatusColor = (status: number): string => {
    switch (status) {
      case 0:
        return "bg-yellow-100 text-yellow-800";
      case 1:
        return "bg-blue-100 text-blue-800";
      case 2:
        return "bg-indigo-100 text-indigo-800";
      case 3:
        return "bg-green-100 text-green-800";
      case 4:
        return "bg-red-100 text-red-800";
      case 5:
        return "bg-amber-100 text-amber-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const getStatusText = (status: number): string => {
    switch (status) {
      case 0:
        return "Pending";
      case 1:
        return "Processing";
      case 2:
        return "Shipped";
      case 3:
        return "Delivered";
      case 4:
        return "Cancelled";
      case 5:
        return "Refunded";
      default:
        return "Unknown";
    }
  };

  if (!order) return null;

  return createPortal(
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 max-w-md w-full mx-2">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-bold">Change Order Status</h2>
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
              className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(order.status)}`}
            >
              {getStatusText(order.status)}
            </span>
            <span className="text-sm text-gray-500">
              Order #{order.orderId}
            </span>
          </div>
        </div>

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
            <option value="0">Pending</option>
            <option value="1">Processing</option>
            <option value="2">Shipped</option>
            <option value="3">Delivered</option>
            <option value="4">Cancelled</option>
            <option value="5">Refunded</option>
          </select>
        </div>

        {/* Validation Warning */}
        {newStatus !== null &&
          order.status > newStatus &&
          newStatus !== 4 &&
          newStatus !== 5 && (
            <div className="mb-4 p-2 bg-yellow-50 border border-yellow-200 rounded-md">
              <p className="text-sm text-yellow-700">
                ⚠️ Warning: Changing from "{getStatusText(order.status)}" to "
                {getStatusText(newStatus)}" is moving backwards.
                {order.status === 2 && " This order has already been shipped!"}
              </p>
            </div>
          )}

        {/* Save Button - Opens Confirm Dialog */}
        <button
          onClick={handleSave}
          disabled={
            isLoading || newStatus === null || order.status === newStatus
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

        <button
          onClick={handleClose}
          disabled={isLoading}
          className="w-full text-gray-500 py-2 mt-2 hover:text-gray-700 transition"
        >
          Cancel
        </button>

        {/* ✅ CONFIRM DIALOG - Important for admin confirmation */}
        <ConfirmDialog
          isOpen={confirmDialogOpen}
          onClose={() => setConfirmDialogOpen(false)}
          onConfirm={confirmSave}
          title="Change Order Status"
          message={`Are you sure you want to change order #${order.orderId} status from "${getStatusText(order.status)}" to "${getStatusText(newStatus!)}"?`}
          confirmText="Change"
          cancelText="Cancel"
        />
      </div>
    </div>,
    document.body,
  );
};

export default EditOrderStatus;
