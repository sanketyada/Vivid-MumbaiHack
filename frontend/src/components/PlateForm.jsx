import React from "react";
import { AlertTriangle, CheckCircle, BarChart3 } from "lucide-react";

function PlateForm() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6 p-10">
      
      {/* Card 1 */}
      <div className="rounded-2xl shadow-md bg-white p-5 flex items-center gap-4">
        <AlertTriangle className="w-10 h-10 text-red-500" />
        <div>
          <h3 className="text-lg font-semibold">Live Misinformation Alerts</h3>
          <p className="text-gray-600 text-sm">28 new alerts detected</p>
        </div>
      </div>

      {/* Card 2 */}
      <div className="rounded-2xl shadow-md bg-white p-5 flex items-center gap-4">
        <CheckCircle className="w-10 h-10 text-green-500" />
        <div>
          <h3 className="text-lg font-semibold">Verified News Updates</h3>
          <p className="text-gray-600 text-sm">42 verified today</p>
        </div>
      </div>

      {/* Card 3 */}
      <div className="rounded-2xl shadow-md bg-white p-5 flex items-center gap-4">
        <BarChart3 className="w-10 h-10 text-blue-500" />
        <div>
          <h3 className="text-lg font-semibold">Source Credibility Index</h3>
          <p className="text-gray-600 text-sm">Updated hourly</p>
        </div>
      </div>

    </div>
  );
}

export default PlateForm;
