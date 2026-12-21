import { Dispatch, SetStateAction } from 'react';
import { StoreSettings } from '@/types';
import toast from 'react-hot-toast';

interface AdminSettingsTabProps {
  draftSettings: StoreSettings;
  setDraftSettings: Dispatch<SetStateAction<StoreSettings>>;
  updateSettings: (settings: StoreSettings) => Promise<void> | void;
}

export function AdminSettingsTab({
  draftSettings,
  setDraftSettings,
  updateSettings,
}: AdminSettingsTabProps) {
  return (
    <div className="max-w-2xl">
      <h3 className="text-2xl font-bold text-gray-800 mb-6">Store Settings</h3>

      <div className="bg-white rounded-xl shadow-md p-6 space-y-8">
        {/* Merchant UPI ID */}
        <div>
          <label htmlFor="admin-upi-id" className="block text-lg font-semibold text-gray-800">
            Merchant UPI ID
          </label>
          <p className="text-gray-500 text-sm mt-1 mb-3">
            Used for the checkout QR code and GPay / PhonePe / Paytm deep links.
          </p>
          <input
            id="admin-upi-id"
            type="text"
            value={draftSettings.upiId || ''}
            onChange={(e) => {
              const val = e.target.value.trim();
              setDraftSettings((prev) => ({ ...prev, upiId: val }));
            }}
            placeholder="e.g. paytm.s4bc2pb@pty"
            className="w-full px-4 py-3 border border-gray-300 rounded-lg font-mono text-sm text-gray-900 focus:ring-2 focus:ring-green-500 focus:border-green-500 outline-none"
          />
        </div>

        {/* COD Toggle */}
        <div className="flex items-center justify-between border-t pt-8">
          <div>
            <h4 className="text-lg font-semibold text-gray-800">Cash on Delivery (COD)</h4>
            <p className="text-gray-500 text-sm mt-1">
              Enable or disable COD option for customers at checkout.
            </p>
          </div>

          <label className="relative inline-flex items-center cursor-pointer">
            <input
              type="checkbox"
              className="sr-only peer"
              checked={draftSettings.enableCOD}
              onChange={() => {
                setDraftSettings((prev) => ({ ...prev, enableCOD: !prev.enableCOD }));
              }}
            />
            <div className="w-14 h-7 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-green-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-0.5 after:left-[4px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-6 after:w-6 after:transition-all peer-checked:bg-green-600" />
          </label>
        </div>

        {/* Bank Transfer Toggle */}
        <div className="flex items-center justify-between border-t pt-8">
          <div>
            <h4 className="text-lg font-semibold text-gray-800">Bank Transfer</h4>
            <p className="text-gray-500 text-sm mt-1">
              Enable or disable direct Bank Transfer option for customers.
            </p>
          </div>

          <label className="relative inline-flex items-center cursor-pointer">
            <input
              type="checkbox"
              className="sr-only peer"
              checked={draftSettings.enableBankTransfer}
              onChange={() => {
                setDraftSettings((prev) => ({ ...prev, enableBankTransfer: !prev.enableBankTransfer }));
              }}
            />
            <div className="w-14 h-7 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-0.5 after:left-[4px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-6 after:w-6 after:transition-all peer-checked:bg-blue-600" />
          </label>
        </div>

        <div className="mt-4 p-4 bg-gray-50 rounded-lg text-sm text-gray-600 space-y-2">
          <p>
            COD Status:{' '}
            <span className={`font-semibold ${draftSettings.enableCOD ? 'text-green-600' : 'text-red-500'}`}>
              {draftSettings.enableCOD ? 'Enabled' : 'Disabled'}
            </span>
          </p>
          <p>
            Bank Transfer Status:{' '}
            <span className={`font-semibold ${draftSettings.enableBankTransfer ? 'text-blue-600' : 'text-red-500'}`}>
              {draftSettings.enableBankTransfer ? 'Enabled' : 'Disabled'}
            </span>
          </p>
        </div>

        {/* Save Button */}
        <div className="border-t pt-6">
          <button
            onClick={async () => {
              if (!draftSettings.upiId || !draftSettings.upiId.includes('@')) {
                toast.error('Please enter a valid UPI ID (must include @)');
                return;
              }
              await updateSettings(draftSettings);
              toast.success('Settings saved successfully!');
            }}
            className="w-full bg-[#1B4332] text-amber-50 px-6 py-3 rounded-lg font-semibold hover:bg-[#2D6A4F] transition flex items-center justify-center gap-2"
          >
            Save Settings
          </button>
        </div>
      </div>
    </div>
  );
}
