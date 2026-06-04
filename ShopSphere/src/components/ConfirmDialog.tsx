// src/components/ConfirmDialog.jsx

import { XMarkIcon, ExclamationTriangleIcon } from '@heroicons/react/24/outline';
interface ConfirmDialogprops{
     isOpen:boolean, 
     onClose():void,
     onConfirm():void,
     title:string,
     message:string, 
     confirmText:string, 
     cancelText:string
}

const ConfirmDialog = ({ isOpen, onClose, onConfirm, title, message, confirmText = 'Delete', cancelText = 'Cancel' }:ConfirmDialogprops) => {
    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 overflow-y-auto ">
            <div className="flex items-center justify-center min-h-screen px-4">
                
                {/* Backdrop */}
                <div className="fixed inset-0  bg-black bg-opacity-5 transition-opacity" onClick={onClose}></div>
                
                {/* Modal */}
                <div className="relative bg-white rounded-lg shadow-xl max-w-md w-full p-6">
                    {/* Close button */}
                    <button onClick={onClose} className="absolute top-4 right-4 text-gray-400 hover:text-gray-600">
                        <XMarkIcon className="w-5 h-5" />
                    </button>
                    
                    {/* Icon */}
                    <div className={`flex items-center justify-center w-12 h-12 mx-auto ${confirmText==='Delete'?'bg-red-100':'bg-blue-100'}  rounded-full mb-4`}>
                        <ExclamationTriangleIcon className={`w-6 h-6 ${confirmText==='Delete'?'text-red-600':'text-blue-600'}`} />
                    </div>
                    
                    {/* Title */}
                    <h3 className="text-lg font-semibold text-center mb-2">{title || 'Confirm Delete'}</h3>
                    
                    {/* Message */}
                    <p className="text-gray-500 text-center mb-6 text-wrap">{message || 'Are you sure you want to delete this item? This action cannot be undone.'}</p>
                    
                    {/* Buttons */}
                    <div className="flex gap-3">
                        <button
                            onClick={onClose}
                            className="flex-1 px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition"
                        >
                            {cancelText}
                        </button>
                        <button
                            onClick={onConfirm}
                            className={
                                `flex-1 px-4 py-2 ${confirmText==='Delete'?'bg-red-600 hover:bg-red-700':'bg-blue-600 hover:bg-blue-700'}  text-white rounded-lg  transition`}>
                            {confirmText}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ConfirmDialog;